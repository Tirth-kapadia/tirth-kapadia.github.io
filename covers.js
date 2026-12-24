// Cover art, drawn live. One painter per paper, on a 200 x 160 board; the line drawings in the page stay as the fallback.
(()=>{
const {sin,cos,PI,max,min,abs,sqrt,pow,hypot,atan2,floor}=Math,clamp=(v,a=0,b=1)=>max(a,min(b,v)),mix=(a,b,k)=>a+(b-a)*k;
const board=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,w|0);c.height=max(1,h|0);return c};
const rng=s=>()=>(s=s*16807%2147483647)/2147483647;
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const look={x:0,y:0};addEventListener('pointermove',e=>{look.x=e.clientX/innerWidth*2-1;look.y=e.clientY/innerHeight*2-1},{passive:true});
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const ramp=(cols,n=64)=>{const c=cols.map(rgb);return Array.from({length:n},(_,i)=>{const p=i/(n-1)*(c.length-1),j=min(c.length-2,floor(p)),k=p-j;return'rgb('+c[j].map((v,m)=>Math.round(mix(v,c[j+1][m],k))).join()+')'})};

/* ---------- a sculpted head, modelled once and lit every frame ---------- */
let head=null;
function sculpt(){
 if(head)return head;
 const ell=(x,y,z,a,b,c,p,q,r)=>{const u=(x-a)/p,v=(y-b)/q,w=(z-c)/r,k=hypot(u,v,w);return(k-1)*min(p,q,r)};
 const cap=(x,y,z,a,b,c,d,e,f,r1,r2)=>{const bx=d-a,by=e-b,bz=f-c,h=clamp(((x-a)*bx+(y-b)*by+(z-c)*bz)/(bx*bx+by*by+bz*bz));return hypot(x-a-bx*h,y-b-by*h,z-c-bz*h)-mix(r1,r2,h)};
 const join=(a,b,k)=>{const h=clamp(.5+.5*(b-a)/k);return mix(b,a,h)-k*h*(1-h)},cut=(a,b,k)=>-join(-a,b,k);
 const f=(X,y,z)=>{const x=abs(X);
  let d=ell(X,y,z,0,.36,-.1,.62,.66,.78);
  d=join(d,ell(X,y,z,0,-.28,.16,.45,.62,.53),.16);
  d=join(d,ell(X,y,z,0,-.8,.44,.17,.13,.15),.16);
  d=join(d,cap(x,y,z,.02,.2,.62,.3,.19,.5,.09,.07),.1);
  d=join(d,ell(x,y,z,.29,-.13,.5,.14,.12,.13),.12);
  d=cut(d,ell(x,y,z,.215,.05,.76,.15,.095,.17),.09);
  d=join(d,ell(x,y,z,.205,.045,.545,.105,.085,.1),.025);
  d=join(d,cap(X,y,z,0,.17,.64,0,-.15,.83,.05,.085),.06);
  d=join(d,ell(x,y,z,.075,-.19,.72,.06,.05,.075),.04);
  d=join(d,ell(X,y,z,0,-.405,.66,.17,.04,.08),.04);
  d=join(d,ell(X,y,z,0,-.495,.65,.14,.05,.075),.035);
  d=join(d,ell(x,y,z,.62,.02,-.1,.06,.19,.12),.05);
  d=join(d,cap(X,y,z,0,-.6,-.14,0,-1.5,-.2,.34,.33),.12);
  return join(d,cap(x,y,z,.1,-1.72,-.18,.8,-1.86,-.2,.27,.24),.3)};
 const A=88,ys=[];for(let i=0;i<14;i++)ys.push(.36+.655*cos(i/14*1.15+.03));for(let y=.62;y>-1.62;y-=.041)ys.push(y);
 const P=[],N=[];
 for(const y of ys)for(let a=0;a<A;a++){const s=sin(a/A*2*PI),c=cos(a/A*2*PI);let r=1.35;for(let i=0;i<44;i++){const d=f(r*s,y,r*c);if(d<.002)break;r-=d*.8;if(r<=.01){r=.01;break}}
  const x=r*s,z=r*c,e=.012,nx=f(x+e,y,z)-f(x-e,y,z),ny=f(x,y+e,z)-f(x,y-e,z),nz=f(x,y,z+e)-f(x,y,z-e),n=hypot(nx,ny,nz)||1;P.push(x,y,z);N.push(nx/n,ny/n,nz/n)}
 return head={A,R:ys.length,P,N};
}
const S=57,TOP=67;
function drawHead(c,yaw,tones,px,fade){
 const {A,R,P,N}=sculpt(),g=c.getContext('2d'),cy=cos(yaw),sy=sin(yaw),n=A*R,X=new Float32Array(n),Y=new Float32Array(n),Z=new Float32Array(n),L=new Float32Array(n),F=new Float32Array(n);
 for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],a=N[i*3],b=N[i*3+1],d=N[i*3+2];
  X[i]=100+(x*cy+z*sy)*S;Y[i]=TOP-y*S;Z[i]=z*cy-x*sy;const nx=a*cy+d*sy,nz=d*cy-a*sy;F[i]=nz;
  const dif=max(0,-.55*nx+.52*b+.65*nz),rim=pow(1-clamp(nz),3);L[i]=clamp(.1+.82*dif+.34*rim*(nx>0?1:.4)+.35*pow(max(0,-.42*nx+.4*b+.82*nz),14))}
 const w=c.width,h=c.height,im=g.createImageData(w,h),d=im.data,zb=new Float32Array(w*h).fill(-9);
 const tri=(i,j,k)=>{const ax=X[i]*px,ay=Y[i]*px,bx=X[j]*px,by=Y[j]*px,ex=X[k]*px,ey=Y[k]*px,D=(by-ey)*(ax-ex)+(ex-bx)*(ay-ey);if(abs(D)<1e-6)return;
  const x0=max(0,floor(min(ax,bx,ex))),x1=min(w-1,Math.ceil(max(ax,bx,ex))),y0=max(0,floor(min(ay,by,ey))),y1=min(h-1,Math.ceil(max(ay,by,ey)));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const u=((by-ey)*(x+.5-ex)+(ex-bx)*(y+.5-ey))/D,v=((ey-ay)*(x+.5-ex)+(ax-ex)*(y+.5-ey))/D,o=1-u-v;if(u<-.001||v<-.001||o<-.001)continue;
   const z=u*Z[i]+v*Z[j]+o*Z[k],n=y*w+x;if(z<=zb[n])continue;zb[n]=z;const s=tones[(u*L[i]+v*L[j]+o*L[k])*255|0],q=n*4;d[q]=s[0];d[q+1]=s[1];d[q+2]=s[2];d[q+3]=255}};
 for(let r=0;r<R-1;r++)for(let a=0;a<A;a++){const i=r*A+a,j=r*A+(a+1)%A;if(F[i]+F[j]+F[i+A]+F[j+A]<-.6)continue;tri(i,j,i+A);tri(j,j+A,i+A)}
 g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.putImageData(im,0,0);g.setTransform(px,0,0,px,0,0);
 g.globalCompositeOperation='destination-in';const m=g.createLinearGradient(0,fade[0],0,fade[1]);m.addColorStop(0,'#000');m.addColorStop(1,'#0000');g.fillStyle=m;g.fillRect(0,0,200,160);
}
// The same head drawn by the graphics chip: one shared canvas, set up once. false when that is not available.
let gpu=null;
function chip(){
 if(gpu!==null)return gpu;gpu=false;
 try{
  const c=board(8,8),g=c.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});if(!g)return gpu;
  const {A,R,P,N}=sculpt(),ix=[];for(let r=0;r<R-1;r++)for(let a=0;a<A;a++){const i=r*A+a,j=r*A+(a+1)%A;ix.push(i,j,i+A,j,j+A,i+A)}
  const pr=g.createProgram(),sh=(k,s)=>{const o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);g.attachShader(pr,o)};
  sh(g.VERTEX_SHADER,'attribute vec3 p,n;uniform vec2 r;varying vec3 v;varying float y;void main(){float x=100.+(p.x*r.x+p.z*r.y)*57.;y=67.-p.y*57.;v=vec3(n.x*r.x+n.z*r.y,n.y,n.z*r.x-n.x*r.y);gl_Position=vec4(x/100.-1.,1.-y/80.,(p.x*r.y-p.z*r.x)*.3,1.);}');
  sh(g.FRAGMENT_SHADER,'precision mediump float;varying vec3 v;varying float y;uniform vec3 c[4];uniform vec2 f;void main(){vec3 n=normalize(v);float d=max(0.,dot(n,vec3(-.55,.52,.65))),e=1.-clamp(n.z,0.,1.),l=clamp(.1+.82*d+.34*e*e*e*mix(.4,1.,smoothstep(-.1,.1,n.x))+.35*pow(max(0.,dot(n,vec3(-.42,.4,.82))),14.),0.,1.)*3.;vec3 q=mix(mix(mix(c[0],c[1],clamp(l,0.,1.)),c[2],clamp(l-1.,0.,1.)),c[3],clamp(l-2.,0.,1.));float a=1.-clamp((y-f.x)/(f.y-f.x),0.,1.);gl_FragColor=vec4(q*a,a);}');
  g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))return gpu;g.useProgram(pr);
  const buf=(k,d)=>{g.bindBuffer(k,g.createBuffer());g.bufferData(k,d,g.STATIC_DRAW)},att=(n,d)=>{buf(g.ARRAY_BUFFER,new Float32Array(d));const l=g.getAttribLocation(pr,n);g.enableVertexAttribArray(l);g.vertexAttribPointer(l,3,g.FLOAT,false,0,0)};
  att('p',P);att('n',N);buf(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix));g.enable(g.DEPTH_TEST);
  const U=n=>g.getUniformLocation(pr,n),ur=U('r'),uc=U('c'),uf=U('f');
  c.addEventListener('webglcontextlost',()=>gpu=false);
  gpu=(yaw,cols,fade,w,h)=>{if(c.width!==w||c.height!==h){c.width=w;c.height=h}g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
   g.uniform2f(ur,cos(yaw),sin(yaw));g.uniform3fv(uc,cols);g.uniform2f(uf,fade[0],fade[1]);g.drawElements(g.TRIANGLES,ix.length,g.UNSIGNED_SHORT,0);return c};
 }catch(e){gpu=false}
 return gpu;
}
// Returns the head at an angle. The plain version keeps its last picture and only redraws once the head has visibly turned.
const headSprite=(hex,fade)=>{let c=null,was=9,size=0,tones=null;const cols=new Float32Array(hex.flatMap(rgb).map(v=>v/255));
 return(yaw,px)=>{const g=chip();if(g)return g(yaw,cols,fade,Math.ceil(200*px),Math.ceil(160*px));
  tones=tones||ramp(hex,256).map(s=>s.match(/\d+/g).map(Number));
  if(!c||size!==px){size=px;c=board(200*px,160*px);was=9}if(abs(yaw-was)>.02){was=yaw;drawHead(c,yaw,tones,c.width/200,fade)}return c}};
