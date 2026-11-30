import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { db, getWorkspaceForUser } from './server/db.ts';
import { buildStudyCoachPrompt, parseStudyCoachRequest } from './src/lib/studyCoach.ts';

const PORT = 3000;
const SESSION_COOKIE = 'studyhub_session';
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const aiRequestWindows = new Map<string, { startedAt: number; count: number }>();

interface AuthenticatedRequest extends Request {
  userId?: string;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, hashHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const hashBuf = Buffer.from(hashHex, 'hex');
  if (derived.length !== hashBuf.length) return false;
  return crypto.timingSafeEqual(derived, hashBuf);
}

function signSession(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 }),
    'utf8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySession(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      uid?: string;
      exp?: number;
    };
    if (!parsed.uid || !parsed.exp || parsed.exp < Date.now()) return null;
    return parsed.uid;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    cookies[key] = val;
  }
  return cookies;
}

function setSessionCookie(req: Request, res: Response, token: string) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const maxAge = 7 * 24 * 60 * 60;
  if (isHttps) {
    res.setHeader(
      'Set-Cookie',
      `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=None; Partitioned`
    );
  } else {
    res.setHeader(
      'Set-Cookie',
      `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax`
    );
  }
}

function clearSessionCookie(req: Request, res: Response) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  if (isHttps) {
    res.setHeader(
      'Set-Cookie',
      `${SESSION_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
    );
  } else {
    res.setHeader(
      'Set-Cookie',
      `${SESSION_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`
    );
  }
}

function requireCsrfHeader(req: Request, res: Response, next: NextFunction) {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    if (req.headers['x-requested-with'] !== 'StudyHub') {
      res.status(403).json({ error: 'Missing security request header.' });
      return;
    }
  }
  next();
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE];
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const uid = verifySession(token);
  if (!uid) {
    res.status(401).json({ error: 'Invalid or expired session.' });
    return;
  }
  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(uid);
  if (!user) {
    res.status(401).json({ error: 'Account not found.' });
    return;
  }
  req.userId = uid;
  next();
}

function isValidUsername(username: string): boolean {
  if (!username || username.includes('@')) return false;
  return /^[a-z0-9][a-z0-9._-]{2,39}$/.test(username);
}

function offsetDate(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  const api = express.Router();
  api.use(requireCsrfHeader);

  api.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      mode: process.env.VITE_SUPABASE_URL && process.env.VITE_SUPABASE_ANON_KEY ? 'supabase' : 'local-sqlite',
      externalSandboxConfigured: Boolean(process.env.CODE_SANDBOX_API_URL),
    });
  });

  api.get('/ai/study-coach/status', (_req, res) => {
    res.json({ configured: Boolean(process.env.GEMINI_API_KEY) });
  });

  api.post('/ai/study-coach', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({ error: 'The AI study coach is not configured on this server yet.' });
      return;
    }

    const now = Date.now();
    const clientKey = req.ip || req.socket.remoteAddress || 'unknown';
    const window = aiRequestWindows.get(clientKey);
    if (!window || now - window.startedAt >= 60_000) {
      aiRequestWindows.set(clientKey, { startedAt: now, count: 1 });
    } else if (window.count >= 5) {
      res.status(429).json({ error: 'Please wait a minute before asking the study coach again.' });
      return;
    } else {
      window.count += 1;
    }

    const input = parseStudyCoachRequest(req.body);
    if (!input) {
      res.status(400).json({ error: 'Enter a study question with at least 5 characters.' });
      return;
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: buildStudyCoachPrompt(input),
        config: { maxOutputTokens: 1200, temperature: 0.4 },
      });
      const advice = response.text?.trim();
      if (!advice) {
        res.status(502).json({ error: 'Gemini returned an empty answer. Please try a different question.' });
        return;
      }
      res.json({ advice });
    } catch (error) {
      console.error('Study coach request failed:', error);
      res.status(502).json({ error: 'The AI study coach could not respond right now. Please try again shortly.' });
    }
  });

  // --- Auth Routes ---
  api.post('/auth/register', (req, res) => {
    const fullName = String(req.body?.fullName || '').trim();
    const username = String(req.body?.username || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const recoveryKey = String(req.body?.recoveryKey || '').trim();

    if (fullName.length < 2 || fullName.length > 80) {
      res.status(400).json({ error: 'Full name must be between 2 and 80 characters.' });
      return;
    }
    if (username.includes('@')) {
      res.status(400).json({ error: 'Email addresses are not saved. Please choose a username instead.' });
      return;
    }
    if (!isValidUsername(username)) {
      res.status(400).json({
        error: 'Username must be 3–40 characters using letters, numbers, dots, underscores, or hyphens.',
      });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }
    if (recoveryKey.length < 4 || recoveryKey.length > 64) {
      res.status(400).json({ error: 'Recovery key must be between 4 and 64 characters for password resets.' });
      return;
    }

    const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
    if (existing) {
      res.status(409).json({ error: 'An account with this username already exists.' });
      return;
    }

    const userId = crypto.randomUUID();
    const now = new Date().toISOString();
    const passwordHash = hashPassword(password);
    const recoveryKeyHash = hashPassword(recoveryKey);

    db.prepare(
      'INSERT INTO users (id, full_name, username, password_hash, recovery_key_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(userId, fullName, username, passwordHash, recoveryKeyHash, now);

    db.prepare('INSERT INTO user_preferences (user_id) VALUES (?)').run(userId);

    const token = signSession(userId);
    setSessionCookie(req, res, token);

    const workspace = getWorkspaceForUser(userId);
    res.status(201).json({ workspace });
  });

  api.post('/auth/login', (req, res) => {
    const username = String(req.body?.username || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!isValidUsername(username) || !password) {
      res.status(400).json({ error: 'Username and password are required.' });
      return;
    }

    const user = db
      .prepare('SELECT id, password_hash FROM users WHERE username = ?')
      .get(username);

    if (!user || !verifyPassword(password, String(user.password_hash))) {
      res.status(401).json({ error: 'Invalid username or password.' });
      return;
    }

    const userId = String(user.id);
    const token = signSession(userId);
    setSessionCookie(req, res, token);

    const workspace = getWorkspaceForUser(userId);
    res.json({ workspace });
  });

  api.post('/auth/reset-password', (req, res) => {
    const username = String(req.body?.username || '').trim().toLowerCase();
    const recoveryKey = String(req.body?.recoveryKey || '').trim();
    const newPassword = String(req.body?.newPassword || '');

    if (!isValidUsername(username) || !recoveryKey) {
      res.status(400).json({ error: 'Username and recovery key are required.' });
      return;
    }
    if (newPassword.length < 6 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be at least 6 characters.' });
      return;
    }

    const user = db
      .prepare('SELECT id, recovery_key_hash FROM users WHERE username = ?')
      .get(username);

    if (!user || !user.recovery_key_hash || !verifyPassword(recoveryKey, String(user.recovery_key_hash))) {
      res.status(401).json({ error: 'Invalid username or recovery key.' });
      return;
    }

    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(
      hashPassword(newPassword),
      String(user.id)
    );

    res.json({ ok: true });
  });

  api.post('/auth/logout', (req, res) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  api.get('/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    const workspace = getWorkspaceForUser(req.userId!);
    if (!workspace) {
      res.status(404).json({ error: 'User workspace not found.' });
      return;
    }
    res.json({ workspace });
  });

  api.put('/auth/password', requireAuth, (req: AuthenticatedRequest, res) => {
    const currentPassword = String(req.body?.currentPassword || '');
    const newPassword = String(req.body?.newPassword || '');

    if (newPassword.length < 6 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be at least 6 characters.' });
      return;
    }

    const row = db
      .prepare('SELECT password_hash FROM users WHERE id = ?')
      .get(req.userId!);

    if (!row || !verifyPassword(currentPassword, String(row.password_hash))) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }

    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(
      hashPassword(newPassword),
      req.userId!
    );

    res.json({ ok: true });
  });

  api.put('/auth/recovery-key', requireAuth, (req: AuthenticatedRequest, res) => {
    const currentPassword = String(req.body?.currentPassword || '');
    const recoveryKey = String(req.body?.recoveryKey || '').trim();

    if (recoveryKey.length < 4 || recoveryKey.length > 64) {
      res.status(400).json({ error: 'Recovery key must be between 4 and 64 characters.' });
      return;
    }

    const row = db
      .prepare('SELECT password_hash FROM users WHERE id = ?')
      .get(req.userId!);

    if (!row || !verifyPassword(currentPassword, String(row.password_hash))) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }

    db.prepare('UPDATE users SET recovery_key_hash = ? WHERE id = ?').run(
      hashPassword(recoveryKey),
      req.userId!
    );

    res.json({ ok: true });
  });

  // --- Profile & Preferences ---
  api.put('/profile', requireAuth, (req: AuthenticatedRequest, res) => {
    const fullName = String(req.body?.fullName || '').trim();
    const avatarUrl = String(req.body?.avatarUrl || '').trim();

    if (fullName.length < 2 || fullName.length > 80) {
      res.status(400).json({ error: 'Full name must be between 2 and 80 characters.' });
      return;
    }

    const isSafeRelative = avatarUrl.startsWith('/src/assets/') && !avatarUrl.includes('..');
    let isSafeHttps = false;
    if (avatarUrl.startsWith('https://') && avatarUrl.length <= 1024) {
      try {
        const parsed = new URL(avatarUrl);
        isSafeHttps = parsed.protocol === 'https:';
      } catch {
        isSafeHttps = false;
      }
    }
    const isSafeRasterDataUrl =
      avatarUrl.length <= 400_000 &&
      /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(avatarUrl);

    if (avatarUrl && !isSafeRelative && !isSafeHttps && !isSafeRasterDataUrl) {
      res.status(400).json({
        error: 'Invalid profile picture. Use an uploaded PNG/JPG/WebP/GIF image, a preset avatar, or an HTTPS image URL.',
      });
      return;
    }

    db.prepare('UPDATE users SET full_name = ?, avatar_url = ? WHERE id = ?').run(
      fullName,
      avatarUrl || '/src/assets/images/student_avatar_default_1795939800801.jpg',
      req.userId!
    );

    const workspace = getWorkspaceForUser(req.userId!);
    res.json({ profile: workspace?.profile });
  });

  api.put('/preferences', requireAuth, (req: AuthenticatedRequest, res) => {
    const theme = req.body?.theme === 'light' ? 'light' : 'dark';
    const attendanceThreshold = Math.min(100, Math.max(1, Number(req.body?.attendanceThreshold || 75)));
    const dailyCalorieGoal = Math.min(8000, Math.max(800, Number(req.body?.dailyCalorieGoal || 2200)));
    const dailyWaterGoalMl = Math.min(8000, Math.max(500, Number(req.body?.dailyWaterGoalMl || 2500)));
    const dailyStudyGoalHours = Math.min(18, Math.max(0.5, Number(req.body?.dailyStudyGoalHours || 4)));
    const notificationsEnabled = req.body?.notificationsEnabled ? 1 : 0;
    const examAlerts = req.body?.examAlerts ? 1 : 0;
    const attendanceAlerts = req.body?.attendanceAlerts ? 1 : 0;
    const mealReminders = req.body?.mealReminders ? 1 : 0;

    db.prepare(`
      INSERT INTO user_preferences (
        user_id, theme, attendance_threshold, daily_calorie_goal,
        daily_water_goal_ml, daily_study_goal_hours, notifications_enabled,
        exam_alerts, attendance_alerts, meal_reminders
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET
        theme = excluded.theme,
        attendance_threshold = excluded.attendance_threshold,
        daily_calorie_goal = excluded.daily_calorie_goal,
        daily_water_goal_ml = excluded.daily_water_goal_ml,
        daily_study_goal_hours = excluded.daily_study_goal_hours,
        notifications_enabled = excluded.notifications_enabled,
        exam_alerts = excluded.exam_alerts,
        attendance_alerts = excluded.attendance_alerts,
        meal_reminders = excluded.meal_reminders
    `).run(
      req.userId!,
      theme,
      attendanceThreshold,
      dailyCalorieGoal,
      dailyWaterGoalMl,
      dailyStudyGoalHours,
      notificationsEnabled,
      examAlerts,
      attendanceAlerts,
      mealReminders
    );

    res.json({ ok: true });
  });

  // --- Workspace & Optional Sample Seed ---
  api.get('/workspace', requireAuth, (req: AuthenticatedRequest, res) => {
    const workspace = getWorkspaceForUser(req.userId!);
    res.json({ workspace });
  });

  api.post('/workspace/import', requireAuth, (req: AuthenticatedRequest, res) => {
    // Imports guest session data into a newly registered user account safely
    const data = req.body?.workspace;
    if (!data || typeof data !== 'object') {
      res.status(400).json({ error: 'Invalid workspace payload.' });
      return;
    }

    const uid = req.userId!;
    const now = new Date().toISOString();
    const subjectIdMap = new Map<string, string>();
    const examIdMap = new Map<string, string>();
    const attSubjectIdMap = new Map<string, string>();

    if (Array.isArray(data.studySubjects)) {
      for (const s of data.studySubjects.slice(0, 50)) {
        const newId = crypto.randomUUID();
        subjectIdMap.set(String(s.id), newId);
        db.prepare(
          'INSERT INTO study_subjects (id, user_id, name, code, color, target_hours_weekly, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
        ).run(newId, uid, String(s.name || 'Subject').slice(0, 100), String(s.code || '').slice(0, 20), String(s.color || '#8B5CF6'), Number(s.targetHoursWeekly || 5), now);
      }
    }

    if (Array.isArray(data.studyTasks)) {
      for (const t of data.studyTasks.slice(0, 200)) {
        const newId = crypto.randomUUID();
        const mappedSub = t.subjectId ? subjectIdMap.get(String(t.subjectId)) || null : null;
        db.prepare(
          'INSERT INTO study_tasks (id, user_id, subject_id, title, chapter, topic, duration_minutes, priority, scheduled_date, scheduled_time, deadline, completed, completed_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).run(
          newId, uid, mappedSub, String(t.title || 'Task').slice(0, 160),
          String(t.chapter || '').slice(0, 120), String(t.topic || '').slice(0, 120),
          Math.max(5, Number(t.durationMinutes || 60)),
          ['Low', 'Medium', 'High'].includes(t.priority) ? t.priority : 'Medium',
          String(t.scheduledDate || offsetDate(0)), String(t.scheduledTime || '09:00'),
          String(t.deadline || ''), t.completed ? 1 : 0, t.completedAt ? String(t.completedAt) : null, now
        );
      }
    }

    if (Array.isArray(data.examRecords)) {
      for (const e of data.examRecords.slice(0, 50)) {
        const newId = crypto.randomUUID();
        examIdMap.set(String(e.id), newId);
        db.prepare(
          'INSERT INTO exam_records (id, user_id, title, subject_name, exam_date, room, notes, important_questions, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).run(
          newId, uid, String(e.title || 'Exam').slice(0, 120),
          String(e.subjectName || '').slice(0, 100), String(e.examDate || offsetDate(7)),
          String(e.room || '').slice(0, 60), String(e.notes || '').slice(0, 500),
          JSON.stringify(Array.isArray(e.importantQuestions) ? e.importantQuestions : []), now
        );
      }
    }

    if (Array.isArray(data.examChapters)) {
      for (const c of data.examChapters.slice(0, 200)) {
        const mappedExam = examIdMap.get(String(c.examId));
        if (!mappedExam) continue;
        db.prepare(
          'INSERT INTO exam_chapters (id, user_id, exam_id, title, difficulty, revision_date, completed, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).run(
          crypto.randomUUID(), uid, mappedExam, String(c.title || 'Chapter').slice(0, 160),
          ['Easy', 'Medium', 'Hard'].includes(c.difficulty) ? c.difficulty : 'Medium',
          String(c.revisionDate || ''), c.completed ? 1 : 0, String(c.notes || '').slice(0, 300), now
        );
      }
    }

    if (Array.isArray(data.attendanceSubjects)) {
      for (const a of data.attendanceSubjects.slice(0, 50)) {
        const newId = crypto.randomUUID();
        attSubjectIdMap.set(String(a.id), newId);
        db.prepare(
          'INSERT INTO attendance_subjects (id, user_id, name, code, conducted_classes, present_classes, threshold, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        ).run(
          newId, uid, String(a.name || 'Course').slice(0, 100), String(a.code || '').slice(0, 20),
          Math.max(0, Number(a.conductedClasses || 0)), Math.max(0, Number(a.presentClasses || 0)),
          Math.min(100, Math.max(1, Number(a.threshold || 75))), now
        );
      }
    }

    if (Array.isArray(data.attendanceLogs)) {
      for (const l of data.attendanceLogs.slice(0, 300)) {
        const mappedSub = attSubjectIdMap.get(String(l.subjectId));
        if (!mappedSub) continue;
        db.prepare(
          'INSERT INTO attendance_logs (id, user_id, subject_id, date, status, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
        ).run(
          crypto.randomUUID(), uid, mappedSub, String(l.date || offsetDate(0)),
          l.status === 'Absent' ? 'Absent' : 'Present', String(l.notes || '').slice(0, 200), now
        );
      }
    }

    if (Array.isArray(data.mealRecords)) {
      for (const m of data.mealRecords.slice(0, 200)) {
        db.prepare(
          'INSERT INTO meal_records (id, user_id, meal_type, food_items, calories, meal_time, meal_date, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).run(
          crypto.randomUUID(), uid,
          ['Breakfast', 'Lunch', 'Dinner', 'Snacks'].includes(m.mealType) ? m.mealType : 'Lunch',
          String(m.foodItems || '').slice(0, 200), Math.max(0, Number(m.calories || 0)),
          String(m.mealTime || '12:00'), String(m.mealDate || offsetDate(0)),
          String(m.notes || '').slice(0, 200), now
        );
      }
    }

    if (Array.isArray(data.waterIntake)) {
      for (const w of data.waterIntake.slice(0, 60)) {
        db.prepare(
          'INSERT INTO water_intake (id, user_id, date, amount_ml) VALUES (?, ?, ?, ?) ON CONFLICT(user_id, date) DO UPDATE SET amount_ml = excluded.amount_ml'
        ).run(crypto.randomUUID(), uid, String(w.date || offsetDate(0)), Math.max(0, Number(w.amountMl || 0)));
      }
    }

    const workspace = getWorkspaceForUser(uid);
    res.json({ workspace });
  });

  // --- Study Subjects ---
  api.post('/study-subjects', requireAuth, (req: AuthenticatedRequest, res) => {
    const name = String(req.body?.name || '').trim();
    const code = String(req.body?.code || '').trim();
    const color = String(req.body?.color || '#8B5CF6').trim();
    const targetHoursWeekly = Math.max(0.5, Number(req.body?.targetHoursWeekly || 6));

    if (!name) {
      res.status(400).json({ error: 'Subject name is required.' });
      return;
    }

    const id = crypto.randomUUID();
    db.prepare(
      'INSERT INTO study_subjects (id, user_id, name, code, color, target_hours_weekly, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(id, req.userId!, name.slice(0, 100), code.slice(0, 20), color, targetHoursWeekly, new Date().toISOString());

    res.status(201).json({ subject: { id, name, code, color, targetHoursWeekly } });
  });

  api.delete('/study-subjects/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    db.prepare('DELETE FROM study_subjects WHERE id = ? AND user_id = ?').run(req.params.id, req.userId!);
    res.json({ ok: true });
  });

  // --- Study Tasks ---
  api.post('/study-tasks', requireAuth, (req: AuthenticatedRequest, res) => {
    const title = String(req.body?.title || '').trim();
    if (!title) {
      res.status(400).json({ error: 'Task title is required.' });
      return;
    }

    const id = crypto.randomUUID();
    const subjectId = req.body?.subjectId ? String(req.body.subjectId) : null;
    const chapter = String(req.body?.chapter || '').trim();
    const topic = String(req.body?.topic || '').trim();
    const durationMinutes = Math.max(5, Math.min(720, Number(req.body?.durationMinutes || 60)));
    const priority = ['Low', 'Medium', 'High'].includes(req.body?.priority) ? req.body.priority : 'Medium';
    const scheduledDate = String(req.body?.scheduledDate || offsetDate(0));
    const scheduledTime = String(req.body?.scheduledTime || '09:00');
    const deadline = String(req.body?.deadline || scheduledDate);
    const completed = Boolean(req.body?.completed);
    const completedAt = completed ? new Date().toISOString() : null;

    db.prepare(
      'INSERT INTO study_tasks (id, user_id, subject_id, title, chapter, topic, duration_minutes, priority, scheduled_date, scheduled_time, deadline, completed, completed_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(
      id, req.userId!, subjectId, title.slice(0, 160), chapter.slice(0, 120), topic.slice(0, 120),
      durationMinutes, priority, scheduledDate, scheduledTime, deadline, completed ? 1 : 0, completedAt, new Date().toISOString()
    );

    res.status(201).json({
      task: {
        id, subjectId, title, chapter, topic, durationMinutes, priority,
        scheduledDate, scheduledTime, deadline, completed, completedAt,
      },
    });
  });

  api.put('/study-tasks/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const existing = db.prepare('SELECT * FROM study_tasks WHERE id = ? AND user_id = ?').get(req.params.id, req.userId!);
    if (!existing) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }

    const title = String(req.body?.title ?? existing.title).trim();
    const subjectId = req.body?.subjectId !== undefined ? (req.body.subjectId ? String(req.body.subjectId) : null) : (existing.subject_id ? String(existing.subject_id) : null);
    const chapter = String(req.body?.chapter ?? existing.chapter).trim();
    const topic = String(req.body?.topic ?? existing.topic).trim();
    const durationMinutes = Math.max(5, Math.min(720, Number(req.body?.durationMinutes ?? existing.duration_minutes)));
    const priority = ['Low', 'Medium', 'High'].includes(req.body?.priority) ? req.body.priority : String(existing.priority);
    const scheduledDate = String(req.body?.scheduledDate ?? existing.scheduled_date);
    const scheduledTime = String(req.body?.scheduledTime ?? existing.scheduled_time);
    const deadline = String(req.body?.deadline ?? existing.deadline);
    const completed = req.body?.completed !== undefined ? Boolean(req.body.completed) : Boolean(existing.completed);
    const completedAt = completed ? (existing.completed_at ? String(existing.completed_at) : new Date().toISOString()) : null;

    db.prepare(
      'UPDATE study_tasks SET subject_id = ?, title = ?, chapter = ?, topic = ?, duration_minutes = ?, priority = ?, scheduled_date = ?, scheduled_time = ?, deadline = ?, completed = ?, completed_at = ? WHERE id = ? AND user_id = ?'
    ).run(
      subjectId, title, chapter, topic, durationMinutes, priority,
      scheduledDate, scheduledTime, deadline, completed ? 1 : 0, completedAt, req.params.id, req.userId!
    );

    res.json({
      task: {
        id: req.params.id, subjectId, title, chapter, topic, durationMinutes, priority,
        scheduledDate, scheduledTime, deadline, completed, completedAt,
      },
    });
  });

  api.delete('/study-tasks/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    db.prepare('DELETE FROM study_tasks WHERE id = ? AND user_id = ?').run(req.params.id, req.userId!);
    res.json({ ok: true });
  });

  // --- Exams & Chapters ---
  api.post('/exams', requireAuth, (req: AuthenticatedRequest, res) => {
    const title = String(req.body?.title || '').trim();
    const subjectName = String(req.body?.subjectName || '').trim();
    const examDate = String(req.body?.examDate || offsetDate(7));
    const room = String(req.body?.room || '').trim();
    const notes = String(req.body?.notes || '').trim();
    const importantQuestions = Array.isArray(req.body?.importantQuestions) ? req.body.importantQuestions : [];

    if (!title || !subjectName) {
      res.status(400).json({ error: 'Exam title and subject are required.' });
      return;
    }

    const id = crypto.randomUUID();
    db.prepare(
      'INSERT INTO exam_records (id, user_id, title, subject_name, exam_date, room, notes, important_questions, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, req.userId!, title, subjectName, examDate, room, notes, JSON.stringify(importantQuestions), new Date().toISOString());

    res.status(201).json({
      exam: { id, title, subjectName, examDate, room, notes, importantQuestions },
    });
  });

  api.put('/exams/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const existing = db.prepare('SELECT * FROM exam_records WHERE id = ? AND user_id = ?').get(req.params.id, req.userId!);
    if (!existing) {
      res.status(404).json({ error: 'Exam not found.' });
      return;
    }

    const title = String(req.body?.title ?? existing.title).trim();
    const subjectName = String(req.body?.subjectName ?? existing.subject_name).trim();
    const examDate = String(req.body?.examDate ?? existing.exam_date);
    const room = String(req.body?.room ?? existing.room).trim();
    const notes = String(req.body?.notes ?? existing.notes).trim();
    const importantQuestions = Array.isArray(req.body?.importantQuestions)
      ? req.body.importantQuestions
      : JSON.parse(String(existing.important_questions || '[]'));

    db.prepare(
      'UPDATE exam_records SET title = ?, subject_name = ?, exam_date = ?, room = ?, notes = ?, important_questions = ? WHERE id = ? AND user_id = ?'
    ).run(title, subjectName, examDate, room, notes, JSON.stringify(importantQuestions), req.params.id, req.userId!);

    res.json({
      exam: { id: req.params.id, title, subjectName, examDate, room, notes, importantQuestions },
    });
  });

  api.delete('/exams/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    db.prepare('DELETE FROM exam_records WHERE id = ? AND user_id = ?').run(req.params.id, req.userId!);
    res.json({ ok: true });
  });

  api.post('/exam-chapters', requireAuth, (req: AuthenticatedRequest, res) => {
    const examId = String(req.body?.examId || '');
    const title = String(req.body?.title || '').trim();
    if (!examId || !title) {
      res.status(400).json({ error: 'Exam ID and chapter title are required.' });
      return;
    }

    const exam = db.prepare('SELECT id FROM exam_records WHERE id = ? AND user_id = ?').get(examId, req.userId!);
    if (!exam) {
      res.status(404).json({ error: 'Exam not found.' });
      return;
    }

    const id = crypto.randomUUID();
    const difficulty = ['Easy', 'Medium', 'Hard'].includes(req.body?.difficulty) ? req.body.difficulty : 'Medium';
    const revisionDate = String(req.body?.revisionDate || offsetDate(2));
    const completed = Boolean(req.body?.completed);
    const notes = String(req.body?.notes || '').trim();

    db.prepare(
      'INSERT INTO exam_chapters (id, user_id, exam_id, title, difficulty, revision_date, completed, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, req.userId!, examId, title, difficulty, revisionDate, completed ? 1 : 0, notes, new Date().toISOString());

    res.status(201).json({
      chapter: { id, examId, title, difficulty, revisionDate, completed, notes },
    });
  });

  api.put('/exam-chapters/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const existing = db.prepare('SELECT * FROM exam_chapters WHERE id = ? AND user_id = ?').get(req.params.id, req.userId!);
    if (!existing) {
      res.status(404).json({ error: 'Chapter not found.' });
      return;
    }

    const title = String(req.body?.title ?? existing.title).trim();
    const difficulty = ['Easy', 'Medium', 'Hard'].includes(req.body?.difficulty) ? req.body.difficulty : String(existing.difficulty);
    const revisionDate = String(req.body?.revisionDate ?? existing.revision_date);
    const completed = req.body?.completed !== undefined ? Boolean(req.body.completed) : Boolean(existing.completed);
    const notes = String(req.body?.notes ?? existing.notes).trim();

    db.prepare(
      'UPDATE exam_chapters SET title = ?, difficulty = ?, revision_date = ?, completed = ?, notes = ? WHERE id = ? AND user_id = ?'
    ).run(title, difficulty, revisionDate, completed ? 1 : 0, notes, req.params.id, req.userId!);

    res.json({
      chapter: {
        id: req.params.id,
        examId: String(existing.exam_id),
        title,
        difficulty,
        revisionDate,
        completed,
        notes,
      },
    });
  });

  api.delete('/exam-chapters/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    db.prepare('DELETE FROM exam_chapters WHERE id = ? AND user_id = ?').run(req.params.id, req.userId!);
    res.json({ ok: true });
  });

  // --- Attendance ---
  api.post('/attendance-subjects', requireAuth, (req: AuthenticatedRequest, res) => {
    const name = String(req.body?.name || '').trim();
    const code = String(req.body?.code || '').trim();
    const conductedClasses = Math.max(0, Number(req.body?.conductedClasses || 0));
    const presentClasses = Math.min(conductedClasses, Math.max(0, Number(req.body?.presentClasses || 0)));
    const threshold = Math.min(100, Math.max(1, Number(req.body?.threshold || 75)));

    if (!name) {
      res.status(400).json({ error: 'Subject name is required.' });
      return;
    }

    const id = crypto.randomUUID();
    db.prepare(
      'INSERT INTO attendance_subjects (id, user_id, name, code, conducted_classes, present_classes, threshold, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, req.userId!, name, code, conductedClasses, presentClasses, threshold, new Date().toISOString());

    res.status(201).json({
      subject: { id, name, code, conductedClasses, presentClasses, threshold },
    });
  });

  api.put('/attendance-subjects/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const existing = db.prepare('SELECT * FROM attendance_subjects WHERE id = ? AND user_id = ?').get(req.params.id, req.userId!);
    if (!existing) {
      res.status(404).json({ error: 'Attendance subject not found.' });
      return;
    }

    const name = String(req.body?.name ?? existing.name).trim();
    const code = String(req.body?.code ?? existing.code).trim();
    const conductedClasses = Math.max(0, Number(req.body?.conductedClasses ?? existing.conducted_classes));
    const presentClasses = Math.min(conductedClasses, Math.max(0, Number(req.body?.presentClasses ?? existing.present_classes)));
    const threshold = Math.min(100, Math.max(1, Number(req.body?.threshold ?? existing.threshold)));

    db.prepare(
      'UPDATE attendance_subjects SET name = ?, code = ?, conducted_classes = ?, present_classes = ?, threshold = ? WHERE id = ? AND user_id = ?'
    ).run(name, code, conductedClasses, presentClasses, threshold, req.params.id, req.userId!);

    res.json({
      subject: { id: req.params.id, name, code, conductedClasses, presentClasses, threshold },
    });
  });

  api.delete('/attendance-subjects/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    db.prepare('DELETE FROM attendance_subjects WHERE id = ? AND user_id = ?').run(req.params.id, req.userId!);
    res.json({ ok: true });
  });

  api.post('/attendance-logs', requireAuth, (req: AuthenticatedRequest, res) => {
    const subjectId = String(req.body?.subjectId || '');
    const date = String(req.body?.date || offsetDate(0));
    const status = req.body?.status === 'Absent' ? 'Absent' : 'Present';
    const notes = String(req.body?.notes || '').trim();

    const subject = db.prepare('SELECT * FROM attendance_subjects WHERE id = ? AND user_id = ?').get(subjectId, req.userId!);
    if (!subject) {
      res.status(404).json({ error: 'Subject not found.' });
      return;
    }

    const id = crypto.randomUUID();
    db.prepare(
      'INSERT INTO attendance_logs (id, user_id, subject_id, date, status, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(id, req.userId!, subjectId, date, status, notes, new Date().toISOString());

    const conductedClasses = Number(subject.conducted_classes) + 1;
    const presentClasses = Number(subject.present_classes) + (status === 'Present' ? 1 : 0);

    db.prepare('UPDATE attendance_subjects SET conducted_classes = ?, present_classes = ? WHERE id = ? AND user_id = ?').run(
      conductedClasses,
      presentClasses,
      subjectId,
      req.userId!
    );

    res.status(201).json({
      log: { id, subjectId, date, status, notes },
      subject: {
        id: subjectId,
        name: String(subject.name),
        code: String(subject.code),
        conductedClasses,
        presentClasses,
        threshold: Number(subject.threshold),
      },
    });
  });

  api.put('/attendance-logs/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const log = db.prepare('SELECT * FROM attendance_logs WHERE id = ? AND user_id = ?').get(req.params.id, req.userId!);
    if (!log) {
      res.status(404).json({ error: 'Attendance log not found.' });
      return;
    }

    const newStatus = req.body?.status === 'Absent' ? 'Absent' : 'Present';
    const newDate = String(req.body?.date ?? log.date);
    const newNotes = String(req.body?.notes ?? log.notes).trim();
    const subjectId = String(log.subject_id);

    const subject = db.prepare('SELECT * FROM attendance_subjects WHERE id = ? AND user_id = ?').get(subjectId, req.userId!);
    if (subject && log.status !== newStatus) {
      const delta = newStatus === 'Present' ? 1 : -1;
      const presentClasses = Math.min(Number(subject.conducted_classes), Math.max(0, Number(subject.present_classes) + delta));
      db.prepare('UPDATE attendance_subjects SET present_classes = ? WHERE id = ? AND user_id = ?').run(
        presentClasses,
        subjectId,
        req.userId!
      );
    }

    db.prepare('UPDATE attendance_logs SET status = ?, date = ?, notes = ? WHERE id = ? AND user_id = ?').run(
      newStatus, newDate, newNotes, req.params.id, req.userId!
    );

    const updatedSub = db.prepare('SELECT * FROM attendance_subjects WHERE id = ? AND user_id = ?').get(subjectId, req.userId!);
    res.json({
      log: { id: req.params.id, subjectId, date: newDate, status: newStatus, notes: newNotes },
      subject: updatedSub
        ? {
            id: String(updatedSub.id),
            name: String(updatedSub.name),
            code: String(updatedSub.code),
            conductedClasses: Number(updatedSub.conducted_classes),
            presentClasses: Number(updatedSub.present_classes),
            threshold: Number(updatedSub.threshold),
          }
        : null,
    });
  });

  api.delete('/attendance-logs/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const log = db.prepare('SELECT * FROM attendance_logs WHERE id = ? AND user_id = ?').get(req.params.id, req.userId!);
    if (!log) {
      res.status(404).json({ error: 'Attendance log not found.' });
      return;
    }

    const subjectId = String(log.subject_id);
    const subject = db.prepare('SELECT * FROM attendance_subjects WHERE id = ? AND user_id = ?').get(subjectId, req.userId!);
    if (subject) {
      const conductedClasses = Math.max(0, Number(subject.conducted_classes) - 1);
      const presentClasses = Math.min(
        conductedClasses,
        Math.max(0, Number(subject.present_classes) - (log.status === 'Present' ? 1 : 0))
      );
      db.prepare('UPDATE attendance_subjects SET conducted_classes = ?, present_classes = ? WHERE id = ? AND user_id = ?').run(
        conductedClasses,
        presentClasses,
        subjectId,
        req.userId!
      );
    }

    db.prepare('DELETE FROM attendance_logs WHERE id = ? AND user_id = ?').run(req.params.id, req.userId!);
    const updatedSub = db.prepare('SELECT * FROM attendance_subjects WHERE id = ? AND user_id = ?').get(subjectId, req.userId!);
    res.json({
      ok: true,
      subject: updatedSub
        ? {
            id: String(updatedSub.id),
            name: String(updatedSub.name),
            code: String(updatedSub.code),
            conductedClasses: Number(updatedSub.conducted_classes),
            presentClasses: Number(updatedSub.present_classes),
            threshold: Number(updatedSub.threshold),
          }
        : null,
    });
  });

  // --- Meals & Water ---
  api.post('/meals', requireAuth, (req: AuthenticatedRequest, res) => {
    const mealType = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'].includes(req.body?.mealType)
      ? req.body.mealType
      : 'Lunch';
    const foodItems = String(req.body?.foodItems || '').trim();
    const calories = Math.max(0, Math.min(5000, Number(req.body?.calories || 0)));
    const mealTime = String(req.body?.mealTime || '12:00');
    const mealDate = String(req.body?.mealDate || offsetDate(0));
    const notes = String(req.body?.notes || '').trim();

    if (!foodItems) {
      res.status(400).json({ error: 'Food items description is required.' });
      return;
    }

    const id = crypto.randomUUID();
    db.prepare(
      'INSERT INTO meal_records (id, user_id, meal_type, food_items, calories, meal_time, meal_date, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, req.userId!, mealType, foodItems, calories, mealTime, mealDate, notes, new Date().toISOString());

    res.status(201).json({
      meal: { id, mealType, foodItems, calories, mealTime, mealDate, notes },
    });
  });

  api.put('/meals/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const existing = db.prepare('SELECT * FROM meal_records WHERE id = ? AND user_id = ?').get(req.params.id, req.userId!);
    if (!existing) {
      res.status(404).json({ error: 'Meal entry not found.' });
      return;
    }

    const mealType = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'].includes(req.body?.mealType)
      ? req.body.mealType
      : String(existing.meal_type);
    const foodItems = String(req.body?.foodItems ?? existing.food_items).trim();
    const calories = Math.max(0, Math.min(5000, Number(req.body?.calories ?? existing.calories)));
    const mealTime = String(req.body?.mealTime ?? existing.meal_time);
    const mealDate = String(req.body?.mealDate ?? existing.meal_date);
    const notes = String(req.body?.notes ?? existing.notes).trim();

    db.prepare(
      'UPDATE meal_records SET meal_type = ?, food_items = ?, calories = ?, meal_time = ?, meal_date = ?, notes = ? WHERE id = ? AND user_id = ?'
    ).run(mealType, foodItems, calories, mealTime, mealDate, notes, req.params.id, req.userId!);

    res.json({
      meal: { id: req.params.id, mealType, foodItems, calories, mealTime, mealDate, notes },
    });
  });

  api.delete('/meals/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    db.prepare('DELETE FROM meal_records WHERE id = ? AND user_id = ?').run(req.params.id, req.userId!);
    res.json({ ok: true });
  });

  api.put('/water', requireAuth, (req: AuthenticatedRequest, res) => {
    const date = String(req.body?.date || offsetDate(0));
    const amountMl = Math.max(0, Math.min(10000, Number(req.body?.amountMl || 0)));

    db.prepare(
      'INSERT INTO water_intake (id, user_id, date, amount_ml) VALUES (?, ?, ?, ?) ON CONFLICT(user_id, date) DO UPDATE SET amount_ml = excluded.amount_ml'
    ).run(crypto.randomUUID(), req.userId!, date, amountMl);

    res.json({ water: { date, amountMl } });
  });

  // --- Coding Submissions & Bookmarks ---
  api.post('/coding/submissions', requireAuth, (req: AuthenticatedRequest, res) => {
    const questionId = String(req.body?.questionId || '').trim();
    const language = String(req.body?.language || 'JavaScript');
    const code = String(req.body?.code || '');
    const status = req.body?.status === 'Accepted' ? 'Accepted' : 'Incorrect';
    const passedCount = Math.max(0, Number(req.body?.passedCount || 0));
    const totalCount = Math.max(0, Number(req.body?.totalCount || 0));
    const executionMs = Math.max(0, Number(req.body?.executionMs || 0));

    if (!questionId || !code) {
      res.status(400).json({ error: 'Question ID and code are required.' });
      return;
    }

    const id = crypto.randomUUID();
    const submittedAt = new Date().toISOString();

    db.prepare(
      'INSERT INTO coding_submissions (id, user_id, question_id, language, code, status, passed_count, total_count, execution_ms, submitted_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, req.userId!, questionId, language, code, status, passedCount, totalCount, executionMs, submittedAt);

    res.status(201).json({
      submission: { id, questionId, language, code, status, passedCount, totalCount, executionMs, submittedAt },
    });
  });

  api.post('/coding/bookmarks/toggle', requireAuth, (req: AuthenticatedRequest, res) => {
    const questionId = String(req.body?.questionId || '').trim();
    if (!questionId) {
      res.status(400).json({ error: 'Question ID is required.' });
      return;
    }

    const existing = db
      .prepare('SELECT id FROM coding_bookmarks WHERE user_id = ? AND question_id = ?')
      .get(req.userId!, questionId);

    if (existing) {
      db.prepare('DELETE FROM coding_bookmarks WHERE user_id = ? AND question_id = ?').run(req.userId!, questionId);
      res.json({ bookmarked: false });
    } else {
      db.prepare('INSERT INTO coding_bookmarks (id, user_id, question_id, created_at) VALUES (?, ?, ?, ?)').run(
        crypto.randomUUID(),
        req.userId!,
        questionId,
        new Date().toISOString()
      );
      res.json({ bookmarked: true });
    }
  });

  // Optional external code sandbox proxy (only active if CODE_SANDBOX_API_URL is configured by operator)
  api.post('/code/proxy-execute', async (req, res) => {
    const sandboxUrl = process.env.CODE_SANDBOX_API_URL;
    if (!sandboxUrl) {
      res.status(501).json({ error: 'External sandbox API not configured; using isolated browser Worker sandbox.' });
      return;
    }

    try {
      const parsed = new URL(sandboxUrl);
      if (parsed.protocol !== 'https:') {
        res.status(400).json({ error: 'Sandbox API URL must use HTTPS.' });
        return;
      }

      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (process.env.CODE_SANDBOX_API_KEY) {
        headers.Authorization = `Bearer ${process.env.CODE_SANDBOX_API_KEY}`;
      }

      const upstream = await fetch(parsed.toString(), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          language: req.body?.language,
          code: req.body?.code,
          stdin: req.body?.stdin || '',
        }),
      });

      const result = await upstream.json();
      res.status(upstream.status).json(result);
    } catch {
      res.status(502).json({ error: 'Failed to reach external code execution sandbox.' });
    }
  });

  app.use('/api', api);

  // Vite dev middleware or static dist
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`STUDYHUB server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start STUDYHUB server:', err);
  process.exit(1);
});
