import React, { useEffect, useState } from 'react';
import { dashboardService } from '../../services/dashboardService.js';
import { StatCard } from '../../components/common/StatCard.jsx';
import { Table } from '../../components/common/Table.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Link } from 'react-router-dom';
import {
  Users,
  GraduationCap,
  BookOpen,
  Layers,
  Calendar,
  DollarSign,
  AlertCircle,
  TrendingUp,
  ArrowRight,
  Plus,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

export function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await dashboardService.getAdminStats();
        setData(res);
      } catch (err) {
        console.error('Failed to load admin stats:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const COLORS = ['#2563EB', '#0284C7', '#0D9488', '#059669', '#D97706', '#475569', '#334155'];

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-10 w-64 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
        </div>
      </div>
    );
  }

  const { summary, charts, recent } = data || {};

  return (
    <div className="space-y-10">
      {/* Page Title & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Academy Executive Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time operations, financial metrics, and enrollment analytics
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/admin/students"
            className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 transition"
          >
            <Plus className="w-4 h-4 text-brand-600" />
            <span>Add Student</span>
          </Link>
          <Link
            to="/admin/timetable"
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 hover:from-violet-700 hover:to-indigo-700 text-white text-xs font-bold shadow-md hover:shadow-sm flex items-center gap-2 transition"
          >
            <Calendar className="w-4 h-4" />
            <span>Schedule Session</span>
          </Link>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Students"
          value={summary?.totalStudents || 0}
          icon={Users}
          color="brand"
          subtitle={`${summary?.activeStudents || 0} actively enrolled`}
        />
        <StatCard
          title="Monthly Revenue"
          value={`$${(summary?.monthlyRevenue || 0).toLocaleString()}`}
          icon={DollarSign}
          color="emerald"
          subtitle={`$${(summary?.totalRevenue || 0).toLocaleString()} all-time`}
        />
        <StatCard
          title="Active Batches"
          value={summary?.totalBatches || 0}
          icon={Layers}
          color="sky"
          subtitle={`${summary?.todayClassesCount || 0} sessions today`}
        />
        <StatCard
          title="Pending Fees"
          value={`$${(summary?.pendingTotal || 0).toLocaleString()}`}
          icon={AlertCircle}
          color="amber"
          subtitle={`${summary?.pendingPaymentsCount || 0} unpaid vouchers`}
        />
      </div>

      {/* Charts Section 1: Revenue & Enrollment Growth */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Monthly Revenue Bar Chart */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Monthly Fee Collections</h3>
              <p className="text-xs text-slate-400">Total fees collected compared to monthly budget target</p>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600">
              Live Data
            </span>
          </div>

          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.monthlyRevenue || []} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.6} />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} tickFormatter={(val) => `$${val}`} />
                <Tooltip
                  formatter={(value) => [`$${value}`, 'Amount']}
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderRadius: '12px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="revenue" fill="#2563EB" radius={[6, 6, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Enrollment Growth Line Chart */}
        <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Student Enrollment Velocity</h3>
            <p className="text-xs text-slate-400">Monthly new dancer signups</p>
          </div>

          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts?.enrollmentGrowth || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.6} />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderRadius: '12px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="students"
                  stroke="#0284C7"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#0284C7' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Section 2: Attendance & Category Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Attendance Area Chart */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Attendance Stability Rate</h3>
              <p className="text-xs text-slate-400">Weekly present vs. late check-in trend percentage</p>
            </div>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts?.attendanceStats || []} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="presentGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.6} />
                <XAxis dataKey="day" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} unit="%" domain={[70, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderRadius: '12px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                  }}
                />
                <Area type="monotone" dataKey="presentRate" stroke="#10B981" strokeWidth={2.5} fillOpacity={1} fill="url(#presentGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Distribution Donut Chart */}
        <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Dance Category Distribution</h3>
            <p className="text-xs text-slate-400">Course curriculum portfolio by style</p>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts?.categoryDistribution || []}
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {(charts?.categoryDistribution || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderRadius: '12px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Student Registrations */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Student Registrations</h3>
            <Link to="/admin/students" className="text-xs font-bold text-brand-600 hover:underline flex items-center gap-1">
              <span>View All</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <Table
            headers={['Student', 'ID', 'Status', 'Registered']}
            isEmpty={!recent?.students?.length}
          >
            {recent?.students?.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                <td className="px-6 py-4 flex items-center gap-3">
                  <img
                    src={s.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                    className="w-8 h-8 rounded-full object-cover"
                    alt={s.fullName}
                  />
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{s.fullName}</p>
                    <p className="text-[11px] text-slate-400">{s.email}</p>
                  </div>
                </td>
                <td className="px-6 py-4 font-mono text-xs">{s.studentId}</td>
                <td className="px-6 py-4">
                  <Badge variant="success" size="xs">
                    {s.accountStatus}
                  </Badge>
                </td>
                <td className="px-6 py-4 text-xs text-slate-400">
                  {new Date(s.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </Table>
        </div>

        {/* Upcoming Classes */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Upcoming Classes Today</h3>
            <Link to="/admin/timetable" className="text-xs font-bold text-brand-600 hover:underline flex items-center gap-1">
              <span>Timetable</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <Table
            headers={['Session Title', 'Instructor', 'Room', 'Timing']}
            isEmpty={!recent?.upcomingClasses?.length}
          >
            {recent?.upcomingClasses?.map((cls) => (
              <tr key={cls.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                <td className="px-6 py-4">
                  <p className="font-semibold text-slate-900 dark:text-white">{cls.title}</p>
                  <p className="text-[11px] text-brand-600 font-medium">{cls.batch?.course?.title}</p>
                </td>
                <td className="px-6 py-4 text-xs">{cls.instructor?.fullName}</td>
                <td className="px-6 py-4 text-xs">{cls.classroom?.name}</td>
                <td className="px-6 py-4 text-xs font-mono text-slate-400">
                  {new Date(cls.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </td>
              </tr>
            ))}
          </Table>
        </div>
      </div>
    </div>
  );
}
