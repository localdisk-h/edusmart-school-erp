# Arsitektur Sistem

## Gaya arsitektur

EduSmart menggunakan **modular monolith** terlebih dahulu. Batas domain dipertahankan melalui feature module, service, repository, kontrak, dan transaksi yang jelas. Pendekatan ini menjaga deployment sederhana untuk MVP tanpa menutup jalan menuju pemisahan worker atau service ketika beban benar-benar menuntutnya.

```mermaid
flowchart LR
  U["Browser / PWA"] --> N["Next.js App Router"]
  N --> P["Route protection & tenant resolution"]
  P --> A["Route Handler / Server Action"]
  A --> V["Zod validation"]
  V --> S["Feature service / use case"]
  S --> R["Tenant-aware repository"]
  R --> DB[("PostgreSQL")]
  S --> F["File provider interface"]
  S --> Q["Background job interface"]
  Q --> M["Email / WhatsApp mock provider"]
  Q --> AI["AI provider abstraction"]
  S --> AL["Audit log writer"]
  AL --> DB
```

## Batas layer

| Layer                            | Tanggung jawab                                       | Tidak boleh                        |
| -------------------------------- | ---------------------------------------------------- | ---------------------------------- |
| `app/`                           | Routing, layout, page, route handler, metadata       | Menyimpan query bisnis kompleks    |
| `features/<domain>/components`   | UI spesifik domain                                   | Mengakses Prisma langsung          |
| `features/<domain>/services`     | Use case, permission, transaksi, aturan bisnis       | Memercayai input request mentah    |
| `features/<domain>/repositories` | Query terindeks dan tenant-scoped                    | Mengambil tenant dari body request |
| `validations/`                   | Schema boundary dan normalisasi                      | Menjalankan side effect            |
| `lib/`                           | Infrastruktur bersama: db, auth, tenant, API, logger | Menjadi gudang logika domain acak  |
| `components/ui`                  | Primitive presentasional reusable                    | Mengetahui domain sekolah          |

## Alur request tenant

```mermaid
sequenceDiagram
  actor User as Pengguna
  participant Proxy as Route protection
  participant Handler as Route Handler
  participant Service as Domain Service
  participant Repo as Repository
  participant DB as PostgreSQL

  User->>Proxy: Request + secure session cookie
  Proxy->>Proxy: Validasi sesi dan status akun
  Proxy->>Handler: AuthContext(userId, schoolId, roles)
  Handler->>Handler: Parse input dengan Zod
  Handler->>Service: Command + AuthContext
  Service->>Service: Cek permission dan invariants
  Service->>Repo: Query + TenantContext tepercaya
  Repo->>DB: WHERE school_id = ? AND deleted_at IS NULL
  DB-->>Repo: Data tenant
  Repo-->>Service: Entity/DTO
  Service->>DB: Audit event dalam transaksi bila kritis
  Service-->>Handler: Result terkontrol
  Handler-->>User: Envelope API + request metadata
```

## Modul domain

| Kelompok      | Modul                                                                                     |
| ------------- | ----------------------------------------------------------------------------------------- |
| Platform      | Authentication, User Management, School Management, Subscription, Feature Flag, Audit Log |
| Akademik inti | Academic Year, Semester, Department/Major, Grade Level, Classroom, Subject, Schedule      |
| Warga sekolah | Student, Parent, Teacher, Employee, Class Membership                                      |
| Pembelajaran  | Attendance, Teacher Journal, Assignment, Material, Grade, Report Card                     |
| Operasional   | Library, Finance, Announcement, Notification, File Management                             |
| Analitik      | Dashboard Analytics, export/report jobs                                                   |
| Ekstensi      | AI provider, WhatsApp provider, payment provider, object storage provider                 |

Setiap feature module diarahkan memiliki struktur berikut ketika diimplementasikan:

```text
features/students/
├── components/
├── repositories/
├── services/
├── types/
├── validations/
├── constants.ts
└── index.ts
```

## Authentication dan authorization

- Login menerima email atau username; identifier dinormalisasi sebelum lookup.
- Password di-hash dengan bcrypt dan cost factor dikonfigurasi per environment.
- JWT/session hanya menyimpan identifier minimum. Role/permission sensitif dapat dimuat ulang atau diberi version stamp agar perubahan role segera berlaku.
- Permission berbentuk `module.action`, misalnya `students.read`, `students.create`, `grades.lock`.
- Service memeriksa permission dan ownership/context; menyembunyikan menu saja tidak dianggap authorization.
- Route platform dan tenant dipisahkan. Super Admin tidak otomatis menjadi anggota sebuah sekolah.

