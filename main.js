const menuButton=document.querySelector('.menu-button');const mobileMenu=document.querySelector('.mobile-menu');menuButton.addEventListener('click',()=>{const isOpen=menuButton.getAttribute('aria-expanded')==='true';menuButton.setAttribute('aria-expanded',String(!isOpen));mobileMenu.hidden=isOpen;menuButton.setAttribute('aria-label',isOpen?'Open menu':'Close menu')});mobileMenu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{mobileMenu.hidden=true;menuButton.setAttribute('aria-expanded','false')}));
window.translations={en:{write:'Instant contact',years:'YEARS<br>OF EXPERIENCE',statement:'CREATING VISUAL IDENTITIES, DIGITAL EXPERIENCES AND CREATIVE SYSTEMS THAT COMBINE CLARITY WITH CHARACTER.',available:'AVAILABLE<br>NOW',selected:'SELECTED WORKS',bio:'Hi, I’m Oleksiy — a graphic and web designer. I’ve been doing this for 15 years — and I truly love it.'},uk:{write:'Швидкий зв’язок',years:'РОКІВ<br>ДОСВІДУ',statement:'СТВОРЮЮ ВІЗУАЛЬНІ ІДЕНТИЧНОСТІ, ЦИФРОВИЙ ДОСВІД І КРЕАТИВНІ СИСТЕМИ, ЩО ПОЄДНУЮТЬ ЯСНІСТЬ І ХАРАКТЕР.',available:'ВІДКРИТИЙ<br>ДО ПРОЄКТІВ',selected:'ВИБРАНІ РОБОТИ',bio:'Привіт, я Олексій — графічний і вебдизайнер. Займаюся дизайном уже 15 років і щиро люблю свою справу.'}};


// Scroll-scrubbed portrait: zero autoplay, frame advances only when page scrolls.
(() => {
  const video = document.querySelector('.portrait-video');
  const frame = document.querySelector('.portrait-scroll');
  if (!video || !frame) return;

  let ready = false;
  let desiredTime = 0;
  let rafId = 0;
  let lastSetTime = -1;

  const getProgress = () => {
    const rect = frame.getBoundingClientRect();
    const viewport = window.innerHeight || document.documentElement.clientHeight;
    // Start with the face partially turned, then rotate towards the frontal face.
    const raw = Math.min(1, Math.max(0, (viewport - rect.top) / (viewport + rect.height)));
    return Math.min(0.86, Math.max(0, raw - 0.25) * 1.44);
  };

  const applyFrame = () => {
    rafId = 0;
    if (!ready || !Number.isFinite(video.duration)) return;
    // Avoid seeking beyond the very last decodable frame.
    // Nonlinear scroll-to-video mapping: pass the back-of-head frames almost immediately,
    // then spend most of the scroll on the turn into the face.
    const progress = Math.min(1, getProgress() / 0.86);
    const normalizedTime = progress < 0.15
      ? 0.42 + (progress / 0.15) * 0.32
      : 0.74 + ((progress - 0.15) / 0.85) * 0.26;
    desiredTime = normalizedTime * Math.max(0, video.duration - 1 / 24);
    if (Math.abs(desiredTime - lastSetTime) < 0.012) return;
    lastSetTime = desiredTime;
    try { video.currentTime = desiredTime; } catch (_) { /* Wait for metadata. */ }
  };

  const schedule = () => {
    if (!rafId) rafId = requestAnimationFrame(applyFrame);
  };

  video.addEventListener('loadedmetadata', () => {
    ready = true;
    video.pause();
    schedule();
  });
  // iOS/Safari may only expose seeking after the first frame is loaded.
  video.addEventListener('loadeddata', schedule);
  video.addEventListener('canplay', schedule, { once: true });
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('pageshow', schedule);
  video.load();
})();


