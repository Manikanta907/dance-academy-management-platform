import React, { useState, useEffect } from 'react';
import { batchService } from '../../services/academicServices.js';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  Layers,
  Users,
  Calendar,
  Clock,
  MapPin,
  Search,
  Eye,
  Mail,
  Phone,
  Activity,
  BookOpen,
} from 'lucide-react';
import { Badge } from '../../components/common/Badge.jsx';
import { Modal } from '../../components/common/Modal.jsx';

export function InstructorBatchesPage() {
  const { instructorId } = useAuth();
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [batchDetails, setBatchDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchBatches = async () => {
    setLoading(true);
    try {
      const data = await batchService.getAll(instructorId ? { instructorId } : {});
      setBatches(data || []);
    } catch (err) {
      console.error('Failed to load instructor batches:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, [instructorId]);

  const viewRoster = async (batch) => {
    setSelectedBatch(batch);
    setLoadingDetails(true);
    try {
      const details = await batchService.getById(batch.id);
      setBatchDetails(details);
    } catch (err) {
      console.error('Failed to load batch roster:', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const filteredBatches = batches.filter((b) => {
    const term = searchTerm.toLowerCase();
    return (
      b.name?.toLowerCase().includes(term) ||
      b.batchCode?.toLowerCase().includes(term) ||
      b.course?.title?.toLowerCase().includes(term) ||
      b.course?.name?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 to-slate-800 p-8 sm:p-10 text-white shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold uppercase tracking-wider">
            <Activity className="w-3.5 h-3.5" />
            Class Management
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Assigned Dance Batches</h1>
          <p className="text-sm text-slate-300 max-w-lg">
            Review your studio groups, inspect enrolled dancer rosters, and track batch capacity.
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search batches by name or code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <span className="text-xs text-slate-500 font-medium">
          Showing <span className="font-bold text-indigo-600 dark:text-indigo-400">{filteredBatches.length}</span> batches
        </span>
      </div>

      {/* Batches Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filteredBatches.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 space-y-4">
          <Layers className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No batches assigned</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            You do not currently have any active dance batches assigned to your instructor profile.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBatches.map((batch) => {
            const enrolled = batch._count?.enrollments || 0;
            const capacity = batch.capacity || 20;
            const percentage = Math.round((enrolled / capacity) * 100);

            return (
              <div
                key={batch.id}
                className="group relative overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800">
                      {batch.batchCode}
                    </span>
                    <Badge variant={batch.status === 'ONGOING' ? 'success' : 'info'}>
                      {batch.status}
                    </Badge>
                  </div>

                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition mb-1">
                    {batch.name}
                  </h3>

                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-4 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                    {batch.course?.title || batch.course?.name || 'Masterclass'}
                  </p>

                  <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-indigo-500" />
                      <span>{batch.scheduleDays?.join(', ') || 'Weekly Rehearsals'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-500" />
                      <span>{batch.startTime} - {batch.endTime}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-rose-500" />
                      <span>{batch.classroom?.name || 'Main Hall'} ({batch.classroom?.location || 'Floor 1'})</span>
                    </div>
                  </div>

                  {/* Capacity Progress Bar */}
                  <div className="mt-5 space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-600 dark:text-slate-300">Enrollment Fill</span>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">
                        {enrolled} / {capacity} Students ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-violet-600 rounded-full"
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => viewRoster(batch)}
                    className="w-full py-2.5 px-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 text-indigo-600 dark:text-indigo-400 text-xs font-bold transition flex items-center justify-center gap-2"
                  >
                    <Users className="w-4 h-4" />
                    View Student Roster ({enrolled})
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Student Roster Modal */}
      <Modal
        isOpen={!!selectedBatch}
        onClose={() => {
          setSelectedBatch(null);
          setBatchDetails(null);
        }}
        title={`Roster — ${selectedBatch?.name || 'Dance Batch'}`}
      >
        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
          {loadingDetails ? (
            <div className="p-8 text-center space-y-3">
              <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-slate-400">Loading student roster...</p>
            </div>
          ) : batchDetails?.enrollments?.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-sm">
              No students enrolled in this batch yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {batchDetails?.enrollments?.map((item) => {
                const s = item.student;
                return (
                  <div key={item.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-sm">
                        {s?.fullName?.charAt(0) || 'D'}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                          {s?.fullName}
                        </h4>
                        <p className="text-xs text-slate-400 font-mono">
                          {s?.studentId} • Enrolled {new Date(item.enrolledAt || item.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="text-right space-y-1">
                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        {s?.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="w-3.5 h-3.5 text-slate-400" />
                            {s.phone}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          {s?.email}
                        </span>
                      </div>
                      <Badge variant={item.status === 'ACTIVE' ? 'success' : 'neutral'}>
                        {item.status}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
