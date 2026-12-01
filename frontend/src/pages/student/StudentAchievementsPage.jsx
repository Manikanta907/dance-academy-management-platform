import React, { useState, useEffect } from 'react';
import { achievementService } from '../../services/financialAndUtilityServices.js';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  Award,
  Star,
  FileCheck,
  Download,
  Activity,
  Trophy,
  Zap,
  Flame,
  CheckCircle2,
  Calendar,
  User,
} from 'lucide-react';
import { Badge } from '../../components/common/Badge.jsx';

export function StudentAchievementsPage() {
  const { studentId } = useAuth();
  const [achievements, setAchievements] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingCertId, setDownloadingCertId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [achData, evalData, certData] = await Promise.all([
        achievementService.getAchievements(),
        achievementService.getEvaluations(),
        achievementService.getCertificates(),
      ]);
      setAchievements(achData || []);
      setEvaluations(evalData?.evaluations || evalData || []);
      setCertificates(certData || []);
    } catch (err) {
      console.error('Failed to load student achievements:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDownloadCertificate = async (cert) => {
    setDownloadingCertId(cert.id);
    try {
      const filename = cert.certificateNumber || `Certificate-${cert.id.slice(0, 8)}`;
      await achievementService.downloadCertificateBlob(cert.id, filename);
    } catch (err) {
      console.error('Failed to download certificate:', err);
      alert('Could not download certificate PDF. Please try again.');
    } finally {
      setDownloadingCertId(null);
    }
  };

  return (
    <div className="space-y-10">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#140A0D]/95 via-[#250E15]/90 to-[#140A0D]/95 border border-[#C84B5C]/25 p-8 sm:p-10 text-white shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold uppercase tracking-wider">
            <Trophy className="w-3.5 h-3.5" />
            Milestones & Recognition
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Achievements & Certificates</h1>
          <p className="text-sm text-slate-300 max-w-lg">
            Celebrate your dance progress, review detailed instructor scorecards, and download your accredited certificates.
          </p>
        </div>
      </div>

      {/* Badges Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            Earned Badges & Honors
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            {achievements.length} Badges Unlocked
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : achievements.length === 0 ? (
          <div className="p-8 text-center bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 text-slate-500 text-sm">
            Keep attending classes and completing routines to unlock your first academy badge!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {achievements.map((item) => (
              <div
                key={item.id}
                className="p-5 rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm flex flex-col items-center text-center space-y-2 hover:shadow-md transition"
              >
                <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/25">
                  <Flame className="w-7 h-7" />
                </div>
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                  {item.title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {item.description || 'Awarded for exceptional commitment.'}
                </p>
                <span className="text-[10px] font-mono text-slate-400 mt-1">
                  {new Date(item.awardedAt || item.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Official Certificates Section */}
      <div className="space-y-4">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <FileCheck className="w-5 h-5 text-brand-400" />
          Official Course Certificates
        </h2>

        {certificates.length === 0 && !loading ? (
          <div className="p-8 text-center bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 text-slate-500 text-sm">
            Certificates are issued automatically upon achieving ≥75% attendance and completing the course curriculum.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {certificates.map((cert) => (
              <div
                key={cert.id}
                className="p-6 rounded-2xl bg-gradient-to-br from-white to-indigo-50/40 dark:from-slate-900 dark:to-indigo-950/20 border border-indigo-100 dark:border-indigo-900/50 shadow-sm flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-brand-600 dark:text-brand-300 bg-indigo-50 dark:bg-indigo-950/80 px-2.5 py-1 rounded-full border border-brand-200 dark:border-[#C84B5C]/30">
                      Accredited Certification
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      ID: {cert.certificateNumber || cert.id.slice(0, 8)}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {cert.course?.name || 'Professional Dance Graduation'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Awarded on {new Date(cert.issueDate || cert.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-indigo-100 dark:border-indigo-900/50 flex items-center justify-between">
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Verified Academy Graduate
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDownloadCertificate(cert)}
                    disabled={downloadingCertId === cert.id}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#6E1828] hover:bg-[#8B1E32] active:bg-[#56121F] text-white text-xs font-bold transition shadow-md shadow-crimson disabled:opacity-50"
                  >
                    <Download className="w-4 h-4" />
                    <span>{downloadingCertId === cert.id ? 'Downloading...' : 'Download PDF'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Instructor Evaluations & Performance Feedback */}
      <div className="space-y-4">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Star className="w-5 h-5 text-purple-500" />
          Instructor Scorecards & Evaluations
        </h2>

        {evaluations.length === 0 && !loading ? (
          <div className="p-8 text-center bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 text-slate-500 text-sm">
            Your instructors haven't submitted formal evaluations yet. They will appear here following routine assessments.
          </div>
        ) : (
          <div className="space-y-4">
            {evaluations.map((evalItem) => (
              <div
                key={evalItem.id}
                className="p-6 rounded-2xl bg-white/90 dark:bg-[#160C0F]/85 backdrop-blur-xl border border-rose-200/60 dark:border-[#C84B5C]/20 shadow-sm space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-rose-200/50 dark:border-[#C84B5C]/20 pb-3">
                  <div>
                    <h4 className="font-extrabold text-base text-slate-900 dark:text-white">
                      {evalItem.course?.name || evalItem.batch?.name || 'Class Evaluation'}
                    </h4>
                    <p className="text-xs text-slate-500">
                      Evaluated by {evalItem.instructor?.fullName || 'Master Instructor'} on{' '}
                      {new Date(evalItem.evaluatedAt || evalItem.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500">Overall Score:</span>
                    <span className="px-3 py-1 rounded-full bg-brand-50 dark:bg-[#6E1828]/40 text-brand-600 dark:text-brand-300 font-extrabold text-sm border border-brand-200 dark:border-[#C84B5C]/30">
                      {evalItem.overallScore || 90} / 100
                    </span>
                  </div>
                </div>

                {/* Score Categories */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 text-center">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Rhythm & Timing</p>
                    <p className="text-lg font-extrabold text-brand-600 dark:text-brand-300 mt-0.5">
                      {evalItem.rhythmScore || 9}/10
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 text-center">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Technique</p>
                    <p className="text-lg font-extrabold text-violet-600 dark:text-violet-400 mt-0.5">
                      {evalItem.techniqueScore || 8.5}/10
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 text-center">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Stage Expression</p>
                    <p className="text-lg font-extrabold text-pink-600 dark:text-pink-400 mt-0.5">
                      {evalItem.expressionScore || 9.5}/10
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 text-center">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Musicality</p>
                    <p className="text-lg font-extrabold text-teal-600 dark:text-teal-400 mt-0.5">
                      {evalItem.musicalityScore || 9}/10
                    </p>
                  </div>
                </div>

                {/* Instructor Remarks */}
                {evalItem.feedback && (
                  <div className="p-4 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 text-xs text-slate-700 dark:text-slate-300">
                    <span className="font-bold text-indigo-700 dark:text-brand-200">Instructor Notes: </span>
                    {evalItem.feedback}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