// Three exact two-line headlines. Characters resolve independently, like a digital cipher.
(() => {
  const title = document.querySelector('.scramble-title');
  if (!title) return;
  const lines = [...title.querySelectorAll('.scramble-line')];
  const phrasesEnglish = [
    ['YOU THINK IT /', 'I DESIGN IT /'],
    ['making dsgn /', 'since 2011 /'],
    ['all the way /', 'no bullshit /'],
    ['Your favorite /', 'designer /']
  ];
  const phrasesUkrainian = [
    ['ТИ УЯВЛЯЄШ /', 'Я СТВОРЮЮ /'],
    ['РОБЛЮ ДИЗАЙН /', 'З 2011 РОКУ /'],
    ['ДО КІНЦЯ /', 'БЕЗ БУЛШІТУ /'],
    ['ТВІЙ УЛЮБЛЕНИЙ /', 'ДИЗАЙНЕР /']
  ];
  const phrases = [
    ['YOU THINK IT /', 'I DESIGN IT /'],
    ['making dsgn /', 'since 2011 /'],
    ['all the way /', 'no bullshit /'],
    ['Your favorite /', 'designer /']
  ];
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*+-<>/?!\\|^~=_:;[]{}()§¶∆∑ΩΦΨЖЯΞϟ※⌁⌘⟁⟡⧫◊';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index = 0;
  let animationId = 0;
  const progressBar = document.querySelector('.section-rule');

  const currentPair=()=>document.documentElement.lang==='uk'?phrasesUkrainian[index]:phrasesEnglish[index];
  const show = (pair) => {
    title.setAttribute('aria-label', pair.join(' '));
    lines.forEach((el, i) => { el.textContent = pair[i].toUpperCase(); });
  };
  show(currentPair());
  document.addEventListener('portfolio:languagechange',()=>{cancelAnimationFrame(animationId);show(currentPair());});
  if (reduced) return;

  const scramble = (pair) => {
    cancelAnimationFrame(animationId);
    const targets = pair.map(line => line.toUpperCase());
    title.setAttribute('aria-label', pair.join(' '));
    const start = performance.now();
    const duration = 1050;
    const render = (now) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      targets.forEach((target, row) => {
        const stableCount = Math.floor(Math.max(0, progress - row * .12) / (1 - row * .12) * target.length);
        let result = '';
        for (let j = 0; j < target.length; j++) {
          const c = target[j];
          result += c === ' ' || j < stableCount ? c : chars[Math.floor(Math.random() * chars.length)];
        }
        lines[row].textContent = result;
      });
      if (progress < 1) animationId = requestAnimationFrame(render);
      else show(pair);
    };
    animationId = requestAnimationFrame(render);
  };
  setTimeout(() => scramble(currentPair()), 720);
  document.addEventListener('portfolio-language-change',()=>scramble(currentPair()));
  setInterval(() => {
    if (document.hidden) return;
    index = (index + 1) % phrases.length;
    if (progressBar) progressBar.dataset.slide = String(index);
    scramble(currentPair());
  }, 4850);
})();

(() => {
  const target = document.querySelector('.work-intro');
  if (!target) return;
  if (!('IntersectionObserver' in window)) { target.classList.add('is-visible'); return; }
  const observer = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) { target.classList.add('is-visible'); observer.disconnect(); }
  }, { threshold: 0.12 });
  observer.observe(target);
})();

// Trigger the falling service capsules when the capsules themselves enter the viewport.
(() => {
  const pills = document.querySelector('.work-intro .tags');
  if (!pills) return;
  if (!('IntersectionObserver' in window)) {
    pills.classList.add('is-dropping');
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      pills.classList.add('is-dropping');
      observer.disconnect();
    }
  }, { threshold: 0.2 });
  observer.observe(pills);
})();

// Typewriter reveal for section markers: type every character, including brackets.
(() => {
  const labels = [...document.querySelectorAll('.section-label')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  labels.forEach((label, labelIndex) => {
    const fullText = label.textContent.trim();
    if (reduced) return;
    label.textContent = '';
    label.classList.add('is-typing');
    const delay = labelIndex === 0 ? 250 : 950;
    window.setTimeout(() => {
      let i = 0;
      const typeNext = () => {
        label.textContent = fullText.slice(0, ++i);
        if (i < fullText.length) window.setTimeout(typeNext, 58);
        else label.classList.remove('is-typing');
      };
      typeNext();
    }, delay);
  });
})();

// Count the experience number from 0 to 15 over roughly three seconds.
(() => {
  const counter = document.querySelector('.experience strong');
  if (!counter) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) { counter.textContent = '15+'; return; }
  const duration = 3000;
  const start = performance.now();
  const tick = (now) => {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    counter.textContent = `${Math.round(15 * eased)}+`;
    if (progress < 1) requestAnimationFrame(tick);
    else counter.textContent = '15+';
  };
  counter.textContent = '0+';
  requestAnimationFrame(tick);
})();

// Keep the active navigation underline synced to the visible page section.
(() => {
  const links = [...document.querySelectorAll('.desktop-nav a[href^="#"]')];
  const sections = links.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  const activate = (id) => links.forEach(link => {
    const current = link.getAttribute('href') === `#${id}`;
    link.classList.toggle('is-current', current);
    if (current) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => b.intersectionRatio-a.intersectionRatio)[0];
    if (visible) activate(visible.target.id);
  }, { rootMargin: '-20% 0px -55% 0px', threshold: [0, .15, .35, .6] });
  sections.forEach(section => observer.observe(section));
})();


