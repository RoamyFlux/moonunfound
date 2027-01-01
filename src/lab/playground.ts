import { engine, seed, sample } from './engine';

const canvas = document.querySelector('canvas')!;
const ctx = canvas.getContext('2d')!;
const controls = document.querySelector('fieldset')!;
const byId = (id: string) => document.getElementById(id)!;
const selector = byId('engine') as HTMLSelectElement;
const count = byId('count') as HTMLSelectElement;
const [gravity, torque, speed] = document.querySelectorAll('input');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const modules = new Map<string, WebAssembly.Module>();

async function load(name: string) {
  if (name === 'TypeScript') return;
  if (!modules.has(name)) {
    const response = await fetch('/lab/' + name.toLowerCase() + '.wasm');
    if (!response.ok) throw Error(name);
    modules.set(name, await WebAssembly.compile(await response.arrayBuffer()));
  }
  return modules.get(name);
}

let sim = engine(Number(count.value));
seed(sim.data);
function initialPlay() {
  try {
    return (
      !motion.matches &&
      localStorage.getItem('moon-eco') !== 'true' &&
      localStorage.getItem('sky-paused') !== 'true'
    );
  } catch {
    return !motion.matches;
  }
}
let playing = initialPlay(),
  visible = false,
  frame = 0;
let start = 0,
  last = 0,
  frames = 0,
  cost = 0;
function draw() {
  const { width: w, height: h } = canvas;
  const r = Math.min(w, h) * 0.46;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate(-0.34);
  ctx.scale(1, 0.66);
  ctx.strokeStyle = '#acdfff22';
  for (const radius of [0.32, 0.63, 0.98]) {
    ctx.beginPath();
    ctx.arc(0, 0, r * radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  const data = sim.data;
  // El muestreo solo limita el dibujo. La física procesa todas las partículas.
  const stride = 4 * Math.ceil(data.length / 40000);
  const size = Math.max(1.3, r * 0.006);
  ctx.fillStyle = '#65ecffab';
  for (let i = 0; i < data.length; i += stride) {
    ctx.fillRect(data[i] * r, data[i + 1] * r, size, size);
  }
  ctx.fillStyle = '#ffe695';
  for (let i = 0; i < data.length; i += stride * 19) {
    ctx.fillRect(data[i] * r, data[i + 1] * r, size * 1.6, size * 1.6);
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, r * 0.105, 0, 2 * Math.PI);
  ctx.shadowColor = '#00e5ff';
  ctx.shadowBlur = r * 0.1;
  ctx.fillStyle = '#050b18';
  ctx.fill();
  ctx.strokeStyle = '#b2ffff';
  ctx.stroke();
  ctx.shadowBlur = 0;
}
function tick(t: number) {
  const g = +gravity.value,
    spin = +torque.value;
  const dt =
    Math.max(0, Math.min(0.04, (t - last) / 1000)) * Number(speed.value);
  const before = performance.now();
  sim.step(g, spin, dt);
  cost += performance.now() - before;
  last = t;
  frames++;
  draw();
  if (t - start >= 1000) {
    byId('fps').textContent =
      Math.round((frames * 1000) / (t - start)) + ' FPS';
    byId('cost').textContent =
      cost === 0
        ? 'Below timer precision'
        : (cost / frames).toFixed(3) + ' ms physics / frame';
    frames = cost = 0;
    start = t;
  }
  frame = requestAnimationFrame(tick);
}
function sync() {
  cancelAnimationFrame(frame);
  byId('toggle').textContent = playing ? 'Pause' : 'Play';
  byId('fps').textContent = playing ? '— FPS' : 'Paused';
  byId('cost').textContent = '— ms physics / frame';
  frames = cost = 0;
  start = last = performance.now();
  if (playing && visible && !document.hidden && !controls.disabled)
    frame = requestAnimationFrame(tick);
}
const result = byId('result');
function caption() {
  byId('caption').textContent =
    selector.value +
    ' · ' +
    Math.min(10000, +count.value).toLocaleString('en-US') +
    ' visible / ' +
    count.selectedOptions[0].text +
    ' simulated';
}
async function change() {
  controls.disabled = true;
  sync();
  const n = Number(count.value);
  result.textContent = 'Loading…';
  try {
    const next = engine(n, await load(selector.value));
    if (next.data.length === sim.data.length) next.data.set(sim.data);
    else seed(next.data);
    sim = next;
    result.textContent =
      'Compare the same orbit at the selected count. Physics only, no drawing.';
  } catch {
    result.textContent = selector.value + ' unavailable. Using TypeScript.';
    selector.value = 'TypeScript';
    sim = engine(n);
    seed(sim.data);
  } finally {
    controls.disabled = false;
    caption();
    draw();
    sync();
  }
}
async function compare() {
  controls.disabled = true;
  sync();
  const n = +count.value;
  const rows = [
    'Fixed orbit · ' + count.selectedOptions[0].text + ' · ms / step',
  ];
  try {
    for (const option of selector.options) {
      result.textContent = rows.join('\n') + '\nTesting ' + option.value + '…';
      try {
        const test = engine(n, await load(option.value));
        seed(test.data);
        sample(test, 30);
        const times = [];
        for (let i = 0; i < 5; i++) {
          await new Promise((resolve) => requestAnimationFrame(resolve));
          seed(test.data);
          times.push(sample(test, 2e6 / n));
        }
        rows.push(
          option.value + '　' + times.sort((a, b) => a - b)[2].toFixed(4),
        );
      } catch {
        rows.push(option.value + ' unavailable');
      }
    }
  } finally {
    result.textContent = rows.join('\n');
    controls.disabled = false;
    sync();
  }
}
for (const input of [gravity, torque, speed]) {
  const update = () => {
    input.previousElementSibling!.textContent = input.value;
  };
  input.oninput = update;
  update();
}
selector.onchange = count.onchange = change;
byId('compare').onclick = compare;
byId('toggle').onclick = () => {
  playing = !playing;
  sync();
};
byId('reset').onclick = () => {
  seed(sim.data);
  draw();
  sync();
};
motion.addEventListener('change', () => {
  if (motion.matches) {
    playing = false;
    sync();
  }
});
document.addEventListener('visibilitychange', sync);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  sync();
}).observe(canvas);
new ResizeObserver(() => {
  const ratio = Math.min(devicePixelRatio, 1.5);
  canvas.width = canvas.clientWidth * ratio;
  canvas.height = canvas.clientHeight * ratio;
  draw();
}).observe(canvas);
caption();
sync();
