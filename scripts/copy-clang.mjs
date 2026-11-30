import { cp, copyFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const source = resolve(dirname(require.resolve('@live-codes/clang-wasm')), '..');
const target = fileURLToPath(new URL('../public/clang/', import.meta.url));
await mkdir(target, { recursive: true });
await Promise.all([
  cp(resolve(source, 'assets/bin'), resolve(target, 'bin'), { recursive: true }),
  copyFile(resolve(source, 'assets/runtime-manifest.v1.json'), resolve(target, 'runtime-manifest.v1.json')),
  ...['LICENSE', 'THIRD-PARTY-NOTICES.md'].map(file => copyFile(resolve(source, file), resolve(target, file))),
]);
