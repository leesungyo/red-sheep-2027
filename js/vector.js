import {sceneSVG} from './scene.js?v=37';
import {parts} from './shapes.js';

// No bitmap, foreignObject, external font or remote reference. Hide the
// filters by removing the filter attribute on the "sheep" group.
export function sheepSVG(card=null, grain=true) {
  if (card?.version>=3) return sceneSVG(card.ids,grain,card.version);
  const pose=card?card.seed%3:1;
  const paths=parts(pose,card?.ids,card?.seed).map(({id,fill,d,matrix})=>{
    const transform=matrix?' transform="matrix('+matrix.map(v=>+v.toFixed(5)).join(' ')+')"':'';
    return '    <path id="'+id+'" fill="'+fill+'"'+transform+' d="'+d+'"/>';
  });
  const [w,h,view]=card?[1780,1200,'-160 -114 1780 1200']:[1536,1024,'0 0 1536 1024'];
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="'+view+'">',
    '  <title>Red Sheep · 2027</title>',
    grain?`  <defs>
    <filter id="ink" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency=".24" numOctaves="3" seed="14" result="fibre"/>
      <feDisplacementMap in="SourceGraphic" in2="fibre" scale="5" xChannelSelector="R" yChannelSelector="G" result="edge"/>
      <feColorMatrix in="fibre" type="saturate" values="0" result="gray"/>
      <feComposite in="edge" in2="gray" operator="arithmetic" k1="0" k2="1" k3=".29" k4="-.135" result="print"/>
      <feComposite in="print" in2="edge" operator="in"/>
    </filter>
  </defs>`:'',
    '  <g id="sheep"'+(grain?' filter="url(#ink)"':'')+'>',
    ...paths,'  </g>','</svg>'
  ].join('\n');
}
export function downloadVector(card) {
  const data=new Blob([sheepSVG(card)],{type:'image/svg+xml;charset=utf-8'});
  const url=URL.createObjectURL(data);
  const anchor=document.createElement('a');
  anchor.href=url;anchor.download='2027-my-sheep.svg';anchor.rel='noopener';
  document.body.append(anchor);anchor.click();anchor.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}

