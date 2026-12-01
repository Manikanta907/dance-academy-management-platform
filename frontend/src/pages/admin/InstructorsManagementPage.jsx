import React, { useState, useEffect } from 'react';
import { instructorService } from '../../services/academicServices.js';
import { Table } from '../../components/common/Table.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { Plus, Search, Edit2, Trash2, Eye, Award, BookOpen, Layers } from 'lucide-react';

export function InstructorsManagementPage() {
  const [instructors, setInstructors] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingInstructor, setEditingInstructor] = useState(null);
  const [selectedInstructor, setSelectedInstructor] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    specialization: '',
    experienceYears: 1,
    bio: '',
    profileImage: '',
    accountStatus: 'ACTIVE',
  });

  const loadInstructors = async () => {
    setLoading(true);
    try {
      const data = await instructorService.getAll({ search });
      setInstructors(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInstructors();
  }, [search]);

  const handleOpenAdd = () => {
    setEditingInstructor(null);
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      specialization: '',
      experienceYears: 1,
      bio: '',
      profileImage: '',
      accountStatus: 'ACTIVE',
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (ins) => {
    setEditingInstructor(ins);
    setFormData({
      fullName: ins.fullName,
      email: ins.email,
      phone: ins.phone,
      specialization: ins.specialization,
      experienceYears: ins.experienceYears,
      bio: ins.bio || '',
      profileImage: ins.profileImage || '',
      accountStatus: ins.accountStatus || 'ACTIVE',
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenDetails = async (id) => {
    try {
      const ins = await instructorService.getById(id);
      setSelectedInstructor(ins);
      setIsDetailsOpen(true);
    } catch (err) {
      alert(err.message || 'Failed to fetch details');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this instructor?')) return;
    try {
      await instructorService.delete(id);
      loadInstructors();
    } catch (err) {
      alert(err.message || 'Failed to delete instructor');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);
    try {
      if (editingInstructor) {
        await instructorService.update(editingInstructor.id, formData);
      } else {
        await instructorService.create(formData);
      }
      setIsModalOpen(false);
      loadInstructors();
    } catch (err) {
      setFormError(err.message || 'Failed to save instructor.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Faculty & Instructors
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage teaching faculty, credentials, and course allocations
          </p>
        </div>
        <Button onClick={handleOpenAdd} icon={Plus}>
          Add Faculty Member
        </Button>
      </div>

      <div className="p-4 rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/50 dark:border-[#C84B5C]/20 shadow-sm">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search instructors by name or specialization..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
      </div>

      <Table
        headers={['Instructor', 'ID', 'Specialization', 'Experience', 'Assignments', 'Status', 'Actions']}
        isEmpty={!instructors.length && !loading}
      >
        {instructors.map((ins) => (
          <tr key={ins.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
            <td className="px-6 py-4 flex items-center gap-3">
              <img
                src={ins.profileImage || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80'}
                alt={ins.fullName}
                className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700"
              />
              <div>
                <p className="font-bold text-slate-900 dark:text-white">{ins.fullName}</p>
                <p className="text-[11px] text-slate-400">{ins.email}</p>
              </div>
            </td>
            <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
              {ins.instructorId}
            </td>
            <td className="px-6 py-4 text-xs font-medium text-brand-600 dark:text-brand-400">
              {ins.specialization}
            </td>
            <td className="px-6 py-4 text-xs text-slate-500">{ins.experienceYears} Years</td>
            <td className="px-6 py-4 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {ins._count?.courses || 0} Courses • {ins._count?.batches || 0} Batches
              </span>
            </td>
            <td className="px-6 py-4">
              <Badge variant={ins.accountStatus === 'ACTIVE' ? 'success' : 'default'} size="xs">
                {ins.accountStatus}
              </Badge>
            </td>
            <td className="px-6 py-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenDetails(ins.id)}
                  title="View Details"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleOpenEdit(ins)}
                  title="Edit Instructor"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(ins.id)}
                  title="Delete"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </Table>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingInstructor ? 'Edit Faculty Details' : 'Add New Faculty Member'}
        subtitle="Manage instructor credentials and profile information"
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
                Full Name *
              </label>
              <input
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                disabled={!!editingInstructor}
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Phone *
              </label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Specialization *
              </label>
              <input
                type="text"
                required
                value={formData.specialization}
                onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                placeholder="e.g. Contemporary & Ballet"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Experience (Years)
              </label>
              <input
                type="number"
                min="0"
                value={formData.experienceYears}
                onChange={(e) => setFormData({ ...formData, experienceYears: parseInt(e.target.value, 10) || 0 })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Profile Image URL
              </label>
              <input
                type="url"
                value={formData.profileImage}
                onChange={(e) => setFormData({ ...formData, profileImage: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Professional Biography
            </label>
            <textarea
              rows={3}
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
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
              {editingInstructor ? 'Save Changes' : 'Add Instructor'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Details Modal */}
      {selectedInstructor && (
        <Modal
          isOpen={isDetailsOpen}
          onClose={() => setIsDetailsOpen(false)}
          title={selectedInstructor.fullName}
          subtitle={`Faculty ID: ${selectedInstructor.instructorId} • ${selectedInstructor.specialization}`}
        >
          <div className="space-y-4 text-xs">
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed italic">
              "{selectedInstructor.bio}"
            </p>

            <div className="pt-3 border-t border-rose-200/50 dark:border-[#C84B5C]/20 space-y-2">
              <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                Assigned Courses ({selectedInstructor.courses?.length || 0})
              </h4>
              <div className="space-y-1.5">
                {selectedInstructor.courses?.map((c) => (
                  <div key={c.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex justify-between">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{c.title}</span>
                    <span className="text-brand-600 font-bold">${Number(c.fee).toFixed(0)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
