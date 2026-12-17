// STAGE 1-1: the monitor stays pinned, each scroll step loads the next project with a pixel dissolve
(()=>{
  const sec=document.getElementById('screens');
  if(!sec||!window.gsap||!window.ScrollTrigger)return;
  const deck=sec.querySelector('.deck'),cards=[...deck.querySelectorAll('.card')],btns=[...sec.querySelectorAll('.pick button')];
  const STEPS=6,BLOCK=24;

  gsap.matchMedia().add('(min-height:560px) and (prefers-reduced-motion:no-preference)',()=>{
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
    deck.querySelectorAll('img').forEach(i=>i.loading='eager');
    const last=cards.length-1;
    const st=ScrollTrigger.create({trigger:sec,pin:true,start:'top top',end:()=>'+='+last*innerHeight*.8,
      refreshPriority:1,invalidateOnRefresh:true,onUpdate:s=>load(Math.round(s.progress*last))});
    const jump=e=>{
      const y=st.start+btns.indexOf(e.currentTarget)/last*(st.end-st.start);
      if(window.lenis)window.lenis.scrollTo(y);else scrollTo({top:y,behavior:'smooth'});
    };
    btns.forEach(b=>b.addEventListener('click',jump));
    ScrollTrigger.sort();ScrollTrigger.refresh();
    return()=>{
      clearInterval(timer);cv.remove();sec.classList.remove('pin');
      cards.forEach(c=>c.classList.remove('on'));btns.forEach(b=>b.removeEventListener('click',jump));
    };
  });
})();
