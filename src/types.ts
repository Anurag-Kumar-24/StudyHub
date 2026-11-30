export type AuthMode = 'guest' | 'local' | 'supabase';

export type NavModule =
  | 'overview'
  | 'ai-coach'
  | 'planner'
  | 'exams'
  | 'attendance'
  | 'meals'
  | 'coding'
  | 'analytics'
  | 'settings';

export interface UserProfile {
  id: string;
  fullName: string;
  username: string;
  avatarUrl: string;
  createdAt: string;
  hasRecoveryKey?: boolean;
}

export interface UserPreferences {
  theme: 'dark' | 'light';
  attendanceThreshold: number;
  dailyCalorieGoal: number;
  dailyWaterGoalMl: number;
  dailyStudyGoalHours: number;
  notificationsEnabled: boolean;
  examAlerts: boolean;
  attendanceAlerts: boolean;
  mealReminders: boolean;
}

export interface StudySubject {
  id: string;
  name: string;
  code: string;
  color: string;
  targetHoursWeekly: number;
}

export interface StudyTask {
  id: string;
  subjectId: string | null;
  title: string;
  chapter: string;
  topic: string;
  durationMinutes: number;
  priority: 'Low' | 'Medium' | 'High';
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // HH:mm
  deadline: string; // YYYY-MM-DD
  completed: boolean;
  completedAt: string | null;
}

export interface ImportantQuestion {
  id: string;
  question: string;
  topic: string;
  revised: boolean;
}

export interface ExamRecord {
  id: string;
  title: string;
  subjectName: string;
  examDate: string; // YYYY-MM-DD
  room: string;
  notes: string;
  importantQuestions: ImportantQuestion[];
}

export interface ExamChapter {
  id: string;
  examId: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  revisionDate: string; // YYYY-MM-DD
  completed: boolean;
  notes: string;
}

export interface AttendanceSubject {
  id: string;
  name: string;
  code: string;
  conductedClasses: number;
  presentClasses: number;
  threshold: number;
}

export interface AttendanceLog {
  id: string;
  subjectId: string;
  date: string; // YYYY-MM-DD
  status: 'Present' | 'Absent';
  notes: string;
}

export type MealType = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';

export interface MealRecord {
  id: string;
  mealType: MealType;
  foodItems: string;
  calories: number;
  mealTime: string; // HH:mm
  mealDate: string; // YYYY-MM-DD
  notes: string;
}

export interface WaterIntakeRecord {
  date: string; // YYYY-MM-DD
  amountMl: number;
}

export type CodingLanguage = 'C' | 'C++' | 'Python' | 'Java' | 'JavaScript';

export type CodingDifficulty = 'Beginner' | 'Easy' | 'Medium' | 'Hard' | 'Extreme';

export type CodingTopic =
  | 'Variables and Data Types'
  | 'Operators'
  | 'Conditional Statements'
  | 'For Loops'
  | 'While Loops'
  | 'Do While Loops'
  | 'Break and Continue'
  | 'Arrays'
  | 'Strings'
  | 'Functions'
  | 'Pointers'
  | 'Recursion'
  | 'Data Structures';

export interface CodingTestCase {
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
}

export interface CodingQuestion {
  id: string;
  title: string;
  difficulty: CodingDifficulty;
  topic: CodingTopic;
  description: string;
  sampleInput: string;
  sampleOutput: string;
  constraints: string[];
  hints: string[];
  starterCode: Record<CodingLanguage, string>;
  testCases: CodingTestCase[];
}

export interface CodingSubmission {
  id: string;
  questionId: string;
  language: CodingLanguage;
  code: string;
  status: 'Accepted' | 'Incorrect';
  passedCount: number;
  totalCount: number;
  executionMs: number;
  submittedAt: string;
}

export interface AppWorkspaceData {
  profile: UserProfile;
  preferences: UserPreferences;
  studySubjects: StudySubject[];
  studyTasks: StudyTask[];
  examRecords: ExamRecord[];
  examChapters: ExamChapter[];
  attendanceSubjects: AttendanceSubject[];
  attendanceLogs: AttendanceLog[];
  mealRecords: MealRecord[];
  waterIntake: WaterIntakeRecord[];
  codingSubmissions: CodingSubmission[];
  codingBookmarks: string[];
  dismissedNotificationIds: string[];
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  category: 'exam' | 'attendance' | 'study' | 'meal';
  severity: 'info' | 'warning' | 'critical';
  targetModule: NavModule;
}
