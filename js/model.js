import {wishes} from './content.js?v=37';

export const MAX = 5;
export const byId = new Map(wishes.map(w => [w.id,w]));
export const cleanName = name => Array.from(String(name ?? '').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/gu,'').trim()).slice(0,20).join('');

// Korean names that end in a consonant take the friendly suffix: 복실 becomes 복실이.
export function petName(name,lang) {
  const clean=cleanName(name);
  const code=(clean.at(-1) ?? '').charCodeAt(0)-0xac00;
  return lang==='ko' && code>=0 && code<11172 && code%28 ? clean+'이' : clean;
}

// Keep tap chronology intact while the user can still deselect a chip.
export function toggle(ids,id) {
  if (ids.includes(id)) return ids.filter(key => key!==id);
  return ids.length<MAX && byId.has(id) ? [...ids,id] : ids;
}
// Fixed artwork order is independent of language, UI order and physical positions.
const ranking = 'health friend love wealth achieve study job rise move grow luck free self passion change courage'.split(' ');
export const printOrder = ids => [...ids].sort((a,b)=>ranking.indexOf(a)-ranking.indexOf(b));
export const composeIds = ids => ids.length ? [ids[0],...printOrder(ids.slice(1))] : [];

export function variation(seed) {
  return () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
}
// o is the person's name, n is the sheep's name. In v1 links n was the person's name.
// v3 cards keep their first drawing. v4 adds the scenes in pairs.js.
export function cardHash({ids,lang,version=4,seed,owner,name}) {
  const data=version>=3 ? new URLSearchParams({v:version,w:composeIds(ids).join("."),l:lang})
    : new URLSearchParams({v:2,w:ids.join("."),l:lang,s:seed.toString(36)});
  if (cleanName(owner)) data.set('o',cleanName(owner));
  if (cleanName(name)) data.set('n',cleanName(name));
  return '#'+data.toString();
}
// The maker's own address has m=1. The copied link leaves it out, so everyone who opens it is a visitor.
export function makerHash(card) {
  return cardHash(card)+'&m=1';
}
export function readCard(hash) {
  const data=new URLSearchParams(hash.replace(/^#/,''));
  const ids=(data.get('w') ?? '').split('.');
  const version=data.get('v'),lang=data.get('l'), raw=data.get('s') || '';
  const current=version==='3' || version==='4';
  const seed=current ? 0 : parseInt(raw,36);
  if (!['1','2','3','4'].includes(version) || !['ko','en'].includes(lang)
    || (!current && (!/^[a-z0-9]{1,7}$/.test(raw) || seed>0xffffffff))
    || ['w','v','l','o','n','s','m'].some(k=>data.getAll(k).length>1)
    || ids.length>MAX || ids.some(id=>!byId.has(id))
    || new Set(ids).size!==ids.length) return null;
  const old=version==='1';
  return {version:Number(version),shared:data.get('m')!=='1',ids:current?composeIds(ids):ids,lang,seed,
    owner:cleanName(data.get(old?'n':'o')),name:old?'':cleanName(data.get('n'))};
}
export function describe(card) {
  const {ids,lang}=card;
  return {words:(card.version>=3 ? printOrder(ids) : ids).map(id=>byId.get(id)[lang]),greeting:byId.get(ids[0]).blessing[lang]};
}
