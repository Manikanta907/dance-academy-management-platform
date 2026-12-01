import React from 'react';
import { Modal } from '../common/Modal.jsx';
import { QrCode, Clock, MapPin, Activity } from 'lucide-react';

export function QrDisplayModal({ isOpen, onClose, qrData }) {
  if (!qrData) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Class Session Live Attendance QR"
      subtitle="Students can scan this code using their Student Dashboard"
      maxWidth="max-w-md"
    >
      <div className="py-2 text-center space-y-5">
        <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-rose-200/50 dark:border-[#C84B5C]/20 text-left space-y-1.5">
          <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-brand-500" />
            {qrData.sessionTitle}
          </h4>
          <p className="text-xs text-brand-600 dark:text-brand-400 font-semibold">{qrData.courseName}</p>
          <div className="flex items-center gap-4 text-[11px] text-slate-500 pt-1">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" /> {qrData.room}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" /> Active
            </span>
          </div>
        </div>

        {/* QR Code Image */}
        <div className="inline-block p-4 bg-white rounded-3xl shadow-xl border-4 border-violet-100 dark:border-violet-900/40">
          <img
            src={qrData.qrDataUrl}
            alt="Attendance QR Code"
            className="w-64 h-64 object-contain mx-auto"
          />
        </div>

        <div className="space-y-1">
          <p className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
            Token: {qrData.qrToken}
          </p>
          <p className="text-[11px] text-slate-400">
            Single-session cryptographically secured token. Expires upon class completion.
          </p>
        </div>
      </div>
    </Modal>
  );
}