let film=null,iris=null;const brain=new Image();let brainAsked=false;const waiting=[];
const askBrain=again=>{if(!brainAsked){brainAsked=true;brain.src='brain.webp';brain.onload=()=>waiting.splice(0).forEach(f=>f())}if(!brain.complete||!brain.naturalWidth)waiting.push(again)};

const Q=(a,b,c,d,k)=>{const m=1-k;return m*m*m*a+3*m*m*k*b+3*m*k*k*c+k*k*k*d};
const glow=(g,x,y,r,col,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba('+col+','+clamp(a).toFixed(3)+')');q.addColorStop(1,'rgba('+col+',0)');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()};

const painters=[
/* presence: someone who is there, and then is not quite */
()=>{const get=headSprite(['#0a2f9c','#1b50d8','#7fa2f7','#ffffff'],[104,156]);
 return(g,t,px)=>{const h=get(.5*sin(t*.32)+.12,px),b=.5+.5*sin(t*.8);
  for(let i=3;i>0;i--){const d=i*(7+3*b);g.globalAlpha=(.30-.07*i)*(.55+.45*b);g.drawImage(h,-d,0,200,160);g.drawImage(h,d,0,200,160)}
  g.globalAlpha=.86+.14*b;g.drawImage(h,0,0,200,160);g.globalAlpha=1}},

/* consciousness: an eye that looks back */
()=>{let ex=0,ey=0;const R=30,r=rng(11);
 const lash=Array.from({length:46},(_,i)=>[(i+.5)/46+(r()-.5)*.014,.75+r()*.5,r()-.5]),low=Array.from({length:30},(_,i)=>[.1+.84*(i+.5)/30+(r()-.5)*.016,.7+r()*.6,r()-.5]);
 const veins=Array.from({length:14},(_,i)=>{const s=i%2?1:-1,p=[];let x=s>0?170-r()*8:38+r()*8,y=72+r()*22;for(let j=0;j<6;j++){p.push([x,y]);x-=s*(4+r()*4);y+=(r()-.5)*5}return p});
 function makeIris(px){const c=board(2*R*px+4,2*R*px+4),g=c.getContext('2d'),q=rng(5);g.setTransform(px,0,0,px,c.width/2,c.height/2);
  let w=g.createRadialGradient(0,0,6,0,0,R);w.addColorStop(0,'#d79a45');w.addColorStop(.34,'#a8671f');w.addColorStop(.7,'#6b3c14');w.addColorStop(.9,'#33200f');w.addColorStop(1,'#120b07');g.fillStyle=w;g.beginPath();g.arc(0,0,R,0,2*PI);g.fill();
  for(let i=0;i<420;i++){const a=q()*2*PI,s=9+q()*4,e=mix(16,28.6,q()),b=(q()-.5)*.13,l=q();g.strokeStyle=l>.62?'rgba(250,205,128,'+(.10+q()*.32)+')':l>.3?'rgba(190,118,48,'+(.15+q()*.3)+')':'rgba(38,20,8,'+(.15+q()*.35)+')';g.lineWidth=.18+q()*.55;g.beginPath();g.moveTo(cos(a)*s,sin(a)*s);g.quadraticCurveTo(cos(a+b)*(s+e)/2,sin(a+b)*(s+e)/2,cos(a+b*.4)*e,sin(a+b*.4)*e);g.stroke()}
  for(let i=0;i<70;i++){const a=i/70*2*PI+q()*.08,m=14.6+q()*2.4;g.strokeStyle='rgba(255,214,140,'+(.12+q()*.25)+')';g.lineWidth=.5;g.beginPath();g.arc(0,0,m,a,a+.07+q()*.08);g.stroke()}
  w=g.createRadialGradient(0,0,R*.8,0,0,R);w.addColorStop(0,'#0000');w.addColorStop(1,'#0a0604e6');g.fillStyle=w;g.beginPath();g.arc(0,0,R,0,2*PI);g.fill();return c}
 return(g,t,px)=>{
  iris=iris||makeIris(4);g.imageSmoothingQuality='high';
  ex+=(clamp(look.x*1.2,-1,1)*15+2*sin(t*.6)-ex)*.14;ey+=(clamp(look.y*1.2,-1,1)*7+sin(t*.9)-ey)*.14;
  const k=t%5.6,shut=k<.34?sin(k/.34*PI):0,up=[88,mix(26,112,shut),mix(20,110,shut),76],top=[88,26,20,76],dn=[88,124,128,76],xs=[16,58,136,186];
  const line=(c,v,back)=>{back?c.bezierCurveTo(xs[2],v[2],xs[1],v[1],xs[0],v[0]):c.bezierCurveTo(xs[1],v[1],xs[2],v[2],xs[3],v[3])};
  // skin around the eye, fading into the dark cover
  g.save();g.translate(100,78);g.scale(1,.74);let w=g.createRadialGradient(-12,-26,10,0,0,104);w.addColorStop(0,'#a57a60');w.addColorStop(.42,'#7a5543d9');w.addColorStop(.74,'#3f2b2380');w.addColorStop(1,'#1b1c1e00');g.fillStyle=w;g.beginPath();g.arc(0,0,106,0,2*PI);g.fill();g.restore();
  // brow bone shadow and the fold of the lid
  g.lineCap='round';for(let i=0;i<5;i++){g.strokeStyle='rgba(30,16,11,'+(.09+.03*i)+')';g.lineWidth=13-i*2.6;g.beginPath();g.moveTo(22,72);g.bezierCurveTo(58,9,138,4,188,64);g.stroke()}
  g.strokeStyle='#2a1610b0';g.lineWidth=1.1;g.beginPath();g.moveTo(21,73);g.bezierCurveTo(58,11,138,6,189,65);g.stroke();
  for(let i=0;i<7;i++){g.strokeStyle='rgba(20,10,7,'+(.05+.012*i)+')';g.lineWidth=15-i*2.1;g.beginPath();g.moveTo(40,121);g.bezierCurveTo(72,139,128,141,164,113);g.stroke()}for(let i=0;i<6;i++){g.strokeStyle='rgba(214,160,132,.055)';g.lineWidth=11-i*1.8;g.beginPath();g.moveTo(34,110);g.bezierCurveTo(66,131,134,134,174,100);g.stroke()}
  // the eyeball
  g.save();g.beginPath();g.moveTo(xs[0],top[0]);line(g,top);line(g,dn,true);g.closePath();g.clip();
  w=g.createRadialGradient(100,78,18,100,80,88);w.addColorStop(0,'#f4efe9');w.addColorStop(.55,'#ddd3cb');w.addColorStop(.85,'#a08c82');w.addColorStop(1,'#5e463d');g.fillStyle=w;g.fillRect(0,0,200,160);
  g.strokeStyle='#b5493f42';g.lineWidth=.45;for(const p of veins){g.beginPath();p.forEach((v,i)=>i?g.lineTo(v[0],v[1]):g.moveTo(v[0],v[1]));g.stroke()}
  glow(g,23,88,13,'196,98,88',.95);glow(g,21,86,4,'255,214,204',.55);
  const x=101+ex,y=75+ey;glow(g,x,y,R+5,'40,24,16',.5);g.drawImage(iris,x-R,y-R,2*R,2*R);
  const p=10.6+1.5*sin(t*.55)+.4*sin(t*2.3);w=g.createRadialGradient(x,y,p*.86,x,y,p*1.1);w.addColorStop(0,'#030202');w.addColorStop(1,'#03020200');g.fillStyle=w;g.beginPath();g.arc(x,y,p*1.1,0,2*PI);g.fill();
  // light on the wet surface
  g.save();g.translate(x-9,y-11);g.rotate(-.16);g.fillStyle='#ffffffeb';g.beginPath();g.ellipse(0,0,5,6.4,0,0,2*PI);g.fill();g.fillStyle='#3a2a2466';g.fillRect(-.45,-7,.9,14);g.fillRect(-6,-.4,12,.8);g.restore();
  glow(g,x+10,y+13,6,'255,238,214',.42);g.strokeStyle='#ffffff24';g.lineWidth=3;g.beginPath();g.arc(x,y,24,.5,1.5);g.stroke();
  // shadow under the lid
  for(let i=0;i<6;i++){g.strokeStyle='rgba(26,12,8,'+(.10+.02*i)+')';g.lineWidth=26-i*4;g.beginPath();g.moveTo(xs[0],up[0]);line(g,up);g.stroke()}
  g.restore();
  // the lid itself, coming down
  if(shut>.02){g.beginPath();g.moveTo(xs[0],top[0]);line(g,top);g.bezierCurveTo(xs[2],up[2],xs[1],up[1],xs[0],up[0]);g.closePath();w=g.createLinearGradient(0,28,0,108);w.addColorStop(0,'#6d4938');w.addColorStop(.7,'#a0735a');w.addColorStop(1,'#7c5442');g.fillStyle=w;g.fill()}
  // wet lower rim, lash line, lashes
  g.strokeStyle='#d9a893a6';g.lineWidth=1.7;g.beginPath();g.moveTo(xs[0]+4,dn[0]+1);line(g,[dn[0]+1,dn[1],dn[2],dn[3]]);g.stroke();
  g.strokeStyle='#150b08';g.lineWidth=2.5;g.beginPath();g.moveTo(xs[0],up[0]);line(g,up);g.stroke();
  for(const [k,s,j] of lash){if(k<.07)continue;const a=Q(...xs,k),b=Q(...up,k),d=(k-.44)*2,l=(8+10*k)*s*sin(PI*clamp(k*.86+.1)),dir=1-1.9*shut;
   g.strokeStyle='#0f0806';g.lineWidth=1.05;g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a+d*l*.35+j,b-l*.42*dir+shut*3,a+d*l*1.05+j*3,b-l*dir);g.stroke()}
  for(const [k,s,j] of low){const a=Q(...xs,k),b=Q(...dn,k),d=(k-.45)*2,l=5.6*s;g.strokeStyle='#1a0e0ab8';g.lineWidth=.65;g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a+d*l*.3,b+l*.6,a+d*l*1.1+j*2,b+l);g.stroke()}
 }},

