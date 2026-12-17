// Intro, under 2s and once per session: the hero bumps a tiled block,
// the logo pops out of it, then a blocky iris opens onto the page.
(() => {
  try {
    if (sessionStorage.getItem('intro') || location.hash) return;
    sessionStorage.setItem('intro', '1');
  } catch (e) {}
  const boot = document.createElement('div');
  boot.id = 'boot'; boot.setAttribute('aria-hidden', 'true'); boot.innerHTML = '<span>TAP TO SKIP</span>';
  document.body.append(boot);
  let raf = 0;
  const done = () => { cancelAnimationFrame(raf); boot.remove(); removeEventListener('keydown', done); };
  addEventListener('keydown', done);
  boot.addEventListener('click', done);
  setTimeout(done, 4000); // never trap the visitor if frames stall
  const slow = setTimeout(done, 800); // slow connection: go straight to the page
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  Promise.all([load('fares_pixel_logo_for_dark_bg.svg'), load('game/hero.png')]).then(([logo, hero]) => {
    if (!boot.isConnected) return;
    clearTimeout(slow);
    const s = Math.max(1, Math.floor(Math.min(innerWidth / 130, innerHeight / 170))); // screen pixels per art pixel
    const c = document.createElement('canvas'), g = c.getContext('2d');
    const W = Math.ceil(innerWidth / s), H = Math.ceil(innerHeight / s);
    c.width = W * s; c.height = H * s; g.scale(s, s);
    g.imageSmoothingEnabled = false;
    const cx = W >> 1, ground = (H >> 1) + 75, block = ground - 78; // block top
    const rect = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const clamp = p => Math.max(0, Math.min(p, 1));
    const ease = p => 1 - (1 - p) ** 3; // fast start, soft landing
    let t0;
    const frame = now => {
      const t = still ? 1800 : (now - (t0 ??= now)) / 1.5 + 650; // timeline below, played at 2/3 pace from the jump
      rect(0, 0, W, H, '#1a1c2c');
      for (let i = 0; i < 40; i++) if ((i + (t / 250 | 0)) % 5) rect(i * 67 % W, i * 41 % (ground - 20), 1, 1, '#5d6b94');
      // terrace
      rect(0, ground, W, H - ground, '#e6dfd2'); rect(0, ground, W, 5, '#1f5fd0'); rect(0, ground + 5, W, 1, '#14151f');
      for (let y = ground + 14, row = 0; y < H; y += 9, row++) { rect(0, y, W, 1, '#a89f92'); for (let x = row % 2 * 10; x < W; x += 20) rect(x, y - 8, 1, 8, '#a89f92'); }
      // the logo rises out of the block: only what is above the block shows
      const rise = clamp((t - 800) / 450), logoY = block - ease(rise) * 70;
      if (rise > 0) { g.save(); g.beginPath(); g.rect(0, 0, W, block); g.clip(); g.drawImage(logo, cx - 47, logoY, 94, 64); g.restore(); }
      // sparkles once it is out
      if (t > 1250) for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, r = 50 + ((t - 1250) / 60 + i * 3) % 14, x = cx + Math.cos(a) * r * 1.2, y = logoY + 32 + Math.sin(a) * r * .8;
        rect(x - 2, y, 5, 1, '#fff3b0'); rect(x, y - 2, 1, 5, '#fff3b0');
      }
      // the block, bumped when the hero's head meets it
      const by = block - Math.sin(clamp((t - 800) / 180) * Math.PI) * 6;
      rect(cx - 12, by, 24, 20, '#14151f'); rect(cx - 11, by + 1, 22, 18, '#1f5fd0'); rect(cx - 9, by + 3, 18, 14, '#3f8fe8');
      for (let i = -4; i <= 4; i++) rect(cx - (5 - Math.abs(i)), by + 10 + i, (5 - Math.abs(i)) * 2, 1, '#ffcd25');
      // hero: jumps, cheers
      const jump = clamp((t - 650) / 300);
      g.drawImage(hero, (jump < 1 ? 4 : 5) * 36, 0, 36, 46, cx - 15, ground - 44 - Math.sin(jump * Math.PI) * 16, 36, 46);
      // iris: a circle of 8px blocks opens from the logo, showing the title screen behind
      const open = clamp((t - 1400) / 550);
      if (!still && open > 0) {
        const r = open * open * Math.hypot(W, H);
        for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) if (Math.hypot(x + 2 - cx, y + 2 - logoY - 32) < r) g.clearRect(x, y, 4, 4);
      }
      if (still ? now - (t0 ??= now) > 900 : t > 1950) return done();
      raf = requestAnimationFrame(frame);
    };
    boot.style.background = 'none'; boot.append(c);
    frame(performance.now());
  }).catch(done);
})();
