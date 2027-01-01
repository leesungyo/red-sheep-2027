import {drawScene} from './print.js?v=36';
import {describe,cleanName,petName,variation} from './model.js?v=36';
import {labels} from './content.js?v=36';
import {sheet,lamb} from './lamb.js';

const font=' "Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",Arial,sans-serif';
// The big 2027 above the sheep is hidden for now. Set this to true to bring it back.
const showYear=false;
const ink='#1b1a20',accent='#da1735',muted='#62636b';
// The preview is the export itself: one 4:5 print at 1440 x 1800.
export function postcard(canvas,state,year) {
  const ctx=canvas.getContext('2d');
  const {lang,ids,seed}=state;
  const owner=cleanName(state.owner),name=petName(state.name,state.lang);
  const t=labels[lang];
  const {words,greeting}=describe(state);
  const rand=variation(seed);
  const caption=owner?t.ownerCaption.replace('{owner}',()=>owner):t.caption;
  const alt=[caption,...(name?[name]:[]),'2027',...words,greeting,t.close].join(' · ');
  canvas.setAttribute('aria-label',alt);
  ctx.fillStyle=sheet(ctx);ctx.fillRect(0,0,1440,1800);
  ctx.textAlign='center';ctx.textBaseline='middle';
  function line(text,y,size,weight=800,color=ink,max=1260) {
    ctx.font=weight+' '+size+'px'+font;
    if (ctx.measureText(text).width>max) ctx.font=weight+' '+Math.floor(size*max/ctx.measureText(text).width)+'px'+font;
    ctx.fillStyle=color;ctx.fillText(text,720,y);
  }
  if (showYear) {
    line(caption,name?80:112,50,750);
    if (name) line(name,176,98,900);
    const [w,top]=name?[565,262]:[686,172],h=w*151/508;
    if (year.naturalWidth) ctx.drawImage(year,720-w/2,top,w,h);
    else line('2027',top+h/2,h,1000);
  } else {
    // The sheep's name takes the size and place of the hidden 2027.
    // Reading order: name, greeting, wishes. The rest stays quiet.
    if (name) {
      line(caption,104,50,600);
      line(name,290,212,900);
    } else {
      if (owner) line(t.ownerOf.replace('{owner}',()=>owner),130,56,600);
      line(t.caption,owner?256:220,124,900,ink,1180);
    }
  }
  if (state.version>=3) {
    drawScene(ctx,ids,{x:90,y:420,width:1260,height:870},state.version);
  } else {
    const pose=seed%3;
    ctx.save();ctx.translate(720,858);
    ctx.rotate(rand()*.11-.105);
    const zoom=.779+rand()*.026;
    ctx.scale(zoom,zoom);ctx.translate(-722,-435);
    lamb(ctx,pose,ids,seed);ctx.restore();
  }
  line(words.join('  ·  '),1356,50,700,accent);
  ctx.font='800 74px'+font;
  if(ctx.measureText(greeting).width>1180) {
    const chunks=greeting.split(' ');
    let split=1;
    for (let i=1;i<chunks.length;i++) {
      if(Math.abs(chunks.slice(0,i).join(' ').length-greeting.length/2)<
        Math.abs(chunks.slice(0,split).join(' ').length-greeting.length/2)) split=i;
    }
    line(chunks.slice(0,split).join(' '),1468,74,800);
    line(chunks.slice(split).join(' '),1562,74,800);
  } else line(greeting,1515,74,800);
  line(t.close,1702,44,500,muted);
  return alt;
}

// Prepare before the tap so the browser retains its direct user gesture.
// The same full-size PNG doubles as a long-press target in mobile webviews.
let printRevision=0,printTimer;
export function preparePrint(canvas,image,button,notify) {
  const revision=++printRevision;
  clearTimeout(printTimer);
  button.disabled=true;
  image.hidden=true;
  if (image.src) {
    URL.revokeObjectURL(image.src);
    image.removeAttribute('src');
  }
  printTimer=setTimeout(()=>canvas.toBlob(blob=>{
    if (revision!==printRevision) return;
    if (!blob) return notify('error');
    image.src=URL.createObjectURL(blob);
    image.hidden=false;
    button.disabled=false;
  },'image/png'),120);
}

export function downloadPrint(image,notify) {
  if (!image.src) return notify('error');
  const a=document.createElement('a');
  a.href=image.src;a.download='2027-red-sheep.png';a.rel='noopener';
  document.body.append(a);a.click();a.remove();
  notify('saving');
}
