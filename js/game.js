// opening platform level: physics first (testable in node), drawing below
const G = 150, END = 2500;
const gaps = [[420, 452], [900, 940], [1380, 1416], [1500, 1540], [2040, 2084]];
const ledges = [[250, 118, 52], [600, 120, 44], [670, 90, 44], [1100, 118, 70], [1220, 92, 52], [1750, 120, 40], [1815, 96, 40], [1880, 72, 60], [2200, 116, 56]];
const pots = [340, 760, 1010, 1620, 1960, 2300].map(x => [x, G - 18, 14]);
const coins = [[275, 98], [436, 100], [690, 68], [920, 96], [1135, 98], [1245, 70], [1520, 98], [1700, 130], [1910, 52], [2228, 94]];
const newGame = () => ({ x: 30, y: G, vx: 0, vy: 0, ground: true, got: new Set(), safe: 30, done: false, t: 0 });

function step(s, k, dt) {
  if (s.done) return s;
  s.t += dt;
  s.vx = ((k.right ? 1 : 0) - (k.left ? 1 : 0)) * 110;
  if (k.jump && s.ground) { s.vy = -290; s.ground = false; }
  // pots are solid from the side, ledges and pot tops only from above
  const nx = Math.max(8, s.x + s.vx * dt);
  if (!pots.some(([x, y, w]) => nx + 7 > x && nx - 7 < x + w && s.y > y + 1)) s.x = nx;
  const was = s.y;
  s.vy = Math.min(s.vy + 700 * dt, 400);
  s.y += s.vy * dt;
  s.ground = false;
  const over = ([x, , w]) => s.x + 6 > x && s.x - 6 < x + w;
  const floors = [...ledges, ...pots].filter(over).map(f => f[1]);
  if (!gaps.some(([a, b]) => s.x - 4 > a && s.x + 4 < b)) floors.push(G);
  for (const f of floors) if (s.vy >= 0 && was <= f && s.y >= f) { s.y = f; s.vy = 0; s.ground = true; }
  if (s.ground && s.y === G && !gaps.some(([a, b]) => s.x > a - 30 && s.x < b + 30)) s.safe = s.x;
  if (s.y > 240) { s.x = s.safe; s.y = G; s.vy = 0; s.ground = true; } // no game over
  coins.forEach(([x, y], i) => { if (Math.abs(s.x - x) < 14 && y > s.y - 46 && y < s.y + 6) s.got.add(i); });
  if (s.x >= END) s.done = true;
  return s;
}

if (typeof module !== 'undefined') module.exports = { step, newGame, gaps, pots, coins, END };

