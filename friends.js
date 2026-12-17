// Keep each source photo or drawing at its own aspect ratio. The outline
// separates its original bunch from the face, so the live bouquet can replace it.
const portraits={
  cat:{
    size:[675,1200],at:'translate(218 96) scale(1.115) translate(-219 -427)',
    edge:'M221 449L282 478Q300 481 311 479Q341 463 373 477Q394 467 428 481C480 471 505 446 535 429Q522 456 510 470L502 508L511 505L521 538L504 542L513 566L480 579L486 578Q499 627 469 661L491 670L453 676Q455 706 482 722L457 726L441 711L411 751L410 772L379 772L365 752L342 750L335 770L318 770L304 741L315 735L306 713L284 709L285 654L293 584Q296 552 253 536Z',
    tie:[223,446,-23,.63]
  },
  dog:{
    size:[736,849],at:'translate(198 42) scale(.705) translate(-224 -73)',
    edge:'M341 126Q378 99 416 99L465 75Q548 68 646 133Q746 197 731 383L718 392L704 328L656 403L643 476L606 519L586 533L604 580L618 726L572 737L552 724L551 622L517 584L473 615L444 693L403 757L397 775L406 804L403 828L370 849L343 849L319 829L315 797L333 729L354 691L357 631L299 580L273 521L265 473L248 454L244 423L258 389L250 383L264 365L247 343L254 332L246 310L288 285L295 262L352 213L348 199L381 178L397 188L348 197L325 171L348 139Z',
    tie:[208,328,-12,.68]
  },
  monkey:{
    size:[675,1200],at:'translate(100 31) scale(.59) translate(0 -110)',
    edge:'M41 985Q38 925 53 904Q-34 807 62 661C103 542 111 483 153 457Q122 357 181 236Q158 198 230 192Q319 120 409 112Q439 114 463 158Q567 216 583 291Q610 323 558 414Q541 430 561 456Q632 528 639 603Q720 723 647 882L643 960Q389 1032 41 985Z',
    tie:[302,462,2,.64]
  },
  cheeky:{
    size:[675,1200],at:'translate(171 112) scale(.915) translate(-221 -287)',
    edge:'M234 499L265 459L249 452L281 438L269 408L313 430Q360 291 484 292Q576 284 638 379L666 460L657 500Q678 517 652 544Q641 579 657 609L654 724L669 798L356 809L355 787L307 721L327 698L314 685L337 641L304 601L299 519Z',
    tie:[226,461,-21,.635]
  },
  snoopy:{
    size:[735,747],at:'translate(24 151) scale(1.1) translate(-181 -253)',
    edge:'M180 219H361L376 277L426 287L461 313L466 371L432 422L360 436L413 455L450 450L470 476L435 497L478 665H176Z',
    tie:[364,380,21,.64]
  },
  blush:{
    size:[736,770],at:'translate(20 166) scale(1.094) translate(-15 -385)',
    edge:'M2 369H207L248 416L219 469L262 544L352 561L373 592L362 636L371 671L351 759H4Z',
    tie:[427,382,2,.72]
  },
  starry:{
    size:[512,512],at:'translate(220 63) scale(1.055) translate(-178 -16)',
    edge:'M168 0H512V502H187L188 410L207 362L233 300L222 202L171 152Z',
    tie:[180,432,-5,.657]
  },
  flork:{
    size:[736,736],at:'translate(85 75) scale(1.6) translate(-234 -198)',
    edge:'M210 188H523V504H424L466 409L457 353L428 298L336 291L305 306L270 355L281 418L306 505H209Z',
    tie:[303,433,-1,.55]
  }
};
const stroke=(path,width=11)=>'<path d="'+path+'" fill="none" stroke="#101010" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"/>';
const group=(body,at,cls='')=>'<g class="'+cls+'" transform="'+at+'">'+body+'</g>';
const held=(art,[x,y,angle,k])=>group(art,'translate('+x+' '+y+') rotate('+angle+') scale('+k+') translate(-250 -430)','held');
const doodle='<g stroke="#151414" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="white"><path d="M149 554Q160 310 202 180C239 15 440 16 510 109Q547 166 473 176L494 552"/><path d="M290 166 Q311 201 474 176" fill="none"/></g>'+
  '<g fill="#edafb9"><ellipse cx="317" cy="170" rx="19" ry="9"/><ellipse cx="483" cy="151" rx="18" ry="9"/></g>'+
  '<g fill="#141313"><circle cx="315" cy="129" r="9"/><circle cx="467" cy="125" r="9"/></g>'+
  '<path d="M291 166 Q311 201 474 176" fill="none" stroke="#151414" stroke-width="13" stroke-linecap="round"/>';

