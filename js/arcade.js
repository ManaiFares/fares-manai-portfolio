// STAGE 1-1: the monitor stays pinned. Scrolling flattens each project's layers inside it,
// scrolls through the top of the page, then loads the next project with a pixel dissolve.
(()=>{
  const sec=document.getElementById('screens');
  if(!sec||!window.gsap||!window.ScrollTrigger)return;
  const deck=sec.querySelector('.deck'),cards=[...deck.querySelectorAll('.card')],btns=[...sec.querySelectorAll('.pick button')];
  const STEPS=6,BLOCK=24;

  gsap.matchMedia().add('(min-width:821px) and (min-height:560px) and (prefers-reduced-motion:no-preference)',()=>{
    const cv=document.createElement('canvas');cv.className='dis';cv.setAttribute('aria-hidden','true');deck.append(cv);
    let shown=0,want=0,t=0,timer,order=[];
    const show=i=>{
      shown=i;
      cards.forEach((c,k)=>c.classList.toggle('on',k===i));
      btns.forEach((b,k)=>b.setAttribute('aria-current',k===i));
    };
    // cover the screen block by block, swap underneath, uncover
    const tick=()=>{
      if(want!==shown){if(t<STEPS)t++;else show(want)}
      else if(t>0)t--;
      else{clearInterval(timer);timer=0}
      const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);g.fillStyle='#1a1c2c';
      order.forEach((at,i)=>{if(at<t/STEPS)g.fillRect(i%cv.width,i/cv.width|0,1,1)});
    };
    const load=i=>{
      if(i===want)return;want=i;
      if(timer)return;
      const m=cards[shown].querySelector('.m').getBoundingClientRect(),d=deck.getBoundingClientRect();
      cv.width=Math.ceil(m.width/BLOCK);cv.height=Math.ceil(m.height/BLOCK);
      Object.assign(cv.style,{left:m.left-d.left+'px',top:m.top-d.top+'px',width:m.width+'px',height:m.height+'px'});
      order=Array.from({length:cv.width*cv.height},Math.random);
      timer=setInterval(tick,40);
    };
    sec.classList.add('pin');show(0);
    const C=window.CASE,clamp=v=>Math.max(0,Math.min(1,v));
    const views=cards.map(card=>{
      const p=C.projects[card.dataset.case],m=card.querySelector('.m'),open=card.querySelector('.c i');
      const mon=document.createElement('div');mon.className='mon stack rich';mon.innerHTML=C.stack(p);m.append(mon);
      const more=document.createElement('div');more.className='more';
      more.innerHTML=`<dl>${Object.entries(p.info).map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><p class="say"></p>`;
      open.before(more);const label=open.textContent;open.textContent='FULL PROJECT ▶';
      return {p,m,mon,more,open,label,say:more.querySelector('.say'),said:-1};
    });
    const skip=document.createElement('button');skip.type='button';skip.className='skip';skip.textContent='SKIP ▶';
    sec.querySelector('.pick').append(skip);
    skip.addEventListener('click',()=>{
      const next=document.getElementById('marks');
      if(window.lenis)window.lenis.scrollTo(next);else next.scrollIntoView();
    });
    // t runs 0..1 per project: flatten, hold, then scroll the page
    const drive=(v,t)=>{
      const f=clamp(t/.4),h=v.m.clientHeight;
      const shift=clamp((t-.5)/.42)*Math.max(0,Math.min(v.mon.offsetHeight-h,h*1.8));
      v.mon.style.setProperty('--f',f);v.mon.style.translate=`0 ${-shift}px`;
      v.mon.classList.toggle('flat',f===1);
      const i=C.at(v.mon,f,v.m.getBoundingClientRect().top+h*.6);
      if(i===v.said)return;v.said=i;
      const [,name,,note]=v.p.layers[i];
      v.say.innerHTML=`<b>${name}</b> ${note}`;
      v.mon.querySelectorAll('.layer').forEach(l=>l.classList.toggle('on',+l.dataset.i===i));
    };
    const n=cards.length;
    let progress=0;
    const draw=()=>views.forEach((v,i)=>drive(v,clamp(progress*n-i)));
    const measure=()=>{views.forEach(v=>C.measure(v.mon));draw()};
    const st=ScrollTrigger.create({trigger:sec,pin:true,start:'top top',end:()=>'+='+n*innerHeight*1.7,
      refreshPriority:1,invalidateOnRefresh:true,onRefresh:measure,
      onUpdate:s=>{progress=s.progress;load(Math.min(n-1,Math.floor(progress*n)));draw()}});
    // the image sizes arrive late on a slow line, and the layers are placed from them
    views.forEach(v=>v.mon.querySelectorAll('img').forEach(i=>i.addEventListener('load',measure,{once:true})));
    const jump=e=>{
      const y=st.start+btns.indexOf(e.currentTarget)/n*(st.end-st.start)+2;
      if(window.lenis)window.lenis.scrollTo(y);else scrollTo({top:y,behavior:'smooth'});
    };
    btns.forEach(b=>b.addEventListener('click',jump));
    ScrollTrigger.sort();ScrollTrigger.refresh();
    return()=>{
      clearInterval(timer);cv.remove();skip.remove();sec.classList.remove('pin');
      views.forEach(v=>{v.mon.remove();v.more.remove();v.open.textContent=v.label});
      cards.forEach(c=>c.classList.remove('on'));btns.forEach(b=>b.removeEventListener('click',jump));
    };
  });
})();
