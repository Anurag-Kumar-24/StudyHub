import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Play,
  RotateCcw,
  Search,
  Send,
  Shuffle,
  XCircle,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import {
  CODING_DIFFICULTIES,
  CODING_LANGUAGES,
  CODING_QUESTIONS,
  CODING_TOPICS,
} from '../data/codingQuestions';
import { executeAgainstTestCases, runCustomInput, type ExecutionResult } from '../lib/codeSandbox';
import type { CodingDifficulty, CodingLanguage, CodingTopic } from '../types';

const PAGE_SIZE = 25;

export function CodingPracticeView() {
  const { workspace, recordSubmission, toggleBookmark } = useWorkspace();

  const [selectedQuestionId, setSelectedQuestionId] = useState(CODING_QUESTIONS[0].id);
  const [language, setLanguage] = useState<CodingLanguage>('Python');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | CodingDifficulty>('All');
  const [topicFilter, setTopicFilter] = useState<'All' | CodingTopic>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'solved' | 'bookmarked'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Code buffers keyed by `${questionId}:${language}`
  const [codeMap, setCodeMap] = useState<Record<string, string>>({});
  const [showHints, setShowHints] = useState(false);
  const [customInput, setCustomInput] = useState(CODING_QUESTIONS[0].sampleInput);
  const [sampleOutput, setSampleOutput] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [execResult, setExecResult] = useState<ExecutionResult | null>(null);

  const solvedSet = useMemo(() => {
    if (!workspace) return new Set<string>();
    return new Set(
      workspace.codingSubmissions.filter((s) => s.status === 'Accepted').map((s) => s.questionId)
    );
  }, [workspace]);

  const difficultyBreakdown = useMemo(() => {
    return CODING_DIFFICULTIES.map((diff) => {
      const items = CODING_QUESTIONS.filter((q) => q.difficulty === diff);
      const solved = items.filter((q) => solvedSet.has(q.id)).length;
      return {
        difficulty: diff,
        total: items.length,
        solved,
        pct: items.length > 0 ? Math.round((solved / items.length) * 100) : 0,
      };
    });
  }, [solvedSet]);

  const filteredQuestions = useMemo(() => {
    if (!workspace) return CODING_QUESTIONS;
    return CODING_QUESTIONS.filter((q) => {
      if (difficultyFilter !== 'All' && q.difficulty !== difficultyFilter) return false;
      if (topicFilter !== 'All' && q.topic !== topicFilter) return false;
      if (statusFilter === 'solved' && !solvedSet.has(q.id)) return false;
      if (statusFilter === 'bookmarked' && !workspace.codingBookmarks.includes(q.id)) return false;
      if (
        search.trim() &&
        !q.title.toLowerCase().includes(search.trim().toLowerCase()) &&
        !q.topic.toLowerCase().includes(search.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [difficultyFilter, topicFilter, statusFilter, search, solvedSet, workspace]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedQuestions = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredQuestions.slice(start, start + PAGE_SIZE);
  }, [filteredQuestions, currentPage]);

  if (!workspace) return null;

  const activeQuestion =
    CODING_QUESTIONS.find((q) => q.id === selectedQuestionId) || CODING_QUESTIONS[0];
  const bufferKey = `${activeQuestion.id}:${language}`;
  const currentCode =
    codeMap[bufferKey] !== undefined ? codeMap[bufferKey] : activeQuestion.starterCode[language];

  const isBookmarked = workspace.codingBookmarks.includes(activeQuestion.id);
  const questionSubmissions = workspace.codingSubmissions.filter(
    (s) => s.questionId === activeQuestion.id
  );

  const selectQuestion = (qId: string) => {
    const q = CODING_QUESTIONS.find((item) => item.id === qId);
    setSelectedQuestionId(qId);
    setShowHints(false);
    setExecResult(null);
    setSampleOutput(null);
    if (q) setCustomInput(q.sampleInput);
  };

  const handlePickRandomMixed = () => {
    const pool = filteredQuestions.length > 0 ? filteredQuestions : CODING_QUESTIONS;
    const unsolvedPool = pool.filter((q) => !solvedSet.has(q.id));
    const candidates = unsolvedPool.length > 0 ? unsolvedPool : pool;
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    if (picked) {
      selectQuestion(picked.id);
      const idx = filteredQuestions.findIndex((q) => q.id === picked.id);
      if (idx >= 0) {
        setPage(Math.floor(idx / PAGE_SIZE) + 1);
      }
    }
  };

  const handleRunSample = async () => {
    setRunning(true);
    setSampleOutput(null);
    try {
      const res = await runCustomInput(language, currentCode, customInput);
      setSampleOutput(
        res.error
          ? `Runtime Error (${res.durationMs}ms):\n${res.error}`
          : `Output (${res.durationMs}ms):\n${res.stdout || '(empty output)'}`
      );
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    setRunning(true);
    setExecResult(null);
    try {
      const result = await executeAgainstTestCases(language, currentCode, activeQuestion.testCases);
      setExecResult(result);
      await recordSubmission({
        questionId: activeQuestion.id,
        language,
        code: currentCode,
        status: result.status === 'Accepted' ? 'Accepted' : 'Incorrect',
        passedCount: result.passedCount,
        totalCount: result.totalCount,
        executionMs: result.executionMs,
      });
    } finally {
      setRunning(false);
    }
  };

  const acceptedCount = workspace.codingSubmissions.filter((s) => s.status === 'Accepted').length;
  const acceptanceRate =
    workspace.codingSubmissions.length > 0
      ? Math.round((acceptedCount / workspace.codingSubmissions.length) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Header + Progress Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Coding Practice Platform</h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
            Practice C, C++, Python, Java, and JavaScript in an isolated browser execution sandbox.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] px-4 py-2.5 text-xs">
          <div>
            <span className="text-slate-500 dark:text-zinc-400">Solved: </span>
            <span className="font-mono font-bold tabular-nums text-emerald-500">
              {solvedSet.size}/{CODING_QUESTIONS.length}
            </span>
          </div>
          <span aria-hidden="true" className="text-slate-300 dark:text-zinc-700">|</span>
          <div>
            <span className="text-slate-500 dark:text-zinc-400">Submissions: </span>
            <span className="font-mono font-bold tabular-nums">{workspace.codingSubmissions.length}</span>
          </div>
          <span aria-hidden="true" className="text-slate-300 dark:text-zinc-700">|</span>
          <div>
            <span className="text-slate-500 dark:text-zinc-400">Acceptance: </span>
            <span className="font-mono font-bold tabular-nums text-violet-500">{acceptanceRate}%</span>
          </div>
        </div>
      </div>

      {/* Difficulty-Wise Mixed Question Breakdown */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <button
          type="button"
          onClick={() => {
            setDifficultyFilter('All');
            setPage(1);
          }}
          className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer space-y-1.5 ${
            difficultyFilter === 'All'
              ? 'border-violet-500 bg-violet-500/10'
              : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] hover:border-slate-300 dark:hover:border-zinc-700'
          }`}
        >
          <div className="text-xs font-semibold">All Mixed</div>
          <div className="font-mono text-lg font-bold tabular-nums">
            {solvedSet.size}
            <span className="text-xs font-normal text-slate-500 dark:text-zinc-400">
              /{CODING_QUESTIONS.length}
            </span>
          </div>
          <div className="h-1 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full bg-violet-500 rounded-full"
              style={{
                width: `${CODING_QUESTIONS.length > 0 ? Math.round((solvedSet.size / CODING_QUESTIONS.length) * 100) : 0}%`,
              }}
            />
          </div>
        </button>

        {difficultyBreakdown.map((item) => {
          const isSelected = difficultyFilter === item.difficulty;
          const barColor =
            item.difficulty === 'Beginner' || item.difficulty === 'Easy'
              ? 'bg-emerald-500'
              : item.difficulty === 'Medium'
                ? 'bg-amber-500'
                : 'bg-rose-500';
          const textColor =
            item.difficulty === 'Beginner' || item.difficulty === 'Easy'
              ? 'text-emerald-500'
              : item.difficulty === 'Medium'
                ? 'text-amber-500'
                : 'text-rose-500';
          return (
            <button
              key={item.difficulty}
              type="button"
              onClick={() => {
                setDifficultyFilter(item.difficulty);
                setPage(1);
              }}
              className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer space-y-1.5 ${
                isSelected
                  ? 'border-violet-500 bg-violet-500/10'
                  : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] hover:border-slate-300 dark:hover:border-zinc-700'
              }`}
            >
              <div className={`text-xs font-semibold ${textColor}`}>{item.difficulty}</div>
              <div className="font-mono text-lg font-bold tabular-nums">
                {item.solved}
                <span className="text-xs font-normal text-slate-500 dark:text-zinc-400">
                  /{item.total}
                </span>
              </div>
              <div className="h-1 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                <div className={`h-full ${barColor} rounded-full`} style={{ width: `${item.pct}%` }} />
              </div>
            </button>
          );
        })}
      </div>

      {/* Filters Row */}
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-3 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search 1000 problems..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={topicFilter}
            onChange={(e) => {
              setTopicFilter(e.target.value as 'All' | CodingTopic);
              setPage(1);
            }}
            aria-label="Filter by topic"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs"
          >
            <option value="All">All 13 Topics</option>
            {CODING_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <select
            value={difficultyFilter}
            onChange={(e) => {
              setDifficultyFilter(e.target.value as 'All' | CodingDifficulty);
              setPage(1);
            }}
            aria-label="Filter by difficulty"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs"
          >
            <option value="All">All Difficulties</option>
            {CODING_DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2 inline-flex p-1 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
          {(['all', 'solved', 'bookmarked'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`flex-1 py-1.5 rounded-md text-[11px] font-medium capitalize cursor-pointer whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-white dark:bg-[#18181F] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <div className="md:col-span-2">
          <button
            type="button"
            onClick={handlePickRandomMixed}
            className="w-full px-3 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Shuffle className="w-3.5 h-3.5 shrink-0" />
            <span>Random Mixed</span>
          </button>
        </div>
      </div>

      {/* Main Workspace: Problem List + Problem Description & Code Editor */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Problem Library Sidebar */}
        <div className="xl:col-span-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-zinc-800 text-xs font-semibold flex items-center justify-between">
            <span>Problem Library</span>
            <span className="font-mono text-slate-500 tabular-nums">{filteredQuestions.length}</span>
          </div>
          <div className="max-h-[560px] overflow-y-auto divide-y divide-slate-100 dark:divide-zinc-800/80">
            {pagedQuestions.length === 0 ? (
              <p className="p-4 text-xs text-slate-500">No problems match those filters.</p>
            ) : (
              pagedQuestions.map((q, idx) => {
                const isSolved = solvedSet.has(q.id);
                const isActive = q.id === activeQuestion.id;
                const displayIndex = (currentPage - 1) * PAGE_SIZE + idx + 1;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => selectQuestion(q.id)}
                    className={`w-full px-4 py-3 text-left transition-colors cursor-pointer space-y-1 ${
                      isActive
                        ? 'bg-violet-600/12 dark:bg-violet-500/15'
                        : 'hover:bg-slate-50 dark:hover:bg-zinc-900/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold truncate">
                        <span className="font-mono text-slate-400 mr-1.5 tabular-nums">#{displayIndex}</span>
                        {q.title}
                      </span>
                      {isSolved && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
                      <span
                        className={
                          q.difficulty === 'Beginner' || q.difficulty === 'Easy'
                            ? 'text-emerald-500'
                            : q.difficulty === 'Medium'
                              ? 'text-amber-500'
                              : 'text-rose-500'
                        }
                      >
                        {q.difficulty}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{q.topic}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
          {totalPages > 1 && (
            <div className="px-3 py-2.5 border-t border-slate-200 dark:border-zinc-800 flex items-center justify-between text-xs">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-2 py-1 rounded-md border border-slate-200 dark:border-zinc-800 disabled:opacity-40 cursor-pointer flex items-center gap-1 whitespace-nowrap"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                Page {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-2 py-1 rounded-md border border-slate-200 dark:border-zinc-800 disabled:opacity-40 cursor-pointer flex items-center gap-1 whitespace-nowrap"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Problem Statement */}
        <div className="xl:col-span-4 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs text-slate-500 dark:text-zinc-400">
                {activeQuestion.topic} · {activeQuestion.difficulty}
              </div>
              <h2 className="font-display text-lg font-bold mt-0.5">{activeQuestion.title}</h2>
            </div>
            <button
              type="button"
              onClick={() => toggleBookmark(activeQuestion.id)}
              aria-label="Toggle bookmark"
              className={`p-2 rounded-lg border cursor-pointer ${
                isBookmarked
                  ? 'border-violet-500 bg-violet-500/15 text-violet-500'
                  : 'border-slate-200 dark:border-zinc-800 text-slate-400'
              }`}
            >
              <Bookmark className="w-4 h-4" />
            </button>
          </div>

          <p className="text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">
            {activeQuestion.description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-zinc-900 border border-slate-200/70 dark:border-zinc-800">
              <div className="text-[11px] font-semibold text-slate-500 mb-1">Sample Input</div>
              <pre className="font-mono text-xs whitespace-pre-wrap">{activeQuestion.sampleInput}</pre>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-zinc-900 border border-slate-200/70 dark:border-zinc-800">
              <div className="text-[11px] font-semibold text-slate-500 mb-1">Sample Output</div>
              <pre className="font-mono text-xs whitespace-pre-wrap text-emerald-500">
                {activeQuestion.sampleOutput}
              </pre>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold">Constraints</div>
            <ul className="text-xs text-slate-500 dark:text-zinc-400 font-mono space-y-0.5">
              {activeQuestion.constraints.map((c, idx) => (
                <li key={idx}>• {c}</li>
              ))}
            </ul>
          </div>

          <div className="border-t border-slate-100 dark:border-zinc-800 pt-3">
            <button
              type="button"
              onClick={() => setShowHints(!showHints)}
              className="w-full flex items-center justify-between text-xs font-semibold text-violet-600 dark:text-violet-400 cursor-pointer"
            >
              <span>Hints ({activeQuestion.hints.length})</span>
              {showHints ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showHints && (
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-zinc-300">
                {activeQuestion.hints.map((h, i) => (
                  <li key={i}>• {h}</li>
                ))}
              </ul>
            )}
          </div>

          {questionSubmissions.length > 0 && (
            <div className="border-t border-slate-100 dark:border-zinc-800 pt-3 space-y-2">
              <div className="text-xs font-semibold">Recent Submissions</div>
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {questionSubmissions.slice(0, 5).map((s) => (
                  <div key={s.id} className="flex items-center justify-between text-[11px]">
                    <span className={s.status === 'Accepted' ? 'text-emerald-500 font-semibold' : 'text-rose-500 font-semibold'}>
                      {s.status} ({s.passedCount}/{s.totalCount})
                    </span>
                    <span className="font-mono text-slate-500">
                      {s.language} · {s.executionMs}ms
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Code Editor & Test Runner */}
        <div className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
              {CODING_LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono font-medium cursor-pointer ${
                    language === lang
                      ? 'bg-white dark:bg-[#18181F] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setCodeMap((prev) => ({
                  ...prev,
                  [bufferKey]: activeQuestion.starterCode[language],
                }))
              }
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 text-xs flex items-center gap-1 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-900 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          <textarea
            value={currentCode}
            onChange={(e) => setCodeMap((prev) => ({ ...prev, [bufferKey]: e.target.value }))}
            spellCheck={false}
            rows={14}
            aria-label="Code editor"
            className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-950 text-zinc-100 font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-violet-500"
          />

          {/* Custom Stdin & Actions */}
          <div className="space-y-2">
            <label className="block text-[11px] font-medium text-slate-500 dark:text-zinc-400">
              Custom Stdin (for Run Sample)
            </label>
            <textarea
              rows={2}
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 font-mono text-xs"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={running}
              onClick={handleRunSample}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-900 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Run Sample</span>
            </button>
            <button
              type="button"
              disabled={running}
              onClick={handleSubmit}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{running ? 'Running Tests...' : 'Submit Solution'}</span>
            </button>
          </div>

          {sampleOutput && (
            <pre className="p-3 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 font-mono text-xs whitespace-pre-wrap">
              {sampleOutput}
            </pre>
          )}

          {execResult && (
            <div className="rounded-xl border border-slate-200 dark:border-zinc-800 p-4 space-y-3 bg-slate-50 dark:bg-zinc-900/60">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  {execResult.status === 'Accepted' ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span className="text-emerald-500">Accepted</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-rose-500" />
                      <span className="text-rose-500">{execResult.status}</span>
                    </>
                  )}
                </div>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {execResult.passedCount} / {execResult.totalCount} test cases · {execResult.executionMs}ms
                </span>
              </div>

              {execResult.errorMessage && (
                <div className="text-xs text-rose-500 font-mono">{execResult.errorMessage}</div>
              )}

              <div className="space-y-2">
                {execResult.results.map((tc) => (
                  <div
                    key={tc.index}
                    className="p-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between font-mono">
                      <span>Test Case #{tc.index} {tc.isHidden ? '(Hidden)' : ''}</span>
                      <span className={tc.passed ? 'text-emerald-500 font-semibold' : 'text-rose-500 font-semibold'}>
                        {tc.passed ? 'PASS' : 'FAIL'}
                      </span>
                    </div>
                    {!tc.isHidden && !tc.passed && (
                      <div className="font-mono text-[11px] text-slate-500 dark:text-zinc-400 space-y-0.5">
                        <div>Expected: {tc.expectedOutput}</div>
                        <div>Actual: {tc.actualOutput}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
