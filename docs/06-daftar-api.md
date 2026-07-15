# Daftar REST API

Base path: `/api/v1`. Endpoint health yang telah diimplementasikan: `GET /api/v1/health`. Endpoint lain pada dokumen ini adalah kontrak target implementasi bertahap.

## Konvensi

- JSON memakai `camelCase`; database memakai `snake_case` melalui Prisma `@map`/`@@map`.
- Tanggal/waktu dikirim sebagai ISO 8601 UTC. Tanggal akademik tanpa waktu memakai `YYYY-MM-DD`.
- Uang tidak dikirim sebagai floating-point mentah; gunakan string desimal, misalnya `"150000.00"`.
- `POST` mengembalikan `201`, `DELETE` soft-delete mengembalikan `204`, dan operasi async mengembalikan `202` + job ID.
- Error code stabil: `VALIDATION_ERROR`, `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, `INTERNAL_ERROR`.
- Mutasi kritis menerima `Idempotency-Key`.
- List menerima `page`, `pageSize`, `sort`, `search`, dan filter allowlist; maksimum `pageSize=100`.
- `schoolId` tidak diterima sebagai otoritas dari body/query. Nilainya berasal dari session tenant context.

## System dan auth

| Method   | Endpoint                     | Fungsi                                 |
| -------- | ---------------------------- | -------------------------------------- |
| `GET`    | `/health`                    | Liveness aplikasi                      |
| `POST`   | `/auth/login`                | Login email/username                   |
| `POST`   | `/auth/logout`               | Cabut sesi aktif                       |
| `POST`   | `/auth/forgot-password`      | Kirim token reset                      |
| `POST`   | `/auth/reset-password`       | Reset dengan token satu kali           |
| `POST`   | `/auth/verify-email`         | Verifikasi email                       |
| `POST`   | `/auth/change-password`      | Ganti password                         |
| `GET`    | `/auth/session`              | Identitas, tenant, role, feature flags |
| `GET`    | `/auth/sessions`             | Daftar sesi pengguna                   |
| `DELETE` | `/auth/sessions/[sessionId]` | Cabut sesi tertentu                    |

## Platform

| Method             | Endpoint                                   | Fungsi                             |
| ------------------ | ------------------------------------------ | ---------------------------------- |
| `GET,POST`         | `/platform/schools`                        | List/provision sekolah             |
| `GET,PATCH,DELETE` | `/platform/schools/[schoolId]`             | Detail/status/soft-delete sekolah  |
| `POST`             | `/platform/schools/[schoolId]/activate`    | Aktivasi sekolah                   |
| `POST`             | `/platform/schools/[schoolId]/suspend`     | Suspend sekolah                    |
| `GET,POST`         | `/platform/plans`                          | Paket langganan                    |
| `GET,PATCH`        | `/platform/plans/[planId]`                 | Detail/ubah paket dan feature flag |
| `GET,POST`         | `/platform/subscriptions`                  | List/buat langganan                |
| `GET,PATCH`        | `/platform/subscriptions/[subscriptionId]` | Ubah paket/status/periode          |
| `GET`              | `/platform/analytics`                      | Statistik lintas sekolah           |
| `GET`              | `/platform/audit-logs`                     | Audit platform                     |

## Sekolah, pengguna, dan RBAC

| Method             | Endpoint                         | Fungsi                                 |
| ------------------ | -------------------------------- | -------------------------------------- |
| `GET,PATCH`        | `/school`                        | Identitas sekolah aktif                |
| `GET,PATCH`        | `/school/settings`               | Branding, locale, tahun/semester aktif |
| `GET,POST`         | `/users`                         | List/buat pengguna tenant              |
| `GET,PATCH,DELETE` | `/users/[userId]`                | Detail/ubah/nonaktifkan pengguna       |
| `POST`             | `/users/[userId]/roles`          | Assign role                            |
| `DELETE`           | `/users/[userId]/roles/[roleId]` | Cabut role                             |
| `POST`             | `/users/[userId]/reset-password` | Reset admin dan force change           |
| `GET,POST`         | `/roles`                         | List/buat role custom                  |
| `GET,PATCH,DELETE` | `/roles/[roleId]`                | Kelola role                            |
| `PUT`              | `/roles/[roleId]/permissions`    | Ganti permission role atomik           |
| `GET`              | `/permissions`                   | Katalog permission                     |

## Master akademik

Pola CRUD berikut berlaku; endpoint detail memakai `GET,PATCH,DELETE`:

| Resource            | Collection                    | Detail                             |
| ------------------- | ----------------------------- | ---------------------------------- |
| Tahun ajaran        | `GET,POST /academic-years`    | `/academic-years/[academicYearId]` |
| Semester            | `GET,POST /semesters`         | `/semesters/[semesterId]`          |
| Program keahlian    | `GET,POST /departments`       | `/departments/[departmentId]`      |
| Jurusan/konsentrasi | `GET,POST /majors`            | `/majors/[majorId]`                |
| Tingkat             | `GET,POST /grade-levels`      | `/grade-levels/[gradeLevelId]`     |
| Kelas               | `GET,POST /classrooms`        | `/classrooms/[classroomId]`        |
| Mata pelajaran      | `GET,POST /subjects`          | `/subjects/[subjectId]`            |
| Ruang               | `GET,POST /rooms`             | `/rooms/[roomId]`                  |
| Jam pelajaran       | `GET,POST /lesson-periods`    | `/lesson-periods/[periodId]`       |
| Kalender akademik   | `GET,POST /academic-calendar` | `/academic-calendar/[eventId]`     |
| Ekstrakurikuler     | `GET,POST /extracurriculars`  | `/extracurriculars/[activityId]`   |

Operasi tambahan: `POST /academic-years/[id]/activate`, `POST /semesters/[id]/activate`, dan `PUT /classrooms/[id]/members`.

## Siswa dan guru

| Method             | Endpoint                               | Fungsi                              |
| ------------------ | -------------------------------------- | ----------------------------------- |
| `GET,POST`         | `/students`                            | List/tambah siswa                   |
| `GET,PATCH,DELETE` | `/students/[studentId]`                | Detail/ubah/arsip                   |
| `POST`             | `/students/[studentId]/transfer-class` | Pindah kelas transaksional          |
| `POST`             | `/students/promotions/preview`         | Preview kenaikan/lulus              |
| `POST`             | `/students/promotions/commit`          | Commit batch dengan idempotency key |
| `GET`              | `/students/[studentId]/history`        | Riwayat kelas/prestasi/pelanggaran  |
| `GET,POST`         | `/teachers`                            | List/tambah guru                    |
| `GET,PATCH,DELETE` | `/teachers/[teacherId]`                | Detail/ubah/nonaktifkan             |
| `GET`              | `/teachers/[teacherId]/workload`       | Beban mengajar                      |

## Import dan export

| Method | Endpoint                        | Fungsi                       |
| ------ | ------------------------------- | ---------------------------- |
| `GET`  | `/imports/templates/[resource]` | Template CSV/XLSX            |
| `POST` | `/imports/[resource]/preview`   | Unggah dan validasi preview  |
| `POST` | `/imports/[resource]/commit`    | Jalankan import tervalidasi  |
| `GET`  | `/imports/jobs/[jobId]`         | Status dan laporan gagal     |
| `POST` | `/exports/[resource]`           | Buat job CSV/XLSX/PDF        |
| `GET`  | `/exports/jobs/[jobId]`         | Status + signed download URL |

## Jadwal, absensi, dan jurnal

| Method             | Endpoint                                   | Fungsi                           |
| ------------------ | ------------------------------------------ | -------------------------------- |
| `GET,POST`         | `/schedules`                               | List/buat jadwal                 |
| `GET,PATCH,DELETE` | `/schedules/[scheduleId]`                  | Detail/ubah/hapus                |
| `POST`             | `/schedules/conflicts/check`               | Deteksi bentrok guru/ruang/kelas |
| `POST`             | `/schedules/bulk`                          | Simpan editor jadwal atomik      |
| `GET,PUT`          | `/attendance/sessions/[scheduleId]/[date]` | Ambil/simpan absensi kelas       |
| `GET`              | `/attendance/summary`                      | Rekap per periode/kelas/siswa    |
| `POST`             | `/attendance/leave-requests`               | Surat izin digital               |
| `POST`             | `/attendance/leave-requests/[id]/approve`  | Persetujuan wali kelas           |
| `GET,POST`         | `/teacher-journals`                        | List/buat jurnal                 |
| `GET,PATCH,DELETE` | `/teacher-journals/[journalId]`            | Detail/ubah/hapus                |
| `POST`             | `/teacher-journals/[journalId]/duplicate`  | Duplikasi jurnal                 |
| `POST`             | `/teacher-journals/[journalId]/approve`    | Persetujuan kepala sekolah       |

## Materi, tugas, nilai, dan rapor

| Method             | Endpoint                                   | Fungsi                        |
| ------------------ | ------------------------------------------ | ----------------------------- |
| `GET,POST`         | `/materials`                               | List/unggah materi            |
| `GET,PATCH,DELETE` | `/materials/[materialId]`                  | Detail/ubah/hapus             |
| `GET,POST`         | `/assignments`                             | List/buat tugas               |
| `GET,PATCH,DELETE` | `/assignments/[assignmentId]`              | Detail/ubah/hapus             |
| `POST`             | `/assignments/[assignmentId]/submissions`  | Siswa mengumpulkan/revisi     |
| `PATCH`            | `/submissions/[submissionId]/grade`        | Nilai dan komentar            |
| `GET,POST`         | `/grade-categories`                        | Kategori dan bobot            |
| `GET,PUT`          | `/grades/sheets/[classroomId]/[subjectId]` | Ambil/simpan lembar nilai     |
| `POST`             | `/grades/calculate`                        | Hitung nilai akhir/ketuntasan |
| `POST`             | `/grades/lock`                             | Kunci nilai terpilih          |
| `GET,POST`         | `/report-cards`                            | List/generate rapor           |
| `GET,PATCH`        | `/report-cards/[reportCardId]`             | Detail/catatan/status         |
| `POST`             | `/report-cards/[reportCardId]/approve`     | Approval kepala sekolah       |
| `POST`             | `/report-cards/[reportCardId]/lock`        | Lock final                    |
| `GET`              | `/report-cards/[reportCardId]/pdf`         | Job/stream PDF A4             |
| `GET`              | `/report-cards/verify/[documentNumber]`    | Verifikasi QR publik terbatas |

## Perpustakaan

| Method             | Endpoint                          | Fungsi                     |
| ------------------ | --------------------------------- | -------------------------- |
| `GET,POST`         | `/library/books`                  | Katalog buku               |
| `GET,PATCH,DELETE` | `/library/books/[bookId]`         | Detail/ubah/arsip          |
| `GET,POST`         | `/library/members`                | Anggota                    |
| `GET,POST`         | `/library/borrowings`             | List/pinjam                |
| `POST`             | `/library/borrowings/[id]/return` | Pengembalian + denda       |
| `POST`             | `/library/borrowings/[id]/extend` | Perpanjangan               |
| `GET,PATCH`        | `/library/fines/[fineId]`         | Detail/pembayaran denda    |
| `GET`              | `/library/analytics`              | Buku populer/anggota aktif |

## Keuangan

| Method             | Endpoint                                | Fungsi                    |
| ------------------ | --------------------------------------- | ------------------------- |
| `GET,POST`         | `/finance/billing-types`                | Jenis tagihan             |
| `GET,PATCH,DELETE` | `/finance/billing-types/[id]`           | Kelola jenis tagihan      |
| `GET,POST`         | `/finance/bills`                        | List/generate tagihan     |
| `GET,PATCH`        | `/finance/bills/[billId]`               | Detail/potongan/beasiswa  |
| `POST`             | `/finance/payments`                     | Catat pembayaran/cicilan  |
| `GET`              | `/finance/payments/[paymentId]/receipt` | Kuitansi                  |
| `POST`             | `/finance/payments/[paymentId]/void`    | Pembatalan terkontrol     |
| `GET`              | `/finance/reports`                      | Pemasukan/tunggakan/rekap |

## Pengumuman, notifikasi, file, audit, analitik

| Method             | Endpoint                      | Fungsi                          |
| ------------------ | ----------------------------- | ------------------------------- |
| `GET,POST`         | `/announcements`              | List/buat pengumuman            |
| `GET,PATCH,DELETE` | `/announcements/[id]`         | Detail/ubah/hapus               |
| `POST`             | `/announcements/[id]/publish` | Publikasi terjadwal/segera      |
| `GET`              | `/notifications`              | Inbox notifikasi                |
| `POST`             | `/notifications/[id]/read`    | Tandai dibaca                   |
| `POST`             | `/notifications/read-all`     | Tandai semua dibaca             |
| `POST`             | `/files/presign`              | URL upload terbatas             |
| `GET,DELETE`       | `/files/[fileId]`             | Metadata/download/hapus         |
| `GET`              | `/audit-logs`                 | Audit tenant, cursor pagination |
| `GET`              | `/analytics/dashboard`        | KPI sesuai role                 |

## Proteksi minimum per handler

1. Validasi session dan status user/sekolah/langganan.
2. Resolve tenant dari konteks server.
3. Parse request dengan Zod dan reject field yang tidak dikenal untuk mutasi kritis.
4. Cek permission + ownership di service.
5. Query tenant-scoped dan soft-delete aware.
6. Gunakan transaksi + audit untuk perubahan penting.
7. Kembalikan error generik dan log internal terstruktur.
