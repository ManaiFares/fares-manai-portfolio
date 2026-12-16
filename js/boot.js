// Loading intro: the logo builds itself from its pixels, blinks, breaks apart, then the title screen shows.
(() => {
  const boot = document.getElementById('boot');
  const done = () => { boot.remove(); removeEventListener('keydown', done); };
  addEventListener('keydown', done);
  boot.addEventListener('click', done);
  setTimeout(done, 4000); // never trap the visitor if the logo is slow to arrive
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  fetch('fares_pixel_logo_for_dark_bg.svg').then(r => r.ok ? r.text() : Promise.reject()).then(async svg => {
    boot.innerHTML = svg;
    if (still) { await wait(700); return done(); }
    const px = [...boot.querySelectorAll('rect')];
    const away = () => `translate(${Math.random() * 120 - 60 | 0}px,${Math.random() * 120 - 60 | 0}px)`;
    px.forEach(p => p.animate([{ transform: away(), opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 550, delay: Math.random() * 300, easing: 'steps(8)', fill: 'both' }));
    await wait(1050);
    boot.firstElementChild.animate([{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'steps(1)' });
    await wait(400);
    px.forEach(p => p.animate([{ transform: 'none', opacity: 1 }, { transform: away(), opacity: 0 }], { duration: 300, easing: 'steps(6)', fill: 'forwards' }));
    boot.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, delay: 200, easing: 'steps(5)', fill: 'forwards' });
    await wait(470);
    done();
  }).catch(done);
})();
