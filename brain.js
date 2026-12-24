// Shared lateral view in the simulations' 480 x 460 coordinate space.
function buildBrain(){
 const path=new Path2D('M52 282 C30 220 105 108 228 99 C323 87 421 176 434 256 Q447 312 413 347 Q300 320 211 370 Q147 394 129 327 Q57 319 52 282Z');
 const img=document.createElement('canvas');
 img.width=960;img.height=920;
 const ctx=img.getContext('2d');
 ctx.scale(2,2);
 ctx.fillStyle='#1b3054';ctx.fill(path);
 const art=new Image();
 art.onload=()=>{
  ctx.clearRect(0,0,480,460);
  ctx.drawImage(art,41,69,405,420);
  document.dispatchEvent(new Event('brainready'));
 };
 art.src='brain.webp';
 return {img,path};
}

// Reuse soft lights instead of constructing a gradient for every impulse.
function makeGlow(ctx){
 const lights=new Map();
 return (x,y,r,rgb,a)=>{
  if(a<=.01||r<=0)return;
  let light=lights.get(rgb);
  if(!light){
   light=document.createElement('canvas');
   light.width=light.height=64;
   const c=light.getContext('2d'),q=c.createRadialGradient(32,32,0,32,32,32);
   q.addColorStop(0,'rgb('+rgb+')');
   q.addColorStop(.25,'rgba('+rgb+',.78)');
   q.addColorStop(1,'rgba('+rgb+',0)');
   c.fillStyle=q;c.fillRect(0,0,64,64);
   if(lights.size>160)lights.clear();
   lights.set(rgb,light);
  }
  const alpha=ctx.globalAlpha;
  ctx.globalAlpha=alpha*Math.min(1,a);
  ctx.drawImage(light,x-r,y-r,2*r,2*r);
  ctx.globalAlpha=alpha;
 };
}
