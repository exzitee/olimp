export const levelTabs = ['Все уровни', 'Лёгкие', 'Средние', 'Сложные'];
const idOrder = new Intl.Collator('en', { numeric: true });
export const normalizeSearch = value => value.toLowerCase().replaceAll('ё', 'е').trim();

export const searchTask = (task, query) => {
  const text = normalizeSearch([task.title, task.id, task.topic, ...(task.tags || []), task.rating].join(' '));
  return normalizeSearch(query).split(/\s+/).every(term => text.includes(term.replace(/^#/, '')));
};

export const codeforcesLevel = rating => (rating <= 1200 ? 0 : rating <= 1900 ? 1 : 2);

export function filterTasks(tasks, filters, solved = {}) {
  const { search, difficulty, topic, status, order } = filters;
  return tasks.filter(task => searchTask(task, search)
    && (difficulty === '' || (task.rating ? codeforcesLevel(task.rating) : task.difficulty) === Number(difficulty))
    && (!topic || task.topic === topic || task.tags?.includes(topic))
    && (!status || (status === 'solved') === Boolean(solved[task.id])))
    .sort((a, b) => {
      const difference = (a.rating ?? a.difficulty) - (b.rating ?? b.difficulty);
      return (order === 'desc' ? -difference : difference) || idOrder.compare(a.id, b.id);
    });
}