## Strategi multi-tenant

Tahap awal memakai **shared database, shared schema, discriminator `schoolId`**. Alasan: biaya operasional rendah, migration tunggal, dan cocok untuk jumlah sekolah yang bertumbuh. Lapisan perlindungan:

1. Tenant resolution dari session + hostname tervalidasi.
2. Repository helper wajib menyuntikkan `schoolId` dan filter soft delete.
3. Indeks gabungan berawalan `schoolId`.
4. Unique constraint tenant berbentuk `@@unique([schoolId, businessKey])`.
5. Integration test mencoba akses ID valid milik tenant lain.
6. PostgreSQL RLS direncanakan setelah pola query stabil sebagai defense-in-depth.

Tabel platform global dikecualikan secara eksplisit: sekolah, paket, katalog permission, dan konfigurasi platform. `schoolId` nullable pada akun/role/audit platform hanya untuk Super Admin; jalur tenant menolak nilai null.

## Transaksi dan konsistensi

Gunakan transaksi Prisma untuk:

- perpindahan/kenaikan kelas dan penulisan riwayat;
- absensi kelas beserta ringkasan;
- penguncian nilai dan audit;
- penerbitan/approval rapor;
- pembayaran, alokasi cicilan, dan perubahan saldo tagihan;
- peminjaman/pengembalian dan denda;
- import batch yang harus atomik.

Operasi eksternal tidak dilakukan di tengah transaksi panjang. Simpan outbox event dalam transaksi, lalu worker mengirim notifikasi/export secara idempotent.

## Kontrak API

```json
{
  "data": {},
  "meta": {
    "timestamp": "2026-07-15T00:00:00.000Z",
    "version": "v1",
    "requestId": "optional"
  }
}
```

Error publik:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Data yang dikirim belum valid.",
    "details": {}
  },
  "meta": {
    "timestamp": "2026-07-15T00:00:00.000Z",
    "version": "v1"
  }
}
```

Pagination memakai `page`, `pageSize`, `sort`, dan filter allowlist untuk tabel administrasi. Cursor pagination dipakai untuk audit log/notifikasi berukuran besar.

## File, import, dan export

- Metadata file berada di tabel `files`; binary berada pada provider object storage.
- Provider lokal hanya untuk development. Produksi diarahkan ke storage kompatibel S3 dengan signed URL pendek.
- Import memakai staging/preview, checksum, idempotency key, dan laporan baris gagal.
- Export besar menghasilkan job dan notifikasi saat file siap; URL unduhan memiliki waktu kedaluwarsa.

## Notifikasi dan AI

Kontrak provider dibuat lebih awal:

```ts
interface NotificationProvider {
  send(message: NotificationMessage): Promise<DeliveryResult>;
}

interface AiProvider {
  generate(request: AiGenerationRequest): Promise<AiGenerationResult>;
}
```

MVP memakai mock provider. Domain tidak mengimpor SDK WhatsApp, email, OpenAI, Gemini, atau provider lokal secara langsung.

## Deployment

```mermaid
flowchart TB
  LB["HTTPS reverse proxy / load balancer"] --> W1["Next.js standalone container"]
  LB --> W2["Next.js standalone container"]
  W1 --> PG[("PostgreSQL 18")]
  W2 --> PG
  W1 --> OBJ["Object storage"]
  W2 --> OBJ
  WK["Worker container - tahap lanjutan"] --> PG
  WK --> OBJ
  MON["Logs, metrics, alerts"] -.-> W1
  MON -.-> W2
  MON -.-> WK
```

Docker image menggunakan output standalone, multi-stage build, dan user non-root. Secret diberikan pada runtime; `.env` tidak dimasukkan image.

## Quality gates

- ESLint tanpa warning.
- TypeScript strict serta `noUncheckedIndexedAccess`.
- Vitest untuk unit/service; integration test memakai database khusus; E2E ditambahkan untuk alur kritis.
- `prisma validate` dan migration smoke test.
- Build production dan pemeriksaan security header.
- Dependency audit ditinjau; upgrade mayor tidak dijalankan otomatis dengan `--force`.
