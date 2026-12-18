// WORLD 1 · SELECT STAGE: project counts, explored stars (this session only), the walking character and the larger preview.
(()=>{
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const world=$('#world'),map=$('#map');if(!world)return;
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const nodes=$$('.node',world),pads=$$('.pad',world),trail=$('.trail',world),walker=$('.mapw',world);
  const root=document.documentElement.classList,lerp=(a,b,t)=>a+(b-a)*t,clamp=t=>Math.min(1,Math.max(0,t));

  // real project counts, read from the stages themselves
  const counts=nodes.map(n=>document.querySelectorAll(`#${n.dataset.sec} .card`).length);
  $$('.cnt',world).forEach((el,i)=>el.textContent=counts[i]+' PROJECTS');

  // explored: a stage counts once you click it or scroll to it. sessionStorage only.
  const key='worldExplored';let seen=[];try{seen=JSON.parse(sessionStorage.getItem(key)||'[]')}catch(e){}
  const prog=$('#prog'),paint=()=>{
    pads.forEach((p,i)=>p.classList.toggle('seen',seen.includes(i)));
    prog.textContent=seen.length+'/3 EXPLORED';
  };
  const visit=i=>{if(seen.includes(i))return;seen.push(i);try{sessionStorage.setItem(key,JSON.stringify(seen))}catch(e){}paint()};
  nodes.forEach((n,i)=>n.addEventListener('click',()=>visit(i)));
  const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)visit(nodes.findIndex(n=>n.dataset.sec===e.target.dataset.sid))}),{threshold:.35});
  nodes.forEach(n=>{const el=document.getElementById(n.dataset.sec);if(el){el.dataset.sid=n.dataset.sec;so.observe(el.closest('.pin-spacer')||el)}});
  paint();

  // entrance: the nodes pop in one after another when the map comes into view
  new IntersectionObserver(([e],o)=>{if(e.isIntersecting){world.classList.add('in');o.disconnect()}},{threshold:.2}).observe(world);

  // the preview: shows the hovered or focused stage, and its images change with a pixel dissolve
  const pv=$('#preview'),pimg=$('img',pv),cv=$('canvas',pv),lv=$('.lv',pv),h3=$('h3',pv),pc=$('.cnt',pv);
  let cur=0,idx=0,imgs=nodes.map(n=>n.dataset.imgs.split('|')),timer=0,wait=0;
  const dissolve=src=>{
    const t=++wait,im=new Image();im.src=src;
    im.decode().catch(()=>{}).then(()=>{
      if(t!==wait)return;
      if(!im.naturalWidth){pimg.src=src;return} // failed to load: show it plainly, skip the mosaic
      const W=cv.width=Math.round(cv.clientWidth)||640,H=cv.height=Math.round(cv.clientHeight)||360,g=cv.getContext('2d'),off=document.createElement('canvas');
      const fit=(b)=>{ // the image "contain"ed, drawn small then scaled up without smoothing
        off.width=Math.max(1,Math.round(W/b));off.height=Math.max(1,Math.round(H/b));const o=off.getContext('2d');
        const k=Math.min(off.width/im.naturalWidth,off.height/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;
        o.fillStyle='#1a1c2c';o.fillRect(0,0,off.width,off.height);o.drawImage(im,(off.width-w)/2,(off.height-h)/2,w,h);
        g.imageSmoothingEnabled=false;g.clearRect(0,0,W,H);g.drawImage(off,0,0,W,H);
      };
      fit(40);pimg.src=src;
      setTimeout(()=>{if(t===wait){fit(20);setTimeout(()=>{if(t===wait){fit(10);setTimeout(()=>{if(t===wait)g.clearRect(0,0,W,H)},110)}},110)}},110);
    });
  };
  const show=(i,j,first)=>{
    cur=i;idx=j;const n=nodes[i];
    lv.textContent=$('.lv',n).textContent;h3.textContent=$('h3',n).textContent;pc.textContent=counts[i]+' PROJECTS';
    still||first?pimg.src=imgs[i][j]:dissolve(imgs[i][j]);
  };
  const cycle=()=>{clearInterval(timer);if(still)return;timer=setInterval(()=>{if(!document.hidden&&pv.offsetParent)show(cur,(idx+1)%imgs[cur].length)},2600)};
  show(0,0,true);cycle();
  let hover=null;
  nodes.forEach((n,i)=>{
    const on=()=>{hover=i;if(cur!==i)show(i,0);cycle()},off=()=>{if(hover===i)hover=null};
    n.addEventListener('mouseenter',on);n.addEventListener('focus',on);n.addEventListener('mouseleave',off);n.addEventListener('blur',off);
  });

  // the path and the character: he stands on a pad and walks along the path to the next one
  let P=[],vertical=false,t=0,face=1,frame=0,ft=0,last=performance.now(),live=false;
  const off=(el)=>{let x=0,y=0;for(;el&&el!==world;el=el.offsetParent){x+=el.offsetLeft;y+=el.offsetTop}return{x,y}};
  const measure=()=>{
    vertical=matchMedia('(max-width:820px)').matches;
    P=pads.map(p=>{const o=off(p);return{x:o.x+p.offsetWidth/2,top:o.y,mid:o.y+p.offsetHeight/2}});
    const a=P[0],z=P[2];
    trail.classList.toggle('v',vertical);
    if(vertical){trail.style.cssText=`left:${a.x-2}px;top:${a.mid}px;width:4px;height:${z.mid-a.mid}px`}
    else trail.style.cssText=`left:${a.x}px;top:${a.mid-2}px;width:${z.x-a.x}px;height:4px`;
    draw();
  };
  const pos=u=>{u=2*clamp(u/2);const i=Math.min(1,Math.floor(u)),f=u-i,a=P[i],b=P[i+1];return{x:lerp(a.x,b.x,f),y:lerp(a.top,b.top,f)}};
  // scroll decides where he is when nothing is hovered. Wide: he lands on 1-1, walks out to 1-3 and back to 1-1 as the path crosses the screen. Phones: he follows the scroll down the path.
  const scrollT=()=>{
    const vh=innerHeight;
    if(vertical){
      const y=vh*.6,top=i=>pads[i].getBoundingClientRect().top;let u=0;
      for(let i=0;i<2;i++){const a=top(i),b=top(i+1);if(y>=b)u=i+1;else{if(y>a)u=i+(y-a)/(b-a);break}}
      return u;
    }
    const w=clamp((vh*.73-pads[0].getBoundingClientRect().top)/(vh*.73-230));
    return 2*(1-Math.abs(2*w-1));
  };
  function draw(){
    if(!P.length)return;const p=pos(t);
    walker.style.transform=`translate3d(${Math.round(p.x-18)}px,${Math.round(p.y-46)}px,0)`+(face<0?' scaleX(-1)':'');
    walker.style.backgroundPositionX=frame/6*100+'%';
  }
  function loop(now){
    if(!live)return;
    const dt=Math.min(.1,(now-last)/1000);last=now;
    const want=hover!==null?hover:scrollT();
    if(root.contains('jny')&&!root.contains('mapon'))t=want; // while the flying character has him, the walker waits on the node it will be on
    const d2=want-t,step=Math.min(Math.abs(d2),dt*2.2);
    if(Math.abs(d2)>.002){
      const before=pos(t).x;t+=Math.sign(d2)*step;const dx=pos(t).x-before;
      if(!vertical&&Math.abs(dx)>.01)face=dx>0?1:-1;
      ft+=dt;frame=1+(ft*9|0)%4;
    }else frame=0;
    draw();requestAnimationFrame(loop);
  }
  if(still){measure();t=0;draw()}
  else{
    new IntersectionObserver(([e])=>{live=e.isIntersecting;if(live){last=performance.now();requestAnimationFrame(loop)}}).observe(world);
    measure();t=scrollT();
  }
  // the preview pushes in as it rises: that is the zoom into the stage. It always shows 1-1 then, the stage that comes next.
  const pvEl=$('#preview');
  const push=()=>{
    if(still||vertical||!pvEl)return;
    const z=clamp((innerHeight*.85-pvEl.getBoundingClientRect().top)/(innerHeight*.7));
    pvEl.style.transform=z?`scale(${(1+Math.round(z*6)*.05).toFixed(2)})`:'';
    if(z>0&&hover===null&&cur!==0)show(0);
  };
  let pr=0;addEventListener('scroll',()=>pr||(pr=requestAnimationFrame(()=>{pr=0;push()})),{passive:true});push();
  let w0=innerWidth;new ResizeObserver(()=>{measure()}).observe(world);
})();
