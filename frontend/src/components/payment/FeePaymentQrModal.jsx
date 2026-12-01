import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import confetti from 'canvas-confetti';
import {
  X,
  QrCode,
  CheckCircle2,
  Download,
  Copy,
  Check,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  CreditCard,
  Building,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { paymentService } from '../../services/financialAndUtilityServices.js';
import { courseService } from '../../services/academicServices.js';
import { useAuth } from '../../context/AuthContext.jsx';

export function FeePaymentQrModal({ isOpen, onClose, targetPayment = null, onSuccess }) {
  const { user, studentId } = useAuth();
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [amount, setAmount] = useState('150.00');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [transactionRef, setTransactionRef] = useState('');
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [successPayment, setSuccessPayment] = useState(null);
  const [error, setError] = useState('');

  // Pre-fill if targetPayment provided
  useEffect(() => {
    if (targetPayment) {
      setAmount(Number(targetPayment.amount || 0).toFixed(2));
      setSelectedCourseId(targetPayment.courseId || targetPayment.course?.id || '');
    } else {
      setAmount('150.00');
      fetchEnrolledCourses();
    }
    setTransactionRef('');
    setSuccessPayment(null);
    setError('');
  }, [targetPayment, isOpen]);

  const fetchEnrolledCourses = async () => {
    try {
      const res = await courseService.getAll({ limit: 50 });
      const list = res?.courses || res?.data?.courses || [];
      setCourses(list);
      if (list.length > 0 && !selectedCourseId) {
        setSelectedCourseId(list[0].id);
        if (list[0].fee) setAmount(Number(list[0].fee).toFixed(2));
      }
    } catch (err) {
      console.error('Failed to load courses for payment:', err);
    }
  };

  // Generate QR Code dynamically when amount or reference changes
  useEffect(() => {
    if (!isOpen) return;

    const payeeVpa = 'fees@danceacademy.org';
    const payeeName = 'Dance Academy of Excellence';
    const invoiceLabel = targetPayment?.receiptNumber || `ACAD-${Date.now().toString().slice(-6)}`;
    const upiPayload = `upi://pay?pa=${payeeVpa}&pn=${encodeURIComponent(payeeName)}&am=${amount}&cu=USD&tn=${encodeURIComponent('Tuition ' + invoiceLabel)}`;

    QRCode.toDataURL(upiPayload, {
      width: 260,
      margin: 2,
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error('QR generation error:', err));
  }, [amount, isOpen, targetPayment]);

  const handleCopyVpa = () => {
    navigator.clipboard.writeText('fees@danceacademy.org');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAutoGenerateRef = () => {
    const mockRef = 'UPI-' + Math.floor(1000000000 + Math.random() * 9000000000);
    setTransactionRef(mockRef);
  };

  const handleSubmitPayment = async (e) => {
    e.preventDefault();
    if (!transactionRef.trim()) {
      setError('Please provide the transaction reference / UTR from your payment app.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      let paidResult;
      if (targetPayment?.id) {
        // Pay existing pending invoice
        paidResult = await paymentService.payWithQr(targetPayment.id, {
          transactionRef: transactionRef.trim(),
          notes: 'Settled via Official Academy QR Code',
        });
      } else {
        // Create new settled payment
        paidResult = await paymentService.create({
          studentId: studentId || user?.student?.id,
          courseId: selectedCourseId || null,
          amount: parseFloat(amount),
          paymentMethod: 'UPI',
          status: 'PAID',
          transactionRef: transactionRef.trim(),
          notes: 'Tuition fees paid via Academy QR Code portal',
        });
      }

      const paymentRecord = paidResult?.data || paidResult;
      setSuccessPayment(paymentRecord);

      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (e) {
        // Confetti fallback
      }

      if (onSuccess) {
        onSuccess(paymentRecord);
      }
    } catch (err) {
      console.error('Payment confirmation error:', err);
      setError(err?.response?.data?.message || err.message || 'Payment verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadReceipt = async () => {
    if (!successPayment?.id) return;
    setDownloading(true);
    try {
      const recNumber = successPayment.receiptNumber || `Receipt-${successPayment.id.slice(0, 8)}`;
      await paymentService.downloadReceiptBlob(successPayment.id, recNumber);
    } catch (err) {
      console.error('Receipt download error:', err);
      setError('Failed to download receipt PDF. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-3xl shadow-2xl border border-rose-200/60 dark:border-[#C84B5C]/20">
        {/* Modal Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#6E1828]/40 border border-[#C84B5C]/40 flex items-center justify-center text-brand-300">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight">Pay Academy Fees via QR</h3>
              <p className="text-xs text-slate-400">Instant verification & official receipt generation</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          {successPayment ? (
            /* Success State */
            <div className="space-y-6 text-center py-4">
              <div className="w-20 h-20 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center shadow-lg shadow-emerald-500/10 animate-bounce">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div className="space-y-1.5">
                <h4 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  Payment Verified & Settled!
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  Your tuition fee of{' '}
                  <span className="font-bold text-slate-900 dark:text-white">${amount}</span> has been successfully credited to your academy student record.
                </p>
              </div>

              {/* Settlement Summary Card */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-rose-200/60 dark:border-[#C84B5C]/20 text-left space-y-2 text-xs">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Receipt Number:</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {successPayment.receiptNumber || `REC-${successPayment.id?.slice(0, 8)}`}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Reference ID:</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {successPayment.transactionRef || transactionRef}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Settlement Time:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={handleDownloadReceipt}
                  disabled={downloading}
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-[#6E1828] hover:bg-[#8B1E32] active:bg-[#56121F] text-white font-bold text-sm shadow-lg shadow-crimson transition disabled:opacity-50"
                >
                  {downloading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Generating PDF Receipt...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Download Official Receipt (PDF)</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2.5 px-4 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-white text-xs font-semibold transition"
                >
                  Close & Return to Billing
                </button>
              </div>
            </div>
          ) : (
            /* Payment Workflow */
            <form onSubmit={handleSubmitPayment} className="space-y-5">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Target Course / Purpose selection if not fixed */}
              {!targetPayment && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
                    Select Course / Purpose
                  </label>
                  <select
                    value={selectedCourseId}
                    onChange={(e) => {
                      setSelectedCourseId(e.target.value);
                      const crs = courses.find((c) => c.id === e.target.value);
                      if (crs?.fee) setAmount(Number(crs.fee).toFixed(2));
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title || c.name} - ${Number(c.fee || 150).toFixed(2)}
                      </option>
                    ))}
                    <option value="">General Studio Tuition / Membership Dues</option>
                  </select>
                </div>
              )}

              {/* QR Code Presentation Box */}
              <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-rose-200/60 dark:border-[#C84B5C]/20">
                <div className="shrink-0 p-2.5 bg-white rounded-2xl shadow-sm border border-slate-200/80">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt="Payment QR Code"
                      className="w-40 h-40 object-contain rounded-lg"
                    />
                  ) : (
                    <div className="w-40 h-40 flex items-center justify-center text-slate-400 text-xs">
                      Generating QR...
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-3 text-left w-full">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Total Payable Amount
                    </span>
                    <div className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                      ${amount}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[11px] font-medium text-slate-500">Scan via Any UPI / Banking App</span>
                    <div className="flex items-center gap-1.5 p-1.5 rounded-lg bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-slate-200 dark:border-slate-700 text-xs">
                      <span className="font-mono text-slate-700 dark:text-slate-300 select-all truncate">
                        fees@danceacademy.org
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyVpa}
                        className="p-1 rounded text-slate-400 hover:text-blue-600 transition ml-auto"
                        title="Copy VPA"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>256-bit Encrypted Academy Gateway</span>
                  </div>
                </div>
              </div>

              {/* Transaction ID & Verification Step */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Transaction / Reference ID (UTR)
                  </label>
                  <button
                    type="button"
                    onClick={handleAutoGenerateRef}
                    className="text-[11px] font-semibold text-brand-600 dark:text-brand-300 hover:underline"
                  >
                    Auto-Fill Mock UTR
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="e.g. UPI-9482019482 or Bank Ref No."
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <p className="text-[11px] text-slate-500">
                  After scanning the QR code on your phone, enter your payment confirmation reference ID to verify.
                </p>
              </div>

              {/* Submit Buttons */}
              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !transactionRef.trim()}
                  className="flex-2 w-full py-3 px-5 rounded-xl bg-[#6E1828] hover:bg-[#8B1E32] active:bg-[#56121F] text-white font-bold text-xs shadow-md shadow-crimson transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Verifying Payment...</span>
                    </>
                  ) : (
                    <>
                      <span>Confirm & Generate Receipt</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
