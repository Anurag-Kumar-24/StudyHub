import assert from 'node:assert/strict';
import test from 'node:test';
import { buildStudyCoachPrompt, parseStudyCoachRequest } from '../src/lib/studyCoach';

test('rejects missing and too-short questions', () => {
  assert.equal(parseStudyCoachRequest(null), null);
  assert.equal(parseStudyCoachRequest({ question: '  hey ' }), null);
});

test('trims and bounds the question and workspace context', () => {
  const parsed = parseStudyCoachRequest({
    question: `  ${'a'.repeat(1300)}  `,
    context: {
      subjects: Array.from({ length: 14 }, (_, index) => ({ name: `Subject ${index}`, targetHoursWeekly: 100 })),
      tasks: [{ title: '  Revise algebra  ', durationMinutes: 9999, completed: false }],
      exams: [{ title: 'Midterm', subject: 'Math', examDate: '2026-12-10', chaptersRemaining: 4 }],
      privateNotes: 'unrecognized field',
    },
  });

  assert.ok(parsed);
  assert.equal(parsed.question.length, 1200);
  assert.equal(parsed.context.subjects.length, 12);
  assert.equal(parsed.context.subjects[0].targetHoursWeekly, 60);
  assert.equal(parsed.context.tasks[0].title, 'Revise algebra');
  assert.equal(parsed.context.tasks[0].durationMinutes, 600);
  assert.equal('privateNotes' in parsed.context, false);
});

test('builds a prompt with the student question and supplied exam context', () => {
  const parsed = parseStudyCoachRequest({
    question: 'Help me prepare for my math exam next week.',
    context: { exams: [{ title: 'Algebra exam', subject: 'Math', examDate: '2026-12-07', chaptersRemaining: 3 }] },
  });

  assert.ok(parsed);
  const prompt = buildStudyCoachPrompt(parsed);
  assert.match(prompt, /supportive study coach/);
  assert.match(prompt, /Help me prepare for my math exam next week\./);
  assert.match(prompt, /Algebra exam/);
  assert.match(prompt, /Do not invent subjects, deadlines, or completed work/);
});
