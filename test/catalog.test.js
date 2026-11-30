import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { codeforcesLevel, filterTasks } from '../src/catalog.js';
import { lessons, modules } from '../src/lessons.js';
import { edgeCases } from '../src/course/checks.js';
import { tasks } from '../src/tasks.js';

const filter = (override = {}) => ({ search: '', difficulty: '', topic: '', status: '', order: 'asc', ...override });

test('local catalog combines search, difficulty, topic, solved status and ordering', () => {
  assert.deepEqual(filterTasks(tasks, filter({ search: 'четное #002' })).map(task => task.id), ['002']);
  assert.deepEqual(filterTasks(tasks, filter({ difficulty: '2', topic: 'Графы', status: 'solved' }), { '031': 1 }).map(task => task.id), ['031']);
  assert.equal(filterTasks(tasks, filter({ order: 'desc' }))[0].difficulty, 2);
  assert.equal(filterTasks(tasks, filter({ search: 'no such task' })).length, 0);
});

test('lesson identifiers stay stable and lessons have valid exercises and self-checks', () => {
  const ids = new Set(tasks.map(task => task.id));
  const lessonIds = new Set(lessons.map(lesson => lesson.id));
  assert.equal(ids.size, tasks.length);
  assert.equal(lessonIds.size, lessons.length);
  for (const id of ['io', 'conditions', 'loops', 'functions', 'lists', 'strings', 'sets', 'sorting', 'prefix', 'binary', 'graphs', 'dp']) assert.ok(lessonIds.has(id), id);
  for (const lesson of lessons) {
    assert.ok(modules.some(module => module.id === lesson.module));
    assert.ok(lesson.practice.length > 0, lesson.id);
    assert.ok(lesson.blocks.length >= 3 && lesson.example.steps.length >= 2, lesson.id);
    for (const [id, prompt] of lesson.practice) assert.ok(ids.has(id) && prompt.length > 0, `${lesson.id}: ${id}`);
    for (const id of lesson.prerequisites ?? []) {
      const start = lessons.findIndex(item => item.id === id && item.language === lesson.language);
      assert.ok(start >= 0 && start < lessons.indexOf(lesson), `${lesson.id}: ${id}`);
    }
    const { question, answer, choices } = lesson.quiz;
    assert.ok(question.length > 0 && Number.isInteger(answer) && Boolean(choices[answer]), lesson.id);
    assert.ok(choices.length >= 2 && choices.every(([label, feedback]) => label.length > 0 && feedback.length > 0), lesson.id);
  }
});

test('all Python lesson examples work, including on the local practice cases in the advanced module', () => {
  for (const { id, module, example, practice } of lessons.filter(lesson => lesson.language === 'python')) {
    const cases = module === 'advanced' ? [example, ...tasks.find(task => task.id === practice[0][0]).cases] : [example];
    for (const { stdin, stdout } of cases) {
      const result = spawnSync('python3', ['-c', example.code], { input: stdin ? `${stdin}\n` : '', encoding: 'utf8', timeout: 4000 });
      assert.ifError(result.error);
      assert.equal(result.status, 0, `${id}: ${result.stderr}`);
      const actual = result.stdout.trimEnd();
      const preview = value => value.length > 100 ? `${value.slice(0, 100)}… (${value.length} chars)` : value;
      assert.ok(actual === stdout, `${id}: expected ${JSON.stringify(preview(stdout))}, got ${JSON.stringify(preview(actual))}`);
    }
  }
});

test('Codeforces snapshot is rated, ordered, and uses official problem URLs', () => {
  const catalog = JSON.parse(readFileSync(new URL('../public/codeforces.json', import.meta.url), 'utf8'));
  assert.ok(catalog.length > 5000);
  assert.equal(new Set(catalog.map(task => task.id)).size, catalog.length);
  catalog.forEach((task, i) => {
    assert.ok(Number.isInteger(task.rating));
    assert.match(task.url, /^https:\/\/codeforces\.com\/problemset\/problem\/\d+\/[A-Za-z0-9]+\?locale=ru$/);
    assert.ok(!task.tags.includes('*special'));
    assert.ok(i === 0 || task.rating >= catalog[i - 1].rating);
  });
  assert.deepEqual([800, 1200, 1300, 1900, 2000].map(codeforcesLevel), [0, 0, 1, 1, 2]);
});

test('expected outputs match reference solutions in Python', () => {
  const reference = fileURLToPath(new URL('./references.py', import.meta.url));
  const withPractice = tasks.map(task => edgeCases[task.id] ? { ...task, cases: [...task.cases, edgeCases[task.id]] } : task);
  const result = spawnSync('python3', [reference], { input: JSON.stringify(withPractice), encoding: 'utf8', timeout: 15000 });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(Number(result.stdout.trim()), withPractice.reduce((sum, task) => sum + task.cases.length, 0));
});
