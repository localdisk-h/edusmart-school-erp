# Panduan Deployment

Panduan ini mencakup fondasi Tahap 1. Migration, seeding, worker, object storage, dan observability penuh ditambahkan pada tahap implementasi berikutnya.

## Opsi deployment

1. **Docker standalone** — target utama, mendukung semua fitur Next.js server dan Route Handler.
2. **Node.js server** — jalankan build standalone lalu `npm run start`; cocok untuk platform yang mengelola runtime Node.
3. Static export tidak digunakan karena aplikasi membutuhkan authentication, API, database, dan rendering dinamis.

## Konfigurasi wajib produksi

| Variable              | Keterangan                                                                |
| --------------------- | ------------------------------------------------------------------------- |
| `DATABASE_URL`        | PostgreSQL TLS, user aplikasi non-superuser, connection limit sesuai pool |
| `APP_SECRET`          | Random secret minimal 32 karakter dari secret manager                     |
| `NEXT_PUBLIC_APP_URL` | Origin HTTPS publik                                                       |
| `EMAIL_FROM`          | Sender terverifikasi setelah provider aktif                               |
| `NOTIFICATION_DRIVER` | Tetap `mock` sampai provider resmi dikonfigurasi                          |

Jangan mengandalkan nilai default development dari `docker-compose.yml` untuk produksi.

## Build image

```bash
docker build -t edusmart-school-erp:0.1.0 .
```

Dockerfile melakukan:

- `npm ci` dari lockfile;
- `prisma generate`;
- production build dengan output standalone;
- penyalinan hanya runtime trace dan static assets;
- menjalankan server sebagai user non-root.

## Urutan release setelah migration tersedia

1. Backup database dan verifikasi restore point.
2. Jalankan migration sebagai release job terpisah, satu kali.
3. Deploy container aplikasi baru tanpa menjalankan migration pada setiap replica.
4. Jalankan readiness check database dan smoke test login/tenant isolation.
5. Pantau error rate, latency, connection pool, dan audit event.
6. Pertahankan image sebelumnya untuk rollback aplikasi. Rollback database menggunakan migration korektif/restore terencana, bukan down migration otomatis pada data produksi.

## Reverse proxy dan TLS

- Terminasi TLS pada load balancer/reverse proxy tepercaya.
- Teruskan header host dan forwarding hanya dari proxy yang dikonfigurasi.
- Tambahkan HSTS setelah seluruh domain/subdomain siap HTTPS.
- CSP harus disesuaikan dengan sumber font, object storage, analytics, dan provider lain; jangan memakai wildcard luas.
- Batasi body size pada proxy dan validasi ulang ukuran upload di aplikasi.

## PostgreSQL

- Gunakan user migration terpisah dari user runtime bila platform mendukungnya.
- Aktifkan TLS dan batasi inbound hanya dari network aplikasi.
- Backup terenkripsi, point-in-time recovery bila paket membutuhkan, serta uji restore berkala.
- Pantau slow query dan indeks dengan `school_id` sebagai leading column untuk query tenant besar.
- PgBouncer/managed pooling ditambahkan bila replica aplikasi bertambah.

## Scale-out

Aplikasi web dirancang stateless. Sesi, rate limit, job queue, dan cache yang harus konsisten antar replica akan memakai layanan bersama pada tahap terkait. File pengguna tidak disimpan pada filesystem container.

```mermaid
flowchart LR
  Internet --> LB["HTTPS load balancer"]
  LB --> App1["EduSmart container A"]
  LB --> App2["EduSmart container B"]
  App1 --> PG[("Managed PostgreSQL")]
  App2 --> PG
  App1 --> OS["Object storage"]
  App2 --> OS
  Worker["Background worker"] --> PG
  Worker --> OS
```

## Checklist sebelum go-live

- [ ] Secret development diganti dan tidak tercetak di log.
- [ ] `npm run quality` dan `npm run build` lulus pada commit yang sama.
- [ ] Migration diuji dari database kosong dan snapshot staging.
- [ ] Tenant isolation integration test lulus.
- [ ] Secure cookie, CSRF, rate limit, CSP, HSTS, dan upload policy aktif.
- [ ] Backup, restore drill, alert, dashboard operasi, dan incident contact tersedia.
- [ ] Akun demo dinonaktifkan atau password dirotasi.
- [ ] Data dummy tidak ikut ke produksi kecuali tenant demonstrasi terisolasi.
