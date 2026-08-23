# IQRA Education Management System — Phase 1

Phase 1 builds the foundation the rest of the system hangs off: secure login, the seven roles,
full student management, and the admin dashboard. Fees, transport, attendance, homework, exams,
results, notices, admissions and reports follow in later phases, but the database and permission
model are designed now so those modules plug in without rework.

## What you'll be able to do after Phase 1

**Login and roles**
- Secure email/password login. Super Admin creates every account (staff, teachers, transport
  staff, guardians, students) — no public signup.
- Seven roles: Super Admin, Office Admin, Accountant, Teacher, Transport Staff, Guardian, Student.
- Each role sees only its own navigation and pages. Guardians see only their own children;
  students only themselves.
- Change password from the profile menu.

**Students**
- Add student with the full form, grouped into sections: Student info (auto ID, name, DOB, gender,
  class, section, roll no., admission date, photo), Guardian info (father, mother, guardian +
  relationship, mobile, WhatsApp), Government school info (name, school ID, class, session),
  Address (village, post office, police station, district, PIN, full address), and Transport
  (toggle → route, bus, pickup/drop point and time, traveling fee).
- Photo upload from device **or** captured directly with the phone camera.
- Auto Student ID in the format `IQRA-STU-2026-0001` (session-scoped, gap-free).
- Student list with search (ID, name, mobile, roll no.) and filters (class, section, session,
  status), sorting and pagination.
- Detailed student profile page: personal, guardian, academic, government school, address,
  transport, documents, and class/session history. Tabs for fees/attendance/homework/exams are
  laid out now and fill in as later phases land.
- Edit student, and deactivate/archive instead of delete — records stay in history.
- Bulk promotion: pick class → select students → choose new class + session → confirm. Writes a
  history row per student and never overwrites past class/session data.
- Student ID card: generate → preview → PDF → print, with logo, photo, name, ID, class, roll,
  government school, guardian name + mobile, session and a QR code. Print-accurate size.
- Export the student list to CSV/Excel.

**Admin dashboard**
- Summary cards: total students, active vs archived, total teachers, transport students, new
  admissions this month, class-wise counts.
- Charts: students per class, admissions over time, gender split.
- Alerts panel for new admissions and archived students.
- Cards for fees, attendance and transport metrics are placed in the layout with a clear
  "coming in the next phase" state so the dashboard doesn't get rebuilt later.

**Settings (Phase 1 subset)**
- Organization profile: logo, name, address, mobile, WhatsApp, email.
- Academic sessions, classes and sections.
- Fee due date (default 5th) and daily late fee (default ₹20) stored as configurable settings so
  the fees phase reads them rather than hardcoding.
- User management: create/deactivate users and assign roles.

**Audit trail**
- Every create, edit, archive and promotion records who did it and when, shown in plain language
  ("Rahim edited Ayesha Khatun · 2 Aug, 4:12 PM") on the student profile and in a Super Admin
  activity log.

## Design

Institutional and calm, not a generic demo dashboard. Deep teal-green primary with a warm gold
accent, strong type hierarchy (large tabular numbers on metric cards, quiet labels), generous
whitespace, subtle borders instead of heavy shadows. Persistent sidebar on desktop that collapses
to a bottom/drawer nav on mobile. All colours as semantic tokens with light and dark mode.
Confirmation dialogs before promotion and deactivation; toast messages on every action.

## Technical notes

- Lovable Cloud for database, auth, file storage (photos, documents) and server logic.
- Roles live in a separate `user_roles` table with a `has_role()` security-definer function —
  never on the profile row — with RLS policies on every table.
- Schema (Phase 1): `profiles`, `user_roles`, `sessions`, `classes`, `sections`, `students`,
  `student_guardians`, `student_class_history`, `student_documents`, `guardian_students`,
  `teachers`, `org_settings`, `activity_log`. Transport, fee, attendance and exam tables are
  created in their own phases against the same student keys.
- Student ID generation via a Postgres sequence per session inside a server function, so
  concurrent admissions can't collide.
- ID cards and receipts render as print-ready HTML with a print stylesheet plus PDF export.
- Route structure: public `/` landing + `/auth`, everything else under an authenticated layout
  with role gates.
