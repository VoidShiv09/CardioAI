import React, { useState } from 'react';
import { 
  ChevronDown, ChevronUp, Activity, Droplets, 
  History, Stethoscope, Info, Sparkles 
} from 'lucide-react';

export default function OptionalHealthInfo({ values = {}, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('vitals'); // 'vitals' | 'blood' | 'history' | 'investigations'

  const update = (key, val) => {
    onChange({ ...values, [key]: val });
  };

  // Calculate BMI if height & weight available
  const hM = Number(values.heightCm) / 100;
  const wKg = Number(values.weightKg);
  const bmi = (hM > 0.5 && wKg > 20) ? (wKg / (hM * hM)).toFixed(1) : null;

  // Count how many optional fields have values
  const filledCount = Object.values(values).filter(v => v !== '' && v !== null && v !== undefined).length;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden transition-all">
      {/* Header bar that toggles expansion */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="p-5 cursor-pointer flex items-center justify-between hover:bg-slate-50/80 transition-colors"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-teal-50 text-teal-700 text-xs flex items-center justify-center font-bold">
              +
            </span>
            <h3 className="text-base font-bold text-navy-950">
              Additional Health Information (Optional)
            </h3>
            <span className="text-[10px] bg-teal-100 text-teal-800 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              Optional — enter this only if you know it
            </span>
          </div>
          <p className="text-xs text-gray-500 pl-8">
            Add any extra measurements or medical history you already know. You can skip any or all of these fields.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {filledCount > 0 && (
            <span className="text-xs font-semibold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200">
              {filledCount} added
            </span>
          )}
          <button 
            type="button" 
            className="p-1.5 text-gray-400 hover:text-navy-900 rounded-lg"
            aria-label="Toggle optional section"
          >
            {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Form Body */}
      {isOpen && (
        <div className="p-6 border-t border-gray-100 space-y-6 bg-slate-50/40">
          
          {/* Sub-tabs */}
          <div className="flex border-b border-gray-200 bg-white p-1 rounded-xl shadow-xs gap-1">
            {[
              { id: 'vitals', label: '1. Vitals & Body', icon: Activity },
              { id: 'blood', label: '2. Detailed Blood Tests', icon: Droplets },
              { id: 'history', label: '3. Medical History', icon: History },
              { id: 'investigations', label: '4. Cardiac Investigations', icon: Stethoscope },
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                    activeTab === tab.id
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'text-gray-600 hover:text-navy-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.id.toUpperCase()}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: VITALS & BODY MEASUREMENTS */}
          {activeTab === 'vitals' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* SpO2 */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-navy-900">Oxygen Saturation (SpO₂, %)</label>
                  <input
                    type="number"
                    min="50"
                    max="100"
                    placeholder="e.g. 98"
                    value={values.spo2 || ''}
                    onChange={(e) => update('spo2', e.target.value)}
                    className="input-field py-2 text-sm bg-white"
                  />
                  <p className="text-[11px] text-gray-500">Normal pulse oximeter reading is typically 95%–100%.</p>
                </div>

                {/* Body Temperature */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-navy-900">Body Temperature (°F)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="90"
                    max="108"
                    placeholder="e.g. 98.6"
                    value={values.bodyTemp || ''}
                    onChange={(e) => update('bodyTemp', e.target.value)}
                    className="input-field py-2 text-sm bg-white"
                  />
                  <p className="text-[11px] text-gray-500">Standard oral body temperature is around 98.6°F (37°C).</p>
                </div>

                {/* Height */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-navy-900">Height (cm)</label>
                  <input
                    type="number"
                    min="50"
                    max="250"
                    placeholder="e.g. 175"
                    value={values.heightCm || ''}
                    onChange={(e) => update('heightCm', e.target.value)}
                    className="input-field py-2 text-sm bg-white"
                  />
                  <p className="text-[11px] text-gray-500">Height in centimeters.</p>
                </div>

                {/* Weight */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-navy-900">Weight (kg)</label>
                  <input
                    type="number"
                    min="20"
                    max="300"
                    placeholder="e.g. 74"
                    value={values.weightKg || ''}
                    onChange={(e) => update('weightKg', e.target.value)}
                    className="input-field py-2 text-sm bg-white"
                  />
                  <p className="text-[11px] text-gray-500">
                    Weight in kilograms. {bmi && <strong className="text-teal-700">Calculated BMI: {bmi} kg/m²</strong>}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: DETAILED BLOOD TESTS */}
          {activeTab === 'blood' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* LDL */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-navy-900">LDL Cholesterol (mg/dL)</label>
                  <input
                    type="number"
                    min="20"
                    max="400"
                    placeholder="e.g. 95"
                    value={values.ldlChol || ''}
                    onChange={(e) => update('ldlChol', e.target.value)}
                    className="input-field py-2 text-sm bg-white"
                  />
                  <p className="text-[11px] text-gray-500">Low-Density Lipoprotein ('bad' cholesterol). Optimal is &lt; 100 mg/dL.</p>
                </div>

                {/* HDL */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-navy-900">HDL Cholesterol (mg/dL)</label>
                  <input
                    type="number"
                    min="10"
                    max="150"
                    placeholder="e.g. 52"
                    value={values.hdlChol || ''}
                    onChange={(e) => update('hdlChol', e.target.value)}
                    className="input-field py-2 text-sm bg-white"
                  />
                  <p className="text-[11px] text-gray-500">High-Density Lipoprotein ('good' cholesterol). Protective when &gt; 40–50 mg/dL.</p>
                </div>

                {/* Triglycerides */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-navy-900">Triglycerides (mg/dL)</label>
                  <input
                    type="number"
                    min="20"
                    max="1500"
                    placeholder="e.g. 130"
                    value={values.triglycerides || ''}
                    onChange={(e) => update('triglycerides', e.target.value)}
                    className="input-field py-2 text-sm bg-white"
                  />
                  <p className="text-[11px] text-gray-500">Circulating fat level. Desirable is under 150 mg/dL.</p>
                </div>

                {/* HbA1c */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-navy-900">HbA1c (% Glycated Hemoglobin)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="3.0"
                    max="18.0"
                    placeholder="e.g. 5.5"
                    value={values.hba1c || ''}
                    onChange={(e) => update('hba1c', e.target.value)}
                    className="input-field py-2 text-sm bg-white"
                  />
                  <p className="text-[11px] text-gray-500">2-to-3 month blood sugar average. Under 5.7% is normal.</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: MEDICAL HISTORY */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Prior Heart Attack / Stroke */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-navy-900">Previous Heart Attack or Stroke</label>
                  <select
                    value={values.priorHeartAttack || ''}
                    onChange={(e) => update('priorHeartAttack', e.target.value)}
                    className="input-field py-2 text-sm bg-white"
                  >
                    <option value="">Not specified / Leave blank</option>
                    <option value="none">No history of heart attack or stroke</option>
                    <option value="heart_attack">Prior heart attack (myocardial infarction)</option>
                    <option value="stroke">Prior stroke or TIA</option>
                    <option value="both">Both heart attack and stroke</option>
                  </select>
                </div>

                {/* Known Hypertension */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-navy-900">Known High Blood Pressure</label>
                  <select
                    value={values.knownHypertension || ''}
                    onChange={(e) => update('knownHypertension', e.target.value)}
                    className="input-field py-2 text-sm bg-white"
                  >
                    <option value="">Not specified / Leave blank</option>
                    <option value="yes">Yes — Diagnosed hypertension</option>
                    <option value="no">No</option>
                  </select>
                </div>

                {/* Known Arrhythmia */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-navy-900">Known Arrhythmia / Irregular Rhythm</label>
                  <select
                    value={values.knownArrhythmia || ''}
                    onChange={(e) => update('knownArrhythmia', e.target.value)}
                    className="input-field py-2 text-sm bg-white"
                  >
                    <option value="">Not specified / Leave blank</option>
                    <option value="afib">Atrial Fibrillation (AFib)</option>
                    <option value="pvc">Frequent extra beats (PVCs / PACs)</option>
                    <option value="other">Other arrhythmia diagnosis</option>
                    <option value="none">No known arrhythmia</option>
                  </select>
                </div>

                {/* Family History */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-navy-900">Family History of Heart Disease</label>
                  <select
                    value={values.familyHistory || ''}
                    onChange={(e) => update('familyHistory', e.target.value)}
                    className="input-field py-2 text-sm bg-white"
                  >
                    <option value="">Not specified / Leave blank</option>
                    <option value="yes">Yes — Early heart disease in parent or sibling</option>
                    <option value="no">No</option>
                  </select>
                </div>
              </div>

              {/* Current Heart Medications */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-navy-900">Current Heart or BP Medications (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Amlodipine, Atorvastatin, Metoprolol, Aspirin"
                  value={values.medications || ''}
                  onChange={(e) => update('medications', e.target.value)}
                  className="input-field py-2 text-sm bg-white"
                />
                <p className="text-[11px] text-gray-500">List any current cardiovascular prescriptions, if you wish to record them.</p>
              </div>

              {/* Previous Procedures */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-navy-900">Previous Cardiac Procedures (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Stent / Angioplasty (2022), Pacemaker, Bypass surgery (CABG)"
                  value={values.procedures || ''}
                  onChange={(e) => update('procedures', e.target.value)}
                  className="input-field py-2 text-sm bg-white"
                />
              </div>
            </div>
          )}

          {/* TAB 4: CARDIAC INVESTIGATIONS */}
          {activeTab === 'investigations' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* LVEF */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-navy-900">Ejection Fraction (LVEF, % from Echo)</label>
                  <input
                    type="number"
                    min="15"
                    max="85"
                    placeholder="e.g. 60"
                    value={values.lvef || ''}
                    onChange={(e) => update('lvef', e.target.value)}
                    className="input-field py-2 text-sm bg-white"
                  />
                  <p className="text-[11px] text-gray-500">Echocardiogram measurement. Normal heart pump fraction is typically 55%–70%.</p>
                </div>

                {/* Stress Test */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-navy-900">Stress Test Findings (TMT / Nuclear)</label>
                  <select
                    value={values.stressTest || ''}
                    onChange={(e) => update('stressTest', e.target.value)}
                    className="input-field py-2 text-sm bg-white"
                  >
                    <option value="">Not tested / Leave blank</option>
                    <option value="negative">Negative for exercise-induced ischemia</option>
                    <option value="positive">Positive for ischemia</option>
                    <option value="inconclusive">Inconclusive / Submaximal effort</option>
                  </select>
                </div>

                {/* Troponin / Biomarkers */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-navy-900">Cardiac Troponin / Biomarkers</label>
                  <select
                    value={values.troponin || ''}
                    onChange={(e) => update('troponin', e.target.value)}
                    className="input-field py-2 text-sm bg-white"
                  >
                    <option value="">Not tested / Leave blank</option>
                    <option value="normal">Normal / Undetectable (&lt; 0.04 ng/mL)</option>
                    <option value="elevated">Elevated (indicates cardiac muscle strain)</option>
                  </select>
                </div>

                {/* Holter Monitor */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-navy-900">Holter / 24h Monitor Summary</label>
                  <select
                    value={values.holter || ''}
                    onChange={(e) => update('holter', e.target.value)}
                    className="input-field py-2 text-sm bg-white"
                  >
                    <option value="">Not tested / Leave blank</option>
                    <option value="normal">Normal baseline sinus rhythm</option>
                    <option value="ectopics">Occasional premature beats (PVCs/PACs)</option>
                    <option value="runs">Short runs of tachycardia / arrhythmia</option>
                  </select>
                </div>
              </div>

              {/* Previous Doctor's Written ECG Notes */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-navy-900">Previous Clinician's Written ECG Interpretation</label>
                <input
                  type="text"
                  placeholder="e.g. 'Normal sinus rhythm, mild LVH voltage criteria' from past clinic visit"
                  value={values.pastEcgNotes || ''}
                  onChange={(e) => update('pastEcgNotes', e.target.value)}
                  className="input-field py-2 text-sm bg-white"
                />
                <p className="text-[11px] text-gray-500">Record past physician comments if known. Note: Entering past notes does not trigger automated waveform analysis.</p>
              </div>
            </div>
          )}

          <div className="p-3 bg-white rounded-xl border border-gray-200 text-[11px] text-gray-500 flex items-center justify-between">
            <span>Any optional fields left blank will remain unrecorded. CardioAI will never assume zero or normal for unentered data.</span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-teal-700 font-bold hover:underline ml-2 whitespace-nowrap"
            >
              Done with optional fields
            </button>
          </div>

        </div>
      )}
    </div>
  );
}

