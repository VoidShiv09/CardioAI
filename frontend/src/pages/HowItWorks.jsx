import React from 'react';
import { Link } from 'react-router-dom';
import { 
  FileCheck, Cpu, BarChart3, Stethoscope, 
  ShieldCheck, HelpCircle, ArrowRight, AlertTriangle, Database, CheckCircle2 
} from 'lucide-react';

export default function HowItWorks() {
  const steps = [
    {
      num: '01',
      icon: FileCheck,
      title: 'Enter Clinical Parameters or Upload Report',
      desc: 'Submit your 13 supported cardiac test markers (such as blood pressure, cholesterol, resting ECG, and maximum heart rate), or extract them automatically from a laboratory PDF or image.',
    },
    {
      num: '02',
      icon: CheckCircle2,
      title: 'Review and Confirm Extracted Data',
      desc: 'Verify every value before evaluation. The platform never sends unconfirmed data to the prediction engine and allows manual editing of any parameter.',
    },
    {
      num: '03',
      icon: Cpu,
      title: 'Machine-Learning Pipeline Execution',
      desc: 'The backend FastAPI service scales continuous inputs using a fitted StandardScaler and passes the full 13-feature vector through the trained scikit-learn classifier pipeline.',
    },
    {
      num: '04',
      icon: BarChart3,
      title: 'Pattern-Based Probability Calculation',
      desc: 'The model outputs a calibrated probability score comparing your input vector against statistical patterns observed in historical clinical dataset records.',
    },
    {
      num: '05',
      icon: ShieldCheck,
      title: 'Explanatory Feature Importance Display',
      desc: 'Review which clinical markers (e.g. ST depression, major vessels, or cholesterol) carried the highest relative weight in generating the mathematical estimate.',
    },
    {
      num: '06',
      icon: Stethoscope,
      title: 'Consult Qualified Healthcare Professionals',
      desc: 'Educational model outputs provide preventive awareness and discussions points, never a clinical diagnosis or treatment prescription.',
    },
  ];

  const faqs = [
    {
      q: 'Is CardioAI a certified medical diagnostic device?',
      a: 'No. CardioAI is strictly an educational machine-learning demonstration platform. It has not been clinically validated by regulatory authorities (such as the FDA or CDSCO) and cannot replace examination by a qualified cardiologist.',
    },
    {
      q: 'What dataset was used to train the machine-learning model?',
      a: 'The model was trained on the benchmark UCI Cleveland Heart Disease Dataset, collected by Dr. Robert Detrano and colleagues at the Cleveland Clinic Foundation. It contains 303 patient records with 13 clinical features.',
    },
    {
      q: 'Does the application store my uploaded medical reports?',
      a: 'No. Medical PDF and image uploads are parsed in temporary memory to extract numbers and are deleted immediately upon completion. CardioAI does not retain your medical documents or send them to external AI APIs.',
    },
    {
      q: 'Why does the tool require 13 specific health parameters?',
      a: 'Because the underlying scikit-learn model was trained on the 13 clinical features defined in the Cleveland dataset. Supplying these specific markers ensures mathematical consistency with the trained model pipeline.',
    },
    {
      q: 'Can a low risk estimate guarantee I am free from heart disease?',
      a: 'No. A low risk score indicates only that the submitted numerical parameters resemble the non-disease patterns in the historical training sample. Only comprehensive in-person medical tests can evaluate individual cardiovascular health.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-12">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 text-teal-700 text-xs font-semibold uppercase tracking-wider border border-teal-200">
            <Cpu className="w-4 h-4" /> Assessment Architecture
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-navy-950 tracking-tight">
            How CardioAI Works
          </h1>
          <p className="text-gray-600 text-base max-w-2xl mx-auto">
            From clinical parameter input to machine-learning estimation: an honest, transparent breakdown of the data science and engineering behind CardioAI.
          </p>
        </div>

        {/* Medical Notice */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-4 text-xs text-amber-900 leading-relaxed">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <strong>Educational Transparency Notice:</strong> CardioAI estimates cardiovascular risk using historical data correlation, not biological causation or medical diagnosis. It does not replace clinical judgment, laboratory testing, or in-person physician visits.
          </div>
        </div>

        {/* 6 Step Sequence */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-navy-950 text-center sm:text-left">
            The 6-Step Assessment Journey
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {steps.map((st, idx) => {
              const IconComp = st.icon;
              return (
                <div key={idx} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm relative overflow-hidden group hover:border-teal-300 transition-colors">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-black text-teal-600/40 group-hover:text-teal-600 transition-colors font-mono">
                      {st.num}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                      <IconComp className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-navy-900 mb-2">{st.title}</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">{st.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Technical Deep Dive */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-teal-600" />
            <h2 className="text-xl font-bold text-navy-950">Machine-Learning Pipeline Specifications</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-gray-600 pt-2">
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-1">
              <span className="font-bold text-navy-900 block">Dataset Provenance</span>
              <p>UCI Cleveland Heart Disease Repository (303 instances, 13 clinical attributes). Cleaned and binarized.</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-1">
              <span className="font-bold text-navy-900 block">Preprocessing Architecture</span>
              <p>scikit-learn ColumnTransformer applying StandardScaler to continuous metrics while passing binary markers.</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-1">
              <span className="font-bold text-navy-900 block">Model Evaluation</span>
              <p>Evaluated on held-out test splits with Stratified K-Fold cross validation. Real ROC-AUC and F1 scores reported.</p>
            </div>
          </div>
        </div>

        {/* FAQ Accordion-Style */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-teal-600" />
            <h2 className="text-2xl font-bold text-navy-950">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div key={idx} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm space-y-1.5">
                <h3 className="text-sm font-bold text-navy-900">{faq.q}</h3>
                <p className="text-xs text-gray-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="bg-teal-700 text-white rounded-2xl p-8 text-center space-y-4 shadow-md">
          <h2 className="text-2xl font-bold">Explore Your Cardiovascular Metrics</h2>
          <p className="text-teal-100 text-sm max-w-md mx-auto">
            Experience our 13-feature machine learning estimation model in action.
          </p>
          <div className="pt-2">
            <Link to="/assessment" className="btn-primary bg-white text-teal-800 hover:bg-teal-50">
              Start Heart Assessment <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}

