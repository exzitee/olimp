import { icon } from './icons.js';
import { orbit } from './orbit.js';
import { levels, tasks, topics } from './tasks.js';
import { lessons, modules } from './lessons.js';
import { codeforcesLevel, filterTasks, levelTabs, searchTask } from './catalog.js';
import { taskSolvedAt, taskSupport } from './coach.js';
import { edgeCases } from './course/checks.js';
import { languageNames, taskPath, editorPath } from './languages.js';
import { archiveProblems, contests, coverage, sourcesChecked } from './olympiads.js';
import { materialsFor, readingGroups, resourcesChecked } from './resources.js';

export const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
export const inlineCode = text => text.split('`').map((part, index) => index % 2 ? `<code>${escape(part)}</code>` : escape(part)).join('');
const num = value => new Intl.NumberFormat('ru-RU').format(value);
const href = (route = '') => `#/${route}`;
const link = (route, text, symbol = 'arrow', style = 'text-link') => `<a class="${style}" href="${href(route)}"><span>${text}</span>${icon(symbol, 17)}</a>`;
const ext = (url, text, cls = 'text-link') => `<a class="${cls}" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(text)} ${icon('external', 16)}</a>`;
const heading = (title, subtitle, extra = '') => `<div class="page-heading"><div><h1>${title}</h1><p>${subtitle}</p></div>${extra}</div>`;
const empty = (title, text, glyph = 'search') => `<div class="empty"><span>${icon(glyph, 23)}</span><h3>${title}</h3><p>${text}</p></div>`;
const progressBar = (done, total) => `<div class="progress-bar" role="progressbar" aria-label="Прогресс" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}"><span style="width:${done / total * 100}%"></span></div>`;
const badge = (difficulty, text = levels[difficulty]) => `<span class="difficulty level-${difficulty}"><i></i>${escape(text)}</span>`;
const navItems = [
  ['', 'Обзор', 'overview'], ['olympiads', 'Олимпиады', 'flag'], ['training', 'Умный маршрут', 'compass'], ['learn', 'Обучение', 'book'], ['tasks', 'Задачи', 'code'], ['editor', 'Редактор', 'terminal'], ['progress', 'Прогресс', 'chart'],
];
const resourceNav = ['resources', 'Материалы', 'file'];

const firstStart = () => `<aside class="source-note">${icon('flag', 21)}<div><strong>Никогда не участвовал?</strong><p>Узнай, что сдают на олимпиаде, где найти даты и какую архивную задачу взять первой.</p></div>${link('olympiads', 'Гид по олимпиадам')}</aside>`;

const pythonModules = modules.filter(module => module.language !== 'cpp');
const languageNav = (label, items, current) => `<nav class="language-nav" aria-label="${label}">${items.map(([id, text, path]) => `<a href="${href(path)}" ${id === current ? 'aria-current="page"' : ''}>${text}</a>`).join('')}</nav>`;
const solvedTasks = data => tasks.flatMap(({ id, title }) => {
  const python = taskSolvedAt(data, id, 'python');
  const cpp = taskSolvedAt(data, id, 'cpp');
  if (!python && !cpp) return [];
  const language = python && (!cpp || python <= cpp) ? 'python' : 'cpp';
  return [{ id, title, path: taskPath(id, language), date: language === 'python' ? python : cpp }];
});
const solvedMap = data => Object.fromEntries(solvedTasks(data).map(task => [task.id, task.date]));

export function sidebar(section, data) {
  const done = solvedTasks(data).length;
  const navLink = ([route, label, glyph]) => `<a href="${href(route)}" ${section === route ? 'aria-current="page"' : ''}>${icon(glyph, 20)}<span>${label}</span>${section === route ? '<i></i>' : ''}</a>`;
  return `<a class="brand" href="#/" aria-label="Olimp — обзор"><img src="${import.meta.env.BASE_URL}olimp.svg" width="42" height="42" alt=""><div><strong>olimp<span>.</span></strong><small>Тренажёр по информатике</small></div></a>
    <div class="sidebar-main"><p class="nav-caption">Рабочая область</p><nav aria-label="Основная навигация">${navItems.map(navLink).join('')}</nav>
    <p class="nav-caption nav-resources">Ресурсы</p><nav aria-label="Учебные ресурсы">${navLink(resourceNav)}</nav></div>
    <div class="sidebar-bottom"><a class="rail-progress" href="#/progress"><div class="rail-icon">${icon('flag', 18)}</div><div class="rail-count"><strong>Мой прогресс</strong><small>${done} / ${tasks.length} задач</small></div>${icon('chevron', 15)}${progressBar(done, tasks.length)}</a><div class="local-status"><i></i> Локальный режим</div></div>`;
}

export function toolbar(section, detail) {
  const [route, title] = [...navItems, resourceNav].find(item => item[0] === section) || navItems[0];
  return `<button class="icon-button menu-toggle" data-action="menu" aria-label="Меню" aria-controls="sidebar" aria-expanded="false">${icon('menu')}</button><div class="trail">${icon('compass', 18)}<span class="trail-root">Пространство</span><span class="trail-slash">/</span>${detail ? `<a href="${href(route)}">${title}</a><span class="trail-slash">/</span><strong>${escape(detail)}</strong>` : `<strong>${title}</strong>`}</div><button class="top-search" data-action="search" aria-label="Найти задачу" aria-keyshortcuts="Control+k Meta+k" type="button">${icon('search', 17)}<span>Найти задачу</span><kbd>Ctrl K</kbd></button>`;
}

