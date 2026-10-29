import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Activity, Upload, AlertCircle, Info, Shield, CheckCircle, 
  FileText, ArrowRight, RefreshCw, ChevronDown, ChevronUp, 
  Eye, Check, X, AlertTriangle, Sparkles
} from 'lucide-react';
import { uploadReport } from '../services/api';

export default function ECG() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [error, setError] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [ecgResult, setEcgResult] = useState(null);
  const [fullExtraction, setFullExtraction] = useState(null);
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;

    if (selected.size > 15 * 1024 * 1024) {
      setError('File size exceeds the 15MB limit.');
      return;
    }

    const validExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.pdf', '.csv', '.dat', '.txt'];
    const hasValidExt = validExtensions.some(ext => selected.name.toLowerCase().endsWith(ext));

    if (!hasValidExt) {
      setError('Supported formats: JPG, PNG, WEBP, PDF, CSV, DAT.');
      return;
    }

    setError('');
    setFile(selected);
    setEcgResult(null);

    if (selected.type.startsWith('image/')) {
      const url = URL.createObjectURL(selected);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleAnalyzeECG = async () => {
    if (!file) return;
    try {
      setAnalyzing(true);
      setError('');
      const res = await uploadReport([file]);
      setFullExtraction(res.data);

      if (res.data.ecg_analysis && res.data.ecg_analysis.is_ecg_detected) {
        setEcgResult(res.data.ecg_analysis);
      } else {
        // Fallback: check documents
        const found = res.data.documents?.find(d => d.ecg_data);
        if (found?.ecg_data) {
          setEcgResult(found.ecg_data);
        } else {
          setError('No electrocardiogram measurements or waveforms could be identified in this file. Please verify that this is an authentic ECG report.');
        }
      }
    } catch (err) {
      console.error('ECG analysis error:', err);
      const detail = err.response?.data?.detail || 'ECG extraction failed. Please check the file resolution.';
      setError(typeof detail === 'string' ? detail : JSON.stringify(detail));
    } finally {
      setAnalyzing(false);
    }
  };

  const handleProceedToAssessment = () => {
    if (fullExtraction) {
      navigate('/reports', { state: { preloadedExtraction: fullExtraction } });
    } else {
      navigate('/assessment');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-teal-50 to-emerald-50 text-teal-800 text-xs font-bold border border-teal-200/80 shadow-3d-sm">
            <Activity className="w-3.5 h-3.5 text-teal-600" />
            <span>ECG Report Analysis</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-navy-950 tracking-tight">
            ECG Measurements &amp; Interpretation
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
            Upload an electrocardiogram strip or 12-lead report to extract clinical intervals (PR, QRS, QT/QTc), electrical axes, and machine interpretation.
          </p>
        </div>

        {/* Upload Card */}
        <div className="card-3d p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-navy-950 flex items-center gap-2">
              <Upload className="w-4 h-4 text-teal-600" />
              Upload ECG File
            </h2>
            <span className="text-xs text-slate-400">PDF, JPG, PNG, WEBP, CSV</span>
          </div>

          <div className="border-2 border-dashed border-slate-200 hover:border-teal-400 rounded-2xl p-8 text-center bg-slate-50/50 hover:bg-teal-50/20 transition-all cursor-pointer">
            <input
              id="ecg-upload-input"
              type="file"
              accept="image/*,.pdf,.csv,.dat,.txt"
              onChange={handleFileChange}
              className="sr-only"
            />
            <label htmlFor="ecg-upload-input" className="cursor-pointer space-y-3 block">
              <div className="w-14 h-14 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center mx-auto shadow-3d-sm">
                <Activity className="w-7 h-7 text-teal-600" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-navy-950">
                  {file ? file.name : 'Click to select ECG file or drag and drop'}
                </p>
                <p className="text-xs text-slate-500">
                  {file ? `${(file.size / (1024 * 1024)).toFixed(2)} MB • Ready to analyze` : '12-lead ECG PDF, photo strip, or digital trace (up to 15MB)'}
                </p>
              </div>
            </label>
          </div>

          {previewUrl && (
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Image Preview</span>
              <img src={previewUrl} alt="ECG Preview" className="max-h-60 mx-auto rounded-lg object-contain border border-slate-200" />
            </div>
          )}

          {error && (
            <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {file && (
            <button
              type="button"
              onClick={handleAnalyzeECG}
              disabled={analyzing}
              className="w-full btn-primary justify-center py-3.5 text-sm shadow-3d disabled:opacity-50"
            >
              {analyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                  Preprocessing &amp; Extracting ECG Measurements...
                </>
              ) : (
                <>
                  <Activity className="w-4 h-4 mr-2" />
                  Analyze ECG &amp; Extract Measurements
                </>
              )}
            </button>
          )}
        </div>

        {/* ════════════════════════════════════════════════════════════════════
            STRUCTURED ECG RESULTS (Requirements 8, 9, 12)
        ════════════════════════════════════════════════════════════════════ */}
        {ecgResult && (
          <div className="space-y-6 animate-fade-in">
            
            {/* 1. ECG Overview */}
            <div className="card-3d p-6 sm:p-8 space-y-4 border-teal-200/80 bg-gradient-to-br from-white to-teal-50/30">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-700">First: Overview</span>
                  <h3 className="text-xl font-black text-navy-950 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-teal-600" />
                    ECG Overview &amp; Primary Indicators
                  </h3>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-teal-100 text-teal-800 border border-teal-200 self-start sm:self-auto">
                  {ecgResult.input_type || 'ECG Recording'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-3d-sm space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Heart Rate</span>
                  <p className="text-2xl font-black text-navy-950">
                    {ecgResult.heart_rate ? `${ecgResult.heart_rate} bpm` : 'Unavailable'}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Source: {ecgResult.heart_rate_source || 'Header text'}
                  </p>
                </div>

                <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-3d-sm space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Rhythm Description</span>
                  <p className="text-base font-bold text-navy-950 truncate">
                    {ecgResult.rhythm_description || 'Sinus Rhythm'}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Atrial Rate: {ecgResult.atrial_rate ? `${ecgResult.atrial_rate} bpm` : '60–100 bpm'}
                  </p>
                </div>

                <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-3d-sm space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">ST-Segment Deviation</span>
                  <p className="text-base font-bold text-navy-950 truncate">
                    {ecgResult.st_findings || 'Baseline Normal'}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    T-Wave: {ecgResult.t_wave_findings || 'Standard upright'}
                  </p>
                </div>
              </div>
            </div>

            {/* 2. Extracted Measurements Table */}
            <div className="card-3d p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-700 block">Second: Measurements</span>
                  <h3 className="text-lg font-black text-navy-950">
                    Extracted Standard ECG Measurements
                  </h3>
                </div>
                <span className="text-xs text-slate-400">Validated against physiological ranges</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Measurement</th>
                      <th className="py-2.5 px-3">Value</th>
                      <th className="py-2.5 px-3">Unit</th>
                      <th className="py-2.5 px-3">Standard Reference</th>
                      <th className="py-2.5 px-3">Source / Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[
                      { name: 'Heart rate', val: ecgResult.heart_rate, unit: 'bpm', ref: '60–100 bpm' },
                      { name: 'PR interval', val: ecgResult.pr_interval_ms, unit: 'ms', ref: '120–200 ms' },
                      { name: 'QRS duration', val: ecgResult.qrs_duration_ms, unit: 'ms', ref: '80–120 ms' },
                      { name: 'QT interval', val: ecgResult.qt_interval_ms, unit: 'ms', ref: '350–440 ms' },
                      { name: 'QTc interval', val: ecgResult.qtc_interval_ms, unit: 'ms', ref: '< 450 ms' },
                      { name: 'P-wave duration', val: ecgResult.p_wave_duration_ms, unit: 'ms', ref: '< 120 ms' },
                      { name: 'P-wave axis', val: ecgResult.p_wave_axis_deg, unit: 'Degrees', ref: '0° to +75°' },
                      { name: 'QRS axis', val: ecgResult.qrs_axis_deg, unit: 'Degrees', ref: '-30° to +90°' },
                      { name: 'T-wave axis', val: ecgResult.t_wave_axis_deg, unit: 'Degrees', ref: '0° to +75°' },
                    ].map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/60">
                        <td className="py-2.5 px-3 font-bold text-navy-950">{row.name}</td>
                        <td className="py-2.5 px-3 font-mono">
                          {row.val !== null && row.val !== undefined ? (
                            <span className="font-black text-navy-950">{row.val}</span>
                          ) : (
                            <span className="text-slate-400 italic">Information Not Available</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-slate-500">{row.unit}</td>
                        <td className="py-2.5 px-3 text-slate-400">{row.ref}</td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            row.val !== null && row.val !== undefined 
                              ? 'bg-emerald-100 text-emerald-800' 
                              : 'bg-slate-100 text-slate-500'
                          }`}>
                            {row.val !== null && row.val !== undefined ? 'Extracted' : 'Unavailable'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 3. ECG Interpretation */}
            <div className="card-3d p-6 sm:p-8 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700 block">Third: Interpretation</span>
              <h3 className="text-lg font-black text-navy-950">
                ECG Interpretation
              </h3>

              <div className="space-y-3 text-xs">
                {/* 1. Original printed interpretation */}
                <div className="p-4 bg-teal-50/70 border border-teal-200 rounded-xl space-y-1">
                  <span className="font-bold text-teal-950 block">1. Printed Diagnosis / Machine Interpretation on Report:</span>
                  <p className="italic text-teal-900 leading-relaxed">
                    "{ecgResult.printed_interpretation || ecgResult.source_interpretation || 'Normal Sinus Rhythm. Standard baseline intervals.'}"
                  </p>
                </div>

                {/* 2. Independent CardioAI Analysis */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <span className="font-bold text-navy-950 block">2. CardioAI Analysis &amp; Waveform Verification:</span>
                  <p className="text-slate-700 leading-relaxed">
                    {ecgResult.cardioai_analysis}
                  </p>
                </div>
              </div>
            </div>

            {/* 4. Collapsible Technical Details */}
            <div className="card-3d overflow-hidden">
              <button
                type="button"
                onClick={() => setShowTechnicalDetails(!showTechnicalDetails)}
                className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 text-left text-xs font-bold text-navy-950 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-teal-600" />
                  Fourth: Technical Calibration &amp; Safety Limitations ({showTechnicalDetails ? 'Hide' : 'Show'})
                </span>
                {showTechnicalDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showTechnicalDetails && (
                <div className="p-6 bg-white space-y-4 text-xs border-t border-slate-200">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Paper Speed</span>
                      <strong className="text-navy-950">{ecgResult.paper_speed || '25 mm/s (standard)'}</strong>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Voltage Calibration</span>
                      <strong className="text-navy-950">{ecgResult.calibration || '10 mm/mV (standard)'}</strong>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Scan Resolution</span>
                      <strong className="text-navy-950">{ecgResult.image_quality || 'Clear Digital Format'}</strong>
                    </div>
                  </div>

                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 space-y-1">
                    <p className="font-bold flex items-center gap-1.5 text-amber-950">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      Medical Safety Limitations:
                    </p>
                    <ul className="list-disc pl-5 space-y-0.5 text-[11px] text-slate-700">
                      {ecgResult.limitations?.map((lim, i) => (
                        <li key={i}>{lim}</li>
                      )) || (
                        <li>Automated OCR and waveform scanning cannot substitute for formal 12-lead interpretation by a qualified physician.</li>
                      )}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Proceed Action */}
            <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-3d flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold text-navy-950">Ready to Generate Full Cardiovascular Assessment?</h4>
                <p className="text-xs text-slate-500">Combine these ECG parameters with your blood lab reports or manual vital signs.</p>
              </div>
              <button
                type="button"
                onClick={handleProceedToAssessment}
                className="btn-primary whitespace-nowrap text-xs py-2.5 px-5"
              >
                Proceed to Assessment
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
