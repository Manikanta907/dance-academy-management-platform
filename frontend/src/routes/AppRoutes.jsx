import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout.jsx';
import { DashboardLayout } from '../layouts/DashboardLayout.jsx';
import { ProtectedRoute } from './ProtectedRoute.jsx';

// Public Pages
import { HomePage } from '../pages/public/HomePage.jsx';
import { AboutPage } from '../pages/public/AboutPage.jsx';
import { CoursesPage } from '../pages/public/CoursesPage.jsx';
import { SchedulePage } from '../pages/public/SchedulePage.jsx';
import { EventsPage } from '../pages/public/EventsPage.jsx';
import { InstructorsPage } from '../pages/public/InstructorsPage.jsx';
import { ContactPage } from '../pages/public/ContactPage.jsx';
import { LoginPage } from '../pages/public/LoginPage.jsx';
import { RegisterPage } from '../pages/public/RegisterPage.jsx';

// Admin Pages
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage.jsx';
import { StudentsManagementPage } from '../pages/admin/StudentsManagementPage.jsx';
import { InstructorsManagementPage } from '../pages/admin/InstructorsManagementPage.jsx';
import { CoursesManagementPage } from '../pages/admin/CoursesManagementPage.jsx';
import { BatchesManagementPage } from '../pages/admin/BatchesManagementPage.jsx';
import { TimetableManagementPage } from '../pages/admin/TimetableManagementPage.jsx';
import { AttendanceManagementPage } from '../pages/admin/AttendanceManagementPage.jsx';
import { PaymentsManagementPage } from '../pages/admin/PaymentsManagementPage.jsx';
import { MembershipsManagementPage } from '../pages/admin/MembershipsManagementPage.jsx';
import { AnnouncementsManagementPage } from '../pages/admin/AnnouncementsManagementPage.jsx';
import { ReportsPage } from '../pages/admin/ReportsPage.jsx';

// Student Pages
import { StudentDashboardPage } from '../pages/student/StudentDashboardPage.jsx';
import { StudentCoursesPage } from '../pages/student/StudentCoursesPage.jsx';
import { StudentTimetablePage } from '../pages/student/StudentTimetablePage.jsx';
import { StudentAttendancePage } from '../pages/student/StudentAttendancePage.jsx';
import { StudentLibraryPage } from '../pages/student/StudentLibraryPage.jsx';
import { StudentAchievementsPage } from '../pages/student/StudentAchievementsPage.jsx';
import { StudentPaymentsPage } from '../pages/student/StudentPaymentsPage.jsx';
import { StudentProfilePage } from '../pages/student/StudentProfilePage.jsx';

// Instructor Pages
import { InstructorDashboardPage } from '../pages/instructor/InstructorDashboardPage.jsx';
import { InstructorBatchesPage } from '../pages/instructor/InstructorBatchesPage.jsx';
import { InstructorSchedulePage } from '../pages/instructor/InstructorSchedulePage.jsx';
import { InstructorAttendancePage } from '../pages/instructor/InstructorAttendancePage.jsx';
import { InstructorEvaluationsPage } from '../pages/instructor/InstructorEvaluationsPage.jsx';
import { InstructorResourcesPage } from '../pages/instructor/InstructorResourcesPage.jsx';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/schedule" element={<SchedulePage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/instructors" element={<InstructorsPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Admin Portal (Protected: ADMIN) */}
      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="/admin/students" element={<StudentsManagementPage />} />
          <Route path="/admin/instructors" element={<InstructorsManagementPage />} />
          <Route path="/admin/courses" element={<CoursesManagementPage />} />
          <Route path="/admin/batches" element={<BatchesManagementPage />} />
          <Route path="/admin/timetable" element={<TimetableManagementPage />} />
          <Route path="/admin/attendance" element={<AttendanceManagementPage />} />
          <Route path="/admin/payments" element={<PaymentsManagementPage />} />
          <Route path="/admin/memberships" element={<MembershipsManagementPage />} />
          <Route path="/admin/announcements" element={<AnnouncementsManagementPage />} />
          <Route path="/admin/reports" element={<ReportsPage />} />
        </Route>
      </Route>

      {/* Student Portal (Protected: STUDENT, ADMIN) */}
      <Route element={<ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/student/dashboard" element={<StudentDashboardPage />} />
          <Route path="/student/courses" element={<StudentCoursesPage />} />
          <Route path="/student/timetable" element={<StudentTimetablePage />} />
          <Route path="/student/attendance" element={<StudentAttendancePage />} />
          <Route path="/student/library" element={<StudentLibraryPage />} />
          <Route path="/student/achievements" element={<StudentAchievementsPage />} />
          <Route path="/student/payments" element={<StudentPaymentsPage />} />
          <Route path="/student/profile" element={<StudentProfilePage />} />
        </Route>
      </Route>

      {/* Instructor Portal (Protected: INSTRUCTOR, ADMIN) */}
      <Route element={<ProtectedRoute allowedRoles={['INSTRUCTOR', 'ADMIN']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/instructor/dashboard" element={<InstructorDashboardPage />} />
          <Route path="/instructor/batches" element={<InstructorBatchesPage />} />
          <Route path="/instructor/schedule" element={<InstructorSchedulePage />} />
          <Route path="/instructor/attendance" element={<InstructorAttendancePage />} />
          <Route path="/instructor/evaluations" element={<InstructorEvaluationsPage />} />
          <Route path="/instructor/resources" element={<InstructorResourcesPage />} />
        </Route>
      </Route>

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