if (typeof document !== 'undefined') (() => {
  const $ = id => document.getElementById(id), c = $('c'), g = c.getContext('2d');
  // height is fixed at 180 game pixels; width follows the window (tall phones keep 240 and letterbox)
  let W = 320;
  const fit = () => { W = c.width = Math.round(Math.min(430, Math.max(240, 180 * innerWidth / innerHeight))); g.imageSmoothingEnabled = false; };
  addEventListener('resize', fit); fit();
  const hero = new Image(); hero.src = 'game/hero.png';
  const keys = {}, pops = [];
  let s = newGame(), playing = false, last = 0, face = 1;

  const map = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump' };
  for (const [ev, v] of [['keydown', true], ['keyup', false]])
    addEventListener(ev, e => { if (playing && map[e.code]) { keys[map[e.code]] = v; e.preventDefault(); } });
  addEventListener('blur', () => Object.keys(keys).forEach(k => keys[k] = false));
  document.querySelectorAll('.pad button').forEach(b => {
    b.onpointerdown = e => { b.setPointerCapture(e.pointerId); keys[b.dataset.k] = true; };
    b.onpointerup = b.onpointercancel = () => keys[b.dataset.k] = false;
  });
  $('go').onclick = () => { document.documentElement.requestFullscreen?.().catch(() => {}); $('start').hidden = true; playing = true; $('go').blur(); };

  const box = (x, y, w, h, fill, line = '#14151f') => { g.fillStyle = line; g.fillRect(x, y, w, h); g.fillStyle = fill; g.fillRect(x + 1, y + 1, w - 2, h - 2); };
  const disc = (x, y, rx, ry, fill, a = 0, b = Math.PI * 2) => { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, 0, a, b); g.fill(); };
  const flowers = (cx, cy) => { for (let i = 0; i < 46; i++) { g.fillStyle = ['#e8468f', '#c22c72', '#ff7ab5', '#38b764'][i % 4]; g.fillRect(cx + (i * 37 % 29) - 14, cy + (i * 53 % 17) - 8, 3, 3); } };
  const win = (x, y) => { box(x, y, 11, 14, '#1f5fd0'); g.fillStyle = '#4f8ae8'; for (let i = 3; i < 12; i += 3) g.fillRect(x + 2, y + i, 7, 1); };
  const door = (x, y) => { disc(x + 11, y + 11, 11, 11, '#1f5fd0', Math.PI, 0); box(x, y + 11, 22, G - y - 11, '#1f5fd0'); g.fillStyle = '#14151f'; g.fillRect(x + 11, y + 2, 1, G - y - 3); for (let yy = y + 9; yy < G - 3; yy += 6) for (const xx of [3, 7, 14, 18]) g.fillRect(x + xx, yy, 1, 2); };
  const house = (x, y, w, dome, deco) => {
    if (dome) disc(x + w / 2, y, 14, 14, '#f4f4f4', Math.PI, 0);
    box(x, y, w, G - y, '#f4f4f4'); g.fillStyle = '#cfd6e4'; g.fillRect(x + w - 7, y + 1, 6, G - y - 2);
    box(x - 2, y - 3, w + 4, 4, '#f4f4f4'); win(x + 8, y + 12); if (w > 50) win(x + w - 24, y + 12);
    if (w > 55) door(x + 16, 116); if (deco) flowers(x + w - 8, y + 4);
  };
  // Figma mark on a gold coin; squash on x to spin
  const coin = (x, y, sx) => {
    g.save(); g.translate(x, y); g.scale(sx, 1);
    disc(0, 0, 9.5, 9.5, '#b86f0b'); disc(0, 0, 8.5, 8.5, '#ffcd25'); disc(0, 0, 6.5, 6.5, '#fff3b0');
    ['#f24e1e', '#ff7262', '#a259ff', '#1abcfe', '#0acf83'].forEach((col, i) => { g.fillStyle = col; g.fillRect(-3 + (i % 2) * 3, -5 + (i >> 1) * 3, 3, 3); });
    g.restore();
  };
  const text = (t, x, y) => { g.font = '8px PS'; g.fillStyle = '#14151f'; g.fillText(t, x + 1, y + 1); g.fillStyle = '#f4f4f4'; g.fillText(t, x, y); };
  const houses = [[0, 70, 64, true, true], [72, 108, 46], [500, 92, 60, false, true], [800, 74, 68, true], [1040, 104, 44], [1300, 80, 60, true, true], [1650, 100, 48], [2100, 90, 56, false, true], [2430, 62, 110, true, true]];

  function draw(cam, time) {
    g.fillStyle = '#41a6f6'; g.fillRect(0, 0, W, 180); g.fillStyle = '#73c8f8'; g.fillRect(0, 72, W, 32);
    disc(W - 47, 29, 11, 11, '#ffcd75');
    g.fillStyle = '#f4f4f4';
    for (let i = 0; i < 10; i++) { const x = i * 120 + 30 - cam * .2, y = 16 + i * 29 % 38; g.fillRect(x, y + 5, 36, 7); g.fillRect(x + 7, y, 15, 7); g.fillRect(x + 20, y + 2, 12, 6); }
    g.fillStyle = '#4b6e8f';
    for (let i = 0; i < 5; i++) { const x = i * 340 + 160 - cam * .35; g.beginPath(); g.moveTo(x, 104); g.lineTo(x + 45, 86); g.lineTo(x + 75, 92); g.lineTo(x + 110, 76); g.lineTo(x + 140, 104); g.fill(); }
    g.fillStyle = '#29759c'; g.fillRect(0, 104, W, 76);
    g.fillStyle = '#73c8f8';
    for (let i = 0; i < 90; i++) g.fillRect(((i * 83 - cam * .5 + time * (i % 3) * 3) % (W + 20) + W + 20) % (W + 20) - 10, 108 + i * 31 % 70, 2 + i % 5, 1);
    g.save(); g.translate(-Math.round(cam), 0);
    houses.forEach(h => house(...h));
    let from = 0;
    for (const [a, b] of [...gaps, [END + 200, 0]]) {
      box(from, G, a - from, 31, '#e6dfd2'); box(from, G, a - from, 5, '#1f5fd0');
      for (let row = 0; row < 3; row++) for (let x = from + row % 2 * 8 + 2; x < a - 15; x += 16) box(x, G + 8 + row * 8, 14, 6, '#d6cdbd', '#a89f92');
      from = b;
    }
    ledges.forEach(([x, y, w]) => { box(x, y, w, 9, '#f4f4f4'); g.fillStyle = '#1f5fd0'; g.fillRect(x + 1, y + 1, w - 2, 3); });
    pots.forEach(([x, y]) => { g.fillStyle = '#14151f'; g.fillRect(x, y, 14, 18); g.fillStyle = '#b55a37'; g.fillRect(x + 1, y + 1, 12, 16); flowers(x + 7, y - 2); });
    for (const cx of [225, 1180, 2150]) { // sleeping cats
      disc(cx + 9, G - 4, 10, 4, '#e0913a'); disc(cx + 18, G - 6, 5, 5, '#e0913a'); g.fillStyle = '#14151f'; g.fillRect(cx + 16, G - 6, 2, 1); g.fillRect(cx + 20, G - 6, 2, 1); text('z', cx + 24, G - 14 - (time * 2 | 0) % 2 * 3);
    }
    coins.forEach(([x, y], i) => { if (!s.got.has(i)) coin(x, y + Math.round(Math.sin(time * 4 + i)), Math.max(.2, Math.abs(Math.cos(time * 3 + i)))); });
    door(END - 4, 116);
    pops.forEach(p => text('+1', p.x - 6, p.y - (time - p.t) * 30));
    const f = s.done ? 5 : !s.ground ? 4 : s.vx ? 1 + (time * 10 | 0) % 3 : 0;
    if (s.vx) face = Math.sign(s.vx);
    g.translate(Math.round(s.x), Math.round(s.y) - 45); g.scale(face, 1);
    g.drawImage(hero, f * 30, 0, 30, 46, -15, 0, 30, 46);
    g.restore();
    coin(14, 14, 1); text(`x ${s.got.size}/${coins.length}`, 28, 18);
  }

  function loop(now) {
    const dt = Math.min((now - last) / 1000 || 0, 1 / 30); last = now;
    const time = now / 1000;
    if (playing) {
      const before = new Set(s.got);
      step(s, keys, dt);
      s.got.forEach(i => { if (!before.has(i)) pops.push({ x: coins[i][0], y: coins[i][1], t: time }); });
      if (s.done) { playing = false; $('score').textContent = `${s.got.size}/${coins.length} coins`; $('end').hidden = false; $('enter').focus(); }
    }
    while (pops.length && time - pops[0].t > .6) pops.shift();
    draw(Math.max(0, Math.min(s.x - 120, END + 60 - W)), time);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
