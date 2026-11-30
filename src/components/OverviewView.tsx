import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  Droplets,
  GraduationCap,
  Plus,
  Sparkles,
  Utensils,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useWorkspace } from '../context/WorkspaceContext';
import { CODING_QUESTIONS } from '../data/codingQuestions';
import { calculateAttendanceStats, computeDashboardStats, daysUntil, getTodayStr } from '../lib/calculations';
import type { NavModule } from '../types';
import { AvatarImg } from './AvatarImg';
import { ProfileAvatarModal } from './ProfileAvatarModal';

const QUOTES = [
  'Small consistent study blocks compound into effortless mastery by exam week.',
  'Clarity beats intensity: plan the next 60 minutes before opening a textbook.',
  'Every problem solved and every lecture attended builds durable momentum.',
  'Protect your sleep, hydration, and focus—academic output follows your habits.',
];

export function OverviewView({ onNavigate }: { onNavigate: (module: NavModule) => void }) {
  const { workspace, updateStudyTask } = useWorkspace();
  const [avatarOpen, setAvatarOpen] = useState(false);

  const stats = useMemo(() => (workspace ? computeDashboardStats(workspace) : null), [workspace]);

  if (!workspace || !stats) return null;

  const today = getTodayStr();
  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const quote = QUOTES[new Date().getDate() % QUOTES.length];

  const todayTasks = workspace.studyTasks.filter((t) => t.scheduledDate === today);
  const pendingTasks = workspace.studyTasks.filter((t) => !t.completed).slice(0, 5);
  const upcomingExams = [...workspace.examRecords]
    .filter((e) => daysUntil(e.examDate) >= 0)
    .sort((a, b) => a.examDate.localeCompare(b.examDate))
    .slice(0, 4);

  const recentCoding = workspace.codingSubmissions.slice(0, 4);
  const dailyGoalPct = Math.min(
    100,
    Math.round((stats.todayStudyHours / Math.max(0.5, workspace.preferences.dailyStudyGoalHours)) * 100)
  );

  return (
    <div className="space-y-6">
      {/* Welcome & Daily Productivity Banner */}
      <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-start gap-4 max-w-2xl">
          <button
            type="button"
            onClick={() => setAvatarOpen(true)}
            title="View or change profile picture"
            aria-label="View or change profile picture"
            className="shrink-0 rounded-full hover:ring-2 hover:ring-violet-500/60 transition-all cursor-pointer mt-0.5"
          >
            <AvatarImg
              src={workspace.profile.avatarUrl}
              alt={workspace.profile.fullName}
              fullName={workspace.profile.fullName}
              className="w-14 h-14"
            />
          </button>
          <div className="space-y-1.5 min-w-0">
            <div className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              {formattedDate} · Daily Goal {stats.todayStudyHours}h / {workspace.preferences.dailyStudyGoalHours}h ({dailyGoalPct}%)
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Welcome back, {workspace.profile.fullName.split(' ')[0]}
            </h1>
            <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
              {quote}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('ai-coach')}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Ask AI Study Coach</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('planner')}
            className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Study Task</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('attendance')}
            className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-900 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            Mark Attendance
          </button>
          <button
            type="button"
            onClick={() => onNavigate('meals')}
            className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-900 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            Log Meal
          </button>
          <button
            type="button"
            onClick={() => onNavigate('coding')}
            className="px-3.5 py-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            Practice Coding
          </button>
        </div>
      </section>

      {/* 4 Primary KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
            <span>Total Study Hours</span>
            <Clock className="w-4 h-4 text-violet-500" />
          </div>
          <div className="font-mono text-2xl font-bold tabular-nums">
            {stats.totalStudyHours} hrs
          </div>
          <div className="text-xs text-slate-500 dark:text-zinc-400">
            {workspace.studyTasks.filter((t) => t.completed).length} of {workspace.studyTasks.length} tasks completed
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
            <span>Overall Attendance</span>
            <CalendarCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="font-mono text-2xl font-bold tabular-nums">
            {stats.totalConducted > 0 ? `${stats.overallAttendance}%` : '—'}
          </div>
          <div className="text-xs text-slate-500 dark:text-zinc-400">
            {stats.totalPresent} / {stats.totalConducted} classes · Target {workspace.preferences.attendanceThreshold}%
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
            <span>Coding Problems Solved</span>
            <Code2 className="w-4 h-4 text-violet-500" />
          </div>
          <div className="font-mono text-2xl font-bold tabular-nums">
            {stats.codingProblemsSolved} / {CODING_QUESTIONS.length}
          </div>
          <div className="text-xs text-slate-500 dark:text-zinc-400">
            {workspace.codingSubmissions.length} total sandbox submissions
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
            <span>Exam Prep Progress</span>
            <GraduationCap className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="font-mono text-2xl font-bold tabular-nums">
            {stats.examPrepProgress}%
          </div>
          <div className="text-xs text-slate-500 dark:text-zinc-400">
            {stats.completedChapters} / {stats.totalChapters} syllabus chapters finished
          </div>
        </div>
      </section>

      {/* Main Analytics + Today's Tasks Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Study Activity Chart */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold">Weekly Study Activity</h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Completed vs planned study hours over the last 7 days
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>Full Analytics</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.weeklyStudyChart} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(113,113,122,0.2)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} unit="h" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18181b',
                    borderColor: '#27272a',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#f4f4f5',
                  }}
                />
                <Bar dataKey="plannedHours" name="Planned (hrs)" fill="#3f3f46" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completedHours" name="Completed (hrs)" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Today's Tasks */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-semibold">Today&apos;s Tasks</h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  {todayTasks.filter((t) => t.completed).length} of {todayTasks.length} completed today
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('planner')}
                className="text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
              >
                Open Planner
              </button>
            </div>

            {todayTasks.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <p className="text-xs text-slate-500 dark:text-zinc-400">No study tasks scheduled for today.</p>
                <button
                  type="button"
                  onClick={() => onNavigate('planner')}
                  className="px-3 py-1.5 rounded-lg bg-violet-600 text-white text-xs font-medium cursor-pointer"
                >
                  Schedule Today&apos;s Study
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                {todayTasks.map((task) => {
                  const subj = workspace.studySubjects.find((s) => s.id === task.subjectId);
                  return (
                    <div key={task.id} className="py-2.5 flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => updateStudyTask(task.id, { completed: !task.completed })}
                        aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
                        className="mt-0.5 text-slate-400 hover:text-emerald-500 cursor-pointer shrink-0"
                      >
                        {task.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <Circle className="w-4 h-4" />
                        )}
                      </button>
                      <div className="min-w-0 flex-1">
                        <div
                          className={`text-sm font-medium truncate ${
                            task.completed ? 'line-through text-slate-400 dark:text-zinc-500' : ''
                          }`}
                        >
                          {task.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-zinc-400 flex items-center gap-2">
                          <span>{subj?.name || 'General'}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{task.durationMinutes}m</span>
                          <span aria-hidden="true">·</span>
                          <span>{task.priority}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Secondary Row: Upcoming Exams, Attendance Overview, Meal Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Exams */}
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Upcoming Exams</h2>
            <button
              type="button"
              onClick={() => onNavigate('exams')}
              className="text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
            >
              Manage
            </button>
          </div>
          {upcomingExams.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-zinc-400 py-4">
              No upcoming exams logged yet. Add your exam schedule to track syllabus progress.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-zinc-800/80">
              {upcomingExams.map((exam) => {
                const days = daysUntil(exam.examDate);
                const ch = workspace.examChapters.filter((c) => c.examId === exam.id);
                const done = ch.filter((c) => c.completed).length;
                const pct = ch.length > 0 ? Math.round((done / ch.length) * 100) : 0;
                return (
                  <div key={exam.id} className="py-2.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium truncate">{exam.title}</span>
                      <span
                        className={`font-mono text-xs tabular-nums shrink-0 ${
                          days <= 5 ? 'text-amber-500 font-semibold' : 'text-slate-500 dark:text-zinc-400'
                        }`}
                      >
                        {days === 0 ? 'Today' : `${days}d left`}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-zinc-400 flex items-center justify-between">
                      <span>{exam.subjectName}</span>
                      <span className="font-mono tabular-nums">{pct}% syllabus</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Attendance Overview */}
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Attendance Overview</h2>
            <button
              type="button"
              onClick={() => onNavigate('attendance')}
              className="text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
            >
              Details
            </button>
          </div>
          {workspace.attendanceSubjects.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-zinc-400 py-4">
              Add your courses in the Attendance Tracker to monitor safe-to-skip thresholds.
            </p>
          ) : (
            <div className="space-y-3">
              {workspace.attendanceSubjects.slice(0, 4).map((sub) => {
                const threshold = sub.threshold || workspace.preferences.attendanceThreshold;
                const s = calculateAttendanceStats(sub.conductedClasses, sub.presentClasses, threshold);
                return (
                  <div key={sub.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium truncate pr-2">{sub.name}</span>
                      <span
                        className={`font-mono tabular-nums flex items-center gap-1 shrink-0 ${
                          s.isAboveThreshold ? 'text-emerald-500' : 'text-rose-500 font-semibold'
                        }`}
                      >
                        {!s.isAboveThreshold && <AlertTriangle className="w-3 h-3" />}
                        {s.percentage.toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${s.isAboveThreshold ? 'bg-emerald-500' : 'bg-rose-500'}`}
                        style={{ width: `${Math.min(100, s.percentage)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Today's Meal Summary */}
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Today&apos;s Meal Summary</h2>
            <button
              type="button"
              onClick={() => onNavigate('meals')}
              className="text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
            >
              Track Meals
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-zinc-900/70">
              <div className="text-[11px] text-slate-500 dark:text-zinc-400">Calories</div>
              <div className="font-mono text-lg font-bold tabular-nums">
                {stats.todayCalories}
                <span className="text-xs font-normal text-slate-400"> / {workspace.preferences.dailyCalorieGoal}</span>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-zinc-900/70">
              <div className="text-[11px] text-slate-500 dark:text-zinc-400 flex items-center gap-1">
                <Droplets className="w-3 h-3 text-sky-500" />
                <span>Water</span>
              </div>
              <div className="font-mono text-lg font-bold tabular-nums">
                {stats.todayWaterMl}
                <span className="text-xs font-normal text-slate-400"> ml</span>
              </div>
            </div>
          </div>
          {stats.todayMeals.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-zinc-400">No meals logged for today yet.</p>
          ) : (
            <div className="space-y-1.5 text-xs">
              {stats.todayMeals.slice(0, 3).map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-2 text-slate-600 dark:text-zinc-300">
                  <span className="truncate">{m.mealType} · {m.foodItems}</span>
                  <span className="font-mono tabular-nums shrink-0 text-slate-500">{m.calories} kcal</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Bottom Row: Pending Tasks, Recent Coding Activity & Quick Module Access */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Pending Tasks</h2>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {workspace.studyTasks.filter((t) => !t.completed).length} open
            </span>
          </div>
          {pendingTasks.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-zinc-400 py-3">All tasks are complete.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-zinc-800/80">
              {pendingTasks.map((t) => (
                <div key={t.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                  <span className="truncate font-medium">{t.title}</span>
                  <span className="font-mono text-slate-500 shrink-0 tabular-nums">{t.deadline || t.scheduledDate}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Recent Coding Activity</h2>
            <button
              type="button"
              onClick={() => onNavigate('coding')}
              className="text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
            >
              Solve More
            </button>
          </div>
          {recentCoding.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-zinc-400 py-3">
              No coding submissions yet. Open Coding Practice to test your first solution.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-zinc-800/80">
              {recentCoding.map((sub) => {
                const q = CODING_QUESTIONS.find((item) => item.id === sub.questionId);
                return (
                  <div key={sub.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-medium truncate">{q?.title || sub.questionId}</div>
                      <div className="text-slate-500 dark:text-zinc-400">{sub.language} · {sub.passedCount}/{sub.totalCount} tests</div>
                    </div>
                    <span
                      className={`font-mono font-semibold shrink-0 ${
                        sub.status === 'Accepted' ? 'text-emerald-500' : 'text-rose-500'
                      }`}
                    >
                      {sub.status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Access to all 5 Modules */}
        <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-3">
          <h2 className="font-display text-base font-semibold">Quick Access Modules</h2>
          <div className="grid grid-cols-1 gap-2">
            {[
              { id: 'ai-coach' as NavModule, name: 'AI Study Coach', icon: Sparkles },
              { id: 'planner' as NavModule, name: 'Smart Study Planner', icon: BookOpen },
              { id: 'exams' as NavModule, name: 'Exam Preparation', icon: GraduationCap },
              { id: 'attendance' as NavModule, name: 'Attendance Tracker', icon: CalendarCheck },
              { id: 'meals' as NavModule, name: 'Daily Meal Tracker', icon: Utensils },
              { id: 'coding' as NavModule, name: 'Coding Practice', icon: Code2 },
            ].map((mod) => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onNavigate(mod.id)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 hover:border-violet-500/50 hover:bg-slate-50 dark:hover:bg-zinc-900/70 flex items-center justify-between text-xs font-medium transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Icon className="w-3.5 h-3.5 text-violet-500" />
                    <span>{mod.name}</span>
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <ProfileAvatarModal open={avatarOpen} onClose={() => setAvatarOpen(false)} />
    </div>
  );
}
