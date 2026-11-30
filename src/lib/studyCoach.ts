export interface StudyCoachContext {
  subjects: Array<{ name: string; targetHoursWeekly: number }>;
  tasks: Array<{
    title: string;
    subject: string;
    scheduledDate: string;
    durationMinutes: number;
    priority: string;
    completed: boolean;
  }>;
  exams: Array<{ title: string; subject: string; examDate: string; chaptersRemaining: number }>;
}

export interface StudyCoachRequest {
  question: string;
  context: StudyCoachContext;
}

function text(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function list<T>(value: unknown, mapItem: (item: unknown) => T): T[] {
  return Array.isArray(value) ? value.slice(0, 12).map(mapItem) : [];
}

export function parseStudyCoachRequest(value: unknown): StudyCoachRequest | null {
  if (!value || typeof value !== 'object') return null;
  const body = value as Record<string, unknown>;
  const question = text(body.question, 1200);
  if (question.length < 5) return null;

  const rawContext = body.context && typeof body.context === 'object'
    ? body.context as Record<string, unknown>
    : {};

  const context: StudyCoachContext = {
    subjects: list(rawContext.subjects, (item) => {
      const subject = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      const hours = Number(subject.targetHoursWeekly);
      return {
        name: text(subject.name, 80),
        targetHoursWeekly: Number.isFinite(hours) ? Math.max(0, Math.min(60, hours)) : 0,
      };
    }).filter((subject) => subject.name),
    tasks: list(rawContext.tasks, (item) => {
      const task = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      const minutes = Number(task.durationMinutes);
      return {
        title: text(task.title, 120),
        subject: text(task.subject, 80),
        scheduledDate: text(task.scheduledDate, 10),
        durationMinutes: Number.isFinite(minutes) ? Math.max(0, Math.min(600, minutes)) : 0,
        priority: text(task.priority, 20),
        completed: task.completed === true,
      };
    }).filter((task) => task.title),
    exams: list(rawContext.exams, (item) => {
      const exam = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      const remaining = Number(exam.chaptersRemaining);
      return {
        title: text(exam.title, 100),
        subject: text(exam.subject, 80),
        examDate: text(exam.examDate, 10),
        chaptersRemaining: Number.isFinite(remaining) ? Math.max(0, Math.min(200, remaining)) : 0,
      };
    }).filter((exam) => exam.title),
  };

  return { question, context };
}

export function buildStudyCoachPrompt(request: StudyCoachRequest): string {
  return [
    'You are STUDYHUB, a supportive study coach for students.',
    'Use the student context to give specific, realistic study guidance. Do not invent subjects, deadlines, or completed work.',
    'Keep the answer encouraging, clear, and practical. Prefer short sections and numbered actions.',
    'If the student asks for a plan, create a manageable plan using only the supplied tasks, exam dates, and weekly targets. Mention assumptions when context is missing.',
    'Do not ask for passwords, private contact details, or other sensitive information. Do not give medical or mental-health diagnoses.',
    '',
    `Student request: ${request.question}`,
    '',
    `Workspace context (JSON): ${JSON.stringify(request.context)}`,
  ].join('\n');
}
