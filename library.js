// Homepage only: the bookshelf, the open book, the lamp and the live scenes.
(()=>{
const lib=document.getElementById('library');if(!lib)return;
const {store,play,forget,isStill}=Site,root=document.documentElement,{sin,cos,PI,max,min,abs,hypot}=Math;

/* ---------- the shelf ---------- */
const vols=[...lib.querySelectorAll('.vol[data-cover]')],wip=lib.querySelector('.wip'),art=v=>v.querySelector('.book');
let seen=true,src=null;
const refresh=()=>vols.forEach(v=>play(art(v),!src&&seen&&(v.matches(':hover')||v.matches(':focus-visible'))));
vols.forEach(v=>{['pointerenter','pointerleave','focus','blur'].forEach(n=>v.addEventListener(n,refresh));v.addEventListener('dragstart',e=>e.preventDefault())});
const mark=()=>vols.forEach(v=>v.classList.toggle('last',v.dataset.cover===store.get('paper')));mark();
new IntersectionObserver(([e])=>{seen=e.isIntersecting;refresh()}).observe(lib);
lib.addEventListener('keydown',e=>{
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
 const all=[...lib.querySelectorAll('.vol')],i=all.indexOf(document.activeElement);if(i<0)return;
 e.preventDefault();all[(i+(e.key==='ArrowRight'?1:-1)+all.length)%all.length].focus()});
if(!isStill()&&store.get('dealt')!=='1'){lib.classList.add('deal');store.set('dealt','1');setTimeout(()=>lib.classList.remove('deal'),1900)}
// The small art on each spine and cover: painted one book at a time so the page never stalls.
const prints=[];let queue=[...vols];
(function next(){const v=queue.shift();if(!v)return;const a=Covers.mount(v.querySelector('em')),b=Covers.mount(art(v));a(1.9);b(1.9);prints.push(()=>{a(1.9);b(1.9)});setTimeout(next,40)})();
let later=0;addEventListener('resize',()=>{clearTimeout(later);later=setTimeout(()=>prints.forEach(p=>p()),200)});

/* ---------- encrypted text ---------- */
const GLYPHS='ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&$@*+=<>/\\|?!:;~^{}[]\u0394\u03a3\u03a8\u03a9\u03bb\u03c0',any=()=>GLYPHS[Math.random()*GLYPHS.length|0];
// Letters settle from left to right out of noise.
function decode(el,text,ms=900){
 if(isStill()){el.textContent=text;return}
 clearInterval(el._t);const t0=performance.now();el.setAttribute('aria-label',text);
 el._t=setInterval(()=>{const k=(performance.now()-t0)/ms*text.length;if(k>=text.length){clearInterval(el._t);el.textContent=text;return}
  el.textContent=[...text].map((c,i)=>c===' '||i<k?c:any()).join('')},45)}
function cipher(box,rows){
 const COLS=27,say=' STILL BEING WRITTEN ',mid=rows>>1,at=(COLS-say.length)/2|0,pre=document.createElement('div');pre.className='cipher';pre.setAttribute('aria-hidden','true');
 const G=Array.from({length:rows},()=>Array.from({length:COLS},()=>Math.random()<.1?' ':any())),lines=G.map(r=>{const d=document.createElement('div');d.textContent=r.join('');pre.append(d);return d});box.append(pre);
 let was=-1;const line=k=>{let a='',b='';for(let i=0;i<COLS;i++){const j=i-at,c=say[j],on=j>=0&&j<say.length&&j<k;if(on&&!b)lines[mid].textContent='';if(on)b+=c;else if(!b)a+=G[mid][i]}
  const e=document.createElement('b');e.textContent=b;lines[mid].replaceChildren(a,e,G[mid].slice(at+b.length+(b?0:COLS)).join(''));if(!b)lines[mid].textContent=G[mid].join('')};
 line(say.length);
 return t=>{const n=t*12|0;if(n===was)return;was=n;
  G.forEach((r,y)=>{for(let q=0;q<3;q++)r[Math.random()*COLS|0]=Math.random()<.1?' ':any();if(y!==mid)lines[y].textContent=r.join('')});
  const u=t%8;line(u<1.6?0:u<3?(u-1.6)/1.4*say.length:u<6.6?say.length:max(0,(7.4-u)/.8*say.length))}
}
const label=wip.querySelector('i');wip.addEventListener('pointerenter',()=>decode(label,'Still being written',700));

/* ---------- the open book ---------- */
const dlg=document.createElement('dialog');dlg.id='open';dlg.tabIndex=-1;dlg.setAttribute('aria-labelledby','openTitle');
dlg.innerHTML='<div class="dim"></div><div class="stage"><div class="tome"><div class="page"></div><div class="lid"><div class="front book"></div><div class="plate"></div></div><div class="side spine" aria-hidden="true"></div></div></div><button class="shut" type="button">Put it back</button>';
document.body.append(dlg);
const q=s=>dlg.querySelector(s),dim=q('.dim'),tome=q('.tome'),lid=q('.lid'),page=q('.page'),plate=q('.plate'),front=q('.front'),side=q('.side');
let anims=[],closing=false,narrow=false,W=0,H=0,still=[],live=null;
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
const copy=(to,from)=>{to.innerHTML=from.innerHTML;to.querySelectorAll('canvas').forEach(c=>c.remove())};
// Reuses a picture that is already painted on the shelf, so opening a book costs nothing.
const print=(to,from)=>{const a=from.querySelector('canvas'),svg=to.querySelector('svg');if(!a||a.width<9)return;const c=make('canvas');c.width=a.width;c.height=a.height;c.getContext('2d').drawImage(a,0,0);svg.after(c);svg.style.display='none'};
function fill(v){
 const blank=v===wip,i=v.dataset.cover;dlg.classList.toggle('blank',blank);page.replaceChildren();plate.replaceChildren();front.replaceChildren();page.scrollTop=0;forget(plate);still=[];
 for(const [k,d] of [['--ink','#8fb0a6'],['--paper','#0f1315']])tome.style.setProperty(k,blank?d:v.style.getPropertyValue(k));
 copy(side,v.querySelector('.spine'));if(!blank)print(side.querySelector('em'),v.querySelector('em'));side.style.setProperty('--fs',getComputedStyle(v).getPropertyValue('--fs'));
 const band=make('div','band'),run=make('p','run'),h=make('h2'),sum=make('p','sum');h.id='openTitle';page.append(band,run,h,sum);
 const folio=make('p','folio',blank?'7':''+(+i+1));
 if(blank){
  run.append(make('span','','Book manuscript'),make('span','','Unfinished'));h.textContent='Still being written';sum.textContent='This one isn\u2019t finished yet. I am still writing it.';
  const bars=make('div','bars');bars.setAttribute('aria-hidden','true');for(const w of [100,94,98,62,100,91,97,100,38]){const s=make('span','','not yet');s.style.width=w+'%';bars.append(s)}page.append(bars,folio);
  const a=cipher(plate,15),b=cipher(band,6);live={plate:a,band:b};return;
 }
 const card=[...document.querySelectorAll('.paper')].find(p=>p.querySelector('h3 a').getAttribute('href')===v.getAttribute('href'));
 const links=[...card.querySelectorAll('.paperLinks a')],pdf=links.find(a=>a.hasAttribute('download')),sim=links.find(a=>/simulation\.html$/.test(a.getAttribute('href'))),note=card.querySelector('.note');
 run.append(make('span','',card.querySelector('.pub-type').textContent),make('span','','No. '+(+i+1)+', '+[...card.querySelectorAll('.paperLinks span')].pop().textContent));
 h.textContent=card.querySelector('h3').textContent;sum.textContent=card.querySelector('h3~p').textContent;if(note)page.append(make('p','said',note.textContent));
 const btns=make('div','btns'),add=(text,kind,href,extra)=>{const a=make('a','',text);a.append(make('small','',kind));a.href=href;if(extra)a.setAttribute(extra,'');btns.append(a)};
 add('Read online','in your browser',v.dataset.read);add('Download','PDF',pdf.getAttribute('href'),'download');if(sim)add('Try the simulation','interactive',sim.getAttribute('href'));
 add('Open the full page','abstract and more',v.getAttribute('href'));page.append(btns,folio);
 copy(front,art(v));print(front,art(v));plate.dataset.cover=band.dataset.cover=i;const svg=art(v).querySelector('svg');plate.append(svg.cloneNode(true),make('small','','0'+(+i+1)));band.append(svg.cloneNode(true));
 const A=Covers.mount(plate),B=Covers.mount(band);live={plate:A,band:B};still=innerWidth<=760?[Covers.mount(front,+i),B,A]:[Covers.mount(front,+i),A,B];
}
const shown=()=>narrow?page.querySelector('.band'):plate;
const run=on=>{const el=shown();if(el)play(el,on,()=>{const f=narrow?live.band:live.plate,z=Site.now();return t=>f(1.9+t-z)})};
function measure(){
 narrow=innerWidth<=760;H=narrow?min(innerHeight*.84,640):min(innerHeight*.8,740);W=H/1.39;
 const room=narrow?innerWidth*.9:innerWidth*.44;if(W>room){W=room;if(!narrow)H=max(W*1.39,min(innerHeight*.8,560))}else if(narrow)W=min(room,420);
 const r=src.getBoundingClientRect(),h=src.offsetHeight,w=src.offsetWidth,cy=r.top+r.height/2,s=h/H;
 dlg.style.setProperty('--W',W+'px');dlg.style.setProperty('--H',H+'px');dlg.style.setProperty('--T',w/s+'px');page.classList.toggle('long',page.scrollHeight>page.clientHeight);
 const left=innerWidth/2-(narrow?W/2:0),mid=narrow?0:-W/2,top=innerHeight/2+(narrow?22:0);
 return{x:r.left+r.width/2+w/2-left,y:cy-top,s,mid,turn:matchMedia('(hover:hover)').matches&&src!==wip?60:90};
}
function fly(direction){
 const g=measure(),o={duration:1150,fill:'both',direction},at=(x,y,a,s)=>'translate('+x+'px,'+y+'px) rotateY('+a+'deg) scale('+s+')',ease='cubic-bezier(.45,.05,.2,1)';
 anims=[
  tome.animate([{transform:at(g.x,g.y,g.turn,g.s),easing:'ease-out'},{offset:.16,transform:at(g.x,g.y-34,g.turn,g.s*1.03),easing:ease},{offset:.62,transform:at(g.mid,0,0,1),easing:ease},{transform:at(0,0,0,1)}],o),
  lid.animate([{transform:'translateZ(1px) rotateY(0deg)'},{offset:.52,transform:'translateZ(1px) rotateY(0deg)',easing:ease},{transform:'translateZ(1px) rotateY(-180deg)'}],o),   // no fade here: opacity would flatten the 3D
  dim.animate([{opacity:0},{offset:.6,opacity:1},{opacity:1}],o),
  q('.shut').animate([{opacity:0},{offset:.7,opacity:0},{opacity:1}],o)];
}
function settle(){anims.forEach(a=>a.cancel());anims=[];dlg.classList.add('flat');run(true)}
function open(v){
 if(dlg.open)return;src=v;closing=false;root.classList.add('reading');fill(v);dlg.classList.remove('flat');dlg.showModal();dlg.focus({preventScroll:true});refresh();
 if(isStill()){measure();still.forEach(f=>f(1.9));settle();return}
 fly('normal');still.forEach((f,k)=>setTimeout(()=>{if(src===v&&dlg.open)f(1.9)},90+k*120));if(v===wip){run(true);decode(document.getElementById('openTitle'),'Still being written',1900)}v.classList.add('out');anims[0].onfinish=()=>{if(!closing)settle();else done()};
}
function close(){
 if(!dlg.open||closing)return;closing=true;
 if(isStill())return done();
 if(anims.length)anims.forEach(a=>a.reverse());
 else{if(src!==wip)run(false);dlg.classList.remove('flat');src.classList.add('out');fly('reverse');anims[0].onfinish=done}
}
function done(){
 anims.forEach(a=>a.cancel());anims=[];forget(plate);const b=page.querySelector('.band');if(b)forget(b);
 if(src)src.classList.remove('out');src=null;closing=false;root.classList.remove('reading');dlg.classList.remove('flat');if(dlg.open)dlg.close();refresh();
}
lib.addEventListener('click',e=>{const v=e.target.closest('.vol');if(!v||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();open(v)});
dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
dlg.addEventListener('close',()=>{if(src&&!dlg.open)done()});   // a late signal must not shut the next book
dlg.addEventListener('click',e=>{if(!e.target.closest('.page,.plate,.front'))close()});
// The page behind stays put while a book is open.
// Touch is handled by touch-action in the styles, so scrolling the page never waits for this script.
dlg.addEventListener('wheel',e=>{if(!page.contains(e.target)||page.scrollHeight<=page.clientHeight)e.preventDefault()},{passive:false});
addEventListener('resize',()=>{if(dlg.open&&!anims.length){run(false);measure();run(true);still.forEach(f=>f(1.9))}});
addEventListener('pagehide',()=>{if(src)done()});
addEventListener('pageshow',e=>{if(e.persisted)mark()});

/* ---------- the lamp ---------- */
const lamp=document.getElementById('lamp'),tint=document.querySelector('meta[name="theme-color"]');
const lit=()=>{const on=root.classList.contains('night');lamp.setAttribute('aria-pressed',on);if(tint)tint.content=on?'#121317':'#fcfcfc'};lit();
lamp.onclick=()=>{const on=root.classList.toggle('night');try{localStorage.setItem('lamp',on?'on':'off')}catch(e){}lit()};
for(const n of ['storage','pageshow'])addEventListener(n,lit);

/* ---------- live scenes, drawn on a 400 x 300 board ---------- */
const disc=(g,x,y,r)=>{g.beginPath();g.arc(x,y,max(0,r),0,2*PI);g.fill()};
const S=[
()=>{ // presence: someone in the doorway, until you look
 let gone=0;
 return(g,t,m)=>{
  gone+=((m&&m.x>200&&m.x<345&&m.y>40&&m.y<240?1:0)-gone)*.1;
  let w=g.createLinearGradient(0,0,400,0);w.addColorStop(0,'#15120e');w.addColorStop(.65,'#2b251d');w.addColorStop(1,'#17140f');g.fillStyle=w;g.fillRect(0,0,400,300);
  g.fillStyle='#0e0c09';g.fillRect(0,222,400,78);
  g.fillStyle='#3c342a';g.fillRect(224,50,96,172);
  w=g.createLinearGradient(0,56,0,222);w.addColorStop(0,'#77838f');w.addColorStop(1,'#3a424b');g.fillStyle=w;g.fillRect(231,57,82,165);
  g.fillStyle='#77838f26';g.beginPath();g.moveTo(231,222);g.lineTo(313,222);g.lineTo(290,300);g.lineTo(150,300);g.fill();
  const a=Math.pow(max(0,.5+.5*sin(t*.75-1)),1.4)*(1-gone);
  for(let i=-3;i<=3;i++){const x=272+i*(3.2+1.6*sin(t*.9));g.fillStyle='rgba(17,20,25,'+(a*(i?.16:.62)).toFixed(3)+')';
   disc(g,x,106,13.5);g.beginPath();g.moveTo(x-6,116);g.quadraticCurveTo(x-27,124,x-28,150);g.lineTo(x-20,222);g.lineTo(x+20,222);g.lineTo(x+28,150);g.quadraticCurveTo(x+27,124,x+6,116);g.fill()}
  const turn=3*sin(t*.4);
  g.fillStyle='#070605';disc(g,104+turn,172,21);g.fillRect(96+turn*.6,186,17,18);
  g.fillStyle='#4a2b22';g.beginPath();g.moveTo(44,300);g.lineTo(48,216);g.quadraticCurveTo(52,196,76,196);g.lineTo(134,196);g.quadraticCurveTo(158,196,161,216);g.lineTo(166,300);g.fill();
  g.fillStyle='#d8dfe655';for(let i=0;i<14;i++){const k=(t*.03+i*.137)%1;disc(g,150+((i*53)%170)+6*sin(t*.5+i),300-k*230,.9)}
 }},
()=>{ // consciousness: a screen that shows itself showing itself
 let x=0,y=0;
 return(g,t,m)=>{
  x+=((m?(m.x-200)*.13:16*sin(t*.35))-x)*.06;y+=((m?(m.y-150)*.13:9*cos(t*.28))-y)*.06;
  g.fillStyle='#141518';g.fillRect(0,0,400,300);const f=t*.16%1,q=.74;
  for(let i=0;i<13;i++){const s=1.28*Math.pow(q,i+1-f),w=330*s,h=232*s,k=1-s,cx=200+x*k*3,cy=150+y*k*3,b=min(1,(12-i+f)/4)*min(1,(1.28-s)/.2+.15);
   g.save();g.translate(cx,cy);g.rotate(k*.10*sin(t*.22));g.globalAlpha=max(0,b);
   g.fillStyle=i%2?'#1c1e23':'#141518';g.strokeStyle='#eceae4';g.lineWidth=max(.5,3*s);g.beginPath();g.roundRect?g.roundRect(-w/2,-h/2,w,h,10*s):g.rect(-w/2,-h/2,w,h);g.fill();g.stroke();
   g.fillStyle='#eceae4';disc(g,-w/2+12*s,-h/2+11*s,2.6*s);disc(g,-w/2+21*s,-h/2+11*s,2.6*s);g.restore()}
  g.globalAlpha=1;
 }},
()=>{ // research directions: a scan sweeps the brain
 const rings=[];for(let k=0;k<7;k++)for(const side of [-1,1]){const p=new Path2D(),s=1-k*.13;
  for(let j=0;j<=70;j++){const a=-PI/2+PI*j/70,wob=1+(k?.055:.016)*sin(a*13+k*2.1)+(k?.035:.008)*sin(a*23+k),px=200+side*(3+94*s*cos(a)*wob),py=134+112*s*sin(a)*wob;j?p.lineTo(px,py):p.moveTo(px,py)}p.closePath();rings.push(p)}
 const spots=[[150,92,17],[256,118,14],[168,176,15],[236,196,12],[214,70,10]];
 return(g,t)=>{
  const u=t*.19%1,y=12+246*min(1,u*1.25);
  g.fillStyle='#d9e3f1';g.fillRect(0,0,400,300);g.strokeStyle='#12203a1c';g.lineWidth=1;g.beginPath();for(let i=20;i<400;i+=20){g.moveTo(i,0);g.lineTo(i,300)}for(let i=10;i<300;i+=20){g.moveTo(0,i);g.lineTo(400,i)}g.stroke();
  g.strokeStyle='#12203a33';rings.forEach(p=>g.stroke(p));
  g.save();g.beginPath();g.rect(0,0,400,y);g.clip();g.strokeStyle='#12203a';g.lineWidth=1.3;rings.forEach(p=>g.stroke(p));
  spots.forEach(([a,b,r],i)=>{if(y<b)return;const k=.55+.25*sin(t*3+i*2),c=g.createRadialGradient(a,b,0,a,b,r*1.7);c.addColorStop(0,'rgba(21,71,206,'+k.toFixed(2)+')');c.addColorStop(1,'rgba(21,71,206,0)');g.fillStyle=c;disc(g,a,b,r*1.7)});g.restore();
  if(u<.8){g.fillStyle='#1547ce';g.fillRect(70,y-1,260,2.2);const c=g.createLinearGradient(0,y-34,0,y);c.addColorStop(0,'#1547ce00');c.addColorStop(1,'#1547ce33');g.fillStyle=c;g.fillRect(70,y-34,260,34)}
  g.strokeStyle='#12203a';g.lineWidth=1.5;g.beginPath();for(let i=0;i<=130;i++){const a=205+i*1.5,v=t*5+i*.11;g[i?'lineTo':'moveTo'](a,279+5*sin(v)*sin(v*.31)+2.4*sin(v*2.7))}g.stroke();
 }},
()=>{ // evolution: a change moves through people, generation by generation
 const cols=15,rows=5,luck=[],share=[.02,.05,.11,.22,.4,.62,.8,.92,.98,1,1,1];for(let i=0;i<cols*rows;i++)luck.push((i*.61803+.137*(i%7))%1);
 return(g,t)=>{
  const T=t*.72%share.length,n=T|0,u=T-n,prev=n?share[n-1]:0;
  g.fillStyle='#262c2d';g.fillRect(0,0,400,300);
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const i=r*cols+c,k=min(1,max(0,u*2.2-c*.07)),born=k>=.5,s=abs(cos(k*PI)),on=luck[i]<(born?share[n]:prev),x=32+c*24,y=34+r*43;
   g.save();g.translate(x,y+13);g.scale(max(.04,s),1);g.fillStyle=on?'#ff9445':'#8b999a';disc(g,0,-11,5.2);g.beginPath();g.moveTo(-7.5,16);g.lineTo(-7.5,2);g.quadraticCurveTo(-7.5,-4,0,-4);g.quadraticCurveTo(7.5,-4,7.5,2);g.lineTo(7.5,16);g.fill();g.restore()}
  g.fillStyle='#d5dcdc';g.font='15px Arial';g.textAlign='right';g.fillText('Generation '+(n+1),386,282);
 }},
()=>{ // metacognition: a thought forms, travels to the front and gets judged
 const img=new Image();img.src='brain.webp';const from=[[560,250],[640,420],[480,440],[420,170],[690,300]];
 return(g,t)=>{
  g.fillStyle='#0d1424';g.fillRect(0,0,400,300);const z=276,ox=62,oy=8;
  if(img.complete&&img.naturalWidth)g.drawImage(img,ox,oy,z,z);
  const c=t/4.6,n=Math.floor(c),u=c-n,[a,b]=from[n%5],p=k=>[ox+k[0]/820*z,oy+k[1]/820*z],A=p([a,b]),B=p([118,285]),keep=n%3!==1;
  const k=min(1,max(0,(u-.16)/.3)),e=k*k*(3-2*k),x=A[0]+(B[0]-A[0])*e,y=A[1]+(B[1]-A[1])*e-46*sin(e*PI),judge=max(0,min(1,(u-.46)/.28)),end=max(0,(u-.76)/.24);
  const glow=(x,y,r,col,al)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba('+col+','+al.toFixed(2)+')');q.addColorStop(1,'rgba('+col+',0)');g.fillStyle=q;disc(g,x,y,r)};
  for(let i=0;i<9;i++){const h=from[(i*3)%5],w=p([h[0]-130+((i*97)%260),h[1]-60+((i*61)%150)]);glow(w[0],w[1],9,'147,179,255',.12+.3*max(0,sin(t*2.1+i*1.9)))}
  if(end>0){glow(x,y,(keep?26+58*end:22),keep?'255,214,140':'140,150,170',(1-end)*(keep?.8:.5))}
  const fade=end>0?1-end:min(1,u/.1);glow(x,y,20,'255,200,120',.75*fade);g.fillStyle='rgba(255,240,214,'+fade.toFixed(2)+')';disc(g,x,y,4.6);
  if(judge>0){g.strokeStyle='rgba(236,234,228,'+(end>0?1-end:1).toFixed(2)+')';g.lineWidth=2;g.beginPath();g.arc(x,y,17,-PI/2,-PI/2+2*PI*judge);g.stroke();
   if(end>0){g.lineWidth=2.6;g.beginPath();if(keep){g.moveTo(x-6,y-26);g.lineTo(x-1,y-21);g.lineTo(x+8,y-33)}else{g.moveTo(x-6,y-33);g.lineTo(x+6,y-21);g.moveTo(x+6,y-33);g.lineTo(x-6,y-21)}g.stroke()}}
 }},
()=>{ // resonance: scattered rhythms fall into step
 const N=16*11,th=[],om=[];let last=null;for(let i=0;i<N;i++){th.push(i*2.39996%(2*PI));om.push(2.7+1.1*(((i*.7548)%1)-.5))}
 return(g,t)=>{
  const dt=last===null?0:min(.08,max(0,t-last));last=t;const K=t%17<4?0:t%17<14?2.2:-1.4;
  let a=0,b=0;for(const v of th){a+=cos(v);b+=sin(v)}const r=hypot(a,b)/N,psi=Math.atan2(b,a);
  g.fillStyle='#f0efea';g.fillRect(0,0,400,300);g.fillStyle='#131313';
  for(let i=0;i<N;i++){th[i]+=dt*(om[i]+K*r*sin(psi-th[i])+(K>0?.25*sin(psi-th[i]):0));const x=27.5+(i%16)*23,y=22+(i>>4)*25.5;disc(g,x,y,2.2+7.2*(.5+.5*cos(th[i])))}
 }}];
document.querySelectorAll('.scene').forEach(a=>{
 const c=a.querySelector('canvas'),g=c.getContext('2d');let m=null,draw=null,t0=0;
 const paint=t=>{t0=t;const w=c.clientWidth*min(2,devicePixelRatio||1)|0;if(!w)return;if(c.width!==w){c.width=w;c.height=w*.75|0}g.setTransform(c.width/400,0,0,c.height/300,0,0);(draw=draw||S[+a.dataset.scene]())(g,t,m)};
 a.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();m={x:(e.clientX-r.left)/r.width*400,y:(e.clientY-r.top)/r.height*300}});
 a.addEventListener('pointerleave',()=>m=null);
 new IntersectionObserver(([e])=>{if(e.isIntersecting)paint(t0||7);play(c,e.isIntersecting,()=>t=>paint(t+7+a.dataset.scene*1.3))},{rootMargin:'120px'}).observe(c);
 addEventListener('resize',()=>{if(isStill()&&draw)paint(t0)});
});
})();
