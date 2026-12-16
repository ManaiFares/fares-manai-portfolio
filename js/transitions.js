// pixel dissolve between sections
(()=>{
  if(!window.gsap||!window.ScrollTrigger)return;
  gsap.registerPlugin(ScrollTrigger);
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;

  // pixel dissolve before each section: RANDOM style, medium blocks. [section, colour above, colour below]
  const bands=[['about','#74391f','#1a1c2c'],['map','#1a1c2c','#257179'],['screens','#257179','#29366f'],
    ['marks','#29366f','#1a1c2c'],['walls','#402bff','#5d275d'],['contact','#5d275d','#1a1c2c']].map(([id,from,to])=>{
    const el=document.createElement('div'),cv=document.createElement('canvas'),b={el,cv,p:still?.5:0};
    el.className='dz';el.setAttribute('aria-hidden','true');el.style.background=from;el.append(cv);
    document.getElementById(id).before(el);
    b.draw=()=>{const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);g.fillStyle=to;
      b.at.forEach((t,i)=>{if(t<=b.p)g.fillRect(i%cv.width,i/cv.width|0,1,1)})};
    return b;
  });
  let width=0;
  const build=()=>{
    if(innerWidth===width)return;width=innerWidth;
    const size=width<=820?24:32;
    bands.forEach(b=>{
      const cols=Math.ceil(width/size),rows=Math.max(8,Math.round(innerHeight*.45/size));
      b.cv.width=cols;b.cv.height=rows;
      b.cv.style.width=cols*size+'px';b.cv.style.height=b.el.style.height=rows*size+'px';
      // lower rows switch first; every threshold stays in (0,1) so p=1 fills the band
      b.at=Array.from({length:cols*rows},(_,i)=>(1-((i/cols|0)+.5)/rows)*.65+Math.random()*.35);
      console.assert(b.at.every(t=>t>0&&t<1),'dissolve threshold out of range');
      b.draw();
    });
  };
  build();
  addEventListener('resize',build); // ScrollTrigger refreshes on resize itself
  if(!still)bands.forEach(b=>{
    const set=s=>{b.p=s.progress;b.draw()};
    ScrollTrigger.create({trigger:b.el,start:'top 90%',end:'bottom 40%',onUpdate:set,onRefresh:set});
  });

  // instant jump; goes through Lenis (set by scroll.js) so a running smooth scroll cannot override it
  const go=y=>{
    if(window.lenis){lenis.resize();lenis.scrollTo(y,{immediate:true,force:true})}
    else scrollTo({top:y,behavior:'instant'});
  };

  // pinned, scrubbed horizontal rails. Must come after the bands, or .before() lands inside the pin-spacer
  gsap.matchMedia().add('(min-width:821px) and (min-height:600px) and (prefers-reduced-motion:no-preference)',()=>{
    let timer;
    const refresh=()=>ScrollTrigger.refresh();
    const later=()=>{clearTimeout(timer);timer=setTimeout(refresh,150)};
    const undo=['screens','walls'].map(id=>{
      const section=document.getElementById(id),rail=section.querySelector('.rail');
      const cards=[...rail.children],imgs=[...rail.querySelectorAll('img')];
      section.classList.add('pin');rail.scrollLeft=0;
      const d=()=>{const a=cards[0],z=cards[cards.length-1];
        return Math.max(0,z.offsetLeft+z.offsetWidth-a.offsetLeft+56-rail.clientWidth)};
      const st=gsap.to(cards,{x:()=>-d(),ease:'none',snap:{x:4},scrollTrigger:{trigger:section,pin:true,start:'top top',
        end:()=>'+='+d(),scrub:true,invalidateOnRefresh:true,refreshPriority:1}}).scrollTrigger;
      ScrollTrigger.create({trigger:section,start:'top 200%',once:true,onEnter:()=>imgs.forEach(i=>i.loading='eager')});
      const focus=()=>{if(rail.matches(':focus-visible')&&(scrollY<st.start||scrollY>st.end))go(st.start)};
      const key=e=>{
        const dir={ArrowLeft:-1,ArrowRight:1}[e.key];
        if(!dir||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
        e.preventDefault();go(gsap.utils.clamp(st.start,st.end,scrollY+dir*400));
      };
      // tabbing to a card inside the pinned rail: scroll the page so the card is centred
      const reveal=e=>{
        const c=e.target.closest('.card');if(!c||!e.target.matches(':focus-visible'))return;
        const r=c.getBoundingClientRect();
        if(scrollY>=st.start&&scrollY<=st.end&&r.left>=0&&r.right<=innerWidth)return;
        go(st.start+gsap.utils.clamp(0,d(),c.offsetLeft-cards[0].offsetLeft-(rail.clientWidth-c.offsetWidth)/2));
      };
      rail.addEventListener('focus',focus);rail.addEventListener('keydown',key);rail.addEventListener('focusin',reveal);
      imgs.forEach(i=>i.addEventListener('load',later));
      return()=>{
        section.classList.remove('pin');
        rail.removeEventListener('focus',focus);rail.removeEventListener('keydown',key);rail.removeEventListener('focusin',reveal);
        imgs.forEach(i=>i.removeEventListener('load',later));
      };
    });
    ScrollTrigger.sort();refresh();
    let live=true;document.fonts.ready.then(()=>{if(live)refresh()});
    return()=>{live=false;clearTimeout(timer);undo.forEach(f=>f())};
  });

  // the bands and pin spacing move hash targets after the browser has already jumped
  const toHash=()=>document.fonts.ready.then(()=>{
    const t=location.hash&&document.getElementById(location.hash.slice(1));if(!t)return;
    ScrollTrigger.refresh();
    go((t.closest('.pin-spacer')||t).getBoundingClientRect().top+scrollY);
  });
  if(document.readyState==='complete')toHash();else addEventListener('load',()=>setTimeout(toHash));
})();
