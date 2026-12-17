// The indices in these catalogs are part of the link format. Append new choices.
export const flowers = [
  ['sunflower','Sunflower'], ['lavender','Lavender'], ['tulip','Tulip'],
  ['daisy','Daisy'], ['rose','Rose'], ['lily','Lily'],
  ['dahlia','Dahlia'], ['hydrangea','Hydrangea'], ['gypsophila','Baby’s breath'],
  ['peony','Peony'], ['poppy','Poppy'], ['anemone','Anemone'],
  ['lisianthus','Lisianthus'], ['ranunculus','Ranunculus'], ['cosmos','Cosmos']
];
export const wraps = [
  ['Pink','#f3b9bf'],['Cream','#edd6b8'],['Kraft','#c79361'],['Sage','#b6c499'],['Lilac','#cbbbdf']
];
export const ribbons = [
  ['Beige','#d5b381'],['Rose','#e997a2'],['Berry','#982e45'],['Sage','#99a665'],
  ['Lilac','#ad8bcb'],['Honey','#e9a747']
];
export const friends = [
  ['none','None'],['cat','Cat'],['dog','Dog'],['monkey','Monkey'],
  ['doodle','Doodle'],['bunny','Bunny'],['capybara','Capybara'],
  ['snoopy','Snoopy'],['blush','Blush'],['starry','Starry eyes'],['flork','Flork'],['cheeky','Cheeky']
];
export const treats = [
  ['none','None'],['choc','Milk chocolate'],['cookie','Choc chip cookie'],['milk','Strawberry milk'],
  ['cad','Dairy Milk'],['oreo','Dairy Milk Oreo'],['kit','KitKat'],['chai','Chai'],
  ['pink','Pink drink'],['coke','Diet Coke']
];
export const papers = ['Blush','Kraft','Gingham','Moonlight','Clover'];
export const wrapStyles = ['Layered','French','Ruffled','Origami'];
export const bowStyles = ['Satin','Double','String','Chiffon'];
// Base 36 keeps each flower in one character, including the new varieties.
export const flowerCode = id => Number(id).toString(36);
export const flowerIndex = code => parseInt(code,36);
export const MAX_STEMS = 120;
export const MAX_NAME = 48;
export const MAX_MESSAGE = 600;
export const empty = () => ({v:2,f:'',w:0,r:0,p:0,b:0,c:0,t:0,l:[0,'','','']});
export const hasLetter = s => s.l.slice(1).some(text => text.trim());
export const counts = s => Array.from(s.f).reduce((acc,k) => {
  acc[flowerIndex(k)]++;
  return acc;
},Array(flowers.length).fill(0));

export function removeStem(s, id) {
  const at = id === undefined ? s.f.length-1 : s.f.lastIndexOf(flowerCode(id));
  return at < 0 ? s : {...s, f:s.f.slice(0,at)+s.f.slice(at+1)};
}
function index(k,list) {
  return Number.isInteger(k) && k>=0 && k<list.length;
}
const validText = (s,limit) => typeof s === 'string' && s.length<=limit &&
  !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ud800-\udfff]/u.test(s);
export function valid(s) {
  if (!s || typeof s.f!=='string' || s.f.length>MAX_STEMS) return false;
  if (s.v===1) {
    if(Object.keys(s).length!==7 || !/^[0-8]*$/.test(s.f) || s.c>6 || s.l?.[0]>2) return false;
  } else if (s.v===2) {
    if(Object.keys(s).length!==9 || !index(s.p,wrapStyles) || !index(s.b,bowStyles)) return false;
    if(!/^[0-9a-z]*$/.test(s.f) || [...s.f].some(k=>flowerIndex(k)>=flowers.length)) return false;
  } else return false;
  return index(s.w,wraps) && index(s.r,ribbons) && index(s.c,friends) && index(s.t,treats) &&
    Array.isArray(s.l) && s.l.length===4 && index(s.l[0],papers) &&
    validText(s.l[1],MAX_NAME) && validText(s.l[2],MAX_NAME) && validText(s.l[3],MAX_MESSAGE);
}
export function encode(s) {
  if (!valid(s)) throw new Error('Please check the fields in your letter.');
  const bytes = new TextEncoder().encode(JSON.stringify(s));
  return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
export function decode(str) {
  if (!str || str.length>6000 || !/^[A-Za-z0-9_-]+$/.test(str)) return null;
  try {
    const raw = atob(str.replaceAll('-','+').replaceAll('_','/'));
    const bytes = Uint8Array.from(raw, c => c.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
    return valid(parsed) ? parsed : null;
  } catch { return null; }
}
export function readAddress(location) {
  const url = new URL(location);
  const query = new URLSearchParams(url.hash.slice(1));
  if (!query.has('data') && !url.searchParams.has('data')) return {state:null,invalid:false};
  const state = decode(query.get('data') ?? url.searchParams.get('data'));
  return {state,invalid:!state};
}
export function giftURL(state, location) {
  const address = new URL(location);
  address.search = '';
  address.hash = 'data='+encode(state);
  return address.href;
}
