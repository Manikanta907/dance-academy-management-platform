import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { dashboardService } from '../../services/dashboardService.js';
import { courseService } from '../../services/academicServices.js';
import { enrollmentService } from '../../services/scheduleAndAttendanceServices.js';
import { Badge } from '../../components/common/Badge.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import {
  BookOpen,
  Users,
  Clock,
  Calendar,
  CheckCircle2,
  Search,
  Filter,
  Plus,
  ArrowRight,
  Sparkles,
  Layers,
  MapPin,
  Compass,
} from 'lucide-react';

export function StudentCoursesPage() {
  const { user, studentId } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') === 'explore' ? 'explore' : 'enrolled');
  const [enrollments, setEnrollments] = useState([]);
  const [catalogCourses, setCatalogCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Enrollment modal state
  const [selectedCourseForEnroll, setSelectedCourseForEnroll] = useState(null);
  const [selectedBatchId, setSelectedBatchId] = useState('');
  const [enrolling, setEnrolling] = useState(false);
  const [enrollSuccess, setEnrollSuccess] = useState('');
  const [enrollError, setEnrollError] = useState('');

  const loadStudentEnrollments = async () => {
    try {
      const stats = await dashboardService.getStudentStats(studentId || user?.student?.id);
      setEnrollments(stats?.enrollments || []);
    } catch (e) {
      console.error('Failed to load student enrollments:', e);
    }
  };

  const loadCatalog = async () => {
    try {
      const [crs, cats] = await Promise.all([
        courseService.getAll({
          category: selectedCategory || undefined,
          difficulty: selectedDifficulty || undefined,
          search: searchQuery || undefined,
        }),
        courseService.getCategories(),
      ]);
      setCatalogCourses(Array.isArray(crs) ? crs : crs?.data || []);
      setCategories(Array.isArray(cats) ? cats : cats?.data || []);
    } catch (e) {
      console.error('Failed to load catalog courses:', e);
    }
  };

  const loadAll = async () => {
    setLoading(true);
    await Promise.all([loadStudentEnrollments(), loadCatalog()]);
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, [studentId, user?.id]);

  useEffect(() => {
    loadCatalog();
  }, [selectedCategory, selectedDifficulty, searchQuery]);

  const handleOpenEnrollModal = (course) => {
    setSelectedCourseForEnroll(course);
    setSelectedBatchId(course.batches?.[0]?.id || '');
    setEnrollError('');
    setEnrollSuccess('');
  };

  const handleConfirmEnrollment = async (e) => {
    e.preventDefault();
    if (!selectedBatchId) {
      setEnrollError('Please select a batch timing.');
      return;
    }

    setEnrolling(true);
    setEnrollError('');
    setEnrollSuccess('');

    try {
      const currentStudentId = studentId || user?.student?.id;
      await enrollmentService.enroll({
        studentId: currentStudentId,
        courseId: selectedCourseForEnroll.id,
        batchId: selectedBatchId,
      });

      setEnrollSuccess('Successfully enrolled in masterclass! Updating schedule...');
      await loadStudentEnrollments();
      setTimeout(() => {
        setSelectedCourseForEnroll(null);
        setActiveTab('enrolled');
      }, 1200);
    } catch (err) {
      setEnrollError(err.response?.data?.message || err.message || 'Enrollment could not be completed.');
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Header & Navigation Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Dance Curriculum & Courses
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your enrolled syllabus tracks or explore new academy masterclasses
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setActiveTab('enrolled')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'enrolled'
                ? 'bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl text-brand-600 dark:text-brand-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            My Enrolled Courses ({enrollments.length})
          </button>
          <button
            onClick={() => setActiveTab('explore')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'explore'
                ? 'bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl text-brand-600 dark:text-brand-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Explore Academy Courses ({catalogCourses.length})
          </button>
        </div>
      </div>

      {/* TAB 1: MY ENROLLED COURSES */}
      {activeTab === 'enrolled' && (
        <div className="space-y-6">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2].map((i) => (
                <div key={i} className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
              ))}
            </div>
          ) : enrollments.length === 0 ? (
            <div className="text-center py-16 bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 space-y-3">
              <BookOpen className="w-10 h-10 text-slate-400 mx-auto" />
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">No active course enrollments yet</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Explore our dance course catalog below to register into Hip-Hop, Contemporary, Salsa, or Ballet batches!
              </p>
              <button
                onClick={() => setActiveTab('explore')}
                className="inline-block mt-2 px-5 py-2 rounded-xl bg-[#6E1828] hover:bg-[#8B1E32] text-white text-xs font-bold transition shadow-sm"
              >
                Explore Dance Catalog
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {enrollments.map((enr) => (
                <div
                  key={enr.id}
                  className="rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 p-6 shadow-sm flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Badge variant="success" size="xs">{enr.status}</Badge>
                      <span className="font-mono text-xs text-slate-400">{enr.enrollmentNumber}</span>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        {enr.course?.title || enr.course?.name}
                      </h3>
                      <p className="text-xs text-brand-600 dark:text-brand-300 font-semibold mt-0.5">
                        Batch: {enr.batch?.name}
                      </p>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
                      {enr.course?.description}
                    </p>

                    <div className="pt-3 border-t border-rose-200/50 dark:border-[#C84B5C]/20 grid grid-cols-2 gap-3 text-xs text-slate-600 dark:text-slate-300">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Instructor</span>
                        <span className="font-semibold">{enr.batch?.instructor?.fullName || 'Assigned Instructor'}</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Studio Room</span>
                        <span className="font-semibold">{enr.batch?.classroom?.name || 'Main Hall'}</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Duration</span>
                        <span className="font-semibold">{enr.course?.durationWeeks || 8} Weeks</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Enrolled Date</span>
                        <span className="font-semibold">{new Date(enr.enrolledAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex gap-3 border-t border-rose-200/50 dark:border-[#C84B5C]/20">
                    <Link
                      to="/student/library"
                      className="flex-1 py-2 text-center rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-bold text-slate-700 dark:text-slate-200 transition"
                    >
                      Learning Videos
                    </Link>
                    <Link
                      to="/student/timetable"
                      className="flex-1 py-2 text-center rounded-lg bg-[#6E1828] hover:bg-[#8B1E32] text-xs font-bold text-white shadow-sm transition"
                    >
                      Class Schedule
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: EXPLORE ACADEMY COURSES */}
      {activeTab === 'explore' && (
        <div className="space-y-6">
          {/* Filter Toolbar */}
          <div className="p-4 rounded-xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm flex flex-col md:flex-row items-center gap-4">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search course title or choreography style..."
                className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full md:w-48 py-2 px-3 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            >
              <option value="">All Dance Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug || c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="w-full md:w-44 py-2 px-3 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            >
              <option value="">All Difficulty Levels</option>
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
              <option value="ALL_LEVELS">All Levels</option>
            </select>
          </div>

          {/* Catalog Grid */}
          {catalogCourses.length === 0 ? (
            <div className="text-center py-16 text-slate-400 bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20">
              <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm font-semibold">No courses matched your search criteria.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {catalogCourses.map((course) => {
                const isAlreadyEnrolled = enrollments.some((e) => e.courseId === course.id);

                return (
                  <div
                    key={course.id}
                    className="rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm overflow-hidden flex flex-col justify-between group hover:shadow-md transition"
                  >
                    <div>
                      <div className="relative h-48 overflow-hidden bg-slate-900">
                        <img
                          src={course.thumbnail || 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=600&q=80'}
                          alt={course.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                        <span className="absolute top-3 left-3 text-[10px] font-bold px-2.5 py-1 rounded-md bg-slate-950/80 text-white backdrop-blur-sm uppercase">
                          {course.difficultyLevel}
                        </span>
                        <span className="absolute bottom-3 right-3 text-xs font-extrabold px-3 py-1 rounded-md bg-[#6E1828] text-white shadow-sm">
                          ${Number(course.fee).toFixed(0)}
                        </span>
                      </div>

                      <div className="p-5 space-y-2.5">
                        <div className="flex items-center justify-between text-[11px] font-bold text-brand-600 dark:text-brand-300 uppercase">
                          <span>{course.category?.name}</span>
                          <span className="text-slate-400 font-mono">{course.courseCode}</span>
                        </div>

                        <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                          {course.title}
                        </h3>

                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                          {course.description}
                        </p>

                        <div className="pt-2 border-t border-rose-200/50 dark:border-[#C84B5C]/20 flex items-center justify-between text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" /> {course.durationWeeks} Weeks
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-slate-400" /> Max {course.capacity}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 pt-0">
                      {isAlreadyEnrolled ? (
                        <div className="w-full py-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-xs font-bold text-center flex items-center justify-center gap-1.5 border border-emerald-200 dark:border-emerald-800">
                          <CheckCircle2 className="w-4 h-4" /> Already Enrolled
                        </div>
                      ) : (
                        <button
                          onClick={() => handleOpenEnrollModal(course)}
                          className="w-full py-2.5 rounded-lg bg-[#6E1828] hover:bg-[#8B1E32] text-white font-bold text-xs shadow-sm transition"
                        >
                          Enroll in Masterclass
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Course Enrollment Modal */}
      {selectedCourseForEnroll && (
        <Modal
          isOpen={!!selectedCourseForEnroll}
          onClose={() => setSelectedCourseForEnroll(null)}
          title={`Enroll in ${selectedCourseForEnroll.title}`}
          subtitle="Choose your batch timing and confirm registration"
        >
          <form onSubmit={handleConfirmEnrollment} className="space-y-4">
            {enrollError && (
              <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-xs text-rose-600">
                {enrollError}
              </div>
            )}
            {enrollSuccess && (
              <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-xs text-emerald-600">
                {enrollSuccess}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Select Available Batch
              </label>
              {selectedCourseForEnroll.batches?.length === 0 ? (
                <p className="text-xs text-slate-500 py-2">
                  No active batches are open for registration on this course right now.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedCourseForEnroll.batches?.map((b) => (
                    <label
                      key={b.id}
                      className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition ${
                        selectedBatchId === b.id
                          ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="batch"
                          value={b.id}
                          checked={selectedBatchId === b.id}
                          onChange={() => setSelectedBatchId(b.id)}
                          className="accent-blue-600"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-900 dark:text-white">{b.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{b.batchCode}</p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {b.currentCount || 0} / {b.maxCapacity || 25} seats
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs space-y-1 text-slate-600 dark:text-slate-300">
              <div className="flex justify-between">
                <span>Tuition Fee</span>
                <span className="font-bold">${Number(selectedCourseForEnroll.fee).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Curriculum Length</span>
                <span>{selectedCourseForEnroll.durationWeeks} Weeks</span>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-rose-200/50 dark:border-[#C84B5C]/20">
              <button
                type="button"
                onClick={() => setSelectedCourseForEnroll(null)}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={enrolling || selectedCourseForEnroll.batches?.length === 0}
                className="px-5 py-2 rounded-lg bg-[#6E1828] hover:bg-[#8B1E32] text-white font-bold text-xs shadow-sm transition disabled:opacity-50"
              >
                {enrolling ? 'Enrolling...' : 'Confirm Enrollment'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
