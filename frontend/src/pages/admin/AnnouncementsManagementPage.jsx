import React, { useState, useEffect } from 'react';
import { announcementService } from '../../services/financialAndUtilityServices.js';
import { Table } from '../../components/common/Table.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { BellRing, Plus, Trash2, Send, AlertTriangle } from 'lucide-react';

export function AnnouncementsManagementPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    targetRole: 'ALL',
    priority: 'MEDIUM',
  });

  const loadAnnouncements = async () => {
    setLoading(true);
    try {
      const data = await announcementService.getAll();
      setAnnouncements(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await announcementService.delete(id);
      loadAnnouncements();
    } catch (e) {
      alert('Failed to delete announcement');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await announcementService.create(formData);
      setIsModalOpen(false);
      setFormData({ title: '', content: '', targetRole: 'ALL', priority: 'MEDIUM' });
      loadAnnouncements();
    } catch (e) {
      alert(e.message || 'Failed to post announcement');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getPriorityBadgeVariant = (priority) => {
    switch (priority) {
      case 'URGENT': return 'danger';
      case 'HIGH': return 'warning';
      case 'MEDIUM': return 'brand';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Academy Announcements
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Broadcast emergency alerts, timetable changes, and guest artist workshops
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} icon={Plus}>
          Broadcast Notice
        </Button>
      </div>

      <Table
        headers={['Announcement', 'Target Audience', 'Priority', 'Published Date', 'Actions']}
        isEmpty={!announcements.length && !loading}
      >
        {announcements.map((a) => (
          <tr key={a.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
            <td className="px-6 py-4 max-w-md">
              <p className="font-bold text-slate-900 dark:text-white">{a.title}</p>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">{a.content}</p>
            </td>
            <td className="px-6 py-4">
              <Badge variant="brand" size="xs">
                {a.targetRole === 'ALL' ? 'All Academy' : `${a.targetRole}s`}
              </Badge>
            </td>
            <td className="px-6 py-4">
              <Badge variant={getPriorityBadgeVariant(a.priority)} size="xs">
                {a.priority}
              </Badge>
            </td>
            <td className="px-6 py-4 text-xs text-slate-400">
              {new Date(a.publishedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
            </td>
            <td className="px-6 py-4">
              <button
                onClick={() => handleDelete(a.id)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </td>
          </tr>
        ))}
      </Table>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Broadcast Academy Announcement"
        subtitle="Dispatches notifications across portal dashboards"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Masterclass with Paris Broadway Guest Artist"
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Target Audience
              </label>
              <select
                value={formData.targetRole}
                onChange={(e) => setFormData({ ...formData, targetRole: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                <option value="ALL">Everyone (ALL)</option>
                <option value="STUDENT">Students Only</option>
                <option value="INSTRUCTOR">Instructors Only</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Priority Level
              </label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="URGENT">URGENT</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Notice Content *
            </label>
            <textarea
              rows={4}
              required
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder="Provide detailed instructions or event information..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-rose-200/50 dark:border-[#C84B5C]/20">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <Button type="submit" isLoading={isSubmitting}>
              Broadcast Notice
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
