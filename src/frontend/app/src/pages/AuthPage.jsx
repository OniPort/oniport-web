import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Sun, Moon, ArrowRight, AlertCircle } from 'lucide-react';
import OniPortLogo from '../components/OniPortLogo.jsx';
import { apiService } from '../services/api.js';

const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,32}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthPage({
  theme = 'dark',
  onToggleTheme,
  onAuthenticate,
  onOpenPublicPage
}) {
  const isDark = theme === 'dark';
  const [mode, setMode] = useState('signup'); // 'signup' | 'login'
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Surface OAuth callback error messages safely if redirected back with ?auth_error=
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthError = params.get('auth_error');
    if (oauthError) {
      setErrorMsg(oauthError.slice(0, 160));
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (mode === 'signup') {
      if (!USERNAME_PATTERN.test(cleanUsername)) {
        setErrorMsg(
          'Username must be 3–32 characters using only letters, numbers, or underscores.'
        );
        return;
      }
      if (password.length < 8) {
        setErrorMsg('Password must be at least 8 characters long.');
        return;
      }
    }

    if (!EMAIL_PATTERN.test(cleanEmail) || !password) {
      setErrorMsg('Please enter a valid email address and password.');
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);

    try {
      const response =
        mode === 'signup'
          ? await apiService.signup({
              username: cleanUsername,
              email: cleanEmail,
              password
            })
          : await apiService.login({
              email: cleanEmail,
              password
            });

      const userPayload = response?.user || response || {};
      const derivedUsername =
        userPayload.username ||
        cleanUsername ||
        cleanEmail.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '_');

      // Wipe raw password from memory immediately after auth
      setPassword('');

      await onAuthenticate({
        username: derivedUsername,
        email: userPayload.email || cleanEmail,
        fullName: userPayload.fullName || derivedUsername
      });
    } catch (err) {
      setErrorMsg(err?.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleAuth = () => {
    if (isSubmitting) return;
    setErrorMsg('');

    const oauthUrl = apiService.getGoogleOAuthUrl();
    if (!oauthUrl.startsWith('/') && !/^https?:\/\//i.test(oauthUrl)) {
      setErrorMsg('Invalid OAuth endpoint configuration.');
      return;
    }

    window.location.assign(oauthUrl);
  };

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors ${
        isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      {/* Minimal Top Bar */}
      <header
        className={`border-b px-4 sm:px-8 h-16 flex items-center justify-between ${
          isDark ? 'border-slate-800/80 bg-slate-950/90' : 'border-slate-200 bg-white/90'
        }`}
      >
        <OniPortLogo theme={theme} size="md" />

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenPublicPage('about')}
            className={`text-xs font-semibold transition-colors ${
              isDark
                ? 'text-slate-300 hover:text-emerald-400'
                : 'text-slate-600 hover:text-emerald-600'
            }`}
          >
            About
          </button>
          <button
            type="button"
            onClick={() => onOpenPublicPage('terms')}
            className={`text-xs font-semibold transition-colors ${
              isDark
                ? 'text-slate-300 hover:text-emerald-400'
                : 'text-slate-600 hover:text-emerald-600'
            }`}
          >
            Terms of Use
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className={`p-2 rounded-xl border transition-colors ${
              isDark
                ? 'bg-slate-900 border-slate-800 text-emerald-400 hover:bg-slate-800'
                : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
            }`}
            aria-label="Toggle color theme"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Auth Container */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div
          className={`w-full max-w-md rounded-2xl border p-7 sm:p-8 shadow-2xl transition-colors ${
            isDark
              ? 'bg-slate-900/90 border-slate-800 text-slate-100'
              : 'bg-white border-slate-200 text-slate-900'
          }`}
        >
          {/* Mode Toggle Tabs */}
          <div
            className={`grid grid-cols-2 p-1 rounded-xl border mb-6 ${
              isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-200'
            }`}
          >
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setMode('signup');
                setErrorMsg('');
              }}
              className={`py-2 rounded-lg text-xs font-bold transition-all ${
                mode === 'signup'
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Create Account
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
              className={`py-2 rounded-lg text-xs font-bold transition-all ${
                mode === 'login'
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Log In
            </button>
          </div>

          <div className="mb-6">
            <h1 className="text-2xl font-extrabold tracking-tight">
              {mode === 'signup' ? 'Create your OniPort workspace' : 'Welcome back to OniPort'}
            </h1>
            <p className={`text-xs mt-1.5 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              {mode === 'signup'
                ? 'Design network topologies, bind local CLI sessions, and manage your workspace.'
                : 'Sign in with your credentials to log in into your workspace.'}
            </p>
          </div>

          {/* Google OAuth Button */}
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleGoogleAuth}
            className={`w-full py-2.5 px-4 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2.5 transition-colors disabled:opacity-50 ${
              isDark
                ? 'bg-slate-950 border-slate-800 text-slate-100 hover:bg-slate-800'
                : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
            }`}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="my-5 flex items-center gap-3">
            <div className={`h-px flex-1 ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`} />
            <span className={`text-[11px] uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
              or with email
            </span>
            <div className={`h-px flex-1 ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`} />
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold mb-1.5">Username</label>
                <input
                  type="text"
                  autoComplete="username"
                  maxLength={32}
                  disabled={isSubmitting}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="john_doe"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                    isDark
                      ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-600'
                      : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
                  }`}
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold mb-1.5">Email Address</label>
              <input
                type="email"
                autoComplete="email"
                maxLength={120}
                disabled={isSubmitting}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="johndoe@domain.com"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                  isDark
                    ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-600'
                    : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  maxLength={128}
                  disabled={isSubmitting}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={`w-full pl-3.5 pr-10 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                    isDark
                      ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-600'
                      : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 ${
                    isDark ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'
                  }`}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 disabled:opacity-60 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
            >
              <span>
                {isSubmitting
                  ? mode === 'signup'
                    ? 'Creating Workspace...'
                    : 'Signing In...'
                  : mode === 'signup'
                  ? 'Create Workspace Account'
                  : 'Sign In to Workspace'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className={`text-[11px] text-center mt-5 leading-relaxed ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
            By continuing, you agree to the{' '}
            <button
              type="button"
              onClick={() => onOpenPublicPage('terms')}
              className="text-emerald-400 hover:underline font-medium"
            >
              Terms of Use
            </button>{' '}
            of OniPort.
          </p>
        </div>
      </main>
    </div>
  );
}