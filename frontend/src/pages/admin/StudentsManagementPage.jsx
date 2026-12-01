import React, { useState, useEffect } from 'react';
import { studentService } from '../../services/academicServices.js';
import { Table } from '../../components/common/Table.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import {
  Users,
  Search,
  Plus,
  Eye,
  Edit2,
  Trash2,
  Mail,
  Phone,
  Calendar,
  Award,
  CheckCircle2,
  Clock,
  MapPin,
} from 'lucide-react';

export function StudentsManagementPage() {
  const [students, setStudents] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: 'Female',
    address: '',
    emergencyContact: '',
    profileImage: '',
    accountStatus: 'ACTIVE',
  });

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await studentService.getAll({
        search,
        status: statusFilter,
        page,
        limit: 8,
      });
      setStudents(res.data || []);
      if (res.meta) setMeta(res.meta);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [search, statusFilter, page]);

  const handleOpenAdd = () => {
    setEditingStudent(null);
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      gender: 'Female',
      address: '',
      emergencyContact: '',
      profileImage: '',
      accountStatus: 'ACTIVE',
    });
    setFormError('');
    setIsAddEditModalOpen(true);
  };

  const handleOpenEdit = (student) => {
    setEditingStudent(student);
    setFormData({
      fullName: student.fullName,
      email: student.email,
      phone: student.phone,
      dateOfBirth: student.dateOfBirth ? student.dateOfBirth.split('T')[0] : '',
      gender: student.gender || 'Female',
      address: student.address || '',
      emergencyContact: student.emergencyContact || '',
      profileImage: student.profileImage || '',
      accountStatus: student.accountStatus || 'ACTIVE',
    });
    setFormError('');
    setIsAddEditModalOpen(true);
  };

  const handleOpenProfile = async (studentId) => {
    try {
      const fullProfile = await studentService.getById(studentId);
      setSelectedProfile(fullProfile);
      setIsProfileModalOpen(true);
    } catch (err) {
      alert(err.message || 'Failed to fetch student profile.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student and their account?')) return;
    try {
      await studentService.delete(id);
      fetchStudents();
    } catch (err) {
      alert(err.message || 'Failed to delete student.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);
    try {
      if (editingStudent) {
        await studentService.update(editingStudent.id, formData);
      } else {
        await studentService.create(formData);
      }
      setIsAddEditModalOpen(false);
      fetchStudents();
    } catch (err) {
      setFormError(err.message || 'Operation failed. Verify inputs.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Student Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage dancer records, enrollment histories, and profiles
          </p>
        </div>
        <Button onClick={handleOpenAdd} icon={Plus}>
          Add New Student
        </Button>
      </div>

      {/* Search & Filters */}
      <div className="p-4 rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/50 dark:border-[#C84B5C]/20 shadow-sm flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by student name, ID, or email..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="w-full sm:w-44 py-2 px-3 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
          <option value="SUSPENDED">Suspended</option>
        </select>
      </div>

      {/* Students Table */}
      <Table
        headers={['Student', 'Student ID', 'Phone', 'Active Enrollments', 'Status', 'Actions']}
        isEmpty={!students.length && !loading}
      >
        {students.map((student) => (
          <tr key={student.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
            <td className="px-6 py-4 flex items-center gap-3">
              <img
                src={student.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80'}
                alt={student.fullName}
                className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700"
              />
              <div>
                <p className="font-bold text-slate-900 dark:text-white">{student.fullName}</p>
                <p className="text-[11px] text-slate-400">{student.email}</p>
              </div>
            </td>
            <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
              {student.studentId}
            </td>
            <td className="px-6 py-4 text-xs text-slate-500">{student.phone}</td>
            <td className="px-6 py-4 text-xs">
              <span className="font-bold text-brand-600 dark:text-brand-400">
                {student._count?.enrollments || 0} Courses
              </span>
            </td>
            <td className="px-6 py-4">
              <Badge
                variant={student.accountStatus === 'ACTIVE' ? 'success' : 'default'}
                size="xs"
              >
                {student.accountStatus}
              </Badge>
            </td>
            <td className="px-6 py-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenProfile(student.id)}
                  title="View Profile Details"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleOpenEdit(student)}
                  title="Edit Student"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(student.id)}
                  title="Delete Student"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </Table>

      {/* Pagination */}
      {meta.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-500 px-2">
          <span>
            Showing Page {meta.page} of {meta.totalPages} ({meta.total} Students)
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 rounded-lg border border-rose-200/60 dark:border-[#C84B5C]/20 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              disabled={page === meta.totalPages}
              className="px-3 py-1.5 rounded-lg border border-rose-200/60 dark:border-[#C84B5C]/20 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Add / Edit Student Modal */}
      <Modal
        isOpen={isAddEditModalOpen}
        onClose={() => setIsAddEditModalOpen(false)}
        title={editingStudent ? 'Edit Student Record' : 'Register New Student'}
        subtitle="Complete the student details to save in PostgreSQL"
        maxWidth="max-w-xl"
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
                disabled={!!editingStudent}
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Phone Number *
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
                Gender
              </label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Non-Binary">Non-Binary</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Date of Birth
              </label>
              <input
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Emergency Contact
              </label>
              <input
                type="text"
                value={formData.emergencyContact}
                onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                placeholder="Parent / Guardian & Phone"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Residential Address
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Street, City, State, ZIP"
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Profile Image URL
              </label>
              <input
                type="url"
                value={formData.profileImage}
                onChange={(e) => setFormData({ ...formData, profileImage: e.target.value })}
                placeholder="https://..."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Account Status
              </label>
              <select
                value={formData.accountStatus}
                onChange={(e) => setFormData({ ...formData, accountStatus: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none font-medium"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
                <option value="SUSPENDED">SUSPENDED</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-rose-200/50 dark:border-[#C84B5C]/20">
            <button
              type="button"
              onClick={() => setIsAddEditModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <Button type="submit" isLoading={isSubmitting}>
              {editingStudent ? 'Save Changes' : 'Create Student'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Student 360 Profile Drawer Modal */}
      {selectedProfile && (
        <Modal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          title={selectedProfile.fullName}
          subtitle={`Student ID: ${selectedProfile.studentId} • Registered ${new Date(selectedProfile.createdAt).toLocaleDateString()}`}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-6 max-h-[75vh] overflow-y-auto pr-1">
            {/* Top Info Banner */}
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-rose-200/50 dark:border-[#C84B5C]/20">
              <img
                src={selectedProfile.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-brand-500/30"
              />
              <div className="space-y-1 text-xs">
                <p className="font-bold text-sm text-slate-900 dark:text-white">{selectedProfile.fullName}</p>
                <p className="text-slate-500 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-brand-500" /> {selectedProfile.email}
                </p>
                <p className="text-slate-500 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-brand-500" /> {selectedProfile.phone}
                </p>
              </div>
              <div className="ml-auto text-right">
                <span className="text-[10px] font-bold uppercase text-slate-400">Attendance Rate</span>
                <p className="text-2xl font-black text-brand-600 dark:text-brand-400">
                  {selectedProfile.attendanceRate}%
                </p>
              </div>
            </div>

            {/* Enrolled Courses */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Active Course Enrollments ({selectedProfile.enrollments?.length || 0})
              </h4>
              <div className="space-y-2">
                {selectedProfile.enrollments?.map((enr) => (
                  <div
                    key={enr.id}
                    className="p-3.5 rounded-xl border border-rose-200/50 dark:border-[#C84B5C]/20 bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">{enr.course.title}</p>
                      <p className="text-[11px] text-slate-400">
                        Batch: {enr.batch.name} • Instructor: {enr.batch.instructor?.fullName}
                      </p>
                    </div>
                    <Badge variant="brand" size="xs">{enr.status}</Badge>
                  </div>
                ))}
              </div>
            </div>

            {/* Performance Evaluations */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Faculty Performance Reviews
              </h4>
              <div className="space-y-2">
                {selectedProfile.evaluations?.map((ev) => (
                  <div key={ev.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-rose-200/50 dark:border-[#C84B5C]/20 text-xs space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-900 dark:text-white">{ev.course.title}</span>
                      <span className="font-extrabold text-brand-600 text-sm">{ev.overallScore}/100</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 italic">"{ev.feedbackNotes}"</p>
                    <p className="text-[10px] text-slate-400">Reviewed by {ev.instructor?.fullName}</p>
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
