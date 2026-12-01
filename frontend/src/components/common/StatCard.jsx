import React from 'react';
import { motion } from 'framer-motion';

export function StatCard({ title, value, change, isPositive, icon: Icon, color = 'brand', variant, subtitle }) {
  const effectiveColor = color || (variant === 'secondary' ? 'sky' : variant === 'success' ? 'emerald' : variant === 'warning' ? 'amber' : 'brand');

  const iconBgs = {
    brand: 'bg-gradient-to-br from-[#8B1E32] to-[#6E1828] text-white shadow-crimson',
    primary: 'bg-gradient-to-br from-[#8B1E32] to-[#6E1828] text-white shadow-crimson',
    emerald: 'bg-emerald-600 text-white',
    amber: 'bg-amber-500 text-white',
    sky: 'bg-[#C84B5C] text-white',
    rose: 'bg-rose-600 text-white',
  };

  return (
    <motion.div
      whileHover={{ y: -2, transition: { duration: 0.15 } }}
      className="relative overflow-hidden rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 p-5 shadow-sm hover:shadow-float transition-all"
    >
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-rose-200/70">
          {title}
        </p>
        <div className={`p-2.5 rounded-xl shadow-sm ${iconBgs[effectiveColor] || iconBgs.brand}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        <h4 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {value}
        </h4>
        {change && (
          <span
            className={`text-xs font-bold px-2 py-0.5 rounded-full flex items-center ${
              isPositive
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                : 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
            }`}
          >
            {isPositive ? '↑' : '↓'} {change}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
