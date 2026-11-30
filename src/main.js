import '@fontsource-variable/manrope';
import '@fontsource/ibm-plex-mono/400.css';
import './styles.css';
import { icon } from './icons.js';
import { lessons, modules } from './lessons.js';
import { tasks } from './tasks.js';
import { runCpp, runPython } from './judge.js';
import { codeLimit, starterCodes } from './languages.js';
import { loadCoach, diagnosticStatus, reviewQueue, recordCheck, recordReview, recordAttempt, recordHint } from './coach.js';
import { trainingView } from './coach-view.js';
import { edgeCases } from './course/checks.js';
import {
  sidebar, toolbar, dashboard, olympiadView, resourcesView, learning, lessonView, lessonFeedback, catalogView, catalogResults, progressView, workspace, editorView, taskLearningNote, resultView, searchResults,
} from './views.js';

const STORAGE_KEY = 'olimp.local.v1';
const newData = () => ({ lessons: {}, solved: {}, drafts: {}, cppDrafts: {}, scratch: {}, exampleDrafts: {}, coach: loadCoach() });
const newFilters = () => ({ search: '', difficulty: '', topic: '', status: '', order: 'asc' });
const data = loadData();
const ui = { source: 'local', filters: newFilters(), external: null, page: 1 };

let route, activeRun, saveTimer, toastTimer, coachResponse, editor;
let previousMenuFocus;

document.querySelector('#app').innerHTML = `<a href="#main" class="skip">К содержимому</a><aside class="sidebar" id="sidebar"></aside><button class="mobile-scrim" hidden aria-label="Закрыть меню" data-action="menu"></button><div class="main-shell"><header class="toolbar" id="toolbar"></header><main class="main" id="main" tabindex="-1"></main></div><div class="toast" id="toast" role="status" hidden></div><dialog class="search-dialog" id="search-dialog" aria-labelledby="search-title"><div class="dialog-heading"><h2 id="search-title">Найти локальную задачу</h2><button class="icon-button" aria-label="Закрыть поиск" data-action="close-search">${icon('close')}</button></div><label class="filter-search">${icon('search', 19)}<span class="sr-only">Запрос</span><input id="quick-search" type="search" placeholder="Название, тема или номер" autocomplete="off"></label><div id="quick-results" class="quick-results"></div><div class="dialog-foot"><a class="text-link" href="#/tasks" data-action="catalog-search">Поиск в каталоге ${icon('arrow', 16)}</a><span><kbd>Esc</kbd> закрыть</span></div></dialog>`;

const main = document.querySelector('#main');
const rail = document.querySelector('#sidebar');
const top = document.querySelector('#toolbar');
const dialog = document.querySelector('#search-dialog');
const searchBox = document.querySelector('#quick-search');
const scrim = document.querySelector('.mobile-scrim');

function loadData() {
  const fresh = newData();
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    for (const key of ['lessons', 'solved', 'drafts', 'cppDrafts', 'scratch', 'exampleDrafts']) {
      if (parsed?.[key] && typeof parsed[key] === 'object' && !Array.isArray(parsed[key])) {
        const ids = key === 'scratch' ? ['python', 'cpp'] : (key === 'lessons' || key === 'exampleDrafts' ? lessons : tasks).map(({ id }) => id);
        for (const id of ids) {
          const value = parsed[key][id];
          if (['lessons', 'solved'].includes(key)) {
            if (Number.isFinite(value) && value > 0 && value <= 8.64e15) fresh[key][id] = value;
          } else if (typeof value === 'string') fresh[key][id] = value.slice(0, codeLimit);
        }
      }
    }
    fresh.coach = loadCoach(parsed?.coach);
  } catch { /* A fresh session also works without browser storage. */ }
  return fresh;
}

function saveData() {
  clearTimeout(saveTimer);
  saveTimer = undefined;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
  catch { notify('Браузер не сохранил данные. Проверь разрешения или свободное место.'); }
}

function notify(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3800);
}

