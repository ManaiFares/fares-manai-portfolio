// pixel dissolve between sections
(()=>{
  if(!window.gsap||!window.ScrollTrigger)return;
  gsap.registerPlugin(ScrollTrigger);
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;

  // pixel dissolve before each section: RANDOM style, medium blocks. [section, colour above, colour below]
  const touchy=matchMedia('(max-width:820px),(pointer:coarse)').matches;
  const tl='#164349'; // the map's own colour (css .map), so the bands meet it without a seam
  const bands=[['about','#e6dfd2','#153a78',4],['cutscene','#153a78','#1a1c2c'],['map','#1a1c2c',tl],['screens',tl,'#29366f'],
    ['marks','#29366f','#1a1c2c'],['walls','#1a1c2c','#41a6f6'],['contact','#a89f92','#1a1c2c']]
    .filter(([id])=>!(touchy&&['about','map','screens'].includes(id))) // phones: plain section edges up to STAGE 1-1, except into the cutscene (it needs the same clean dissolve)
    .filter(([id])=>!(still&&id==='cutscene')) // reduced motion: a plain edge into the cutscene, never a band frozen half-way
    .map(([id,from,to,rows])=>{
    const el=document.createElement('div'),cv=document.createElement('canvas'),b={el,cv,p:still?.5:0,rows:rows||(touchy&&id!=='cutscene'?5:0)}; // phones: shorter bands between stages, less empty scrolling
    el.className='dz';el.setAttribute('aria-hidden','true');el.style.background=from;el.append(cv);
    document.getElementById(id).before(el);
    if(id==='cutscene'){const a=getComputedStyle(document.getElementById('about'));el.style.background=a.backgroundColor+' '+a.backgroundImage;el.style.backgroundSize=a.backgroundSize;b.pattern=true} // no dark gap: the About pattern runs on into the band before the cutscene
    b.draw=()=>{const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);g.fillStyle=to;
      b.at.forEach((t,i)=>{if(t<=b.p)g.fillRect(i%cv.width,i/cv.width|0,1,1)})};
    return b;
  });
  // between stages: a card inside the dissolve band, so it scrolls past and blocks nothing
  // into STAGE 1-1: a title card in the band that grows in hard steps as the band dissolves
  const go11=document.createElement('p');go11.className='clear';go11.textContent='STAGE 1-1 ▶ SCREENS & SYSTEMS';go11.style.cssText='font-size:18px;white-space:normal;text-align:center;width:max-content;max-width:calc(100% - 48px)';
  bands.find(b=>b.el.nextElementSibling.id==='screens')?.el.append(go11);
  [['marks','1-1'],['walls','1-2']].forEach(([id,n])=>{
    const card=document.createElement('p');card.className='clear';card.textContent='STAGE '+n+' CLEAR';
    document.getElementById(id).previousElementSibling.append(card);
  });
  let width=0;
  const build=()=>{
    if(innerWidth===width)return;width=innerWidth;
    const size=isPhone()?24:32;
    bands.forEach(b=>{
      if(b.pattern)b.el.style.backgroundPosition='0 '+-(document.getElementById('about').offsetHeight%64)+'px'; // same tile phase as the About above
      const cols=Math.ceil(width/size),rows=b.rows||Math.max(8,Math.round(innerHeight*.45/size));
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
    const set=s=>{b.p=s.progress;b.draw();if(b.el.contains(go11))go11.style.fontSize=Math.min(isPhone()?24:36,12+Math.floor(b.p*7)*3)+'px'};
    ScrollTrigger.create({trigger:b.el,start:'top 90%',end:'bottom 40%',onUpdate:set,onRefresh:set});
  });

  // instant jump; goes through Lenis (set by scroll.js) so a running smooth scroll cannot override it
  const go=y=>{
    if(window.lenis){lenis.resize();lenis.scrollTo(y,{immediate:true,force:true})}
    else scrollTo({top:y,behavior:'instant'});
  };

  // pinned, scrubbed horizontal rails. Must come after the bands, or .before() lands inside the pin-spacer
  const pinRails=ids=>{
    let timer;
    const refresh=()=>ScrollTrigger.refresh();
    const later=()=>{clearTimeout(timer);timer=setTimeout(refresh,150)};
    const undo=ids.map(id=>{
      const section=document.getElementById(id),rail=section.querySelector('.rail');
      const cards=[...rail.children],imgs=[...rail.querySelectorAll('img')];
      // the street: layers move by --x, the character walks while it does and faces the way it goes
      const walker=section.querySelector('.walker');let last=0,rest;
      const walk=walker&&(()=>{
        const x=gsap.getProperty(cards[0],'x');if(x===last)return;
        section.style.setProperty('--x',x);
        walker.style.scale=x<last?'1 1':'-1 1';
        walker.style.backgroundPositionX=(1+(Math.abs(x/22)|0)%3)/15*100+'%';
        last=x;clearTimeout(rest);rest=setTimeout(()=>walker.style.backgroundPositionX='0%',140);
      });
      section.classList.add('pin');rail.scrollLeft=0;
      const d=()=>{const a=cards[0],z=cards[cards.length-1];
        return Math.max(0,z.offsetLeft+z.offsetWidth-a.offsetLeft+56-rail.clientWidth)};
      const st=gsap.to(cards,{x:()=>-d(),ease:'none',snap:{x:4},onUpdate:walk||undefined,scrollTrigger:{trigger:section,pin:true,start:'top top',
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
        section.classList.remove('pin');section.style.removeProperty('--x');clearTimeout(rest);
        rail.removeEventListener('focus',focus);rail.removeEventListener('keydown',key);rail.removeEventListener('focusin',reveal);
        imgs.forEach(i=>i.removeEventListener('load',later));
      };
    });
    ScrollTrigger.sort();refresh();
    let live=true;document.fonts.ready.then(()=>{if(live)refresh()});
    return()=>{live=false;clearTimeout(timer);undo.forEach(f=>f())};
  };
  ScrollTrigger.config({ignoreMobileResize:true}); // a phone's toolbar must not re-measure the pins mid-scroll
  const mm=gsap.matchMedia();
  mm.add('(min-height:560px) and (prefers-reduced-motion:no-preference)',()=>pinRails(['walls']));

  // the bands and pin spacing move hash targets after the browser has already jumped
  const toHash=()=>document.fonts.ready.then(()=>{
    const t=location.hash&&document.getElementById(location.hash.slice(1));if(!t)return;
    ScrollTrigger.refresh();
    go((t.closest('.pin-spacer')||t).getBoundingClientRect().top+scrollY);
  });
  if(document.readyState==='complete')toHash();else addEventListener('load',()=>setTimeout(toHash));
})();
