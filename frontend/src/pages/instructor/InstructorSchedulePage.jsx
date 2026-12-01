import React, { useState, useEffect } from 'react';
import { scheduleService } from '../../services/scheduleAndAttendanceServices.js';
import { batchService } from '../../services/academicServices.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { QrDisplayModal } from '../../components/qr/QrDisplayModal.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  QrCode,
  CheckCircle2,
  Plus,
  Activity,
  Filter,
  Layers,
  AlertCircle,
} from 'lucide-react';
import { Badge } from '../../components/common/Badge.jsx';

export function InstructorSchedulePage() {
  const { instructorId } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [batches, setBatches] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterMode, setFilterMode] = useState('upcoming'); // 'upcoming' | 'all'
  const [selectedSessionForQr, setSelectedSessionForQr] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    batchId: '',
    classroomId: '',
    title: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '17:00',
    endTime: '18:30',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [sessionsData, batchesData, classroomsData] = await Promise.all([
        scheduleService.getAll(instructorId ? { instructorId } : {}),
        batchService.getAll(instructorId ? { instructorId } : {}),
        batchService.getClassrooms(),
      ]);
      setSessions(sessionsData || []);
      setBatches(batchesData || []);
      setClassrooms(classroomsData || []);
      if (batchesData?.length > 0) {
        setFormData((prev) => ({
          ...prev,
          batchId: batchesData[0].id,
          classroomId: classroomsData?.[0]?.id || '',
        }));
      }
    } catch (err) {
      console.error('Failed to load instructor schedules:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [instructorId]);

  const handleCreateSession = async (e) => {
    e.preventDefault();
    setFormSubmitting(true);
    setFormError('');

    try {
      const startDateTime = new Date(`${formData.date}T${formData.startTime}:00`).toISOString();
      const endDateTime = new Date(`${formData.date}T${formData.endTime}:00`).toISOString();

      await scheduleService.create({
        batchId: formData.batchId,
        instructorId: instructorId,
        classroomId: formData.classroomId,
        title: formData.title || 'Studio Rehearsal Session',
        startTime: startDateTime,
        endTime: endDateTime,
        status: 'SCHEDULED',
      });

      setIsAddModalOpen(false);
      fetchData();
    } catch (err) {
      console.error('Failed to create session:', err);
      setFormError(err.response?.data?.message || err.message || 'Scheduling conflict detected.');
    } finally {
      setFormSubmitting(false);
    }
  };

  const now = new Date();
  const filteredSessions = sessions.filter((s) => {
    const sDate = new Date(s.sessionDate || s.startTime);
    if (filterMode === 'upcoming') {
      return sDate >= new Date(now.setHours(0, 0, 0, 0));
    }
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#140A0D]/95 via-[#250E15]/90 to-[#140A0D]/95 border border-[#C84B5C]/25 p-8 sm:p-10 text-white shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6E1828]/45 text-[#F1A6B3] border border-[#C84B5C]/35 text-xs font-bold uppercase tracking-wider">
            <Activity className="w-3.5 h-3.5" />
            Instructor Calendar
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Teaching Schedule & Sessions</h1>
          <p className="text-sm text-slate-300 max-w-lg">
            Manage your rehearsal sessions, project dynamic attendance QR codes on studio displays, and track attendance.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#6E1828] hover:bg-[#8B1E32] text-white font-bold text-sm shadow-xl shadow-crimson transition active:scale-95"
        >
          <Plus className="w-5 h-5" />
          <span>Schedule Rehearsal</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl p-4 rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilterMode('upcoming')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
              filterMode === 'upcoming'
                ? 'bg-[#6E1828] text-white shadow-md shadow-crimson'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Upcoming Sessions
          </button>
          <button
            onClick={() => setFilterMode('all')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
              filterMode === 'all'
                ? 'bg-[#6E1828] text-white shadow-md shadow-crimson'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            All Scheduled History
          </button>
        </div>

        <span className="text-xs text-slate-500 font-medium">
          Showing <span className="font-bold text-brand-600 dark:text-brand-300">{filteredSessions.length}</span> sessions
        </span>
      </div>

      {/* Sessions Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="p-12 text-center bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 space-y-4">
          <Calendar className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No sessions found</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            Click "Schedule Rehearsal" to create a new session for one of your dance batches.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSessions.map((session) => {
            const dateObj = new Date(session.sessionDate || session.startTime);
            const dateFormatted = dateObj.toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });

            return (
              <div
                key={session.id}
                className="group relative overflow-hidden rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 p-6 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-bold text-brand-600 dark:text-brand-300 bg-brand-50 dark:bg-[#6E1828]/40 px-2.5 py-0.5 rounded-full border border-brand-200 dark:border-[#C84B5C]/30">
                      {session.batch?.course?.name || 'Dance Class'}
                    </span>
                    <Badge variant={session.status === 'COMPLETED' ? 'success' : 'info'}>
                      {session.status}
                    </Badge>
                  </div>

                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-brand-300 transition mb-3">
                    {session.batch?.name || session.title || 'Studio Rehearsal'}
                  </h3>

                  <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-brand-400" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{dateFormatted}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-500" />
                      <span>
                        {new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                        {new Date(session.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-rose-500" />
                      <span>Studio: {session.classroom?.name || 'Studio Room'}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-rose-200/50 dark:border-[#C84B5C]/20 flex items-center gap-2">
                  <button
                    onClick={() => setSelectedSessionForQr(session)}
                    className="flex-1 py-2 px-3 rounded-xl bg-brand-50 dark:bg-[#6E1828]/40 hover:bg-indigo-100 text-brand-600 dark:text-brand-300 text-xs font-bold transition flex items-center justify-center gap-1.5"
                  >
                    <QrCode className="w-4 h-4" />
                    Display QR
                  </button>

                  <Link
                    to={`/instructor/attendance?sessionId=${session.id}`}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#6E1828] hover:bg-[#8B1E32] text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm shadow-crimson"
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

      {/* Schedule Session Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Schedule Dance Rehearsal"
      >
        <form onSubmit={handleCreateSession} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Select Batch
            </label>
            <select
              value={formData.batchId}
              onChange={(e) => setFormData({ ...formData, batchId: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              required
            >
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.batchCode})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Classroom / Studio
            </label>
            <select
              value={formData.classroomId}
              onChange={(e) => setFormData({ ...formData, classroomId: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              required
            >
              {classrooms.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.roomNumber || c.location})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Rehearsal Title / Focus
            </label>
            <input
              type="text"
              placeholder="e.g. Choreography Routine & Synchronicity"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Date
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Start Time
              </label>
              <input
                type="time"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                End Time
              </label>
              <input
                type="time"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-rose-200/50 dark:border-[#C84B5C]/20">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={formSubmitting}
              className="px-5 py-2 rounded-xl bg-[#6E1828] hover:bg-[#8B1E32] text-white font-bold text-sm shadow-md shadow-crimson disabled:opacity-50"
            >
              {formSubmitting ? 'Checking Conflicts...' : 'Schedule Session'}
            </button>
          </div>
        </form>
      </Modal>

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
