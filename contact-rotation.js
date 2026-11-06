/* Final CTA: hero-style character scramble, only on the changing third line. */
(() => {
 const title=document.querySelector('.contact-rotating-title');
 if(!title)return;
 const slot=title.querySelector('.contact-word-slot');
 const word=slot?.querySelector('.contact-word');
 if(!word)return;
 const phrasesEnglish=['beautiful.','great.','remarkable.','unexpected.','bold as hell.','fckng awesome.'];
 const phrasesUkrainian=['прекрасне.','круте.','визначне.','неочікуване.','до біса сміливе.','офігезне.'];
 const phrases=()=>document.documentElement.lang==='uk'?phrasesUkrainian:phrasesEnglish;
 const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*+-<>/?!\\|^~=_:;[]{}()§¶∆∑ΩΦΨЖЯΞϟ※⌁⌘⟁⟡⧫◊';
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let index=0,visible=false,timer=0,frame=0;
 word.textContent=phrases()[0];word.classList.add('is-active');
 const scramble=target=>{
  cancelAnimationFrame(frame);
  const start=performance.now(),duration=1050;
  const render=now=>{
   const progress=Math.min(1,(now-start)/duration);
   const stable=Math.floor(progress*target.length);
   let result='';
   for(let i=0;i<target.length;i++){
    const c=target[i];
    result+=c===' '||i<stable?c:chars[Math.floor(Math.random()*chars.length)];
   }
   word.textContent=result;
   if(progress<1)frame=requestAnimationFrame(render);
   else word.textContent=target;
  };
  frame=requestAnimationFrame(render);
 };
 const stop=()=>{clearTimeout(timer);timer=0;cancelAnimationFrame(frame);frame=0;word.textContent=phrases()[index];};
 const tick=()=>{
  if(!visible||document.hidden||reduced.matches)return;
  index=(index+1)%phrases().length;
  scramble(phrases()[index]);
  timer=setTimeout(tick,index===phrases().length-1?3400:2800);
 };
 const start=()=>{if(timer||!visible||document.hidden||reduced.matches)return;timer=setTimeout(tick,index===phrases().length-1?3400:2800);};
 if('IntersectionObserver' in window){
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)start();else stop();},{threshold:.05}).observe(title.closest('.contact-section')||title);
 }else{visible=true;start();}
 document.addEventListener('portfolio:languagechange',()=>{cancelAnimationFrame(frame);word.textContent=phrases()[index];});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else start();});
 reduced.addEventListener?.('change',()=>{if(reduced.matches)stop();else start();});
})();
