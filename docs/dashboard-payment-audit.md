# Tahap 5 — dashboard, data bisnis, dan pembayaran

## Audit frontend existing

| Halaman | Data/proses prototipe | Sumber setelah integrasi |
| --- | --- | --- |
| Dashboard admin, member, profil member | Store lokal dan akun demo | MySQL melalui `/admin/business/data`, `/member/data`, `/auth/me`, dan `/member/profile` |
| Daftar member dan status | Daftar serta penangguhan lokal | MySQL, API berizin `members:read` / `members:write` |
| Top up, order, ledger, koreksi poin | Order dan perubahan saldo di browser | MySQL transaction, Redis lock dompet, idempotency order, ledger permanen |
| Paket dimiliki dan ujian | Store lokal | API paket dan sesi dari Tahap 4; jumlah soal paket diselaraskan dengan relasi soal aktual |
| Leaderboard | Enam baris peserta demo | Attempt ujian selesai di MySQL |
| Artikel, lead, tiket | Store lokal | MySQL; artikel awal di-seed dari konten existing, lead dan tiket nyata dimulai kosong |
| Harga poin publik | Konstanta frontend | Lima produk poin di MySQL, dibaca lewat API publik |

Dashboard admin existing berisi delapan kartu metrik serta dua daftar aktivitas. Tidak ada chart atau kontrol pagination pada rancangan tersebut, sehingga tidak ditambahkan elemen baru. Filter dan pencarian pada daftar member/order tetap memakai komponen existing dan kini bekerja atas hasil API.

## Aturan finansial

- Harga dan nilai poin berasal dari `top_up_plans` dan disalin ke order saat dibuat. Seeder produk idempoten; produk existing tidak ditimpa.
- `orders.idempotency_key` unik. Pengulangan permintaan dengan key dan isi yang sama mengembalikan order yang sama; isi berbeda ditolak.
- Penyelesaian order mengunci `wallet:<userId>` di Redis. Kredit poin dasar, bonus, status order, dan baris ledger ditulis dalam satu transaksi MySQL. Callback berulang tidak menambah saldo lagi.
- Order simulasi ditandai `is_simulation`; dashboard mengecualikannya dari metrik penerimaan kas nyata. Tidak ada order lama pada database lokal saat migrasi penanda diterapkan.
- Pembelian paket dan koreksi poin memakai lock dompet yang sama. Saldo diperiksa sebelum debit; constraint MySQL menolak nilai negatif. Akses paket yang masih berlaku dan memiliki kuota mencegah pembelian ganda.
- Referensi koreksi poin unik per member. Pengulangan identik idempoten, sedangkan nilai berbeda dengan referensi sama ditolak. Koreksi disetujui langsung sesuai alur form admin existing dan tercatat pada ledger.
- `SIGNUP_BONUS_POINTS` dapat diatur melalui environment; default 35 mengikuti prototipe.

## Payment gateway

`PaymentProvider` menyediakan antarmuka checkout dan verifikasi notifikasi tanpa vendor tertentu. Route webhook hanya menerima notifikasi yang diverifikasi adapter terdaftar. Belum ada adapter atau kredensial vendor. Tombol simulasi status order hanya tersedia di environment development; build production menonaktifkan checkout sementara sampai provider dipilih. Simulasi tidak menyatakan penerimaan uang sungguhan.

## Migrasi, seed, dan batasan

Migrasi `0006` menambah kunci idempotency order dan constraint referensi koreksi; `0007` menambah penanda simulasi. `db:seed-business` menambah lima paket poin, enam artikel, dan memperbaiki 20 total soal paket berdasarkan `package_questions` tanpa menghapus data. CRUD paket selanjutnya selalu menghitung `totalQuestions` dari daftar soal terpilih.

Konten statis yang tersisa adalah salinan pemasaran, pratinjau visual pada halaman keunggulan, tabel deskripsi role, dan teks konfigurasi default. Pemulihan kata sandi lewat email belum dapat mengirim pesan karena layanan email belum dikonfigurasi; UI tidak lagi mengklaim tautan telah dikirim. Pembayaran produksi menunggu pemilihan provider. Jumlah soal per subbagian pada konten paket awal tidak diubah otomatis karena beberapa paket menautkan soal dari kategori atau bagian lain; mengalokasikannya tanpa aturan kurasi akan menyesatkan.
