import React, { useEffect, useState } from 'react';
import { Modal } from '../common/Modal.jsx';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { attendanceService } from '../../services/scheduleAndAttendanceServices.js';
import { CheckCircle2, AlertCircle, ScanLine } from 'lucide-react';
import confetti from 'canvas-confetti';

export function QrScannerModal({ isOpen, onClose, onSuccess }) {
  const [scanResult, setScanResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    let scanner = null;
    if (isOpen && !scanResult) {
      setErrorMsg('');
      const config = { fps: 10, qrbox: { width: 250, height: 250 } };
      scanner = new Html5QrcodeScanner('qr-reader-container', config, false);

      scanner.render(
        async (decodedText) => {
          if (isProcessing) return;
          setIsProcessing(true);
          try {
            scanner.clear();
            const res = await attendanceService.markViaQr(decodedText);
            setScanResult(res);
            confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
            if (onSuccess) onSuccess(res);
          } catch (err) {
            setErrorMsg(err.message || 'QR Check-in verification failed.');
          } finally {
            setIsProcessing(false);
          }
        },
        (error) => {
          // ignore scan frame ticks
        }
      );
    }

    return () => {
      if (scanner) {
        try {
          scanner.clear();
        } catch (e) {
          // Ignore
        }
      }
    };
  }, [isOpen, scanResult]);

  const handleReset = () => {
    setScanResult(null);
    setErrorMsg('');
    setIsProcessing(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Scan Class Attendance QR"
      subtitle="Point your camera at the session QR code projected in class"
      maxWidth="max-w-md"
    >
      <div className="py-2">
        {scanResult ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                {scanResult.message}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Session verified and marked on your official attendance register.
              </p>
            </div>
            <button
              onClick={onClose}
              className="mt-4 px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs shadow-md"
            >
              Done
            </button>
          </div>
        ) : errorMsg ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 bg-rose-100 dark:bg-rose-950/60 text-rose-600 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="w-9 h-9" />
            </div>
            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                Verification Failed
              </h4>
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-1 max-w-xs mx-auto">
                {errorMsg}
              </p>
            </div>
            <button
              onClick={handleReset}
              className="mt-2 px-5 py-2 rounded-xl bg-slate-800 text-white font-semibold text-xs"
            >
              Try Again
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div
              id="qr-reader-container"
              className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-950 min-h-[300px]"
            />
            <p className="text-[11px] text-center text-slate-500 flex items-center justify-center gap-1.5">
              <ScanLine className="w-3.5 h-3.5 text-brand-500" />
              Ensure camera permissions are enabled in your browser.
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
}
