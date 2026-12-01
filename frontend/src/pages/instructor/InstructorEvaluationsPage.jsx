import React, { useState, useEffect } from 'react';
import { achievementService } from '../../services/financialAndUtilityServices.js';
import { studentService, courseService } from '../../services/academicServices.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import {
  Award,
  Star,
  Plus,
  Activity,
  Search,
  Filter,
  CheckCircle2,
  Calendar,
  User,
  Sliders,
} from 'lucide-react';
import { Badge } from '../../components/common/Badge.jsx';

export function InstructorEvaluationsPage() {
  const { instructorId } = useAuth();
  const [evaluations, setEvaluations] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    studentId: '',
    courseId: '',
    rhythmScore: 85,
    techniqueScore: 85,
    expressionScore: 90,
    feedbackNotes: '',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [evalRes, studRes, courseRes] = await Promise.all([
        achievementService.getEvaluations(instructorId ? { instructorId } : {}),
        studentService.getAll(),
        courseService.getAll(),
      ]);
      setEvaluations(evalRes?.evaluations || evalRes || []);
      const studList = studRes?.data?.data || studRes?.data?.students || (Array.isArray(studRes?.data) ? studRes.data : []);
      const courseList = courseRes?.courses || courseRes?.data?.courses || (Array.isArray(courseRes?.data) ? courseRes.data : Array.isArray(courseRes) ? courseRes : []);
      setStudents(studList);
      setCourses(courseList);

      if (studList.length > 0 && courseList.length > 0) {
        setFormData((prev) => ({
          ...prev,
          studentId: studList[0].id,
          courseId: courseList[0].id,
        }));
      }
    } catch (err) {
      console.error('Failed to load evaluations data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [instructorId]);

  const handleSubmitEvaluation = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await achievementService.submitEvaluation({
        studentId: formData.studentId,
        courseId: formData.courseId,
        instructorId: instructorId,
        rhythmScore: Number(formData.rhythmScore),
        techniqueScore: Number(formData.techniqueScore),
        expressionScore: Number(formData.expressionScore),
        feedbackNotes: formData.feedbackNotes,
      });

      setIsModalOpen(false);
      setFormData((prev) => ({
        ...prev,
        feedbackNotes: '',
      }));
      fetchData();
    } catch (err) {
      console.error('Failed to submit evaluation:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredEvaluations = evaluations.filter((ev) => {
    const term = searchTerm.toLowerCase();
    return (
      ev.student?.fullName?.toLowerCase().includes(term) ||
      ev.course?.name?.toLowerCase().includes(term) ||
      ev.student?.studentId?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#140A0D]/95 via-[#250E15]/90 to-[#140A0D]/95 border border-[#C84B5C]/25 p-8 sm:p-10 text-white shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold uppercase tracking-wider">
            <Activity className="w-3.5 h-3.5" />
            Performance & Scorecards
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Student Evaluations</h1>
          <p className="text-sm text-slate-300 max-w-lg">
            Assess dancer technique, rhythm, and expression, and provide personalized coaching feedback.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold text-sm shadow-xl shadow-amber-500/25 transition active:scale-95"
        >
          <Plus className="w-5 h-5" />
          <span>New Assessment</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center justify-between gap-4 bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl p-4 rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by student name or course..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C84B5C]"
          />
        </div>

        <span className="text-xs text-slate-500 font-medium">
          Showing <span className="font-bold text-brand-600 dark:text-brand-300">{filteredEvaluations.length}</span> assessments
        </span>
      </div>

      {/* Evaluations List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filteredEvaluations.length === 0 ? (
        <div className="p-12 text-center bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 space-y-4">
          <Star className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No evaluations recorded</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            Click "New Assessment" to submit your first scorecard for an enrolled student.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEvaluations.map((ev) => (
            <div
              key={ev.id}
              className="p-6 rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-rose-200/50 dark:border-[#C84B5C]/20 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-brand-600 dark:text-brand-300 flex items-center justify-center font-bold text-sm">
                    {ev.student?.fullName?.charAt(0) || 'D'}
                  </div>
                  <div>
                    <h4 className="font-bold text-base text-slate-900 dark:text-white">
                      {ev.student?.fullName}
                    </h4>
                    <p className="text-xs text-slate-500">
                      <span className="font-mono">{ev.student?.studentId}</span> • {ev.course?.name} • Evaluated on{' '}
                      {new Date(ev.evaluatedAt || ev.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500">Overall Score:</span>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 font-extrabold text-sm border border-emerald-200 dark:border-emerald-800">
                    {ev.overallScore} / 100
                  </span>
                </div>
              </div>

              {/* Score Metric Badges */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 text-center">
                  <p className="text-[11px] font-semibold text-slate-500 uppercase">Rhythm</p>
                  <p className="text-base font-extrabold text-brand-600 dark:text-brand-300 mt-0.5">
                    {ev.rhythmScore}/100
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 text-center">
                  <p className="text-[11px] font-semibold text-slate-500 uppercase">Technique</p>
                  <p className="text-base font-extrabold text-violet-600 dark:text-violet-400 mt-0.5">
                    {ev.techniqueScore}/100
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 text-center">
                  <p className="text-[11px] font-semibold text-slate-500 uppercase">Expression</p>
                  <p className="text-base font-extrabold text-pink-600 dark:text-pink-400 mt-0.5">
                    {ev.expressionScore}/100
                  </p>
                </div>
              </div>

              {/* Feedback Notes */}
              {ev.feedbackNotes && (
                <div className="p-4 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 text-xs text-slate-700 dark:text-slate-300">
                  <span className="font-bold text-indigo-700 dark:text-brand-200">Coaching Feedback: </span>
                  {ev.feedbackNotes}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* New Evaluation Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Student Evaluation"
      >
        <form onSubmit={handleSubmitEvaluation} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Select Student
            </label>
            <select
              value={formData.studentId}
              onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              required
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName} ({s.studentId})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Select Course
            </label>
            <select
              value={formData.courseId}
              onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              required
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sliders for Scores */}
          <div className="space-y-3 pt-2">
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-slate-700 dark:text-slate-300">Rhythm & Timing Score</span>
                <span className="text-brand-600 dark:text-brand-300">{formData.rhythmScore} / 100</span>
              </div>
              <input
                type="range"
                min="50"
                max="100"
                value={formData.rhythmScore}
                onChange={(e) => setFormData({ ...formData, rhythmScore: e.target.value })}
                className="w-full accent-indigo-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-slate-700 dark:text-slate-300">Technique Score</span>
                <span className="text-violet-600 dark:text-violet-400">{formData.techniqueScore} / 100</span>
              </div>
              <input
                type="range"
                min="50"
                max="100"
                value={formData.techniqueScore}
                onChange={(e) => setFormData({ ...formData, techniqueScore: e.target.value })}
                className="w-full accent-violet-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-slate-700 dark:text-slate-300">Stage Expression & Posture</span>
                <span className="text-pink-600 dark:text-pink-400">{formData.expressionScore} / 100</span>
              </div>
              <input
                type="range"
                min="50"
                max="100"
                value={formData.expressionScore}
                onChange={(e) => setFormData({ ...formData, expressionScore: e.target.value })}
                className="w-full accent-pink-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Constructive Feedback & Action Items
            </label>
            <textarea
              rows="3"
              placeholder="e.g. Sharp footwork on syncopated breaks. Focus on keeping core engaged during spins."
              value={formData.feedbackNotes}
              onChange={(e) => setFormData({ ...formData, feedbackNotes: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-rose-200/50 dark:border-[#C84B5C]/20">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm shadow-md shadow-amber-500/20 disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Submit Evaluation'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
