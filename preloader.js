/* Tracks actual completion of critical media rather than an artificial timer.
   Project images below the fold remain lazy to avoid trapping mobile visitors. */
(()=>{
 const overlay=document.getElementById('chepa-preloader');
 if(!overlay)return;
 const number=overlay.querySelector('.chepa-loader-number');
 const fill=overlay.querySelector('.chepa-loader-fill');
 const assets=[...document.querySelectorAll('.projects-grid .project-image')].slice(0,4).map(img=>({src:img.getAttribute('src'),srcset:img.getAttribute('srcset')||'',sizes:img.getAttribute('sizes')||''}));
 assets.push({src:'portrait-poster.webp',srcset:'',sizes:''});
 const jobs=assets.filter(asset=>asset.src).map(({src,srcset,sizes})=>new Promise(resolve=>{
   const img=new Image();
   img.onload=img.onerror=resolve;
   // Same candidate as the page itself, so nothing is downloaded twice.
   if(srcset){img.sizes=sizes;img.srcset=srcset;}
   img.src=src;
   if(img.complete)resolve();
 }));
 jobs.push(document.fonts?.ready?.catch(()=>{})||Promise.resolve());
 const portrait=document.querySelector('.portrait-video');
 if(portrait)jobs.push(new Promise(resolve=>{
   if(portrait.readyState>=1)return resolve();
   const finish=()=>{portrait.removeEventListener('loadedmetadata',finish);portrait.removeEventListener('error',finish);resolve()};
   portrait.addEventListener('loadedmetadata',finish,{once:true});
   portrait.addEventListener('error',finish,{once:true});
 }));
 let finished=0,closed=false;
 const update=()=>{
   const pct=Math.min(100,Math.round(finished/jobs.length*100));
   number.textContent=String(pct).padStart(3,'0')+'%';
   fill.style.width=pct+'%';
 };
 const close=()=>{
   if(closed)return;closed=true;
   overlay.classList.add('is-done');
   document.documentElement.classList.remove('chepa-loading');
   setTimeout(()=>overlay.remove(),750);
 };
 jobs.forEach(job=>Promise.resolve(job).catch(()=>{}).then(()=>{
   if(closed)return;
   finished++;update();
   if(finished===jobs.length){update();setTimeout(close,240);}
 }));
 // Never block access indefinitely on a broken or stalled media request.
 // On timeout, leave the actual percentage visible rather than claiming 100%.
 setTimeout(close,8000);
})();
