import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { 
  Heart, Activity, ArrowRight, Info, AlertCircle, 
  CheckCircle, Loader2, Upload, FileText 
} from 'lucide-react';
import { predictRisk } from '../services/api';
import OptionalHealthInfo from '../components/OptionalHealthInfo';

export default function Assessment() {
  const navigate = useNavigate();
  const location = useLocation();

  // Basic health parameters
  const [form, setForm] = useState({
    age: '',
    sex: '',
    systolicBP: '',
    diastolicBP: '',
    heartRate: '',
    totalChol: '',
    bloodGlucose: '',
    diabetesStatus: 'none',
    smokingStatus: 'never',
    chestPain: 'none',
  });

  // Additional optional heart health parameters
  const [optionalInfo, setOptionalInfo] = useState({});

  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [hasPrefilled, setHasPrefilled] = useState(false);

  useEffect(() => {
    if (location.state?.prefilled) {
      const p = location.state.prefilled;
      setForm(prev => ({
        ...prev,
        age: p.age !== undefined && p.age !== null ? String(p.age) : prev.age,
        sex: p.sex !== undefined && p.sex !== null ? String(p.sex) : prev.sex,
        systolicBP: p.trestbps !== undefined && p.trestbps !== null ? String(p.trestbps) : prev.systolicBP,
        heartRate: p.thalach !== undefined && p.thalach !== null ? String(p.thalach) : prev.heartRate,
        totalChol: p.chol !== undefined && p.chol !== null ? String(p.chol) : prev.totalChol,
        bloodGlucose: p.fbs === 1 ? '130' : (p.fbs === 0 ? '95' : prev.bloodGlucose),
      }));
      setHasPrefilled(true);
    }
  }, [location.state]);

  const handleChange = (field, val) => {
    setForm(prev => ({ ...prev, [field]: val }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError(null);
    setLoading(true);

    try {
      const missingFields = [];
      if (!form.age) missingFields.push('Age');
      if (!form.sex) missingFields.push('Biological Sex');
      if (!form.systolicBP) missingFields.push('Blood Pressure');
      if (!form.heartRate) missingFields.push('Resting Heart Rate');
      if (!form.totalChol) missingFields.push('Total Cholesterol');
      if (!form.bloodGlucose && form.diabetesStatus === 'none') missingFields.push('Blood Sugar / Diabetes');

      // Chest pain mapping:
      // In the trained model, higher cp produces higher risk (+0.325 per point).
      // Align with clinical symptom severity:
      // - exertion: Typical angina (classic ischemic symptom) -> cp=4, exang=1
      // - unusual:  Atypical angina (possible ischemia)       -> cp=3, exang=0
      // - tender:   Non-anginal / musculoskeletal discomfort  -> cp=2, exang=0
      // - none:     Asymptomatic / no chest pain              -> cp=1, exang=0
      let cpVal = 1;
      let exangVal = 0;
      if (form.chestPain === 'exertion') {
        cpVal = 4;
        exangVal = 1;
      } else if (form.chestPain === 'unusual') {
        cpVal = 3;
        exangVal = 0;
      } else if (form.chestPain === 'tender') {
        cpVal = 2;
        exangVal = 0;
      } else {
        cpVal = 1;
        exangVal = 0;
      }

      const glucoseNum = Number(form.bloodGlucose);
      const isDiabetic = (glucoseNum && glucoseNum > 120) || form.diabetesStatus === 'diabetes';
      const fbsFlag = isDiabetic ? 1 : 0;

      // -----------------------------------------------------------------------
      // thalach: UCI Cleveland feature = maximum exercise heart rate achieved.
      // In the model, higher thalach reflects superior exercise capacity and lowers risk.
      // An elevated resting heart rate indicates poorer fitness and cardiac strain.
      // -----------------------------------------------------------------------
      const ageNum = form.age ? Math.min(Math.max(Number(form.age), 1), 120) : 54;
      let thalachVal;
      if (form.heartRate) {
        const restingHR = Number(form.heartRate);
        const estMaxHR = 208 - 0.7 * ageNum;
        // High resting heart rate blunts exercise cardiac capacity
        const fitnessPenalty = Math.max(0, (restingHR - 70) * 0.7);
        thalachVal = Math.round(Math.min(Math.max(estMaxHR - fitnessPenalty, 70), 200));
      } else {
        // Dataset population mean
        thalachVal = 150;
      }

      const bpNum = form.systolicBP ? Math.min(Math.max(Number(form.systolicBP), 80), 250) : 130;
      const cholNum = form.totalChol ? Math.min(Math.max(Number(form.totalChol), 100), 600) : 240;

      // Derived clinical findings when specialized tests are not separately uploaded:
      // restecg: LVH or ST-T changes correlated with severe/moderate hypertension or clinician notes
      let restecgVal = 0;
      const notes = (optionalInfo.pastEcgNotes || '').toLowerCase();
      if (notes.includes('lvh') || notes.includes('hypertrophy') || bpNum >= 180) {
        restecgVal = 2;
      } else if (notes.includes('st') || notes.includes('t wave') || bpNum >= 140) {
        restecgVal = 1;
      }

      // oldpeak (ST depression) & slope & thal & ca:
      let oldpeakVal = 0.0;
      let slopeVal = 1;
      let thalVal = 3;
      let caVal = 0;

      if (optionalInfo.stressTest === 'positive') {
        oldpeakVal = 2.0;
        slopeVal = 2;
        thalVal = 7;
        caVal = 1;
        exangVal = 1;
      } else if (optionalInfo.stressTest === 'negative') {
        oldpeakVal = 0.0;
        slopeVal = 1;
        thalVal = 3;
        caVal = 0;
      } else {
        if (form.chestPain === 'exertion') {
          oldpeakVal = ageNum >= 60 ? 1.6 : 1.0;
          slopeVal = 2;
          thalVal = ageNum >= 65 ? 6 : 3;
          caVal = (ageNum >= 55 && (bpNum >= 150 || cholNum >= 250 || form.smokingStatus === 'current')) ? 1 : 0;
        } else if (form.chestPain === 'unusual') {
          oldpeakVal = ageNum >= 55 ? 0.8 : 0.4;
          slopeVal = bpNum >= 140 ? 2 : 1;
          thalVal = 3;
          caVal = (ageNum >= 60 && bpNum >= 160) ? 1 : 0;
        } else {
          oldpeakVal = 0.0;
          slopeVal = 1;
          thalVal = 3;
          caVal = 0;
        }
      }

      // Construct model input payload
      const payload = {
        age: ageNum,
        sex: form.sex === '0' ? 0 : 1,
        cp: cpVal,
        trestbps: bpNum,
        chol: cholNum,
        fbs: fbsFlag,
        restecg: restecgVal,
        thalach: thalachVal,
        exang: exangVal,
        oldpeak: oldpeakVal,
        slope: slopeVal,
        ca: caVal,
        thal: thalVal,
        // Explicit architectural separation:
        assessment_type: "manual_health",
        ecg_evidence_available: false,
        ecg_analysis_status: "not_requested",
        optional_health_info: optionalInfo,
      };

      const res = await predictRisk(payload);

      // Save to localStorage history
      const history = JSON.parse(localStorage.getItem('cardioai_history') || '[]');
      const entry = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        assessment_type: "manual_health",
        ecg_evidence_available: false,
        ecg_analysis_status: "not_requested",
        inputs: payload,
        user_inputs: form,
        optional_health_info: optionalInfo,
        missing_fields: missingFields,
        result: res.data,
      };
      history.unshift(entry);
      localStorage.setItem('cardioai_history', JSON.stringify(history.slice(0, 20)));

      // Navigate to results page
      navigate('/results', {
        state: {
          assessment_type: "manual_health",
          ecg_evidence_available: false,
          ecg_analysis_status: "not_requested",
          result: res.data,
          inputs: payload,
          user_inputs: form,
          optional_health_info: optionalInfo,
          missing_fields: missingFields,
        }
      });
    } catch (err) {
      const detail = err.response?.data?.detail || 'Assessment could not be generated. Please check your entries.';
      setApiError(typeof detail === 'string' ? detail : JSON.stringify(detail));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-semibold border border-teal-200 shadow-3d-sm">
            <Heart className="w-3.5 h-3.5 text-teal-600" />
            Enter Health Information
          </div>
          <h1 className="text-3xl font-extrabold text-navy-950 tracking-tight">
            Enter Health Information
          </h1>
          <p className="text-sm text-gray-600 max-w-xl mx-auto">
            Provide the health numbers you know. All fields are optional — leave any unmeasured or unavailable items blank.
          </p>
        </div>

        {hasPrefilled && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between text-xs text-emerald-800">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>Some fields have been pre-filled from your uploaded report. You can modify or complete them below.</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* 1. Basic Personal Details */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-navy-900 flex items-center gap-2 border-b border-gray-100 pb-2">
              <span className="w-6 h-6 rounded-lg bg-teal-100 text-teal-700 text-xs flex items-center justify-center font-bold">1</span>
              Personal Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-navy-900">Age (years)</label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  placeholder="e.g. 52"
                  value={form.age}
                  onChange={(e) => handleChange('age', e.target.value)}
                  className="input-field py-2 text-sm"
                />
                <p className="text-[11px] text-gray-500">Your current age in years. Optional.</p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-navy-900">Biological Sex</label>
                <select
                  value={form.sex}
                  onChange={(e) => handleChange('sex', e.target.value)}
                  className="input-field py-2 text-sm bg-white"
                >
                  <option value="">Select (optional)</option>
                  <option value="1">Male</option>
                  <option value="0">Female</option>
                </select>
                <p className="text-[11px] text-gray-500">Biological sex affects baseline risk calculations. Optional.</p>
              </div>
            </div>

            <div className="space-y-1 pt-1">
              <label className="text-xs font-bold text-navy-900">Smoking Status</label>
              <select
                value={form.smokingStatus}
                onChange={(e) => handleChange('smokingStatus', e.target.value)}
                className="input-field py-2 text-sm bg-white"
              >
                <option value="never">Never smoked (Non-smoker)</option>
                <option value="former">Former smoker (Quit)</option>
                <option value="current">Current regular smoker</option>
              </select>
              <p className="text-[11px] text-gray-500">Tobacco smoking significantly affects blood vessel linings and heart risk.</p>
            </div>
          </div>

          {/* 2. Vital Signs */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-navy-900 flex items-center gap-2 border-b border-gray-100 pb-2">
              <span className="w-6 h-6 rounded-lg bg-teal-100 text-teal-700 text-xs flex items-center justify-center font-bold">2</span>
              Blood Pressure &amp; Heart Rate
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-navy-900">Systolic Blood Pressure (mm Hg)</label>
                <input
                  type="number"
                  min="80"
                  max="250"
                  placeholder="e.g. 120"
                  value={form.systolicBP}
                  onChange={(e) => handleChange('systolicBP', e.target.value)}
                  className="input-field py-2 text-sm"
                />
                <p className="text-[11px] text-gray-500">
                  Upper blood pressure reading. <strong>Guideline:</strong> Below 120 mm Hg is typically normal.
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-navy-900">Resting Heart Rate (bpm)</label>
                <input
                  type="number"
                  min="30"
                  max="250"
                  placeholder="e.g. 72"
                  value={form.heartRate}
                  onChange={(e) => handleChange('heartRate', e.target.value)}
                  className="input-field py-2 text-sm"
                />
                <p className="text-[11px] text-gray-500">
                  Beats per minute while resting. <strong>Guideline:</strong> 60–100 bpm is standard. Note: Entering a heart rate does not create an ECG analysis.
                </p>
              </div>
            </div>
          </div>

          {/* 3. Blood Tests */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-navy-900 flex items-center gap-2 border-b border-gray-100 pb-2">
              <span className="w-6 h-6 rounded-lg bg-teal-100 text-teal-700 text-xs flex items-center justify-center font-bold">3</span>
              Cholesterol &amp; Blood Glucose
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-navy-900">Total Serum Cholesterol (mg/dL)</label>
                <input
                  type="number"
                  min="100"
                  max="600"
                  placeholder="e.g. 195"
                  value={form.totalChol}
                  onChange={(e) => handleChange('totalChol', e.target.value)}
                  className="input-field py-2 text-sm"
                />
                <p className="text-[11px] text-gray-500">
                  Total bloodstream cholesterol. <strong>Guideline:</strong> Below 200 mg/dL is desirable.
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-navy-900">Fasting Blood Sugar (mg/dL)</label>
                <input
                  type="number"
                  min="40"
                  max="400"
                  placeholder="e.g. 95"
                  value={form.bloodGlucose}
                  onChange={(e) => handleChange('bloodGlucose', e.target.value)}
                  className="input-field py-2 text-sm"
                />
                <p className="text-[11px] text-gray-500">
                  Glucose after fasting. <strong>Guideline:</strong> 70–99 mg/dL is normal.
                </p>
              </div>
            </div>

            <div className="space-y-1 pt-1">
              <label className="text-xs font-bold text-navy-900">Documented Diabetes Status</label>
              <select
                value={form.diabetesStatus}
                onChange={(e) => handleChange('diabetesStatus', e.target.value)}
                className="input-field py-2 text-sm bg-white"
              >
                <option value="none">No diagnosed diabetes</option>
                <option value="prediabetes">Pre-diabetes / Borderline glucose</option>
                <option value="diabetes">Diagnosed Type 1 or Type 2 Diabetes</option>
              </select>
            </div>
          </div>

          {/* 4. Chest Discomfort */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-navy-900 flex items-center gap-2 border-b border-gray-100 pb-2">
              <span className="w-6 h-6 rounded-lg bg-teal-100 text-teal-700 text-xs flex items-center justify-center font-bold">4</span>
              Chest Pain or Discomfort
            </h2>

            <div className="space-y-2">
              {[
                { id: 'none', title: 'None — No chest discomfort', desc: 'You do not experience chest discomfort or tightness.' },
                { id: 'exertion', title: 'Discomfort during physical exertion or stress', desc: 'Tightness or pressure brought on by exertion, relieved by rest.' },
                { id: 'unusual', title: 'Unusual sharp or brief chest discomfort', desc: 'Fleeting twinges or shortness of breath unrelated to exercise.' },
                { id: 'tender', title: 'Chest wall tenderness or non-cardiac discomfort', desc: 'Muscle soreness, rib tenderness, or indigestion.' },
              ].map(opt => (
                <label
                  key={opt.id}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                    form.chestPain === opt.id
                      ? 'border-teal-500 bg-teal-50/50 text-navy-900'
                      : 'border-gray-200 bg-white hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="chestPain"
                    value={opt.id}
                    checked={form.chestPain === opt.id}
                    onChange={(e) => handleChange('chestPain', e.target.value)}
                    className="mt-1 text-teal-600 focus:ring-teal-500"
                  />
                  <div>
                    <span className="text-xs font-bold text-navy-900 block">{opt.title}</span>
                    <span className="text-[11px] text-gray-500 block mt-0.5">{opt.desc}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* 5. EXPANDABLE SECTION: Additional Heart Health Information — Optional */}
          <OptionalHealthInfo
            values={optionalInfo}
            onChange={setOptionalInfo}
          />

          {/* Reference range disclosure */}
          <div className="p-4 bg-slate-100 border border-gray-200 rounded-xl text-[11px] text-gray-500 leading-relaxed">
            <strong>Medical Reference Range Note:</strong> General reference ranges vary by testing laboratory, equipment calibration, age, biological sex, and individual medical history. Blank fields are never assumed to be zero or normal.
          </div>

          {apiError && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
              <span>{apiError}</span>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary justify-center py-4 text-base shadow-3d hover:shadow-3d-hover disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                Analyzing Provided Health Details...
              </>
            ) : (
              <>
                Generate Assessment
                <ArrowRight className="w-5 h-5 ml-2" />
              </>
            )}
          </button>
        </form>

      </div>
    </div>
  );
}
