import React from 'react';

export function Badge({ children, variant = 'default', size = 'sm', className = '' }) {
  const variants = {
    default: 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200 border-slate-200 dark:border-white/10',
    brand: 'bg-brand-50 text-brand-700 dark:bg-[#6E1828]/40 dark:text-brand-200 border-brand-200 dark:border-[#C84B5C]/30',
    success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60',
    warning: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800/60',
    danger: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800/60',
    info: 'bg-brand-50 text-brand-700 dark:bg-[#6E1828]/35 dark:text-brand-200 border-brand-200 dark:border-[#C84B5C]/30',
  };

  const sizes = {
    xs: 'text-[10px] px-2 py-0.5 font-medium',
    sm: 'text-xs px-2.5 py-1 font-semibold',
    md: 'text-sm px-3 py-1.5 font-semibold',
  };

  return (
    <span className={`inline-flex items-center rounded-full border ${variants[variant] || variants.default} ${sizes[size]} ${className}`}>
      {children}
    </span>
  );
}

export function Card({ children, className = '', hoverLift = false, ...props }) {
  return (
    <div
      className={`bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm transition-all duration-300 ${
        hoverLift ? 'hover:-translate-y-1 hover:shadow-float hover:border-[#C84B5C]/45' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
