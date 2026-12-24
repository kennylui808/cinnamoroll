export const ITEMS={
 milk:{name:'牛奶',icon:'🥛',cost:2,type:'food',food:10,joy:3},bread:{name:'小麵包',icon:'🍞',cost:3,type:'food',food:18,joy:4},roll:{name:'玉桂卷',icon:'🌀',cost:4,type:'food',food:26,joy:8,sweet:true},cake:{name:'士多啤梨蛋糕',icon:'🍰',cost:6,type:'food',food:35,joy:12,sweet:true},medicine:{name:'健康藥水',icon:'🧪',cost:3,type:'food',food:0,joy:0,medicine:true},gift:{name:'禮物盒',icon:'🎁',cost:5,type:'gift',joy:24},
 bow:{name:'粉紅蝴蝶結',icon:'🎀',cost:6,type:'wear',slot:'head'},hat:{name:'雲朵小帽',icon:'🧢',cost:8,type:'wear',slot:'head'},dress:{name:'雲朵裙',icon:'👗',cost:10,type:'wear',slot:'body'},necklace:{name:'珍珠頸鏈',icon:'📿',cost:30,type:'wear',slot:'neck'},
 carpet:{name:'花花地氈',icon:'🌸',cost:9,type:'room',slot:'rug'},window:{name:'夢幻窗簾',icon:'🪟',cost:9,type:'room',slot:'window'},toy:{name:'小熊公仔',icon:'🧸',cost:6,type:'room',slot:'toy'},pinkbath:{name:'泡泡浴缸',icon:'🛁',cost:12,type:'room',slot:'bath'},pinkbed:{name:'雲朵床',icon:'🛏️',cost:12,type:'room',slot:'bed'},pinkroom:{name:'粉紅甜品屋',icon:'🩷',cost:15,type:'room',slot:'theme'},nightroom:{name:'紫色夢幻房',icon:'🌙',cost:20,type:'room',slot:'theme'}
};
for(const [id,name,icon,cost,slot] of [
['tee','蝴蝶結裙','👕',6,'body'],['overalls','小花裙','🩳',9,'body'],['apron','甜品圍裙','👗',8,'body'],['sailor','小水手服','⚓',12,'body'],['hoodie','士多啤梨裙','🧥',10,'body'],['vest','星星裙','🦺',7,'body'],['cardigan','蕾絲小披肩','🧥',11,'body'],['party','小派對裙','👗',14,'body'],['pajamas','毛毛雲朵披肩','🌙',8,'body'],
['beret','貝雷帽','🎨',8,'head'],['sunhat','太陽帽','👒',9,'head'],['crown','小皇冠','👑',12,'head'],['beanie','冷帽','🧢',7,'head'],['hairclip','小花髮夾','🌸',6,'head'],['starclip','星星髮夾','⭐',7,'head'],
['ribbonneck','絲帶頸飾','🎀',6,'neck'],['heartneck','愛心頸鏈','💗',8,'neck'],['starneck','星星頸鏈','⭐',9,'neck'],['bellneck','鈴鐺頸飾','🔔',7,'neck']
])ITEMS[id]={name,icon,cost,type:'wear',slot};
export const DEFAULT_LAYOUT={table:{x:18,y:75},bed:{x:81,y:56},bath:{x:79,y:84},desk:{x:25,y:48},rug:{x:48,y:74},window:{x:53,y:21},toy:{x:40,y:52},plant:{x:87,y:46}};
export const THEME_LAYOUTS={blue:DEFAULT_LAYOUT,pink:{table:{x:47,y:69},bed:{x:20,y:53},bath:{x:79,y:85},desk:{x:75,y:48},rug:{x:50,y:79},window:{x:45,y:19},toy:{x:18,y:82},plant:{x:87,y:53}},night:{table:{x:69,y:73},bed:{x:24,y:52},bath:{x:22,y:84},desk:{x:76,y:48},rug:{x:49,y:79},window:{x:52,y:18},toy:{x:15,y:67},plant:{x:87,y:60}}};
export const roomTheme=p=>p.equipped.includes('pinkroom')?'pink':p.equipped.includes('nightroom')?'night':'blue';
const clamp=(n)=>Math.max(20,Math.min(100,n));
const day=t=>new Date(t).toLocaleDateString('en-CA');
const studyDate=t=>{const d=new Date(t);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
function updateStudyDay(p,now){const today=studyDate(now);if(p.studyDay!==today){p.studyDay=today;p.studyStarts=0}}
export function newPet(now=Date.now()){return {food:76,joy:80,clean:82,energy:75,stars:0,xp:0,last:now,born:now,sleeping:false,sleepStart:0,owned:[],equipped:[],inventory:{milk:2,bread:2,roll:1,gift:1},layout:structuredClone(DEFAULT_LAYOUT),roomLayouts:{},hiddenFurniture:[],roomHidden:{},daily:'',careCount:0,studyUntil:0,studyDone:0,studyDay:studyDate(now),studyStarts:0,sweetCount:0,sweetDay:'',sickUntil:0,records:{},name:'Cinnamoroll'}}
export function hydrate(x,now=Date.now()){const d=newPet(now);if(!x||typeof x!=='object')return d;for(const k of ['food','joy','clean','energy'])d[k]=Number.isFinite(x[k])?clamp(x[k]):d[k];for(const k of ['stars','xp','last','born','careCount','studyUntil','studyDone','sleepStart','sweetCount','sickUntil'])if(Number.isFinite(x[k])&&x[k]>=0)d[k]=x[k];if(typeof x.studyDay==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.studyDay)&&Number.isInteger(x.studyStarts)){d.studyDay=x.studyDay;d.studyStarts=Math.max(0,Math.min(2,x.studyStarts))}else if(d.studyUntil){d.studyDay=studyDate(d.studyUntil-60000);d.studyStarts=1}d.sleeping=!!x.sleeping;d.owned=Array.isArray(x.owned)?[...new Set(x.owned.filter(k=>ITEMS[k]&&!['food','gift'].includes(ITEMS[k].type)))]:[];d.equipped=Array.isArray(x.equipped)?[...new Set(x.equipped.filter(k=>d.owned.includes(k)))]:[];for(const k of Object.keys(ITEMS))if(['food','gift'].includes(ITEMS[k].type)&&x.inventory&&Number.isInteger(x.inventory[k]))d.inventory[k]=Math.max(0,x.inventory[k]);for(const k of Object.keys(d.layout))if(x.layout?.[k]&&Number.isFinite(x.layout[k].x)&&Number.isFinite(x.layout[k].y))moveFurniture(d,k,x.layout[k].x,x.layout[k].y);if(x.roomLayouts&&typeof x.roomLayouts==='object')for(const [theme,layout] of Object.entries(x.roomLayouts)){if(!THEME_LAYOUTS[theme]||!layout||typeof layout!=='object')continue;const temp={layout:structuredClone(THEME_LAYOUTS[theme])};for(const k of Object.keys(DEFAULT_LAYOUT)){const f=layout[k];if(f&&Number.isFinite(f.x)&&Number.isFinite(f.y))moveFurniture(temp,k,f.x,f.y)}d.roomLayouts[theme]=temp.layout}d.hiddenFurniture=Array.isArray(x.hiddenFurniture)?[...new Set(x.hiddenFurniture.filter(k=>OPTIONAL_FURNITURE.includes(k)))]:[];if(x.roomHidden&&typeof x.roomHidden==='object')for(const theme of Object.keys(THEME_LAYOUTS)){if(Array.isArray(x.roomHidden[theme]))d.roomHidden[theme]=[...new Set(x.roomHidden[theme].filter(k=>OPTIONAL_FURNITURE.includes(k)))]}d.daily=typeof x.daily==='string'?x.daily:'';d.sweetDay=typeof x.sweetDay==='string'?x.sweetDay:'';d.records=x.records&&typeof x.records==='object'?x.records:{};return advance(d,now)}
export function advance(p,now=Date.now()){updateStudyDay(p,now);const hours=Math.min(12,Math.max(0,(now-p.last)/3600000));p.last=Math.max(now,p.last);p.food=clamp(p.food-hours*3.8);p.joy=clamp(p.joy-hours*2.7);p.clean=clamp(p.clean-hours*3.2);p.energy=clamp(p.energy+hours*(p.sleeping?28:-4));if(p.sweetDay!==day(now)){p.sweetDay=day(now);p.sweetCount=0}if(p.sickUntil&&p.sickUntil<=now)p.sickUntil=0;return p}
export function care(p,kind,now=Date.now()){advance(p,now);if(p.studyUntil)return {ok:false,earned:0};if(kind==='sleep'){if(p.sleeping){p.sleeping=false;const earned=now-p.sleepStart>=60000?1:0;p.stars+=earned;p.xp+=earned;if(earned)p.joy=clamp(p.joy+10);return {ok:true,earned}}p.sleeping=true;p.sleepStart=now;return {ok:true,earned:0}}if(p.sleeping)return {ok:false,earned:0};const spec={feed:['food',22,1],wash:['clean',30,1],pet:['joy',5,0],drink:['food',9,1],play:['joy',15,1]}[kind];if(!spec)return {ok:false,earned:0};const [key,gain,points]=spec;const before=p[key];if(before>=97)return {ok:false,earned:0};p[key]=clamp(before+gain);if(kind==='wash')p.joy=clamp(p.joy+4);const earned=before<=90?points:0;p.stars+=earned;p.xp+=earned;p.careCount+=earned>0?1:0;return {ok:true,earned}}
export function eat(p,id,now=Date.now()){advance(p,now);const a=ITEMS[id];if(!a||a.type!=='food'||!p.inventory[id]||p.studyUntil||p.sleeping)return {ok:false,earned:0};if(a.medicine){if(!p.sickUntil)return {ok:false,earned:0};p.inventory[id]--;p.sickUntil=0;return {ok:true,earned:0}}const before=p.food;p.inventory[id]--;p.food=clamp(before+a.food);p.joy=clamp(p.joy+a.joy);if(a.sweet){p.sweetCount++;if(p.sweetCount>=4||before>95){p.sickUntil=now+180000;p.joy=clamp(p.joy-10)}}const earned=before<=90?1:0;p.stars+=earned;p.xp+=earned;return {ok:true,earned}}
export function giveGift(p,now=Date.now()){advance(p,now);if(!p.inventory.gift||p.studyUntil||p.sleeping)return false;p.inventory.gift--;p.joy=clamp(p.joy+ITEMS.gift.joy);return true}
export function finishGame(p,score,now=Date.now()){advance(p,now);if(p.studyUntil||p.sleeping)return 0;const points=score>0?1:0;p.stars+=points;p.xp+=points;p.joy=clamp(p.joy+Math.min(25,score*2));return points}
export function buy(p,id){const a=ITEMS[id];if(!a||p.stars<a.cost)return {ok:false};if(['food','gift'].includes(a.type)){p.stars-=a.cost;p.inventory[id]=(p.inventory[id]||0)+1;return {ok:true}}if(p.owned.includes(id))return {ok:false};p.stars-=a.cost;p.owned.push(id);toggleEquip(p,id);return {ok:true}}
export function toggleEquip(p,id){if(!p.owned.includes(id))return false;const prior=roomTheme(p);if(p.equipped.includes(id))p.equipped=p.equipped.filter(x=>x!==id);else {if(ITEMS[id].slot)p.equipped=p.equipped.filter(x=>ITEMS[x].slot!==ITEMS[id].slot);p.equipped.push(id)}const next=roomTheme(p);if(prior!==next){p.roomLayouts??={};p.roomLayouts[prior]=structuredClone(p.layout);p.roomHidden??={};p.roomHidden[prior]=[...(p.hiddenFurniture||[])];p.hiddenFurniture=[...(p.roomHidden[next]||[])];p.layout=structuredClone(p.roomLayouts[next]||THEME_LAYOUTS[next])}return true}
export function claimDaily(p,now=Date.now()){advance(p,now);const date=day(now);if(p.daily===date||['food','joy','clean','energy'].some(k=>p[k]<80))return false;p.daily=date;p.stars+=1;p.xp+=1;return true}
export const canStartStudy=(p,now=Date.now())=>!p.studyUntil&&(p.studyDay!==studyDate(now)||(p.studyStarts||0)<2);
export function startStudy(p,now=Date.now()){advance(p,now);if(!canStartStudy(p,now))return false;p.studyStarts++;p.sleeping=false;p.studyUntil=now+60000;return true}
export function finishStudy(p,now=Date.now()){advance(p,now);if(!p.studyUntil)return false;const earned=now>=p.studyUntil;p.studyUntil=0;if(earned){p.studyDone++;p.stars+=5;p.xp+=5}return true}
export function moveFurniture(p,k,x,y){if(!DEFAULT_LAYOUT[k])return false;p.layout[k]={x:Math.max(13,Math.min(87,x)),y:k==='window'?Math.max(11,Math.min(31,y)):Math.max(43,Math.min(88,y))};return true}
export const level=p=>1+Math.floor(p.xp/30);
// Foot-level collision footprints include walking clearance; windows and rugs are not obstacles.
const SOLID={table:[13,8],bed:[15,9],bath:[15,9],desk:[13,8],toy:[7.5,7],plant:[7.5,7]};
const obstacles=p=>Object.entries(SOLID).filter(([k])=>p.layout[k]&&!p.hiddenFurniture?.includes(k)).map(([k,[w,h]])=>({k,x:p.layout[k].x,y:p.layout[k].y,w,h}));
const at=(boxes,q)=>boxes.filter(f=>Math.abs(q.x-f.x)<f.w&&Math.abs(q.y-f.y)<f.h).map(f=>f.k);
export function solidAt(p,q){return at(obstacles(p),q)}
const same=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)<.01;
const within=q=>q.x>=20&&q.x<=80&&q.y>=45&&q.y<=90;
function routeSegment(boxes,a,b,allowed=[]){
 // Liang-Barsky intersection of each open furniture rectangle with the segment.
 for(const f of boxes){if(allowed.includes(f.k))continue;let low=0,high=1,hit=true;
  for(const [start,end,center,radius] of [[a.x,b.x,f.x,f.w],[a.y,b.y,f.y,f.h]]){
   const d=end-start,lo=center-radius+.00001,hi=center+radius-.00001;
   if(Math.abs(d)<1e-9){if(start<lo||start>hi){hit=false;break}}else{const t1=(lo-start)/d,t2=(hi-start)/d;low=Math.max(low,Math.min(t1,t2));high=Math.min(high,Math.max(t1,t2));if(low>high){hit=false;break}}
  }if(hit)return false
 }return true;
}
export function roomPath(p,from,to,ignore=''){
 if(!within(to)||same(from,to))return [];
 const boxes=obstacles(p),startSolids=at(boxes,from),endSolids=at(boxes,to);
 if(endSolids.some(k=>k!==ignore))return [];
 // Leaving a bed/bath or newly moved object permits only the initial escape;
 // entering the selected activity furniture permits only the final approach.
 if(!startSolids.length&&!endSolids.length&&routeSegment(boxes,from,to))return shortSteps(from,to);
 const nodes=[];for(let x=20;x<=80;x+=2.5)for(let y=45;y<=90;y+=2.5){const q={x,y};if(!at(boxes,q).length)nodes.push(q)}
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),key=q=>q.x+','+q.y,graph=new Map(nodes.map(q=>[key(q),q]));
 const starts=nodes.filter(q=>dist(q,from)<=25&&routeSegment(boxes,from,q,startSolids)).sort((a,b)=>dist(a,from)-dist(b,from));
 const ends=nodes.filter(q=>dist(q,to)<=25&&routeSegment(boxes,q,to,endSolids)).sort((a,b)=>dist(a,to)-dist(b,to));
 if(!starts.length||!ends.length)return [];
 // Prefer the shortest connector, with up to one grid interval of alternatives.
 const startNear=starts.filter(q=>dist(q,from)<=dist(starts[0],from)+5),endNear=ends.filter(q=>dist(q,to)<=dist(ends[0],to)+5);
 const endKeys=new Set(endNear.map(key)),queue=[...startNear],prev=new Map(startNear.map(q=>[key(q),null]));
 let found=null;
 for(let i=0;i<queue.length;i++){const c=queue[i];if(endKeys.has(key(c))){found=c;break}
  for(const [dx,dy] of [[2.5,0],[-2.5,0],[0,2.5],[0,-2.5]]){const n=graph.get((c.x+dx)+','+(c.y+dy));if(!n||prev.has(key(n))||!routeSegment(boxes,c,n))continue;prev.set(key(n),c);queue.push(n)}
 }
 if(!found)return [];
 const points=[found];while(prev.get(key(points[0])))points.unshift(prev.get(key(points[0])));
 const compact=[];for(const n of points){while(compact.length>=2){const a=compact.at(-2),b=compact.at(-1);if(Math.abs((b.x-a.x)*(n.y-b.y)-(b.y-a.y)*(n.x-b.x))>1e-6)break;compact.pop()}compact.push(n)}
 const result=[];let q=from;for(const n of [...compact,to]){if(!same(q,n)){result.push(...shortSteps(q,n));q=n}}
 return result;
}