// Play the decorative loop only while its section is visible, avoiding offscreen decoding.
(() => {
 const video=document.querySelector('.contact-decorative-video');
 if(!video)return;
 video.playbackRate=0.5;
 video.pause();
 video.preload='metadata';
 if(!('IntersectionObserver' in window)){video.play().catch(()=>{});return}
 const observer=new IntersectionObserver(entries=>{
   const visible=entries[0]?.isIntersecting;
   if(visible){video.play().catch(()=>{});}
   else{video.pause();}
 },{threshold:0.01});
 observer.observe(video);
})();

// Count up the About metrics once when the stats enter the viewport.
(() => {
 const elements=[...document.querySelectorAll('.about-count')];
 if(!elements.length)return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let started=false;
 const animate=()=>{
  if(started)return;started=true;
  if(reduced)return;
  const duration=3000,start=performance.now();
  const tick=now=>{
   const progress=Math.min(1,(now-start)/duration);
   const eased=1-Math.pow(1-progress,3);
   for(const el of elements){
    const target=Number(el.dataset.target);
    el.textContent=Math.min(target,Math.floor(target*eased))+'+';
   }
   if(progress<1)requestAnimationFrame(tick);
  };
  for(const el of elements)el.textContent='0+';
  requestAnimationFrame(tick);
 };
 const stats=document.querySelector('.about-stats');
 if(!stats||!('IntersectionObserver' in window)){animate();return}
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting)){animate();observer.disconnect()}
 },{threshold:.25});
 observer.observe(stats);
})();

// Service titles: staggered Matrix-style character reveal when the section enters view.
(() => {
 const section=document.querySelector('.services-section');
 if(!section)return;
 const titles=[...section.querySelectorAll('.service-item h3')];
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*+-<>/?∆ΩΞ⌘◊※';
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let started=false;
 const reveal=(title,delay)=>{
  const lines=[...title.querySelectorAll('.service-title-line')];
  const originals=lines.map(el=>el.textContent);
  title.setAttribute('aria-label',originals.join(' '));
  if(reduced)return;
  const begin=performance.now()+delay, duration=1050;
  const frame=now=>{
   const progress=Math.min(1,Math.max(0,(now-begin)/duration));
   lines.forEach((el,lineIndex)=>{
    const target=originals[lineIndex];
    const revealCount=Math.floor(Math.max(0,(progress-lineIndex*.13)/(1-lineIndex*.13))*target.length);
    el.textContent=[...target].map((c,i)=>i<revealCount||c===' '?c:alphabet[Math.floor(Math.random()*alphabet.length)]).join('');
   });
   if(progress<1)requestAnimationFrame(frame);
   else lines.forEach((el,i)=>el.textContent=originals[i]);
  };
  requestAnimationFrame(frame);
 };
 const run=()=>{
  if(started)return;started=true;
  titles.forEach((title,i)=>reveal(title,i*190));
 };
 if(!('IntersectionObserver' in window)){run();return}
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting)){run();observer.disconnect()}
 },{threshold:.22});
 observer.observe(section);
})();

