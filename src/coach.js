import { lessons } from './lessons.js';
import { tasks } from './tasks.js';
import { diagnosticSkills, recall, scaffolds } from './course/checks.js';
import { taskPath } from './languages.js';

const hour = 60 * 60 * 1000;
const intervals = [4 * hour, 24 * hour, 3 * 24 * hour, 7 * 24 * hour, 14 * 24 * hour];
const lessonById = new Map(lessons.map(lesson => [lesson.id, lesson]));
const taskById = new Map(tasks.map(task => [task.id, task]));
const validTime = value => Number.isFinite(value) && value > 0 && value <= 8.64e15;
const count = value => Number.isInteger(value) && value >= 0 && value <= 10000;
const recallFor = id => lessonById.get(id)?.recall ?? recall[id];
const attemptsFor = (coach, language) => language === 'cpp' ? coach.cppAttempts : coach.attempts;
export function taskSolvedAt(data, id, language) {
  const attempt = attemptsFor(data.coach, language)[id];
  return (language === 'python' ? data.solved[id] : undefined) ?? (attempt?.accepted ? attempt.at : undefined);
}
const solvedIn = (data, id, language) => Boolean(taskSolvedAt(data, id, language));
const cppSkills = {
  io: 'cpp-io', conditions: 'cpp-loops', loops: 'cpp-loops', functions: 'cpp-functions', testing: 'cpp-functions', lists: 'cpp-vectors', strings: 'cpp-vectors',
  sets: 'cpp-stl', sorting: 'cpp-stl', prefix: 'cpp-search', binary: 'cpp-search', graphs: 'cpp-graphs', dp: 'cpp-dp',
  stack: 'cpp-stack', pointers: 'cpp-pointers', 'answer-search': 'cpp-answer-search', dfs: 'cpp-dfs',
  dijkstra: 'cpp-dijkstra', knapsack: 'cpp-knapsack', lis: 'cpp-lis',
  'number-tools': 'cpp-number-tools', enumeration: 'cpp-enumeration',
};
const skillFor = (id, language) => {
  const skill = scaffolds[id]?.[0];
  return language === 'cpp' && skill ? cppSkills[skill] ?? `cpp-${skill}` : skill;
};
const cppHints = {
  '001': 'Два числа можно прочитать одной инструкцией: `std::cin >> a >> b;`.',
  '004': 'Для целых чисел `t / 60` даёт полные минуты, а `t % 60` — оставшиеся секунды.',
  '005': 'Проверь обе границы по отдельности и соедини их через `&&`.',
  '006': 'Проверь, входит ли `n` в цикл, и используй `long long` для накопленной суммы.',
  '008': 'Начни с индекса `n - 1` и уменьши знаковый счётчик до `0` включительно.',
  '012': 'Отсортируй диапазон от `a.begin()` до `a.end()` с помощью `std::sort`.',
  '016': 'Преобразуй буквенные символы к нижнему регистру, не меняя границы исходной строки.',
  '019': '`std::upper_bound` возвращает итератор после всех элементов `<= x`. Вычти `a.begin()`.',
  '025': 'Убери повторы и найди пересечение отсортированных диапазонов с помощью `std::set_intersection` или двух указателей.',
  '028': 'Для обхода в ширину используй `std::queue`. Отмечай вершины при добавлении.',
  '034': 'Храни пары «расстояние, вершина» в `std::priority_queue` с `std::greater`, чтобы первым извлекался минимум. Пропускай устаревшие записи.',
  '035': 'Храни минимальное окончание каждой длины и обновляй вектор с помощью `std::lower_bound`.',
};

