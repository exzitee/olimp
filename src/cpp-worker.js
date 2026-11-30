import { createToolchain, compilerDiagnostics, CLANG_DRIVER_DEFAULT_ARGS } from '@live-codes/clang-wasm/toolchain';
import { judgeCpp } from './cpp-judge.js';

self.onmessage = async ({ data }) => {
  try {
    const toolchain = await createToolchain({ baseUrl: new URL(`${import.meta.env.BASE_URL}clang/`, self.location.href) });
    try {
      const result = await judgeCpp(toolchain, { ...data, onStage: stage => self.postMessage(stage) }, {
        compileFlags: CLANG_DRIVER_DEFAULT_ARGS, diagnostics: compilerDiagnostics,
      });
      self.postMessage(result);
    } finally { toolchain.dispose(); }
  } catch (error) {
    self.postMessage({ kind: 'error', message: `Не удалось запустить среду C++: ${error.message}` });
  }
};
