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
  addEventListener('resize',()=>{build();ScrollTrigger.refresh()});
  if(!still)bands.forEach(b=>{
    const set=s=>{b.p=s.progress;b.draw()};
    ScrollTrigger.create({trigger:b.el,start:'top 90%',end:'bottom 40%',onUpdate:set,onRefresh:set});
  });
})();
