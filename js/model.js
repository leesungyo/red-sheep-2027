import {wishes} from './content.js';

export const MAX = 5;
export const byId = new Map(wishes.map(w => [w.id,w]));
export const cleanName = name => Array.from(String(name ?? '').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/gu,'').trim()).slice(0,20).join('');

// Do not sort. The first choice determines the silhouette and the greeting.
export function toggle(ids,id) {
  if (ids.includes(id)) return ids.filter(key => key!==id);
  return ids.length<MAX && byId.has(id) ? [...ids,id] : ids;
}
export function randomSeed() {
  return Math.floor(Math.random()*0x100000000);
}
export function variation(seed) {
  return () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
}
export function cardHash({ids,lang,seed,name}) {
  const data=new URLSearchParams({v:1,w:ids.join('.'),l:lang,s:seed.toString(36)});
  if (cleanName(name)) data.set('n',cleanName(name));
  return '#'+data.toString();
}
export function readCard(hash) {
  const data=new URLSearchParams(hash.replace(/^#/,''));
  const ids=(data.get('w') ?? '').split('.');
  const lang=data.get('l'), raw=data.get('s') || '';
  const seed=parseInt(raw,36);
  if (data.get('v')!=='1' || !['ko','en'].includes(lang)
    || !/^[a-z0-9]{1,7}$/.test(raw) || seed>0xffffffff
    || ids.length>MAX || ids.some(id=>!byId.has(id))
    || new Set(ids).size!==ids.length) return null;
  return {ids,lang,seed,name:cleanName(data.get('n'))};
}
export function describe(card) {
  const {ids,lang}=card;
  return {words:ids.map(id=>byId.get(id)[lang]),greeting:byId.get(ids[0]).blessing[lang]};
}

