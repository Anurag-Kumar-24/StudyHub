import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Edit3,
  Plus,
  Trash2,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { getTodayStr, offsetDateStr } from '../lib/calculations';
import type { StudyTask } from '../types';

type PlannerTab = 'tasks' | 'timetable' | 'calendar';

export function StudyPlannerView() {
  const {
    workspace,
    addStudySubject,
    deleteStudySubject,
    addStudyTask,
    updateStudyTask,
    deleteStudyTask,
  } = useWorkspace();

  const [tab, setTab] = useState<PlannerTab>('tasks');
  const [filterSubject, setFilterSubject] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'completed'>('all');

  // Subject form
  const [showSubForm, setShowSubForm] = useState(false);
  const [subName, setSubName] = useState('');
  const [subTargetHours, setSubTargetHours] = useState(6);

  // Task form (create or edit)
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskSubjectId, setTaskSubjectId] = useState('');
  const [taskChapter, setTaskChapter] = useState('');
  const [taskTopic, setTaskTopic] = useState('');
  const [taskDuration, setTaskDuration] = useState(60);
  const [taskPriority, setTaskPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [taskDate, setTaskDate] = useState(getTodayStr());
  const [taskTime, setTaskTime] = useState('09:00');
  const [taskDeadline, setTaskDeadline] = useState(offsetDateStr(2));

  // Calendar month state
  const [calMonth, setCalMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const stats = useMemo(() => {
    if (!workspace) return null;
    const today = getTodayStr();
    const weekStart = offsetDateStr(-6);
    const todayTasks = workspace.studyTasks.filter((t) => t.scheduledDate === today);
    const dailyProgress =
      todayTasks.length > 0
        ? Math.round((todayTasks.filter((t) => t.completed).length / todayTasks.length) * 100)
        : 0;
    const weekTasks = workspace.studyTasks.filter(
      (t) => t.scheduledDate >= weekStart && t.scheduledDate <= today
    );
    const weeklyProgress =
      weekTasks.length > 0
        ? Math.round((weekTasks.filter((t) => t.completed).length / weekTasks.length) * 100)
        : 0;
    const pendingTopics = workspace.studyTasks.filter((t) => !t.completed).length;
    return { dailyProgress, weeklyProgress, pendingTopics };
  }, [workspace]);

  if (!workspace || !stats) return null;

  const filteredTasks = workspace.studyTasks.filter((t) => {
    if (filterSubject !== 'all' && t.subjectId !== filterSubject) return false;
    if (filterStatus === 'pending' && t.completed) return false;
    if (filterStatus === 'completed' && !t.completed) return false;
    return true;
  });

  const openNewTaskModal = (defaultDate = getTodayStr()) => {
    setEditingTaskId(null);
    setTaskTitle('');
    setTaskSubjectId(workspace.studySubjects[0]?.id || '');
    setTaskChapter('');
    setTaskTopic('');
    setTaskDuration(60);
    setTaskPriority('Medium');
    setTaskDate(defaultDate);
    setTaskTime('09:00');
    setTaskDeadline(defaultDate);
    setShowTaskForm(true);
  };

  const openEditTaskModal = (task: StudyTask) => {
    setEditingTaskId(task.id);
    setTaskTitle(task.title);
    setTaskSubjectId(task.subjectId || '');
    setTaskChapter(task.chapter);
    setTaskTopic(task.topic);
    setTaskDuration(task.durationMinutes);
    setTaskPriority(task.priority);
    setTaskDate(task.scheduledDate);
    setTaskTime(task.scheduledTime);
    setTaskDeadline(task.deadline || task.scheduledDate);
    setShowTaskForm(true);
  };

  const handleSaveSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName.trim()) return;
    await addStudySubject({
      name: subName.trim(),
      code: '',
      color: '#8B5CF6',
      targetHoursWeekly: Number(subTargetHours) || 6,
    });
    setSubName('');
    setSubTargetHours(6);
    setShowSubForm(false);
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    if (editingTaskId) {
      await updateStudyTask(editingTaskId, {
        subjectId: taskSubjectId || null,
        title: taskTitle.trim(),
        chapter: taskChapter.trim(),
        topic: taskTopic.trim(),
        durationMinutes: Number(taskDuration) || 60,
        priority: taskPriority,
        scheduledDate: taskDate,
        scheduledTime: taskTime,
        deadline: taskDeadline,
      });
    } else {
      await addStudyTask({
        subjectId: taskSubjectId || null,
        title: taskTitle.trim(),
        chapter: taskChapter.trim(),
        topic: taskTopic.trim(),
        durationMinutes: Number(taskDuration) || 60,
        priority: taskPriority,
        scheduledDate: taskDate,
        scheduledTime: taskTime,
        deadline: taskDeadline,
        completed: false,
      });
    }
    setShowTaskForm(false);
  };

  // Build 7-day timetable starting today
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const date = offsetDateStr(i);
    const label = new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
    return {
      date,
      label,
      tasks: workspace.studyTasks
        .filter((t) => t.scheduledDate === date)
        .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime)),
    };
  });

  // Build Calendar grid
  const year = calMonth.getFullYear();
  const monthIdx = calMonth.getMonth();
  const firstDayOffset = new Date(year, monthIdx, 1).getDay();
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  const calendarCells = Array.from({ length: firstDayOffset + daysInMonth }, (_, i) => {
    if (i < firstDayOffset) return null;
    const dayNum = i - firstDayOffset + 1;
    const dateStr = `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    const tasks = workspace.studyTasks.filter((t) => t.scheduledDate === dateStr);
    return { dayNum, dateStr, tasks };
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Smart Study Planner</h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
            Organize subjects, chapters, daily schedules, deadlines, and weekly timetables.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowSubForm(!showSubForm)}
            className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-900 text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            + Add Subject
          </button>
          <button
            type="button"
            onClick={() => openNewTaskModal()}
            className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Study Task</span>
          </button>
        </div>
      </div>

      {/* 3 Planner KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Daily Progress (%)', value: `${stats.dailyProgress}%` },
          { label: 'Weekly Progress (%)', value: `${stats.weeklyProgress}%` },
          { label: 'Pending Topics', value: String(stats.pendingTopics) },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-4"
          >
            <div className="text-xs text-slate-500 dark:text-zinc-400">{kpi.label}</div>
            <div className="font-mono text-2xl font-bold tabular-nums mt-1">{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Inline Add Subject Drawer */}
      {showSubForm && (
        <form
          onSubmit={handleSaveSubject}
          className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
        >
          <div className="sm:col-span-6">
            <label className="block text-xs font-medium mb-1">Subject Name</label>
            <input
              type="text"
              required
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              placeholder="e.g. Computer Networks"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
            />
          </div>
          <div className="sm:col-span-4">
            <label className="block text-xs font-medium mb-1">Weekly Target (hrs)</label>
            <input
              type="number"
              required
              min={1}
              max={168}
              value={subTargetHours}
              onChange={(e) => setSubTargetHours(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm font-mono"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full py-2 px-3 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
            >
              Save Subject
            </button>
          </div>
        </form>
      )}

      {/* Subjects Bar */}
      {workspace.studySubjects.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterSubject('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              filterSubject === 'all'
                ? 'border-violet-500 bg-violet-600/15 text-violet-600 dark:text-violet-300'
                : 'border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400'
            }`}
          >
            All Subjects
          </button>
          {workspace.studySubjects.map((sub) => (
            <div
              key={sub.id}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                filterSubject === sub.id
                  ? 'border-violet-500 bg-violet-600/15 text-violet-600 dark:text-violet-300'
                  : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116]'
              }`}
            >
              <button
                type="button"
                onClick={() => setFilterSubject(filterSubject === sub.id ? 'all' : sub.id)}
                className="font-medium cursor-pointer"
              >
                {sub.name} <span className="font-mono text-[11px] text-slate-400">({sub.targetHoursWeekly}h/wk)</span>
              </button>
              <button
                type="button"
                onClick={() => deleteStudySubject(sub.id)}
                aria-label={`Delete ${sub.name}`}
                className="text-slate-400 hover:text-rose-500 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* View Switcher & Status Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 self-start">
          {[
            { id: 'tasks' as PlannerTab, label: 'Task Schedule' },
            { id: 'timetable' as PlannerTab, label: 'Weekly Timetable' },
            { id: 'calendar' as PlannerTab, label: 'Calendar View' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                tab === t.id
                  ? 'bg-white dark:bg-[#18181F] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'tasks' && (
          <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 self-start">
            {(['all', 'pending', 'completed'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFilterStatus(s)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors cursor-pointer ${
                  filterStatus === s
                    ? 'bg-white dark:bg-[#18181F] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-zinc-400'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* TAB 1: Task List */}
      {tab === 'tasks' && (
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] overflow-hidden">
          {filteredTasks.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm text-slate-500 dark:text-zinc-400">
                {workspace.studyTasks.length === 0
                  ? 'No study tasks yet. Add a subject and create your first study task.'
                  : 'No study tasks match your current filters.'}
              </p>
              <button
                type="button"
                onClick={() => openNewTaskModal()}
                className="px-4 py-2 rounded-lg bg-violet-600 text-white text-xs font-semibold cursor-pointer"
              >
                Create Study Task
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-zinc-800 text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                    <th className="py-3 px-4">Task &amp; Chapter</th>
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Schedule</th>
                    <th className="py-3 px-4">Deadline</th>
                    <th className="py-3 px-4 text-right">Duration</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80 text-sm">
                  {filteredTasks.map((task) => {
                    const sub = workspace.studySubjects.find((s) => s.id === task.subjectId);
                    return (
                      <tr key={task.id} className="hover:bg-slate-50 dark:hover:bg-zinc-900/50">
                        <td className="py-3 px-4">
                          <div className="flex items-start gap-3">
                            <button
                              type="button"
                              onClick={() => updateStudyTask(task.id, { completed: !task.completed })}
                              aria-label="Toggle task completion"
                              className="mt-0.5 text-slate-400 hover:text-emerald-500 cursor-pointer shrink-0"
                            >
                              {task.completed ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                              ) : (
                                <Circle className="w-4 h-4" />
                              )}
                            </button>
                            <div>
                              <div className={`font-medium ${task.completed ? 'line-through text-slate-400' : ''}`}>
                                {task.title}
                              </div>
                              {(task.chapter || task.topic) && (
                                <div className="text-xs text-slate-500 dark:text-zinc-400">
                                  {task.chapter}
                                  {task.chapter && task.topic ? ' · ' : ''}
                                  {task.topic}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-600 dark:text-zinc-300">
                          {sub ? sub.name : 'General'}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs tabular-nums text-slate-600 dark:text-zinc-300">
                          {task.scheduledDate} · {task.scheduledTime}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs tabular-nums text-slate-500 dark:text-zinc-400">
                          {task.deadline || '—'}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs tabular-nums text-right">
                          {task.durationMinutes}m
                        </td>
                        <td className="py-3 px-4 text-xs">
                          <span
                            className={`font-medium ${
                              task.priority === 'High'
                                ? 'text-rose-500'
                                : task.priority === 'Medium'
                                  ? 'text-amber-500'
                                  : 'text-emerald-500'
                            }`}
                          >
                            {task.priority}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditTaskModal(task)}
                              aria-label="Edit task"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-violet-500 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteStudyTask(task.id)}
                              aria-label="Delete task"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: 7-Day Timetable */}
      {tab === 'timetable' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-7 gap-3">
          {weekDays.map((day) => (
            <div
              key={day.date}
              className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-3.5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-zinc-800">
                  <span className="text-xs font-semibold">{day.label}</span>
                  <button
                    type="button"
                    onClick={() => openNewTaskModal(day.date)}
                    aria-label={`Add task on ${day.date}`}
                    className="text-slate-400 hover:text-violet-500 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {day.tasks.length === 0 ? (
                  <p className="text-[11px] text-slate-400 dark:text-zinc-500 py-4 text-center">
                    No blocks scheduled
                  </p>
                ) : (
                  <div className="space-y-2">
                    {day.tasks.map((t) => (
                      <div
                        key={t.id}
                        className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-900/80 border border-slate-200/60 dark:border-zinc-800 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-1 text-[11px] font-mono text-slate-500">
                          <span>{t.scheduledTime}</span>
                          <span>{t.durationMinutes}m</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => updateStudyTask(t.id, { completed: !t.completed })}
                          className={`text-left text-xs font-medium leading-snug cursor-pointer ${
                            t.completed ? 'line-through text-slate-400' : ''
                          }`}
                        >
                          {t.title}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: Calendar View */}
      {tab === 'calendar' && (
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-display font-semibold text-base">
              <Calendar className="w-4 h-4 text-violet-500" />
              <span>
                {calMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCalMonth(new Date(year, monthIdx - 1, 1))}
                aria-label="Previous month"
                className="p-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-900 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCalMonth(new Date(year, monthIdx + 1, 1))}
                aria-label="Next month"
                className="p-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-900 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-medium text-slate-500 dark:text-zinc-400">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {calendarCells.map((cell, idx) =>
              !cell ? (
                <div key={`empty-${idx}`} className="min-h-24 rounded-lg bg-slate-50/40 dark:bg-zinc-900/20" />
              ) : (
                <div
                  key={cell.dateStr}
                  className={`min-h-24 rounded-lg border p-2 flex flex-col gap-1 ${
                    cell.dateStr === getTodayStr()
                      ? 'border-violet-500/60 bg-violet-500/5'
                      : 'border-slate-200/70 dark:border-zinc-800/80 bg-slate-50/60 dark:bg-zinc-900/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold tabular-nums">{cell.dayNum}</span>
                    <button
                      type="button"
                      onClick={() => openNewTaskModal(cell.dateStr)}
                      aria-label={`Schedule on ${cell.dateStr}`}
                      className="text-slate-400 hover:text-violet-500 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="space-y-1 overflow-hidden">
                    {cell.tasks.slice(0, 3).map((t) => (
                      <div
                        key={t.id}
                        onClick={() => openEditTaskModal(t)}
                        className={`text-[11px] truncate px-1.5 py-0.5 rounded cursor-pointer ${
                          t.completed
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 line-through'
                            : 'bg-violet-500/15 text-violet-700 dark:text-violet-300'
                        }`}
                      >
                        {t.title}
                      </div>
                    ))}
                    {cell.tasks.length > 3 && (
                      <div className="text-[10px] text-slate-500">+{cell.tasks.length - 3} more</div>
                    )}
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* Task Add/Edit Modal */}
      {showTaskForm && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">
              {editingTaskId ? 'Edit Study Task' : 'New Study Task'}
            </h2>
            <form onSubmit={handleSaveTask} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Solve Graph Traversal Problem Set"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Subject</label>
                  <select
                    value={taskSubjectId}
                    onChange={(e) => setTaskSubjectId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
                  >
                    <option value="">General Study</option>
                    {workspace.studySubjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Priority</label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as 'Low' | 'Medium' | 'High')}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Chapter</label>
                  <input
                    type="text"
                    value={taskChapter}
                    onChange={(e) => setTaskChapter(e.target.value)}
                    placeholder="Chapter 3"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Topic</label>
                  <input
                    type="text"
                    value={taskTopic}
                    onChange={(e) => setTaskTopic(e.target.value)}
                    placeholder="BFS & DFS"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Date</label>
                  <input
                    type="date"
                    value={taskDate}
                    onChange={(e) => setTaskDate(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Time</label>
                  <input
                    type="time"
                    value={taskTime}
                    onChange={(e) => setTaskTime(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Duration (m)</label>
                  <input
                    type="number"
                    min={5}
                    max={600}
                    value={taskDuration}
                    onChange={(e) => setTaskDuration(Number(e.target.value))}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Deadline</label>
                  <input
                    type="date"
                    value={taskDeadline}
                    onChange={(e) => setTaskDeadline(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTaskForm(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
                >
                  {editingTaskId ? 'Update Task' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
