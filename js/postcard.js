import {describe,cleanName,petName,variation} from './model.js?v=5';
import {labels} from './content.js?v=5';
import {sheet,lamb} from './lamb.js';

const font=' "Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",Arial,sans-serif';
// The big 2027 above the sheep is hidden for now. Set this to true to bring it back.
const showYear=false;
const ink='#1b1a20',accent='#da1735';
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
    line(caption,name?100:230,name?54:66,750);
    if (name) line(name,290,212,900);
  }
  const pose=seed%3;
  ctx.save();ctx.translate(720,858);
  ctx.rotate(rand()*.11-.105);
  const zoom=.779+rand()*.026;
  ctx.scale(zoom,zoom);ctx.translate(-722,-435);
  lamb(ctx,pose,ids,seed);ctx.restore();
  line(words.join('  ·  '),1360,62,800,accent);
  ctx.font='750 60px'+font;
  if(ctx.measureText(greeting).width>1240) {
    const chunks=greeting.split(' ');
    let split=1;
    for (let i=1;i<chunks.length;i++) {
      if(Math.abs(chunks.slice(0,i).join(' ').length-greeting.length/2)<
        Math.abs(chunks.slice(0,split).join(' ').length-greeting.length/2)) split=i;
    }
    line(chunks.slice(0,split).join(' '),1485,60,800);
    line(chunks.slice(split).join(' '),1561,60,800);
  } else line(greeting,1525,60,800);
  line(t.close,1701,46,900,accent);
  return alt;
}

export function downloadPrint(canvas,notify) {
  canvas.toBlob(blob=>{
    if (!blob) return notify('error');
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;a.download='2027-red-sheep.png';a.target='_blank';a.rel='noopener';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    notify('saving');
  },'image/png');
}
