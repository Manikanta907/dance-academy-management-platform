import React, { useEffect, useState } from 'react';
import { scheduleService } from '../../services/scheduleAndAttendanceServices.js';
import { Calendar, Clock, MapPin, User, Activity } from 'lucide-react';

export function SchedulePage() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSessions() {
      try {
        const data = await scheduleService.getAll();
        setSessions(data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadSessions();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs font-extrabold tracking-widest text-brand-600 uppercase">
          Studio Timetable
        </span>
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Weekly Masterclass Schedule
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Plan your week with daily schedule breakdowns across our grand mirror halls, lofts, and rhythm chambers.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <Calendar className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="text-base font-semibold">No scheduled sessions found for the current period.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sessions.map((session) => (
            <div
              key={session.id}
              className="rounded-3xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/50 dark:border-[#C84B5C]/20 p-6 shadow-sm hover:shadow-float transition space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-950 text-brand-600 uppercase">
                  {session.batch?.course?.title || 'Masterclass'}
                </span>
                <span className="text-xs font-bold text-slate-400">
                  {new Date(session.startTime).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  {session.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Batch: {session.batch?.name}
                </p>
              </div>

              <div className="pt-3 border-t border-rose-200/50 dark:border-[#C84B5C]/20 space-y-2 text-xs text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-brand-500" />
                  <span>
                    {new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                    {new Date(session.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-brand-500" />
                  <span>Instructor: {session.instructor?.fullName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-brand-500" />
                  <span>{session.classroom?.name} ({session.classroom?.roomNumber})</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
