// The portfolio character idles (blinks) and does something different every few seconds.
(() => {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  // [frame in game/hero.png, milliseconds, hop height in %]
  const blink = [[8, 140], [0, 120]];
  const actions = [
    [[6, 220], [7, 220], [6, 220], [7, 220], [6, 220], [7, 220]],          // wave
    [[9, 500], [10, 350], [9, 250]],                                       // glasses
    [[11, 400], [12, 260], [11, 180], [12, 260], [11, 500]],               // coin toss
    [[4, 130, 7], [4, 130, 10], [4, 130, 7], [5, 700]],                    // jump and cheer
    [[13, 1100]],                                                          // thumbs up
    [[14, 600], [15, 800], [14, 400], [15, 800], [14, 600]],               // coffee
  ];
  document.querySelectorAll('.pixme').forEach(el => {
    const show = ([f, ms, hop = 0]) => { el.style.backgroundPositionX = f / 15 * 100 + '%'; el.style.translate = `0 ${-hop}%`; return new Promise(r => setTimeout(r, ms)); };
    const play = async steps => { for (const step of steps) await show(step); };
    let last = -1;
    (async () => {
      for (;;) {
        await show([0, 900 + Math.random() * 900]); await play(blink);
        if (!el.classList.contains('act')) continue; // the About face only blinks
        await show([0, 500]);
        const n = (last + 1 + (Math.random() * (actions.length - 1) | 0)) % actions.length; // never the same twice
        await play(actions[last < 0 ? (last = 0) : (last = n)]);
      }
    })();
  });
})();
