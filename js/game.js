// opening platform level: physics first (testable in node), drawing below
const G = 150, END = 1500;
const gaps = [[450, 482], [950, 984]];
const ledges = [[500, 118, 52], [880, 112, 48], [1300, 116, 56]];
const pots = [];
const springs = [1082];
const foes = [[560, 700], [1240, 1340]]; // walking cats: [from, to]
const foeX = ([a, b], t) => { const d = b - a, p = (t * 30) % (2 * d); return a + (p < d ? p : 2 * d - p); };
// the street: three buildings, one per stage of the portfolio; step into a door and press jump to go in
// each coin is one thing I do, from the portfolio's own stages and tools
const LABELS = ['UI/UX', 'FIGMA', 'LOGOS', 'MASCOTS', 'POSTERS', 'PIXEL ART', 'ASEPRITE', 'GAMES'];
const coins = [[210, 110], [420, 100], [525, 90], [640, 108], [900, 86], [1010, 96], [1094, 40], [1380, 96]];
const SHOPS = [
  [330, 'SCREENS', 'screens', '#1f5fd0', 'STAGE 1-1', 'Screens & Systems', 'UI/UX and web, designed end to end in Figma.', [['work/ui-vos-hero.webp', 'VOS'], ['work/ui-cultivate-banner.webp', 'Cultivate'], ['work/ui-aldawry-laptop.webp', 'Aldawry'], ['work/case-multime/key.webp', 'MULTI ME'], ['work/case-stratlab/key.webp', 'STRATLAB X']]],
  [760, 'MARKS', 'marks', '#e0913a', 'STAGE 1-2', 'Marks & Mascots', 'Logos and identities drawn from a single line.', [['work/thumb-mark-ostedh.webp', 'El Ostedh'], ['work/logo-gogym.webp', 'GoGym'], ['work/logo-hajji.webp', 'HajjiTex']]],
  [1190, 'POSTERS', 'walls', '#c0392b', 'STAGE 1-3', 'Walls & Posters', 'Print and campaigns loud enough to stop a scroll.', [['work/poster-bats.webp', 'Bats Fight'], ['work/poster-kencarson.webp', 'Ken Carson'], ['work/poster-carti.webp', 'Carti']]]];
const newGame = () => ({ x: 30, y: G, vx: 0, vy: 0, ground: true, got: new Set(), squashed: new Set(), safe: 30, done: false, t: 0 });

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
  if (s.ground && s.y === G && springs.some(x => Math.abs(s.x - x - 12) < 14)) { s.vy = -430; s.ground = false; }
  foes.forEach((f, i) => {
    const x = foeX(f, s.t);
    if (s.squashed.has(i) || Math.abs(s.x - x) > 13 || s.y < G - 12) return;
    if (s.vy > 0) { s.squashed.add(i); s.vy = -230; } // stomped
    else { s.x += s.x < x ? -28 : 28; s.vy = -170; s.ground = false; } // bumped, nothing lost
  });
  coins.forEach(([x, y], i) => { if (Math.abs(s.x - x) < 14 && y > s.y - 46 && y < s.y + 6) s.got.add(i); });
  if (s.x >= END) s.done = true;
  return s;
}

if (typeof module !== 'undefined') module.exports = { step, newGame, gaps, pots, coins, foes, foeX, END };

