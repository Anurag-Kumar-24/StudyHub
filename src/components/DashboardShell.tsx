import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarCheck,
  Code2,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  Sparkles,
  Settings,
  Sun,
  UserPlus,
  Utensils,
  X,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { CODING_QUESTIONS } from '../data/codingQuestions';
import { generateRealNotifications } from '../lib/calculations';
import type { NavModule } from '../types';
import { AvatarImg } from './AvatarImg';
import { ProfileAvatarModal } from './ProfileAvatarModal';

interface DashboardShellProps {
  activeModule: NavModule;
  onNavigate: (module: NavModule) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavModule; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'ai-coach', label: 'AI Study Coach', icon: Sparkles },
  { id: 'planner', label: 'Smart Study Planner', icon: BookOpen },
  { id: 'exams', label: 'Exam Preparation', icon: GraduationCap },
  { id: 'attendance', label: 'Attendance Tracker', icon: CalendarCheck },
  { id: 'meals', label: 'Daily Meal Tracker', icon: Utensils },
  { id: 'coding', label: 'Coding Practice', icon: Code2 },
  { id: 'analytics', label: 'Progress Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function DashboardShell({ activeModule, onNavigate, children }: DashboardShellProps) {
  const { authMode, workspace, updatePreferences, logout, register, dismissNotification } = useWorkspace();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [convertModalOpen, setConvertModalOpen] = useState(false);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);

  // Guest -> Permanent account form state
  const [upgradeName, setUpgradeName] = useState('');
  const [upgradeUsername, setUpgradeUsername] = useState('');
  const [upgradePassword, setUpgradePassword] = useState('');
  const [upgradeRecoveryKey, setUpgradeRecoveryKey] = useState('');
  const [migrateData, setMigrateData] = useState(true);
  const [upgradeError, setUpgradeError] = useState<string | null>(null);
  const [upgrading, setUpgrading] = useState(false);

  const notifications = useMemo(
    () => (workspace ? generateRealNotifications(workspace) : []),
    [workspace]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || !workspace) return [];
    const items: { id: string; title: string; meta: string; module: NavModule }[] = [];

    for (const t of workspace.studyTasks) {
      if (t.title.toLowerCase().includes(q) || t.topic.toLowerCase().includes(q)) {
        items.push({ id: t.id, title: t.title, meta: `Study Task · ${t.scheduledDate}`, module: 'planner' });
      }
    }
    for (const e of workspace.examRecords) {
      if (e.title.toLowerCase().includes(q) || e.subjectName.toLowerCase().includes(q)) {
        items.push({ id: e.id, title: e.title, meta: `Exam · ${e.examDate}`, module: 'exams' });
      }
    }
    for (const a of workspace.attendanceSubjects) {
      if (a.name.toLowerCase().includes(q) || a.code.toLowerCase().includes(q)) {
        items.push({ id: a.id, title: a.name, meta: `Attendance · ${a.presentClasses}/${a.conductedClasses}`, module: 'attendance' });
      }
    }
    for (const m of workspace.mealRecords) {
      if (m.foodItems.toLowerCase().includes(q)) {
        items.push({ id: m.id, title: m.foodItems, meta: `${m.mealType} · ${m.calories} kcal`, module: 'meals' });
      }
    }
    for (const c of CODING_QUESTIONS) {
      if (c.title.toLowerCase().includes(q) || c.topic.toLowerCase().includes(q)) {
        items.push({ id: c.id, title: c.title, meta: `Coding · ${c.difficulty}`, module: 'coding' });
      }
    }
    return items.slice(0, 8);
  }, [searchQuery, workspace]);

  if (!workspace) return null;

  const isDark = workspace.preferences.theme === 'dark';

  const handleToggleTheme = () => {
    updatePreferences({ theme: isDark ? 'light' : 'dark' });
  };

  const handleUpgradeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpgradeError(null);
    if (upgradeUsername.includes('@')) {
      setUpgradeError('Email addresses are not saved. Please choose a username instead.');
      return;
    }
    setUpgrading(true);
    try {
      await register(
        upgradeName.trim(),
        upgradeUsername.trim(),
        upgradePassword,
        upgradeRecoveryKey.trim(),
        migrateData
      );
      setConvertModalOpen(false);
    } catch (err) {
      setUpgradeError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setUpgrading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100 flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 border-r border-slate-200 dark:border-zinc-800/90 bg-white dark:bg-[#0C0C10] flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-800/90 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              onNavigate('overview');
              setSidebarOpen(false);
            }}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center text-white shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight">STUDYHUB</span>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-violet-600/12 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300'
                    : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-900 hover:text-slate-900 dark:hover:text-zinc-100'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-violet-600 dark:text-violet-400' : ''}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer: Guest Mode Callout or Profile Summary */}
        <div className="p-3 border-t border-slate-200 dark:border-zinc-800/90 space-y-2.5">
          {authMode === 'guest' && (
            <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-500/10 space-y-2">
              <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Guest Mode Active
              </div>
              <p className="text-[11px] text-slate-600 dark:text-zinc-400 leading-relaxed">
                Changes are temporary to this browser. Save permanently anytime.
              </p>
              <button
                type="button"
                onClick={() => setConvertModalOpen(true)}
                className="w-full py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Create Permanent Account</span>
              </button>
            </div>
          )}

          <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors">
            <button
              type="button"
              onClick={() => setAvatarModalOpen(true)}
              title="View or change profile picture"
              aria-label="View or change profile picture"
              className="shrink-0 rounded-full hover:ring-2 hover:ring-violet-500/60 transition-all cursor-pointer"
            >
              <AvatarImg
                src={workspace.profile.avatarUrl}
                alt={workspace.profile.fullName}
                fullName={workspace.profile.fullName}
                className="w-9 h-9"
              />
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate('settings');
                setSidebarOpen(false);
              }}
              className="min-w-0 flex-1 text-left cursor-pointer"
            >
              <div className="text-xs font-semibold truncate">{workspace.profile.fullName}</div>
              <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                {authMode === 'guest' ? 'Guest Session' : `@${workspace.profile.username}`}
              </div>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-zinc-800/90 bg-white/90 dark:bg-[#09090B]/90 backdrop-blur">
          <div className="px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-900"
              >
                <Menu className="w-4 h-4" />
              </button>

              {/* Global Search */}
              <div className="relative w-48 sm:w-72 md:w-80">
                <Search className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tasks, exams, problems..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#111116] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                />

                {searchResults.length > 0 && (
                  <div className="absolute left-0 right-0 mt-1.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] shadow-xl overflow-hidden z-50">
                    {searchResults.map((res) => (
                      <button
                        key={`${res.module}-${res.id}`}
                        type="button"
                        onClick={() => {
                          onNavigate(res.module);
                          setSearchQuery('');
                        }}
                        className="w-full px-3.5 py-2.5 text-left hover:bg-slate-100 dark:hover:bg-zinc-800/70 border-b last:border-b-0 border-slate-100 dark:border-zinc-800/70 cursor-pointer"
                      >
                        <div className="text-xs font-medium truncate">{res.title}</div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400">{res.meta}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {authMode === 'guest' && (
                <button
                  type="button"
                  onClick={() => setConvertModalOpen(true)}
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-semibold hover:bg-emerald-500/20 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Guest Mode · Save Account</span>
                </button>
              )}

              {/* Notifications */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen(!notifOpen)}
                  aria-label="Notifications"
                  className="relative p-2 rounded-lg border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  {notifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-violet-600 text-white text-[10px] font-mono tabular-nums flex items-center justify-center">
                      {notifications.length}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] shadow-xl z-50 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between">
                      <span className="text-xs font-semibold">Academic Alerts</span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-zinc-800/80">
                      {notifications.length === 0 ? (
                        <div className="p-4 text-xs text-slate-500 dark:text-zinc-400">
                          All clear. No pending alerts right now.
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <div key={n.id} className="p-3.5 hover:bg-slate-50 dark:hover:bg-zinc-900/60 space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onNavigate(n.targetModule);
                                  setNotifOpen(false);
                                }}
                                className="text-left text-xs font-semibold hover:text-violet-500 cursor-pointer"
                              >
                                {n.title}
                              </button>
                              <button
                                type="button"
                                onClick={() => dismissNotification(n.id)}
                                className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
                              >
                                Dismiss
                              </button>
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-zinc-400">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={handleToggleTheme}
                aria-label="Toggle dark or light mode"
                className="p-2 rounded-lg border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {/* Profile Picture Viewer / Switcher */}
              <button
                type="button"
                onClick={() => setAvatarModalOpen(true)}
                title="View or change profile picture"
                aria-label="View or change profile picture"
                className="flex items-center gap-2 p-1 pr-2 rounded-lg border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer shrink-0"
              >
                <AvatarImg
                  src={workspace.profile.avatarUrl}
                  alt={workspace.profile.fullName}
                  fullName={workspace.profile.fullName}
                  className="w-6 h-6"
                />
                <span className="hidden xl:inline text-xs font-medium max-w-28 truncate">
                  {workspace.profile.fullName.split(' ')[0]}
                </span>
              </button>

              {/* Settings Shortcut */}
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                aria-label="Open Settings"
                className="p-2 rounded-lg border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
              >
                <Settings className="w-4 h-4" />
              </button>

              {/* Logout */}
              <button
                type="button"
                onClick={logout}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>

        {/* Active Module Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Convert Guest to Permanent Account Modal */}
      {convertModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Create Permanent Account</h2>
              <button
                type="button"
                onClick={() => setConvertModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Save your STUDYHUB workspace permanently and access it across refreshes and sessions.
            </p>
            {upgradeError && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs">
                {upgradeError}
              </div>
            )}
            <form onSubmit={handleUpgradeSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={upgradeName}
                  onChange={(e) => setUpgradeName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Username (no email saved)</label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={upgradeUsername}
                  onChange={(e) => setUpgradeUsername(e.target.value)}
                  placeholder="aarav_sharma"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={upgradePassword}
                  onChange={(e) => setUpgradePassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Recovery Key / PIN</label>
                <input
                  type="text"
                  required
                  minLength={4}
                  maxLength={64}
                  value={upgradeRecoveryKey}
                  onChange={(e) => setUpgradeRecoveryKey(e.target.value)}
                  placeholder="4+ character recovery PIN or phrase"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={migrateData}
                  onChange={(e) => setMigrateData(e.target.checked)}
                  className="rounded border-zinc-700 text-violet-600"
                />
                <span>Import my current Guest session tasks, exams, attendance, and meals</span>
              </label>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConvertModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={upgrading}
                  className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
                >
                  {upgrading ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ProfileAvatarModal open={avatarModalOpen} onClose={() => setAvatarModalOpen(false)} />
    </div>
  );
}