function moduleCard(module, index, data) {
  const items = lessons.filter(lesson => lesson.module === module.id);
  const done = items.filter(lesson => data.lessons[lesson.id]).length;
  return `<a class="module-card tone-${module.tone}" href="${href(`learn/${module.id}`)}"><div class="module-top"><span class="module-icon">${icon(module.icon, 22)}</span><span class="module-step">Модуль 0${index + 1}</span><span class="module-arrow">${icon('external', 19)}</span></div><h3>${module.title}</h3><p>${module.summary}</p><div class="module-foot">${progressBar(done, items.length)}<span>${done} / ${items.length} уроков</span></div></a>`;
}

export function taskTable(items, solved, external = false) {
  const rows = items.map(task => {
    const mark = solved[task.id];
    const destination = external ? `https://codeforces.com/problemset/problem/${task.id.match(/^\d+/)?.[0]}/${task.id.replace(/^\d+/, '')}?locale=ru` : href(`task/${task.id}`);
    return `<tr><td class="task-id">${escape(task.id)}</td><td class="task-name"><a href="${escape(destination)}" ${external ? 'target="_blank" rel="noopener noreferrer"' : ''}>${escape(task.title)}</a></td><td class="task-topic">${escape(external ? task.tags.slice(0, 2).join(', ') || '—' : task.topic)}</td><td>${external ? badge(codeforcesLevel(task.rating), task.rating) : badge(task.difficulty)}</td><td class="task-end"><a href="${escape(destination)}" ${external ? 'target="_blank" rel="noopener noreferrer"' : ''} tabindex="-1" aria-label="${mark && !external ? 'Решена: ' : 'Открыть: '}${escape(task.title)}" class="${mark && !external ? 'solved' : ''}">${icon(external ? 'external' : mark ? 'circleCheck' : 'chevron', 18)}</a></td></tr>`;
  });
  return `<div class="table-frame"><table class="task-table"><thead><tr><th scope="col">#</th><th scope="col">Задача</th><th scope="col" class="task-topic">Тема</th><th scope="col">${external ? 'Рейтинг' : 'Сложность'}</th><th scope="col"><span class="sr-only">Открыть</span></th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}

export function dashboard(data) {
  const next = lessons.find(lesson => lesson.language === 'python' && !data.lessons[lesson.id]);
  const hasLessons = lessons.some(lesson => lesson.language === 'python' && data.lessons[lesson.id]);
  const featured = ['001', '009', '019', '031'].map(id => tasks.find(task => task.id === id));
  return `<section class="hero" aria-labelledby="hero-title">${orbit}<div class="hero-content"><div class="hero-tag">${icon('star', 15)} Python и C++</div><h1 id="hero-title">Твоя траектория<br>в олимпиадах</h1><p>Изучай языки, осваивай алгоритмы и решай задачи. От первой программы до сложных графов.</p><div class="hero-actions">${link(next ? `lesson/${next.id}` : 'learn', next ? hasLessons ? 'Продолжить Python' : 'Начать Python' : 'Повторить Python', 'arrow', 'button primary')}${link('learn/cpp', 'Изучать C++', 'code', 'button secondary')}</div></div></section>
    ${firstStart()}
    <section class="dash-section" aria-labelledby="route-title"><div class="section-heading"><div><h2 id="route-title">Учебный маршрут Python</h2><p>От первой программы до самостоятельного решения олимпиадных задач.</p></div>${link('learn', 'Все уроки')}</div><div class="module-grid python-grid">${pythonModules.map((module, i) => moduleCard(module, i, data)).join('')}</div></section>
    <section class="dash-section practice-section" aria-labelledby="practice-title"><div class="section-heading"><div><h2 id="practice-title">Практикум</h2><p>Попробуй задачи разной сложности.</p></div>${link('tasks', 'Все задачи')}</div>${taskTable(featured, solvedMap(data))}</section>`;
}

export function olympiadView() {
  return `<section class="olymp-intro tone-lilac" aria-labelledby="olymp-title"><div><span class="hero-tag">${icon('flag', 15)} Гид участника</span><h1 id="olymp-title">Первая олимпиада</h1><p>Как устроен тур по программированию, где смотреть расписание и с каких задач прошлых лет начать. Опыт участия не нужен.</p><div class="olymp-links">${link('lesson/io', 'Старт на Python', 'arrow', 'button primary')}${link('lesson/cpp-io', 'Старт на C++', 'code', 'button secondary')}</div></div><aside class="olymp-first"><span>ТВОЯ ПЕРВАЯ ПРОВЕРКА</span><p>В задаче «Сумма двух чисел» дан ввод <code>3 5</code>. Программа должна вывести <code>8</code>, без слов «Ответ:».</p><p><strong>Запустить</strong> — проверить свой ввод. <strong>Проверить решение</strong> — отправить код на набор локальных тестов.</p><div class="olymp-links">${link('task/001', 'Задача на Python')}${link('task/001/cpp', 'На C++', 'code')}</div></aside></section>
    <nav class="olymp-links olymp-jumps" aria-label="В этом гиде">${[['format', 'Как проходит тур'], ['dates', 'Календарь'], ['archive', 'Задачи из архивов'], ['coverage', 'Что покрывает курс']].map(([id, text]) => `<button class="button secondary" type="button" data-action="olymp-jump" data-section="olymp-${id}">${text}</button>`).join('')}${link('resources', 'Что читать', 'file', 'button secondary')}</nav>
    <section class="dash-section" aria-labelledby="olymp-format"><div class="section-heading"><div><h2 id="olymp-format" tabindex="-1">Как проходит тур</h2><p>За ограниченное время надо решить несколько задач. Сколько их будет, сколько длится тур и какие языки разрешены — написано в правилах конкретной олимпиады.</p></div></div><ol class="olymp-steps">
      <li><strong>До старта</strong><p>Проверь класс, профиль «Программирование» или «Информатика», регистрацию, допуск, место или ссылку, время и часовой пояс. Для дистанционного тура проверь вход и технику заранее.</p></li>
      <li><strong>Прочитай условие</strong><p>Быстро просмотри задачи и начни с той, где видишь решение. Вход — что получает программа, выход — что нужно напечатать. Ограничения — допустимые значения, время и память. Разбери пример вручную: он показывает формат, но не гарантирует правильность решения.</p></li>
      <li><strong>Уточни, что сдавать</strong><p>В задаче на код проверяющая система запускает программу на нескольких входах. В задаче на ответ сдаёшь число, строку или файл, не код. Если есть подзадачи, за решение для части входов иногда начисляют баллы; смотри систему оценки.</p></li>
      <li><strong>Прочитай вердикт</strong><p>Принято (AC) — тесты пройдены; неверный ответ (WA) — проверь условие и границы; ошибка выполнения (RE) — проверь ввод и индексы; превышение времени (TL/TLE) — оцени скорость; ошибка компиляции (CE) — начни с первого сообщения компилятора. Обозначения зависят от системы. После тура разбери одну нерешённую задачу и попробуй написать код заново.</p></li>
    </ol></section>
    <section class="dash-section" aria-labelledby="olymp-dates"><div class="section-heading"><div><h2 id="olymp-dates" tabindex="-1">Календарь и участие</h2><p>Примеры для России и открытой онлайн-практики. Источники сверены ${sourcesChecked}. Перед регистрацией проверь актуальное сообщение организатора.</p></div></div><div class="olymp-contests">${contests.map(({ title, kind, tone, format, dates, links }) => `<article class="olymp-card tone-${tone}"><div class="olymp-kicker">${escape(kind)}</div><h3>${escape(title)}</h3><p>${escape(format)}</p><dl class="olymp-dates">${dates.map(([label, date]) => `<div><dt>${escape(label)}</dt><dd>${escape(date)}</dd></div>`).join('')}</dl><div class="olymp-links">${links.map(([label, url]) => ext(url, label)).join('')}</div></article>`).join('')}</div></section>
    <section class="dash-section" aria-labelledby="olymp-archive"><div class="section-heading"><div><h2 id="olymp-archive" tabindex="-1">Задачи из настоящих туров</h2><p>Начни с одной. Условия и материалы открываются в архивах организаторов; Olimp не проверяет эти задачи и не добавляет их в локальный прогресс.</p></div></div><div class="olymp-archive">${archiveProblems.map(({ title, number, classes, event, season, place, format, idea, python, cpp, statement, archive }) => `<article class="olymp-card olymp-problem tone-mint"><span class="olymp-bib" aria-hidden="true">${escape(number)}</span><div><div class="olymp-kicker">${escape(event)} · ${escape(season)} · ${escape(classes.replace('-', '–'))} кл.</div><h3>${escape(title)}</h3><p class="olymp-problem-meta">Задача ${escape(number)} · ${escape(place)} · ${escape(format)}</p><details><summary>С чего начать</summary><p>${escape(idea)}</p></details><div class="olymp-links">${ext(statement, 'Условие (PDF)')}${ext(archive, 'Архив и разборы')}${link(`lesson/${python}`, 'Урок Python', 'book')}${link(`lesson/${cpp}`, 'Урок C++', 'book')}</div></div></article>`).join('')}</div></section>
    <section class="dash-section" aria-labelledby="olymp-coverage"><div class="section-heading"><div><h2 id="olymp-coverage" tabindex="-1">Что покрывает курс</h2><p>Выбери один язык для старта. Проверять себя лучше задачей без подсказок, а не количеством отмеченных уроков.</p></div></div><div class="olymp-coverage">${coverage.map(([title, text]) => `<article class="olymp-card"><h3>${escape(title)}</h3><p>${escape(text)}</p></article>`).join('')}</div><div class="olymp-links olymp-jumps">${link('learn/advanced', 'Олимпиадные методы на Python', 'book')}${link('learn/cpp-advanced', 'Олимпиадные методы на C++', 'book')}</div></section>`;
}

function readingItem({ title, source, kind, language, access, reading, extra, advice, practice }) {
  const task = tasks.find(item => item.id === Object.values(practice)[0][1]);
  return `<article class="reading-row"><div class="reading-source"><h3>${escape(title)}</h3><p>${escape(source)}</p><ul class="reading-meta" aria-label="Формат, язык и доступ">${[kind, language, access].map(label => `<li>${escape(label)}</li>`).join('')}</ul></div>
    <div class="reading-detail"><div class="reading-links">${ext(reading[1], reading[0])}${extra ? ext(extra[1], extra[0]) : ''}</div><p>${inlineCode(advice)}</p>
    <div class="reading-practice"><p><span class="task-id">#${task.id}</span> ${escape(task.title)}</p><div class="reading-links">${Object.entries(practice).map(([lang, [lessonId, taskId]]) => `<div class="reading-track" role="group" aria-label="${languageNames[lang]}"><strong aria-hidden="true">${languageNames[lang]}</strong>${link(`lesson/${lessonId}`, `Урок<span class="sr-only"> · ${languageNames[lang]}</span>`, 'book')}${link(taskPath(taskId, lang), `Решить<span class="sr-only"> #${taskId} · ${languageNames[lang]}</span>`, 'code')}</div>`).join('')}</div></div></div></article>`;
}

