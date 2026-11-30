import type { AppNotification, AppWorkspaceData } from '../types';

export function getTodayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function offsetDateStr(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function daysUntil(dateStr: string): number {
  const today = new Date(`${getTodayStr()}T00:00:00`);
  const target = new Date(`${dateStr}T00:00:00`);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export interface AttendanceStats {
  percentage: number;
  isAboveThreshold: boolean;
  classesNeeded: number;
  safeToMiss: number;
}

export function calculateAttendanceStats(
  conducted: number,
  present: number,
  thresholdPercent: number
): AttendanceStats {
  if (conducted <= 0) {
    return {
      percentage: 100,
      isAboveThreshold: true,
      classesNeeded: 0,
      safeToMiss: 0,
    };
  }

  const percentage = (present / conducted) * 100;
  const target = Math.min(99.9, Math.max(1, thresholdPercent)) / 100;
  const isAboveThreshold = percentage >= thresholdPercent;

  let classesNeeded = 0;
  if (!isAboveThreshold) {
    // (present + x) / (conducted + x) >= target => x >= (target*conducted - present) / (1 - target)
    classesNeeded = Math.max(0, Math.ceil((target * conducted - present) / (1 - target)));
  }

  let safeToMiss = 0;
  if (isAboveThreshold) {
    // present / (conducted + y) >= target => y <= (present - target*conducted) / target
    safeToMiss = Math.max(0, Math.floor((present - target * conducted) / target));
  }

  return {
    percentage,
    isAboveThreshold,
    classesNeeded,
    safeToMiss,
  };
}

export function computeDashboardStats(data: AppWorkspaceData) {
  const today = getTodayStr();

  // Study hours from completed tasks
  const completedMinutes = data.studyTasks
    .filter((t) => t.completed)
    .reduce((acc, t) => acc + t.durationMinutes, 0);
  const totalStudyHours = Number((completedMinutes / 60).toFixed(1));

  // Today's study hours (completed or scheduled)
  const todayCompletedMinutes = data.studyTasks
    .filter((t) => t.scheduledDate === today && t.completed)
    .reduce((acc, t) => acc + t.durationMinutes, 0);
  const todayStudyHours = Number((todayCompletedMinutes / 60).toFixed(1));

  // Overall Attendance
  const totalConducted = data.attendanceSubjects.reduce((acc, s) => acc + s.conductedClasses, 0);
  const totalPresent = data.attendanceSubjects.reduce((acc, s) => acc + s.presentClasses, 0);
  const overallAttendance = totalConducted > 0 ? Number(((totalPresent / totalConducted) * 100).toFixed(1)) : 0;

  // Coding problems solved (unique questionIds with Accepted status)
  const solvedIds = new Set(
    data.codingSubmissions.filter((s) => s.status === 'Accepted').map((s) => s.questionId)
  );
  const codingProblemsSolved = solvedIds.size;

  // Exam preparation progress
  const totalChapters = data.examChapters.length;
  const completedChapters = data.examChapters.filter((c) => c.completed).length;
  const examPrepProgress = totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0;

  // Weekly study activity (last 7 days)
  const weeklyStudyChart = Array.from({ length: 7 }, (_, idx) => {
    const offset = idx - 6;
    const dateStr = offsetDateStr(offset);
    const d = new Date(`${dateStr}T00:00:00`);
    const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });
    const tasksForDay = data.studyTasks.filter((t) => t.scheduledDate === dateStr);
    const doneHours = Number(
      (
        tasksForDay.filter((t) => t.completed).reduce((acc, t) => acc + t.durationMinutes, 0) / 60
      ).toFixed(1)
    );
    const plannedHours = Number(
      (tasksForDay.reduce((acc, t) => acc + t.durationMinutes, 0) / 60).toFixed(1)
    );
    return {
      day: dayLabel,
      date: dateStr,
      completedHours: doneHours,
      plannedHours,
    };
  });

  // Today's meals & water
  const todayMeals = data.mealRecords.filter((m) => m.mealDate === today);
  const todayCalories = todayMeals.reduce((acc, m) => acc + m.calories, 0);
  const todayWaterMl = data.waterIntake.find((w) => w.date === today)?.amountMl || 0;

  return {
    totalStudyHours,
    todayStudyHours,
    overallAttendance,
    totalConducted,
    totalPresent,
    codingProblemsSolved,
    examPrepProgress,
    completedChapters,
    totalChapters,
    weeklyStudyChart,
    todayMeals,
    todayCalories,
    todayWaterMl,
  };
}

export function generateRealNotifications(data: AppWorkspaceData): AppNotification[] {
  if (!data.preferences.notificationsEnabled) return [];
  const notifications: AppNotification[] = [];
  const today = getTodayStr();

  if (data.preferences.examAlerts) {
    for (const exam of data.examRecords) {
      const days = daysUntil(exam.examDate);
      if (days >= 0 && days <= 7) {
        const pendingCh = data.examChapters.filter((c) => c.examId === exam.id && !c.completed).length;
        notifications.push({
          id: `notif-exam-${exam.id}`,
          title: `${exam.title} in ${days === 0 ? 'Today' : `${days}d`}`,
          message:
            pendingCh > 0
              ? `${pendingCh} syllabus chapter${pendingCh === 1 ? '' : 's'} still pending revision.`
              : 'All syllabus chapters marked complete.',
          category: 'exam',
          severity: days <= 2 ? 'critical' : 'warning',
          targetModule: 'exams',
        });
      }
    }
  }

  if (data.preferences.attendanceAlerts) {
    for (const sub of data.attendanceSubjects) {
      const target = sub.threshold || data.preferences.attendanceThreshold;
      const stats = calculateAttendanceStats(sub.conductedClasses, sub.presentClasses, target);
      if (sub.conductedClasses > 0 && !stats.isAboveThreshold) {
        notifications.push({
          id: `notif-att-${sub.id}`,
          title: `Low Attendance: ${sub.name}`,
          message: `Currently at ${stats.percentage.toFixed(1)}%. Attend next ${stats.classesNeeded} class${stats.classesNeeded === 1 ? '' : 'es'} to reach ${target}%.`,
          category: 'attendance',
          severity: 'critical',
          targetModule: 'attendance',
        });
      }
    }
  }

  const todayPending = data.studyTasks.filter((t) => t.scheduledDate === today && !t.completed);
  if (todayPending.length > 0) {
    notifications.push({
      id: `notif-study-${today}`,
      title: `${todayPending.length} study task${todayPending.length === 1 ? '' : 's'} left today`,
      message: `Next: ${todayPending[0].title}`,
      category: 'study',
      severity: 'info',
      targetModule: 'planner',
    });
  }

  if (data.preferences.mealReminders) {
    const todayWater = data.waterIntake.find((w) => w.date === today)?.amountMl || 0;
    if (todayWater < data.preferences.dailyWaterGoalMl * 0.5) {
      notifications.push({
        id: `notif-water-${today}`,
        title: 'Hydration Reminder',
        message: `${todayWater} / ${data.preferences.dailyWaterGoalMl} ml logged today.`,
        category: 'meal',
        severity: 'info',
        targetModule: 'meals',
      });
    }
  }

  return notifications.filter((n) => !data.dismissedNotificationIds.includes(n.id));
}
