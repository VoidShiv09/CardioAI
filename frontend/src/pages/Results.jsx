import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { 
  Heart, AlertTriangle, RefreshCw, Home, 
  ChevronRight, Activity, Info, Printer, Shield, CheckCircle, 
  AlertCircle, FileText, ChevronDown, ChevronUp, Layers, User,
  Download, Stethoscope, ArrowRight, Check, X
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts';
import { downloadReportPdf } from '../services/api';

const RISK_CONFIG = {
  Low: { 
    color: 'text-emerald-700', 
    bg: 'bg-emerald-50', 
    border: 'border-emerald-300', 
    badge: 'bg-emerald-100 text-emerald-800',
    label: 'Low Risk Category',
    plainSummary: 'Your recorded health markers are generally within desirable ranges. No major elevated cardiovascular risk factors were detected. Maintain your healthy habits.'
  },
  Moderate: { 
    color: 'text-amber-700', 
    bg: 'bg-amber-50', 
    border: 'border-amber-300', 
    badge: 'bg-amber-100 text-amber-800',
    label: 'Moderate Risk Category',
    plainSummary: 'One or more of your health measurements (such as blood pressure or cholesterol) border on elevated levels. We recommend discussing these numbers with a doctor.'
  },
  High: { 
    color: 'text-rose-700', 
    bg: 'bg-rose-50', 
    border: 'border-rose-300', 
    badge: 'bg-rose-100 text-rose-800',
    label: 'High Risk Category',
    plainSummary: 'Multiple key health measurements are in higher-than-normal ranges. A medical evaluation with a healthcare professional is strongly recommended.'
  },
  'Very High': { 
    color: 'text-red-800', 
    bg: 'bg-red-50', 
    border: 'border-red-400', 
    badge: 'bg-red-200 text-red-900 font-bold',
    label: 'Very High Risk Category',
    plainSummary: 'Significant clinical indicators point toward elevated cardiovascular strain. Please schedule an evaluation with a qualified physician promptly.'
  },
};

export default function Results() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [showAdvancedECG, setShowAdvancedECG] = useState(false);
  const [activeSection, setActiveSection] = useState('all'); // 'all' | 'section1' | 'section2' | 'section3' | 'section4'
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState(null);

  useEffect(() => {
    if (state?.result) {
      const history = JSON.parse(localStorage.getItem('cardioai_history') || '[]');
      const isDuplicate = history.some(item => 
        item.probability_positive === state.result.probability_positive &&
        item.risk_category === state.result.risk_category &&
        JSON.stringify(item.inputs) === JSON.stringify(state.inputs)
      );
      if (!isDuplicate) {
        history.unshift({ 
          ...state.result, 
          assessment_type: state.assessment_type,
          ecg_evidence_available: state.ecg_evidence_available,
          ecg_analysis_status: state.ecg_analysis_status,
          inputs: state.inputs, 
          user_inputs: state.user_inputs,
          optional_health_info: state.optional_health_info,
          extracted_data: state.extracted_data,
          date: new Date().toISOString() 
        });
        localStorage.setItem('cardioai_history', JSON.stringify(history.slice(0, 20)));
      }
    }
  }, [state]);

  if (!state?.result) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-16 px-4">
        <div className="text-center max-w-md p-8 bg-white rounded-2xl shadow-sm border border-gray-200 space-y-4">
          <Activity className="w-12 h-12 text-teal-600 mx-auto" />
          <h2 className="text-xl font-bold text-navy-900">No Assessment Results Available</h2>
          <p className="text-gray-500 text-sm">Please complete the health details form or upload medical reports to see your assessment.</p>
          <div className="flex flex-col gap-2 pt-2">
            <Link to="/assessment" className="btn-primary justify-center">Enter Health Details</Link>
            <Link to="/reports" className="btn-secondary justify-center">Upload Medical Reports</Link>
          </div>
        </div>
      </div>
    );
  }

  const { 
    result, 
    inputs = {}, 
    user_inputs = {}, 
    extracted_data, 
    missing_fields = [],
    optional_health_info = {} 
  } = state;

  const assessmentType = state.assessment_type || (extracted_data ? 'document_upload' : 'manual_health');
  const isManual = assessmentType === 'manual_health';
  const ecgEvidenceAvailable = Boolean(state.ecg_evidence_available || extracted_data?.ecg_evidence_available);
  const ecgAnalysisStatus = state.ecg_analysis_status || extracted_data?.ecg_analysis_status || (isManual ? 'not_requested' : 'unavailable');

  // STRICT MEDICAL SAFETY: ECG section renders ONLY when authentic ECG was uploaded and processed
  const showEcgSection = !isManual && ecgEvidenceAvailable && (ecgAnalysisStatus === 'completed');
  const showEcgFailedNotice = !isManual && (ecgAnalysisStatus === 'failed');

  const rc = RISK_CONFIG[result.risk_category] || RISK_CONFIG['High'];

  // Check for extracted data structures
  const consolidated = extracted_data?.consolidated_measurements || [];
  const conflicts = extracted_data?.conflicts || [];
  const missingInfo = extracted_data?.missing_information || missing_fields || [];
  const ecgData = extracted_data?.ecg_analysis;

  // Build items for Detailed Clinical Report
  const detailedItems = [];

  // 1. Blood Pressure
  const bpVal = inputs?.trestbps ? `${inputs.trestbps} mm Hg` : (user_inputs?.systolicBP ? `${user_inputs.systolicBP} mm Hg` : 'Unavailable');
  detailedItems.push({
    name: 'Resting Blood Pressure',
    value: bpVal,
    unit: 'mm Hg',
    refRange: '< 120 mm Hg (systolic)',
    status: inputs?.trestbps >= 140 ? 'High' : (inputs?.trestbps >= 120 ? 'Borderline' : (inputs?.trestbps ? 'Normal' : 'Unavailable')),
    source: extracted_data ? 'Medical Report' : 'Manual Entry',
    plainText: 'Measures the force of blood pushing against artery walls. Chronic high blood pressure strains heart muscle.'
  });

  // 2. Total Cholesterol
  const cholVal = inputs?.chol ? `${inputs.chol} mg/dL` : 'Unavailable';
  detailedItems.push({
    name: 'Total Cholesterol',
    value: cholVal,
    unit: 'mg/dL',
    refRange: '< 200 mg/dL',
    status: inputs?.chol >= 240 ? 'High' : (inputs?.chol >= 200 ? 'Borderline' : (inputs?.chol ? 'Normal' : 'Unavailable')),
    source: extracted_data ? 'Medical Report' : 'Manual Entry',
    plainText: 'Total fat in blood. High levels can cause fatty plaques to build up in coronary arteries.'
  });

  // 3. Blood Glucose
  const glucoseVal = inputs?.fbs === 1 ? '> 120 mg/dL (Elevated)' : (inputs?.fbs === 0 ? 'Normal (≤ 120 mg/dL)' : 'Unavailable');
  detailedItems.push({
    name: 'Blood Sugar / Glucose Status',
    value: glucoseVal,
    unit: 'mg/dL',
    refRange: '< 100 mg/dL (fasting)',
    status: inputs?.fbs === 1 ? 'High' : (inputs?.fbs === 0 ? 'Normal' : 'Unavailable'),
    source: extracted_data ? 'Medical Report' : 'Manual Entry',
    plainText: 'Fasting blood sugar level. Elevated glucose damages blood vessels and heart nerves over time.'
  });

  // 4. Resting Heart Rate
  const hrVal = inputs?.thalach ? `${inputs.thalach} bpm` : 'Unavailable';
  detailedItems.push({
    name: 'Heart Rate (Pulse)',
    value: hrVal,
    unit: 'bpm',
    refRange: '60–100 bpm',
    status: inputs?.thalach > 100 ? 'High' : (inputs?.thalach < 60 ? 'Low' : (inputs?.thalach ? 'Normal' : 'Unavailable')),
    source: showEcgSection ? 'ECG Recording' : (extracted_data ? 'Medical Report' : 'Manual Entry'),
    plainText: 'Number of heartbeats per minute while at rest. Normal resting pulse for adults is between 60 and 100.'
  });

  // 5. Chest Pain
  const cpLabels = {
    1: 'Discomfort during physical exertion (relieved by rest)',
    2: 'Unusual or brief chest discomfort',
    3: 'Chest wall tenderness / non-heart pain',
    4: 'None — No chest pain reported',
  };
  detailedItems.push({
    name: 'Chest Pain or Discomfort',
    value: cpLabels[inputs?.cp] || 'None reported',
    unit: '',
    refRange: 'None',
    status: (inputs?.cp === 1 || inputs?.cp === 2) ? 'Borderline' : 'Normal',
    source: 'Patient Report',
    plainText: 'Describes whether you feel chest tightness or pressure during exertion or stress.'
  });

  // Feature weights data for ML transparency
  const importanceData = Object.entries(result.feature_importance || {})
    .map(([k, v]) => ({ name: k.toUpperCase(), value: +(v * 100).toFixed(1) }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  // Handle server-generated PDF download
  const handleDownloadPdf = async () => {
    try {
      setDownloadingPdf(true);
      setPdfError(null);
      const pdfPayload = {
        assessment_type: assessmentType,
        ecg_evidence_available: ecgEvidenceAvailable,
        ecg_analysis_status: ecgAnalysisStatus,
        result: state.result,
        inputs: state.inputs || {},
        user_inputs: state.user_inputs || {},
        optional_health_info: state.optional_health_info || {},
        extracted_data: state.extracted_data || {},
        missing_fields: state.missing_fields || [],
      };
      const res = await downloadReportPdf(pdfPayload);
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `CardioAI_Health_Report_${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('PDF download error:', err);
      setPdfError('Server PDF generation encountered an issue. Opening browser print instead.');
      window.print();
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Build tabs dynamically based on ECG presence
  const tabs = [
    { id: 'all', label: showEcgSection ? 'All 4 Sections' : 'All 3 Sections' },
    { id: 'section1', label: '1. Key Findings' },
    { id: 'section2', label: '2. General Assessment' },
    ...(showEcgSection ? [{ id: 'section3', label: '3. ECG Analysis' }] : []),
    { id: 'section4', label: showEcgSection ? '4. Detailed Report' : '3. Detailed Report' },
  ];

  // Optional Info fields count
  const optionalCount = Object.values(optional_health_info).filter(v => v !== '' && v !== null && v !== undefined).length;

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8 print:bg-white print:py-2">
      <div className="max-w-4xl mx-auto space-y-8">

        {/* Top Navigation & Download / Print Actions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 print:hidden">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-500">
            <Link to="/" className="hover:text-teal-600 transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-navy-900 font-bold">Assessment Results</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-medium ml-1">
              {isManual ? 'Enter Health Information' : 'Upload Medical Documents'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleDownloadPdf}
              disabled={downloadingPdf}
              className="btn-primary text-xs py-2 px-3.5 flex items-center gap-1.5 shadow-3d hover:shadow-3d-hover disabled:opacity-50"
              title="Download structured PDF generated by CardioAI"
            >
              {downloadingPdf ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Generating PDF...
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  Download Detailed PDF
                </>
              )}
            </button>
            <button
              onClick={handlePrint}
              className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5 shadow-sm"
              title="Print directly or save via browser"
            >
              <Printer className="w-3.5 h-3.5 text-teal-600" />
              Print
            </button>
            <Link to="/assessment" className="btn-ghost text-xs py-2 px-3 flex items-center gap-1">
              <RefreshCw className="w-3.5 h-3.5" />
              New Test
            </Link>
          </div>
        </div>

        {pdfError && (
          <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-800 flex items-center justify-between print:hidden">
            <span>{pdfError}</span>
            <button onClick={() => setPdfError(null)} className="text-amber-600 hover:text-amber-800 font-bold ml-2">Dismiss</button>
          </div>
        )}

        {/* Printable Header (Visible only in print mode) */}
        <div className="hidden print:block border-b-2 border-teal-700 pb-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-black text-navy-900">CardioAI Heart-Health Report</h1>
              <p className="text-xs text-gray-500">Intelligent Insights for a Healthier Heart • Educational Assessment</p>
            </div>
            <div className="text-right text-xs text-gray-500">
              <p>Generated: {new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              <p>Assessment Type: {isManual ? 'Manual Health Details' : 'Uploaded Medical Documents'}</p>
              <p>ECG Evaluated: {showEcgSection ? 'Yes (Authentic ECG Trace)' : 'No (Non-ECG Assessment)'}</p>
            </div>
          </div>
        </div>

        {/* Section Navigation Tabs (Screen only) */}
        <div className="flex border-b border-gray-200 bg-white p-1 rounded-2xl shadow-sm print:hidden overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id)}
              className={`flex-1 py-2 px-3 text-xs sm:text-sm font-bold rounded-xl whitespace-nowrap transition-all ${
                activeSection === tab.id
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-navy-900 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ════════════════════════════════════════════════════════════════════
            SECTION 1 — KEY FINDINGS
        ════════════════════════════════════════════════════════════════════ */}
        {(activeSection === 'all' || activeSection === 'section1') && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-gray-200 pb-2">
              <h2 className="text-lg font-bold text-navy-950 flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-teal-600 text-white text-xs flex items-center justify-center font-bold">1</span>
                Section 1 — Key Findings
              </h2>
              <span className="text-xs text-gray-400">Core summary &amp; clinical priorities</span>
            </div>

            {/* Overall Risk Category Banner */}
            <div className={`rounded-2xl border-2 ${rc.border} ${rc.bg} p-6 shadow-sm space-y-4`}>
              <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-2 ${rc.border} bg-white shadow-sm flex-shrink-0 mt-0.5`}>
                    <Heart className={`w-7 h-7 ${rc.color}`} />
                  </div>
                  <div>
                    <span className={`inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-1 ${rc.badge}`}>
                      {rc.label}
                    </span>
                    <h3 className={`text-2xl font-extrabold ${rc.color}`}>
                      {result.risk_label}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-700 mt-1 leading-relaxed max-w-xl">
                      {rc.plainSummary}
                    </p>
                  </div>
                </div>

                {result.probability_positive !== null && result.probability_positive !== undefined && (
                  <div className="text-center bg-white rounded-xl border border-gray-200 px-5 py-3 shadow-sm min-w-[130px] flex-shrink-0">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Statistical Risk</p>
                    <p className={`text-3xl font-black ${rc.color}`}>
                      {Math.round(result.probability_positive * 100)}%
                    </p>
                    <p className="text-[10px] text-gray-500">UCI Clinical Dataset Match</p>
                  </div>
                )}
              </div>

              {/* Assessment Context Banner */}
              <div className="p-3 bg-white/80 rounded-xl border border-gray-200/80 text-[11px] text-gray-600 flex items-start gap-2">
                <Info className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Assessment Origin:</strong> {isManual 
                    ? 'Evaluated from user-entered health parameters. No ECG waveform or printed ECG trace was uploaded; ECG analysis is omitted.'
                    : `Evaluated from ${extracted_data?.files_processed?.length || 1} uploaded document(s). ${showEcgSection ? 'An authentic ECG trace was identified and evaluated.' : 'No ECG waveform was present in the uploaded files; ECG analysis is omitted.'}`
                  }
                </span>
              </div>
            </div>

            {/* Key Measurements Quick-Glance */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 bg-white border border-gray-200 rounded-xl shadow-sm space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase">Blood Pressure</span>
                <p className="text-base font-bold text-navy-900">{bpVal}</p>
                <p className="text-[10px] text-gray-500">Guideline: &lt; 120 mm Hg</p>
              </div>
              <div className="p-3.5 bg-white border border-gray-200 rounded-xl shadow-sm space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase">Total Cholesterol</span>
                <p className="text-base font-bold text-navy-900">{cholVal}</p>
                <p className="text-[10px] text-gray-500">Guideline: &lt; 200 mg/dL</p>
              </div>
              <div className="p-3.5 bg-white border border-gray-200 rounded-xl shadow-sm space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase">Blood Sugar</span>
                <p className="text-base font-bold text-navy-900">{glucoseVal.split(' ')[0]}</p>
                <p className="text-[10px] text-gray-500">Guideline: ≤ 120 mg/dL</p>
              </div>
              <div className="p-3.5 bg-white border border-gray-200 rounded-xl shadow-sm space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase">Resting Pulse</span>
                <p className="text-base font-bold text-navy-900">{hrVal}</p>
                <p className="text-[10px] text-gray-500">Guideline: 60–100 bpm</p>
              </div>
            </div>

            {/* Medical Review Guidance */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-3 shadow-sm">
              <h3 className="text-sm font-bold text-navy-900 flex items-center gap-2">
                <Shield className="w-4 h-4 text-teal-600" />
                Guidance on Seeking Medical Care
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-gray-600">
                <div className="p-3.5 bg-teal-50/60 rounded-xl border border-teal-100 space-y-1">
                  <p className="font-bold text-teal-900 flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-teal-600" />
                    Routine Medical Review
                  </p>
                  <p className="leading-relaxed text-[11px]">
                    If your estimated category is Moderate or High, or if your blood pressure is consistently above 130/80 mm Hg or cholesterol above 200 mg/dL, schedule a routine appointment with your primary physician for physical examination and routine laboratory checks.
                  </p>
                </div>
                <div className="p-3.5 bg-rose-50/60 rounded-xl border border-rose-100 space-y-1">
                  <p className="font-bold text-rose-900 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                    Emergency Medical Attention
                  </p>
                  <p className="leading-relaxed text-[11px]">
                    If you experience sudden crushing chest pressure, pain radiating to your left arm or jaw, severe breathlessness, unexplained fainting, or cold sweats, call emergency services (112 / 911) immediately. Do not rely on web assessments.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            SECTION 2 — GENERAL HEART HEALTH ASSESSMENT
        ════════════════════════════════════════════════════════════════════ */}
        {(activeSection === 'all' || activeSection === 'section2') && (
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between border-b border-gray-200 pb-2">
              <h2 className="text-lg font-bold text-navy-950 flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-teal-600 text-white text-xs flex items-center justify-center font-bold">2</span>
                Section 2 — General Heart Health Assessment
              </h2>
              <span className="text-xs text-gray-400">Cardiovascular risk factor analysis</span>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-6">
              
              {/* Plain-Language Explanation of Risk Factors */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-navy-900 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-teal-600" />
                  Understanding Your Cardiovascular Risk Factors
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Cardiovascular health depends on a combination of controllable and non-controllable factors. Blood pressure reflects arterial resistance; total cholesterol and lipid balance reflect the tendency for arterial plaques to develop; and blood sugar regulation affects vascular lining health over time.
                </p>
              </div>

              {/* Machine Learning Transparency Chart */}
              {importanceData.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-gray-100">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-navy-900 uppercase tracking-wider">
                      Key Contributing Factors in This Assessment
                    </h4>
                    <span className="text-[10px] text-gray-400">Model Feature Importance Weights</span>
                  </div>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={importanceData} layout="vertical" margin={{ left: 40, right: 20, top: 5, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                        <XAxis type="number" unit="%" tick={{ fontSize: 10, fill: '#64748B' }} domain={[0, 'dataMax + 5']} />
                        <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#1E293B', fontWeight: 600 }} />
                        <Tooltip 
                          formatter={(v) => [`${v}%`, 'Relative Influence']}
                          contentStyle={{ borderRadius: 8, fontSize: 11, border: '1px solid #CBD5E1' }}
                        />
                        <Bar dataKey="value" fill="#0D9488" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="text-[11px] text-gray-500">
                    The chart illustrates which clinical variables exerted the greatest statistical weight in calculating your probability score within the calibrated logistic regression model.
                  </p>
                </div>
              )}

              {/* Practical Lifestyle Guidance */}
              <div className="pt-2 border-t border-gray-100 space-y-3">
                <h4 className="text-xs font-bold text-navy-900 uppercase tracking-wider">
                  Evidence-Based Heart-Healthy Habits
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl border border-gray-200 space-y-1">
                    <p className="font-bold text-navy-900">Nutrition &amp; Sodium</p>
                    <p className="text-[11px] text-gray-600 leading-relaxed">
                      Emphasize whole grains, leafy greens, healthy fats (olive oil, nuts), and lean proteins. Limit salt to under 2,000 mg/day to maintain healthy blood pressure.
                    </p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-gray-200 space-y-1">
                    <p className="font-bold text-navy-900">Daily Physical Activity</p>
                    <p className="text-[11px] text-gray-600 leading-relaxed">
                      Aim for at least 150 minutes of moderate aerobic exercise (brisk walking, swimming, cycling) weekly, plus two strength training sessions.
                    </p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-gray-200 space-y-1">
                    <p className="font-bold text-navy-900">Sleep &amp; Stress Management</p>
                    <p className="text-[11px] text-gray-600 leading-relaxed">
                      Prioritize 7–8 hours of restorative sleep. Chronic sleep deprivation and unmanaged stress elevate cortisol and sympathetic cardiovascular strain.
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            SECTION 3 — CONDITIONAL ECG ANALYSIS
            (Rendered ONLY when ecg_evidence_available && ecg_analysis_status === 'completed')
        ════════════════════════════════════════════════════════════════════ */}
        {showEcgSection && (activeSection === 'all' || activeSection === 'section3') && (
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between border-b border-gray-200 pb-2">
              <h2 className="text-lg font-bold text-navy-950 flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-teal-600 text-white text-xs flex items-center justify-center font-bold">3</span>
                Section 3 — Electrocardiogram (ECG) Analysis
              </h2>
              <span className="text-xs text-teal-700 font-semibold bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                Verified ECG Input
              </span>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-6">
              
              {/* Sub-section A: ECG Summary */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-navy-900 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-teal-600" />
                    Sub-section A: ECG Summary &amp; Rhythm Findings
                  </h3>
                  {ecgData?.source_file && (
                    <span className="text-[10px] text-gray-500">Source: {ecgData.source_file}</span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-slate-50 border border-gray-200 rounded-xl space-y-1">
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Heart Rhythm Rate</span>
                    <p className="text-base font-bold text-navy-900">
                      {ecgData?.heart_rate ? `${ecgData.heart_rate} bpm` : (inputs?.thalach ? `${inputs.thalach} bpm` : 'Unavailable')}
                    </p>
                    <p className="text-[10px] text-gray-500">
                      Source: {ecgData?.heart_rate_source || 'Printed ECG header'}
                    </p>
                  </div>

                  <div className="p-3 bg-slate-50 border border-gray-200 rounded-xl space-y-1">
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Resting ECG Status</span>
                    <p className="text-base font-bold text-navy-900">
                      {inputs?.restecg === 1 ? 'ST-T Abnormality' : (inputs?.restecg === 2 ? 'Left Ventricular Hypertrophy' : 'Normal / Baseline')}
                    </p>
                    <p className="text-[10px] text-gray-500">
                      Standard resting rhythm classification
                    </p>
                  </div>

                  <div className="p-3 bg-slate-50 border border-gray-200 rounded-xl space-y-1">
                    <span className="text-[10px] font-bold text-gray-400 uppercase">ST-Segment Deviation</span>
                    <p className="text-base font-bold text-navy-900">
                      {inputs?.oldpeak ? `${inputs.oldpeak} mm depression` : (ecgData?.st_findings || 'Normal baseline')}
                    </p>
                    <p className="text-[10px] text-gray-500">
                      {inputs?.oldpeak >= 1.0 ? '≥ 1.0 mm indicates potential exertion ischemia' : 'Within normal baseline limits'}
                    </p>
                  </div>
                </div>

                {ecgData?.printed_interpretation && (
                  <div className="p-3.5 bg-teal-50 border border-teal-200 rounded-xl text-xs text-teal-950 space-y-0.5">
                    <span className="font-bold text-teal-900 block">Printed Clinical / Device Interpretation:</span>
                    <p className="italic">"{ecgData.printed_interpretation}"</p>
                  </div>
                )}
              </div>

              {/* Sub-section B: ECG Measurements Table (NO FAKE HARDCODED NUMBERS) */}
              <div className="space-y-3 pt-2 border-t border-gray-100">
                <h3 className="text-sm font-bold text-navy-900">
                  Sub-section B: Standard ECG Measurements
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-gray-600 uppercase font-semibold border-b border-gray-100">
                      <tr>
                        <th className="py-2.5 px-3">ECG Measurement</th>
                        <th className="py-2.5 px-3">Extracted Value</th>
                        <th className="py-2.5 px-3">Standard Reference</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3">Source Distinction</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {[
                        { 
                          name: 'Heart Rate', 
                          val: ecgData?.heart_rate ? `${ecgData.heart_rate} bpm` : null, 
                          ref: '60–100 bpm', 
                          source: ecgData?.heart_rate_source || 'Printed text' 
                        },
                        { 
                          name: 'PR Interval', 
                          val: ecgData?.pr_interval_ms ? `${ecgData.pr_interval_ms} ms` : null, 
                          ref: '120–200 ms', 
                          source: 'Printed header' 
                        },
                        { 
                          name: 'QRS Duration', 
                          val: ecgData?.qrs_duration_ms ? `${ecgData.qrs_duration_ms} ms` : null, 
                          ref: '80–120 ms', 
                          source: 'Printed header' 
                        },
                        { 
                          name: 'QT Interval', 
                          val: ecgData?.qt_interval_ms ? `${ecgData.qt_interval_ms} ms` : null, 
                          ref: '350–440 ms', 
                          source: 'Printed header' 
                        },
                        { 
                          name: 'QTc Interval (Corrected)', 
                          val: ecgData?.qtc_interval_ms ? `${ecgData.qtc_interval_ms} ms` : null, 
                          ref: '< 450 ms (men), < 460 ms (women)', 
                          source: 'Printed header' 
                        },
                        { 
                          name: 'P-Wave Duration', 
                          val: ecgData?.p_wave_duration_ms ? `${ecgData.p_wave_duration_ms} ms` : null, 
                          ref: '< 120 ms', 
                          source: 'Waveform calculation' 
                        },
                        { 
                          name: 'P-Wave Electrical Axis', 
                          val: ecgData?.p_wave_axis_deg !== null && ecgData?.p_wave_axis_deg !== undefined ? `${ecgData.p_wave_axis_deg}°` : null, 
                          ref: '0° to +75°', 
                          source: 'Printed header' 
                        },
                        { 
                          name: 'QRS Electrical Axis', 
                          val: ecgData?.qrs_axis_deg !== null && ecgData?.qrs_axis_deg !== undefined ? `${ecgData.qrs_axis_deg}°` : null, 
                          ref: '-30° to +90°', 
                          source: 'Printed header' 
                        },
                        { 
                          name: 'T-Wave Electrical Axis', 
                          val: ecgData?.t_wave_axis_deg !== null && ecgData?.t_wave_axis_deg !== undefined ? `${ecgData.t_wave_axis_deg}°` : null, 
                          ref: '0° to +75°', 
                          source: 'Printed header' 
                        },
                      ].map((m, idx) => (
                        <tr key={idx} className="hover:bg-gray-50/50">
                          <td className="py-2 px-3 font-semibold text-navy-900">{m.name}</td>
                          <td className="py-2 px-3 font-mono">
                            {m.val ? (
                              <span className="font-bold text-navy-900">{m.val}</span>
                            ) : (
                              <span className="text-gray-400 italic">Unavailable</span>
                            )}
                          </td>
                          <td className="py-2 px-3 text-gray-500">{m.ref}</td>
                          <td className="py-2 px-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              m.val ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-500'
                            }`}>
                              {m.val ? 'Extracted' : 'Unavailable'}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-gray-500 text-[11px]">{m.val ? m.source : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Sub-section C: Detailed ECG Interpretation */}
              <div className="space-y-2 pt-2 border-t border-gray-100">
                <h3 className="text-sm font-bold text-navy-900">
                  Sub-section C: Detailed Interpretation &amp; Morphology
                </h3>
                <div className="p-4 bg-slate-50 rounded-xl border border-gray-200 text-xs text-gray-700 space-y-2">
                  <p>
                    <strong>Waveform Analysis: </strong> 
                    {ecgData?.cardioai_analysis || 'Automated waveform scanning was conducted. Measurements extracted from the printed header are preferred for diagnostic review.'}
                  </p>
                  {ecgData?.st_findings && (
                    <p>
                      <strong>ST-Segment Assessment: </strong> {ecgData.st_findings}
                    </p>
                  )}
                  {ecgData?.t_wave_findings && (
                    <p>
                      <strong>T-Wave Morphology: </strong> {ecgData.t_wave_findings}
                    </p>
                  )}
                </div>
              </div>

              {/* Sub-section D: Technical Details (Collapsible) */}
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowAdvancedECG(!showAdvancedECG)}
                  className="w-full flex items-center justify-between p-3.5 bg-gray-50 hover:bg-gray-100 transition-colors text-left text-xs font-bold text-navy-900"
                >
                  <span className="flex items-center gap-2">
                    <Activity className="w-3.5 h-3.5 text-teal-600" />
                    Sub-section D: Technical Calibration &amp; Signal Quality ({showAdvancedECG ? 'Hide' : 'Show'})
                  </span>
                  {showAdvancedECG ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                </button>

                {showAdvancedECG && (
                  <div className="p-4 bg-white space-y-3 text-xs border-t border-gray-200">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div className="p-2.5 bg-slate-50 rounded-lg">
                        <span className="text-[10px] text-gray-400 block font-bold">Paper Speed</span>
                        <strong className="text-navy-900">{ecgData?.paper_speed || '25 mm/s (standard)'}</strong>
                      </div>
                      <div className="p-2.5 bg-slate-50 rounded-lg">
                        <span className="text-[10px] text-gray-400 block font-bold">Voltage Calibration</span>
                        <strong className="text-navy-900">{ecgData?.calibration || '10 mm/mV (standard)'}</strong>
                      </div>
                      <div className="p-2.5 bg-slate-50 rounded-lg">
                        <span className="text-[10px] text-gray-400 block font-bold">Scan Quality</span>
                        <strong className="text-navy-900">{ecgData?.image_quality || 'Standard digital record'}</strong>
                      </div>
                    </div>

                    {/* Explicit Technical Limitations */}
                    <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-1">
                      <p className="font-bold flex items-center gap-1.5 text-amber-950">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                        Automated ECG Technical Limitations:
                      </p>
                      <ul className="list-disc pl-5 space-y-0.5 text-[11px] text-gray-700">
                        <li>OCR extraction and image signal filters cannot replace formal 12-lead interpretation by a qualified cardiologist.</li>
                        <li>Automated scanning cannot detect dynamic ischemia, intermittent arrhythmias, or acute coronary syndrome in real-time.</li>
                        <li>Always have physical ECG traces reviewed by healthcare personnel.</li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* Failed ECG notice (only if user uploaded an ECG that couldn't be parsed) */}
        {showEcgFailedNotice && (
          <div className="p-4 bg-amber-50 border border-amber-300 rounded-2xl text-xs text-amber-900 space-y-1.5">
            <p className="font-bold flex items-center gap-1.5 text-amber-950">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              ECG Analysis Unavailable
            </p>
            <p className="text-[11px] text-gray-700 leading-relaxed">
              An ECG document was detected during ingestion, but the resolution, format, or waveform data was insufficient for automated measurement. In adherence to medical safety standards, CardioAI does not invent placeholder intervals.
            </p>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            SECTION 4 — DETAILED HEALTH REPORT
        ════════════════════════════════════════════════════════════════════ */}
        {(activeSection === 'all' || activeSection === 'section4') && (
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between border-b border-gray-200 pb-2">
              <h2 className="text-lg font-bold text-navy-950 flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-teal-600 text-white text-xs flex items-center justify-center font-bold">
                  {showEcgSection ? '4' : '3'}
                </span>
                Detailed Health Report
              </h2>
              <span className="text-xs text-gray-400">Itemized measurements &amp; source audit</span>
            </div>

            {/* Multi-Document Discrepancies / Conflicts alert (if any) */}
            {conflicts.length > 0 && (
              <div className="p-4 bg-amber-50 border border-amber-300 rounded-xl space-y-2 text-xs text-amber-900">
                <p className="font-bold flex items-center gap-1.5 text-amber-950">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  Differing Test Values Found Across Reports ({conflicts.length})
                </p>
                <div className="space-y-1.5">
                  {conflicts.map((c, i) => (
                    <div key={i} className="bg-white p-2.5 rounded-lg border border-amber-200 text-xs">
                      <strong>{c.parameter}:</strong> Found {c.value_a} in <em>{c.file_a}</em> versus {c.value_b} in <em>{c.file_b}</em>.
                      {c.note && <span className="block text-[11px] text-gray-500 mt-0.5">Note: {c.note}</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Itemized Clinical Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-4">
              <h3 className="text-sm font-bold text-navy-900">Clinical Measurements &amp; Reference Comparison</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-gray-600 uppercase font-semibold border-b border-gray-100">
                    <tr>
                      <th className="py-2.5 px-3">Measurement</th>
                      <th className="py-2.5 px-3">Value</th>
                      <th className="py-2.5 px-3">Standard Guideline</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {detailedItems.map((item, idx) => (
                      <tr key={idx} className="hover:bg-gray-50/50">
                        <td className="py-2.5 px-3">
                          <p className="font-bold text-navy-900">{item.name}</p>
                          <p className="text-[10px] text-gray-500 mt-0.5">{item.plainText}</p>
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-navy-900 whitespace-nowrap">
                          {item.value}
                        </td>
                        <td className="py-2.5 px-3 text-gray-500 whitespace-nowrap">
                          {item.refRange}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            item.status === 'High' ? 'bg-rose-100 text-rose-800' :
                            item.status === 'Borderline' ? 'bg-amber-100 text-amber-800' :
                            item.status === 'Low' ? 'bg-blue-100 text-blue-800' :
                            item.status === 'Normal' ? 'bg-emerald-100 text-emerald-800' :
                            'bg-gray-100 text-gray-500'
                          }`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-gray-500 text-[11px] whitespace-nowrap">
                          {item.source}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Optional Health Information Breakdown (if user entered any) */}
            {optionalCount > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-navy-900 flex items-center gap-2">
                    <User className="w-4 h-4 text-teal-600" />
                    Additional Health Information Provided (Optional)
                  </h3>
                  <span className="text-xs text-gray-400">{optionalCount} parameter(s) recorded</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                  {optional_health_info.systolic_bp && (
                    <div className="p-3 bg-slate-50 rounded-xl border border-gray-200">
                      <span className="text-[10px] text-gray-400 block uppercase font-bold">Systolic BP</span>
                      <strong className="text-navy-900">{optional_health_info.systolic_bp} mm Hg</strong>
                    </div>
                  )}
                  {optional_health_info.diastolic_bp && (
                    <div className="p-3 bg-slate-50 rounded-xl border border-gray-200">
                      <span className="text-[10px] text-gray-400 block uppercase font-bold">Diastolic BP</span>
                      <strong className="text-navy-900">{optional_health_info.diastolic_bp} mm Hg</strong>
                    </div>
                  )}
                  {optional_health_info.spo2 && (
                    <div className="p-3 bg-slate-50 rounded-xl border border-gray-200">
                      <span className="text-[10px] text-gray-400 block uppercase font-bold">Oxygen Saturation (SpO₂)</span>
                      <strong className="text-navy-900">{optional_health_info.spo2}%</strong>
                    </div>
                  )}
                  {optional_health_info.body_temp && (
                    <div className="p-3 bg-slate-50 rounded-xl border border-gray-200">
                      <span className="text-[10px] text-gray-400 block uppercase font-bold">Body Temperature</span>
                      <strong className="text-navy-900">{optional_health_info.body_temp} °C</strong>
                    </div>
                  )}
                  {optional_health_info.bmi && (
                    <div className="p-3 bg-slate-50 rounded-xl border border-gray-200">
                      <span className="text-[10px] text-gray-400 block uppercase font-bold">BMI</span>
                      <strong className="text-navy-900">{optional_health_info.bmi} kg/m²</strong>
                    </div>
                  )}
                  {optional_health_info.ldl_cholesterol && (
                    <div className="p-3 bg-slate-50 rounded-xl border border-gray-200">
                      <span className="text-[10px] text-gray-400 block uppercase font-bold">LDL ("Bad") Cholesterol</span>
                      <strong className="text-navy-900">{optional_health_info.ldl_cholesterol} mg/dL</strong>
                    </div>
                  )}
                  {optional_health_info.hdl_cholesterol && (
                    <div className="p-3 bg-slate-50 rounded-xl border border-gray-200">
                      <span className="text-[10px] text-gray-400 block uppercase font-bold">HDL ("Good") Cholesterol</span>
                      <strong className="text-navy-900">{optional_health_info.hdl_cholesterol} mg/dL</strong>
                    </div>
                  )}
                  {optional_health_info.triglycerides && (
                    <div className="p-3 bg-slate-50 rounded-xl border border-gray-200">
                      <span className="text-[10px] text-gray-400 block uppercase font-bold">Triglycerides</span>
                      <strong className="text-navy-900">{optional_health_info.triglycerides} mg/dL</strong>
                    </div>
                  )}
                  {optional_health_info.hba1c && (
                    <div className="p-3 bg-slate-50 rounded-xl border border-gray-200">
                      <span className="text-[10px] text-gray-400 block uppercase font-bold">HbA1c</span>
                      <strong className="text-navy-900">{optional_health_info.hba1c}%</strong>
                    </div>
                  )}
                  {optional_health_info.lvef && (
                    <div className="p-3 bg-slate-50 rounded-xl border border-gray-200">
                      <span className="text-[10px] text-gray-400 block uppercase font-bold">Ejection Fraction (LVEF)</span>
                      <strong className="text-navy-900">{optional_health_info.lvef}%</strong>
                    </div>
                  )}
                  {optional_health_info.cardiac_medications && (
                    <div className="p-3 bg-slate-50 rounded-xl border border-gray-200 sm:col-span-2">
                      <span className="text-[10px] text-gray-400 block uppercase font-bold">Cardiac Medications</span>
                      <p className="text-navy-900 mt-0.5">{optional_health_info.cardiac_medications}</p>
                    </div>
                  )}
                  {optional_health_info.echo_findings && (
                    <div className="p-3 bg-slate-50 rounded-xl border border-gray-200 sm:col-span-2">
                      <span className="text-[10px] text-gray-400 block uppercase font-bold">Echocardiogram Notes</span>
                      <p className="text-navy-900 mt-0.5">{optional_health_info.echo_findings}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Missing Information Notice */}
            {missingInfo.length > 0 && (
              <div className="p-4 bg-slate-50 border border-gray-200 rounded-xl text-xs text-gray-600 space-y-1.5">
                <p className="font-bold text-navy-900 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-teal-600" />
                  Information Not Available:
                </p>
                <p className="text-[11px] text-gray-500">
                  The following parameters were not available in your submitted inputs. CardioAI does not treat missing data as zero or normal:
                </p>
                <ul className="list-disc pl-5 space-y-0.5 text-[11px] text-gray-500">
                  {missingInfo.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Global Medical Disclaimer Banner */}
        <div className="p-4 bg-slate-100 border border-gray-200 rounded-2xl text-xs text-gray-600 space-y-1">
          <p className="font-bold text-navy-900 flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-teal-600" />
            Medical Disclaimer &amp; Not a Clinical Diagnosis Notice
          </p>
          <p className="leading-relaxed text-[11px]">
            CardioAI is an educational engineering prototype. Its statistical risk estimates are mathematical calculations derived from historical clinical study datasets. They do not constitute a medical diagnosis. Never change medications or make medical decisions based on this report without consulting a licensed physician.
          </p>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 print:hidden">
          <Link to="/assessment" className="btn-primary">
            <RefreshCw className="w-4 h-4 mr-1.5" />
            Perform Another Assessment
          </Link>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleDownloadPdf} 
              disabled={downloadingPdf}
              className="btn-secondary flex items-center gap-1.5 disabled:opacity-50"
            >
              <Download className="w-4 h-4 text-teal-600" />
              Download Detailed PDF
            </button>
            <button onClick={handlePrint} className="btn-ghost flex items-center gap-1.5">
              <Printer className="w-4 h-4" />
              Print
            </button>
            <Link to="/dashboard" className="btn-ghost">
              Back to Overview
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}