import {flowers,flowerIndex,friends} from './state.js';
import {wrap,ribbon} from './finishes.js';
import {character} from './friends.js';
export {bowIcon,wrapIcon} from './finishes.js';

// Stagger short bouquets by hand. Coordinates are blossom centers, back to front.
// Larger bouquets use a tight spiral with a raised crown and a curved lower edge.
const layouts=[
  [],[[250,154]],
  [[199,136],[311,178]],
  [[239,112],[164,195],[326,193]],
  [[181,114],[304,106],[140,206],[290,212]],
  [[232,90],[130,150],[353,146],[209,210],[317,226]],
  [[192,98],[298,95],[123,176],[373,169],[262,176],[197,241]],
  [[185,92],[307,99],[109,162],[391,160],[251,154],[173,228],[320,228]],
  [[208,80],[302,93],[123,138],[365,140],[240,162],[146,219],[364,218],[256,240]],
  [[243,76],[158,103],[332,103],[92,171],[209,163],[304,167],[405,171],[171,233],[295,239]],
  [[240,72],[160,105],[334,99],[94,161],[205,158],[303,161],[403,171],[146,220],[346,220],[249,240]]
];
const sizes=[0,206,174,169,150,147,140,133,124,119,116];
const factors=[1.02,1.2,.87,.9,.91,1,.97,1.05,1.03,.94,.89,.91,.92,.92,.85];
const filler=id=>id===1||id===8;
const view=(body,box='0 0 600 620')=>'<svg class="art" xmlns="http://www.w3.org/2000/svg" viewBox="'+box+'" aria-hidden="true">'+body+'</svg>';
const image=(key,x,y,w,h,cls='')=>'<image class="'+cls+'" href="assets/'+key+'.webp" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';
const group=(body,transform,cls='')=>'<g class="'+cls+'" transform="'+transform+'">'+body+'</g>';
let serial=0;

function spiral(n) {
  return Array.from({length:n},(_,i)=>{
    const a=i*2.39996323+.45,r=Math.sqrt((i+.5)/n);
    const u=r*Math.cos(a),v=r*Math.sin(a);
    return [250+187*u,160+101*v+21*u*u];
  });
}
export function arrange(seq) {
  const n=seq.length;
  // Reserve the high slots for spikes, then alternate repeated varieties
  // so a run of identical flowers doesn't produce a single stripe.
  const slots=(layouts[n]||spiral(n)).slice().sort((a,b)=>a[1]-b[1]);
  const queue=Array.from(seq,(code,idx)=>({id:flowerIndex(code),idx}));
  const result=[];
  for(const [x,y] of slots){
    let best=0,low=Infinity;
    const nearby=result.filter(p=>Math.hypot(x-p.x,y-p.y)<(sizes[n]||358/Math.sqrt(n))*.98);
    const considered=new Set();
    for(let j=0;j<queue.length;j++){
      const {id}=queue[j];
      if(considered.has(id)) continue;
      considered.add(id);
      const cost=(filler(id)?-6:0)+nearby.filter(p=>p.id===id).length*2+j*.05;
      if(cost<low){low=cost;best=j}
    }
    const {id,idx}=queue.splice(best,1)[0];
    const size=(sizes[n]||Math.max(35,359/Math.sqrt(n)+4))*factors[id]*(1+((idx*13%9)-4)*.012);
    const angle=(x-250)*.157+((idx*31+id*3)%17)-8;
    result.push({id,idx,x,y:Math.max(y,size*.46+10),size,angle});
  }
  return result;
}

function stem({x,y,idx,id}) {
  const end=250+(idx*13%23)-11;
  const color=['#49653d','#536842','#839348','#687944'][idx%4];
  const path='M'+x+' '+y+' Q'+(x*.74+66)+' '+(y+65)+' '+end+' 421';
  return '<path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="'+(filler(id)?3:5)+'"/>';
}
function sprig(key,x,y,angle,size){
  return group(image('finishes/'+key,-size/2,-size,size,size),'translate('+x+' '+y+') rotate('+angle+')');
}
function greenery(n){
  if(!n)return '';
  const leaves=[
    ['eucalyptus',241,302,-40,222],['fern',257,310,44,218],
    ['fern',218,293,-68,149],['eucalyptus',304,288,62,174],
    ['eucalyptus',276,269,21,226],['fern',226,247,-24,211],
    ['spray',233,277,-52,187],['spray',279,276,51,168]
  ];
  const count=n<3?4:n===3?6:8;
  const scale=n===1?.68:n===2?.8:n===3?.9:1;
  const low=[
    ['eucalyptus',252,344,-31,182],['fern',248,350,21,174],
    ['spray',269,333,-19,147],['eucalyptus',238,339,52,162],
    ['eucalyptus',280,272,50,180],['spray',224,323,45,144]
  ];
  const body=leaves.slice(0,count).concat(low.slice(0,n<3?2:6)).map(a=>sprig(...a)).join('');
  return group(body,'translate(250 270) scale('+scale+' '+(n<3?.8:1)+') translate(-250 -270)');
}
function bloom({x,y,id,angle,size,idx},added){
  const key=flowers[id][0];
  const pivot=id===1?.33:id===2?.34:id===8?.36:id<9?.41:.49;
  const pic=image('flowers/'+key,-size/2,-size*pivot,size,size,'head');
  return group(pic,'translate('+x+' '+y+') rotate('+angle+')',idx===added?'new-stem':'stem');
}
function arrangement({f,w,r,p=0,b=0},added){
  const id='b'+(++serial),n=f.length;
  const folds=wrap(id,p,w,n),heads=arrange(f);
  // Hide all plant material below the pocket. The second mask also
  // keeps stems within the converging edges of narrower wraps.
  const clips='<defs><clipPath id="'+id+'greens"><path d="M-10 -12H510V205L380 297L252 343L117 293L-10 205Z"/></clipPath>'+
    '<clipPath id="'+id+'stems"><path d="M40 0H460V176L292 326H208L40 176Z"/></clipPath></defs>';
  const stems='<g clip-path="url(#'+id+'stems)">'+heads.map(stem).join('')+'</g>';
  const canopy='<g clip-path="url(#'+id+'greens)">'+stems+greenery(n)+heads.map(h=>bloom(h,added)).join('')+'</g>';
  return clips+folds.back+canopy+folds.front+ribbon(id,b,r);
}
export function bouquet(state,added=-1) {
  const inside=arrangement(state,added);
  if(!state.c)return view(group(inside,'translate(50 0)'));
  return view(character(friends[state.c][0],inside,'a'+serial));
}
export function characterIcon(i){
  return i?bouquet({c:i,f:'12203',w:0,r:1,p:0,b:2}):'<span class="none-icon"></span>';
}
export function flowerIcon(i){
  const stem='<path d="M52 137 Q60 92 48 40" fill="none" stroke="#627548" stroke-width="3.5" stroke-linecap="round"/>';
  const leaves='<path fill="#849954" d="M54 118Q27 113 21 79Q54 90 54 118"/><path fill="#657c43" d="M54 99Q59 73 84 72Q75 96 54 99"/>';
  return view(stem+leaves+image('flowers/'+flowers[i][0],5,1,89,89),'0 -7 100 150');
}
