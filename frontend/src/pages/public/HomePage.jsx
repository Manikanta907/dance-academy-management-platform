import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { courseService, instructorService } from '../../services/academicServices.js';
import { eventService } from '../../services/financialAndUtilityServices.js';
import {
  Activity,
  ArrowRight,
  Award,
  Users,
  Calendar,
  Star,
  MapPin,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const HERO_SLIDES = [
  {
    eyebrow: 'WELCOME TO CADENCE DANCE ACADEMY',
    titleLine1: 'Dance Pathway',
    highlightWord: 'Programme',
    titleLine2: 'for Students',
    tagline: 'Learn • Practice • Perform • Grow',
    description: 'A professional dance ecosystem for all skill levels.',
    ctaLabel: 'JOIN NOW',
    ctaLink: '/register',
  },
  {
    eyebrow: 'SMART STUDIO OPERATIONS',
    titleLine1: 'Master Every',
    highlightWord: 'Choreography',
    titleLine2: 'with Precision',
    tagline: 'Roll Call • Evaluations • Certifications',
    description: 'Real-time attendance tracking, 4-axis dancer scorecards, and verified certificates.',
    ctaLabel: 'EXPLORE CLASSES',
    ctaLink: '/courses',
  },
  {
    eyebrow: 'THE STAGE AWAITS',
    titleLine1: 'Command the',
    highlightWord: 'Spotlight',
    titleLine2: 'Every Season',
    tagline: 'Ballet • Contemporary • Hip-Hop • Salsa',
    description: 'Train with world-class soloists across curated studios and seasonal showcases.',
    ctaLabel: 'SIGN IN',
    ctaLink: '/login',
  },
];

export function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featuredCourses, setFeaturedCourses] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [events, setEvents] = useState([]);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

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

  const slide = HERO_SLIDES[activeSlide];

  return (
    <div className="space-y-24 pb-20 overflow-hidden">
      {/* 1. CADENCE BALLERINA STAGE HERO SECTION */}
      <section className="relative min-h-[86vh] flex items-center bg-[#090506] text-white overflow-hidden">
        {/* Full-Bleed Ballerina Stage Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-right sm:bg-center bg-no-repeat scale-[1.01]"
          style={{ backgroundImage: "url('/images/cadence-hero-ballerina.jpg')" }}
        />

        {/* Atmospheric Stage Scrims so left editorial text stays razor sharp */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#090506] via-[#0D0608]/85 sm:via-[#0D0608]/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090506] via-transparent to-[#090506]/40" />

        <div className="relative z-10 max-w-7xl w-full mx-auto px-6 sm:px-10 pt-16 pb-20">
          <div className="max-w-2xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45 }}
                className="space-y-6"
              >
                {/* Eyebrow with crimson line matching reference */}
                <div className="flex items-center gap-4">
                  <span className="text-[11px] sm:text-xs font-medium tracking-[0.22em] text-slate-200/90 uppercase">
                    {slide.eyebrow}
                  </span>
                  <span className="h-[1.5px] w-12 sm:w-16 bg-[#C84B5C]" />
                </div>

                {/* Editorial Serif Display Headline */}
                <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tight leading-[1.04] text-white">
                  {slide.titleLine1} <br />
                  <span className="text-[#C85A6C]">{slide.highlightWord}</span>{' '}
                  <span className="text-white">
                    {slide.titleLine2.split(' ')[0]}
                  </span>
                  <br />
                  <span>{slide.titleLine2.split(' ').slice(1).join(' ')}</span>
                </h1>

                {/* Subtitle */}
                <div className="space-y-1.5 pt-1">
                  <p className="text-sm sm:text-base font-medium text-slate-200 tracking-wide">
                    {slide.tagline}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-300/80 max-w-md">
                    {slide.description}
                  </p>
                </div>

                {/* Signature Burgundy Pill CTA */}
                <div className="flex flex-wrap items-center gap-4 pt-4">
                  <Link
                    to={slide.ctaLink}
                    className="inline-flex items-center gap-3 px-8 py-3.5 rounded-full bg-[#6E1828] hover:bg-[#8B1E32] border border-[#C84B5C]/40 text-white font-bold text-xs sm:text-sm tracking-wider uppercase shadow-crimson transition active:scale-95"
                  >
                    <span>{slide.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <Link
                    to="/courses"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/5 hover:bg-white/15 backdrop-blur-md border border-white/15 text-slate-200 font-semibold text-xs sm:text-sm transition"
                  >
                    <span>Explore Classes</span>
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom Carousel Indicator Dots (matching reference UI) */}
        <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5">
          {HERO_SLIDES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Hero slide ${idx + 1}`}
              onClick={() => setActiveSlide(idx)}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                activeSlide === idx
                  ? 'w-7 bg-[#E06D7E] shadow-[0_0_10px_rgba(224,109,126,0.85)]'
                  : 'w-2.5 bg-white/35 hover:bg-white/60'
              }`}
            />
          ))}
        </div>
      </section>

      {/* 2. STATS SECTION */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 -mt-10 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 p-8 sm:p-10 rounded-3xl bg-white/95 dark:bg-[#160C0F]/90 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/25 shadow-float">
          {stats.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div key={idx} className="flex items-center gap-4">
                <div className="p-3.5 rounded-2xl bg-brand-50 dark:bg-[#6E1828]/40 text-brand-600 dark:text-brand-300 border border-brand-200/50 dark:border-[#C84B5C]/25">
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                    {s.value}
                  </h4>
                  <p className="text-xs font-semibold text-slate-500 dark:text-rose-200/65 mt-0.5">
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
          <span className="text-xs font-extrabold tracking-[0.22em] text-brand-600 dark:text-brand-400 uppercase">
            Curated Styles
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white tracking-tight">
            Explore Dance Categories
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300/80">
            From high-energy street jams to lyrical classical traditions, find the genre that matches your pulse.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/courses?category=${cat.slug}`}
              className="group relative overflow-hidden rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 p-5 shadow-sm hover:shadow-float hover:border-[#C84B5C]/60 transition-all duration-300"
            >
              <div className="h-36 overflow-hidden rounded-xl mb-4">
                <img
                  src={cat.image || 'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=400&q=80'}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-brand-400 transition">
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
            <span className="text-xs font-extrabold tracking-[0.22em] text-brand-600 dark:text-brand-400 uppercase">
              Academic Offerings
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white tracking-tight mt-1">
              Featured Dance Courses
            </h2>
          </div>
          <Link
            to="/courses"
            className="text-xs sm:text-sm font-bold text-brand-600 dark:text-brand-400 hover:text-brand-300 flex items-center gap-1.5"
          >
            <span>View All Courses</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featuredCourses.map((course) => (
            <div
              key={course.id}
              className="flex flex-col rounded-3xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm hover:shadow-float transition overflow-hidden group"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={course.thumbnail || 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=600&q=80'}
                  alt={course.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <span className="absolute top-4 left-4 text-[10px] font-bold px-3 py-1 rounded-full bg-[#0B0607]/80 text-white backdrop-blur-md uppercase tracking-wider border border-white/10">
                  {course.difficultyLevel}
                </span>
                <span className="absolute bottom-4 right-4 text-xs font-extrabold px-3.5 py-1 rounded-full bg-[#6E1828] border border-[#C84B5C]/40 text-white shadow-crimson">
                  ${Number(course.fee).toFixed(0)}
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <span className="text-[11px] font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider">
                    {course.category?.name}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                    {course.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                    {course.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-rose-100/70 dark:border-[#C84B5C]/15 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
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
          <span className="text-xs font-extrabold tracking-[0.22em] text-brand-600 dark:text-brand-400 uppercase">
            World-Renowned Faculty
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white tracking-tight">
            Learn from the Masters
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300/80">
            Our faculty brings international concert solo, Broadway, and championship street experience straight to the studio.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {instructors.map((ins) => (
            <div
              key={ins.id}
              className="rounded-3xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 p-6 shadow-sm hover:shadow-float text-center space-y-4 transition"
            >
              <img
                src={ins.profileImage || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80'}
                alt={ins.fullName}
                className="w-28 h-28 rounded-full object-cover mx-auto ring-4 ring-brand-200/70 dark:ring-[#8B1E32]/60 shadow-md"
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
            <span className="text-xs font-extrabold tracking-[0.22em] text-brand-600 dark:text-brand-400 uppercase">
              Competitions & Showcases
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight mt-1">
              Upcoming Events
            </h2>
          </div>
          <Link to="/events" className="text-xs font-bold text-brand-600 dark:text-brand-400 flex items-center gap-1">
            <span>All Events</span> <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="rounded-3xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 p-6 flex flex-col sm:flex-row gap-6 shadow-sm hover:shadow-float transition"
            >
              <img
                src={ev.image || 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=400&q=80'}
                alt={ev.title}
                className="w-full sm:w-44 h-44 rounded-2xl object-cover flex-shrink-0"
              />
              <div className="flex-1 flex flex-col justify-between space-y-2">
                <div>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-brand-50 dark:bg-[#6E1828]/40 text-brand-600 dark:text-brand-300 uppercase">
                    {ev.eventType}
                  </span>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white mt-2">
                    {ev.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{ev.description}</p>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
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
          <span className="text-xs font-extrabold tracking-[0.22em] text-brand-600 dark:text-brand-400 uppercase">
            Voices of the Academy
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            Student Success Stories
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, idx) => (
            <div
              key={idx}
              className="p-8 rounded-3xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm flex flex-col justify-between space-y-6"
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

              <div className="flex items-center gap-3 pt-4 border-t border-rose-100 dark:border-[#C84B5C]/15">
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
        <div
          className="relative rounded-3xl bg-[#11080A] border border-[#C84B5C]/30 p-10 sm:p-16 text-center text-white overflow-hidden shadow-2xl bg-cover bg-center"
          style={{ backgroundImage: "url('/images/cadence-stage-backdrop.jpg')" }}
        >
          <div className="absolute inset-0 bg-[#0B0607]/65" />
          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <h2 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight">
              Ready to Step into the <span className="text-[#E06D7E]">Spotlight?</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              Join hundreds of dancers training daily in state-of-the-art studios. Register today or contact our admissions team for studio auditions.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                to="/register"
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#6E1828] hover:bg-[#8B1E32] border border-[#C84B5C]/40 text-white font-bold text-xs uppercase tracking-wider shadow-crimson transition"
              >
                Register as Student →
              </Link>
              <Link
                to="/contact"
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md text-white font-semibold text-xs uppercase tracking-wider border border-white/20 transition"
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
