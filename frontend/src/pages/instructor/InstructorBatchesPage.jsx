import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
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
  ClipboardCheck,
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
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#140A0D]/95 via-[#250E15]/90 to-[#140A0D]/95 border border-[#C84B5C]/25 p-8 sm:p-10 text-white shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6E1828]/45 text-[#F1A6B3] border border-[#C84B5C]/35 text-xs font-bold uppercase tracking-wider">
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
      <div className="flex items-center justify-between gap-4 bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl p-4 rounded-2xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search batches by name or code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C84B5C]"
          />
        </div>

        <span className="text-xs text-slate-500 font-medium">
          Showing <span className="font-bold text-brand-600 dark:text-brand-300">{filteredBatches.length}</span> batches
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
        <div className="p-12 text-center bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 space-y-4">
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
            const capacity = batch.maxCapacity || batch.capacity || 20;
            const percentage = Math.round((enrolled / capacity) * 100);
            const dateRange =
              batch.startDate && batch.endDate
                ? `${new Date(batch.startDate).toLocaleDateString()} – ${new Date(batch.endDate).toLocaleDateString()}`
                : 'Active Term';

            return (
              <div
                key={batch.id}
                className="group relative overflow-hidden rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 p-6 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-mono font-bold text-brand-600 dark:text-brand-300 bg-brand-50 dark:bg-[#6E1828]/40 px-2.5 py-0.5 rounded-full border border-brand-200 dark:border-[#C84B5C]/30">
                      {batch.batchCode}
                    </span>
                    <Badge variant={batch.status === 'ONGOING' ? 'success' : 'info'}>
                      {batch.status}
                    </Badge>
                  </div>

                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-brand-300 transition mb-1">
                    {batch.name}
                  </h3>

                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-4 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-brand-400" />
                    {batch.course?.title || batch.course?.name || 'Masterclass'}
                  </p>

                  <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-brand-400" />
                      <span>{dateRange}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-500" />
                      <span>{batch._count?.classSessions || 0} Scheduled Sessions</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-rose-500" />
                      <span>{batch.classroom?.name || 'Main Hall'} ({batch.classroom?.roomNumber || 'Studio'})</span>
                    </div>
                  </div>

                  {/* Capacity Progress Bar */}
                  <div className="mt-5 space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-600 dark:text-slate-300">Enrollment Fill</span>
                      <span className="font-bold text-brand-600 dark:text-brand-300">
                        {enrolled} / {capacity} Students ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#C84B5C] to-[#8B1E32] rounded-full"
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-rose-200/50 dark:border-[#C84B5C]/20 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => viewRoster(batch)}
                    className="py-2.5 px-3 rounded-xl bg-brand-50 dark:bg-[#6E1828]/40 hover:bg-indigo-100 text-brand-600 dark:text-brand-300 text-xs font-bold transition flex items-center justify-center gap-1.5"
                  >
                    <Users className="w-4 h-4" />
                    Roster ({enrolled})
                  </button>
                  <Link
                    to={`/instructor/attendance?batchId=${batch.id}`}
                    className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm shadow-emerald-500/20"
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    Roll Call
                  </Link>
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
                      <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-brand-600 dark:text-brand-300 flex items-center justify-center font-bold text-sm">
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
