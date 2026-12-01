import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { attendanceService, scheduleService } from '../../services/scheduleAndAttendanceServices.js';
import { batchService } from '../../services/academicServices.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { QrDisplayModal } from '../../components/qr/QrDisplayModal.jsx';
import { Modal } from '../../components/common/Modal.jsx';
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
  ChevronLeft,
  ChevronRight,
  ListChecks,
  Megaphone,
  Plus,
  Mail,
  Phone,
  Sparkles,
  RotateCcw,
} from 'lucide-react';

function formatSessionLabel(session) {
  const start = new Date(session.startTime);
  const end = new Date(session.endTime);
  const dateStr = isNaN(start.getTime()) ? '' : start.toLocaleDateString();
  const timeStr =
    !isNaN(start.getTime()) && !isNaN(end.getTime())
      ? `${start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} – ${end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
      : '';
  return `${session.batch?.name || session.title} — ${dateStr}${timeStr ? ` (${timeStr})` : ''}`;
}

export function InstructorAttendancePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlSessionId = searchParams.get('sessionId');
  const urlBatchId = searchParams.get('batchId');
  const { instructorId } = useAuth();

  const [sessions, setSessions] = useState([]);
  const [batches, setBatches] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState(urlSessionId || '');
  const [sessionData, setSessionData] = useState(null);
  const [records, setRecords] = useState([]);

  // View mode: 'rollcall' | 'sheet'
  const [viewMode, setViewMode] = useState('rollcall');
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'PENDING' | 'PRESENT' | 'LATE' | 'ABSENT'

  const [loadingSessions, setLoadingSessions] = useState(true);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoBanner, setInfoBanner] = useState('');
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  // Start New Roll Call Modal State
  const [isRollCallModalOpen, setIsRollCallModalOpen] = useState(false);
  const [rollCallBatchId, setRollCallBatchId] = useState('');
  const [rollCallTitle, setRollCallTitle] = useState('');
  const [startingRollCall, setStartingRollCall] = useState(false);

  // Load sessions and batches (plus handle direct ?batchId= launch)
  const loadInitialData = useCallback(async () => {
    setLoadingSessions(true);
    setErrorMsg('');
    try {
      const params = instructorId ? { instructorId } : {};
      const [sessionsData, batchesData] = await Promise.all([
        scheduleService.getAll(params),
        batchService.getAll(params),
      ]);

      let sessionList = sessionsData || [];
      setBatches(batchesData || []);

      if (batchesData?.length > 0 && !rollCallBatchId) {
        setRollCallBatchId(batchesData[0].id);
      }

      // If opened via ?batchId=... from Batches page, automatically start/resume Roll Call
      if (urlBatchId) {
        const res = await attendanceService.startRollCall(urlBatchId);
        if (res?.session) {
          const exists = sessionList.some((s) => s.id === res.session.id);
          if (!exists) {
            sessionList = [res.session, ...sessionList];
          }
          setSelectedSessionId(res.session.id);
          setViewMode('rollcall');
          setInfoBanner(res.message || 'Roll call session ready!');
          setSearchParams({ sessionId: res.session.id }, { replace: true });
        }
      } else if (urlSessionId) {
        setSelectedSessionId(urlSessionId);
      } else if (sessionList.length > 0) {
        setSelectedSessionId(sessionList[0].id);
      }

      setSessions(sessionList);
    } catch (err) {
      console.error('Failed to load attendance workspace:', err);
      setErrorMsg(err.message || 'Failed to load sessions or batches.');
    } finally {
      setLoadingSessions(false);
    }
  }, [instructorId, urlBatchId]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Load attendance records when selectedSessionId changes
  useEffect(() => {
    if (!selectedSessionId) return;

    const fetchSessionAttendance = async () => {
      setLoadingRecords(true);
      setSaveSuccess(false);
      setErrorMsg('');
      try {
        const data = await attendanceService.getBySession(selectedSessionId);
        setSessionData(data.session);
        const mapped = (data.records || []).map((r) => ({
          studentId: r.student.id,
          student: r.student,
          status: r.isMarked ? r.status : 'PRESENT',
          called: Boolean(r.isMarked),
          remarks: r.remarks || '',
          markedVia: r.markedVia,
        }));
        setRecords(mapped);

        // Start spotlight at the first uncalled student (or 0 if all already marked)
        const firstUncalled = mapped.findIndex((item) => !item.called);
        setActiveIndex(firstUncalled >= 0 ? firstUncalled : 0);
      } catch (err) {
        console.error('Failed to load session attendance:', err);
        setErrorMsg(err.message || 'Failed to load student roster for this session.');
      } finally {
        setLoadingRecords(false);
      }
    };

    fetchSessionAttendance();
  }, [selectedSessionId]);

  const markStudentInRollCall = useCallback(
    (studentId, status) => {
      setRecords((prev) => {
        const updated = prev.map((r) =>
          r.studentId === studentId ? { ...r, status, called: true } : r
        );

        if (autoAdvance) {
          const currentIdx = updated.findIndex((r) => r.studentId === studentId);
          // Find next uncalled student after currentIdx, or wrap to first uncalled
          const nextUncalledAfter = updated.findIndex((r, idx) => idx > currentIdx && !r.called);
          const anyUncalled = updated.findIndex((r) => !r.called);

          if (nextUncalledAfter !== -1) {
            setActiveIndex(nextUncalledAfter);
          } else if (anyUncalled !== -1) {
            setActiveIndex(anyUncalled);
          } else if (currentIdx < updated.length - 1) {
            setActiveIndex(currentIdx + 1);
          }
        }

        return updated;
      });
    },
    [autoAdvance]
  );

  const updateStudentRemarks = (studentId, remarks) => {
    setRecords((prev) =>
      prev.map((r) => (r.studentId === studentId ? { ...r, remarks } : r))
    );
  };

  const markAllPresent = () => {
    setRecords((prev) => prev.map((r) => ({ ...r, status: 'PRESENT', called: true })));
  };

  const resetRollCall = () => {
    setRecords((prev) => prev.map((r) => ({ ...r, called: false, status: 'PRESENT', remarks: '' })));
    setActiveIndex(0);
  };

  const handleSaveAttendance = async () => {
    if (!selectedSessionId || records.length === 0) return;
    setSaving(true);
    setSaveSuccess(false);
    setErrorMsg('');
    try {
      const payload = records.map((r) => ({
        studentId: r.studentId,
        status: r.status,
        remarks: r.remarks,
      }));
      await attendanceService.markBatch(selectedSessionId, payload);
      setRecords((prev) => prev.map((r) => ({ ...r, called: true })));
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch (err) {
      console.error('Failed to save attendance:', err);
      setErrorMsg(err.message || 'Failed to save attendance register.');
    } finally {
      setSaving(false);
    }
  };

  const handleStartNewRollCall = async (e) => {
    e.preventDefault();
    if (!rollCallBatchId) return;
    setStartingRollCall(true);
    setErrorMsg('');
    try {
      const res = await attendanceService.startRollCall(rollCallBatchId, rollCallTitle);
      if (res?.session) {
        setSessions((prev) => {
          const exists = prev.some((s) => s.id === res.session.id);
          return exists ? prev : [res.session, ...prev];
        });
        setSelectedSessionId(res.session.id);
        setSearchParams({ sessionId: res.session.id }, { replace: true });
        setViewMode('rollcall');
        setInfoBanner(res.message);
        setTimeout(() => setInfoBanner(''), 5000);
      }
      setIsRollCallModalOpen(false);
      setRollCallTitle('');
    } catch (err) {
      setErrorMsg(err.message || 'Could not start roll call session.');
    } finally {
      setStartingRollCall(false);
    }
  };

  const activeStudentRecord = records[activeIndex] || null;

  // Keyboard shortcuts for Roll Call Mode: P / L / A and ArrowLeft / ArrowRight
  useEffect(() => {
    if (viewMode !== 'rollcall' || !activeStudentRecord || isRollCallModalOpen || isQrModalOpen) {
      return;
    }

    const handleKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      const key = e.key.toLowerCase();
      if (key === 'p') {
        e.preventDefault();
        markStudentInRollCall(activeStudentRecord.studentId, 'PRESENT');
      } else if (key === 'l') {
        e.preventDefault();
        markStudentInRollCall(activeStudentRecord.studentId, 'LATE');
      } else if (key === 'a') {
        e.preventDefault();
        markStudentInRollCall(activeStudentRecord.studentId, 'ABSENT');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveIndex((idx) => Math.min(idx + 1, records.length - 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveIndex((idx) => Math.max(idx - 1, 0));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewMode, activeStudentRecord, records.length, isRollCallModalOpen, isQrModalOpen, markStudentInRollCall]);

  const calledCount = records.filter((r) => r.called).length;
  const presentCount = records.filter((r) => r.called && r.status === 'PRESENT').length;
  const lateCount = records.filter((r) => r.called && r.status === 'LATE').length;
  const absentCount = records.filter((r) => r.called && r.status === 'ABSENT').length;
  const allCalled = records.length > 0 && calledCount === records.length;
  const progressPct = records.length > 0 ? Math.round((calledCount / records.length) * 100) : 0;

  const currentSessionObj = sessions.find((s) => s.id === selectedSessionId);

  const filteredQueue = records
    .map((r, index) => ({ ...r, originalIndex: index }))
    .filter((r) => {
      if (statusFilter === 'ALL') return true;
      if (statusFilter === 'PENDING') return !r.called;
      return r.called && r.status === statusFilter;
    });

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#140A0D]/95 via-[#250E15]/90 to-[#140A0D]/95 border border-[#C84B5C]/25 p-6 sm:p-10 text-white shadow-xl flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold uppercase tracking-wider">
            <Megaphone className="w-3.5 h-3.5" />
            Instructor Roll Call & Attendance
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Class Roll Call & Register
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Call roll dancer-by-dancer in live studio mode, switch to full roster view, or project a QR code for contactless student check-in.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <button
            onClick={() => setIsRollCallModalOpen(true)}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-500/25 transition active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Start New Roll Call</span>
          </button>

          {currentSessionObj && (
            <button
              onClick={() => setIsQrModalOpen(true)}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#6E1828] hover:bg-[#8B1E32] text-white font-bold text-xs sm:text-sm shadow-lg shadow-crimson transition active:scale-95"
            >
              <QrCode className="w-4 h-4" />
              <span>Display QR Code</span>
            </button>
          )}
        </div>
      </div>

      {/* Feedback Banners */}
      {infoBanner && (
        <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-brand-200 dark:border-[#C84B5C]/30 text-xs sm:text-sm font-semibold text-indigo-700 dark:text-brand-200 flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 flex-shrink-0" />
          <span>{infoBanner}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs sm:text-sm font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {saveSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2.5">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>Roll call attendance saved successfully to the database!</span>
        </div>
      )}

      {/* Session Selector, Mode Switcher & Save Bar */}
      <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4 bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl p-4 rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Calendar className="w-5 h-5 text-brand-400 flex-shrink-0" />
          <select
            value={selectedSessionId}
            onChange={(e) => {
              setSelectedSessionId(e.target.value);
              setSearchParams({ sessionId: e.target.value }, { replace: true });
            }}
            disabled={loadingSessions || sessions.length === 0}
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C84B5C] font-semibold truncate"
          >
            {sessions.length === 0 ? (
              <option value="">No class sessions yet — click "Start New Roll Call"</option>
            ) : (
              sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {formatSessionLabel(s)}
                </option>
              ))
            )}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
          {/* Mode Toggle */}
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            <button
              type="button"
              onClick={() => setViewMode('rollcall')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                viewMode === 'rollcall'
                  ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Megaphone className="w-3.5 h-3.5" />
              Roll Call
            </button>
            <button
              type="button"
              onClick={() => setViewMode('sheet')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                viewMode === 'sheet'
                  ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <ListChecks className="w-3.5 h-3.5" />
              Roster Sheet
            </button>
          </div>

          <button
            type="button"
            onClick={markAllPresent}
            disabled={records.length === 0}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition disabled:opacity-50"
          >
            All Present
          </button>

          <button
            type="button"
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
                <Save className="w-4 h-4" /> Submit Roll Call
              </>
            )}
          </button>
        </div>
      </div>

      {/* Empty State when no sessions or no students */}
      {loadingSessions || loadingRecords ? (
        <div className="bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-3xl border border-rose-200/60 dark:border-[#C84B5C]/20 p-8 space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <div className="p-12 text-center bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 space-y-4">
          <Megaphone className="w-12 h-12 text-brand-400 mx-auto" />
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Ready to Take Attendance?
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            No scheduled sessions were found yet. Click the button below to select one of your dance batches and begin a live Roll Call right away.
          </p>
          <button
            onClick={() => setIsRollCallModalOpen(true)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-lg"
          >
            <Plus className="w-4 h-4" /> Start New Roll Call
          </button>
        </div>
      ) : records.length === 0 ? (
        <div className="p-12 text-center bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 space-y-2">
          <Activity className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            No dancers enrolled in "{sessionData?.batchName || 'this batch'}" yet
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            Students appear on the roll call list once they are actively enrolled in this batch.
          </p>
        </div>
      ) : (
        <>
          {/* Summary Stats & Progress Bar */}
          <div className="bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20 p-4 sm:p-5 space-y-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200">
                  Called: {calledCount} / {records.length} ({progressPct}%)
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Present: {presentCount}
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> Late: {lateCount}
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-xs font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                  <XCircle className="w-3.5 h-3.5" /> Absent: {absentCount}
                </span>
              </div>

              {viewMode === 'rollcall' && (
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoAdvance}
                      onChange={(e) => setAutoAdvance(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-[#C84B5C]"
                    />
                    Auto-advance
                  </label>
                  <button
                    type="button"
                    onClick={resetRollCall}
                    className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white"
                    title="Reset roll call state"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset
                  </button>
                </div>
              )}
            </div>

            <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#8B1E32] via-[#C84B5C] to-emerald-500 transition-all duration-300 rounded-full"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {viewMode === 'rollcall' ? (
            /* LIVE ROLL CALL SPOTLIGHT VIEW */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Spotlight Caller Card */}
              <div className="lg:col-span-7 space-y-4">
                {allCalled && (
                  <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="font-extrabold text-base flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5" /> Roll Call Complete!
                      </h3>
                      <p className="text-xs text-emerald-100">
                        All {records.length} dancers have been called ({presentCount} Present, {lateCount} Late, {absentCount} Absent). Click Save to persist!
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSaveAttendance}
                      disabled={saving}
                      className="px-5 py-2.5 rounded-xl bg-white text-emerald-700 font-extrabold text-xs shadow hover:bg-emerald-50 transition flex items-center gap-1.5 flex-shrink-0"
                    >
                      <Save className="w-4 h-4" />
                      {saving ? 'Saving...' : 'Save Roll Call'}
                    </button>
                  </div>
                )}

                {activeStudentRecord && (
                  <div className="bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-3xl border border-rose-200/60 dark:border-[#C84B5C]/20 p-6 sm:p-8 shadow-sm space-y-6">
                    {/* Top Row: Roll Number & Previous/Next Controls */}
                    <div className="flex items-center justify-between gap-4">
                      <span className="px-3.5 py-1 rounded-full bg-brand-50 dark:bg-[#6E1828]/40 text-brand-600 dark:text-brand-300 border border-brand-200 dark:border-[#C84B5C]/30 text-xs font-extrabold">
                        Roll #{activeIndex + 1} of {records.length}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                          disabled={activeIndex === 0}
                          className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition"
                          title="Previous student (Left Arrow)"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveIndex((i) => Math.min(records.length - 1, i + 1))}
                          disabled={activeIndex === records.length - 1}
                          className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition"
                          title="Next student (Right Arrow)"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Dancer Spotlight Identity */}
                    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
                      <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white flex items-center justify-center font-extrabold text-3xl shadow-md flex-shrink-0 overflow-hidden">
                        {activeStudentRecord.student?.profileImage ? (
                          <img
                            src={activeStudentRecord.student.profileImage}
                            alt={activeStudentRecord.student.fullName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          activeStudentRecord.student?.fullName?.charAt(0) || 'D'
                        )}
                      </div>

                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                          <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            {activeStudentRecord.student?.studentId}
                          </span>
                          {activeStudentRecord.called ? (
                            <span
                              className={`text-xs font-bold px-2.5 py-0.5 rounded-lg ${
                                activeStudentRecord.status === 'PRESENT'
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                  : activeStudentRecord.status === 'LATE'
                                  ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                                  : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                              }`}
                            >
                              Called: {activeStudentRecord.status}
                            </span>
                          ) : (
                            <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500">
                              Waiting to be called
                            </span>
                          )}
                        </div>

                        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                          {activeStudentRecord.student?.fullName}
                        </h2>

                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-slate-500 dark:text-slate-400">
                          <span className="flex items-center gap-1">
                            <Mail className="w-3.5 h-3.5" /> {activeStudentRecord.student?.email}
                          </span>
                          {activeStudentRecord.student?.phone && (
                            <span className="flex items-center gap-1">
                              <Phone className="w-3.5 h-3.5" /> {activeStudentRecord.student.phone}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Remark Input */}
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                        Session Note / Remark (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., Warm-up completed, arrived after stretch, etc."
                        value={activeStudentRecord.remarks}
                        onChange={(e) =>
                          updateStudentRemarks(activeStudentRecord.studentId, e.target.value)
                        }
                        className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C84B5C]"
                      />
                    </div>

                    {/* Big Tactile Roll Call Buttons */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          markStudentInRollCall(activeStudentRecord.studentId, 'PRESENT')
                        }
                        className={`py-4 px-4 rounded-2xl font-extrabold text-sm transition active:scale-95 flex items-center justify-center gap-2 border-2 ${
                          activeStudentRecord.called && activeStudentRecord.status === 'PRESENT'
                            ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-500/25'
                            : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white hover:border-emerald-600'
                        }`}
                      >
                        <CheckCircle2 className="w-5 h-5" />
                        <span>Present</span>
                        <kbd className="hidden sm:inline-block ml-1 px-1.5 py-0.5 text-[10px] rounded bg-black/15">
                          P
                        </kbd>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          markStudentInRollCall(activeStudentRecord.studentId, 'LATE')
                        }
                        className={`py-4 px-4 rounded-2xl font-extrabold text-sm transition active:scale-95 flex items-center justify-center gap-2 border-2 ${
                          activeStudentRecord.called && activeStudentRecord.status === 'LATE'
                            ? 'bg-amber-500 border-amber-500 text-white shadow-lg shadow-amber-500/25'
                            : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 hover:bg-amber-500 hover:text-white hover:border-amber-500'
                        }`}
                      >
                        <Clock className="w-5 h-5" />
                        <span>Late</span>
                        <kbd className="hidden sm:inline-block ml-1 px-1.5 py-0.5 text-[10px] rounded bg-black/15">
                          L
                        </kbd>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          markStudentInRollCall(activeStudentRecord.studentId, 'ABSENT')
                        }
                        className={`py-4 px-4 rounded-2xl font-extrabold text-sm transition active:scale-95 flex items-center justify-center gap-2 border-2 ${
                          activeStudentRecord.called && activeStudentRecord.status === 'ABSENT'
                            ? 'bg-rose-600 border-rose-600 text-white shadow-lg shadow-rose-500/25'
                            : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-600 hover:text-white hover:border-rose-600'
                        }`}
                      >
                        <XCircle className="w-5 h-5" />
                        <span>Absent</span>
                        <kbd className="hidden sm:inline-block ml-1 px-1.5 py-0.5 text-[10px] rounded bg-black/15">
                          A
                        </kbd>
                      </button>
                    </div>

                    <p className="text-[11px] text-center text-slate-400 hidden sm:block">
                      Keyboard shortcuts: press <span className="font-bold">P</span> (Present),{' '}
                      <span className="font-bold">L</span> (Late), <span className="font-bold">A</span> (Absent), or{' '}
                      <span className="font-bold">← / →</span> to navigate
                    </p>
                  </div>
                )}
              </div>

              {/* Roll Call Queue List */}
              <div className="lg:col-span-5 bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-3xl border border-rose-200/60 dark:border-[#C84B5C]/20 p-5 shadow-sm flex flex-col max-h-[520px]">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-rose-200/50 dark:border-[#C84B5C]/20">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Roll Call Queue ({records.length})
                  </h3>

                  <div className="flex flex-wrap gap-1">
                    {['ALL', 'PENDING', 'PRESENT', 'LATE', 'ABSENT'].map((filter) => (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setStatusFilter(filter)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold transition ${
                          statusFilter === filter
                            ? 'bg-[#6E1828] text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                        }`}
                      >
                        {filter === 'PENDING' ? 'Uncalled' : filter}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-3 space-y-2 overflow-y-auto pr-1 flex-1">
                  {filteredQueue.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-8">
                      No dancers match this filter.
                    </p>
                  ) : (
                    filteredQueue.map((item) => {
                      const isCurrent = item.originalIndex === activeIndex;
                      return (
                        <button
                          key={item.studentId}
                          type="button"
                          onClick={() => setActiveIndex(item.originalIndex)}
                          className={`w-full text-left p-3 rounded-2xl border transition flex items-center justify-between gap-3 ${
                            isCurrent
                              ? 'border-[#C84B5C] bg-indigo-50/70 dark:bg-indigo-950/40 shadow-sm'
                              : 'border-rose-200/50 dark:border-[#C84B5C]/20 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-300 flex items-center justify-center flex-shrink-0">
                              {item.originalIndex + 1}
                            </span>
                            <div className="min-w-0">
                              <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                                {item.student?.fullName}
                              </div>
                              <div className="text-[11px] font-mono text-slate-400 truncate">
                                {item.student?.studentId}
                              </div>
                            </div>
                          </div>

                          <span
                            className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full flex-shrink-0 ${
                              !item.called
                                ? 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                                : item.status === 'PRESENT'
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : item.status === 'LATE'
                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                                : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                            }`}
                          >
                            {item.called ? item.status : 'WAITING'}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* FULL ROSTER TABLE VIEW */
            <div className="bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-rose-200/60 dark:border-[#C84B5C]/20">
                    <tr>
                      <th className="px-6 py-4">#</th>
                      <th className="px-6 py-4">Dancer</th>
                      <th className="px-6 py-4">Student ID</th>
                      <th className="px-6 py-4 text-center">Status Toggle</th>
                      <th className="px-6 py-4">Verification</th>
                      <th className="px-6 py-4">Remarks / Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {records.map((r, idx) => {
                      const s = r.student;
                      return (
                        <tr key={r.studentId} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                          <td className="px-6 py-4 text-xs font-bold text-slate-400">
                            {idx + 1}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-brand-600 dark:text-brand-300 flex items-center justify-center font-bold text-xs flex-shrink-0">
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
                                onClick={() =>
                                  setRecords((prev) =>
                                    prev.map((item) =>
                                      item.studentId === r.studentId
                                        ? { ...item, status: 'PRESENT', called: true }
                                        : item
                                    )
                                  )
                                }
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
                                onClick={() =>
                                  setRecords((prev) =>
                                    prev.map((item) =>
                                      item.studentId === r.studentId
                                        ? { ...item, status: 'LATE', called: true }
                                        : item
                                    )
                                  )
                                }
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
                                onClick={() =>
                                  setRecords((prev) =>
                                    prev.map((item) =>
                                      item.studentId === r.studentId
                                        ? { ...item, status: 'ABSENT', called: true }
                                        : item
                                    )
                                  )
                                }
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
                            {r.markedVia === 'QR' || r.markedVia === 'QR_CODE' ? (
                              <span className="inline-flex items-center gap-1 font-mono text-brand-600 dark:text-brand-300 font-semibold">
                                <QrCode className="w-3.5 h-3.5" /> QR Scan
                              </span>
                            ) : (
                              <span className="text-slate-400">
                                {r.called ? 'Roll Call' : 'Pending'}
                              </span>
                            )}
                          </td>

                          <td className="px-6 py-4">
                            <input
                              type="text"
                              placeholder="Optional notes..."
                              value={r.remarks}
                              onChange={(e) => updateStudentRemarks(r.studentId, e.target.value)}
                              className="w-full min-w-[160px] px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Start New Roll Call Modal */}
      <Modal
        isOpen={isRollCallModalOpen}
        onClose={() => setIsRollCallModalOpen(false)}
        title="Start Class Roll Call"
      >
        <form onSubmit={handleStartNewRollCall} className="space-y-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Select a dance batch to open a live Roll Call register. If a session for this batch is already active right now, it will be resumed automatically.
          </p>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
              Select Dance Batch *
            </label>
            <select
              required
              value={rollCallBatchId}
              onChange={(e) => setRollCallBatchId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              {batches.length === 0 ? (
                <option value="">No batches assigned</option>
              ) : (
                batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.batchCode}) — {b._count?.enrollments || 0} Dancers
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
              Session Title (Optional)
            </label>
            <input
              type="text"
              value={rollCallTitle}
              onChange={(e) => setRollCallTitle(e.target.value)}
              placeholder="e.g., Evening Hip-Hop Technique Roll Call"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsRollCallModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={startingRollCall || !rollCallBatchId}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md disabled:opacity-50"
            >
              {startingRollCall ? 'Opening Roll Call...' : 'Begin Roll Call'}
            </button>
          </div>
        </form>
      </Modal>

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
