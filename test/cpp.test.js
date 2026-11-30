import assert from 'node:assert/strict';
import test from 'node:test';
import { createToolchain, CLANG_DRIVER_DEFAULT_ARGS, compilerDiagnostics } from '@live-codes/clang-wasm/toolchain';
import { judgeCpp } from '../src/cpp-judge.js';
import { lessons } from '../src/lessons.js';
import { tasks } from '../src/tasks.js';

test('Clang runs the C++ course examples and checks local tasks', { timeout: 120000 }, async t => {
  const toolchain = await createToolchain();
  t.after(() => toolchain.dispose());
  const run = (code, cases, mode = 'judge') => judgeCpp(toolchain, { code, cases, mode }, {
    compileFlags: CLANG_DRIVER_DEFAULT_ARGS, diagnostics: compilerDiagnostics,
  });

  for (const { id, module, example, practice } of lessons.filter(lesson => lesson.language === 'cpp')) {
    if (module === 'cpp-advanced' || module === 'cpp-algorithms') {
      const cases = [example, ...tasks.find(task => task.id === practice[0][0]).cases];
      const result = await run(example.code, cases);
      assert.equal(result.kind, 'accepted', `${id}: case ${result.index ?? 'compile'} (${result.message ?? `${result.output?.slice(0, 100)} instead of ${result.expected?.slice(0, 100)}`})`);
      continue;
    }
    const result = await run(example.code, [example], 'run');
    assert.equal(result.kind, 'output', `${id}: ${result.message}`);
    assert.equal(result.output.trimEnd(), example.stdout, id);
  }

  const { cases } = tasks.find(task => task.id === '001');
  const sum = '#include <iostream>\nint main() { long long a, b; std::cin >> a >> b; std::cout << a + b; }';
  assert.deepEqual(await run(sum, cases), { kind: 'accepted', passed: cases.length, total: cases.length });
  const wrong = await run('int main() {}', cases);
  assert.equal(wrong.kind, 'wrong');
  assert.equal(wrong.index, 1);
  const compilation = await run('int main() { missing; }', cases);
  assert.equal(compilation.kind, 'compile-error');
  assert.match(compilation.message, /main\.cpp.*missing/s);
  const crash = await run('int main() { return 7; }', cases);
  assert.equal(crash.kind, 'error');
  assert.equal(crash.index, 1);
  assert.match(crash.message, /7/);
});