if (typeof document !== 'undefined') (() => {
  const $ = id => document.getElementById(id), c = $('c'), main = c.getContext('2d');
  let g = main; // swapped to the offscreen canvas while the title is composed
  // height is fixed at 180 game pixels; width follows the window (tall phones keep 240 and letterbox)
  let W = 320;
  const fit = () => { W = c.width = Math.round(Math.min(430, Math.max(240, 180 * innerWidth / innerHeight))); g.imageSmoothingEnabled = false; c.style.objectFit = Math.abs(W - 180 * innerWidth / innerHeight) < 1 ? 'cover' : 'contain'; }; // cover hides the rounding strip
  addEventListener('resize', fit); fit();
  // phone portrait: the canvas is taller than the 180px scene; `top` rows of sky go above it, the rest is terrace below
  const phone = matchMedia('(orientation:portrait) and (max-width:600px)');
  let top = 0, below = 0;
  function size() {
    const tall = phone.matches && $('end').hidden && c.clientWidth;
    const h = tall ? Math.max(180, Math.round(c.clientHeight * (onTitle ? 240 : 170) / c.clientWidth)) : 180;
    top = Math.round((h - 180) * (onTitle ? 1 : .7)); below = h - 180 - top;
    if (c.height !== h) { c.height = h; main.imageSmoothingEnabled = false; }
    main.setTransform(1, 0, 0, 1, 0, top);
  }
  const sky = (col, time) => { // extra sky above the scene, with a few more clouds
    if (!top) return;
    rect(0, -top, W, top, col); g.fillStyle = '#f4f4f4';
    for (let y = -26, i = 0; y > -top; y -= 30, i++) { const x = ((i * 97 + time * 4) % (W + 60)) - 40; g.fillRect(x, y + 5, 36, 7); g.fillRect(x + 7, y, 15, 7); g.fillRect(x + 20, y + 2, 12, 6); }
  };
  // chunky 5x7 digits for the phone coin counter: whole pixels, so they stay sharp over anything
  const GLYPH = { 0: '.###.#...##..###.#.###..##...#.###.', 1: '..#...##....#....#....#....#...###.', 2: '.###.#...#....#...#...#...#...#####', 3: '####.....#....#.###.....#....#####.', 4: '...#...##..#.#.#..#.#####...#....#.', 5: '######....####.....#....##...#.###.', 6: '.###.#....#....####.#...##...#.###.', 7: '#####....#...#...#...#....#....#...', 8: '.###.#...##...#.###.#...##...#.###.', '/': '....#....#...#...#...#...#....#....' };
  const digits = (str, x, y) => [...str].forEach((ch, n) => [...GLYPH[ch]].forEach((bit, i) => { if (bit === '#') rect(x + n * 12 + i % 5 * 2, y + (i / 5 | 0) * 2, 2, 2, '#f4f4f4'); }));
  const hero = new Image(); hero.src = 'game/hero.png';
  const keys = {}, pops = [];
  const seen = new Set();
  let tap = false; // a jump press, kept until the next frame so a quick tap still counts
  let s = newGame(), playing = false, onTitle = true, introAt = null, last = 0, face = 1;

  const map = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump' };
  for (const [ev, v] of [['keydown', true], ['keyup', false]])
    addEventListener(ev, e => { if (playing && map[e.code]) { keys[map[e.code]] = v; if (v && map[e.code] === 'jump') tap = true; e.preventDefault(); } });
  addEventListener('blur', () => Object.keys(keys).forEach(k => keys[k] = false));
  document.querySelectorAll('.pad button').forEach(b => {
    b.onpointerdown = e => { b.setPointerCapture(e.pointerId); keys[b.dataset.k] = true; if (b.dataset.k === 'jump') tap = true; };
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => keys[b.dataset.k] = false;
    b.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); // no long-press selection or callout on iOS
  });
  for (const el of [c, document.querySelector('.pad')]) el.addEventListener('contextmenu', e => e.preventDefault());
  // every way into the portfolio (finish button and both skip links) goes through the door
  document.querySelectorAll('a[href^="index.html"]').forEach(a => a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); closeDoor(a.href); }));
  $('go').onclick = () => { $('start').hidden = true; onTitle = false; introAt = performance.now() / 1000; $('go').blur(); };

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
  const houses = [[0, 70, 64, true, true], [72, 108, 46], [300, 92, 60, false, true], [500, 74, 68, true], [800, 104, 44], [860, 80, 60, true, true], [1090, 100, 48], [1210, 90, 56, false, true], [1430, 62, 110, true, true]];

  // Tunisian flag, drawn once and then rippled column by column
  const flag = document.createElement('canvas'); flag.width = 60; flag.height = 40;
  (() => {
    const f = flag.getContext('2d'), dot = (x, y, r, col) => { f.fillStyle = col; f.beginPath(); f.arc(x, y, r, 0, 7); f.fill(); };
    f.fillStyle = '#e70013'; f.fillRect(0, 0, 60, 40);
    dot(30, 20, 10, '#fff'); dot(30, 20, 7.5, '#e70013'); dot(32, 20, 6, '#fff');
    f.fillStyle = '#e70013'; f.beginPath();
    for (let i = 0; i < 10; i++) { const a = Math.PI + i * Math.PI / 5, r = i % 2 ? 1.9 : 4.6; f.lineTo(33 + Math.cos(a) * r, 20 + Math.sin(a) * r); }
    f.fill();
  })();

  const titleCv = document.createElement('canvas');
  const big = () => ({ x: Math.round(W * .03), y: 34, s: 3 }); // the waving hero, left side
  function title(time) {
    titleCv.width = W; titleCv.height = c.height; g = titleCv.getContext('2d'); g.imageSmoothingEnabled = false; g.translate(0, top);
    [['#2f6fd0', 0], ['#3f8fe8', 30], ['#63b4f4', 56], ['#ffcd9a', 80]].forEach(([col, y]) => { g.fillStyle = col; g.fillRect(0, y, W, 180 - y); });
    sky('#2f6fd0', time);
    disc(W * .58, 92, 16, 16, '#fff3b0');
    g.fillStyle = '#f4f4f4';
    for (let i = 0; i < 4; i++) { const x = ((i * 130 + time * 5) % (W + 60)) - 40, y = 10 + i * 31 % 40; g.fillRect(x, y + 5, 36, 7); g.fillRect(x + 7, y, 15, 7); g.fillRect(x + 20, y + 2, 12, 6); }
    g.fillStyle = '#5b6f9e'; g.beginPath(); [[0, 100], [W * .3, 72], [W * .38, 82], [W * .48, 66], [W * .75, 100]].forEach(p => g.lineTo(...p)); g.fill(); // Bou Kornine
    g.fillStyle = '#1f6f9c'; g.fillRect(0, 100, W, 80);
    g.fillStyle = '#8fd3f4'; for (let i = 0; i < 70; i++) g.fillRect((i * 83 + time * (i % 3 + 1) * 3) % W, 103 + i * 31 % 50, 2 + i % 5, 1);
    // the village climbing the hill on the right
    const village = [[-150, 92, 40, true], [-118, 108, 36], [-90, 70, 46, true], [-52, 88, 56], [-100, 124, 50], [-40, 56, 40, true]];
    village.forEach(([dx, y, w, dome]) => {
      const x = W + dx;
      if (dome) disc(x + w / 2, y, 12, 12, dome && w > 42 ? '#1f5fd0' : '#f4f4f4', Math.PI, 0);
      box(x, y, w, 170 - y, '#f4f4f4'); g.fillStyle = '#cfd6e4'; g.fillRect(x + w - 7, y + 1, 6, 168 - y);
      box(x - 2, y - 3, w + 4, 4, '#f4f4f4'); win(x + 7, y + 10);
    });
    door(W - 34, 116); flowers(W - 14, 60); flowers(W - 92, 72); flowers(W - 46, 92);
    // flag on its pole
    const fx = W - 112, fy = 14;
    g.fillStyle = '#14151f'; g.fillRect(fx - 3, fy - 3, 3, 62); disc(fx - 1.5, fy - 4, 3, 3, '#ffcd25');
    for (let i = 0; i < 60; i += 2) g.drawImage(flag, i, 0, 2, 40, fx + i, fy + Math.round(Math.sin(time * 4 - i / 9) * 2 * i / 60), 2, 40);
    // terrace
    box(-1, 164, W + 2, 17 + below, '#e6dfd2'); box(-1, 164, W + 2, 4, '#1f5fd0');
    for (let y = 171, row = 0; y < 180 + below; y += 9, row++) for (let x = 4 - row % 2 * 11; x < W; x += 22) box(x, y, 19, 7, '#d6cdbd', '#a89f92');
    g = main;
  }

  const rect = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const mix = (a, b, p) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - p) + parseInt(b.substr(i, 2), 16) * p).toString(16).padStart(2, '0')).join('');
  const boat = (x, time, sail) => {
    const y = 128 + Math.round(Math.sin(time * 2 + x) * 2);
    rect(x + 17, y - 32, 2, 32, '#14151f');
    g.fillStyle = sail; g.beginPath(); g.moveTo(x + 19, y - 32); g.lineTo(x + 38, y - 6); g.lineTo(x + 19, y - 6); g.fill();
    g.fillStyle = '#1f5fd0'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40, y); g.lineTo(x + 32, y + 9); g.lineTo(x + 8, y + 9); g.fill();
    rect(x + 2, y, 36, 2, '#f4f4f4');
  };
  const gull = (x, y, time) => { const w = Math.round(Math.sin(time * 8 + x) * 2); for (let i = 0; i < 4; i++) { rect(x - i * 2, y - w * i / 3, 2, 2, '#f4f4f4'); rect(x + 2 + i * 2, y - w * i / 3, 2, 2, '#f4f4f4'); } };
  const palm = x => {
    for (let y = 0; y < 62; y += 4) rect(x + Math.round(y * y / 900), G - 4 - y, 5, 4, y % 8 ? '#8a5a2b' : '#6e451f');
    const tx = x + 6, ty = G - 66;
    for (const [dx, dy] of [[-22, 6], [-18, -8], [0, -14], [18, -8], [22, 6]]) { g.strokeStyle = '#2f9e54'; g.lineWidth = 4; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + dx / 2, ty + dy - 8, tx + dx, ty + dy + 4); g.stroke(); }
  };
  const lamp = (x, lit) => { rect(x, 100, 2, 50, '#14151f'); box(x - 4, 92, 10, 10, lit ? '#ffcd25' : '#cfd6e4'); rect(x - 5, 89, 12, 3, '#14151f'); };
  const sign = (x, label) => { rect(x + 2, 132, 3, 18, '#6e451f'); g.font = '8px PS'; const w = Math.ceil(g.measureText(label).width) + 10; box(x + 3 - w / 2, 118, w, 15, '#8a5a2b'); g.fillStyle = '#f4f4f4'; g.fillText(label, x + 8 - w / 2, 129); };
  const awning = (x, y, w, a, b) => { for (let i = 0; i < w; i += 8) { rect(x + i, y, 8, 10, i % 16 ? b : a); disc(x + i + 4, y + 10, 4, 3, i % 16 ? b : a, 0, Math.PI); } };
  const cafe = x => {
    box(x, 66, 150, 84, '#f4f4f4'); box(x - 3, 62, 156, 6, '#f4f4f4');
    box(x + 24, 72, 102, 14, '#1f5fd0'); g.font = '8px PS'; g.fillStyle = '#f4f4f4'; g.fillText('CAFE SIDI', x + 39, 83);
    for (const dx of [14, 62, 112]) { disc(x + dx + 12, 112, 12, 12, '#123a86', Math.PI, 0); box(x + dx, 112, 24, 38, '#1f5fd0'); }
    awning(x + 4, 90, 144, '#1f5fd0', '#f4f4f4');
    for (const dx of [36, 88]) { rect(x + dx, 136, 18, 3, '#14151f'); rect(x + dx + 8, 139, 2, 11, '#14151f'); box(x + dx + 6, 129, 6, 7, '#d98e2b'); rect(x + dx + 8, 127, 2, 2, '#38b764'); }
  };
  const stall = (x, col) => {
    rect(x, 92, 3, 58, '#6e451f'); rect(x + 61, 92, 3, 58, '#6e451f'); awning(x - 4, 84, 72, col, '#ffcd75');
    for (let i = 0; i < 3; i++) { box(x + 7 + i * 18, 102, 14, 26, ['#c0392b', '#1f5fd0', '#2f9e54'][i]); rect(x + 9 + i * 18, 110, 10, 3, '#ffcd75'); rect(x + 9 + i * 18, 118, 10, 3, '#f4f4f4'); }
    for (let i = 0; i < 4; i++) { disc(x + 10 + i * 15, 144, 6, 6, '#b55a37'); rect(x + 7 + i * 15, 135, 6, 4, '#8a3f24'); }
  };
  const cage = (x, y) => { g.strokeStyle = '#f4f4f4'; g.lineWidth = 1; disc(x, y, 9, 9, '#1f5fd0', Math.PI, 0); for (let i = -8; i <= 8; i += 4) rect(x + i, y, 1, 14, '#f4f4f4'); rect(x - 9, y + 13, 19, 3, '#1f5fd0'); rect(x, y - 13, 1, 4, '#f4f4f4'); };
  const lighthouse = x => {
    for (let i = 0; i < 6; i++) rect(x + i, G - 14 - i * 14, 30 - i * 2, 14, i % 2 ? '#f4f4f4' : '#e70013');
    box(x + 5, G - 96, 20, 12, '#ffcd25'); disc(x + 15, G - 96, 11, 9, '#14151f', Math.PI, 0);
  };
  const bunting = (x0, x1, y) => { for (let x = x0; x < x1; x += 14) { const yy = y + Math.round(Math.sin((x - x0) / (x1 - x0) * Math.PI) * 10); rect(x, yy, 14, 1, '#14151f'); g.fillStyle = (x / 14 | 0) % 2 ? '#e70013' : '#f4f4f4'; g.beginPath(); g.moveTo(x + 2, yy + 1); g.lineTo(x + 12, yy + 1); g.lineTo(x + 7, yy + 11); g.fill(); } };
  const cat = (x, dir, time, col) => {
    const bob = (time * 8 | 0) % 2;
    disc(x, G - 7, 9, 5, col); disc(x + dir * 9, G - 11, 5, 5, col);
    for (const e of [-3, 2]) rect(x + dir * 9 + e, G - 18, 2, 3, col);
    rect(x + dir * 11, G - 12, 2, 2, '#14151f'); rect(x - dir * 11, G - 15, 2, 8, col);
    for (const l of [-6, -1, 4]) rect(x + l, G - 3, 2, 3 - (bob && l === -1 ? 1 : 0), col);
  };

  let crop = 0; // art px cut off the left edge by the portrait cover box
  const shop = (x, label, col, near, time) => {
    const L = x - 42;
    box(L, G - 66, 84, 66, '#f4f4f4'); rect(L + 1, G - 65, 82, 3, col);
    box(L - 4, G - 84, 92, 18, col); g.font = '8px PS'; const w = g.measureText(label).width; g.fillStyle = '#14151f'; g.fillText(label, Math.round(x - w / 2) + 1, G - 71); g.fillStyle = '#f4f4f4'; g.fillText(label, Math.round(x - w / 2), G - 72);
    for (let i = 0; i < 6; i++) rect(L + 4 + i * 13, G - 62, 7, 5, i % 2 ? '#f4f4f4' : col); // awning
    box(L + 6, G - 52, 24, 22, '#14151f', '#14151f');
    if (label === 'SCREENS') { rect(L + 8, G - 50, 20, 14, '#41a6f6'); rect(L + 10, G - 47, 9, 2, '#f4f4f4'); rect(L + 10, G - 43, 14, 2, '#ffcd25'); rect(L + 15, G - 36, 6, 4, '#a89f92'); }
    if (label === 'MARKS') { disc(L + 18, G - 41, 8, 8, '#e0913a'); rect(L + 13, G - 40, 10, 5, '#8a3a1a'); rect(L + 14, G - 45, 2, 2, '#14151f'); rect(L + 20, G - 45, 2, 2, '#14151f'); }
    if (label === 'POSTERS') { rect(L + 9, G - 50, 18, 20, '#e70013'); rect(L + 9, G - 44, 18, 4, '#14151f'); rect(L + 12, G - 36, 12, 2, '#f4f4f4'); }
    box(L + 56, G - 34, 16, 34, '#6e451f'); rect(L + 68, G - 17, 2, 2, '#ffcd25');
    if (near) { const b = Math.round(Math.sin(time * 8) * 1.5); text('\u25B2 ENTER', Math.round(x + 22 - 17), G - 38 + b); }
  };
  const coffee = x => { rect(x, G - 14, 22, 14, '#6e451f'); rect(x - 2, G - 16, 26, 3, '#8a5a2b'); rect(x + 6, G - 28, 10, 12, '#f4f4f4'); rect(x + 16, G - 25, 4, 6, '#f4f4f4'); rect(x + 7, G - 28, 8, 2, '#6e451f'); rect(x + 9, G - 33, 2, 4, '#d6cdbd'); rect(x + 13, G - 35, 2, 5, '#d6cdbd'); };
  const camera = x => { rect(x + 8, G - 14, 2, 14, '#14151f'); rect(x + 3, G - 3, 12, 3, '#14151f'); box(x, G - 28, 18, 13, '#3a3a4a'); disc(x + 9, G - 21, 4, 4, '#14151f'); disc(x + 9, G - 21, 2, 2, '#41a6f6'); rect(x + 12, G - 31, 5, 3, '#e70013'); };
  const dumbbell = x => { rect(x, G - 10, 3, 10, '#14151f'); rect(x + 3, G - 8, 2, 6, '#3a3a4a'); rect(x + 5, G - 6, 12, 2, '#a89f92'); rect(x + 17, G - 8, 2, 6, '#3a3a4a'); rect(x + 19, G - 10, 3, 10, '#14151f'); };
  function draw(cam, time, showHero) {
    const dusk = Math.max(0, Math.min(1, (cam - 600) / 500));
    rect(0, 0, W, 180, mix('#41a6f6', '#5b3f8c', dusk)); rect(0, 56, W, 24, mix('#5ab6f7', '#b0527f', dusk)); rect(0, 80, W, 24, mix('#73c8f8', '#ff9d5c', dusk));
    sky(mix('#41a6f6', '#5b3f8c', dusk), time);
    disc(W - 47, 29 + dusk * 62, 11 + dusk * 5, 11 + dusk * 5, mix('#ffcd75', '#ffe08a', dusk));
    g.fillStyle = '#f4f4f4';
    for (let i = 0; i < 10; i++) { const x = i * 120 + 30 - cam * .2, y = 16 + i * 29 % 38; g.fillRect(x, y + 5, 36, 7); g.fillRect(x + 7, y, 15, 7); g.fillRect(x + 20, y + 2, 12, 6); }
    g.fillStyle = '#4b6e8f';
    for (let i = 0; i < 5; i++) { const x = i * 340 + 160 - cam * .35; g.beginPath(); g.moveTo(x, 104); g.lineTo(x + 45, 86); g.lineTo(x + 75, 92); g.lineTo(x + 110, 76); g.lineTo(x + 140, 104); g.fill(); }
    rect(0, 104, W, 76 + below, mix('#29759c', '#3c3a78', dusk));
    g.fillStyle = '#73c8f8';
    for (let i = 0; i < 90; i++) g.fillRect(((i * 83 - cam * .5 + time * (i % 3) * 3) % (W + 20) + W + 20) % (W + 20) - 10, 108 + i * 31 % 70, 2 + i % 5, 1);
    g.save(); g.translate(-Math.round(cam), 0);
    // marina
    boat(360, time, '#f4f4f4'); boat(450, time, '#ff7262'); boat(540, time, '#ffcd75'); boat(600, time, '#f4f4f4');
    for (let i = 0; i < 4; i++) gull(360 + i * 70 + Math.sin(time + i) * 20, 34 + i * 17 % 30, time);
    houses.forEach(h => house(...h));
    // the street: coffee, camera and a dumbbell between the three buildings
    lamp(130, dusk); palm(190); palm(470); lamp(580, dusk); palm(650); palm(1050); lamp(1120, dusk); palm(1300);
    coffee(540); camera(930); dumbbell(1000); lamp(1300, 1); lighthouse(1360); bunting(1390, 1500, 46); lamp(1450, 1);
    SHOPS.forEach(([x, label, , col]) => shop(x, label, col, Math.abs(s.x - x - 22) < 18, time));
    let from = 0;
    for (const [a, b] of [...gaps, [END + 200, 0]]) {
      box(from, G, a - from, 31 + below, '#e6dfd2'); box(from, G, a - from, 5, '#1f5fd0');
      for (let row = 0; row < 3 + Math.ceil(below / 8); row++) for (let x = from + row % 2 * 8 + 2; x < a - 15; x += 16) box(x, G + 8 + row * 8, 14, 6, '#d6cdbd', '#a89f92');
      from = b;
    }
    ledges.forEach(([x, y, w]) => { box(x, y, w, 9, '#f4f4f4'); g.fillStyle = '#1f5fd0'; g.fillRect(x + 1, y + 1, w - 2, 3); });
    pots.forEach(([x, y]) => { g.fillStyle = '#14151f'; g.fillRect(x, y, 14, 18); g.fillStyle = '#b55a37'; g.fillRect(x + 1, y + 1, 12, 16); flowers(x + 7, y - 2); });
    for (const cx of [225, 690, 1250]) { // sleeping cats
      disc(cx + 9, G - 4, 10, 4, '#e0913a'); disc(cx + 18, G - 6, 5, 5, '#e0913a'); g.fillStyle = '#14151f'; g.fillRect(cx + 16, G - 6, 2, 1); g.fillRect(cx + 20, G - 6, 2, 1); text('z', cx + 24, G - 14 - (time * 2 | 0) % 2 * 3);
    }
    springs.forEach(x => { box(x, G - 7, 24, 7, '#e70013'); rect(x + 2, G - 10, 20, 3, '#ffcd75'); rect(x + 5, G - 5, 14, 2, '#f4f4f4'); });
    foes.forEach((f, i) => {
      const x = foeX(f, s.t);
      if (s.squashed.has(i)) { rect(x - 10, G - 3, 20, 3, '#3a3a4a'); return; }
      cat(x, foeX(f, s.t + .05) > x ? 1 : -1, time, i % 2 ? '#e0913a' : '#3a3a4a');
    });
    coins.forEach(([x, y], i) => { if (!s.got.has(i)) coin(x, y + Math.round(Math.sin(time * 4 + i)), Math.max(.2, Math.abs(Math.cos(time * 3 + i)))); });
    door(END - 4, 116);
    pops.forEach(p => text(LABELS[p.i], Math.round(p.x - g.measureText(LABELS[p.i]).width / 2), p.y - 12 - (time - p.t) * 18));
    const f = s.done ? 5 : !s.ground ? 4 : s.vx ? 1 + (time * 10 | 0) % 3 : 0;
    if (s.vx) face = Math.sign(s.vx);
    g.translate(Math.round(s.x), Math.round(s.y) - 45); g.scale(face, 1);
    if (showHero) g.drawImage(hero, f * 36, 0, 36, 46, -15, 0, 36, 46);
    g.restore();
    if (!phone.matches) { coin(crop + 14, 14, 1); text(`x ${s.got.size}/${coins.length}`, crop + 28, 18); text(`SHOPS ${seen.size}/${SHOPS.length}`, crop + 84, 18); return; }
    box(crop + 4, 4 - top, 62, 22, '#1a1c2c', '#f4f4f4'); coin(crop + 16, 15 - top, 1); digits(`${s.got.size}/${coins.length}`, crop + 29, 8 - top);
    text(`SHOPS ${seen.size}/${SHOPS.length}`, crop + 72, 18 - top);
  }

  // finish: the camera closes in on the hero, confetti falls and the bubble types itself
  const say = "Welcome! I'm Fares Manai, 21, a UI/UX and graphic designer from Tunis. I design screens, logos and posters, and I make games. Come see the work.";
  let doneAt = null;
  function finish(cam, time) {
    const t = time - doneAt, p = Math.min(t / .8, 1), e = p * p * (3 - 2 * p);
    draw(cam, time, false);
    main.fillStyle = `rgba(26,28,44,${.45 * e})`; main.fillRect(0, -top, W, c.height);
    for (let i = 0; i < 90; i++) {
      main.fillStyle = ['#ffcd25', '#e70013', '#1f5fd0', '#f4f4f4', '#3fbf6f'][i % 5];
      const y = (t * (35 + i % 7 * 9) + i * 53) % 220 - 30;
      if (t * (35 + i % 7 * 9) + i * 53 > 30) main.fillRect((i * 83 + Math.sin(time * 3 + i) * 6) % W, y, 3, (time * 8 + i & 1) ? 3 : 1);
    }
    // alternate between hopping with arms up and waving
    const wave = p === 1 && (t * 1.2 | 0) % 2, f = wave ? 6 + (time * 6 | 0) % 2 : 5;
    const hop = p < 1 ? Math.sin(p * Math.PI) * 30 : wave ? 0 : Math.abs(Math.sin(time * 8)) * 10;
    const k = 1 + 2 * e, x0 = s.x - cam - 15, y0 = s.y - 45, tx = innerWidth < innerHeight ? (W - 108) / 2 : W * .08;
    main.drawImage(hero, f * 36, 0, 36, 46, Math.round(x0 + (tx - x0) * e), Math.round(y0 + (34 - y0) * e - hop), 36 * k, 46 * k);
    if (p < 1) return;
    const n = (t - .8) * 30 | 0;
    $('typed').textContent = say.slice(0, n); $('untyped').textContent = say.slice(n);
    if ($('end').hidden) { $('end').hidden = false; $('enter').focus(); }
  }

  // a building opens a panel inside the game; the street waits behind it
  const pad = document.querySelector('.pad');
  function openShop([, , id, , lv, title, blurb, imgs]) {
    playing = false; Object.keys(keys).forEach(k => keys[k] = false); tap = false; seen.add(id); pad.hidden = true;
    $('shopLv').textContent = lv; $('shopT').textContent = title; $('shopP').textContent = blurb; $('shopGo').href = 'index.html#' + id;
    $('shopG').replaceChildren(...imgs.map(([src, cap]) => { const f = document.createElement('figure'), i = new Image(), c = document.createElement('figcaption'); i.src = src; i.alt = cap; c.textContent = cap; f.append(i, c); return f; }));
    $('shop').hidden = false; $('shopX').focus();
  }
  function closeShop() { if ($('shop').hidden) return; $('shop').hidden = true; pad.hidden = false; playing = true; }
  $('shopX').onclick = closeShop;
  addEventListener('keydown', e => { if (e.code === 'Escape') closeShop(); });

  function loop(now) {
    const dt = Math.min((now - last) / 1000 || 0, 1 / 30); last = now;
    const time = now / 1000;
    if (playing) {
      const before = new Set(s.got);
      step(s, keys, dt);
      s.got.forEach(i => { if (!before.has(i)) pops.push({ i, x: coins[i][0], y: coins[i][1], t: time }); });
      if (s.done) { playing = false; doneAt = time; $('score').textContent = `${s.got.size === coins.length ? 'ALL ' : ''}${s.got.size}/${coins.length} SKILLS: ${[...s.got].sort((a, b) => a - b).map(i => LABELS[i]).join(' · ') || 'none yet, try again!'}`; $('skip').hidden = true; document.querySelector('.pad').hidden = true; }
    }
    if (playing && (keys.jump || tap)) { const d = SHOPS.find(([x]) => Math.abs(s.x - x - 22) < 18); if (d) openShop(d); }
    tap = false;
    while (pops.length && time - pops[0].t > 1.2) pops.shift();
    const cam = Math.max(0, Math.min(s.x - 120, END + 60 - W));
    size();
    // portrait cover box: keep the hero on screen and as much road ahead as fits
    const view = c.clientWidth * c.height / c.clientHeight, cut = getComputedStyle(c).objectFit === 'cover' ? Math.max(0, W - view) : 0;
    crop = Math.round(Math.max(0, Math.min(cut, s.x - cam - Math.max(24, Math.min(56, view - 110)))));
    c.style.objectPosition = cut > 1 ? `${-crop * c.clientHeight / c.height}px 0` : '';
    if (onTitle) {
      title(time); main.drawImage(titleCv, 0, -top);
      const b = big();
      main.drawImage(hero, (6 + (time * 4 | 0) % 2) * 36, 0, 36, 46, b.x, b.y, 36 * b.s, 46 * b.s);
    } else if (introAt !== null) {
      // the title breaks into pixel blocks while the hero runs to the start of the level
      const p = Math.min((time - introAt) / 1.4, 1), b = big();
      draw(0, time, false); title(time);
      for (let y = -top; y < 180 + below; y += 10) for (let x = 0; x < W; x += 10)
        if ((x * 7 + y * 13) % 101 / 101 > p * 1.3 - .3 * x / W) main.drawImage(titleCv, x, y + top, 10, 10, x, y, 10, 10);
      const k = b.s + (1 - b.s) * p, x = b.x + (s.x - 15 - b.x) * p, y = b.y + (s.y - 45 - b.y) * p - Math.sin(p * Math.PI) * 30;
      main.drawImage(hero, (1 + (time * 10 | 0) % 3) * 36, 0, 36, 46, Math.round(x), Math.round(y), 36 * k, 46 * k);
      if (p === 1) { introAt = null; playing = true; $('skip').hidden = false; }
    } else if (doneAt !== null) finish(cam, time);
    else draw(cam, time, true);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
