// STAGE 1-2: cards fly in from a stack, flip on hover or tap, and count as unlocked
(()=>{
  const sec=document.getElementById('marks');
  if(!sec||!window.gsap||!window.ScrollTrigger)return;
  const cards=[...sec.querySelectorAll('.card')];

  gsap.matchMedia().add('(prefers-reduced-motion:no-preference)',()=>{
    const seen=new Set(),count=document.createElement('span');
    count.className='unlock';count.setAttribute('role','status');count.hidden=true;
    document.querySelector('.hud .stats').prepend(count);
    const tally=()=>count.textContent='UNLOCKED '+seen.size+'/'+cards.length;tally();
    sec.classList.add('cards');

    const off=cards.map(card=>{
      const name=card.querySelector('.c b').textContent,video=card.querySelector('video');
      const turn=document.createElement('button');
      turn.type='button';turn.className='turn';turn.setAttribute('aria-label','Flip the '+name+' card');turn.setAttribute('aria-pressed','false');
      card.prepend(turn);
      if(video)video.controls=false;
      const flip=on=>{
        card.classList.toggle('flipped',on);turn.setAttribute('aria-pressed',on);
        if(on){seen.add(card);tally()}
      };
      const click=e=>flip(e.pointerType==='mouse'||!card.classList.contains('flipped'));
      const enter=e=>{if(e.pointerType==='mouse')flip(true)};
      // stay turned while the large view is open, so focus can return to its button
      const leave=e=>{if(e.pointerType==='mouse'&&!document.querySelector('.pv[open]'))flip(false)};
      turn.addEventListener('click',click);card.addEventListener('pointerenter',enter);card.addEventListener('pointerleave',leave);
      return()=>{
        turn.remove();card.classList.remove('flipped');if(video)video.controls=true;
        card.removeEventListener('pointerenter',enter);card.removeEventListener('pointerleave',leave);
      };
    });

    // each group is dealt from a stack in its middle
    const deck=matchMedia('(max-width:820px)').matches;
    // phones: the card underneath shrinks and darkens as the next one slides over it
    if(deck)sec.querySelectorAll('.mgrid').forEach(grid=>[...grid.children].forEach((c,i,l)=>{
      if(i<l.length-1)gsap.to(c,{scale:.9,ease:'none',scrollTrigger:{trigger:l[i+1],start:'top 90%',end:'top 20%',scrub:true,onUpdate:t=>c.classList.toggle('under',t.progress>.5)}});
    }));
    if(!deck)sec.querySelectorAll('.mgrid').forEach(grid=>{
      const list=[...grid.children],mid=el=>[el.offsetLeft+el.offsetWidth/2,el.offsetTop+el.offsetHeight/2];
      gsap.from(list,{
        x:(i,el)=>mid(list[list.length>>1])[0]-mid(el)[0],
        y:(i,el)=>mid(list[0])[1]-mid(el)[1],
        duration:.5,stagger:.09,ease:'steps(8)',
        scrollTrigger:{trigger:grid,start:'top 80%',once:true}
      });
    });

    // the counter sits in the HUD, clear of the work, while the stage is on screen
    ScrollTrigger.create({trigger:sec,start:'top 60%',end:'bottom 30%',onToggle:s=>{count.hidden=!s.isActive}});

    return()=>{off.forEach(f=>f());count.remove();sec.classList.remove('cards')};
  });
})();
