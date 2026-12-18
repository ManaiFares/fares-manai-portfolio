// ONE fixed character whose place, size and pose follow scroll between anchors.
// Now: hero -> About portrait. (Work, street and contact anchors come in later steps.)
(()=>{
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return; // static hero + portrait, as before
  const hero=document.querySelector('.hero .me .pixme'),face=hero&&document.querySelector('#about .face .pixme');
  if(!face)return;
  const frame={idle:0,crouch:5,air:6,land:7};
  const fly=document.createElement('span');fly.className='fly';fly.setAttribute('aria-hidden','true');document.body.append(fly);
  const sheet=new Image();sheet.src='game/hero.png';
  // page position through offsets, so the 24px reveal shift on the dialog does not count
  const rect=el=>{let x=0,y=0,n=el;for(;n;n=n.offsetParent){x+=n.offsetLeft+(n.offsetParent?n.offsetParent.clientLeft:0);y+=n.offsetTop+(n.offsetParent?n.offsetParent.clientTop:0)}return{x,y,w:el.offsetWidth,h:el.offsetHeight}};
  let A,B,F,S,phone,last=0,dir=1,landed=false,tok=0;
  const measure=()=>{
    hero.style.visibility=face.style.visibility='';
    A=rect(hero);B=rect(face);F=rect(face.parentNode);phone=innerWidth<=820;
    S=Math.max(200,F.y+F.h/2-innerHeight*.5); // landed when the portrait is mid-screen
    last=scrollY;render();
  };
  const lerp=(a,b,t)=>a+(b-a)*t, show=f=>fly.style.backgroundPositionX=f/9*100+'%';
  // the portrait: a coarse pixel mosaic over the face that sharpens in 3 hard steps, like the work images
  const dissolve=()=>{
    const t=++tok,box=face.parentNode,fr=box.getBoundingClientRect(),pr=face.getBoundingClientRect();
    const W=Math.round(fr.width),H=Math.round(fr.height),c=document.createElement('canvas');c.className='mz';c.setAttribute('aria-hidden','true');
    c.style.width=W+'px';c.style.height=H+'px';
    const off=document.createElement('canvas'),step=b=>{
      if(t!==tok)return c.remove();
      off.width=Math.max(1,Math.round(W/b));off.height=Math.max(1,Math.round(H/b));
      off.getContext('2d').drawImage(sheet,0,0,36,46,(pr.left-fr.left)/b,(pr.top-fr.top)/b,pr.width/b,pr.height/b);
      c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(off,0,0,W,H);
    };
    step(24);box.append(c);face.style.visibility='hidden';
    setTimeout(()=>{step(12);setTimeout(()=>{step(6);setTimeout(()=>{if(t===tok){c.remove();face.style.visibility=''}},100)},100)},100);
  };
  function render(){
    const s=scrollY,p=Math.min(1,Math.max(0,s/S));
    if(s!==last){dir=s>last?1:-1;last=s}
    hero.style.visibility=p>0?'hidden':'';
    if(p>=1){
      fly.style.visibility='hidden';
      if(!landed){landed=true;dissolve();dispatchEvent(new Event('journey:land'))}
      return;
    }
    if(landed){landed=false;tok++;face.style.visibility='hidden';face.parentNode.querySelector('.mz')?.remove()}
    face.style.visibility='hidden';
    if(p===0){fly.style.visibility='hidden';face.style.visibility='hidden';return}
    const e=p*p*(3-2*p),arc=phone?0:Math.min(120,innerHeight*.14);
    const k=Math.max(1,Math.round(lerp(A.w,B.w,e)/36)),w=k*36,h=w*46/36; // whole pixels per sprite pixel: stays crisp
    const cx=lerp(A.x+A.w/2,B.x+B.w/2,e),by=lerp(A.y+A.h,B.y+B.h,e)-s-arc*4*p*(1-p);
    const x=Math.round(Math.min(innerWidth-w,Math.max(0,cx-w/2))),y=Math.round(by-h);
    const mid=p>.08&&p<.92,toward=dir>0?B.x<A.x:A.x<B.x;
    // the portrait frame crops him (as it does when he is the avatar): ease that crop in so he never reaches the text beside it
    const c=Math.min(1,Math.max(0,(p-.7)/.3)),fy=F.y-s,cut=(v)=>Math.round(Math.max(0,v)*c)+'px';
    fly.style.clipPath=c?`inset(${cut(fy-y)} ${cut(x+w-F.x-F.w)} ${cut(y+h-fy-F.h)} ${cut(F.x-x)})`:'none';
    fly.style.width=w+'px';
    fly.style.transform=`translate3d(${x}px,${y}px,0)`+(mid&&toward?' scaleX(-1)':'');
    show(p<.08?frame.crouch:p<.92?(phone?frame.idle:frame.air):frame.land);
    fly.style.visibility='visible';
  }
  let raf=0;const on=()=>raf||(raf=requestAnimationFrame(()=>{raf=0;render()}));
  addEventListener('scroll',on,{passive:true});
  // fonts, images and pins move things after first paint: measure again whenever the page height changes
  new ResizeObserver(measure).observe(document.body);
  document.documentElement.classList.add('jny');
  measure();
})();
