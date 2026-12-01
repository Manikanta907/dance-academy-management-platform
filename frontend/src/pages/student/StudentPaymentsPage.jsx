import React, { useState, useEffect } from 'react';
import { paymentService, membershipService } from '../../services/financialAndUtilityServices.js';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  CreditCard,
  Download,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Receipt,
  Activity,
  ShieldCheck,
  Calendar,
  QrCode,
  ArrowUpRight,
  Loader2,
} from 'lucide-react';
import { Badge } from '../../components/common/Badge.jsx';
import { FeePaymentQrModal } from '../../components/payment/FeePaymentQrModal.jsx';

export function StudentPaymentsPage() {
  const { studentId } = useAuth();
  const [payments, setPayments] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [targetPayment, setTargetPayment] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [payRes, memRes] = await Promise.all([
        paymentService.getAll(),
        membershipService.getMyMemberships(),
      ]);
      const paymentList = payRes?.data?.payments || payRes?.payments || [];
      setPayments(paymentList);
      setMemberships(memRes || []);
    } catch (err) {
      console.error('Failed to load student payments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalPaid = payments
    .filter((p) => p.status === 'PAID')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const pendingPayments = payments.filter((p) => p.status === 'PENDING');
  const pendingAmount = pendingPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const handleDownloadReceipt = async (payment) => {
    setDownloadingId(payment.id);
    try {
      const recNumber = payment.receiptNumber || `Receipt-${payment.id.slice(0, 8)}`;
      await paymentService.downloadReceiptBlob(payment.id, recNumber);
    } catch (err) {
      console.error('Failed to download receipt:', err);
      alert('Could not download receipt PDF. Please try again.');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleOpenQrModal = (payment = null) => {
    setTargetPayment(payment);
    setQrModalOpen(true);
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-8 sm:p-10 text-white shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-brand-200 border border-blue-500/30 text-xs font-bold uppercase tracking-wider">
            <Receipt className="w-3.5 h-3.5" />
            Academy Billing & Receipts
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Payments & Tuition Fees</h1>
          <p className="text-sm text-slate-300 max-w-lg">
            Review your tuition history, settle term fees instantly via QR scan, and download verified tax receipts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => handleOpenQrModal(null)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#6E1828] hover:bg-[#8B1E32] active:bg-[#56121F] text-white font-bold text-sm shadow-lg shadow-crimson transition transform hover:-translate-y-0.5"
          >
            <QrCode className="w-4 h-4" />
            <span>Pay Fees via QR</span>
          </button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl p-6 rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Amount Settled
            </p>
            <h3 className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
              ${totalPaid.toLocaleString()}
            </h3>
            <p className="text-xs text-slate-400 mt-1">Verified transactions</p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7" />
          </div>
        </div>

        <div className="bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl p-6 rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Pending Dues
            </p>
            <h3 className="text-3xl font-extrabold text-amber-500 mt-1">
              ${pendingAmount.toLocaleString()}
            </h3>
            <div className="mt-2">
              {pendingAmount > 0 ? (
                <button
                  onClick={() => handleOpenQrModal(pendingPayments[0])}
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 dark:text-brand-300 hover:underline"
                >
                  <span>Pay dues now via QR</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              ) : (
                <p className="text-xs text-slate-400">All accounts settled</p>
              )}
            </div>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-500 flex items-center justify-center">
            <Clock className="w-7 h-7" />
          </div>
        </div>

        <div className="bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl p-6 rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Active Memberships
            </p>
            <h3 className="text-3xl font-extrabold text-brand-600 dark:text-brand-300 mt-1">
              {memberships.filter((m) => m.status === 'ACTIVE').length}
            </h3>
            <p className="text-xs text-slate-400 mt-1">Studio access tier</p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-brand-600 dark:text-brand-300 flex items-center justify-center">
            <ShieldCheck className="w-7 h-7" />
          </div>
        </div>
      </div>

      {/* Active Memberships Cards */}
      {memberships.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Active Memberships</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {memberships.map((m) => (
              <div
                key={m.id}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-rose-200/60 dark:border-[#C84B5C]/20 flex items-center justify-between"
              >
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">
                    {m.plan?.name || 'Academy VIP Access'}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Valid until {new Date(m.endDate).toLocaleDateString()}
                  </p>
                </div>
                <Badge variant={m.status === 'ACTIVE' ? 'success' : 'neutral'}>
                  {m.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transactions Table */}
      <div className="bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20 overflow-hidden shadow-sm space-y-4 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Payment Transactions & Official Receipts
            </h2>
            <p className="text-xs text-slate-500">
              Instant PDF receipt download available for all completed settlements.
            </p>
          </div>
          <button
            onClick={() => handleOpenQrModal(null)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition self-start sm:self-auto"
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>Scan & Pay Dues</span>
          </button>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-12 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : payments.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">
            No transactions found on this student record.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-rose-200/60 dark:border-[#C84B5C]/20">
                <tr>
                  <th className="px-6 py-4">Receipt / Trans #</th>
                  <th className="px-6 py-4">Course / Description</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Method</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                    <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-900 dark:text-white">
                      {p.receiptNumber || p.transactionRef || p.id.slice(0, 10).toUpperCase()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {p.course?.title || p.course?.name || p.notes || 'Course Tuition Fee'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {new Date(p.paidAt || p.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                      ${Number(p.amount).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-xs">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-mono text-slate-600 dark:text-slate-300">
                        {p.paymentMethod}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={p.status === 'PAID' ? 'success' : p.status === 'PENDING' ? 'warning' : 'danger'}>
                        {p.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {p.status === 'PAID' ? (
                        <button
                          type="button"
                          onClick={() => handleDownloadReceipt(p)}
                          disabled={downloadingId === p.id}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-brand-600 dark:text-brand-300 text-xs font-bold transition disabled:opacity-50"
                        >
                          {downloadingId === p.id ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Downloading...</span>
                            </>
                          ) : (
                            <>
                              <Download className="w-3.5 h-3.5" />
                              <span>Download PDF</span>
                            </>
                          )}
                        </button>
                      ) : p.status === 'PENDING' ? (
                        <button
                          type="button"
                          onClick={() => handleOpenQrModal(p)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition shadow-sm"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          <span>Pay with QR</span>
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">N/A</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* QR Payment Modal */}
      <FeePaymentQrModal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        targetPayment={targetPayment}
        onSuccess={() => {
          fetchData();
        }}
      />
    </div>
  );
}
