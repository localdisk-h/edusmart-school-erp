# Analisis Kebutuhan EduSmart School ERP

## Ringkasan produk

EduSmart School ERP adalah platform SaaS multi-sekolah untuk menyatukan proses akademik, administrasi, pembelajaran, perpustakaan, dan keuangan. Bahasa utama adalah Indonesia dan sekolah contoh pertama adalah **SMK Queen Al-Falah**.

Fondasi produk harus melayani dua ruang lingkup yang berbeda:

1. **Platform scope** untuk Super Admin, paket, langganan, dan statistik lintas sekolah.
2. **Tenant scope** untuk seluruh data operasional sekolah. Semua query tenant wajib memperoleh `schoolId` dari sesi tepercaya, tidak dari input bebas pengguna.

## Sasaran dan indikator hasil

| Sasaran                                    | Indikator awal MVP                                                                         |
| ------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Menurunkan pekerjaan administrasi berulang | Guru dapat menyelesaikan absensi dan jurnal dari satu alur per jadwal                      |
| Menyatukan sumber data sekolah             | Siswa, guru, kelas, mata pelajaran, dan jadwal memiliki master data tunggal                |
| Memberi visibilitas kepada pimpinan        | Dashboard dan laporan memakai data tenant yang sama dan dapat ditelusuri ke sumbernya      |
| Memberi akses mandiri kepada siswa/wali    | Jadwal, kehadiran, nilai, rapor, dan tagihan tersedia sesuai relasi anak-wali              |
| Menjadi produk SaaS                        | Provisioning sekolah, paket, feature flag, status langganan, dan tenant isolation tersedia |

## Aktor utama

| Aktor                | Kebutuhan paling kritis                                                    |
| -------------------- | -------------------------------------------------------------------------- |
| Super Admin          | Provisioning sekolah, paket, langganan, statistik, audit lintas tenant     |
| Admin Sekolah        | Identitas sekolah, pengguna, master akademik, siswa, guru, pengaturan      |
| Kepala Sekolah       | Ringkasan kinerja, persetujuan jurnal/rapor, laporan akademik dan keuangan |
| Tata Usaha           | Administrasi siswa, guru, dokumen, mutasi, import/export                   |
| Bendahara            | Tagihan, pembayaran, potongan, tunggakan, kuitansi, laporan                |
| Guru                 | Jadwal, absensi, jurnal, materi, tugas, nilai                              |
| Wali Kelas           | Monitoring kelas, catatan, kenaikan kelas, rapor                           |
| Petugas Perpustakaan | Koleksi, anggota, sirkulasi, denda, laporan                                |
| Siswa                | Jadwal, tugas, materi, nilai, kehadiran, tagihan, pengumuman               |
| Orang Tua/Wali       | Perkembangan anak, kehadiran, rapor, tagihan, pelanggaran                  |

## Batas MVP

Urutan delivery mengikuti dependensi domain, bukan hanya urutan menu:

1. Authentication, session, tenant resolution, RBAC, dan audit dasar.
2. Master sekolah, tahun ajaran, semester, jurusan, kelas, mata pelajaran.
3. Siswa dan guru, termasuk relasi kelas dan beban mengajar.
4. Jadwal, absensi, jurnal guru.
5. Penilaian, perhitungan nilai akhir, persetujuan, rapor.
6. Dashboard dan export laporan.

Perpustakaan, keuangan, notifikasi eksternal, langganan lanjutan, PWA penuh, dan AI dikembangkan setelah alur MVP stabil. Struktur abstraksinya disiapkan sejak awal agar penambahan provider tidak mengubah domain inti.

## Kebutuhan fungsional lintas modul

- Pencarian, filter, sorting, pagination server-side, dan bulk action memakai kontrak yang konsisten.
- Import selalu melalui tahap unggah, validasi, preview, konfirmasi, pemrosesan, dan laporan baris gagal.
- Export berjalan melalui job untuk dataset besar dan mencatat audit log.
- Perubahan bernilai tinggi—nilai terkunci, rapor, pembayaran, role—memerlukan transaksi database dan audit before/after.
- Soft delete menjadi default; hard delete hanya untuk data teknis tertentu dan operasi platform yang sangat terbatas.
- Feature flag dihitung dari paket aktif serta override eksplisit sekolah.
- Relasi orang tua ke anak wajib diverifikasi sebelum data anak dibaca.

## Kebutuhan non-fungsional

### Keamanan

