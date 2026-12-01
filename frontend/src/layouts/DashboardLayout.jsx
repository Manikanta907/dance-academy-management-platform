import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar.jsx';
import { Navbar } from '../components/layout/Navbar.jsx';

export function DashboardLayout() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-[#FBF6F7] dark:bg-[#0B0607] text-slate-800 dark:text-slate-100 flex transition-colors overflow-x-hidden">
      {/* Global Cadence Stage Backdrop Image + Atmospheric Crimson Ribbon Glow */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-15 dark:opacity-50 transition-opacity duration-500"
          style={{ backgroundImage: "url('/images/cadence-stage-backdrop.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#FBF6F7]/90 via-[#FBF6F7]/85 to-[#F8E8EC]/90 dark:from-[#0B0607]/82 dark:via-[#12080B]/78 dark:to-[#090506]/92" />
      </div>

      {/* Role-Specific Navigation Sidebar */}
      <Sidebar isMobileOpen={isMobileOpen} setIsMobileOpen={setIsMobileOpen} />

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0 lg:pl-64 transition-all duration-300">
        <Navbar setIsMobileOpen={setIsMobileOpen} />

        <main className="flex-1 p-5 sm:p-8 md:p-10 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
