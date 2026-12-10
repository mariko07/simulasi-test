# Audit master data dan bank soal (Tahap 3)

## Hasil audit frontend

- Kategori tampil di beranda, katalog kategori, dan detail kategori. Enam kategori demo memiliki nama, slug, warna, ikon, gambar, status tersedia, dan daftar subkategori. Halaman admin sebelumnya belum memiliki pengelola kategori.
- Bank soal admin memiliki tabel pencarian/filter, editor lima opsi A–E, kunci, skor benar/salah, status workflow, versi, pembahasan, dan pratinjau desktop/mobile. Import sebelumnya hanya simulasi CSV/Excel dengan tiga baris tetap.
- Paket dan ruang ujian masih memakai data paket demo. Setelah bank soal admin dimuat, daftar soal pada store mengikuti MySQL; penghubungan paket/attempt ke backend tetap tahap terpisah.

## Implementasi data

- `categories` menyimpan metadata dan tampilan kategori; `subcategories` memiliki foreign key ke kategori dan slug unik per kategori.
- `questions` memiliki foreign key ke kategori/subkategori, opsi A–E beserta bobot opsional dalam JSON, kunci, pembahasan, URL gambar, skor, status, versi, dan hash teks ternormalisasi unik per kategori.
- Seed master membaca data awal frontend, menambah hanya baris yang belum ada, dan aman dijalankan ulang. Penghapusan kategori/subkategori/soal yang masih direferensikan ditolak.

## API

| Akses | Endpoint |
| --- | --- |
| Publik | `GET /api/v1/categories`, `GET /api/v1/categories/:id` |
| Staf dengan `questions:read` | `GET /api/v1/admin/master/categories`, `GET /api/v1/admin/questions`, `GET /api/v1/admin/questions/:id` |
| Super admin (`master:write`) | `POST/PUT/DELETE /api/v1/admin/master/categories`, `POST /api/v1/admin/master/categories/:id/subcategories`, `PUT/DELETE /api/v1/admin/master/subcategories/:id` |
| Editor (`questions:write`) | `POST /api/v1/admin/questions`, `PUT /api/v1/admin/questions/:id` untuk status draft/in_review/archived, import PDF |
| Reviewer (`questions:review`) | Persetujuan dan publikasi melalui `PUT /api/v1/admin/questions/:id` |
| Super admin (`questions:delete`) | `DELETE /api/v1/admin/questions/:id` |

Semua API admin memeriksa session Redis, status user aktif, dan permission dari role di MySQL. Request body divalidasi Zod. Skor tiap pilihan harus lengkap A–E bila dipakai; skor benar diselaraskan dengan bobot opsi kunci.

## Import PDF

`POST /api/v1/admin/questions/import/preview` menerima multipart PDF maksimal 5 MB, kategori, subtes, dan topik. Teks PDF diparsing menjadi soal bernomor, opsi, `Kunci:`, `Skor:`, dan `Pembahasan:`. Skor tunggal dan `A=1, B=5, ...` didukung. Preview berisi isu per baris dan penanda duplikat. Draft hanya hidup 30 menit di Redis.

Wizard menampilkan hasil, mengizinkan koreksi teks/opsi/bobot/kunci/pembahasan/gambar atau melewati baris. `POST /api/v1/admin/questions/import/confirm` membutuhkan konfirmasi eksplisit dan memvalidasi ulang terhadap database. Hasil menyebut jumlah yang tersimpan dan alasan setiap baris yang gagal. Draft dihapus setelah konfirmasi sehingga tidak dapat dipakai ulang.

PDF hasil scan tanpa lapisan teks memerlukan OCR dan ditolak dengan pesan yang jelas. Gambar soal dapat ditambahkan sebagai URL pada editor atau koreksi import; ekstraksi gambar tertanam dari PDF belum tersedia.
