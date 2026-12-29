import {labels,wishes} from './content.js?v=7';
import {toggle,cardHash,cleanName,randomSeed,readCard} from './model.js?v=5';
import {Tilt,WishField,allowMotion} from './physics.js?v=5';
import {dance,prepareInk} from './lamb.js';
import {postcard,downloadPrint} from './postcard.js?v=5';

const $=id=>document.getElementById(id);
const art=new Image();
art.src='./assets/lamb.jpg';
const year=document.querySelector('.date img');
const state={ids:[],lang:'ko',seed:0,owner:'',name:'',shared:false};
let field,tilt,stopDance,noticeTimer;
let motion=Promise.resolve();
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
  $('owner').placeholder=t('owner');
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
function setWishes(ids) {
  state.ids=ids;
  field.select(ids);
  $('count').textContent=ids.length;
  $('commit').disabled=$('reset').disabled=!ids.length;
}
function select(id) {
  const next=toggle(state.ids,id);
  if (state.ids===next) return notify('limit');
  setWishes(next);
}
function leaveCard() {
  if (location.hash) history.replaceState(null,'',location.href.split('#')[0]);
  // A card opened from a link carries the sender's name. Do not reuse it.
  if (state.shared) state.owner='';
  state.shared=false;
}
function goHome() {
  leaveCard();show('home');
}
function askName() {
  show('who');
  $('owner').value=state.owner;
  $('owner-next').disabled=!state.owner;
}
function choose() {
  show('choose');
  state.name='';$('name').value='';
  field=new WishField($('stage'),wishes,state.lang,select);
  setWishes([]);
  const sensor=tilt=new Tilt(field);
  motion.then(()=>sensor.start());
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
  Object.assign(state,card,{shared:true});language(state.lang);result();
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
$('start').onclick=()=>{motion=allowMotion();askName()};
$('owner').oninput=()=>{$('owner-next').disabled=!cleanName($('owner').value)};
$('who-form').onsubmit=event=>{
  event.preventDefault();
  state.owner=cleanName($('owner').value);
  if (state.owner) choose();
};
$('skip').onclick=()=>{state.owner='';choose()};
document.querySelectorAll('[data-home]').forEach(el=>el.onclick=goHome);
$('reset').onclick=()=>setWishes([]);
$('commit').onclick=begin;
$('share').onclick=copy;
$('save').onclick=()=>downloadPrint($('card'),notify);
$('again').onclick=()=>{
  const shared=state.shared;
  leaveCard();
  motion=allowMotion();
  if (shared) askName(); else choose();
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
