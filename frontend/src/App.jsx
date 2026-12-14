import React, { Suspense, lazy, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import Footer from './components/Footer'
import DisclaimerBanner from './components/DisclaimerBanner'
import EducationalChat from './components/EducationalChat'

// Code-split pages
const Home        = lazy(() => import('./pages/Home'))
const Assessment  = lazy(() => import('./pages/Assessment'))
const Results     = lazy(() => import('./pages/Results'))
const Reports     = lazy(() => import('./pages/Reports'))
const ECG         = lazy(() => import('./pages/ECG'))
const Dashboard   = lazy(() => import('./pages/Dashboard'))
const Statistics  = lazy(() => import('./pages/Statistics'))
const HowItWorks  = lazy(() => import('./pages/HowItWorks'))
const About       = lazy(() => import('./pages/About'))
const Privacy     = lazy(() => import('./pages/Privacy'))
const Credits     = lazy(() => import('./pages/Credits'))
const Login       = lazy(() => import('./pages/Login'))
const Profile     = lazy(() => import('./pages/Profile'))

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin" />
        <p className="text-navy-900 font-bold text-sm tracking-wide">Loading CardioAI…</p>
      </div>
    </div>
  )
}

function Layout({ children }) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-slate-50 text-navy-950 font-sans">
      {/* Persistent Left Sidebar on Desktop & Mobile Drawer */}
      <Sidebar 
        isOpen={mobileSidebarOpen} 
        onClose={() => setMobileSidebarOpen(false)} 
      />

      {/* Main App Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <DisclaimerBanner />
        <Navbar onToggleSidebar={() => setMobileSidebarOpen(prev => !prev)} />
        <main className="flex-1 overflow-x-hidden">
          {children}
        </main>
        <Footer />
        <EducationalChat />
      </div>
    </div>
  )
}

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <PageLoader />
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/"             element={<Home />} />
              <Route path="/login"        element={<Login />} />
              <Route path="/assessment"   element={<ProtectedRoute><Assessment /></ProtectedRoute>} />
              <Route path="/results"      element={<ProtectedRoute><Results /></ProtectedRoute>} />
              <Route path="/reports"      element={<ProtectedRoute><Reports /></ProtectedRoute>} />
              <Route path="/ecg"          element={<ProtectedRoute><ECG /></ProtectedRoute>} />
              <Route path="/dashboard"    element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/profile"      element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/statistics"   element={<Statistics />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              <Route path="/about"        element={<About />} />
              <Route path="/privacy"      element={<Privacy />} />
              <Route path="/credits"      element={<Credits />} />
              <Route path="*"             element={
                <div className="min-h-screen flex items-center justify-center">
                  <div className="text-center p-8 bg-white rounded-2xl shadow-3d border border-slate-200">
                    <h1 className="text-6xl font-black text-teal-600 mb-4">404</h1>
                    <p className="text-xl font-bold text-navy-950 mb-6">Page Not Found</p>
                    <a href="/" className="btn-primary">Return Home</a>
                  </div>
                </div>
              } />
            </Routes>
          </Suspense>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  )
}