// A visit uses the existing room table; reserve two or three nearby nonoverlapping positions.
export function visitSeats(p,count=1){
 const t=p.layout.table,limit=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
 // The table can be near either wall; put the pet/guest on its open side.
 const y=limit(t.y,48,87),behind=limit(t.y-10,45,78);
 const left=t.x>=34,right=t.x<=66;const petRight=t.x<=56;
 const pet={x:limit(t.x+(petRight?24:-24),20,80),y:limit(y+4,48,90)};
 const first=left&&right?{x:t.x+(petRight?-20:20),y:limit(y+3,48,90)}:{x:limit(t.x,14,86),y:behind};
 if(count===1)return {pet,guests:[first],table:{...t}};
 const candidates=[{x:limit(t.x-20,16,84),y:limit(y+3,48,90)},{x:limit(t.x+20,16,84),y:limit(y+3,48,90)},{x:limit(t.x,16,84),y:limit(t.y-12,45,78)},{x:limit(t.x,16,84),y:limit(t.y+14,48,90)}];
 const distance=(a,b)=>Math.abs(a.x-b.x)+1.25*Math.abs(a.y-b.y);
 let best=null;for(let i=0;i<candidates.length;i++)for(let j=i+1;j<candidates.length;j++){const a=candidates[i],b=candidates[j];const distances=[distance(pet,a),distance(pet,b),distance(a,b)];const score=Math.min(...distances)*10+distances.reduce((x,y)=>x+y,0);if(!best||score>best.score)best={score,seats:[a,b]}}
 // Offset the near chair toward the wall to reveal the table between the twins.
 for(const seat of best.seats){
  if(seat.y>t.y+5 && Math.abs(seat.x-t.x)<3){
   seat.x=limit(t.x+(petRight?-9:9),14,86);
   seat.y=limit(t.y+15,48,90);
  }
 }
 return {pet,guests:best.seats,table:{...t}};
}
// Visit only when there are free, reachable floor seats and a safe doorway.
export function chooseVisitPlan(p,from,count=1){
 const base=visitSeats(p,count),t=p.layout.table,lim=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
 const candidates=[base.pet,...base.guests];
 for(const [dx,dy] of [[-22,0],[22,0],[-17,-13],[17,-13],[-17,13],[17,13],[0,-13],[0,13],[-23,8],[23,8]])candidates.push({x:lim(t.x+dx,20,80),y:lim(t.y+dy,45,90)});
 const free=candidates.filter((q,i)=>within(q)&&!solidAt(p,q).length&&candidates.findIndex(z=>same(q,z))===i);
 const reachable=(a,b)=>same(a,b)||roomPath(p,a,b).length>0;
 const doors=[50,45,55,40,60,35,65,30,70,25,75,20,80].map(x=>({x,y:90})).filter(q=>!solidAt(p,q).length);
 const spread=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*1.3)>=20;
 for(const pet of free){if(!reachable(from,pet))continue;for(const door of doors){
  const guests=free.filter(q=>!same(q,pet)&&spread(q,pet)&&reachable(door,q)&&reachable(q,door));
  if(count===1&&guests.length)return {pet,guests:[guests[0]],door,table:{...t}};
  for(let i=0;i<guests.length;i++)for(let j=i+1;j<guests.length;j++)if(spread(guests[i],guests[j]))return {pet,guests:[guests[i],guests[j]],door,table:{...t}};
 }}
 return null;
}
export const studyRemaining=(p,now=Date.now())=>Math.max(0,Math.ceil((p.studyUntil-now)/1000));
export const studyPose=(p,now=Date.now())=>['study-read','study-think','study-doze'][Math.floor(Math.max(0,now-(p.studyUntil-60000))/11000)%3];
export function studySeat(p){
 const f=p.layout.desk,facesLeft=f.x<=23,dx=facesLeft?8:-8;
 return {x:Math.max(20,Math.min(80,f.x+dx)),y:Math.min(91,f.y+3),facesLeft};
}
export const VISITORS=[[['Hello Kitty','cat']],[['XO','penguin']],[['My Melody','bunny']],[['Kuromi','kuromi']],[['布甸狗','pudding']],[['Keroppi','frog']],[['Pochacco','dog']],[['Kiki','kiki'],['Lala','lala']]];
export const chooseVisitors=(random=Math.random)=>VISITORS[Math.min(VISITORS.length-1,Math.max(0,Math.floor(random()*VISITORS.length)))];
export function feedingSeat(p){
 const f=p.layout.table,facesRight=f.x>55;
 return {x:Math.max(20,Math.min(80,f.x+(facesRight?-18:18))),y:Math.max(43,Math.min(90,f.y+1)),facesRight};
}
export const OPTIONAL_FURNITURE=['rug','window','toy','plant'];
export function stashFurniture(p,k){if(!OPTIONAL_FURNITURE.includes(k))return false;p.hiddenFurniture??=[];if(p.hiddenFurniture.includes(k))return false;p.hiddenFurniture.push(k);return true}
export function restoreFurniture(p,k){if(!p.hiddenFurniture?.includes(k))return false;p.hiddenFurniture=p.hiddenFurniture.filter(x=>x!==k);return true}
export const wanderTarget=(pos,random=Math.random)=>({x:Math.max(22,Math.min(78,pos.x+(random()-.5)*36)),y:Math.max(50,Math.min(85,pos.y+(random()-.5)*20))});
const CLEAR_WIDTH={table:13.5,bed:16,bath:16,desk:14.5,toy:7.5,plant:7.5};
export function clearIdleFloor(p,q){
 return !Object.entries(p.layout).some(([k,f])=>CLEAR_WIDTH[k]&&!p.hiddenFurniture?.includes(k)&&Math.abs(q.x-f.x)<CLEAR_WIDTH[k]+8&&q.y>=f.y-3&&q.y<=f.y+13);
}
export function idleDestination(p,pos,random=Math.random){
 const candidates=[];
 for(let x=25;x<=75;x+=5)for(let y=50;y<=85;y+=5){
  const q={x,y},distance=Math.abs(x-pos.x)+Math.abs(y-pos.y);
  if(distance<4||distance>20||Math.abs(x-pos.x)>18||Math.abs(y-pos.y)>12||!clearIdleFloor(p,q))continue;
  const route=roomPath(p,pos,q);if(!route.length||route.length>3)continue;
  const last=route.at(-1);if(last.x===x&&last.y===y)candidates.push(q);
 }
 return candidates.length?candidates[Math.min(candidates.length-1,Math.floor(random()*candidates.length))]:null;
}
export function shortSteps(from,to,max=5){
 const n=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.y-from.y)/max));
 return Array.from({length:n},(_,i)=>({x:from.x+(to.x-from.x)*(i+1)/n,y:from.y+(to.y-from.y)*(i+1)/n}));
}
const ESSENTIAL_FOOTPRINT={table:[12,8],bed:[14,10],bath:[14,9],desk:[12,7]};
function essentialOverlap(p,k,q){
 const a=ESSENTIAL_FOOTPRINT[k];if(!a)return false;
 return Object.entries(ESSENTIAL_FOOTPRINT).some(([id,b])=>id!==k&&Math.abs(q.x-p.layout[id].x)<.85*(a[0]+b[0])&&Math.abs(q.y-p.layout[id].y)<a[1]+b[1]+1);
}
export function settleFurniture(p,k,x,y,previous=p.layout[k]){
 if(!moveFurniture(p,k,x,y))return {ok:false};
 if(!ESSENTIAL_FOOTPRINT[k]||!essentialOverlap(p,k,p.layout[k]))return {ok:true,overlap:false,adjusted:false};
 const requested={...p.layout[k]},candidates=[];
 for(let dx=-14;dx<=14;dx+=2)for(let dy=-14;dy<=14;dy+=2){
  const q={x:Math.max(13,Math.min(87,requested.x+dx)),y:Math.max(43,Math.min(88,requested.y+dy))};
  if(!essentialOverlap(p,k,q))candidates.push({q,d:Math.hypot(q.x-requested.x,q.y-requested.y)});
 }
 candidates.sort((a,b)=>a.d-b.d);
 if(candidates.length){p.layout[k]=candidates[0].q;return {ok:true,overlap:false,adjusted:true}}
 p.layout[k]={...previous};return {ok:false,overlap:essentialOverlap(p,k,p.layout[k]),adjusted:true};
}

