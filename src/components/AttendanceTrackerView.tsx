import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useWorkspace } from '../context/WorkspaceContext';
import { calculateAttendanceStats, getTodayStr } from '../lib/calculations';

export function AttendanceTrackerView() {
  const {
    workspace,
    updatePreferences,
    addAttendanceSubject,
    updateAttendanceSubject,
    deleteAttendanceSubject,
    markAttendance,
    updateAttendanceLog,
    deleteAttendanceLog,
  } = useWorkspace();

  const [showAddForm, setShowAddForm] = useState(false);
  const [subName, setSubName] = useState('');
  const [subCode, setSubCode] = useState('');
  const [conducted, setConducted] = useState(10);
  const [present, setPresent] = useState(8);
  const [markDate, setMarkDate] = useState(getTodayStr());

  const [calMonth, setCalMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const overall = useMemo(() => {
    if (!workspace) return null;
    const totalConducted = workspace.attendanceSubjects.reduce((a, s) => a + s.conductedClasses, 0);
    const totalPresent = workspace.attendanceSubjects.reduce((a, s) => a + s.presentClasses, 0);
    const threshold = workspace.preferences.attendanceThreshold;
    const stats = calculateAttendanceStats(totalConducted, totalPresent, threshold);
    return { totalConducted, totalPresent, threshold, ...stats };
  }, [workspace]);

  if (!workspace || !overall) return null;

  const chartData = workspace.attendanceSubjects.map((s) => {
    const stats = calculateAttendanceStats(s.conductedClasses, s.presentClasses, s.threshold);
    return {
      name: s.code || s.name.slice(0, 10),
      percentage: Number(stats.percentage.toFixed(1)),
    };
  });

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName.trim()) return;
    const safeConducted = Math.max(0, Number(conducted));
    const safePresent = Math.min(safeConducted, Math.max(0, Number(present)));
    await addAttendanceSubject({
      name: subName.trim(),
      code: subCode.trim(),
      conductedClasses: safeConducted,
      presentClasses: safePresent,
      threshold: workspace.preferences.attendanceThreshold,
    });
    setSubName('');
    setSubCode('');
    setConducted(0);
    setPresent(0);
    setShowAddForm(false);
  };

  // Monthly attendance calendar
  const year = calMonth.getFullYear();
  const monthIdx = calMonth.getMonth();
  const firstDayOffset = new Date(year, monthIdx, 1).getDay();
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  const calendarCells = Array.from({ length: firstDayOffset + daysInMonth }, (_, i) => {
    if (i < firstDayOffset) return null;
    const dayNum = i - firstDayOffset + 1;
    const dateStr = `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    const logs = workspace.attendanceLogs.filter((l) => l.date === dateStr);
    return { dayNum, dateStr, logs };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Attendance Tracker</h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
            Track conducted classes, calculate required attendance, and view safe-to-miss margins.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-zinc-300">
            <span>Target Threshold (%)</span>
            <input
              type="number"
              min={1}
              max={100}
              value={workspace.preferences.attendanceThreshold}
              onChange={(e) =>
                updatePreferences({
                  attendanceThreshold: Math.min(100, Math.max(1, Number(e.target.value) || 75)),
                })
              }
              className="w-16 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] font-mono text-xs tabular-nums"
            />
          </label>
          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Subject</span>
          </button>
        </div>
      </div>

      {/* Overall Summary & Intelligent Calculator */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-1.5">
          <div className="text-xs text-slate-500 dark:text-zinc-400">Overall Attendance</div>
          <div className="font-mono text-3xl font-bold tabular-nums">
            {overall.totalConducted > 0 ? `${overall.percentage.toFixed(1)}%` : '—'}
          </div>
          <div className="text-xs text-slate-500 dark:text-zinc-400 font-mono tabular-nums">
            {overall.totalPresent} Present / {overall.totalConducted} Conducted
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-1.5">
          <div className="text-xs text-slate-500 dark:text-zinc-400">Threshold Status ({overall.threshold}%)</div>
          {overall.totalConducted === 0 ? (
            <div className="text-sm text-slate-500 pt-1">Add a subject to begin calculating</div>
          ) : overall.isAboveThreshold ? (
            <div className="flex items-center gap-2 text-emerald-500 font-semibold text-base pt-1">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>Above Target ({overall.threshold}%)</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-rose-500 font-semibold text-base pt-1">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>Below Target ({overall.threshold}%)</span>
            </div>
          )}
          <div className="text-xs text-slate-500 dark:text-zinc-400">
            {overall.totalConducted > 0 &&
              (overall.isAboveThreshold
                ? `You can miss up to ${overall.safeToMiss} upcoming class${overall.safeToMiss === 1 ? '' : 'es'}.`
                : `Attend ${overall.classesNeeded} consecutive class${overall.classesNeeded === 1 ? '' : 'es'} to recover.`)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-1.5">
          <div className="text-xs text-slate-500 dark:text-zinc-400">Quick Mark Date</div>
          <input
            type="date"
            value={markDate}
            onChange={(e) => setMarkDate(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 font-mono text-xs"
          />
          <div className="text-[11px] text-slate-500 dark:text-zinc-400">
            Used when marking Present or Absent below.
          </div>
        </div>
      </div>

      {/* Add Subject Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubject}
          className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
        >
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium mb-1">Subject Name</label>
            <input
              type="text"
              required
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              placeholder="e.g. Theory of Computation"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Code</label>
            <input
              type="text"
              value={subCode}
              onChange={(e) => setSubCode(e.target.value)}
              placeholder="CS308"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Conducted / Present</label>
            <div className="grid grid-cols-2 gap-1.5">
              <input
                type="number"
                min={0}
                value={conducted}
                onChange={(e) => setConducted(Number(e.target.value))}
                className="w-full px-2 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs font-mono"
              />
              <input
                type="number"
                min={0}
                value={present}
                onChange={(e) => setPresent(Number(e.target.value))}
                className="w-full px-2 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs font-mono"
              />
            </div>
          </div>
          <button
            type="submit"
            className="py-2 px-4 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
          >
            Save Subject
          </button>
        </form>
      )}

      {/* Subject Cards with Intelligent Calculator */}
      {workspace.attendanceSubjects.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-10 text-center space-y-3">
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            No subjects tracked yet. Add your courses to monitor attendance percentages and recovery targets.
          </p>
          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            className="px-4 py-2 rounded-lg bg-violet-600 text-white text-xs font-semibold cursor-pointer"
          >
            Add First Course
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {workspace.attendanceSubjects.map((sub) => {
            const target = workspace.preferences.attendanceThreshold;
            const stats = calculateAttendanceStats(sub.conductedClasses, sub.presentClasses, target);
            return (
              <div
                key={sub.id}
                className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold text-base">{sub.name}</div>
                    <div className="text-xs text-slate-500 dark:text-zinc-400 font-mono tabular-nums">
                      {sub.code ? `${sub.code} · ` : ''}
                      {sub.presentClasses} / {sub.conductedClasses} classes
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono text-xl font-bold tabular-nums ${
                        stats.isAboveThreshold ? 'text-emerald-500' : 'text-rose-500'
                      }`}
                    >
                      {stats.percentage.toFixed(1)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteAttendanceSubject(sub.id)}
                      aria-label={`Delete ${sub.name}`}
                      className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="h-2 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      stats.isAboveThreshold ? 'bg-emerald-500' : 'bg-rose-500'
                    }`}
                    style={{ width: `${Math.min(100, stats.percentage)}%` }}
                  />
                </div>

                {/* Intelligent Calculator Message */}
                <div
                  className={`p-3 rounded-lg text-xs flex items-center gap-2 ${
                    stats.isAboveThreshold
                      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                      : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {stats.isAboveThreshold ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        Safe to miss <strong>{stats.safeToMiss}</strong> class{stats.safeToMiss === 1 ? '' : 'es'} while staying at or above {target}%.
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>
                        Low attendance warning: Attend next <strong>{stats.classesNeeded}</strong> class{stats.classesNeeded === 1 ? '' : 'es'} in a row to reach {target}%.
                      </span>
                    </>
                  )}
                </div>

                {/* Quick Actions + Direct Edit */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => markAttendance(sub.id, 'Present', markDate)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Present</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => markAttendance(sub.id, 'Absent', markDate)}
                      className="px-3 py-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Absent</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                    <span>Manual:</span>
                    <input
                      type="number"
                      min={0}
                      value={sub.presentClasses}
                      onChange={(e) =>
                        updateAttendanceSubject(sub.id, {
                          presentClasses: Math.min(sub.conductedClasses, Math.max(0, Number(e.target.value))),
                        })
                      }
                      aria-label="Present count"
                      className="w-12 px-1.5 py-1 rounded border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 font-mono text-center"
                    />
                    <span>/</span>
                    <input
                      type="number"
                      min={0}
                      value={sub.conductedClasses}
                      onChange={(e) =>
                        updateAttendanceSubject(sub.id, {
                          conductedClasses: Math.max(0, Number(e.target.value)),
                        })
                      }
                      aria-label="Conducted count"
                      className="w-12 px-1.5 py-1 rounded border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 font-mono text-center"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Chart + Monthly Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-4">
          <h2 className="font-display text-base font-semibold">Subject-wise Attendance Chart</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(113,113,122,0.2)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18181b',
                    borderColor: '#27272a',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#f4f4f5',
                  }}
                />
                <ReferenceLine y={overall.threshold} stroke="#F59E0B" strokeDasharray="4 4" />
                <Bar dataKey="percentage" name="Attendance %" fill="#22C55E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Attendance Calendar */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-display font-semibold text-base">
              <Calendar className="w-4 h-4 text-violet-500" />
              <span>{calMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCalMonth(new Date(year, monthIdx - 1, 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCalMonth(new Date(year, monthIdx + 1, 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] text-slate-500">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <div key={i}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {calendarCells.map((cell, idx) =>
              !cell ? (
                <div key={`e-${idx}`} className="h-12" />
              ) : (
                <div
                  key={cell.dateStr}
                  className={`h-12 rounded-lg border p-1 flex flex-col justify-between text-[11px] ${
                    cell.dateStr === markDate
                      ? 'border-violet-500 bg-violet-500/10'
                      : 'border-slate-200/70 dark:border-zinc-800'
                  }`}
                >
                  <span className="font-mono tabular-nums">{cell.dayNum}</span>
                  {cell.logs.length > 0 && (
                    <div className="flex items-center gap-1">
                      {cell.logs.slice(0, 3).map((l) => (
                        <span
                          key={l.id}
                          title={`${l.status}`}
                          className={`text-[9px] font-mono font-bold ${
                            l.status === 'Present' ? 'text-emerald-500' : 'text-rose-500'
                          }`}
                        >
                          {l.status === 'Present' ? 'P' : 'A'}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        </div>
      </div>

      {/* Attendance History */}
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-4">
        <h2 className="font-display text-base font-semibold">Attendance History</h2>
        {workspace.attendanceLogs.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            No attendance entries logged yet. Click Present or Absent on any course above.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-zinc-800 text-[11px] text-slate-500">
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Subject</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80 text-xs">
                {workspace.attendanceLogs.slice(0, 20).map((log) => {
                  const sub = workspace.attendanceSubjects.find((s) => s.id === log.subjectId);
                  return (
                    <tr key={log.id}>
                      <td className="py-2.5 px-3 font-mono tabular-nums">{log.date}</td>
                      <td className="py-2.5 px-3 font-medium">{sub?.name || 'Course'}</td>
                      <td className="py-2.5 px-3">
                        <button
                          type="button"
                          onClick={() =>
                            updateAttendanceLog(log.id, {
                              status: log.status === 'Present' ? 'Absent' : 'Present',
                            })
                          }
                          className={`font-semibold cursor-pointer ${
                            log.status === 'Present' ? 'text-emerald-500' : 'text-rose-500'
                          }`}
                        >
                          {log.status} (toggle)
                        </button>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => deleteAttendanceLog(log.id)}
                          aria-label="Delete attendance record"
                          className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
