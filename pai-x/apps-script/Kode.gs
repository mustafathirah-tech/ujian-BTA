/**
 * Server Ujian Semester PAI kelas X (SMA Islam Athirah Bone) ke Google Sheet.
 *
 * Kunci jawaban TIDAK ada di halaman kuis maupun di file ini. Guru menempelkannya di tab "Pengaturan",
 * kolom "Kunci PG" (contoh: 25 huruf seperti ABCDE...). Nilai pilihan ganda dihitung di sini, di server.
 *
 * - Tab "Pengaturan": token, status (BUKA/TUTUP), tampilkan nilai, durasi, daftar kelas, kunci PG, KKTP.
 * - Tab per kelas (X-A, X-B, ...): satu baris per siswa. Kolom "Skor 26" s.d. "Skor 30" diisi guru (0–10).
 * - Tab "Rekap": ringkasan per kelas dan persentase benar tiap soal (rumus, otomatis ikut berubah).
 *
 * Cara pasang: lihat apps-script/README.md.
 */

var KUIS = {
  pai10: {
    judul: 'Ujian Semester 1 PAI Kelas X', tokenAwal: 'PAI10', durasiAwal: 120, kktpAwal: 75,
    kelasAwal: 'X-A, X-B, X-C, X-D, X-E, X-F',
    jumlahPG: 25, poinPG: 2,          // 25 soal × 2 = 50
    essai: [26, 27, 28, 29, 30], poinEssai: 10   // 5 soal × 10 = 50
  }
};
var SHEET_PENGATURAN = 'Pengaturan';
var SHEET_REKAP = 'Rekap';
var KOLOM_PENGATURAN = ['Kuis', 'Judul', 'Token', 'Status', 'Catatan', 'Tampilkan nilai', 'Durasi (menit)', 'Daftar kelas', 'Kunci PG', 'KKTP'];

function kepalaKelas_(k) {
  var h = ['Waktu kirim', 'Nama', 'Kelas', 'Kuis', 'Benar PG (dari ' + k.jumlahPG + ')', 'Skor PG (maks ' + k.jumlahPG * k.poinPG + ')'];
  k.essai.forEach(function (n) { h.push('Skor ' + n + ' (0-' + k.poinEssai + ')'); });
  h = h.concat(['Nilai akhir', 'Keterangan', 'Lama mengerjakan (menit)', 'Keluar dari halaman', 'Terkirim otomatis (waktu habis)', 'Jawaban PG']);
  for (var i = 1; i <= k.jumlahPG; i++) h.push('No ' + i);
  k.essai.forEach(function (n) { h.push('Jawaban essai ' + n); });
  return h;
}
// posisi kolom (1-based) pada tab kelas
var K_SKORPG = 6, K_ESSAI1 = 7;
function kAkhir_(k) { return K_ESSAI1 + k.essai.length; }          // Nilai akhir
function kSoal1_(k) { return kAkhir_(k) + 6; }                     // kolom "No 1"

/** Jalankan dari editor (pilih "siapkan" lalu Run). Aman dijalankan ulang. */
function siapkan() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var p = ss.getSheetByName(SHEET_PENGATURAN) || ss.insertSheet(SHEET_PENGATURAN, 0);
  if (p.getLastRow() === 0) {
    p.appendRow(KOLOM_PENGATURAN);
    Object.keys(KUIS).forEach(function (id) {
      var k = KUIS[id];
      p.appendRow([id, k.judul, k.tokenAwal, 'TUTUP', 'Isi Kunci PG dulu, lalu ubah Status ke BUKA saat ujian dimulai.', 'TIDAK', k.durasiAwal, k.kelasAwal, '', k.kktpAwal]);
    });
    p.getRange('1:1').setFontWeight('bold');
    p.setFrozenRows(1);
    p.getRange('C:C').setNumberFormat('@'); p.getRange('I:I').setNumberFormat('@');
  }
  Object.keys(KUIS).forEach(function (id) {
    var atur = pengaturan_(id);
    (atur ? atur.kelas : []).forEach(function (kls) { tabKelas_(kls, KUIS[id]); });
  });
  buatRekap_();
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Ujian PAI')
    .addItem('Perbarui tab kelas & Rekap', 'siapkan')
    .addItem('Hitung ulang nilai PG (setelah kunci diubah)', 'nilaiUlang')
    .addToUi();
}

