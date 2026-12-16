// Loading intro: the logo dissolves in block by block, holds, then the screen dissolves into the title.
(() => {
  const boot = document.getElementById('boot');
  let raf = 0;
  const done = () => { cancelAnimationFrame(raf); boot.remove(); removeEventListener('keydown', done); };
  addEventListener('keydown', done);
  boot.addEventListener('click', done);
  setTimeout(done, 4000); // never trap the visitor if the logo is slow to arrive
  const logo = new Image();
  logo.onerror = done;
  logo.onload = () => {
    if (!boot.isConnected) return;
    const c = document.createElement('canvas'), g = c.getContext('2d');
    const W = c.width = innerWidth, H = c.height = innerHeight;
    const s = Math.max(2, Math.floor(Math.min(W * .7, 470) / 94)); // whole screen pixels per logo pixel
    const x0 = (W - 94 * s) >> 1, y0 = (H - 64 * s) >> 1;
    // every block of a w x h grid, shuffled: dissolving = taking them in this order
    const blocks = (w, h, size) => Array.from({ length: Math.ceil(w / size) * Math.ceil(h / size) }, (_, i) => [i % Math.ceil(w / size) * size, (i / Math.ceil(w / size) | 0) * size, Math.random()])
      .sort((a, b) => a[2] - b[2]);
    const inCells = blocks(94, 64, 2), outCells = blocks(W, H, Math.max(16, s * 4));
    const size = Math.max(16, s * 4);
    g.imageSmoothingEnabled = false;
    g.fillStyle = '#1a1c2c'; g.fillRect(0, 0, W, H);
    boot.style.background = 'none'; boot.textContent = ''; boot.append(c);
    const art = document.createElement('canvas'); art.width = 94; art.height = 64; // the SVG has no size of its own
    art.getContext('2d').drawImage(logo, 0, 0, 94, 64);
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const step = p => Math.round(Math.max(0, Math.min(p, 1)) * 12) / 12; // 12 hard steps, no smooth fade
    let shown = 0, cleared = 0, t0;
    const frame = now => {
      const t = now - (t0 ??= now);
      for (const end = still ? inCells.length : step(t / 700) * inCells.length | 0; shown < end; shown++) {
        const [x, y] = inCells[shown];
        g.drawImage(art, x, y, 2, 2, x0 + x * s, y0 + y * s, 2 * s, 2 * s);
      }
      if (still) { if (t > 700) return done(); }
      else for (const end = step((t - 1150) / 550) * outCells.length | 0; cleared < end; cleared++) g.clearRect(outCells[cleared][0], outCells[cleared][1], size, size);
      if (t > 1750) return done();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  };
  logo.src = 'fares_pixel_logo_for_dark_bg.svg';
})();
