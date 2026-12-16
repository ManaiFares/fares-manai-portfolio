// score, active nav link, Lenis smooth scroll
(()=>{
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const sc=$('#score');
  const upd=()=>{const m=document.documentElement.scrollHeight-innerHeight;sc.textContent=String(Math.round(scrollY/Math.max(m,1)*99999)).padStart(6,'0')};
  addEventListener('scroll',upd,{passive:true});upd();
  const links=$$('.hud nav a');
  const nv=()=>{const y=scrollY+innerHeight*.4;let cur=null;
    [['map',['map','screens','marks','walls']],['about',['about']],['contact',['contact']]].forEach(([k,ids])=>ids.forEach(i=>{const e=document.getElementById(i);if(e.offsetTop<=y&&e.offsetTop+e.offsetHeight>y)cur=k}));
    links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+cur))};
  addEventListener('scroll',nv,{passive:true});nv();

  if(!window.gsap||!window.ScrollTrigger)return;
  gsap.registerPlugin(ScrollTrigger);
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;

  if(!still&&window.Lenis){
    const lenis=new Lenis();
    document.documentElement.classList.add('lenis');
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(t=>lenis.raf(t*1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
      const h=a.getAttribute('href'),t=$(h);if(!t)return;
      e.preventDefault();t.tabIndex=-1;t.focus({preventScroll:true});lenis.scrollTo(t);history.pushState(null,'',h);
    }));
  }
})();
