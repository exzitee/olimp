"""Independent reference answers for the local training set."""

from bisect import bisect_left, bisect_right
from collections import Counter, deque
from functools import lru_cache
from graphlib import CycleError, TopologicalSorter
from heapq import heappop, heappush
from itertools import combinations
import json
from math import comb, gcd, isqrt
import sys


def solve(task, raw):
    lines = raw.split("\n")
    if task >= 40:
        return solve_advanced(task, lines)
    if task == 38:
        commands = lines[1:]
        if "Z" in commands:
            commands = commands[len(commands) - commands[::-1].index("Z"):]
        return 2 * commands.count("R") - commands.count("L")
    if task == 39:
        rows, cols = map(int, lines[0].split())
        grid = lines[1:]
        ids = {(r, c): r * cols + c + 1 for r in range(rows) for c in range(cols) if grid[r][c] != "#"}
        start, finish = (next(p for p in ids if grid[p[0]][p[1]] == symbol) for symbol in "SF")
        edges = [f"{ids[r, c]} {ids[q]}" for r, c in ids for q in ((r + 1, c), (r, c + 1)) if q in ids]
        return solve_graph(28, rows * cols, edges, ids[start], ids[finish])
    if task == 9:
        return yes(raw == raw[::-1])
    if task == 16:
        return sum(char.lower() in "aeiou" for char in raw)
    if task == 21:
        return yes(Counter(lines[0]) == Counter(lines[1]))
    if task == 24:
        depth = 0
        for char in raw:
            depth += 1 if char == "(" else -1
            if depth < 0:
                return "NO"
        return yes(depth == 0)

    first = list(map(int, lines[0].split()))
    n = first[0]
    numbers = list(map(int, lines[1].split())) if len(lines) > 1 else []
    if task == 37:
        return gcd(*first)
    if task == 1:
        return sum(first)
    if task == 2:
        return yes(n % 2 == 0)
    if task == 3:
        return max(numbers)
    if task == 4:
        return join(divmod(n, 60))
    if task == 5:
        x, left, right = first
        return yes(left <= x <= right)
    if task == 6:
        return sum(range(1, n + 1))
    if task == 7:
        return sum(map(int, str(n)))
    if task == 8:
        return join(reversed(numbers))
    if task == 10:
        return len(set(numbers))
    if task == 11:
        return numbers.index(max(numbers)) + 1
    if task == 12:
        return join(sorted(numbers))
    if task == 13:
        return format(n, "b")
    if task == 14:
        a, b, c = sorted(first)
        return yes(a + b > c)
    if task == 15:
        return join(divmod(n % 1440, 60))
    if task == 17:
        seen = set()
        for num in numbers:
            if first[1] - num in seen:
                return "YES"
            seen.add(num)
        return "NO"
    if task == 18:
        ranges = [tuple(map(int, line.split())) for line in lines[2:]]
        return join(sum(numbers[left - 1:right]) for left, right in ranges)
    if task == 19:
        return bisect_right(numbers, first[1])
    if task == 20:
        counts = Counter(numbers)
        return min(counts, key=lambda num: (-counts[num], num))
    if task == 23:
        target = first[1]
        costs = [0] + [target + 1] * target
        for amount in range(1, target + 1):
            costs[amount] = min([costs[amount - coin] + 1 for coin in numbers if coin <= amount] + [target + 1])
        return costs[target] if costs[target] <= target else -1
    if task == 25:
        return join(sorted(set(numbers).intersection(map(int, lines[2].split())))) or "NONE"
    if task == 26:
        return min(numbers, key=lambda num: (abs(num - first[1]), num))
    if task == 27:
        return join(sorted(numbers + list(map(int, lines[2].split()))))
    if task == 29:
        steps = [1, 1]
        for _ in range(2, n + 1):
            steps.append((steps[-1] + steps[-2]) % 1000000007)
        return steps[n]
    if task == 30:
        seen, window = set(), deque()
        answer = 0
        for num in numbers:
            while num in seen:
                seen.remove(window.popleft())
            window.append(num)
            seen.add(num)
            answer = max(answer, len(window))
        return answer
    if task == 32:
        low, high = max(numbers), sum(numbers)
        while low < high:
            cap = (low + high) // 2
            boxes, used = 1, 0
            for book in numbers:
                if used + book > cap:
                    boxes, used = boxes + 1, 0
                used += book
            if boxes <= first[1]:
                high = cap
            else:
                low = cap + 1
        return low
    if task == 33:
        items = [tuple(map(int, line.split())) for line in lines[1:]]
        values = {0: 0}
        for weight, value in items:
            for load, worth in list(values.items()):
                if load + weight <= first[1]:
                    values[load + weight] = max(values.get(load + weight, 0), worth + value)
        return max(values.values())
    if task == 35:
        tails = []
        for value in numbers:
            i = bisect_left(tails, value)
            if i == len(tails):
                tails.append(value)
            else:
                tails[i] = value
        return len(tails)
    if task == 36:
        end, parts = None, 0
        for start, stop in sorted(tuple(map(int, line.split())) for line in lines[1:]):
            if end is None or end < start:
                parts += 1
                end = stop
            else:
                end = max(end, stop)
        return parts
    if task in (22, 28, 31, 34):
        return solve_graph(task, n, lines[1:])
    raise ValueError(f"Missing task {task}")


