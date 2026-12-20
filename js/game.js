// Intro game: "design crimes" shooter. Bad design falls over Sidi Bou Said, the hero shoots it down, each kill shows a design rule.
// The rules come first (testable in node: node game/test.js), drawing and input below.
const GROUND = 14, HERO_H = 46, FALL = 6, BOSS_FALL = 8, CAP = 38; // CAP: the game ends by itself at 38 s, whatever happens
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
const wave = t => t < 11 ? 1 : t < 24 ? 2 : 3;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const newGame = (W = 320, H = 180) => ({ W, H, t: 0, hx: W / 2, hearts: 3, score: 0, cd: 0, n: 0, en: [], bul: [], ev: [], banner: null, keepUntil: 0, done: false, endT: null, fired: 0 });

function step(s, k, dt) {
  if (s.done) return s;
  s.t += dt; s.ev = [];
  const gy = s.H - GROUND;
  s.hx = clamp(s.hx + ((k.right ? 1 : 0) - (k.left ? 1 : 0)) * s.W * .5 * dt, 18, s.W - 18);
  s.cd -= dt;
  if (k.fire && s.cd <= 0) { s.bul.push({ x: s.hx, y: gy - HERO_H + 14 }); s.cd = .24; s.fired++; }
  while (s.n < PLAN.length && s.t >= PLAN[s.n][0]) {
    const [at, kind, fx] = PLAN[s.n], sp = SPEC[kind];
    s.en.push({ kind, fx, at, hp: sp.hp || 1, ph: s.n * 1.9, w: sp.w, h: sp.h, x: fx * s.W, y: -sp.h, hit: -9 }); s.n++;
  }
  s.bul.forEach(b => b.y -= 330 * dt);
  s.bul = s.bul.filter(b => b.y > -8);
  for (const e of s.en) {
    const age = s.t - e.at, fall = e.kind === 'boss' ? BOSS_FALL : FALL;
    e.y = -e.h + (gy + e.h) * age / fall;
    e.x = clamp(e.fx * s.W + (e.kind === 'boss' ? 0 : Math.sin(age * 1.7 + e.ph) * 8), e.w / 2, s.W - e.w / 2);
  }
  for (const b of s.bul) {
    const e = s.en.find(e => Math.abs(b.x - e.x) <= e.w / 2 + 1 && b.y >= e.y && b.y <= e.y + e.h);
    if (!e) continue;
    b.y = -99; e.hp--; e.hit = s.t;
    if (e.hp <= 0) {
      e.dead = true;
      const sp = SPEC[e.kind];
      if (s.hearts > 0) { s.score += sp.pts; s.ev.push({ k: 'pts', x: e.x, y: e.y, v: sp.pts }); }
      s.ev.push({ k: 'boom', x: e.x, y: e.y + e.h / 2, big: e.kind === 'boss' });
      s.banner = { text: sp.rule, until: s.t + 1.5 };
      if (e.kind === 'boss') s.bossDone = true;
    }
  }
  for (const e of s.en) {
    if (e.dead || e.y + e.h < gy) continue;
    e.dead = true; // reached the ground: one heart, never below zero, and the game goes on
    s.hearts = Math.max(0, s.hearts - 1);
    s.ev.push({ k: 'miss', x: e.x });
    if (s.hearts === 0) s.keepUntil = s.t + 2.2;
    if (e.kind === 'boss') s.bossDone = true;
  }
  s.en = s.en.filter(e => !e.dead);
  if (s.bossDone || s.t >= CAP) { s.done = true; s.endT = s.t; }
  return s;
}

if (typeof module !== 'undefined') module.exports = { step, newGame, SPEC, PLAN, GROUND, HERO_H, CAP, wave };

