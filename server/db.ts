import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'studyhub.db');
export const db = new DatabaseSync(dbPath);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    recovery_key_hash TEXT NOT NULL DEFAULT '',
    avatar_url TEXT NOT NULL DEFAULT '/src/assets/images/student_avatar_default_1795939800801.jpg',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS user_preferences (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    theme TEXT NOT NULL DEFAULT 'dark',
    attendance_threshold INTEGER NOT NULL DEFAULT 75,
    daily_calorie_goal INTEGER NOT NULL DEFAULT 2200,
    daily_water_goal_ml INTEGER NOT NULL DEFAULT 2500,
    daily_study_goal_hours REAL NOT NULL DEFAULT 4.0,
    notifications_enabled INTEGER NOT NULL DEFAULT 1,
    exam_alerts INTEGER NOT NULL DEFAULT 1,
    attendance_alerts INTEGER NOT NULL DEFAULT 1,
    meal_reminders INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS study_subjects (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    code TEXT NOT NULL DEFAULT '',
    color TEXT NOT NULL DEFAULT '#8B5CF6',
    target_hours_weekly REAL NOT NULL DEFAULT 6.0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS study_tasks (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject_id TEXT REFERENCES study_subjects(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    chapter TEXT NOT NULL DEFAULT '',
    topic TEXT NOT NULL DEFAULT '',
    duration_minutes INTEGER NOT NULL DEFAULT 60,
    priority TEXT NOT NULL DEFAULT 'Medium',
    scheduled_date TEXT NOT NULL,
    scheduled_time TEXT NOT NULL DEFAULT '09:00',
    deadline TEXT NOT NULL DEFAULT '',
    completed INTEGER NOT NULL DEFAULT 0,
    completed_at TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS exam_records (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    subject_name TEXT NOT NULL,
    exam_date TEXT NOT NULL,
    room TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    important_questions TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS exam_chapters (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    exam_id TEXT NOT NULL REFERENCES exam_records(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    difficulty TEXT NOT NULL DEFAULT 'Medium',
    revision_date TEXT NOT NULL DEFAULT '',
    completed INTEGER NOT NULL DEFAULT 0,
    notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS attendance_subjects (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    code TEXT NOT NULL DEFAULT '',
    conducted_classes INTEGER NOT NULL DEFAULT 0,
    present_classes INTEGER NOT NULL DEFAULT 0,
    threshold INTEGER NOT NULL DEFAULT 75,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS attendance_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject_id TEXT NOT NULL REFERENCES attendance_subjects(id) ON DELETE CASCADE,
    date TEXT NOT NULL,
    status TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS meal_records (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    meal_type TEXT NOT NULL,
    food_items TEXT NOT NULL,
    calories INTEGER NOT NULL DEFAULT 0,
    meal_time TEXT NOT NULL DEFAULT '12:00',
    meal_date TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS water_intake (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date TEXT NOT NULL,
    amount_ml INTEGER NOT NULL DEFAULT 0,
    UNIQUE(user_id, date)
  );

  CREATE TABLE IF NOT EXISTS coding_submissions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    question_id TEXT NOT NULL,
    language TEXT NOT NULL,
    code TEXT NOT NULL,
    status TEXT NOT NULL,
    passed_count INTEGER NOT NULL DEFAULT 0,
    total_count INTEGER NOT NULL DEFAULT 0,
    execution_ms INTEGER NOT NULL DEFAULT 0,
    submitted_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS coding_bookmarks (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    question_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    UNIQUE(user_id, question_id)
  );
`);

// Safely migrate legacy users table that previously stored email addresses
const userCols = db.prepare('PRAGMA table_info(users)').all() as Array<{ name: string }>;
const hasEmailCol = userCols.some((c) => c.name === 'email');
const hasUsernameCol = userCols.some((c) => c.name === 'username');
const hasRecoveryCol = userCols.some((c) => c.name === 'recovery_key_hash');

if (hasEmailCol) {
  const existingUsers = db
    .prepare('SELECT id, full_name, email, password_hash, avatar_url, created_at FROM users')
    .all() as Array<Record<string, unknown>>;

  db.exec('PRAGMA foreign_keys = OFF;');
  db.exec('BEGIN TRANSACTION;');
  try {
    db.exec(`
      CREATE TABLE users_migrated (
        id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL,
        username TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        recovery_key_hash TEXT NOT NULL DEFAULT '',
        avatar_url TEXT NOT NULL DEFAULT '/src/assets/images/student_avatar_default_1795939800801.jpg',
        created_at TEXT NOT NULL
      );
    `);

    const usedUsernames = new Set<string>();
    const insertMigrated = db.prepare(
      'INSERT INTO users_migrated (id, full_name, username, password_hash, recovery_key_hash, avatar_url, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );

    for (const row of existingUsers) {
      const localPart = String(row.email || 'student')
        .split('@')[0]
        .toLowerCase()
        .replace(/[^a-z0-9._-]/g, '_')
        .slice(0, 32);
      const base = localPart.length >= 3 ? localPart : `student_${String(row.id).slice(0, 6)}`;
      let candidate = base;
      let suffix = 1;
      while (usedUsernames.has(candidate)) {
        candidate = `${base.slice(0, 32)}_${suffix++}`;
      }
      usedUsernames.add(candidate);

      insertMigrated.run(
        String(row.id),
        String(row.full_name || 'Student'),
        candidate,
        String(row.password_hash || ''),
        '',
        String(row.avatar_url || '/src/assets/images/student_avatar_default_1795939800801.jpg'),
        String(row.created_at || new Date().toISOString())
      );
    }

    db.exec('DROP TABLE users;');
    db.exec('ALTER TABLE users_migrated RENAME TO users;');
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  } finally {
    db.exec('PRAGMA foreign_keys = ON;');
  }
} else if (hasUsernameCol && !hasRecoveryCol) {
  db.exec("ALTER TABLE users ADD COLUMN recovery_key_hash TEXT NOT NULL DEFAULT '';");
}

export function getWorkspaceForUser(userId: string) {
  const userRow = db
    .prepare('SELECT id, full_name, username, recovery_key_hash, avatar_url, created_at FROM users WHERE id = ?')
    .get(userId);

  if (!userRow) return null;

  let prefRow = db
    .prepare('SELECT * FROM user_preferences WHERE user_id = ?')
    .get(userId);

  if (!prefRow) {
    db.prepare('INSERT INTO user_preferences (user_id) VALUES (?)').run(userId);
    prefRow = db.prepare('SELECT * FROM user_preferences WHERE user_id = ?').get(userId);
  }

  const subjects = db
    .prepare('SELECT * FROM study_subjects WHERE user_id = ? ORDER BY created_at ASC')
    .all(userId);

  const tasks = db
    .prepare('SELECT * FROM study_tasks WHERE user_id = ? ORDER BY scheduled_date ASC, scheduled_time ASC')
    .all(userId);

  const exams = db
    .prepare('SELECT * FROM exam_records WHERE user_id = ? ORDER BY exam_date ASC')
    .all(userId);

  const chapters = db
    .prepare('SELECT * FROM exam_chapters WHERE user_id = ? ORDER BY created_at ASC')
    .all(userId);

  const attendanceSubjects = db
    .prepare('SELECT * FROM attendance_subjects WHERE user_id = ? ORDER BY created_at ASC')
    .all(userId);

  const attendanceLogs = db
    .prepare('SELECT * FROM attendance_logs WHERE user_id = ? ORDER BY date DESC, created_at DESC')
    .all(userId);

  const mealRecords = db
    .prepare('SELECT * FROM meal_records WHERE user_id = ? ORDER BY meal_date DESC, meal_time ASC')
    .all(userId);

  const waterIntake = db
    .prepare('SELECT date, amount_ml FROM water_intake WHERE user_id = ? ORDER BY date DESC')
    .all(userId);

  const codingSubmissions = db
    .prepare('SELECT * FROM coding_submissions WHERE user_id = ? ORDER BY submitted_at DESC')
    .all(userId);

  const bookmarks = db
    .prepare('SELECT question_id FROM coding_bookmarks WHERE user_id = ?')
    .all(userId);

  return {
    profile: {
      id: String(userRow.id),
      fullName: String(userRow.full_name),
      username: String(userRow.username),
      avatarUrl: String(userRow.avatar_url),
      createdAt: String(userRow.created_at),
      hasRecoveryKey: Boolean(userRow.recovery_key_hash),
    },
    preferences: {
      theme: (prefRow?.theme === 'light' ? 'light' : 'dark') as 'dark' | 'light',
      attendanceThreshold: Number(prefRow?.attendance_threshold ?? 75),
      dailyCalorieGoal: Number(prefRow?.daily_calorie_goal ?? 2200),
      dailyWaterGoalMl: Number(prefRow?.daily_water_goal_ml ?? 2500),
      dailyStudyGoalHours: Number(prefRow?.daily_study_goal_hours ?? 4),
      notificationsEnabled: Boolean(prefRow?.notifications_enabled ?? 1),
      examAlerts: Boolean(prefRow?.exam_alerts ?? 1),
      attendanceAlerts: Boolean(prefRow?.attendance_alerts ?? 1),
      mealReminders: Boolean(prefRow?.meal_reminders ?? 1),
    },
    studySubjects: subjects.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      code: String(r.code),
      color: String(r.color),
      targetHoursWeekly: Number(r.target_hours_weekly),
    })),
    studyTasks: tasks.map((r) => ({
      id: String(r.id),
      subjectId: r.subject_id ? String(r.subject_id) : null,
      title: String(r.title),
      chapter: String(r.chapter),
      topic: String(r.topic),
      durationMinutes: Number(r.duration_minutes),
      priority: String(r.priority) as 'Low' | 'Medium' | 'High',
      scheduledDate: String(r.scheduled_date),
      scheduledTime: String(r.scheduled_time),
      deadline: String(r.deadline),
      completed: Boolean(r.completed),
      completedAt: r.completed_at ? String(r.completed_at) : null,
    })),
    examRecords: exams.map((r) => {
      let parsedQuestions = [];
      try {
        parsedQuestions = JSON.parse(String(r.important_questions || '[]'));
      } catch {
        parsedQuestions = [];
      }
      return {
        id: String(r.id),
        title: String(r.title),
        subjectName: String(r.subject_name),
        examDate: String(r.exam_date),
        room: String(r.room),
        notes: String(r.notes),
        importantQuestions: Array.isArray(parsedQuestions) ? parsedQuestions : [],
      };
    }),
    examChapters: chapters.map((r) => ({
      id: String(r.id),
      examId: String(r.exam_id),
      title: String(r.title),
      difficulty: String(r.difficulty) as 'Easy' | 'Medium' | 'Hard',
      revisionDate: String(r.revision_date),
      completed: Boolean(r.completed),
      notes: String(r.notes),
    })),
    attendanceSubjects: attendanceSubjects.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      code: String(r.code),
      conductedClasses: Number(r.conducted_classes),
      presentClasses: Number(r.present_classes),
      threshold: Number(r.threshold),
    })),
    attendanceLogs: attendanceLogs.map((r) => ({
      id: String(r.id),
      subjectId: String(r.subject_id),
      date: String(r.date),
      status: String(r.status) as 'Present' | 'Absent',
      notes: String(r.notes),
    })),
    mealRecords: mealRecords.map((r) => ({
      id: String(r.id),
      mealType: String(r.meal_type) as 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks',
      foodItems: String(r.food_items),
      calories: Number(r.calories),
      mealTime: String(r.meal_time),
      mealDate: String(r.meal_date),
      notes: String(r.notes),
    })),
    waterIntake: waterIntake.map((r) => ({
      date: String(r.date),
      amountMl: Number(r.amount_ml),
    })),
    codingSubmissions: codingSubmissions.map((r) => ({
      id: String(r.id),
      questionId: String(r.question_id),
      language: String(r.language) as 'C' | 'C++' | 'Python' | 'Java' | 'JavaScript',
      code: String(r.code),
      status: String(r.status) as 'Accepted' | 'Incorrect',
      passedCount: Number(r.passed_count),
      totalCount: Number(r.total_count),
      executionMs: Number(r.execution_ms),
      submittedAt: String(r.submitted_at),
    })),
    codingBookmarks: bookmarks.map((r) => String(r.question_id)),
    dismissedNotificationIds: [],
  };
}
