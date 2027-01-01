import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { engine, seed } from '../src/lab/engine.ts';
import { galaxy } from '../src/lib/cosmos.ts';
import { createHash } from 'node:crypto';

test('Reject invalid particle counts', () => {
  for (const n of [-1, 0, 1.2, NaN, Infinity, 100001])
    assert.throws(() => engine(n), RangeError);
});
for (const name of ['rust', 'blood']) {
  const module = new WebAssembly.Module(
    readFileSync('public/lab/' + name + '.wasm'),
  );
  for (const n of [1, 1000, 10000, 100000]) {
    test(name + ' matches the TypeScript reference at ' + n, () => {
      const ref = engine(n),
        other = engine(n, module);
      seed(ref.data);
      other.data.set(ref.data);
      const buffer = other.data.buffer;
      for (const args of [
        [0, 0, 0],
        [0.32, -0.05, 0.008],
        [1, 0.05, 0.08],
        [0, 0, 0.04],
      ]) {
        ref.step(...args);
        other.step(...args);
        assert.ok(other.data.buffer === buffer);
        assert.deepStrictEqual(ref.data, other.data);
      }
    });
  }
}
test('Galaxy yields and keeps the baseline RGBA bytes', () => {
  const jobs = [];
  let pixels;
  galaxy(
    {
      getContext: () => ({
        createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
        putImageData: (p) => (pixels = p.data),
      }),
    },
    (job) => jobs.push(job),
  );
  assert.equal(pixels, undefined);
  while (jobs.length) jobs.shift()();
  assert.equal(
    createHash('sha256').update(pixels).digest('hex'),
    JSON.parse(readFileSync('docs/before.json')).hash,
  );
});
