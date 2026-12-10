# Simulasi Test

Monorepo aplikasi Simulasi Test berdasarkan frontend Google AI Studio. `frontend/` menggunakan React, TypeScript, Vite (port 3000). `backend/` menggunakan Hono, Bun, TypeScript, Drizzle ORM, MySQL `simulasi_test`, Redis, Zod, dan REST API (port 4000). `docs/` menyimpan audit fitur dan keputusan implementasi.

## Menjalankan lokal

1. Siapkan Bun, MySQL, dan Redis. Pada Windows, MySQL Laragon dan Redis lokal dapat dipakai.
2. Jalankan `bun install` dari root.
3. Salin `backend/.env.example` ke `backend/.env` dan isi `DATABASE_URL` serta `REDIS_URL`. Salin `frontend/.env.example` ke `frontend/.env` jika alamat API berbeda. Jangan commit credential.
4. Buat database `simulasi_test` dengan charset `utf8mb4` bila belum ada. Jalankan `bun run db:migrate` untuk migration yang sudah ada. `db:generate` hanya diperlukan setelah schema diubah.
5. Untuk data lokal baru: `bun run db:seed`, `bun run db:seed-master`, `bun run db:seed-packages`, `bun run db:seed-business`. Seeder akun hanya berjalan di development dan membutuhkan `SEED_*` dari env. Seeder tidak menghapus data existing.
6. Jalankan `bun run dev:backend` dan `bun run dev:frontend` pada terminal terpisah. Periksa `GET http://localhost:4000/api/v1/ready`.

Pemeriksaan: `bun run test`, `bun run lint`, `bun run typecheck`, `bun run build`, `bun run db:audit`. Test integrasi membutuhkan MySQL dan Redis aktif serta akun seed lokal. Build frontend berada di `frontend/dist/`, build backend di `backend/dist/`.

## Arsitektur dan data

- Frontend memakai `apiClient` dengan cookie sesi HTTP only. Data kategori, soal, paket, ujian, profil, dashboard, transaksi, artikel, lead, dan tiket dibaca dari API. `frontend/src/services/mockData.ts` dipakai oleh seeder saja, bukan runtime UI.
- Backend dibagi menurut modul `auth`, `master`, `questions`, `packages`, `exam`, `payment`, dan `business`. Validasi masuk menggunakan Zod; permission diperiksa di server. MySQL menyimpan data utama, jawaban, snapshot soal, order, saldo, dan ledger. Redis menyimpan sesi, rate limit, cache katalog, draft import PDF, dan lock operasi kritis.
- Tabel utama: `users`, `categories`, `subcategories`, `questions`, `packages`, `package_questions`, `user_packages`, `attempts`, `top_up_plans`, `orders`, `point_ledger`, `point_corrections`, `articles`, `partner_leads`, `support_tickets`.
- Migration Drizzle berurutan di `backend/drizzle/0000` sampai `0007`. Jalankan melalui `bun run db:migrate`; jangan menjalankan `drizzle-kit push` pada database berisi data.

## API utama

Semua path di bawah menggunakan prefiks `/api/v1`. Response sukses berbentuk `{ data: ... }` kecuali health/readiness; error berbentuk `{ error: { code, message } }`.

| Kelompok | Endpoint |
| --- | --- |
| Kesehatan | `GET /health`, `GET /ready` |
| Auth | `POST /auth/register`, `/auth/login`, `/auth/logout`, `/auth/guest`; `GET /auth/me` |
| Publik | `GET /categories`, `/packages`, `/articles`, `/top-up-plans`; `POST /leads` |
| Admin master | `/admin/master/categories`, `/admin/master/subcategories/:id`, `/admin/questions`, `/admin/questions/import/preview`, `/admin/questions/import/confirm`, `/admin/packages` |
| Ujian | `POST /exam/attempts`, `GET /exam/attempts`, `/exam/attempts/active`, `/exam/attempts/:id`, `PUT /exam/attempts/:id/answers/:questionId`, `/exam/attempts/:id/flags/:questionId`, `POST /exam/attempts/:id/submit`, `/exam/packages/:id/purchase` |
| Transaksi | `GET /payment/plans`, `/payment/orders`; `POST /payment/orders`, `/payment/webhook` |
| Dashboard dan bisnis | `GET /member/data`, `/member/leaderboard`, `/admin/business/data`; `PUT /member/profile`; `POST /member/tickets`; admin routes untuk member, order, koreksi poin, artikel, dan lead |

Mutasi yang memakai cookie sesi wajib mengirim `Origin` yang sama dengan `FRONTEND_ORIGIN`; browser melakukannya otomatis. CORS hanya menerima origin tersebut. Endpoint admin menggunakan permission sesuai role, dan attempt hanya dapat diakses pemiliknya. Kunci jawaban serta pembahasan baru tersedia setelah attempt selesai. Timer dan skor dihitung di backend dari snapshot soal.

Pembelian poin production dinonaktifkan sampai adapter `PaymentProvider` nyata didaftarkan. Simulator order hanya aktif saat `NODE_ENV=development`. Pemulihan password melalui email belum tersedia. Lihat [audit akhir](docs/final-audit.md) untuk hasil pengujian, batasan, dan syarat menuju production; audit tahap sebelumnya tetap tersedia di `docs/`.
