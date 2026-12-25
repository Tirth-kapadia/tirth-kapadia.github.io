// A book you can read: pages bend as they turn, by click, key, drag or swipe.
// Flip is the book itself; below it, a paper page puts its own full text into one.
(()=>{
const {sin,PI,max,min,abs,floor,round,pow}=Math,clamp=(v,a=0,b=1)=>max(a,min(b,v));
const div=(c,t)=>{const e=document.createElement('div');if(c)e.className=c;if(t!=null)e.textContent=t;return e};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const still=()=>window.Site?Site.isStill():reduced.matches;
const soft=k=>k<.5?4*k*k*k:1-pow(2-2*k,3)/2,out=k=>1-pow(1-k,3);

/* Page i: 0 lies on the right of the first opening. With two pages side by side, odd pages lie on the left.
   o = {size() -> {W,H,two}, count(), make(i), hard(i), moved(at)} */
function Flip(host,o){
 host.classList.add('flip');
 const stage=div('stage'),tome=div('tome'),L=div('half l'),R=div('half r'),eL=div('edge l'),eR=div('edge r');
 tome.append(eL,eR,L,R);stage.append(tome);host.append(stage);
 let W=0,H=0,two=true,n=0,at=0,leaf=null,raf=0,safety=0;
 const last=()=>two?floor(n/2):n-1,ids=a=>two?[2*a-1,2*a]:[-1,a],has=i=>i>=0&&i<n;
 const page=i=>has(i)?o.make(i):div('pg bare');
 const put=(box,i)=>{if(box._i===i)return;box._i=i;box.classList.toggle('none',!has(i));box.replaceChildren(...(has(i)?[page(i)]:[]),div('cast'))};
 // A closed book sits in the middle; it slides over as it opens.
 const lean=a=>{if(!two)return 0;const[l,r]=ids(a),d=window.devicePixelRatio||1,half=round(W/2*d)/d;return has(l)?has(r)?0:half:-half};
 const slide=x=>tome.style.transform=x?'translateX('+x+'px)':'';
 // Pictures of pages are only sharp when they start on a whole screen pixel.
 const snap=()=>{stage.style.left=stage.style.top='';const d=window.devicePixelRatio||1,r=stage.getBoundingClientRect(),x=(r.left+scrollX)*d,y=(r.top+scrollY)*d;stage.style.left=(round(x)-x)/d+.004+'px';stage.style.top=(round(y)-y)/d+.004+'px'};
 // A scrollbar that appears moves the book by part of a pixel.
 if(o.exact&&window.ResizeObserver)new ResizeObserver(()=>{if(!leaf)snap()}).observe(host);
 function rest(){
  const[l,r]=ids(at);put(L,l);put(R,r);slide(lean(at));tome.classList.remove('turning');
  const k=last()?at/last():0;eL.style.width=(two&&has(l)?2+9*k:0)+'px';eR.style.width=(has(r)?2+9*(1-k):0)+'px';if(o.exact)snap();
  o.moved&&o.moved(at);
 }
 function lift(to){
  const fwd=to>at,a=min(at,to),b=max(at,to),front=ids(a)[1],back=two?ids(b)[0]:-2;
  put(L,ids(a)[0]);put(R,ids(b)[1]);
  const hard=!!(o.hard&&o.hard(front)),N=hard?1:W>420?10:6,sw=W/N,root=div('leaf'+(hard?' hard':'')),F=page(front),B=page(back),segs=[];
  let into=root;
  for(let i=0;i<N;i++){
   const s=div('seg'),f=div('f'),k=div('f k');s.style.left=(i?sw:0)+'px';f.style.width=k.style.width=sw+(i<N-1?.7:0)+'px';if(i<N-1)k.style.left='0';
   [[f,F,-i*sw],[k,B,-(W-(i+1)*sw)+(i<N-1?.7:0)]].forEach(([box,src,x])=>{const w=div('slip');w.style.left=x+'px';w.append(i===N-1?src:src.cloneNode(true));box.append(w,div('dim a'),div('dim b'))});
   s.append(f,k);into.append(s);into=s;segs.push({s,fa:f.children[1],fb:f.children[2],ka:k.children[1],kb:k.children[2]});
  }
  root.style.left=(two?W:0)+'px';tome.append(root);tome.classList.add('turning');
  leaf={to,from:at,fwd,a,b,t:fwd?0:1,N,hard,segs,root,ok:false,peek:false};pose(leaf.t);
 }
 function pose(t){
  leaf.t=t;const N=leaf.N,bow=leaf.hard?0:36*sin(2*PI*t)+13*sin(PI*t),turn=i=>clamp(180*t+bow*((i+.5)/N*2-1),0,180);let before=0;
  leaf.segs.forEach((g,i)=>{const A=turn(i),e0=turn(i-.5),e1=turn(i+.5);g.s.style.transform='rotateY('+(before-A).toFixed(3)+'deg)';before=A;
   const lit=a=>(.34*sin(min(a,90)*PI/180)).toFixed(3);g.fa.style.opacity=lit(e0);g.fb.style.opacity=lit(e1);g.ka.style.opacity=lit(180-e1);g.kb.style.opacity=lit(180-e0)});
  const s=sin(PI*t);R.lastChild.style.opacity=(.5*s*(1-t*.6)).toFixed(3);L.lastChild.style.opacity=(.5*s*t).toFixed(3);
  slide(lean(leaf.a)+(lean(leaf.b)-lean(leaf.a))*soft(t));
 }
 function settle(ok){cancelAnimationFrame(raf);clearTimeout(safety);if(!leaf)return;at=ok?leaf.to:leaf.from;leaf.root.remove();leaf=null;rest()}
 function aim(goal,then,ease=soft){
  cancelAnimationFrame(raf);clearTimeout(safety);const f=leaf.t,d=max(140,(leaf.hard?1100:900)*pow(abs(goal-f),.6)),t0=performance.now();let done=false;
  const end=()=>{if(done)return;done=true;cancelAnimationFrame(raf);clearTimeout(safety);if(leaf)pose(goal);then&&then()};
  if(still()||document.hidden)return end();
  const step=now=>{if(done||!leaf)return;const k=clamp((now-t0)/d);pose(f+(goal-f)*ease(k));k<1?raf=requestAnimationFrame(step):end()};
  raf=requestAnimationFrame(step);safety=setTimeout(end,d+500);
 }
 const run=(ok,ease)=>{leaf.ok=ok;leaf.peek=false;aim(ok===leaf.fwd?1:0,()=>settle(ok),ease)};
 function go(to){
  to=clamp(to,0,last());
  if(leaf&&leaf.to===to){if(!leaf.ok)run(true);return}      // already on its way there
  if(leaf&&leaf.from===to&&leaf.ok)return run(false);       // changed their mind: it turns back
  if(leaf)settle(leaf.ok);if(to===at)return;lift(to);run(true);
 }
 /* pointer: swipe anywhere on touch; with a mouse only the outer edge turns pages, so text can still be selected */
 let grab=null;
 const vv=window.visualViewport,zoomed=()=>!!vv&&vv.scale>1.05,free=()=>host.classList.toggle('free',zoomed());if(vv){vv.addEventListener('resize',free);free()}
 const spot=e=>{const r=tome.getBoundingClientRect(),x=e.clientX-r.left,w=two?2*W:W,z=e.pointerType==='mouse'||e.type==='mousedown'?min(44,W*.08):min(52,W*.13);if(x<0||x>w||e.clientY<r.top||e.clientY>r.bottom)return 0;
  if(two&&at===0)return x>W?1:0;return x>w-z&&(!two||has(ids(at)[1]))?1:x<z||two&&at===last()&&!has(ids(at)[1])&&x<z?-1:0};
 const can=d=>d&&at+d>=0&&at+d<=last();
 stage.addEventListener('pointermove',e=>{
  if(grab&&grab.id===e.pointerId){
   const dx=e.clientX-grab.x,dy=e.clientY-grab.y;
   if(!grab.on){
    if(abs(dx)<9||abs(dx)<abs(dy)*1.2)return;const d=dx<0?1:-1;if(!can(d)||grab.zone&&grab.zone!==d){grab=null;return}
    if(leaf&&!(leaf.peek&&leaf.to===at+d))settle(leaf.ok);if(!can(d)){grab=null;return}
    if(!leaf)lift(at+d);cancelAnimationFrame(raf);clearTimeout(safety);leaf.peek=false;grab.on=true;grab.t=leaf.t;grab.x=e.clientX;try{stage.setPointerCapture(e.pointerId)}catch(x){}return}
   if(!leaf){grab=null;return}
   grab.v=.7*(grab.v||0)+.3*(e.clientX-(grab.px??e.clientX))/max(1,e.timeStamp-(grab.pt??e.timeStamp-16));grab.px=e.clientX;grab.pt=e.timeStamp;
   pose(clamp(grab.t-dx/(W*(two?1.7:1.05)),.001,.999));return}
  if(e.pointerType!=='mouse'||grab)return;
  const z=spot(e),d=can(z)?z:0;stage.style.cursor=d?'pointer':'';
  if(still()||e.buttons||!leaf&&!getSelection().isCollapsed)return;
  if(d&&!leaf&&!(two&&at===0)){lift(at+d);leaf.peek=true;aim(d>0?.06:.94,null,out)}
  else if(leaf&&leaf.peek&&leaf.to!==at+d)run(false,out);
 });
 stage.addEventListener('pointerleave',()=>{if(grab&&!grab.on)grab=null;if(leaf&&leaf.peek&&!grab)run(false,out)});
 stage.addEventListener('mousedown',e=>{if(spot(e)&&!e.target.closest('a'))e.preventDefault()});
 stage.addEventListener('pointerdown',e=>{if(e.button||!e.isPrimary){const g=grab;grab=null;if(g&&g.on&&leaf)run(false,out);return}
  if(e.pointerType!=='mouse'&&zoomed()){grab=null;return}const z=spot(e);if(e.pointerType==='mouse'&&!z)return;grab={id:e.pointerId,x:e.clientX,y:e.clientY,zone:e.pointerType==='mouse'?z:0,tap:z}});
 const drop=(e,cancel)=>{
  if(!grab||grab.id!==e.pointerId)return;const g=grab;grab=null;
  if(g.on){if(!leaf)return;const v=g.v||0,far=leaf.fwd?leaf.t>.32:leaf.t<.68,flick=leaf.fwd?v<-.35:v>.35,back=leaf.fwd?v>.35:v<-.35;run(!cancel&&(flick||far&&!back),out);return}
  if(!cancel&&g.tap&&!e.target.closest('a'))go((leaf&&leaf.ok?leaf.to:at)+g.tap)};
 stage.addEventListener('pointerup',e=>drop(e,false));stage.addEventListener('pointercancel',e=>drop(e,true));
 function build(to){
  if(leaf)settle(leaf.ok);if(to==null)to=at;({W,H,two}=o.size());if(!o.exact){W=floor(W);H=floor(H)}host.style.setProperty('--W',W+'px');host.style.setProperty('--H',H+'px');host.classList.toggle('one',!two);
  if(o.lay)o.lay(W,H,two);n=o.count();L._i=R._i=null;at=clamp(typeof to==='function'?to(two):to,0,last());rest();
 }
 return{go,build,rest:()=>{if(leaf)settle(leaf.ok)},next:()=>go((leaf&&leaf.ok?leaf.to:at)+1),prev:()=>go((leaf&&leaf.ok?leaf.to:at)-1),get at(){return at},get last(){return last()},get two(){return two},
  of:i=>two?floor((i+1)/2):i,seen:()=>ids(at).filter(has),refresh(i,f){host.querySelectorAll('[data-page="'+i+'"]').forEach(f)},hold(t){if(leaf){cancelAnimationFrame(raf);clearTimeout(safety);pose(t)}},lift:to=>{if(leaf)settle(false);if(to!==at)lift(to)},drop:()=>leaf&&settle(false)};
}
window.Flip=Flip;

/* ---------- the paper's own page ---------- */
const box=document.getElementById('full-text'),cover=document.querySelector('.paperHead .book');
if(!box||!cover||!window.Site)return;
const text=box.querySelector('.fulltext'),side=box.querySelector('.side'),source=[...text.firstElementChild.children],name=cover.querySelector('span').textContent.trim();
const button=(c,t,label)=>{const b=document.createElement('button');b.type='button';b.className=c;b.textContent=t;if(label)b.setAttribute('aria-label',label);return b};
const tools=div('tools'),wide=button('wide','Full screen'),mode=button('mode','Plain text');tools.append(wide,mode);side.firstElementChild.after(tools);
const reader=div('reader'),host=div(),rail=div('rail'),back=button('turn','\u2039','Previous page'),where=div('where'),on=button('turn','\u203a','Next page');
where.setAttribute('aria-live','polite');rail.append(back,where,on);reader.append(host,rail);reader.setAttribute('role','group');reader.setAttribute('aria-label',name);
let big=null,faces=[],pages=[],blocks=[],inner=0,room=0,opened=false,book=null,asBook=false;

/* The cover is the same live cover as at the top of the page. */
const jacket=cover.cloneNode(true);jacket.classList.add('jacket');jacket.removeAttribute('data-tilt');const art=Covers.mount(jacket),live=on=>Site.play(jacket,on,()=>art);

/* Lay the text out once at the page's width, then cut it between lines. */
function lay(W,H,two){
 const px=W>470?46:W>380?34:W>290?22:18,top=W>380?66:52,foot=W>380?54:42;inner=W-2*px;room=H-top-foot;
 host.style.setProperty('--px',px+'px');host.style.setProperty('--top',top+'px');
 const probe=div('pg probe'),body=div('body');body.style.width=inner+'px';probe.append(body);
 blocks=source.map(b=>{const c=b.cloneNode(true);c.removeAttribute('id');body.append(c);return{el:c,h:/^H/.test(b.tagName)?+b.tagName[1]:0,id:b.id}});
 const p1=blocks.find(b=>b.el.tagName==='P');if(p1&&two)p1.el.classList.add('first');
 host.append(probe);
 const zero=body.getBoundingClientRect().top,lines=[],range=document.createRange();
 blocks.forEach((b,i)=>{
  const r=b.el.getBoundingClientRect(),cs=getComputedStyle(b.el),lh=parseFloat(cs.lineHeight);b.top=r.top-zero;b.pad=cs.paddingTop;
  const spans=[],walk=document.createTreeWalker(b.el,NodeFilter.SHOW_TEXT);
  while(walk.nextNode()){if(!walk.currentNode.data.trim())continue;range.selectNodeContents(walk.currentNode);for(const q of range.getClientRects())if(q.width&&!(b===p1&&q.height>lh*1.35))spans.push([q.top-zero,q.bottom-zero])}
  spans.sort((x,y)=>x[0]-y[0]);let cur=null;b.from=lines.length;
  for(const[s,e]of spans){if(cur&&s<cur.y1-4)cur.y1=max(cur.y1,e);else{cur={y0:s,y1:e,b:i};lines.push(cur)}}
  b.to=lines.length-1;
 });
 pages=[];let i=0;
 while(i<lines.length){
  const y=lines[i].y0-3;let j=i;while(j<lines.length&&lines[j].y1-y<=room)j++;
  if(j===i)j++;
  if(j<lines.length){
   const start=j;
   for(let q=0;q<6;q++){const b=blocks[lines[j].b],p=blocks[lines[j-1].b];
    if(p.h)j=p.from;                                         // a heading never stays alone at the bottom
    else if(j===p.from+1&&p.to>p.from&&p===b)j=p.from;       // nor the first line of a paragraph
    else if(j===b.to&&b.to-b.from>2&&p===b)j--;              // nor the last line alone at the top
    else break;if(j<=i+2){j=start;break}}
  }
  pages.push({y,end:j<lines.length?lines[j].y0-3:lines[lines.length-1].y1+4,cut:lines[j-1].y1+4,from:lines[i].b,to:lines[j-1].b,line:i,lines:j-i});i=j;
 }
 /* where a paragraph is split over two pages: the letter each page starts with and stops before */
 const letter=(b,y)=>{const w=document.createTreeWalker(b.el,NodeFilter.SHOW_TEXT);let sum=0;
  while(w.nextNode()){const t=w.currentNode,past=k=>{for(;k<t.length;k++){range.setStart(t,k);range.setEnd(t,k+1);const q=range.getClientRects();for(const r of q)if(r.width)return(r.top+r.bottom)/2-zero>=y}return true};
   let lo=0,hi=t.length;while(lo<hi){const m=lo+hi>>1;past(m)?hi=m:lo=m+1}
   if(lo<t.length&&t.data.slice(lo).trim())return sum+lo;sum+=t.length}return sum};
 pages.forEach((p,k)=>{const n=pages[k+1];if(n&&lines[n.line].b===p.to&&n.line>blocks[p.to].from){const c=letter(blocks[p.to],n.y);p.stop=c;n.start=c}});
 probe.remove();blocks.forEach(b=>b.el.remove());
 pages.forEach((p,k)=>{let h='';for(let b=0;b<=p.from;b++)if(blocks[b].h===3)h=blocks[b].el.textContent;if(!h){const f=blocks.find(b=>b.h===3);h=f?f.el.textContent:''}p.head=h;p.no=k+1});
 /* long contents run on to a second page */
 const toc=blocks.filter(b=>b.h===3),lists=[];
 for(let a=0;a<toc.length;){const e=index(toc.slice(a),!a);host.append(e);const base=e.getBoundingClientRect().top;let z=0;for(const li of e.querySelectorAll('li')){if(z&&li.getBoundingClientRect().bottom-base>H-27)break;z++}e.remove();lists.push({k:'list',part:toc.slice(a,a+z),first:!a});a+=z}
 faces=[{k:'jacket'},...(two?[{k:'plate'}]:[]),...lists,...pages.map(p=>({k:'text',p}))];if(two&&faces.length%2===0)faces.push({k:'end'});
}
const faceOf=id=>{const b=blocks.findIndex(b=>b.id===id),p=pages.find(p=>b<=p.to&&blocks[b].from>=p.line&&blocks[b].from<p.line+p.lines);return p?faces.findIndex(f=>f.p===p):-1};
function index(part,first){
 const e=div('pg list'),l=document.createElement('ol');l.className='index';
 part.forEach(b=>{const q=faceOf(b.id),li=document.createElement('li'),a=document.createElement('a'),s=document.createElement('span'),no=document.createElement('small');a.href='#'+b.id;a.dataset.go=b.id;s.textContent=b.el.textContent;no.textContent=faces[q]&&faces[q].p?faces[q].p.no:'888';a.append(s,no);li.append(a);l.append(li)});
 if(first)e.append(div('name',name));e.append(div('cap','Contents'),l);return e;
}
/* the part of a paragraph that is printed on the neighbouring page keeps its space but is not read, copied or found here */
function veil(e,a,z){
 const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),all=[];while(w.nextNode())all.push(w.currentNode);let sum=0;
 for(let t of all){const n=t.length,x=max(0,a-sum),y=min(n,z-sum);sum+=n;if(x>=y)continue;if(y<n)t.splitText(y);if(x>0)t=t.splitText(x);const s=document.createElement('span');s.className='veil';t.replaceWith(s);s.append(t)}
}
function make(i){
 const f=faces[i];if(f.k==='jacket')return jacket;
 const e=f.k==='list'?index(f.part,f.first):div('pg '+f.k);e.dataset.page=i;
 if(f.k==='plate'){e.style.cssText=cover.getAttribute('style');e.append(div('by','Tirth Kapadia'))}
 if(f.k==='text'){
  const p=f.p,win=div('body win');win.style.height=p.cut-p.y+'px';win.style.width=inner+'px';
  for(let b=p.from;b<=p.to;b++){const c=blocks[b].el.cloneNode(true);c.style.cssText='position:absolute;left:0;margin:0;width:'+inner+'px;top:'+(blocks[b].top-p.y)+'px;padding-top:'+blocks[b].pad;if(b===p.to&&p.stop!=null)veil(c,p.stop,1/0);if(b===p.from&&p.start)veil(c,0,p.start);win.append(c)}
  e.append(div('run',p.no%2?name:p.head),win,div('folio',p.no))}
 return e;
}
function size(){
 const free=(big&&big.open?document.documentElement.clientWidth-(innerWidth>760?90:24):reader.clientWidth)||box.clientWidth,tall=innerHeight-(big&&big.open?innerWidth>760?118:172:150),two=free>=820;
 if(two){const W=floor(min(free/2-12,big&&big.open?620:550)/10)*10;return{W,H:clamp(min(tall,W*1.46),440,860),two}}
 const W=floor(min(free-12,520)/6)*6;return{W,H:clamp(min(tall,W*(W>400?1.55:1.9)),420,760),two};
}
let mark=null;
function moved(at){
 const t=book.seen().map(i=>faces[i]).filter(f=>f&&f.k==='text').map(f=>f.p);
 where.textContent=t.length?(t.length>1?'Pages '+t[0].no+' and '+t[1].no:'Page '+t[0].no)+' of '+pages.length:at?'Contents':name;
 back.disabled=at<=0;on.disabled=at>=book.last;live(at===0&&asBook&&!document.hidden&&near);if(at===0)art(Site.now()||1.9);
 if(t.length){const l=t[0];mark={b:l.from,f:(l.y-blocks[l.from].top)}}else mark=null;
}
const again=()=>{book.rest();const m=mark,was=book.at;book.build(two=>{if(!m)return min(was,1);const y=blocks[m.b].top+max(0,m.f)*.98;let p=pages.findIndex(p=>m.b<=p.to&&y<p.end);if(p<0)p=0;return book.of(faces.findIndex(f=>f.p===pages[p]))})};
let near=false,held=[0,0];
function show(book_,keep){
 asBook=book_;box.classList.toggle('asbook',asBook);mode.textContent=asBook?'Plain text':'Read as a book';wide.hidden=!asBook||!window.HTMLDialogElement;reader.hidden=!asBook;
 if(asBook){if('onbeforematch'in window)text.setAttribute('hidden','until-found');else text.hidden=true}else text.hidden=false;
 if(keep)Site.store.set('fulltext',asBook?'book':'plain');
 if(asBook){if(!book){book=Flip(host,{size,lay,count:()=>faces.length,make,hard:i=>i===0,moved});book.build(0)}else again();held=[innerWidth,innerHeight];
  if(opened&&book.at===0)book.go(1)}
 else if(book)live(false);
}
side.after(reader);
let found=-1e4;text.addEventListener('beforematch',()=>{found=performance.now();show(false)});                     // Ctrl+F finds words in every page: the plain text opens at the match
mode.onclick=()=>{if(big&&big.open)big.close();show(!asBook,true)};
back.onclick=()=>book.prev();on.onclick=()=>book.next();
host.addEventListener('click',e=>{const a=e.target.closest('a[data-go]');if(!a)return;e.preventDefault();e.stopPropagation();const f=faceOf(a.dataset.go);if(f>=0)book.go(book.of(f))});
const arrow=e=>{if(!asBook||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest&&e.target.closest('input,textarea,select,summary'))return;
 if(!(big&&big.open)){const r=host.getBoundingClientRect();if(r.bottom<innerHeight*.35||r.top>innerHeight*.65)return}
 if(e.key==='ArrowRight')book.next();else if(e.key==='ArrowLeft')book.prev();else return;e.preventDefault()};
document.addEventListener('keydown',arrow);
/* A link to a section opens the book at that page. */
addEventListener('hashchange',()=>{if(!asBook&&performance.now()-found<600)show(true);const f=asBook&&location.hash.startsWith('#t-')?faceOf(location.hash.slice(1)):-1;if(f<0)return;opened=true;book.go(book.of(f));reader.scrollIntoView({block:'center'})});
/* Full screen: the same book on a dark table. */
wide.onclick=()=>{
 if(!big){big=document.createElement('dialog');big.id='desk';big.setAttribute('aria-label',name);const x=button('shut','Close');x.onclick=()=>big.close();big.append(x);document.body.append(big);
  big.addEventListener('close',()=>{side.after(reader);document.documentElement.style.overflow='';if(asBook)again();held=[innerWidth,innerHeight];wide.focus({preventScroll:true})})}
 big.append(reader);big.showModal();document.documentElement.style.overflow='hidden';on.focus({preventScroll:true});again();if(book.at===0)book.go(1);opened=true};
let later=0;addEventListener('resize',()=>{clearTimeout(later);later=setTimeout(()=>{if(!asBook)return;if(innerWidth===held[0]&&abs(innerHeight-held[1])<140)return;held=[innerWidth,innerHeight];again()},180)});
new IntersectionObserver(([e])=>{near=e.isIntersecting;if(book&&asBook)live(near&&book.at===0)}).observe(host);
/* It opens by itself the first time you reach it. */
new IntersectionObserver((es,io)=>{if(!es.some(e=>e.isIntersecting)||!asBook||opened)return;opened=true;io.disconnect();setTimeout(()=>{if(asBook&&book.at===0)book.go(1)},still()?0:650)},{threshold:.55}).observe(host);
show(Site.store.get('fulltext')!=='plain'&&!location.hash.startsWith('#t-'));
document.fonts&&document.fonts.ready.then(()=>{if(asBook&&document.fonts.size)again()});
window.PaperBook={get book(){return book},get pages(){return pages},get faces(){return faces},make};
})();
