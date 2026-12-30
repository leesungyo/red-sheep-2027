import {drawScene} from './print.js?v=30';
import {byId,cardHash,describe} from './model.js?v=30';
import {examples} from './examples.js?v=30';

const element=id=>document.getElementById(id);
const dialog=element('detail');
let selected=0,mode='mixed',preview='mixed';
const folioNumber=value=>String(value+1).padStart(2,'0');
const titleOf=ids=>byId.get(ids[0]).ko;
const sceneFor=(index,view)=>view==='mixed'?examples[index]:examples[index].slice(0,1);
const printCard=ids=>({ids,version:3,lang:'ko'});

function illustration(ids,width) {
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=width*.85;
  const padding=width*.025;
  drawScene(canvas.getContext('2d'),ids,{x:padding,y:padding,width:width-2*padding,height:canvas.height-2*padding});
  return canvas;
}

function enlarge(index,view) {
  preview=view;
  selected=(index+examples.length)%examples.length;
  const ids=sceneFor(selected,view),card=printCard(ids);
  element('enlarged').replaceChildren(illustration(ids,1080));
  element('scene-title').textContent=titleOf(ids);
  element('fraction').textContent=folioNumber(selected)+' / '+examples.length;
  element('combination').textContent=view==='single'?'원화':describe(card).words.join(' · ');
  element('compare').textContent=view==='single'?'소망 조합 보기':'원화 보기';
  element('open-card').href='./'+cardHash(card);
  if(!dialog.open) dialog.showModal();
}
const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries) if(isIntersecting) {
    observer.unobserve(target);
    const index=Number(target.dataset.index);
    target.querySelector('canvas').replaceWith(illustration(sceneFor(index,mode),600));
  }
},{rootMargin:'220px'});
function display(view) {
  observer.disconnect();
  mode=view;
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(view===b.dataset.mode)));
  const buttons=examples.map((ids,i)=>{
    const button=document.createElement('button');
    button.className='proof';button.dataset.index=i;
    button.innerHTML='<small></small><canvas width="600" height="510"></canvas><strong></strong>';
    button.querySelector('small').textContent=folioNumber(i);
    button.querySelector('strong').textContent=titleOf(ids);
    button.onclick=()=>enlarge(i,mode);
    observer.observe(button);
    return button;
  });
  element('prints').replaceChildren(...buttons);
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>display(b.dataset.mode));
element('compare').onclick=()=>enlarge(selected,preview==='single'?'mixed':'single');
element('before').onclick=()=>enlarge(selected-1,preview);
element('after').onclick=()=>enlarge(selected+1,preview);
element('close-print').onclick=()=>dialog.close();
dialog.addEventListener('click',event=>{if(event.target===dialog) dialog.close()});
dialog.addEventListener('keydown',event=>{
  if(event.key==='ArrowRight') enlarge(selected+1,preview);
  if(event.key==='ArrowLeft') enlarge(selected-1,preview);
});
display('mixed');
