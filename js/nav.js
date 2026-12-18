// top bar: compact after the first scroll, progress along its bottom edge, and the phone PAUSE menu
(()=>{
  const hud=document.getElementById('hud'),bar=hud.querySelector('.hprog b'),btn=hud.querySelector('.mbtn'),pause=document.getElementById('pause');
  const upd=()=>{
    const y=scrollY,m=document.documentElement.scrollHeight-innerHeight;
    hud.classList.toggle('compact',hud.classList.contains('compact')?y>10:y>40); // two thresholds: no flicker at the edge
    bar.style.setProperty('--p',m>0?Math.min(1,y/m).toFixed(4):0);
  };
  addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();

  // PAUSE menu: a dialog over everything; Esc, RESUME or a link closes it; Tab stays inside; focus returns to the button
  const items=()=>[...pause.querySelectorAll('a,button')];
  const open=()=>{pause.hidden=false;btn.setAttribute('aria-expanded','true');document.documentElement.classList.add('paused');window.lenis?.stop();items()[0].focus()};
  const close=(back=true)=>{pause.hidden=true;btn.setAttribute('aria-expanded','false');document.documentElement.classList.remove('paused');window.lenis?.start();if(back)btn.focus()};
  btn.addEventListener('click',()=>pause.hidden?open():close());
  pause.addEventListener('click',e=>{
    if(e.target.closest('[data-close]')||e.target===pause)close();
    else if(e.target.closest('a'))close(false); // capture below runs first, so Lenis is running again when the anchor handler scrolls
  },true);
  pause.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();close()}
    else if(e.key==='Tab'){const l=items(),f=l[0],z=l[l.length-1];
      if(e.shiftKey&&document.activeElement===f){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();f.focus()}}
  });
  // the menu button only exists on phones: leaving that width closes the menu
  matchMedia('(min-width:821px)').addEventListener('change',e=>{if(e.matches&&!pause.hidden)close(false)});
})();
