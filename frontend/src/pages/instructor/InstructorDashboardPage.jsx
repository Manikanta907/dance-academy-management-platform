import React, { useState, useEffect } from 'react';
import { dashboardService } from '../../services/dashboardService.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { StatCard } from '../../components/common/StatCard.jsx';
import { QrDisplayModal } from '../../components/qr/QrDisplayModal.jsx';
import { Link } from 'react-router-dom';
import {
  Users,
  BookOpen,
  Calendar,
  QrCode,
  Award,
  Activity,
  Clock,
  MapPin,
  ArrowRight,
  CheckCircle2,
  Plus,
  Layers,
  GraduationCap,
} from 'lucide-react';
import { Badge } from '../../components/common/Badge.jsx';

export function InstructorDashboardPage() {
  const { user, instructorId } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSessionForQr, setSelectedSessionForQr] = useState(null);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const data = await dashboardService.getInstructorStats(instructorId);
      setStats(data);
    } catch (err) {
      console.error('Failed to load instructor dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [instructorId]);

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

  const nextSession = stats?.upcomingSessions?.[0];

  return (
    <div className="space-y-10">
      {/* Welcome Banner with Cadence Stage Backdrop */}
      <div
        className="relative overflow-hidden rounded-3xl bg-[#11080A] border border-[#C84B5C]/30 p-8 sm:p-10 text-white shadow-float flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-cover bg-center"
        style={{ backgroundImage: "url('/images/cadence-hero-ballerina.jpg')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0607]/95 via-[#13080B]/85 to-[#13080B]/45 pointer-events-none" />
        <div className="relative z-10 space-y-2 max-w-xl">
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#6E1828]/50 text-[#F1A6B3] border border-[#C84B5C]/35 uppercase tracking-widest inline-flex items-center gap-1.5">
            <GraduationCap className="w-3.5 h-3.5" />
            Cadence Instructor Studio
          </span>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold tracking-tight">
            Welcome back, <span className="text-[#E06D7E]">{stats?.profile?.fullName || user?.email?.split('@')[0]}!</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Instructor ID: <span className="font-mono font-bold text-[#F1A6B3]">{stats?.profile?.instructorId || 'INS-001'}</span> • Directing {stats?.activeBatchesCount || 0} batches & {stats?.totalStudentsMentored || 0} aspiring dancers
          </p>
        </div>

        {/* Quick Launch QR Button */}
        {nextSession && (
          <button
            onClick={() => setSelectedSessionForQr(nextSession)}
            className="relative z-10 px-6 py-3.5 rounded-full bg-[#6E1828] hover:bg-[#8B1E32] border border-[#C84B5C]/45 text-white font-extrabold text-xs sm:text-sm shadow-crimson flex items-center gap-3 transition active:scale-95 flex-shrink-0"
          >
            <QrCode className="w-5 h-5" />
            <span>Launch Class QR Check-In</span>
          </button>
        )}
      </div>

      {/* Metric Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Active Batches"
          value={stats?.activeBatchesCount || 0}
          icon={Layers}
          variant="primary"
          subtitle="Assigned studio groups"
        />
        <StatCard
          title="Students Mentored"
          value={stats?.totalStudentsMentored || 0}
          icon={Users}
          variant="secondary"
          subtitle="Enrolled dancers"
        />
        <StatCard
          title="Assigned Courses"
          value={stats?.assignedCoursesCount || 0}
          icon={BookOpen}
          variant="success"
          subtitle="Curriculum titles"
        />
        <StatCard
          title="Upcoming Classes"
          value={stats?.upcomingSessions?.length || 0}
          icon={Calendar}
          variant="warning"
          subtitle="Rehearsals scheduled"
        />
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Upcoming Classes */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-brand-400" />
              Upcoming Teaching Schedule
            </h2>
            <Link
              to="/instructor/schedule"
              className="text-xs font-bold text-brand-600 dark:text-brand-300 hover:underline flex items-center gap-1"
            >
              Full Timetable <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {stats?.upcomingSessions?.length === 0 ? (
            <div className="p-8 text-center bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 text-slate-500 text-sm">
              No upcoming rehearsal sessions scheduled for today.
            </div>
          ) : (
            <div className="space-y-4">
              {stats?.upcomingSessions?.map((session) => {
                const startObj = new Date(session.startTime);
                const endObj = new Date(session.endTime);
                const dateStr = isNaN(startObj.getTime())
                  ? 'Scheduled'
                  : startObj.toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    });
                const timeRangeStr =
                  !isNaN(startObj.getTime()) && !isNaN(endObj.getTime())
                    ? `${startObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${endObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                    : 'Studio Time';

                return (
                  <div
                    key={session.id}
                    className="p-5 rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:shadow-md transition"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-brand-600 dark:text-brand-300 bg-brand-50 dark:bg-[#6E1828]/40 px-2.5 py-0.5 rounded-full border border-brand-200 dark:border-[#C84B5C]/30">
                          {session.batch?.course?.title || session.batch?.course?.name || 'Dance Class'}
                        </span>
                        <Badge variant={session.status === 'COMPLETED' ? 'success' : 'info'}>
                          {session.status}
                        </Badge>
                      </div>

                      <h4 className="font-extrabold text-base text-slate-900 dark:text-white">
                        {session.batch?.name || session.title || 'Studio Rehearsal'}
                      </h4>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-brand-400" /> {dateStr}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-amber-500" /> {timeRangeStr}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-rose-500" /> {session.classroom?.name || 'Studio Hall'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => setSelectedSessionForQr(session)}
                        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-50 dark:bg-[#6E1828]/40 hover:bg-indigo-100 text-brand-600 dark:text-brand-300 text-xs font-bold transition"
                      >
                        <QrCode className="w-4 h-4" />
                        Display QR
                      </button>

                      <Link
                        to={`/instructor/attendance?sessionId=${session.id}`}
                        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6E1828] hover:bg-[#8B1E32] text-white text-xs font-bold transition shadow-sm shadow-crimson"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Roll Call
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Recent Evaluations & Quick Actions */}
        <div className="space-y-6">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            Recent Evaluations
          </h2>

          <div className="p-5 rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm space-y-4">
            {stats?.recentEvaluations?.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">No recent student evaluations recorded.</p>
            ) : (
              <div className="space-y-3">
                {stats?.recentEvaluations?.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900 dark:text-white">
                        {item.student?.fullName || 'Student'}
                      </span>
                      <span className="text-xs font-extrabold text-brand-600 dark:text-brand-300">
                        {item.overallScore}/100
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate">
                      {item.course?.name || 'Dance Masterclass'} • Rhythm: {item.rhythmScore}/10
                    </p>
                  </div>
                ))}
              </div>
            )}

            <Link
              to="/instructor/evaluations"
              className="block w-full py-2.5 text-center text-xs font-bold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            >
              Evaluate More Students
            </Link>
          </div>

          {/* Quick Actions Panel */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-[#1C0D12] via-[#140A0D] to-[#2B1018] border border-[#C84B5C]/25 text-white shadow-float space-y-3">
            <h3 className="font-extrabold text-sm flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#E06D7E]" />
              Quick Studio Actions
            </h3>
            <div className="space-y-2">
              <Link
                to="/instructor/resources"
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold transition"
              >
                <span>Upload Video Tutorial</span>
                <Plus className="w-4 h-4" />
              </Link>
              <Link
                to="/instructor/attendance"
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold transition"
              >
                <span>Take Batch Attendance</span>
                <CheckCircle2 className="w-4 h-4" />
              </Link>
              <Link
                to="/instructor/batches"
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold transition"
              >
                <span>View Enrolled Rosters</span>
                <Users className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* QR Code Display Modal */}
      {selectedSessionForQr && (
        <QrDisplayModal
          isOpen={!!selectedSessionForQr}
          onClose={() => setSelectedSessionForQr(null)}
          session={selectedSessionForQr}
        />
      )}
    </div>
  );
}
