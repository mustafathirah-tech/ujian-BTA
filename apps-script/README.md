# Menghubungkan kuis BTA ke Google Sheet

Saat ini `config-kuis.js` masih kosong, jadi kuis berjalan dalam **mode mandiri**: nilai hanya tampil di layar siswa. Agar nilai tercatat di Google Sheet, pasang script ini sekali (kira-kira 10 menit). Hasil kelas 6A dan 6B masuk ke tab terpisah.

## 1. Buat Google Sheet dan pasang script
1. Buka [sheets.new](https://sheets.new), lalu beri nama, misalnya **Nilai Ujian Semester BTA**.
2. Buka menu **Ekstensi → Apps Script**.
3. Hapus isi `Code.gs`, lalu tempel seluruh isi [`Kode.gs`](Kode.gs). Simpan.
4. Pilih fungsi **`siapkan`**, lalu klik **Run**. Izinkan akses saat diminta.
   Script membuat tab **Pengaturan** serta tab `6A` dan `6B`.

> Bisa juga memakai Sheet PAI yang sudah ada: tambahkan baris `bta6` dari `Kode.gs` ini ke objek `KUIS` di script PAI, jalankan `siapkan`, lalu deploy versi baru. Dengan cara ini URL `/exec` PAI bisa dipakai juga untuk BTA.

## 2. Deploy sebagai Web App
1. **Deploy → New deployment**, jenis **Web app**.
2. **Execute as**: *Me*. **Who has access**: *Anyone*.
3. Klik **Deploy**, lalu salin **Web app URL** yang diakhiri `/exec`.

## 3. Tempel URL di repo
Buka `config-kuis.js`, lalu tempel URL tersebut:

```js
window.KUIS_CONFIG = { ENDPOINT: "https://script.google.com/macros/s/XXXX/exec" };
```

Setelah di-commit, pita kuning "Mode mandiri" hilang dan kolom **Token** muncul.

## 4. Token, buka/tutup, dan durasi
Atur di tab **Pengaturan** tanpa deploy ulang:

| Kuis | Judul | Token | Status | Catatan | Tampilkan nilai | Durasi (menit) |
|---|---|---|---|---|---|---|
| bta6 | SAS BTA Kelas VI | BTA6 | BUKA | … | TIDAK | 90 |

- **Token**: ganti sebelum ujian, lalu bacakan ke siswa. Huruf besar dan kecil dianggap sama.
- **Status**: isi `TUTUP` supaya siswa tidak bisa mulai.
- **Tampilkan nilai**: `TIDAK` = siswa hanya melihat "Jawaban terkirim". Isi `YA` jika nilai boleh langsung terlihat.
- **Durasi (menit)**: 1 sampai 600, bawaan 90.

## Isi tab kelas
Satu baris per siswa: waktu kirim, nama, kelas, nilai otomatis (soal 1–16), status tuntas, lama mengerjakan, berapa kali keluar dari halaman, skor per soal, dan jawaban uraian 17–20 untuk dinilai guru. Satu nama hanya bisa mengirim sekali; hapus barisnya jika siswa perlu mengulang.

## Catatan
- Nilai dihitung di perangkat siswa dan kunci jawaban ada di file HTML, jadi siswa yang paham teknis bisa melihatnya lewat kode sumber.
- Untuk mencoba tanpa mengirim nilai, tambahkan `?pratinjau` di akhir alamat, misalnya `kuis-bta-kelas6.html?pratinjau`.