- Deny-by-default pada route dan permission.
- Hash password adaptif berbasis bcrypt; tidak pernah menyimpan atau mencatat password mentah.
- Cookie sesi `HttpOnly`, `Secure` di produksi, `SameSite=Lax`, rotasi sesi, dan masa berlaku terbatas.
- Rate limiting login berbasis IP dan identifier, plus lockout bertahap.
- Validasi Zod pada boundary API/server action; validasi ulang permission di service.
- Upload dibatasi MIME allowlist, ukuran, nama acak, dan penyimpanan di luar web root.
- Error publik tidak memuat stack trace, query, token, atau data sensitif.
- Audit log bersifat append-oriented; perubahan audit hanya melalui kebijakan retensi platform.

### Performa dan skalabilitas

- Target awal P95 API read sederhana < 500 ms pada beban normal sekolah.
- Semua tabel besar memiliki indeks gabungan berawalan `schoolId` dan kolom filter dominan.
- Tidak ada list tanpa pagination; batas default 20 dan maksimum 100.
- Pekerjaan berat (import, export PDF/Excel, notifikasi massal) dipindahkan ke background job pada fase implementasi modul.
- Aplikasi web stateless agar dapat direplikasi horizontal.

### Ketersediaan dan operasi

- Health endpoint terpisah dari readiness database pada tahap deployment.
- Backup PostgreSQL harian dengan uji restore berkala; RPO/RTO final ditentukan per paket.
- Log terstruktur menyertakan request ID, user ID, school ID, module, dan outcome tanpa PII berlebihan.
- Migration bersifat forward-only dan diuji pada salinan data sebelum produksi.

### Aksesibilitas dan UX

- Responsif dari 360 px hingga desktop lebar.
- Target WCAG 2.2 AA: navigasi keyboard, label form, fokus terlihat, kontras, dan pesan error yang dapat dipahami.
- Alur utama guru dioptimalkan untuk jumlah klik rendah dan kondisi jaringan tidak sempurna.
- Format tanggal, angka, dan mata uang menggunakan locale `id-ID` dan zona waktu sekolah.

## Aturan tenant

1. `schoolId` berasal dari sesi/subdomain tervalidasi lalu dibekukan sebagai `TenantContext`.
2. Repository tenant tidak menerima `schoolId` dari body/query request.
3. Setiap query tenant menyertakan `{ schoolId, deletedAt: null }`.
4. Relasi yang memungkinkan lintas tenant diverifikasi pada service dan, jika stabil, diperkuat compound foreign key atau PostgreSQL Row Level Security.
5. Super Admin memakai jalur service platform tersendiri; bukan bypass acak pada repository tenant.
6. Tabel global yang sah hanya `schools`, `plans`, katalog permission, dan data platform terkait. Data operasional selalu tenant-scoped.

## Risiko utama dan mitigasi

| Risiko                             | Dampak | Mitigasi desain                                                                                       |
| ---------------------------------- | ------ | ----------------------------------------------------------------------------------------------------- |
| Kebocoran lintas sekolah           | Kritis | Tenant context server-side, helper repository wajib, pengujian isolation, audit, RLS defense-in-depth |
| Scope terlalu besar                | Tinggi | Vertical slice per tahap, feature flag, definition of done per modul                                  |
| Konflik jadwal/kelas               | Tinggi | Constraint domain dan validasi transaksi sebelum commit                                               |
| Perhitungan nilai berubah          | Tinggi | Formula berversi, snapshot bobot pada periode, unit test deterministik                                |
| Import data buruk                  | Tinggi | Preview, idempotency key, validasi per baris, rollback batch                                          |
| Laporan/PDF membebani web          | Sedang | Background job dan object storage pada tahap implementasi                                             |
| Integrasi berbayar mengunci vendor | Sedang | Interface provider untuk email, WhatsApp, pembayaran, file, dan AI                                    |

## Definition of done per tahap

- Acceptance criteria terukur dan permission telah dipetakan.
- Tenant isolation diuji untuk read dan write.
- Validasi, error state, loading state, empty state, dan audit event tersedia bila relevan.
- `npm run lint`, `npm run type-check`, dan `npm run test` lulus.
- Migration dapat diterapkan dari database kosong dan memiliki strategi rollback operasional.
- Dokumentasi route/API dan cara menjalankan diperbarui.

## Keputusan tahap fondasi

- App Router dan Route Handlers dipakai; page/layout tetap Server Component kecuali interaktivitas memang membutuhkan client.
- REST diberi versi `/api/v1` dan envelope respons konsisten.
- Prisma 7 memakai driver adapter PostgreSQL dan generated client eksplisit.
- Schema saat ini adalah **bootstrap schema** untuk platform, tenant, RBAC, subscription, dan audit. Model domain penuh serta migration/seed menjadi keluaran Tahap 2.
