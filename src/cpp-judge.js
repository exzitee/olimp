const memoryLimit = 128 * 1024 * 1024;
const outputLimit = 256 * 1024;
const normalize = text => text.trim().replace(/\s+/g, ' ');

export async function judgeCpp(toolchain, { code, cases, mode, onStage = () => {} }, { compileFlags, diagnostics }) {
  onStage({ kind: 'compiling' });
  const compiled = await toolchain.lock(() => toolchain.captureCompilerOutput(() => toolchain.runtime.compileArtifact(code, {
    language: 'cpp', fileName: 'main.cpp', maxWasmMemoryBytes: memoryLimit,
    compileArgs: [...compileFlags, '-std=c++17', '-O2', '-ferror-limit', '12'],
  })));
  if (compiled.error) {
    return { kind: 'compile-error', message: (diagnostics(compiled.raw).join('\n') || compiled.error.message).slice(0, 12000) };
  }
  onStage({ kind: 'running' });
  for (const [i, { stdin, stdout }] of cases.entries()) {
    const index = i + 1;
    onStage({ kind: 'test', index });
    let input = stdin;
    let written = 0;
    const capOutput = chunk => {
      written += chunk.length;
      if (written > outputLimit) throw new Error('Слишком много вывода (лимит 256 тыс. символов).');
    };
    try {
      const result = await toolchain.execute(compiled.result, {
        maxWasmMemoryBytes: memoryLimit,
        stdin: () => { const chunk = input; input = null; return chunk; },
        stdout: capOutput, stderr: capOutput,
      });
      if (result.exitCode !== 0) throw new Error(`Программа завершилась с кодом ${result.exitCode}.${result.stderr ? `\n${result.stderr.slice(0, 12000)}` : ''}`);
      if (mode === 'run') return { kind: 'output', output: result.stdout, stderr: result.stderr };
      if (normalize(result.stdout) !== normalize(stdout)) return { kind: 'wrong', index, total: cases.length, expected: stdout, output: result.stdout };
    } catch (error) {
      return { kind: 'error', index: mode === 'judge' ? index : null, message: error.message };
    }
  }
  return { kind: 'accepted', passed: cases.length, total: cases.length };
}
