import React, { useState, useEffect } from 'react';
import { resourceService } from '../../services/financialAndUtilityServices.js';
import { courseService } from '../../services/academicServices.js';
import {
  Video,
  FileText,
  PlayCircle,
  ExternalLink,
  BookOpen,
  Activity,
  Filter,
  Search,
  Download,
  FolderOpen,
} from 'lucide-react';

export function StudentLibraryPage() {
  const [resources, setResources] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resData, coursesData] = await Promise.all([
        resourceService.getAll(),
        courseService.getAll(),
      ]);
      setResources(resData || []);
      setCourses(coursesData?.courses || coursesData || []);
    } catch (err) {
      console.error('Failed to load library resources:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredResources = resources.filter((res) => {
    const matchesCourse = selectedCourse === 'ALL' || res.courseId === selectedCourse;
    const matchesSearch =
      res.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      res.description?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCourse && matchesSearch;
  });

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#140A0D]/95 via-[#250E15]/90 to-[#140A0D]/95 border border-[#C84B5C]/25 p-8 sm:p-10 text-white shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 text-xs font-bold uppercase tracking-wider">
            <Activity className="w-3.5 h-3.5" />
            Digital Dance Vault
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Learning Resources & Video Library</h1>
          <p className="text-sm text-slate-300 max-w-lg">
            Master your routines at home with official choreography breakdowns, warm-up drills, and downloadable step guides.
          </p>
        </div>
      </div>

      {/* Video Modal Player (if active video is selected) */}
      {activeVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-4xl bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-800">
            <div className="flex items-center justify-between p-4 border-b border-slate-800 text-white">
              <h3 className="font-bold text-base line-clamp-1">{activeVideo.title}</h3>
              <button
                onClick={() => setActiveVideo(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                ✕
              </button>
            </div>
            <div className="aspect-video bg-black flex items-center justify-center">
              {activeVideo.url.includes('youtube.com') || activeVideo.url.includes('youtu.be') ? (
                <iframe
                  className="w-full h-full"
                  src={
                    activeVideo.url.includes('watch?v=')
                      ? activeVideo.url.replace('watch?v=', 'embed/')
                      : activeVideo.url
                  }
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video controls className="w-full h-full" src={activeVideo.url}>
                  Your browser does not support the video tag.
                </video>
              )}
            </div>
            <div className="p-4 bg-slate-900/90 text-sm text-slate-300">
              <p>{activeVideo.description || 'Practice this routine step by step.'}</p>
            </div>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl p-4 rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search exercises, titles..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C84B5C]"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="w-full sm:w-auto px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C84B5C]"
          >
            <option value="ALL">All Enrolled Courses</option>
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
            <div key={i} className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filteredResources.length === 0 ? (
        <div className="p-12 text-center bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 space-y-4">
          <FolderOpen className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No learning resources found</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            Your instructors haven't uploaded video tutorials or notes for this selection yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.map((res) => {
            const isVideo = res.type === 'VIDEO';

            return (
              <div
                key={res.id}
                className="group relative overflow-hidden rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Thumbnail / Header */}
                  <div className="relative h-44 bg-gradient-to-tr from-slate-900 to-indigo-950 flex items-center justify-center overflow-hidden">
                    {res.thumbnailUrl ? (
                      <img
                        src={res.thumbnailUrl}
                        alt={res.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                    ) : (
                      <div className="text-center text-white/80 p-4">
                        {isVideo ? (
                          <Video className="w-12 h-12 text-brand-300 mx-auto mb-2 opacity-80" />
                        ) : (
                          <FileText className="w-12 h-12 text-teal-400 mx-auto mb-2 opacity-80" />
                        )}
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          {res.course?.name || 'Dance Masterclass'}
                        </span>
                      </div>
                    )}

                    {isVideo && (
                      <button
                        onClick={() => setActiveVideo(res)}
                        className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-indigo-600/90 text-white flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-[#8B1E32] transition active:scale-95"
                      >
                        <PlayCircle className="w-8 h-8" />
                      </button>
                    )}

                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-black/60 backdrop-blur-md text-white border border-white/10">
                      {res.type}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 space-y-2">
                    <h3 className="font-extrabold text-base text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-brand-300 transition line-clamp-1">
                      {res.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {res.description || 'Choreography drill, tempo breakdowns, and technique coaching.'}
                    </p>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="p-5 pt-0">
                  {isVideo ? (
                    <button
                      onClick={() => setActiveVideo(res)}
                      className="w-full py-2.5 px-4 rounded-xl bg-brand-50 dark:bg-[#6E1828]/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-brand-600 dark:text-brand-300 text-xs font-bold transition flex items-center justify-center gap-2"
                    >
                      <PlayCircle className="w-4 h-4" />
                      Watch Choreography Video
                    </button>
                  ) : (
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-4 rounded-xl bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/60 text-teal-600 dark:text-teal-400 text-xs font-bold transition flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Open Resource File
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
