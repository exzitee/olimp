import assert from 'node:assert/strict';
import test from 'node:test';
import { lessons } from '../src/lessons.js';
import { archiveProblems, contests } from '../src/olympiads.js';
import { learning, olympiadView } from '../src/views.js';

test('archived tasks link to their original statements and lessons in both languages', () => {
  const lessonById = new Map(lessons.map(lesson => [lesson.id, lesson]));
  const archiveHosts = new Set(['olympiads.ru', 'olymp.hse.ru']);
  assert.equal(new Set(archiveProblems.map(problem => problem.statement)).size, archiveProblems.length);
  assert.deepEqual(new Set(archiveProblems.map(problem => problem.format)), new Set(['Сдача ответа', 'Отправка программы']));
  for (const problem of archiveProblems) {
    const statement = new URL(problem.statement);
    const archive = new URL(problem.archive);
    assert.equal(statement.protocol, 'https:');
    assert.equal(archive.protocol, 'https:');
    assert.ok(archiveHosts.has(statement.hostname));
    assert.equal(statement.hostname, archive.hostname);
    assert.match(statement.pathname, /\.pdf$/);
    assert.match(statement.hash, /^#page=\d+$/);
    assert.equal(lessonById.get(problem.python)?.language, 'python', problem.title);
    assert.equal(lessonById.get(problem.cpp)?.language, 'cpp', problem.title);
  }
});

test('the guide links to independent advanced track pages', () => {
  const guide = olympiadView();
  const data = { lessons: { sieve: 1 } };
  for (const [route, prefix, other] of [['advanced', '', 'cpp-'], ['cpp-advanced', 'cpp-', '']]) {
    assert.ok(guide.includes(`href="#/learn/${route}"`));
    const page = learning(data, route);
    assert.ok(page.includes(`href="#/lesson/${prefix}sieve"`));
    assert.ok(!page.includes(`href="#/lesson/${other}sieve"`));
  }
  assert.ok(learning(data, 'cpp').includes('href="#/lesson/cpp-dijkstra"'));
});

test('the guide exposes beginner entry points, identified sections and separate calendar statuses', () => {
  const html = olympiadView();
  for (const id of ['format', 'dates', 'archive', 'coverage']) {
    assert.ok(html.includes(`data-section="olymp-${id}"`) && html.includes(`id="olymp-${id}" tabindex="-1"`), id);
  }
  for (const route of ['lesson/io', 'lesson/cpp-io', 'task/001', 'task/001/cpp']) assert.ok(html.includes(`href="#/${route}"`));
  assert.equal((html.match(/Условие \(PDF\)/g) || []).length, archiveProblems.length);
  assert.ok(html.includes('не добавляет их в локальный прогресс'));
  const statuses = contests.flatMap(contest => contest.dates.map(([label]) => label));
  for (const status of [/Ориентир/, /Подтверждено/, /ещё не опубликована/]) assert.ok(statuses.some(label => status.test(label)));
});
