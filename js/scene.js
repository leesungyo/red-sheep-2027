import {plates} from './plates.js?v=36';
import {pins,sharesSpace,dye} from './anchors.js?v=36';
import {preferences,detailPath} from './details.js?v=36';
import {pairBody} from './pairs.js?v=36';
import {composeIds} from './model.js?v=36';

// Exhaustive matching is inexpensive for at most four details. A squared cost
// favours two small moves over a last resort. Fixed iteration order breaks ties.
export function resolveArt(ids) {
  const [pose,...extras]=composeIds(ids);
  const available=pins[pose];
  const chosen=[],used=new Set();
  let best,lowest=Infinity;
  function place(i,cost) {
    if (cost>=lowest) return;
    if (i===extras.length) {
      best=chosen.slice();lowest=cost;
      return;
    }
    const code=extras[i];
    const preferred=pose==='study' && code==='love' ? ['book','breast','ear','crest'] :
      pose==='self' && code==='love' ? ['breast','crest','ear','ankle'] : preferences[code];
    const options=preferred.filter(pin=>available[pin]);
    for (const [rank,pin] of options.entries()) {
      const area=pin==='sprig' ? sharesSpace[pose]||pin : pin;
      if (used.has(area)) continue;
      used.add(area);
      chosen.push({code,pin});
      place(i+1,cost+rank*rank);
      chosen.pop();
      used.delete(area);
    }
  }
  place(0,0);
  if (!best) throw Error('No placement for '+ids.join('.'));
  return {pose,details:best};
}

export function detailLayer(pose,{code,pin}) {
  const points=pins[pose][pin];
  const list=Array.isArray(points[0]) ? points : [points];
  const svg=list.map(([x,y,s=1,turn=0,dir=1],i)=>{
    const d=detailPath(pin,code,dye[pose] || '#e51838',pose,i);
    if (!d) return '';
    return '<g transform="translate('+x+' '+y+') rotate('+turn+') scale('+(dir*s)+' '+s+')">'+d+'</g>';
  }).join('');
  return '<g id="cut-'+code+'-'+pin+'">'+svg+'</g>';
}

// Replace the original silhouette part before adding the new path. Never cover it with a box.
export function sceneBody({pose,details}) {
  const remove=new Set();
  for(const {pin,code} of details) {
    if (pin==='tail') {
      if(pose==='friend') {remove.add('left-tail');remove.add('right-tail')}
      else remove.add(pose+'-tail');
    }
    if (pin==='gaze' && code!=='courage') {
      remove.add(pose+'-eye');remove.add(pose+'-pupil');
      if(code==='free') {remove.add(pose+'-far-eye');remove.add(pose+'-far-pupil')}
    }
  }
  const base=remove.size ? plates[pose].replace(/<path id="([^"]+)"[^>]*\/>/g,
    (tag,id)=>remove.has(id)?'':tag) : plates[pose];
  return base+details.map(cut=>detailLayer(pose,cut)).join('');
}
const fibres='<defs><filter id="fibres" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB">'+
  '<feTurbulence type="fractalNoise" baseFrequency=".24" numOctaves="3" seed="14" result="fibre"/>'+
  '<feDisplacementMap in="SourceGraphic" in2="fibre" scale="5" xChannelSelector="R" yChannelSelector="G" result="edge"/>'+
  '<feColorMatrix in="fibre" type="saturate" values="0" result="gray"/>'+
  '<feComposite in="edge" in2="gray" operator="arithmetic" k1="0" k2="1" k3=".29" k4="-.135" result="print"/>'+
  '<feComposite in="print" in2="edge" operator="in"/></filter></defs>';
export function sceneSVG(ids,grain=false,version=3) {
  const body=(version>=4 && pairBody(ids)) || sceneBody(resolveArt(ids));
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1020" viewBox="0 0 1200 1020">'+
    '<title>Red Sheep · 2027</title>'+(grain?fibres+'<g filter="url(#fibres)">'+body+'</g>':body)+'</svg>';
}
