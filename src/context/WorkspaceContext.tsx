import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { createEmptyWorkspaceData, createGuestDemoData } from '../data/guestDemoData';
import { apiRequest } from '../lib/api';
import { getTodayStr } from '../lib/calculations';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  AppWorkspaceData,
  AttendanceLog,
  AttendanceSubject,
  AuthMode,
  CodingSubmission,
  ExamChapter,
  ExamRecord,
  MealRecord,
  UserPreferences,
  StudySubject,
  StudyTask,
} from '../types';

const GUEST_STORAGE_KEY = 'studyhub_guest_workspace_v3';
const GUEST_ACTIVE_KEY = 'studyhub_guest_active_v1';

function clearGuestStorage() {
  try {
    localStorage.removeItem(GUEST_STORAGE_KEY);
    localStorage.removeItem(GUEST_ACTIVE_KEY);
  } catch {
    // ignore storage errors
  }
}

interface WorkspaceContextValue {
  authMode: AuthMode | null;
  loading: boolean;
  workspace: AppWorkspaceData | null;
  guestResetConfirmed: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (
    fullName: string,
    username: string,
    password: string,
    recoveryKey: string,
    migrateGuest?: boolean
  ) => Promise<void>;
  resetPassword: (username: string, recoveryKey: string, newPassword: string) => Promise<void>;
  resetGuestAccount: () => void;
  enterGuestMode: () => void;
  resetGuestDemo: () => void;
  logout: () => Promise<void>;
  updateProfile: (fullName: string, avatarUrl: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  updateRecoveryKey: (currentPassword: string, recoveryKey: string) => Promise<void>;
  updatePreferences: (prefs: Partial<UserPreferences>) => Promise<void>;
  // Study Planner
  addStudySubject: (input: Omit<StudySubject, 'id'>) => Promise<void>;
  deleteStudySubject: (id: string) => Promise<void>;
  addStudyTask: (input: Omit<StudyTask, 'id' | 'completedAt'>) => Promise<void>;
  updateStudyTask: (id: string, patch: Partial<StudyTask>) => Promise<void>;
  deleteStudyTask: (id: string) => Promise<void>;
  // Exam Preparation
  addExam: (input: Omit<ExamRecord, 'id'>) => Promise<void>;
  updateExam: (id: string, patch: Partial<ExamRecord>) => Promise<void>;
  deleteExam: (id: string) => Promise<void>;
  addExamChapter: (input: Omit<ExamChapter, 'id'>) => Promise<void>;
  updateExamChapter: (id: string, patch: Partial<ExamChapter>) => Promise<void>;
  deleteExamChapter: (id: string) => Promise<void>;
  // Attendance
  addAttendanceSubject: (input: Omit<AttendanceSubject, 'id'>) => Promise<void>;
  updateAttendanceSubject: (id: string, patch: Partial<AttendanceSubject>) => Promise<void>;
  deleteAttendanceSubject: (id: string) => Promise<void>;
  markAttendance: (subjectId: string, status: 'Present' | 'Absent', date?: string, notes?: string) => Promise<void>;
  updateAttendanceLog: (id: string, patch: Partial<AttendanceLog>) => Promise<void>;
  deleteAttendanceLog: (id: string, ) => Promise<void>;
  // Meals & Water
  addMeal: (input: Omit<MealRecord, 'id'>) => Promise<void>;
  updateMeal: (id: string, patch: Partial<MealRecord>) => Promise<void>;
  deleteMeal: (id: string) => Promise<void>;
  setWaterIntake: (date: string, amountMl: number) => Promise<void>;
  // Coding Practice
  recordSubmission: (input: Omit<CodingSubmission, 'id' | 'submittedAt'>) => Promise<CodingSubmission>;
  toggleBookmark: (questionId: string) => Promise<void>;
  dismissNotification: (id: string) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);
  const [workspace, setWorkspace] = useState<AppWorkspaceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [guestResetConfirmed, setGuestResetConfirmed] = useState(false);

  const syncTheme = useCallback((theme: 'dark' | 'light') => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, []);

