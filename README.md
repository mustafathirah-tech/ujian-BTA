# Ujian BTA

Kuis daring Sumatif Akhir Semester **Baca Tulis Al-Qur'an (BTA)**, dibangun dari template [template-kuis](https://github.com/mustafathirah-tech/template-kuis).

| File | Isi |
|---|---|
| `index.html` | Halaman pilihan kelas |
| `kuis-bta-kelas6.html` | SAS BTA Kelas VI: 20 soal, 90 menit, KKTP 75 |
| `config-kuis.js` | URL Google Apps Script (kosong = mode mandiri) |
| `apps-script/` | Script penerima nilai ke Google Sheet dan cara memasangnya |
| `pai-x/` | Ujian Semester 1 PAI Kelas X SMA Islam Athirah Bone: 25 PG + 5 essai, 120 menit. Kunci tidak ada di halaman; nilai PG dihitung Apps Script. Lihat `pai-x/apps-script/README.md`. |

Soal disimpan di blok `window.KUIS_DATA` di dalam file kuis. Untuk mencoba tanpa mengirim nilai, buka `kuis-bta-kelas6.html?pratinjau`.

## Penskoran
- Soal 1–16 dinilai otomatis. PG benar = 1; PGK, benar/salah, dan menjodohkan diberi skor sebagian sesuai jumlah yang tepat (pilihan PGK yang salah mengurangi skor); isian benar bila memuat kata kunci.
- **Nilai otomatis** = rata-rata skor soal 1–16 × 100. Dibandingkan dengan KKTP 75.
- Soal uraian 17–20 dinilai guru dengan pedoman penskoran.
