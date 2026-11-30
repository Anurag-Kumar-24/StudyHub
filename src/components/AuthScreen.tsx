import React, { useState } from 'react';
import {
  ArrowRight,
  AtSign,
  BookOpen,
  CheckCircle2,
  Code2,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Lock,
  Moon,
  RotateCcw,
  Sun,
  User,
  UserCheck,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

type AuthTab = 'login' | 'register' | 'forgot';

export function AuthScreen() {
  const {
    login,
    register,
    resetPassword,
    resetGuestAccount,
    enterGuestMode,
    guestResetConfirmed,
  } = useWorkspace();
  const [tab, setTab] = useState<AuthTab>('login');
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

  // Login state
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register state
  const [fullName, setFullName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [regRecoveryKey, setRegRecoveryKey] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Forgot / Reset password state
  const [resetUsername, setResetUsername] = useState('');
  const [resetRecoveryKey, setResetRecoveryKey] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('studyhub_theme_pref', next ? 'dark' : 'light');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResetNotice(null);
    setSubmitting(true);
    try {
      await login(loginUsername.trim(), loginPassword);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResetNotice(null);
    if (regUsername.includes('@')) {
      setError('Email addresses are not saved. Please enter a username instead.');
      return;
    }
    if (regPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (regRecoveryKey.trim().length < 4) {
      setError('Recovery key must be at least 4 characters so you can reset your password later.');
      return;
    }
    setSubmitting(true);
    try {
      await register(fullName.trim(), regUsername.trim(), regPassword, regRecoveryKey.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResetNotice(null);
    if (!resetUsername.trim() || !resetRecoveryKey.trim()) {
      setError('Please enter your username and recovery key.');
      return;
    }
    if (resetNewPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (resetNewPassword !== resetConfirmPassword) {
      setError('New passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await resetPassword(resetUsername.trim(), resetRecoveryKey.trim(), resetNewPassword);
      const savedUsername = resetUsername.trim().toLowerCase();
      setLoginUsername(savedUsername);
      setLoginPassword('');
      setResetRecoveryKey('');
      setResetNewPassword('');
      setResetConfirmPassword('');
      setTab('login');
      setResetNotice(`Password reset successfully for @${savedUsername}. Sign in with your new password.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGuestReset = () => {
    setError(null);
    resetGuestAccount();
  };

  const handleGuestAccess = () => {
    setError(null);
    try {
      enterGuestMode();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please reset the guest account first.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100 flex flex-col">
      {/* Clean Top Bar */}
      <header className="border-b border-slate-200 dark:border-zinc-800/80 bg-white/80 dark:bg-[#09090B]/90 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center text-white">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight">STUDYHUB</span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden sm:inline text-xs text-slate-500 dark:text-zinc-400">
              Private Account Storage · Zero Email Saved
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="p-2 rounded-lg border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        {/* Left Column: Editorial Workspace Overview */}
        <section className="lg:col-span-6 flex flex-col justify-between gap-8">
          <div className="space-y-6">
            <div className="text-xs font-medium text-violet-600 dark:text-violet-400">
              Student Productivity Platform · 5 Integrated Modules
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.12] text-balance">
              Plan Better. Study Smarter. Achieve More.
            </h1>
            <p className="text-base text-slate-600 dark:text-zinc-400 max-w-xl leading-relaxed">
              Manage your semester timetable, exam syllabus, class attendance thresholds, daily nutrition, and multi-language coding practice in one unified workspace.
            </p>

            {/* Clean feature list without pill clutter */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116]">
                <div className="flex items-center gap-2.5 text-sm font-semibold mb-1.5">
                  <BookOpen className="w-4 h-4 text-violet-500" />
                  <span>Study &amp; Exam Control</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                  Daily schedules, weekly timetables, syllabus checklists, and live exam countdowns.
                </p>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116]">
                <div className="flex items-center gap-2.5 text-sm font-semibold mb-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Attendance &amp; Wellness</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                  75% threshold calculator, safe-to-skip counts, meal logs, and hydration tracking.
                </p>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] sm:col-span-2">
                <div className="flex items-center gap-2.5 text-sm font-semibold mb-1.5">
                  <Code2 className="w-4 h-4 text-violet-500" />
                  <span>Sandboxed Coding Practice</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                  Practice C, C++, Python, Java, and JavaScript across 13 core CS topics with real test-case evaluation.
                </p>
              </div>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-zinc-900 aspect-[16/9]">
            <img
              src="/src/assets/images/login_workspace_banner_1795939800944.jpg"
              alt="STUDYHUB dark academic study workspace"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex items-end p-5">
              <div className="text-xs text-zinc-200 flex items-center gap-3">
                <span>Smart Study Planner</span>
                <span aria-hidden="true">·</span>
                <span>Attendance Intelligence</span>
                <span aria-hidden="true">·</span>
                <span>Progress Analytics</span>
              </div>
            </div>
          </div>
        </section>

        {/* Right Column: Option 1 (Login / Register) + Option 2 (Guest Access with Mandatory Reset) */}
        <section className="lg:col-span-6 flex flex-col justify-center gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-6 sm:p-8 space-y-6">
            {/* Option 2: Guest Access requiring Reset first */}
            <div className="p-5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-500/10 space-y-3.5">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                  <UserCheck className="w-4 h-4" />
                  <span>Guest Account · Reset Required Before Access</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {guestResetConfirmed
                    ? 'Guest session has been reset cleanly. You can now enter the isolated demo workspace.'
                    : 'Reset the guest workspace first to wipe any previous session data before entering Guest Mode.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleGuestReset}
                  className="px-3.5 py-2 rounded-lg border border-emerald-500/40 bg-white dark:bg-[#111116] hover:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{guestResetConfirmed ? 'Guest Reset Complete' : 'Reset Guest Account'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleGuestAccess}
                  disabled={!guestResetConfirmed}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer ml-auto"
                >
                  <span>Continue as Guest</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-400 dark:text-zinc-500">
              <div className="h-px flex-1 bg-slate-200 dark:bg-zinc-800" />
              <span>OR SIGN IN TO YOUR ACCOUNT</span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-zinc-800" />
            </div>

            {/* Option 1: Segmented Login / Register Switcher */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => {
                  setTab('login');
                  setError(null);
                  setResetNotice(null);
                }}
                className={`py-2 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'login' || tab === 'forgot'
                    ? 'bg-white dark:bg-[#18181F] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('register');
                  setError(null);
                  setResetNotice(null);
                }}
                className={`py-2 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'register'
                    ? 'bg-white dark:bg-[#18181F] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-medium"
              >
                {error}
              </div>
            )}

            {resetNotice && (
              <div className="p-3.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs leading-relaxed font-medium">
                {resetNotice}
              </div>
            )}

            {tab === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label htmlFor="login-username" className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1.5">
                    Username
                  </label>
                  <div className="relative">
                    <AtSign className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="login-username"
                      type="text"
                      required
                      minLength={3}
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      placeholder="aarav_sharma"
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/70 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="login-password" className="block text-xs font-medium text-slate-600 dark:text-zinc-300">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setTab('forgot');
                        setResetUsername(loginUsername);
                        setError(null);
                        setResetNotice(null);
                      }}
                      className="text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="login-password"
                      type={showLoginPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-11 py-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/70 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
                    >
                      {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {submitting ? 'Signing in...' : 'Login to STUDYHUB'}
                </button>

                <p className="text-center text-xs text-slate-500 dark:text-zinc-400 pt-1">
                  New to STUDYHUB?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setTab('register');
                      setError(null);
                      setResetNotice(null);
                    }}
                    className="text-violet-600 dark:text-violet-400 font-medium hover:underline cursor-pointer"
                  >
                    Create a new account
                  </button>
                </p>
              </form>
            )}

            {tab === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label htmlFor="reg-name" className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reg-name"
                      type="text"
                      required
                      minLength={2}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/70 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-username" className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1.5">
                    Username (no email saved)
                  </label>
                  <div className="relative">
                    <AtSign className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reg-username"
                      type="text"
                      required
                      minLength={3}
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value)}
                      placeholder="aarav_sharma"
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/70 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-zinc-400">
                    3–40 characters (letters, numbers, dots, underscores, hyphens).
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="reg-password" className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="reg-password"
                        type={showRegPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Min. 6 characters"
                        className="w-full pl-3.5 pr-9 py-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/70 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword(!showRegPassword)}
                        aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
                      >
                        {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="reg-confirm" className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1.5">
                      Confirm Password
                    </label>
                    <input
                      id="reg-confirm"
                      type={showRegPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/70 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-recovery" className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1.5">
                    Recovery Key / PIN
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reg-recovery"
                      type="text"
                      required
                      minLength={4}
                      maxLength={64}
                      value={regRecoveryKey}
                      onChange={(e) => setRegRecoveryKey(e.target.value)}
                      placeholder="4+ character PIN or security phrase"
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/70 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-zinc-400">
                    Required if you ever need to reset your password without email.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {submitting ? 'Creating Account...' : 'Create Account'}
                </button>
              </form>
            )}

            {tab === 'forgot' && (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <div className="space-y-1">
                  <h2 className="text-sm font-semibold">Reset your password</h2>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    Verify your username and recovery key to set a new password right away.
                  </p>
                </div>

                <div>
                  <label htmlFor="reset-username" className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1.5">
                    Username
                  </label>
                  <div className="relative">
                    <AtSign className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reset-username"
                      type="text"
                      required
                      minLength={3}
                      value={resetUsername}
                      onChange={(e) => setResetUsername(e.target.value)}
                      placeholder="aarav_sharma"
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/70 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reset-recovery" className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1.5">
                    Recovery Key / PIN
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reset-recovery"
                      type="text"
                      required
                      minLength={4}
                      value={resetRecoveryKey}
                      onChange={(e) => setResetRecoveryKey(e.target.value)}
                      placeholder="Enter your recovery key"
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/70 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="reset-new-password" className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1.5">
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        id="reset-new-password"
                        type={showResetPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={resetNewPassword}
                        onChange={(e) => setResetNewPassword(e.target.value)}
                        placeholder="Min. 6 characters"
                        className="w-full pl-3.5 pr-9 py-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/70 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowResetPassword(!showResetPassword)}
                        aria-label={showResetPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
                      >
                        {showResetPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="reset-confirm-password" className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1.5">
                      Confirm Password
                    </label>
                    <input
                      id="reset-confirm-password"
                      type={showResetPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={resetConfirmPassword}
                      onChange={(e) => setResetConfirmPassword(e.target.value)}
                      placeholder="Repeat new password"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/70 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-2.5 px-4 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {submitting ? 'Resetting...' : 'Reset Password'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTab('login');
                      setError(null);
                      setResetNotice(null);
                    }}
                    className="py-2.5 px-4 rounded-lg border border-slate-200 dark:border-zinc-800 text-sm font-medium hover:bg-slate-100 dark:hover:bg-zinc-900 cursor-pointer whitespace-nowrap"
                  >
                    Back
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
