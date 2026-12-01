import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { CadenceLogo } from '../common/CadenceLogo.jsx';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Crown,
  BellRing,
  FileBarChart2,
  Award,
  Video,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Layers,
  User,
} from 'lucide-react';

export function Sidebar({ isMobileOpen, setIsMobileOpen }) {
  const { user, role, logout } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const adminLinks = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Students', path: '/admin/students', icon: Users },
    { name: 'Instructors', path: '/admin/instructors', icon: GraduationCap },
    { name: 'Courses', path: '/admin/courses', icon: BookOpen },
    { name: 'Batches', path: '/admin/batches', icon: Layers },
    { name: 'Timetable', path: '/admin/timetable', icon: CalendarDays },
    { name: 'Attendance', path: '/admin/attendance', icon: CheckCircle2 },
    { name: 'Payments', path: '/admin/payments', icon: CreditCard },
    { name: 'Memberships', path: '/admin/memberships', icon: Crown },
    { name: 'Announcements', path: '/admin/announcements', icon: BellRing },
    { name: 'Reports & Analytics', path: '/admin/reports', icon: FileBarChart2 },
  ];

  const studentLinks = [
    { name: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
    { name: 'My Courses', path: '/student/courses', icon: BookOpen },
    { name: 'My Timetable', path: '/student/timetable', icon: CalendarDays },
    { name: 'Attendance', path: '/student/attendance', icon: CheckCircle2 },
    { name: 'Learning Library', path: '/student/library', icon: Video },
    { name: 'Achievements & Badges', path: '/student/achievements', icon: Award },
    { name: 'Fee Payments', path: '/student/payments', icon: CreditCard },
    { name: 'My Profile', path: '/student/profile', icon: User },
  ];

  const instructorLinks = [
    { name: 'Dashboard', path: '/instructor/dashboard', icon: LayoutDashboard },
    { name: 'My Batches', path: '/instructor/batches', icon: Layers },
    { name: 'Class Schedule', path: '/instructor/schedule', icon: CalendarDays },
    { name: 'Roll Call & Attendance', path: '/instructor/attendance', icon: CheckCircle2 },
    { name: 'Student Evaluations', path: '/instructor/evaluations', icon: Award },
    { name: 'Learning Resources', path: '/instructor/resources', icon: Video },
  ];

  let navLinks = studentLinks;
  if (role === 'ADMIN') navLinks = adminLinks;
  if (role === 'INSTRUCTOR') navLinks = instructorLinks;

  const displayName =
    user?.student?.fullName || user?.instructor?.fullName || user?.email?.split('@')[0] || 'User';
  const initials = displayName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col bg-[#0C0709]/95 backdrop-blur-2xl border-r border-[#C84B5C]/20 text-white transition-all duration-300 ${
          isCollapsed ? 'w-20' : 'w-64'
        } ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between h-20 px-4 border-b border-[#C84B5C]/15">
          <div className="overflow-hidden">
            <CadenceLogo compact={isCollapsed} lightText={true} />
            {!isCollapsed && (
              <span className="block pl-[52px] -mt-0.5 text-[9px] font-bold tracking-widest text-rose-200/60 uppercase">
                {role || 'MANAGEMENT'} PORTAL
              </span>
            )}
          </div>

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex items-center justify-center p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto px-3 py-6 space-y-1.5">
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-[#6E1828] to-[#8B1E32] text-white border border-[#C84B5C]/40 shadow-crimson'
                      : 'text-slate-300/80 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && <span className="truncate">{item.name}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* User Card & Logout */}
        <div className="p-4 border-t border-[#C84B5C]/15">
          <div className="flex items-center gap-3 mb-3 p-2.5 rounded-xl bg-[#180D11] border border-[#C84B5C]/20">
            {user?.profileImage ? (
              <img
                src={user.profileImage}
                alt={displayName}
                className="w-9 h-9 rounded-xl object-cover border border-[#C84B5C]/30 flex-shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-xl bg-[#6E1828]/60 text-rose-100 border border-[#C84B5C]/30 flex items-center justify-center font-bold text-xs uppercase tracking-wider flex-shrink-0">
                {initials}
              </div>
            )}

            {!isCollapsed && (
              <div className="overflow-hidden leading-tight">
                <p className="text-xs font-bold text-white truncate">
                  {displayName}
                </p>
                <p className="text-[10px] text-rose-200/60 truncate">{user?.email}</p>
              </div>
            )}
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-xs font-semibold text-rose-300 hover:bg-[#6E1828]/40 hover:text-white transition"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {!isCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