// Image-space pupils measured from the original art's two blue eye components.
// Match these landmarks instead of fitting a taller dress into a shorter box.
export const STANDING_LANDMARKS={
 nude:{w:398,h:248,eyes:[[148.2,68.8],[245.9,84.4]]},
 dress:{w:348,h:270,eyes:[[126.6,65.8],[217.3,80.5]]},
 tee:{w:347,h:270,eyes:[[125.5,65.9],[216.5,80.5]]},
 apron:{w:347,h:285,eyes:[[125.7,64.9],[216.3,79.5]]},
 cardigan:{w:349,h:273,eyes:[[126.6,65.5],[217.2,80.2]]},
 hoodie:{w:348,h:278,eyes:[[126.5,65],[217.6,79.5]]},
 overalls:{w:349,h:270,eyes:[[126.3,65.9],[217.2,80.5]]},
 pajamas:{w:347,h:273,eyes:[[125.5,65.6],[216.4,80.2]]},
 party:{w:349,h:314,eyes:[[126.5,93.8],[217.6,108.5]]},
 sailor:{w:349,h:270,eyes:[[126.5,65.9],[217.6,80.4]]},
 vest:{w:349,h:276,eyes:[[126.4,65.9],[217.3,80.5]]}
};
export function standingSpriteFrame(id='nude'){
 const {w,h,eyes}=STANDING_LANDMARKS[id]||STANDING_LANDMARKS.nude;
 const scale=53/(eyes[1][0]-eyes[0][0]);
 return {x:120-scale*(eyes[1][0]+eyes[0][0])/2,y:53-scale*(eyes[1][1]+eyes[0][1])/2,width:w*scale,height:h*scale};
}
export function petSpriteFrame(pose=''){
 if(pose==='sleep')return{x:10,y:43.75,width:220,height:113.25};
 if(pose.startsWith('study-'))return{x:28,y:-27,width:184,height:184};
 if(pose==='feed-chair')return{x:25,y:-33,width:190,height:190};
 return standingSpriteFrame(pose||'nude');
}
export function necklaceFrame(id='necklace'){
 // All standing bodies share normalized eye/neck coordinates. Open strand hugs neck,
 // pendant hangs on upper chest, not the paws.
 return id==='necklace'?{x:91,y:83,width:58,height:31}:{x:90,y:83,width:60,height:32};
}
export function floorNecklaceFrame(id='necklace'){return id==='necklace'?{x:100,y:141,width:77,height:47}:{x:100,y:141,width:77,height:47}}
export const profileStorageKey=(testMode=false)=>testMode?'cinnamoroll-room-qa-v1':'cinnamoroll-room-v1';
export function refillTestBox(p){
 p.stars=Math.max(p.stars,500);
 for(const [id,item] of Object.entries(ITEMS)){
  if(['food','gift'].includes(item.type))p.inventory[id]=Math.max(10,p.inventory[id]||0);
  else if(!p.owned.includes(id))p.owned.push(id);
 }
 return p;
}
export function newTestPet(now=Date.now()){return refillTestBox(newPet(now))}

// Traverse five room units in 300ms, carrying remaining time around corners.
export function travel(from,points,ms){
 let left=ms/60;
 while(points.length){
  const to=points[0],dx=to.x-from.x,dy=to.y-from.y,d=Math.hypot(dx,dy);
  if(d>left)return {x:from.x+dx*left/d,y:from.y+dy*left/d};
  left-=d; from=points.shift();
 }
 return from;
}

export function visitDoor(seat,index) {
 return {x:seat.x<50 ? 16+index*25 : 84-index*25,y:90};
}
