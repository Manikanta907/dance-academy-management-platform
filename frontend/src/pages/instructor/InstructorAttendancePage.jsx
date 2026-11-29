import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { attendanceService, scheduleService } from '../../services/scheduleAndAttendanceServices.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { QrDisplayModal } from '../../components/qr/QrDisplayModal.jsx';
import {
  CheckCircle2,
  Clock,
  XCircle,
  QrCode,
  Calendar,
  Save,
  Check,
  AlertCircle,
  Activity,
  User,
} from 'lucide-react';
import { Badge } from '../../components/common/Badge.jsx';

export function InstructorAttendancePage() {
  const [searchParams] = useSearchParams();
  const urlSessionId = searchParams.get('sessionId');
  const { instructorId } = useAuth();

  const [sessions, setSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState(urlSessionId || '');
  const [sessionData, setSessionData] = useState(null);
  const [records, setRecords] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  // Load sessions
  useEffect(() => {
    const fetchSessions = async () => {
      setLoadingSessions(true);
      try {
        const data = await scheduleService.getAll(instructorId ? { instructorId } : {});
        setSessions(data || []);
        if (!selectedSessionId && data?.length > 0) {
          setSelectedSessionId(data[0].id);
        }
      } catch (err) {
        console.error('Failed to load instructor sessions:', err);
      } finally {
        setLoadingSessions(false);
      }
    };
    fetchSessions();
  }, [instructorId]);

  // Load attendance records when selectedSessionId changes
  useEffect(() => {
    if (!selectedSessionId) return;

    const fetchSessionAttendance = async () => {
      setLoadingRecords(true);
      setSaveSuccess(false);
      try {
        const data = await attendanceService.getBySession(selectedSessionId);
        setSessionData(data.session);
        setRecords(
          data.records.map((r) => ({
            studentId: r.student.id,
            student: r.student,
            status: r.status || 'PRESENT',
            remarks: r.remarks || '',
            markedVia: r.markedVia,
          }))
        );
      } catch (err) {
        console.error('Failed to load session attendance:', err);
      } finally {
        setLoadingRecords(false);
      }
    };

    fetchSessionAttendance();
  }, [selectedSessionId]);

  const updateStudentStatus = (studentId, status) => {
    setRecords((prev) =>
      prev.map((r) => (r.studentId === studentId ? { ...r, status } : r))
    );
  };

  const updateStudentRemarks = (studentId, remarks) => {
    setRecords((prev) =>
      prev.map((r) => (r.studentId === studentId ? { ...r, remarks } : r))
    );
  };

  const markAllPresent = () => {
    setRecords((prev) => prev.map((r) => ({ ...r, status: 'PRESENT' })));
  };

  const handleSaveAttendance = async () => {
    setSaving(true);
    setSaveSuccess(false);
    try {
      const payload = records.map((r) => ({
        studentId: r.studentId,
        status: r.status,
        remarks: r.remarks,
      }));
      await attendanceService.markBatch(selectedSessionId, payload);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to save attendance:', err);
    } finally {
      setSaving(false);
    }
  };

  const presentCount = records.filter((r) => r.status === 'PRESENT').length;
  const lateCount = records.filter((r) => r.status === 'LATE').length;
  const absentCount = records.filter((r) => r.status === 'ABSENT').length;

  const currentSessionObj = sessions.find((s) => s.id === selectedSessionId);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 to-slate-800 p-8 sm:p-10 text-white shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold uppercase tracking-wider">
            <Activity className="w-3.5 h-3.5" />
            Attendance Register
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Rehearsal Attendance</h1>
          <p className="text-sm text-slate-300 max-w-lg">
            Mark enrolled dancers as Present, Late, or Absent, or project the QR code for contactless digital check-in.
          </p>
        </div>

        {currentSessionObj && (
          <button
            onClick={() => setIsQrModalOpen(true)}
            className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-xl shadow-indigo-500/25 transition active:scale-95"
          >
            <QrCode className="w-5 h-5" />
            <span>Display QR Scanner Code</span>
          </button>
        )}
      </div>

      {/* Session Selector & Quick Batch Actions Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Calendar className="w-5 h-5 text-indigo-500" />
          <select
            value={selectedSessionId}
            onChange={(e) => setSelectedSessionId(e.target.value)}
            className="w-full sm:w-96 px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold"
          >
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.batch?.name || s.title} — {new Date(s.sessionDate || s.startTime).toLocaleDateString()} ({s.startTime} - {s.endTime})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            onClick={markAllPresent}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 transition"
          >
            Mark All Present
          </button>

          <button
            onClick={handleSaveAttendance}
            disabled={saving || records.length === 0}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition disabled:opacity-50"
          >
            {saving ? (
              'Saving...'
            ) : saveSuccess ? (
              <>
                <Check className="w-4 h-4" /> Saved!
              </>
            ) : (
              <>
                <Save className="w-4 h-4" /> Save Attendance
              </>
            )}
          </button>
        </div>
      </div>

      {/* Summary Chips */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          Present: {presentCount}
        </div>
        <div className="px-4 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Late: {lateCount}
        </div>
        <div className="px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-xs font-bold text-rose-700 dark:text-rose-400 flex items-center gap-2">
          <XCircle className="w-4 h-4" />
          Absent: {absentCount}
        </div>
      </div>

      {/* Roster Attendance Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        {loadingRecords ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-14 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : records.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-sm">
            No dancers enrolled in this batch session.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-4">Dancer</th>
                  <th className="px-6 py-4">Student ID</th>
                  <th className="px-6 py-4 text-center">Status Toggle</th>
                  <th className="px-6 py-4">Verification</th>
                  <th className="px-6 py-4">Remarks / Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {records.map((r) => {
                  const s = r.student;
                  return (
                    <tr key={r.studentId} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
                            {s?.fullName?.charAt(0) || 'D'}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white">
                              {s?.fullName}
                            </div>
                            <div className="text-xs text-slate-400">{s?.email}</div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 font-mono text-xs text-slate-500">
                        {s?.studentId}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateStudentStatus(r.studentId, 'PRESENT')}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                              r.status === 'PRESENT'
                                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-500/30'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Present
                          </button>

                          <button
                            type="button"
                            onClick={() => updateStudentStatus(r.studentId, 'LATE')}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                              r.status === 'LATE'
                                ? 'bg-amber-500 text-white shadow-sm shadow-amber-500/30'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                            }`}
                          >
                            <Clock className="w-3.5 h-3.5" />
                            Late
                          </button>

                          <button
                            type="button"
                            onClick={() => updateStudentStatus(r.studentId, 'ABSENT')}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                              r.status === 'ABSENT'
                                ? 'bg-rose-600 text-white shadow-sm shadow-rose-500/30'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                            }`}
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Absent
                          </button>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-xs">
                        {r.markedVia === 'QR_CODE' ? (
                          <span className="inline-flex items-center gap-1 font-mono text-indigo-600 dark:text-indigo-400 font-semibold">
                            <QrCode className="w-3.5 h-3.5" /> QR Scan
                          </span>
                        ) : (
                          <span className="text-slate-400">Manual</span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <input
                          type="text"
                          placeholder="Optional notes..."
                          value={r.remarks}
                          onChange={(e) => updateStudentRemarks(r.studentId, e.target.value)}
                          className="w-full px-3 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* QR Code Display Modal */}
      {currentSessionObj && (
        <QrDisplayModal
          isOpen={isQrModalOpen}
          onClose={() => setIsQrModalOpen(false)}
          session={currentSessionObj}
        />
      )}
    </div>
  );
}