export function resourcesView() {
  const labels = ['Первые программы', 'Алгоритмы', 'Углубление'];
  return `<header class="reading-intro"><div><h1>Что читать для олимпиад</h1><p>Книги, учебники и статьи с конкретной точкой входа. Выбери материал под свой вопрос и сразу проверь идею на задаче.</p></div>
    <aside class="reading-method" aria-labelledby="reading-method"><h2 id="reading-method">Как читать с пользой</h2><ol><li>Разбери один пример вручную, не заглядывая в код.</li><li>Закрой материал. Объясни идею своими словами и напиши решение с нуля.</li><li>Придумай свой крайний случай. На следующий день попробуй восстановить идею без конспекта.</li></ol></aside></header>
    <nav class="reading-jumps" aria-label="Подборки по уровню">${readingGroups.map(({ id }, i) => `<button class="button secondary" type="button" data-action="reading-jump" data-section="reading-${id}">${labels[i]}</button>`).join('')}</nav>
    ${readingGroups.map(({ id, title, intro, tone, items }) => `<section class="reading-group tone-${tone}" aria-labelledby="reading-${id}"><div class="reading-group-head"><h2 id="reading-${id}" tabindex="-1">${escape(title)}</h2><p>${escape(intro)}</p></div>${items.map(readingItem).join('')}</section>`).join('')}
    <p class="reading-footer">Ссылки и оглавления проверены ${resourcesChecked}. Для внешних материалов нужен интернет; внешние попытки не входят в прогресс Olimp.</p>`;
}

