import { copyFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const source = dirname(require.resolve('pyodide'));
const target = fileURLToPath(new URL('../public/python/', import.meta.url));
await mkdir(target, { recursive: true });
await Promise.all(
  ['pyodide.mjs', 'pyodide.asm.js', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'].map(
    file => copyFile(join(source, file), join(target, file))
  )
);
