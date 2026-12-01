import React, { useState, useEffect } from 'react';
import { batchService, courseService, instructorService } from '../../services/academicServices.js';
import { Table } from '../../components/common/Table.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { Plus, Search, Edit2, Trash2, Eye, Layers, Users, Calendar } from 'lucide-react';

export function BatchesManagementPage() {
  const [batches, setBatches] = useState([]);
  const [courses, setCourses] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [isStudentsOpen, setIsStudentsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    courseId: '',
    instructorId: '',
    classroomId: '',
    startDate: '',
    endDate: '',
    maxCapacity: 25,
    status: 'UPCOMING',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [bat, crs, ins, rms] = await Promise.all([
        batchService.getAll(),
        courseService.getAll(),
        instructorService.getAll(),
        batchService.getClassrooms(),
      ]);
      setBatches(bat || []);
      setCourses(crs || []);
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
    setEditingBatch(null);
    setFormData({
      name: '',
      courseId: courses[0]?.id || '',
      instructorId: instructors[0]?.id || '',
      classroomId: classrooms[0]?.id || '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      maxCapacity: 25,
      status: 'UPCOMING',
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (b) => {
    setEditingBatch(b);
    setFormData({
      name: b.name,
      courseId: b.courseId || b.course?.id,
      instructorId: b.instructorId || b.instructor?.id,
      classroomId: b.classroomId || b.classroom?.id,
      startDate: b.startDate.split('T')[0],
      endDate: b.endDate.split('T')[0],
      maxCapacity: b.maxCapacity,
      status: b.status,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenStudents = async (id) => {
    try {
      const b = await batchService.getById(id);
      setSelectedBatch(b);
      setIsStudentsOpen(true);
    } catch (err) {
      alert(err.message || 'Failed to fetch batch students.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this batch? All scheduled sessions will also be removed.')) return;
    try {
      await batchService.delete(id);
      loadData();
    } catch (err) {
      alert(err.message || 'Failed to delete batch.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);
    try {
      if (editingBatch) {
        await batchService.update(editingBatch.id, formData);
      } else {
        await batchService.create(formData);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      setFormError(err.message || 'Failed to save batch.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Batch Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Organize training batches, seat quotas, and venue assignments
          </p>
        </div>
        <Button onClick={handleOpenAdd} icon={Plus}>
          Create New Batch
        </Button>
      </div>

      <Table
        headers={['Batch Name', 'Course', 'Instructor', 'Studio / Room', 'Seat Capacity', 'Status', 'Actions']}
        isEmpty={!batches.length && !loading}
      >
        {batches.map((b) => {
          const percent = Math.min(100, Math.round((b.currentCount / b.maxCapacity) * 100));
          return (
            <tr key={b.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
              <td className="px-6 py-4">
                <p className="font-bold text-slate-900 dark:text-white">{b.name}</p>
                <p className="text-[11px] font-mono text-slate-400">{b.batchCode}</p>
              </td>
              <td className="px-6 py-4 text-xs font-semibold text-brand-600">{b.course?.title}</td>
              <td className="px-6 py-4 text-xs">{b.instructor?.fullName}</td>
              <td className="px-6 py-4 text-xs">{b.classroom?.name}</td>
              <td className="px-6 py-4">
                <div className="w-36 space-y-1">
                  <div className="flex justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    <span>{b.currentCount} / {b.maxCapacity} Seats</span>
                    <span>{percent}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${percent >= 100 ? 'bg-rose-500' : 'bg-brand-500'}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              </td>
              <td className="px-6 py-4">
                <Badge
                  variant={b.status === 'ONGOING' ? 'success' : b.status === 'UPCOMING' ? 'brand' : 'default'}
                  size="xs"
                >
                  {b.status}
                </Badge>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenStudents(b.id)}
                    title="View Roster"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <Users className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleOpenEdit(b)}
                    title="Edit Batch"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(b.id)}
                    title="Delete"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          );
        })}
      </Table>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingBatch ? 'Edit Batch Details' : 'Create New Training Batch'}
        subtitle="Specify schedule dates, capacity, classroom, and faculty"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 text-rose-600 text-xs font-semibold">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Batch Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Hip-Hop Morning Crew"
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Course *
              </label>
              <select
                required
                value={formData.courseId}
                onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Instructor *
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
                Classroom Studio *
              </label>
              <select
                required
                value={formData.classroomId}
                onChange={(e) => setFormData({ ...formData, classroomId: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                {classrooms.map((rm) => (
                  <option key={rm.id} value={rm.id}>{rm.name} (Max {rm.capacity})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Max Capacity
              </label>
              <input
                type="number"
                min="1"
                required
                value={formData.maxCapacity}
                onChange={(e) => setFormData({ ...formData, maxCapacity: parseInt(e.target.value, 10) || 1 })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Start Date *
              </label>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                End Date *
              </label>
              <input
                type="date"
                required
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Batch Status
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none font-medium"
            >
              <option value="UPCOMING">UPCOMING</option>
              <option value="ONGOING">ONGOING</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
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
              {editingBatch ? 'Save Changes' : 'Create Batch'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Batch Roster Modal */}
      {selectedBatch && (
        <Modal
          isOpen={isStudentsOpen}
          onClose={() => setIsStudentsOpen(false)}
          title={`Enrolled Students: ${selectedBatch.name}`}
          subtitle={`Total Enrolled: ${selectedBatch.enrollments?.length || 0} / ${selectedBatch.maxCapacity} seats`}
        >
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {selectedBatch.enrollments?.length === 0 ? (
              <p className="text-center py-6 text-xs text-slate-400">No students enrolled in this batch yet.</p>
            ) : (
              selectedBatch.enrollments?.map((enr) => (
                <div key={enr.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <img
                      src={enr.student?.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80'}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">{enr.student?.fullName}</p>
                      <p className="text-[11px] text-slate-400">{enr.student?.studentId} • {enr.student?.phone}</p>
                    </div>
                  </div>
                  <Badge variant="brand" size="xs">{enr.status}</Badge>
                </div>
              ))
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
