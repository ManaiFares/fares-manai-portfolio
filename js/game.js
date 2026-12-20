// Intro game: "design crimes" shooter. Bad design falls over Sidi Bou Said, the hero shoots it down, each kill turns it into its fixed version
// and shows a design rule. The rules come first (testable in node: node game/test.js), drawing and input below.
const GROUND = 14, HERO_H = 46, FALL = 6, BOSS_FALL = 8, CAP = 36; // CAP: the game ends by itself at 36 s, whatever happens
const SPEC = {
  comic:   { w: 30, h: 18, pts: 100, rule: 'Font choice matters' },
  gray:    { w: 30, h: 18, pts: 100, rule: 'Contrast matters' },
  button:  { w: 32, h: 20, pts: 100, rule: 'Align everything' },
  fonts:   { w: 32, h: 26, pts: 150, rule: 'One font family is enough' },
  logo:    { w: 36, h: 14, pts: 150, rule: 'Never stretch a logo' },
  icon:    { w: 22, h: 22, pts: 150, rule: 'Sharp icons, always' },
  rainbow: { w: 30, h: 20, pts: 150, rule: 'Keep gradients subtle' },
  boss:    { w: 88, h: 44, pts: 500, rule: 'The logo is big enough', hp: 10 }
};
// [spawn second, enemy, x as a fraction of the screen width]
const PLAN = [[.8, 'comic', .25], [3, 'gray', .75], [5.2, 'button', .5],
  [11.5, 'fonts', .2], [13.5, 'logo', .8], [15.5, 'icon', .4], [17.5, 'rainbow', .65],
  [24.5, 'boss', .5]];
// two rare power-ups: the grid shoots a wide beam for 4 s, the palette slows the enemies for 5 s
const PU_PLAN = [[7.5, 'grid', .5], [12.5, 'pal', .35]];
const wave = t => t < 11 ? 1 : t < 24 ? 2 : 3;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mult = c => c >= 8 ? 3 : c >= 4 ? 2 : 1; // PIXEL PERFECT x2 / x3 for consecutive hits
const newGame = (W = 320, H = 180) => ({ W, H, t: 0, hx: W / 2, hearts: 3, score: 0, cd: 0, n: 0, p: 0, en: [], pu: [], bul: [], ev: [], banner: null, keepUntil: 0, done: false, endT: null, fired: 0, combo: 0, stopped: new Set(), landed: 0, sat: 1, beamUntil: 0, slowUntil: 0 });