if (typeof document !== 'undefined') (() => {
  const $ = id => document.getElementById(id), c = $('c'), g = c.getContext('2d'), screen = $('screen');
  const rm = matchMedia('(prefers-reduced-motion:reduce)').matches, coarse = matchMedia('(pointer:coarse)').matches;
  if (rm) { document.body.classList.add('rm'); $('go').innerHTML = '&#9654; PRESS START'; }
  const INK = '#14151f';
  let s = newGame(), scale = 4, playing = false, started = false, doneAt = null, goTimer = 0, auto = coarse, fx = [], lastT = 0, face = 1, firing = 0;
  const keys = {}, hero = new Image(); hero.src = 'game/hero.png';
  window.__game = () => s; // read by game/test.js

  // ---- size: whole pixels only, so the art stays sharp; the logical size follows the screen
  let bg = null;
  function size() {
    const pads = playing && coarse;
    screen.classList.toggle('pad-below', pads && innerHeight > innerWidth);
    screen.classList.toggle('pad-side', pads && innerHeight <= innerWidth);
    const cs = getComputedStyle(screen), aw = screen.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), ah = screen.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    scale = Math.max(1, Math.round(Math.min(aw / 190, ah / 190)));
    while (scale > 1 && ah / scale < 150) scale--;
    const w = Math.max(120, Math.floor(aw / scale)), h = Math.max(120, Math.floor(ah / scale));
    if (w === c.width && h === c.height && bg) return;
    const ow = s.W; c.width = w; c.height = h; c.style.width = w * scale + 'px'; c.style.height = h * scale + 'px';
    s.hx *= w / ow; s.W = w; s.H = h; g.imageSmoothingEnabled = false; bg = makeBg(w, h);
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

  // ---- background: Sidi Bou Said, drawn once per size
  function makeBg(w, h) {
    const o = document.createElement('canvas'); o.width = w; o.height = h; const q = o.getContext('2d'); q.imageSmoothingEnabled = false;
    const R = (x, y, ww, hh, col) => { q.fillStyle = col; q.fillRect(Math.round(x), Math.round(y), ww, hh); };
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const gy = h - GROUND, horizon = Math.round(gy * .5);
    [['#41a6f6', 0], ['#5ab6f7', .18], ['#73c8f8', .34]].forEach(([col, f]) => R(0, Math.round(horizon * f), w, horizon, col));
    R(0, horizon, w, gy - horizon, '#29759c');
    for (let i = 0; i < w / 5; i++) R(rnd() * w, horizon + 4 + rnd() * (gy - horizon - 8), 2 + (i % 4), 1, '#73c8f8');
    // a far hill and a boat
    q.fillStyle = '#4b6e8f'; q.beginPath(); q.moveTo(w * .55, horizon); q.lineTo(w * .7, horizon - 16); q.lineTo(w * .8, horizon - 10); q.lineTo(w * .95, horizon - 20); q.lineTo(w, horizon); q.fill();
    // white houses with blue doors, windows and domes
    for (let x = -6; x < w;) {
      const bw = 28 + (rnd() * 18 | 0), bh = 30 + (rnd() * 36 | 0), top = gy - bh;
      R(x, top, bw, bh, '#f4f4f4'); R(x + bw - 5, top, 5, bh, '#d6cdbd'); R(x, top, bw, 2, '#e6dfd2');
      if (rnd() > .55) { R(x + bw / 2 - 8, top - 8, 16, 8, '#1f5fd0'); R(x + bw / 2 - 5, top - 11, 10, 3, '#1f5fd0'); R(x + bw / 2 - 1, top - 14, 2, 3, '#14151f'); }
      R(x + 5, gy - 18, 9, 18, '#14151f'); R(x + 6, gy - 17, 7, 17, '#1f5fd0'); R(x + 9, gy - 17, 1, 17, '#14151f');
      for (let wy = top + 8; wy < gy - 26; wy += 14) { R(x + bw - 16, wy, 7, 8, '#1f5fd0'); R(x + bw - 13, wy, 1, 8, '#f4f4f4'); }
      if (rnd() > .5) for (let i = 0; i < 5; i++) R(x + 15 + (i * 3), gy - 3 - (i * 7 % 5), 2, 2, i % 2 ? '#ff5fa2' : '#38b764');
      x += bw + 2 + (rnd() * 4 | 0);
    }
    R(0, gy, w, GROUND, '#e6dfd2'); R(0, gy, w, 3, '#1f5fd0');
    for (let row = 0; row < 2; row++) for (let x = row * 8; x < w; x += 16) R(x + 1, gy + 5 + row * 5, 14, 3, '#d6cdbd');
    return o;
  }

  // ---- enemies: all drawn in code, x/y is the top left corner
  const art = {
    comic(x, y, t) { pill(x, y, 30, 15, '#ffd23f'); r(x + 3, y + 15, 3, 3, INK); r(x + 4, y + 14, 2, 2, '#ffd23f');
      [...'Hi!'].forEach((ch, i) => text(ch, x + 4 + i * 8, y + 11 + (rm ? 0 : Math.round(Math.sin(t * 8 + i * 2))), i % 2 ? '#e2007a' : '#3b5dc9', '#ffd23f')); },
    gray(x, y) { pill(x, y, 30, 18, '#9a9a9a', '#6e6e6e'); [[4, 22], [8, 16], [12, 20]].forEach(([dy, w]) => r(x + 4, y + dy, w, 2, '#a7a7a7')); text('?', x + 21, y + 14, '#a3a3a3', '#9a9a9a'); },
    button(x, y) { pill(x, y, 32, 20, '#f4f4f4'); for (let i = 2; i < 18; i += 4) r(x + 16, y + i, 1, 2, '#e70013'); pill(x + 22, y + 11, 14, 8, '#3b5dc9'); r(x + 25, y + 14, 8, 2, '#f4f4f4'); },
    fonts(x, y) { pill(x, y, 32, 22, '#f4f4f4'); const cols = ['#14151f', '#e70013', '#3b5dc9', '#38b764', '#e2007a', '#ef7d57'];
      for (let i = 0; i < 17; i++) r(x + 3 + (i % 3) * 9, y + 3 + (i / 3 | 0) * 3, 3 + i * 7 % 6, 1 + i % 2, cols[i % 6]); r(x + 12, y + 22, 8, 2, INK); r(x + 8, y + 24, 16, 2, INK); },
    logo(x, y) { for (let j = 0; j < 14; j++) { const hw = Math.round(Math.sqrt(1 - ((j - 6.5) / 7) ** 2) * 18); r(x + 18 - hw, y + j, hw * 2, 1, j < 1 || j > 12 ? INK : '#ffcd25'); }
      r(x + 4, y + 6, 2, 2, INK); r(x + 30, y + 6, 2, 2, INK); r(x + 16, y + 4, 4, 6, '#e70013'); r(x + 14, y + 6, 8, 2, '#e70013'); },
    icon(x, y) { const home = (dx, dy, a) => { g.globalAlpha = a; r(x + dx + 4, y + dy + 10, 14, 10, '#3b5dc9'); for (let i = 0; i < 6; i++) r(x + dx + 11 - i * 2 - 1, y + dy + 4 + i * 1, 2 + i * 4, 1, '#3b5dc9'); r(x + dx + 9, y + dy + 14, 4, 6, '#f4f4f4'); };
      [[-2, 0], [2, 0], [0, -2], [0, 2]].forEach(([dx, dy]) => home(dx, dy, .28)); home(0, 0, .55); g.globalAlpha = 1; },
    rainbow(x, y) { pill(x, y, 30, 20, '#f4f4f4'); ['#e70013', '#ff9d5c', '#ffcd25', '#38b764', '#41a6f6', '#8b4fd6'].forEach((col, i) => r(x + 2, y + 2 + i * 3, 26, 3, col)); r(x + 24, y + 4, 2, 2, '#f4f4f4'); r(x + 6, y + 12, 2, 2, '#f4f4f4'); },
    boss(x, y, t, e) { pill(x, y, 88, 38, '#f4f4f4'); r(x + 30, y + 38, 8, 3, INK); r(x + 31, y + 37, 6, 3, '#f4f4f4'); r(x + 32, y + 41, 4, 3, INK);
      ['Make the', 'logo', 'bigger!'].forEach((ln, i) => text(ln, x + 44 - width(ln) / 2, y + 12 + i * 10, i === 2 ? '#e70013' : INK, '#f4f4f4'));
      const hp = SPEC.boss.hp; r(x, y - 7, 88, 5, INK); r(x + 1, y - 6, Math.round(86 * e.hp / hp), 3, '#e70013'); }
  };

  // ---- one frame
  function draw(t) {
    g.drawImage(bg, 0, 0);
    if (!rm) { g.fillStyle = '#f4f4f4'; for (let i = 0; i < 3; i++) { const x = ((i * 120 + t * 5) % (s.W + 60)) - 40, y = 10 + i * 14; g.fillRect(Math.round(x), y + 4, 30, 6); g.fillRect(Math.round(x) + 6, y, 14, 6); } }
    for (const e of s.en) {
      art[e.kind](Math.round(e.x - e.w / 2), Math.round(e.y), t, e);
      if (!rm && s.t - e.hit < .09) { g.globalAlpha = .6; r(e.x - e.w / 2, e.y, e.w, e.h, '#fff'); g.globalAlpha = 1; }
    }
    s.bul.forEach(b => { r(b.x - 1, b.y, 2, 6, '#ffcd25'); r(b.x - 1, b.y, 2, 2, '#fff'); });
    const gy = s.H - GROUND, moving = (keys.left || keys.right) && playing;
    if (keys.left) face = -1; else if (keys.right) face = 1;
    const f = firing > 0 ? 5 : moving && !rm ? 1 + (t * 10 | 0) % 3 : 0;
    g.save(); g.translate(Math.round(s.hx), gy - 45); g.scale(face, 1); g.drawImage(hero, f * 36, 0, 36, 46, -18, 0, 36, 46); g.restore();
    // explosions and points
    fx = fx.filter(p => t - p.t < (p.k === 'pts' ? .9 : .45));
    for (const p of fx) {
      const a = t - p.t;
      if (p.k === 'pts') text('+' + p.v, p.x - 12, p.y - (rm ? 0 : a * 22), '#a7f070');
      else for (let i = 0; i < (p.big ? 22 : 10); i++) { const ang = i * 2.4, sp = (p.big ? 70 : 42) * (.5 + i % 3 * .3), d = rm ? 6 : a * sp; r(p.x + Math.cos(ang) * d, p.y + Math.sin(ang) * d, 3, 3, ['#ffcd25', '#ef7d57', '#f4f4f4', '#e70013'][i % 4]); }
    }
    // hud
    for (let i = 0; i < 3; i++) heart(4 + i * 9, 4, i < s.hearts);
    text(String(s.score).padStart(6, '0'), 38, 11);
    text('WAVE ' + wave(s.t) + '/3', s.W - 68, 11, '#ffcd75');
    if (s.banner && s.t < s.banner.until) {
      const ln = wrap(s.banner.text, Math.floor((s.W - 16) / 8)), bw = Math.max(...ln.map(width)) + 12, bh = ln.length * 10 + 8, bx = Math.round((s.W - bw) / 2);
      pill(bx, 22, bw, bh, INK, '#f4f4f4'); ln.forEach((l, i) => text(l, bx + 6, 22 + 14 + i * 10, '#ffcd75'));
    }
    if (s.t < .9 + 0 && playing) center('WAVE 1', s.H * .38, '#fff');
    const w = wave(s.t), ws = [0, 11, 24][w - 1];
    if (playing && w > 1 && s.t - ws < 1.2) center(w === 3 ? 'BOSS!' : 'WAVE ' + w, s.H * .38, '#ffcd75');
    if (s.hearts === 0 && s.t < s.keepUntil) center('Keep going!', s.H * .64, '#a7f070');
    else if (s.hearts === 0 && playing) text('Keep going!', 4, 24, '#a7f070');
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

  // ---- flow: start, play, end, and the door into the site; skip works at every moment
  const save = () => { try { sessionStorage.setItem('gameScore', String(s.score)); } catch (e) {} };
  document.querySelectorAll('a[href^="index.html"]').forEach(a => a.addEventListener('click', e => {
    save(); clearTimeout(goTimer); playing = false;
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); window.closeDoor ? closeDoor(a.href) : (location.href = a.href);
  }));
  $('go').onclick = () => {
    started = playing = true; $('start').hidden = true; $('skip').hidden = false; $('pad').hidden = !coarse; size(); lastT = performance.now();
  };
  function finish() {
    playing = false; Object.keys(keys).forEach(k => keys[k] = false); $('pad').hidden = true; $('skip').hidden = true; save(); size();
    $('score').textContent = 'SCORE ' + String(s.score).padStart(6, '0'); $('end').hidden = false; $('enter').focus();
    goTimer = setTimeout(() => $('enter').click(), 3500);
  }

  function loop(now) {
    const dt = Math.min((now - lastT) / 1000 || 0, 1 / 30); lastT = now;
    if (playing) {
      firing = Math.max(0, firing - dt);
      const was = s.fired, k = { left: keys.left, right: keys.right, fire: keys.fire || auto };
      step(s, k, dt); if (s.fired !== was) firing = .12;
      for (const ev of s.ev) fx.push({ ...ev, t: now / 1000 });
      if (s.done && doneAt === null) doneAt = now;
    }
    draw(now / 1000);
    if (doneAt !== null && now - doneAt > 900 && playing) finish();
    requestAnimationFrame(loop);
  }
  size(); (document.fonts ? document.fonts.load('8px PS') : Promise.resolve()).then(() => requestAnimationFrame(loop));
})();
