import React, { useState, useEffect } from 'react';
import { dashboardService } from '../../services/dashboardService.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { StatCard } from '../../components/common/StatCard.jsx';
import { QrScannerModal } from '../../components/qr/QrScannerModal.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Award,
  CreditCard,
  QrCode,
  Clock,
  MapPin,
  ArrowRight,
  Flame,
  FileCheck,
  Activity,
  Layers,
} from 'lucide-react';

export function StudentDashboardPage() {
  const { user, studentId } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isQrScannerOpen, setIsQrScannerOpen] = useState(false);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const data = await dashboardService.getStudentStats(studentId || user?.student?.id);
      setStats(data);
    } catch (err) {
      console.error('Failed to load student dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [studentId, user?.id]);

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-10 w-64 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const nextClass = stats?.upcomingSessions?.[0];
  const displayName = stats?.profile?.fullName || user?.student?.fullName || user?.email?.split('@')[0];
  const displayId = stats?.profile?.studentId || user?.student?.studentId || 'DANCER';

  return (
    <div className="space-y-8">
      {/* Welcome Header with Cadence Stage Backdrop */}
      <div
        className="relative overflow-hidden rounded-3xl bg-[#11080A] border border-[#C84B5C]/30 p-8 text-white shadow-float flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-cover bg-center"
        style={{ backgroundImage: "url('/images/cadence-hero-ballerina.jpg')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0607]/95 via-[#13080B]/85 to-[#13080B]/45 pointer-events-none" />
        <div className="relative z-10 space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6E1828]/50 text-[#F1A6B3] border border-[#C84B5C]/35 text-xs font-semibold uppercase tracking-wider">
            <Activity className="w-3.5 h-3.5" />
            Cadence Dancer Portal
          </div>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold tracking-tight text-white">
            Welcome back, <span className="text-[#E06D7E]">{displayName}!</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Student ID: <span className="font-mono font-bold text-[#F1A6B3]">{displayId}</span> • Training in {stats?.activeCoursesCount || 0} active masterclasses
          </p>
        </div>

        {/* Big QR Check-In Button */}
        <button
          onClick={() => setIsQrScannerOpen(true)}
          className="relative z-10 px-6 py-3.5 rounded-full bg-[#6E1828] hover:bg-[#8B1E32] border border-[#C84B5C]/45 text-white font-bold text-xs sm:text-sm shadow-crimson flex items-center gap-2.5 transition active:scale-95 flex-shrink-0"
        >
          <QrCode className="w-5 h-5" />
          <span>Scan Class QR Code</span>
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Attendance Rate"
          value={`${stats?.attendancePercentage || 0}%`}
          isPositive={stats?.attendancePercentage >= 75}
          icon={CheckCircle2}
          color="emerald"
          subtitle={`${stats?.totalClassesAttended || 0} of ${stats?.recentAttendances?.length || stats?.totalClassesAttended || 0} recorded`}
        />
        <StatCard
          title="Active Enrollments"
          value={stats?.activeCoursesCount || 0}
          icon={BookOpen}
          color="brand"
          subtitle={stats?.activeCoursesCount > 0 ? "Currently attending" : "Browse catalog to join"}
        />
        <StatCard
          title="Skill Badges"
          value={stats?.achievementsCount || 0}
          icon={Award}
          color="amber"
          subtitle={stats?.achievementsCount > 0 ? "Honors earned" : "Attend rehearsals to unlock"}
        />
        <StatCard
          title="Certificates"
          value={stats?.certificatesCount || 0}
          icon={FileCheck}
          color="sky"
          subtitle={stats?.certificatesCount > 0 ? "Accredited credentials" : "Issued at ≥75% attendance"}
        />
      </div>

      {/* Next Class Highlight & Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Next Class Session Card */}
        <div className="lg:col-span-7 rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#C84B5C]" />
              <span>Next Upcoming Rehearsal</span>
            </h3>
            <span className="text-xs font-semibold text-brand-700 dark:text-brand-200 bg-brand-50 dark:bg-[#6E1828]/40 px-2.5 py-0.5 rounded-full">
              Scheduled
            </span>
          </div>

          {nextClass ? (
            <div className="p-5 rounded-xl bg-rose-50/50 dark:bg-[#221015]/80 border border-rose-200/50 dark:border-[#C84B5C]/20 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    {nextClass.batch?.name || nextClass.title || 'Studio Rehearsal'}
                  </h4>
                  <p className="text-xs text-brand-600 dark:text-brand-300 font-semibold mt-0.5">
                    {nextClass.batch?.course?.name || nextClass.batch?.course?.title || 'Dance Curriculum'}
                  </p>
                </div>
                <Badge variant="info" size="xs">Studio Rehearsal</Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span>
                    {new Date(nextClass.startTime || nextClass.sessionDate).toLocaleDateString(undefined, {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span>
                    {nextClass.startTime && nextClass.endTime
                      ? `${nextClass.startTime} - ${nextClass.endTime}`
                      : 'Scheduled Time'}
                  </span>
                </div>
                <div className="flex items-center gap-2 sm:col-span-2">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span>
                    Studio: {nextClass.classroom?.name || 'Main Hall'} ({nextClass.classroom?.location || nextClass.classroom?.roomNumber || 'Floor 1'})
                  </span>
                </div>
              </div>

              <button
                onClick={() => setIsQrScannerOpen(true)}
                className="w-full py-2.5 rounded-xl bg-[#6E1828] hover:bg-[#8B1E32] text-white font-bold text-xs shadow-sm flex items-center justify-center gap-2 transition"
              >
                <QrCode className="w-4 h-4" />
                <span>Check-In via QR Code</span>
              </button>
            </div>
          ) : (
            <div className="text-center py-10 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-rose-200/60 dark:border-[#C84B5C]/20 text-slate-500 text-xs space-y-2">
              <Calendar className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="font-semibold text-slate-700 dark:text-slate-300">No rehearsals scheduled for today</p>
              <p className="text-slate-400">Review your timetable or browse available courses to enroll in a new batch.</p>
              <Link
                to="/student/courses?tab=explore"
                className="inline-block mt-2 px-3.5 py-1.5 rounded-lg bg-[#6E1828] text-white text-xs font-semibold hover:bg-[#8B1E32]"
              >
                Explore Dance Courses
              </Link>
            </div>
          )}
        </div>

        {/* Quick Student Actions & Passes */}
        <div className="lg:col-span-5 rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 p-6 shadow-sm space-y-5">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Active Studio Membership</h3>

          {stats?.membership ? (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-sm text-slate-900 dark:text-white">
                  {stats.membership.plan?.name || 'Studio Access Pass'}
                </span>
                <Badge variant="success" size="xs">Active</Badge>
              </div>
              <p className="text-xs text-slate-500">
                Valid until: {new Date(stats.membership.endDate).toLocaleDateString()}
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                {stats.membership.plan?.benefits || 'Unlimited studio booking & rehearsal access'}
              </p>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-rose-200/60 dark:border-[#C84B5C]/20 text-xs text-slate-500 space-y-1">
              <p className="font-medium text-slate-700 dark:text-slate-300">Course-by-Course Enrollment</p>
              <p className="text-[11px] text-slate-400">You are currently enrolled on a standard per-course fee basis.</p>
            </div>
          )}

          <div className="space-y-2 pt-2">
            <Link
              to="/student/timetable"
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition text-xs font-bold text-slate-700 dark:text-slate-200 border border-slate-200/60 dark:border-slate-700/60"
            >
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                View Rehearsal Timetable
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
            <Link
              to="/student/library"
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition text-xs font-bold text-slate-700 dark:text-slate-200 border border-slate-200/60 dark:border-slate-700/60"
            >
              <span className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-600" />
                Practice Videos & Study Guides
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
            <Link
              to="/student/achievements"
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition text-xs font-bold text-slate-700 dark:text-slate-200 border border-slate-200/60 dark:border-slate-700/60"
            >
              <span className="flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-500" />
                Evaluations & Certificates
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
            <Link
              to="/student/payments"
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition text-xs font-bold text-slate-700 dark:text-slate-200 border border-slate-200/60 dark:border-slate-700/60"
            >
              <span className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-slate-500" />
                Payment Receipts & Invoices
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
          </div>
        </div>
      </div>

      {/* QR Scanner Modal */}
      <QrScannerModal
        isOpen={isQrScannerOpen}
        onClose={() => setIsQrScannerOpen(false)}
        onSuccess={() => fetchStats()}
      />
    </div>
  );
}
