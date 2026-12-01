import React, { useEffect, useState } from 'react';
import { instructorService } from '../../services/academicServices.js';
import { GraduationCap, Award, BookOpen } from 'lucide-react';

export function InstructorsPage() {
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await instructorService.getAll();
        setInstructors(data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs font-extrabold tracking-widest text-brand-600 uppercase">
          Faculty Profiles
        </span>
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Master Choreographers & Mentors
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Our distinguished faculty brings international stage accolades, pedagogy certifications, and deep industry connections.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {instructors.map((ins) => (
          <div
            key={ins.id}
            className="rounded-3xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/50 dark:border-[#C84B5C]/20 p-8 shadow-sm hover:shadow-float text-center space-y-4"
          >
            <img
              src={ins.profileImage || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80'}
              alt={ins.fullName}
              className="w-32 h-32 rounded-full object-cover mx-auto ring-4 ring-brand-100 dark:ring-brand-950 shadow-md"
            />
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{ins.fullName}</h3>
              <p className="text-xs font-bold text-brand-600 mt-1">{ins.specialization}</p>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {ins.bio}
            </p>
            <div className="pt-3 border-t border-rose-200/50 dark:border-[#C84B5C]/20 flex justify-center gap-6 text-xs text-slate-400 font-semibold">
              <span>{ins.experienceYears} Years Exp</span>
              <span>{ins._count?.courses || 0} Courses</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
