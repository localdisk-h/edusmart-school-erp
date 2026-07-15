# Entity Relationship Diagram

ERD berikut adalah target logis untuk keseluruhan produk. `prisma/schema.prisma` pada Tahap 1 baru mengimplementasikan bootstrap platform, tenant, RBAC, subscription, dan audit. Model akademik/operasional akan diterjemahkan ke Prisma serta migration pada Tahap 2 secara bertahap.

## Konvensi data

- Primary key memakai UUID.
- Semua tabel tenant memiliki `school_id`, indeks tenant, `created_at`, `updated_at`, dan `deleted_at`.
- Tabel global hanya `schools`, `plans`, dan katalog `permissions`; data platform lain diberi pengecualian eksplisit.
- Business key tenant memakai unique gabungan, misalnya `(school_id, nis)` dan `(school_id, code)`.
- Nilai uang memakai `Decimal`, waktu memakai `timestamptz`, dan perubahan penting menyimpan audit before/after.

## Platform, autentikasi, RBAC, dan langganan

```mermaid
erDiagram
  schools ||--o| school_settings : has
  schools ||--o{ subscriptions : subscribes
  plans ||--o{ subscriptions : defines
  schools ||--o{ users : owns
  schools ||--o{ roles : configures
  users ||--o{ user_roles : assigned
  roles ||--o{ user_roles : contains
  roles ||--o{ role_permissions : grants
  permissions ||--o{ role_permissions : included
  schools ||--o{ audit_logs : scopes
  users ||--o{ audit_logs : performs

  schools {
    uuid id PK
    string name
    string slug UK
    string npsn UK
    string domain UK
    string status
    timestamptz deleted_at
  }
  school_settings {
    uuid id PK
    uuid school_id FK,UK
    string timezone
    string locale
    string primary_color
    uuid active_academic_id
    uuid active_semester_id
  }
  plans {
    uuid id PK
    string code UK
    int max_students
    decimal monthly_price
    decimal yearly_price
    json feature_flags
  }
  subscriptions {
    uuid id PK
    uuid school_id FK
    uuid plan_id FK
    string status
    string billing_interval
    timestamptz period_start
    timestamptz period_end
  }
  users {
    uuid id PK
    uuid school_id FK
    string email UK
    string username UK
    string password_hash
    string status
    timestamptz last_login_at
  }
  roles {
    uuid id PK
    uuid school_id FK
    string code
    string name
    boolean is_system
  }
  permissions {
    uuid id PK
    string code UK
    string module
    string action
  }
  user_roles {
    uuid id PK
    uuid school_id FK
    uuid user_id FK
    uuid role_id FK
  }
  role_permissions {
    uuid id PK
    uuid school_id FK
    uuid role_id FK
    uuid permission_id FK
  }
  audit_logs {
    uuid id PK
    uuid school_id FK
    uuid user_id FK
    string action
    string module
    json before_data
    json after_data
    inet ip_address
    timestamptz created_at
  }
```

## Akademik, warga sekolah, dan pembelajaran

