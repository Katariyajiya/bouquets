import {
  empty, flowers, wraps, ribbons, friends, treats, papers, hasLetter, counts, removeStem,
  MAX_MESSAGE, MAX_NAME, MAX_STEMS, readAddress, giftURL, flowerCode, wrapStyles, bowStyles
} from './state.js';
import {bouquet, flowerIcon, characterIcon, bowIcon, wrapIcon} from './bouquet.js';
import {fillLetter, description, renderGift, closeLetter} from './gift.js';
import {pack} from './treats.js';

const $=id=>document.getElementById(id);
const sections=['Flowers','Letter','Character','Wrap & ribbon','Treat'];
const visibleFlowers=9;
const shortNames=['Flowers','Letter','Character','Wrap','Treat'];
let state=empty(), active=0, previewing=false;
let noticeTimer, loaderTimer;
const past=[], future=[];
const mobile=matchMedia('(max-width: 760px)');
function announce(text) {
  clearTimeout(noticeTimer);
  $('status').textContent=text;
  $('status').hidden=false;
  noticeTimer=setTimeout(()=>$('status').hidden=true,3000);
}
function selectPanel(i,scroll=true) {
  active=i;
  sections.forEach((_,j)=>{
    const selected=i===j;
    $('section-'+j).classList.toggle('selected',selected);
    $('header-'+j).setAttribute('aria-expanded',String(selected));
    $('tab-'+j).setAttribute('aria-pressed',String(selected));
    $('body-'+j).hidden=!selected;
  });
  if(scroll)$('panel').scrollTop=0;
  if(mobile.matches&&scroll)window.scrollTo(0,0);
  $('composition').classList.toggle('writing',i===1);
  renderAttachments();
}
function choice(group,i,label,art) {
  return `<button type="button" data-group="${group}" data-id="${i}" class="choice" aria-label="${label}" aria-pressed="false">
  <span class="tile">${art}</span><span>${label}</span></button>`;
}
function buildPanel(){
  sections.forEach((title,i)=>{
    $('sections').insertAdjacentHTML('beforeend',`
      <section id="section-${i}" class="panel-section">
        <h2><button type="button" class="section-header" id="header-${i}" aria-controls="body-${i}">
        <span class="number">0${i+1}</span>${title}<span aria-hidden="true" class="summary" id="summary-${i}"></span><span class="plus" aria-hidden="true"></span></button></h2>
        <div id="body-${i}" class="section-body" hidden></div>
      </section>`);
    $('tabs').insertAdjacentHTML('beforeend',`<button id="tab-${i}" aria-controls="body-${i}">${shortNames[i]}</button>`);
    $('header-'+i).onclick=()=>selectPanel(active===i?-1:i);
    $('tab-'+i).onclick=()=>selectPanel(i);
  });
  $('body-0').innerHTML=flowers.map(([,name],i)=>`
    <div class="flower-option">
      <button class="flower" data-flower="${i}" type="button" aria-label="Add ${name}">
        ${flowerIcon(i)}<span>${name}</span>
      </button>
      <button class="decrement" data-minus="${i}" hidden aria-label="Remove one ${name}"><span>−</span><b></b></button>
    </div>`).join('');
  const more=document.createElement('button');
  more.className='more-flowers';
  more.type='button';
  more.id='more-flowers';
  more.setAttribute('aria-expanded','false');
  more.onclick=()=>{
    more.setAttribute('aria-expanded',String(more.getAttribute('aria-expanded')!=='true'));
    showFlowers(counts(state));
  };
  $('body-0').append(more);
  $('body-1').innerHTML=`
    <div class="paper-grid">${papers.map((name,i)=>choice('paper',i,name,'<span class="stationery paper-'+i+'"></span>')).join('')}</div>
    <div class="names"><label>To<input id="to" maxlength="${MAX_NAME}" placeholder="Recipient" autocomplete="off"></label>
    <label>From<input id="from" maxlength="${MAX_NAME}" placeholder="Your name" autocomplete="off"></label></div>
    <label>Message<textarea id="message" maxlength="${MAX_MESSAGE}" rows="5" placeholder="Write your New Year wish…" aria-describedby="counter"></textarea></label>
    <div class="message-actions"><button id="remove-letter" class="subtle">Remove letter</button><output id="counter" for="message"></output></div>`;
  $('body-2').innerHTML=friends.map(([,label],i)=>choice('c',i,label,characterIcon(i))).join('');
  const swatches=(colors,group,kind)=>colors.map(([name,color],i)=>
    `<button class="swatch" data-group="${group}" data-id="${i}" aria-label="${name} ${kind}" title="${name}" style="--swatch:${color}"></button>`
  ).join('');
  $('body-3').innerHTML=`
    <div class="subheading">Wrap style</div>
    <div class="finishes">${wrapStyles.map((name,i)=>choice('p',i,name,wrapIcon(i))).join('')}</div>
    <div class="subheading">Paper color <span id="paper-name"></span></div>
    <div class="swatches">${swatches(wraps,'w','paper')}</div>
    <div class="subheading">Ribbon style</div>
    <div class="finishes">${bowStyles.map((name,i)=>choice('b',i,name,bowIcon(i))).join('')}</div>
    <div class="subheading">Ribbon color <span id="ribbon-name"></span></div>
    <div class="swatches ribbon-colors">${swatches(ribbons,'r','ribbon')}</div>`;
  $('body-4').innerHTML=treats.map(([,name],i)=>choice('t',i,name,'')).join('');
  $('body-4').querySelectorAll('.tile').forEach((el,i)=>pack(el,treats[i][0]));
  $('sections').addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button)return;
    const {group,id,flower,minus}=button.dataset;
    if(flower!==undefined){
      if(state.f.length>=MAX_STEMS)return announce('The bouquet is full at '+MAX_STEMS+' stems.');
      update({...state,f:state.f+flowerCode(flower)},state.f.length);
    }
    if(minus!==undefined) update(removeStem(state,minus));
    if(group==='paper')update({...state,l:[Number(id),...state.l.slice(1)]});
    else if(group)update({...state,[group]:Number(id)});
  });
  ['to','from','message'].forEach((id,i)=>{
    $(id).oninput=e=>{
      const l=state.l.slice();
      l[i+1]=e.target.value;
      state={...state,l};
      renderAttachments();
    };
  });
  $('remove-letter').onclick=()=>update({...state,l:empty().l});
}
// Keep selected varieties visible even when the full catalog is collapsed.
function showFlowers(number){
  const more=$('more-flowers');
  const expanded=more.getAttribute('aria-expanded')==='true';
  const extra=number.slice(visibleFlowers).filter(n=>!n).length;
  more.hidden=!extra&&!expanded;
  more.textContent=expanded?'Show fewer flowers':extra+' more flower'+(extra===1?'':'s');
  $('body-0').querySelectorAll('.flower-option').forEach((el,i)=>{
    el.hidden=i>=visibleFlowers&&!expanded&&!number[i];
  });
}
function renderAttachments() {
  $('start').hidden=!!state.f.length||!!state.c||active===1;
  $('attached-treat').hidden=!state.t;
  $('attached-treat').replaceChildren();
  if(state.t)pack($('attached-treat'),treats[state.t][0]);
  const visible=hasLetter(state);
  $('attached-note').hidden=!visible&&active!==1;
  const note=document.createElement('span');
  const compact=active!==1;
  if(compact)note.className='small-envelope';
  else fillLetter(note,state.l);
  $('attached-note').replaceChildren(note);
  $('remove-letter').disabled=!visible;
  $('counter').textContent=state.l[3].length+' / '+MAX_MESSAGE;
  $('summary-1').textContent=state.l[1].trim() || (visible?'Attached':'');
  $('composition').classList.toggle('with-treat',!!state.t);
}
function refresh(added=-1){
  const number=counts(state);
  showFlowers(number);
  const art=$('builder-art');
  art.innerHTML=bouquet(state,added);
  // Keep thumbnails in sync with the color chosen for each material.
  for(const tile of document.querySelectorAll('.finishes .choice')){
    const {group,id}=tile.dataset;
    const color=group==='p'?state.w:state.r;
    if(tile.dataset.color===String(color))continue;
    tile.dataset.color=String(color);
    tile.querySelector('.tile').innerHTML=group==='p'?wrapIcon(+id,color):bowIcon(+id,color);
  }
  $('builder-art').setAttribute('role','img');
  $('builder-art').setAttribute('aria-label',description(state));
  $('composition').classList.toggle('empty',!state.f.length&&!state.c);
  $('quantity').textContent=state.f.length?state.f.length+(state.f.length===1?' stem':' stems'):'';
  $('undo').disabled=!past.length;
  $('redo').disabled=!future.length;
  $('clear').disabled=!state.f.length;
  document.querySelectorAll('.decrement').forEach((btn,i)=>{
    btn.hidden=!number[i];
    btn.querySelector('b').textContent=number[i];
    btn.setAttribute('aria-label','Remove one '+flowers[i][1]+', '+number[i]+' selected');
  });
  document.querySelectorAll('[data-group]').forEach(btn=>{
    const {id,group}=btn.dataset;
    btn.setAttribute('aria-pressed',String((group==='paper'?state.l[0]:state[group])===Number(id)));
  });
  $('summary-0').textContent=state.f.length?state.f.length+'':'';
  $('summary-2').textContent=friends[state.c][1];
  $('summary-3').innerHTML='<i style="background:'+wraps[state.w][1]+'"></i><i style="background:'+ribbons[state.r][1]+'"></i>';
  $('summary-4').textContent=treats[state.t][1];
  $('paper-name').textContent=wraps[state.w][0];
  $('ribbon-name').textContent=ribbons[state.r][0];
  ['to','from','message'].forEach((id,i)=>$(id).value=state.l[i+1]);
  renderAttachments();
}
// Keep exact stem order for undo and redo, independently of letter typing.
function update(next,added=-1){
  if(next.f!==state.f){
    past.push(state.f);
    if(past.length>256)past.shift();
    future.length=0;
  }
  const changeFinish=['c','p','b'].some(k=>state[k]!==next[k]);
  state=next;
  refresh(added);
  if(changeFinish) {
    const art=$('builder-art');
    art.classList.add('changing');
    art.onanimationend=()=>art.classList.remove('changing');
  }
}
function travel(source,destination){
  if(!source.length)return;
  destination.push(state.f);
  state={...state,f:source.pop()};
  refresh();
}
$('undo').onclick=()=>travel(past,future);
$('redo').onclick=()=>travel(future,past);
$('clear').onclick=()=>{update({...state,f:''});announce('Flowers cleared. Use Undo to restore them.')};
$('start').onclick=()=>{selectPanel(0);document.querySelector('.flower').focus({preventScroll:true})};
$('attached-treat').onclick=()=>selectPanel(4);
$('attached-note').onclick=()=>{selectPanel(1);$('message').focus()};
$('preview').onclick=()=>{
  previewing=true;
  $('status').hidden=true;
  renderGift(state,true);
};
function editor(){
  previewing=false;
  $('recipient').hidden=true;
  $('editor').hidden=false;
  refresh();
}
$('edit').onclick=()=>{editor();$('preview').focus()};
mobile.addEventListener('change',()=>{if(mobile.matches&&active<0)selectPanel(0)});