// Circular testimonial carousel: every review gets its own indicator position.
(() => {
 const section=document.querySelector('.testimonials-section');
 if(!section)return;
 const viewport=section.querySelector('.testimonials-viewport');
 const track=section.querySelector('.testimonials-track');
 const cards=[...track.querySelectorAll('.testimonial-card')];
 const progress=section.querySelector('.testimonials-progress');
 const count=section.querySelector('.testimonials-count');
 if(!cards.length)return;
 let index=0,visible=4,physical=0,startX=null;
 let clones=[];
 const dots=cards.map((_,i)=>{
  const button=document.createElement('button');
  button.type='button';
  button.setAttribute('aria-label',`Go to review ${i+1}`);
  button.addEventListener('click',()=>go(i));
  progress.appendChild(button);
  return button;
 });
 function step(){
  return cards[0].getBoundingClientRect().width+(parseFloat(getComputedStyle(track).gap)||0);
 }
 function move(animate=true){
  track.style.transition=animate?'':'none';
  track.style.transform=`translate3d(${-physical*step()}px,0,0)`;
  if(!animate){
   // Force the nonanimated reposition before restoring the CSS transition.
   void track.offsetWidth;
   track.style.transition='';
  }
 }
 function update(){
  dots.forEach((button,i)=>button.setAttribute('aria-current',String(i===index)));
  count.textContent=`${String(index+1).padStart(2,'0')} / ${String(cards.length).padStart(2,'0')}`;
 }
 function measure(){
  const nextVisible=window.innerWidth<=600?1:window.innerWidth<=900?2:4;
  if(nextVisible!==visible||!clones.length){
   clones.forEach(el=>el.remove());
   clones=[];
   visible=nextVisible;
   const cloneCount=Math.min(visible,cards.length);
   const before=cards.slice(-cloneCount).map(card=>card.cloneNode(true));
   const after=cards.slice(0,cloneCount).map(card=>card.cloneNode(true));
   before.forEach(card=>{card.setAttribute('aria-hidden','true');card.inert=true});
   track.prepend(...before);
   after.forEach(card=>{card.setAttribute('aria-hidden','true');card.inert=true;track.appendChild(card)});
   clones=[...before,...after];
  }
  physical=Math.min(visible,cards.length)+index;
  move(false);
  update();
 }
 function go(next){
  const total=cards.length;
  if(next===index+1){index=(index+1)%total;physical++}
  else if(next===index-1){index=(index-1+total)%total;physical--}
  else{
   index=((next%total)+total)%total;
   physical=Math.min(visible,total)+index;
  }
  move();
  update();
 }
 track.addEventListener('transitionend',event=>{
  if(event.target!==track||event.propertyName!=='transform')return;
  const offset=Math.min(visible,cards.length);
  if(physical>=offset+cards.length||physical<offset){
   physical=offset+index;
   move(false);
  }
 });
 section.querySelector('.testimonials-prev').addEventListener('click',()=>go(index-1));
 section.querySelector('.testimonials-next').addEventListener('click',()=>go(index+1));
 viewport.addEventListener('touchstart',e=>{startX=e.touches[0].clientX},{passive:true});
 viewport.addEventListener('touchend',e=>{
  if(startX===null)return;
  const delta=e.changedTouches[0].clientX-startX;
  if(Math.abs(delta)>35)go(index+(delta<0?1:-1));
  startX=null;
 },{passive:true});
 viewport.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'){go(index+1);e.preventDefault()}
  if(e.key==='ArrowLeft'){go(index-1);e.preventDefault()}
 });
 window.addEventListener('resize',measure,{passive:true});
 // Cloned cards are not part of the translation dictionary's original DOM nodes.
 // Recreate them after the source cards have been translated.
 document.addEventListener('portfolio:languagechange',()=>{
  clones.forEach(card=>card.remove());
  clones=[];
  measure();
  dots.forEach((button,i)=>button.setAttribute('aria-label',
   document.documentElement.lang==='uk'?`Перейти до відгуку ${i+1}`:`Go to review ${i+1}`));
 });
 measure();
})();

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

// v59: reveal the About headline with the same cipher-like character effect as hero.
(() => {
 const el=document.querySelector('.about-scramble');if(!el)return;
 const originalEnglish='WALKING ON';
 const originalUkrainian='РУХАЮСЬ ДАЛІ';
 let original=document.documentElement.lang==='uk'?originalUkrainian:originalEnglish;
 document.addEventListener('portfolio-language-change',()=>{original=document.documentElement.lang==='uk'?originalUkrainian:originalEnglish;el.textContent=original;el.setAttribute('aria-label',original);});
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*';
 let played=false;
 const observer=new IntersectionObserver(entries=>{
   if(!entries.some(e=>e.isIntersecting)||played)return;played=true;observer.disconnect();
   const start=performance.now();const duration=1300;
   function frame(now){
     const p=Math.min(1,(now-start)/duration);
     el.textContent=[...original].map((char,i)=>{
       if(char===' ')return ' ';
       if(p>=Math.min(1,(i+1)/original.length*.82+.15))return char;
       return alphabet[Math.floor(Math.random()*alphabet.length)];
     }).join('');
     if(p<1)requestAnimationFrame(frame);else el.textContent=original;
   }
   requestAnimationFrame(frame);
 },{threshold:.25});observer.observe(el);
})();

/* v70: measure pill geometry instead of relying on viewport breakpoints. */
(() => {
  const group=document.querySelector('.work-intro-left .tags');
  const column=document.querySelector('.work-intro-left');
  if(!group||!column||!('ResizeObserver' in window))return;
  const fit=()=>{
    if(window.innerWidth<=760){group.style.removeProperty('--pill-fit-scale');return;}
    const pills=[...group.children];
    const naturalRight=Math.max(540,...pills.map(p=>p.offsetLeft+p.offsetWidth+26));
    const available=Math.max(1,column.clientWidth-60);
    group.style.setProperty('--pill-fit-scale',String(Math.min(1,available/naturalRight)));
  };
  new ResizeObserver(fit).observe(column);
  window.addEventListener('load',fit,{once:true});
  document.fonts?.ready.then(fit);
  fit();
})();

