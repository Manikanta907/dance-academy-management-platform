import React from 'react';
import { Loader2 } from 'lucide-react';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  className = '',
  icon: Icon,
  ...props
}) {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] select-none';

  const variants = {
    primary: 'bg-gradient-to-r from-[#8B1E32] via-[#6E1828] to-[#9E243B] hover:from-[#9E243B] hover:via-[#8B1E32] hover:to-[#6E1828] text-white shadow-crimson hover:shadow-sm focus:ring-brand-500 border border-[#C84B5C]/30',
    secondary: 'bg-white dark:bg-[#1B0F13] text-slate-800 dark:text-slate-100 hover:bg-rose-50 dark:hover:bg-[#27141B] border border-rose-200/70 dark:border-[#C84B5C]/25 shadow-sm focus:ring-brand-400',
    outline: 'bg-transparent border border-[#C84B5C]/45 text-brand-600 dark:text-brand-300 hover:bg-brand-50/50 dark:hover:bg-[#6E1828]/30 focus:ring-brand-500',
    danger: 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm hover:shadow-rose-500/20 focus:ring-rose-500',
    ghost: 'bg-transparent hover:bg-rose-50 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 focus:ring-brand-400',
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2.5 gap-2',
    lg: 'text-base px-6 py-3.5 gap-2.5 font-semibold',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : Icon ? (
        <Icon className="w-4 h-4 flex-shrink-0" />
      ) : null}
      {children}
    </button>
  );
}
