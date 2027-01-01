import assert from 'node:assert/strict';
import { relative, join } from 'node:path';
import { readFileSync, readdirSync } from 'node:fs';

const files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) =>
    relative('dist', join(entry.parentPath, entry.name)).replaceAll('\\', '/'),
  );
for (const file of files) {
  assert.doesNotMatch(
    file,
    /(^|\/)(\.|scripts\/|docs\/|preview\/|node_modules\/)|\.(ts|mjs|rs|blood|log|map|csv|kra|pem|key)$|(?:frames|phone-proof|release-test|mobile-lab)\.html$/i,
  );
}
const read = (file) => readFileSync('dist/' + file, 'utf8');
const lab = files.filter((file) => file.startsWith('lab/')).sort();
assert.deepEqual(lab, ['lab/blood.wasm', 'lab/index.html', 'lab/rust.wasm']);
const home = read('index.html');
assert.match(home, /href="\/lab\/"/);
assert.doesNotMatch(home, /\.wasm|\/_astro\/lab\./);
for (const file of files.filter(
  (f) => f.startsWith('_astro/') && !f.startsWith('_astro/lab.'),
)) {
  assert.doesNotMatch(read(file), /\.wasm|\/lab\.astro_/);
}
for (const file of lab.filter((file) => file.endsWith('.wasm'))) {
  const bytes = readFileSync('dist/' + file);
  assert.deepEqual(bytes, readFileSync('public/' + file));
  const module = new WebAssembly.Module(bytes);
  assert.deepEqual(WebAssembly.Module.imports(module), []);
  assert.equal(
    typeof new WebAssembly.Instance(module).exports.step,
    'function',
  );
}
console.log(
  'Verified ' +
    files.length +
    ' production assets, isolated Lab and both WASM binaries.',
);
