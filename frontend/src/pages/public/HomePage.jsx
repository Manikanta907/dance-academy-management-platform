import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { courseService, instructorService } from '../../services/academicServices.js';
import { eventService } from '../../services/financialAndUtilityServices.js';
import {
  Activity,
  ArrowRight,
  Play,
  Award,
  Users,
  Calendar,
  CheckCircle,
  Star,
  MapPin,
  Clock,
} from 'lucide-react';
import { motion } from 'framer-motion';

export function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featuredCourses, setFeaturedCourses] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [cats, crs, ins, evs] = await Promise.all([
          courseService.getCategories(),
          courseService.getAll(),
          instructorService.getAll(),
          eventService.getAll(),
        ]);
        setCategories(cats || []);
        setFeaturedCourses(crs?.slice(0, 3) || []);
        setInstructors(ins?.slice(0, 3) || []);
        setEvents(evs?.slice(0, 2) || []);
      } catch (err) {
        console.error(err);
      }
    }
    loadData();
  }, []);

  const stats = [
    { label: 'Enrolled Dancers', value: '1,200+', icon: Users },
    { label: 'Weekly Classes', value: '45+', icon: Calendar },
    { label: 'Master Instructors', value: '18+', icon: Award },
    { label: 'National Trophies', value: '34', icon: Activity },
  ];

  const testimonials = [
    {
      name: 'Elena Rostova',
      role: 'Contemporary Soloist',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80',
      comment: 'The training intensity and faculty mentorship transformed my musicality completely. The automated timetable and performance reviews kept me laser focused.',
      rating: 5,
    },
    {
      name: 'Marcus Miller',
      role: 'Hip-Hop Battle Finalist',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      comment: 'From floorwork isolations to stage presence, the curriculum here is world standard. The student dashboard and QR check-in make academy life seamless.',
      rating: 5,
    },
    {
      name: 'Sophia Patel',
      role: 'Bollywood & Classical Dancer',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      comment: 'An electric atmosphere where traditional discipline blends with modern commercial choreography. Highly recommend for any passionate dancer.',
      rating: 5,
    },
  ];

  return (
    <div className="space-y-24 pb-20 overflow-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[88vh] flex items-center justify-center pt-8 pb-16 px-6 sm:px-8">
        {/* Background Gradients & Glow */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-gradient-to-tr from-brand-600/20 via-indigo-600/15 to-transparent blur-[120px] rounded-full" />
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800/60 text-brand-700 dark:text-brand-300 text-xs font-bold uppercase tracking-wider"
            >
              <Activity className="w-4 h-4 text-brand-500" />
              The Gold Standard in Dance Education & Management
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl sm:text-6xl xl:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]"
            >
              Unleash Your Rhythm. <br />
              <span className="bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-500 bg-clip-text text-transparent">
                Command the Stage.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl mx-auto lg:mx-0 leading-relaxed"
            >
              From street-style Hip-Hop and expressive Contemporary to Classical Ballet and Salsa. Experience masterclass training powered by smart scheduling, digital libraries, and real-time performance analytics.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2"
            >
              <Link
                to="/courses"
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-bold text-sm shadow-xl shadow-brand-500/25 hover:shadow-sm flex items-center justify-center gap-2.5 transition active:scale-95"
              >
                <span>Explore Courses</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/register"
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-white border border-slate-200 dark:border-slate-800 font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition"
              >
                <span>Join Academy</span>
              </Link>
            </motion.div>

            {/* Quick Badges */}
            <div className="pt-6 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-slate-500 font-semibold">
              <span className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500" /> Professional Faculty
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500" /> QR Instant Attendance
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500" /> Performance Badges
              </span>
            </div>
          </div>

          {/* Hero Visual 3D Floating Collage */}
          <div className="lg:col-span-5 relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white/60 dark:border-slate-800/80 group"
            >
              <img
                src="https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=1000&q=80"
                alt="Dance Performance"
                className="w-full h-[480px] object-cover group-hover:scale-105 transition duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex flex-col justify-end p-8 text-white">
                <span className="text-xs font-bold uppercase tracking-widest text-brand-400">Masterclass Highlight</span>
                <h3 className="text-xl font-bold mt-1">Contemporary Floorwork & Dynamics</h3>
                <p className="text-xs text-slate-300 mt-1">Instructor: Elena Rodriguez • Metropolitan Soloist</p>
              </div>
            </motion.div>

            {/* Floating Metric Pill */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
              className="absolute -bottom-6 -left-6 bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xl border border-slate-100 dark:border-slate-800 flex items-center gap-3.5"
            >
              <div className="p-3 bg-brand-500 text-white rounded-xl shadow-md">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase">Academy Excellence</p>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white">98.4% Retention Rate</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. STATS SECTION */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 p-8 sm:p-10 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm">
          {stats.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div key={idx} className="flex items-center gap-4">
                <div className="p-3.5 rounded-2xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400">
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    {s.value}
                  </h4>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                    {s.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. DANCE CATEGORIES */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-extrabold tracking-widest text-brand-600 dark:text-brand-400 uppercase">
            Curated Styles
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Explore Dance Categories
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            From high-energy street jams to lyrical classical traditions, find the genre that matches your pulse.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/courses?category=${cat.slug}`}
              className="group relative overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 shadow-sm hover:shadow-float hover:border-brand-400/50 transition-all duration-300"
            >
              <div className="h-36 overflow-hidden rounded-xl mb-4">
                <img
                  src={cat.image || 'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=400&q=80'}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-brand-600 transition">
                {cat.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                {cat.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. FEATURED COURSES */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold tracking-widest text-brand-600 dark:text-brand-400 uppercase">
              Academic Offerings
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
              Featured Dance Courses
            </h2>
          </div>
          <Link
            to="/courses"
            className="text-xs sm:text-sm font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1.5"
          >
            <span>View All Courses</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featuredCourses.map((course) => (
            <div
              key={course.id}
              className="flex flex-col rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-float transition overflow-hidden group"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={course.thumbnail || 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=600&q=80'}
                  alt={course.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <span className="absolute top-4 left-4 text-[10px] font-bold px-3 py-1 rounded-full bg-slate-950/70 text-white backdrop-blur-md uppercase tracking-wider">
                  {course.difficultyLevel}
                </span>
                <span className="absolute bottom-4 right-4 text-xs font-extrabold px-3 py-1 rounded-full bg-brand-600 text-white shadow-md">
                  ${Number(course.fee).toFixed(0)}
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <span className="text-[11px] font-bold text-brand-600 uppercase tracking-wider">
                    {course.category?.name}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                    {course.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                    {course.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                  <span>Duration: {course.durationWeeks} Weeks</span>
                  <span>Max: {course.capacity} Seats</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. MASTER INSTRUCTORS */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-extrabold tracking-widest text-brand-600 dark:text-brand-400 uppercase">
            World-Renowned Faculty
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Learn from the Masters
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Our faculty brings international concert solo, Broadway, and championship street experience straight to the studio.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {instructors.map((ins) => (
            <div
              key={ins.id}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 shadow-sm hover:shadow-float text-center space-y-4"
            >
              <img
                src={ins.profileImage || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80'}
                alt={ins.fullName}
                className="w-28 h-28 rounded-full object-cover mx-auto ring-4 ring-brand-100 dark:ring-brand-950 shadow-md"
              />
              <div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">{ins.fullName}</h4>
                <p className="text-xs font-semibold text-brand-600 dark:text-brand-400 mt-0.5">{ins.specialization}</p>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">
                {ins.bio}
              </p>
              <div className="pt-2 text-[11px] font-bold text-slate-400">
                {ins.experienceYears} Years Professional Experience
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. UPCOMING EVENTS */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-extrabold tracking-widest text-brand-600 dark:text-brand-400 uppercase">
              Competitions & Showcases
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
              Upcoming Events
            </h2>
          </div>
          <Link to="/events" className="text-xs font-bold text-brand-600 flex items-center gap-1">
            <span>All Events</span> <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 flex flex-col sm:flex-row gap-6 shadow-sm hover:shadow-float transition"
            >
              <img
                src={ev.image || 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=400&q=80'}
                alt={ev.title}
                className="w-full sm:w-44 h-44 rounded-2xl object-cover flex-shrink-0"
              />
              <div className="flex-1 flex flex-col justify-between space-y-2">
                <div>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-brand-50 dark:bg-brand-950 text-brand-600 uppercase">
                    {ev.eventType}
                  </span>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white mt-2">
                    {ev.title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{ev.description}</p>
                </div>
                <div className="text-[11px] text-slate-500 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-brand-500" />
                    <span>{new Date(ev.eventDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-brand-500" />
                    <span className="truncate">{ev.venue}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. STUDENT TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-extrabold tracking-widest text-brand-600 uppercase">
            Voices of the Academy
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            Student Success Stories
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, idx) => (
            <div
              key={idx}
              className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-6"
            >
              <div className="space-y-3">
                <div className="flex text-amber-400">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 italic leading-relaxed">
                  "{t.comment}"
                </p>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">{t.name}</h4>
                  <p className="text-[10px] text-slate-400">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. CTA SECTION */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="relative rounded-3xl bg-gradient-to-tr from-slate-950 to-slate-900 p-10 sm:p-16 text-center text-white overflow-hidden shadow-2xl">
          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
              Ready to Step into the Spotlight?
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              Join hundreds of dancers training daily in state-of-the-art studios. Register today or contact our admissions team for studio auditions.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                to="/register"
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-brand-500/30"
              >
                Register as Student
              </Link>
              <Link
                to="/contact"
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-white font-semibold text-sm border border-slate-700"
              >
                Contact Admissions
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
