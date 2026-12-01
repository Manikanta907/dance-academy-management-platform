import React, { useState, useEffect } from 'react';
import { reportService } from '../../services/financialAndUtilityServices.js';
import { Table } from '../../components/common/Table.jsx';
import { Button } from '../../components/common/Button.jsx';
import { FileDown, Calendar, Search, Filter, Printer } from 'lucide-react';

export function ReportsPage() {
  const [reportType, setReportType] = useState('enrollment');
  const [reportData, setReportData] = useState([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const params = {
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      };

      let data = [];
      if (reportType === 'enrollment') {
        data = await reportService.getEnrollmentReport(params);
      } else if (reportType === 'revenue') {
        data = await reportService.getRevenueReport(params);
      } else if (reportType === 'attendance') {
        data = await reportService.getAttendanceReport(params);
      }
      setReportData(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [reportType, startDate, endDate]);

  const handleExportExcel = () => {
    const url = reportService.getExportUrl(reportType, { startDate, endDate });
    window.open(url, '_blank');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Academy Reports & Exports
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Generate and export enrollment, financial revenue, and attendance analytics
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" onClick={handlePrint} icon={Printer}>
            Print View
          </Button>
          <Button onClick={handleExportExcel} icon={FileDown}>
            Export to Excel
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-6 rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/50 dark:border-[#C84B5C]/20 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Report Type Selector Tabs */}
        <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-full md:w-auto">
          <button
            onClick={() => setReportType('enrollment')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              reportType === 'enrollment'
                ? 'bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl text-brand-600 shadow-sm'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Enrollments
          </button>
          <button
            onClick={() => setReportType('revenue')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              reportType === 'revenue'
                ? 'bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl text-brand-600 shadow-sm'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Revenue & Fees
          </button>
          <button
            onClick={() => setReportType('attendance')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              reportType === 'attendance'
                ? 'bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl text-brand-600 shadow-sm'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Attendance Logs
          </button>
        </div>

        {/* Date Filters */}
        <div className="flex items-center gap-3 w-full md:w-auto text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 font-semibold">From:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 font-semibold">To:</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Dynamic Report Table */}
      {reportType === 'enrollment' && (
        <Table
          headers={['Enrollment No', 'Student Name', 'ID', 'Course', 'Batch', 'Status', 'Date']}
          isEmpty={!reportData.length && !loading}
        >
          {reportData.map((row, i) => (
            <tr key={i} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
              <td className="px-6 py-4 font-mono text-xs font-bold text-slate-900 dark:text-white">{row.enrollmentNumber}</td>
              <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">{row.studentName}</td>
              <td className="px-6 py-4 font-mono text-xs text-slate-400">{row.studentId}</td>
              <td className="px-6 py-4 text-xs font-medium text-brand-600">{row.courseTitle}</td>
              <td className="px-6 py-4 text-xs">{row.batchName}</td>
              <td className="px-6 py-4 text-xs font-bold text-emerald-600">{row.status}</td>
              <td className="px-6 py-4 text-xs text-slate-400">{row.enrolledAt}</td>
            </tr>
          ))}
        </Table>
      )}

      {reportType === 'revenue' && (
        <Table
          headers={['Receipt No', 'Student ID & Name', 'Purpose', 'Subtotal', 'Discount', 'Net Paid', 'Method', 'Date']}
          isEmpty={!reportData.length && !loading}
        >
          {reportData.map((row, i) => (
            <tr key={i} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
              <td className="px-6 py-4 font-mono text-xs font-bold text-slate-900 dark:text-white">{row.receiptNumber}</td>
              <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">
                {row.studentName} <span className="font-mono text-slate-400 text-xs">({row.studentId})</span>
              </td>
              <td className="px-6 py-4 text-xs">{row.purpose}</td>
              <td className="px-6 py-4 text-xs text-slate-500">${row.amount.toFixed(2)}</td>
              <td className="px-6 py-4 text-xs text-slate-400">-${row.discount.toFixed(2)}</td>
              <td className="px-6 py-4 text-xs font-black text-slate-900 dark:text-white">${row.netAmount.toFixed(2)}</td>
              <td className="px-6 py-4 text-xs font-semibold">{row.method}</td>
              <td className="px-6 py-4 text-xs text-slate-400">{row.paidAt}</td>
            </tr>
          ))}
        </Table>
      )}

      {reportType === 'attendance' && (
        <Table
          headers={['Student ID & Name', 'Course & Batch', 'Session Title', 'Status', 'Method', 'Timestamp']}
          isEmpty={!reportData.length && !loading}
        >
          {reportData.map((row, i) => (
            <tr key={i} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
              <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">
                {row.studentName} <span className="font-mono text-slate-400 text-xs">({row.studentId})</span>
              </td>
              <td className="px-6 py-4 text-xs">
                <span className="font-bold text-brand-600">{row.course}</span>
                <span className="block text-slate-400 text-[11px]">{row.batch}</span>
              </td>
              <td className="px-6 py-4 text-xs">{row.sessionTitle}</td>
              <td className="px-6 py-4 text-xs font-bold text-emerald-600">{row.status}</td>
              <td className="px-6 py-4 text-xs font-mono">{row.markedVia}</td>
              <td className="px-6 py-4 text-xs text-slate-400">{row.markedAt}</td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  );
}
