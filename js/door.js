// Door transition from the game (game.html) into the portfolio (index.html).
(() => {
  const make = cls => { const d = document.createElement('div'); d.className = 'door ' + cls; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<i></i><i></i>'; document.body.append(d); return d; };
  window.closeDoor = href => {
    const d = make('shut');
    d.lastChild.addEventListener('animationend', () => { sessionStorage.setItem('door', '1'); location.href = href; });
  };
  addEventListener('pageshow', e => { if (e.persisted) document.querySelectorAll('.door').forEach(d => d.remove()); });
  if (sessionStorage.getItem('door')) {
    sessionStorage.removeItem('door');
    const d = make('open');
    d.lastChild.addEventListener('animationend', () => d.remove());
  }
})();
