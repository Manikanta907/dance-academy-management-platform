import React from 'react';
import { Activity, Award, ShieldCheck, Heart, Users } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 py-16 space-y-16">
      {/* Intro */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-extrabold tracking-widest text-brand-600 uppercase">
          Our Heritage & Philosophy
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Where Movement Meets Precision
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Founded in 2018, Dance Academy has evolved into a premier conservatory and digital training ecosystem, fostering artistry, athletic discipline, and global performance excellence.
        </p>
      </div>

      {/* Grid of Values */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="p-8 rounded-3xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/50 dark:border-[#C84B5C]/20 shadow-sm space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-violet-100 dark:bg-violet-950/60 text-violet-600 flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Technical Mastery</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Every genre is taught with classical biomechanics, safe joint alignment, and rhythmic articulation tailored from beginner to advanced.
          </p>
        </div>

        <div className="p-8 rounded-3xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/50 dark:border-[#C84B5C]/20 shadow-sm space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Inclusive Community</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            A welcoming sanctuary where every student finds their voice, builds lifelong friendships, and receives constructive encouragement.
          </p>
        </div>

        <div className="p-8 rounded-3xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/50 dark:border-[#C84B5C]/20 shadow-sm space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-pink-100 dark:bg-pink-950/60 text-pink-600 flex items-center justify-center">
            <Activity className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Stage & Performance</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Classroom drills translate into actual stage production. Annual showcases, battles, and professional auditions cultivate fearless performers.
          </p>
        </div>
      </div>

      {/* Facilities Showcase */}
      <div className="rounded-3xl bg-gradient-to-tr from-[#0F172A] to-slate-900 p-8 sm:p-12 text-white border border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-400">Conservatory Facilities</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Sprung Wood Floors & Acoustic Spatial Audio</h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Our 14,000 sq ft facility features 3 soundproofed studios with Harlequin sprung floors engineered to absorb knee and ankle shock, dual wall mirrors, live percussion, and broadcast-quality rehearsal cameras.
          </p>
        </div>
        <div className="rounded-2xl overflow-hidden shadow-xl border border-slate-700">
          <img
            src="https://images.unsplash.com/photo-1518834107812-67b0b7c58434?auto=format&fit=crop&w=800&q=80"
            alt="Studio Facility"
            className="w-full h-72 object-cover"
          />
        </div>
      </div>
    </div>
  );
}
