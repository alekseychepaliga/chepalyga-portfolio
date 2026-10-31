
// v50: uploaded SVG cursor with an almost invisible, eased motion trail.
(() => {
 const mq=window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
 if(!mq.matches)return;
 document.documentElement.classList.add('has-custom-cursor');
 const cursor=document.createElement('div');cursor.className='custom-cursor is-hidden';cursor.setAttribute('aria-hidden','true');
 const echoes=Array.from({length:4},(_,i)=>{const e=document.createElement('div');e.className='cursor-echo';e.style.opacity='0';e.style.borderColor=`rgba(100,100,100,${0.12-i*0.023})`;return e});
 document.body.append(...echoes,cursor);
 let targetX=-100,targetY=-100,visible=false,frame=0;
 const coords=echoes.map(()=>({x:-100,y:-100}));
 const draw=()=>{
   let x=targetX,y=targetY;
   echoes.forEach((e,i)=>{
     const p=coords[i],factor=0.18-i*0.025;
     p.x+=(x-p.x)*factor;p.y+=(y-p.y)*factor;
     e.style.transform=`translate3d(${p.x-18.5}px,${p.y-18.5}px,0)`;
     e.style.opacity=visible?String(0.24-i*0.045):'0';
     x=p.x;y=p.y;
   });
   cursor.style.transform=`translate3d(${targetX-18.5}px,${targetY-18.5}px,0)`;
   frame=requestAnimationFrame(draw);
 };
 document.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse')return;
   targetX=e.clientX;targetY=e.clientY;
   if(!visible){visible=true;cursor.classList.remove('is-hidden');coords.forEach(p=>{p.x=targetX;p.y=targetY})}
 },{passive:true});
 document.addEventListener('pointerover',e=>{cursor.classList.toggle('is-hovering',Boolean(e.target.closest('a,button,[role="button"]')))});
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget){visible=false;cursor.classList.add('is-hidden')}});
 window.addEventListener('blur',()=>{visible=false;cursor.classList.add('is-hidden')});
 mq.addEventListener('change',()=>{if(!mq.matches){cancelAnimationFrame(frame);document.documentElement.classList.remove('has-custom-cursor');cursor.remove();echoes.forEach(e=>e.remove())}});
 draw();
})();
