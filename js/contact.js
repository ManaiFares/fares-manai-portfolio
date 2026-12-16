// copy email, Tunis clock
(()=>{
  const $=s=>document.querySelector(s);
  $('#copy').onclick=async function(){try{await navigator.clipboard.writeText('manaifares.designz@gmail.com');this.textContent='COPIED!'}catch(e){this.textContent='SELECT & COPY'}setTimeout(()=>this.textContent='COPY EMAIL',1800)};
  const ck=$('#clock'),tick=()=>ck.textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'Africa/Tunis',hour:'2-digit',minute:'2-digit'});tick();setInterval(tick,20000);
})();
