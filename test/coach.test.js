import assert from 'node:assert/strict';
import test from 'node:test';
import { coachingPlan, diagnosticStatus, loadCoach, recordAttempt, recordCheck, recordHint, recordReview, reviewQueue, taskSolvedAt, taskSupport } from '../src/coach.js';
import { diagnosticSkills, recall, scaffolds } from '../src/course/checks.js';
import { lessons } from '../src/lessons.js';
import { tasks } from '../src/tasks.js';

const now = Date.UTC(2026, 8, 1);
const hour = 3600000;
const dataForTest = () => ({ coach: loadCoach(), solved: {}, lessons: {} });
const roundTrip = coach => loadCoach(JSON.parse(JSON.stringify(coach)));

test('each lesson gets a different recall prompt and each task a valid scaffold', () => {
  assert.equal(Object.keys(recall).length, lessons.filter(lesson => lesson.language === 'python' && !lesson.recall).length);
  assert.equal(Object.keys(scaffolds).length, tasks.length);
  const lessonIds = new Set(lessons.map(({ id, quiz, recall: lessonRecall }) => {
    const alternate = lessonRecall ?? recall[id];
    assert.ok(alternate?.choices[alternate.answer], id);
    assert.notEqual(quiz.question, alternate.question, id);
    return id;
  }));
  assert.ok(diagnosticSkills.every(id => lessonIds.has(id)));
  for (const { id, difficulty } of tasks) {
    const [lesson, bridge, prompt] = scaffolds[id];
    assert.ok(lessonIds.has(lesson) && prompt.length > 0, id);
    assert.equal(taskSupport(dataForTest(), id, 'cpp').lesson?.language, 'cpp', id);
    const simpler = tasks.find(task => task.id === bridge);
    assert.ok(bridge === null || (simpler && simpler.difficulty <= difficulty), id);
    const visited = new Set([id]);
    for (let prerequisite = bridge; prerequisite; prerequisite = scaffolds[prerequisite][1]) {
      assert.ok(!visited.has(prerequisite), `Cycle at ${prerequisite}`);
      visited.add(prerequisite);
    }
  }
});

test('advanced practice leads to the paired lesson and schedules language-specific review', () => {
  const data = dataForTest();
  for (const language of ['python', 'cpp']) {
    const id = language === 'cpp' ? 'cpp-segment-tree' : 'segment-tree';
    assert.equal(taskSupport(data, '047', language).lesson.id, id);
    assert.ok(recordAttempt(data, '047', { kind: 'accepted' }, now, language));
    assert.equal(roundTrip(data.coach).review[id].due, now + 24 * hour);
  }
});

test('new foundation tasks point to a lesson in the selected language', () => {
  const data = dataForTest();
  for (const [id, python, cpp] of [['037', 'number-tools', 'cpp-number-tools'], ['038', 'enumeration', 'cpp-enumeration'], ['039', 'graphs', 'cpp-graphs'], ['029', 'dp', 'cpp-dp']]) {
    assert.equal(taskSupport(data, id, 'python').lesson.id, python);
    assert.equal(taskSupport(data, id, 'cpp').lesson.id, cpp);
  }
});

test('diagnostic saves skips, excludes them from correct answers and resumes', () => {
  const data = dataForTest();
  const { next, total } = diagnosticStatus(data.coach);
  assert.equal(total, 7);
  assert.equal(coachingPlan(data, now)[0].kind, 'diagnostic');
  const skip = next.quiz.choices.length - 1;
  assert.ok(recordCheck(data.coach, 'diagnostic', next.id, skip, now));
  assert.equal(recordCheck(data.coach, 'diagnostic', next.id, next.quiz.answer, now), false);
  data.coach = roundTrip(data.coach);
  const status = diagnosticStatus(data.coach);
  assert.equal(status.results[0].choice, skip);
  assert.equal(status.results[0].correct, false);
  assert.notEqual(status.next.id, next.id);
  assert.equal(coachingPlan(data, now)[0].path, `lesson/${next.id}`);
  assert.equal(data.coach.review[next.id].due, now + 4 * hour);
});

