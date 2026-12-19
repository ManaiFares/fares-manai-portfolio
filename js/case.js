// STAGE 1-1 projects: their layers and notes, plus the case view (info, page tabs, layer stack, guide)
(()=>{
  const cards=[...document.querySelectorAll('#screens .card[data-case]')];
  if(!cards.length||!window.HTMLDialogElement)return;
  // a layer: [file, name, height, note, alt, over]. "over" layers share the first screen.
  const PROJECTS={
    vos:{title:'VOS',dir:'vos',w:2200,at:[0,.08,.16,.4,.56],
      info:{Role:'UI/UX Designer',Tools:'Figma',Goal:'A platform connecting Tunisian talent with opportunities in the international market.'},
      layers:[
        ['nav','Nav',1564,'Clear paths to opportunities, contact and sign-up.','VOS navigation bar',true],
        ['cards','Cards',1564,'Quick access to the local team and client support.','VOS team and support cards',true],
        ['hero','Hero',1564,'A globe and tech icons show local developers connecting worldwide.','VOS home hero: a glowing globe and the headline Connectez-vous aux meilleurs développeurs',true],
        ['join','Join',2415,'Vision, mission and role cards lead visitors to sign up.','VOS vision, mission and the four roles that can join'],
        ['footer','Footer',171,'Closes the page with the key links.','VOS footer links'],
      ],
      pages:[['Sign up','signup',2200,1564],['Sign in','signin',2200,1564],['Offers','offers',2200,1564],['Job detail','job',1508,1678]]},
    cultivate:{title:'Cultivate',dir:'case-cultivate',w:1600,
      info:{Role:'UI/UX Designer',Tools:'Figma',Goal:'A farm produce website that brings fresh vegetables from the fields to the table.'},
      layers:[
        ['nav','Nav',90,'Shop, events, contact and the cart sit around the GreenHarvest logo.','Cultivate navigation bar'],
        ['hero','Hero',810,'A farm landscape with one clear Shop Now button.','Cultivate hero: a field with a red tractor'],
        ['about','About',740,'The story since 2005, with the mission and vision.','Cultivate story, mission and vision'],
        ['banner','Banner',780,'A full-width field photo gives the page a pause.','Cultivate field photo banner'],
        ['footer','Footer',425,'Quick links, contact details and the newsletter signup.','Cultivate footer'],
      ]},
    aldawry:{title:'Aldawry',dir:'case-aldawry',w:1600,
      info:{Role:'UI/UX Designer',Tools:'Figma',Goal:'A football management app for competitions, teams, matches, players and users.'},
      layers:[
        ['signin','Sign in',900,'A simple login over the stadium lights.','Aldawry sign in screen'],
        ['competition','Competitions',876,'Add a competition, pick its type or draw a random match.','Aldawry competition screen'],
        ['team','Teams',876,'Add teams and see team budgets at a glance.','Aldawry team screen'],
        ['match','Matches',876,'Add matches and follow the score.','Aldawry match screen'],
        ['players','Players',876,'A player table with search and a profile card.','Aldawry player screen'],
        ['users','Users',876,'Add admins, coaches and employees, with statistics.','Aldawry user management screen'],
        ['coach','Coach',876,'A task board with quick access to matches and players.','Aldawry coach screen'],
      ]},
    multime:{title:'MULTI ME',dir:'case-multime',w:1600,
      info:{Role:'Pixel art and UI',Tools:'Aseprite',Goal:'A 2D pixel-art game: logo, characters, three levels, menus and a poster.'},
      layers:[
        ['key','Key art',900,'The logo over a planet and a moon, with the hero sitting on the moon.','MULTI ME key art: the logo over a planet and a moon'],
        ['menu','Main menu',898,'Play, Settings, Help and Quit over the same space scene.','MULTI ME main menu'],
        ['lvl1','Level 1',900,'A top-down level with a score, a timer and hearts.','MULTI ME level 1, a pale top-down map'],
        ['lvl2','Level 2',900,'Level 2 turns the palette to lava orange.','MULTI ME level 2, an orange top-down map'],
        ['lvl3','Level 3',900,'Level 3 goes sand-coloured.','MULTI ME level 3, a sand-coloured top-down map'],
      ],
      pages:[['Characters','characters',1400,1684],['Poster','poster',750,1000],['Logo','logo',1600,934]]},
    stratlab:{title:'STRATLAB X',dir:'case-stratlab',w:1280,
      info:{Role:'Game developer',Goal:'A financial trading game made for a client. You pick a strategy, such as Pairs Trading or Moving Average.'},
      layers:[
        ['key','Title art',720,'STRATLAB X over a night city, with a trader on a rooftop.','STRATLAB X title art: a trader on a rooftop above a night city'],
        ['title','Start screen',725,'Start Game, About and Quit.','STRATLAB X start screen'],
        ['welcome','Welcome',725,'Pierre Chartier, the head of trading, greets you.','STRATLAB X welcome dialogue with Pierre Chartier in a trading room'],
        ['strategy','Strategy',725,'Pick Pairs Trading or Moving Average. Every second counts.','STRATLAB X strategy choice: Pairs Trading and Moving Average'],
      ]},
  };
  const img=(src,w,h,alt,cls='',extra='')=>`<img class="${cls}" ${extra} src="work/${src}.webp" width="${w}" height="${h}" alt="${alt}" loading="lazy">`;
  const stack=p=>{
    const n=p.layers.length;
    const tags=p.layers.map(([f,,h,,alt,over],i)=>img(p.dir+'/'+f,p.w,h,alt,'layer'+(over?' over '+f:''),`data-i="${i}" style="--i:${p.at?.[i]??i*.56/(n-1)}"`));
    const over=tags.filter((_,i)=>p.layers[i][5]),rest=tags.filter((_,i)=>!p.layers[i][5]);
    return (over.length?`<div class="screen">${over.join('')}</div>`:'')+rest.join('');
  };
  // the layers need their place in the flat page before they can be stacked
  const measure=el=>{
    el.querySelectorAll('.layer').forEach(l=>l.style.setProperty('--top',(l.closest('.screen')?.offsetTop??l.offsetTop)+'px'));
    el.style.setProperty('--w',el.clientWidth+'px');
  };
  // which section the guide talks about: by turns while flattening, then the last one above the line
  const at=(el,f,line)=>{
    const layers=[...el.querySelectorAll('.layer')].sort((a,b)=>a.dataset.i-b.dataset.i);
    if(f<1)return Math.floor(f*Math.min(3,layers.length));
    return layers.reduce((found,l,i)=>l.getBoundingClientRect().top<line?i:found,0);
  };
  window.CASE={projects:PROJECTS,stack,measure,at};

  const dlg=document.createElement('dialog');
  dlg.className='pv case';dlg.setAttribute('aria-labelledby','case-title');dlg.setAttribute('data-lenis-prevent','');
  dlg.innerHTML=`<header><h2 id="case-title"></h2><nav></nav>
      <button type="button" class="btn next">Next project ▶</button><button type="button" class="btn x" aria-label="Close">X</button></header>
    <dl></dl>
    <div class="body"><div class="page"></div>
      <aside aria-live="polite"><p></p><span class="pixme act" aria-hidden="true"></span></aside></div>
    <canvas aria-hidden="true"></canvas>`;
  document.body.append(dlg);
  const $=s=>dlg.querySelector(s),page=$('.page'),say=$('aside p'),cv=$('canvas'),nav=$('nav');
  let opener,byKey,rich,card,project,current=0,busy=false;

  // the stack flattens over the first FLAT px of scroll, then the flat page scrolls as usual
  const FLAT=520;
  let said=-1;
  const update=()=>{
    if(!rich||current)return;
    const y=dlg.scrollTop,f=Math.min(1,y/FLAT),n=project.layers.length;
    page.style.setProperty('--f',f);page.style.setProperty('--hold',Math.min(y,FLAT)+'px');
    page.classList.toggle('flat',f===1);
    const end=f===1&&y+dlg.clientHeight>=dlg.scrollHeight-4;
    const i=end?n-1:at(page,f,innerHeight*.6);
    if(i===said)return;said=i;
    const [,name,,note]=project.layers[i];
    say.innerHTML=`<b>${name}</b> ${note}`;
    dlg.querySelectorAll('.layer').forEach(l=>l.classList.toggle('on',+l.dataset.i===i));
  };
  const show=i=>{
    current=i;said=-1;
    const [label,file,w,h]=i?project.pages[i-1]:['Home'];
    page.className='page'+(i?' single':' stack'+(rich?' rich':''));page.removeAttribute('style');
    page.innerHTML=i?img(project.dir+'/'+file,w,h,project.title+' '+label.toLowerCase()+' screen')
      :stack(project)+`<div class="notes">${project.layers.map(l=>`<p><b>${l[1]}</b> ${l[3]}</p>`).join('')}</div>`;
    if(i&&w<2200)page.style.maxWidth=w/2+'px';
    dlg.classList.toggle('guided',rich&&!i);
    [...nav.children].forEach((t,k)=>t.setAttribute('aria-current',k===i));
    dlg.scrollTop=0;
    if(!i)requestAnimationFrame(()=>{measure(page);update()});
  };
  const load=key=>{
    project=PROJECTS[key];
    $('h2').textContent=project.title;
    const names=['Home',...(project.pages||[]).map(p=>p[0])];
    nav.setAttribute('aria-label',project.title+' pages');
    nav.innerHTML=names.length>1?names.map((n,i)=>`<button type="button" data-p="${i}">${n}</button>`).join(''):'';
    $('dl').innerHTML=Object.entries(project.info).map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    show(0);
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
  nav.addEventListener('click',e=>{const t=e.target.closest('button');if(t)show(+t.dataset.p)});
  $('.next').addEventListener('click',()=>{
    const keys=Object.keys(PROJECTS);
    load(keys[(keys.findIndex(k=>PROJECTS[k]===project)+1)%keys.length]);
  });

  cards.filter(c=>PROJECTS[c.dataset.case]).forEach(c=>{ // a card without a project (an old cached script) must not stop the others
    const key=c.dataset.case,b=document.createElement('button');
    b.type='button';b.className='pv-open';b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-label',PROJECTS[key].title+', open the project');
    b.addEventListener('click',e=>{
      opener=b;card=c;byKey=e.detail===0;
      rich=!isPhone()&&matchMedia('(prefers-reduced-motion:no-preference)').matches;
      dlg.classList.toggle('rich',rich);
      b.blur();window.lenis?.stop();dlg.showModal();load(key);
      if(rich)zoom(true);
    });
    c.append(b);
  });
})();
