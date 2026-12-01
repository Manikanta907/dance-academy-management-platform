import React from 'react';

export function Skeleton({ className = '' }) {
  return (
    <div className={`animate-pulse bg-rose-200/50 dark:bg-[#2A151B] rounded-lg ${className}`} />
  );
}

export function Table({ headers, children, isEmpty, emptyMessage = 'No records found.' }) {
  return (
    <div className="w-full overflow-hidden rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20 bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
          <thead className="bg-rose-50/70 dark:bg-[#221015]/80 text-xs uppercase tracking-wider font-semibold text-slate-600 dark:text-rose-200/75 border-b border-rose-200/50 dark:border-[#C84B5C]/15">
            <tr>
              {headers.map((header, idx) => (
                <th key={idx} scope="col" className="px-6 py-4">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-rose-100/70 dark:divide-[#C84B5C]/10 font-medium">
            {isEmpty ? (
              <tr>
                <td colSpan={headers.length} className="px-6 py-12 text-center text-slate-400">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              children
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
