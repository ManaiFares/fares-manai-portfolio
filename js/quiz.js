// "Guess what I like": a quiz over the PLAYER 1 · OFF DUTY scenes. Each question borrows the next scene as its backdrop.
(()=>{
  const sec=document.getElementById('cutscene'),stage=sec&&sec.querySelector('.cut-stage');
  if(!stage)return;
  // o: [text, kind]; kind 1 = right, 0 = trap. A question whose options are all right ends in "he likes them all".
  const Q=[
    {s:0,q:'Where am I from?',o:[['Tunisia',1],['Canada',0],['Japan',0],['Brazil',0]],ok:'Yes. Tunisia, born and raised.'},
    {s:0,q:'Who keeps me going?',o:[['My family',1],['My friends',1],['The people around me',1]],all:1},
    {s:1,q:'How often do I hit the gym?',o:[['Once a year, for the photo',0],['Four or five times a week',1],['Only when it rains',0]],ok:'Four or five times a week. Looking good starts with showing up.'},
    {s:2,q:'Which T-shirts do I collect?',o:[['Nude Project',1],['The ones from airport gift shops',0],['Whatever is on sale',0]],ok:'Nude Project. The collection keeps growing.'},
    {s:3,q:'I am tired. What do I do?',o:[['Put on house music',1],['Play a Rocket League match',1],['Watch some anime',1]],all:1},
    {s:3,q:'Which anime is my all-time favorite?',o:[['Naruto',1],['Black Clover',0],['Peppa Pig',0]],ok:'Naruto, all the way.',bad:{'Black Clover':'Close! I am finishing it, but Naruto is the all-time favorite.'}},
    {s:4,q:'Friday night: where do you find me?',o:[['A quiet coffee shop',1],['A new restaurant, with good people',1],['A packed club at 2 a.m.',0]],ok:'Quiet places and good people, that is my kind of night.'},
    {s:5,q:'Camera in hand: how many tries for a good shot?',o:[['Usually the first one',1],['Forty, then I give up',0],['I borrow someone else\'s photos',0]],ok:'The first one, most of the time.'},
    {s:6,q:'What is Tiischo?',o:[['A streetwear brand I am dreaming up',1],['A sushi restaurant',0],['A type of cheese',0]],ok:'My own streetwear brand. Not launched yet, I want it to feel like art.'}
  ];
  const good=['Yes! You really know me.','Nailed it!','Correct. You were paying attention.','Ten points to you.'];
  const bad=['How dare you not notice that!','Wrong! Did you even watch the story?','Nope. Go back and read my story.','Ouch. I am hurt.'];
  const all=['Haha, he likes them all!','Trick question: every answer is right.','You cannot lose this one.'];
  const pick=a=>a[Math.random()*a.length|0];

  const box=document.createElement('div');box.className='qz';box.hidden=true;box.setAttribute('role','group');box.setAttribute('aria-label','Quiz: guess what I like');
  stage.append(box);
  let n=0,score=0;
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};

  function ask(){
    const k=Q[n];cutQuiz.show(k.s);box.replaceChildren();
    const q=el('p','qq',k.q),meta=el('p','qn','QUESTION '+(n+1)+'/'+Q.length),opts=el('div','qo'),fb=el('p','qf'),next=el('button','btn qx',n+1<Q.length?'NEXT ▶':'SEE MY RESULT ▶');
    fb.setAttribute('role','status');next.hidden=true;next.type='button';
    k.o.forEach(([t,r])=>{
      const b=el('button','btn qb',t);b.type='button';
      b.onclick=()=>{
        opts.querySelectorAll('button').forEach(x=>x.disabled=true);
        const right=r||k.all;if(right)score++;
        b.classList.add(right?'yes':'no');
        if(!right)opts.querySelectorAll('button').forEach((x,i)=>{if(k.o[i][1])x.classList.add('yes')});
        fb.textContent=k.all?pick(all):right?pick(good)+' '+(k.ok||''):((k.bad&&k.bad[t])||pick(bad)+' '+(k.ok||''));
        fb.className='qf '+(right?'yes':'no');next.hidden=false;next.focus();
      };
      opts.append(b);
    });
    next.onclick=()=>{n++;n<Q.length?ask():done()};
    box.append(meta,q,opts,fb,next);opts.firstChild.focus({preventScroll:true});
  }
  function done(){
    cutQuiz.show(7);box.replaceChildren();
    const rank=score>=Q.length-1?'BEST FRIEND UNLOCKED':score>=5?'GOOD FRIEND':'NEW PLAYER';
    const msg=score>=Q.length-1?'You know me by heart.':score>=5?'Not bad. You were paying attention.':'Watch the story again, then come back for a rematch.';
    const again=el('button','btn qb','PLAY AGAIN ▶'),story=el('button','btn qb alt','BACK TO THE STORY'),work=el('a','btn qb','LET\'S WORK TOGETHER');
    again.type=story.type='button';work.href='#contact';
    again.onclick=()=>start();story.onclick=()=>stop();work.onclick=()=>stop(true);
    box.append(el('p','qn','RESULT'),el('p','qq',score+'/'+Q.length+' · '+rank),el('p','qf',msg),el('div','qo',''),again,story,work);
    box.querySelector('.qo').remove();again.focus({preventScroll:true});
  }
  function start(){n=0;score=0;box.hidden=false;cutQuiz.enter(Q[0].s);ask()}
  function stop(keep){box.hidden=true;box.replaceChildren();cutQuiz.exit(7);if(!keep)sec.scrollIntoView({block:'nearest'})}
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden){e.stopPropagation();stop()}},true);
  sec.querySelectorAll('[data-quiz]').forEach(b=>b.addEventListener('click',start));
})();
