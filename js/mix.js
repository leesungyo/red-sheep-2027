// Composed scenes: one main lamb plus the props of the other wishes.
// assets/mix.json is baked from the drawing tool, so nothing is measured here.
//   p  drawings  "path|fill|stroke width cap"
//   m  positions "a b c d e f"        c  clips "drawing,position;..."
//   i  pieces    "drawing,position[,clip...]"
//   s  scenes    {first_second_...: [scale, x, y, piece, piece, ...]}
import {composeIds} from './model.js?v=37';
const art=2;
let mix,waiting;
export function loadMix() {
  if (mix!==undefined) return Promise.resolve();
  waiting ??= fetch('./assets/mix.json?v='+art)
    .then(r=>{if (!r.ok) throw Error(r.status);return r.json()})
    .then(data=>{mix=data},()=>{mix=null})
    .finally(()=>{waiting=null});
  return waiting;
}
// undefined: not loaded yet. null: no composed scene, use the ordinary drawing.
export function mixBody(ids) {
  if (mix===undefined) return undefined;
  const scene=mix?.s[composeIds(ids).join('_')];
  if (!scene) return null;
  const [scale,x,y,...pieces]=scene,defs=new Map();
  const shape=ref=>{const [d,at]=ref.split(',');return '<path d="'+mix.p[d].split('|')[0]+'" transform="matrix('+mix.m[at]+')"/>'};
  const body=pieces.map(n=>{
    const [drawing,at,...clips]=mix.i[n].split(',');
    const [d,fill,line]=mix.p[drawing].split('|');
    const [stroke,width,round]=line.split(' ');
    let tag='<path fill="'+fill+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+width+'"'+(round?' stroke-linecap="round" stroke-linejoin="round"':''):'')
      +' transform="matrix('+mix.m[at]+')" d="'+d+'"/>';
    for (const c of clips) {
      if (!defs.has(c)) defs.set(c,'<clipPath id="cut'+c+'">'+mix.c[c].split(';').map(shape).join('')+'</clipPath>');
      tag='<g clip-path="url(#cut'+c+')">'+tag+'</g>';
    }
    return tag;
  }).join('');
  return [...defs.values()].join('')+'<g transform="translate('+x+' '+y+') scale('+scale+')">'+body+'</g>';
}