export function learning(data, moduleId) {
  const selected = modules.find(module => module.id === moduleId);
  const cppTrack = moduleId === 'cpp' || selected?.language === 'cpp';
  const language = cppTrack ? 'cpp' : 'python';
  const trackModules = cppTrack ? modules.filter(module => module.language === 'cpp') : pythonModules;
  const tracks = languageNav('Язык курса', [['python', 'Python', 'learn'], ['cpp', 'C++', 'learn/cpp']], language);
  const count = lessons.filter(lesson => lesson.language === language).length;
  return `${heading(cppTrack ? 'Олимпиадный C++' : 'Учебный маршрут Python', `Теория, запускаемые примеры и задачи. Уроков: ${count}.`, cppTrack ? link('editor/cpp', 'Открыть редактор C++', 'terminal') : link('training', 'Умный маршрут'))}${tracks}${firstStart()}<div class="module-grid learning-grid ${cppTrack ? '' : 'python-grid'}">${trackModules.map((module, i) => moduleCard(module, i, data)).join('')}</div>
    <div class="lesson-groups">${(selected ? [selected] : trackModules).map(module => {
      const items = lessons.filter(lesson => lesson.module === module.id);
      const completed = items.filter(lesson => data.lessons[lesson.id]).length;
      const approach = module.id.endsWith('advanced') ? '<p class="module-approach">Начни с решета или выбери знакомую тему. В каждом уроке указано, что стоит повторить. После разбора закрой пример и реши задачу с пустого редактора.</p>' : '';
      return `<section class="lesson-group" aria-label="${module.title}"><div class="lesson-group-head tone-${module.tone}"><div class="module-icon">${icon(module.icon, 21)}</div><div><h2>${module.title}</h2><p>${completed} из ${items.length} уроков пройдено</p></div>${selected ? link(cppTrack ? 'learn/cpp' : 'learn', 'Все модули') : ''}</div>${approach}<div class="lesson-list">${items.map((lesson, index) => `<a href="${href(`lesson/${lesson.id}`)}"><span class="lesson-index ${data.lessons[lesson.id] ? 'solved' : ''}">${data.lessons[lesson.id] ? icon('circleCheck', 21) : String(index + 1).padStart(2, '0')}</span><strong>${lesson.title}</strong><span class="lesson-time">${icon('clock', 16)} ${lesson.time} мин</span>${icon('chevron', 17)}</a>`).join('')}</div></section>`;
    }).join('')}</div><aside class="source-note">${icon('file', 21)}<div><strong>Хочешь второе объяснение?</strong><p>Книги, учебники и статьи: что именно читать и какую задачу взять после.</p></div>${link('resources', 'Что читать')}</aside>`;
}

