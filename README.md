# CHAT Backend, Tahap 1

Node.js (tanpa framework) untuk: daftar, login, profil, cari nomor, dan chat pribadi.
Berjalan lokal (SQLite) dan siap di-deploy ke Vercel (Postgres).

Status jujur:
- Diuji: 20 tes otomatis lulus di Node 22 dengan SQLite (`npm test`).
- **Belum diuji:** mode Postgres (`DATABASE_URL`) dan deploy di Vercel. Kodenya sudah disiapkan, tapi belum pernah dijalankan di sana.
- **APK belum tersambung** ke backend ini. Itu langkah berikutnya.
- Nomor HP **tidak diverifikasi OTP** (OTP SMS berbayar). Siapa pun bisa mendaftar dengan nomor yang belum terdaftar.

## Jalankan lokal (Termux atau PC)

Butuh Node 22.5 atau lebih baru (memakai `node:sqlite` bawaan).

    pkg install nodejs        # Termux
    cd chat-backend
    cp .env.example .env      # lalu isi JWT_SECRET dan DEVELOPER_PHONES
    node server.js

Buat JWT_SECRET: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

Tes: `npm test`

Coba cepat:

    curl -s localhost:3000/api/health
    curl -s -X POST localhost:3000/api/auth/register -H 'Content-Type: application/json' \
      -d '{"phone":"+628123456789","name":"Alfa","password":"rahasia123"}'

## Deploy ke Vercel (paket gratis)

1. Simpan folder `chat-backend` di repositori Git (GitHub). Jangan commit `.env`.
2. Siapkan database Postgres gratis dari penyedia pilihanmu (mis. Neon atau Supabase, bisa juga lewat Vercel Marketplace). **Cek kuota gratis terbaru di situs mereka**, gue belum memverifikasinya. Ambil connection string-nya.
3. Di Vercel: Add New Project, pilih repositori, **Root Directory = `chat-backend`**.
4. Isi Environment Variables:
   - `JWT_SECRET` (wajib, string acak panjang)
   - `DATABASE_URL` (connection string Postgres)
   - `DEVELOPER_PHONES` (opsional, mis. `+628123456789`; nomor ini jadi Developer saat mendaftar)
   - `START_COINS` (opsional, default 500)
5. Deploy. Tabel dibuat otomatis saat permintaan pertama.
6. Cek `https://<proyekmu>.vercel.app/api/health`, harus mengembalikan `{"ok":true,"db":"postgres",...}`.

Catatan Vercel:
- Fungsi Vercel tidak bisa menjadi server WebSocket, jadi realtime memakai **polling** (lihat di bawah).
- Paket Hobby untuk penggunaan non-komersial dan bisa dijeda bila kuota habis.
- Semua rute lewat satu fungsi `api/index.js` (rewrite di `vercel.json`).
- Pembatas laju di memori hanya per instance (pengaman tambahan). Pembatasan login gagal disimpan di database.
- Daftarkan Developer pertama lewat `DEVELOPER_PHONES`, bukan lewat aplikasi.

## API

Semua respons JSON. Kesalahan: `{"error":"pesan"}`. Header untuk rute berlogin: `Authorization: Bearer <token>`.
Token berlaku 30 hari dan dicabut saat password diganti.

| Metode | Rute | Isi |
|---|---|---|
| GET | /api/health | cek server dan database |
| POST | /api/auth/register | `{phone, name, password, country?, lang?}` -> `{token, user}` |
| POST | /api/auth/login | `{phone, password}` -> `{token, user}` (5 gagal per 15 menit mengunci nomor itu) |
| GET | /api/me | profil sendiri (termasuk koin) |
| PATCH | /api/me | `{name?, bio?, lang?, country?}` (role dan koin tidak bisa diubah) |
| POST | /api/me/password | `{oldPassword, newPassword}` -> token baru |
| GET | /api/users/lookup?phone=+62... | cari pengguna dari nomor |
| GET | /api/conversations | daftar chat + jumlah belum dibaca |
| POST | /api/conversations | `{phone}` atau `{userId}` -> buat atau ambil chat pribadi |
| GET | /api/conversations/:id/messages | `?limit=50` terbaru, `?since=<ts>` pesan baru, `?before=<ts>` riwayat lama |
| POST | /api/conversations/:id/messages | `{text, replyTo?}` (maks 4000 karakter) |
| POST | /api/conversations/:id/read | tandai sudah dibaca |
| PATCH | /api/messages/:id | `{text}` edit (hanya pengirim, dalam 15 menit) |
| DELETE | /api/messages/:id | hapus (hanya pengirim, jadi "Pesan dihapus") |

### Polling (realtime sederhana)
Saat layar chat terbuka, aplikasi memanggil `GET .../messages?since=<ts pesan terakhir>` tiap 2 sampai 4 detik.
`since` memakai `>=` supaya pesan dengan milidetik sama tidak terlewat, jadi **klien harus membuang duplikat berdasarkan `id`**.
Respons memuat `peerLastRead` (untuk centang dibaca) dan `serverTime`.
Saat di daftar chat, panggil `GET /api/conversations` tiap 5 sampai 10 detik. Jangan polling saat aplikasi di latar belakang.
Perhatikan kuota panggilan fungsi di Vercel, polling cepat dengan banyak pengguna bisa menghabiskannya.

## Keamanan yang sudah ada
- Password di-hash scrypt + salt, perbandingan konstan waktu. Tidak pernah dikembalikan oleh API.
- Token JWT HS256 dengan rahasia dari env, ada versi token (dicabut saat ganti password), akun diblokir langsung ditolak.
- Role dan koin hanya dari server. Klien tidak bisa mengubahnya.
- Login: pesan galat sama untuk nomor tak terdaftar dan password salah, kunci setelah 5 gagal.
- Bukan anggota percakapan mendapat 404 yang sama dengan percakapan yang tidak ada.
- Batas ukuran isi 100 KB, validasi semua input, semua query berparameter.

## Belum ada (tahap berikutnya)
Grup, channel, status, media, dompet/Shop/redeem, strike dan moderasi, arcade di server, notifikasi push, OTP, dan penyambungan APK.
Struktur tabel `txns` sudah disiapkan sebagai ledger koin.
