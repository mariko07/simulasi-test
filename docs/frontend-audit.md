# Audit frontend existing

Sumber audit: `frontend/src/App.tsx`, `frontend/src/types/index.ts`, seluruh `views`, dan `frontend/src/services/store.ts`. Desain Google AI Studio tetap berada di komponen asal; pemindahan direktori tidak mengubah JSX atau CSS. Navigasi memakai state `currentView`, belum memakai router atau URL. Login/registrasi, kategori, subkategori, dan bank soal admin sekarang memakai API; modul bisnis lain masih memakai `appStore` dan data awal `mockData.ts`. Form autentikasi memakai session Redis; tombol role demo tetap simulasi lokal.

| Area | Halaman / alur existing | Kebutuhan backend berikutnya |
| --- | --- | --- |
| Publik | Beranda, keunggulan, kategori dan detail, detail paket, tryout gratis, harga poin, artikel dan detail, kemitraan, tentang, FAQ, syarat, privasi | Kategori dan subkategori sudah dari MySQL; paket, artikel, lead, konfigurasi konten berikutnya |
| Autentikasi | Modal login, registrasi, lupa sandi, role demo | Akun, hash sandi, session, dan otorisasi peran sudah tersedia; reset sandi masih simulasi |
| Member | Dashboard, katalog, paket saya, top up, transaksi, ledger poin, simulasi, progres, leaderboard, profil, bantuan | Paket milik member, order dan status pembayaran, ledger transaksional, riwayat dan analitik ujian, profil, tiket |
| Ujian | Pilih mode ujian/belajar, timer, jawab/tandai soal, selesai, skor dan pembahasan | Snapshot soal per attempt, batas waktu di server, simpan jawaban, penilaian, hasil dan pembahasan |
| Admin | Dashboard, anggota, bank soal, import soal, paket, order, ledger/koreksi poin, CMS artikel, lead, tiket, matriks role, pengaturan | CRUD kategori/subkategori/soal, review, dan import PDF sudah tersedia; modul admin lainnya berikutnya |

Entitas yang tampak pada tipe frontend: `UserProfile`, `Category`, `Question`, `ExamPackage`, `UserPackage`, `ExamAttempt`, `TopUpPlan`, `Order`, `PointLedger`, `PointCorrectionRequest`, `Article`, `LeadPartner`, dan `SupportTicket`. Skema Drizzle awal mencakup entitas tersebut beserta relasi paket-soal. Detail kontrak API bisnis, pembayaran sungguhan, autentikasi, dan migrasi data dummy adalah pekerjaan tahap berikutnya. Tidak ada dummy data yang diganti dengan panggilan API pada tahap ini.

Catatan bisnis penting dari store: pembelian paket mengurangi poin dan menambah ledger; pembayaran sukses menambah poin sekali saja; attempt menghitung skor dan progres; koreksi poin memerlukan jejak pengajuan/persetujuan. Operasi bisnis tersebut kelak perlu transaksi database dan otorisasi server. Redis kini menangani session dan rate limit auth.

Role API mengikuti matriks admin existing: `super_admin` semua permission; `editor_soal` menulis soal dan membaca member; `reviewer` meninjau soal dan artikel; `finance` membaca/menulis order serta membaca member; `customer_service` membaca order/member dan menangani tiket; `member` tidak memiliki permission admin. Tombol demo pada frontend tidak menerbitkan session atau permission server.
