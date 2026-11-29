# 💃 Dance Academy Management Platform

A commercial-grade, production-quality, full-stack web application designed for premier dance academies and performing arts institutions. Built strictly with modern JavaScript (React.js + Vite + Tailwind CSS + Node.js + Express + Prisma ORM + PostgreSQL + Socket.IO).

---

## 🌟 Architecture & Highlights

- **Pure JavaScript Architecture (No TypeScript)**: Clean, maintainable ES modules in both frontend (`.jsx`, `.js`) and backend (`.js` with `"type": "module"`).
- **Three Dedicated Portals with Strict RBAC**:
  - 👑 **Admin Portal**: Academy-wide command center with interactive Recharts analytics, curriculum management, conflict-free scheduling engine, and financial audits.
  - 🎓 **Instructor Portal**: Teaching studio hub, student roster inspection, dynamic QR attendance generation, scorecards/evaluations, and tutorial video publishing.
  - 🩰 **Student Portal**: Self-service dancer portal with course enrollments, personal rehearsal calendar, instant QR check-in, performance ratings, and accredited certificate downloads.
- **Dynamic Real-Time Infrastructure**: Socket.IO integration broadcasting live check-ins, notifications, and academy announcements.
- **Smart Scheduling & Conflict Detection**: Prevents double-booking of instructors, classrooms, or batch schedules.
- **Enterprise Reporting**: Native PDF generation (PDFKit) for receipts and course completion certificates, plus Excel workbook exports (ExcelJS).
- **Interactive Swagger Documentation**: Comprehensive OpenAPI spec mounted at `/api/docs`.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v7, TanStack Query, Framer Motion, Recharts, Lucide React, HTML5-QRCode, Canvas Confetti |
| **Backend** | Node.js (v18+), Express.js (REST API), Prisma ORM, JWT, BcryptJS, Socket.IO, Multer, PDFKit, ExcelJS, QRCode |
| **Database** | PostgreSQL (Port 5433 / 5432) |
| **API Docs** | Swagger UI (`/api/docs`) |

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js (v18+ or v20+)
- PostgreSQL (v14+)

### 2. Database Configuration
In `backend/.env`:
```env
PORT=5000
DATABASE_URL="postgresql://postgres@localhost:5433/dance_academy_db?schema=public"
JWT_ACCESS_SECRET="dance_academy_super_secret_access_jwt_key_2026_xyz"
JWT_REFRESH_SECRET="dance_academy_super_secret_refresh_jwt_key_2026_xyz"
CORS_ORIGIN="http://localhost:5173"
NODE_ENV="development"
```

Sync schema and seed initial data:
```bash
cd backend
npx prisma db push
node prisma/seed.js
```

### 3. Start Backend Server
```bash
cd backend
node src/server.js
# Backend runs at http://localhost:5000
# Swagger API docs at http://localhost:5000/api/docs
```

### 4. Start Frontend Client
```bash
cd frontend
npm run dev
# Frontend runs at http://localhost:5173
```

---

## 🔑 Demo Access Credentials

| Role | Email | Password | Portal Features |
| :--- | :--- | :--- | :--- |
| **ADMIN** | `danceacademy.admin@gmail.com` | `Password@123` | Full academy oversight, Recharts analytics, user management, reports |
| **INSTRUCTOR** | `elena.rodriguez.dance@gmail.com` | `Password@123` | Studio schedules, batch rosters, QR display, student scorecards |
| **INSTRUCTOR** | `marcus.vance.dance@gmail.com` | `Password@123` | Hip-Hop & Urban choreography, attendance marking, resources |
| **STUDENT** | `student.aria@gmail.com` | `Password@123` | Active enrollments, QR check-in, certificates, billing receipts |
| **STUDENT** | `liam.chen.dance@gmail.com` | `Password@123` | Contemporary dance track, timetable, progress evaluations |

---

## 📱 Module Breakdown

