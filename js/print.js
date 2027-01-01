import {resolveArt,sceneBody} from './scene.js?v=36';
import {pairBody} from './pairs.js?v=36';
import {variation} from './model.js?v=36';

// Only the path, group and transform subset produced by the art tools.
// Synchronous Path2D keeps the card ready for Save even on slow connections.
export function paintPaths(ctx,body) {
  const styles=[{fill:'#000'}],clips=new Map();
  body=body.replace(/<clipPath id="(\w+)">(.*?)<\/clipPath>/g,(_,id,inside)=>{
    const shape=new Path2D();
    for(const [,d,m] of inside.matchAll(/<path d="([^"]*)" transform="matrix\(([^)]*)\)"\/>/g)) shape.addPath(new Path2D(d),new DOMMatrix(m.split(' ').map(Number)));
    clips.set(id,shape);
    return '';
  });
  for (const [tag] of body.matchAll(/<\/?(?:path|g)\b[^>]*>/g)) {
    if(tag.startsWith('</g')) {styles.pop();ctx.restore();continue}
    ctx.save();
    const attrs=Object.fromEntries(Array.from(tag.matchAll(/([\w-]+)="([^"]*)"/g),m=>[m[1],m[2]]));
    const style={...styles.at(-1),...attrs};
    for(const [,fn,args] of (attrs.transform||'').matchAll(/(\w+)\(([^()]+)\)/g)) {
      const [a,b,c]=args.trim().split(/[, ]+/).map(Number);
      if(fn==='translate') ctx.translate(a,b||0);
      else if(fn==='scale') ctx.scale(a,b??a);
      else if(fn==='rotate') {
        ctx.translate(b||0,c||0);ctx.rotate(a*Math.PI/180);ctx.translate(-b||0,-c||0);
      } else if(fn==='matrix') ctx.transform(...args.trim().split(/[, ]+/).map(Number));
      else throw Error('Unsupported transform '+fn);
    }
    if(attrs['clip-path']) ctx.clip(clips.get(attrs['clip-path'].slice(5,-1)));
    if(tag.startsWith('<g')) {styles.push(style);continue}
    const path=new Path2D(attrs.d);
    if(style.fill!=='none') {
      ctx.fillStyle=style.fill;ctx.fill(path,style['fill-rule']||'nonzero');
    }
    if(style.stroke && style.stroke!=='none') {
      ctx.strokeStyle=style.stroke;ctx.lineWidth=Number(style['stroke-width']||1);
      ctx.lineJoin=style['stroke-linejoin']||'miter';ctx.lineCap=style['stroke-linecap']||'butt';
      ctx.stroke(path);
    }
    ctx.restore();
  }
}

// Two sizes of grain and a very slight broken edge, fixed across redraws.
// Bound the actual ink including extended ears or tail, not the template rectangle.
function impress(canvas) {
  const {width:w,height:h}=canvas,ctx=canvas.getContext('2d');
  const image=ctx.getImageData(0,0,w,h),dst=image.data;
  const src=new Uint8ClampedArray(dst);
  const noise=variation(2027);
  const pitch=18,cols=Math.ceil(w/pitch)+1,rows=Math.ceil(h/pitch)+1;
  const clouds=Float32Array.from({length:cols*rows},()=>noise()*13-6.5);
  let left=w,right=0,top=h,bottom=0;
  for (let y=1;y<h-1;y++) {
    const v=(y%pitch)/pitch,row=Math.floor(y/pitch)*cols;
    for (let x=1,i=(y*w+1)*4;x<w-1;x++,i+=4) {
      const a=src[i+3];
      if (!a) continue;
      left=Math.min(x,left);right=Math.max(x,right);top=Math.min(y,top);bottom=Math.max(y,bottom);
      const j=row+Math.floor(x/pitch),u=(x%pitch)/pitch;
      const shade=(1-v)*((1-u)*clouds[j]+u*clouds[j+1])+v*((1-u)*clouds[j+cols]+u*clouds[j+cols+1]);
      const fleck=(noise()+noise()-1)*29+shade;
      if(a<255 || !src[i-1] || !src[i+7] || !src[i+3-w*4] || !src[i+3+w*4]) dst[i+3]=a*(.46+noise()*.82);
      const density=src[i]>238?.3:1;
      dst[i]+=fleck*density;dst[i+1]+=fleck*density;dst[i+2]+=fleck*density;
    }
  }
  ctx.putImageData(image,0,0);
  return [left-1,top-1,right-left+3,bottom-top+3];
}

let lastPrint;
export function drawScene(ctx,ids,frame,version=3) {
  const scene=version>=4 ? pairBody(ids) : null;
  const key=(scene?'pair:':'')+ids.join('.');
  if(lastPrint?.key!==key) {
    const canvas=lastPrint?.canvas ?? document.createElement('canvas');
    canvas.width=1440;canvas.height=1224;
    const brush=canvas.getContext('2d',{willReadFrequently:true});
    brush.scale(1.2,1.2);
    paintPaths(brush,scene || sceneBody(resolveArt(ids)));
    brush.resetTransform();
    lastPrint={key,canvas,box:impress(canvas)};
  }
  const {canvas,box}=lastPrint;
  const scale=Math.min(frame.width/box[2],frame.height/box[3]);
  const width=box[2]*scale,height=box[3]*scale;
  ctx.drawImage(canvas,...box,frame.x+(frame.width-width)/2,frame.y+(frame.height-height)/2,width,height);
}
