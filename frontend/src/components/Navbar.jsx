import { useState, useEffect, useRef } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import { Heart, Menu, X, Activity, LogOut, User, ChevronDown, PlusCircle } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import clsx from 'clsx'

const NAV_LINKS = [
  { to: '/',             label: 'Home' },
  { to: '/dashboard',    label: 'Overview' },
  { to: '/assessment',   label: 'Enter Health Information' },
  { to: '/reports',      label: 'Upload Medical Reports' },
  { to: '/ecg',          label: 'ECG Analysis' },
  { to: '/results',      label: 'Assessment Results' },
  { to: '/how-it-works', label: 'Health Information' },
  { to: '/about',        label: 'About' },
  { to: '/credits',      label: 'Credits' },
]

export default function Navbar({ onToggleSidebar }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const userMenuRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    function handleClick(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleLogout = () => {
    logout()
    setUserMenuOpen(false)
    navigate('/')
  }

  const navLinkClass = ({ isActive }) =>
    clsx(
      'text-xs font-semibold px-3 py-1.5 rounded-xl transition-all duration-150',
      isActive
        ? 'text-teal-700 bg-teal-50 shadow-3d-sm border border-teal-200/60 font-bold'
        : 'text-slate-600 hover:text-navy-950 hover:bg-slate-100/80'
    )

  return (
    <header
      className={clsx(
        'sticky top-0 z-40 transition-all duration-300',
        scrolled
          ? 'bg-white/90 backdrop-blur-md shadow-3d-sm border-b border-slate-200/80'
          : 'bg-white/80 backdrop-blur-sm border-b border-slate-200/60'
      )}
    >
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Left section: Hamburger (mobile/tablet) + Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleSidebar}
              className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="Open sidebar navigation"
            >
              <Menu className="w-5 h-5 text-teal-600" />
            </button>

            <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0">
              <div className="relative">
                <div className="w-8 h-8 bg-gradient-to-br from-teal-500 via-teal-600 to-teal-700 rounded-xl flex items-center justify-center shadow-md shadow-teal-500/20 group-hover:scale-105 transition-transform">
                  <Heart className="w-4 h-4 text-white" fill="white" />
                </div>
                <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-emerald-400 rounded-full border border-white animate-pulse" />
              </div>
              <div className="leading-none">
                <span className="text-lg font-black text-navy-950 tracking-tight">Cardio</span>
                <span className="text-lg font-black text-teal-600 tracking-tight">AI</span>
              </div>
            </Link>
          </div>

          {/* Center: Quick navigation links for wide screens */}
          <nav className="hidden xl:flex items-center gap-1">
            {NAV_LINKS.slice(0, 6).map(link => (
              <NavLink key={link.to} to={link.to} end={link.to === '/'} className={navLinkClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Right section: Action Buttons & User Menu */}
          <div className="flex items-center gap-2.5">
            <Link
              to="/assessment"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white font-bold text-xs shadow-3d-sm transition-all hover:-translate-y-0.5"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              New Assessment
            </Link>

            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(v => !v)}
                  className="flex items-center gap-2 px-2.5 py-1.5 bg-slate-100/80 hover:bg-slate-200/80 rounded-xl transition-colors duration-150 border border-slate-200/80"
                >
                  <div className="w-6 h-6 bg-gradient-to-br from-teal-500 to-teal-700 rounded-full flex items-center justify-center overflow-hidden">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt={user.name || 'User'} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-white text-[11px] font-bold">
                        {user.name ? user.name[0].toUpperCase() : user.email ? user.email[0].toUpperCase() : 'U'}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-bold text-navy-950 hidden md:block max-w-[120px] truncate">
                    {user.name || user.email}
                  </span>
                  <ChevronDown className={clsx('w-3.5 h-3.5 text-slate-500 transition-transform', userMenuOpen && 'rotate-180')} />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-3d-hover border border-slate-200 py-1.5 z-50">
                    <Link
                      to="/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700 transition-colors"
                    >
                      <User className="w-3.5 h-3.5 text-teal-600" />
                      Profile Overview
                    </Link>
                    <Link
                      to="/dashboard"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700 transition-colors"
                    >
                      <Activity className="w-3.5 h-3.5 text-teal-600" />
                      Dashboard
                    </Link>
                    <hr className="border-slate-100 my-1" />
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 w-full text-left transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <Link to="/login" className="text-xs font-bold text-slate-700 hover:text-teal-700 px-3 py-1.5 rounded-xl hover:bg-slate-100 transition-colors">
                  Login
                </Link>
                <Link to="/assessment" className="sm:hidden btn-primary text-xs py-1.5 px-3">
                  Start
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
