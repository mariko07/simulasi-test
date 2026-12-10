# Audit akhir Tahap 6

## Cakupan dan temuan

Audit sumber frontend memeriksa route publik, member, admin, dan ujian beserta pemanggilan API. Data bisnis runtime berasal dari MySQL; `mockData.ts` hanya diimpor seeder. Konten pemasaran statis, ilustrasi contoh, dan matriks role mengikuti rancangan Google AI Studio. Dashboard existing berisi kartu dan daftar aktivitas, tanpa chart atau pagination; elemen baru tidak ditambahkan. Interaksi UI belum diuji melalui browser end to end, sehingga kesesuaian setiap tombol dan responsivitas belum dapat diklaim sempurna hanya dari tes API dan build.

MySQL lokal `simulasi_test` dan Redis memberi readiness sukses. Migration `0000`–`0007` diterapkan tanpa menghapus data. Audit database membaca 15 tabel bisnis, 18 foreign key, 49 index, dan menemukan 0 saldo negatif, 0 selisih total soal paket, serta 0 kredit top up ganda. `bun run db:audit` menyediakan pemeriksaan ulang. Angka `table_rows` dari information schema bersifat perkiraan. Data utama berupa 6 kategori, 20 subkategori, 30 soal, 22 paket, 94 relasi soal paket, 5 produk poin, dan 6 artikel.

## Keamanan

- Query memakai parameter Drizzle/MySQL; input API tervalidasi Zod. Drizzle ORM dinaikkan ke 0.45.4 untuk menutup advisory SQL identifier injection.
- React melakukan escaping teks; tidak ditemukan penggunaan `dangerouslySetInnerHTML` pada runtime. Mutasi dengan cookie sesi kini menolak Origin yang tidak sesuai atau tidak ada. CORS memakai origin frontend yang dikonfigurasi dan cookie sesi HTTP only, Secure pada production, SameSite Lax.
- Endpoint admin memeriksa permission; akses attempt memeriksa pemilik. Snapshot publik pada sesi aktif menyembunyikan kunci, skor pilihan, dan pembahasan. Tes integrasi mencakup akses lintas role dan pengguna.
- PDF dibatasi 5 MB, header `%PDF-`, maksimal 200 soal, validasi tiap baris, draft Redis 30 menit, dan konfirmasi oleh pemilik draft. Preview diberi rate limit. Import teks PDF belum menjalankan OCR atau ekstraksi gambar.
- Rate limit Redis melindungi login, registrasi, guest, lead publik, tiket, dan preview PDF. Order memakai idempotency key unik, lock dompet Redis, transaksi MySQL, dan ledger. Production menolak pembuatan order bila adapter payment belum tersedia. Simulator dan seeder akun demo hanya untuk development.
- `bun audit` masih melaporkan advisory moderat pada `esbuild@0.18.20` yang merupakan dependency transitif `drizzle-kit` development. Versi Drizzle Kit saat audit masih menarik versi tersebut; jangan membuka server development/migration ke jaringan tak tepercaya. Tidak ada credential lokal yang dilacak Git; `.env*` diabaikan kecuali contoh.

## Performa

Halaman React dipisah memakai `React.lazy` sehingga bundle awal JavaScript turun dari sekitar 681 KB menjadi 283 KB; halaman lain menjadi chunk sesuai route tanpa perubahan desain. Katalog paket publik memakai cache Redis 60 detik dan invalidasi pada CRUD. Import PDF sekarang membaca hash soal sekali per konfirmasi, bukan sekali per baris. Daftar order memakai join database untuk produk dan pengguna, menggantikan pengambilan seluruh tabel lalu pencarian di memori. Dashboard admin masih memuat kumpulan data penuh sesuai store frontend existing; pagination server dan query agregat khusus diperlukan sebelum skala besar.

## Verifikasi

`bun run test`: 13 lulus, 176 assertion; mencakup auth/role, CRUD kategori dan soal, import PDF, paket, ujian dan timeout, scoring, top up, ledger, pembelian, dashboard, artikel, lead, tiket, dan leaderboard. `bun run lint`, `bun run typecheck`, `bun run build`, `bun run db:migrate`, dan `bun run db:audit` lulus. Frontend port 3000 memberi HTTP 200; backend `/ready` menunjukkan MySQL dan Redis siap. Verifikasi visual browser dan uji beban belum dilakukan.

## Requirement tertunda sebelum production

1. Pilih dan integrasikan payment gateway nyata, termasuk checkout, verifikasi webhook, rekonsiliasi, refund, dan uji sandbox vendor. Checkout production kini ditolak sampai adapter tersedia.
2. Pilih layanan email dan terapkan alur reset password, token sekali pakai, masa berlaku, dan rate limit. Form existing menyatakan layanan belum tersedia.
3. Tentukan layanan OCR untuk PDF hasil scan dan kebijakan biaya/akurasi. Parser saat ini hanya mendukung teks yang dapat diekstrak.
4. Ekstraksi gambar dari PDF dan penyimpanan berkas soal perlu rancangan storage serta kurasi posisi gambar.
5. Kurasi pemetaan soal per subbagian paket. Total soal paket sudah akurat menurut relasi database, tetapi distribusi per subbagian dari konten awal belum dapat dipastikan otomatis.
6. Selesaikan advisory moderat dependency development saat `drizzle-kit` menyediakan rantai dependency aman, lalu ulangi audit. Lakukan uji browser end to end, uji beban, dan tinjau konfigurasi production sebelum deployment.
