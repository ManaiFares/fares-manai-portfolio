// ONE fixed character whose place, size and pose follow scroll between anchors.
// hero -> About portrait (lands, dialogue types) -> leaves as a small sprite and docks bottom-left for Work.
// (Street and contact anchors come in later steps; for now he stays docked until the street starts.)
(()=>{
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return; // static hero + portrait, as before
  const $=s=>document.querySelector(s),hero=$('.hero .me .pixme'),face=hero&&$('#about .face .pixme'),walker=$('#walls .walker');
  if(!face)return;
  const fly=document.createElement('span');fly.className='fly';fly.setAttribute('aria-hidden','true');const deck=document.createElement('i');deck.className='dockbar';deck.setAttribute('aria-hidden','true');document.body.append(deck,fly);
  const pad1=$('#world .pad'),mapw=$('#world .mapw');let walkAt=null;
  const sheet=new Image();sheet.src='game/hero.png';
  // page position through offsets, so the 24px reveal shift on the dialog does not count; a pinned section is measured by its spacer
  const rect=el=>{el=el.closest('.pin-spacer')||el;let x=0,y=0,n=el;for(;n;n=n.offsetParent){x+=n.offsetLeft+(n.offsetParent?n.offsetParent.clientLeft:0);y+=n.offsetTop+(n.offsetParent?n.offsetParent.clientTop:0)}return{x,y,w:el.offsetWidth,h:el.offsetHeight}};
  const probe=document.createElement('i');probe.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-bottom) 0 0 env(safe-area-inset-left)';document.body.append(probe);
  const lerp=(a,b,t)=>a+(b-a)*t,clamp=t=>Math.min(1,Math.max(0,t)),smooth=t=>t*t*(3-2*t);
  let A,B,F,S,H,E,Y,Z,R,T,D,P0,P1,spot,phone,last=0,dir=1,phase='',tok=0,fired=false,hopAt=0,moved=0,idleT=0;
  const measure=()=>{
    hero.style.visibility=face.style.visibility='';
    phone=innerWidth<=820;
    A=rect(hero);B=rect(face);F=rect(face.parentNode);
    S=Math.max(innerHeight,F.y+F.h/2-innerHeight*.5); // the jump takes about one screen of scroll at least
    P0={cx:A.x+A.w/2,by:A.y+A.h};P1={cx:B.x+B.w/2,by:B.y+B.h-S}; // jump from the hero spot to where the portrait will be on screen       // landed: the portrait is mid-screen
    H=innerHeight*.12;                                // he stays in the portrait this long (the mosaic sharpens)
    E=S+H+innerHeight*(phone?.5:.7);                  // docked from here
    const w=$('#walls'),cs=getComputedStyle(probe),k=phone?2:3;
    document.documentElement.style.setProperty('--dock',(phone?56:80)+'px'); // pinned sections keep this much clear at the bottom
    Y=w&&walker?Math.max(E+1,rect(w).y-innerHeight*.6):Infinity; // the street takes him over: he walks to the street's own spot
    const sp=w&&(w.closest('.pin-spacer')||w),ct=$('#contact'),me=$('.me2 .pixme');
    Z=sp?Math.max(Y,rect(w).y+sp.offsetHeight-innerHeight):Infinity;   // the street's pin ends: he runs on to the contact
    R=Math.max(Z+200,document.documentElement.scrollHeight-innerHeight); // landed when the page ends
    const mw=me&&me.offsetWidth?Math.round(Math.min(me.offsetWidth,320)/36)*36:72,g=rect($('.contact .ground'));
    T=me&&me.offsetWidth?{cx:rect(me).x+me.offsetWidth/2,by:rect(me).y+me.offsetHeight,w:mw}:{cx:innerWidth-16-36,by:g.y,w:72}; // phones have no side portrait: he stands on the ground, right
    spot=spot||{x:Math.max(12,innerWidth*.06),bottom:innerHeight-7};
    D={w:18*k,h:23*k,x:Math.max(12,parseFloat(cs.paddingLeft)+8),by:innerHeight-8-parseFloat(cs.paddingTop)};
    last=scrollY;phase='';render();
  };
  const frame=(small,i)=>{fly.classList.toggle('sm',small);fly.style.backgroundPositionX=i/(small?6:10)*100+'%'};
  // the portrait: a coarse pixel mosaic over the face that sharpens in 3 hard steps, like the work images
  // the portrait is never empty: a dark silhouette while he is away, the avatar once he has landed. Typing starts after the landing dissolve.
  const ghost=on=>face.classList.toggle('ghost',on),fire=()=>{if(!fired){fired=true;dispatchEvent(new Event('journey:land'))}};
  const dissolve=()=>{
    const t=++tok,box=face.parentNode,fr=box.getBoundingClientRect(),pr=face.getBoundingClientRect();
    const W=Math.round(fr.width),Hh=Math.round(fr.height),c=document.createElement('canvas');c.className='mz';c.setAttribute('aria-hidden','true');
    c.style.width=W+'px';c.style.height=Hh+'px';
    const off=document.createElement('canvas'),step=b=>{
      if(t!==tok)return c.remove();
      off.width=Math.max(1,Math.round(W/b));off.height=Math.max(1,Math.round(Hh/b));
      off.getContext('2d').drawImage(sheet,0,0,36,46,(pr.left-fr.left)/b,(pr.top-fr.top)/b,pr.width/b,pr.height/b);
      c.width=W;c.height=Hh;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(off,0,0,W,Hh);
    };
    step(24);box.append(c);face.style.visibility='hidden';
    setTimeout(()=>{step(12);setTimeout(()=>{step(6);setTimeout(()=>{if(t===tok){c.remove();face.style.visibility='';ghost(false);fire()}},100)},100)},100);
  };
  const place=(x,y,w,flip,clip)=>{
    fly.style.width=w+'px';fly.style.clipPath=clip||'none';
    fly.style.transform=`translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`+(flip?' scaleX(-1)':'');fly.style.visibility='visible';
  };
  // a hop when a stage starts: crouch, up in hard steps, land
  const hopY=now=>{const t=now-hopAt;if(t<0||t>520)return 0;return t<110||t>420?0:Math.round(Math.sin((t-110)/310*Math.PI)*(phone?22:34)/6)*6};
  function render(){
    const s=scrollY,now=performance.now();
    if(s!==last){dir=s>last?1:-1;moved=now;last=s}
    let ph=s<=0?'hero':s<S?'fly':s<S+H?'hold':s<E?'leave':s<Y?'dock':s<Z?'street':s<R?'run':'end';
    hero.style.visibility=ph==='hero'?'':'hidden';
    document.documentElement.classList.toggle('jgo',ph!=='hero'); // the "scroll to play" hint goes once he jumps
    if(ph!==phase){
      const arrive=ph==='hold'&&phase==='fly';
      if(!arrive){tok++;face.parentNode.querySelector('.mz')?.remove()}
      face.style.visibility='';ghost(ph!=='hold'||arrive);
      if(arrive)dissolve();else if(ph!=='hero'&&ph!=='fly')fire(); // came from below or loaded past the landing: no dissolve, just type
      phase=ph;
    }
    // the ground he walks on slides up while he leaves the portrait; it keeps him off the work itself
    deck.style.transform=ph==='leave'?`translateY(${Math.round((1-smooth(clamp((s-S-H)/(E-S-H))))*110)}%)`:ph==='dock'?'none':ph==='street'?`translateY(${Math.round(smooth(clamp((s-Y)/(innerHeight*.6)))*110)}%)`:'translateY(110%)';
    // the world map: he jumps from the dock onto node 1-1 and the map's own walker takes over; when the map ends he drops back to the dock
    const mp=$('#map').getBoundingClientRect(),pd=pad1.getBoundingClientRect(),vh=innerHeight,dk=document.documentElement.classList;
    let mq=0,mr=0;
    if(ph==='dock'){
      const L=Math.max(480,vh*.7);
      mq=clamp((vh*.95-pd.top)/(vh*.22));
      mr=clamp((s-(mp.bottom+s-1.14*L))/(.31*L));
      if(mq>=1){const wr=mapw.getBoundingClientRect();walkAt={cx:wr.left+wr.width/2,by:wr.bottom+s}}
    }
    const mapOn=ph==='dock'&&mq>=1&&mr===0;
    dk.toggle('mapon',mapOn);
    if(ph==='dock'){
      const hide=mr>0?1-clamp(mr/.2):clamp((mq-.8)/.2);
      deck.style.transform=`translateY(${Math.round(smooth(hide)*110)}%)`;
      if(mapOn){fly.style.visibility='hidden';return}
      const jump=mq>0&&mq<1&&mr===0,drop=mr>0&&mr<1;
      if(jump||drop){
        // one low jump in screen space: left of the content, then along the gap above the path, so he never crosses the text
        const k=jump?mq:mr,x0=D.x+D.w/2,y0=D.by,st=walkAt?{cx:walkAt.cx,by:walkAt.by-s}:{cx:pd.left+pd.width/2,by:pd.top};
        const a=jump?{cx:x0,by:y0}:st,b=jump?{cx:pd.left+pd.width/2,by:pd.top}:{cx:x0,by:y0};
        const ex=smooth(clamp(jump?(k-.55)/.45:k/.35)),ey=smooth(clamp(jump?k/.45:(k-.3)/.7)),arc=Math.min(vh*.04,40)*4*k*(1-k);
        const ww=lerp(jump?D.w:36,jump?36:D.w,k),wd=Math.max(18,Math.round(ww/18)*18),hh=wd*23/18;
        const cx=lerp(a.cx,b.cx,ex),by=lerp(a.by,b.by,ey)-arc;
        frame(true,k<.1?5:k>.9?6:3);
        place(Math.round(Math.min(innerWidth-wd,Math.max(0,cx-wd/2))),Math.round(by-hh),wd,jump?dir<0:dir>0);
        return;
      }
    }else dk.remove('mapon');
    if(ph==='hero'||ph==='hold'){fly.style.visibility='hidden';return}
    if(ph==='fly'){
      // crouch on the hero ground, then one jump in screen space: rise, apex, fall, land squash. Size shrinks over the whole flight.
      const p=clamp(s/S),p0=.1,arc=phone?innerHeight*.14:Math.min(innerHeight*.28,300);
      const w=lerp(A.w,B.w,p),h=w*46/36;let cx,by,pose,u=0;
      if(p<p0){cx=P0.cx;by=P0.by-s;pose=p<.04?0:5}
      else{
        u=(p-p0)/(1-p0);
        cx=lerp(P0.cx,P1.cx,smooth(clamp((u-.4)/.6)));            // straight up first, so he leaves the hero text behind before he travels left
        by=lerp(P0.by-S*p0,P1.by,smooth(u))-arc*4*u*(1-u);
        pose=u<.3?6:u<.55?10:u<.88?0:7;
      }
      const x=Math.min(innerWidth-w,Math.max(0,cx-w/2)),y=Math.max(80,by-h); // never under the HUD
      // in the last moment the portrait frame crops him, exactly as it does the avatar
      const c=clamp((p-.96)/.04),fy=F.y-s,cu=v=>Math.round(Math.max(0,v)*c)+'px';
      frame(false,pose);
      place(x,y,Math.round(w),u>.1&&u<.9&&(dir>0?B.x<A.x:A.x<B.x),c?`inset(${cu(fy-y)} ${cu(x+w-F.x-F.w)} ${cu(y+h-fy-F.h)} ${cu(F.x-x)})`:'');
      return;
    }
    if(ph==='street'){
      // his own spot on the street's pavement (the old walker is hidden, its box is the target); the street scrolls sideways under him
      const wr=walker.getBoundingClientRect();if(wr.width&&wr.bottom<=innerHeight)spot={x:wr.left,bottom:wr.bottom};
      const q=smooth(clamp((s-Y)/(innerHeight*.6))),w=Math.round(wr.width/36)*36||72,ww=lerp(D.w,w,q),small=ww<63;
      const wd=small?Math.max(18,Math.round(ww/18)*18):Math.max(36,Math.round(ww/36)*36),hh=wd*(small?23/18:46/36);
      // he stays on the ground strip until the street's pavement rises to his level, then rides with it
      const sb=$('#walls').getBoundingClientRect().bottom;
      deck.style.transform=`translateY(${Math.round(smooth(clamp((innerHeight+60-sb)/60))*110)}%)`;
      const cx=lerp(D.x+D.w/2,wr.left+w/2,q),by=Math.min(D.by,wr.bottom)-hopY(now);
      const walking=now-moved<150,hop=now-hopAt<520,t=now-hopAt;
      const f=hop?(t<110?5:t>420?7:6):walking?1+(Math.abs(s/22)|0)%4:0;
      frame(small,small?(hop?(t<110?5:t>420?6:3):f):f);
      place(Math.min(innerWidth-wd,Math.max(0,cx-wd/2)),by-hh,wd,dir<0);
      clearTimeout(idleT);if(walking||hop)idleT=setTimeout(()=>requestAnimationFrame(render),hop?30:170);
      return;
    }
    if(ph==='run'||ph==='end'){
      // the street ends: he walks off to the right along the ground strip, then comes in from the right edge onto the contact ground and waves
      const p=ph==='end'?1:clamp((s-Z)/(R-Z)),a=.35,b=.5,w=72,hh=w*46/36,walking=now-moved<150;
      const sb=$('#walls').getBoundingClientRect().bottom;
      deck.style.transform=`translateY(${Math.round(Math.max(1-clamp((innerHeight-sb)/80),clamp((p-.25)/.1))*110)}%)`;
      fly.classList.remove('outl');
      if(p<a){
        const u=smooth(p/a);frame(false,walking?1+(Math.abs(s/22)|0)%4:0);
        place(lerp(spot.x,innerWidth+10,u),D.by-hh,w,false);
      }else if(p<b){fly.style.visibility='hidden'}
      else{
        const u=clamp((p-b)/(1-b)),e=smooth(u),tw=T.w,th=tw*46/36,landed=u>=1,t=Math.floor(now/220)%2;
        frame(false,landed?8+t:walking?1+(Math.abs(s/22)|0)%4:0);
        fly.classList.toggle('outl',tw>=200);
        const x=lerp(innerWidth+10,T.cx-tw/2,e);
        place(Math.min(innerWidth-tw,Math.max(0,x)),T.by-s-th,tw,!landed);
      }
      clearTimeout(idleT);if(p>=b&&(p>=1||walking))idleT=setTimeout(()=>requestAnimationFrame(render),p>=1?220:170);
      return;
    }
    // leaving the portrait for the dock: screen-space blend from the avatar's place
    const q=ph==='leave'?smooth(clamp((s-S-H)/(E-S-H))):1;
    const w0=B.w,w=q<1?lerp(w0,D.w,q):D.w,small=w<110,h=w*(small?23/18:46/36);
    let wr=q<1&&q>.25?(small?Math.max(18,Math.round(w/18)*18):Math.round(w/36)*36):w;
    // sideways first, into the margin left of the stat cards, then down: he never crosses them
    const cx=lerp(B.x+B.w/2,D.x+D.w/2,smooth(clamp(q/.45))),by=lerp(B.y+B.h-s,D.by,smooth(clamp((q-.15)/.85)))-(ph==='dock'?hopY(now):0);
    const hh=wr*(small?23/18:46/36),x=Math.round(Math.min(innerWidth-wr,Math.max(0,cx-wr/2))),y=Math.round(by-hh);
    const c=1-clamp(q/.3),fy=F.y-s,cut=v=>Math.round(Math.max(0,v)*c)+'px';
    // walking while the page moves (a step per ~28px scrolled), idle when it stops, hop when a stage starts
    const walking=now-moved<150,hop=ph==='dock'&&now-hopAt<520;
    const f=hop?(now-hopAt<110||now-hopAt>420?(now-hopAt<110?5:6):3):walking?1+(Math.abs(s/28)|0)%4:0;
    frame(small,small?f:q<.5?5:0);
    place(x,y,wr,ph==='dock'&&dir<0,c?`inset(${cut(fy-y)} ${cut(x+wr-F.x-F.w)} ${cut(y+hh-fy-F.h)} ${cut(F.x-x)})`:'');
    clearTimeout(idleT);if(walking||hop)idleT=setTimeout(()=>requestAnimationFrame(render),hop?30:170);
  }
  let raf=0;const on=()=>raf||(raf=requestAnimationFrame(()=>{raf=0;render()}));
  addEventListener('scroll',on,{passive:true});
  // stage starts: hop (only while docked)
  let ready=false;setTimeout(()=>ready=true,1500);
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(ready&&e.isIntersecting&&(phase==='dock'||phase==='street')){hopAt=performance.now();render()}}),{rootMargin:'0px 0px -55% 0px'});
  ['screens','marks','walls'].forEach(id=>{const el=document.getElementById(id);el&&io.observe(el.closest('.pin-spacer')||el)});
  // fonts, images and pins move things after first paint: measure again whenever the page height changes
  new ResizeObserver(measure).observe(document.body);
  document.documentElement.classList.add('jny');
  measure();
})();
