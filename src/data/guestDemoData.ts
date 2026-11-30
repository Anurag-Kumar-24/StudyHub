import type { AppWorkspaceData } from '../types';

function offsetDate(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createGuestDemoData(): AppWorkspaceData {
  const today = offsetDate(0);
  const yesterday = offsetDate(-1);
  const twoDaysAgo = offsetDate(-2);
  const threeDaysAgo = offsetDate(-3);
  const fourDaysAgo = offsetDate(-4);

  return {
    profile: {
      id: 'guest-session',
      fullName: 'Guest Student',
      username: 'guest',
      avatarUrl: '/src/assets/images/student_avatar_default_1795939800801.jpg',
      createdAt: new Date().toISOString(),
    },
    preferences: {
      theme: 'dark',
      attendanceThreshold: 75,
      dailyCalorieGoal: 2200,
      dailyWaterGoalMl: 2500,
      dailyStudyGoalHours: 4.5,
      notificationsEnabled: true,
      examAlerts: true,
      attendanceAlerts: true,
      mealReminders: true,
    },
    studySubjects: [],
    studyTasks: [],
    examRecords: [],
    examChapters: [],
    attendanceSubjects: [
      { id: 'att-1', name: 'Data Structures & Algorithms', code: 'CS201', conductedClasses: 28, presentClasses: 24, threshold: 75 },
      { id: 'att-2', name: 'Database Management Systems', code: 'CS304', conductedClasses: 24, presentClasses: 20, threshold: 75 },
      { id: 'att-3', name: 'Operating Systems', code: 'CS302', conductedClasses: 22, presentClasses: 15, threshold: 75 },
      { id: 'att-4', name: 'Linear Algebra & Probability', code: 'MA202', conductedClasses: 20, presentClasses: 18, threshold: 75 },
    ],
    attendanceLogs: [
      { id: 'alog-1', subjectId: 'att-1', date: today, status: 'Present', notes: 'Trees lecture' },
      { id: 'alog-2', subjectId: 'att-3', date: yesterday, status: 'Absent', notes: 'Medical leave' },
      { id: 'alog-3', subjectId: 'att-2', date: twoDaysAgo, status: 'Present', notes: 'SQL lab' },
      { id: 'alog-4', subjectId: 'att-4', date: threeDaysAgo, status: 'Present', notes: 'Tutorial session' },
    ],
    mealRecords: [
      { id: 'meal-1', mealType: 'Breakfast', foodItems: 'Rolled Oats, Greek Yogurt, Berries & Black Coffee', calories: 420, mealTime: '08:15', mealDate: today, notes: 'High fiber start' },
      { id: 'meal-2', mealType: 'Lunch', foodItems: 'Grilled Chicken Bowl, Brown Rice, Avocado & Greens', calories: 680, mealTime: '13:00', mealDate: today, notes: 'Balanced protein' },
      { id: 'meal-3', mealType: 'Snacks', foodItems: 'Roasted Almonds & Green Apple', calories: 230, mealTime: '16:30', mealDate: today, notes: 'Study fuel' },
      { id: 'meal-4', mealType: 'Dinner', foodItems: 'Salmon Fillet, Steamed Broccoli & Sweet Potato', calories: 640, mealTime: '20:00', mealDate: yesterday, notes: '' },
      { id: 'meal-5', mealType: 'Lunch', foodItems: 'Paneer Tikka Wrap & Mint Chutney', calories: 710, mealTime: '13:15', mealDate: yesterday, notes: '' },
      { id: 'meal-6', mealType: 'Breakfast', foodItems: '2 Boiled Eggs, Whole Wheat Toast & Banana', calories: 450, mealTime: '08:30', mealDate: twoDaysAgo, notes: '' },
      { id: 'meal-7', mealType: 'Dinner', foodItems: 'Lentil Soup, Quinoa Salad & Tofu', calories: 590, mealTime: '19:45', mealDate: threeDaysAgo, notes: '' },
      { id: 'meal-8', mealType: 'Lunch', foodItems: 'Turkey Sandwich & Mixed Fruit', calories: 620, mealTime: '12:45', mealDate: fourDaysAgo, notes: '' },
    ],
    waterIntake: [
      { date: today, amountMl: 1750 },
      { date: yesterday, amountMl: 2500 },
      { date: twoDaysAgo, amountMl: 2250 },
      { date: threeDaysAgo, amountMl: 2000 },
    ],
    codingSubmissions: [
      {
        id: 'sub-1',
        questionId: 'q-temp-convert',
        language: 'Python',
        code: 'c = float(input().strip())\nf = (c * 9.0 / 5.0) + 32.0\nprint(f"{f:.2f}")',
        status: 'Accepted',
        passedCount: 4,
        totalCount: 4,
        executionMs: 18,
        submittedAt: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: 'sub-2',
        questionId: 'q-multiples-sum',
        language: 'JavaScript',
        code: "const fs = require('fs');\nconst n = parseInt(fs.readFileSync(0, 'utf8').trim(), 10);\nlet sum = 0;\nfor (let i = 1; i <= n; i++) if (i % 3 === 0 || i % 5 === 0) sum += i;\nconsole.log(sum);",
        status: 'Accepted',
        passedCount: 4,
        totalCount: 4,
        executionMs: 12,
        submittedAt: new Date(Date.now() - 43200000).toISOString(),
      },
      {
        id: 'sub-3',
        questionId: 'q-two-sum-indices',
        language: 'C++',
        code: '// Attempt 1',
        status: 'Incorrect',
        passedCount: 1,
        totalCount: 3,
        executionMs: 24,
        submittedAt: new Date(Date.now() - 21600000).toISOString(),
      },
    ],
    codingBookmarks: ['q-two-sum-indices', 'q-valid-brackets'],
    dismissedNotificationIds: [],
  };
}

export function createEmptyWorkspaceData(profile: {
  id: string;
  fullName: string;
  username: string;
  avatarUrl?: string;
  createdAt?: string;
  hasRecoveryKey?: boolean;
}): AppWorkspaceData {
  return {
    profile: {
      id: profile.id,
      fullName: profile.fullName,
      username: profile.username,
      avatarUrl: profile.avatarUrl || '/src/assets/images/student_avatar_default_1795939800801.jpg',
      createdAt: profile.createdAt || new Date().toISOString(),
      hasRecoveryKey: profile.hasRecoveryKey,
    },
    preferences: {
      theme: 'dark',
      attendanceThreshold: 75,
      dailyCalorieGoal: 2200,
      dailyWaterGoalMl: 2500,
      dailyStudyGoalHours: 4,
      notificationsEnabled: true,
      examAlerts: true,
      attendanceAlerts: true,
      mealReminders: true,
    },
    studySubjects: [],
    studyTasks: [],
    examRecords: [],
    examChapters: [],
    attendanceSubjects: [],
    attendanceLogs: [],
    mealRecords: [],
    waterIntake: [],
    codingSubmissions: [],
    codingBookmarks: [],
    dismissedNotificationIds: [],
  };
}