def solve_advanced(task, lines):
    if task == 49:
        pattern, text = lines
        return sum(text.startswith(pattern, i) for i in range(len(text) - len(pattern) + 1))

    first = list(map(int, lines[0].split()))
    n = first[0]
    if task == 40:
        @lru_cache(None)
        def is_prime(x):
            return x > 1 and all(x % d for d in range(2, isqrt(x) + 1))

        return join(yes(is_prime(int(line))) for line in lines[1:])
    if task == 41:
        return comb(*first) % 1000000007
    if task == 42:
        values = list(map(int, lines[1].split())) if n else []
        sums = Counter({0: 1})
        for x in values:
            sums.update({total + x: count for total, count in sums.items()})
        return sums[first[1]]
    if task == 43:
        events = sorted(tuple(map(int, line.split())) for line in lines[1:])
        for size in range(n, -1, -1):
            if any(all(a[1] <= b[0] for a, b in zip(group, group[1:])) for group in combinations(events, size)):
                return size
    if task == 44:
        adj = [[] for _ in range(n + 1)]
        for line in lines[1:]:
            a, b = map(int, line.split())
            adj[a].append(b)
            adj[b].append(a)
        sizes = [0] * (n + 1)

        def visit(u, parent):
            sizes[u] = 1 + sum(visit(v, u) for v in adj[u] if v != parent)
            return sizes[u]

        visit(1, 0)
        return join(sizes[1:])
    if task == 45:
        order = TopologicalSorter()
        for line in lines[1:]:
            earlier, later = map(int, line.split())
            order.add(later, earlier)
        try:
            tuple(order.static_order())
        except CycleError:
            return "NO"
        return "YES"
    if task == 46:
        graph = [[] for _ in range(n + 1)]
        answers = []
        for op, a, b in map(str.split, lines[1:]):
            a, b = int(a), int(b)
            if op == "+":
                graph[a].append(b)
                graph[b].append(a)
            else:
                seen, todo = {a}, [a]
                while todo and b not in seen:
                    for v in graph[todo.pop()]:
                        if v not in seen:
                            seen.add(v)
                            todo.append(v)
                answers.append(yes(b in seen))
        return join(answers)
    if task == 47:
        values = list(map(int, lines[1].split()))
        answers = []
        for op, a, b in map(str.split, lines[2:]):
            a, b = int(a), int(b)
            if op == "=":
                values[a - 1] = b
            else:
                answers.append(sum(values[a - 1:b]))
        return join(answers)
    if task == 48:
        values = list(map(int, lines[1].split()))

        @lru_cache(None)
        def score(left, right, turn):
            if left == right:
                return 0
            if turn == 0:
                return max(values[left] + score(left + 1, right, 1), values[right - 1] + score(left, right - 1, 1))
            return min(score(left + 1, right, 0), score(left, right - 1, 0))

        return 2 * score(0, n, 0) - sum(values)
    if task == 50:
        ax, ay, bx, by, cx, cy = first
        area = ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)
        return "LEFT" if area > 0 else "RIGHT" if area < 0 else "ON"
    if task == 51:
        m = first[1]
        ways = [0] * (m + 1)
        ways[0] = 1
        for row in reversed(lines[1:]):
            for i, cell in enumerate(reversed(row)):
                ways[i] = (ways[i] + ways[i - 1]) if cell == "." else 0
        return ways[m - 1] % 1000000007
    raise ValueError(f"Missing advanced task {task}")


def solve_graph(task, n, lines, start=1, finish=None):
    adjacency = [[] for _ in range(n + 1)]
    for line in filter(None, lines):
        u, v, *weights = map(int, line.split())
        weight = weights[0] if weights else 1
        adjacency[u].append((v, weight))
        adjacency[v].append((u, weight))
    if task == 22:
        return join(map(len, adjacency[1:]))
    if task == 31:
        unvisited, components = set(range(1, n + 1)), 0
        while unvisited:
            stack = [unvisited.pop()]
            components += 1
            while stack:
                u = stack.pop()
                for v, _ in adjacency[u]:
                    if v in unvisited:
                        unvisited.remove(v)
                        stack.append(v)
        return components
    distances = {start: 0}
    queue = [(0, start)]
    while queue:
        distance, u = heappop(queue)
        if distance != distances[u]:
            continue
        if u == (n if finish is None else finish):
            return distance
        for v, weight in adjacency[u]:
            candidate = distance + weight
            if v not in distances or distances[v] > candidate:
                distances[v] = candidate
                heappush(queue, (candidate, v))
    return -1


def yes(flag):
    return "YES" if flag else "NO"


def join(values):
    return " ".join(map(str, values))


if __name__ == "__main__":
    count = 0
    for problem in json.load(sys.stdin):
        for index, case in enumerate(problem["cases"], 1):
            actual = solve(int(problem["id"]), case["stdin"])
            assert str(actual).split() == case["stdout"].split(), (problem["id"], index, str(actual)[:120], case["stdout"][:120])
            count += 1
    print(count)