/* research directions: a brain scan being read line by line */
()=>{const W=230,H=262;
 function scan(){const c=board(W,H),g=c.getContext('2d'),im=g.createImageData(W,H),d=im.data,q=rng(21),T=Array.from({length:4096},()=>q());
  const h=(x,y)=>T[(x*57+y*131+7919)&4095],no=(x,y)=>{const a=floor(x),b=floor(y),u=x-a,v=y-b,s=u*u*(3-2*u),w=v*v*(3-2*v);return mix(mix(h(a,b),h(a+1,b),s),mix(h(a,b+1),h(a+1,b+1),s),w)};
  const el=(x,y,a,b,p,r,w)=>{const u=x-a,v=y-b,s=sin(w),k=cos(w);return hypot((u*k+v*s)/p,(v*k-u*s)/r)};
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const X=(i/W-.5)*2/.86,y=(j/H-.5)*2/.9,x=abs(X),e=no(X*3+9,y*3+4)-.5,r=hypot(X/(1-.1*max(0,-y)),y)+e*.035;let v=5;
   if(r<1){if(r>.945)v=172+60*no(X*30+50,y*30+50);else if(r>.895)v=16+16*no(X*20,y*20);else if(r>.865)v=30;
    else{const D=.865-r,wx=X*5.6+1.6*no(X*4+3,y*4+7),wy=y*5.6+1.6*no(X*4+31,y*4+17),n=no(wx+20,wy+20),m=no(wx*1.7+60,wy*1.7+40),
     rid=max(1-abs(2*n-1)*1.0,(1-abs(2*m-1))*.94),reach=smooth(.5,.02,D),mid=(1-smooth(.012,.03,x))*smooth(.2,.42,abs(y+.04));
     const sul=max(smooth(.9,.985,rid)*reach,mid),gray=max(smooth(.66,.86,rid)*reach,smooth(.07,.035,D),(1-smooth(.03,.075,x))*smooth(.2,.4,abs(y+.04)));
     v=mix(206,132,gray);v=mix(v,34,sul);
     const deep=min(el(x,y,.21,-.02,.1,.17,.3),el(x,y,.13,.1,.075,.1,0));v=mix(v,150,.8*smooth(1.1,.85,deep));
     const ven=min(el(x,y,.105,-.17,.045,.17,-.42),el(x,y,.2,.29,.045,.15,.5),el(x,y,0,.02,.014,.12,0));v=mix(v,20,smooth(1.12,.88,ven));
     v*=.9+.16*no(X*9+80,y*9+80)}}
   v+=(q()-.5)*15;const k=(j*W+i)*4;d[k]=v*.95;d[k+1]=v*.985;d[k+2]=min(255,v*1.05);d[k+3]=255}
  g.putImageData(im,0,0);return c}
 return(g,t)=>{film=film||scan();const x=36,y=4,w=128,h=152,u=t*.2%1.25,ly=y+h*min(1,u);
  g.save();g.beginPath();g.roundRect?g.roundRect(x,y,w,h,5):g.rect(x,y,w,h);g.shadowColor='#12203a66';g.shadowBlur=9*(g.getTransform?g.getTransform().a:1);g.shadowOffsetY=4;g.fillStyle='#05070b';g.fill();g.shadowColor='#0000';g.clip();
  g.globalAlpha=.42;g.drawImage(film,x+4,y+4,w-8,h-8);g.globalAlpha=1;
  g.save();g.beginPath();g.rect(x,y,w,ly-y);g.clip();g.drawImage(film,x+4,y+4,w-8,h-8);
  g.globalCompositeOperation='lighter';[[74,52,13,0],[127,66,11,2],[82,112,12,4],[116,118,8,1]].forEach(([a,b,r,p])=>{if(ly<b)return;const f=.62+.3*sin(t*2.2+p);glow(g,a,b,r,'255,92,20',f);glow(g,a,b,r*.5,'255,214,70',f)});g.restore();
  if(u<1){const q=g.createLinearGradient(0,ly-22,0,ly);q.addColorStop(0,'#5d92ff00');q.addColorStop(1,'#5d92ff70');g.fillStyle=q;g.fillRect(x,ly-22,w,22);g.fillStyle='#cfe0ff';g.fillRect(x,ly-.6,w,1.2)}
  g.fillStyle='#c9d6ee';g.font='6px Arial';g.fillText('R',x+5,y+h/2);g.textAlign='right';g.fillText('L',x+w-5,y+h/2);g.textAlign='left';g.fillRect(x+w-10,y+h-30,.8,22);for(let i=0;i<5;i++)g.fillRect(x+w-12,y+h-30+i*5.4,2.4,.7);
  g.restore()}},

