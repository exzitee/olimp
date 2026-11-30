import assert from 'node:assert/strict';
import test from 'node:test';
import { lessons } from '../src/lessons.js';
import { taskPath } from '../src/languages.js';
import { materialsFor, readingGroups } from '../src/resources.js';
import { tasks } from '../src/tasks.js';
import { learning, lessonView, olympiadView, resourcesView } from '../src/views.js';

test('reading recommendations pair checked HTTPS sources with practice in the right language', () => {
  const materials = readingGroups.flatMap(group => group.items);
  assert.equal(new Set(materials.map(item => item.id)).size, materials.length);
  for (const item of materials) {
    assert.ok(item.advice && item.language && item.access);
    for (const [label, url] of [item.reading, ...(item.extra ? [item.extra] : [])]) {
      assert.ok(label && new URL(url).protocol === 'https:');
    }
    const practice = Object.entries(item.practice);
    assert.ok(practice.length >= 1);
    assert.equal(new Set(practice.map(([, [, id]]) => id)).size, 1, item.id);
    for (const [language, [lessonId, taskId]] of practice) {
      const lesson = lessons.find(candidate => candidate.id === lessonId);
      assert.equal(lesson?.language, language, item.id);
      assert.ok(tasks.some(task => task.id === taskId), item.id);
      assert.ok(materialsFor(lesson).includes(item));
    }
  }
});

test('reading page and related lessons expose source, lesson and matched practice links', () => {
  const html = resourcesView();
  const data = { lessons: {} };
  for (const group of readingGroups) {
    assert.ok(html.includes(`data-section="reading-${group.id}"`));
    assert.ok(html.includes(`id="reading-${group.id}" tabindex="-1"`));
    for (const item of group.items) {
      assert.ok(html.includes(`href="${item.reading[1]}" target="_blank" rel="noopener noreferrer"`), item.id);
      for (const [lang, [lessonId, taskId]] of Object.entries(item.practice)) {
        assert.ok(html.includes(`href="#/lesson/${lessonId}"`));
        assert.ok(html.includes(`href="#/${taskPath(taskId, lang)}"`));
        const lesson = lessonView(lessons.find(candidate => candidate.id === lessonId), data);
        assert.ok(lesson.includes('id="lesson-reading"') && lesson.includes(item.reading[1]), item.id);
      }
    }
  }
  for (const view of [learning(data, 'cpp'), learning(data), olympiadView()]) assert.ok(view.includes('href="#/resources"'));
});
