import {parts,paper,red} from './shapes.js';
const pathCache=new Map();
function fill(ctx,shape,color) {
  if (!pathCache.has(shape)) pathCache.set(shape,new Path2D(shape));
  ctx.fillStyle=color;ctx.fill(pathCache.get(shape));
}
// A physical print sample supplies grain to all of the moving vector parts.
let stock=null,pigment=null;
export function prepareInk(image) {
  if (!image.naturalWidth) return;
  const tile=(x,y,w,h)=>{
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    c.getContext('2d').drawImage(image,x,y,w,h,0,0,w,h);
    return c;
  };
  pigment=tile(530,300,260,215);
  stock=tile(570,710,244,245);
}
export function sheet(ctx) {
  return stock ? ctx.createPattern(stock,'repeat') : paper;
}
export function lamb(ctx,pose=1,ids=[],seed=1) {
  const ink=pigment ? ctx.createPattern(pigment,'repeat') : red;
  for(const item of parts(pose,ids,seed)){
    ctx.save();
    if (item.matrix) ctx.transform(...item.matrix);
    fill(ctx,item.d,item.fill===red?ink:item.fill);
    ctx.restore();
  }
}
// Independent, hand-drawn joint poses cycle while the five centers stay
// exactly 72 degrees apart on the same circle.
export function dance(container,done) {
  const c=document.createElement('canvas');
  c.width=c.height=1200;
  const ctx=c.getContext('2d');
  container.replaceChildren(c);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration=reduced?500:3600;
  let frame,start;
  function paint(now) {
    start ??=now;
    const t=Math.min(1,(now-start)/duration);
    ctx.clearRect(0,0,1200,1200);
    for(let i=0;i<5;i++) {
      const angle=Math.PI*2*(i/5+(reduced?0:t)) - Math.PI/2;
      ctx.save();
      ctx.translate(600+375*Math.cos(angle),600+375*Math.sin(angle));
      ctx.rotate(angle+Math.PI/2);
      ctx.scale(.248,.248);ctx.translate(-768,-512);
      lamb(ctx,reduced?1:(Math.floor(t*15)+i)%3);
      ctx.restore();
    }
    if (t<1) frame=requestAnimationFrame(paint);
    else done();
  }
  frame=requestAnimationFrame(paint);
  return ()=>cancelAnimationFrame(frame);
}

