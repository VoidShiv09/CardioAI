import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Sparkles, ShieldAlert, ChevronDown } from 'lucide-react';

const KNOWLEDGE_BASE = [
  {
    keywords: ['st', 'depression', 'oldpeak', 'st-depression', 'elevation'],
    answer: "ST depression refers to a dip below the baseline in the ST segment of an ECG waveform. On an exercise stress test, ST depression (measured in millimetres, called 'oldpeak' in cardiac datasets) often indicates reduced oxygen/blood supply to the heart muscle (myocardial ischemia) during increased cardiac workload. A doctor will evaluate whether this represents coronary artery blockage.",
  },
  {
    keywords: ['cholesterol', 'ldl', 'hdl', 'lipid', 'triglycerides'],
    answer: "Cholesterol is a fat-like substance measured in milligrams per decilitre (mg/dL). Total cholesterol under 200 mg/dL is generally considered desirable. LDL ('bad') cholesterol builds up plaque in arteries, while HDL ('good') cholesterol carries fats back to the liver. High non-HDL levels are a major contributor to atherosclerosis.",
  },
  {
    keywords: ['bp', 'blood pressure', 'hypertension', 'systolic', 'diastolic'],
    answer: "Blood pressure is recorded as systolic (pressure when heart beats) over diastolic (pressure between beats). For example, 120/80 mmHg. Persistent resting systolic pressure above 130 mmHg is classified as hypertension, which forces the heart to work harder and stiffens arterial walls over time.",
  },
  {
    keywords: ['heart rate', 'thalach', 'bpm', 'pulse', 'ventricular'],
    answer: "Resting heart rate typically ranges between 60 and 100 beats per minute (bpm). 'Thalach' in the Cleveland dataset refers to the maximum heart rate achieved during a supervised treadmill or bicycle exercise test. Achieving expected target heart rates indicates adequate cardiac reserve.",
  },
  {
    keywords: ['model', 'ai', 'algorithm', 'machine learning', 'dataset'],
    answer: "CardioAI uses a regularized machine-learning classifier trained on the benchmark UCI Cleveland Heart Disease dataset (303 records, 13 clinical attributes). The model calculates a probability estimate by comparing your input pattern against historical patterns. It is an educational tool, not a certified clinical device.",
  },
  {
    keywords: ['ecg', 'electrocardiogram', 'ekg', 'lvh', 'sinus'],
    answer: "An ECG records the electrical impulses that trigger each heartbeat. It shows P waves (atrial activation), QRS complexes (ventricular contraction), and T waves (repolarization). It can identify arrhythmias, prior heart attacks, and Left Ventricular Hypertrophy (LVH).",
  },
  {
    keywords: ['sugar', 'glucose', 'fbs', 'diabetes'],
    answer: "Fasting Blood Sugar (FBS) measures blood glucose after at least 8 hours of fasting. Values below 100 mg/dL are normal; 100–125 mg/dL indicates prediabetes; and 126 mg/dL or higher suggests diabetes. Diabetes significantly accelerates cardiovascular risk.",
  },
  {
    keywords: ['chest pain', 'angina', 'cp'],
    answer: "Chest pain (angina) is categorized clinically into: 1) Typical angina (heaviness provoked by effort and relieved by rest), 2) Atypical angina (unusual chest discomfort), 3) Non-anginal pain (often muscular/digestive), and 4) Asymptomatic (silent). Any acute or unexplained chest pain requires immediate emergency evaluation.",
  },
];

const DEFAULT_ANSWER = "I am CardioAI's Educational Assistant. I can explain common medical terms (like ST depression, cholesterol, BP, ECG waves, and blood sugar), describe what lab numbers mean, or explain our machine-learning model. Please note: I cannot diagnose conditions or prescribe medications.";

export default function EducationalChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "Hello! I am your CardioAI Educational Assistant. Ask me any question about your medical reports, ECG terms, or cardiovascular risk factors.",
    },
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const handleSend = (textToSend) => {
    const query = (textToSend || input).trim();
    if (!query) return;

    const userMsg = { sender: 'user', text: query };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    // Answer resolution
    const queryLower = query.toLowerCase();
    let bestMatch = null;
    let maxHits = 0;

    for (const item of KNOWLEDGE_BASE) {
      let hits = 0;
      for (const kw of item.keywords) {
        if (queryLower.includes(kw)) hits++;
      }
      if (hits > maxHits) {
        maxHits = hits;
        bestMatch = item.answer;
      }
    }

    const botResponse = bestMatch || DEFAULT_ANSWER;

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: botResponse },
      ]);
    }, 400);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 print:hidden">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2.5 px-4 py-3 bg-gradient-to-r from-teal-600 to-navy-900 text-white font-semibold rounded-full shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-200"
          aria-label="Open Educational Chat Assistant"
        >
          <div className="w-6 h-6 rounded-full bg-teal-400/20 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-teal-300" />
          </div>
          <span className="text-sm">Ask CardioAI</span>
        </button>
      ) : (
        <div className="w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col h-[500px] overflow-hidden animate-slide-up">
          {/* Header */}
          <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-teal-950 p-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-teal-500/20 flex items-center justify-center border border-teal-400/30">
                <Bot className="w-4 h-4 text-teal-300" />
              </div>
              <div>
                <h3 className="font-bold text-sm leading-none">CardioAI Assistant</h3>
                <p className="text-[10px] text-teal-300 mt-0.5">Educational Q&amp;A • Offline &amp; Free</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Prompts */}
          <div className="p-2 bg-gray-50 border-b border-gray-100 flex gap-1.5 overflow-x-auto text-[11px] whitespace-nowrap">
            {[
              'What is ST depression?',
              'Explain Cholesterol numbers',
              'What is a normal Resting BP?',
              'How does CardioAI work?',
            ].map((prompt, i) => (
              <button
                key={i}
                onClick={() => handleSend(prompt)}
                className="px-2.5 py-1 bg-white border border-gray-200 rounded-lg text-navy-800 hover:border-teal-500 hover:text-teal-700 transition-colors flex-shrink-0"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Message List */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs leading-relaxed">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex gap-2 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'bot' && (
                  <div className="w-6 h-6 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}
                <div
                  className={`p-3 rounded-2xl max-w-[85%] ${
                    m.sender === 'user'
                      ? 'bg-teal-600 text-white rounded-tr-none'
                      : 'bg-gray-100 text-navy-900 rounded-tl-none'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Disclaimer Footer */}
          <div className="px-3 py-1.5 bg-amber-50/70 border-t border-amber-100 flex items-center gap-1.5 text-[10px] text-amber-800">
            <ShieldAlert className="w-3 h-3 text-amber-600 flex-shrink-0" />
            <span>Educational assistant only. Not clinical or diagnostic advice.</span>
          </div>

          {/* Input Field */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-2.5 bg-white border-t border-gray-100 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about medical terms or reports..."
              className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-navy-900 focus:outline-none focus:border-teal-500 focus:bg-white"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="p-2 bg-teal-600 text-white rounded-xl hover:bg-teal-700 disabled:opacity-40 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