test('lesson checks preserve the first try and interval review alternates questions', () => {
  const data = dataForTest();
  const { id, quiz } = lessons[0];
  assert.ok(recordCheck(data.coach, 'lesson', id, quiz.answer, now));
  assert.equal(recordCheck(data.coach, 'lesson', id, (quiz.answer + 1) % quiz.choices.length, now), false);
  assert.equal(data.coach.checks[id], quiz.answer);
  assert.equal(reviewQueue(data.coach, now).count, 0);
  assert.equal(recordReview(data.coach, id, recall[id].answer, now), null);
  const firstTime = now + 24 * hour;
  const first = reviewQueue(data.coach, firstTime).next;
  assert.equal(first.quiz.question, recall[id].question);
  assert.equal(coachingPlan(data, firstTime)[0].path, 'training/review');
  const correct = recordReview(data.coach, id, first.quiz.answer, firstTime);
  assert.equal(correct.due, firstTime + 72 * hour);
  data.coach = roundTrip(data.coach);
  const second = reviewQueue(data.coach, correct.due).next;
  assert.equal(second.quiz.question, quiz.question);
  const skipped = recordReview(data.coach, id, second.quiz.choices.length - 1, correct.due);
  assert.equal(skipped.due, correct.due + 4 * hour);
  assert.equal(coachingPlan(data, correct.due)[0].path, `lesson/${id}`);
});

test('a wrong check routes to a prerequisite and then returns to the harder task', () => {
  const data = dataForTest();
  assert.equal(recordAttempt(data, '017', { kind: 'output' }, now), false);
  assert.equal(recordAttempt(data, '017', { kind: 'error', message: 'Engine unavailable' }, now), false);
  assert.ok(recordAttempt(data, '017', { kind: 'wrong' }, now));
  assert.equal(coachingPlan(data, now)[0].path, 'task/017');
  assert.ok(recordAttempt(data, '017', { kind: 'error', index: 1 }, now + 1));
  assert.equal(coachingPlan(data, now + 1)[0].path, 'task/012');
  data.solved['012'] = now + 2;
  assert.equal(coachingPlan(data, now + 2)[0].path, 'lesson/pointers');
  data.lessons.pointers = now + 3;
  assert.equal(coachingPlan(data, now + 3)[0].path, 'task/017');
});

test('accepted with a hint suggests transfer without claiming independent practice', () => {
  const data = dataForTest();
  assert.ok(recordHint(data.coach, '020', now));
  assert.equal(recordHint(data.coach, '020', now), false);
  assert.ok(recordAttempt(data, '020', { kind: 'accepted' }, now));
  data.solved['020'] = now;
  assert.equal(data.coach.attempts['020'].accepted, 'hint');
  assert.equal(data.coach.review.sets, undefined);
  assert.equal(taskSupport(data, '020').next.id, '010');
  assert.equal(coachingPlan(data, now)[0].path, 'task/010');
  assert.ok(recordAttempt(data, '010', { kind: 'accepted' }, now));
  data.solved['010'] = now;
  assert.equal(data.coach.attempts['010'].accepted, 'own');
  assert.equal(data.coach.review.sets.due, now + 24 * hour);
  assert.equal(recordAttempt(data, '010', { kind: 'accepted' }, now + 1), false);
});

test('C++ attempts, recommendations and reviews do not overwrite legacy Python progress', () => {
  const data = dataForTest();
  data.solved['001'] = now - 1;
  assert.ok(recordAttempt(data, '001', { kind: 'wrong' }, now, 'cpp'));
  assert.equal(coachingPlan(data, now)[0].path, 'task/001/cpp');
  assert.equal(taskSupport(data, '001', 'cpp').lesson.id, 'cpp-io');
  assert.equal(taskSupport(data, '001', 'python').attempt, undefined);
  assert.ok(recordAttempt(data, '001', { kind: 'accepted' }, now, 'cpp'));
  data.coach = roundTrip(data.coach);
  assert.equal(taskSolvedAt(data, '001', 'cpp'), now);
  assert.equal(taskSolvedAt(data, '001', 'python'), now - 1);
  assert.equal(taskSolvedAt(data, '004', 'cpp'), undefined);
  assert.equal(data.coach.review.io, undefined);
  const card = reviewQueue(data.coach, now + 24 * hour).next;
  assert.equal(card.id, 'cpp-io');
  assert.equal(card.language, 'cpp');
  assert.equal(card.quiz.question, lessons.find(lesson => lesson.id === card.id).recall.question);
  assert.ok(recordHint(data.coach, '012', now, 'cpp'));
  assert.ok(recordAttempt(data, '012', { kind: 'accepted' }, now, 'cpp'));
  const next = taskSupport(data, '012', 'cpp').next;
  assert.ok(next);
  assert.ok(coachingPlan(data, now).some(step => step.path === `task/${next.id}/cpp`));
  assert.ok(recordAttempt(data, '012', { kind: 'accepted' }, now, 'python'));
});
