import { treats } from './state.js';

const reduce = matchMedia('(prefers-reduced-motion:reduce)');
const names = Object.fromEntries(treats);
const $ = id => document.getElementById(id);

function element(parent,cls='') {
  const part=document.createElement('span');
  part.className=cls;
  parent.append(part);
  return part;
}
function area(el,x,y,w,h) {
  Object.assign(el.style,{position:'absolute',left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
  return el;
}
function crop(parent,key,box=[0,0,100,100],cls='') {
  const frame=area(element(parent,'crop '+cls),...box);
  const img=new Image();
  img.src='assets/treats/'+key+'.webp';
  img.alt='';
  img.draggable=false;
  frame.append(img);
  return frame;
}
function play(el,frames,ms) {
  if(!reduce.matches) return el.animate(frames,{duration:ms,easing:'cubic-bezier(.2,.72,.28,1)'});
}
const wrappers={
 cad:[[32,12,36,76],'4% 3%,88% 1%,90% 3%,88% 10%,95% 88%,97% 89%,97% 97%,90% 99%,6% 97%,5% 89%,10% 88%,8% 12%'],
 kit:[[12,17,76,66],'2% 55%,11% 52%,38% 29%,40% 21%,44% 20%,63% 8%,79% 1%,84% 9%,98% 41%,74% 62%,75% 67%,69% 70%,63% 71%,33% 92%,30% 99%'],
 oreo:[[6,24,88,52],'2% 46%,18% 42%,23% 39%,78% 11%,82% 6%,89% 3%,99% 50%,94% 53%,87% 52%,24% 85%,19% 88%,15% 94%,9% 97%'],
 coke:[[32,17,36,66],'11% 1%,89% 1%,91% 4%,98% 13%,98% 87%,91% 94%,89% 99%,11% 99%,9% 94%,2% 87%,2% 13%,10% 4%'],
 pink:[[30,12,40,78]],chai:[[22,17,56,66]],
 choc:[[23,15,54,70]],milk:[[23,15,54,70]],cookie:[[15,20,70,60]]
};

export function pack(parent,k){
 if(k==='none')return element(parent,'none-icon');
 const [target,clip]=wrappers[k],obj=element(parent,'whole object');
 const part=crop(obj,['cookie','choc','milk'].includes(k)?k+'0':k,target,'package');
 if(clip)part.style.clipPath='polygon('+clip+')';
 return obj;
}
// n is the number of bites or sips already taken, from zero through two.
function openTreat(parent,k,n){
 const obj=element(parent,'whole object');
 if(['cookie','choc','milk'].includes(k)){crop(obj,k+(n+1),wrappers[k][0]);return}
 if(k==='coke'){
  const can=area(element(obj),-6,20,83,76);pack(can,k);
  const col=element(obj,'cola');col.innerHTML='<i style="height:'+([77,50,23][n])+'%"></i><b></b><b></b>';
  if(n===0){play(can,[{transform:'translate(10%,-24%) rotate(115deg)'},{transform:'translate(10%,-24%) rotate(115deg)',offset:.45},{transform:'none'}],660);play(col.firstElementChild,[{height:'0%'},{height:'77%'}],520)}
  return
 }
 if(k==='pink'||k==='chai'){
   const pink=k==='pink',p=crop(obj,k,wrappers[k][0]);
   if(n){
    const mask=element(p,'cream');
    const points=pink ? '10% 34%,90% 34%,81% 97%,21% 97%' :
      '9% 23%,91% 23%,88% 37%,83% 92%,17% 92%,12% 37%';
    mask.style.clipPath='polygon('+points+')';mask.style.background=pink?'linear-gradient(90deg,#ebedf0,#fff 35%,#f4f1f3)':'linear-gradient(90deg,#dee3e3,#fff 43%,#e7eceb)';
    const level=pink?[34,56,76]:[22,47,70];
    const cover=element(p,'whole');cover.style.clipPath='inset(0 0 '+(100-level[n])+'% 0)';cover.append(mask);
    play(cover,[{clipPath:'inset(0 0 '+(100-level[n-1])+'% 0)'},{clipPath:cover.style.clipPath}],410);
    if(pink){
     const straw=area(element(cover),45,33,5,55);straw.style.background='#315340';straw.style.transform='rotate(3deg)';straw.style.opacity=.6;
     const logo=crop(p,k);logo.style.clipPath='ellipse(23% 11.4% at 51% 65%)'
    }else{
     const lines=crop(p,k);lines.style.clipPath='inset(39% 16% 8% 16%)';lines.style.mixBlendMode='multiply';lines.style.opacity=.17
    }
   }
   return
 }
 if(k==='kit'){
  const bar=element(obj,'wafer');for(let m=0;m<4;m++)bar.innerHTML+='<i><b>KitKat</b></i>';
  const seam=[0,33,67][n];
  if(n)bar.style.clipPath='polygon(0 '+seam+'%,'+Array.from({length:25},(_,i)=>(100*(i+1)/25)+'% '+(seam+3*Math.sin((i+1)*Math.PI/5))+'%').join(',')+',100% 100%,0 100%)';
  return
 }
 crop(obj,'choc'+(n+1),wrappers.choc[0]);
 if(k==='oreo'){
   for(const [x,y] of [[31,69],[40,73],[57,64],[51,55],[33,50],[37,31],[61,28]])if(!n||n===1&&y>=49||n===2&&y>66&&x<50){
     let bit=area(element(obj),x,y,2.5,2);bit.style.cssText+=';background:#321d17;border-radius:55% 20%;box-shadow:.25cqw .09cqw #f2dec4;transform:rotate(24deg)';
   }
 }
}

function sprinkle(sip,phase){
  if(reduce.matches) return;
  for(let i=0;i<10;i++){
    const r=1+Math.random()*2;
    const p=area(element($('treat-side'),'particle'),42+Math.random()*17,sip?27:26+phase*11,r,r*.8);
    p.style.background=sip?'#ef9eaf':i%2?'#844124':'#cc965d';
    p.style.borderRadius=sip?'100%':'30%';
    const x=(Math.random()-.5)*128,y=(sip?-1:1)*(32+40*Math.random());
    const a=play(p,[{opacity:1,transform:'translate(0,0)'},{opacity:1,transform:'translate('+x*.55+'px,-12px)',offset:.34},{opacity:0,transform:'translate('+x+'px,'+y+'px) rotate(86deg)'}],550);
    a.onfinish=()=>p.remove();
  }
}

function tear(packet,wrapped,flavor) {
  if(reduce.matches)return;
  const height=['kit','oreo'].includes(flavor)?44:26;
  const edge=Array.from({length:37},(_,i)=>100*i/36+'% '+(height+(i%2)*2)+'%');
  for (const top of [true,false]) {
    const half=wrapped.cloneNode(true);
    half.removeAttribute('id');
    half.className='whole torn';
    packet.append(half);
    half.style.clipPath=top?'polygon(0 0,100% 0,'+[...edge].reverse().join(',')+')':'polygon('+edge.join(',')+',100% 100%,0 100%)';
    const a=play(half,[{opacity:1,transform:'none'},{opacity:0,transform:top?'translate(19%,-32%) rotate(22deg)':'translate(-9%,38%) rotate(-10deg)'}],500);
    a.onfinish=()=>half.remove();
  }
}

// Each preview owns its own progress. The shared gift itself is never modified.
export function showTreat(side,hero,flavor){
  side.hidden=flavor==='none';
  side.replaceChildren();
  if(side.hidden)return;
  side.innerHTML=`
    <button id="prompt">Tap the bouquet<br>for a little extra
      <svg viewBox="0 0 115 42"><path d="M109 6C99 29 74 35 67 23C61 11 87 6 76 26C65 47 23 32 5 7M5 7l13 3M5 7l2 14"/></svg>
    </button>
    <div id="taste" hidden>
      <button id="packet"><span class="whole" id="snack"></span><span class="underline" id="bite-label"></span></button>
      <span id="dots" aria-hidden="true"></span>
    </div>
    <div id="gone" hidden><svg viewBox="0 0 60 53"><path fill="#ebacb4" d="M31 49C19 43-2 27 4 12S27 3 30 15C38-1 59-1 57 17S39 44 31 49"/></svg>All gone!<button id="again" class="underline">Try again</button></div>
    <span class="sr" role="status" id="progress"></span>`;
  const sip=['pink','chai','coke','milk'].includes(flavor);
  const snack=$('snack'), packet=$('packet');
  // Hidden (-1), sealed (0), three bites or sips (1–3), finished (4).
  let phase=-1, startX=null, suppressClick=false;
  function draw(){
    $('prompt').hidden=phase!==-1;
    $('taste').hidden=phase<0||phase===4;
    $('gone').hidden=phase!==4;
    packet.querySelectorAll('.torn').forEach(x=>x.remove());
    snack.replaceChildren();
    $('dots').replaceChildren();
    if(phase===4){
      $('progress').textContent='All gone!';
      play($('gone'),[{opacity:0,transform:'translateY(15%)'},{opacity:1,transform:'none'}],400);
      $('again').focus({preventScroll:true});
      return;
    }
    const title=phase===0?({milk:'Peel the seal',coke:'Pop the tab'}[flavor]||'Tear it open'):
      ['','Take a ','Another ','Last '][phase]+(sip?'sip':'bite');
    $('bite-label').textContent=title;
    packet.setAttribute('aria-label',title+' · '+names[flavor]);
    $('progress').textContent=names[flavor]+'. '+title;
    if(phase===0)pack(snack,flavor);
    else{
      openTreat(snack,flavor,phase-1);
      for(let i=0;i<3;i++)element($('dots'),i<phase-1?'done':'');
    }
  }
  function reveal(){
    if(phase<0||phase===4){
      phase=['pink','chai'].includes(flavor)?1:0;
      draw();
      play(packet,[{transform:'translate(-35%,8%) rotate(-11deg) scale(.48)',opacity:0},{transform:'translate(1%,-2%) rotate(3deg) scale(1.04)',opacity:1,offset:.76},{transform:'none'}],500);
    } else {
      play(packet,[{transform:'rotate(0)'},{transform:'rotate(-6deg)'},{transform:'rotate(5deg)'},{transform:'rotate(0)'}],450);
    }
    packet.focus({preventScroll:true});
  }
  function advance(){
    if(phase<0||phase===4)return;
    const wrapped=phase===0?snack.cloneNode(true):null;
    phase++;
    draw();
    if(wrapped) tear(packet,wrapped,flavor);
    else {
      sprinkle(sip,phase);
      play(snack,sip?[{transform:'none'},{transform:'rotate(-8deg) translateY(-4%)'},{transform:'none'}]:
        [{transform:'scale(.91)'},{transform:'scale(1.035)'},{transform:'none'}],310);
    }
  }
  packet.onpointerdown=e=>{
    suppressClick=false;
    if(e.isPrimary&&phase===0){startX=e.clientX;packet.setPointerCapture(e.pointerId)}
  };
  packet.onpointerup=e=>{
    if(startX!==null&&Math.abs(e.clientX-startX)>14&&phase===0){
      suppressClick=true;
      advance();
    }
    startX=null;
  };
  packet.onpointercancel=()=>startX=null;
  packet.onclick=e=>{if(!suppressClick||e.detail===0)advance();suppressClick=false};
  hero.onclick=$('prompt').onclick=$('again').onclick=reveal;
}
