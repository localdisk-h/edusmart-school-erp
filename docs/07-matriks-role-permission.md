# Matriks Role dan Permission

## Legenda

- **F**: full management dalam scope yang diizinkan.
- **M**: manage terbatas pada fungsi utama role.
- **R**: read/report saja.
- **O**: own/related records saja.
- **A**: approval khusus.
- **—**: ditolak secara default.

Singkatan role: SA = Super Admin, AS = Admin Sekolah, KS = Kepala Sekolah, TU = Tata Usaha, BD = Bendahara, GR = Guru, WK = Wali Kelas, PP = Petugas Perpustakaan, SW = Siswa, OT = Orang Tua.

## Matriks modul

| Modul                        | SA  | AS  | KS  | TU  | BD         | GR  | WK  | PP  | SW  | OT  |
| ---------------------------- | --- | --- | --- | --- | ---------- | --- | --- | --- | --- | --- |
| Sekolah & langganan platform | F   | O   | R   | —   | —          | —   | —   | —   | —   | —   |
| Identitas/pengaturan sekolah | R   | F   | R   | M   | —          | —   | —   | —   | —   | —   |
| Pengguna, role, permission   | R   | F   | R   | M   | —          | —   | —   | —   | —   | —   |
| Master akademik              | R   | F   | R   | M   | —          | R   | R   | —   | R   | R   |
| Siswa                        | R   | F   | R   | F   | R          | R   | M   | R   | O   | O   |
| Guru/pegawai                 | R   | F   | R   | F   | —          | O   | R   | —   | R   | R   |
| Kelas/anggota kelas          | R   | F   | R   | M   | —          | R   | M   | —   | O   | O   |
| Jadwal                       | R   | F   | R   | M   | —          | O   | O   | —   | O   | O   |
| Absensi                      | R   | F   | R   | M   | —          | M   | M/A | —   | O   | O   |
| Jurnal guru                  | R   | F   | R/A | R   | —          | O/M | R   | —   | —   | —   |
| Materi & tugas               | R   | F   | R   | —   | —          | O/M | O/M | —   | O/M | O/R |
| Nilai                        | R   | F   | R/A | —   | —          | O/M | M/A | —   | O/R | O/R |
| Rapor                        | R   | F   | A/R | R   | —          | R   | M/A | —   | O/R | O/R |
| Perpustakaan                 | R   | F   | R   | R   | R          | O/R | O/R | F   | O/M | O/R |
| Keuangan sekolah             | R   | F   | R   | R   | F          | —   | R   | —   | O/R | O/R |
| Pengumuman                   | R   | F   | M   | M   | M          | M   | M   | M   | O/R | O/R |
| Dashboard & laporan          | F   | F   | F   | M   | M          | O/R | M   | M   | O/R | O/R |
| Audit log                    | F   | R   | R   | —   | R terbatas | —   | —   | —   | —   | —   |

## Permission code inti

Permission disimpan sebagai kode stabil `module.action`. Contoh action umum: `read`, `create`, `update`, `delete`, `import`, `export`, `approve`, `lock`, `publish`, `manage`.

| Domain       | Permission khusus                                                                                  |
| ------------ | -------------------------------------------------------------------------------------------------- |
| Platform     | `schools.manage`, `plans.manage`, `subscriptions.manage`, `platform.analytics.read`                |
| User/RBAC    | `users.manage`, `roles.manage`, `permissions.read`, `users.password.reset`                         |
| Student      | `students.import`, `students.export`, `students.transfer`, `students.promote`, `students.graduate` |
| Schedule     | `schedules.manage`, `schedules.conflicts.read`, `schedules.export`                                 |
| Attendance   | `attendance.record`, `attendance.correct`, `attendance.leave.approve`, `attendance.export`         |
| Journal      | `journals.own.manage`, `journals.read.all`, `journals.approve`, `journals.export`                  |
| Grade        | `grades.record`, `grades.correct`, `grades.lock`, `grades.approve`, `grades.analytics.read`        |
| Report card  | `report_cards.generate`, `report_cards.approve`, `report_cards.lock`, `report_cards.print`         |
| Library      | `library.catalog.manage`, `library.borrowings.manage`, `library.fines.manage`                      |
| Finance      | `bills.manage`, `payments.record`, `payments.void`, `finance.reports.read`                         |
| Announcement | `announcements.create`, `announcements.publish`, `announcements.delete`                            |
| Audit        | `audit.tenant.read`, `audit.platform.read`, `audit.export`                                         |

## Scope tambahan setelah permission

Permission saja tidak cukup. Service juga menerapkan scope:

| Scope          | Aturan                                                                                                   |
| -------------- | -------------------------------------------------------------------------------------------------------- |
| `platform`     | Hanya akun platform; tidak boleh memakai repository tenant tanpa tenant selection eksplisit yang diaudit |
| `tenant`       | Seluruh data harus sama dengan `AuthContext.schoolId`                                                    |
| `own`          | `resource.userId`/profile ID harus terkait dengan user aktif                                             |
| `teaching`     | Guru harus memiliki schedule/assignment resmi untuk kelas dan mata pelajaran tersebut                    |
| `homeroom`     | Wali kelas harus menjadi wali pada kelas dan tahun ajaran aktif                                          |
| `parent-child` | Relasi aktif harus ada di `parent_students`                                                              |
| `finance`      | Detail siswa yang tampil dibatasi pada kebutuhan transaksi/rekap, bukan seluruh data akademik sensitif   |

## Aturan role gabungan

- Pengguna dapat memiliki beberapa role; permission efektif adalah union, tetapi scope paling ketat tetap berlaku.
- Role sistem tidak dapat dihapus atau diubah kode dasarnya. Admin boleh membuat role custom dari permission yang diizinkan paket.
- Perubahan role menaikkan `authorizationVersion`/mencabut sesi agar hak lama tidak bertahan.
- Tidak ada role yang mendapat hard delete, akses secret, atau manipulasi audit log melalui permission biasa.
- Approval tidak boleh dilakukan oleh pembuat record ketika kebijakan separation of duties diaktifkan.
