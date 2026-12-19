// PLAYER 1 / OFF DUTY: a pixel cutscene between About and Work. It plays by itself after PRESS START (no scroll lock, no pin).
// Reduced motion: nothing moves or advances; previous/next show one scene at a time with its captions visible.
(()=>{
  const sec=document.getElementById('cutscene');if(!sec)return;
  const $$=(s,r=sec)=>[...r.querySelectorAll(s)];
  const anim=!matchMedia('(prefers-reduced-motion:reduce)').matches;
  const W=160,H=96,INK='#1a1c2c',clamp=(t,a=0,b=1)=>Math.min(b,Math.max(a,t));
  let phone=false,cur=-1,u=4;
  const alt=(x,s)=>Math.floor(x/(s*(phone?2:1)/100))&1; // flips every s% of a scene; slower on phones
  const rep=x=>clamp((x-.1)/.85)*8;
  const bar=(x,i)=>1+Math.round(14*Math.abs(Math.sin(x*90+i*2.3)*Math.cos(x*53+i*1.1)));
  // f: art frame from the scene's progress x (0..1), ov: overlays; typing windows come from plan()
  const S=[
    {f:x=>x<.1?alt(x,3):x<.52?2+alt(x,3):4+alt(x,3)},
    {f:x=>{const p=rep(x)%1;return p<.2?0:p<.4?1:p<.6?2:p<.8?1:0},ov:(s,x)=>{s.cnt.textContent=String(Math.min(8,Math.floor(rep(x)+.5))).padStart(2,'0')}},
    {f:x=>x<.15?0:x<.32?3:x<.62?1+alt(x,4):x<.8?0:4},
    {f:x=>(x<.35?0:x<.65?1:2)*2+alt(x,4),ov:(s,x)=>s.bars.forEach((b,i)=>b.style.setProperty('--h',bar(x,i)))},
    {f:x=>x<.45?alt(x,5):x<.75?2+alt(x,6):2},
    {f:x=>x<.14?0:x<.26?1:x<.34?2:x<.4?3:x<.46?4:5,ov:(s,x)=>s.phs.forEach(p=>photo(p,clamp((x-.46)/.34)))},
    {f:x=>(x<.35?0:2)+alt(x,5),ov:(s,x)=>s.phs.forEach((p,j)=>photo(p,clamp((x-.3-j*.16)/.26)))},
    {f:x=>Math.min(3,Math.floor(x*4)),ov:(s,x)=>s.go.classList.toggle('on',x>=.72)}
  ];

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
      phs:$$('.ph[data-src]',el).map(p=>{const cv=document.createElement('canvas');p.append(cv);const img=new Image();img.onload=()=>{o.key=null;render()};const o={cv,img,key:null,el:p};return o})};
    s.ctx=s.cv.getContext('2d');s.ctx.imageSmoothingEnabled=false;s.fin=s.f(1);s.img.onload=()=>render();
    el.style.setProperty('--tx',el.dataset.tx);
    return s;
  });
  scenes.forEach((s,i)=>s.prev=scenes[i-1]);
  // the art (about 125 KB) loads when the section is a few screens away
  const load=()=>scenes.forEach((s,i)=>{s.img.src='cut/s'+i+'.png';s.phs.forEach(p=>p.img.src=p.el.dataset.src)});
  new IntersectionObserver((e,io)=>{if(e.some(x=>x.isIntersecting)){load();io.disconnect()}},{rootMargin:'200% 0px'}).observe(sec);
  if(anim)scenes.forEach(s=>s.bubs.forEach(b=>{b.el.innerHTML='<span class="a"></span><span class="b"></span>';b.a=b.el.firstChild;b.rest=b.el.lastChild;b.rest.textContent=b.txt;b.n=0})); // untyped text stays in the box, transparent, so size and screen readers see the whole caption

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

  // ---- sound: Web Audio blips, no files. The context is made on the first tap; OFF by default, remembered for the session
  const snd={on:sessionStorage.getItem('cutSnd')==='1'};let ctx=null;
  const audio=()=>{if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(C)ctx=new C()}if(ctx&&ctx.state==='suspended')ctx.resume();return ctx};
  function beep(f,d,v,type,at){
    if(!ctx||!snd.on)return;
    const o=ctx.createOscillator(),g=ctx.createGain(),t0=ctx.currentTime+(at||0);
    o.type=type||'square';o.frequency.setValueAtTime(f,t0);
    g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+.005);g.gain.exponentialRampToValueAtTime(.0001,t0+d);
    o.connect(g);g.connect(ctx.destination);o.start(t0);o.stop(t0+d+.02);
  }
  const blip=()=>beep(300+Math.floor(Math.random()*6)*35,.045,.022);
  const boop=fin=>fin?[523,659,784].forEach((f,k)=>beep(f,.13,.035,'triangle',k*.09)):(beep(196,.09,.045,'triangle'),beep(294,.1,.035,'triangle',.07));
  // voice hook: audio/scene-N.mp3 (when it exists and sound is on) plays instead of the blips and sets the pace of the typing
  const probe=()=>scenes.forEach((s,i)=>{if(s.voice!==undefined)return;s.voice=null;const a=new Audio('audio/scene-'+i+'.mp3');a.preload='metadata';a.onloadedmetadata=()=>{s.voice=a}});

  // ---- timing: each scene is as long as its captions need (typing, a short read, a pause); a voice file sets the pace instead
  const LEAD=1.1,GAP=1,HOLD=1.4,CPS=45,DT=1;
  function plan(s){
    const v=snd.on&&s.voice?s.voice.duration:0,tot=s.bubs.reduce((a,b)=>a+b.len,0);let c=s.lead=s.i===7?.5:LEAD;const w=[];
    s.bubs.forEach(b=>{const d=v?v*b.len/tot:b.len/CPS;w.push([c,c+d]);c+=d+(v?0:GAP)});
    s.dur=Math.max(s.i===7?0:6,c-(v?0:GAP)+HOLD);s.t=w.map(a=>[a[0]/s.dur,a[1]/s.dur]);s.t0=w[0][1];
  }
  scenes.forEach(plan);

  // ---- typing: a bubble shows while the clock is inside its window, then waits for the next one
  function type(s,x){
    let vis=-1;s.t.forEach((w,k)=>{if(x>=w[0])vis=k});
    s.bubs.forEach((b,k)=>{
      const on=k===vis,n=k<vis?b.len:Math.round(b.len*clamp((x-s.t[k][0])/(s.t[k][1]-s.t[k][0])));
      b.el.classList.toggle('on',on);b.el.classList.toggle('ty',on&&n<b.len);
      if(b.n!==n){if(n>b.n&&n%3===0&&b.txt[n-1]!==' '&&running()&&!s.vp)blip();b.n=n;b.a.textContent=b.txt.slice(0,n);b.rest.textContent=b.txt.slice(n)}
    });
  }

  // ---- state: idx is the scene (7 = the closing screen), t the seconds into it
  let idx=0,t=0,started=!anim,userPaused=false,inView=false,ended=false,raf=0,last=0;
  const $=s=>sec.querySelector(s),btn={};
  let quiz=false;
  const running=()=>anim&&started&&!userPaused&&!quiz&&inView&&!document.hidden&&!ended;
  function render(){
    const s=scenes[idx],x=anim?clamp(t/s.dur):1,p=!anim?1:idx?clamp(t/DT):clamp(.4+.6*t/DT); // the first scene opens already part-dissolved, so the stage is never an empty box
    if(cur!==idx){
      scenes.forEach((q,j)=>q.el.classList.toggle('on',j===idx));
      $('#cut-no').textContent=Math.min(idx+1,7)+'/7';$('#cut-nm').textContent=s.name;cur=idx;
      pips.forEach((b,j)=>j===Math.min(idx,6)?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
      pips.forEach((b,j)=>b.classList.toggle('done',idx===7||j<idx));
    }
    paint(s,s.f(x),p);
    s.el.classList.toggle('mix',p<1);
    if(p>=1&&s.ov)s.ov(s,x);
    if(anim)type(s,p<1?-1:x);
  }
  function go(i){
    idx=clamp(i,0,7);const s=scenes[idx];plan(s);
    scenes.forEach(q=>{q.vp=0;if(q.voice)q.voice.pause()});
    ended=false;t=anim&&userPaused?s.t0*s.dur:0; // jumping while paused shows the first caption, not a half-dissolved frame
    boop(idx===7);render();sync();
  }
  function tick(now){
    raf=0;if(!running())return;
    t+=Math.min(.1,(now-last)/1000);last=now;
    const s=scenes[idx];
    if(snd.on&&s.voice&&!s.vp&&t>=s.lead){s.vp=1;s.voice.currentTime=0;s.voice.play().catch(()=>{})}
    if(t>=s.dur){if(idx<7){go(idx+1);return}ended=true;t=s.dur;sync()}
    render();if(running())raf=requestAnimationFrame(tick);
  }
  function sync(){ // call after anything that changes whether the clock runs
    const r=running(),s=scenes[idx];
    sec.classList.toggle('done',ended||quiz);
    if(r&&!raf){last=performance.now();raf=requestAnimationFrame(tick)}
    if(s.voice&&s.vp){if(r&&!s.voice.ended)s.voice.play().catch(()=>{});else s.voice.pause()}
    if(btn.play){const pl=!started||ended||userPaused;btn.play.setAttribute('aria-label',ended?'Replay':pl?'Play':'Pause');btn.play.dataset.ic=pl?'play':'pause'}
    [btn.play,btn.prev,btn.next,...pips].forEach(b=>b&&(b.disabled=!started));
    btn.prev.disabled=!started||idx===0;btn.next.disabled=!started||idx===7;
  }
  function start(){
    if(started)return;started=true;if(snd.on)audio();
    $('.cut-start').hidden=true;go(0);btn.play.focus({preventScroll:true});
  }
  function toggle(){if(!started)return start();if(ended){userPaused=false;go(0);return}userPaused=!userPaused;sync()}
  function setSound(on){
    snd.on=on;sessionStorage.setItem('cutSnd',on?'1':'0');btn.snd.setAttribute('aria-pressed',on);btn.snd.dataset.ic=on?'on':'off';
    if(on){audio();probe();beep(392,.07,.04,'triangle')}else scenes.forEach(q=>q.voice&&q.voice.pause());
  }

  // ---- controls
  const pips=scenes.slice(0,7).map((s,j)=>{const b=document.createElement('button');b.type='button';b.className='pip';b.setAttribute('aria-label','Scene '+(j+1)+': '+s.name);b.onclick=()=>go(j);return b});
  $('.pips').append(...pips);
  Object.assign(btn,{play:$('.c-play'),prev:$('.c-prev'),next:$('.c-next'),snd:$('.c-snd')});
  btn.play.onclick=toggle;btn.prev.onclick=()=>go(idx-1);btn.next.onclick=()=>go(idx+1);btn.snd.onclick=()=>setSound(!snd.on);
  $('.cut-start button').onclick=start;
  btn.snd.setAttribute('aria-pressed',snd.on);btn.snd.dataset.ic=snd.on?'on':'off'; // the remembered state; the audio context itself waits for a tap
  addEventListener('keydown',e=>{
    if(quiz||!inView||e.altKey||e.ctrlKey||e.metaKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
    const onCtl=/^(BUTTON|A)$/.test(e.target.tagName);
    if(e.key==='Escape'){$('.skip').click()}
    else if(e.key==='ArrowRight'&&started&&idx<7)go(idx+1);
    else if(e.key==='ArrowLeft'&&started&&idx>0)go(idx-1);
    else if(e.key===' '&&!onCtl&&anim){e.preventDefault();toggle()}
    else return;
    if(e.key!==' '&&e.key!=='Escape')e.preventDefault();
  });
  // the quiz (js/quiz.js) borrows the scenes as backdrops: the story clock stops and the captions hide
  window.cutQuiz={
    enter(i){quiz=true;sec.classList.add('quiz');started=true;$('.cut-start').hidden=true;userPaused=true;go(i)},
    show(i){go(i)},
    exit(i){quiz=false;sec.classList.remove('quiz');userPaused=false;go(i);ended=false;sync()}
  };
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(e=>{inView=e[0].intersectionRatio>=.35;sync()},{threshold:[0,.35,1]}).observe(sec);
  // the docked character and his ground sit out the stage
  new IntersectionObserver(e=>document.documentElement.classList.toggle('cuton',e[0].isIntersecting),{rootMargin:'-10% 0px'}).observe(sec);

  // ---- size: one art pixel = an integer number of screen pixels, as large as the tallest scene allows
  // does a scene's art plus caption box (and the closing button) fit the stage?
  const fits=s=>{
    const set=s.el.firstElementChild.offsetHeight+24,cap=s.el.lastElementChild.offsetHeight,h=s.el.clientHeight;
    return matchMedia('(max-height:480px) and (orientation:landscape)').matches?set<=h&&cap<=h&&s.el.scrollWidth<=s.el.clientWidth+1:set+cap+20<=h;
  };
  function fit(){
    phone=isPhone();
    const cs=getComputedStyle(sec),aw=sec.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
    // phones crop the scenery on both sides (the art keeps its subjects in the middle) so the pixels can be bigger
    const cxFor=k=>phone?Math.max(0,Math.ceil((160-Math.floor(aw/k))/2)):0;
    let k=clamp(Math.floor(aw/(phone?112:160)),2,16);
    sec.style.setProperty('--bh','0px');
    for(;;k--){
      sec.style.setProperty('--cx',cxFor(k));sec.style.setProperty('--u',k+'px');
      if(k<=2||scenes.every(fits))break;
    }
    u=k;
    // every scene gets the tallest caption box, so the art sits at the same place in all of them
    if(!matchMedia('(max-height:480px) and (orientation:landscape)').matches)sec.style.setProperty('--bh',Math.max(...scenes.map(s=>s.el.querySelector('.bubs').offsetHeight))+'px');
    scenes.forEach(s=>{s.key=null;s.phs.forEach(p=>{p.cv.width=Math.max(1,p.el.offsetWidth);p.cv.height=Math.max(1,p.el.offsetHeight);p.key=null})});
    render();
  }

  sec.classList.add('live');sec.classList.toggle('rm',!anim);
  fit();sync();
  let w0=innerWidth,h0=innerHeight;
  addEventListener('resize',()=>{if(innerWidth===w0&&Math.abs(innerHeight-h0)<150)return;w0=innerWidth;h0=innerHeight;fit()}); // a phone's toolbar must not re-fit mid-scroll
  document.fonts.ready.then(fit);
})();
