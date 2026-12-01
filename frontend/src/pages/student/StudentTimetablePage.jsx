import React, { useState, useEffect } from 'react';
import { scheduleService } from '../../services/scheduleAndAttendanceServices.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { QrScannerModal } from '../../components/qr/QrScannerModal.jsx';
import {
  Calendar,
  Clock,
  MapPin,
  User,
  QrCode,
  Filter,
  CheckCircle,
  AlertCircle,
  Activity,
  BookOpen,
} from 'lucide-react';
import { Badge } from '../../components/common/Badge.jsx';

export function StudentTimetablePage() {
  const { studentId, user } = useAuth();
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterMode, setFilterMode] = useState('upcoming'); // 'upcoming' | 'today' | 'all'
  const [isQrScannerOpen, setIsQrScannerOpen] = useState(false);

  const fetchSchedule = async () => {
    setLoading(true);
    try {
      const data = await scheduleService.getAll();
      setSchedules(Array.isArray(data) ? data : data?.data || []);
    } catch (err) {
      console.error('Failed to load student schedules:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedule();
  }, [studentId, user?.id]);

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);

  const filteredSessions = schedules
    .filter((session) => {
      const sessionDate = new Date(session.startTime || session.sessionDate);
      if (filterMode === 'upcoming') {
        return sessionDate >= todayStart;
      }
      if (filterMode === 'today') {
        return sessionDate >= todayStart && sessionDate <= todayEnd;
      }
      return true;
    })
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 p-8 text-white shadow-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-500/10 text-brand-300 border border-blue-500/20 text-xs font-semibold uppercase tracking-wider">
            <Activity className="w-3.5 h-3.5" />
            Class Schedule
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Rehearsal Timetable</h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-lg">
            Track your class sessions, masterclass studio allocations, and check in via QR code.
          </p>
        </div>

        <button
          onClick={() => setIsQrScannerOpen(true)}
          className="flex items-center gap-2.5 px-5 py-3 rounded-xl bg-[#6E1828] hover:bg-[#8B1E32] text-white font-bold text-xs shadow-sm transition active:scale-95 flex-shrink-0"
        >
          <QrCode className="w-4 h-4" />
          <span>Quick QR Check-in</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl p-4 rounded-xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilterMode('upcoming')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              filterMode === 'upcoming'
                ? 'bg-[#6E1828] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Upcoming Sessions
          </button>
          <button
            onClick={() => setFilterMode('today')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              filterMode === 'today'
                ? 'bg-[#6E1828] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Today's Classes
          </button>
          <button
            onClick={() => setFilterMode('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              filterMode === 'all'
                ? 'bg-[#6E1828] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            All Scheduled History
          </button>
        </div>

        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          Showing <span className="font-bold text-brand-600 dark:text-brand-300">{filteredSessions.length}</span> sessions
        </span>
      </div>

      {/* Session Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-60 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="p-12 text-center bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 space-y-3">
          <Calendar className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">No class rehearsals match this filter</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Switch filter to "All Scheduled History" to view all sessions, or check back for new calendar updates.
          </p>
          <button
            onClick={() => setFilterMode('all')}
            className="inline-block mt-2 px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-bold text-slate-700 dark:text-slate-200"
          >
            View All Scheduled Rehearsals
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSessions.map((session) => {
            const dateObj = new Date(session.startTime || session.sessionDate);
            const dateFormatted = dateObj.toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });
            const startTimeStr = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const endTimeStr = session.endTime
              ? new Date(session.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : 'End';

            const courseTitle =
              session.batch?.course?.title || session.batch?.course?.name || session.title || 'Dance Masterclass';

            return (
              <div
                key={session.id}
                className="group relative overflow-hidden rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-bold text-brand-600 dark:text-brand-300 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 rounded-full border border-blue-200 dark:border-blue-800/60 truncate max-w-[200px]">
                      {courseTitle}
                    </span>
                    <Badge variant={session.status === 'COMPLETED' ? 'success' : session.status === 'CANCELLED' ? 'danger' : 'info'} size="xs">
                      {session.status}
                    </Badge>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-3">
                    {session.batch?.name || session.title}
                  </h3>

                  <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-500" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{dateFormatted}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <span>{startTimeStr} - {endTimeStr}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      <span>Studio: {session.classroom?.name || 'Studio Room'} ({session.classroom?.roomNumber || 'Main Floor'})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-slate-400" />
                      <span>Instructor: {session.instructor?.fullName || 'Assigned Instructor'}</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Action */}
                <div className="mt-5 pt-4 border-t border-rose-200/50 dark:border-[#C84B5C]/20 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-slate-400">
                    {session.batch?.batchCode || session.id.slice(0, 8)}
                  </span>
                  <button
                    onClick={() => setIsQrScannerOpen(true)}
                    className="flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-500"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>Check-in</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* QR Scanner Modal */}
      <QrScannerModal
        isOpen={isQrScannerOpen}
        onClose={() => setIsQrScannerOpen(false)}
        onSuccess={() => {
          fetchSchedule();
        }}
      />
    </div>
  );
}