function step(s, k, dt) {
  if (s.done) return s;
  s.t += dt; s.ev = [];
  const gy = s.H - GROUND, beam = s.t < s.beamUntil, slow = s.t < s.slowUntil ? .5 : 1;
  s.hx = clamp(s.hx + ((k.right ? 1 : 0) - (k.left ? 1 : 0)) * s.W * .5 * dt, 18, s.W - 18);
  s.cd -= dt;
  if (k.fire && s.cd <= 0) { s.bul.push({ x: s.hx, y: gy - HERO_H + 14, beam, seen: new Set() }); s.cd = .24; s.fired++; }
  while (s.n < PLAN.length && s.t >= PLAN[s.n][0]) {
    const [, kind, fx] = PLAN[s.n], sp = SPEC[kind];
    s.en.push({ kind, fx, age: 0, hp: sp.hp || 1, ph: s.n * 1.9, w: sp.w, h: sp.h, x: fx * s.W, y: -sp.h, hit: -9 }); s.n++;
  }
  while (s.p < PU_PLAN.length && s.t >= PU_PLAN[s.p][0]) { const [, kind, fx] = PU_PLAN[s.p++]; s.pu.push({ kind, fx, age: 0, w: 14, h: 14, x: fx * s.W, y: -14 }); }
  s.bul.forEach(b => b.y -= 330 * dt);
  s.bul = s.bul.filter(b => { if (b.y > -8) return true; if (!b.seen.size) { s.combo = 0; s.ev.push({ k: 'break' }); } return false; }); // a shot that hits nothing ends the combo
  for (const e of s.en) {
    e.age += dt * (e.kind === 'boss' ? 1 : slow);
    e.y = -e.h + (gy + e.h) * e.age / (e.kind === 'boss' ? BOSS_FALL : FALL);
    e.x = clamp(e.fx * s.W + (e.kind === 'boss' ? 0 : Math.sin(e.age * 1.7 + e.ph) * 8), e.w / 2, s.W - e.w / 2);
  }
  for (const u of s.pu) {
    u.age += dt; u.y = -u.h + (gy + u.h) * u.age / FALL; u.x = clamp(u.fx * s.W + Math.sin(u.age * 2) * 6, 8, s.W - 8);
    if (u.y + u.h >= gy - HERO_H + 10 && Math.abs(u.x - s.hx) <= 18) {
      u.gone = true; if (u.kind === 'grid') s.beamUntil = s.t + 4; else s.slowUntil = s.t + 5;
      s.ev.push({ k: 'pu', kind: u.kind, x: u.x, y: u.y });
    } else if (u.y >= gy) u.gone = true;
  }
  s.pu = s.pu.filter(u => !u.gone);
  for (const b of s.bul) for (const e of s.en) {
    if (e.dead || b.seen.has(e) || Math.abs(b.x - e.x) > e.w / 2 + (b.beam ? 16 : 1) || b.y < e.y || b.y > e.y + e.h) continue;
    b.seen.add(e); if (!b.beam) b.y = -99; // the beam goes through
    e.hp--; e.hit = s.t; s.combo++;
    if (s.combo === 4 || s.combo === 8) s.ev.push({ k: 'combo', m: mult(s.combo) });
    if (e.hp > 0) { s.ev.push({ k: 'hit', x: e.x, y: e.y + e.h / 2 }); continue; }
    e.dead = true;
    const sp = SPEC[e.kind], bonus = (mult(s.combo) - 1) * 25;
    s.stopped.add(e.kind);
    if (s.hearts > 0) { s.score += sp.pts + bonus; s.ev.push({ k: 'pts', x: e.x, y: e.y, v: sp.pts + bonus }); }
    s.sat = Math.min(1, s.sat + .12);
    s.ev.push({ k: 'kill', kind: e.kind, x: e.x, y: e.y, big: e.kind === 'boss' });
    s.banner = { text: sp.rule, from: s.t + .45, until: s.t + .45 + 1.5 }; // the fixed version shows first, then the rule
    if (e.kind === 'boss') { s.bossDone = true; s.sat = 1; }
    break;
  }
  for (const e of s.en) {
    if (e.dead || e.y + e.h < gy) continue;
    e.dead = true; // reached the ground: one heart, never below zero, the town loses colour, and the game goes on
    s.hearts = Math.max(0, s.hearts - 1); s.landed++; s.sat = Math.max(.15, s.sat - .22);
    s.ev.push({ k: 'miss', x: e.x });
    if (s.hearts === 0) s.keepUntil = s.t + 2.2;
    if (e.kind === 'boss') { s.bossDone = true; s.sat = 1; }
  }
  s.en = s.en.filter(e => !e.dead);
  if (s.bossDone || s.t >= CAP) { s.done = true; s.endT = s.t; s.sat = 1; }
  return s;
}

if (typeof module !== 'undefined') module.exports = { step, newGame, SPEC, PLAN, PU_PLAN, GROUND, HERO_H, CAP, wave, mult };

