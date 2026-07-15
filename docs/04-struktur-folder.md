# Struktur Folder

```text
edusmart-school-erp/
├── docs/                         # Analisis, arsitektur, ERD, route, API, RBAC
├── prisma/
│   ├── migrations/               # Dibuat pada Tahap 2
│   └── schema.prisma             # Bootstrap platform/tenant/RBAC/audit
├── public/                       # Aset publik aman
├── src/
│   ├── app/                      # Routing saja
│   │   ├── (auth)/               # Login, lupa/reset password
│   │   ├── (dashboard)/          # Layout dashboard terlindungi
│   │   ├── (marketing)/          # Landing/pricing/FAQ
│   │   └── api/v1/               # REST Route Handlers berversi
│   ├── components/
│   │   ├── shared/               # Komponen lintas fitur
│   │   └── ui/                   # Primitive shadcn/ui
│   ├── constants/                # Role, status, route, konfigurasi tetap
│   ├── features/                 # Vertical slice per domain
│   ├── generated/prisma/         # Hasil `prisma generate`, tidak diedit manual
│   ├── hooks/                    # Hook client reusable
│   ├── lib/
│   │   ├── api/                  # Envelope/error/pagination
│   │   ├── auth/                 # Session, password, permission
│   │   ├── db/                   # Prisma client dan transaction helpers
│   │   ├── env/                  # Validasi environment server/client
│   │   ├── logger/               # Structured logging
│   │   ├── tenant/               # TenantContext dan boundary guard
│   │   └── utils/                # Helper generik murni
│   ├── middleware/               # Middleware aplikasi non-Next proxy
│   ├── repositories/             # Shared repository primitives bila diperlukan
│   ├── services/                 # Shared application services/provider interfaces
│   ├── types/                    # Kontrak lintas fitur
│   └── validations/              # Schema lintas fitur
├── .env.example
├── Dockerfile
├── docker-compose.yml
├── next.config.ts
├── prisma.config.ts
├── vitest.config.mts
└── package.json
```

## Aturan organisasi

1. `src/app` tidak menjadi tempat service atau repository.
2. Kode spesifik domain tinggal di `src/features/<domain>`; kode benar-benar lintas domain baru dipromosikan ke folder bersama.
3. Module server-only mengimpor `server-only` untuk mencegah environment poisoning.
4. Barrel export tidak dipakai pada boundary server/client bila dapat menarik dependency server ke bundle client.
5. File idealnya fokus pada satu tanggung jawab. Pecah ketika perubahan berbeda alasan mulai bercampur, bukan berdasarkan jumlah baris semata.
6. Generated code tidak diedit dan dikecualikan dari coverage/format manual.

## Contoh vertical slice

```text
src/features/attendance/
├── components/
│   ├── attendance-form.tsx
│   └── attendance-summary.tsx
├── repositories/
│   └── attendance.repository.ts
├── services/
│   ├── record-attendance.service.ts
│   └── summarize-attendance.service.ts
├── validations/
│   └── attendance.schema.ts
├── types/
│   └── attendance.types.ts
├── constants.ts
└── index.ts
```

Route handler hanya melakukan parse, memanggil service, dan mengubah hasil menjadi HTTP response. Service mengendalikan permission, transaction, tenant boundary, dan audit.
