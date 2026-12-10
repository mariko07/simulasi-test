# Tahap 7 — Final Functional Testing & Bug Fixing

Status per 8 Desember 2026: pemeriksaan dan perbaikan lokal selesai; gate production dari audit Tahap 6 tetap terbuka dan bukan cakupan Tahap 7 ini.

## Dasar pekerjaan

Branch `develop` masih memuat migrasi monorepo yang belum di-commit: frontend React/Vite dipindah ke `frontend/`, backend Hono/Bun/MySQL/Redis ada di `backend/`, dan audit Tahap 1–6 ada di `docs/`. Tidak ada catatan hasil Tahap 7 sebelum pemeriksaan ini. Implementasi dan seed existing tidak diulang.

## Pemeriksaan dan perbaikan

- MySQL Laragon dan Redis lokal diaktifkan tanpa menghapus atau menginisialisasi ulang data. Audit menemukan 16 tabel termasuk tabel migrasi, 18 foreign key, 49 index, dan 0 anomali untuk saldo negatif, jumlah soal paket, atau kredit top up ganda.
- Regression backend: 13 test lulus, 176 assertion. Cakupannya meliputi auth, izin, CRUD master/soal/paket, import PDF, ujian, timeout, scoring, pembelian, top up, ledger, dashboard, artikel, lead, dan tiket.
- Smoke browser tanpa screenshot: 11 halaman publik pada lebar 1440, 768, 390, dan 320 px; tombol masuk dari menu 320 px; login akun seed member/admin; 10 halaman member dan 12 halaman admin. Tidak ada error JavaScript, respons HTTP 5xx, atau overflow setelah perbaikan.
- Bug yang diperbaiki: navbar publik menyebabkan overflow horizontal 9 px pada lebar 390 dan 63 px pada lebar 320. Jarak navbar diperbaiki; pada lebar di bawah 360 px tombol masuk/daftar ditempatkan di menu ponsel. Desain desktop dan alur autentikasi tetap digunakan.
- `bun run lint`, `bun run typecheck`, dan `bun run build` lulus.

## Batas verifikasi

Smoke browser memeriksa render, login, navigasi, error runtime, dan overflow; setiap tombol, form, serta interaksi ujian belum dijalankan secara end to end melalui browser. Test integrasi backend mencakup proses bisnis tersebut pada level API. Uji beban belum dilakukan. Payment gateway nyata, reset sandi via email, OCR dan gambar PDF, kurasi soal per subbagian, serta advisory dependency development tetap merupakan kebutuhan sebelum production seperti tercatat pada audit Tahap 6. Tidak ada push, merge, deployment, atau pekerjaan Tahap 8.

## Lanjutan final testing, 8 Desember 2026

Pengujian lanjutan memakai database baru `simulasi_test_stage7_1796738172370` dan Redis sementara port 6380. Database `simulasi_test` dan Redis port 6379 tidak dibersihkan atau diubah oleh pengujian ini. Migration dan seed dijalankan hanya pada database baru. File `backend/.env.stage7` berisi konfigurasi lokal dan diabaikan Git.

Empat bug baru ditemukan dan diperbaiki:

1. Deep link halaman member yang meminta login kembali ke dashboard umum, bukan halaman tujuan. Tujuan redirect kini disimpan sebelum membuka modal autentikasi.
2. Perpindahan dari hasil ujian ke paket lain masih menampilkan attempt lama. State ruang ujian kini direset saat paket/attempt berubah.
3. Petunjuk ujian menampilkan `0 Butir` sebelum sesi dimulai. Jumlah soal sekarang memakai total paket sampai snapshot attempt tersedia.
4. ID attempt tidak masuk ke URL saat ujian dimulai. Refresh setelah timeout dapat kehilangan halaman hasil. URL sekarang menyimpan ID attempt saat mulai atau memulihkan sesi.

Browser end to end tanpa screenshot lulus untuk registrasi, login, filter katalog, pembelian paket, autosave jawaban, penanda ragu, timer, refresh, pembatalan dan konfirmasi submit, scoring, pembahasan, filter hasil, mode belajar, dan timeout tamu setelah refresh. Browser juga menguji FAQ, filter artikel, navigasi detail kategori/artikel, form lead, profil, tiket, top up simulator, riwayat transaksi dan pembahasan, pencarian member/order, perubahan status lead, CRUD kategori/subkategori/soal/paket, artikel create/update, dan import PDF dari upload sampai konfirmasi. Halaman publik, member, dan admin yang diuji pada audit awal tetap lolos smoke render. UI tidak memiliki pagination; tidak ada kontrol pagination untuk diuji.

Uji beban lokal bertahap pada 5, 10, 20, dan 40 pengguna bersamaan menghasilkan 0 error. Pada 40 pengguna, p95 login 901 ms, mulai ujian/ambil soal 202 ms, ambil attempt 56 ms, autosave 65 ms, dan submit 128 ms. MySQL mencatat `Slow_queries=0`, puncak koneksi 19, Redis mencatat 0 rejected connection dan 0 eviction; backend `/ready` tetap `ready`. Ini pengukuran lokal singkat, bukan kapasitas production.

Regression akhir: 13 test backend lulus dengan 176 assertion, lint, type checking, build production, dan audit database lulus. `bun audit` masih melaporkan satu advisory moderat pada `esbuild@0.18.20` melalui `@esbuild-kit/core-utils` dari `drizzle-kit`. Drizzle Kit 0.31.11 sudah versi terbaru dan masih menarik loader lama tersebut; tidak ada update vendor yang kompatibel saat pemeriksaan. Override lintas rentang versi tidak diterapkan karena berisiko pada tooling migration.

Batas tersisa: pengujian klik setiap kontrol UI secara individual dan uji beban lebih lama/besar belum dilakukan. Beberapa area tidak memiliki aksi CRUD lengkap dalam rancangan UI existing, termasuk artikel tanpa tombol hapus dan tiket admin yang hanya dibaca; alur tersebut tidak ditambah di Tahap 7. Requirement vendor production dari audit Tahap 6 tetap terbuka. Tidak ada push, merge, deployment, atau pekerjaan Tahap 8.