/** Hitung ulang skor PG semua siswa dari kolom "Jawaban PG" memakai Kunci PG terbaru di tab Pengaturan.
 *  Skor essai yang sudah diisi guru tidak berubah. */
function nilaiUlang() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(KUIS).forEach(function (id) {
    var k = KUIS[id], atur = pengaturan_(id);
    if (!atur || atur.kunciPG.length < k.jumlahPG) throw new Error('Kunci PG di tab Pengaturan belum lengkap (' + k.jumlahPG + ' huruf).');
    atur.kelas.forEach(function (kls) {
      var sh = ss.getSheetByName(kls);
      if (!sh || sh.getLastRow() < 2) return;
      var kolPG = kSoal1_(k) - 1, n = sh.getLastRow() - 1;
      var v = sh.getRange(2, 1, n, kolPG).getValues();
      v.forEach(function (row, i) {
        if (String(row[3]) !== k.judul) return;
        var h = nilaiPG_(String(row[kolPG - 1]).replace(/^'/, ''), atur.kunciPG, k);
        var r = i + 2;
        sh.getRange(r, 5, 1, 2).setValues([[h.benar, h.benar * k.poinPG]]);
        sh.getRange(r, kSoal1_(k), 1, k.jumlahPG).setValues([h.perSoal]);
        rumusBaris_(sh, r, k, atur);
      });
    });
  });
}

function nilaiPG_(pg, kunci, k) {
  var benar = 0, perSoal = [];
  for (var i = 0; i < k.jumlahPG; i++) {
    var b = pg.charAt(i) !== '' && pg.charAt(i) === kunci.charAt(i) ? 1 : 0;
    benar += b; perSoal.push(b);
  }
  return { benar: benar, perSoal: perSoal };
}

function rumusBaris_(sh, r, k, atur) {
  var ka = kAkhir_(k), e1 = K_ESSAI1, e2 = K_ESSAI1 + k.essai.length - 1;
  sh.getRange(r, ka, 1, 2).setFormulasR1C1([[
    '=IF(RC' + K_SKORPG + '="","",RC' + K_SKORPG + '+SUM(RC' + e1 + ':RC' + e2 + '))',
    '=IF(RC' + K_SKORPG + '="","Kunci belum diisi",IF(COUNT(RC' + e1 + ':RC' + e2 + ')<' + k.essai.length +
      ',"Essai belum dinilai",IF(RC' + ka + '>=' + atur.kktp + ',"Tuntas","Belum tuntas")))']]);
}

function tabKelas_(kls, k) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(kls);
  if (!sh) { sh = ss.insertSheet(kls); }
  if (sh.getLastRow() === 0) {
    var h = kepalaKelas_(k);
    sh.appendRow(h);
    sh.getRange(1, 1, 1, h.length).setFontWeight('bold').setWrap(true);
    sh.getRange(1, K_ESSAI1, 1, k.essai.length).setBackground('#FFF2CC');
    sh.setFrozenRows(1); sh.setFrozenColumns(2);
  }
  return sh;
}

