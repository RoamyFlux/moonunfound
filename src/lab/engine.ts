import { advance } from './kernel.ts';
export type Engine = {
  data: Float64Array;
  step: (g: number, spin: number, dt: number) => void;
  bytes: number;
  ping: (n: number) => number;
};
export function seed(data: Float64Array) {
  let s = 17;
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < data.length; i += 4) {
    const r = 0.09 + 0.84 * rand(),
      a = rand() * Math.PI * 2,
      v = r * Math.sqrt(0.32 / (0.12 + r * r));
    data[i] = r * Math.cos(a);
    data[i + 1] = r * Math.sin(a);
    data[i + 2] = -v * Math.sin(a);
    data[i + 3] = v * Math.cos(a);
  }
}
export function engine(n: number, module?: WebAssembly.Module): Engine {
  if (!Number.isInteger(n) || n < 1 || n > 100000)
    throw RangeError('Particle count');
  if (!module) {
    const data = new Float64Array(n * 4);
    return {
      data,
      bytes: data.byteLength,
      step: (...args) => advance(data, ...args),
      ping: (x) => x,
    };
  }
  const { memory, __heap_base, step, ping, blood_alloc, __wasm_call_ctors } =
    new WebAssembly.Instance(module).exports as {
      blood_alloc?: (size: number, align: number) => number;
      __wasm_call_ctors?: () => void;
      memory: WebAssembly.Memory;
      __heap_base: WebAssembly.Global;
      step: (p: number, n: number, g: number, s: number, t: number) => void;
      ping: (n: number) => number;
    };
  __wasm_call_ctors?.();
  // Blood recibe la longitud en elementos de la vista, Rust en partículas.
  const length = blood_alloc ? n * 4 : n;
  const ptr = blood_alloc
    ? blood_alloc(32 * n, 16) >>> 0
    : Number(__heap_base.value);
  if (!ptr) throw Error('Missing particle buffer');
  const pages = Math.ceil((ptr + 32 * n - memory.buffer.byteLength) / 65536);
  if (pages > 0) memory.grow(pages);
  const data = new Float64Array(memory.buffer, ptr, n * 4);
  return {
    data,
    bytes: memory.buffer.byteLength,
    step: (g, s, t) => step(ptr, length, g, s, t),
    ping,
  };
}
export function sample(e: Engine, frames: number) {
  const start = performance.now();
  for (let i = 0; i < frames; i++) e.step(0.32, 0.001, 1 / 120);
  return (performance.now() - start) / frames;
}
