import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Send,
  Bot,
  Sparkles,
  ShieldAlert,
  Globe,
  Trash2,
  Plus,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  sendAssistantMessage,
  getAssistantPreference,
  saveAssistantPreference,
} from '../services/api';
import { useAuth } from '../hooks/useAuth';

const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English', rtl: false },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', rtl: false },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', rtl: false },
  { code: 'ur', name: 'Urdu', native: 'اردو', rtl: true },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', rtl: false },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', rtl: false },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', rtl: false },
  { code: 'mr', name: 'Marathi', native: 'मराठी', rtl: false },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', rtl: false },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', rtl: false },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം', rtl: false },
  { code: 'es', name: 'Spanish', native: 'Español', rtl: false },
  { code: 'fr', name: 'French', native: 'Français', rtl: false },
  { code: 'de', name: 'German', native: 'Deutsch', rtl: false },
  { code: 'ar', name: 'Arabic', native: 'العربية', rtl: true },
  { code: 'zh', name: 'Chinese', native: '中文', rtl: false },
  { code: 'ja', name: 'Japanese', native: '日本語', rtl: false },
];

const SUGGESTED_QUESTIONS = [
  'What is an ECG?',
  'Explain blood pressure.',
  'What is a normal heart rate?',
  'What are common heart disease risk factors?',
  'Explain my Cardio AI dashboard.',
  'How do I use the ECG section?',
];

const WELCOME_MESSAGE = {
  sender: 'bot',
  text: 'Hello! I am your CardioAI Multilingual Medical & Project Assistant. Ask me about cardiovascular health, ECG terms, lab reports, or how to use CardioAI features.',
  sources: [],
};

export default function EducationalChat() {
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState(
    () => localStorage.getItem('cardioai_assistant_lang') || 'en'
  );
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);

  const currentLang = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];
  const isRtl = currentLang.rtl;

  useEffect(() => {
    if (isAuthenticated) {
      getAssistantPreference()
        .then((res) => {
          if (res.data?.language) {
            setLanguage(res.data.language);
            localStorage.setItem('cardioai_assistant_lang', res.data.language);
          }
        })
        .catch(() => {});
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, loading]);

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    localStorage.setItem('cardioai_assistant_lang', newLang);
    if (isAuthenticated) {
      saveAssistantPreference(newLang).catch(() => {});
    }
  };

  const handleClear = () => {
    setMessages([WELCOME_MESSAGE]);
    setError('');
  };

  const handleSend = async (textToSend) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    const userMsg = { sender: 'user', text: query };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setError('');
    setLoading(true);

    try {
      const res = await sendAssistantMessage({
        message: query,
        language,
        history: nextMessages.slice(-8).map((m) => ({
          sender: m.sender,
          text: m.text,
        })),
      });

      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: res.data.reply,
          sources: res.data.sources || [],
          emergency: Boolean(res.data.emergency),
        },
      ]);
    } catch (err) {
      const detail = err?.response?.data?.detail;
      setError(detail || 'Unable to reach the AI Assistant right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 print:hidden">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2.5 px-4 py-3 bg-gradient-to-r from-teal-600 to-navy-900 text-white font-semibold rounded-full shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-200"
          aria-label="Open CardioAI AI Assistant"
        >
          <div className="w-6 h-6 rounded-full bg-teal-400/20 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-teal-300" />
          </div>
          <span className="text-sm">Ask CardioAI</span>
        </button>
      ) : (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="w-[calc(100vw-2rem)] sm:w-[400px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col h-[540px] max-h-[82vh] overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-teal-950 p-3.5 text-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-teal-500/20 flex items-center justify-center border border-teal-400/30 flex-shrink-0">
                <Bot className="w-4 h-4 text-teal-300" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-sm leading-none truncate">CardioAI Assistant</h3>
                <p className="text-[10px] text-teal-300 mt-0.5 truncate">
                  Multilingual Medical &amp; App Guide
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 flex-shrink-0">
              <button
                type="button"
                onClick={handleClear}
                title="New conversation"
                className="p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleClear}
                title="Clear conversation"
                className="p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Close"
                className="p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Language Selector Bar */}
          <div className="px-3 py-2 bg-slate-50 border-b border-gray-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
              <Globe className="w-3.5 h-3.5 text-teal-600" />
              <span>Language:</span>
            </div>
            <select
              aria-label="Select assistant language"
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="text-xs font-semibold text-navy-900 bg-white border border-gray-200 rounded-lg px-2.5 py-1 focus:outline-none focus:border-teal-500"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name} ({lang.native})
                </option>
              ))}
            </select>
          </div>

          {/* Suggested Questions */}
          <div className="p-2 bg-gray-50 border-b border-gray-100 flex gap-1.5 overflow-x-auto text-[11px] whitespace-nowrap">
            {SUGGESTED_QUESTIONS.map((prompt, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSend(prompt)}
                disabled={loading}
                className="px-2.5 py-1 bg-white border border-gray-200 rounded-lg text-navy-800 hover:border-teal-500 hover:text-teal-700 transition-colors flex-shrink-0 disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Message List */}
          <div className="flex-1 p-3.5 overflow-y-auto space-y-3 text-xs leading-relaxed">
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
                  className={`p-3 rounded-2xl max-w-[85%] whitespace-pre-wrap ${
                    m.sender === 'user'
                      ? 'bg-teal-600 text-white rounded-tr-none'
                      : m.emergency
                      ? 'bg-red-50 border border-red-200 text-red-900 rounded-tl-none'
                      : 'bg-gray-100 text-navy-900 rounded-tl-none'
                  }`}
                >
                  {m.text}
                  {m.sources && m.sources.length > 0 && (
                    <div className="mt-2 pt-1.5 border-t border-gray-200/70 text-[10px] text-slate-500">
                      <strong>Sources:</strong> {m.sources.join(' • ')}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-slate-500 text-xs">
                <div className="w-6 h-6 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                </div>
                <span>Generating response…</span>
              </div>
            )}

            {error && (
              <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-[11px] text-red-700 flex items-start gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Disclaimer Footer */}
          <div className="px-3 py-1.5 bg-amber-50/70 border-t border-amber-100 flex items-center gap-1.5 text-[10px] text-amber-800">
            <ShieldAlert className="w-3 h-3 text-amber-600 flex-shrink-0" />
            <span>Educational tool only. Not a medical diagnosis. Call emergency services for urgent symptoms.</span>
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
              placeholder="Ask about heart health or CardioAI..."
              className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-navy-900 focus:outline-none focus:border-teal-500 focus:bg-white"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="p-2 bg-teal-600 text-white rounded-xl hover:bg-teal-700 disabled:opacity-40 transition-colors"
              aria-label="Send message"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
