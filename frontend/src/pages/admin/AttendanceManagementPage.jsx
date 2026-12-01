import React, { useState, useEffect } from 'react';
import { scheduleService, attendanceService } from '../../services/scheduleAndAttendanceServices.js';
import { Table } from '../../components/common/Table.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Button } from '../../components/common/Button.jsx';
import { CheckCircle2, XCircle, Clock, Save, UserCheck, Calendar } from 'lucide-react';

export function AttendanceManagementPage() {
  const [sessions, setSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [attendanceData, setAttendanceData] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  useEffect(() => {
    async function loadSessions() {
      try {
        const data = await scheduleService.getAll();
        setSessions(data || []);
        if (data?.length > 0) {
          setSelectedSessionId(data[0].id);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadSessions();
  }, []);

  useEffect(() => {
    if (!selectedSessionId) return;
    async function loadAttendance() {
      try {
        const data = await attendanceService.getBySession(selectedSessionId);
        setAttendanceData(data);
        setRecords(
          data.records.map((r) => ({
            studentId: r.student.id,
            fullName: r.student.fullName,
            studentCode: r.student.studentId,
            profileImage: r.student.profileImage,
            status: r.status,
            markedVia: r.markedVia,
            remarks: r.remarks || '',
          }))
        );
        setSaveMsg('');
      } catch (e) {
        console.error(e);
      }
    }
    loadAttendance();
  }, [selectedSessionId]);

  const handleStatusChange = (studentId, newStatus) => {
    setRecords((prev) =>
      prev.map((r) => (r.studentId === studentId ? { ...r, status: newStatus } : r))
    );
  };

  const handleRemarksChange = (studentId, remarks) => {
    setRecords((prev) =>
      prev.map((r) => (r.studentId === studentId ? { ...r, remarks } : r))
    );
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveMsg('');
    try {
      await attendanceService.markBatch(selectedSessionId, records);
      setSaveMsg('Attendance register saved successfully!');
      setTimeout(() => setSaveMsg(''), 3000);
    } catch (err) {
      alert(err.message || 'Failed to save attendance.');
    } finally {
      setSaving(false);
    }
  };

  const total = records.length;
  const presentCount = records.filter((r) => r.status === 'PRESENT').length;
  const lateCount = records.filter((r) => r.status === 'LATE').length;
  const absentCount = records.filter((r) => r.status === 'ABSENT').length;
  const attendanceRate = total > 0 ? Math.round(((presentCount + lateCount) / total) * 100) : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Attendance Register
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manual and QR-scan student attendance marking and validation
          </p>
        </div>
        <Button onClick={handleSave} isLoading={saving} icon={Save}>
          Save Attendance
        </Button>
      </div>

      {/* Session Selector Toolbar */}
      <div className="p-6 rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/50 dark:border-[#C84B5C]/20 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="w-full md:w-96 space-y-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
            Select Class Session
          </label>
          <select
            value={selectedSessionId}
            onChange={(e) => setSelectedSessionId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold focus:ring-2 focus:ring-brand-500"
          >
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title} ({new Date(s.startTime).toLocaleDateString()} • {s.batch?.name})
              </option>
            ))}
          </select>
        </div>

        {/* Quick Rate Overview */}
        <div className="flex items-center gap-6 text-center">
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400">Enrolled</span>
            <p className="text-xl font-bold text-slate-900 dark:text-white">{total}</p>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-emerald-500">Present</span>
            <p className="text-xl font-bold text-emerald-600">{presentCount}</p>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-amber-500">Late</span>
            <p className="text-xl font-bold text-amber-600">{lateCount}</p>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-rose-500">Absent</span>
            <p className="text-xl font-bold text-rose-600">{absentCount}</p>
          </div>
          <div className="pl-4 border-l border-slate-200 dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase text-brand-500">Rate</span>
            <p className="text-2xl font-black text-brand-600 dark:text-brand-400">{attendanceRate}%</p>
          </div>
        </div>
      </div>

      {saveMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-700 font-semibold text-xs border border-emerald-200">
          {saveMsg}
        </div>
      )}

      {/* Student List */}
      <Table
        headers={['Student', 'Student ID', 'Status Indicator', 'Toggle Status', 'Remarks']}
        isEmpty={!records.length}
      >
        {records.map((rec) => (
          <tr key={rec.studentId} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
            <td className="px-6 py-4 flex items-center gap-3">
              <img
                src={rec.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80'}
                className="w-8 h-8 rounded-full object-cover"
              />
              <span className="font-bold text-slate-900 dark:text-white">{rec.fullName}</span>
            </td>
            <td className="px-6 py-4 font-mono text-xs text-slate-500">{rec.studentCode}</td>
            <td className="px-6 py-4">
              <Badge
                variant={
                  rec.status === 'PRESENT'
                    ? 'success'
                    : rec.status === 'LATE'
                    ? 'warning'
                    : 'danger'
                }
                size="xs"
              >
                {rec.status} {rec.markedVia ? `(${rec.markedVia})` : ''}
              </Badge>
            </td>
            <td className="px-6 py-4">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleStatusChange(rec.studentId, 'PRESENT')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                    rec.status === 'PRESENT'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  Present
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusChange(rec.studentId, 'LATE')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                    rec.status === 'LATE'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  Late
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusChange(rec.studentId, 'ABSENT')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                    rec.status === 'ABSENT'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  Absent
                </button>
              </div>
            </td>
            <td className="px-6 py-4">
              <input
                type="text"
                value={rec.remarks}
                onChange={(e) => handleRemarksChange(rec.studentId, e.target.value)}
                placeholder="Optional notes..."
                className="w-48 px-2.5 py-1 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none"
              />
            </td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
