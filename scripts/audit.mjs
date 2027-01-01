import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
const { galaxy } = await import(process.cwd() + '/src/lib/cosmos.ts');
const html = fs.readFileSync('dist/index.html', 'utf8');
const files = [
  'index.html',
  ...new Set(
    [...html.matchAll(/(?:src|href)="\/(.*?)"/g)]
      .map((x) => x[1])
      .filter((x) => x.startsWith('_astro/')),
  ),
];
const sizes = files.map((f) => fs.readFileSync('dist/' + f));
const runs = [],
  slices = [];
let image;
for (let n = 0; n < 8; n++) {
  const t = performance.now();
  const jobs = [];
  let start = t;
  galaxy(
    {
      getContext: () => ({
        createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
        putImageData: (p) => (image = p.data),
      }),
    },
    (fn) => jobs.push(fn),
  );
  if (n) slices.push(performance.now() - start);
  while (jobs.length) {
    start = performance.now();
    jobs.shift()();
    if (n) slices.push(performance.now() - start);
  }
  if (n) runs.push(performance.now() - t);
}
console.log(
  JSON.stringify({
    files,
    maxSlice: Math.max(...slices),
    raw: sizes.reduce((s, b) => s + b.length, 0),
    gzip: sizes.reduce((s, b) => s + gzipSync(b).length, 0),
    runs,
    median: [...runs].sort((a, b) => a - b)[3],
    hash: createHash('sha256').update(image).digest('hex'),
  }),
);
