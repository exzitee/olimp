export const resourcesChecked = '30 ноября 2026';

export const readingGroups = [
  {
    id: 'start', title: 'Пишу первые программы', tone: 'lilac',
    intro: 'Выбери один язык. Если объяснение не зашло, смени источник, а не язык.',
    items: [
      {
        id: 'yandex-python', title: 'Основы Python', source: 'Яндекс Хендбуки', kind: 'Онлайн-учебник', language: 'Русский',
        access: 'Теория бесплатно',
        reading: ['Ввод, вывод данных. Операции с числами и строками', 'https://contest.yandex.ru/tracks/python/basic-python-constructs/input-output-numbers-strings-formatting'],
        advice: 'Начни с `input`, `int` и `print`. Проверь, чем `"2" + "3"` отличается от `2 + 3`. Форматирование строк и объектно-ориентированное программирование пока не нужны.',
        practice: { python: ['io', '001'] },
      },
      {
        id: 'kirienko', title: 'Программирование на языке Python', source: 'Д. П. Кириенко · Informatics', kind: 'Школьный курс', language: 'Русский',
        access: 'Теория открыта гостям',
        reading: ['Тема 3: условная инструкция', 'https://informatics.msk.ru/mod/book/view.php?id=4033'],
        extra: ['Оглавление курса', 'https://informatics.msk.ru/course/view.php?id=156'],
        advice: 'Хорошая альтернатива, если хочется школьного объяснения и больше упражнений. После темы 3 попробуй предсказать ответ, когда число равно самой границе отрезка.',
        practice: { python: ['conditions', '005'] },
      },
      {
        id: 'yandex-cpp', title: 'Основы C++', source: 'Яндекс Хендбуки', kind: 'Онлайн-учебник', language: 'Русский',
        access: 'Теория бесплатно',
        reading: ['Первые шаги: потоковый ввод и вывод', 'https://contest.yandex.ru/tracks/cpp/basic-cpp/first-steps#potokovyj-vvod-i-vyvod'],
        advice: 'Разбери `main`, `cin` и `cout`. Хендбук ориентирован на C++20 и предполагает небольшой опыт. Olimp использует C++17: начальные примеры с потоками подходят, а `std::ranges` оставь на потом.',
        practice: { cpp: ['cpp-io', '001'] },
      },
    ],
  },
  {
    id: 'algorithms', title: 'Уже пишу код, учусь выбирать алгоритм', tone: 'mint',
    intro: 'Достаточно одного объяснения и одной задачи на тему. Справочник открывай, когда возник конкретный вопрос к языку.',
    items: [
      {
        id: 'yandex-graphs', title: 'Обходы графа', source: 'Яндекс · «Основы алгоритмов»', kind: 'Глава учебника', language: 'Русский',
        access: 'Теория бесплатно',
        reading: ['Обходы графа (глава 5)', 'https://contest.yandex.ru/tracks/algorithms/graphs/graph-traversals'],
        advice: 'Нарисуй граф на пяти вершинах. Пройди BFS вручную: запиши содержимое очереди и расстояние после каждого шага. Сравни с DFS: порядок посещения и кратчайшие расстояния — разные вещи.',
        practice: { python: ['graphs', '028'], cpp: ['cpp-graphs', '028'] },
      },
      {
        id: 'yandex-dp', title: 'С чего начать динамику', source: 'Яндекс · «Основы алгоритмов»', kind: 'Глава учебника', language: 'Русский',
        access: 'Теория бесплатно',
        reading: ['Принципы построения алгоритмов (глава 8)', 'https://contest.yandex.ru/tracks/algorithms/dynamic-programming/principles-of-algorithm-design'],
        advice: 'Перед кодом закончи три фразы: «ячейка `dp[i]` означает…», «в начале известно…», «следующую ячейку считаю из…». В задаче про лестницу отдельно объясни, почему на ступени 0 один способ остаться на месте.',
        practice: { python: ['dp', '029'], cpp: ['cpp-dp', '029'] },
      },
      {
        id: 'laaksonen', title: 'Competitive Programmer’s Handbook', source: 'Антти Лааксонен · CSES', kind: 'Книга (PDF)', language: 'Английский',
        access: 'Авторский PDF бесплатно',
        reading: ['Страница книги на CSES: PDF и исходники', 'https://cses.fi/book/index.php'],
        extra: ['Русское издание у «ДМК Пресс» (платное)', 'https://www.dmkpress.com/catalog/computer/programming/978-5-97060-644-5/'],
        advice: 'Начни с главы 2 «Time complexity»; позже открой 7 «Dynamic programming» и 12 «Graph traversal». Примеры на C++, идеи подходят и для Python. Русская книга «Олимпиадное программирование» — перевод расширенной книги автора, а не этого PDF; номера глав могут отличаться. Покупка не нужна для курса.',
        practice: { python: ['pointers', '017'], cpp: ['cpp-pointers', '017'] },
      },
      {
        id: 'python-queue', title: 'Почему очередь лучше хранить в deque', source: 'Документация Python', kind: 'Справка', language: 'Английский',
        access: 'Бесплатно',
        reading: ['Using Lists as Queues', 'https://docs.python.org/3.12/tutorial/datastructures.html#using-lists-as-queues'],
        advice: 'Сравни `list.pop(0)` и `deque.popleft()`: оба берут первый элемент, но список при этом сдвигает остальные. Перепройди BFS с правильной очередью.',
        practice: { python: ['queue', '028'] },
      },
      {
        id: 'cpp-lower-bound', title: 'Что возвращает std::lower_bound', source: 'cppreference', kind: 'Справка', language: 'Английский',
        access: 'Бесплатно',
        reading: ['std::lower_bound: Return value', 'https://en.cppreference.com/cpp/algorithm/lower_bound#Return_value'],
        advice: 'На `[1, 4, 4, 8]` найди позиции первого элемента `≥ 4` и первого `> 4`. Сверь разницу между `lower_bound` и `upper_bound`. Если позиция равна `end()`, читать по ней нельзя.',
        practice: { cpp: ['cpp-search', '019'] },
      },
    ],
  },
  {
    id: 'deeper', title: 'Хочу глубже разобраться в теме', tone: 'peach',
    intro: 'Статьи удобнее читать после первого решения. Они покажут другой вариант реализации или продолжение темы.',
    items: [
      {
        id: 'segment-tree', title: 'Дерево отрезков: другая реализация', source: 'CP-Algorithms', kind: 'Статья', language: 'Английский',
        access: 'Бесплатно',
        reading: ['Simplest form of a Segment Tree', 'https://cp-algorithms.com/data_structures/segment_tree.html#simplest-form-of-a-segment-tree'],
        advice: 'Прочитай про сумму и изменение одного элемента. В статье обход рекурсивный, в Olimp — итеративный. Сравни на пяти числах, какие части массива складываются в обоих вариантах. До запросов с изменением целого отрезка пока не доходи.',
        practice: { python: ['segment-tree', '047'], cpp: ['cpp-segment-tree', '047'] },
      },
      {
        id: 'prefix-function', title: 'Префикс-функция без заучивания кода', source: 'Викиконспекты ИТМО', kind: 'Статья', language: 'Русский',
        access: 'Бесплатно',
        reading: ['Префикс-функция: определение и алгоритмы', 'https://neerc.ifmo.ru/wiki/index.php?title=Префикс-функция'],
        advice: 'Сначала прочитай определение и наивный алгоритм. Для `ababa` выпиши значения `0, 0, 1, 2, 3`, затем прочитай, как быстрый алгоритм переиспользует уже посчитанные длины.',
        practice: { python: ['kmp', '049'], cpp: ['cpp-kmp', '049'] },
      },
      {
        id: 'fenwick', title: 'Дерево Фенвика как альтернатива', source: 'CP-Algorithms', kind: 'Статья', language: 'Английский',
        access: 'Бесплатно',
        reading: ['Point Update and Range Query', 'https://cp-algorithms.com/data_structures/fenwick.html#1-point-update-and-range-query'],
        advice: 'После префиксных сумм и дерева отрезков реши #047 другим способом. Для присваивания `a[i] = x` прибавь к дереву разность `x − a[i]`, затем сохрани новое значение. Встроенная проверка сравнивает ответы, а не алгоритм.',
        practice: { python: ['segment-tree', '047'], cpp: ['cpp-segment-tree', '047'] },
      },
      {
        id: 'lca', title: 'Быстрый поиск общего предка', source: 'CP-Algorithms', kind: 'Статья за пределами курса', language: 'Английский',
        access: 'Бесплатно',
        reading: ['Lowest Common Ancestor — Binary Lifting', 'https://cp-algorithms.com/graph/lca_binary_lifting.html#algorithm'],
        advice: 'После размеров поддеревьев нарисуй корневое дерево и найди общих предков двух пар вручную. Затем сравни подъём по одному ребру с прыжками на 1, 2, 4 и 8 рёбер. Задача #044 закрепляет только базовый обход дерева, не LCA.',
        practice: { python: ['trees', '044'], cpp: ['cpp-trees', '044'] },
      },
    ],
  },
];

const materials = readingGroups.flatMap(group => group.items);
export const materialsFor = lesson => materials.filter(item => item.practice[lesson.language]?.[0] === lesson.id);
