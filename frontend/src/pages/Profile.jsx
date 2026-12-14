import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Mail,
  MapPin,
  Phone,
  Calendar,
  ShieldCheck,
  Edit3,
  Save,
  X,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getMe, updateUserProfile } from '../services/api';

const INITIAL_FORM = {
  city: '',
  state: '',
  mobile_number: '',
  date_of_birth: '',
  gender: '',
};

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getMe()
      .then((res) => {
        if (!active) return;
        setProfile(res.data);
        setForm({
          city: res.data.city || '',
          state: res.data.state || '',
          mobile_number: res.data.mobile_number || '',
          date_of_birth: res.data.date_of_birth || '',
          gender: res.data.gender || '',
        });
      })
      .catch((err) => {
        if (!active) return;
        const detail = err?.response?.data?.detail;
        setError(detail || 'Could not load profile from server. Showing Google account info.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const displayName = profile?.name || user?.name || 'User';
  const email = profile?.email || user?.email || 'Not provided';
  const photoURL = profile?.photo_url || user?.photoURL || null;
  const uid = profile?.uid || user?.uid || '—';

  const handleEditClick = () => {
    setForm({
      city: profile?.city || '',
      state: profile?.state || '',
      mobile_number: profile?.mobile_number || '',
      date_of_birth: profile?.date_of_birth || '',
      gender: profile?.gender || '',
    });
    setError('');
    setSuccess('');
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError('');
  };

  const validateForm = () => {
    if (form.mobile_number.trim()) {
      const digits = form.mobile_number.replace(/\D/g, '');
      if (digits.length < 7 || digits.length > 15) {
        return 'Mobile number must contain between 7 and 15 digits.';
      }
    }
    if (form.date_of_birth.trim()) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date_of_birth.trim())) {
        return 'Date of birth must be in YYYY-MM-DD format.';
      }
      const dob = new Date(form.date_of_birth);
      if (Number.isNaN(dob.getTime()) || dob > new Date()) {
        return 'Please enter a valid date of birth in the past.';
      }
    }
    return null;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const res = await updateUserProfile({
        city: form.city.trim(),
        state: form.state.trim(),
        mobile_number: form.mobile_number.trim(),
        date_of_birth: form.date_of_birth.trim(),
        gender: form.gender.trim(),
      });
      setProfile(res.data);
      setIsEditing(false);
      setSuccess('Your profile details have been saved.');
    } catch (err) {
      const detail = err?.response?.data?.detail;
      setError(typeof detail === 'string' ? detail : 'Failed to save profile changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back link */}
        <div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-teal-700 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Overview
          </Link>
        </div>

        {/* Hero / Google Account Overview Card */}
        <div className="card-3d bg-gradient-to-r from-navy-950 via-navy-900 to-teal-950 p-6 sm:p-8 text-white relative overflow-hidden border-teal-500/20">
          <div className="absolute top-0 right-0 w-72 h-72 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              {photoURL ? (
                <img
                  src={photoURL}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-teal-400/60 shadow-lg flex-shrink-0"
                />
              ) : (
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-2xl font-black text-white border-2 border-teal-400/40 flex-shrink-0">
                  {displayName[0]?.toUpperCase() || 'U'}
                </div>
              )}

              <div className="space-y-1 min-w-0">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 text-[10px] font-bold uppercase tracking-wider">
                  <ShieldCheck className="w-3 h-3" />
                  Google Verified Account
                </div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight truncate">
                  {displayName}
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 flex items-center gap-1.5 truncate">
                  <Mail className="w-3.5 h-3.5 text-teal-400 flex-shrink-0" />
                  {email}
                </p>
                <p className="text-[11px] text-slate-400 font-mono truncate">
                  UID: {uid}
                </p>
              </div>
            </div>

            {!isEditing && (
              <button
                type="button"
                onClick={handleEditClick}
                className="btn-primary text-xs py-2.5 px-4 self-start sm:self-center flex-shrink-0"
              >
                <Edit3 className="w-3.5 h-3.5 mr-1.5" />
                Edit Profile
              </button>
            )}
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        {/* Profile Details / Edit Form */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-black text-navy-950">
                Optional Personal Information
              </h2>
              <p className="text-xs text-slate-500">
                All fields below are completely voluntary and can be updated or cleared anytime.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="py-8 text-center text-xs text-slate-500">
              Loading profile details…
            </div>
          ) : isEditing ? (
            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-navy-800 mb-1.5">
                    City <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    placeholder="e.g. Chandigarh"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-navy-900 focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-800 mb-1.5">
                    State <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    placeholder="e.g. Punjab"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-navy-900 focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-800 mb-1.5">
                    Mobile Number <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="tel"
                    maxLength={20}
                    placeholder="e.g. +91 9876543210"
                    value={form.mobile_number}
                    onChange={(e) => setForm({ ...form, mobile_number: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-navy-900 focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-800 mb-1.5">
                    Date of Birth <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="date"
                    value={form.date_of_birth}
                    onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-navy-900 focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-navy-800 mb-1.5">
                    Gender <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-navy-900 focus:outline-none focus:border-teal-500"
                  >
                    <option value="">Prefer not to say</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Non-binary">Non-binary</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary text-xs py-2.5 px-5 disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5 mr-1.5" />
                  {saving ? 'Saving…' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="btn-secondary text-xs py-2.5 px-5"
                >
                  <X className="w-3.5 h-3.5 mr-1.5" />
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-teal-600" />
                  City
                </span>
                <p className="text-sm font-semibold text-navy-950">
                  {profile?.city || <span className="text-slate-400 font-normal">Not provided</span>}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-teal-600" />
                  State
                </span>
                <p className="text-sm font-semibold text-navy-950">
                  {profile?.state || <span className="text-slate-400 font-normal">Not provided</span>}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-teal-600" />
                  Mobile Number
                </span>
                <p className="text-sm font-semibold text-navy-950">
                  {profile?.mobile_number || <span className="text-slate-400 font-normal">Not provided</span>}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-teal-600" />
                  Date of Birth
                </span>
                <p className="text-sm font-semibold text-navy-950">
                  {profile?.date_of_birth || <span className="text-slate-400 font-normal">Not provided</span>}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1 sm:col-span-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-teal-600" />
                  Gender
                </span>
                <p className="text-sm font-semibold text-navy-950">
                  {profile?.gender || <span className="text-slate-400 font-normal">Not provided</span>}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

