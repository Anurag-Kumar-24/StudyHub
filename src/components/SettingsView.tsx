import React, { useEffect, useRef, useState } from 'react';
import { Check, Database, Eye, LogOut, RotateCcw, ShieldCheck, Upload } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { DEFAULT_AVATAR_URL, PRESET_AVATARS, resizeImageFileToDataUrl } from '../lib/avatars';
import { isSupabaseConfigured } from '../lib/supabase';
import { AvatarImg } from './AvatarImg';
import { ProfileAvatarModal } from './ProfileAvatarModal';

export function SettingsView() {
  const {
    authMode,
    workspace,
    updateProfile,
    changePassword,
    updateRecoveryKey,
    updatePreferences,
    resetGuestDemo,
    logout,
  } = useWorkspace();

  const [fullName, setFullName] = useState(workspace?.profile.fullName || '');
  const [avatarUrl, setAvatarUrl] = useState(workspace?.profile.avatarUrl || DEFAULT_AVATAR_URL);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (workspace?.profile) {
      setFullName(workspace.profile.fullName);
      setAvatarUrl(workspace.profile.avatarUrl || DEFAULT_AVATAR_URL);
    }
  }, [workspace?.profile.fullName, workspace?.profile.avatarUrl]);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [recoveryPassword, setRecoveryPassword] = useState('');
  const [newRecoveryKey, setNewRecoveryKey] = useState('');
  const [recoveryMessage, setRecoveryMessage] = useState<string | null>(null);
  const [recoveryError, setRecoveryError] = useState<string | null>(null);

  if (!workspace) return null;

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSaved(false);
    try {
      await updateProfile(fullName.trim(), avatarUrl.trim() || DEFAULT_AVATAR_URL);
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2500);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Unable to update profile.');
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setProfileError(null);
    setProfileSaved(false);
    try {
      const dataUrl = await resizeImageFileToDataUrl(file);
      setAvatarUrl(dataUrl);
      await updateProfile(fullName.trim() || workspace.profile.fullName, dataUrl);
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2500);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Unable to upload photo.');
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordMessage(null);
    if (newPassword !== confirmNewPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    try {
      await changePassword(currentPassword, newPassword);
      setPasswordMessage('Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Failed to update password.');
    }
  };

  const handleRecoveryKeyUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryError(null);
    setRecoveryMessage(null);
    try {
      await updateRecoveryKey(recoveryPassword, newRecoveryKey.trim());
      setRecoveryMessage('Recovery key updated successfully.');
      setRecoveryPassword('');
      setNewRecoveryKey('');
    } catch (err) {
      setRecoveryError(err instanceof Error ? err.message : 'Failed to update recovery key.');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Profile &amp; Settings</h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
          Manage your profile, security credentials, academic goals, notifications, and database configuration.
        </p>
      </div>

      {/* Edit Profile */}
      <section className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-6 space-y-5">
        <h2 className="font-display text-base font-semibold">Edit Profile &amp; Picture</h2>
        <form onSubmit={handleProfileSave} className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <button
              type="button"
              onClick={() => setAvatarModalOpen(true)}
              title="View full profile picture"
              aria-label="View full profile picture"
              className="self-start rounded-full hover:ring-2 hover:ring-violet-500/60 transition-all cursor-pointer shrink-0"
            >
              <AvatarImg
                src={avatarUrl || DEFAULT_AVATAR_URL}
                alt={workspace.profile.fullName}
                fullName={workspace.profile.fullName}
                className="w-20 h-20"
              />
            </button>
            <div className="space-y-2.5 flex-1 min-w-0">
              <div>
                <div className="font-semibold text-slate-900 dark:text-zinc-100 text-sm">
                  {workspace.profile.fullName}
                </div>
                <div className="text-xs text-slate-500 dark:text-zinc-400">
                  {authMode === 'guest' ? 'Guest Mode Session' : `@${workspace.profile.username}`}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => setAvatarModalOpen(true)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-900 text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload New Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAvatarUrl(DEFAULT_AVATAR_URL)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-900 text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Default</span>
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-600 dark:text-zinc-300">
              Or pick a built-in avatar
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
              {PRESET_AVATARS.map((preset) => {
                const selected = avatarUrl === preset.url;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setAvatarUrl(preset.url)}
                    className={`p-2 rounded-xl border flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                      selected
                        ? 'border-violet-500 bg-violet-500/10 ring-1 ring-violet-500'
                        : 'border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700'
                    }`}
                  >
                    <AvatarImg src={preset.url} alt={preset.label} className="w-11 h-11" />
                    <span className="text-[11px] text-slate-600 dark:text-zinc-300 truncate w-full text-center">
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Full Name</label>
              <input
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Custom Image URL (optional)</label>
              <input
                type="text"
                value={avatarUrl.startsWith('data:image/') ? '' : avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder={avatarUrl.startsWith('data:image/') ? 'Uploaded photo active' : DEFAULT_AVATAR_URL}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
              />
            </div>
          </div>

          {profileError && <p className="text-xs text-rose-500">{profileError}</p>}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Save Profile
            </button>
            {profileSaved && (
              <span className="text-xs text-emerald-500 flex items-center gap-1 font-medium">
                <Check className="w-3.5 h-3.5" />
                Saved
              </span>
            )}
          </div>
        </form>
      </section>

      {/* Academic, Nutrition & Theme Preferences */}
      <section className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-6 space-y-5">
        <h2 className="font-display text-base font-semibold">Goals, Theme &amp; Notifications</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Attendance Target (%)</label>
            <input
              type="number"
              min={1}
              max={100}
              value={workspace.preferences.attendanceThreshold}
              onChange={(e) =>
                updatePreferences({ attendanceThreshold: Math.min(100, Math.max(1, Number(e.target.value) || 75)) })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Daily Study Goal (hrs)</label>
            <input
              type="number"
              step={0.5}
              min={0.5}
              max={18}
              value={workspace.preferences.dailyStudyGoalHours}
              onChange={(e) =>
                updatePreferences({ dailyStudyGoalHours: Math.max(0.5, Number(e.target.value) || 4) })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Daily Calorie Goal</label>
            <input
              type="number"
              step={50}
              min={800}
              max={6000}
              value={workspace.preferences.dailyCalorieGoal}
              onChange={(e) =>
                updatePreferences({ dailyCalorieGoal: Math.max(800, Number(e.target.value) || 2200) })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Daily Water Goal (ml)</label>
            <input
              type="number"
              step={100}
              min={500}
              max={8000}
              value={workspace.preferences.dailyWaterGoalMl}
              onChange={(e) =>
                updatePreferences({ dailyWaterGoalMl: Math.max(500, Number(e.target.value) || 2500) })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 font-mono text-sm"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium">Theme Appearance</div>
            <div className="text-xs text-slate-500 dark:text-zinc-400">Switch between Dark Mode and Light Mode</div>
          </div>
          <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 self-start">
            {(['dark', 'light'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => updatePreferences({ theme: t })}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium capitalize cursor-pointer ${
                  workspace.preferences.theme === t
                    ? 'bg-white dark:bg-[#18181F] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-zinc-400'
                }`}
              >
                {t} Mode
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {[
            { key: 'notificationsEnabled' as const, label: 'Enable Smart Notifications' },
            { key: 'examAlerts' as const, label: 'Upcoming Exam Countdown Alerts' },
            { key: 'attendanceAlerts' as const, label: 'Low Attendance Warnings' },
            { key: 'mealReminders' as const, label: 'Daily Hydration Reminders' },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-zinc-800 cursor-pointer"
            >
              <span className="font-medium">{item.label}</span>
              <input
                type="checkbox"
                checked={workspace.preferences[item.key]}
                onChange={(e) => updatePreferences({ [item.key]: e.target.checked })}
                className="rounded text-violet-600"
              />
            </label>
          ))}
        </div>
      </section>

      {/* Change Password */}
      <section className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-violet-500" />
          <h2 className="font-display text-base font-semibold">Security &amp; Password</h2>
        </div>

        {authMode === 'guest' ? (
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            You are currently in Guest Mode. Use &quot;Create Permanent Account&quot; in the sidebar to set a password and persist your data to a registered profile.
          </p>
        ) : (
          <div className="space-y-6">
            <form onSubmit={handlePasswordChange} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-xs font-medium mb-1">Current Password</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
                />
              </div>
              <div className="sm:col-span-3 flex items-center gap-3">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Update Password
                </button>
                {passwordMessage && <span className="text-xs text-emerald-500">{passwordMessage}</span>}
                {passwordError && <span className="text-xs text-rose-500">{passwordError}</span>}
              </div>
            </form>

            {authMode === 'local' && (
              <form
                onSubmit={handleRecoveryKeyUpdate}
                className="pt-4 border-t border-slate-100 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-3 items-end"
              >
                <div>
                  <label className="block text-xs font-medium mb-1">Current Password (to confirm)</label>
                  <input
                    type="password"
                    required
                    value={recoveryPassword}
                    onChange={(e) => setRecoveryPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    {workspace.profile.hasRecoveryKey ? 'New Recovery Key / PIN' : 'Set Recovery Key / PIN'}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={4}
                    maxLength={64}
                    value={newRecoveryKey}
                    onChange={(e) => setNewRecoveryKey(e.target.value)}
                    placeholder="4+ character key for password resets"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
                  />
                </div>
                <div className="sm:col-span-2 flex items-center gap-3">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg border border-slate-200 dark:border-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-900 text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    {workspace.profile.hasRecoveryKey ? 'Rotate Recovery Key' : 'Save Recovery Key'}
                  </button>
                  {recoveryMessage && <span className="text-xs text-emerald-500">{recoveryMessage}</span>}
                  {recoveryError && <span className="text-xs text-rose-500">{recoveryError}</span>}
                </div>
              </form>
            )}
          </div>
        )}
      </section>

      {/* Database Mode & Supabase Setup Instructions */}
      <section className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-500" />
            <h2 className="font-display text-base font-semibold">Database &amp; Account Session</h2>
          </div>
          <span className="font-mono text-xs text-emerald-500">
            {authMode === 'guest'
              ? 'Guest Demo Session (Browser Isolated)'
              : isSupabaseConfigured
                ? 'Supabase PostgreSQL Connected'
                : 'Local Server SQLite Mode'}
          </span>
        </div>

        {!isSupabaseConfigured && (
          <div className="p-4 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/60 text-xs text-slate-600 dark:text-zinc-300 space-y-2">
            <div className="font-semibold text-slate-900 dark:text-zinc-100">
              Optional Supabase Cloud Setup
            </div>
            <p className="leading-relaxed">
              STUDYHUB is currently running with its built-in Express + SQLite database for registered accounts (and isolated browser storage for Guest Mode). To switch authentication and PostgreSQL persistence to Supabase:
            </p>
            <ol className="list-decimal list-inside space-y-1 text-slate-500 dark:text-zinc-400">
              <li>Create a project in Supabase and run <code className="font-mono text-violet-500">supabase/schema.sql</code> in the SQL Editor (includes all 12 tables and Row Level Security policies).</li>
              <li>Set <code className="font-mono text-violet-500">VITE_SUPABASE_URL</code> and <code className="font-mono text-violet-500">VITE_SUPABASE_ANON_KEY</code> in your environment secrets.</li>
              <li>Restart the application server to activate Supabase Auth.</li>
            </ol>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {authMode === 'guest' && (
            <button
              type="button"
              onClick={resetGuestDemo}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-900 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Guest Demo Data</span>
            </button>
          )}
          <button
            type="button"
            onClick={logout}
            className="px-4 py-2 rounded-lg border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-1.5 cursor-pointer ml-auto"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </section>

      <ProfileAvatarModal open={avatarModalOpen} onClose={() => setAvatarModalOpen(false)} />
    </div>
  );
}
