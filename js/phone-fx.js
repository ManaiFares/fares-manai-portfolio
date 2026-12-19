// STAGE 1-1 on phones and touch screens: game-like motion that needs no pin (a pin stutters under a finger).
// Each project card boots with a pixel dissolve tied to scroll (so it plays backwards too), then its LEVEL tag slams in and a +500 pops up by the score.
(()=>{
  const sec=document.getElementById('screens');
  if(!sec||!window.gsap||!window.ScrollTrigger)return;
  const cards=[...sec.querySelectorAll('.deck .card')],BLOCK=24;

  gsap.matchMedia().add('(max-width:820px),(pointer:coarse) and (prefers-reduced-motion:no-preference)',()=>{
    if(matchMedia('(prefers-reduced-motion:reduce)').matches||sec.classList.contains('pin'))return;
    const hud=document.getElementById('score'),made=[],sts=[];
    const slam=(el)=>{el.classList.remove('hit');void el.offsetWidth;el.classList.add('hit')};
    const pop=()=>{
      const r=hud.getBoundingClientRect(),p=document.createElement('b');
      p.className='fx-pop';p.textContent='+500';p.setAttribute('aria-hidden','true');
      p.style.cssText=`left:${Math.round(r.left)}px;top:${Math.round(r.bottom+6)}px`;
      document.body.append(p);setTimeout(()=>p.remove(),900);
    };
    cards.forEach((card,i)=>{
      const m=card.querySelector('.m'),cv=document.createElement('canvas'),tag=document.createElement('span');
      cv.className='fx-dis';cv.setAttribute('aria-hidden','true');
      tag.className='fx-lv';tag.setAttribute('aria-hidden','true');tag.textContent='LEVEL '+(i+1);
      m.append(cv,tag);card.classList.add('fx');made.push(cv,tag);
      let at=[],cols=0,rows=0;
      const build=()=>{
        cols=Math.ceil(m.clientWidth/BLOCK);rows=Math.ceil(m.clientHeight/BLOCK);cv.width=cols;cv.height=rows;
        at=Array.from({length:cols*rows},(_,k)=>(1-((k/cols|0)+.5)/rows)*.65+Math.random()*.35);
      };
      const draw=p=>{
        const g=cv.getContext('2d');g.clearRect(0,0,cols,rows);cv.style.visibility=p>=1?'hidden':'visible';
        if(p>=1)return;g.fillStyle='#1a1c2c';at.forEach((t,k)=>{if(t>p)g.fillRect(k%cols,k/cols|0,1,1)});
      };
      build();draw(0);
      sts.push(ScrollTrigger.create({trigger:card,start:'top 92%',end:'top 42%',onUpdate:s=>draw(s.progress),onRefresh:s=>{build();draw(s.progress)}}));
      sts.push(ScrollTrigger.create({trigger:card,start:'top 55%',onEnter:()=>{slam(tag);pop()},onLeaveBack:()=>tag.classList.remove('hit')}));
    });
    const h2=sec.querySelector('.secT h2');
    if(h2)sts.push(ScrollTrigger.create({trigger:h2,start:'top 85%',onEnter:()=>slam(h2),onLeaveBack:()=>h2.classList.remove('hit')}));
    ScrollTrigger.refresh();
    return()=>{sts.forEach(s=>s.kill());made.forEach(e=>e.remove());cards.forEach(c=>c.classList.remove('fx','hit'));sec.querySelector('.secT h2')?.classList.remove('hit')};
  });
})();