/* evolution: DNA, turning */
()=>{const tube=[[['#4d4637',10.6],['#a2967c',8.6],['#e3d9c4',5.4],['#fffaf0',1.9]],[['#2b3d5e',10.6],['#6484b4',8.6],['#a9c3ea',5.4],['#f1f7ff',1.9]]];
 const base=[['#e8a14a','#8e5517'],['#64b5ab','#23635c'],['#db6b55','#7c2b1d'],['#86a9e6','#33528c']],seq=[0,2,1,3,3,0,1,2,0,3,2,1,1,0,3,2,2,1,0,3];
 return(g,t,px)=>{
  g.save();g.translate(100,80);g.rotate(.34);const L=96,n=px<1?64:104,wind=9.6,o=[],at=(k,p)=>{const a=k*wind+t*.62+p;return[31*sin(a),L-k*2*L,cos(a)]};
  for(let i=0;i<n;i++)for(const s of [0,1]){const a=at(i/n,s*2.5),b=at((i+1)/n,s*2.5);o.push([s,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2+.12,a[0],a[1],b[0],b[1]])}
  for(let i=0;i<22;i++){const k=(i+.5)/22,p=at(k,0),q=at(k,2.5),m=[(p[0]+q[0])/2,p[1],(p[2]+q[2])/2],s=seq[i%20];o.push([2,(p[0]+m[0])/2,p[1],(p[2]+m[2])/2,p[0],m[0],s],[2,(q[0]+m[0])/2,p[1],(q[2]+m[2])/2,q[0],m[0],s^2])}
  o.sort((a,b)=>a[3]-b[3]);g.lineCap='butt';
  for(const e of o){const z=e[3],f=min(1,(104-abs(e[2]))/22);if(f<=0)continue;g.globalAlpha=f;
   if(e[0]===2){const [c,d]=base[e[6]],y=e[2];g.strokeStyle=d;g.lineWidth=5.2;g.beginPath();g.moveTo(e[4],y);g.lineTo(e[5],y);g.stroke();g.strokeStyle=c;g.lineWidth=2.8;g.beginPath();g.moveTo(e[4],y-.7);g.lineTo(e[5],y-.7);g.stroke();g.strokeStyle='#ffffff66';g.lineWidth=.7;g.beginPath();g.moveTo(e[4],y-1.5);g.lineTo(e[5],y-1.5);g.stroke();if(z<0){g.globalAlpha=f*-z*.55;g.strokeStyle='#1d2324';g.lineWidth=5.6;g.beginPath();g.moveTo(e[4],y);g.lineTo(e[5],y);g.stroke()}}
   else{const w=.94+.16*z,dx=e[6]-e[4],dy=e[7]-e[5],l=hypot(dx,dy)||1,ux=dx/l,uy=dy/l,ex=ux*.3,ey=uy*.3;
    tube[e[0]].forEach(([c,s],m)=>{g.strokeStyle=c;g.lineWidth=s*w;const h=m*-.62,p=.2+m*.5;g.beginPath();g.moveTo(e[4]-ux*p+h*.5,e[5]-uy*p+h);g.lineTo(e[6]+ux*p+h*.5,e[7]+uy*p+h);g.stroke()});
    if(z<.2){g.globalAlpha=f*(.2-z)*.55;g.strokeStyle='#1d2324';g.lineWidth=11*w;g.beginPath();g.moveTo(e[4]-ex,e[5]-ey);g.lineTo(e[6]+ex,e[7]+ey);g.stroke()}}}
  g.restore();g.globalAlpha=1}},

