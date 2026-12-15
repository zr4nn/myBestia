# MyBestia

Aplikasi pencatatan perawatan satwa eksotis (reptil, amfibi, invertebrata, mamalia, burung) dengan data terisolasi per akun. Implementasi dari `mybestia_v3_produk.md` dan `mybestia_v3_teknis.md`.

Stack: React + Vite + Tailwind (frontend), Supabase (Auth, Postgres + RLS, Storage privat), Vercel (hosting + cron email).

## Struktur

```
mybestia-frontend/    SPA React (deploy root Vercel)
  api/                Serverless: cron pengingat & hapus akun
  src/pages/          Dashboard, Arsip, Kandang, Kultur, Pengingat, Pengaturan, Auth, Onboarding
  src/components/     Komponen UI
  src/services/       Lapisan service Supabase (bestiaService.js)
supabase/
  schema.sql          Skema v3 lengkap: tabel, trigger, RLS, Storage, due_reminders
  smoke-test.sql      Uji RLS + trigger (rollback otomatis)
  reset-legacy.sql    Reset tabel skema lama (khusus project tanpa data produksi)
  rollback.sql        Hapus seluruh objek v3 (khusus project uji)
mybestia-backend/     Eksperimen Express lama; tidak dipakai frontend v3
```

## 1. Setup database

Project Supabase harus **baru/kosong**. Jalankan berurutan di SQL Editor:

1. `supabase/reset-legacy.sql` — hanya bila project masih berisi tabel skema lama.
2. `supabase/schema.sql` — sekali. Membuat 10 tabel data + 9 lookup, RLS, bucket `animal-photos`, dan fungsi `due_reminders()`.
3. `supabase/smoke-test.sql` — verifikasi RLS/trigger (aman, semua di-rollback).

## 2. Auth Supabase Dashboard

- Email: aktif, wajib verifikasi.
- Google OAuth (P1): aktifkan provider, redirect `https://<project-ref>.supabase.co/auth/v1/callback`.
- Site URL: `https://<app>.vercel.app`.
- Redirect URLs: `https://<app>.vercel.app/**`, preview `https://*-<team>.vercel.app/**`, dev `http://localhost:5173/**`.
- SMTP kustom (Resend) untuk email verifikasi/reset agar tidak spam.

## 3. Environment

`mybestia-frontend/.env` (lokal) dan Vercel:

| Variabel | Lingkungan | Catatan |
|---|---|---|
| `VITE_SUPABASE_URL` | build | URL project |
| `VITE_SUPABASE_ANON_KEY` | build | aman di frontend, dibatasi RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | server-only | cron & hapus akun |
| `RESEND_API_KEY` | server-only | email pengingat |
| `CRON_SECRET` | server-only | verifikasi `Authorization: Bearer` |
| `REMINDER_FROM` | server-only | opsional, default `MyBestia <onboarding@resend.dev>` |

Jangan pernah memberi prefix `VITE_` pada service role key.

## 4. Jalankan lokal

```bash
cd mybestia-frontend
npm install
npm run dev      # http://localhost:5173
npm run build
npm run lint
```

## 5. Deploy Vercel

Root directory proyek: `mybestia-frontend`. `vercel.json` sudah berisi rewrite SPA dan cron harian `0 23 * * *` (06:00 WIB). Endpoint:

- `GET /api/cron/reminders` — mengirim satu ringkasan email per pengguna, hanya bila ada tugas jatuh tempo; menandai `reminder_states.last_notified_at`.
- `POST /api/delete-account` — hapus `auth.users` (cascade semua data) dengan verifikasi JWT.

Fitur hapus akun memerlukan deployment (serverless function). Di `npm run dev` Vite tidak menyediakan `/api`, jadi tombol hapus akun akan menampilkan pesan bahwa fitur butuh deployment.

## 6. Catatan implementasi

- Semua waktu disimpan `timestamptz`; tampilan dan perhitungan "hari ini" memakai `profiles.timezone`.
- Ringkasan `animals.last_fed/last_substrate_change/last_molted` hanya diubah trigger database.
- Hapus hewan = arsip. Hapus permanen hanya di halaman Arsip, dengan mengetik nama hewan.
- Foto privat di bucket `animal-photos`, path `<user_id>/<animal_id>/<uuid>.<ext>`, diakses via signed URL 1 jam. Foto dikompres di klien, maks 5 MB, JPG/PNG/WebP.
- Tidak termasuk v3: berbagi koleksi, kolaborasi, akun tim.

## 7. Checklist manual singkat

- Daftar → verifikasi email → masuk → onboarding.
- Tambah hewan + foto → reload → data tetap ada.
- Catat makan/substrate/molt → badge kartu berubah (trigger).
- Arsipkan hewan → hilang dari daftar aktif, muncul di Arsip, bisa dipulihkan.
- Atur jadwal di detail hewan → tugas muncul di `/pengingat` → snooze/dismiss.
- Jalankan cron dua kali tanpa log baru → email tidak dobel.
- Akun A tidak bisa melihat data akun B (lihat `supabase/smoke-test.sql`).
