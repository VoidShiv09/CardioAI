import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  Cell, PieChart, Pie, Legend 
} from 'recharts';
import { 
  Globe, MapPin, TrendingUp, AlertCircle, ExternalLink, 
  Shield, BookOpen, Activity, Heart 
} from 'lucide-react';
import { getStatistics } from '../services/api';

const COMPARISON_DATA = [
  { metric: 'Annual CVD Deaths (Millions)', Global: 17.9, India: 4.77 },
  { metric: '% of All Deaths', Global: 32.0, India: 28.1 },
];

const RISK_FACTOR_PREVALENCE = [
  { name: 'High Blood Pressure', percentage: 29.8, fill: '#0d9488' },
  { name: 'Elevated Cholesterol', percentage: 22.4, fill: '#14b8a6' },
  { name: 'Tobacco Use', percentage: 21.0, fill: '#0284c7' },
  { name: 'Diabetes Mellitus', percentage: 11.4, fill: '#6366f1' },
  { name: 'Physical Inactivity', percentage: 41.3, fill: '#f59e0b' },
];

export default function Statistics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStatistics()
      .then(res => setData(res.data))
      .catch(err => console.warn('Using local statistics fallback', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-10">

        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 text-teal-700 text-xs font-semibold uppercase tracking-wider border border-teal-200">
            <Globe className="w-4 h-4" /> Sourced Epidemiological Data
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-navy-950 tracking-tight">
            Global &amp; India Cardiovascular Statistics
          </h1>
          <p className="text-gray-600 text-base max-w-2xl mx-auto">
            Cardiovascular diseases (CVDs) remain the world's and India's number one cause of mortality. All statistics are sourced from verifiable public health agencies.
          </p>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-gray-500 text-xs uppercase tracking-wider font-semibold">
              <span className="flex items-center gap-1"><Globe className="w-4 h-4 text-teal-600" /> Global Deaths</span>
              <span className="badge bg-teal-50 text-teal-700">WHO 2023</span>
            </div>
            <p className="text-3xl font-extrabold text-navy-950">17.9 Million</p>
            <p className="text-xs text-gray-500">Annual deaths globally from cardiovascular diseases (~32% of all global deaths).</p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-gray-500 text-xs uppercase tracking-wider font-semibold">
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4 text-teal-600" /> India Annual Deaths</span>
              <span className="badge bg-teal-50 text-teal-700">ICMR 2023</span>
            </div>
            <p className="text-3xl font-extrabold text-teal-700">4.77 Million</p>
            <p className="text-xs text-gray-500">Accounts for ~26.6% of the global CVD mortality burden.</p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-gray-500 text-xs uppercase tracking-wider font-semibold">
              <span className="flex items-center gap-1"><TrendingUp className="w-4 h-4 text-teal-600" /> India Mortality Rate</span>
              <span className="badge bg-teal-50 text-teal-700">MoHFW</span>
            </div>
            <p className="text-3xl font-extrabold text-navy-950">272 / 100k</p>
            <p className="text-xs text-gray-500">Age-standardised cardiovascular mortality rate per 100,000 population in India.</p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-gray-500 text-xs uppercase tracking-wider font-semibold">
              <span className="flex items-center gap-1"><Heart className="w-4 h-4 text-rose-500" /> Preventability</span>
              <span className="badge bg-emerald-50 text-emerald-700">WHO Consensus</span>
            </div>
            <p className="text-3xl font-extrabold text-emerald-600">&gt; 80%</p>
            <p className="text-xs text-gray-500">Of premature cardiovascular deaths are preventable through lifestyle interventions.</p>
          </div>
        </div>

        {/* Visual Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Comparative Chart */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-4">
            <div>
              <h2 className="text-lg font-bold text-navy-950">Global vs. India Mortality Comparison</h2>
              <p className="text-xs text-gray-500">Comparative mortality volume &amp; percentage of total national deaths.</p>
            </div>
            <div className="h-72 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={COMPARISON_DATA} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                  <XAxis dataKey="metric" tick={{ fontSize: 12, fill: '#475569' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                    itemStyle={{ color: '#5eead4' }}
                  />
                  <Legend />
                  <Bar dataKey="Global" fill="#0d9488" name="Global Total" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="India" fill="#f59e0b" name="India" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-gray-400 italic">Source: WHO Global Health Observatory 2023 &amp; ICMR India State Burden Study.</p>
          </div>

          {/* Risk Factors Chart */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-4">
            <div>
              <h2 className="text-lg font-bold text-navy-950">Primary Modifiable Risk Factors</h2>
              <p className="text-xs text-gray-500">Estimated prevalence (%) among adults in developing nations.</p>
            </div>
            <div className="h-72 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart layout="vertical" data={RISK_FACTOR_PREVALENCE} margin={{ top: 10, right: 30, left: 40, bottom: 5 }}>
                  <XAxis type="number" unit="%" tick={{ fontSize: 12, fill: '#475569' }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} width={120} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                    formatter={(val) => [`${val}%`, 'Estimated Prevalence']}
                  />
                  <Bar dataKey="percentage" radius={[0, 6, 6, 0]}>
                    {RISK_FACTOR_PREVALENCE.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-gray-400 italic">Source: ICMR-INDIAB Epidemiological Data &amp; Global Burden of Disease.</p>
          </div>

        </div>

        {/* Source Attribution Table */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-teal-600" />
            <h2 className="text-lg font-bold text-navy-950">Verified Public Health Sources &amp; Citations</h2>
          </div>
          <p className="text-xs text-gray-500">
            CardioAI presents published epidemiological figures. We do not synthesize artificial trends or claim real-time streaming counters.
          </p>
          
          <div className="divide-y divide-gray-100">
            {[
              {
                org: 'World Health Organization (WHO)',
                title: 'Cardiovascular Diseases (CVDs) Factsheet (Published 2023)',
                url: 'https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)',
                notes: 'Global annual mortality, 17.9M deaths estimate, 80% preventable consensus.'
              },
              {
                org: 'Indian Council of Medical Research (ICMR)',
                title: 'India: Health of the Nation\'s States — State-Level Disease Burden Initiative',
                url: 'https://www.icmr.gov.in/',
                notes: 'India CVD burden (4.77 million deaths), epidemiological transition in heart conditions.'
              },
              {
                org: 'Ministry of Health & Family Welfare (MoHFW), Govt. of India',
                title: 'Annual Report & NPCDCS Programme Documentation (2022-2023)',
                url: 'https://main.mohfw.gov.in/',
                notes: 'Age-standardised heart attack death metrics and national screening programmes.'
              },
              {
                org: 'Institute for Health Metrics and Evaluation (IHME)',
                title: 'Global Burden of Disease Study (GBD 2019/2021)',
                url: 'https://www.healthdata.org/research-analysis/gbd',
                notes: 'Risk factor attribution percentages and disability-adjusted life years (DALYs).'
              }
            ].map((src, idx) => (
              <div key={idx} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold text-navy-900">{src.org}</span>
                  <p className="text-gray-600">{src.title} — <span className="text-gray-400">{src.notes}</span></p>
                </div>
                <a 
                  href={src.url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-teal-600 hover:text-teal-800 font-semibold inline-flex items-center gap-1 self-start sm:self-auto"
                >
                  Source Link <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

