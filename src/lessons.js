import { basics } from './course/basics.js';
import { structures } from './course/structures.js';
import { algorithms } from './course/algorithms.js';
import { cpp } from './course/cpp.js';
import { pythonFoundations } from './course/foundations.js';
import { cppAlgorithms } from './course/cpp-algorithms.js';
import { mathLessons } from './course/advanced/math.js';
import { graphLessons } from './course/advanced/graphs.js';
import { rangeLessons } from './course/advanced/ranges.js';
import { dynamicLessons } from './course/advanced/dynamic.js';
import { patternLessons } from './course/advanced/patterns.js';

export const modules = [
  { id: 'basics', title: 'Основы Python', summary: 'Первая программа, тесты, делимость и перебор.', icon: 'terminal', tone: 'lilac' },
  { id: 'structures', title: 'Структуры данных', summary: 'От списков и словарей до очередей и куч.', icon: 'layers', tone: 'mint' },
  { id: 'algorithms', title: 'Алгоритмы', summary: 'Сложность, поиск, графы и динамика.', icon: 'network', tone: 'peach' },
  { id: 'advanced', title: 'Олимпиадные методы', summary: 'Комбинаторика, деревья, запросы, строки и геометрия.', icon: 'star', tone: 'lilac' },
  { id: 'cpp-basics', title: 'Основы C++ и STL', summary: 'От первой программы до графов и простой динамики.', icon: 'code', tone: 'mint', language: 'cpp' },
  { id: 'cpp-algorithms', title: 'Алгоритмы на C++', summary: 'Два указателя, поиск по ответу, DFS, Дейкстра и динамика.', icon: 'network', tone: 'peach', language: 'cpp' },
  { id: 'cpp-advanced', title: 'Олимпиадные методы на C++', summary: 'Комбинаторика, деревья, запросы, строки и геометрия.', icon: 'star', tone: 'lilac', language: 'cpp' },
];

const advanced = [
  ...mathLessons, rangeLessons[0], ...graphLessons, rangeLessons[1], ...dynamicLessons, ...patternLessons,
];
const curriculum = {
  basics: [...basics, ...pythonFoundations], structures, algorithms,
  advanced: advanced.map(lesson => lesson.python), 'cpp-basics': cpp, 'cpp-algorithms': cppAlgorithms,
  'cpp-advanced': advanced.map(lesson => lesson.cpp),
};
export const lessons = modules.flatMap(({ id, language = 'python' }) => curriculum[id].map(lesson => ({ ...lesson, module: id, language })));
