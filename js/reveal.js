// reveal on scroll, About typewriter, image mosaic
(()=>{
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
  $$('.rv').forEach(el=>io.observe(el));
  // video posters load when their card is near the screen, not at page load (they were 86 KB fighting the stylesheet)
  const po=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.poster=e.target.dataset.poster;po.unobserve(e.target)}}),{rootMargin:'1500px 0px'});
  $$('video[data-poster]').forEach(v=>po.observe(v));
  const tw=$('#tw'),txt=tw.dataset.t,out=tw.appendChild(document.createElement('span'));let started=false;
  const type=()=>{if(started)return;started=true;
    if(matchMedia('(prefers-reduced-motion:reduce)').matches){out.textContent=txt;return}
    let i=0;const t=setInterval(()=>{out.textContent=txt.slice(0,++i);if(i>=txt.length)clearInterval(t)},32)};
  // with the scroll journey the character lands in the portrait first (js/journey.js), then the dialogue types
  document.documentElement.classList.contains('jny')?addEventListener('journey:land',type):
  new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();type()}},{threshold:.6}).observe(tw);
  // images arrive as a pixel mosaic: 3 hard steps on a canvas over the img, then the canvas goes
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
    const seen=new WeakSet();
    const mosaic=(img,delay)=>{
      const W=img.offsetWidth,H=img.offsetHeight;if(!W||!H)return;
      const cs=getComputedStyle(img),cover=cs.objectFit==='cover',nw=img.naturalWidth,nh=img.naturalHeight;
      // computed object-position is percentages for every rule in work.css
      const [px,py]=cs.objectPosition.split(' ').map(v=>parseFloat(v)/100);
      const k=Math.max(W/nw,H/nh),sw=cover?W/k:nw,sh=cover?H/k:nh;
      const c=document.createElement('canvas');c.className='mz';c.setAttribute('aria-hidden','true');
      c.style.width=W+'px';c.style.height=H+'px';
      if(img.closest('.m')){c.style.left=img.offsetLeft+'px';c.style.top=img.offsetTop+'px'}
      const draw=b=>{c.width=Math.max(1,Math.round(W/b));c.height=Math.max(1,Math.round(H/b));
        c.getContext('2d').drawImage(img,(nw-sw)*px,(nh-sh)*py,sw,sh,0,0,c.width,c.height)};
      const [a,b,d]=isPhone()?[24,12,6]:[32,16,8];
      draw(a);img.after(c);
      setTimeout(()=>{draw(b);setTimeout(()=>{draw(d);setTimeout(()=>c.remove(),100)},100)},delay+100);
    };
    const mo=new IntersectionObserver(es=>{let n=0;es.forEach(({target:img,isIntersecting,intersectionRatio})=>{
      // already loaded and on screen at first sight: leave it sharp
      const shown=!seen.has(img)&&isIntersecting&&img.complete;seen.add(img);
      if(shown){mo.unobserve(img);return}
      if(!isIntersecting||intersectionRatio<.149)return;
      mo.unobserve(img);
      const delay=Math.min(n++*60,180);
      const go=()=>img.decode().then(()=>mosaic(img,delay),()=>{});
      img.complete?go():img.addEventListener('load',go,{once:true});
    })},{threshold:.15});
    $$('#walls .card .m img').forEach(img=>mo.observe(img));
    // logo animations play only while on screen; reduced motion keeps the poster and controls
    const vo=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting})=>isIntersecting?v.play().catch(()=>{}):v.pause()),{threshold:.5});
    $$('.card video').forEach(v=>vo.observe(v));
  }
})();
