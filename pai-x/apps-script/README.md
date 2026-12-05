# Menghubungkan Ujian PAI Kelas X ke Google Sheet

Selama `pai-x/config-kuis.js` masih kosong, kuis berjalan dalam **mode mandiri**: siswa bisa mencoba, tetapi jawaban tidak terkirim dan nilai tidak dihitung. Pasang script ini sekali (kira-kira 10 menit). Pakai **Sheet baru** khusus SMA Islam Athirah Bone, terpisah dari Sheet BTA.

## 1. Buat Google Sheet dan pasang script
1. Buka [sheets.new](https://sheets.new), beri nama, misalnya **Nilai Ujian Semester PAI Kelas X**.
2. Buka **Ekstensi → Apps Script**.
3. Hapus isi `Code.gs`, tempel seluruh isi [`Kode.gs`](Kode.gs), lalu simpan.
4. Pilih fungsi **`siapkan`**, klik **Run**, dan izinkan akses (pilih akun → *Advanced* → *Go to ... (unsafe)* → *Allow*).
   Script membuat tab **Pengaturan**, **Rekap**, dan tab kelas `X-A` sampai `X-F`.

## 2. Isi tab Pengaturan
| Kolom | Isi |
|---|---|
| Token | Bawaan `PAI10`. Ganti sebelum ujian, lalu bacakan ke siswa. |
| Status | Bawaan `TUTUP`. Ubah ke `BUKA` saat ujian dimulai. |
| Tampilkan nilai | `TIDAK` = siswa hanya melihat "Jawaban terkirim". `YA` = siswa melihat skor PG-nya. |
| Durasi (menit) | Bawaan `120`. |
| Daftar kelas | Bawaan `X-A, X-B, X-C, X-D, X-E, X-F`. Sesuaikan dengan nama rombel, pisahkan dengan koma, lalu jalankan menu **Ujian PAI → Perbarui tab kelas & Rekap**. |
| **Kunci PG** | **Wajib diisi**: 25 huruf kunci dari dokumen *Kunci dan Penskoran* (bukan dari repo ini). |
| KKTP | Bawaan `75`. |

Kunci jawaban sengaja tidak ada di halaman kuis maupun di repo publik ini. Nilai PG dihitung oleh script di Sheet Anda.

## 3. Deploy sebagai Web App
1. **Deploy → New deployment**, jenis **Web app**.
2. **Execute as**: *Me*. **Who has access**: *Anyone*.
3. Klik **Deploy**, salin **Web app URL** yang diakhiri `/exec`, lalu kirimkan ke Claude atau tempel sendiri di `pai-x/config-kuis.js`:

```js
window.KUIS_CONFIG = { ENDPOINT: "https://script.google.com/macros/s/XXXX/exec" };
```

## Isi Sheet
- **Tab kelas**: satu baris per siswa: waktu kirim, nama, kelas, benar PG, skor PG (maks 50), **Skor 26–30 (kolom kuning, diisi guru 0–10)**, nilai akhir, keterangan (Tuntas / Belum tuntas / Essai belum dinilai), lama mengerjakan, berapa kali keluar dari halaman, jawaban PG, benar/salah tiap nomor, dan jawaban essai.
- **Tab Rekap**: ringkasan per kelas dan analisis butir soal (persentase benar, kategori Mudah/Sedang/Sukar). Semuanya rumus, jadi ikut berubah saat skor essai diisi.
- Satu nama hanya bisa mengirim sekali per kelas. Jika siswa perlu mengulang, hapus barisnya.
- Kunci diubah setelah siswa mengerjakan? Perbaiki di Pengaturan, lalu menu **Ujian PAI → Hitung ulang nilai PG**.
- Mencoba tanpa mengirim nilai: tambahkan `?pratinjau` di akhir alamat kuis.
