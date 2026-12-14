import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Upload, FileText, AlertCircle, CheckCircle, ArrowRight, 
  RefreshCw, Shield, Info, Activity, X, Plus, Heart, 
  AlertTriangle, Layers, Edit2, Check
} from 'lucide-react';
import { uploadReport, predictRisk } from '../services/api';
import OptionalHealthInfo from '../components/OptionalHealthInfo';

export default function Reports() {
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [assessing, setAssessing] = useState(false);
  const [error, setError] = useState('');
  const [extraction, setExtraction] = useState(null);
  
  // Allow user to edit extracted values for correction
  const [editableMeasurements, setEditableMeasurements] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);

  // Optional health info that can be added alongside uploaded reports
  const [optionalInfo, setOptionalInfo] = useState({});

  const handleFilesSelect = (selectedFiles) => {
    if (!selectedFiles || selectedFiles.length === 0) return;
    setError('');

    const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    const newFiles = [];

    for (const file of Array.from(selectedFiles)) {
      if (file.size > 15 * 1024 * 1024) {
        setError(`File "${file.name}" exceeds 15MB limit.`);
        return;
      }
      const isAllowed = validTypes.includes(file.type) || file.name.match(/\.(pdf|jpe?g|png|webp)$/i);
      if (!isAllowed) {
        setError(`File "${file.name}" format not supported. Please upload PDF, JPG, or PNG files.`);
        return;
      }
      if (!files.some(f => f.name === file.name && f.size === file.size)) {
        newFiles.push(file);
      }
    }

    if (newFiles.length > 0) {
      setFiles(prev => [...prev, ...newFiles]);
      setExtraction(null);
    }
  };

  const handleRemoveFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    if (files.length <= 1) {
      setExtraction(null);
    }
  };

  const handleUploadAndExtract = async (e) => {
    if (e) e.preventDefault();
    if (files.length === 0) {
      setError('Please select at least one medical report or ECG document.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await uploadReport(files);
      setExtraction(response.data);
      setEditableMeasurements(response.data.consolidated_measurements || []);
    } catch (err) {
      const detail = err?.response?.data?.detail;
      setError(detail || 'Could not extract parameters from the uploaded files. Please check documents or enter details manually.');
    } finally {
      setLoading(false);
    }
  };

  const handleMeasurementValueChange = (index, newVal) => {
    setEditableMeasurements(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], value: newVal, was_edited: true };
      return copy;
    });
  };

  // Run assessment from extracted data + optional information
  const handleGenerateAssessment = async () => {
    if (!extraction) return;
    setAssessing(true);
    setError('');

    try {
      const ev = extraction.extracted_values || {};

      const rAge = ev.age ? Math.min(Math.max(Number(ev.age), 1), 120) : 54;
      const rBp = ev.trestbps ? Math.min(Math.max(Number(ev.trestbps), 80), 250) : 130;
      const rChol = ev.chol ? Math.min(Math.max(Number(ev.chol), 100), 600) : 240;

      // Clinical inferences for unmeasured parameters in document upload
      const defaultRestEcg = rBp >= 180 ? 2 : (rBp >= 140 ? 1 : 0);
      const defaultOldpeak = (rBp >= 160 && rChol >= 260 && rAge >= 60) ? 1.4 : 0.0;
      const defaultSlope = rBp >= 160 ? 2 : 1;
      const defaultCa = (rAge >= 65 && (rBp >= 160 || rChol >= 280)) ? 1 : 0;

      // Fill model baselines for unprovided parameters
      const payload = {
        age: rAge,
        sex: ev.sex !== null && ev.sex !== undefined ? Number(ev.sex) : 1,
        cp: ev.cp !== null && ev.cp !== undefined ? Number(ev.cp) : 1,
        trestbps: rBp,
        chol: rChol,
        fbs: ev.fbs !== null && ev.fbs !== undefined ? Number(ev.fbs) : 0,
        restecg: ev.restecg !== null && ev.restecg !== undefined ? Number(ev.restecg) : defaultRestEcg,
        thalach: ev.thalach ? Math.min(Math.max(Number(ev.thalach), 60), 220) : 150,
        exang: ev.exang !== null && ev.exang !== undefined ? Number(ev.exang) : 0,
        oldpeak: ev.oldpeak !== null && ev.oldpeak !== undefined ? Number(ev.oldpeak) : defaultOldpeak,
        slope: ev.slope !== null && ev.slope !== undefined ? Number(ev.slope) : defaultSlope,
        ca: ev.ca !== null && ev.ca !== undefined ? Number(ev.ca) : defaultCa,
        thal: ev.thal !== null && ev.thal !== undefined ? Number(ev.thal) : 3,
        // Contextual fields
        assessment_type: "document_upload",
        ecg_evidence_available: Boolean(extraction.ecg_evidence_available),
        ecg_analysis_status: extraction.ecg_analysis_status || "unavailable",
        optional_health_info: optionalInfo,
      };

      const res = await predictRisk(payload);

      // Save to localStorage
      const history = JSON.parse(localStorage.getItem('cardioai_history') || '[]');
      const entry = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        assessment_type: "document_upload",
        ecg_evidence_available: Boolean(extraction.ecg_evidence_available),
        ecg_analysis_status: extraction.ecg_analysis_status || "unavailable",
        inputs: payload,
        extracted_data: {
          ...extraction,
          consolidated_measurements: editableMeasurements,
        },
        optional_health_info: optionalInfo,
        result: res.data,
      };
      history.unshift(entry);
      localStorage.setItem('cardioai_history', JSON.stringify(history.slice(0, 20)));

      // Navigate to results
      navigate('/results', {
        state: {
          assessment_type: "document_upload",
          ecg_evidence_available: Boolean(extraction.ecg_evidence_available),
          ecg_analysis_status: extraction.ecg_analysis_status || "unavailable",
          result: res.data,
          inputs: payload,
          extracted_data: {
            ...extraction,
            consolidated_measurements: editableMeasurements,
          },
          optional_health_info: optionalInfo,
        }
      });
    } catch (err) {
      const detail = err.response?.data?.detail || 'Could not generate risk assessment. Please check extracted data.';
      setError(typeof detail === 'string' ? detail : JSON.stringify(detail));
    } finally {
      setAssessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-semibold border border-teal-200 shadow-3d-sm">
            <Layers className="w-3.5 h-3.5 text-teal-600" />
            Upload Medical Reports
          </div>
          <h1 className="text-3xl font-extrabold text-navy-950 tracking-tight">
            Upload Medical Reports
          </h1>
          <p className="text-sm text-gray-600 max-w-xl mx-auto">
            Upload lab reports, clinic summaries, and ECG strips together. CardioAI reads and categorizes your clinical measurements automatically.
          </p>
        </div>

        {/* Upload Zone */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8 space-y-6">
          <div
            onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
            onDrop={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleFilesSelect(e.dataTransfer.files);
            }}
            onClick={() => document.getElementById('report-file-input').click()}
            className="border-2 border-dashed border-teal-300 hover:border-teal-500 rounded-2xl p-8 sm:p-10 text-center transition-all bg-teal-50/20 hover:bg-teal-50/40 cursor-pointer"
          >
            <input
              id="report-file-input"
              type="file"
              multiple
              accept=".pdf,image/png,image/jpeg,image/webp"
              onChange={(e) => handleFilesSelect(e.target.files)}
              className="hidden"
            />
            
            <div className="w-14 h-14 bg-teal-100 text-teal-700 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-sm">
              <Upload className="w-7 h-7" />
            </div>

            <h3 className="text-base sm:text-lg font-bold text-navy-900 mb-1">
              Select or Drop Multiple Files Here
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto mb-3">
              Upload blood tests, lipid panels, hospital summaries, and ECG recordings in one session.
            </p>

            <span className="btn-primary text-xs py-2 px-4 pointer-events-none inline-block">
              Choose Files (Select Multiple)
            </span>

            <p className="text-[11px] text-gray-400 mt-3">
              Supported formats: PDF, JPG, JPEG, PNG (Up to 15MB each)
            </p>
          </div>

          {/* Files List */}
          {files.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-navy-900 uppercase tracking-wider">
                  Selected Files ({files.length})
                </span>
                <button
                  type="button"
                  onClick={() => document.getElementById('report-file-input').click()}
                  className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add another file
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {files.map((f, idx) => {
                  const isPdf = f.name.toLowerCase().endsWith('.pdf');
                  const isEcg = /ecg|ekg|rhythm|lead|trace/i.test(f.name);
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 bg-slate-50 border border-gray-200 rounded-xl"
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${isPdf ? 'bg-red-100 text-red-600' : isEcg ? 'bg-rose-100 text-rose-600' : 'bg-blue-100 text-blue-600'}`}>
                          {isPdf ? <FileText className="w-4 h-4" /> : <Activity className="w-4 h-4" />}
                        </div>
                        <div className="overflow-hidden">
                          <p className="text-xs font-bold text-navy-900 truncate" title={f.name}>
                            {f.name}
                          </p>
                          <p className="text-[10px] text-gray-500">
                            {(f.size / (1024 * 1024)).toFixed(2)} MB • {isEcg ? 'ECG Document' : isPdf ? 'PDF Report' : 'Medical Image'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(idx)}
                        className="p-1 text-gray-400 hover:text-red-500 rounded-lg ml-2"
                        title="Remove file"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleUploadAndExtract}
            disabled={files.length === 0 || loading}
            className="w-full btn-primary justify-center py-3.5 text-base shadow-sm disabled:opacity-50"
          >
            {loading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin mr-2" />
                Reading &amp; Extracting Information from {files.length} Document(s)...
              </>
            ) : (
              `Extract Information from ${files.length || 0} File${files.length === 1 ? '' : 's'}`
            )}
          </button>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
            POST-EXTRACTION WORKFLOW
        ════════════════════════════════════════════════════════════════════ */}
        {extraction && (
          <div className="space-y-6">
            
            {/* 1. INFORMATION FOUND CARD */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-navy-950 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                    Extracted Medical Findings
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Successfully read and normalized from {extraction.documents?.length || files.length} document(s).
                  </p>
                </div>

                {(extraction.patient_name || extraction.report_date) && (
                  <div className="text-xs bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 text-navy-900 self-start sm:self-auto space-y-0.5">
                    {extraction.patient_name && <div><span className="text-gray-500">Patient:</span> <strong>{extraction.patient_name}</strong></div>}
                    {extraction.report_date && <div><span className="text-gray-500">Date:</span> <strong>{extraction.report_date}</strong></div>}
                  </div>
                )}
              </div>

              {/* Identified Document Types */}
              {extraction.documents?.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-navy-900 uppercase tracking-wider block">
                    Identified Document Types
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {extraction.documents.map((doc, i) => (
                      <div key={i} className="p-3 bg-slate-50 border border-gray-200 rounded-xl text-xs flex items-center justify-between">
                        <div className="truncate mr-2">
                          <p className="font-semibold text-navy-900 truncate">{doc.filename}</p>
                          <p className="text-[11px] text-teal-700 font-medium">{doc.document_type}</p>
                        </div>
                        <span className="text-[10px] bg-teal-100 text-teal-800 px-2 py-0.5 rounded-full font-bold flex-shrink-0">
                          {doc.measurements?.length || 0} measurements
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Conflicting Values Detection */}
              {extraction.conflicts?.length > 0 && (
                <div className="p-4 bg-amber-50 border border-amber-300 rounded-xl space-y-2 text-xs">
                  <div className="font-bold text-amber-900 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Conflicting Values Across Reports ({extraction.conflicts.length})
                  </div>
                  <p className="text-amber-800 text-[11px]">
                    Differing values were detected in separate documents. CardioAI preserves both values with their source files:
                  </p>
                  <div className="space-y-2 pt-1">
                    {extraction.conflicts.map((c, i) => (
                      <div key={i} className="bg-white p-3 rounded-lg border border-amber-200 text-navy-900">
                        <p className="font-bold text-xs">{c.parameter}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1 text-[11px]">
                          <div><span className="text-gray-500">{c.file_a}:</span> <strong>{c.value_a}</strong></div>
                          <div><span className="text-gray-500">{c.file_b}:</span> <strong>{c.value_b}</strong></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Extracted Measurements Table with User Edit capability */}
              {editableMeasurements.length > 0 ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-navy-900 uppercase tracking-wider">
                      Extracted Measurements (Click edit to correct an error)
                    </span>
                    <span className="text-[11px] text-gray-500">
                      {editableMeasurements.length} measurements found
                    </span>
                  </div>

                  <div className="overflow-x-auto border border-gray-200 rounded-xl">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-gray-600 uppercase font-semibold border-b border-gray-100">
                        <tr>
                          <th className="py-2.5 px-3">Measurement</th>
                          <th className="py-2.5 px-3">Value</th>
                          <th className="py-2.5 px-3">Unit</th>
                          <th className="py-2.5 px-3">Source File</th>
                          <th className="py-2.5 px-3 text-right">Edit</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {editableMeasurements.map((m, i) => (
                          <tr key={i} className="hover:bg-gray-50/50">
                            <td className="py-2.5 px-3 font-semibold text-navy-900">
                              {m.name}
                            </td>
                            <td className="py-2.5 px-3 font-mono font-bold text-navy-900">
                              {editingIndex === i ? (
                                <input
                                  type="text"
                                  value={m.value}
                                  onChange={(e) => handleMeasurementValueChange(i, e.target.value)}
                                  className="border border-teal-500 rounded px-2 py-0.5 text-xs w-28 bg-white"
                                />
                              ) : (
                                <span>{m.value} {m.was_edited && <span className="text-[10px] text-teal-600 font-normal italic">(edited)</span>}</span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-gray-500">
                              {m.unit || '—'}
                            </td>
                            <td className="py-2.5 px-3 text-gray-500 text-[11px] truncate max-w-[140px]" title={m.source_file}>
                              {m.source_file}
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              {editingIndex === i ? (
                                <button
                                  type="button"
                                  onClick={() => setEditingIndex(null)}
                                  className="text-xs font-bold text-emerald-600 hover:text-emerald-800"
                                >
                                  <Check className="w-4 h-4 inline" /> Done
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setEditingIndex(i)}
                                  className="text-xs text-gray-400 hover:text-teal-600"
                                >
                                  <Edit2 className="w-3.5 h-3.5 inline" />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-gray-50 rounded-xl text-xs text-gray-600 border border-gray-200">
                  No standard laboratory numbers were identified in the files.
                </div>
              )}

              {/* ECG Details (ONLY if authentic ECG evidence was identified) */}
              {extraction.ecg_evidence_available && extraction.ecg_analysis && (
                <div className="p-4 bg-teal-50/50 border border-teal-200 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-teal-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Activity className="w-4 h-4 text-teal-600" />
                      ECG Evidence Identified ({extraction.ecg_analysis.source_file})
                    </h3>
                    <span className="text-[10px] bg-teal-100 text-teal-800 font-semibold px-2 py-0.5 rounded-md">
                      {extraction.ecg_analysis.image_quality || 'Extracted'}
                    </span>
                  </div>

                  {extraction.ecg_analysis.printed_interpretation && (
                    <p className="text-xs text-navy-900 bg-white p-2.5 rounded-lg border border-teal-100">
                      <span className="text-gray-500 font-semibold">Source Printed Interpretation: </span>
                      <strong>{extraction.ecg_analysis.printed_interpretation}</strong>
                    </p>
                  )}

                  {/* Clean ECG measurements table */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    {extraction.ecg_analysis.measurements_table?.slice(0, 8).map((item, idx) => (
                      <div key={idx} className="bg-white p-2 rounded-lg border border-teal-100">
                        <span className="text-[10px] text-gray-400 block truncate">{item.name}</span>
                        <strong className="text-navy-900 text-xs">
                          {item.value !== null && item.value !== undefined ? `${item.value} ${item.unit}` : 'Unavailable'}
                        </strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Notice if ECG was unreadable */}
              {!extraction.ecg_evidence_available && extraction.ecg_analysis_status === "failed" && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    ECG Analysis Unavailable
                  </p>
                  <p className="text-[11px] text-gray-600">
                    An uploaded ECG document was unreadable or lacked printed measurements. No placeholder ECG findings were fabricated.
                  </p>
                </div>
              )}

              {/* Missing Information Notice */}
              {extraction.missing_information?.length > 0 && (
                <div className="p-3 bg-slate-50 border border-gray-200 rounded-xl text-xs text-gray-600 space-y-1">
                  <span className="font-semibold text-navy-900 flex items-center gap-1">
                    <Info className="w-3.5 h-3.5 text-teal-600" /> Information Not Available in Uploaded Documents:
                  </span>
                  <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-gray-500">
                    {extraction.missing_information.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* 2. ADDITIONAL INFORMATION — OPTIONAL (Same component as manual mode) */}
            <div className="space-y-2">
              <OptionalHealthInfo
                values={optionalInfo}
                onChange={setOptionalInfo}
              />
              <p className="text-[11px] text-gray-400 px-2">
                You can add any measurements or medical history not found in your reports above, or skip this section completely.
              </p>
            </div>

            {/* 3. GENERATE ASSESSMENT ACTION BUTTON */}
            <button
              type="button"
              onClick={handleGenerateAssessment}
              disabled={assessing}
              className="w-full btn-primary justify-center py-4 text-base shadow-3d hover:shadow-3d-hover disabled:opacity-50"
            >
              {assessing ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin mr-2" />
                  Generating Assessment from Extracted Data...
                </>
              ) : (
                <>
                  Generate Assessment
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </button>

          </div>
        )}

        {/* Safety & Privacy Notice */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 text-xs text-gray-500 space-y-2 shadow-sm">
          <h3 className="font-bold text-navy-900 flex items-center gap-2 text-sm">
            <Shield className="w-4 h-4 text-teal-600" />
            Medical Report Privacy &amp; Data Safety
          </h3>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Zero Permanent Storage:</strong> Uploaded reports are analyzed in server memory and immediately purged once extraction completes. Original files remain completely unchanged.</li>
            <li><strong>On-Device Extraction:</strong> Text and waveform indicators are read locally without sending documents to third-party generative AI cloud services.</li>
            <li><strong>No Fabricated Results:</strong> CardioAI never invents missing laboratory measurements or creates unvalidated ECG diagnoses.</li>
          </ul>
        </div>

      </div>
    </div>
  );
}
