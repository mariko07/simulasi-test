# Tahap 4 — audit paket, ujian, hasil, dan pembahasan

## Acuan frontend Google AI Studio

- `AdminPackagesAndOrders.tsx`: daftar paket, modal buat/edit (judul, kategori, harga poin, durasi, masa akses, kuota, deskripsi, status). Modal yang sama sekarang memuat pilihan soal dan passing grade tanpa mengganti layout halaman.
- `MemberCatalog.tsx`, `PackageDetailPage.tsx`, `FreeTryoutPage.tsx`: katalog, detail, pembelian dengan poin, akses tryout gratis, dan tombol mulai. Pembelian poin ditangani MySQL; tidak ada payment gateway.
- `ExamRoom.tsx`: petunjuk, pilihan mode ujian/belajar, timer, navigasi soal, jawaban, penanda ragu, submit, hasil, filter pembahasan. Sesi aktif dan soal berasal dari API; refresh memulihkan attempt dari MySQL lewat URL dan endpoint active.
- `MemberMyPackages.tsx`, `MemberHistoryAndProgress.tsx`, `MemberDashboard.tsx`: paket dimiliki, riwayat, progres, dan ringkasan yang membaca attempt dan akses dari API. Tombol pembahasan membawa ID attempt.

## Penyimpanan dan aturan

- `packages` menyimpan metadata, status, dan konfigurasi skor; `package_questions` menyimpan pilihan soal berurutan. `attempts.snapshot` menyimpan soal, opsi, versi, kunci, pembahasan, dan aturan skor pada saat mulai. Perubahan bank soal atau paket selanjutnya tidak mengubah nilai attempt lama.
- Timer dihitung dari `started_at` dan `deadline_at` server. API mengunci operasi tulis dengan Redis dan menolak jawaban setelah deadline. Submit memakai perubahan status bersyarat sehingga idempoten. Penyelesaian timeout dilakukan saat pembacaan dan oleh sweep server setiap 10 detik.
- API sesi aktif hanya mengirim teks dan opsi, tanpa kunci, bobot, atau pembahasan. Semua detail tersedia setelah status completed. Nilai dihitung dari snapshot, bukan input klien.
- Passing grade per bagian mengambil nilai paket jika tersedia; jika tidak, fallback prototipe adalah 60% maksimum bagian. `overallPassingScore` opsional. Batas jawaban dianggap benar pada soal berbobot dapat diatur dengan `weightedCorrectThreshold`; fallback prototipe adalah 4 poin. Aturan ini disimpan per paket dan disnapshot, sehingga dapat diubah tanpa memengaruhi riwayat.
- Mode belajar tetap tanpa timer dan tidak memakai kuota ujian. Keamanan tahap ini menunda pembahasan mode belajar sampai submit, berbeda dari prototipe yang membukanya langsung setelah menjawab.
- Preview soal pada detail paket mempertahankan kartu dan pilihan jawaban, tetapi kunci dan pembahasannya disembunyikan sampai ujian selesai. Prototipe sebelumnya menampilkan keduanya sebelum ujian.

## Perbedaan data prototipe

- Seed memasukkan 22 paket dan 94 tautan soal. Sebagian `totalQuestions` pada kartu prototipe lebih besar dari jumlah soal contoh yang terhubung. Metadata katalog dipertahankan, sedangkan sesi hanya menguji soal yang benar-benar terpilih dan berstatus approved/published. Paket tanpa soal tidak dapat dimulai.
- Katalog publik hanya mengembalikan paket berstatus published; 1 paket draft tetap dapat dikelola di admin.
- Tryout gratis tanpa login membuat sesi tamu yang disimpan di MySQL dan cookie Redis. Riwayat tamu tersedia selama cookie masih berlaku; untuk riwayat lintas perangkat diperlukan akun terdaftar.
- Grafik progres memakai nilai bagian dari attempt selesai. Leaderboard dan modul pembayaran/top up tetap demonstrasi di luar cakupan tahap ini.

## API

- `GET /api/v1/packages`, `GET /api/v1/packages/:id`
- `GET/POST/PUT/DELETE /api/v1/admin/packages` (izin admin)
- `POST /api/v1/auth/guest`
- `GET /api/v1/exam/packages`, `POST /api/v1/exam/packages/:id/purchase`
- `GET/POST /api/v1/exam/attempts`, `GET /api/v1/exam/attempts/active?packageId=...`, `GET /api/v1/exam/attempts/:id`, `PUT /api/v1/exam/attempts/:id/answers/:questionId`, `PUT /api/v1/exam/attempts/:id/flags/:questionId`, `POST /api/v1/exam/attempts/:id/submit`

Migrasi `0004` dan `0005` telah diterapkan ke database `simulasi_test`. Seeder paket idempoten dan non-destruktif. Redis menyimpan session, rate limit, lock, dan cache katalog dengan invalidasi CRUD.
