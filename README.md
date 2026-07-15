# EduSmart School ERP

Fondasi aplikasi web SaaS multi-sekolah untuk administrasi akademik, pembelajaran, perpustakaan, keuangan, dan komunikasi sekolah. Antarmuka dan dokumentasi utama menggunakan bahasa Indonesia.

Tahap yang tersedia pada repository ini adalah **Tahap 1 — analisis, arsitektur, dan setup proyek dasar**. Ini bukan klaim bahwa seluruh modul bisnis sudah selesai.

## Yang sudah selesai

- Next.js App Router, React, TypeScript strict, Tailwind CSS, dan shadcn/ui.
- Prisma 7 dengan PostgreSQL driver adapter dan bootstrap schema untuk sekolah, pengaturan, paket, langganan, user, RBAC, serta audit log.
- Pola tenant context dan unit test yang menolak akses lintas sekolah.
- REST API v1 dan health endpoint `GET /api/v1/health`.
- Dockerfile production multi-stage, output standalone, user non-root, dan Docker Compose PostgreSQL 18 + aplikasi.
- ESLint, Prettier, Vitest, coverage, type-check, dan scripts quality gate.
- Security headers dasar dan `x-powered-by` dinonaktifkan.
- Dokumen analisis, arsitektur, ERD, struktur folder, route, API, dan matriks RBAC.

## Belum selesai pada tahap ini

- Migration awal, schema domain akademik lengkap, seed data Indonesia, dan akun demo (Tahap 2).
- Authentication/session, rate limit, middleware/proxy, dan implementasi RBAC (Tahap 3).
- Dashboard serta seluruh CRUD/domain module (Tahap 4 dan seterusnya).
- PWA penuh, worker import/export, provider notifikasi, dan AI provider.

Kredensial demo pada brief (`Demo12345`) baru akan aktif setelah seeder Tahap 2 dan authentication Tahap 3 selesai. Jangan memakai password demo di lingkungan produksi.

## Stack yang dikunci

| Komponen      | Versi awal       |
| ------------- | ---------------- |
| Next.js       | 16.2.10          |
| React         | 19.2.4           |
| Tailwind CSS  | 4.x              |
| shadcn CLI/UI | 4.13.0 / Base UI |
| Prisma ORM    | 7.8.0            |
| PostgreSQL    | 18.4 container   |
| TypeScript    | 5.x strict       |
| Vitest        | 4.1.10           |

## Prasyarat

- Node.js 24 LTS direkomendasikan (minimum Prisma/Next yang kompatibel perlu dipenuhi).
- npm yang disertakan Node.js.
- PostgreSQL 18, atau Docker Desktop dengan Docker Compose.

## Menjalankan secara lokal

1. Salin environment example:

   ```bash
   cp .env.example .env
   ```

   Di Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

2. Sesuaikan `APP_SECRET`, password database, dan `DATABASE_URL`.
3. Instal dependency dan generate Prisma Client:

   ```bash
   npm install
   npm run db:generate
   ```

4. Nyalakan PostgreSQL. Bila memakai Docker hanya untuk database:

   ```bash
   docker compose up database -d
   ```

5. Jalankan aplikasi:

   ```bash
   npm run dev
   ```

6. Buka `http://localhost:3000` dan health API di `http://localhost:3000/api/v1/health`.

Schema bootstrap belum memiliki migration pada Tahap 1. Migration pertama dan seed akan dibuat setelah schema domain Tahap 2 selesai direview.

## Menjalankan semuanya dengan Docker Compose

```bash
docker compose up --build
```

Aplikasi tersedia pada `http://localhost:3000`, PostgreSQL pada `localhost:5432`. Nilai default Compose hanya untuk development. Untuk staging/produksi, isi secret melalui secret manager atau environment runtime.

## Quality gate

```bash
npm run lint
npm run type-check
npm run test
npm run build
```

Atau jalankan tiga pemeriksaan cepat sekaligus:

```bash
npm run quality
```

Perintah database:

```bash
npm run db:validate
npm run db:generate
npm run db:migrate
npm run db:studio
```

## Struktur penting

```text
docs/                   Dokumen desain dan kontrak
prisma/schema.prisma    Bootstrap schema tahap fondasi
src/app/                Page dan Route Handler
src/components/ui/      Primitive shadcn/ui
src/constants/          Konstanta bersama
src/lib/api/            Kontrak respons REST
src/lib/db/             Prisma client server-only
src/lib/env/            Validasi environment
src/lib/tenant/         Tenant boundary helper + test
src/types/              Kontrak lintas modul
```

Struktur target per domain dijelaskan di [docs/04-struktur-folder.md](docs/04-struktur-folder.md).

## Dokumentasi

- [Analisis kebutuhan](docs/01-analisis-kebutuhan.md)
- [Arsitektur sistem](docs/02-arsitektur-sistem.md)
- [ERD Mermaid](docs/03-erd.md)
- [Struktur folder](docs/04-struktur-folder.md)
- [Daftar route](docs/05-daftar-route.md)
- [Daftar REST API](docs/06-daftar-api.md)
- [Matriks role dan permission](docs/07-matriks-role-permission.md)
- [Panduan deployment](docs/08-panduan-deployment.md)

## Prinsip keamanan wajib

- `schoolId` selalu diambil dari session/tenant context server dan tidak dipercaya dari body/query.
- Repository tenant selalu memfilter `schoolId` serta `deletedAt: null`.
- Route, service, dan data scope diperiksa terpisah; menyembunyikan menu tidak cukup.
- Secret tidak memakai prefix `NEXT_PUBLIC_` dan tidak masuk image/repository.
- Mutasi nilai, rapor, pembayaran, role, import, dan export harus diaudit.
- Produksi wajib HTTPS, secure cookie, CSP yang sesuai deployment, rate limiting terdistribusi, backup, monitoring, dan uji restore.

## Tahap berikutnya

Tahap 2 memperluas Prisma schema sesuai ERD, membuat migration pertama, seeder idempotent dengan data SMK Queen Al-Falah, dan seluruh akun demo. Setelah itu quality gate dan tenant constraint dijalankan sebelum authentication Tahap 3 dimulai.
