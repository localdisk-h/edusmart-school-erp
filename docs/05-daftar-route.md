# Daftar Route Aplikasi

Route memakai App Router dan route group agar layout dapat dipisahkan tanpa mengubah URL. Semua route selain marketing, auth, dan health memerlukan sesi aktif. Akses akhir tetap diperiksa di server meskipun menu disembunyikan berdasarkan role.

## Marketing dan autentikasi

| URL                         | Halaman                                         | Akses                             |
| --------------------------- | ----------------------------------------------- | --------------------------------- |
| `/`                         | Landing produk                                  | Publik                            |
| `/fitur`                    | Ringkasan fitur                                 | Publik                            |
| `/solusi/[jenis-sekolah]`   | Solusi SMK/SMA/SMP/SD/madrasah/kursus/pesantren | Publik                            |
| `/harga`                    | Paket langganan                                 | Publik                            |
| `/faq`                      | Pertanyaan umum                                 | Publik                            |
| `/demo`                     | Form jadwal demo                                | Publik                            |
| `/kontak`                   | Kontak sales                                    | Publik                            |
| `/login`                    | Login email/username                            | Publik, redirect jika sudah login |
| `/lupa-password`            | Permintaan reset                                | Publik, rate limited              |
| `/reset-password/[token]`   | Reset password                                  | Token satu kali                   |
| `/verifikasi-email/[token]` | Verifikasi email                                | Token satu kali                   |
| `/ganti-password`           | Password wajib diganti                          | Pengguna terautentikasi           |

## Platform Super Admin

| URL                            | Halaman                                  |
| ------------------------------ | ---------------------------------------- |
| `/platform`                    | Dashboard platform                       |
| `/platform/sekolah`            | Daftar sekolah                           |
| `/platform/sekolah/baru`       | Provisioning sekolah                     |
| `/platform/sekolah/[schoolId]` | Detail dan status sekolah                |
| `/platform/paket`              | Paket dan feature flag                   |
| `/platform/langganan`          | Langganan dan pembayaran SaaS            |
| `/platform/pengguna`           | Statistik/administrasi pengguna platform |
| `/platform/audit-log`          | Audit lintas sistem                      |
| `/platform/pengaturan`         | Pengaturan platform                      |

## Dashboard tenant

| URL           | Halaman                | Role utama              |
| ------------- | ---------------------- | ----------------------- |
| `/dashboard`  | Dashboard adaptif role | Semua role tenant       |
| `/profil`     | Profil pengguna        | Semua role              |
| `/notifikasi` | Pusat notifikasi       | Semua role              |
| `/pencarian`  | Global search tenant   | Sesuai permission hasil |

## Administrasi dan master akademik

| URL                             | Halaman                        |
| ------------------------------- | ------------------------------ |
| `/sekolah/profil`               | Identitas dan branding sekolah |
| `/sekolah/pengguna`             | Pengguna dan role              |
| `/akademik/tahun-ajaran`        | Tahun ajaran                   |
| `/akademik/semester`            | Semester                       |
| `/akademik/program-keahlian`    | Program/departemen             |
| `/akademik/jurusan`             | Jurusan/konsentrasi            |
| `/akademik/tingkat`             | Tingkat kelas                  |
| `/akademik/kelas`               | Rombongan belajar              |
| `/akademik/kelas/[classroomId]` | Detail anggota dan wali kelas  |
| `/akademik/mata-pelajaran`      | Mata pelajaran dan KKTP        |
| `/akademik/ruang`               | Ruang kelas/lab                |
| `/akademik/jam-pelajaran`       | Slot jam dan istirahat         |
| `/akademik/kalender`            | Kalender akademik              |
| `/akademik/ekstrakurikuler`     | Ekstrakurikuler                |

## Siswa, guru, dan jadwal