```mermaid
erDiagram
  schools ||--o{ academic_years : owns
  academic_years ||--o{ semesters : contains
  schools ||--o{ departments : owns
  departments ||--o{ majors : contains
  schools ||--o{ grade_levels : owns
  schools ||--o{ classrooms : owns
  academic_years ||--o{ classrooms : opens
  majors ||--o{ classrooms : groups
  grade_levels ||--o{ classrooms : levels
  schools ||--o{ subjects : owns
  schools ||--o{ teachers : employs
  users ||--o| teachers : authenticates
  schools ||--o{ students : enrolls
  users ||--o| students : authenticates
  schools ||--o{ parents : registers
  users ||--o| parents : authenticates
  parents ||--o{ parent_students : links
  students ||--o{ parent_students : links
  classrooms ||--o{ class_members : contains
  students ||--o{ class_members : joins
  classrooms ||--o{ schedules : receives
  subjects ||--o{ schedules : teaches
  teachers ||--o{ schedules : assigned
  schedules ||--o{ attendance_records : records
  students ||--o{ attendance_records : attends
  schedules ||--o{ teacher_journals : documents
  teachers ||--o{ teacher_journals : writes
  classrooms ||--o{ assignments : receives
  subjects ||--o{ assignments : categorizes
  teachers ||--o{ assignments : creates
  assignments ||--o{ assignment_submissions : collects
  students ||--o{ assignment_submissions : submits
  subjects ||--o{ grade_categories : configures
  grade_categories ||--o{ grades : classifies
  students ||--o{ grades : earns
  semesters ||--o{ report_cards : publishes
  students ||--o{ report_cards : receives
  classrooms ||--o{ report_cards : groups
  report_cards ||--o{ report_card_items : contains
  subjects ||--o{ report_card_items : reports

  academic_years {
    uuid id PK
    uuid school_id FK
    string name
    date start_date
    date end_date
    boolean is_active
  }
  semesters {
    uuid id PK
    uuid school_id FK
    uuid academic_year_id FK
    string type
    date start_date
    date end_date
  }
  departments {
    uuid id PK
    uuid school_id FK
    string code
    string name
  }
  majors {
    uuid id PK
    uuid school_id FK
    uuid department_id FK
    string code
    string name
  }
  grade_levels {
    uuid id PK
    uuid school_id FK
    string code
    string name
    int sort_order
  }
  classrooms {
    uuid id PK
    uuid school_id FK
    uuid academic_year_id FK
    uuid major_id FK
    uuid grade_level_id FK
    uuid homeroom_teacher_id FK
    string name
  }
  subjects {
    uuid id PK
    uuid school_id FK
    string code
    string name
    decimal minimum_score
  }
  teachers {
    uuid id PK
    uuid school_id FK
    uuid user_id FK
    string nip
    string nuptk
    string full_name
    string employment_status
  }
  students {
    uuid id PK
    uuid school_id FK
    uuid user_id FK
    string nis
    string nisn
    string full_name
    string status
    int entry_year
  }
  parents {
    uuid id PK
    uuid school_id FK
    uuid user_id FK
    string full_name
    string phone
    string relationship_type
  }
  parent_students {
    uuid id PK
    uuid school_id FK
    uuid parent_id FK
    uuid student_id FK
    boolean is_primary
  }
  class_members {
    uuid id PK
    uuid school_id FK
    uuid classroom_id FK
    uuid student_id FK
    date joined_at
    date left_at
    string status
  }
  schedules {
    uuid id PK
    uuid school_id FK
    uuid classroom_id FK
    uuid subject_id FK
    uuid teacher_id FK
    uuid room_id FK
    int day_of_week
    time starts_at
    time ends_at
  }
  attendance_records {
    uuid id PK
    uuid school_id FK
    uuid schedule_id FK
    uuid student_id FK
    date attendance_date
    string status
    int late_minutes
    string notes
  }
  teacher_journals {
    uuid id PK
    uuid school_id FK
    uuid schedule_id FK
    uuid teacher_id FK
    date journal_date
    string material
    string learning_objective
    string status
  }
  assignments {
    uuid id PK
    uuid school_id FK
    uuid classroom_id FK
    uuid subject_id FK
    uuid teacher_id FK
    string title
    timestamptz due_at
    string status
  }
  assignment_submissions {
    uuid id PK
    uuid school_id FK
    uuid assignment_id FK
    uuid student_id FK
    timestamptz submitted_at
    decimal score
    string status
  }
  grade_categories {
    uuid id PK
    uuid school_id FK
    uuid subject_id FK
    string code
    string name
    decimal weight
  }
  grades {
    uuid id PK
    uuid school_id FK
    uuid student_id FK
    uuid category_id FK
    decimal score
    decimal remedial_score
    boolean is_locked
  }
  report_cards {
    uuid id PK
    uuid school_id FK
    uuid semester_id FK
    uuid classroom_id FK
    uuid student_id FK
    string document_number
    string status
    timestamptz approved_at
  }
  report_card_items {
    uuid id PK
    uuid school_id FK
    uuid report_card_id FK
    uuid subject_id FK
    decimal final_score
    string competency_description
  }
```

