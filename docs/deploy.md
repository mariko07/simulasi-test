# Deploy ke VPS

Panduan untuk VPS Ubuntu 22.04/24.04 dengan dua domain: situs member (`example.com`) dan backoffice admin (`backoffice.example.com`), satu build frontend, satu backend, satu database. Nginx menyajikan frontend hasil build dan meneruskan `/api/` ke backend Bun di `127.0.0.1:4000`. MySQL dan Redis berjalan di VPS yang sama dan hanya bisa diakses dari localhost. Ganti `example.com` dengan domain Anda di setiap langkah.

File pendukung ada di `deploy/`:

| File | Fungsi |
| --- | --- |
| `deploy/backend.env.example` | Template `backend/.env` production |
| `deploy/frontend.env.example` | Template `frontend/.env.production` |
| `deploy/simulasi-test-api.service` | Unit systemd untuk backend |
| `deploy/nginx.conf` | Site Nginx: frontend statis + proxy API |
| `deploy/update.sh` | Script update setelah ada perubahan kode |

## 1. Siapkan server

Arahkan DNS `A` record domain (dan `www`) **dan `backoffice`** ke IP VPS terlebih dahulu, karena certbot membutuhkannya. Jika DNS dikelola lewat Cloudflare, pakai mode DNS only (awan abu-abu) selama certbot berjalan: sertifikat gratis Cloudflare tidak mencakup nama dua tingkat seperti `backoffice.sub.example.com`.

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx mysql-server redis-server git curl unzip certbot python3-certbot-nginx

# Bun dipasang global agar bisa dipakai oleh user layanan
curl -fsSL https://bun.sh/install | bash
sudo install -m 755 ~/.bun/bin/bun /usr/local/bin/bun
bun --version

# Firewall: hanya SSH, HTTP, HTTPS
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

Redis dan MySQL bawaan Ubuntu sudah mendengarkan di localhost saja. Periksa dengan `sudo ss -tlnp | grep -E '3306|6379'`: alamatnya harus `127.0.0.1`.

## 2. User dan folder aplikasi

```bash
sudo adduser --system --group --home /var/www/simulasi-test --shell /bin/bash simulasi
sudo mkdir -p /var/lib/simulasi-test/uploads
sudo chown -R simulasi:simulasi /var/www/simulasi-test /var/lib/simulasi-test

# Izinkan user simulasi me-restart layanan saat update, tanpa sudo penuh
echo 'simulasi ALL=(root) NOPASSWD: /usr/bin/systemctl restart simulasi-test-api' | sudo tee /etc/sudoers.d/simulasi-test
sudo chmod 440 /etc/sudoers.d/simulasi-test
```

## 3. Database

Gunakan password acak yang kuat (misalnya hasil `openssl rand -base64 24`). Jika password mengandung karakter seperti `@ : / ? #`, karakter tersebut harus di-URL-encode di `DATABASE_URL`; cara paling mudah adalah memakai password huruf dan angka saja.

```bash
sudo mysql <<'SQL'
CREATE DATABASE simulasi_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- Backend terhubung lewat TCP ke 127.0.0.1; user localhost dipakai untuk akses CLI.
CREATE USER 'simulasi'@'127.0.0.1' IDENTIFIED BY 'GANTI_PASSWORD_KUAT';
CREATE USER 'simulasi'@'localhost' IDENTIFIED BY 'GANTI_PASSWORD_KUAT';
GRANT ALL PRIVILEGES ON simulasi_test.* TO 'simulasi'@'127.0.0.1';
GRANT ALL PRIVILEGES ON simulasi_test.* TO 'simulasi'@'localhost';
SQL
```

## 4. Ambil kode dan isi konfigurasi

Semua langkah berikut dijalankan sebagai user `simulasi`:

```bash
sudo -iu simulasi
cd /var/www/simulasi-test
git clone <URL_REPO> .          # repo privat: pakai deploy key SSH
git checkout main

cp deploy/backend.env.example backend/.env
nano backend/.env               # isi FRONTEND_ORIGIN, DATABASE_URL, dan SMTP_*
chmod 600 backend/.env

cp deploy/frontend.env.example frontend/.env.production
```

