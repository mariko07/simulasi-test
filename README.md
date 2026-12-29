# Simulasi Test

Monorepo aplikasi Simulasi Test berdasarkan frontend Google AI Studio. `frontend/` menggunakan React, TypeScript, Vite (port 3000). `backend/` menggunakan Hono, Bun, TypeScript, Drizzle ORM, MySQL `simulasi_test`, Redis, Zod, dan REST API (port 4000). `docs/` menyimpan audit fitur dan keputusan implementasi.

## Menjalankan lokal

1. Siapkan Bun, MySQL, dan Redis. Pada Windows, MySQL Laragon dan Redis lokal dapat dipakai.
2. Jalankan `bun install` dari root.
3. Salin `backend/.env.example` ke `backend/.env` dan isi `DATABASE_URL` serta `REDIS_URL`. Salin `frontend/.env.example` ke `frontend/.env` jika alamat API berbeda. Jangan commit credential.
4. Buat database `simulasi_test` dengan charset `utf8mb4` bila belum ada. Jalankan `bun run db:migrate` untuk migration yang sudah ada. `db:generate` hanya diperlukan setelah schema diubah.
5. Untuk data lokal baru: `bun run db:seed`, `bun run db:seed-master`, `bun run db:seed-packages`, `bun run db:seed-business`. Seeder akun hanya berjalan di development dan membutuhkan `SEED_*` dari env. Seeder tidak menghapus data existing.
6. Jalankan `bun run dev:backend` dan `bun run dev:frontend` pada terminal terpisah. Periksa `GET http://localhost:4000/api/v1/ready`.
7. Dua domain: situs member di `http://localhost:3000` dan backoffice admin di `http://backoffice.localhost:3000` (Chrome dan Edge membuka `*.localhost` tanpa pengaturan DNS). Backend mengenalinya lewat `FRONTEND_ORIGIN` dan `ADMIN_ORIGIN` di `backend/.env`; frontend memanggil API lewat proxy Vite (`VITE_API_BASE_URL=/api/v1`) sehingga tiap domain punya cookie sesi sendiri. Akun staf hanya bisa masuk di backoffice, member hanya di situs member, dan `/api/v1/admin/*` hanya dijawab di backoffice. Hapus `ADMIN_ORIGIN` untuk kembali ke satu domain.

Pemeriksaan: `bun run test`, `bun run lint`, `bun run typecheck`, `bun run build`, `bun run db:audit`. Test integrasi membutuhkan MySQL dan Redis aktif serta akun seed lokal. Build frontend berada di `frontend/dist/`, build backend di `backend/dist/`.

## Arsitektur dan data

- Frontend memakai `apiClient` dengan cookie sesi HTTP only. Data kategori, soal, paket, ujian, profil, dashboard, transaksi, artikel, lead, dan tiket dibaca dari API. `frontend/src/services/mockData.ts` dipakai oleh seeder saja, bukan runtime UI.
- Backend dibagi menurut modul `auth`, `master`, `questions`, `packages`, `exam`, `payment`, dan `business`. Validasi masuk menggunakan Zod; permission diperiksa di server. MySQL menyimpan data utama, jawaban, snapshot soal, order, saldo, dan ledger. Redis menyimpan sesi, rate limit, cache katalog, draft import PDF, dan lock operasi kritis.
- Tabel utama: `users`, `categories`, `subcategories`, `questions`, `packages`, `package_questions`, `user_packages`, `attempts`, `top_up_plans`, `orders`, `point_ledger`, `point_corrections`, `articles`, `partner_leads`, `support_tickets`, `app_settings`.
- Migration Drizzle berurutan di `backend/drizzle/0000` sampai `0009`. Jalankan melalui `bun run db:migrate`; jangan menjalankan `drizzle-kit push` pada database berisi data.

## API utama

Semua path di bawah menggunakan prefiks `/api/v1`. Response sukses berbentuk `{ data: ... }` kecuali health/readiness; error berbentuk `{ error: { code, message } }`.

| Kelompok | Endpoint |
| --- | --- |
| Kesehatan | `GET /health`, `GET /ready` |
| Auth | `POST /auth/register`, `/auth/login`, `/auth/google`, `/auth/logout`, `/auth/guest`, `/auth/password/forgot`, `/auth/password/reset`, `/auth/password/change`; `GET /auth/me`, `/auth/config` |
| Publik | `GET /categories`, `/packages`, `/articles`, `/top-up-plans`; `POST /leads` |
| Admin master | `/admin/master/categories`, `/admin/master/subcategories/:id`, `/admin/questions`, `/admin/questions/import/preview`, `/admin/questions/import/confirm`, `/admin/packages` |
| Ujian | `POST /exam/attempts`, `GET /exam/attempts`, `/exam/attempts/active`, `/exam/attempts/:id`, `PUT /exam/attempts/:id/answers/:questionId`, `/exam/attempts/:id/flags/:questionId`, `POST /exam/attempts/:id/submit`, `/exam/packages/:id/purchase` |
| Transaksi | `GET /payment/plans`, `/payment/accounts`, `/payment/orders`, `/payment/orders/:id/proof`; `POST /payment/orders`, `/payment/orders/:id/confirm`, `/payment/orders/:id/proof` |
| Admin pembayaran | `POST /admin/payment/orders/:id/approve`, `/admin/payment/orders/:id/reject`; CRUD `/admin/payment/accounts`; `POST /admin/uploads/payment-images` |
| Logo aplikasi | `GET /branding`; `PUT /admin/settings/branding`; `POST /admin/uploads/branding-images` |
| Dashboard dan bisnis | `GET /member/data`, `/member/leaderboard`, `/admin/business/data`; `PUT /member/profile`; `POST /member/tickets`; admin routes untuk member, order, koreksi poin, artikel, dan lead |

Mutasi yang memakai cookie sesi wajib mengirim `Origin` yang sama dengan `FRONTEND_ORIGIN`; browser melakukannya otomatis. CORS hanya menerima origin tersebut. Endpoint admin menggunakan permission sesuai role, dan attempt hanya dapat diakses pemiliknya. Kunci jawaban serta pembahasan baru tersedia setelah attempt selesai. Timer dan skor dihitung di backend dari snapshot soal.

Panduan deploy ke VPS (Nginx, systemd, HTTPS, akun admin production, backup) ada di [docs/deploy.md](docs/deploy.md).

Top up poin memakai pembayaran manual lewat QRIS statis: super admin mengunggah gambar QRIS di menu Pengaturan; member membuat order, membayar nominal harga + kode unik 3 digit, lalu menekan Konfirmasi Pembayaran (tanpa bukti transfer); admin (role `finance` atau `super_admin`) mencocokkan nominal dengan mutasi dan menyetujui atau menolak di menu Transaksi. Poin masuk saat disetujui. Order yang belum dikonfirmasi kedaluwarsa setelah 24 jam. Bukti transfer dari order lama tetap privat (hanya pemilik dan admin). Tombol "Masuk dengan Google" aktif bila `GOOGLE_CLIENT_ID` diisi di env backend (hanya untuk akun member; akun staf tetap memakai email dan kata sandi). Lupa sandi mengirim tautan reset lewat SMTP (`SMTP_*` di env); tanpa SMTP di lokal, tautan dicetak ke console backend. Lihat [audit akhir](docs/final-audit.md) untuk hasil pengujian, batasan, dan syarat menuju production; audit tahap sebelumnya tetap tersedia di `docs/`.
