import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { Footer } from '../components/layout/Footer.jsx';
import { CadenceLogo } from '../components/common/CadenceLogo.jsx';
import { Menu, X, Sun, Moon, ArrowRight } from 'lucide-react';

export function PublicLayout() {
  const { user, isAuthenticated } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About Us', path: '/about' },
    { name: 'Classes', path: '/courses' },
    { name: 'Schedule', path: '/schedule' },
    { name: 'Events', path: '/events' },
    { name: 'Contact Us', path: '/contact' },
  ];

  const getPortalLink = () => {
    if (!user) return '/login';
    if (user.role === 'ADMIN') return '/admin/dashboard';
    if (user.role === 'INSTRUCTOR') return '/instructor/dashboard';
    return '/student/dashboard';
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-[#FBF6F7] dark:bg-[#0B0607] text-slate-800 dark:text-slate-100 transition-colors">
      {/* Persistent Global Cadence Stage Backdrop */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20 dark:opacity-60 transition-opacity duration-500"
          style={{ backgroundImage: "url('/images/cadence-stage-backdrop.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FBF6F7]/82 via-[#FBF6F7]/78 to-[#FBF6F7]/92 dark:from-[#0B0607]/68 dark:via-[#11080A]/65 dark:to-[#090506]/88" />
      </div>

      {/* Public Top Navbar matching Cadence Design */}
      <header className="sticky top-0 z-40 bg-[#120A0C]/90 dark:bg-[#0D0708]/85 backdrop-blur-xl border-b border-[#C84B5C]/15 text-white transition-colors">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-4">
          {/* Left: Cadence Brand + Divider */}
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center">
              <CadenceLogo lightText={true} />
            </Link>
            <div className="hidden lg:block h-8 w-px bg-white/15" />
          </div>

          {/* Center Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-7 lg:gap-9">
            {navLinks.map((link) => {
              const active = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative py-2 text-sm font-medium tracking-wide transition-colors ${
                    active
                      ? 'text-[#E68A97]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {link.name}
                  {active && (
                    <span className="absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-[#C84B5C] shadow-[0_0_8px_rgba(200,75,92,0.8)]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Stage Dark Mode'}
              className="p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-rose-300" />}
            </button>

            {isAuthenticated ? (
              <Link
                to={getPortalLink()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#6E1828] hover:bg-[#8B1E32] border border-[#C84B5C]/30 text-white font-bold text-xs tracking-wider uppercase shadow-crimson transition active:scale-95"
              >
                <span>Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <div className="hidden sm:flex items-center gap-3">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-full text-xs font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#6E1828] hover:bg-[#8B1E32] border border-[#C84B5C]/35 text-white font-bold text-xs tracking-wider uppercase shadow-crimson transition active:scale-95"
                >
                  <span>Join Now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-200 md:hidden hover:bg-white/10"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#C84B5C]/20 bg-[#120A0C]/95 backdrop-blur-xl px-6 py-4 space-y-2.5">
            {navLinks.map((link) => {
              const active = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block py-2 text-sm font-semibold ${
                    active ? 'text-[#E68A97]' : 'text-slate-200 hover:text-white'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
            {!isAuthenticated && (
              <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center text-xs font-semibold rounded-full border border-white/20 text-white"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center text-xs font-bold uppercase tracking-wider rounded-full bg-[#6E1828] text-white shadow-crimson"
                >
                  Join Now →
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Main Page Body */}
      <main className="relative z-10 flex-1">
        <Outlet />
      </main>

      {/* Public Footer */}
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}
