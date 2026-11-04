/* Shared final CTA headline. Only the final phrase changes. */
(() => {
 const title=document.querySelector('.contact-rotating-title');
 if(!title)return;
 const slot=title.querySelector('.contact-word-slot');
 const words=['beautiful.','great.','remarkable.','unexpected.','bold as hell.','fckng awesome.'];
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let index=0,timer=null,visible=false;
 const show=()=>{
  const old=slot.querySelector('.contact-word.is-active');
  const next=document.createElement('span');
  next.className='contact-word is-entering';
  next.textContent=words[index];
  slot.appendChild(next);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   next.classList.remove('is-entering');
   next.classList.add('is-active');
   if(old){old.classList.remove('is-active');old.classList.add('is-leaving');setTimeout(()=>old.remove(),650);}
  }));
 };
 const tick=()=>{
  if(!visible||reduced.matches)return;
  index=(index+1)%words.length;
  show();
  timer=setTimeout(tick,index===words.length-1?3400:2800);
 };
 const stop=()=>{clearTimeout(timer);timer=null;};
 const start=()=>{if(timer||!visible||reduced.matches)return;timer=setTimeout(tick,index===words.length-1?3400:2800);};
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)start();else stop();},{threshold:0.05});
  observer.observe(title.closest('.contact-section')||title);
 }else{visible=true;start();}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else start();});
 reduced.addEventListener?.('change',()=>{if(reduced.matches)stop();else start();});
})();
