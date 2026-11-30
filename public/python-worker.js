import { loadPyodide } from './python/pyodide.mjs';

const indexURL = new URL('./python/', import.meta.url).href;
const python = await loadPyodide({ indexURL });

const evaluate = python.runPython(`
import builtins as _builtins
import io as _io
import sys as _sys
import traceback as _traceback

class _LimitedOutput(_io.BytesIO):
    def write(self, data):
        if self.tell() + len(data) > 262144:
            raise RuntimeError('Вывод превышает 256 КБ')
        return super().write(data)

def _evaluate(code, incoming):
    prev = _sys.stdin, _sys.stdout, _sys.stderr
    incoming = incoming if incoming.endswith('\\n') else incoming + '\\n'
    output, errors = _LimitedOutput(), _LimitedOutput()
    stdin = _io.TextIOWrapper(_io.BytesIO(incoming.encode('utf-8')), encoding='utf-8')
    stdout = _io.TextIOWrapper(output, encoding='utf-8', write_through=True)
    stderr = _io.TextIOWrapper(errors, encoding='utf-8', write_through=True)
    _sys.stdin, _sys.stdout, _sys.stderr = stdin, stdout, stderr
    error = None
    try:
        scope = {'__name__': '__main__', '__file__': 'solution.py', '__builtins__': vars(_builtins).copy()}
        exec(compile(code, 'solution.py', 'exec'), scope)
    except SystemExit as exc:
        if exc.code not in (0, None):
            error = f'SystemExit: {exc.code}'
    except BaseException as exc:
        error = ''.join(_traceback.format_exception(type(exc), exc, exc.__traceback__.tb_next)).strip()
    finally:
        _sys.stdin, _sys.stdout, _sys.stderr = prev
    return output.getvalue().decode('utf-8', errors='replace'), errors.getvalue().decode('utf-8', errors='replace'), error

_evaluate
`);

self.onmessage = ({ data: { code, cases, mode } }) => {
  try {
    const total = cases.length;
    for (let i = 0; i < total; i++) {
      const { stdin, stdout } = cases[i];
      self.postMessage({ kind: 'test', index: i + 1 });
      const proxy = evaluate(code, stdin);
      let values;
      try { values = proxy.toJs(); } finally { proxy.destroy(); }
      const [output, stderr, error] = values;
      if (error) {
        self.postMessage({ kind: 'error', message: error, index: mode === 'judge' ? i + 1 : null });
        return;
      }
      if (mode === 'run') {
        self.postMessage({ kind: 'output', output, stderr });
        return;
      }
      const normalize = text => text.trim().replace(/\s+/g, ' ');
      if (normalize(output) !== normalize(stdout)) {
        self.postMessage({ kind: 'wrong', index: i + 1, total, expected: stdout, output });
        return;
      }
    }
    self.postMessage({ kind: 'accepted', passed: total, total });
  } catch (error) {
    self.postMessage({ kind: 'error', message: error.message });
  }
};

self.postMessage({ kind: 'ready' });
