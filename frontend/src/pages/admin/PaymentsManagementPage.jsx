import React, { useState, useEffect } from 'react';
import { paymentService } from '../../services/financialAndUtilityServices.js';
import { studentService, courseService } from '../../services/academicServices.js';
import { Table } from '../../components/common/Table.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { Plus, Search, FileDown, CheckCircle, CreditCard, DollarSign } from 'lucide-react';

export function PaymentsManagementPage() {
  const [payments, setPayments] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [formData, setFormData] = useState({
    studentId: '',
    courseId: '',
    amount: 250,
    discount: 0,
    paymentMethod: 'UPI',
    status: 'PAID',
    transactionRef: '',
    notes: '',
  });

  const loadPayments = async () => {
    setLoading(true);
    try {
      const res = await paymentService.getAll({
        search,
        status: statusFilter,
      });
      setPayments(res.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, [search, statusFilter]);

  const handleOpenAdd = async () => {
    try {
      const [stuRes, crsRes] = await Promise.all([
        studentService.getAll({ limit: 100 }),
        courseService.getAll(),
      ]);
      setStudents(stuRes.data || []);
      setCourses(crsRes || []);
      setFormData({
        studentId: stuRes.data?.[0]?.id || '',
        courseId: crsRes?.[0]?.id || '',
        amount: crsRes?.[0]?.fee ? Number(crsRes[0].fee) : 250,
        discount: 0,
        paymentMethod: 'UPI',
        status: 'PAID',
        transactionRef: `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
        notes: '',
      });
      setFormError('');
      setIsModalOpen(true);
    } catch (err) {
      alert('Could not prepare payment form.');
    }
  };

  const handleDownloadReceipt = async (id, receiptNumber) => {
    try {
      await paymentService.downloadReceiptBlob(id, receiptNumber || `Receipt-${id.slice(0, 8)}`);
    } catch (err) {
      console.error('Failed to download receipt:', err);
      alert('Could not download receipt PDF.');
    }
  };

  const handleMarkPaid = async (id) => {
    try {
      await paymentService.updateStatus(id, 'PAID', 'Verified by administrator');
      loadPayments();
    } catch (err) {
      alert('Failed to update payment status.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);
    try {
      await paymentService.create(formData);
      setIsModalOpen(false);
      loadPayments();
    } catch (err) {
      setFormError(err.message || 'Failed to record payment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Fee & Payment Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track student tuition receipts, pending fees, and official PDF receipts
          </p>
        </div>
        <Button onClick={handleOpenAdd} icon={Plus}>
          Record Fee Payment
        </Button>
      </div>

      <div className="p-4 rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/50 dark:border-[#C84B5C]/20 shadow-sm flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by receipt number, reference, or student..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full sm:w-44 py-2 px-3 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="">All Statuses</option>
          <option value="PAID">PAID</option>
          <option value="PENDING">PENDING</option>
          <option value="REFUNDED">REFUNDED</option>
        </select>
      </div>

      <Table
        headers={['Receipt No', 'Student', 'Course / Purpose', 'Method', 'Net Amount', 'Status', 'Date', 'Receipt PDF']}
        isEmpty={!payments.length && !loading}
      >
        {payments.map((p) => (
          <tr key={p.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
            <td className="px-6 py-4 font-mono text-xs font-bold text-slate-900 dark:text-white">
              {p.receiptNumber}
            </td>
            <td className="px-6 py-4">
              <p className="font-semibold text-slate-900 dark:text-white">{p.student?.fullName}</p>
              <p className="text-[11px] font-mono text-slate-400">{p.student?.studentId}</p>
            </td>
            <td className="px-6 py-4 text-xs">{p.course?.title || 'General Academy Fee'}</td>
            <td className="px-6 py-4 text-xs font-semibold">{p.paymentMethod}</td>
            <td className="px-6 py-4 text-xs font-extrabold text-slate-900 dark:text-white">
              ${Number(p.netAmount).toFixed(2)}
            </td>
            <td className="px-6 py-4">
              <Badge variant={p.status === 'PAID' ? 'success' : 'warning'} size="xs">
                {p.status}
              </Badge>
            </td>
            <td className="px-6 py-4 text-xs text-slate-400">
              {new Date(p.paidAt).toLocaleDateString()}
            </td>
            <td className="px-6 py-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDownloadReceipt(p.id, p.receiptNumber)}
                  title="Download PDF"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition flex items-center gap-1 text-xs font-semibold"
                >
                  <FileDown className="w-4 h-4" />
                  <span className="hidden sm:inline">PDF</span>
                </button>
                {p.status === 'PENDING' && (
                  <button
                    onClick={() => handleMarkPaid(p.id)}
                    title="Mark Paid"
                    className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition flex items-center gap-1 text-xs font-semibold"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Confirm</span>
                  </button>
                )}
              </div>
            </td>
          </tr>
        ))}
      </Table>

      {/* Record Payment Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Fee Payment"
        subtitle="Generates an authentic system receipt and updates financial ledger"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 text-rose-600 text-xs font-semibold">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Student *
              </label>
              <select
                required
                value={formData.studentId}
                onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>{s.fullName} ({s.studentId})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Course / Purpose
              </label>
              <select
                value={formData.courseId}
                onChange={(e) => {
                  const sel = courses.find((c) => c.id === e.target.value);
                  setFormData({
                    ...formData,
                    courseId: e.target.value,
                    amount: sel ? Number(sel.fee) : formData.amount,
                  });
                }}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                <option value="">General Academy Fee</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title} (${Number(c.fee).toFixed(0)})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Amount ($) *
              </label>
              <input
                type="number"
                min="1"
                step="0.01"
                required
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Discount Applied ($)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.discount}
                onChange={(e) => setFormData({ ...formData, discount: parseFloat(e.target.value) || 0 })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Payment Method
              </label>
              <select
                value={formData.paymentMethod}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none font-medium"
              >
                <option value="UPI">UPI</option>
                <option value="CARD">Credit/Debit Card</option>
                <option value="CASH">Cash</option>
                <option value="BANK_TRANSFER">Bank Transfer (NEFT/ACH)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Transaction / Reference ID
              </label>
              <input
                type="text"
                value={formData.transactionRef}
                onChange={(e) => setFormData({ ...formData, transactionRef: e.target.value })}
                placeholder="e.g. UPI/981247192"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-rose-200/50 dark:border-[#C84B5C]/20">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <Button type="submit" isLoading={isSubmitting}>
              Issue Receipt
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
