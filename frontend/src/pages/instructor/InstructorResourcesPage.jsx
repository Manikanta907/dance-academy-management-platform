import React, { useState, useEffect } from 'react';
import { resourceService } from '../../services/financialAndUtilityServices.js';
import { courseService } from '../../services/academicServices.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import {
  Video,
  FileText,
  Plus,
  Trash2,
  ExternalLink,
  PlayCircle,
  Activity,
  Search,
  Filter,
  CheckCircle,
} from 'lucide-react';
import { Badge } from '../../components/common/Badge.jsx';

export function InstructorResourcesPage() {
  const { instructorId } = useAuth();
  const [resources, setResources] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('ALL');

  // Form State
  const [formData, setFormData] = useState({
    courseId: '',
    title: '',
    description: '',
    videoUrl: '',
    durationMinutes: 15,
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resData, courseData] = await Promise.all([
        resourceService.getAll(),
        courseService.getAll(),
      ]);
      setResources(resData || []);
      const courseList = courseData?.courses || courseData || [];
      setCourses(courseList);
      if (courseList.length > 0) {
        setFormData((prev) => ({
          ...prev,
          courseId: courseList[0].id,
        }));
      }
    } catch (err) {
      console.error('Failed to load instructor resources:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [instructorId]);

  const handleCreateResource = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await resourceService.create({
        courseId: formData.courseId,
        title: formData.title,
        description: formData.description,
        videoUrl: formData.videoUrl,
        durationMinutes: Number(formData.durationMinutes),
        isPublished: true,
      });

      setIsModalOpen(false);
      setFormData({
        courseId: courses[0]?.id || '',
        title: '',
        description: '',
        videoUrl: '',
        durationMinutes: 15,
      });
      fetchData();
    } catch (err) {
      console.error('Failed to upload resource:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteResource = async (id) => {
    if (!window.confirm('Are you sure you want to delete this resource?')) return;
    try {
      await resourceService.delete(id);
      fetchData();
    } catch (err) {
      console.error('Failed to delete resource:', err);
    }
  };

  const filteredResources = resources.filter((res) => {
    const matchesCourse = selectedCourseFilter === 'ALL' || res.courseId === selectedCourseFilter;
    const matchesSearch =
      res.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      res.course?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCourse && matchesSearch;
  });

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#140A0D]/95 via-[#250E15]/90 to-[#140A0D]/95 border border-[#C84B5C]/25 p-8 sm:p-10 text-white shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 text-xs font-bold uppercase tracking-wider">
            <Activity className="w-3.5 h-3.5" />
            Curriculum Content
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Learning Materials & Tutorials</h1>
          <p className="text-sm text-slate-300 max-w-lg">
            Upload and distribute choreography breakdowns, practice drill videos, and reference guides to students.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#6E1828] hover:bg-[#8B1E32] text-white font-bold text-sm shadow-xl shadow-crimson transition active:scale-95"
        >
          <Plus className="w-5 h-5" />
          <span>Upload Material</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl p-4 rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search resources by title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C84B5C]"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={selectedCourseFilter}
            onChange={(e) => setSelectedCourseFilter(e.target.value)}
            className="w-full sm:w-auto px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white"
          >
            <option value="ALL">All Assigned Courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Resources Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-60 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filteredResources.length === 0 ? (
        <div className="p-12 text-center bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 space-y-4">
          <Video className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No materials found</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            Click "Upload Material" to publish practice videos and choreography notes for students.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.map((res) => (
            <div
              key={res.id}
              className="group relative overflow-hidden rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div className="p-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-brand-600 dark:text-brand-300 bg-brand-50 dark:bg-[#6E1828]/40 px-2.5 py-0.5 rounded-full border border-brand-200 dark:border-[#C84B5C]/30">
                    {res.course?.name || 'Masterclass'}
                  </span>
                  <button
                    onClick={() => handleDeleteResource(res.id)}
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <h3 className="font-extrabold text-base text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-brand-300 transition">
                  {res.title}
                </h3>

                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {res.description || 'Instructional breakdown and rhythm practice drill.'}
                </p>

                <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
                  <span>⏱ {res.durationMinutes || 15} mins</span>
                  <span>•</span>
                  <span>{new Date(res.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="p-6 pt-0">
                <a
                  href={res.videoUrl || res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 px-3 rounded-xl bg-brand-50 dark:bg-[#6E1828]/40 hover:bg-indigo-100 text-brand-600 dark:text-brand-300 text-xs font-bold transition flex items-center justify-center gap-1.5"
                >
                  <PlayCircle className="w-4 h-4" />
                  Watch Video / Open Link
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Resource Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Upload Learning Resource"
      >
        <form onSubmit={handleCreateResource} className="space-y-4">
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

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Resource Title
            </label>
            <input
              type="text"
              placeholder="e.g. Intermediate Footwork Drills & Turns"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Video / Resource URL
            </label>
            <input
              type="url"
              placeholder="https://www.youtube.com/watch?v=... or direct video link"
              value={formData.videoUrl}
              onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Duration (Minutes)
            </label>
            <input
              type="number"
              min="1"
              value={formData.durationMinutes}
              onChange={(e) => setFormData({ ...formData, durationMinutes: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Description & Practice Notes
            </label>
            <textarea
              rows="3"
              placeholder="Breakdown of key movements, tempo considerations, and common pitfalls..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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
              className="px-5 py-2 rounded-xl bg-[#6E1828] hover:bg-[#8B1E32] text-white font-bold text-sm shadow-md shadow-crimson disabled:opacity-50"
            >
              {submitting ? 'Uploading...' : 'Publish Material'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
