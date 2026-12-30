// Draw at the viewport's own proportions so stars stay square on rotation.
export function mobileSky(canvas: HTMLCanvasElement) {
  const w = canvas.width = Math.ceil(canvas.clientWidth / 2);
  const h = canvas.height = Math.ceil(canvas.clientHeight / 2);
  if (!w || !h) return;
  const c = canvas.getContext('2d')!;
  let seed = 917;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const depth = Math.min(33, Math.round(h * .095));

  // Leave breathing room for the introduction and planet labels.
  // Anchor stars in rows so toolbar resizing only reveals or hides rows.
  for (let i = 0; i < w * (h - depth) / 530; i++) {
    const x = Math.floor(random() * w), y = Math.floor((i + random()) * 530 / w);
    c.globalAlpha = (.2 + random() * .6) * (Math.abs(x / w - .5) < .32 ? .45 : 1);
    c.fillStyle = i % 9 ? '#b2dcff' : '#ffdb98';
    if (y < h - depth) c.fillRect(x, y, 1, 1);
  }
  for (const [u,v] of [[.08,.16],[.92,.35],[.14,.55],[.95,.76],[.26,.88]]) {
    const x = Math.round(u*w), y = Math.round(v*h);
    c.fillStyle = u > .9 ? '#ffdf9c' : '#8cecff';
    c.globalAlpha = .38;
    c.fillRect(x-1,y,3,1);
    c.fillRect(x,y-2,1,5);
    c.globalAlpha = 1;
    c.fillRect(x,y,1,1);
  }

  // Three stepped ridgelines with a sheltered valley in the middle.
  c.globalAlpha = 1;
  const peak = Math.floor(w * .84);
  seed = 42;
  for (const [layer,color] of ['#304565','#1b2c4d','#0b152a'].entries()) {
    c.fillStyle = color;
    for (let x = 0; x < w; x++) {
      const t = x / w;
      const ripple = Math.sin(x*.08+layer*3)*.08 + Math.sin(x*.26+layer)*.035;
      const height = depth * (.61 - layer*.2 + Math.abs(t-.48)*.67 + ripple);
      const y = h - Math.round(height + random()*.75);
      c.fillRect(x, y, 1, h-y);
      // The far ridge picks up a broken line of reflected light.
      if (layer === 0 && ripple > -.03) {
        c.fillStyle = '#87cbd74d';
        c.fillRect(x, y, 1, 1);
        c.fillStyle = color;
      }
      if (layer === 1 && x === peak) {
        c.fillStyle = '#617f99';
        c.fillRect(x,y-10,1,10);
        c.fillRect(x-2,y-6,5,1);
        c.fillStyle = '#ffcd73';
        c.fillRect(x,y-11,1,1);
        c.fillStyle = '#ffbb6426';
        c.fillRect(x-1,y-12,3,3);
        c.fillStyle = color;
      }
    }
  }
}
