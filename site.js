// Shared behaviour: moving book covers, the homepage shelf, scroll reveals.
(()=>{
const root=document.documentElement,reduced=matchMedia('(prefers-reduced-motion: reduce)');
const store={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}};
let still=reduced.matches||store.get('still')==='1';

/* ---------- moving covers: the art itself lives in covers.js ---------- */
const covers=new Map(),active=new Set();let clock=0,last=0,raf=0,cost=0;
function tick(now){
 raf=0;if(still||document.hidden||!active.size)return;
 raf=requestAnimationFrame(tick);
 if(now-last<(cost<5?12:30))return;
 clock+=Math.min(.06,(now-last)/1000);last=now;
 const a=performance.now();active.forEach(b=>covers.get(b)(clock));cost+=(performance.now()-a-cost)*.15;
}
const wake=()=>{if(!raf&&!still&&!document.hidden&&active.size){last=performance.now();raf=requestAnimationFrame(tick)}};
const play=(b,yes,make=el=>Covers.mount(el))=>{if(yes){if(!covers.has(b))covers.set(b,make(b));active.add(b)}else active.delete(b);wake()};
document.addEventListener('visibilitychange',wake);

/* ---------- a book leans toward the pointer ---------- */
function lean(area,get){
 area.addEventListener('pointermove',e=>{
  if(still||e.pointerType!=='mouse')return;const b=get();if(!b)return;const r=area.getBoundingClientRect();
  b.style.setProperty('--ty',((e.clientX-r.left)/r.width*2-1)*11+'deg');b.style.setProperty('--tx',-((e.clientY-r.top)/r.height*2-1)*7+'deg')});
 area.addEventListener('pointerleave',()=>{const b=get();if(b){b.style.removeProperty('--tx');b.style.removeProperty('--ty')}});
}

window.Site={store,play,lean,isStill:()=>still,now:()=>clock,forget:b=>{active.delete(b);covers.delete(b)}};

/* ---------- a paper's own page ---------- */
const own=document.querySelector('.paperHead .book');
if(own){
 store.set('paper',own.dataset.cover);
 const first=Covers.mount(own);covers.set(own,first);first(1.9);addEventListener('resize',()=>{if(still)first(1.9)});
 new IntersectionObserver(([e])=>play(own,e.isIntersecting)).observe(own);
 lean(own,()=>own);
 const bar=document.createElement('div');bar.id='progress';document.body.prepend(bar);
 const grow=()=>{const m=root.scrollHeight-innerHeight;bar.style.transform='scaleX('+(m>0?Math.min(1,scrollY/m):0)+')'};
 addEventListener('scroll',grow,{passive:true});addEventListener('resize',grow);grow();
}

/* ---------- scroll reveals: only what starts below the fold ---------- */
if(!still&&'IntersectionObserver'in window){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -7% 0px'});
 const below=el=>el.getBoundingClientRect().top>innerHeight*.94;
 document.querySelectorAll('section,.chapter').forEach(s=>{if(below(s)){s.classList.add('lined');io.observe(s)}});
 document.querySelectorAll('section>h2,.chapter>h2,.topic,.paper,section>div>p,.chapter>div>p,.chapter .engage-block,section>div>details,.chapter>div>details,.end,.next').forEach(el=>{
  if(!below(el))return;const i=[...el.parentNode.children].indexOf(el);
  el.style.setProperty('--d',Math.min(i,4)*.05+'s');el.classList.add('rv');io.observe(el)});
}

/* ---------- menu highlight ---------- */
const links=[...document.querySelectorAll('nav a[href^="#"]')];
if(links.length){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>{if(a.hash==='#'+e.target.id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}),{rootMargin:'-35% 0px -60% 0px'});
 links.forEach(a=>{const t=a.hash.length>1&&document.getElementById(a.hash.slice(1));if(t)io.observe(t)});
 const top=document.querySelector('.hero');if(top)io.observe(top);   // back at the top: nothing stays highlighted
}

/* ---------- leaving a page where the browser can't morph covers itself ---------- */
if(!('onpagereveal'in window)||location.protocol==='file:')document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]');
 if(!a||still||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||a.target||a.hasAttribute('download')||!/\.html/.test(a.getAttribute('href'))||a.origin!==location.origin&&location.protocol!=='file:'||a.pathname===location.pathname)return;
 e.preventDefault();document.body.classList.add('leaving');setTimeout(()=>location.href=a.href,210);
});
addEventListener('pageshow',()=>document.body.classList.remove('leaving'));

/* ---------- pause everything ---------- */
const button=document.querySelector('.motion');
if(button){
 if(reduced.matches)button.hidden=true;
 const label=()=>button.textContent=still?'Play motion':'Pause motion';label();
 button.onclick=()=>{still=!still;store.set('still',still?'1':'0');label();wake()};
}
})();