if (typeof document !== 'undefined') (() => {
  const $ = id => document.getElementById(id), c = $('c'), main = c.getContext('2d'), screen = $('screen');
  let g = main; // swapped while the rulebook icons are drawn
  const rm = matchMedia('(prefers-reduced-motion:reduce)').matches, coarse = matchMedia('(pointer:coarse)').matches;
  if (rm) { document.body.classList.add('rm'); $('go').innerHTML = '&#9654; PRESS START'; }
  const INK = '#14151f';
  let s = newGame(), scale = 4, playing = false, doneAt = null, auto = coarse, fx = [], fixes = [], splats = [], toasts = [], lastT = 0, face = 1, firing = 0;
  let satD = 1, mood = 0, prevMood = 0, moodAt = -9, wince = 0, cheer = 0, shake = 0, freeze = 0, startedAt = 0, lastWave = 1, bgs = null;
  const keys = {}, hero = new Image(); hero.src = 'game/hero.png';
  window.__game = () => s; // read by game/test.js

  // ---- size: whole pixels only, so the art stays sharp; the logical size follows the screen
  function size() {
    const pads = playing && coarse;
    screen.classList.toggle('pad-below', pads && innerHeight > innerWidth);
    screen.classList.toggle('pad-side', pads && innerHeight <= innerWidth);
    const cs = getComputedStyle(screen), aw = screen.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), ah = screen.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    scale = Math.max(1, Math.round(Math.min(aw / 190, ah / 190)));
    while (scale > 1 && ah / scale < 150) scale--;
    const w = Math.max(120, Math.floor(aw / scale)), h = Math.max(120, Math.floor(ah / scale));
    if (w === c.width && h === c.height && bgs) return;
    const ow = s.W; c.width = w; c.height = h; c.style.width = w * scale + 'px'; c.style.height = h * scale + 'px';
    s.hx *= w / ow; s.W = w; s.H = h; g = main; g.imageSmoothingEnabled = false; bgs = [0, 1, 2].map(m => makeBg(w, h, m));
  }
  addEventListener('resize', size); addEventListener('orientationchange', () => setTimeout(size, 200));

  // ---- helpers: everything snaps to whole pixels
  const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const pill = (x, y, w, h, fill, line = INK) => { r(x, y + 1, w, h - 2, line); r(x + 1, y, w - 2, h, line); r(x + 1, y + 1, w - 2, h - 2, fill); };
  const text = (t, x, y, col = '#f4f4f4', sh = INK) => { g.font = '8px PS'; g.textBaseline = 'alphabetic'; g.fillStyle = sh; g.fillText(t, Math.round(x) + 1, Math.round(y) + 1); g.fillStyle = col; g.fillText(t, Math.round(x), Math.round(y)); };
  const width = t => t.length * 8;
  const center = (t, y, col, sh) => text(t, (s.W - width(t)) / 2, y, col, sh);
  const wrap = (t, max) => { const out = []; let line = ''; for (const wd of t.split(' ')) { if ((line + ' ' + wd).trim().length > max) { out.push(line); line = wd; } else line = (line + ' ' + wd).trim(); } out.push(line); return out; };
  const HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
  const heart = (x, y, on) => HEART.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') r(x + i, y + j, 1, 1, on ? '#e70013' : '#3a3a4a'); }));
  const ARROW = ['..#..', '.##..', '#####', '.##..', '..#..'];
  const arrow = (x, y, flip) => ARROW.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') r(x + (flip ? 4 - i : i), y + j, 1, 1, '#f4f4f4'); }));

  // ---- background: Sidi Bou Said in three moods (day, sunset, night), drawn once per size; a grey copy of each lets the town fade and heal
  const MOODS = [
    { sky: ['#41a6f6', '#5ab6f7', '#73c8f8'], sea: '#29759c', wave: '#73c8f8', hill: '#4b6e8f', wall: '#f4f4f4', shade: '#d6cdbd', top: '#e6dfd2', dome: '#1f5fd0', door: '#1f5fd0', win: '#1f5fd0', ground: '#e6dfd2', line: '#1f5fd0', tile: '#d6cdbd' },
    { sky: ['#7a4a9a', '#d0577a', '#ff9d5c'], sea: '#b0527f', wave: '#ffb37a', hill: '#6b3f7a', wall: '#ffe4c9', shade: '#d79a86', top: '#f0c4a8', dome: '#3b5dc9', door: '#3b5dc9', win: '#3b5dc9', ground: '#f0c9a8', line: '#3b5dc9', tile: '#d79a86', sun: 1, shadow: 1 },
    { sky: ['#14151f', '#1a1c2c', '#29366f'], sea: '#16213e', wave: '#3b5dc9', hill: '#14151f', wall: '#8c9bc2', shade: '#6a78a3', top: '#7a88b2', dome: '#29366f', door: '#29366f', win: '#ffcd25', ground: '#3b4066', line: '#3b5dc9', tile: '#2f3354', stars: 1, moon: 1 }
  ];
  function makeBg(w, h, m) {
    const P = MOODS[m], o = document.createElement('canvas'); o.width = w; o.height = h; const q = o.getContext('2d'); q.imageSmoothingEnabled = false;
    const R = (x, y, ww, hh, col) => { q.fillStyle = col; q.fillRect(Math.round(x), Math.round(y), ww, hh); };
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const gy = h - GROUND, horizon = Math.round(gy * .5);
    [[P.sky[0], 0], [P.sky[1], .18], [P.sky[2], .34]].forEach(([col, f]) => R(0, Math.round(horizon * f), w, horizon, col));
    if (P.stars) for (let i = 0; i < w / 6; i++) R(rnd() * w, rnd() * horizon * .8, i % 5 ? 1 : 2, i % 5 ? 1 : 2, i % 3 ? '#f4f4f4' : '#ffcd75');
    if (P.moon) { q.fillStyle = '#f4f4f4'; q.beginPath(); q.arc(w * .82, horizon * .32, 10, 0, 7); q.fill(); q.fillStyle = P.sky[0]; q.beginPath(); q.arc(w * .82 + 5, horizon * .32 - 3, 9, 0, 7); q.fill(); }
    if (P.sun) { q.fillStyle = '#ffd27a'; q.beginPath(); q.arc(w * .72, horizon - 4, 14, 0, 7); q.fill(); }
    R(0, horizon, w, gy - horizon, P.sea);
    for (let i = 0; i < w / 5; i++) R(rnd() * w, horizon + 4 + rnd() * (gy - horizon - 8), 2 + (i % 4), 1, P.wave);
    if (P.sun) R(w * .72 - 6, horizon + 2, 12, 2, '#ffd27a'), R(w * .72 - 10, horizon + 7, 20, 2, '#ffb37a');
    q.fillStyle = P.hill; q.beginPath(); q.moveTo(w * .55, horizon); q.lineTo(w * .7, horizon - 16); q.lineTo(w * .8, horizon - 10); q.lineTo(w * .95, horizon - 20); q.lineTo(w, horizon); q.fill();
    for (let x = -6; x < w;) {
      const bw = 28 + (rnd() * 18 | 0), bh = 30 + (rnd() * 36 | 0), top = gy - bh;
      if (P.shadow) R(x + bw, gy, Math.round(bh * .45), 4, 'rgba(60,20,70,.35)'); // long shadows on the ground
      R(x, top, bw, bh, P.wall); R(x + bw - 5, top, 5, bh, P.shade); R(x, top, bw, 2, P.top);
      if (rnd() > .55) { R(x + bw / 2 - 8, top - 8, 16, 8, P.dome); R(x + bw / 2 - 5, top - 11, 10, 3, P.dome); R(x + bw / 2 - 1, top - 14, 2, 3, '#14151f'); }
      R(x + 5, gy - 18, 9, 18, '#14151f'); R(x + 6, gy - 17, 7, 17, P.door); R(x + 9, gy - 17, 1, 17, '#14151f');
      for (let wy = top + 8; wy < gy - 26; wy += 14) { R(x + bw - 16, wy, 7, 8, P.win); R(x + bw - 13, wy, 1, 8, P.wall); }
      if (rnd() > .5) for (let i = 0; i < 5; i++) R(x + 15 + (i * 3), gy - 3 - (i * 7 % 5), 2, 2, i % 2 ? '#ff5fa2' : '#38b764');
      x += bw + 2 + (rnd() * 4 | 0);
    }
    R(0, gy, w, GROUND, P.ground); R(0, gy, w, 3, P.line);
    for (let row = 0; row < 2; row++) for (let x = row * 8; x < w; x += 16) R(x + 1, gy + 5 + row * 5, 14, 3, P.tile);
    // grey copy: the same picture without colour
    const gc = document.createElement('canvas'); gc.width = w; gc.height = h; const gq = gc.getContext('2d'), d = q.getImageData(0, 0, w, h), a = d.data;
    for (let i = 0; i < a.length; i += 4) { const l = Math.round(a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11 + 20); a[i] = a[i + 1] = a[i + 2] = Math.min(255, l * .9 + 18); }
    gq.putImageData(d, 0, 0); return { col: o, gray: gc };
  }

  // ---- enemies: each drawn twice, the crime and its fix. x/y is the top left corner
  const art = {
    comic(x, y, t, e, fix) { pill(x, y, 30, 15, fix ? '#f4f4f4' : '#ffd23f'); r(x + 3, y + 15, 3, 3, INK); r(x + 4, y + 14, 2, 2, fix ? '#f4f4f4' : '#ffd23f');
      [...'Hi!'].forEach((ch, i) => text(ch, x + 4 + i * 8, y + 11 + (fix || rm ? 0 : Math.round(Math.sin(t * 8 + i * 2))), fix ? INK : i % 2 ? '#e2007a' : '#3b5dc9', fix ? '#f4f4f4' : '#ffd23f')); },
    gray(x, y, t, e, fix) { pill(x, y, 30, 18, fix ? INK : '#9a9a9a', fix ? '#f4f4f4' : '#6e6e6e'); [[4, 22], [8, 16], [12, 20]].forEach(([dy, w]) => r(x + 4, y + dy, w, 2, fix ? '#f4f4f4' : '#a7a7a7')); if (!fix) text('?', x + 21, y + 14, '#a3a3a3', '#9a9a9a'); },
    button(x, y, t, e, fix) { pill(x, y, 32, 20, '#f4f4f4'); for (let i = 2; i < 18; i += 4) r(x + 16, y + i, 1, 2, fix ? '#38b764' : '#e70013'); pill(fix ? x + 9 : x + 22, fix ? y + 6 : y + 11, 14, 8, fix ? '#38b764' : '#3b5dc9'); r((fix ? x + 12 : x + 25), fix ? y + 9 : y + 14, 8, 2, '#f4f4f4'); },
    fonts(x, y, t, e, fix) { pill(x, y, 32, 22, '#f4f4f4'); const cols = ['#14151f', '#e70013', '#3b5dc9', '#38b764', '#e2007a', '#ef7d57'];
      for (let i = 0; i < 17; i++) fix ? r(x + 3 + (i % 3) * 9, y + 3 + (i / 3 | 0) * 3, 8, 1, INK) : r(x + 3 + (i % 3) * 9, y + 3 + (i / 3 | 0) * 3, 3 + i * 7 % 6, 1 + i % 2, cols[i % 6]); r(x + 12, y + 22, 8, 2, INK); r(x + 8, y + 24, 16, 2, INK); },
    logo(x, y, t, e, fix) { const hw0 = fix ? 7 : 18; for (let j = 0; j < 14; j++) { const hw = Math.round(Math.sqrt(1 - ((j - 6.5) / 7) ** 2) * hw0); r(x + 18 - hw, y + j, hw * 2, 1, j < 1 || j > 12 ? INK : '#ffcd25'); }
      if (fix) { r(x + 16, y + 4, 4, 6, '#e70013'); r(x + 14, y + 6, 8, 2, '#e70013'); } else { r(x + 4, y + 6, 2, 2, INK); r(x + 30, y + 6, 2, 2, INK); r(x + 14, y + 4, 8, 6, '#e70013'); r(x + 10, y + 6, 16, 2, '#e70013'); } },
    icon(x, y, t, e, fix) { const home = (dx, dy, a) => { g.globalAlpha = a; r(x + dx + 4, y + dy + 10, 14, 10, '#3b5dc9'); for (let i = 0; i < 6; i++) r(x + dx + 11 - i * 2 - 1, y + dy + 4 + i, 2 + i * 4, 1, '#3b5dc9'); r(x + dx + 9, y + dy + 14, 4, 6, '#f4f4f4'); };
      if (fix) { home(0, 0, 1); g.globalAlpha = 1; r(x + 4, y + 10, 14, 1, INK); } else { [[-2, 0], [2, 0], [0, -2], [0, 2]].forEach(([dx, dy]) => home(dx, dy, .28)); home(0, 0, .55); g.globalAlpha = 1; } },
    rainbow(x, y, t, e, fix) { pill(x, y, 30, 20, '#f4f4f4'); (fix ? ['#c6d8f5', '#bcd0f0', '#b2c8eb', '#a8c0e6', '#9eb8e1', '#94b0dc'] : ['#e70013', '#ff9d5c', '#ffcd25', '#38b764', '#41a6f6', '#8b4fd6']).forEach((col, i) => r(x + 2, y + 2 + i * 3, 26, 3, col)); if (!fix) { r(x + 24, y + 4, 2, 2, '#f4f4f4'); r(x + 6, y + 12, 2, 2, '#f4f4f4'); } },
    boss(x, y, t, e, fix) { pill(x, y, 88, 38, fix ? '#a7f070' : '#f4f4f4'); r(x + 30, y + 38, 8, 3, INK); r(x + 31, y + 37, 6, 3, fix ? '#a7f070' : '#f4f4f4'); r(x + 32, y + 41, 4, 3, INK);
      const lines = fix ? ['Perfect,', 'no', 'changes!'] : [['Make the', 'logo', 'bigger!'], ['Can you', 'make it', 'pop?'], ['Just one', 'small', 'change']][Math.floor(e.age / 2.5) % 3];
      lines.forEach((ln, i) => text(ln, x + 44 - width(ln) / 2, y + 12 + i * 10, !fix && i === 2 ? '#e70013' : INK, fix ? '#a7f070' : '#f4f4f4'));
      if (!fix) { const hp = SPEC.boss.hp; text('CLIENT FEEDBACK', x + 44 - 60, y - 9, '#ffcd75'); r(x, y - 7, 88, 5, INK); r(x + 1, y - 6, Math.round(86 * e.hp / hp), 3, '#e70013'); } }
  };
  const icon = (kind, k) => { // a small canvas with the fixed version, for the rulebook cards
    const sp = SPEC[kind], cv = document.createElement('canvas'); cv.width = sp.w + 4; cv.height = sp.h + 4; const old = g; g = cv.getContext('2d');
    art[kind](2, 2, 0, { hp: 0, age: 0 }, true); g = old; cv.style.width = cv.width * k + 'px'; cv.style.height = cv.height * k + 'px'; return cv;
  };
  const puArt = {
    grid(x, y) { r(x, y, 14, 14, INK); r(x + 1, y + 1, 12, 12, '#f4f4f4'); [4, 8].forEach(o => { r(x + o, y + 1, 1, 12, '#41a6f6'); r(x + 1, y + o, 12, 1, '#41a6f6'); }); r(x + 5, y + 5, 3, 3, '#e70013'); },
    pal(x, y) { r(x + 2, y, 10, 14, INK); r(x, y + 2, 14, 10, INK); r(x + 2, y + 1, 10, 12, '#f4f4f4'); r(x + 1, y + 3, 12, 8, '#f4f4f4'); [['#e70013', 3, 3], ['#ffcd25', 8, 3], ['#38b764', 3, 8], ['#3b5dc9', 8, 8]].forEach(([c2, a, b]) => r(x + a, y + b, 3, 3, c2)); }
  };

  // ---- one frame
  function layer(m, a) { // one mood of the town: its colours, and its grey copy while the town is hurt
    g.globalAlpha = a; g.drawImage(bgs[m].col, 0, 0);
    if (satD < .995) { g.globalAlpha = a * (1 - satD); g.drawImage(bgs[m].gray, 0, 0); }
    g.globalAlpha = 1;
  }
  function draw(t) {
    const w = wave(s.t), want = w - 1;
    if (want !== mood) { prevMood = mood; mood = want; moodAt = t; }
    satD = rm ? s.sat : satD + (s.sat - satD) * Math.min(1, .08 + (s.sat > satD ? .04 : 0));
    const sx = shake > 0 && !rm ? Math.round((Math.random() - .5) * 3) : 0, sy = shake > 0 && !rm ? Math.round((Math.random() - .5) * 3) : 0;
    g.fillStyle = INK; g.fillRect(0, 0, s.W, s.H);
    g.save(); g.translate(sx, sy);
    const fade = rm ? 1 : Math.min(1, (t - moodAt) / .9);
    if (fade < 1) layer(prevMood, 1);
    layer(mood, fade);
    if (!rm && mood < 2) { g.fillStyle = mood ? '#ffe4c9' : '#f4f4f4'; for (let i = 0; i < 3; i++) { const x = ((i * 120 + t * 5) % (s.W + 60)) - 40, y = 10 + i * 14; g.fillRect(Math.round(x), y + 4, 30, 6); g.fillRect(Math.round(x) + 6, y, 14, 6); } }
    const gy = s.H - GROUND;
    splats.forEach(p => { g.globalAlpha = .55 * (1 - satD * .3); for (let i = 0; i < 7; i++) r(p.x + (i * 5 % 11) - 5, p.y + (i * 3 % 7), 4 + i % 3 * 2, 3 + i % 2 * 2, '#6e6e6e'); g.globalAlpha = 1; });
    for (const u of s.pu) puArt[u.kind](Math.round(u.x - 7), Math.round(u.y));
    for (const e of s.en) {
      art[e.kind](Math.round(e.x - e.w / 2), Math.round(e.y), t, e, false);
      if (!rm && s.t - e.hit < .09) { g.globalAlpha = .6; r(e.x - e.w / 2, e.y, e.w, e.h, '#fff'); g.globalAlpha = 1; }
    }
    // a kill: the crime turns into its fix, with a flash, and stays a moment
    fixes = fixes.filter(f => t - f.t < .5);
    for (const f of fixes) { const a = t - f.t, sp = SPEC[f.kind]; if (a > .4 && !rm && ((a * 30 | 0) & 1)) continue; art[f.kind](Math.round(f.x - sp.w / 2), Math.round(f.y), t, { hp: 0, age: 0 }, true); if (!rm && a < .08) { g.globalAlpha = .8; r(f.x - sp.w / 2 - 3, f.y - 3, sp.w + 6, sp.h + 6, '#fff'); g.globalAlpha = 1; } }
    s.bul.forEach(b => b.beam ? (r(b.x - 16, b.y, 32, 8, '#73eff7'), r(b.x - 16, b.y, 32, 2, '#fff')) : (r(b.x - 1, b.y, 2, 6, '#ffcd25'), r(b.x - 1, b.y, 2, 2, '#fff')));
    const moving = (keys.left || keys.right) && playing;
    if (keys.left) face = -1; else if (keys.right) face = 1;
    const winceOn = wince > 0, f = cheer > 0 ? 6 + (rm ? 0 : (t * 6 | 0) % 2) : firing > 0 ? 5 : moving && !rm ? 1 + (t * 10 | 0) % 3 : 0;
    g.save(); g.translate(Math.round(s.hx) + (winceOn && !rm ? (t * 40 | 0) % 2 : 0), gy - 45); g.scale(face, 1);
    if (winceOn) g.drawImage(hero, 0, 0, 36, 46, -18, 5, 36, 41); else g.drawImage(hero, f * 36, 0, 36, 46, -18, 0, 36, 46);
    g.restore();
    if (winceOn) { text('!', s.hx - 3, gy - 50, '#e70013'); r(s.hx + 12, gy - 38, 2, 3, '#73eff7'); }
    if (cheer > 0 && !rm) { r(s.hx - 22, gy - 48, 3, 3, '#ffcd25'); r(s.hx + 20, gy - 44, 3, 3, '#a7f070'); }
    // power-up beam glow, explosions and points
    if (playing && s.t < s.beamUntil) r(s.hx - 16, gy - 4, 32, 2, '#73eff7');
    fx = fx.filter(p => t - p.t < (p.k === 'pts' ? .9 : .45));
    for (const p of fx) {
      const a = t - p.t;
      if (p.k === 'pts') text('+' + p.v, p.x - 12, p.y - (rm ? 0 : a * 22), '#a7f070');
      else { if (!rm && a < .1) { g.globalAlpha = 1 - a * 10; r(p.x - 6, p.y - 6, 12, 12, '#fff'); g.globalAlpha = 1; }
        for (let i = 0; i < (p.big ? 22 : 10); i++) { const ang = i * 2.4, sp = (p.big ? 70 : 42) * (.5 + i % 3 * .3), d = rm ? 6 : a * sp; r(p.x + Math.cos(ang) * d, p.y + Math.sin(ang) * d, 3, 3, ['#ffcd25', '#ef7d57', '#f4f4f4', '#e70013'][i % 4]); } }
    }
    // the purple pulse while the boss is on
    if (w === 3 && playing && !s.done) { g.globalAlpha = rm ? .14 : .1 + .08 * Math.sin(t * 5); r(0, 0, s.W, s.H, '#8b4fd6'); g.globalAlpha = 1; }
    g.restore();
    // hud
    for (let i = 0; i < 3; i++) heart(4 + i * 9, 4, i < s.hearts);
    text(String(s.score).padStart(6, '0'), 38, 11);
    if (mult(s.combo) > 1) text('x' + mult(s.combo), 90, 11, '#73eff7');
    text('WAVE ' + w + '/3', s.W - 68, 11, '#ffcd75');
    if (s.banner && s.t >= s.banner.from && s.t < s.banner.until) {
      const ln = wrap(s.banner.text, Math.floor((s.W - 16) / 8)), bw = Math.max(...ln.map(width)) + 12, bh = ln.length * 10 + 8, bx = Math.round((s.W - bw) / 2);
      pill(bx, 22, bw, bh, INK, '#f4f4f4'); ln.forEach((l, i) => text(l, bx + 6, 22 + 14 + i * 10, '#ffcd75'));
    }
    toasts = toasts.filter(q => t - q.t < 1.3);
    toasts.forEach(q => center(q.text, s.H * .24 - (rm ? 0 : (t - q.t) * 6), q.col));
    const ws = [0, 11, 24][w - 1];
    if (playing && w > 1 && s.t - ws < 1.2) center(w === 3 ? 'BOSS!' : 'WAVE ' + w, s.H * .38, '#ffcd75');
    if (s.hearts === 0 && s.t < s.keepUntil) center('Keep going!', s.H * .64, '#a7f070');
    else if (s.hearts === 0 && playing) text('Keep going!', 4, 24, '#a7f070');
    // the start hint, 3 seconds
    if (playing && t - startedAt < 3) {
      const l2 = coarse ? 'Use the buttons' : '   move  ·  SPACE shoot', l1 = coarse ? 'Auto-fire is ON' : null, bw = width(l2) + 16, bx = Math.round((s.W - bw) / 2), by = Math.round(s.H * .3);
      pill(bx, by, bw, l1 ? 30 : 20, INK, '#f4f4f4');
      if (l1) { center(l1, by + 12, '#a7f070'); center(l2, by + 24, '#f4f4f4'); }
      else { arrow(bx + 8, by + 7, true); arrow(bx + 17, by + 7, false); text(l2, bx + 8, by + 14, '#f4f4f4'); }
    }
  }

  // ---- input
  const map = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'fire' };
  for (const [ev, v] of [['keydown', true], ['keyup', false]]) addEventListener(ev, e => {
    if (e.code === 'Escape' && playing) { e.preventDefault(); $('skip').click(); return; }
    if (!playing || !map[e.code]) return;
    e.preventDefault(); keys[map[e.code]] = v;
  });
  addEventListener('blur', () => Object.keys(keys).forEach(k => keys[k] = false));
  document.querySelectorAll('.pad button[data-k]').forEach(b => {
    const k = b.dataset.k, on = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} keys[k] = true; b.classList.add('on'); }, off = () => { keys[k] = false; b.classList.remove('on'); };
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
    b.addEventListener('contextmenu', e => e.preventDefault()); b.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  });
  $('auto').setAttribute('aria-pressed', auto);
  $('auto').onclick = () => { auto = !auto; $('auto').setAttribute('aria-pressed', auto); };
  c.addEventListener('contextmenu', e => e.preventDefault());

  // ---- flow: start, play, rulebook, and the door into the site; skip works at every moment
  const save = () => { try { sessionStorage.setItem('gameScore', String(s.score)); } catch (e) {} };
  document.querySelectorAll('a[href^="index.html"]').forEach(a => a.addEventListener('click', e => {
    save(); playing = false;
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); window.closeDoor ? closeDoor(a.href) : (location.href = a.href);
  }));
  $('go').onclick = () => {
    playing = true; $('start').hidden = true; $('skip').hidden = false; $('pad').hidden = !coarse; size(); lastT = performance.now(); startedAt = lastT / 1000;
  };
  function finish() {
    playing = false; Object.keys(keys).forEach(k => keys[k] = false); $('pad').hidden = true; $('skip').hidden = true; save(); size();
    $('rules').replaceChildren(...Object.keys(SPEC).map(kind => {
      const d = document.createElement('div'), p = document.createElement('p'); d.className = 'card' + (s.stopped.has(kind) ? '' : ' off'); d.dataset.kind = kind;
      p.textContent = SPEC[kind].rule; d.append(icon(kind, kind === 'boss' ? 1 : 2), p); return d;
    }));
    $('score').textContent = 'SCORE ' + String(s.score).padStart(6, '0'); $('end').hidden = false; $('enter').focus();
  }
  const onEvent = (ev, now) => {
    const t = now / 1000;
    if (ev.k === 'kill') { fixes.push({ kind: ev.kind, x: ev.x, y: ev.y, t }); fx.push({ k: 'boom', x: ev.x, y: ev.y + SPEC[ev.kind].h / 2, big: ev.big, t }); splats.pop(); if (!rm) { shake = .14; freeze = 3; } }
    else if (ev.k === 'pts') fx.push({ ...ev, t });
    else if (ev.k === 'hit') { fx.push({ k: 'boom', x: ev.x, y: ev.y, t }); if (!rm) shake = .06; }
    else if (ev.k === 'miss') { wince = .5; if (!rm) shake = .14; splats.push({ x: Math.round(ev.x), y: s.H - GROUND - 18 - (splats.length * 11 % 26) }); }
    else if (ev.k === 'combo') toasts.push({ text: 'PIXEL PERFECT x' + ev.m, col: '#73eff7', t });
    else if (ev.k === 'pu') toasts.push({ text: ev.kind === 'grid' ? 'GRID BEAM!' : 'SLOW PALETTE!', col: '#ffcd75', t });
  };

  function loop(now) {
    const dt = Math.min((now - lastT) / 1000 || 0, 1 / 30); lastT = now;
    shake = Math.max(0, shake - dt); wince = Math.max(0, wince - dt); cheer = Math.max(0, cheer - dt);
    if (playing) {
      firing = Math.max(0, firing - dt);
      if (freeze > 0) freeze--; // 2 to 3 frames of hit-stop
      else {
        const was = s.fired, k = { left: keys.left, right: keys.right, fire: keys.fire || auto };
        step(s, k, dt); if (s.fired !== was) firing = .12;
        for (const ev of s.ev) onEvent(ev, now);
        const w = wave(s.t); if (w !== lastWave) { lastWave = w; cheer = 1.2; }
        if (s.done && doneAt === null) { doneAt = now; cheer = 2.2; splats = []; }
      }
    }
    draw(now / 1000);
    if (doneAt !== null && now - doneAt > 2300 && playing) finish(); // long enough to see the boss fixed and the rule
    requestAnimationFrame(loop);
  }
  size(); (document.fonts ? document.fonts.load('8px PS') : Promise.resolve()).then(() => requestAnimationFrame(loop));
})();
