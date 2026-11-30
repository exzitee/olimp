import { icon } from './icons.js';
import { coachingPlan, diagnosticStatus, reviewQueue } from './coach.js';
import { escape, inlineCode, lessonFeedback } from './views.js';
import { languageNames } from './languages.js';

const date = value => new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(value);
const button = (path, label, primary = false) => `<a class="button ${primary ? 'primary' : 'secondary'}" href="#/${path}">${label}${icon('arrow', 16)}</a>`;
const back = `<a class="back-link" href="#/training">${icon('left', 16)} Умный маршрут</a>`;
const kinds = {
  review: ['Повторение', 'clock', 'mint', 'Повторить'], fix: ['Разбор ошибки', 'idea', 'peach', 'К разбору'],
  diagnostic: ['Диагностика', 'compass', 'lilac', 'К вопросам'], practice: ['Практика', 'code', 'mint', 'К задаче'],
  learn: ['Новая тема', 'book', 'lilac', 'К уроку'],
};

function coachHeading(title, text) {
  return `<header class="page-heading coach-heading"><div><h1 tabindex="-1">${title}</h1><p>${text}</p></div></header>`;
}

function planStep(step, index) {
  const [label, glyph, tone, action] = kinds[step.kind];
  return `<article class="coach-step tone-${tone}${index === 0 ? ' coach-step-first' : ''}"><span class="module-icon">${icon(glyph, 20)}</span><div><span class="coach-label">${label} · ${languageNames[step.language]}</span><h3>${escape(step.title)}</h3><p>${escape(step.reason)}</p></div>${button(step.path, action, index === 0)}</article>`;
}

function overview(data, now) {
  const { coach } = data;
  const diagnostic = diagnosticStatus(coach);
  const review = reviewQueue(coach, now);
  const steps = coachingPlan(data, now);
  const { next, results, total } = diagnostic;
  const explained = results.filter(result => result.correct).length;
  const summary = results.length ? next ? `Отвечено ${results.length} из ${total}. Можно продолжить с места остановки.`
    : `Верно: ${explained} из ${total}. Посмотри, какие темы стоит повторить.` : `${total} коротких вопросов по Python и алгоритмам. Начать можно с любой подготовки.`;
  const reviewText = review.count ? `Готовых вопросов: ${review.count}. Сначала тот, который ждёт дольше всего.`
    : review.upcoming ? `Следующее повторение: ${date(review.upcoming)}.` : 'Вопросы появятся после диагностики, самопроверки в уроке или решения без подсказки.';
  return `${coachHeading('Умный маршрут', 'Выбирай следующий шаг по тому, что уже проверено: ответам, попыткам и повторениям.')}
    <div class="coach-layout"><section class="coach-plan" aria-labelledby="coach-plan-title"><h2 id="coach-plan-title">Что делать дальше</h2>
      ${steps.length ? `<div class="coach-steps">${steps.map(planStep).join('')}</div>` : `<div class="coach-empty"><p>Сейчас нет срочных шагов. Можешь выбрать задачу в каталоге.</p>${button('tasks', 'К задачам')}</div>`}</section>
    <aside class="coach-tools" aria-label="Методы обучения"><section class="coach-tool tone-lilac"><div>${icon('compass', 19)}<h2>Входная диагностика</h2></div><p>${summary}</p>${button('training/diagnostic', next ? results.length ? 'Продолжить' : 'Начать' : 'Мои ответы')}</section>
      <section class="coach-tool tone-mint"><div>${icon('clock', 19)}<h2>Интервальный повтор</h2></div><p>${reviewText}</p>${review.count ? button('training/review', 'Ответить') : ''}</section>
      <p class="coach-footnote">Рекомендации не блокируют уроки и задачи. Ответы хранятся только в этом браузере.</p></aside></div>`;
}

function questionCard(quiz, response, footer) {
  const answered = Boolean(response);
  return `<div class="coach-question"><form data-coach-quiz><fieldset ${answered ? 'disabled' : ''}><legend>${inlineCode(quiz.question)}</legend>${quiz.choices.map(([choice], index) => `<label class="quiz-choice"><input type="radio" name="answer" value="${index}" ${response?.choice === index ? 'checked' : ''} required><span>${inlineCode(choice)}</span></label>`).join('')}</fieldset>
    ${answered ? `<div class="quiz-feedback coach-feedback" tabindex="-1" data-coach-feedback>${lessonFeedback(quiz, response.choice)}${footer || ''}</div><button class="button primary" type="button" data-action="coach-advance">${response.last ? 'К итогам' : 'Продолжить'}${icon('arrow', 16)}</button>` : '<button type="submit" class="button primary">Проверить ответ</button>'}</form></div>`;
}

export function trainingView(data, page, response, now = Date.now()) {
  if (page === 'diagnostic') {
    const { next, results, total } = diagnosticStatus(data.coach);
    const question = response?.question || next;
    if (question) {
      const index = results.length + (response ? 0 : 1);
      return `<div class="coach-session">${back}${coachHeading('Входная диагностика', 'Выбирай ответ без подсказок. Ошибки помогут подобрать первый шаг.')}
        <div class="coach-meter"><span>Вопрос ${index} из ${total}</span><progress aria-label="Вопросы с ответами" max="${total}" value="${results.length}"></progress></div>${questionCard(question.quiz, response)}</div>`;
    }
    const passed = results.filter(result => result.correct).length;
    return `<div class="coach-session">${back}${coachHeading('Результаты диагностики', `Верных ответов: ${passed} из ${total}. Это ориентир для выбора темы, не замена практике.`)}
      <div class="coach-report">${results.map(({ id, title, quiz, choice, correct }) => `<details><summary><span class="${correct ? 'solved' : 'failed'}">${icon(correct ? 'circleCheck' : 'idea', 17)}${correct ? 'Верно' : 'На повтор'}</span><strong>${escape(title)}</strong>${icon('down', 16)}</summary><div><p>${inlineCode(quiz.question)}</p><p>Твой ответ: ${inlineCode(quiz.choices[choice][0])}</p>${lessonFeedback(quiz, choice)}<a class="text-link" href="#/lesson/${id}">Открыть урок ${icon('arrow', 16)}</a></div></details>`).join('')}</div>
      ${button('training', 'Посмотреть маршрут', true)}</div>`;
  }
  if (page === 'review') {
    const { next, count, upcoming } = reviewQueue(data.coach, now);
    const question = response?.question || next;
    if (question) {
      const footer = response ? `<p class="coach-when">Следующий повтор этой темы: ${date(response.nextAt)}.</p>${response.choice !== question.quiz.answer ? `<a class="text-link" href="#/lesson/${question.id}">Вернуться к уроку ${icon('arrow', 16)}</a>` : ''}` : '';
      return `<div class="coach-session">${back}${coachHeading('Интервальный повтор', 'Попробуй вспомнить правило по памяти, прежде чем вернуться к уроку.')}
        <div class="coach-meter"><span>${languageNames[question.language]} · ${escape(question.title)}</span><span>${response ? `Осталось сейчас: ${count}` : `В очереди: ${count}`}</span></div>${questionCard(question.quiz, response, footer)}</div>`;
    }
    return `<div class="coach-session">${back}${coachHeading('На сейчас всё', upcoming ? `Следующий повтор: ${date(upcoming)}.` : 'Ответь на вопрос в уроке или пройди диагностику, чтобы добавить первую тему.')}${button('training', 'К маршруту', true)}</div>`;
  }
  return overview(data, now);
}