`FRONTEND_ORIGIN` (situs member) dan `ADMIN_ORIGIN` (backoffice) harus persis sama dengan alamat yang tampil di browser, misalnya `https://example.com` dan `https://backoffice.example.com`, tanpa garis miring di akhir. Dengan `ADMIN_ORIGIN` terisi, API berjalan dalam mode dua domain: akun staf hanya bisa masuk di backoffice, member hanya di situs member, dan `/api/v1/admin/*` hanya dijawab di backoffice. Kosongkan `ADMIN_ORIGIN` untuk kembali ke satu domain. Jika situs juga diakses lewat `www`, pilih satu alamat dan arahkan yang lain ke sana. Request dengan origin berbeda akan ditolak (`CSRF_REJECTED`).

## 5. Install, build, migrasi, akun admin

```bash
bun install --frozen-lockfile
bun run --cwd frontend build    # hasil di frontend/dist
bun run db:migrate
```

Seeder demo sengaja tidak berjalan di production. Buat akun admin pertama dengan `admin:create`. Perintah `read -s` membaca password tanpa menampilkannya dan tanpa menyimpannya di riwayat shell:

```bash
read -rp 'Email admin: ' ADMIN_EMAIL
read -rsp 'Password admin (min 12 karakter): ' ADMIN_PASSWORD; echo
ADMIN_EMAIL="$ADMIN_EMAIL" ADMIN_PASSWORD="$ADMIN_PASSWORD" ADMIN_NAME='Super Admin' bun run admin:create
unset ADMIN_PASSWORD
exit                            # kembali ke user sudo
```

Untuk mengganti password admin yang sudah ada, ulangi perintah tersebut dengan tambahan `ADMIN_RESET_PASSWORD=1`. Script menolak mengubah akun member menjadi admin.

Kategori, paket, dan soal kemudian diisi lewat panel admin.

### Rekening dan QRIS untuk top up

Masuk sebagai super admin, buka **Pengaturan**, lalu di bagian **Rekening & QRIS Pembayaran** tambahkan minimal satu metode: rekening bank (nama bank, nomor, atas nama) atau QRIS (upload gambar QR statis dari bank/penyedia QRIS). Sebelum ada metode aktif, member tidak bisa membuat order top up.

Alur pembayaran: member memilih paket dan metode, mentransfer **harga + kode unik 3 digit** (misalnya Rp50.127), lalu mengunggah bukti. Order masuk ke menu **Transaksi** dengan status *Menunggu Verifikasi*. Admin dengan role `finance` atau `super_admin` mencocokkan nominal itu dengan mutasi rekening/QRIS, lalu menekan **Setujui** (poin langsung masuk) atau **Tolak** dengan alasan. Order tanpa bukti kedaluwarsa otomatis setelah 24 jam. Bukti transfer disimpan privat di `UPLOAD_DIR/proofs`.

### Email reset password (SMTP)

Fitur "Lupa sandi" mengirim tautan reset yang berlaku 30 menit. Isi `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, dan `MAIL_FROM` di `backend/.env`, lalu restart layanan. Untuk Gmail gunakan App Password (aktifkan verifikasi 2 langkah, lalu buat di pengaturan keamanan akun Google); untuk volume lebih besar gunakan layanan seperti Brevo atau Mailgun dan atur SPF/DKIM domain agar email tidak masuk spam. Tanpa `SMTP_HOST`, permintaan reset di production ditolak dengan pesan bahwa fitur belum tersedia.

## 6. Jalankan backend dengan systemd

```bash
sudo cp /var/www/simulasi-test/deploy/simulasi-test-api.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now simulasi-test-api
sudo systemctl status simulasi-test-api
curl -s http://127.0.0.1:4000/api/v1/ready
```

Log: `journalctl -u simulasi-test-api -f`. Layanan otomatis hidup lagi setelah crash atau reboot.

## 7. Nginx dan HTTPS

```bash
sudo cp /var/www/simulasi-test/deploy/nginx.conf /etc/nginx/sites-available/simulasi-test
sudo sed -i 's/example\.com/DOMAIN_ANDA/g' /etc/nginx/sites-available/simulasi-test
sudo ln -s /etc/nginx/sites-available/simulasi-test /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx

