import { Link } from 'react-router-dom'
import { Heart, Github, Info, Activity, Shield } from 'lucide-react'

const PLATFORM_LINKS = [
  { to: '/',           label: 'Home' },
  { to: '/assessment', label: 'Assessment' },
  { to: '/dashboard',  label: 'Dashboard' },
  { to: '/statistics', label: 'Statistics' },
]

const RESOURCE_LINKS = [
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/about',        label: 'About' },
  { to: '/privacy',      label: 'Privacy' },
  { to: '/credits',      label: 'Credits' },
]

const LEGAL_LINKS = [
  { to: '/privacy',  label: 'Privacy Policy' },
  { to: '/about',    label: 'Disclaimer' },
  { to: '/credits',  label: 'Attributions' },
]

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-white">
      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">

          {/* Brand col — takes 2 cols */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5 group mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-teal-700 rounded-xl flex items-center justify-center shadow-lg">
                <Heart className="w-6 h-6 text-white" fill="white" />
              </div>
              <div className="leading-none">
                <span className="text-2xl font-black tracking-tight">Cardio</span>
                <span className="text-2xl font-black text-teal-400 tracking-tight">AI</span>
              </div>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
              An educational AI prototype for cardiovascular risk estimation. Built to demonstrate the potential of machine learning in preventive healthcare.
            </p>

            {/* Disclaimer box */}
            <div className="mt-5 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
              <div className="flex items-start gap-2">
                <Shield className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-amber-300 leading-relaxed">
                  <strong>Educational Prototype Only.</strong> CardioAI results are NOT medical diagnoses. Always consult a qualified healthcare professional.
                </p>
              </div>
            </div>

            {/* Socials */}
            <div className="flex items-center gap-3 mt-6">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 bg-white/10 hover:bg-teal-600 rounded-lg flex items-center justify-center transition-colors duration-200"
                aria-label="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <Link
                to="/about"
                className="w-9 h-9 bg-white/10 hover:bg-teal-600 rounded-lg flex items-center justify-center transition-colors duration-200"
                aria-label="About"
              >
                <Info className="w-4 h-4" />
              </Link>
              <Link
                to="/ecg"
                className="w-9 h-9 bg-white/10 hover:bg-teal-600 rounded-lg flex items-center justify-center transition-colors duration-200"
                aria-label="ECG"
              >
                <Activity className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Platform links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-4">Platform</h3>
            <ul className="space-y-2.5">
              {PLATFORM_LINKS.map(l => (
                <li key={l.to}>
                  <Link to={l.to} className="text-gray-400 hover:text-teal-400 text-sm transition-colors duration-150">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-4">Resources</h3>
            <ul className="space-y-2.5">
              {RESOURCE_LINKS.map(l => (
                <li key={l.to}>
                  <Link to={l.to} className="text-gray-400 hover:text-teal-400 text-sm transition-colors duration-150">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-4">Legal</h3>
            <ul className="space-y-2.5">
              {LEGAL_LINKS.map(l => (
                <li key={l.to}>
                  <Link to={l.to} className="text-gray-400 hover:text-teal-400 text-sm transition-colors duration-150">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-500">
            © 2025 CardioAI. Educational prototype only. Not for clinical use.
          </p>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <span>Built with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 mx-0.5" fill="currentColor" />
            <span>using React, FastAPI & scikit-learn</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
