import React, { useState } from 'react';
import { Shield, Lock, Trash2, CheckCircle, AlertCircle, EyeOff, Server, Database } from 'lucide-react';

export default function Privacy() {
  const [cleared, setCleared] = useState(false);

  const handleClearLocalData = () => {
    if (window.confirm('Delete all locally stored CardioAI assessment history and tokens from your browser?')) {
      localStorage.removeItem('cardioai_history');
      localStorage.removeItem('cardioai_token');
      setCleared(true);
      setTimeout(() => setCleared(false), 5000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-10">

        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 text-teal-700 text-xs font-semibold uppercase tracking-wider border border-teal-200">
            <Shield className="w-4 h-4 text-teal-600" /> Transparent Data Stewardship
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-navy-950 tracking-tight">
            Privacy Policy &amp; Data Protection
          </h1>
          <p className="text-gray-600 text-base max-w-2xl mx-auto">
            Your personal health metrics belong to you. CardioAI is architected with strict client-first boundaries and zero monetization of health data.
          </p>
        </div>

        {cleared && (
          <div className="p-4 bg-teal-50 border border-teal-200 text-teal-800 rounded-xl text-sm flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-teal-600" />
            All local storage records have been permanently cleared from this device.
          </div>
        )}

        {/* Core Principles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center mb-3">
              <EyeOff className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-navy-900 text-sm">No Third-Party AI APIs</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Medical inputs and documents are never forwarded to commercial LLMs or external cloud endpoints (e.g. OpenAI or Anthropic).
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center mb-3">
              <Server className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-navy-900 text-sm">Ephemeral File Processing</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Laboratory reports uploaded for parameter extraction are processed in temporary memory and deleted immediately after text parsing.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center mb-3">
              <Database className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-navy-900 text-sm">Client-Side Persistence</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Assessment results in unauthenticated mode exist solely inside your browser's private local storage on this computer.
            </p>
          </div>
        </div>

        {/* Detailed Sections */}
        <div className="bg-white rounded-2xl p-6 sm:p-10 border border-gray-100 shadow-sm space-y-8 text-sm text-gray-700">
          
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-navy-950">1. Information We Process</h2>
            <p className="text-xs text-gray-600 leading-relaxed">
              To calculate risk estimates, the application processes the 13 clinical attributes required by the machine-learning pipeline: age, sex, chest pain category, resting blood pressure, serum cholesterol, fasting blood sugar status, resting electrocardiogram result, maximum exercise heart rate, exercise-induced angina, ST depression (oldpeak), ST slope, major fluoroscopy vessels, and thalassemia classification.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-navy-950">2. How Data is Stored</h2>
            <p className="text-xs text-gray-600 leading-relaxed">
              In standard demo mode, CardioAI maintains no database records of patient names or identifiers. Assessment runs are stored in your device's browser <code className="bg-gray-100 px-1 py-0.5 rounded text-teal-700 font-mono text-[11px]">localStorage</code> for your personal review. Browser storage is convenient for demos, but is not encrypted like a clinical Electronic Health Record (EHR) system.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-navy-950">3. Document Upload Handling</h2>
            <p className="text-xs text-gray-600 leading-relaxed">
              When using the Medical Report feature, documents (PDFs or images) are uploaded to a protected, temporary server folder, processed using local open-source libraries (PyMuPDF / Pillow), and then immediately removed. No permanent copies or searchable indices are retained.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-navy-950">4. User Control &amp; Deletion Rights</h2>
            <p className="text-xs text-gray-600 leading-relaxed">
              You retain total control over your test runs. You may purge all saved records and credentials at any time using the one-click wipe control below.
            </p>
            <div className="pt-2">
              <button
                onClick={handleClearLocalData}
                className="btn-secondary text-red-600 border-red-200 hover:bg-red-50 text-xs py-2 px-4"
              >
                <Trash2 className="w-4 h-4 mr-1.5" />
                Clear All Local Health Data From Browser
              </button>
            </div>
          </section>

          <section className="space-y-3 border-t border-gray-100 pt-6">
            <h2 className="text-lg font-bold text-navy-950">5. Regulatory Status</h2>
            <p className="text-xs text-gray-600 leading-relaxed">
              CardioAI is an educational software development project and does not claim HIPAA, GDPR-Health, or CDSCO medical device compliance certification. It should never be used as a repository for confidential patient records in hospital workflows.
            </p>
          </section>

        </div>

      </div>
    </div>
  );
}