export function loadCoach(raw) {
  const coach = { diagnostic: {}, checks: {}, review: {}, attempts: {}, cppAttempts: {} };
  for (const { id, quiz } of lessons) {
    const answer = raw?.diagnostic?.[id];
    if (Number.isInteger(answer) && diagnosticQuiz(id)?.choices[answer]) coach.diagnostic[id] = answer;
    const choice = raw?.checks?.[id];
    if (Number.isInteger(choice) && quiz.choices[choice]) coach.checks[id] = choice;
    const card = raw?.review?.[id];
    if (card && validTime(card.due) && count(card.level) && intervals[card.level] && count(card.turn)) {
      coach.review[id] = { due: card.due, level: card.level, turn: card.turn % 2, practiced: card.practiced === true };
    }
  }
  for (const key of ['attempts', 'cppAttempts']) {
    for (const { id } of tasks) {
      const attempt = raw?.[key]?.[id];
      if (attempt && validTime(attempt.at) && count(attempt.tries) && count(attempt.misses) && attempt.misses <= attempt.tries) {
        coach[key][id] = { at: attempt.at, tries: attempt.tries, misses: attempt.misses, hint: attempt.hint === true, accepted: ['own', 'hint'].includes(attempt.accepted) ? attempt.accepted : null };
      }
    }
  }
  return coach;
}

const has = (record, id) => Object.hasOwn(record, id);
const nextCard = (level, turn, now, practiced = false) => ({ level, turn, due: now + intervals[level], practiced });

function seedReview(coach, id, correct, useLessonQuiz, now) {
  const existing = coach.review[id];
  if (!existing?.practiced) coach.review[id] = nextCard(correct ? 1 : 0, Number(useLessonQuiz), now);
}

const withSkip = quiz => ({ ...quiz, choices: [...quiz.choices, ['Пока не знаю', quiz.choices[quiz.answer][1]]] });
const diagnosticQuiz = id => diagnosticSkills.includes(id) ? withSkip(recall[id]) : null;
const reviewQuiz = (id, card) => withSkip(card.turn % 2 ? lessonById.get(id).quiz : recallFor(id));

export function diagnosticStatus(coach) {
  const results = diagnosticSkills.filter(id => has(coach.diagnostic, id)).map(id => ({
    id, title: lessonById.get(id).title, quiz: diagnosticQuiz(id), choice: coach.diagnostic[id], correct: coach.diagnostic[id] === recall[id].answer,
  }));
  const id = diagnosticSkills.find(skill => !has(coach.diagnostic, skill));
  return { results, total: diagnosticSkills.length, next: id ? { id, quiz: diagnosticQuiz(id) } : null };
}

export function recordCheck(coach, source, id, choice, now = Date.now()) {
  if (source !== 'diagnostic' && source !== 'lesson') return false;
  const diagnostic = source === 'diagnostic';
  const quiz = diagnostic ? diagnosticQuiz(id) : lessonById.get(id)?.quiz;
  const store = diagnostic ? coach.diagnostic : coach.checks;
  if (!Number.isInteger(choice) || !quiz?.choices[choice] || has(store, id)) return false;
  store[id] = choice;
  seedReview(coach, id, choice === quiz.answer, diagnostic, now);
  return true;
}

export function reviewQueue(coach, now = Date.now()) {
  const sorted = Object.entries(coach.review).sort(([, a], [, b]) => a.due - b.due);
  const due = sorted.filter(([, card]) => card.due <= now);
  const id = due[0]?.[0];
  const lesson = lessonById.get(id);
  const quiz = lesson && reviewQuiz(id, coach.review[id]);
  return { count: due.length, next: lesson ? { id, title: lesson.title, language: lesson.language, quiz } : null, upcoming: sorted.find(([, card]) => card.due > now)?.[1].due };
}

export function recordReview(coach, id, choice, now = Date.now()) {
  const card = coach.review[id];
  const lesson = lessonById.get(id);
  if (!card || !lesson || card.due > now) return null;
  const quiz = reviewQuiz(id, card);
  if (!Number.isInteger(choice) || !quiz.choices[choice]) return null;
  const level = choice === quiz.answer ? Math.min(card.level + 1, intervals.length - 1) : 0;
  const saved = nextCard(level, 1 - card.turn, now, true);
  coach.review[id] = saved;
  return saved;
}

function newAttempt(now) {
  return { tries: 0, misses: 0, at: now, hint: false, accepted: null };
}

