import {downloadVector} from './vector.js';
import {labels,wishes} from './content.js?v=3';
import {toggle,cardHash,cleanName,randomSeed,readCard} from './model.js';
import {Tilt,WishField} from './physics.js?v=2';
import {dance,prepareInk} from './lamb.js';
import {postcard,downloadPrint} from './postcard.js';

const $=id=>document.getElementById(id);
const art=new Image();
art.src='./assets/lamb.jpg';
const year=document.querySelector('.date img');
const state={ids:[],lang:'ko',seed:0,name:''};
let field,tilt,stopDance,noticeTimer;
const t=key=>labels[state.lang][key];

function notify(key) {
  clearTimeout(noticeTimer);
  $('notice').textContent=t(key);
  $('notice').classList.add('on');
  noticeTimer=setTimeout(clearNotice,2600);
}
function clearNotice() {
  clearTimeout(noticeTimer);
  $('notice').classList.remove('on');
  $('notice').textContent='';
}
function language(lang) {
  state.lang=lang;
  document.documentElement.lang=lang;
  document.title=t('title');
  document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
  document.querySelectorAll('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.lang===lang)));
  $('name').placeholder=t('name');
}
function show(id) {
  tilt?.stop();field?.destroy();stopDance?.();
  field=tilt=stopDance=null;
  clearNotice();
  document.querySelectorAll('.screen').forEach(panel=>panel.hidden=panel.id!==id);
  if (id!=='loading') $('ring').replaceChildren();
  const heading=$(id).querySelector('h1,h2');
  heading.tabIndex=-1;
  if (id!=='home') heading.focus({preventScroll:true});
  window.scrollTo(0,0);
}
function select(id) {
  const next=toggle(state.ids,id);
  if (state.ids===next) return notify('limit');
  state.ids=next;
  field.select(next);
  $('count').textContent=next.length;
  $('commit').disabled=!next.length;
}
function choose() {
  show('choose');
  state.ids=[];state.name='';$('name').value='';
  $('commit').disabled=true;$('count').textContent='0';
  field=new WishField($('stage'),wishes,state.lang,select);
  tilt=new Tilt(field,notify,enabled=>{
    $('tilt').textContent=t(enabled?'tiltOn':'tilt');
    $('tilt').setAttribute('aria-pressed',String(enabled));
  });
}
function draw() {
  $('caption').textContent=postcard($('card'),state,year);
}
function urlForCard() {
  return cardHash(state);
}
function result() {
  show('result');
  $('manual').hidden=true;
  $('name').value=state.name;
  draw();
}
function begin() {
  if (!state.ids.length) return;
  state.seed=randomSeed();
  show('loading');
  stopDance=dance($('ring'),()=>{
    history.pushState(null,'',urlForCard());
    result();
  });
}
function route() {
  if (!location.hash) {
    language(state.lang);show('home');return;
  }
  const card=readCard(location.hash);
  if (!card) {
    history.replaceState(null,'',location.href.split('#')[0]);
    language(state.lang);show('home');notify('invalid');return;
  }
  Object.assign(state,card);language(state.lang);result();
}
async function copy() {
  if (location.protocol==='file:') return notify('offline');
  const url=new URL(urlForCard(),location.href).href;
  try {
    await navigator.clipboard.writeText(url);notify('copied');
  } catch {
    $('manual').hidden=false;$('url').value=url;
    $('url').focus();$('url').select();
  }
}

document.querySelectorAll('[data-lang]').forEach(el=>el.onclick=()=>language(el.dataset.lang));
$('start').onclick=choose;
$('back').onclick=()=>show('home');
$('tilt').onclick=()=>tilt?.toggle();
$('commit').onclick=begin;
$('share').onclick=copy;
$('vector').onclick=()=>downloadVector(state);
$('save').onclick=()=>downloadPrint($('card'),notify);
$('again').onclick=()=>{
  history.replaceState(null,'',location.href.split('#')[0]);
  choose();
};
$('name').oninput=()=>{
  state.name=cleanName($('name').value);
  draw();$('manual').hidden=true;
  // Update the current entry. No server write or analytics event.
  history.replaceState(null,'',urlForCard());
};
window.addEventListener('hashchange',route);
route();
Promise.allSettled([art.decode(),year.decode()]).then(()=>{
  prepareInk(art);
  if (!$('result').hidden) draw();
});


