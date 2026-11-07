// v51: direction-following, speed-sensitive trailing circles with contrast inversion.
(() => {
 const mq=matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
 if (!mq.matches) return;
 document.documentElement.classList.add('has-custom-cursor');
 const cursor=document.createElement('div');cursor.className='custom-cursor is-hidden';cursor.setAttribute('aria-hidden','true');
 const echoes=Array.from({length:22},(_,i)=>{
   const e=document.createElement('div');e.className='cursor-echo';e.setAttribute('aria-hidden','true');
   e.style.setProperty('--trail-index',String(i));return e;
 });
 const cursorCore=document.createElement('span');cursorCore.className='custom-cursor-core';cursor.appendChild(cursorCore);
 document.body.append(...echoes,cursor);
 let x=-100,y=-100,previousX=-100,previousY=-100,visible=false,lastMove=0,raf=0;
 let coreX=0,coreY=0,coreVX=0,coreVY=0;
 const history=[];
 function render(now){
   const moving=visible && now-lastMove<105;
   const dx=x-previousX,dy=y-previousY;
   const speed=Math.hypot(dx,dy);
   if(visible && speed>0.15){
     const steps=Math.min(22,Math.max(1,Math.ceil(speed/7)));
     for(let j=1;j<=steps;j++)history.unshift({x:previousX+dx*j/steps,y:previousY+dy*j/steps,t:now});
   }
   // Spring-driven dot: responsive inertia, with brief overshoot on fast flicks.
   const impulseScale=0.075;
   coreVX-=dx*impulseScale;
   coreVY-=dy*impulseScale;
   coreVX+=-coreX*0.095;
   coreVY+=-coreY*0.095;
   coreVX*=0.79;
   coreVY*=0.79;
   coreX+=coreVX;coreY+=coreVY;
   // Allow energetic flicks to carry the dot beyond the 37px ring momentarily.
   const maxTravel=27;
   const distance=Math.hypot(coreX,coreY);
   if(distance>maxTravel){coreX*=maxTravel/distance;coreY*=maxTravel/distance;coreVX*=0.65;coreVY*=0.65;}
   cursorCore.style.transform=`translate3d(${coreX.toFixed(2)}px,${coreY.toFixed(2)}px,0)`;
   previousX=x;previousY=y;
   while(history.length && now-history[history.length-1].t>520)history.pop();
   if(history.length>220)history.length=220;
   echoes.forEach((el,i)=>{
     const point=history[Math.min(history.length-1,Math.floor((i+1)*3))];
     if(!visible||!point){el.style.opacity='0';return;}
     const age=now-point.t;
     const fade=Math.max(0,1-age/520);
     const weight=Math.pow(1-i/echoes.length,1.6);
     el.style.transform=`translate3d(${point.x-18.5}px,${point.y-18.5}px,0) scale(${1-i*0.028})`;
     el.style.opacity=String(0.32*fade*weight);
   });
   cursor.style.transform=`translate3d(${x-18.5}px,${y-18.5}px,0)`;
   raf=requestAnimationFrame(render);
 }
 document.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse')return;
   x=e.clientX;y=e.clientY;lastMove=performance.now();
   if(!visible){visible=true;previousX=x;previousY=y;coreX=0;coreY=0;coreVX=0;coreVY=0;history.length=0;cursor.classList.remove('is-hidden')}
 },{passive:true});
 function hide(){visible=false;history.length=0;cursor.classList.add('is-hidden');echoes.forEach(e=>e.style.opacity='0')}
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget)hide()});
 window.addEventListener('blur',hide);
 mq.addEventListener('change',()=>{if(!mq.matches){cancelAnimationFrame(raf);document.documentElement.classList.remove('has-custom-cursor');cursor.remove();echoes.forEach(e=>e.remove())}});
 raf=requestAnimationFrame(render);
})();
