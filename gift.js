import {hasLetter, friends, treats, counts, flowers} from './state.js';
import {bouquet} from './bouquet.js';
import {showTreat} from './treats.js';

const $ = id => document.getElementById(id);
export function description(state) {
  const list = counts(state).flatMap((num,i) => num?[flowers[i][1]+' × '+num]:[]);
  const who = state.c ? friends[state.c][1]+' holding ' : '';
  return who+(list.length ? 'a bouquet of '+list.join(', ') : 'an empty bouquet wrap');
}
export function fillLetter(card,letter) {
  card.className='stationery paper-'+letter[0];
  card.replaceChildren();
  const [,to,from,body]=letter;
  const text=document.createElement('div');
  text.className='letter-text';
  for (const [value,cls] of [[to.trim()?'Dear '+to.trim()+',':'','salutation'],[body,'words'],[from.trim()?'Love, '+from.trim():'','signed']]){
    if(!value)continue;
    const p=document.createElement('p');
    p.textContent=value;
    p.className=cls;
    text.append(p);
  }
  card.append(text);
  if(card.id==='message-card') text.tabIndex=0;
}

let closingTimer;
function revealLetter(open,initial=false){
  clearTimeout(closingTimer);
  $('letter-side').classList.remove('folding');
  const envelope=$('open-letter'),note=$('open-paper');
  envelope.disabled=open;
  envelope.setAttribute('aria-expanded',String(open));
  if(!open&&!initial&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    $('letter-side').classList.add('folding');
    closingTimer=setTimeout(()=>{
      revealLetter(false,true);
      envelope.focus({preventScroll:true});
    },385);
    return;
  }
  $('letter-side').classList.toggle('unfolded',open);
  note.hidden=!open;
  if(!initial){
    if(open) {
      note.querySelector('.letter-text').scrollTop=0;
      $('fold').focus({preventScroll:true});
    } else envelope.focus({preventScroll:true});
  }
}
$('open-letter').onclick=()=>revealLetter(true);
$('fold').onclick=()=>revealLetter(false);
export function closeLetter(){
  if(!$('open-paper').hidden){revealLetter(false);return true}
  return false;
}

export function renderGift(state,preview){
  $('editor').hidden=true;
  $('recipient').hidden=false;
  $('preview-actions').hidden=!preview;
  $('fresh').hidden=preview;
  $('fresh').href=location.pathname;
  const letter=hasLetter(state);
  const [,to,from]=state.l;
  $('greeting').textContent=to.trim()?'Happy New Year, ':'Happy New Year!';
  if(to.trim()){
    const name=document.createElement('i');
    name.textContent=to.trim()+'!';
    $('greeting').append(name);
  }
  $('signature').hidden=!from.trim();
  $('signature').textContent=from.trim()?'With love, '+from.trim():'';
  $('letter-side').hidden=!letter;
  fillLetter($('message-card'),state.l);
  revealLetter(false,true);
  const row=$('gifts');
  row.classList.toggle('has-letter',letter);
  row.classList.toggle('has-treat',state.t!==0);
  const hero=document.createElement(state.t?'button':'div');
  hero.className='bouquet-live';
  if(!state.t)hero.setAttribute('role','img');
  hero.setAttribute('aria-label',description(state)+(state.t?'. Reveal treat':''));
  hero.innerHTML=bouquet(state);
  $('hero').replaceChildren(hero);
  showTreat($('treat-side'),hero,treats[state.t][0]);
  window.scrollTo(0,0);
  $('greeting').focus({preventScroll:true});
}
