const star='<path fill="#ffdd75" d="M80 65l11 21 24 4-18 17 4 23-21-11-21 11 4-23-18-17 24-4Z"/>';
const ribbon='<path fill="#ff90b5" d="M80 91Q27 44 35 96T80 106Q130 147 125 91T80 91Z"/><circle cx="80" cy="99" r="12" fill="#ffdae3"/>';
const chain='<path d="M15 20Q80 155 145 20" fill="none" stroke="#d49665" stroke-width="7"/><path d="M15 20Q80 155 145 20" fill="none" stroke="#fff0ac" stroke-width="4" stroke-dasharray="2 6"/>';
const hearts='<path fill="#ff87a1" d="M80 129Q26 93 56 78Q70 71 80 86Q92 70 106 78Q133 94 80 129Z"/>';
const art={
 hat:'<path fill="#9cceff" d="M29 75Q20 17 80 14Q137 13 132 75L84 86Z"/><path fill="#c4eaff" d="M62 74Q148 54 155 88Q101 111 62 74Z"/><path fill="white" d="M46 59Q27 43 50 38Q65 10 78 39Q104 44 85 59Z"/>',
 beret:'<path d="M83 25l6-15" stroke="#99546c" stroke-width="10"/><path fill="#ff99b8" d="M24 88C-17 30 141-9 148 49Q147 74 24 88Z"/><rect x="24" y="78" width="113" height="16" rx="8" transform="rotate(-10 24 78)" fill="#bb527b"/>',
 beanie:'<circle cx="80" cy="17" r="14" fill="#fff"/><path fill="#c5acf7" d="M27 88Q33 28 80 28T133 88Z"/><path d="M58 77Q60 42 80 28Q99 41 102 77" fill="none"/><rect x="20" y="77" width="120" height="27" rx="10" fill="#eee2ff"/><path d="M37 84v13m17-13v13m17-13v13m17-13v13m17-13v13m17-13v13"/>',
 sunhat:'<ellipse cx="80" cy="84" rx="77" ry="25" fill="#ffecaf"/><path fill="#ffda8a" d="M34 80Q36 20 80 20T126 80Q80 94 34 80Z"/><path d="M37 67Q80 79 123 67" stroke="#ff87a4" fill="none" stroke-width="12"/>',
 ribbonneck:chain+ribbon,heartneck:chain+hearts,starneck:chain+star,
 bellneck:chain+'<circle cx="80" cy="101" r="30" fill="#ffd050"/><path d="M52 95H108M80 111v18"/><circle cx="80" cy="111" r="6" fill="#744656"/>',
};
// Small details share the palette and lavender ink of the painted room.
const gleam=(x,y,r=5)=>`<path transform="translate(${x} ${y}) scale(${r/10})" d="M0-11Q1-1 9 0Q1 1 0 11Q-1 1-9 0Q-1-1 0-11" fill="white" stroke="none"/>`;
const shine=d=>'<path d="'+d+'" stroke="white" opacity=".78" stroke-width="4" fill="none"/>';
const stitches=d=>'<path d="'+d+'" stroke="#fffcf7" stroke-width="2.4" stroke-dasharray="3 5" fill="none"/>';
const jewel=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd880" stroke-width="2"/>`+gleam(x-1,y-1,r*.65);
const bowAt=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s}) translate(-80 -99)">${ribbon}${shine('M43 89Q42 77 58 87M98 86Q115 74 117 86')}</g>`;
art.crown='<path d="M27 95L15 31Q50 75 57 64L80 18L104 64Q110 75 145 31L133 95Z" fill="#ffda80"/><rect x="25" y="88" width="110" height="21" rx="10" fill="#fff0ae"/>'+jewel(15,29,9)+jewel(80,17,10)+jewel(145,29,9)+'<g transform="translate(41 17) scale(.49)">'+hearts+'</g>'+shine('M34 95H119');
art.hairclip='<rect x="12" y="51" width="136" height="30" rx="15" fill="#b5c8ff"/>'+Array.from({length:5},(_,i)=>`<ellipse transform="rotate(${i*72} 80 67)" cx="80" cy="36" rx="23" ry="29" fill="#ffbada"/>`).join('')+jewel(80,67,20)+shine('M65 28Q68 14 82 15');
art.starclip='<rect x="13" y="52" width="134" height="31" rx="15" fill="#b7d7ff"/><g transform="translate(-44 -83) scale(1.55)">'+star+'</g>'+shine('M66 51L80 27')+gleam(98,65,9);
art.hat+=shine('M42 36Q57 14 85 21')+gleam(107,49,8);
art.beret+=shine('M25 60Q35 38 61 36')+bowAt(118,57,.44);
art.beanie+=stitches('M33 72H128')+'<g transform="translate(75 42) scale(.46)">'+star+'</g>';
art.sunhat+=bowAt(115,75,.5)+stitches('M14 87Q75 119 147 86');
art.heartneck+=shine('M60 92Q59 83 68 86');
art.starneck+=gleam(81,90,7);
art.bellneck+=shine('M62 89Q65 81 76 80');
art.ribbonneck+=shine('M43 93Q41 79 56 85M100 85Q116 76 117 88');
const cache=new Map();
function tint(hex,target,amount){
 return '#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*(1-amount)+parseInt(target.slice(i,i+2),16)*amount).toString(16).padStart(2,'0')).join('');
}
export function customArt(id){
 if(!art[id])return '';
 if(cache.has(id))return cache.get(id);
 let defs='';
 const painted=art[id].replace(/fill="(#[\da-f]{6})"/gi,(match,c)=>{
  if(c==='#513136')return match;
  const key='g'+c.slice(1);
  if(!defs.includes('id="'+key+'"'))defs+=`<radialGradient id="${key}" cx=".38" cy=".22" r=".84"><stop stop-color="${tint(c,'#fffaff',.64)}"/><stop offset=".65" stop-color="${tint(c,'#fffaff',.17)}"/><stop offset="1" stop-color="${tint(c,'#ae83bb',.32)}"/></radialGradient>`;
  return 'fill="url(#'+key+')"';
 });
 const src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 135"><defs>'+defs+'</defs><g stroke="#9983a7" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+painted+'</g></svg>');
 cache.set(id,src);return src;
}

export const furniture={carpet:'rug',window:'window',toy:'toy',pinkbed:'bed',pinkbath:'bath'};
export const palette={rose:['粉紅','#ff99be'],lilac:['薰衣草紫','#c1a3ef'],mint:['薄荷綠','#87e2c8'],sky:['天空藍','#8dcffd']};
export function options(id){
 if(!Object.hasOwn(furniture,id))return [];
 return ['pinkbed','pinkbath','toy'].includes(id)?['rose','lilac','mint']:['lilac','sky','mint'];
}
export function furnitureArt(id,shade,bathing=false){
 const choices=options(id);
 if(!choices.length)return '';
 const base=bathing&&id==='pinkbath'?'bath-occupied':furniture[id];
 return './art/'+base+'-'+(choices.includes(shade)?shade:choices[0])+'.png';
}
