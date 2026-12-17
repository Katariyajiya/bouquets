import {wraps,ribbons} from './state.js';
const group=(body,at)=>'<g transform="'+at+'">'+body+'</g>';
// All templates share the tie at (250,430). The seam follows each paper's
// foreground edge in its original artwork coordinates.
const templates=[
  {key:'layered',w:524,cx:240,cy:511,width:463,height:.63,
   seam:'M0 186 L55 200 Q125 221 225 339 L310 288 330 255 Q436 216 524 175'},
  {key:'french',w:449,cx:209,cy:535,width:426,height:.602,
   seam:'M0 174 Q38 221 262 286 Q342 241 449 176'},
  {key:'ruffled',w:546,cx:257,cy:511,width:495,height:.624,
   seam:'M0 190 L48 224 Q73 193 108 260 Q132 313 152 274 Q191 239 213 283 Q231 326 259 288 Q272 272 299 282 Q319 293 326 267 Q343 246 378 269 Q424 302 438 267 Q482 219 545 207'}
];
const bows=[
  ['characters/bow',207,207,.445,.244],
  ['finishes/double',211,183,.505,.306],
  ['finishes/string',200,190,.5,.195],
  ['finishes/chiffon',207,189,.484,.269]
];

// Preserve highlights and deep creases when changing paper or ribbon color.
function tint(id,hex,isPaper=false) {
  const rgb=[1,3,5].map(x=>parseInt(hex.slice(x,x+2),16)/255);
  const channels=rgb.map((shade,k)=>{
    const values=isPaper ?
      [.12*shade,.24*shade,.38*shade,.52*shade,.67*shade,.82*shade,.97*shade,shade+.27*(1-shade),shade+.9*(1-shade)] :
      [.11*shade,.22*shade,.4*shade,.62*shade,.81*shade,.94*shade,shade,shade+.33*(1-shade),shade+.88*(1-shade)];
    return '<feFunc'+'RGB'[k]+' type="table" tableValues="'+values.join(' ')+'"/>';
  }).join('');
  return '<defs><filter id="'+id+'" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer>'+channels+'</feComponentTransfer></filter></defs>';
}
function paint(hex,delta){
  return 'rgb('+[1,3,5].map(i=>{
    const n=parseInt(hex.slice(i,i+2),16);
    return Math.round(delta>0?n+(255-n)*delta:n*(1+delta));
  }).join(',')+')';
}
function origami(id,hex) {
  const brush=(name,steps,reverse=false)=>'<linearGradient id="'+id+name+'" x1="'+(reverse?1:0)+'" y1="0" x2="'+(reverse?0:1)+'" y2=".3">'+
    steps.map(([offset,shade])=>'<stop offset="'+offset+'" stop-color="'+paint(hex,shade)+'"/>').join('')+'</linearGradient>';
  const defs='<defs>'+
    brush('a',[[0,.64],[.26,.1],[.43,.48],[.67,-.03],[1,.75]])+
    brush('b',[[0,.7],[.23,.18],[.64,.49],[.87,-.06],[1,.4]],true)+
    brush('c',[[0,.28],[.48,.77],[.68,.04],[.84,-.09],[1,.4]])+
    brush('d',[[0,.64],[.17,.12],[.45,.56],[.59,.06],[.8,.68],[1,.02]],true)+
    brush('t',[[0,.05],[.21,.57],[.39,-.03],[.51,.28],[.68,-.16],[.87,.56],[1,.15]])+'</defs>';
  const sheet=(d,k,opacity=1)=>'<path d="'+d+'" fill="url(#'+id+k+')" stroke="'+paint(hex,-.08)+'" stroke-opacity=".43" stroke-width="1" opacity="'+opacity+'"/>';
  const back=defs+sheet('M111 233 184 189 354 196 399 303 260 434 219 414Z','a')+
    sheet('M227 434 88 336 64 225 223 267 334 371 269 437Z','b')+
    sheet('M239 421 114 267 124 211 190 227 342 391 277 428Z','c',.94)+
    sheet('M393 221 453 244 398 343 275 430 233 410 290 284Z','a')+
    sheet('M93 302 53 272 176 248 252 357 353 223 415 255 315 392 257 431Z','d',.82);
  const tail=sheet('M229 417Q201 477 175 519L219 516 251 530 310 514 325 522Q290 455 273 417Z','t')+
    sheet('M253 427 276 441 297 509 275 523Z','b')+sheet('M225 432 193 511 219 515 244 430Z','a');
  const front=tail+
    sheet('M231 432 Q154 389 81 330L45 264 116 289Q189 335 288 365L272 429Z','a')+
    sheet('M229 433 139 361 83 307Q183 347 267 383L270 437Z','c')+
    sheet('M268 429Q338 390 423 312L449 267 391 289Q324 324 210 370L234 431Z','b')+
    sheet('M250 428Q277 391 309 357L394 313 345 363 274 432Z','d',.84)+
    sheet('M245 432 193 350 134 318 184 373 225 432Z','a',.86)+
    sheet('M247 427 262 364 225 384Z','b',.66)+
    '<path d="M53 270 Q137 330 222 356 M280 350 Q353 323 432 277 M245 420 280 365 M235 420 190 367" fill="none" stroke="white" opacity=".46" stroke-width="2"/>';
  return {back,front};
}

export function wrap(id,style,color,n){
  const scale=n===0?.86:n===1?.68:n===2?.79:n===3?.92:1;
  if(style===3) {
    const {back,front}=origami(id,wraps[color][1]);
    const at='translate(250 -24) scale('+scale+' 1.055) translate(-250 0)';
    return {back:group(back,at),front:group(front,at)};
  }
  const {key,w,cx,cy,width,height,seam}=templates[style];
  const at='translate(250 430) scale('+width*scale/w+' '+height+') translate('+-cx+' '+-cy+')';
  const texture='<image href="assets/finishes/'+key+'.webp" width="'+w+'" height="770" preserveAspectRatio="none" filter="url(#'+id+'paper)"/>';
  const defs=tint(id+'paper',wraps[color][1],true)+
    '<defs><clipPath id="'+id+'opening"><path d="'+seam+' L'+w+' 780 H0Z"/></clipPath></defs>';
  const front='<g clip-path="url(#'+id+'opening)">'+texture+'</g>';
  return {back:defs+group(texture,at),front:group(front,at)};
}
export function ribbon(id,style,color) {
  const [key,w,h,x,y]=bows[style];
  const filter=color?'filter="url(#'+id+'silk)"':'';
  const image='<image href="assets/'+key+'.webp" x="'+(250-w*x)+'" y="'+(430-h*y)+'" width="'+w+'" height="'+h+'" preserveAspectRatio="none" '+filter+'/>';
  return (color?tint(id+'silk',ribbons[color][1]):'')+'<g class="bow">'+image+'</g>';
}
export function wrapIcon(i,w=0){
  const paper=wrap('sw'+i,i,w,5);
  return '<svg class="art" viewBox="-10 88 535 520" aria-hidden="true">'+paper.back+paper.front+'</svg>';
}
export function bowIcon(i,r=0){
  return '<svg class="art" viewBox="137 366 228 226" aria-hidden="true">'+ribbon('sr'+i,i,r)+'</svg>';
}
