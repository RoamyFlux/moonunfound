import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import ts from 'typescript';
import { engine, seed, sample } from '../src/lab/engine.ts';

const median = (list) => [...list].sort((a, b) => a - b)[list.length >> 1];
const time = (fn) => {
  const start = performance.now();
  fn();
  return performance.now() - start;
};
const repeat = (fn) => Array.from({ length: 9 }, fn);
const js = ts.transpileModule(readFileSync('src/lab/kernel.ts', 'utf8'), {
  compilerOptions: {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    removeComments: true,
  },
}).outputText;
const modules = {};
const code = {};
function calls(ping) {
  let sum = 0;
  const elapsed = time(() => {
    for (let i = 0; i < 1e6; i++) sum += ping(i);
  });
  assert.equal(sum, 499999500000);
  return elapsed;
}
for (const name of ['typescript', 'rust', 'blood']) {
  const bytes =
    name === 'typescript'
      ? Buffer.from(js)
      : readFileSync('public/lab/' + name + '.wasm');
  const compileMs =
    name === 'typescript'
      ? null
      : time(() => {
          modules[name] = new WebAssembly.Module(bytes);
        });
  const { ping } = engine(1, modules[name]);
  calls(ping);
  code[name] = {
    bytes: bytes.length,
    gzip: gzipSync(bytes).length,
    compileMs,
    pingNs: median(repeat(() => calls(ping))),
  };
}
const results = [];
for (const n of [1000, 10000, 100000]) {
  const names = Object.keys(code);
  const frames = 2e6 / n;
  const runs = names.map((name) => {
    const create = () => engine(n, modules[name]);
    const e = create();
    seed(e.data);
    sample(e, 60);
    return { name, e, initMs: median(repeat(() => time(create))), samples: [] };
  });
  for (let round = 0; round < 9; round++) {
    for (let i = 0; i < 3; i++) {
      const { e, samples } = runs[(round + i) % 3];
      seed(e.data);
      samples.push(sample(e, frames));
    }
    for (const { e } of runs.slice(1))
      assert.ok(
        Buffer.from(e.data.buffer, e.data.byteOffset, e.data.byteLength).equals(
          Buffer.from(runs[0].e.data.buffer),
        ),
        'Different particle states',
      );
  }
  for (const { name, e, initMs, samples } of runs) {
    results.push({
      n,
      name,
      frames,
      initMs,
      stateBytes: e.data.byteLength,
      bufferBytes: e.bytes,
      ms: median(samples),
      samples,
    });
  }
}
console.log(
  JSON.stringify(
    {
      node: process.version,
      os: process.platform,
      arch: process.arch,
      code,
      results,
    },
    null,
    2,
  ),
);
