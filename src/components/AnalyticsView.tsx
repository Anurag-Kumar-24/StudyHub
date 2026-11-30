import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useWorkspace } from '../context/WorkspaceContext';
import { CODING_DIFFICULTIES, CODING_QUESTIONS } from '../data/codingQuestions';
import { calculateAttendanceStats, computeDashboardStats, offsetDateStr } from '../lib/calculations';

export function AnalyticsView() {
  const { workspace } = useWorkspace();

  const analytics = useMemo(() => {
    if (!workspace) return null;
    const base = computeDashboardStats(workspace);

    // 30-day rolling monthly study progress (grouped in 6 5-day buckets for clean visualization)
    const monthlyBuckets = Array.from({ length: 6 }, (_, idx) => {
      const startOffset = -29 + idx * 5;
      const endOffset = startOffset + 4;
      const startDate = offsetDateStr(startOffset);
      const endDate = offsetDateStr(endOffset);
      const tasks = workspace.studyTasks.filter(
        (t) => t.scheduledDate >= startDate && t.scheduledDate <= endDate
      );
      const hours = Number(
        (tasks.filter((t) => t.completed).reduce((a, t) => a + t.durationMinutes, 0) / 60).toFixed(1)
      );
      return {
        period: startDate.slice(5),
        hours,
        completedTasks: tasks.filter((t) => t.completed).length,
      };
    });

    // Attendance by subject
    const attendanceSeries = workspace.attendanceSubjects.map((s) => {
      const st = calculateAttendanceStats(
        s.conductedClasses,
        s.presentClasses,
        workspace.preferences.attendanceThreshold
      );
      return {
        subject: s.code || s.name.slice(0, 12),
        attendance: Number(st.percentage.toFixed(1)),
      };
    });

    // Coding solved by difficulty
    const solvedIds = new Set(
      workspace.codingSubmissions.filter((s) => s.status === 'Accepted').map((s) => s.questionId)
    );
    const codingDifficultySeries = CODING_DIFFICULTIES.map((diff) => {
      const total = CODING_QUESTIONS.filter((q) => q.difficulty === diff).length;
      const solved = CODING_QUESTIONS.filter((q) => q.difficulty === diff && solvedIds.has(q.id)).length;
      return { difficulty: diff, solved, remaining: Math.max(0, total - solved) };
    });

    // Exam preparation breakdown
    const examSeries = workspace.examRecords.map((exam) => {
      const ch = workspace.examChapters.filter((c) => c.examId === exam.id);
      const done = ch.filter((c) => c.completed).length;
      const pct = ch.length > 0 ? Math.round((done / ch.length) * 100) : 0;
      return {
        exam: exam.title.length > 18 ? `${exam.title.slice(0, 18)}…` : exam.title,
        completion: pct,
      };
    });

    // Meal & water 7-day history
    const mealSeries = Array.from({ length: 7 }, (_, i) => {
      const dateStr = offsetDateStr(i - 6);
      const cal = workspace.mealRecords
        .filter((m) => m.mealDate === dateStr)
        .reduce((a, m) => a + m.calories, 0);
      const water = workspace.waterIntake.find((w) => w.date === dateStr)?.amountMl || 0;
      return {
        day: new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' }),
        calories: cal,
        waterMl: water,
      };
    });

    // Task completion split for pie chart
    const completedCount = workspace.studyTasks.filter((t) => t.completed).length;
    const pendingCount = workspace.studyTasks.filter((t) => !t.completed).length;
    const productivityPie = [
      { name: 'Completed Tasks', value: completedCount, color: '#22C55E' },
      { name: 'Pending Tasks', value: pendingCount, color: '#8B5CF6' },
    ];

    return {
      base,
      monthlyBuckets,
      attendanceSeries,
      codingDifficultySeries,
      examSeries,
      mealSeries,
      productivityPie,
    };
  }, [workspace]);

  if (!workspace || !analytics) return null;

  const tooltipStyle = {
    backgroundColor: '#18181b',
    borderColor: '#27272a',
    borderRadius: '8px',
    fontSize: '12px',
    color: '#f4f4f5',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Progress Analytics</h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
          Real-time performance trends synthesized from your study tasks, exams, attendance, coding submissions, and meals.
        </p>
      </div>

      {/* Top Row: Weekly Study Hours + Monthly Study Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-4">
          <div>
            <h2 className="font-display text-base font-semibold">Weekly Study Hours</h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">Planned vs completed study time (last 7 days)</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.base.weeklyStudyChart} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(113,113,122,0.2)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} unit="h" />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="plannedHours" name="Planned (hrs)" fill="#52525b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completedHours" name="Completed (hrs)" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-4">
          <div>
            <h2 className="font-display text-base font-semibold">Monthly Study Progress</h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">30-day rolling completed study hours</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.monthlyBuckets} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(113,113,122,0.2)" vertical={false} />
                <XAxis dataKey="period" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} unit="h" />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="hours" name="Hours Studied" stroke="#22C55E" fill="#22C55E" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Middle Row: Attendance Trends + Coding Problems Solved */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-4">
          <div>
            <h2 className="font-display text-base font-semibold">Attendance by Subject</h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Compared against your {workspace.preferences.attendanceThreshold}% target threshold
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.attendanceSeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(113,113,122,0.2)" vertical={false} />
                <XAxis dataKey="subject" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} unit="%" />
                <Tooltip contentStyle={tooltipStyle} />
                <ReferenceLine y={workspace.preferences.attendanceThreshold} stroke="#F59E0B" strokeDasharray="4 4" />
                <Bar dataKey="attendance" name="Attendance %" fill="#22C55E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-4">
          <div>
            <h2 className="font-display text-base font-semibold">Coding Problems Solved</h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">Solved vs remaining problems by difficulty</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.codingDifficultySeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(113,113,122,0.2)" vertical={false} />
                <XAxis dataKey="difficulty" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="solved" stackId="a" name="Solved" fill="#22C55E" />
                <Bar dataKey="remaining" stackId="a" name="Remaining" fill="#3f3f46" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Exam Preparation + Daily Productivity Split + Meal History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-4">
          <h2 className="font-display text-base font-semibold">Exam Preparation Progress</h2>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.examSeries} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(113,113,122,0.2)" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#9ca3af' }} unit="%" />
                <YAxis type="category" dataKey="exam" width={100} tick={{ fontSize: 11, fill: '#9ca3af' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="completion" name="Syllabus %" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-4">
          <h2 className="font-display text-base font-semibold">Daily Productivity Ratio</h2>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.productivityPie}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {analytics.productivityPie.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-4">
          <h2 className="font-display text-base font-semibold">Meal Tracking History</h2>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.mealSeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(113,113,122,0.2)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="calories" name="Calories (kcal)" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
