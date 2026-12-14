# SI-SURAT — Sistem Informasi Pengelolaan & Pengarsipan Surat Sekolah

Aplikasi web full-stack untuk mendigitalisasi siklus persuratan sekolah:
pengajuan surat oleh pemohon → verifikasi & konsep oleh Tata Usaha (TU) →
validasi/revisi oleh Kepala Sekolah → penomoran otomatis → pengarsipan digital
dan backup data.

## Tech Stack

| Komponen | Teknologi |
| --- | --- |
| Framework | Next.js 15 (App Router) + TypeScript |
| Styling | Tailwind CSS (dark/light mode, responsif) |
| Database & ORM | Supabase PostgreSQL + Prisma (`DATABASE_URL` 6543 pooler, `DIRECT_URL` 5432) |
| File Storage | Supabase Storage — bucket publik `persyaratan-surat` & `arsip-surat` |
| Autentikasi | Login satu pintu `/login` (bcrypt + JWT httpOnly cookie) |
| RBAC | Middleware proteksi rute: `PEMOHON`, `TU`, `KEPSEK` |

## Fitur per Role

- **PEMOHON (`/pemohon`)** — dashboard status, ajukan surat (upload PDF/JPG/PNG
  maks 10 MB), kelola permohonan (edit terkunci kecuali *Menunggu Verifikasi*,
  lihat alasan penolakan), pratinjau/unduh/cetak salinan surat terbit.
- **TU (`/tu`)** — dashboard statistik, verifikasi/tolak permohonan masuk,
  buat konsep surat dari template (DRAFT → MENUNGGU_KEPSEK, perbaiki REVISI,
  hapus draf), arsipkan surat disetujui (upload scan + kata kunci), pencarian
  arsip, ekspor backup `.json` + log `RiwayatBackup`.
- **KEPSEK (`/kepsek`)** — dashboard, persetujuan konsep: **Setuju** (transaksi
  `prisma.$transaction` → `MAX(nomorUrut)+1` tahun berjalan → nomor resmi
  `{001}/{kodeSurat}/SD-KRP/{BULAN_ROMAWI}/{TAHUN}` → Surat `DISETUJUI` +
  Permohonan `SELESAI`) atau **Minta Revisi** (catatan wajib), pencarian arsip
  read-only.

## Struktur

```
prisma/
  schema.prisma      # User, JenisSurat, Permohonan, Surat, ArsipSurat, RiwayatBackup
  seed.ts            # akun pemohon/tu/kepsek + 3 JenisSurat
src/
  middleware.ts      # proteksi sesi & role (edge)
  lib/               # auth, db (prisma/supabase/demo), nomor-surat, supabase, format, types
  components/        # AppShell (sidebar per role), Modal, Toast, PreviewSuratModal (siap cetak)
  app/
    login/           # login satu pintu
    pemohon/         # dashboard, ajukan, kelola, salinan
    tu/              # dashboard, permohonan, konsep, arsip, backup
    kepsek/          # dashboard, persetujuan, arsip
    api/             # auth/login|logout, permohonan, surat, surat/approve, arsip, backup
```

## Menjalankan Lokal

```bash
npm install
cp .env.example .env.local   # isi DATABASE_URL, DIRECT_URL, kunci Supabase, JWT_SECRET
npm run db:generate          # generate Prisma client
npm run db:push             # sinkronkan skema ke Supabase (sekali jalan)
npm run db:seed             # isi data demo (opsional)
npm run dev                 # http://localhost:3000
```

> Tanpa `DATABASE_URL` aplikasi tetap jalan dalam **mode demo** (data
> in-memory) untuk keperluan pratinjau; dengan kunci Supabase saja ia memakai
> **mode Supabase REST**; dengan `DATABASE_URL` terisi ia memakai **Prisma**.

### Akun demo

| Username | Password | Role |
| --- | --- | --- |
| `pemohon` | `password123` | Pemohon (Budi Santoso) |
| `tu` | `password123` | Tata Usaha (Siti Rahayu) |
| `kepsek` | `password123` | Kepala Sekolah (Dr. H. Ahmad Fauzi) |

## Environment Variables

Lihat [.env.example](.env.example):

- `DATABASE_URL` (pooler :6543) & `DIRECT_URL` (:5432) — Supabase → Project Settings → Database
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- `JWT_SECRET` — acak minimal 32 karakter
- `NEXT_PUBLIC_SCHOOL_NAME`, `NEXT_PUBLIC_SCHOOL_CODE`, `NEXT_PUBLIC_SCHOOL_ADDRESS`

## Build Produksi

```bash
npm run build   # prisma generate && next build
npm start
```
