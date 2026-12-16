// reveal on scroll, skill bars, About typewriter
(()=>{
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
  $$('.rv').forEach(el=>io.observe(el));
  $$('.stat').forEach(el=>{const o=new IntersectionObserver(([e])=>{if(e.isIntersecting){el.classList.add('in');o.disconnect()}},{threshold:.5});o.observe(el)});
  const tw=$('#tw'),txt=tw.dataset.t;let started=false;
  new IntersectionObserver(([e],o)=>{if(e.isIntersecting&&!started){started=true;o.disconnect();
    if(matchMedia('(prefers-reduced-motion:reduce)').matches){tw.textContent=txt;return}
    let i=0;const t=setInterval(()=>{tw.textContent=txt.slice(0,++i);if(i>=txt.length)clearInterval(t)},32)}},{threshold:.6}).observe(tw);
})();
