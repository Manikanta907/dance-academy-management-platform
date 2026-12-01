import React, { useState, useEffect } from 'react';
import { scheduleService } from '../../services/scheduleAndAttendanceServices.js';
import { batchService, instructorService } from '../../services/academicServices.js';
import { Table } from '../../components/common/Table.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { QrDisplayModal } from '../../components/qr/QrDisplayModal.jsx';
import { Plus, Calendar, Clock, MapPin, User, QrCode, Trash2, AlertTriangle } from 'lucide-react';

export function TimetableManagementPage() {
  const [sessions, setSessions] = useState([]);
  const [batches, setBatches] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // QR Display modal
  const [qrModalData, setQrModalData] = useState(null);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    batchId: '',
    instructorId: '',
    classroomId: '',
    title: '',
    startTime: '',
    endTime: '',
    status: 'SCHEDULED',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [sess, bats, ins, rms] = await Promise.all([
        scheduleService.getAll(),
        batchService.getAll(),
        instructorService.getAll(),
        batchService.getClassrooms(),
      ]);
      setSessions(sess || []);
      setBatches(bats || []);
      setInstructors(ins || []);
      setClassrooms(rms || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    const now = new Date();
    const startIso = new Date(now.getTime() + 60 * 60 * 1000).toISOString().slice(0, 16);
    const endIso = new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString().slice(0, 16);

    const firstBatch = batches[0];
    setFormData({
      batchId: firstBatch?.id || '',
      instructorId: firstBatch?.instructorId || instructors[0]?.id || '',
      classroomId: firstBatch?.classroomId || classrooms[0]?.id || '',
      title: firstBatch ? `${firstBatch.name} - Technique Drills` : 'Contemporary Core Session',
      startTime: startIso,
      endTime: endIso,
      status: 'SCHEDULED',
    });
    setFormError('');
    setIsAddModalOpen(true);
  };

  const handleBatchSelect = (batchId) => {
    const found = batches.find((b) => b.id === batchId);
    setFormData((prev) => ({
      ...prev,
      batchId,
      instructorId: found?.instructorId || prev.instructorId,
      classroomId: found?.classroomId || prev.classroomId,
      title: found ? `${found.name} - Practice Session` : prev.title,
    }));
  };

  const handleViewQr = async (sessionId) => {
    try {
      const data = await scheduleService.getQrCode(sessionId);
      setQrModalData(data);
      setIsQrModalOpen(true);
    } catch (err) {
      alert(err.message || 'Failed to generate QR code.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this scheduled class session?')) return;
    try {
      await scheduleService.delete(id);
      loadData();
    } catch (e) {
      alert(e.message || 'Failed to delete session');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);
    try {
      await scheduleService.create(formData);
      setIsAddModalOpen(false);
      loadData();
    } catch (err) {
      setFormError(err.message || 'Schedule conflict or validation error.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Timetable & Class Schedules
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Conflict-aware class session management and attendance QR code generation
          </p>
        </div>
        <Button onClick={handleOpenAdd} icon={Plus}>
          Schedule Class Session
        </Button>
      </div>

      <Table
        headers={['Session Title', 'Batch & Course', 'Faculty Instructor', 'Studio Hall', 'Timing', 'Status', 'QR / Actions']}
        isEmpty={!sessions.length && !loading}
      >
        {sessions.map((sess) => (
          <tr key={sess.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
            <td className="px-6 py-4">
              <p className="font-bold text-slate-900 dark:text-white">{sess.title}</p>
              <p className="text-[11px] text-slate-400">
                {new Date(sess.startTime).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
              </p>
            </td>
            <td className="px-6 py-4 text-xs font-semibold text-brand-600">
              {sess.batch?.name}
              <span className="block text-[10px] text-slate-400">{sess.batch?.course?.title}</span>
            </td>
            <td className="px-6 py-4 text-xs">{sess.instructor?.fullName}</td>
            <td className="px-6 py-4 text-xs">{sess.classroom?.name}</td>
            <td className="px-6 py-4 text-xs font-mono text-slate-500">
              {new Date(sess.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
              {new Date(sess.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </td>
            <td className="px-6 py-4">
              <Badge variant={sess.status === 'SCHEDULED' ? 'brand' : 'default'} size="xs">
                {sess.status}
              </Badge>
            </td>
            <td className="px-6 py-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleViewQr(sess.id)}
                  title="Generate Live Attendance QR"
                  className="px-2.5 py-1.5 rounded-lg bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-300 font-bold text-xs flex items-center gap-1.5 hover:bg-brand-100 transition"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Show QR</span>
                </button>
                <button
                  onClick={() => handleDelete(sess.id)}
                  title="Delete Session"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </Table>

      {/* Add Session Modal with Conflict Check Alert */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Schedule Class Session"
        subtitle="Automatic conflict detection validates instructor & room availability"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Select Batch *
            </label>
            <select
              required
              value={formData.batchId}
              onChange={(e) => handleBatchSelect(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
            >
              {batches.map((b) => (
                <option key={b.id} value={b.id}>{b.name} ({b.course?.title})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Session Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Faculty Instructor *
              </label>
              <select
                required
                value={formData.instructorId}
                onChange={(e) => setFormData({ ...formData, instructorId: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                {instructors.map((ins) => (
                  <option key={ins.id} value={ins.id}>{ins.fullName}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Studio Classroom *
              </label>
              <select
                required
                value={formData.classroomId}
                onChange={(e) => setFormData({ ...formData, classroomId: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                {classrooms.map((rm) => (
                  <option key={rm.id} value={rm.id}>{rm.name} ({rm.roomNumber})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Start Time *
              </label>
              <input
                type="datetime-local"
                required
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                End Time *
              </label>
              <input
                type="datetime-local"
                required
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-rose-200/50 dark:border-[#C84B5C]/20">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <Button type="submit" isLoading={isSubmitting}>
              Verify & Schedule
            </Button>
          </div>
        </form>
      </Modal>

      {/* QR Code Presentation Modal */}
      <QrDisplayModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        qrData={qrModalData}
      />
    </div>
  );
}