| URL                           | Halaman                                  |
| ----------------------------- | ---------------------------------------- |
| `/siswa`                      | Daftar siswa                             |
| `/siswa/baru`                 | Tambah siswa                             |
| `/siswa/[studentId]`          | Profil dan riwayat siswa                 |
| `/siswa/import`               | Import + preview + laporan gagal         |
| `/guru`                       | Daftar guru/pegawai                      |
| `/guru/baru`                  | Tambah guru                              |
| `/guru/[teacherId]`           | Profil dan beban mengajar                |
| `/guru/import`                | Import guru                              |
| `/jadwal`                     | Jadwal mingguan                          |
| `/jadwal/kelas/[classroomId]` | Jadwal per kelas                         |
| `/jadwal/guru/[teacherId]`    | Jadwal per guru                          |
| `/jadwal/ruang/[roomId]`      | Jadwal per ruang                         |
| `/jadwal/editor`              | Editor drag-and-drop dan deteksi bentrok |

## Pembelajaran

| URL                                      | Halaman                        |
| ---------------------------------------- | ------------------------------ |
| `/absensi`                               | Ringkasan absensi              |
| `/absensi/input/[scheduleId]`            | Input absensi per jadwal       |
| `/absensi/izin`                          | Surat izin dan persetujuan     |
| `/absensi/laporan`                       | Rekap/filter/export            |
| `/jurnal`                                | Jurnal guru                    |
| `/jurnal/baru/[scheduleId]`              | Isi jurnal dari jadwal         |
| `/jurnal/[journalId]`                    | Detail/edit/approval jurnal    |
| `/materi`                                | Materi pembelajaran            |
| `/tugas`                                 | Tugas aktif dan arsip          |
| `/tugas/[assignmentId]`                  | Detail, pengumpulan, penilaian |
| `/nilai`                                 | Rekap penilaian                |
| `/nilai/input/[classroomId]/[subjectId]` | Spreadsheet nilai              |
| `/nilai/analisis`                        | Distribusi dan ketuntasan      |
| `/rapor`                                 | Daftar rapor                   |
| `/rapor/[reportCardId]`                  | Preview, approval, lock, PDF   |

## Operasional

| URL                        | Halaman                                  |
| -------------------------- | ---------------------------------------- |
| `/perpustakaan`            | Dashboard perpustakaan                   |
| `/perpustakaan/buku`       | Katalog dan eksemplar                    |
| `/perpustakaan/anggota`    | Anggota                                  |
| `/perpustakaan/peminjaman` | Peminjaman/pengembalian                  |
| `/perpustakaan/denda`      | Denda                                    |
| `/keuangan`                | Dashboard keuangan                       |
| `/keuangan/jenis-tagihan`  | Konfigurasi tagihan                      |
| `/keuangan/tagihan`        | Tagihan siswa                            |
| `/keuangan/pembayaran`     | Pembayaran dan kuitansi                  |
| `/keuangan/laporan`        | Rekap pemasukan/tunggakan                |
| `/pengumuman`              | Pengumuman                               |
| `/pengumuman/baru`         | Editor dan target publikasi              |
| `/laporan`                 | Pusat laporan/export                     |
| `/audit-log`               | Audit tenant                             |
| `/pengaturan`              | Pengaturan sekolah, notifikasi, branding |

## Self-service siswa dan wali

Dashboard tetap berada di URL yang konsisten, tetapi data dibatasi berdasarkan identity/ownership:

- siswa hanya dapat membuka profil, jadwal, absensi, nilai, tugas, materi, rapor, tagihan, dan pengumuman miliknya;
- orang tua memilih anak yang telah direlasikan pada `parent_students` dan tidak dapat memasukkan `studentId` bebas;
- endpoint detail mengembalikan `404` untuk resource tenant/ownership lain guna mengurangi enumerasi ID.

## State route

Setiap kelompok dashboard menyediakan `loading.tsx`, `error.tsx`, dan `not-found.tsx` pada level yang paling dekat dengan kebutuhan. Dialog create/edit menggunakan URL biasa terlebih dahulu; intercepting route hanya ditambahkan bila benar-benar memperbaiki alur tanpa mengorbankan deep link.
