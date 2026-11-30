import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpenCheck, LoaderCircle, Sparkles } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { apiRequest } from '../lib/api';
import type { StudyCoachContext } from '../lib/studyCoach';

type CoachStatus = { configured: boolean };
type CoachResponse = { advice: string };

const STARTER_QUESTION = 'Based on my upcoming exams and unfinished tasks, make me a realistic 7-day study plan. Keep daily study time manageable and show what I should do first.';

export function AiStudyCoachView() {
  const { workspace } = useWorkspace();
  const [question, setQuestion] = useState(STARTER_QUESTION);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);

  const context = useMemo<StudyCoachContext>(() => {
    if (!workspace) return { subjects: [], tasks: [], exams: [] };
    return {
      subjects: workspace.studySubjects.map(({ name, targetHoursWeekly }) => ({ name, targetHoursWeekly })),
      tasks: workspace.studyTasks.filter((task) => !task.completed).map((task) => ({
        title: task.title,
        subject: workspace.studySubjects.find((subject) => subject.id === task.subjectId)?.name || '',
        scheduledDate: task.deadline || task.scheduledDate,
        durationMinutes: task.durationMinutes,
        priority: task.priority,
        completed: task.completed,
      })),
      exams: workspace.examRecords.map((exam) => ({
        title: exam.title,
        subject: exam.subjectName,
        examDate: exam.examDate,
        chaptersRemaining: workspace.examChapters.filter((chapter) => chapter.examId === exam.id && !chapter.completed).length,
      })),
    };
  }, [workspace]);

  useEffect(() => {
    apiRequest<CoachStatus>('/ai/study-coach/status')
      .then((status) => setConfigured(status.configured))
      .catch(() => setConfigured(false));
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setAnswer('');
    setLoading(true);
    try {
      const result = await apiRequest<CoachResponse>('/ai/study-coach', {
        method: 'POST',
        body: JSON.stringify({ question, context }),
      });
      setAnswer(result.advice);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'The study coach could not respond. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-2xl border border-violet-500/25 bg-gradient-to-br from-violet-500/10 via-white to-indigo-500/10 dark:via-[#111116] p-6 sm:p-8 space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-700 dark:text-violet-300">
          <Sparkles className="h-3.5 w-3.5" /> Gemini-powered student support
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">Your AI Study Coach</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
            Turn your own subjects, open tasks, and exam dates into a practical next step. Ask for a revision plan, help prioritizing, or a clear explanation strategy.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold"><BookOpenCheck className="h-4 w-4 text-violet-500" /> Your study context</div>
        <div className="grid grid-cols-3 gap-3">
          {[
            ['Subjects', context.subjects.length],
            ['Open tasks', context.tasks.length],
            ['Exams', context.exams.length],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-slate-200 dark:border-zinc-800 p-3 text-center">
              <div className="font-mono text-xl font-bold">{value}</div>
              <div className="text-xs text-slate-500 dark:text-zinc-400">{label}</div>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-500 dark:text-zinc-400">Only these study details and your question are sent to Gemini. Your name, username, meals, attendance, and account credentials are not included.</p>
      </section>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 sm:p-6 space-y-4">
        <label htmlFor="study-coach-question" className="block text-sm font-semibold">What do you want help with?</label>
        <textarea
          id="study-coach-question"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          maxLength={1200}
          minLength={5}
          required
          rows={4}
          placeholder="For example: help me prioritize my work before my next exam..."
          className="w-full resize-y rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-900 px-4 py-3 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-violet-500"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500 dark:text-zinc-400" aria-live="polite">
            {configured === null ? 'Checking AI availability…' : configured ? 'Gemini is ready' : 'Gemini is not configured on this server'}
          </span>
          <button
            type="submit"
            disabled={loading || configured === false || configured === null}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {loading ? 'Building your guidance…' : 'Create my study plan'}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>
        </div>
      </form>

      {error && <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-300">{error}</div>}
      {answer && (
        <section aria-live="polite" className="rounded-2xl border border-emerald-500/30 bg-white dark:bg-[#111116] p-5 sm:p-6 space-y-3">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold"><Sparkles className="h-4 w-4 text-emerald-500" /> Your personalized guidance</h2>
          <div className="whitespace-pre-wrap text-sm leading-7 text-slate-700 dark:text-zinc-300">{answer}</div>
          <p className="border-t border-slate-200 pt-3 text-xs text-slate-500 dark:border-zinc-800 dark:text-zinc-400">AI suggestions can be wrong. Check dates and workload, and adjust the plan to fit your real schedule.</p>
        </section>
      )}

      {configured === false && (
        <p className="text-xs text-slate-500 dark:text-zinc-400">The app still works without the coach. To enable it, configure <code>GEMINI_API_KEY</code> as a server-side environment variable and restart the server.</p>
      )}
    </div>
  );
}
