// STAGE 1-1 case view, VOS only for now: info, page tabs, a layer stack that flattens into the page, and a guide
(()=>{
  const card=document.querySelector('#screens .card[data-case=vos]');
  if(!card||!window.HTMLDialogElement)return;
  const INFO={Role:'UI/UX Designer',Tools:'Figma',Goal:'A platform connecting Tunisian talent with opportunities in the international market.'};
  const SECTIONS=[
    {name:'Nav',note:'Clear paths to opportunities, contact and sign-up.'},
    {name:'Hero',note:'A globe and tech icons show local developers connecting worldwide.'},
    {name:'Cards',note:'Quick access to the local team and client support.'},
    {name:'Join',note:'Vision, mission and role cards lead visitors to sign up.'},
    {name:'Footer',note:'Closes the page with the key links.'},
  ];
  const PAGES=[['Home'],['Sign up','signup',2200,1564],['Sign in','signin',2200,1564],['Offers','offers',2200,1564],['Job detail','job',1508,1678]];
  const img=(n,w,h,alt,cls='')=>`<img class="${cls}" src="work/vos/${n}.webp" width="${w}" height="${h}" alt="${alt}">`;
  const layer=(i,n,w,h,alt,cls='')=>img(n,w,h,alt,'layer '+cls).replace('<img',`<img data-i="${i}" style="--i:${[0,.08,.16,.4,.56][i]}"`);
  const home=`<div class="screen">${layer(1,'cards',2200,1564,'','over c')}${layer(0,'nav',2200,1564,'VOS navigation bar','over n')}${layer(2,'hero',2200,1564,'VOS home hero: a glowing globe and the headline Connectez-vous aux meilleurs développeurs')}</div>
    ${layer(3,'join',2200,2415,'VOS vision, mission and the four roles that can join')}${layer(4,'footer',2200,171,'VOS footer links')}
    <div class="notes">${SECTIONS.map(s=>`<p><b>${s.name}</b> ${s.note}</p>`).join('')}</div>`;

  const dlg=document.createElement('dialog');
  dlg.className='pv case';dlg.setAttribute('aria-labelledby','case-title');dlg.setAttribute('data-lenis-prevent','');
  dlg.innerHTML=`<header><h2 id="case-title">VOS</h2>
      <nav aria-label="VOS pages">${PAGES.map((p,i)=>`<button type="button" data-p="${i}">${p[0]}</button>`).join('')}</nav>
      <button type="button" class="btn next">Next project ▶</button><button type="button" class="btn x" aria-label="Close">X</button></header>
    <dl>${Object.entries(INFO).map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <div class="body"><div class="page"></div>
      <aside aria-live="polite"><p></p><span class="pixme act" aria-hidden="true"></span></aside></div>
    <canvas aria-hidden="true"></canvas>`;
  document.body.append(dlg);
  const $=s=>dlg.querySelector(s),page=$('.page'),say=$('aside p'),cv=$('canvas'),tabs=[...dlg.querySelectorAll('nav button')];
  let opener,byKey,rich,current=0,busy=false;

  // the stack flattens over the first FLAT px of scroll, then the flat page scrolls as usual
  const FLAT=520;
  let said=-1;
  const update=()=>{
    if(!rich||current)return;
    const y=dlg.scrollTop,f=Math.min(1,y/FLAT);
    page.style.setProperty('--f',f);page.style.setProperty('--hold',Math.min(y,FLAT)+'px');
    page.classList.toggle('flat',f===1);
    const mid=innerHeight*.6,top=s=>$(`[data-i="${s}"]`).getBoundingClientRect().top;
    const i=f<1?Math.floor(f*3):top(4)<innerHeight-40?4:top(3)<mid?3:2;
    if(i===said)return;said=i;
    say.innerHTML=`<b>${SECTIONS[i].name}</b> ${SECTIONS[i].note}`;
    dlg.querySelectorAll('.layer').forEach(l=>l.classList.toggle('on',+l.dataset.i===i));
  };
  const show=i=>{
    current=i;said=-1;
    const [label,file,w,h]=PAGES[i];
    page.className='page'+(i?' single':'');page.removeAttribute('style');
    page.innerHTML=i?img(file,w,h,'VOS '+label.toLowerCase()+' screen'):home;
    if(i&&w<2200)page.style.maxWidth=w/2+'px';
    dlg.classList.toggle('guided',rich&&!i);
    tabs.forEach((t,k)=>t.setAttribute('aria-current',k===i));
    dlg.scrollTop=0;
    // measure the layers once they have a size
    if(!i)requestAnimationFrame(()=>{
      page.querySelectorAll('.layer').forEach(l=>l.style.setProperty('--top',(l.closest('.screen')?.offsetTop??l.offsetTop)+'px'));
      page.style.setProperty('--w',page.clientWidth+'px');update();
    });
  };

  // pixel blocks cover or uncover the view while it zooms out of, or back into, the arcade screen
  const zoom=(opening,done)=>{
    const W=dlg.clientWidth,H=dlg.clientHeight,m=card.querySelector('.m').getBoundingClientRect(),STEPS=6;
    const small={transform:`translate(${m.left+m.width/2-innerWidth/2}px,${m.top+m.height/2-innerHeight/2}px) scale(${m.width/innerWidth},${m.height/innerHeight})`};
    cv.width=Math.ceil(W/32);cv.height=Math.ceil(H/32);
    Object.assign(cv.style,{display:'block',top:dlg.scrollTop+'px',width:W+'px',height:H+'px'});
    const order=Array.from({length:cv.width*cv.height},Math.random),g=cv.getContext('2d');
    const draw=level=>{g.clearRect(0,0,cv.width,cv.height);g.fillStyle='#1a1c2c';order.forEach((at,i)=>{if(at<level)g.fillRect(i%cv.width,i/cv.width|0,1,1)})};
    let t=0;draw(opening?1:0);busy=true;
    dlg.animate(opening?[small,{transform:'none'}]:[{transform:'none'},small],{duration:STEPS*55,easing:`steps(${STEPS})`,fill:'forwards'});
    const timer=setInterval(()=>{
      t++;draw(opening?1-t/STEPS:t/STEPS);
      if(t<STEPS)return;
      clearInterval(timer);busy=false;cv.style.display='none';done?.();
      dlg.getAnimations().forEach(a=>a.cancel());
    },55);
  };
  const close=()=>{
    if(busy)return;
    if(rich)zoom(false,()=>dlg.close());else dlg.close();
  };
  $('.x').addEventListener('click',close);
  dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
  dlg.addEventListener('close',()=>{window.lenis?.start();opener.focus({preventScroll:true,focusVisible:byKey})});
  dlg.addEventListener('scroll',update,{passive:true});
  // phones fire resize when the address bar moves, so only a new width rebuilds
  let width=innerWidth;
  addEventListener('resize',()=>{if(innerWidth===width)return;width=innerWidth;if(dlg.open)show(current)});
  tabs.forEach(t=>t.addEventListener('click',()=>show(+t.dataset.p)));
  $('.next').addEventListener('click',()=>{
    const next=card.nextElementSibling?.querySelector('.pv-open'),back=opener;
    dlg.close();next?.click();
    // the next card is not on the monitor, so hand focus back to this one when its view closes
    document.querySelector('dialog.pv[open]:not(.case)')?.addEventListener('close',()=>back.focus({preventScroll:true}),{once:true});
  });

  const b=document.createElement('button');
  b.type='button';b.className='pv-open';b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-label','VOS, open the project');
  b.addEventListener('click',e=>{
    opener=b;byKey=e.detail===0;
    rich=matchMedia('(min-width:821px) and (prefers-reduced-motion:no-preference)').matches;
    dlg.classList.toggle('rich',rich);
    b.blur();window.lenis?.stop();dlg.showModal();show(0);
    if(rich)zoom(true);
  });
  card.append(b);
})();
