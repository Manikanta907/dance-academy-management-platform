import React, { useState, useEffect } from 'react';
import { membershipService } from '../../services/financialAndUtilityServices.js';
import { studentService } from '../../services/academicServices.js';
import { Table } from '../../components/common/Table.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { Crown, Plus, Check, Calendar, Users } from 'lucide-react';

export function MembershipsManagementPage() {
  const [plans, setPlans] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [planForm, setPlanForm] = useState({
    name: '',
    durationMonths: 1,
    price: 149,
    benefits: '',
  });

  const [assignForm, setAssignForm] = useState({
    studentId: '',
    planId: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [pl, mem, stu] = await Promise.all([
        membershipService.getPlans(),
        membershipService.getMyMemberships(),
        studentService.getAll({ limit: 100 }),
      ]);
      setPlans(pl || []);
      setMemberships(mem || []);
      setStudents(stu.data || []);
      if (stu.data?.length) setAssignForm((prev) => ({ ...prev, studentId: stu.data[0].id }));
      if (pl?.length) setAssignForm((prev) => ({ ...prev, planId: pl[0].id }));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreatePlan = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await membershipService.createPlan(planForm);
      setIsPlanModalOpen(false);
      loadData();
    } catch (err) {
      alert(err.message || 'Failed to create plan');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAssignMembership = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await membershipService.assign(assignForm);
      setIsAssignModalOpen(false);
      loadData();
    } catch (err) {
      alert(err.message || 'Failed to assign membership');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Membership Passes & Plans
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage unlimited studio passes, benefits, and student recurring subscriptions
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" onClick={() => setIsPlanModalOpen(true)} icon={Plus}>
            New Plan
          </Button>
          <Button onClick={() => setIsAssignModalOpen(true)} icon={Crown}>
            Assign Pass
          </Button>
        </div>
      </div>

      {/* Plans Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className="rounded-3xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/50 dark:border-[#C84B5C]/20 p-8 shadow-sm flex flex-col justify-between space-y-6 relative overflow-hidden"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-950 text-brand-600 uppercase tracking-wider">
                  {plan.durationMonths} Month{plan.durationMonths > 1 ? 's' : ''}
                </span>
                <Crown className="w-5 h-5 text-amber-500" />
              </div>

              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">{plan.name}</h3>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                    ${Number(plan.price).toFixed(0)}
                  </span>
                  <span className="text-xs text-slate-400">/ pass</span>
                </div>
              </div>

              <div className="pt-4 border-t border-rose-200/50 dark:border-[#C84B5C]/20 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {plan.benefits}
              </div>
            </div>

            <div className="text-xs text-slate-400 flex items-center justify-between pt-2">
              <span>Active Subscribers:</span>
              <span className="font-bold text-brand-600">{plan._count?.memberships || 0}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Active Subscriptions Table */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          Active Student Membership Subscriptions
        </h3>

        <Table
          headers={['Student', 'Plan Name', 'Start Date', 'Expiry Date', 'Status']}
          isEmpty={!memberships.length && !loading}
        >
          {memberships.map((m) => (
            <tr key={m.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
              <td className="px-6 py-4">
                <p className="font-bold text-slate-900 dark:text-white">{m.student?.fullName}</p>
                <p className="text-[11px] text-slate-400 font-mono">{m.student?.studentId}</p>
              </td>
              <td className="px-6 py-4 text-xs font-semibold text-brand-600">{m.plan?.name}</td>
              <td className="px-6 py-4 text-xs text-slate-500">{new Date(m.startDate).toLocaleDateString()}</td>
              <td className="px-6 py-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
                {new Date(m.endDate).toLocaleDateString()}
              </td>
              <td className="px-6 py-4">
                <Badge variant={m.status === 'ACTIVE' ? 'success' : 'default'} size="xs">
                  {m.status}
                </Badge>
              </td>
            </tr>
          ))}
        </Table>
      </div>

      {/* Create Plan Modal */}
      <Modal
        isOpen={isPlanModalOpen}
        onClose={() => setIsPlanModalOpen(false)}
        title="Create Membership Plan"
        subtitle="Define recurring studio access tier"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreatePlan} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Plan Name *
            </label>
            <input
              type="text"
              required
              value={planForm.name}
              onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
              placeholder="e.g. Platinum Unlimited Pass"
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Duration (Months) *
              </label>
              <input
                type="number"
                min="1"
                required
                value={planForm.durationMonths}
                onChange={(e) => setPlanForm({ ...planForm, durationMonths: parseInt(e.target.value, 10) || 1 })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Price ($) *
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={planForm.price}
                onChange={(e) => setPlanForm({ ...planForm, price: parseFloat(e.target.value) || 0 })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Pass Benefits Description *
            </label>
            <textarea
              rows={3}
              required
              value={planForm.benefits}
              onChange={(e) => setPlanForm({ ...planForm, benefits: e.target.value })}
              placeholder="Unlimited off-peak studio access, workshop discount..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-rose-200/50 dark:border-[#C84B5C]/20">
            <button
              type="button"
              onClick={() => setIsPlanModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <Button type="submit" isLoading={isSubmitting}>
              Save Plan
            </Button>
          </div>
        </form>
      </Modal>

      {/* Assign Modal */}
      <Modal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        title="Assign Membership Pass"
        subtitle="Link a student account to an active membership plan"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAssignMembership} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Student *
            </label>
            <select
              required
              value={assignForm.studentId}
              onChange={(e) => setAssignForm({ ...assignForm, studentId: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.fullName} ({s.studentId})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Membership Plan *
            </label>
            <select
              required
              value={assignForm.planId}
              onChange={(e) => setAssignForm({ ...assignForm, planId: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
            >
              {plans.map((p) => (
                <option key={p.id} value={p.id}>{p.name} (${Number(p.price).toFixed(0)})</option>
              ))}
            </select>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-rose-200/50 dark:border-[#C84B5C]/20">
            <button
              type="button"
              onClick={() => setIsAssignModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <Button type="submit" isLoading={isSubmitting}>
              Activate Pass
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