## Perpustakaan, keuangan, komunikasi, dan file

```mermaid
erDiagram
  schools ||--o{ book_categories : owns
  book_categories ||--o{ books : classifies
  schools ||--o{ library_members : registers
  users ||--o| library_members : represents
  library_members ||--o{ borrowings : borrows
  books ||--o{ borrowings : loaned
  borrowings ||--o{ fines : incurs
  schools ||--o{ billing_types : configures
  billing_types ||--o{ student_bills : creates
  students ||--o{ student_bills : owes
  student_bills ||--o{ payments : settles
  schools ||--o{ announcements : publishes
  users ||--o{ announcements : authors
  schools ||--o{ notifications : sends
  users ||--o{ notifications : receives
  schools ||--o{ files : owns
  users ||--o{ files : uploads

  book_categories {
    uuid id PK
    uuid school_id FK
    string code
    string name
  }
  books {
    uuid id PK
    uuid school_id FK
    uuid category_id FK
    string isbn
    string title
    string author
    int total_stock
    int available_stock
    string condition
  }
  library_members {
    uuid id PK
    uuid school_id FK
    uuid user_id FK
    string member_number
    string status
  }
  borrowings {
    uuid id PK
    uuid school_id FK
    uuid member_id FK
    uuid book_id FK
    date borrowed_at
    date due_at
    date returned_at
    string status
  }
  fines {
    uuid id PK
    uuid school_id FK
    uuid borrowing_id FK
    decimal amount
    decimal paid_amount
    string status
  }
  billing_types {
    uuid id PK
    uuid school_id FK
    string code
    string name
    decimal default_amount
    boolean allow_installment
  }
  student_bills {
    uuid id PK
    uuid school_id FK
    uuid student_id FK
    uuid billing_type_id FK
    string invoice_number
    decimal amount
    decimal discount_amount
    decimal paid_amount
    date due_date
    string status
  }
  payments {
    uuid id PK
    uuid school_id FK
    uuid student_bill_id FK
    string receipt_number
    decimal amount
    string method
    timestamptz paid_at
    string status
  }
  announcements {
    uuid id PK
    uuid school_id FK
    uuid author_id FK
    string title
    string priority
    json target_filter
    timestamptz publish_at
  }
  notifications {
    uuid id PK
    uuid school_id FK
    uuid user_id FK
    string channel
    string type
    json payload
    timestamptz read_at
    string delivery_status
  }
  files {
    uuid id PK
    uuid school_id FK
    uuid uploader_id FK
    string storage_key UK
    string original_name
    string mime_type
    bigint size_bytes
    string checksum
  }
```

## Entitas pendukung tambahan

Daftar minimum pada brief tetap menjadi baseline. Implementasi final juga membutuhkan tabel pendukung berikut agar data tidak disimpan sebagai string berulang:

- `rooms`, `lesson_periods`, `academic_calendars`, `extracurriculars`;
- `teacher_subjects`, `student_histories`, `student_achievements`, `student_violations`, `student_health_records`;
- `materials`, `assignment_submission_revisions`, `report_card_approvals`;
- `book_copies` untuk barcode per eksemplar;
- `payment_allocations` jika satu pembayaran melunasi beberapa tagihan;
- `announcement_reads`, `notification_deliveries`;
- `feature_overrides`, `import_jobs`, `export_jobs`, dan transactional `outbox_events`.

Penambahan tersebut dilakukan per migration dan disertai indeks/constraint tenant yang sesuai.
