import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Phone, ShieldCheck, ArrowRight, CheckCircle, AlertCircle, RefreshCw, Lock, Heart } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { sendPhoneOtp, verifyPhoneOtp, isAuthenticated } = useAuth();

  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('phone'); // 'phone' | 'otp'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [devOtpNotice, setDevOtpNotice] = useState('');

  // Redirect if already logged in
  if (isAuthenticated) {
    const from = location.state?.from?.pathname || '/dashboard';
    navigate(from, { replace: true });
    return null;
  }

  const handleSendOtp = async (e) => {
    e.preventDefault();
    const cleanNumber = phone.replace(/\D/g, '');
    if (cleanNumber.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setLoading(true);
    setError('');
    const fullPhone = `${countryCode}${cleanNumber}`;

    try {
      const data = await sendPhoneOtp(fullPhone);
      setStep('otp');
      if (data.dev_otp) {
        setDevOtpNotice(data.dev_otp);
      }
    } catch (err) {
      const detail = err?.response?.data?.detail;
      setError(detail || 'Failed to send verification code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length < 4) {
      setError('Please enter the 6-digit verification code.');
      return;
    }

    setLoading(true);
    setError('');
    const cleanNumber = phone.replace(/\D/g, '');
    const fullPhone = `${countryCode}${cleanNumber}`;

    try {
      await verifyPhoneOtp(fullPhone, otp);
      const from = location.state?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    } catch (err) {
      const detail = err?.response?.data?.detail;
      setError(detail || 'Invalid verification code. Please verify and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-2xl shadow-sm border border-gray-100">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-teal-50 text-teal-600 mb-2">
            <Heart className="w-6 h-6 text-teal-600" />
          </div>
          <h1 className="text-2xl font-black text-navy-950">
            {step === 'phone' ? 'Sign In with Mobile' : 'Verify Your Phone'}
          </h1>
          <p className="text-xs text-gray-500 max-w-xs mx-auto">
            {step === 'phone' 
              ? 'Enter your mobile number to receive a secure one-time passcode.'
              : `Enter the 6-digit code sent to ${countryCode} ${phone}`}
          </p>
        </div>

        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Step 1: Phone input */}
        {step === 'phone' ? (
          <form onSubmit={handleSendOtp} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-navy-800 mb-1.5">
                Mobile Number
              </label>
              <div className="flex gap-2">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-navy-900 focus:outline-none focus:border-teal-500"
                >
                  <option value="+91">🇮🇳 +91</option>
                  <option value="+1">🇺🇸 +1</option>
                  <option value="+44">🇬🇧 +44</option>
                  <option value="+61">🇦🇺 +61</option>
                </select>
                <div className="relative flex-1">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 98765 43210"
                    maxLength={14}
                    className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-navy-900 placeholder-gray-400 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                    autoFocus
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary justify-center py-3 text-sm disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin mr-1.5" /> Sending Code...
                </>
              ) : (
                <>
                  Send Verification Code <ArrowRight className="w-4 h-4 ml-1" />
                </>
              )}
            </button>
          </form>
        ) : (
          /* Step 2: OTP input */
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-navy-800 mb-1.5">
                6-Digit Verification Code
              </label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                maxLength={6}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-center text-2xl font-mono tracking-widest text-navy-950 focus:outline-none focus:border-teal-500 focus:bg-white"
                autoFocus
              />
            </div>

            {devOtpNotice && (
              <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl text-xs text-teal-800 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-teal-900">
                  <CheckCircle className="w-4 h-4 text-teal-600" />
                  Development Mode Simulated SMS
                </div>
                <p>
                  Your test verification code is: <strong className="font-mono text-sm underline text-teal-950">{devOtpNotice}</strong>
                </p>
                <button
                  type="button"
                  onClick={() => setOtp(devOtpNotice)}
                  className="text-xs text-teal-700 underline font-semibold hover:text-teal-900 block pt-0.5"
                >
                  Click to Auto-Fill Code
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || otp.length < 4}
              className="w-full btn-primary justify-center py-3 text-sm disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin mr-1.5" /> Verifying...
                </>
              ) : (
                'Verify & Enter Dashboard'
              )}
            </button>

            <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => { setStep('phone'); setOtp(''); }}
                className="text-teal-600 hover:text-teal-800 font-medium"
              >
                Change Phone Number
              </button>
              <button
                type="button"
                onClick={handleSendOtp}
                className="text-gray-400 hover:text-gray-600"
              >
                Resend Code
              </button>
            </div>
          </form>
        )}

        {/* Security & Privacy notice */}
        <div className="pt-4 border-t border-gray-100 text-center">
          <p className="text-[11px] text-gray-400 flex items-center justify-center gap-1">
            <Lock className="w-3 h-3 text-gray-400" />
            Zero passwords stored. Temporary OTP verification session.
          </p>
        </div>

      </div>
    </div>
  );
}

