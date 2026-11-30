import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  Plus,
  Trash2,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { daysUntil, offsetDateStr } from '../lib/calculations';
import type { ImportantQuestion } from '../types';

export function ExamPrepView() {
  const {
    workspace,
    addExam,
    updateExam,
    deleteExam,
    addExamChapter,
    updateExamChapter,
    deleteExamChapter,
  } = useWorkspace();

  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [viewTab, setViewTab] = useState<'exams' | 'revision'>('exams');
  const [showExamModal, setShowExamModal] = useState(false);

  // New exam form
  const [examTitle, setExamTitle] = useState('');
  const [examSubject, setExamSubject] = useState('');
  const [examDate, setExamDate] = useState(offsetDateStr(10));
  const [examNotes, setExamNotes] = useState('');

  // New chapter form
  const [chTitle, setChTitle] = useState('');
  const [chDifficulty, setChDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [chRevisionDate, setChRevisionDate] = useState(offsetDateStr(2));

  // Important question form
  const [iqText, setIqText] = useState('');
  const [iqTopic, setIqTopic] = useState('');

  const summary = useMemo(() => {
    if (!workspace) return null;
    const sorted = [...workspace.examRecords].sort((a, b) => a.examDate.localeCompare(b.examDate));
    const upcoming = sorted.filter((e) => daysUntil(e.examDate) >= 0);
    const nextDays = upcoming.length > 0 ? daysUntil(upcoming[0].examDate) : null;
    const totalCh = workspace.examChapters.length;
    const doneCh = workspace.examChapters.filter((c) => c.completed).length;
    const syllabusPct = totalCh > 0 ? Math.round((doneCh / totalCh) * 100) : 0;
    return {
      upcomingCount: upcoming.length,
      nextDays,
      syllabusPct,
      sortedExams: sorted,
    };
  }, [workspace]);

  if (!workspace || !summary) return null;

  const activeExam =
    summary.sortedExams.find((e) => e.id === selectedExamId) || summary.sortedExams[0] || null;
  const activeChapters = activeExam
    ? workspace.examChapters.filter((c) => c.examId === activeExam.id)
    : [];

  const revisionSchedule = [...workspace.examChapters]
    .filter((c) => c.revisionDate)
    .sort((a, b) => a.revisionDate.localeCompare(b.revisionDate));

  const handleAddExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examTitle.trim() || !examSubject.trim()) return;
    await addExam({
      title: examTitle.trim(),
      subjectName: examSubject.trim(),
      examDate,
      room: '',
      notes: examNotes.trim(),
      importantQuestions: [],
    });
    setExamTitle('');
    setExamSubject('');
    setExamNotes('');
    setShowExamModal(false);
  };

  const handleAddChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeExam || !chTitle.trim()) return;
    await addExamChapter({
      examId: activeExam.id,
      title: chTitle.trim(),
      difficulty: chDifficulty,
      revisionDate: chRevisionDate,
      completed: false,
      notes: '',
    });
    setChTitle('');
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeExam || !iqText.trim()) return;
    const nextQ: ImportantQuestion = {
      id: `iq-${Date.now()}`,
      question: iqText.trim(),
      topic: iqTopic.trim() || 'Core Topic',
      revised: false,
    };
    await updateExam(activeExam.id, {
      importantQuestions: [...activeExam.importantQuestions, nextQ],
    });
    setIqText('');
    setIqTopic('');
  };

  const toggleQuestionRevised = async (qId: string) => {
    if (!activeExam) return;
    const updated = activeExam.importantQuestions.map((q) =>
      q.id === qId ? { ...q, revised: !q.revised } : q
    );
    await updateExam(activeExam.id, { importantQuestions: updated });
  };

  const deleteQuestion = async (qId: string) => {
    if (!activeExam) return;
    const updated = activeExam.importantQuestions.filter((q) => q.id !== qId);
    await updateExam(activeExam.id, { importantQuestions: updated });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Exam Preparation</h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
            Track exam countdowns, syllabus checklists, difficulty ratings, and revision timetables.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setViewTab('exams')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                viewTab === 'exams'
                  ? 'bg-white dark:bg-[#18181F] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400'
              }`}
            >
              Exams &amp; Syllabus
            </button>
            <button
              type="button"
              onClick={() => setViewTab('revision')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                viewTab === 'revision'
                  ? 'bg-white dark:bg-[#18181F] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400'
              }`}
            >
              Revision Timetable
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowExamModal(true)}
            className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Exam</span>
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-4">
          <div className="text-xs text-slate-500 dark:text-zinc-400">Upcoming Exams</div>
          <div className="font-mono text-2xl font-bold tabular-nums mt-1">{summary.upcomingCount}</div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-4">
          <div className="text-xs text-slate-500 dark:text-zinc-400">Next Exam In</div>
          <div className="font-mono text-2xl font-bold tabular-nums mt-1">
            {summary.nextDays !== null ? `${summary.nextDays}d` : '—'}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-4">
          <div className="text-xs text-slate-500 dark:text-zinc-400">Syllabus Completed</div>
          <div className="font-mono text-2xl font-bold tabular-nums mt-1 text-emerald-500">
            {summary.syllabusPct}%
          </div>
        </div>
      </div>

      {viewTab === 'exams' ? (
        summary.sortedExams.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-10 text-center space-y-3">
            <p className="text-sm text-slate-500 dark:text-zinc-400">
              No exams added yet. Add your first midterm, quiz, or final exam to start tracking chapters.
            </p>
            <button
              type="button"
              onClick={() => setShowExamModal(true)}
              className="px-4 py-2 rounded-lg bg-violet-600 text-white text-xs font-semibold cursor-pointer"
            >
              Add First Exam
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left List: Exam Selector */}
            <div className="lg:col-span-4 space-y-3">
              {summary.sortedExams.map((exam) => {
                const days = daysUntil(exam.examDate);
                const ch = workspace.examChapters.filter((c) => c.examId === exam.id);
                const done = ch.filter((c) => c.completed).length;
                const pct = ch.length > 0 ? Math.round((done / ch.length) * 100) : 0;
                const isSelected = activeExam?.id === exam.id;
                return (
                  <div
                    key={exam.id}
                    onClick={() => setSelectedExamId(exam.id)}
                    className={`rounded-xl border p-4 cursor-pointer transition-colors space-y-2 ${
                      isSelected
                        ? 'border-violet-500 bg-violet-500/5 dark:bg-violet-500/10'
                        : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] hover:border-slate-300 dark:hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold text-sm truncate">{exam.title}</div>
                        <div className="text-xs text-slate-500 dark:text-zinc-400">{exam.subjectName}</div>
                      </div>
                      <button
                        type="button"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          deleteExam(exam.id);
                        }}
                        aria-label={`Delete ${exam.title}`}
                        className="text-slate-400 hover:text-rose-500 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono tabular-nums text-slate-500 dark:text-zinc-400">
                        {exam.examDate}
                      </span>
                      <span
                        className={`font-mono font-semibold tabular-nums ${
                          days < 0 ? 'text-slate-400' : days <= 5 ? 'text-amber-500' : 'text-emerald-500'
                        }`}
                      >
                        {days < 0 ? 'Completed' : days === 0 ? 'Today' : `${days}d left`}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                        <div className="h-full bg-violet-600 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400 font-mono tabular-nums">
                        {done}/{ch.length} chapters ({pct}%)
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Detail: Chapters & Important Questions */}
            {activeExam && (
              <div className="lg:col-span-8 space-y-6">
                <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-zinc-800">
                    <div>
                      <h2 className="font-display text-lg font-bold">{activeExam.title}</h2>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">
                        {activeExam.subjectName} · {activeExam.examDate}
                      </p>
                    </div>
                    <div className="font-mono text-xs text-violet-500 font-semibold tabular-nums flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        {daysUntil(activeExam.examDate) >= 0
                          ? `${daysUntil(activeExam.examDate)} days remaining`
                          : 'Past exam date'}
                      </span>
                    </div>
                  </div>

                  {activeExam.notes && (
                    <p className="text-xs text-slate-600 dark:text-zinc-400">{activeExam.notes}</p>
                  )}

                  {/* Add Chapter Form */}
                  <form onSubmit={handleAddChapter} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                    <div className="sm:col-span-5">
                      <label className="block text-[11px] font-medium mb-1">Add Syllabus Chapter</label>
                      <input
                        type="text"
                        required
                        value={chTitle}
                        onChange={(e) => setChTitle(e.target.value)}
                        placeholder="e.g. Dynamic Programming"
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-[11px] font-medium mb-1">Difficulty</label>
                      <select
                        value={chDifficulty}
                        onChange={(e) => setChDifficulty(e.target.value as 'Easy' | 'Medium' | 'Hard')}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs"
                      >
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-medium mb-1">Revision Date</label>
                      <input
                        type="date"
                        value={chRevisionDate}
                        onChange={(e) => setChRevisionDate(e.target.value)}
                        className="w-full px-2 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs font-mono"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <button
                        type="submit"
                        className="w-full py-2 px-3 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
                      >
                        Add Chapter
                      </button>
                    </div>
                  </form>

                  {/* Chapter Checklist */}
                  {activeChapters.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-zinc-400 py-4">
                      No chapters added to this exam syllabus yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                      {activeChapters.map((ch) => (
                        <div key={ch.id} className="py-2.5 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <button
                              type="button"
                              onClick={() => updateExamChapter(ch.id, { completed: !ch.completed })}
                              aria-label="Toggle chapter complete"
                              className="text-slate-400 hover:text-emerald-500 cursor-pointer shrink-0"
                            >
                              {ch.completed ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                              ) : (
                                <Circle className="w-4 h-4" />
                              )}
                            </button>
                            <div className="min-w-0">
                              <div className={`text-sm font-medium truncate ${ch.completed ? 'line-through text-slate-400' : ''}`}>
                                {ch.title}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-zinc-400 flex items-center gap-2">
                                <span
                                  className={
                                    ch.difficulty === 'Hard'
                                      ? 'text-rose-500'
                                      : ch.difficulty === 'Medium'
                                        ? 'text-amber-500'
                                        : 'text-emerald-500'
                                  }
                                >
                                  {ch.difficulty}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">Revise: {ch.revisionDate || 'Unscheduled'}</span>
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteExamChapter(ch.id)}
                            aria-label="Delete chapter"
                            className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Important Questions Section */}
                <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-4">
                  <h3 className="font-display text-base font-semibold">Important Questions</h3>
                  <form onSubmit={handleAddQuestion} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <input
                      type="text"
                      required
                      value={iqText}
                      onChange={(e) => setIqText(e.target.value)}
                      placeholder="Enter key exam question or proof..."
                      className="sm:col-span-7 px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs"
                    />
                    <input
                      type="text"
                      value={iqTopic}
                      onChange={(e) => setIqTopic(e.target.value)}
                      placeholder="Topic (e.g. Graphs)"
                      className="sm:col-span-3 px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs"
                    />
                    <button
                      type="submit"
                      className="sm:col-span-2 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                    >
                      Save
                    </button>
                  </form>

                  {activeExam.importantQuestions.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      Save high-yield questions and past-paper prompts here.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                      {activeExam.importantQuestions.map((q) => (
                        <div key={q.id} className="py-2.5 flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <button
                              type="button"
                              onClick={() => toggleQuestionRevised(q.id)}
                              className="mt-0.5 text-slate-400 hover:text-emerald-500 cursor-pointer shrink-0"
                            >
                              {q.revised ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                              ) : (
                                <Circle className="w-4 h-4" />
                              )}
                            </button>
                            <div>
                              <div className={`text-sm ${q.revised ? 'line-through text-slate-400' : ''}`}>
                                {q.question}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-zinc-400">{q.topic}</div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteQuestion(q.id)}
                            className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )
      ) : (
        /* Revision Timetable View */
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-4">
          <h2 className="font-display text-base font-semibold">Chronological Revision Timetable</h2>
          {revisionSchedule.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Assign revision dates to your exam chapters to populate your revision timetable.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-zinc-800 text-[11px] text-slate-500">
                    <th className="py-2.5 px-3">Revision Date</th>
                    <th className="py-2.5 px-3">Exam</th>
                    <th className="py-2.5 px-3">Chapter</th>
                    <th className="py-2.5 px-3">Difficulty</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80 text-xs">
                  {revisionSchedule.map((ch) => {
                    const exam = workspace.examRecords.find((e) => e.id === ch.examId);
                    return (
                      <tr key={ch.id}>
                        <td className="py-2.5 px-3 font-mono tabular-nums">{ch.revisionDate}</td>
                        <td className="py-2.5 px-3 font-medium">{exam?.title || 'Exam'}</td>
                        <td className="py-2.5 px-3">{ch.title}</td>
                        <td className="py-2.5 px-3">{ch.difficulty}</td>
                        <td className="py-2.5 px-3">
                          <button
                            type="button"
                            onClick={() => updateExamChapter(ch.id, { completed: !ch.completed })}
                            className={`font-medium cursor-pointer ${
                              ch.completed ? 'text-emerald-500' : 'text-amber-500'
                            }`}
                          >
                            {ch.completed ? 'Revised' : 'Pending'}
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
      )}

      {/* Add Exam Modal */}
      {showExamModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">Add Upcoming Exam</h2>
            <form onSubmit={handleAddExam} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium mb-1">Exam Title</label>
                <input
                  type="text"
                  required
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  placeholder="e.g. Operating Systems Midterm"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={examSubject}
                  onChange={(e) => setExamSubject(e.target.value)}
                  placeholder="e.g. Operating Systems"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Exam Date</label>
                <input
                  type="date"
                  required
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={examNotes}
                  onChange={(e) => setExamNotes(e.target.value)}
                  placeholder="Key topics or instructions..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowExamModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
                >
                  Save Exam
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
