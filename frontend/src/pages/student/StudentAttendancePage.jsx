import React, { useState, useEffect } from 'react';
import { attendanceService } from '../../services/scheduleAndAttendanceServices.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { QrScannerModal } from '../../components/qr/QrScannerModal.jsx';
import {
  CheckCircle2,
  Clock,
  XCircle,
  QrCode,
  Calendar,
  Activity,
  PieChart,
  Award,
  AlertCircle,
} from 'lucide-react';
import { Badge } from '../../components/common/Badge.jsx';

export function StudentAttendancePage() {
  const { studentId } = useAuth();
  const [data, setData] = useState({ attendance: [], percentage: 0, totalClasses: 0, presentCount: 0 });
  const [loading, setLoading] = useState(true);
  const [isQrScannerOpen, setIsQrScannerOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('ALL');

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const res = await attendanceService.getStudentAttendance();
      setData(res || { attendance: [], percentage: 0, totalClasses: 0, presentCount: 0 });
    } catch (err) {
      console.error('Failed to load attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const records = data.attendance || [];
  const filteredRecords = records.filter((rec) => {
    if (statusFilter === 'ALL') return true;
    return rec.status === statusFilter;
  });

  const percentage = Math.round(data.percentage || 0);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#140A0D]/95 via-[#250E15]/90 to-[#140A0D]/95 border border-[#C84B5C]/25 p-8 sm:p-10 text-white shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold uppercase tracking-wider">
            <Activity className="w-3.5 h-3.5" />
            Performance & Attendance
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Attendance Record</h1>
          <p className="text-sm text-slate-300 max-w-lg">
            Track your class participation, maintain your eligibility certificate requirements (min. 75%), and check in with QR.
          </p>
        </div>

        <button
          onClick={() => setIsQrScannerOpen(true)}
          className="flex items-center gap-3 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-sm shadow-xl shadow-teal-500/25 transition active:scale-95"
        >
          <QrCode className="w-5 h-5" />
          <span>Scan Rehearsal QR</span>
        </button>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Attendance Percentage Card */}
        <div className="bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl p-6 rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Overall Rate
            </p>
            <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              {percentage}%
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              {percentage >= 75 ? 'Qualified for Certificate' : 'Below 75% threshold'}
            </p>
          </div>
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
            percentage >= 75 ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400' : 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400'
          }`}>
            <PieChart className="w-7 h-7" />
          </div>
        </div>

        {/* Total Sessions Attended */}
        <div className="bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl p-6 rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Attended Classes
            </p>
            <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              {data.presentCount || 0}
            </h3>
            <p className="text-xs text-slate-400 mt-1">Out of {data.totalClasses || 0} total sessions</p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-brand-50 dark:bg-[#6E1828]/40 text-brand-600 dark:text-brand-300 flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7" />
          </div>
        </div>

        {/* Late Check-ins */}
        <div className="bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl p-6 rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Late Arrivals
            </p>
            <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              {records.filter(r => r.status === 'LATE').length}
            </h3>
            <p className="text-xs text-slate-400 mt-1">Grace period: 15 mins</p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Clock className="w-7 h-7" />
          </div>
        </div>

        {/* Absences */}
        <div className="bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl p-6 rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Missed Classes
            </p>
            <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              {records.filter(r => r.status === 'ABSENT').length}
            </h3>
            <p className="text-xs text-slate-400 mt-1">Makeups available</p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <XCircle className="w-7 h-7" />
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl p-4 rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm">
        <div className="flex items-center gap-2">
          {['ALL', 'PRESENT', 'LATE', 'ABSENT'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                statusFilter === status
                  ? 'bg-[#6E1828] text-white shadow-md shadow-crimson'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-500 dark:text-slate-400">
          Showing <span className="font-bold text-slate-800 dark:text-slate-200">{filteredRecords.length}</span> records
        </span>
      </div>

      {/* Attendance Log Table */}
      <div className="bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20 overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Calendar className="w-10 h-10 text-slate-400 mx-auto" />
            <h4 className="text-base font-bold text-slate-900 dark:text-white">No attendance records found</h4>
            <p className="text-xs text-slate-500">Your logged rehearsal attendance will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-rose-200/60 dark:border-[#C84B5C]/20">
                <tr>
                  <th className="px-6 py-4">Date & Time</th>
                  <th className="px-6 py-4">Session / Batch</th>
                  <th className="px-6 py-4">Studio / Classroom</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Verification</th>
                  <th className="px-6 py-4 text-right">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredRecords.map((item) => {
                  const session = item.classSession;
                  const dateStr = session?.sessionDate
                    ? new Date(session.sessionDate).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : '—';

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                      <td className="px-6 py-4 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                        <div>{dateStr}</div>
                        <div className="text-xs text-slate-400">{session?.startTime} - {session?.endTime}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                          {session?.batch?.name || 'Rehearsal Session'}
                        </div>
                        <div className="text-xs text-brand-400 font-medium">
                          {session?.batch?.course?.name}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs">
                        {session?.classroom?.name || 'Studio Hall'} ({session?.classroom?.location || 'Main Floor'})
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={item.status === 'PRESENT' ? 'success' : item.status === 'LATE' ? 'warning' : 'danger'}>
                          {item.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-mono text-slate-500">
                          <QrCode className="w-3.5 h-3.5 text-brand-400" />
                          Validated
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-xs text-slate-500">
                        {item.remarks || 'Standard Check-in'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* QR Scanner Modal */}
      <QrScannerModal
        isOpen={isQrScannerOpen}
        onClose={() => setIsQrScannerOpen(false)}
        onSuccess={() => {
          fetchAttendance();
        }}
      />
    </div>
  );
}
