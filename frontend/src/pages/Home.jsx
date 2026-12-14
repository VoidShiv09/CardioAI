import React from 'react';
import { Link } from 'react-router-dom';
import {
  Heart, FileText, ArrowRight, Shield, CheckCircle,
  Upload, Activity, Sparkles, Stethoscope, ChevronRight,
  Lock, Layers, BarChart3, Database
} from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-teal-50/20 py-10 sm:py-16 px-4 sm:px-6 lg:px-8 space-y-16">
      <div className="max-w-6xl mx-auto space-y-16">

        {/* HERO SECTION */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pt-4">

          {/* Left Text Column */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-50 to-emerald-50 text-teal-800 text-xs font-bold px-3.5 py-1.5 rounded-full border border-teal-200/80 shadow-3d-sm">
              <Sparkles className="w-3.5 h-3.5 text-teal-600 animate-pulse" />
              <span>Next-Gen Heart Health Intelligence</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-navy-950 tracking-tight leading-[1.1]">
                Cardio<span className="text-teal-600">AI</span>
                <span className="block text-2xl sm:text-3xl lg:text-4xl mt-3">
                  AI-Powered Heart Health Education
                </span>
              </h1>

              <p className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-700 tracking-tight">
                Intelligent Insights for a Healthier Heart.
              </p>
            </div>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
              CardioAI is an educational cardiovascular health platform
              that helps users understand heart health measurements,
              explore cardiovascular risk factors, and interpret
              information from medical reports and ECG documents
              using AI-powered tools.
            </p>

            {/* Main Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <Link
                to="/assessment"
                className="w-full sm:w-auto btn-primary justify-center text-sm sm:text-base py-3.5 px-7 shadow-3d hover:shadow-3d-hover"
              >
                <span>Start Health Assessment</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>

              <a
                href="#features"
                className="w-full sm:w-auto btn-secondary justify-center text-sm sm:text-base py-3.5 px-6"
              >
                Explore Features
              </a>
            </div>

            {/* Privacy & Educational Disclaimer */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2 text-xs text-slate-500">
              <span className="flex items-center gap-1.5 font-medium">
                <Lock className="w-3.5 h-3.5 text-teal-600" />
                Privacy-Conscious Platform
              </span>
              <span className="text-slate-300">•</span>
              <span className="flex items-center gap-1.5 font-medium">
                <Shield className="w-3.5 h-3.5 text-royal-600" />
                Educational Platform
              </span>
            </div>
          </div>

          {/* Right 3D Visual Artwork Column */}
          <div className="lg:col-span-5 relative flex items-center justify-center">

            <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-gradient-to-tr from-teal-200/40 via-cyan-100/30 to-rose-200/30 blur-3xl -z-10" />

            <div className="relative w-72 sm:w-84 h-80 sm:h-96 flex items-center justify-center">

              <div className="absolute w-64 h-64 sm:w-76 sm:h-76 rounded-full border-2 border-teal-400/20 animate-pulse-slow" />
              <div className="absolute w-52 h-52 sm:w-64 sm:h-64 rounded-full border border-teal-500/10" />

              <div className="relative group cursor-pointer transition-transform duration-500 hover:scale-105">
                <svg
                  viewBox="0 0 200 200"
                  className="w-48 sm:w-60 h-48 sm:h-60 drop-shadow-[0_20px_35px_rgba(13,148,136,0.3)] filter"
                >
                  <defs>
                    <radialGradient id="heartVolumetric" cx="40%" cy="35%" r="65%">
                      <stop offset="0%" stopColor="#2DD4BF" />
                      <stop offset="30%" stopColor="#0D9488" />
                      <stop offset="70%" stopColor="#0F766E" />
                      <stop offset="100%" stopColor="#115E59" />
                    </radialGradient>

                    <linearGradient id="specularGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.8" />
                      <stop offset="50%" stopColor="#CCFBF1" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#14B8A6" stopOpacity="0" />
                    </linearGradient>

                    <filter id="soft3DShadow" x="-20%" y="-20%" width="140%" height="140%">
                      <feDropShadow dx="0" dy="12" stdDeviation="10" floodColor="#0F172A" floodOpacity="0.18" />
                    </filter>
                  </defs>

                  <path
                    d="M 100,165 C 55,130 20,95 20,60 A 38,38 0 0,1 100,42 A 38,38 0 0,1 180,60 C 180,95 145,130 100,165 Z"
                    fill="url(#heartVolumetric)"
                    filter="url(#soft3DShadow)"
                  />

                  <path
                    d="M 90,38 C 90,20 110,20 110,38"
                    fill="none"
                    stroke="#14B8A6"
                    strokeWidth="8"
                    strokeLinecap="round"
                  />

                  <path
                    d="M 105,35 C 105,15 125,18 123,38"
                    fill="none"
                    stroke="#2DD4BF"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />

                  <path
                    d="M 45,55 C 40,75 55,100 80,125 C 65,105 55,85 52,62 A 15,15 0 0,1 70,48 C 55,48 45,52 45,55 Z"
                    fill="url(#specularGlow)"
                  />

                  <path
                    d="M 40,88 L 75,88 L 84,72 L 94,106 L 104,60 L 114,94 L 122,88 L 160,88"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="ecg-line"
                  />
                </svg>
              </div>

              {/* Example Resting Pulse */}
              <div className="absolute top-2 -left-4 sm:-left-8 bg-white/90 backdrop-blur-md p-3 rounded-2xl border border-slate-200/80 shadow-3d-hover animate-float-slow">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
                    <Activity className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase text-slate-400 block tracking-wider">
                      Example Resting Pulse
                    </span>
                    <span className="text-xs font-black text-navy-950">
                      72 bpm
                    </span>
                  </div>
                </div>
              </div>

              {/* Example Blood Pressure */}
              <div className="absolute -bottom-2 -right-4 sm:-right-8 bg-white/90 backdrop-blur-md p-3 rounded-2xl border border-slate-200/80 shadow-3d-hover animate-float-reverse">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
                    <Heart className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase text-slate-400 block tracking-wider">
                      Example Blood Pressure
                    </span>
                    <span className="text-xs font-black text-navy-950">
                      118/76 mm Hg
                    </span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ENTRY CARDS */}
        <section className="space-y-4">
          <div className="text-center space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Get Started in Seconds
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-950 tracking-tight">
              Choose How You Want to Begin
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">

            <Link
              to="/assessment"
              className="card-3d p-6 sm:p-8 flex flex-col justify-between group border-teal-200/60 bg-gradient-to-br from-white via-white to-teal-50/30"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center shadow-3d-sm group-hover:scale-110 transition-transform">
                  <Heart className="w-6 h-6 text-teal-700" />
                </div>

                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-700 block mb-1">
                    Option 1 — Manual Form
                  </span>

                  <h3 className="text-xl font-black text-navy-950 group-hover:text-teal-700 transition-colors">
                    1. Enter Health Information
                  </h3>

                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    Enter measurements such as blood pressure, cholesterol,
                    pulse, and glucose. Available fields can be completed
                    without guessing missing measurements.
                  </p>
                </div>
              </div>

              <div className="pt-6 flex items-center justify-between text-xs font-bold text-teal-700 border-t border-slate-100 mt-6">
                <span>Start Health Details Form</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
              </div>
            </Link>

            <Link
              to="/reports"
              className="card-3d p-6 sm:p-8 flex flex-col justify-between group border-slate-200/80 bg-gradient-to-br from-white via-white to-navy-50/20"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-navy-100 text-navy-900 flex items-center justify-center shadow-3d-sm group-hover:scale-110 transition-transform">
                  <Upload className="w-6 h-6 text-navy-900" />
                </div>

                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-navy-700 block mb-1">
                    Option 2 — Document Upload
                  </span>

                  <h3 className="text-xl font-black text-navy-950 group-hover:text-royal-600 transition-colors">
                    2. Upload Medical Documents
                  </h3>

                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    Upload supported PDF, JPG, or PNG documents.
                    CardioAI can extract available test information
                    and help organize measurements for educational review.
                  </p>
                </div>
              </div>

              <div className="pt-6 flex items-center justify-between text-xs font-bold text-navy-900 group-hover:text-royal-600 border-t border-slate-100 mt-6 transition-colors">
                <span>Upload Reports &amp; ECG Strips</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
              </div>
            </Link>

          </div>
        </section>

        {/* FEATURES AND WORKFLOW */}
        <section id="features" className="space-y-8 pt-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Simple 3-Step Process
            </span>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-950 tracking-tight">
              How CardioAI Helps You Understand Heart Health
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            <div className="card-3d p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 font-black text-sm flex items-center justify-center border border-teal-200/60 shadow-3d-sm">
                1
              </div>

              <h3 className="text-base font-bold text-navy-950">
                Provide Your Information
              </h3>

              <p className="text-xs text-slate-600 leading-relaxed">
                Upload supported blood test reports, clinic summaries,
                and ECG documents, or enter available measurements manually.
              </p>
            </div>

            <div className="card-3d p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-royal-50 text-royal-700 font-black text-sm flex items-center justify-center border border-royal-200/60 shadow-3d-sm">
                2
              </div>

              <h3 className="text-base font-bold text-navy-950">
                Automatic Information Extraction
              </h3>

              <p className="text-xs text-slate-600 leading-relaxed">
                CardioAI processes supported documents to extract available
                measurements, laboratory values, and relevant information
                for educational review.
              </p>
            </div>

            <div className="card-3d p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-700 font-black text-sm flex items-center justify-center border border-violet-200/60 shadow-3d-sm">
                3
              </div>

              <h3 className="text-base font-bold text-navy-950">
                Understandable Results
              </h3>

              <p className="text-xs text-slate-600 leading-relaxed">
                Explore educational summaries of available measurements
                and cardiovascular risk factors in understandable language.
              </p>
            </div>

          </div>
        </section>

        {/* SUPPORTED DOCUMENTS */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-3d space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-navy-950 flex items-center gap-2">
              <FileText className="w-5 h-5 text-teal-600" />
              Supported Medical Documents (PDF, JPG, PNG)
            </h2>

            <span className="text-xs text-slate-400">
              Document processing capabilities
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="font-bold text-navy-950 block">
                Lipid Profiles
              </span>
              <p className="text-[11px] text-slate-500">
                Total cholesterol, LDL, HDL, triglycerides
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="font-bold text-navy-950 block">
                Metabolic Panels
              </span>
              <p className="text-[11px] text-slate-500">
                Fasting glucose, blood sugar, HbA1c
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="font-bold text-navy-950 block">
                12-Lead ECG Documents
              </span>
              <p className="text-[11px] text-slate-500">
                Ventricular rate, PR, QRS, QT/QTc, electrical axes
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="font-bold text-navy-950 block">
                Vital Signs &amp; Echo
              </span>
              <p className="text-[11px] text-slate-500">
                Blood pressure records, ejection fraction
              </p>
            </div>

          </div>
        </section>

        {/* EDUCATIONAL DISCLAIMER */}
        <section className="bg-teal-50/70 border border-teal-100 rounded-2xl p-6 space-y-2">
          <h2 className="text-lg font-bold text-navy-950">
            Important Health Information
          </h2>

          <p className="text-sm text-slate-600 leading-relaxed">
            CardioAI is designed for educational and informational purposes
            only. Its AI-generated insights and risk estimates are not
            medical diagnoses and should not replace professional medical
            advice, clinical evaluation, or treatment. Always consult a
            qualified healthcare professional about health concerns.
          </p>
        </section>

      </div>
    </div>
  );
}