export function lessonView(lesson, data) {
  const module = modules.find(item => item.id === lesson.module);
  const track = lessons.filter(item => item.language === lesson.language);
  const index = track.indexOf(lesson);
  const prev = track[index - 1];
  const next = track[index + 1];
  const moduleLessons = lessons.filter(item => item.module === module.id);
  const completed = Boolean(data.lessons[lesson.id]);
  const { example, quiz } = lesson;
  const prerequisites = lesson.prerequisites?.map(id => lessons.find(item => item.id === id)) ?? [];
  const sources = materialsFor(lesson);
  const links = [['theory', 'Теория'], ['example', 'Разбор примера'], ['quiz', 'Самопроверка'], ['practice', 'Практика'], ...(sources.length ? [['reading', 'Что почитать']] : [])];
  return `<a class="back-link" href="#/learn/${module.id}">${icon('left', 16)} ${module.title}</a>
    <div class="lesson-layout tone-${module.tone}"><nav class="lesson-outline" aria-label="В этом уроке"><strong>В этом уроке</strong>${links.map(([id, title]) => `<button type="button" data-action="lesson-jump" data-section="lesson-${id}">${title}</button>`).join('')}</nav><article class="lesson-article">
      <header class="lesson-header"><div class="lesson-meta"><span class="lesson-kicker">Урок ${moduleLessons.indexOf(lesson) + 1} из ${moduleLessons.length}</span><span class="lesson-time">${icon('clock', 16)} ${lesson.time} мин</span><span id="lesson-done" class="lesson-time solved" ${completed ? '' : 'hidden'}>${icon('circleCheck', 16)} Урок пройден</span></div><h1>${escape(lesson.title)}</h1><p class="lesson-intro">${inlineCode(lesson.intro)}</p>${prerequisites.length ? `<div class="olymp-links lesson-prerequisites"><strong>Что повторить:</strong>${prerequisites.map(item => link(`lesson/${item.id}`, escape(item.title), 'book')).join('')}</div>` : ''}</header>
      <section class="lesson-chapter lesson-theory" aria-labelledby="lesson-theory"><h2 id="lesson-theory" tabindex="-1">Теория</h2>${lesson.blocks.map(([title, text]) => `<div class="theory-point"><h3>${escape(title)}</h3><p>${inlineCode(text)}</p></div>`).join('')}</section>
      <section class="lesson-chapter" aria-labelledby="lesson-example"><h2 id="lesson-example" tabindex="-1">Разбор примера</h2><h3>${escape(example.title)}</h3>
        <div class="code-example"><div class="code-caption"><span>${icon('terminal', 17)} ${languageNames[lesson.language]}</span><div class="example-tools">${link(editorPath(lesson.language, lesson.id), 'Открыть в редакторе', 'code', 'button secondary')}<button class="button secondary" data-action="run-example">${icon('play', 15)} Запустить пример</button></div></div><pre tabindex="0" aria-label="Код примера"><code>${escape(example.code)}</code></pre></div>
        <div class="examples lesson-examples"><div><span>Ввод</span><pre>${escape(example.stdin || 'Не требуется')}</pre></div><div><span>Ожидаемый вывод</span><pre>${escape(example.stdout)}</pre></div></div><div id="lesson-result" class="run-result lesson-result" aria-live="polite"></div>
        <h3 class="trace-title">По шагам</h3><ol class="lesson-trace">${example.steps.map(step => `<li>${inlineCode(step)}</li>`).join('')}</ol>
        <aside class="tip lesson-pitfall">${icon('idea', 21)}<div><strong>Типичная ошибка</strong><p>${inlineCode(lesson.pitfall)}</p></div></aside>
      </section>
      <section class="lesson-chapter lesson-quiz" aria-labelledby="lesson-quiz"><h2 id="lesson-quiz" tabindex="-1">Самопроверка</h2>
        <p class="lesson-quiz-note" id="lesson-quiz-note">Первый ответ помогает подобрать повторение. Проверять себя можно сколько угодно раз.</p><form data-lesson-quiz><fieldset aria-describedby="lesson-quiz-note"><legend>${inlineCode(quiz.question)}</legend>${quiz.choices.map(([choice], index) => `<label class="quiz-choice"><input type="radio" name="answer" value="${index}" required><span>${inlineCode(choice)}</span></label>`).join('')}</fieldset><button class="button secondary" type="submit">Проверить ответ</button><div class="quiz-feedback" role="status"></div></form>
      </section>
      <section class="lesson-chapter" aria-labelledby="lesson-practice"><h2 id="lesson-practice" tabindex="-1">Практика</h2>
        <div class="lesson-practice">${lesson.practice.map(([id, prompt]) => {
          const task = tasks.find(item => item.id === id);
          return `<a href="${href(taskPath(id, lesson.language))}"><span class="task-id">#${id}</span><div><strong>${escape(task.title)}</strong><p>${inlineCode(prompt)}</p></div>${badge(task.difficulty)}${icon('chevron', 16)}</a>`;
        }).join('')}</div>
        <div class="lesson-actions"><button class="button ${completed ? 'secondary' : 'primary'}" data-action="complete-lesson" ${completed ? 'aria-disabled="true"' : ''}>${icon('check', 18)} ${completed ? 'Урок пройден' : 'Отметить как пройденный'}</button></div>
      </section>
      ${sources.length ? `<section class="lesson-chapter reading-in-lesson" aria-labelledby="lesson-reading"><h2 id="lesson-reading" tabindex="-1">Что почитать</h2>${sources.map(({ reading, source, language, advice }) => `<div><p class="reading-credit">${escape(source)} (${escape(language.toLowerCase())})</p>${ext(reading[1], reading[0])}<p>${inlineCode(advice)}</p></div>`).join('')}${link('resources', 'Все материалы', 'file')}</section>` : ''}
    </article></div>
    <nav class="lesson-pagination" aria-label="Соседние уроки">${[prev, next].map((item, i) => item ? `<a class="${i ? 'lesson-next' : ''}" href="${href(`lesson/${item.id}`)}">${icon(i ? 'arrow' : 'left', 18)}<span><small>${i ? 'Следующий урок' : 'Предыдущий урок'}</small><strong>${escape(item.title)}</strong></span></a>` : '').join('')}</nav>`;
}

export function lessonFeedback(quiz, choice) {
  const correct = choice === quiz.answer;
  return `<strong class="${correct ? 'solved' : 'failed'}">${icon(correct ? 'circleCheck' : 'idea', 18)} ${correct ? 'Верно' : 'Пока нет'}</strong><p>${inlineCode(quiz.choices[choice][1])}</p>`;
}

const options = (values, current) => values.map(([value, label]) => `<option value="${escape(value)}" ${value === current ? 'selected' : ''}>${escape(label)}</option>`).join('');
const select = (name, label, values, current) => `<label class="select-filter"><span class="sr-only">${label}</span><select data-filter="${name}">${options(values, current)}</select>${icon('down', 15)}</label>`;

export function catalogView(ui) {
  const { source, filters, external } = ui;
  const useExternal = source === 'codeforces';
  const filterTopics = useExternal && Array.isArray(external) ? [...new Set(external.flatMap(task => task.tags))].sort() : useExternal ? [] : topics;
  return `${heading('Каталог задач', 'Выбери тему и сложность. Решай в своём темпе.')}<div class="catalog-tabs" aria-label="Источник задач"><button data-source="local" aria-pressed="${!useExternal}">${icon('terminal', 19)} Локальные <small>${tasks.length}</small></button><button data-source="codeforces" aria-pressed="${useExternal}">${icon('globe', 19)} Codeforces ${Array.isArray(external) ? `<small>${num(external.length)}</small>` : ''}</button></div>
    <div class="catalog-info">${useExternal ? 'Условия, редактор и проверка — на Codeforces. Уровни рейтинга: 800–1200, 1300–1900, от 2000.' : 'Локальные задачи написаны для тренировки.'} ${link('olympiads', 'Задачи из официальных туров', 'flag')}</div>
    <div class="filters"><label class="filter-search">${icon('search', 18)}<span class="sr-only">Поиск по каталогу</span><input type="search" data-filter="search" value="${escape(filters.search)}" placeholder="Название или номер задачи"></label>${select('difficulty', 'Сложность', levelTabs.map((label, i) => [i ? String(i - 1) : '', label]), filters.difficulty)}${select('topic', 'Тема', [['', 'Все темы'], ...filterTopics.map(topic => [topic, topic])], filters.topic)}${useExternal ? '' : select('status', 'Статус', [['', 'Любой статус'], ['solved', 'Решённые'], ['todo', 'Не решённые']], filters.status)}</div>
    <div id="catalog-results"></div>`;
}

export function catalogResults(ui, data) {
  const { source, filters, external } = ui;
  const useExternal = source === 'codeforces';
  if (useExternal && !Array.isArray(external)) return external === 'error'
    ? `${empty('Нет локального снимка Codeforces', 'Создай его командой npm run import:codeforces и повтори загрузку.', 'globe')}<button class="button secondary" data-action="retry-import">Повторить загрузку</button>`
    : '<p class="catalog-info" role="status">Загружаем каталог Codeforces…</p>';
  const solved = useExternal ? {} : solvedMap(data);
  const all = filterTasks(useExternal ? external : tasks, filters, solved);
  const size = 12;
  const pages = Math.max(1, Math.ceil(all.length / size));
  ui.page = Math.min(ui.page, pages);
  const page = ui.page;
  return `<div class="catalog-meta"><span aria-live="polite">Найдено: ${num(all.length)}</span>${select('order', 'Порядок сортировки', [['asc', 'Сначала простые'], ['desc', 'Сначала сложные']], filters.order)}</div>
    ${all.length ? taskTable(all.slice((page - 1) * size, page * size), solved, useExternal) : empty('Задачи не найдены', 'Измени запрос или сбрось фильтры.') + '<button class="button secondary reset-button" data-action="reset-filters">Сбросить фильтры</button>'}
    ${pages > 1 ? `<div class="pagination"><button class="button secondary" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>${icon('left', 16)} Назад</button><span>Страница ${num(page)} из ${num(pages)}</span><button class="button secondary" data-page="${page + 1}" ${page >= pages ? 'disabled' : ''}>Вперёд ${icon('arrow', 16)}</button></div>` : ''}`;
}

export function searchResults(query, data) {
  const results = tasks.filter(task => searchTask(task, query)).slice(0, 7);
  const solved = solvedMap(data);
  return results.length ? results.map(task => `<a class="search-result" href="${href(`task/${task.id}`)}"><span class="task-id">${task.id}</span><strong>${task.title}</strong>${solved[task.id] ? `<span class="solved">${icon('circleCheck', 18)}</span>` : badge(task.difficulty)}</a>`).join('') : empty('Ничего не найдено', 'Попробуй поискать по теме или номеру задачи.');
}

const helpLinks = ({ lesson, bridge }, language) => `<div class="task-help-links">${link(`lesson/${lesson.id}`, `${lesson.language === language ? 'Урок' : 'Разбор на Python'}: ${escape(lesson.title)}`, 'book')}${bridge ? link(taskPath(bridge.id, language), `Проще: ${escape(bridge.title)}`) : ''}</div>`;

function edgeTest(task) {
  const example = edgeCases[task.id];
  if (!example) return '';
  return `<details class="hint edge-test"><summary>${icon('flag', 19)} Крайний случай для проверки ${icon('down', 16)}</summary><p>${inlineCode(example.prompt)} Попробуй предсказать вывод.</p><pre>${escape(example.stdin)}</pre><button class="button secondary" type="button" data-action="load-edge-case">Подставить во ввод</button><details class="edge-test-answer"><summary>Сверить ожидаемый вывод</summary><pre>${escape(example.stdout)}</pre></details></details>`;
}

export function taskLearningNote(task, data, language) {
  const support = taskSupport(data, task.id, language);
  const { attempt, next } = support;
  if (attempt?.accepted === 'own') return '<p>Решено без открытия подсказки.</p>';
  if (attempt?.accepted === 'hint') return next
    ? `<p>Решение принято после открытия подсказки. Попробуй применить приём на другой задаче уже без подсказки.</p>${link(taskPath(next.id, language), `Закрепить: ${escape(next.title)}`)}`
    : `<p>Решение принято после открытия подсказки.${support.lesson.language === language ? ' Ответь на вопрос в уроке, чтобы запланировать повтор по памяти.' : ''}</p>${helpLinks({ lesson: support.lesson, bridge: null }, language)}`;
  if (!taskSolvedAt(data, task.id, language) && attempt?.misses >= 2) return `<p>Две или больше проверок не прошли. Попробуй сначала отработать отдельный шаг.</p>${helpLinks(support, language)}`;
  return '';
}

function editorPanel({ language, stdin, chooser = '', note = '', judge = false, example = false }) {
  return `<section class="panel editor" aria-labelledby="editor-title"><div class="panel-header">${icon('terminal', 19)}<h2 id="editor-title">Редактор</h2>${chooser || `<span class="language-pill"><i></i> ${languageNames[language]}</span>`}</div><div class="editor-file"><span>${language === 'cpp' ? 'main.cpp' : 'main.py'}</span><small>Запуск: <kbd>Ctrl</kbd> + <kbd>Enter</kbd></small></div><div id="code-editor" class="editor-area"><p class="editor-loading" role="status">Загружаем редактор…</p></div><div class="editor-tools">${example ? '<button class="button secondary reset-example" type="button" data-action="reset-example" disabled>Восстановить пример</button>' : ''}<button class="button secondary" type="button" data-action="stop" hidden>Остановить</button><button class="button ${judge ? 'secondary' : 'primary'}" data-action="run" disabled>${icon('play', 17)} Запустить</button>${judge ? `<button class="button primary" data-action="judge" disabled>${icon('check', 18)} Проверить решение</button>` : ''}</div>
    <div class="console-area"><label for="stdin">Ввод для запуска</label><textarea class="stdin" id="stdin" spellcheck="false" maxlength="100000">\n${escape(stdin)}</textarea><div id="result" aria-live="polite" class="run-result"><span>${icon('terminal', 17)} Результат появится здесь</span></div>${judge ? `<div id="task-learning-note" class="task-learning-note" aria-live="polite">${note}</div>` : ''}</div></section>`;
}

export function editorView({ language, item }) {
  const chooser = item ? '' : languageNav('Язык редактора', [['python', 'Python 3', editorPath('python')], ['cpp', 'C++17', editorPath('cpp')]], language);
  return `${item ? `<a class="back-link" href="#/lesson/${item.id}">${icon('left', 16)} К уроку</a>` : ''}${heading(item ? escape(item.example.title) : 'Редактор кода', item ? 'Меняй код примера и пробуй свои входные данные. Оригинал останется в уроке.' : 'Пиши и запускай свои программы без привязки к задаче.')}
    <div class="standalone-editor">${editorPanel({ language, stdin: item?.example.stdin ?? '', chooser, example: Boolean(item) })}</div>`;
}

export function workspace(task, data, language) {
  const solved = taskSolvedAt(data, task.id, language);
  const example = task.cases[0];
  const support = taskSupport(data, task.id, language);
  const chooser = languageNav('Язык решения', [['python', 'Python 3', taskPath(task.id, 'python')], ['cpp', 'C++17', taskPath(task.id, 'cpp')]], language);
  return `<a class="back-link" href="#/tasks">${icon('left', 16)} Все задачи</a><div class="workspace-title"><div><div class="task-detail-meta"><span class="task-id">#${task.id}</span>${badge(task.difficulty)}<span>${task.topic}</span>${solved ? `<span class="solved" id="solved-marker">${icon('circleCheck', 16)} Решена</span>` : '<span class="solved" id="solved-marker" hidden></span>'}</div><h1>${task.title}</h1></div></div>
    <div class="workspace"><article class="statement panel"><div class="panel-header">${icon('file', 19)}<h2>Условие</h2></div><div class="statement-body"><p>${escape(task.statement)}</p><h3>Входные данные</h3><p>${escape(task.input)}</p><h3>Выходные данные</h3><p>${escape(task.output)}</p><h3>Пример</h3><div class="examples"><div><span>Ввод</span><pre>${escape(example.stdin)}</pre></div><div><span>Вывод</span><pre>${escape(example.stdout)}</pre></div></div>
    <div class="task-help"><h3>Если застрял</h3>${edgeTest(task)}<details class="hint" data-task-hint><summary>${icon('idea', 19)} 1. Вопрос-наводка ${icon('down', 16)}</summary><p>${inlineCode(support.prompt)}</p></details><details class="hint" data-task-hint><summary>${icon('layers', 19)} 2. Подсказка к алгоритму ${icon('down', 16)}</summary><p>${support.hint ? inlineCode(support.hint) : escape(task.hint)}</p></details>${helpLinks(support, language)}</div></div></article>
    ${editorPanel({ language, stdin: example.stdin, judge: true, chooser, note: taskLearningNote(task, data, language) })}</div>`;
}

export function resultView(result) {
  if (result.kind === 'loading') return `<span class="running"><i></i>${result.text || 'Готовим Python…'}</span>`;
  if (result.kind === 'accepted') return `<strong class="solved">${icon('circleCheck', 19)} Решение принято</strong><p>Пройдено тестов: ${result.passed} из ${result.total}.</p>`;
  if (result.kind === 'wrong') return `<strong class="failed">${icon('close', 19)} Неверный ответ на тесте ${result.index}</strong><p>Пройдено тестов: ${result.index - 1} из ${result.total}.</p>${result.index === 1 ? `<div class="examples"><div><span>Ожидалось</span><pre>${escape(result.expected)}</pre></div><div><span>Твой вывод</span><pre>${escape(result.output || 'Пустой вывод')}</pre></div></div>` : '<p>Проверь крайние случаи и формат вывода.</p>'}`;
  if (result.kind === 'output') return `<strong>${icon('terminal', 19)} Вывод программы</strong><pre>${escape(result.output || 'Пустой вывод')}</pre>${result.stderr ? `<p>Диагностика</p><pre>${escape(result.stderr)}</pre>` : ''}`;
  if (result.kind === 'compile-error') return `<strong class="failed">${icon('close', 19)} Ошибка компиляции</strong><pre>${escape(result.message)}</pre>`;
  if (result.kind === 'stopped') return '<span>Запуск остановлен.</span>';
  return `<strong class="failed">${icon('close', 19)} ${result.index ? `Ошибка на тесте ${result.index}` : 'Не удалось выполнить'}</strong><pre>${escape(result.message)}</pre>`;
}

export function progressView(data) {
  const completed = lessons.filter(lesson => data.lessons[lesson.id]);
  const solved = solvedTasks(data);
  const recent = [...solved.map(task => ({ ...task, icon: 'circleCheck' })), ...completed.map(lesson => ({ icon: 'book', path: `lesson/${lesson.id}`, title: lesson.title, date: data.lessons[lesson.id] }))].sort((a, b) => b.date - a.date).slice(0, 10);
  return `${heading('Твой прогресс', 'Здесь сохраняются пройденные уроки и решённые локальные задачи.')}<div class="progress-grid"><section class="stat-panel tone-lilac"><span class="module-icon">${icon('book', 22)}</span><h2>Пройдено уроков</h2><strong>${completed.length}<small> / ${lessons.length}</small></strong>${progressBar(completed.length, lessons.length)}${link('learn', 'К урокам')}</section><section class="stat-panel tone-mint"><span class="module-icon">${icon('code', 22)}</span><h2>Решено задач</h2><strong>${solved.length}<small> / ${tasks.length}</small></strong>${progressBar(solved.length, tasks.length)}${link('tasks', 'К задачам')}</section></div><section class="dash-section"><div class="section-heading"><h2>Недавние достижения</h2></div>${recent.length ? `<div class="lesson-list activity-list">${recent.map(item => `<a href="${href(item.path)}"><span class="lesson-index solved">${icon(item.icon, 19)}</span><strong>${escape(item.title)}</strong><span class="lesson-time">${new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' }).format(item.date)}</span>${icon('chevron', 17)}</a>`).join('')}</div>` : `<div class="panel">${empty('Прогресс появится здесь', 'Отметь первый урок как пройденный или реши задачу.', 'flag')}</div>`}</section>`;
}
