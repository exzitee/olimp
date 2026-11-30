export function runPython({ code, cases, mode, signal, onReady }) {
  return new Promise(resolve => {
    if (signal.aborted) return resolve(null);
    const worker = new Worker(`${import.meta.env.BASE_URL}python-worker.js`, { type: 'module' });
    let timer;
    const abort = () => finish(null);
    const finish = result => {
      clearTimeout(timer);
      worker.terminate();
      signal.removeEventListener('abort', abort);
      resolve(result);
    };
    signal.addEventListener('abort', abort, { once: true });
    timer = setTimeout(() => finish({ kind: 'error', message: 'Не удалось загрузить Python за 35 секунд. Повтори запуск.' }), 35000);
    let index;
    worker.onerror = () => finish({ kind: 'error', message: 'Среда Python не ответила. Перезапусти приложение и попробуй снова.' });
    worker.onmessage = ({ data }) => {
      if (data.kind === 'ready') {
        clearTimeout(timer);
        onReady();
        timer = setTimeout(() => finish({ kind: 'error', index: mode === 'judge' ? index : null, message: 'Превышен лимит времени (4 секунды на запуск). Проверь, нет ли бесконечного цикла.' }), 4000);
        worker.postMessage({ code, cases, mode });
      } else if (data.kind === 'test') index = data.index;
      else finish(data);
    };
  });
}

export function runCpp({ code, cases, mode, signal, onReady }) {
  return new Promise(resolve => {
    if (signal.aborted) return resolve(null);
    const worker = new Worker(new URL('./cpp-worker.js', import.meta.url), { type: 'module' });
    let timer, index;
    const abort = () => finish(null);
    const finish = result => {
      clearTimeout(timer);
      worker.terminate();
      signal.removeEventListener('abort', abort);
      resolve(result);
    };
    const limit = (delay, message) => {
      clearTimeout(timer);
      timer = setTimeout(() => finish({ kind: 'error', index: mode === 'judge' ? index : null, message }), delay);
    };
    signal.addEventListener('abort', abort, { once: true });
    limit(40000, 'Не удалось загрузить компилятор за 40 секунд. Попробуй снова.');
    worker.onerror = () => finish({ kind: 'error', message: 'Среда C++ не ответила. Обнови страницу и попробуй снова.' });
    worker.onmessage = ({ data }) => {
      if (data.kind === 'compiling') {
        onReady('Компилируем C++…');
        limit(20000, 'Компиляция не завершилась за 20 секунд.');
      } else if (data.kind === 'running') {
        onReady(mode === 'judge' ? 'Проверяем решение…' : 'Выполняем программу…');
        limit(6000, 'Превышен лимит времени (6 секунд). Проверь сложность алгоритма и условия циклов.');
      } else if (data.kind === 'test') index = data.index;
      else finish(data);
    };
    worker.postMessage({ code, cases, mode });
  });
}
