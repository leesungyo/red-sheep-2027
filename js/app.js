import {labels,wishes} from './content.js?v=37';
import {toggle,cardHash,makerHash,cleanName,composeIds,readCard} from './model.js?v=37';
import {hasPair,pairBody,loadPair} from './pairs.js?v=37';
import {Tilt,WishField,allowMotion} from './physics.js?v=7';
import {dance,prepareInk} from './lamb.js';
import {postcard,preparePrint,downloadPrint} from './postcard.js?v=37';

const $=id=>document.getElementById(id);
const art=new Image();
art.src='./assets/lamb.jpg';
const year=document.querySelector('.date img');
const state={ids:[],lang:'ko',version:4,seed:0,owner:'',name:'',shared:false};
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
  const {ids,version}=state;
  if (version>=4 && hasPair(ids) && pairBody(ids)===undefined) {
    $('save').disabled=true;
    loadPair(ids).then(()=>{if (state.ids===ids && !$('result').hidden) draw()});
    return;
  }
  $('caption').textContent=postcard($('card'),state,year);
  preparePrint($('card'),$('print-image'),$('save'),notify);
}
function result() {
  show('result');
  // Someone who opens a copied link sees only the card and one button.
  const {shared,owner}=state;
  $('result').classList.toggle('visiting',shared);
  $('result-title').textContent=shared?t(owner?'ownerVisit':'visit').replace('{owner}',()=>owner):t('arrived');
  $('again').textContent=t(shared?'makeMine':'again');
  $('again').className=shared?'action':'text-button again';
  $('manual').hidden=true;
  $('name').value=state.name;
  draw();
}
function begin() {
  if (!state.ids.length) return;
  state.version=4;
  state.seed=0;
  state.ids=composeIds(state.ids);
  loadPair(state.ids);
  show('loading');
  stopDance=dance($('ring'),()=>{
    state.shared=false;
    history.pushState(null,'',makerHash(state));
    result();
  });
}
function route() {
  if (!location.hash) {
    if (state.shared) leaveCard();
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
  const url=new URL(cardHash(state),location.href).href;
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
$('save').onclick=()=>downloadPrint($('print-image'),notify);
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
  history.replaceState(null,'',makerHash(state));
};
window.addEventListener('hashchange',route);
route();
Promise.allSettled([art.decode(),year.decode()]).then(()=>{
  prepareInk(art);
  if (!$('result').hidden) draw();
});