/* metacognition: a brain, seen inside the head that uses it */
again=>{const get=headSprite(['#223a68','#5f86cc','#c9dcff','#ffffff'],[112,158]);askBrain(again);
 return(g,t,px)=>{const h=get(-PI/2+.16+.1*sin(t*.4),px),b=.5+.5*sin(t*1.1);
  g.globalAlpha=1;g.drawImage(h,0,0,200,160);
  if(!brain.complete||!brain.naturalWidth)return;
  const x=70,y=9,z=72;glow(g,x+z*.52,y+z*.46,47,'18,34,72',.62);g.drawImage(brain,x,y,z,z);
  g.globalCompositeOperation='lighter';const a=t*.7,fx=x+z*(.46+.3*cos(a)),fy=y+z*(.36+.17*sin(a*1.7));glow(g,fx,fy,15,'255,186,96',.62);glow(g,fx,fy,4,'255,240,214',.9);glow(g,x+z*.14,y+z*.36,13+3*b,'120,170,255',.35+.4*b);g.globalCompositeOperation='source-over'}},

/* resonance: two sources, one liquid surface */
()=>{const W=280,H=224,R=92*1,n=W*H,on=[],ph1=new Float32Array(n),ph2=new Float32Array(n),ux=new Float32Array(n),uy=new Float32Array(n),vx=new Float32Array(n),vy=new Float32Array(n),lx=new Float32Array(n),ly=new Float32Array(n),al=new Uint8ClampedArray(n);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,x=i-W/2,y=j-H/2,r=hypot(x,y)/104;if(r>1)continue;on.push(k);const a=x+42,b=x-42,d=hypot(a,y)+.01,e=hypot(b,y)+.01;
  ph1[k]=d*.46;ph2[k]=e*.46;const f=.62/(1+d*.014),h=.62/(1+e*.014);ux[k]=a/d*f;uy[k]=y/d*f;vx[k]=b/e*h;vy[k]=y/e*h;const c=pow(r,7)*1.5;lx[k]=x/104*c;ly[k]=y/104*c;al[k]=255*clamp((1-r)*52)}
 const C=Float32Array.from({length:1024},(_,i)=>cos(i/1024*2*PI)),env=ramp(['#07080a','#15181d','#59616d','#f6f8fb','#aab4c1','#2a2f37','#6f7986','#ffffff','#d4dbe4'],256).map(s=>s.match(/\d+/g).map(Number));
 let c=null,g2,im;
 return(g,t)=>{if(!c){c=board(W,H);g2=c.getContext('2d');im=g2.createImageData(W,H)}const d=im.data,w=t*2.6;
  for(const k of on){const a=C[((ph1[k]-w)*162.97&1023)],b=C[((ph2[k]-w)*162.97&1023)],nx=ux[k]*a+vx[k]*b+lx[k],ny=uy[k]*a+vy[k]*b+ly[k];
   const v=clamp(.5-.30*nx-.44*ny)*255|0,s=env[v],q=k*4;d[q]=s[0];d[q+1]=s[1];d[q+2]=s[2];d[q+3]=al[k]}
  g2.putImageData(im,0,0);
  const q=g.createRadialGradient(100,146,4,100,146,62);q.addColorStop(0,'#0000004d');q.addColorStop(1,'#0000');g.save();g.translate(0,117);g.scale(1,.2);g.fillStyle=q;g.beginPath();g.arc(100,146,62,0,2*PI);g.fill();g.restore();
  g.drawImage(c,8,4,184,147.2)}}
];

// Puts a live canvas where the line drawing is and returns its draw(t).
function mount(el,kind=+el.dataset.cover){
 const svg=el.querySelector('svg');let c=el.querySelector('canvas');
 if(!c){c=document.createElement('canvas');c.setAttribute('aria-hidden','true');svg?svg.after(c):el.append(c)}if(svg)svg.style.display='none';
 const g=c.getContext('2d');let at=1.9,paint=null;
 const draw=t=>{at=t;const d=min(2,devicePixelRatio||1),w=c.clientWidth*d|0,h=c.clientHeight*d|0;if(!w||!h)return;if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  const px=min(w/200,h/160);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.setTransform(px,0,0,px,(w-200*px)/2,(h-160*px)/2);
  paint=paint||painters[kind](()=>draw(at));paint(g,t,px)};
 return draw;
}
window.Covers={mount};
})();