sudo certbot --nginx -d DOMAIN_ANDA -d www.DOMAIN_ANDA -d backoffice.DOMAIN_ANDA --redirect
```

`nginx.conf` berisi dua blok `server` (member dan backoffice). Keduanya wajib memakai `proxy_set_header Host $host` pada `/api/`, karena API membedakan kedua situs dari header Host. Jangan memakai `default_server`, agar domain lain di VPS yang sama tidak jatuh ke situs ini.

Certbot menambahkan blok HTTPS dan redirect dari HTTP, lalu memperpanjang sertifikat otomatis. HTTPS wajib: di production cookie sesi bertanda `Secure`, sehingga login tidak berfungsi lewat HTTP biasa.

Nginx harus membaca `frontend/dist`. Jika halaman memberi 403, pastikan folder induknya dapat dibaca: `sudo chmod 755 /var/www/simulasi-test`.

## 8. Periksa hasil

- `https://DOMAIN_ANDA/api/v1/ready` mengembalikan status siap untuk MySQL dan Redis.
- Halaman utama tampil di `https://DOMAIN_ANDA`, dan login member (email/kata sandi dan Google) berhasil. Di sana tidak ada akses admin.
- `https://backoffice.DOMAIN_ANDA` menampilkan halaman login backoffice tanpa daftar dan tombol Google. Login dengan akun admin berhasil; login dengan akun member ditolak.
- Akun admin yang dicoba di `https://DOMAIN_ANDA` ditolak, dan `https://DOMAIN_ANDA/api/v1/admin/permissions` mengembalikan 403 `ADMIN_DOMAIN_ONLY`.
- Sertifikat `backoffice.DOMAIN_ANDA` valid untuk nama itu (`echo | openssl s_client -connect backoffice.DOMAIN_ANDA:443 -servername backoffice.DOMAIN_ANDA | openssl x509 -noout -ext subjectAltName`).
- Upload gambar soal di panel admin, lalu pastikan gambar tampil di ruang ujian.
- Tambahkan rekening/QRIS, buat order top up dengan akun member, upload bukti, lalu setujui dari menu Transaksi dan pastikan poin bertambah.
- Coba "Lupa sandi" dengan email Anda sendiri dan pastikan email reset diterima.

## Dua domain: catatan penting

- Sesi login tersimpan di cookie per domain (cookie tanpa atribut `Domain`), jadi login di `example.com` tidak ikut ke `backoffice.example.com` dan sebaliknya. Admin yang tadinya login di domain member harus login ulang di backoffice.
- Google Sign-In hanya untuk member: daftarkan `https://example.com` di Authorized JavaScript origins, tidak perlu mendaftarkan backoffice.
- Tautan reset kata sandi untuk akun staf mengarah ke backoffice, untuk member ke situs member.

## Update rutin

Setelah perubahan di-push ke branch `main`:

```bash
sudo -iu simulasi bash /var/www/simulasi-test/deploy/update.sh
```

Script menarik kode, memasang dependency, mem-build frontend, menjalankan migration, me-restart backend, lalu menunggu `/ready`. Gunakan `BRANCH=nama-branch` untuk branch lain.

## Backup

Data penting ada di MySQL dan folder `/var/lib/simulasi-test/uploads`. Contoh backup harian lewat `sudo crontab -e`:

```cron
30 2 * * * mysqldump --single-transaction simulasi_test | gzip > /var/backups/simulasi_test-$(date +\%F).sql.gz
45 2 * * * tar -czf /var/backups/uploads-$(date +\%F).tar.gz -C /var/lib/simulasi-test uploads
0 3 * * * find /var/backups \( -name 'simulasi_test-*' -o -name 'uploads-*' \) -mtime +14 -delete
```

Simpan salinan backup di luar VPS juga. Redis hanya berisi sesi, cache, dan rate limit, jadi tidak perlu di-backup; bila Redis kosong, pengguna cukup login ulang.

## Batasan yang masih berlaku

Lihat juga [audit akhir](final-audit.md).

- Pembayaran diverifikasi manual oleh admin (tanpa payment gateway), jadi poin masuk setelah admin menyetujui, bukan seketika.
- Password admin juga dapat diganti dari server dengan `admin:create` dan `ADMIN_RESET_PASSWORD=1`, misalnya bila SMTP bermasalah.
- Import PDF hanya untuk PDF berbasis teks (tanpa OCR).
