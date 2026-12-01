import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { courseService, batchService } from '../../services/academicServices.js';
import { enrollmentService } from '../../services/scheduleAndAttendanceServices.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { Search, Filter, BookOpen, Clock, Users, CheckCircle2, Activity } from 'lucide-react';

export function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Enrollment modal
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [enrollingBatchId, setEnrollingBatchId] = useState('');
  const [enrollMsg, setEnrollMsg] = useState('');
  const [isEnrolling, setIsEnrolling] = useState(false);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const [cats, crs] = await Promise.all([
          courseService.getCategories(),
          courseService.getAll({
            category: selectedCategory || undefined,
            difficulty: selectedDifficulty || undefined,
            search: searchQuery || undefined,
          }),
        ]);
        setCategories(cats || []);
        setCourses(crs || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [selectedCategory, selectedDifficulty, searchQuery]);

  const handleEnrollClick = (course) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setSelectedCourse(course);
    setEnrollingBatchId(course.batches?.[0]?.id || '');
    setEnrollMsg('');
  };

  const handleConfirmEnrollment = async () => {
    if (!enrollingBatchId) return;
    setIsEnrolling(true);
    setEnrollMsg('');
    try {
      await enrollmentService.enroll({
        studentId: user?.student?.id,
        courseId: selectedCourse.id,
        batchId: enrollingBatchId,
      });
      setEnrollMsg('Enrolled successfully! Redirecting to student portal...');
      setTimeout(() => {
        setSelectedCourse(null);
        navigate('/student/courses');
      }, 1500);
    } catch (err) {
      setEnrollMsg(err.message || 'Enrollment failed. Selected batch might be full.');
    } finally {
      setIsEnrolling(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 py-12 space-y-10">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs font-extrabold tracking-widest text-brand-600 uppercase">
          Curriculum & Masterclasses
        </span>
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Academy Dance Course Catalog
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Discover structured foundational courses, master technical drills, and prepare for stage performances with our world-class faculty.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 sm:p-6 rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/50 dark:border-[#C84B5C]/20 shadow-sm flex flex-col md:flex-row items-center gap-4">
        {/* Search */}
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by course title or keyword..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        {/* Category Filter */}
        <select
          value={selectedCategory}
          onChange={(e) => {
            setSelectedCategory(e.target.value);
            setSearchParams(e.target.value ? { category: e.target.value } : {});
          }}
          className="w-full md:w-48 py-2 px-3 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>

        {/* Difficulty Filter */}
        <select
          value={selectedDifficulty}
          onChange={(e) => setSelectedDifficulty(e.target.value)}
          className="w-full md:w-44 py-2 px-3 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="">All Difficulties</option>
          <option value="BEGINNER">Beginner</option>
          <option value="INTERMEDIATE">Intermediate</option>
          <option value="ADVANCED">Advanced</option>
          <option value="ALL_LEVELS">All Levels</option>
        </select>
      </div>

      {/* Course Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-96 rounded-3xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="text-base font-semibold">No courses matched your current filter criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {courses.map((course) => (
            <div
              key={course.id}
              className="rounded-3xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/50 dark:border-[#C84B5C]/20 shadow-sm hover:shadow-float transition overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={course.thumbnail || 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=600&q=80'}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <span className="absolute top-4 left-4 text-[10px] font-bold px-3 py-1 rounded-full bg-slate-950/70 text-white backdrop-blur-md uppercase tracking-wider">
                    {course.difficultyLevel}
                  </span>
                  <span className="absolute bottom-4 right-4 text-xs font-extrabold px-3.5 py-1.5 rounded-full bg-brand-600 text-white shadow-md">
                    ${Number(course.fee).toFixed(0)}
                  </span>
                </div>

                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-bold text-brand-600 uppercase">
                    <span>{course.category?.name}</span>
                    <span className="text-slate-400 font-mono">{course.courseCode}</span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                    {course.title}
                  </h3>

                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {course.description}
                  </p>

                  <div className="pt-3 border-t border-rose-200/50 dark:border-[#C84B5C]/20 grid grid-cols-2 gap-2 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" /> {course.durationWeeks} Weeks
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-400" /> Max {course.capacity} Seats
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0">
                <button
                  onClick={() => handleEnrollClick(course)}
                  className="w-full py-3 rounded-xl bg-[#6E1828] hover:bg-[#8B1E32] hover:bg-[#6E1828] text-white font-bold text-xs shadow-md hover:shadow-sm transition active:scale-98"
                >
                  Enroll in Course
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Enrollment Modal */}
      {selectedCourse && (
        <Modal
          isOpen={!!selectedCourse}
          onClose={() => setSelectedCourse(null)}
          title={`Enroll in ${selectedCourse.title}`}
          subtitle="Choose your batch timing and confirm registration"
          maxWidth="max-w-md"
        >
          <div className="space-y-5">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-rose-200/50 dark:border-[#C84B5C]/20 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Course Fee:</span>
                <span className="font-bold text-slate-900 dark:text-white">${Number(selectedCourse.fee).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Duration:</span>
                <span className="font-bold text-slate-900 dark:text-white">{selectedCourse.durationWeeks} Weeks</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Select Available Batch
              </label>
              {selectedCourse.batches?.length > 0 ? (
                <select
                  value={enrollingBatchId}
                  onChange={(e) => setEnrollingBatchId(e.target.value)}
                  className="w-full py-2.5 px-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:ring-2 focus:ring-brand-500"
                >
                  {selectedCourse.batches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.currentCount}/{b.maxCapacity} Seats Filled)
                    </option>
                  ))}
                </select>
              ) : (
                <p className="text-xs text-rose-500 font-semibold">No active batches available currently for this course.</p>
              )}
            </div>

            {enrollMsg && (
              <p className={`text-xs font-semibold ${enrollMsg.includes('successfully') ? 'text-emerald-600' : 'text-rose-500'}`}>
                {enrollMsg}
              </p>
            )}

            <button
              onClick={handleConfirmEnrollment}
              disabled={isEnrolling || !selectedCourse.batches?.length}
              className="w-full py-3 rounded-xl bg-[#6E1828] hover:bg-[#8B1E32] hover:bg-[#6E1828] text-white font-bold text-xs shadow-md transition disabled:opacity-50"
            >
              {isEnrolling ? 'Processing Enrollment...' : 'Confirm Enrollment'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