export function recordHint(coach, id, now = Date.now(), language = 'python') {
  if (!taskById.has(id)) return false;
  const attempt = attemptsFor(coach, language)[id] ??= newAttempt(now);
  if (attempt.hint || attempt.accepted) return false;
  attempt.hint = true;
  return true;
}

export function recordAttempt(data, id, outcome, now = Date.now(), language = 'python') {
  const accepted = outcome.kind === 'accepted';
  const failure = outcome.kind === 'wrong' || (outcome.kind === 'error' && Number.isInteger(outcome.index));
  if ((!accepted && !failure) || !taskById.has(id) || solvedIn(data, id, language)) return false;
  const attempt = attemptsFor(data.coach, language)[id] ??= newAttempt(now);
  attempt.tries = Math.min(attempt.tries + 1, 10000);
  attempt.at = now;
  if (failure) attempt.misses = Math.min(attempt.misses + 1, 10000);
  if (accepted) {
    attempt.accepted = attempt.hint ? 'hint' : 'own';
    const lessonId = skillFor(id, language);
    if (!attempt.hint && lessonById.get(lessonId)?.language === language && !has(data.coach.review, lessonId)) data.coach.review[lessonId] = nextCard(1, 0, now);
  }
  return true;
}

const forLesson = (id, kind, reason) => ({ kind, title: lessonById.get(id).title, language: lessonById.get(id).language, reason, path: `lesson/${id}` });
const forTask = (id, kind, reason, language) => ({ kind, title: taskById.get(id).title, language, reason, path: taskPath(id, language) });
const skillPractice = id => lessonById.get(id).practice.map(([task]) => task);

function transfer(data, id, taskId, language = lessonById.get(id).language) {
  const sameSkill = tasks.filter(task => skillFor(task.id, language) === id).map(task => task.id);
  return [...new Set([...sameSkill, ...skillPractice(id)])].find(task => task !== taskId && !solvedIn(data, task, language) && !attemptsFor(data.coach, language)[task]?.hint);
}

export function taskSupport(data, id, language = 'python') {
  const [, bridgeId, defaultPrompt] = scaffolds[id];
  const skill = skillFor(id, language);
  const attempt = attemptsFor(data.coach, language)[id];
  const lesson = lessonById.get(skill);
  const bridge = !solvedIn(data, bridgeId, language) ? taskById.get(bridgeId) : null;
  const nextId = attempt?.accepted === 'hint' ? transfer(data, skill, id, language) : null;
  const hint = language === 'cpp' ? cppHints[id] : null;
  const prompt = language === 'cpp' ? ({
    '008': 'С какого индекса начать обратный обход? Каким должно быть условие, чтобы включить нулевой индекс?',
    '012': 'Как обозначить границы всего вектора при сортировке?',
  })[id] ?? defaultPrompt : defaultPrompt;
  return { lesson, bridge, prompt, hint, attempt, next: taskById.get(nextId) };
}

