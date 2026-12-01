import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { studentService } from '../../services/academicServices.js';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Shield,
  Activity,
  BookOpen,
  Award,
  CheckCircle2,
  Clock,
  Save,
  AlertCircle,
  Loader2,
  QrCode,
  Sparkles,
  KeyRound,
} from 'lucide-react';
import { Badge } from '../../components/common/Badge.jsx';
import { ChangePasswordModal } from '../../components/auth/ChangePasswordModal.jsx';

export function StudentProfilePage() {
  const { user, studentId } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    dateOfBirth: '',
    gender: 'PREFER_NOT_TO_SAY',
    address: '',
    emergencyContact: '',
    profileImage: '',
  });

  const loadProfile = async () => {
    setLoading(true);
    try {
      const activeId = studentId || user?.student?.id;
      if (activeId) {
        const data = await studentService.getById(activeId);
        setProfile(data);
        setFormData({
          fullName: data.fullName || '',
          phone: data.phone || '',
          dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth).toISOString().split('T')[0] : '',
          gender: data.gender || 'PREFER_NOT_TO_SAY',
          address: data.address || '',
          emergencyContact: data.emergencyContact || '',
          profileImage: data.profileImage || '',
        });
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [studentId, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);
    setErrorMessage('');

    try {
      const activeId = studentId || user?.student?.id;
      if (!activeId) throw new Error('Student ID not identified.');

      await studentService.update(activeId, {
        fullName: formData.fullName,
        phone: formData.phone,
        dateOfBirth: formData.dateOfBirth ? new Date(formData.dateOfBirth) : null,
        gender: formData.gender,
        address: formData.address,
        emergencyContact: formData.emergencyContact,
        profileImage: formData.profileImage,
      });

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
      loadProfile();
    } catch (err) {
      console.error('Update profile error:', err);
      setErrorMessage(err?.response?.data?.message || err.message || 'Failed to update personal profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-48 bg-slate-200 dark:bg-slate-800 rounded-3xl animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
          <div className="md:col-span-2 h-96 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  const attendanceRate = profile?.attendanceRate ?? 0;
  const enrollments = profile?.enrollments ?? [];

  return (
    <div className="space-y-8">
      {/* Profile Header Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-8 sm:p-10 text-white shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-6 text-center md:text-left">
          {/* Avatar with status indicator */}
          <div className="relative">
            <div className="w-24 h-24 rounded-2xl bg-[#6E1828]/40 border-2 border-[#C84B5C]/40 text-brand-200 font-extrabold text-3xl flex items-center justify-center overflow-hidden shadow-xl shadow-blue-900/30">
              {formData.profileImage ? (
                <img
                  src={formData.profileImage}
                  alt={formData.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{(formData.fullName || user?.email || 'S').slice(0, 2).toUpperCase()}</span>
              )}
            </div>
            <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-slate-900" title="Active Account" />
          </div>

          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
              <span className="px-3 py-1 rounded-full bg-blue-500/20 text-brand-200 border border-blue-500/30 font-mono text-xs font-bold uppercase tracking-wider">
                {profile?.studentId || 'STUDENT'}
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold uppercase tracking-wider">
                {profile?.accountStatus || 'ACTIVE'}
              </span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight">
              {profile?.fullName || user?.student?.fullName || 'Academy Student'}
            </h1>

            <p className="text-sm text-slate-300 max-w-lg">
              Official student profile, curriculum status, emergency contacts, and personal information.
            </p>
          </div>

          {/* Academy ID Badge */}
          <div className="hidden lg:flex flex-col items-center justify-center p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm text-xs space-y-1">
            <QrCode className="w-8 h-8 text-brand-300" />
            <span className="font-mono text-[10px] text-slate-400">STUDENT IDENTIFIER</span>
            <span className="font-mono font-bold text-white">{profile?.studentId}</span>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm text-center">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Attendance Rate</p>
          <h3 className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
            {attendanceRate}%
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Eligibility: ≥75%</p>
        </div>

        <div className="p-5 rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm text-center">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Enrolled Courses</p>
          <h3 className="text-2xl font-extrabold text-brand-600 dark:text-brand-300 mt-1">
            {enrollments.length}
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Active curriculums</p>
        </div>

        <div className="p-5 rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm text-center">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Certificates</p>
          <h3 className="text-2xl font-extrabold text-brand-600 dark:text-brand-300 mt-1">
            {profile?.certificates?.length ?? 0}
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Accredited awards</p>
        </div>

        <div className="p-5 rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm text-center">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Settlements</p>
          <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {profile?.payments?.filter(p => p.status === 'PAID').length ?? 0}
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Verified receipts</p>
        </div>
      </div>

      {/* Main Grid: Edit Information Form & Enrollments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Editable Form */}
        <div className="lg:col-span-2 bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="border-b border-rose-200/50 dark:border-[#C84B5C]/20 pb-4">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Personal Information & Emergency Contacts
            </h2>
            <p className="text-xs text-slate-500">
              Update your registered contact details and emergency contact phone number.
            </p>
          </div>

          {saveSuccess && (
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>Personal profile updated successfully.</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Primary Phone *
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={profile?.email || user?.email || ''}
                  disabled
                  className="w-full px-4 py-2.5 rounded-xl border border-rose-200/60 dark:border-[#C84B5C]/20 bg-slate-50 dark:bg-slate-800/50 text-sm font-mono text-slate-500 cursor-not-allowed"
                />
                <p className="text-[10px] text-slate-400 mt-1">Account email managed by academy registrar.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Gender
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="FEMALE">Female</option>
                  <option value="MALE">Male</option>
                  <option value="NON_BINARY">Non-Binary</option>
                  <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Emergency Contact
                </label>
                <input
                  type="text"
                  placeholder="e.g. Sarah Montgomery (+1 555-0192)"
                  value={formData.emergencyContact}
                  onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Residential Street Address
              </label>
              <input
                type="text"
                placeholder="e.g. 124 Dance Boulevard, Studio District"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Profile Avatar URL
              </label>
              <input
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={formData.profileImage}
                onChange={(e) => setFormData({ ...formData, profileImage: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#6E1828] hover:bg-[#8B1E32] active:bg-[#56121F] text-white font-bold text-xs shadow-md shadow-crimson transition disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving Changes...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Profile Changes</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Active Enrollments */}
        <div className="space-y-6">
          <div className="bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20 p-6 shadow-sm space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-brand-600 dark:text-brand-300" />
              <span>Enrolled Curriculums</span>
            </h3>

            {enrollments.length === 0 ? (
              <p className="text-xs text-slate-500">No active enrollments found.</p>
            ) : (
              <div className="space-y-3">
                {enrollments.map((enr) => (
                  <div
                    key={enr.id}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-rose-200/60 dark:border-[#C84B5C]/20 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                        {enr.course?.title || enr.course?.name || 'Dance Masterclass'}
                      </h4>
                      <Badge variant={enr.status === 'ACTIVE' ? 'success' : 'neutral'} size="xs">
                        {enr.status}
                      </Badge>
                    </div>

                    <div className="text-[11px] text-slate-500 space-y-1">
                      <p>Batch: {enr.batch?.name || 'General Cohort'}</p>
                      {enr.batch?.instructor && (
                        <p>Instructor: {enr.batch.instructor.fullName}</p>
                      )}
                      {enr.batch?.classroom && (
                        <p>Studio: {enr.batch.classroom.name}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Security & Password Card */}
          <div className="p-6 rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
              <KeyRound className="w-4 h-4 text-brand-600 dark:text-brand-300" />
              <span>Account Security</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Protect your student records and payment details. You can update your password anytime by providing your current password.
            </p>
            <button
              type="button"
              onClick={() => setIsPasswordModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition shadow-sm"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Change Password</span>
            </button>
          </div>

          {/* Academy Guarantee Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-[#160B0E]/95 to-[#250E15]/90 border border-[#C84B5C]/25 text-white space-y-2 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold text-brand-300">
              <Shield className="w-4 h-4" />
              <span>Verified Academy Student</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Your profile is verified with the Academy Repertoire Registry. All class hours count directly toward your graduation credentials.
            </p>
          </div>
        </div>
      </div>

      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      />
    </div>
  );
}
