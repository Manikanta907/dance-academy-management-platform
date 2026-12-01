import React, { useState, useEffect } from 'react';
import { eventService } from '../../services/financialAndUtilityServices.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Users, Ticket, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';

export function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registeringId, setRegisteringId] = useState(null);
  const [msg, setMsg] = useState({});
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    async function loadEvents() {
      try {
        const data = await eventService.getAll();
        setEvents(data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadEvents();
  }, []);

  const handleRegister = async (eventId) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setRegisteringId(eventId);
    try {
      await eventService.register(eventId, user?.student?.id);
      confetti({ particleCount: 70, spread: 60 });
      setMsg({ [eventId]: 'Successfully registered for this event!' });
    } catch (err) {
      setMsg({ [eventId]: err.message || 'Registration failed.' });
    } finally {
      setRegisteringId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs font-extrabold tracking-widest text-brand-600 uppercase">
          Live Showcases & Tournaments
        </span>
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Academy Events & Competitions
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Step on stage, battle under the spotlights, or attend exclusive weekend masterclasses led by world champions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {events.map((ev) => (
          <div
            key={ev.id}
            className="rounded-3xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/50 dark:border-[#C84B5C]/20 shadow-sm hover:shadow-float transition overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="relative h-60 overflow-hidden">
                <img
                  src={ev.image || 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80'}
                  alt={ev.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-4 left-4 text-[10px] font-bold px-3 py-1 rounded-full bg-slate-950/70 text-white backdrop-blur-md uppercase tracking-wider">
                  {ev.eventType}
                </span>
                <span className="absolute bottom-4 right-4 text-xs font-extrabold px-3.5 py-1.5 rounded-full bg-brand-600 text-white shadow-md">
                  {Number(ev.fee) > 0 ? `$${Number(ev.fee).toFixed(0)}` : 'FREE'}
                </span>
              </div>

              <div className="p-6 space-y-4">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">{ev.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{ev.description}</p>

                <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-rose-200/50 dark:border-[#C84B5C]/20">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-brand-500" />
                    <span>{new Date(ev.eventDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-brand-500" />
                    <span>{ev.venue}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-brand-500" />
                    <span>Capacity: {ev.capacity} Attendees</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 pt-0 space-y-2">
              {msg[ev.id] && (
                <p className={`text-xs font-semibold ${msg[ev.id].includes('Successfully') ? 'text-emerald-600' : 'text-rose-500'}`}>
                  {msg[ev.id]}
                </p>
              )}
              <button
                onClick={() => handleRegister(ev.id)}
                disabled={registeringId === ev.id}
                className="w-full py-3 rounded-xl bg-[#6E1828] hover:bg-[#8B1E32] hover:bg-[#6E1828] text-white font-bold text-xs shadow-md transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Ticket className="w-4 h-4" />
                <span>{registeringId === ev.id ? 'Registering...' : 'Register for Event'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
