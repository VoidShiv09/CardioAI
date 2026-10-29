import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Activity, Heart, Calendar, Trash2, ArrowRight, 
  AlertCircle, Shield, CheckCircle, BarChart2, PlusCircle, 
  Upload, FileText, LogIn, Lock, Sparkles, Stethoscope, ChevronRight
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function Dashboard() {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [clearedNotice, setClearedNotice] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('cardioai_history');
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to parse assessment history', e);
    }
  }, []);

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to delete your entire assessment history? This action cannot be undone.')) {
      localStorage.removeItem('cardioai_history');
      setHistory([]);
      setClearedNotice(true);
      setTimeout(() => setClearedNotice(false), 4000);
    }
  };

  const handleDeleteItem = (index) => {
    const updated = history.filter((_, i) => i !== index);
    setHistory(updated);
    localStorage.setItem('cardioai_history', JSON.stringify(updated));
  };

  const getRiskBadge = (category) => {
    switch (category) {
      case 'Low':
        return <span className="badge bg-emerald-100 text-emerald-800 border border-emerald-200">Low Risk</span>;
      case 'Moderate':
        return <span className="badge bg-amber-100 text-amber-800 border border-amber-200">Moderate Risk</span>;
      case 'High':
        return <span className="badge bg-rose-100 text-rose-800 border border-rose-200">High Risk</span>;
      case 'Very High':
        return <span className="badge bg-red-100 text-red-900 font-bold border border-red-300">Very High Risk</span>;
      default:
        return <span className="badge bg-slate-100 text-slate-800 border border-slate-200">{category || 'Assessed'}</span>;
    }
  };

  const userDisplayName = user
    ? (user.phone ? `Phone: ${user.phone}` : user.email ? user.email.split('@')[0] : 'User')
    : null;

  // Real statistics derived purely from actual application data (no fictional/fabricated metrics)
  const totalAssessments = history.length;
  const latestAssessment = history.length > 0 ? history[0] : null;
  const lowRiskCount = history.filter(h => h.risk_category === 'Low').length;

  return (
    <div className="min-h-screen bg-slate-50 py-8 sm:py-10 px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* ════════════════════════════════════════════════════════════════════
            DASHBOARD OVERVIEW HEADER
        ════════════════════════════════════════════════════════════════════ */}
        <div className="card-3d bg-gradient-to-r from-navy-950 via-navy-900 to-teal-950 p-6 sm:p-8 text-white relative overflow-hidden border-teal-500/20">
          {/* Subtle Ambient Glow */}
          <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="badge bg-teal-500/20 text-teal-300 border border-teal-500/30 font-bold">
                Overview &amp; Workspace
              </span>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
                {userDisplayName ? `Welcome back, ${userDisplayName}` : 'CardioAI Health Overview'}
              </h1>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                Review your cardiovascular measurements, manage uploaded medical test reports, explore ECG findings, and launch new educational assessments.
              </p>
            </div>

            <div className="flex-shrink-0">
              <Link 
                to="/assessment" 
                className="btn-primary text-sm py-3 px-6 shadow-3d-hover hover:scale-105"
              >
                <PlusCircle className="w-4 h-4 mr-1.5" />
                New Assessment
              </Link>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
            3 PRIMARY FEATURE CARDS (Requirement 5)
        ════════════════════════════════════════════════════════════════════ */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-500">
              Primary Analysis Tools
            </h2>
            <span className="text-xs text-slate-400">Select an assessment mode</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            
            {/* Card 1 — Health Assessment */}
            <div className="card-3d p-6 flex flex-col justify-between border-teal-200/80 bg-gradient-to-br from-white via-white to-teal-50/40 group">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center shadow-3d-sm group-hover:scale-110 transition-transform">
                  <Heart className="w-6 h-6 text-teal-700" />
                </div>
                <div className="space-y-1.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-teal-700 block">
                    Manual Data Entry
                  </span>
                  <h3 className="text-lg font-black text-navy-950 group-hover:text-teal-700 transition-colors">
                    Health Assessment
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Review the heart-health information you provide and explore relevant risk factors.
                  </p>
                </div>
              </div>

              <div className="pt-5 mt-4 border-t border-slate-100">
                <Link
                  to="/assessment"
                  className="w-full btn-primary justify-center text-xs py-2.5 font-bold"
                >
                  Start Assessment
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                </Link>
              </div>
            </div>

            {/* Card 2 — Medical Report Reader */}
            <div className="card-3d p-6 flex flex-col justify-between border-royal-200/80 bg-gradient-to-br from-white via-white to-royal-50/40 group">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-royal-100 text-royal-700 flex items-center justify-center shadow-3d-sm group-hover:scale-110 transition-transform">
                  <Upload className="w-6 h-6 text-royal-700" />
                </div>
                <div className="space-y-1.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-royal-700 block">
                    Multi-Document OCR
                  </span>
                  <h3 className="text-lg font-black text-navy-950 group-hover:text-royal-700 transition-colors">
                    Medical Report Reader
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Upload medical documents and automatically extract supported health measurements.
                  </p>
                </div>
              </div>

              <div className="pt-5 mt-4 border-t border-slate-100">
                <Link
                  to="/reports"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-royal-600 to-royal-700 hover:from-royal-700 hover:to-royal-800 text-white font-bold rounded-xl text-xs shadow-md transition-all hover:-translate-y-0.5"
                >
                  Upload Reports
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                </Link>
              </div>
            </div>

            {/* Card 3 — ECG Report Analysis */}
            <div className="card-3d p-6 flex flex-col justify-between border-violet-200/80 bg-gradient-to-br from-white via-white to-violet-50/40 group">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center shadow-3d-sm group-hover:scale-110 transition-transform">
                  <Activity className="w-6 h-6 text-violet-700" />
                </div>
                <div className="space-y-1.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-violet-700 block">
                    Waveform &amp; Printed Interpretation
                  </span>
                  <h3 className="text-lg font-black text-navy-950 group-hover:text-violet-700 transition-colors">
                    ECG Report Analysis
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Extract available ECG measurements and review supported ECG analysis from an uploaded ECG.
                  </p>
                </div>
              </div>

              <div className="pt-5 mt-4 border-t border-slate-100">
                <Link
                  to="/ecg"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-violet-700 hover:from-violet-700 hover:to-violet-800 text-white font-bold rounded-xl text-xs shadow-md transition-all hover:-translate-y-0.5"
                >
                  Analyze ECG
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                </Link>
              </div>
            </div>

          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
            ACTUAL USER SUMMARY STATISTICS (Requirement 5: Calculated from actual data)
        ════════════════════════════════════════════════════════════════════ */}
        {totalAssessments > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-3d-sm space-y-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Assessments</span>
              <p className="text-2xl font-black text-navy-950">{totalAssessments}</p>
              <p className="text-[10px] text-slate-500">Logged on this device</p>
            </div>
            <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-3d-sm space-y-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Latest Category</span>
              <p className="text-base font-bold text-navy-950 truncate">{latestAssessment?.risk_category || '—'}</p>
              <p className="text-[10px] text-slate-500">Most recent evaluation</p>
            </div>
            <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-3d-sm space-y-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Desirable Range</span>
              <p className="text-2xl font-black text-emerald-600">{lowRiskCount}</p>
              <p className="text-[10px] text-slate-500">In low risk category</p>
            </div>
            <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-3d-sm space-y-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Storage Status</span>
              <p className="text-sm font-bold text-teal-700">100% On-Device</p>
              <p className="text-[10px] text-slate-500">Private session storage</p>
            </div>
          </div>
        )}

        {clearedNotice && (
          <div className="p-4 bg-teal-50 border border-teal-200 text-teal-800 rounded-xl text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-teal-600" />
            Your local assessment history has been cleared successfully.
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            ASSESSMENT HISTORY & RECORD VIEWER
        ════════════════════════════════════════════════════════════════════ */}
        <div className="bg-white rounded-2xl shadow-3d border border-slate-200/80 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-navy-950 flex items-center gap-2">
                <FileText className="w-5 h-5 text-teal-600" />
                Assessment History
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Saved locally on this device in your browser's private local storage.
              </p>
            </div>
            {history.length > 0 && (
              <button
                onClick={handleClearHistory}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 self-start sm:self-auto border border-rose-200/60"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear History
              </button>
            )}
          </div>

          {/* Useful Empty State (Requirement 5) */}
          {history.length === 0 ? (
            <div className="text-center py-12 px-4 space-y-4">
              <div className="w-16 h-16 bg-gradient-to-br from-teal-50 to-emerald-50 text-teal-700 rounded-2xl flex items-center justify-center mx-auto border border-teal-200/60 shadow-3d-sm">
                <Heart className="w-8 h-8 text-teal-600" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-navy-950">No Assessments Recorded Yet</h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                  Take your first educational heart health assessment or upload your medical report to view personalized estimates and risk factor insights here.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link to="/assessment" className="btn-primary py-2.5 px-5 text-xs">
                  Enter Health Information
                </Link>
                <Link to="/reports" className="btn-secondary py-2.5 px-5 text-xs">
                  Upload Medical Reports
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200/80">
                    <tr>
                      <th className="py-3 px-3.5">Date</th>
                      <th className="py-3 px-3.5">Assessment Type</th>
                      <th className="py-3 px-3.5">Risk Category</th>
                      <th className="py-3 px-3.5">Statistical Score</th>
                      <th className="py-3 px-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {history.map((item, idx) => {
                      const dateStr = item.date ? new Date(item.date).toLocaleDateString(undefined, {
                        year: 'numeric', month: 'short', day: 'numeric'
                      }) : 'Recent';
                      const isDoc = item.assessment_type === 'document_upload' || item.extracted_data;

                      return (
                        <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-3 px-3.5 text-slate-600 font-mono">
                            {dateStr}
                          </td>
                          <td className="py-3 px-3.5">
                            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700">
                              {isDoc ? 'Medical Document Ingestion' : 'Manual Entry'}
                            </span>
                          </td>
                          <td className="py-3 px-3.5">
                            {getRiskBadge(item.risk_category)}
                          </td>
                          <td className="py-3 px-3.5 font-bold text-navy-950 font-mono">
                            {item.probability_positive !== undefined && item.probability_positive !== null
                              ? `${Math.round(item.probability_positive * 100)}%`
                              : 'Calculated'}
                          </td>
                          <td className="py-3 px-3.5 text-right space-x-2">
                            <Link
                              to="/results"
                              state={{ 
                                result: item, 
                                inputs: item.inputs, 
                                user_inputs: item.user_inputs,
                                extracted_data: item.extracted_data,
                                assessment_type: item.assessment_type,
                                ecg_evidence_available: item.ecg_evidence_available,
                                ecg_analysis_status: item.ecg_analysis_status
                              }}
                              className="text-xs font-bold text-teal-700 hover:text-teal-900 inline-flex items-center gap-1"
                            >
                              <span>Assessment Results</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </Link>
                            <button
                              onClick={() => handleDeleteItem(idx)}
                              className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition-colors"
                              title="Delete this record"
                            >
                              <Trash2 className="w-3.5 h-3.5 inline" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl text-[11px] text-slate-500 border border-slate-200">
                <p>
                  <strong>Note on Longitudinal Tracking:</strong> Variations between model calculations across different dates reflect different entered parameters. They do not substitute for formal clinical observation. Consult a physician for diagnostic advice.
                </p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
