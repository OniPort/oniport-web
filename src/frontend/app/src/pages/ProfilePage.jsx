import React, { useState, useRef, useEffect } from 'react';
import {
  User,
  Building2,
  Camera,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Save
} from 'lucide-react';
import { apiService } from '../services/api.js';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif'
]);
const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB
const SAFE_DATA_IMAGE_PREFIX = /^data:image\/(png|jpeg|webp|gif);base64,/i;

function isSafeAvatarUrl(url) {
  if (!url) return true;
  if (SAFE_DATA_IMAGE_PREFIX.test(url)) return true;
  return /^https?:\/\//i.test(url);
}

export default function ProfilePage({ theme = 'dark', profile, onUpdateProfile }) {
  const isDark = theme === 'dark';
  const fileInputRef = useRef(null);

  const [accountType, setAccountType] = useState(profile?.accountType || 'individual');
  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [username, setUsername] = useState(profile?.username || '');
  const [email, setEmail] = useState(profile?.email || '');
  const [organization, setOrganization] = useState(profile?.organization || '');
  const [roleTitle, setRoleTitle] = useState(profile?.roleTitle || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(
    isSafeAvatarUrl(profile?.avatarUrl) ? profile?.avatarUrl || '' : ''
  );

  const [isSaving, setIsSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Keep form synced when profile hydrates from backend
  useEffect(() => {
    if (!profile) return;
    setAccountType(profile.accountType || 'individual');
    setFullName(profile.fullName || '');
    setUsername(profile.username || '');
    setEmail(profile.email || '');
    setOrganization(profile.organization || '');
    setRoleTitle(profile.roleTitle || '');
    setBio(profile.bio || '');
    setAvatarUrl(isSafeAvatarUrl(profile.avatarUrl) ? profile.avatarUrl || '' : '');
  }, [profile]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setErrorMsg('Please upload a PNG, JPEG, WEBP, or GIF image (SVG files are blocked for security).');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setErrorMsg('Profile image must be 2 MB or smaller.');
      e.target.value = '';
      return;
    }

    setErrorMsg('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && SAFE_DATA_IMAGE_PREFIX.test(reader.result)) {
        setAvatarUrl(reader.result);
      } else {
        setErrorMsg('Invalid image file encoding.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setAvatarUrl('');
    setErrorMsg('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving) return;

    const cleanUsername =
      username.trim().replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 32) || 'engineer';
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    const payload = {
      accountType: accountType === 'company' ? 'company' : 'individual',
      fullName: (fullName.trim() || cleanUsername).slice(0, 80),
      username: cleanUsername,
      email: cleanEmail.slice(0, 120),
      organization: organization.trim().slice(0, 100),
      roleTitle: roleTitle.trim().slice(0, 100),
      bio: bio.trim().slice(0, 500),
      avatarUrl: isSafeAvatarUrl(avatarUrl) ? avatarUrl : ''
    };

    setErrorMsg('');
    setIsSaving(true);

    try {
      const updatedFromServer = await apiService.updateProfile(payload);
      onUpdateProfile({
        ...payload,
        ...(updatedFromServer || {})
      });
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3000);
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to save profile changes.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Profile
          </h1>
          <p className={`text-xs sm:text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Manage your individual profile or company/lab owner identity across OniPort.
          </p>
        </div>

        {/* Account Type Switcher */}
        <div
          className={`inline-flex p-1 rounded-xl border self-start sm:self-auto ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'
          }`}
        >
          <button
            type="button"
            disabled={isSaving}
            onClick={() => setAccountType('individual')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              accountType === 'individual'
                ? 'bg-emerald-500 text-slate-950'
                : isDark
                ? 'text-slate-400 hover:text-white'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Individual</span>
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => setAccountType('company')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              accountType === 'company'
                ? 'bg-emerald-500 text-slate-950'
                : isDark
                ? 'text-slate-400 hover:text-white'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Company / Owner</span>
          </button>
        </div>
      </div>

      {savedBanner && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Profile changes saved to your workspace.</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Avatar / Organization Logo Card */}
        <aside
          className={`lg:col-span-4 rounded-2xl border p-6 flex flex-col items-center text-center space-y-4 ${
            isDark
              ? 'bg-slate-900/75 border-slate-800'
              : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <div className="relative">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={fullName || username}
                className="w-28 h-28 rounded-2xl object-cover border-2 border-emerald-500/60 shadow-lg"
              />
            ) : (
              <div className="w-28 h-28 rounded-2xl bg-emerald-500/15 border-2 border-emerald-500/40 flex items-center justify-center text-3xl font-extrabold text-emerald-400 uppercase">
                {(fullName || username || 'O').charAt(0)}
              </div>
            )}

            <button
              type="button"
              disabled={isSaving}
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-2 -right-2 p-2 rounded-xl bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors shadow-md"
              aria-label="Upload profile photo"
              title="Upload photo"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handlePhotoUpload}
            className="hidden"
          />

          <div>
            <h2 className="font-bold text-base">{fullName || username || 'OniPort User'}</h2>
            <p className="text-xs font-mono text-emerald-400">@{username || 'engineer'}</p>
            <span
              className={`inline-block mt-2 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                isDark
                  ? 'bg-slate-950 border-slate-800 text-slate-300'
                  : 'bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              {accountType === 'company' ? 'Company / Lab Owner' : 'Individual Workspace'}
            </span>
          </div>

          <div className="w-full pt-2 flex flex-col gap-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => fileInputRef.current?.click()}
              className={`w-full py-2 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                isDark
                  ? 'bg-slate-950 border-slate-800 text-slate-200 hover:bg-slate-800'
                  : 'bg-slate-50 border-slate-300 text-slate-800 hover:bg-slate-100'
              }`}
            >
              {accountType === 'company' ? 'Upload Company Logo' : 'Upload Profile Photo'}
            </button>

            {avatarUrl && (
              <button
                type="button"
                disabled={isSaving}
                onClick={handleRemovePhoto}
                className="w-full py-2 px-3 rounded-xl text-xs font-semibold text-red-400 hover:bg-red-500/10 transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove Image</span>
              </button>
            )}
          </div>
        </aside>

        {/* Right Editable Identity Form */}
        <form
          onSubmit={handleSubmit}
          className={`lg:col-span-8 rounded-2xl border p-6 sm:p-8 space-y-5 ${
            isDark
              ? 'bg-slate-900/75 border-slate-800'
              : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                {accountType === 'company' ? 'Owner / Representative Name' : 'Full Name'}
              </label>
              <input
                type="text"
                maxLength={80}
                disabled={isSaving}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Stephen Oni"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                  isDark
                    ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-600'
                    : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Workspace Username</label>
              <input
                type="text"
                maxLength={32}
                disabled={isSaving}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="stephen_oni"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                  isDark
                    ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-600'
                    : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
                }`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Email Address</label>
              <input
                type="email"
                maxLength={120}
                disabled={isSaving}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="stephen@domain.com"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                  isDark
                    ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-600'
                    : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                {accountType === 'company' ? 'Company / Organization Name' : 'Lab / Affiliation'}
              </label>
              <input
                type="text"
                maxLength={100}
                disabled={isSaving}
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder={
                  accountType === 'company' ? 'OniPort Infrastructure Labs' : 'NetDevOps Lab'
                }
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                  isDark
                    ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-600'
                    : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
                }`}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Role / Title</label>
            <input
              type="text"
              maxLength={100}
              disabled={isSaving}
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              placeholder="Network & Cloud Infrastructure Engineer"
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                isDark
                  ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-600'
                  : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
              }`}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Bio / Workspace Summary</label>
            <textarea
              rows={4}
              maxLength={500}
              disabled={isSaving}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Describe your network lab focus, routing domains, or infrastructure goals..."
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                isDark
                  ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-600'
                  : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
              }`}
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 disabled:opacity-60 transition-colors shadow-lg shadow-emerald-500/20"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving...' : 'Save Profile Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}