function buatRekap_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var r = ss.getSheetByName(SHEET_REKAP) || ss.insertSheet(SHEET_REKAP, 1);
  r.clear();
  var id = Object.keys(KUIS)[0], k = KUIS[id], atur = pengaturan_(id);
  if (!atur) return;
  var kol = function (n) { return colLetter_(n); };
  var A = kol(kAkhir_(k)), SP = kol(K_SKORPG), KET = kol(kAkhir_(k) + 1);
  var baris = [['Kelas', 'Jumlah siswa', 'Rata-rata skor PG', 'Rata-rata nilai akhir', 'Nilai tertinggi', 'Nilai terendah', 'Tuntas', 'Belum tuntas', 'Essai belum dinilai']];
  atur.kelas.forEach(function (kls) {
    var t = "'" + kls.replace(/'/g, "''") + "'!";
    baris.push([kls,
      '=COUNTA(' + t + 'B2:B)',
      '=IFERROR(ROUND(AVERAGE(' + t + SP + '2:' + SP + '),1),"")',
      '=IFERROR(ROUND(AVERAGE(' + t + A + '2:' + A + '),1),"")',
      '=IFERROR(MAX(' + t + A + '2:' + A + '),"")',
      '=IFERROR(MIN(' + t + A + '2:' + A + '),"")',
      '=COUNTIF(' + t + KET + '2:' + KET + ',"Tuntas")',
      '=COUNTIF(' + t + KET + '2:' + KET + ',"Belum tuntas")',
      '=COUNTIF(' + t + KET + '2:' + KET + ',"Essai belum dinilai")']);
  });
  r.getRange(1, 1, baris.length, baris[0].length).setValues(baris);
  r.getRange(1, 1, 1, baris[0].length).setFontWeight('bold');
  // analisis butir: persentase siswa yang menjawab benar tiap soal, semua kelas
  var mulai = baris.length + 3;
  r.getRange(mulai - 1, 1).setValue('Analisis butir soal PG (persentase benar, semua kelas)').setFontWeight('bold');
  var butir = [['Soal', '% benar', 'Kategori']];
  for (var i = 1; i <= k.jumlahPG; i++) {
    var c = kol(kSoal1_(k) + i - 1), jum = [], cnt = [];
    atur.kelas.forEach(function (kls) {
      var t = "'" + kls.replace(/'/g, "''") + "'!";
      jum.push('SUM(' + t + c + '2:' + c + ')'); cnt.push('COUNT(' + t + c + '2:' + c + ')');
    });
    var rr = mulai + i;
    butir.push([i, '=IFERROR(ROUND((' + jum.join('+') + ')/(' + cnt.join('+') + ')*100,0),"")',
      '=IF(B' + rr + '="","",IF(B' + rr + '>70,"Mudah",IF(B' + rr + '>=30,"Sedang","Sukar")))']);
  }
  r.getRange(mulai, 1, butir.length, 3).setValues(butir);
  r.getRange(mulai, 1, 1, 3).setFontWeight('bold');
  r.setFrozenRows(1);
}

function colLetter_(n) { var s = ''; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }

function doGet() {
  return json_({ ok: true, pesan: 'Server Ujian PAI aktif.' });
}

function doPost(e) {
  var lewatForm = !!(e && e.parameter && e.parameter.payload);
  var d = {}, r;
  try {
    d = JSON.parse(lewatForm ? e.parameter.payload : e.postData.contents);
    r = layani_(d);
  } catch (err) {
    r = { ok: false, pesan: 'Terjadi kesalahan di server. Coba lagi.' };
    console.error(err);
  }
  r.reqId = d.reqId;
  if (lewatForm) {
    var isi = JSON.stringify({ kuisMatriks: true, data: r }).replace(/</g, '\\u003c');
    return HtmlService.createHtmlOutput('<script>window.top.postMessage(' + isi + ', "*");</script>')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }
  return json_(r);
}

function layani_(d) {
  var kuis = KUIS[d.kuis];
  if (!kuis) return { ok: false, pesan: 'Kuis tidak dikenal.' };
  var atur = pengaturan_(d.kuis);
  if (d.aksi === 'info') {   // dibaca sebelum siswa login: hanya durasi dan daftar kelas (tanpa token/kunci)
    return { ok: true, durasi: atur ? atur.durasi : kuis.durasiAwal, kelas: atur ? atur.kelas : [] };
  }
  if (!atur) return { ok: false, pesan: 'Kuis belum diatur. Guru perlu menjalankan fungsi siapkan.' };
  var kelas = String(d.kelas || '');
  if (atur.kelas.indexOf(kelas) < 0) return { ok: false, pesan: 'Kelas tidak terdaftar. Pilih kelas yang benar.' };
  var nama = String(d.nama || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (nama.length < 3) return { ok: false, pesan: 'Tulis nama lengkap, minimal 3 huruf.' };
  if (String(d.token || '').trim().toUpperCase() !== String(atur.token).trim().toUpperCase())
    return { ok: false, pesan: 'Token salah. Periksa token yang dibacakan guru.' };

  if (d.aksi === 'masuk') {
    if (String(atur.status).trim().toUpperCase() !== 'BUKA') return { ok: false, pesan: 'Ujian belum dibuka. Tunggu aba-aba guru.' };
    if (sudahKirim_(kelas, d.kuis, nama)) return { ok: false, pesan: 'Nama ini sudah mengirim jawaban. Hubungi guru jika perlu mengulang.' };
    return { ok: true, tampilkanNilai: atur.tampilkan, durasi: atur.durasi };
  }

  if (d.aksi === 'kirim') {
    var kunci = LockService.getScriptLock();
    kunci.waitLock(20000);
    try {
      if (sudahKirim_(kelas, d.kuis, nama)) return { ok: true, catatan: 'sudah tercatat', tampilkanNilai: false };
      var adaTabBaru = !SpreadsheetApp.getActiveSpreadsheet().getSheetByName(kelas);
      var sh = tabKelas_(kelas, kuis);
      var jaw = d.jawaban || {}, uraian = d.uraian || {}, k = atur.kunciPG;
      var adaKunci = k.length >= kuis.jumlahPG;
      var pg = '';
      for (var i = 1; i <= kuis.jumlahPG; i++) pg += String(jaw[String(i)] || '').trim().toUpperCase().charAt(0) || '-';
      var h = nilaiPG_(pg, k, kuis), benar = h.benar, perSoal = adaKunci ? h.perSoal : h.perSoal.map(function () { return ''; });
      var skorPG = adaKunci ? benar * kuis.poinPG : '';
      var baris = [new Date(), nama, kelas, kuis.judul, adaKunci ? benar : '', skorPG];
      kuis.essai.forEach(function () { baris.push(''); });
      baris = baris.concat(['', '', d.lamaMenit === '' ? '' : Number(d.lamaMenit), Number(d.keluar) || 0, d.otomatis ? 'Ya' : 'Tidak', pg])
        .concat(perSoal)
        .concat(kuis.essai.map(function (n) { return String(uraian[n] || '').slice(0, 5000); }));
      sh.appendRow(baris.map(aman_));
      rumusBaris_(sh, sh.getLastRow(), kuis, atur);
      if (adaTabBaru) buatRekap_();
      var hasil = adaKunci ? { benar: benar, jumlah: kuis.jumlahPG, skorPG: skorPG, maksPG: kuis.jumlahPG * kuis.poinPG,
        maksEssai: kuis.essai.length * kuis.poinEssai } : null;
      return { ok: true, tampilkanNilai: atur.tampilkan, hasil: atur.tampilkan ? hasil : null };
    } finally {
      kunci.releaseLock();
    }
  }
  return { ok: false, pesan: 'Permintaan tidak dikenal.' };
}

function pengaturan_(id) {
  var p = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_PENGATURAN);
  if (!p) return null;
  var v = p.getDataRange().getValues(), h = v[0];
  var ambil = function (row, nama) { var i = h.indexOf(nama); return i < 0 ? '' : row[i]; };
  for (var i = 1; i < v.length; i++) if (String(v[i][0]).trim() === id) {
    var k = KUIS[id];
    var tp = String(ambil(v[i], 'Tampilkan nilai')).trim().toUpperCase();
    var dr = Number(String(ambil(v[i], 'Durasi (menit)')).replace(',', '.'));
    var kk = Number(String(ambil(v[i], 'KKTP')).replace(',', '.'));
    var kelas = String(ambil(v[i], 'Daftar kelas') || k.kelasAwal).split(/[,;\n]/).map(function (x) { return x.trim(); }).filter(Boolean);
    return { token: ambil(v[i], 'Token'), status: ambil(v[i], 'Status'),
      tampilkan: tp === 'YA' || tp === 'Y' || tp === 'ON' || tp === 'TRUE' || tp === '1',
      durasi: dr >= 1 && dr <= 600 ? Math.round(dr) : k.durasiAwal,
      kktp: kk > 0 && kk <= 100 ? kk : k.kktpAwal,
      kelas: kelas,
      kunciPG: String(ambil(v[i], 'Kunci PG')).toUpperCase().replace(/[^A-E]/g, '') };
  }
  return null;
}

function sudahKirim_(kelas, kuisId, nama) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(kelas);
  if (!sh || sh.getLastRow() < 2) return false;
  var judul = KUIS[kuisId].judul, cari = normal_(nama);
  var v = sh.getRange(2, 2, sh.getLastRow() - 1, 3).getValues(); // Nama, Kelas, Kuis
  return v.some(function (r) { return normal_(r[0]) === cari && String(r[2]) === judul; });
}

function normal_(t) { return String(t || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }

/** Cegah teks siswa terbaca sebagai rumus di Sheet. */
function aman_(v) { return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v; }

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
