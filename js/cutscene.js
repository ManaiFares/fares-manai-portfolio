// PLAYER 1 / OFF DUTY: a pinned pixel cutscene between About and Work.
// Scroll progress alone picks the scene, its art frame, the typed text, the photo reveal and the pixel dissolve, so it plays backwards too.
// Reduced motion (or no GSAP): no pin, seven still scenes with every caption visible.
(()=>{
  const sec=document.getElementById('cutscene');if(!sec)return;
  const $$=(s,r=sec)=>[...r.querySelectorAll(s)];
  const live=!matchMedia('(prefers-reduced-motion:reduce)').matches&&!!window.gsap&&!!window.ScrollTrigger;
  const W=160,H=96,D=.12,SCREENS=7,INK='#1a1c2c',clamp=(t,a=0,b=1)=>Math.min(b,Math.max(a,t));
  let phone=false,P=0,cur=-1,u=4,vh=innerHeight; // vh: innerHeight can jump while ScrollTrigger refreshes on a phone, so the pin length uses the value from the last real resize
  const alt=(x,s)=>Math.floor(x/(s*(phone?2:1)/100))&1; // flips every s% of a scene; slower on phones
  const rep=x=>clamp((x-.1)/.85)*8;
  const bar=(x,i)=>1+Math.round(14*Math.abs(Math.sin(x*90+i*2.3)*Math.cos(x*53+i*1.1)));
  // w: screens of scroll, t: typing windows per bubble, f: art frame, ov: overlays
  const S=[
    {w:1.15,t:[[.12,.4],[.52,.8]],f:x=>x<.1?alt(x,3):x<.52?2+alt(x,3):4+alt(x,3)},
    {w:.8,t:[[.12,.55]],f:x=>{const p=rep(x)%1;return p<.2?0:p<.4?1:p<.6?2:p<.8?1:0},ov:(s,x)=>{s.cnt.textContent=String(Math.min(8,Math.floor(rep(x)+.5))).padStart(2,'0')}},
    {w:.95,t:[[.12,.4],[.5,.78]],f:x=>x<.15?0:x<.32?3:x<.62?1+alt(x,4):x<.8?0:4},
    {w:1,t:[[.12,.42],[.52,.82]],f:x=>(x<.35?0:x<.65?1:2)*2+alt(x,4),ov:(s,x)=>s.bars.forEach((b,i)=>b.style.setProperty('--h',bar(x,i)))},
    {w:.8,t:[[.12,.55]],f:x=>x<.45?alt(x,5):x<.75?2+alt(x,6):2},
    {w:.85,t:[[.12,.55]],f:x=>x<.14?0:x<.26?1:x<.34?2:x<.4?3:x<.46?4:5,ov:(s,x)=>s.phs.forEach(p=>photo(p,clamp((x-.46)/.34)))},
    {w:.95,t:[[.12,.4],[.52,.8]],f:x=>(x<.35?0:2)+alt(x,5),ov:(s,x)=>s.phs.forEach((p,j)=>photo(p,clamp((x-.3-j*.16)/.26)))},
    {w:.5,t:[[.05,.5]],f:x=>Math.min(3,Math.floor(x*4)),ov:(s,x)=>s.go.classList.toggle('on',x>=.4)}
  ];
  const sum=S.reduce((a,s)=>a+s.w,0),cum=[0];S.forEach(s=>cum.push(cum[cum.length-1]+s.w/sum));

  // ---- photos in pixel frames: a mosaic that sharpens in hard steps, like the work images
  const tmp=document.createElement('canvas');
  function photo(p,r){
    if(!p.img||!p.img.naturalWidth)return;
    const key=r<=0?-1:r>=1?9:Math.floor(r*4);if(p.key===key)return;p.key=key;
    const cv=p.cv,g=cv.getContext('2d'),w=cv.width,h=cv.height;
    if(key<0){g.fillStyle='#222638';g.fillRect(0,0,w,h);return}
    const sw=p.img.naturalWidth,sh=p.img.naturalHeight,k=Math.max(w/sw,h/sh),cw=w/k,ch=h/k,cx=(sw-cw)/2,cy=(sh-ch)/2; // cover crop
    if(key===9){g.imageSmoothingEnabled=true;g.drawImage(p.img,cx,cy,cw,ch,0,0,w,h);return}
    const b=[4,2,1,.5][key]*u,tw=Math.max(1,Math.round(w/b)),th=Math.max(1,Math.round(h/b));
    tmp.width=tw;tmp.height=th;tmp.getContext('2d').drawImage(p.img,cx,cy,cw,ch,0,0,tw,th);
    g.imageSmoothingEnabled=false;g.drawImage(tmp,0,0,tw,th,0,0,w,h);
  }

  // ---- scenes
  const scenes=$$('.sc').map((el,i)=>{
    const s={el,i,...S[i],name:el.dataset.name,cv:el.querySelector('canvas'),img:new Image(),
      bubs:$$('.bub',el).map(b=>({el:b,txt:b.textContent,len:b.textContent.length,n:-1})),
      cnt:el.querySelector('.cnt b'),bars:$$('.eq i',el),go:el.querySelector('.go'),
      phs:$$('.ph[data-src]',el).map(p=>{const cv=document.createElement('canvas');p.append(cv);const img=new Image();img.onload=()=>{o.key=null;draw()};const o={cv,img,key:null,el:p};return o})};
    s.ctx=s.cv.getContext('2d');s.ctx.imageSmoothingEnabled=false;s.fin=s.f(1);s.img.onload=()=>draw();
    el.style.setProperty('--tx',el.dataset.tx);
    return s;
  });
  scenes.forEach((s,i)=>s.prev=scenes[i-1]);
  // the art (about 125 KB) loads when the section is a few screens away
  const load=()=>scenes.forEach((s,i)=>{s.img.src='cut/s'+i+'.png';s.phs.forEach(p=>p.img.src=p.el.dataset.src)});
  new IntersectionObserver((e,io)=>{if(e.some(x=>x.isIntersecting)){load();io.disconnect()}},{rootMargin:'200% 0px'}).observe(sec);
  if(live)scenes.forEach(s=>s.bubs.forEach(b=>{b.el.innerHTML='<span class="a"></span><span class="b"></span>';b.a=b.el.firstChild;b.rest=b.el.lastChild;b.rest.textContent=b.txt;b.n=0})); // untyped text stays in the box, transparent, so size and screen readers see the whole caption

  // ---- the dissolve between scenes: blocks of the new scene replace the old one, lower rows first (same rule as the section bands)
  const thresholds=bs=>{const cols=W/bs,rows=H/bs;return Array.from({length:cols*rows},(_,i)=>(1-((i/cols|0)+.5)/rows)*.65+Math.random()*.35*.99+.005)};
  function paint(s,f,p){
    if(!s.img.complete||!s.img.naturalWidth)return;
    const bs=phone?8:4,key=f+'|'+(p>=1?9:Math.round(p*24))+'|'+bs;if(s.key===key)return;s.key=key;
    const g=s.ctx;
    if(p>=1){g.drawImage(s.img,f*W,0,W,H,0,0,W,H);return}
    if(s.bs!==bs){s.bs=bs;s.thr=thresholds(bs)}
    const pv=s.prev;
    if(pv&&pv.img.naturalWidth)g.drawImage(pv.img,pv.fin*W,0,W,H,0,0,W,H);else{g.fillStyle=INK;g.fillRect(0,0,W,H)}
    const cols=W/bs;
    s.thr.forEach((t,j)=>{if(t<=p){const x=j%cols*bs,y=(j/cols|0)*bs;g.drawImage(s.img,f*W+x,y,bs,bs,x,y,bs,bs)}});
  }

  // ---- typing: a bubble shows while the scroll is inside its window, then waits for the next one
  function type(s,x){
    let vis=-1;s.t.forEach((w,k)=>{if(x>=w[0])vis=k});
    s.bubs.forEach((b,k)=>{
      const on=k===vis,n=k<vis?b.len:Math.round(b.len*clamp((x-s.t[k][0])/(s.t[k][1]-s.t[k][0])));
      b.el.classList.toggle('on',on);b.el.classList.toggle('ty',on&&n<b.len);
      if(b.n!==n){b.n=n;b.a.textContent=b.txt.slice(0,n);b.rest.textContent=b.txt.slice(n)}
    });
  }

  function draw(){
    if(!live){scenes.forEach(s=>{paint(s,s.fin,1);if(s.ov)s.ov(s,1)});return}
    let i=0;while(i<S.length-1&&P>=cum[i+1])i++;
    const s=scenes[i],x=clamp((P-cum[i])/(cum[i+1]-cum[i])),p=i?clamp(x/D):clamp(.4+.6*x/D); // the first scene opens already part-dissolved, so the stage is never an empty box;
    if(cur!==i){
      scenes.forEach((t,j)=>t.el.classList.toggle('on',j===i));
      sec.querySelector('#cut-no').textContent=Math.min(i+1,7)+'/7';sec.querySelector('#cut-nm').textContent=s.name;cur=i;
    }
    paint(s,s.f(x),p);
    s.el.classList.toggle('mix',p<1);
    if(p>=1&&s.ov)s.ov(s,x);
    type(s,p<1?-1:x);
  }

  // ---- size: one art pixel = an integer number of screen pixels, as large as the tallest scene allows
  // does a scene's art plus caption box (and the closing button) fit the stage?
  const fits=s=>{
    const set=s.el.firstElementChild.offsetHeight+24,cap=s.el.lastElementChild.offsetHeight,h=s.el.clientHeight;
    return matchMedia('(max-height:480px) and (orientation:landscape)').matches?set<=h&&cap<=h&&s.el.scrollWidth<=s.el.clientWidth+1:set+cap+20<=h;
  };
  function fit(){
    phone=isPhone();vh=innerHeight;
    const cs=getComputedStyle(sec),aw=sec.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
    // phones crop the scenery on both sides (the art keeps its subjects in the middle) so the pixels can be bigger
    const cxFor=k=>phone?Math.max(0,Math.ceil((160-Math.floor(aw/k))/2)):0;
    let k=clamp(Math.floor(aw/(phone?112:160)),2,live?16:8);
    sec.style.setProperty('--bh','0px');
    for(;;k--){
      sec.style.setProperty('--cx',cxFor(k));sec.style.setProperty('--u',k+'px');
      if(!live||k<=2||scenes.every(fits))break;
    }
    u=k;
    // every scene gets the tallest caption box, so the art sits at the same place in all of them
    if(live&&!matchMedia('(max-height:480px) and (orientation:landscape)').matches)sec.style.setProperty('--bh',Math.max(...scenes.map(s=>s.el.querySelector('.bubs').offsetHeight))+'px');
    scenes.forEach(s=>{s.key=null;s.phs.forEach(p=>{p.cv.width=Math.max(1,p.el.offsetWidth);p.cv.height=Math.max(1,p.el.offsetHeight);p.key=null})});
    draw();
  }

  let st;
  if(live){
    gsap.registerPlugin(ScrollTrigger);
    sec.classList.add('live');
    fit();
    st=ScrollTrigger.create({trigger:sec,start:'top top',end:()=>'+='+Math.round(vh*SCREENS),pin:true,anticipatePin:1,refreshPriority:2,invalidateOnRefresh:true,
      onUpdate:t=>{P=t.progress;draw()},onRefresh:t=>{P=t.progress;draw()}});
    // the docked character and his ground sit out the stage
    ScrollTrigger.create({start:()=>st.start-vh*.9,end:()=>st.end+vh*.05,onToggle:t=>document.documentElement.classList.toggle('cuton',t.isActive)});
    // keyboard: Tab onto the closing button jumps to the end of the cutscene, where it is visible
    sec.querySelector('.go').addEventListener('focus',()=>{if(P<.99)(window.lenis?lenis.scrollTo(st.end,{immediate:true,force:true}):scrollTo({top:st.end,behavior:'instant'}))});
  }else fit();
  let w0=innerWidth,h0=innerHeight;
  addEventListener('resize',()=>{if(innerWidth===w0&&Math.abs(innerHeight-h0)<150)return;w0=innerWidth;h0=innerHeight;fit()}); // a phone's toolbar must not re-fit mid-scroll
  document.fonts.ready.then(fit);
})();