export function coachingPlan(data, now = Date.now()) {
  const coach = data.coach;
  const diagnostic = diagnosticStatus(coach);
  const reviews = reviewQueue(coach, now);
  const steps = [];
  const add = step => { if (step && !steps.some(other => other.path === step.path)) steps.push(step); };
  if (reviews.count) add({ kind: 'review', title: reviews.next.title, language: reviews.next.language, reason: `Пора вспомнить без конспекта. Тем к повторению: ${reviews.count}.`, path: 'training/review' });

  const attempts = ['python', 'cpp'].flatMap(language => Object.entries(attemptsFor(coach, language)).map(([id, attempt]) => [id, attempt, language])).sort(([, a], [, b]) => b.at - a.at);
  const independent = new Map();
  for (const [id, attempt, language] of attempts) {
    const skill = skillFor(id, language);
    if (lessonById.get(skill)?.language === language && attempt.accepted === 'own' && !independent.has(skill)) independent.set(skill, attempt.at);
  }
  for (const [id, attempt, language] of attempts) {
    if (!attempt.misses || solvedIn(data, id, language)) continue;
    const { lesson, bridge } = taskSupport(data, id, language);
    const taskTitle = taskById.get(id).title;
    add(data.lessons[lesson.id] >= attempt.at && !bridge
      ? forTask(id, 'practice', 'Разбор уже пройден. Вернись к задаче и проверь решение на новом крайнем случае.', language)
      : attempt.misses >= 2
      ? bridge ? forTask(bridge.id, 'fix', `Задача «${taskTitle}» пока не проходит. Отработай один шаг на более простой задаче.`, language)
        : forLesson(lesson.id, 'fix', `После нескольких неудачных проверок «${taskTitle}» вернись к разбору приёма.`)
      : forTask(id, 'fix', 'Предыдущая проверка не прошла. Проверь крайний случай или открой вопрос-наводку.', language));
    break;
  }

  const weak = lessons.find(({ id, quiz }) => {
    if (coach.review[id]?.practiced) return coach.review[id].level === 0;
    if (independent.has(id)) return false;
    const first = coach.checks[id];
    const result = diagnostic.results.find(item => item.id === id);
    return Number.isInteger(first) ? first !== quiz.answer : result && !result.correct;
  });
  if (weak) {
    const target = data.lessons[weak.id] && transfer(data, weak.id);
    add(target ? forTask(target, 'fix', 'В этой теме был неверный ответ. Урок уже прочитан: проверь приём на задаче.', weak.language)
      : forLesson(weak.id, 'fix', 'В ответе по этой теме была ошибка. Разбери пример, затем попробуй задачу.'));
  }

  if (diagnostic.next && (diagnostic.results.length > 0 || attempts.length === 0 && Object.keys(coach.checks).length === 0)) {
    add({ kind: 'diagnostic', title: 'Входная диагностика', language: 'python', reason: 'Семь коротких вопросов помогут выбрать старт. Это не оценка уровня и не условие доступа.', path: 'training/diagnostic' });
  }

  for (const [id, attempt, language] of attempts) {
    if (attempt.accepted !== 'hint') continue;
    const { next, lesson } = taskSupport(data, id, language);
    if (next) {
      add(forTask(next.id, 'practice', `Задача «${taskById.get(id).title}» принята после подсказки. Проверь этот приём без подсказки на новой задаче.`, language));
      break;
    }
    if (lesson.language === language && !coach.review[lesson.id] && !independent.has(lesson.id)) {
      add(forLesson(lesson.id, 'learn', 'Решение принято после подсказки. Ответь на вопрос в уроке, чтобы запланировать повтор по памяти.'));
      break;
    }
  }

  const lastWorkedOn = id => Math.max(data.lessons[id] || 0, independent.get(id) || 0);
  const practiced = lessons.filter(({ id, quiz }) => lastWorkedOn(id) || coach.checks[id] === quiz.answer)
    .sort((a, b) => lastWorkedOn(b.id) - lastWorkedOn(a.id));
  if (!diagnostic.next) {
    for (const result of [...diagnostic.results].reverse()) {
      if (result.correct && !practiced.some(lesson => lesson.id === result.id)) practiced.push(lessonById.get(result.id));
    }
  }
  for (const lesson of practiced) {
    const task = skillPractice(lesson.id).find(id => !solvedIn(data, id, lesson.language) && !attemptsFor(coach, lesson.language)[id]?.misses);
    if (!task) continue;
    if (!steps.some(step => step.path === taskPath(task, lesson.language))) {
      add(forTask(task, 'practice', 'Примени знакомый приём в коде: просмотр урока или верный ответ ещё не заменяет решение задачи.', lesson.language));
      break;
    }
  }

  const unread = lessons.find(({ id, language }) => language === (practiced[0]?.language ?? 'python') && !data.lessons[id] && !independent.has(id));
  if (unread) add(forLesson(unread.id, 'learn', 'Следующий непройденный урок по порядку. Можно начать и без диагностики.'));
  return steps.slice(0, 3);
}