function createLink(){
  let link;
  try {link=giftURL(state,window.location.href)}
  catch(err){announce(err.message);return}
  $('share-title').textContent='Making your link…';
  $('share').classList.add('making');
  $('ready').hidden=true;
  $('copy').textContent='Copy link';
  $('copy-status').textContent='';
  $('url').value=link;
  $('share').showModal();
  loaderTimer=setTimeout(()=>{
    $('share').classList.remove('making');
    $('share-title').textContent=state.l[1].trim()?'Ready for '+state.l[1].trim():'Your link is ready';
    $('ready').hidden=false;
    $('copy').focus();
  },matchMedia('(prefers-reduced-motion: reduce)').matches?0:640);
}
$('create').onclick=$('preview-link').onclick=createLink;
$('close').onclick=()=>$('share').close();
$('share').onclose=()=>clearTimeout(loaderTimer);
$('share').onclick=e=>{
  const r=$('share').getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){
    if(e.detail!==0)$('share').close();
  }
};
$('url').onclick=e=>e.target.select();
$('copy').onclick=async()=>{
  const input=$('url');
  let copied=false;
  try {await navigator.clipboard.writeText(input.value);copied=true}
  catch{
    input.focus();
    input.select();
    input.setSelectionRange(0,input.value.length);
    try {copied=document.execCommand('copy')} catch {}
  }
  $('copy-status').textContent=copied?'Link copied! Share it anywhere.':'Link selected. Use your browser’s Copy command.';
  if(copied)$('copy').textContent='Copied!';
};

function route(){
  const {state:gift,invalid}=readAddress(location.href);
  $('share').close();
  previewing=false;
  past.length=future.length=0;
  state=gift||empty();
  if(gift)renderGift(gift,false);
  else{
    editor();
    selectPanel(0);
    if(invalid)announce('This gift link is incomplete. You can make a new bouquet.');
  }
}
window.addEventListener('hashchange',route);
window.addEventListener('keydown',e=>{
  if($('share').open)return;
  if(!$('recipient').hidden){
    if(e.key==='Escape'&&!closeLetter()&&previewing)$('edit').click();
  } else if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'&&!e.target.matches('input,textarea')){
    e.preventDefault();
    $(e.shiftKey?'redo':'undo').click();
  }
});
buildPanel();
route();
