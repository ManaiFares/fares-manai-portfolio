// full-screen project view: a button over each rail card opens one shared <dialog>
(()=>{
  const cards=[...document.querySelectorAll('#screens .card,#walls .card')];
  if(!cards.length||!window.HTMLDialogElement)return;
  const dlg=document.createElement('dialog');
  dlg.className='pv';dlg.setAttribute('aria-labelledby','pv-title');dlg.setAttribute('data-lenis-prevent','');
  dlg.innerHTML='<header><div><h2 id="pv-title"></h2><p class="pv-tag"></p></div><button type="button" class="btn" aria-label="Close">X</button></header><img alt=""><div><p>Description: TODO</p><p>Tools: TODO</p></div>';
  document.body.append(dlg);
  const title=dlg.querySelector('h2'),tag=dlg.querySelector('.pv-tag'),view=dlg.querySelector('img');
  let opener,byKey;

  const close=()=>{
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)dlg.close();
    else dlg.classList.add('closing');
  };
  dlg.querySelector('.btn').addEventListener('click',close);
  dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
  dlg.addEventListener('animationend',e=>{if(e.target===dlg&&dlg.classList.contains('closing'))dlg.close()});
  dlg.addEventListener('close',()=>{
    dlg.classList.remove('closing');window.lenis?.start();// no ring after a pointer open: it would make the pinned rail scroll to a half-visible card
    opener.focus({preventScroll:true,focusVisible:byKey});
  });

  cards.forEach(card=>{
    const img=card.querySelector('.m img'),name=card.querySelector('.c b').textContent,kind=card.querySelector('.c span').textContent;
    const b=document.createElement('button');
    b.type='button';b.className='pv-open';b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-label',name+', '+kind);
    b.addEventListener('click',e=>{
      opener=b;byKey=e.detail===0;title.textContent=name;tag.textContent=kind;
      view.src=img.currentSrc||img.src;view.alt=img.alt;
      // blur first: otherwise the dialog restores focus itself, scrolling and ringing before the close event
      b.blur();window.lenis?.stop();dlg.showModal();dlg.scrollTop=0;
    });
    card.append(b);
  });
})();