/* v71: mark the initial pill cascade complete so pointer leave cannot restart it. */
(() => {
  const group=document.querySelector('.work-intro .tags');
  if(!group)return;
  const last=group.lastElementChild;
  if(!last)return;
  last.addEventListener('animationend',event=>{
    if(event.target===last && event.animationName==='service-pill-drop'){
      group.classList.add('is-settled');
    }
  });
})();

/* About stats: daily experience count and playful never-counted project counter. */
(() => {
 const days=document.getElementById('experience-days');
 const projects=document.getElementById('project-random-count');
 if(!days&&!projects)return;
 // 5478 days on 2026-11-04; UTC calendar dates avoid DST drift.
 const baseline=Date.UTC(2026,10,4),dayMs=86400000;
 const updateDays=()=>{
  if(!days)return;
  const now=new Date();
  const today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());
  days.textContent=String(5478+Math.floor((today-baseline)/dayMs));
 };
 updateDays();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateDays()});
 window.addEventListener('focus',updateDays);
 if(!projects)return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let value=350,direction=1,last=0,hold=0,raf=0,visible=false,speed=140,nextSpeedChange=0;
 let questionIndex=0,nextQuestionShift=0,nextSpecial=0,specialUntil=0;
 const animate=now=>{
  if(!visible||document.hidden||reduced.matches){raf=0;return;}
  if(!last)last=now;
  const delta=Math.min(now-last,100);last=now;
  if(now>=hold){
   if(now>=nextSpeedChange){speed=45+Math.random()*330;nextSpeedChange=now+350+Math.random()*1050;}
   value+=direction*speed*delta/1000;
   if(value>=500){value=500;direction=-1;hold=now+100+Math.random()*400;}
   if(value<=200){value=200;direction=1;hold=now+100+Math.random()*400;}
   if(now>=nextQuestionShift){questionIndex=(questionIndex+1)%3;nextQuestionShift=now+800;}
   const digits=String(Math.round(value)).split("");
   digits[questionIndex]="?";
   if(!nextSpecial)nextSpecial=now+6000;
   if(now>=nextSpecial){specialUntil=now+1200;nextSpecial=now+8000+Math.random()*3000;}
   const specialRemaining=specialUntil-now;
   projects.textContent=specialRemaining>600?"500":specialRemaining>0?"???":digits.join("");
  }
  raf=requestAnimationFrame(animate);
 };
 const start=()=>{if(!visible||document.hidden||reduced.matches||raf)return;last=0;raf=requestAnimationFrame(animate)};
 const stop=()=>{cancelAnimationFrame(raf);raf=0;last=0};
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)start();else stop()},{threshold:.1}).observe(projects);
 else{visible=true;start()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else start()});
 reduced.addEventListener?.('change',()=>{if(reduced.matches)stop();else start()});
})();


// Homepage work tiles: a subtle downward landing, revealed one visible row at a time.
(() => {
  const grid = document.querySelector('.selected-works-grid');
  if (!grid || !('IntersectionObserver' in window) ||
      !Element.prototype.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cards = [...grid.querySelectorAll(':scope > .project-card')];
  const pending = new Set(cards);
  const animations = new Map();
  const reveal = (card, delay = 0) => {
    if (!pending.delete(card)) return;
    observer.unobserve(card);
    card.style.removeProperty('opacity');
    const animation = card.animate([
      { opacity: 0, transform: 'translateY(-24px)', offset: 0 },
      { opacity: 1, transform: 'translateY(2px)', offset: .78 },
      { opacity: 1, transform: 'translateY(0)', offset: 1 }
    ], { duration: 560, delay, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'backwards' });
    animations.set(card, animation);
    animation.onfinish = animation.oncancel = () => animations.delete(card);
  };
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting && pending.has(entry.target))
      .map(entry => entry.target);
    const rows = [...new Set(visible.map(card => card.offsetTop))].sort((a,b) => a-b);
    rows.forEach((top, rowIndex) => {
      cards.filter(card => pending.has(card) && card.offsetTop === top)
        .forEach((card, columnIndex) => reveal(card, rowIndex * 130 + columnIndex * 65));
    });
  }, { threshold: .08 });
  cards.forEach(card => {
    card.style.opacity = '0';
    observer.observe(card);
    card.addEventListener('focusin', () => {
      if (pending.has(card)) reveal(card);
      animations.get(card)?.finish();
    });
  });
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', event => {
    if (!event.matches) return;
    observer.disconnect();
    pending.forEach(card => card.style.removeProperty('opacity'));
    pending.clear();
    animations.forEach(animation => animation.cancel());
  });
})();
