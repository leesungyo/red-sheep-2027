import {loadMix,mixBody} from './mix.js?v=37';

// Hand-drawn scenes for two wishes. The key is "first_second", so order matters.
// Add an SVG to assets/scenes, then add its name here. Raise "art" when a drawing changes.
const art=4;
const scenes=new Set([
  'love_change','free_wealth','wealth_free','free_achieve','achieve_free',
  'health_achieve','friend_courage','health_rise','love_free','luck_change','love_achieve',
  'self_health','self_friend','self_love','self_wealth','self_study','self_job',
  'self_move','self_grow','self_luck','self_passion','self_courage'
]);
const loaded=new Map();
const key=ids=>ids.join('_');
const drawn = ids => ids.length===2 && scenes.has(key(ids));
// Two or more wishes may have a composed scene. Only the loaded table knows for sure.
export const hasPair = ids => drawn(ids) || (ids.length>1 && mixBody(ids)!==null);
// undefined: not loaded yet. null: could not be loaded, use the ordinary drawing.
export const pairBody = ids => drawn(ids) ? loaded.get(key(ids)) : ids.length>1 ? mixBody(ids) : null;

// The drawing itself is synchronous, so the scene has to arrive before draw().
const waiting=new Map();
export function loadPair(ids) {
  if (ids.length>1 && !drawn(ids)) return loadMix();
  if (!drawn(ids) || loaded.get(key(ids))) return Promise.resolve();
  const name=key(ids);
  if (!waiting.has(name)) waiting.set(name,fetch('./assets/scenes/'+name+'.svg?v='+art)
    .then(r=>{if (!r.ok) throw Error(r.status);return r.text()})
    .then(svg=>loaded.set(name,inner(svg)),()=>loaded.set(name,null))
    .finally(()=>waiting.delete(name)));
  return waiting.get(name);
}
export const inner = svg => svg.replace(/^[\s\S]*?<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'')
  .replace(/<title>[\s\S]*?<\/title>/g,'').trim();