  useEffect(() => {
    if (workspace?.preferences.theme) {
      syncTheme(workspace.preferences.theme);
    } else {
      const savedTheme = localStorage.getItem('studyhub_theme_pref');
      syncTheme(savedTheme === 'light' ? 'light' : 'dark');
    }
  }, [workspace?.preferences.theme, syncTheme]);

  const persistGuest = useCallback((next: AppWorkspaceData) => {
    try {
      localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota edge cases
    }
  }, []);

  // Restore registered session on mount; guest accounts always require a fresh reset first
  useEffect(() => {
    let cancelled = false;

    async function restore() {
      try {
        clearGuestStorage();

        // 1. Check Supabase session if configured
        if (isSupabaseConfigured && supabase) {
          const { data } = await supabase.auth.getSession();
          if (data.session?.user && !cancelled) {
            const u = data.session.user;
            const fallback = createEmptyWorkspaceData({
              id: u.id,
              fullName: String(u.user_metadata?.full_name || 'Student'),
              username: String(u.user_metadata?.username || 'student'),
            });
            setWorkspace(fallback);
            setAuthMode('supabase');
            setLoading(false);
            return;
          }
        }

        // 2. Check Local Server session
        try {
          const res = await apiRequest<{ workspace: AppWorkspaceData }>('/auth/me');
          if (!cancelled && res.workspace) {
            setWorkspace(res.workspace);
            setAuthMode('local');
            setLoading(false);
            return;
          }
        } catch {
          // Not logged in via server cookie
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    restore();
    return () => {
      cancelled = true;
    };
  }, []);

  const updateGuestWorkspace = useCallback(
    (updater: (prev: AppWorkspaceData) => AppWorkspaceData) => {
      setWorkspace((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        persistGuest(next);
        return next;
      });
    },
    [persistGuest]
  );

  const login = async (username: string, password: string) => {
    const normalized = username.trim().toLowerCase();
    const res = await apiRequest<{ workspace: AppWorkspaceData }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: normalized, password }),
    });
    clearGuestStorage();
    setGuestResetConfirmed(false);
    setWorkspace(res.workspace);
    setAuthMode('local');
  };

  const register = async (
    fullName: string,
    username: string,
    password: string,
    recoveryKey: string,
    migrateGuest = false
  ) => {
    const normalized = username.trim().toLowerCase();
    const guestSnapshot = migrateGuest && authMode === 'guest' ? workspace : null;

    const res = await apiRequest<{ workspace: AppWorkspaceData }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ fullName, username: normalized, password, recoveryKey }),
    });

    let finalWorkspace = res.workspace;
    if (guestSnapshot) {
      const imported = await apiRequest<{ workspace: AppWorkspaceData }>('/workspace/import', {
        method: 'POST',
        body: JSON.stringify({ workspace: guestSnapshot }),
      });
      finalWorkspace = imported.workspace;
    }

    clearGuestStorage();
    setGuestResetConfirmed(false);
    setWorkspace(finalWorkspace);
    setAuthMode('local');
  };

  const resetPassword = async (username: string, recoveryKey: string, newPassword: string) => {
    await apiRequest('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({
        username: username.trim().toLowerCase(),
        recoveryKey: recoveryKey.trim(),
        newPassword,
      }),
    });
  };

  const resetGuestAccount = () => {
    clearGuestStorage();
    setGuestResetConfirmed(true);
    if (authMode === 'guest') {
      const fresh = createGuestDemoData();
      persistGuest(fresh);
      setWorkspace(fresh);
    }
  };

  const enterGuestMode = () => {
    if (!guestResetConfirmed) {
      throw new Error('Guest account must be reset before it can be accessed.');
    }
    clearGuestStorage();
    const fresh = createGuestDemoData();
    persistGuest(fresh);
    setWorkspace(fresh);
    setAuthMode('guest');
    setGuestResetConfirmed(false);
  };

  const resetGuestDemo = () => {
    if (authMode !== 'guest') return;
    clearGuestStorage();
    const fresh = createGuestDemoData();
    persistGuest(fresh);
    setWorkspace(fresh);
  };

  const logout = async () => {
    if (authMode === 'local') {
      await apiRequest('/auth/logout', { method: 'POST' }).catch(() => {});
    } else if (authMode === 'supabase' && supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    clearGuestStorage();
    setGuestResetConfirmed(false);
    setWorkspace(null);
    setAuthMode(null);
  };

  const updateProfile = async (fullName: string, avatarUrl: string) => {
    if (authMode === 'guest') {
      updateGuestWorkspace((prev) => ({
        ...prev,
        profile: { ...prev.profile, fullName, avatarUrl },
      }));
      return;
    }
    const res = await apiRequest<{ profile: AppWorkspaceData['profile'] }>('/profile', {
      method: 'PUT',
      body: JSON.stringify({ fullName, avatarUrl }),
    });
    setWorkspace((prev) => (prev ? { ...prev, profile: res.profile } : prev));
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (authMode === 'guest') {
      throw new Error('Create a permanent account to set or change a password.');
    }
    if (authMode === 'supabase' && supabase) {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw new Error(error.message);
      return;
    }
    await apiRequest('/auth/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  };

  const updateRecoveryKey = async (currentPassword: string, recoveryKey: string) => {
    if (authMode !== 'local') {
      throw new Error('Recovery keys are only managed for local accounts.');
    }
    await apiRequest('/auth/recovery-key', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, recoveryKey }),
    });
    setWorkspace((prev) =>
      prev ? { ...prev, profile: { ...prev.profile, hasRecoveryKey: true } } : prev
    );
  };

  const updatePreferences = async (patch: Partial<UserPreferences>) => {
    if (!workspace) return;
    const merged = { ...workspace.preferences, ...patch };
    localStorage.setItem('studyhub_theme_pref', merged.theme);
    syncTheme(merged.theme);

    if (authMode === 'guest') {
      updateGuestWorkspace((prev) => ({ ...prev, preferences: merged }));
      return;
    }
    setWorkspace((prev) => (prev ? { ...prev, preferences: merged } : prev));
    await apiRequest('/preferences', {
      method: 'PUT',
      body: JSON.stringify(merged),
    });
  };

  // --- Study Subjects ---
  const addStudySubject = async (input: Omit<StudySubject, 'id'>) => {
    if (authMode === 'guest') {
      const subject: StudySubject = { ...input, id: makeId('sub') };
      updateGuestWorkspace((prev) => ({ ...prev, studySubjects: [...prev.studySubjects, subject] }));
      return;
    }
    const res = await apiRequest<{ subject: StudySubject }>('/study-subjects', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    setWorkspace((prev) =>
      prev ? { ...prev, studySubjects: [...prev.studySubjects, res.subject] } : prev
    );
  };

  const deleteStudySubject = async (id: string) => {
    if (authMode === 'guest') {
      updateGuestWorkspace((prev) => ({
        ...prev,
        studySubjects: prev.studySubjects.filter((s) => s.id !== id),
        studyTasks: prev.studyTasks.map((t) => (t.subjectId === id ? { ...t, subjectId: null } : t)),
      }));
      return;
    }
    await apiRequest(`/study-subjects/${id}`, { method: 'DELETE' });
    setWorkspace((prev) =>
      prev
        ? {
            ...prev,
            studySubjects: prev.studySubjects.filter((s) => s.id !== id),
            studyTasks: prev.studyTasks.map((t) => (t.subjectId === id ? { ...t, subjectId: null } : t)),
          }
        : prev
    );
  };

  // --- Study Tasks ---
  const addStudyTask = async (input: Omit<StudyTask, 'id' | 'completedAt'>) => {
    if (authMode === 'guest') {
      const task: StudyTask = {
        ...input,
        id: makeId('task'),
        completedAt: input.completed ? new Date().toISOString() : null,
      };
      updateGuestWorkspace((prev) => ({ ...prev, studyTasks: [...prev.studyTasks, task] }));
      return;
    }
    const res = await apiRequest<{ task: StudyTask }>('/study-tasks', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    setWorkspace((prev) =>
      prev ? { ...prev, studyTasks: [...prev.studyTasks, res.task] } : prev
    );
  };

  const updateStudyTask = async (id: string, patch: Partial<StudyTask>) => {
    if (authMode === 'guest') {
      updateGuestWorkspace((prev) => ({
        ...prev,
        studyTasks: prev.studyTasks.map((t) => {
          if (t.id !== id) return t;
          const nextCompleted = patch.completed !== undefined ? patch.completed : t.completed;
          return {
            ...t,
            ...patch,
            completedAt: nextCompleted ? t.completedAt || new Date().toISOString() : null,
          };
        }),
      }));
      return;
    }
    const res = await apiRequest<{ task: StudyTask }>(`/study-tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
    setWorkspace((prev) =>
      prev
        ? { ...prev, studyTasks: prev.studyTasks.map((t) => (t.id === id ? res.task : t)) }
        : prev
    );
  };

  const deleteStudyTask = async (id: string) => {
    if (authMode === 'guest') {
      updateGuestWorkspace((prev) => ({
        ...prev,
        studyTasks: prev.studyTasks.filter((t) => t.id !== id),
      }));
      return;
    }
    await apiRequest(`/study-tasks/${id}`, { method: 'DELETE' });
    setWorkspace((prev) =>
      prev ? { ...prev, studyTasks: prev.studyTasks.filter((t) => t.id !== id) } : prev
    );
  };

  // --- Exams & Chapters ---
  const addExam = async (input: Omit<ExamRecord, 'id'>) => {
    if (authMode === 'guest') {
      const exam: ExamRecord = { ...input, id: makeId('exam') };
      updateGuestWorkspace((prev) => ({ ...prev, examRecords: [...prev.examRecords, exam] }));
      return;
    }
    const res = await apiRequest<{ exam: ExamRecord }>('/exams', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    setWorkspace((prev) =>
      prev ? { ...prev, examRecords: [...prev.examRecords, res.exam] } : prev
    );
  };

  const updateExam = async (id: string, patch: Partial<ExamRecord>) => {
    if (authMode === 'guest') {
      updateGuestWorkspace((prev) => ({
        ...prev,
        examRecords: prev.examRecords.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      }));
      return;
    }
    const res = await apiRequest<{ exam: ExamRecord }>(`/exams/${id}`, {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
    setWorkspace((prev) =>
      prev ? { ...prev, examRecords: prev.examRecords.map((e) => (e.id === id ? res.exam : e)) } : prev
    );
  };

  const deleteExam = async (id: string) => {
    if (authMode === 'guest') {
      updateGuestWorkspace((prev) => ({
        ...prev,
        examRecords: prev.examRecords.filter((e) => e.id !== id),
        examChapters: prev.examChapters.filter((c) => c.examId !== id),
      }));
      return;
    }
    await apiRequest(`/exams/${id}`, { method: 'DELETE' });
    setWorkspace((prev) =>
      prev
        ? {
            ...prev,
            examRecords: prev.examRecords.filter((e) => e.id !== id),
            examChapters: prev.examChapters.filter((c) => c.examId !== id),
          }
        : prev
    );
  };

  const addExamChapter = async (input: Omit<ExamChapter, 'id'>) => {
    if (authMode === 'guest') {
      const chapter: ExamChapter = { ...input, id: makeId('ch') };
      updateGuestWorkspace((prev) => ({ ...prev, examChapters: [...prev.examChapters, chapter] }));
      return;
    }
    const res = await apiRequest<{ chapter: ExamChapter }>('/exam-chapters', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    setWorkspace((prev) =>
      prev ? { ...prev, examChapters: [...prev.examChapters, res.chapter] } : prev
    );
  };

  const updateExamChapter = async (id: string, patch: Partial<ExamChapter>) => {
    if (authMode === 'guest') {
      updateGuestWorkspace((prev) => ({
        ...prev,
        examChapters: prev.examChapters.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      }));
      return;
    }
    const res = await apiRequest<{ chapter: ExamChapter }>(`/exam-chapters/${id}`, {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
    setWorkspace((prev) =>
      prev ? { ...prev, examChapters: prev.examChapters.map((c) => (c.id === id ? res.chapter : c)) } : prev
    );
  };

  const deleteExamChapter = async (id: string) => {
    if (authMode === 'guest') {
      updateGuestWorkspace((prev) => ({
        ...prev,
        examChapters: prev.examChapters.filter((c) => c.id !== id),
      }));
      return;
    }
    await apiRequest(`/exam-chapters/${id}`, { method: 'DELETE' });
    setWorkspace((prev) =>
      prev ? { ...prev, examChapters: prev.examChapters.filter((c) => c.id !== id) } : prev
    );
  };

  // --- Attendance ---
  const addAttendanceSubject = async (input: Omit<AttendanceSubject, 'id'>) => {
    if (authMode === 'guest') {
      const subject: AttendanceSubject = { ...input, id: makeId('att') };
      updateGuestWorkspace((prev) => ({
        ...prev,
        attendanceSubjects: [...prev.attendanceSubjects, subject],
      }));
      return;
    }
    const res = await apiRequest<{ subject: AttendanceSubject }>('/attendance-subjects', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    setWorkspace((prev) =>
      prev ? { ...prev, attendanceSubjects: [...prev.attendanceSubjects, res.subject] } : prev
    );
  };

  const updateAttendanceSubject = async (id: string, patch: Partial<AttendanceSubject>) => {
    if (authMode === 'guest') {
      updateGuestWorkspace((prev) => ({
        ...prev,
        attendanceSubjects: prev.attendanceSubjects.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      }));
      return;
    }
    const res = await apiRequest<{ subject: AttendanceSubject }>(`/attendance-subjects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
    setWorkspace((prev) =>
      prev
        ? {
            ...prev,
            attendanceSubjects: prev.attendanceSubjects.map((s) => (s.id === id ? res.subject : s)),
          }
        : prev
    );
  };

  const deleteAttendanceSubject = async (id: string) => {
    if (authMode === 'guest') {
      updateGuestWorkspace((prev) => ({
        ...prev,
        attendanceSubjects: prev.attendanceSubjects.filter((s) => s.id !== id),
        attendanceLogs: prev.attendanceLogs.filter((l) => l.subjectId !== id),
      }));
      return;
    }
    await apiRequest(`/attendance-subjects/${id}`, { method: 'DELETE' });
    setWorkspace((prev) =>
      prev
        ? {
            ...prev,
            attendanceSubjects: prev.attendanceSubjects.filter((s) => s.id !== id),
            attendanceLogs: prev.attendanceLogs.filter((l) => l.subjectId !== id),
          }
        : prev
    );
  };

  const markAttendance = async (
    subjectId: string,
    status: 'Present' | 'Absent',
    date = getTodayStr(),
    notes = ''
  ) => {
    if (authMode === 'guest') {
      const log: AttendanceLog = { id: makeId('alog'), subjectId, date, status, notes };
      updateGuestWorkspace((prev) => ({
        ...prev,
        attendanceLogs: [log, ...prev.attendanceLogs],
        attendanceSubjects: prev.attendanceSubjects.map((s) =>
          s.id === subjectId
            ? {
                ...s,
                conductedClasses: s.conductedClasses + 1,
                presentClasses: s.presentClasses + (status === 'Present' ? 1 : 0),
              }
            : s
        ),
      }));
      return;
    }
    const res = await apiRequest<{ log: AttendanceLog; subject: AttendanceSubject }>('/attendance-logs', {
      method: 'POST',
      body: JSON.stringify({ subjectId, date, status, notes }),
    });
    setWorkspace((prev) =>
      prev
        ? {
            ...prev,
            attendanceLogs: [res.log, ...prev.attendanceLogs],
            attendanceSubjects: prev.attendanceSubjects.map((s) => (s.id === subjectId ? res.subject : s)),
          }
        : prev
    );
  };

  const updateAttendanceLog = async (id: string, patch: Partial<AttendanceLog>) => {
    if (authMode === 'guest') {
      updateGuestWorkspace((prev) => {
        const existing = prev.attendanceLogs.find((l) => l.id === id);
        if (!existing) return prev;
        const nextStatus = patch.status ?? existing.status;
        const delta = existing.status === nextStatus ? 0 : nextStatus === 'Present' ? 1 : -1;
        return {
          ...prev,
          attendanceLogs: prev.attendanceLogs.map((l) => (l.id === id ? { ...l, ...patch } : l)),
          attendanceSubjects: prev.attendanceSubjects.map((s) =>
            s.id === existing.subjectId
              ? { ...s, presentClasses: Math.min(s.conductedClasses, Math.max(0, s.presentClasses + delta)) }
              : s
          ),
        };
      });
      return;
    }
    const res = await apiRequest<{ log: AttendanceLog; subject: AttendanceSubject | null }>(
      `/attendance-logs/${id}`,
      { method: 'PUT', body: JSON.stringify(patch) }
    );
    setWorkspace((prev) =>
      prev
        ? {
            ...prev,
            attendanceLogs: prev.attendanceLogs.map((l) => (l.id === id ? res.log : l)),
            attendanceSubjects: res.subject
              ? prev.attendanceSubjects.map((s) => (s.id === res.subject!.id ? res.subject! : s))
              : prev.attendanceSubjects,
          }
        : prev
    );
  };

  const deleteAttendanceLog = async (id: string) => {
    if (authMode === 'guest') {
      updateGuestWorkspace((prev) => {
        const existing = prev.attendanceLogs.find((l) => l.id === id);
        if (!existing) return prev;
        return {
          ...prev,
          attendanceLogs: prev.attendanceLogs.filter((l) => l.id !== id),
          attendanceSubjects: prev.attendanceSubjects.map((s) =>
            s.id === existing.subjectId
              ? {
                  ...s,
                  conductedClasses: Math.max(0, s.conductedClasses - 1),
                  presentClasses: Math.max(0, s.presentClasses - (existing.status === 'Present' ? 1 : 0)),
                }
              : s
          ),
        };
      });
      return;
    }
    const res = await apiRequest<{ ok: boolean; subject: AttendanceSubject | null }>(
      `/attendance-logs/${id}`,
      { method: 'DELETE' }
    );
    setWorkspace((prev) =>
      prev
        ? {
            ...prev,
            attendanceLogs: prev.attendanceLogs.filter((l) => l.id !== id),
            attendanceSubjects: res.subject
              ? prev.attendanceSubjects.map((s) => (s.id === res.subject!.id ? res.subject! : s))
              : prev.attendanceSubjects,
          }
        : prev
    );
  };

  // --- Meals & Water ---
  const addMeal = async (input: Omit<MealRecord, 'id'>) => {
    if (authMode === 'guest') {
      const meal: MealRecord = { ...input, id: makeId('meal') };
      updateGuestWorkspace((prev) => ({ ...prev, mealRecords: [meal, ...prev.mealRecords] }));
      return;
    }
    const res = await apiRequest<{ meal: MealRecord }>('/meals', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    setWorkspace((prev) =>
      prev ? { ...prev, mealRecords: [res.meal, ...prev.mealRecords] } : prev
    );
  };

  const updateMeal = async (id: string, patch: Partial<MealRecord>) => {
    if (authMode === 'guest') {
      updateGuestWorkspace((prev) => ({
        ...prev,
        mealRecords: prev.mealRecords.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      }));
      return;
    }
    const res = await apiRequest<{ meal: MealRecord }>(`/meals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
    setWorkspace((prev) =>
      prev ? { ...prev, mealRecords: prev.mealRecords.map((m) => (m.id === id ? res.meal : m)) } : prev
    );
  };

  const deleteMeal = async (id: string) => {
    if (authMode === 'guest') {
      updateGuestWorkspace((prev) => ({
        ...prev,
        mealRecords: prev.mealRecords.filter((m) => m.id !== id),
      }));
      return;
    }
    await apiRequest(`/meals/${id}`, { method: 'DELETE' });
    setWorkspace((prev) =>
      prev ? { ...prev, mealRecords: prev.mealRecords.filter((m) => m.id !== id) } : prev
    );
  };

  const setWaterIntake = async (date: string, amountMl: number) => {
    const safeAmount = Math.max(0, Math.min(10000, amountMl));
    if (authMode === 'guest') {
      updateGuestWorkspace((prev) => {
        const exists = prev.waterIntake.some((w) => w.date === date);
        return {
          ...prev,
          waterIntake: exists
            ? prev.waterIntake.map((w) => (w.date === date ? { ...w, amountMl: safeAmount } : w))
            : [{ date, amountMl: safeAmount }, ...prev.waterIntake],
        };
      });
      return;
    }
    await apiRequest('/water', {
      method: 'PUT',
      body: JSON.stringify({ date, amountMl: safeAmount }),
    });
    setWorkspace((prev) => {
      if (!prev) return prev;
      const exists = prev.waterIntake.some((w) => w.date === date);
      return {
        ...prev,
        waterIntake: exists
          ? prev.waterIntake.map((w) => (w.date === date ? { ...w, amountMl: safeAmount } : w))
          : [{ date, amountMl: safeAmount }, ...prev.waterIntake],
      };
    });
  };

  // --- Coding Practice ---
  const recordSubmission = async (
    input: Omit<CodingSubmission, 'id' | 'submittedAt'>
  ): Promise<CodingSubmission> => {
    if (authMode === 'guest') {
      const sub: CodingSubmission = {
        ...input,
        id: makeId('sub'),
        submittedAt: new Date().toISOString(),
      };
      updateGuestWorkspace((prev) => ({
        ...prev,
        codingSubmissions: [sub, ...prev.codingSubmissions],
      }));
      return sub;
    }
    const res = await apiRequest<{ submission: CodingSubmission }>('/coding/submissions', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    setWorkspace((prev) =>
      prev ? { ...prev, codingSubmissions: [res.submission, ...prev.codingSubmissions] } : prev
    );
    return res.submission;
  };

  const toggleBookmark = async (questionId: string) => {
    if (authMode === 'guest') {
      updateGuestWorkspace((prev) => {
        const has = prev.codingBookmarks.includes(questionId);
        return {
          ...prev,
          codingBookmarks: has
            ? prev.codingBookmarks.filter((id) => id !== questionId)
            : [...prev.codingBookmarks, questionId],
        };
      });
      return;
    }
    const res = await apiRequest<{ bookmarked: boolean }>('/coding/bookmarks/toggle', {
      method: 'POST',
      body: JSON.stringify({ questionId }),
    });
    setWorkspace((prev) => {
      if (!prev) return prev;
      const filtered = prev.codingBookmarks.filter((id) => id !== questionId);
      return {
        ...prev,
        codingBookmarks: res.bookmarked ? [...filtered, questionId] : filtered,
      };
    });
  };

  const dismissNotification = (id: string) => {
    if (authMode === 'guest') {
      updateGuestWorkspace((prev) => ({
        ...prev,
        dismissedNotificationIds: [...prev.dismissedNotificationIds, id],
      }));
      return;
    }
    setWorkspace((prev) =>
      prev ? { ...prev, dismissedNotificationIds: [...prev.dismissedNotificationIds, id] } : prev
    );
  };

  return (
    <WorkspaceContext.Provider
      value={{
        authMode,
        loading,
        workspace,
        guestResetConfirmed,
        login,
        register,
        resetPassword,
        resetGuestAccount,
        enterGuestMode,
        resetGuestDemo,
        logout,
        updateProfile,
        changePassword,
        updateRecoveryKey,
        updatePreferences,
        addStudySubject,
        deleteStudySubject,
        addStudyTask,
        updateStudyTask,
        deleteStudyTask,
        addExam,
        updateExam,
        deleteExam,
        addExamChapter,
        updateExamChapter,
        deleteExamChapter,
        addAttendanceSubject,
        updateAttendanceSubject,
        deleteAttendanceSubject,
        markAttendance,
        updateAttendanceLog,
        deleteAttendanceLog,
        addMeal,
        updateMeal,
        deleteMeal,
        setWaterIntake,
        recordSubmission,
        toggleBookmark,
        dismissNotification,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
}