### 1. Public Academy Portal (`/`)
- **Homepage (`/`)**: Hero section with photography, stats ticker, featured courses, faculty spotlight, student testimonials, and inquiry forms.
- **Course Catalog (`/courses`)**: Filter by dance genre (Ballet, Contemporary, Hip-Hop, Salsa, Jazz, Bollywood) and difficulty (Beginner, Intermediate, Advanced).
- **Master Schedule (`/schedule`)**: Studio rehearsal timetable across all classrooms.
- **Events & Workshops (`/events`)**: Masterclasses and showcase booking.
- **Faculty (`/instructors`)**: Instructor biographies, specialties, and experience.

### 2. Admin Command Center (`/admin/*`)
- **Dashboard (`/admin/dashboard`)**: Live revenue charts, enrollment growth, attendance percentages, and category distribution via Recharts.
- **Students Management (`/admin/students`)**: Search, filter, paginate, activate/deactivate, and view dancer profiles.
- **Instructors Management (`/admin/instructors`)**: Manage teaching staff, specialties, and bios.
- **Courses & Curriculum (`/admin/courses`)**: Create and manage course pricing, duration, difficulty, and capacity.
- **Batches (`/admin/batches`)**: Assign instructors, studios, and weekly schedules with capacity safeguards.
- **Class Timetable (`/admin/timetable`)**: Scheduling engine with automatic conflict detection.
- **Attendance Register (`/admin/attendance`)**: Batch verification and manual overrides.
- **Payments & Billing (`/admin/payments`)**: Transaction records, invoice PDF generation, status updates.
- **Memberships (`/admin/memberships`)**: Unlimited access pass plans and subscription tracking.
- **Reports & Audits (`/admin/reports`)**: Live Excel export (`.xlsx`) and attendance audit downloads.

### 3. Instructor Portal (`/instructor/*`)
- **Instructor Dashboard (`/instructor/dashboard`)**: Today's classes, active student counts, recent ratings, and quick actions.
- **Assigned Batches (`/instructor/batches`)**: View student rosters with contact info and enrollment status.
- **Class Calendar (`/instructor/schedule`)**: Create and schedule rehearsal sessions with conflict checks.
- **Attendance Register (`/instructor/attendance`)**: Mark Present, Late, or Absent, or project the dynamic QR code on the studio screen.
- **Student Evaluations (`/instructor/evaluations`)**: Score rhythm, technique, expression, and musicality with personalized coaching feedback.
- **Digital Library (`/instructor/resources`)**: Publish video drills, choreography tutorials, and practice guides.

### 4. Student Dancer Portal (`/student/*`)
- **Student Dashboard (`/student/dashboard`)**: Next upcoming class countdown, attendance rate badge, enrolled courses summary, and quick QR scanner.
- **Enrolled Courses (`/student/courses`)**: View registered batches, course curriculum, and direct enrollment into new courses.
- **Personal Timetable (`/student/timetable`)**: Weekly rehearsal schedule with studio locations and instructor names.
- **Attendance Tracker (`/student/attendance`)**: Attendance percentage gauge with qualification status for course certificates (min 75%).
- **Digital Video Vault (`/student/library`)**: Embedded choreography breakdown videos and step-by-step practice guides.
- **Achievements & Honors (`/student/achievements`)**: Gamification badges, instructor scorecards, and one-click PDF certificate downloads.
- **Tuition & Receipts (`/student/payments`)**: Payment transaction log and PDF invoice receipts.

---

## 🔒 Security & Best Practices

- **Password Security**: BcryptJS salted password hashing (rounds = 10).
- **Authentication**: Dual-token JWT (short-lived access tokens + secure refresh tokens).
- **Role-Based Authorization**: Strict route and middleware guards (`checkRole(['ADMIN', ...])`).
- **Data Validation**: Zod schema validation on all incoming request payloads.
- **Sanitized Responses**: Sensitive credentials (passwords, salts) stripped before returning data.
- **Relational Integrity**: Foreign key constraints and Prisma transactions preventing over-enrollment and scheduling collisions.

---

## 📄 License
This project is licensed under the MIT License.