// Continue the original strokes up to the tie, all behind the paper.
const lines={
  blush:stroke('M213 404Q357 435 344 570L324 730M274 633L406 582',22),
  starry:stroke('M213 190L178 485M367 247L135 381',12),
  flork:stroke('M262 373Q353 416 472 372',10),
  snoopy:stroke('M366 459Q405 475 439 454 M388 494L436 476',5)
};
function photo(key,id) {
  const {size:[w,h],at,edge}=portraits[key];
  const image='<image width="'+w+'" height="'+h+'" href="assets/friends/'+key+'.webp"/>';
  const cut=(suffix,path,body)=>'<clipPath id="'+id+suffix+'"><path d="'+path+'"/></clipPath><g clip-path="url(#'+id+suffix+')">'+body+'</g>';
  // Keep the exact face. Blend to restored fur only where the original
  // photograph's red bouquet would otherwise show through the new wrap.
  let body=image;
  if(key==='monkey'){
    const fade=id+'fade', mask=id+'face';
    const restoration='<image href="assets/friends/torso.webp" x="-11" y="94" width="697" height="919" preserveAspectRatio="none"/>';
    body='<defs><linearGradient id="'+fade+'" x1="0" y1="0" x2="0" y2="1"><stop offset=".79" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient>'+
      '<mask id="'+mask+'"><rect y="110" width="675" height="434" fill="url(#'+fade+')"/></mask></defs>'+
      restoration+'<g mask="url(#'+mask+')">'+image+'</g>';
  }
  const clipped=cut('cut',edge,body);
  let behind='';
  if(key==='cat')behind=cut('fill','M253 529L326 520 326 765 282 770 255 705Z',group(image,'translate(696 0) scale(-1 1)'));
  if(key==='dog')behind=cut('fill','M264 312L362 190 362 467 273 477 248 372Z',group(image,'translate(-111 0)'));
  if(key==='dog')behind+=cut('ear','M305 179 Q315 124 363 118 L390 168 L358 190 L350 209 Q321 218 305 179Z',group(image,'translate(-125 0)'));
  return group(behind+clipped+(lines[key]||''),at);
}

// The two choices without user-supplied portraits use simple line drawings.
function sketch(bunny) {
  const strokeColor=bunny?'#372b28':'#452d26';
  const ears=bunny?'M241 202C163 30 250-70 300 159Q332 139 372 163C390-34 479 19 428 208':
    'M224 180C175 121 249 86 273 145Q338 116 404 149C417 85 485 129 457 184';
  const eyes=bunny?[289,395]:[300,411];
  return '<g stroke="'+strokeColor+'" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" fill="'+(bunny?'#fffdf8':'#ce9e74')+'">'+
    '<path d="'+ears+'Q563 341 466 377Q506 425 488 541Q454 587 379 560Q342 569 286 556Q224 586 198 535Q180 458 220 386Q124 297 '+(bunny?'241 202':'224 180')+'Z"/>'+
    (bunny?'<path d="M254 164L237 95 M406 167L422 96" stroke="#f6b5b9" stroke-width="19"/>':'<ellipse cx="356" cy="299" rx="73" ry="64" fill="#94664e" stroke="none"/>')+
    '<path d="M449 387Q502 445 237 450M219 394Q142 454 270 450" fill="none"/>'+
    '<g fill="'+strokeColor+'" stroke="none">'+eyes.map(x=>'<ellipse cx="'+x+'" cy="249" rx="8" ry="11"/>').join('')+
    '<path d="M331 279Q346 272 361 279Q352 300 331 279"/></g>'+
    '<path d="M346 289V308 M323 310Q332 322 346 307Q358 322 371 310" stroke-width="5" fill="none"/>'+
    '<path d="M253 278h25M422 278h25" stroke-width="16" stroke="#efa9a2"/></g>';
}
export function character(key,art,id){
  if(key==='doodle'){
    const arms=stroke('M169 366Q121 504 248 430M485 320Q476 410 251 426',15);
    return doodle+arms+held(art,[250,433,-13,.665]);
  }
  if(key==='bunny'||key==='capybara'){
    return sketch(key==='bunny')+held(art,[225,450,-33,.56]);
  }
  return photo(key,id)+held(art,portraits[key].tie);
}
