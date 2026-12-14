import React, { useState } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Heart, Activity, LayoutDashboard, FileText, Upload, 
  HelpCircle, Settings, LogOut, LogIn, User, ChevronRight, 
  X, Shield, CheckCircle, BarChart2, BookOpen, Award
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import clsx from 'clsx';

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showSettings, setShowSettings] = useState(false);
  const [units, setUnits] = useState('metric');
  const [highContrast, setHighContrast] = useState(false);

  const handleLogout = () => {
    logout();
    if (onClose) onClose();
    navigate('/');
  };

  const navItemClass = (path) => {
    const isActive = location.pathname === path;
    return clsx(
      'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 group relative',
      isActive
        ? 'bg-gradient-to-r from-teal-50 to-emerald-50 text-teal-800 shadow-3d-sm border border-teal-200/80 font-bold'
        : 'text-slate-600 hover:text-navy-950 hover:bg-slate-100/80'
    );
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          onClick={onClose} 
          className="fixed inset-0 bg-navy-950/40 backdrop-blur-sm z-40 lg:hidden transition-opacity" 
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={clsx(
          'fixed lg:sticky top-0 left-0 h-screen w-64 sm:w-72 bg-white/95 backdrop-blur-md border-r border-slate-200/80 z-50 flex flex-col justify-between transition-transform duration-300 ease-in-out',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
          
          {/* Top Brand Header */}
          <div className="flex items-center justify-between px-2">
            <Link to="/" onClick={onClose} className="flex items-center gap-2.5 group">
              <div className="relative">
                <div className="w-9 h-9 bg-gradient-to-br from-teal-500 via-teal-600 to-teal-700 rounded-xl flex items-center justify-center shadow-md shadow-teal-500/20 group-hover:scale-105 transition-transform">
                  <Heart className="w-5 h-5 text-white" fill="white" />
                </div>
                <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-white animate-pulse" />
              </div>
              <div>
                <div className="flex items-center">
                  <span className="text-xl font-black text-navy-950 tracking-tight">Cardio</span>
                  <span className="text-xl font-black text-teal-600 tracking-tight">AI</span>
                </div>
                <p className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase">Health Analytics</p>
              </div>
            </Link>

            {/* Mobile close button */}
            <button 
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* MAIN Navigation */}
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 px-3">
              Main Menu
            </span>
            <div className="space-y-1 pt-1">
              <NavLink to="/dashboard" onClick={onClose} className={navItemClass('/dashboard')}>
                <LayoutDashboard className="w-4 h-4 text-teal-600" />
                <span>Overview</span>
              </NavLink>

              <NavLink to="/assessment" onClick={onClose} className={navItemClass('/assessment')}>
                <Heart className="w-4 h-4 text-rose-500" />
                <span>Health Assessment</span>
              </NavLink>

              <NavLink to="/reports" onClick={onClose} className={navItemClass('/reports')}>
                <Upload className="w-4 h-4 text-royal-600" />
                <span>Upload Medical Reports</span>
              </NavLink>

              <NavLink to="/ecg" onClick={onClose} className={navItemClass('/ecg')}>
                <Activity className="w-4 h-4 text-teal-600" />
                <span>ECG Analysis</span>
              </NavLink>

              <NavLink to="/results" onClick={onClose} className={navItemClass('/results')}>
                <FileText className="w-4 h-4 text-violet-600" />
                <span>My Reports</span>
              </NavLink>
            </div>
          </div>

          {/* OTHER Navigation */}
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 px-3">
              Resources &amp; Support
            </span>
            <div className="space-y-1 pt-1">
              <NavLink to="/how-it-works" onClick={onClose} className={navItemClass('/how-it-works')}>
                <BookOpen className="w-4 h-4 text-amber-500" />
                <span>Health Information</span>
              </NavLink>

              <NavLink to="/statistics" onClick={onClose} className={navItemClass('/statistics')}>
                <BarChart2 className="w-4 h-4 text-emerald-600" />
                <span>Global Statistics</span>
              </NavLink>

              <button 
                type="button" 
                onClick={() => setShowSettings(true)}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:text-navy-950 hover:bg-slate-100/80 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Settings className="w-4 h-4 text-slate-500" />
                  <span>Settings</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </button>

              <NavLink to="/about" onClick={onClose} className={navItemClass('/about')}>
                <HelpCircle className="w-4 h-4 text-blue-500" />
                <span>Help &amp; Support</span>
              </NavLink>
            </div>
          </div>

          {/* CREDITS */}
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 px-3">
              Credits
            </span>
            <div className="space-y-1 pt-1">
              <NavLink to="/credits" onClick={onClose} className={navItemClass('/credits')}>
                <Award className="w-4 h-4 text-amber-500" />
                <span>Credits &amp; Acknowledgements</span>
              </NavLink>
            </div>
          </div>

        </div>

        {/* Bottom User Area */}
        <div className="p-3 border-t border-slate-200/80 bg-slate-50/60">
          {user ? (
            <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200/80 shadow-3d-sm">
              <Link to="/profile" onClick={onClose} className="flex items-center gap-2.5 truncate mr-2 group">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-500 to-teal-700 text-white font-bold text-xs flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt={user.name || 'User'} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  ) : (
                    user.name ? user.name[0].toUpperCase() : user.email ? user.email[0].toUpperCase() : 'U'
                  )}
                </div>
                <div className="truncate">
                  <p className="text-xs font-bold text-navy-950 truncate group-hover:text-teal-700 transition-colors">
                    {user.name || user.email || 'Signed In'}
                  </p>
                  <p className="text-[10px] text-teal-700 font-medium">View Profile</p>
                </div>
              </Link>
              <button 
                onClick={handleLogout}
                className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="p-2.5 rounded-xl bg-white border border-slate-200/80 shadow-3d-sm space-y-2">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Shield className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
                <span>Guest Assessment Mode</span>
              </div>
              <Link 
                to="/login" 
                onClick={onClose}
                className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign In with OTP
              </Link>
            </div>
          )}
        </div>
      </aside>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-3d-hover border border-slate-200 max-w-md w-full p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-navy-950 flex items-center gap-2">
                <Settings className="w-4 h-4 text-teal-600" />
                Application Settings
              </h3>
              <button 
                onClick={() => setShowSettings(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <span className="font-bold text-slate-700 block">Measurement Units</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setUnits('metric')}
                    className={clsx(
                      'p-2.5 rounded-xl border text-center font-bold transition-all',
                      units === 'metric' ? 'border-teal-500 bg-teal-50 text-teal-800' : 'border-slate-200 text-slate-600'
                    )}
                  >
                    Metric (mg/dL, mm Hg, cm, kg)
                  </button>
                  <button
                    type="button"
                    onClick={() => setUnits('standard')}
                    className={clsx(
                      'p-2.5 rounded-xl border text-center font-bold transition-all',
                      units === 'standard' ? 'border-teal-500 bg-teal-50 text-teal-800' : 'border-slate-200 text-slate-600'
                    )}
                  >
                    US Standard (mg/dL, mm Hg, in, lbs)
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <p className="font-bold text-slate-800">High Contrast Mode</p>
                  <p className="text-[11px] text-slate-500">Enhance typography edges and border borders</p>
                </div>
                <input 
                  type="checkbox" 
                  checked={highContrast} 
                  onChange={(e) => setHighContrast(e.target.checked)}
                  className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 cursor-pointer"
                />
              </div>

              <div className="p-3 bg-teal-50/70 border border-teal-200 rounded-xl text-teal-900 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-teal-600" />
                  Privacy Mode Enabled
                </p>
                <p className="text-[11px] leading-relaxed">
                  All clinical extractions and health assessments run entirely in local memory. No patient records are stored on third-party servers.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="w-full btn-primary justify-center py-2.5 text-xs"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
}
