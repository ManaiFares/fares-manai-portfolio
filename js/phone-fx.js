// STAGE 1-1 on phones and touch screens: game-like motion that needs no pin (a pin stutters under a finger).
// A pixel-art backdrop that drifts at different speeds as you scroll, then each card's LEVEL tag slams in and a +500 pops up by the score.
(()=>{
  const sec=document.getElementById('screens');
  if(!sec||!window.gsap||!window.ScrollTrigger)return;
  const cards=[...sec.querySelectorAll('.deck .card')];
  // sprites: rows of pixels, one letter per palette colour
  const PAL={y:'#ffcd75',o:'#ef7d57',r:'#b13e53',w:'#f4f4f4',c:'#73eff7',b:'#41a6f6',g:'#a7f070',p:'#b13e53',k:'#1a1c2c',s:'#94b0c2',m:'#5d275d'};
  const SPR={
    coin:['..yyyy..','.yyoyyy.','yyyoyyoy','yyyoyyoy','yyyoyyoy','yyyoyyoy','.yyoooy.','..yyyy..'],
    star:['...y...','...y...','yyyyyyy','.yyyyy.','..yyy..','.yy.yy.','yy...yy'],
    heart:['.rr.rr.','rrrrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],
    cursor:['w.......','ww......','www.....','wwww....','wwwww...','wwwwww..','wwwwwww.','wwwww...','ww.ww...','w..ww...','....ww..'],
    window:['wwwwwwwwwwww','wbbbbbbbbbbw','wwwwwwwwwwww','w..........w','w.cccc.ss..w','w..........w','w.ssssssss.w','w..........w','wwwwwwwwwwww'],
    gem:['..ccc..','.cwcbc.','ccbbbcc','.cbbbc.','..cbc..','...c...'],
    pad:['..ss..........ss..','.ssssssssssssssss.','sskssssssssssykss','sssssssssssykyyss','.ssssssssssskyss.','..sss........sss..'],
    plus:['..g..','..g..','ggggg','..g..','..g..'],
    brk:['.cc.....cc.','c..c...c..c','c.........c','c..c...c..c','.cc.....cc.']
  };
  const sprite=(name,k)=>{const rows=SPR[name],cv=document.createElement('canvas');cv.width=rows[0].length;cv.height=rows.length;const g=cv.getContext('2d');rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(PAL[ch]){g.fillStyle=PAL[ch];g.fillRect(x,y,1,1)}}));const im=new Image();im.src=cv.toDataURL();im.width=cv.width*k;im.height=cv.height*k;im.alt='';return im};

  // phones and touch screens get the LEVEL tags and the +500 as well; the pinned desktop version gets the backdrop only
  gsap.matchMedia().add({phone:'(max-width:820px),(pointer:coarse)',desk:'(min-width:821px) and (min-height:560px) and (pointer:fine)',ok:'(prefers-reduced-motion:no-preference)'},ctx=>{
    const {phone,desk,ok}=ctx.conditions;if(!ok||(!phone&&!desk))return;
    const hud=document.getElementById('score'),made=[],sts=[];
    const slam=(el)=>{el.classList.remove('hit');void el.offsetWidth;el.classList.add('hit')};
    const pop=()=>{
      const r=hud.getBoundingClientRect(),p=document.createElement('b');
      p.className='fx-pop';p.textContent='+500';p.setAttribute('aria-hidden','true');
      p.style.cssText=`left:${Math.round(r.left)}px;top:${Math.round(r.bottom+6)}px`;
      document.body.append(p);setTimeout(()=>p.remove(),900);
    };
    if(phone)cards.forEach((card,i)=>{
      const m=card.querySelector('.m'),tag=document.createElement('span');
      tag.className='fx-lv';tag.setAttribute('aria-hidden','true');tag.textContent='LEVEL '+(i+1);
      m.append(tag);card.classList.add('fx');made.push(tag);
      sts.push(ScrollTrigger.create({trigger:card,start:'top 55%',onEnter:()=>{slam(tag);pop()},onLeaveBack:()=>tag.classList.remove('hit')}));
    });
    // the backdrop: dots that drift slowly, and sprites that drift faster or slower than the page
    const bg=document.createElement('div');bg.className='fx-bg';bg.setAttribute('aria-hidden','true');sec.prepend(bg);made.push(bg);
    const names=Object.keys(SPR),sprites=[];
    const place=()=>{
      bg.querySelectorAll('.fx-s').forEach(e=>e.remove());sprites.length=0;
      if(desk){ // scatter over the stage, keeping clear of the title, the monitor, its text and the picker
        const sr=sec.getBoundingClientRect(),W=sec.clientWidth,H=sec.offsetHeight;let seed=5,n=0;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
        const busy=[sec.querySelector('.secT'),sec.querySelector('.pick'),...sec.querySelectorAll('.card.on .m,.card.on .c,.card.on .more')].filter(Boolean).map(e=>e.getBoundingClientRect()).map(r=>[r.left-sr.left-16,r.top-sr.top-16,r.right-sr.left+16,r.bottom-sr.top+16]);
        for(let t=0;t<90&&sprites.length<16;t++){
          const nm=names[n%names.length],k=4+Math.floor(rnd()*3),w=SPR[nm][0].length*k,h=SPR[nm].length*k,x=Math.round(rnd()*(W-w)),y=Math.round(rnd()*(H-h));
          if(busy.some(b=>x<b[2]&&x+w>b[0]&&y<b[3]&&y+h>b[1])||sprites.some(o=>Math.abs(o.x0-x)<90&&Math.abs(o.y0-y)<90))continue;
          n++;const e=document.createElement('div');e.className='fx-s';e.dataset.s=(.3+rnd()*.7).toFixed(2);e.x0=x;e.y0=y;
          e.style.cssText=`left:${x}px;top:${y}px;animation-delay:${(-rnd()*3).toFixed(2)}s`;e.append(sprite(nm,k));bg.append(e);sprites.push(e);
        }
        return;
      }
      const top=sec.getBoundingClientRect().top+scrollY;let seed=11,n=0;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
      const add=(x,y,k,amp,side)=>{const e=document.createElement('div'),nm=names[n++%names.length];
        e.className='fx-s';e.dataset.s=amp;e.style.cssText=`${side?x+':2px':'left:'+x+'%'};top:${Math.round(y)}px;animation-delay:${(-rnd()*3).toFixed(2)}s`;
        e.append(sprite(nm,k));bg.append(e);sprites.push(e)};
      // in the free band between one project and the next: bigger sprites that sit between the text and the next card
      const edges=[sec.querySelector('.secT').getBoundingClientRect().bottom+scrollY-top,...cards.map(c=>c.getBoundingClientRect().bottom+scrollY-top)];
      edges.forEach((e,i)=>{if(i===edges.length-1)return;
        const next=cards[i].getBoundingClientRect().top+scrollY-top,free=next-e-110;if(free<60&&i)return;
        add(4+rnd()*24,i?e+60:e+10,6,.25);add(60+rnd()*24,i?e+50:e+20,6,.25)});
      // in the side margins, all the way down, drifting at other speeds than the page
      for(let y=160,i=0;y<sec.offsetHeight-120;y+=150+rnd()*100,i++)add(i%2?"right":"left",y,3,.3+rnd()*.7,true);
    };
    place();
    sts.push(ScrollTrigger.create({trigger:desk?(sec.closest('.pin-spacer')||sec):sec,start:'top bottom',end:'bottom top',onRefresh:place,
      onUpdate:s=>{
        const sp=desk?(sec.closest('.pin-spacer')||sec):sec,d=(s.progress-.5)*sp.offsetHeight;
        if(desk){const H=sec.offsetHeight+160; // sprites scroll up past the top and come back in at the bottom, out of sight
          sprites.forEach(e=>e.style.translate=`0 ${((Math.round((e.y0-d*e.dataset.s*.5+80)/4)*4%H)+H)%H-80-e.y0}px`)}
        else sprites.forEach(e=>e.style.translate=`0 ${Math.round(-d*e.dataset.s*.12/4)*4}px`);
        sec.style.setProperty('--dots',Math.round(d*-.3/4)*4+'px')}}));
    const h2=sec.querySelector('.secT h2');
    if(phone&&h2)sts.push(ScrollTrigger.create({trigger:h2,start:'top 85%',onEnter:()=>slam(h2),onLeaveBack:()=>h2.classList.remove('hit')}));
    ScrollTrigger.refresh();
    return()=>{sts.forEach(s=>s.kill());made.forEach(e=>e.remove());sec.style.removeProperty('--dots');cards.forEach(c=>c.classList.remove('fx','hit'));sec.querySelector('.secT h2')?.classList.remove('hit')};
  });
})();
