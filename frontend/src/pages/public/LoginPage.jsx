import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { CadenceLogo } from '../../components/common/CadenceLogo.jsx';
import { Mail, Lock, ArrowRight, ShieldCheck, Eye, EyeOff } from 'lucide-react';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const user = await login({ email, password });
      if (user.role === 'ADMIN') navigate('/admin/dashboard');
      else if (user.role === 'INSTRUCTOR') navigate('/instructor/dashboard');
      else navigate('/student/dashboard');
    } catch (err) {
      setErrorMsg(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center py-12 px-6 sm:px-8">
      <div className="w-full max-w-md space-y-8">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-3">
            <CadenceLogo compact={true} />
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
            Sign in to <span className="text-[#E06D7E]">Cadence</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-300/80">
            Enter your credentials to access your personalized studio portal
          </p>
        </div>

        {/* Demo Fast Logins */}
        <div className="p-4 rounded-2xl bg-brand-50/80 dark:bg-[#190D11]/90 backdrop-blur-xl border border-brand-200/70 dark:border-[#C84B5C]/30 space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-brand-500" /> Demo Quick Logins (Click to autofill)
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleDemoFill('neela@gmail.com', 'neelaadmin@1234')}
              className="py-1.5 px-2 rounded-xl bg-white dark:bg-[#231218] text-[11px] font-bold text-slate-700 dark:text-slate-200 shadow-sm border border-rose-200/60 dark:border-[#C84B5C]/25 hover:border-[#C84B5C] transition"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => handleDemoFill('babi@gmail.com', 'babi@1234')}
              className="py-1.5 px-2 rounded-xl bg-white dark:bg-[#231218] text-[11px] font-bold text-slate-700 dark:text-slate-200 shadow-sm border border-rose-200/60 dark:border-[#C84B5C]/25 hover:border-[#C84B5C] transition"
            >
              Instructor
            </button>
            <button
              type="button"
              onClick={() => handleDemoFill('student.aria@gmail.com', 'Password@123')}
              className="py-1.5 px-2 rounded-xl bg-white dark:bg-[#231218] text-[11px] font-bold text-slate-700 dark:text-slate-200 shadow-sm border border-rose-200/60 dark:border-[#C84B5C]/25 hover:border-[#C84B5C] transition"
            >
              Student
            </button>
          </div>
        </div>

        {/* Form Card */}
        <div className="rounded-3xl bg-white/95 dark:bg-[#160C0F]/90 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/25 p-8 shadow-float space-y-6">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 text-xs font-semibold text-rose-600 dark:text-rose-400">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@danceacademy.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-[#6E1828] hover:bg-[#8B1E32] border border-[#C84B5C]/40 text-white font-bold text-xs sm:text-sm tracking-wider uppercase shadow-crimson transition active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-center text-xs text-slate-500">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-brand-600 hover:underline">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
