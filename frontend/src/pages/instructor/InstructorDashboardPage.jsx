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
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-tr from-slate-950 to-slate-900 p-8 sm:p-10 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-widest inline-flex items-center gap-1.5">
            <GraduationCap className="w-3.5 h-3.5" />
            Instructor Studio Portal
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Welcome back, {stats?.profile?.fullName || user?.email?.split('@')[0]}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Instructor ID: <span className="font-mono font-bold text-indigo-400">{stats?.profile?.instructorId || 'INS-001'}</span> • Directing {stats?.activeBatchesCount || 0} batches & {stats?.totalStudentsMentored || 0} aspiring dancers
          </p>
        </div>

        {/* Quick Launch QR Button */}
        {nextSession && (
          <button
            onClick={() => setSelectedSessionForQr(nextSession)}
            className="px-6 py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-xl shadow-brand-500/25 flex items-center gap-3 transition active:scale-95 flex-shrink-0"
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
              <Calendar className="w-5 h-5 text-indigo-500" />
              Upcoming Teaching Schedule
            </h2>
            <Link
              to="/instructor/schedule"
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              Full Timetable <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {stats?.upcomingSessions?.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 text-slate-500 text-sm">
              No upcoming rehearsal sessions scheduled for today.
            </div>
          ) : (
            <div className="space-y-4">
              {stats?.upcomingSessions?.map((session) => {
                const dateObj = new Date(session.sessionDate);
                const dateStr = dateObj.toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                });

                return (
                  <div
                    key={session.id}
                    className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:shadow-md transition"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800">
                          {session.batch?.course?.name || 'Dance Class'}
                        </span>
                        <Badge variant={session.status === 'COMPLETED' ? 'success' : 'info'}>
                          {session.status}
                        </Badge>
                      </div>

                      <h4 className="font-extrabold text-base text-slate-900 dark:text-white">
                        {session.batch?.name || 'Studio Rehearsal'}
                      </h4>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-indigo-500" /> {dateStr}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-amber-500" /> {session.startTime} - {session.endTime}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-rose-500" /> {session.classroom?.name || 'Studio Hall'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => setSelectedSessionForQr(session)}
                        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 text-indigo-600 dark:text-indigo-400 text-xs font-bold transition"
                      >
                        <QrCode className="w-4 h-4" />
                        Display QR
                      </button>

                      <Link
                        to={`/instructor/attendance?sessionId=${session.id}`}
                        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition shadow-sm shadow-indigo-500/20"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Attendance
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

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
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
                      <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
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
          <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 text-white shadow-xl space-y-3">
            <h3 className="font-extrabold text-sm flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-400" />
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
