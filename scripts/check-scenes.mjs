// node scripts/check-scenes.mjs  Checks that every scene can be painted by js/print.js.
import {readFileSync,readdirSync} from 'node:fs';
const dir=new URL('../assets/scenes/',import.meta.url);
const listed=new Set([...readFileSync(new URL('../js/pairs.js',import.meta.url),'utf8').match(/new Set\(\[([\s\S]*?)\]\)/)[1].matchAll(/'(\w+)'/g)].map(m=>m[1]));
const ids=new Set('health friend love wealth achieve study job rise move grow luck free self passion change courage'.split(' '));
let bad=0;const fail=(f,why)=>{bad++;console.log('FAIL',f,why)};
const files=readdirSync(dir).filter(f=>f.endsWith('.svg'));
for (const f of files) {
  const s=readFileSync(new URL(f,dir),'utf8'),name=f.slice(0,-4),[a,b]=name.split('_');
  if (!listed.has(name)) fail(f,'not listed in js/pairs.js');
  if (!ids.has(a) || !ids.has(b) || a===b) fail(f,'unknown wish in the file name');
  if (!/<svg[^>]*viewBox="0 0 1200 1020"/.test(s)) fail(f,'viewBox must be 0 0 1200 1020');
  for (const [,tag] of s.matchAll(/<([a-zA-Z]+)/g)) if (!['svg','title','g','path'].includes(tag)) fail(f,'<'+tag+'> is not painted');
  for (const [t] of s.matchAll(/<(?:g|path)\b[^>]*>/g)) {
    const m=t.match(/\s(style|class|clip-path|mask|filter|opacity|fill-opacity)=/);if (m) fail(f,m[1]+' is ignored');
    const tr=t.match(/\stransform="([^"]*)"/);if (tr) for (const [,fn] of tr[1].matchAll(/(\w+)\s*\(/g)) if (!['translate','rotate','scale'].includes(fn)) fail(f,'transform '+fn+'()');
    if (/^<g[^>]*\/>$/.test(t)) fail(f,'self-closing <g/>');
    if (/^<path/.test(t) && !/\/>$/.test(t)) fail(f,'<path> must be self-closing');
    if (/^<path/.test(t) && !/\sd="/.test(t)) fail(f,'<path> without d');
  }
}
for (const n of listed) if (!files.includes(n+'.svg')) fail(n,'listed but the file is missing');
console.log(files.length+' scenes, '+bad+' problems');
process.exit(bad?1:0);