function readRoute() {
  const [page = '', id = '', detail = ''] = location.hash.replace(/^#\/?/, '').split('/');
  if (page === 'lesson') {
    const item = lessons.find(lesson => lesson.id === id);
    return item ? { page, item, language: item.language, section: 'learn', title: item.title } : { page: 'learn', section: 'learn' };
  }
  if (page === 'task') {
    const item = tasks.find(task => task.id === id);
    return item ? { page, item, language: detail === 'cpp' ? 'cpp' : 'python', section: 'tasks', title: `Задача ${item.id}` } : { page: 'tasks', section: 'tasks' };
  }
  if (page === 'editor') {
    const language = id === 'cpp' ? 'cpp' : 'python';
    const item = lessons.find(lesson => lesson.id === detail && lesson.language === language);
    return { page, language, item, section: page, title: item?.title };
  }
  if (page === 'learn') return { page, section: page, id, title: id === 'cpp' ? 'Олимпиадный C++' : modules.find(module => module.id === id)?.title };
  if (page === 'training') return { page, section: page, id, title: { diagnostic: 'Диагностика', review: 'Повторение' }[id] };
  if (['tasks', 'progress', 'olympiads', 'resources'].includes(page)) return { page, section: page };
  return { page: '', section: '' };
}

function toggleMenu(show, restore = true) {
  if (show) previousMenuFocus = document.activeElement;
  rail.classList.toggle('is-open', show);
  top.querySelector('.menu-toggle')?.setAttribute('aria-expanded', String(show));
  scrim.hidden = !show;
  if (show) rail.querySelector('[aria-current="page"]')?.focus();
  else if (restore && previousMenuFocus?.isConnected) previousMenuFocus.focus();
}

async function openEditor() {
  const { page, item, language } = route;
  const target = main.querySelector('#code-editor');
  const drafts = page === 'task' ? (language === 'cpp' ? data.cppDrafts : data.drafts) : item ? data.exampleDrafts : data.scratch;
  const key = item?.id ?? language;
  const code = drafts[key] ?? (page === 'editor' ? item?.example.code : null) ?? starterCodes[language];
  try {
    const { mountEditor } = await import('./editor.js');
    if (!target.isConnected) return;
    target.replaceChildren();
    editor = mountEditor(target, {
      code, language, onRun: () => run('run'), onChange: value => {
        drafts[key] = value;
        clearTimeout(saveTimer);
        saveTimer = setTimeout(saveData, 200);
      },
    });
    main.querySelectorAll('[data-action="run"], [data-action="judge"], [data-action="reset-example"]').forEach(button => { button.disabled = false; });
  } catch {
    if (target.isConnected) target.innerHTML = '<p class="editor-loading" role="status">Не удалось загрузить редактор. Обнови страницу и попробуй снова.</p>';
  }
}

function renderPage() {
  rail.innerHTML = sidebar(route.section, data);
  top.innerHTML = toolbar(route.section, route.title);
  if (route.page === 'task' || route.page === 'editor') {
    main.innerHTML = route.page === 'task' ? workspace(route.item, data, route.language) : editorView(route);
    openEditor();
  } else if (route.page === 'tasks') renderCatalog();
  else if (route.page === 'learn') main.innerHTML = learning(data, route.id);
  else if (route.page === 'lesson') main.innerHTML = lessonView(route.item, data);
  else if (route.page === 'training') renderTraining();
  else if (route.page === 'olympiads') main.innerHTML = olympiadView();
  else if (route.page === 'resources') main.innerHTML = resourcesView();
  else if (route.page === 'progress') main.innerHTML = progressView(data);
  else main.innerHTML = dashboard(data);
  const title = main.querySelector('h1')?.textContent;
  document.title = route.page && title ? `${title} — Olimp` : 'Olimp — Тренажёр по информатике';
}

function navigate(focus = true) {
  activeRun?.abort();
  activeRun = null;
  editor?.destroy();
  editor = null;
  coachResponse = null;
  dialog.close();
  toggleMenu(false, false);
  route = readRoute();
  renderPage();
  if (focus) {
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
}

function renderTraining(focus) {
  main.innerHTML = trainingView(data, route.id, coachResponse);
  document.title = `${main.querySelector('h1').textContent} — Olimp`;
  if (focus) main.querySelector(focus)?.focus();
}

function answerCoach(choice) {
  if (coachResponse) return;
  const reviewing = route.id === 'review';
  const question = reviewing ? reviewQueue(data.coach).next : diagnosticStatus(data.coach).next;
  if (!question?.quiz.choices[choice]) return;
  if (reviewing) {
    const scheduled = recordReview(data.coach, question.id, choice);
    if (!scheduled) return;
    coachResponse = { question, choice, nextAt: scheduled.due };
  } else if (route.id === 'diagnostic' && recordCheck(data.coach, 'diagnostic', question.id, choice)) {
    coachResponse = { question, choice, last: !diagnosticStatus(data.coach).next };
  } else return;
  saveData();
  renderTraining('[data-coach-feedback]');
}

function renderCatalog() {
  main.innerHTML = catalogView(ui);
  updateResults();
  if (ui.source === 'codeforces' && ui.external === null) loadExternal();
}

function updateResults() {
  const target = document.querySelector('#catalog-results');
  if (target) target.innerHTML = catalogResults(ui, data);
}

async function loadExternal() {
  ui.external = 'loading';
  updateResults();
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}codeforces.json`);
    if (!response.ok) throw new Error('Snapshot unavailable');
    const records = await response.json();
    if (!Array.isArray(records)) throw new Error('Invalid snapshot');
    ui.external = records.filter(record => record && /^\d+[A-Za-z0-9]+$/.test(record.id) && typeof record.title === 'string' && Number.isFinite(record.rating) && Array.isArray(record.tags) && record.tags.every(tag => typeof tag === 'string'));
  } catch { ui.external = 'error'; }
  if (route.page === 'tasks' && ui.source === 'codeforces') renderCatalog();
}

function showSearch() {
  if (dialog.open) return;
  searchBox.value = '';
  updateSearch();
  dialog.showModal();
  searchBox.focus();
}

function updateSearch() {
  document.querySelector('#quick-results').innerHTML = searchResults(searchBox.value, data);
}

async function run(mode) {
  const example = mode === 'example';
  const judging = mode === 'judge';
  if (activeRun || (example ? route.page !== 'lesson' : !editor || (judging && route.page !== 'task'))) return;
  const { item, language } = route;
  if (judging && main.querySelector('[data-task-hint][open]') && recordHint(data.coach, item.id, Date.now(), language)) saveData();
  const code = example ? item.example.code : editor.state.doc.toString();
  const cases = mode === 'judge' ? item.cases : [{ stdin: example ? item.example.stdin : main.querySelector('#stdin').value }];
  const controller = new AbortController();
  activeRun = controller;
  const result = main.querySelector(example ? '#lesson-result' : '#result');
  const buttons = main.querySelectorAll(example ? '[data-action="run-example"]' : '[data-action="run"], [data-action="judge"], [data-action="reset-example"]');
  const stop = main.querySelector('[data-action="stop"]');
  if (stop) stop.hidden = false;
  buttons.forEach(button => { button.disabled = true; });
  result.innerHTML = resultView({ kind: 'loading', text: language === 'cpp' ? 'Загружаем компилятор C++…' : 'Готовим Python…' });
  try {
    const execute = language === 'cpp' ? runCpp : runPython;
    const outcome = await execute({
      code, cases, mode: example ? 'run' : mode, signal: controller.signal,
      onReady: text => { result.innerHTML = resultView({ kind: 'loading', text: text || (judging ? 'Проверяем решение…' : 'Выполняем программу…') }); },
    });
    if (!outcome || controller.signal.aborted) return;
    result.innerHTML = resultView(outcome);
    const logged = judging && recordAttempt(data, item.id, outcome, Date.now(), language);
    if (logged && outcome.kind === 'accepted') {
      if (language === 'python') data.solved[item.id] = data.coach.attempts[item.id].at;
      rail.innerHTML = sidebar(route.section, data);
      const marker = main.querySelector('#solved-marker');
      marker.hidden = false;
      marker.innerHTML = `${icon('circleCheck', 16)} Решена`;
    }
    if (logged) {
      saveData();
      main.querySelector('#task-learning-note').innerHTML = taskLearningNote(item, data, language);
    }
  } catch {
    if (!controller.signal.aborted) result.innerHTML = resultView({ kind: 'error', message: 'Не удалось запустить среду в этом браузере.' });
  } finally {
    if (activeRun === controller) activeRun = null;
    buttons.forEach(button => { button.disabled = false; });
    if (stop) stop.hidden = true;
  }
}

document.addEventListener('click', event => {
  if (event.target === dialog) { dialog.close(); return; }
  if (event.target.closest('.skip')) {
    event.preventDefault();
    main.focus();
    return;
  }
  if (event.target.closest('.search-result')) dialog.close();
  if (event.target.closest('.sidebar a[href^="#"]')) toggleMenu(false, false);
  const button = event.target.closest('[data-action], [data-source], [data-page]');
  if (!button) return;
  const { action, source, page } = button.dataset;
  if (source && source !== ui.source) {
    ui.source = source;
    ui.filters = newFilters();
    ui.page = 1;
    renderCatalog();
    main.querySelector(`[data-source="${source}"]`).focus();
  } else if (page && !button.disabled) {
    ui.page = Number(page);
    updateResults();
    const replacement = main.querySelector(`[data-page="${ui.page + (button.textContent.includes('Вперёд') ? 1 : -1)}"]:not(:disabled)`) || main.querySelector('[data-page]:not(:disabled)');
    replacement?.focus({ preventScroll: true });
  }
  if (action === 'menu') toggleMenu(!rail.classList.contains('is-open'));
  if (action === 'search') showSearch();
  if (action === 'close-search') dialog.close();
  if (action === 'catalog-search') {
    ui.source = 'local';
    ui.filters = { ...newFilters(), search: searchBox.value };
    ui.page = 1;
    dialog.close();
    if (route.page === 'tasks') renderCatalog();
  }
  if (action === 'retry-import') loadExternal();
  if (action === 'reset-filters') { ui.filters = newFilters(); ui.page = 1; renderCatalog(); main.querySelector('[data-filter="search"]').focus(); }
  if (action === 'lesson-jump' && route.page === 'lesson') document.getElementById(button.dataset.section)?.focus();
  if (action === 'olymp-jump' && route.page === 'olympiads') document.getElementById(button.dataset.section)?.focus();
  if (action === 'reading-jump' && route.page === 'resources') document.getElementById(button.dataset.section)?.focus();
  if (action === 'coach-advance' && route.page === 'training') {
    coachResponse = null;
    renderTraining('h1');
  }
  if (action === 'complete-lesson' && route.page === 'lesson' && !data.lessons[route.item.id]) {
    data.lessons[route.item.id] = Date.now();
    saveData();
    button.setAttribute('aria-disabled', 'true');
    button.classList.replace('primary', 'secondary');
    button.innerHTML = `${icon('check', 18)} Урок пройден`;
    main.querySelector('#lesson-done').hidden = false;
    notify('Урок отмечен как пройденный');
  }
  if (action === 'run-example') run('example');
  if (action === 'reset-example' && editor && !activeRun && route.page === 'editor' && route.item) {
    const { code, stdin } = route.item.example;
    editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: code } });
    main.querySelector('#stdin').value = stdin;
    editor.focus();
  }
  if (action === 'stop' && activeRun) {
    activeRun.abort();
    main.querySelector('#result').innerHTML = resultView({ kind: 'stopped' });
    editor?.focus();
  }
  if (action === 'load-edge-case' && route.page === 'task' && edgeCases[route.item.id]) {
    const input = main.querySelector('#stdin');
    input.value = edgeCases[route.item.id].stdin;
    input.focus();
  }
  if (action === 'run' || action === 'judge') run(action);
});

main.addEventListener('submit', event => {
  const form = event.target;
  if (route.page === 'training' && form.matches('[data-coach-quiz]')) {
    event.preventDefault();
    const answer = new FormData(form).get('answer');
    if (answer !== null) answerCoach(Number(answer));
    return;
  }
  if (route.page !== 'lesson' || !form.matches('[data-lesson-quiz]')) return;
  event.preventDefault();
  const answer = new FormData(form).get('answer');
  const { quiz } = route.item;
  if (answer === null || !quiz.choices[Number(answer)]) return;
  form.querySelector('.quiz-feedback').innerHTML = lessonFeedback(quiz, Number(answer));
  if (recordCheck(data.coach, 'lesson', route.item.id, Number(answer))) saveData();
});

main.addEventListener('toggle', event => {
  if (route.page !== 'task' || !event.target.matches('[data-task-hint][open]')) return;
  if (recordHint(data.coach, route.item.id, Date.now(), route.language)) saveData();
}, true);

document.addEventListener('input', event => {
  const input = event.target;
  if (input === searchBox) updateSearch();
  if (input.dataset.filter === 'search') { ui.filters.search = input.value; ui.page = 1; updateResults(); }
});

document.addEventListener('change', event => {
  const quiz = event.target.closest('[data-lesson-quiz]');
  if (quiz) quiz.querySelector('.quiz-feedback').textContent = '';
  const name = event.target.dataset.filter;
  if (name && name !== 'search') {
    ui.filters[name] = event.target.value;
    ui.page = 1;
    updateResults();
    if (name === 'order') main.querySelector('[data-filter="order"]').focus();
  }
});

document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.code === 'KeyK') { event.preventDefault(); showSearch(); }
  if (event.key === 'Escape' && !dialog.open && rail.classList.contains('is-open')) toggleMenu(false);
  if (event.key === 'Enter' && event.target === searchBox) document.querySelector('.search-result')?.click();
});

window.addEventListener('hashchange', () => navigate());
window.addEventListener('pagehide', () => { if (saveTimer !== undefined) saveData(); });
window.matchMedia('(min-width: 781px)').addEventListener('change', event => { if (event.matches) toggleMenu(false, false); });
navigate(false);
