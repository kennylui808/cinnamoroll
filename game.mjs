import {customArt,furnitureArt,options,palette} from './items.mjs?v=14';
import {floorPose} from './floor.mjs?v=14';
import {refillTestBox,travel,canStartStudy,chooseVisitPlan,ITEMS,DEFAULT_LAYOUT,newPet,hydrate,advance,care,eat,giveGift,buy,toggleEquip,claimDaily,startStudy,finishStudy,finishGame,moveFurniture,roomPath,level,roomTheme,visitSeats,studyPose,studySeat,chooseVisitors,feedingSeat,OPTIONAL_FURNITURE,stashFurniture,restoreFurniture,wanderTarget,idleDestination,shortSteps,settleFurniture,petSpriteFrame,necklaceFrame,floorNecklaceFrame,profileStorageKey,newTestPet} from './pet.mjs?v=14';
const $=id=>document.getElementById(id),room=$('room'),petEl=$('pet'),panel=$('panel'),body=$('panelBody'),tabs=$('tabs'),testMode=new URLSearchParams(location.search).get('test')==='all',key=profileStorageKey(testMode);
let p;try{const stored=localStorage.getItem(key);p=stored?hydrate(JSON.parse(stored)):(testMode?newTestPet():newPet())}catch{p=testMode?newTestPet():newPet()}
if(testMode)refillTestBox(p);
const colors=['#ffd66d','#ffafd1','#ee777c','#c7b2f9','#8acbfa','#a9e3ca','#ffb879','#fff0d8','#c8a589','#7294cb'];
p.shades=(()=>{try{return JSON.parse(localStorage.getItem(key+'-colors'))||{}}catch{return {}}})();if(!p.layout.plant)p.layout.plant={x:88,y:46};
const names={table:'食物枱',bed:'雲朵床',bath:'浴缸',desk:'書枱',rug:'地氈',window:'窗',toy:'公仔',plant:'盆栽'};
let editing=false,editSelected='',busy=false,behavior='idle',pos={x:50,y:72},path=[],destination=null,arrive=null,roamAt=Date.now()+1200,toastTimer=0,visitDone=false,visitAt=Date.now()+45000+Math.random()*120000,visitorUntil=0,visiting=false,visitorActors=[],visitStage=0,selectedFood='',view='room',category='food',gameTimers=[];
const save=()=>{try{localStorage.setItem(key,JSON.stringify(p));localStorage.setItem(key+'-colors',JSON.stringify(p.shades||{}));$('saved').textContent='☁ 已自動保存　·　試玩版 v0.14'+(testMode?'　·　測試模式':'')}catch{$('saved').textContent='⚠ 未能保存，請檢查瀏覽器儲存設定'}};
function tell(s){if(!/不|唔|未|等|學|存储|保存/.test(s))return;$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),1900)}
function status(s){$('status').textContent=/(讀書中|放學啦|拖移傢俬)/.test(s)?s:''}
const svg=(inner,viewBox='0 0 180 130')=>'<svg viewBox="'+viewBox+'" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><g stroke="#9d93b5" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">'+inner+'</g></svg>';
const colorOf=(slot,fallback)=>{const id=p.equipped.find(id=>ITEMS[id]?.slot===slot);return id?(p.shades[id]||fallback):fallback};
function art(k){
 const id=p.equipped.find(id=>ITEMS[id].slot===k);
 const bathing=k==='bath'&&behavior==='bath';
 const asset=k==='desk'?'desk-study':bathing?'bath-occupied':k;
 const src=furnitureArt(id,p.shades[id],bathing)||'./art/'+asset+'.png';
 return '<img class="object-art" src="'+src+'" alt="">';
}
function layout(){for(const [k,f] of Object.entries(p.layout)){if(!names[k])continue;let el=document.querySelector('.obj[data-key="'+k+'"]');if(p.hiddenFurniture?.includes(k)){el?.remove();continue}if(!el){el=document.createElement('button');el.className='obj';el.dataset.key=k;el.setAttribute('aria-label',names[k]);$('furniture').appendChild(el);bindObject(el,k)}el.style.left=f.x+'%';el.style.top=f.y+'%';el.style.zIndex=k==='window'?1:k==='rug'?2:Math.round(f.y);if(k!=='desk'||el.firstElementChild?.getAttribute('src')!=='./art/desk-study.png')el.innerHTML=art(k)+(k==='table'&&selectedFood?'<span class="floatfood"><img src="./art/'+selectedFood+'.png" alt=""></span>':'');}room.dataset.theme=roomTheme(p);
 for(const el of document.querySelectorAll('.obj')){
  const k=el.dataset.key,id=p.equipped.find(id=>ITEMS[id].slot===k);
  el.setAttribute('aria-label',ITEMS[id]?.name||names[k]);

 }
}
function render(){for(const k of ['food','joy','clean','energy']){$(k).style.width=p[k]+'%';$(k).parentElement.parentElement.title=String(Math.round(p[k]))}$('stars').textContent=p.stars;$('studyLabel').textContent=p.studyUntil?'放學':'返學';$('sleepLabel').textContent=p.sleeping?'起身':'瞓覺';room.classList.toggle('studying',!!p.studyUntil);room.classList.toggle('sick',!!p.sickUntil);$('mood').textContent=p.sickUntil?'🥺':p.sleeping?'💤':p.joy>85?'♡':'';const equipped=(slot)=>p.equipped.find(id=>ITEMS[id]?.slot===slot);
const outfit=equipped('body'),pose=p.sleeping?'sleep':p.studyUntil?studyPose(p):outfit||'';
const petSrc=pose?'./art/pet-'+pose+'.png':'./art/pet.png';const petArt=$('petArt');if(petArt.getAttribute('href')!==petSrc){petArt.setAttribute('href',petSrc)}const frame=petSpriteFrame(pose);for(const [k,v] of Object.entries(frame))if(petArt.getAttribute(k)!==String(v))petArt.setAttribute(k,String(v));
$('wearBody').style.display='none';
for(const [slot,elem] of [['head','wearHead'],['neck','wearNeck']]){const id=equipped(slot),node=$(elem);const floorItem=$(elem+'Floor');
 floorItem.style.display=id&&!p.sleeping&&!p.studyUntil&&behavior!=='bath'?'':'none';
 if(id){
  const src=wearSource(id);
  if(floorItem.getAttribute('href')!==src)floorItem.setAttribute('href',src);
  if(slot==='neck'){for(const [k,v] of Object.entries(floorNecklaceFrame(id)))floorItem.setAttribute(k,String(v));floorItem.setAttribute('preserveAspectRatio','none')}
 }
 node.style.display=id&&!p.sleeping&&!p.studyUntil&&behavior!=='feed'&&behavior!=='bath'?'':'none';if(id){const preview=wearSource(id);if(node.getAttribute('href')!==preview)node.setAttribute('href',preview);if(slot==='head'){node.setAttribute('x',id==='bow'||id==='hairclip'||id==='starclip'?'119':'100');node.setAttribute('y',id==='bow'||id==='hairclip'||id==='starclip'?'15':'1');node.setAttribute('width',id==='bow'||id==='hairclip'||id==='starclip'?'48':'65');}else{for(const [k,v] of Object.entries(necklaceFrame(id)))node.setAttribute(k,String(v));node.setAttribute('preserveAspectRatio','none')}}}
$('mood').textContent=p.sickUntil?'🥺':p.sleeping?'💤':'';
document.querySelectorAll('[data-action]').forEach(b=>{b.disabled=!!p.studyUntil&&b.dataset.action!=='study'});$('decorate').disabled=!!p.studyUntil||p.sleeping||busy;$('treasure').disabled=!!p.studyUntil||busy;if(p.studyUntil){status('')}else if(p.sleeping)status('瞓緊覺… 💭');else if(p.sickUntil)status('食太多甜品，有啲唔舒服…');else if(!busy&&!editing)status('');}
function heart(){for(let i=0;i<3;i++){const h=document.createElement('span');h.className='heartsFx';h.textContent='💗';h.style.left=(pos.x-8+i*7)+'%';h.style.top=(pos.y-22-i*3)+'%';room.append(h);setTimeout(()=>h.remove(),1800)}petEl.classList.add('happy');setTimeout(()=>petEl.classList.remove('happy'),1400)}
function setPos(x,y){x=Math.max(20,Math.min(80,x));pos={x,y};petEl.style.left=x+'%';petEl.style.top=y+'%';petEl.style.zIndex=Math.round(y)+1}
setPos(pos.x,pos.y);
function walkTo(to,done,ignore='',maxSteps=Infinity){const route=roomPath(p,pos,to,ignore);if(!route.length&&Math.hypot(pos.x-to.x,pos.y-to.y)>.25)return false;path=route.slice(0,maxSteps);destination=to;arrive=done;if(!path.length){let cb=arrive;arrive=null;if(cb)cb();}else {petEl.classList.add('walk');startMotion()}return true}
function stepWalk(ms){
 if(!path.length)return;
 const q=travel(pos,path,ms);setPos(q.x,q.y);
 if(!path.length){const cb=arrive;arrive=null;petEl.classList.remove('walk');cb?.()}
}
function activity(k,fn,dest=null){if(visiting)endVisit(true);if(busy||editing||p.studyUntil||p.sleeping){tell(p.studyUntil?'返緊學呀！':p.sleeping?'瞓緊覺呀！':'等一陣呀！');return false}busy=true;render();const f=p.layout[k],to=dest?{...dest,x:Math.max(20,Math.min(80,dest.x)),y:Math.max(45,Math.min(90,dest.y))}:{x:Math.max(20,Math.min(80,f.x)),y:Math.min(90,f.y+10)};if(!walkTo(to,()=>{fn(f)},k)){busy=false;render();tell('位置太迫，請移開傢俬');return false}return true}
function finishActivity(msg){busy=false;behavior='idle';petEl.classList.remove('study','sleep','eating','eating-right','bathing');$('bubbleFx').replaceChildren();selectedFood='';room.classList.remove('feed-face-left','feed-face-right');layout();render();save();tell(msg);roamAt=Date.now()+2400;const clear=idleDestination(p,pos);if(clear)walkTo(clear,()=>{});maybeVisit(true)}
function doFeed(id){if(!p.inventory[id])return;if(id==='medicine'&&!p.sickUntil){tell('而家唔需要食藥呀');return;}panel.close();selectedFood=id;const q=feedingSeat(p);room.classList.toggle('feed-face-right',q.facesRight);room.classList.toggle('feed-face-left',!q.facesRight);layout();
 if(!activity('table',()=>{behavior='feed';petEl.classList.add('eating');petEl.classList.toggle('eating-right',q.facesRight);setPos(q.x,q.y);render();status('食緊'+ITEMS[id].name+'…');setTimeout(()=>{let r=eat(p,id);heart();finishActivity(r.ok?(r.earned?'+1⭐':''):'而家食唔到呀')},4500)},q)){selectedFood='';room.classList.remove('feed-face-left','feed-face-right');layout()}}
function wash(){activity('bath',f=>{behavior='bath';setPos(f.x,f.y);petEl.classList.add('bathing');layout();render();status('沖泡泡浴…');let b=document.createElement('div');b.className='bathBubbles';b.style.left=(f.x-9)+'%';b.style.top=(f.y-18)+'%';b.textContent='🫧 🫧';$('bubbleFx').append(b);setTimeout(()=>{let r=care(p,'wash');setPos(f.x,Math.min(90,f.y+5));heart();finishActivity('乾乾淨淨！'+(r.earned?' +1⭐':''))},5000)})}
function sleep(){if(p.studyUntil||busy||editing)return;if(p.sleeping){p.sleeping=false;behavior='idle';petEl.classList.remove('sleep');render();save();return}activity('bed',f=>{setPos(f.x,f.y);p.sleeping=true;p.sleepStart=Date.now();petEl.classList.add('sleep');behavior='sleep';busy=false;render();save()},p.layout.bed)}
function seatAtDesk(){const f=p.layout.desk,q=studySeat(p);petEl.classList.toggle('study-left',q.facesLeft);petEl.classList.add('study');setPos(q.x,q.y);petEl.style.zIndex=Math.round(f.y)+2;layout()}
function school(){if(p.studyUntil){const before=p.stars;if(finishStudy(p)){petEl.classList.remove('study','study-left');$('bubbleFx').replaceChildren();behavior='idle';layout();render();save();if(p.stars>before){heart();tell('放學啦！+5⭐')}roamAt=Date.now()+500;maybeVisit(true)}return}if(busy||editing||p.sleeping)return;if(!canStartStudy(p)){tell('今日已返學兩次啦！聽日再返學');return}activity('desk',()=>{busy=false;if(!startStudy(p)){behavior='idle';render();tell('今日已返學兩次啦！聽日再返學');return}behavior='study';seatAtDesk();render();save()},studySeat(p))}
function editButtons(){$('stash').hidden=!(editing&&OPTIONAL_FURNITURE.includes(editSelected));$('restoreDecor').hidden=!(editing&&p.hiddenFurniture?.length)}
function toggleEdit(force){if(busy||p.studyUntil||p.sleeping)return;if(visiting)endVisit(true);editing=typeof force==='boolean'?force:!editing;editSelected='';document.querySelectorAll('.obj.selected').forEach(e=>e.classList.remove('selected'));room.classList.toggle('edit',editing);editButtons();$('decorate').textContent=editing?'✓ 完成':'🏠 佈置';if(editing){path=[];arrive=null;petEl.classList.remove('walk');status('拖移傢俬，再撳完成')}else{for(const [k,f] of Object.entries(p.layout))moveFurniture(p,k,Math.round(f.x/2)*2,Math.round(f.y/2)*2);layout();save();render();tell('佈置已保存')}}
function bindObject(el,k){
 let drag=null,skipClick=false;
 const down=(e)=>{if(!editing||drag)return;if(e.pointerType==='mouse'&&e.button!==0)return;
  e.preventDefault();e.stopPropagation();const r=room.getBoundingClientRect(),f=p.layout[k];drag={id:e.pointerId,x:e.clientX,y:e.clientY,layout:{...f},w:r.width,h:r.height,moved:false};
  skipClick=true;el.classList.add('dragging');try{el.setPointerCapture(e.pointerId)}catch{}
 };
 const move=(e)=>{if(!drag||drag.id!==e.pointerId)return;e.preventDefault();if(Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)>4)drag.moved=true;const x=drag.layout.x+(e.clientX-drag.x)/drag.w*100,y=drag.layout.y+(e.clientY-drag.y)/drag.h*100;moveFurniture(p,k,x,y);const q=p.layout[k];el.style.left=q.x+'%';el.style.top=q.y+'%';};
 const up=(e)=>{if(!drag||drag.id!==e.pointerId)return;if(drag.moved){const f=p.layout[k],result=settleFurniture(p,k,f.x,f.y,drag.layout),q=p.layout[k];el.style.left=q.x+'%';el.style.top=q.y+'%';;if(!result.ok)tell('位置太迫，請揀空位')}if(!drag.moved&&e.type==='pointerup'){editSelected=k;document.querySelectorAll('.obj.selected').forEach(o=>o.classList.remove('selected'));el.classList.add('selected');status('拖移傢俬，或撳空位');editButtons()}else{editSelected='';document.querySelectorAll('.obj.selected').forEach(o=>o.classList.remove('selected'));editButtons()}drag=null;el.classList.remove('dragging');const q=p.layout[k];el.style.zIndex=k==='window'?1:k==='rug'?2:Math.round(q.y);save();setTimeout(()=>skipClick=false,300)};
 el.addEventListener('pointerdown',down,{passive:false});
 el.addEventListener('pointermove',move,{passive:false});
 el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('lostpointercapture',up);
 el.addEventListener('click',()=>{if(editing||skipClick)return;if(k==='bed')sleep();else if(k==='bath')wash();else if(k==='table')openFood();else if(k==='desk')school()});
 el.addEventListener('keydown',e=>{if(!editing)return;const d={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[e.key];if(!d)return;e.preventDefault();const f=p.layout[k];moveFurniture(p,k,f.x+d[0],f.y+d[1]);layout();save()});
}
room.addEventListener('pointerup',e=>{if(!editing||!editSelected||e.target.closest('.obj,#pet,#roomControls'))return;const r=room.getBoundingClientRect();const old={...p.layout[editSelected]},result=settleFurniture(p,editSelected,(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100,old);if(!result.ok)tell('位置太迫，請揀空位');editSelected='';document.querySelectorAll('.obj.selected').forEach(o=>o.classList.remove('selected'));layout();save();editButtons();status('拖移傢俬，再撳完成')});$('stash').onclick=()=>{if(stashFurniture(p,editSelected)){editSelected='';layout();save();editButtons();status('拖移傢俬，再撳完成')}};$('restoreDecor').onclick=()=>openTreasure('room');$('decorate').onclick=()=>toggleEdit();petEl.onclick=()=>{if(editing||busy||p.studyUntil||p.sleeping)return;care(p,'pet');heart();tell('好鍾意你呀 ♡');render();save()};petEl.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();petEl.click()}}
function setPanel(title){$('boxMode').hidden=true;if(visiting)endVisit(true);$('panelTitle').textContent=title;tabs.replaceChildren();body.replaceChildren();if(!panel.open)panel.showModal()}
function addButton(parent,label,fn,disabled=false){let b=document.createElement('button');b.textContent=label;b.onclick=fn;b.disabled=disabled;parent.append(b);return b}
function wearSource(id){return customArt(id)||'./art/'+id+'.png'}
function itemVisual(id,shade=p.shades[id]){
 const a=ITEMS[id];
 const src=a.type==='wear'?wearSource(id):furnitureArt(id,shade)||(a.slot==='theme'?'./art/room-'+(id==='pinkroom'?'pink':'night')+'.jpg':'./art/'+id+'.png');
 return '<img src="'+src+'" alt="">';
}
function makeCard(id,mode,grid){const a=ITEMS[id],owned=p.owned.includes(id),consumable=['food','gift'].includes(a.type);const card=document.createElement('article');card.className='card';const ico=document.createElement('div');ico.className='ico';ico.innerHTML=itemVisual(id);card.append(ico);let title=document.createElement('strong');title.textContent=a.name;card.append(title);let info=document.createElement('small');info.textContent=mode==='shop'?'⭐ '+a.cost+(owned?' · 已買':''):(consumable?'剩低 '+(p.inventory[id]||0)+' 份':p.equipped.includes(id)?'使用中':'已擁有');card.append(info);const choices=options(id);
 let chosen=choices.includes(p.shades[id])?p.shades[id]:choices[0];
 if(choices.length){
  const group=document.createElement('div');group.className='swatches';
  for(const color of choices){
   const [label,hex]=palette[color];
   const b=addButton(group,'',()=>{
    chosen=color;ico.innerHTML=itemVisual(id,color);
    for(const other of group.children)other.setAttribute('aria-pressed',String(b===other));
    if(owned){p.shades[id]=color;if(p.equipped.includes(id))layout();save()}
   });
   b.style.background=hex;b.title=label;b.setAttribute('aria-label',a.name+' · '+label);
   b.setAttribute('aria-pressed',String(color===chosen));
  }
  card.append(group);
 }
 if(mode==='shop')addButton(card,owned?'已擁有':'購買',()=>{if(buy(p,id).ok){if(chosen)p.shades[id]=chosen;if(a.type==="room")restoreFurniture(p,a.slot);if(ITEMS[id].slot==='theme'&&visiting)endVisit(true);save();render();layout();tell('買咗 '+a.name+'！');openShop(category)}},!consumable&&owned||p.stars<a.cost);
else if(a.type==='food')addButton(card,'餵食',()=>doFeed(id),!p.inventory[id]||!!p.studyUntil);
else if(a.type==='gift')addButton(card,'送禮物',()=>{if(giveGift(p)){panel.close();heart();tell('多謝你嘅禮物！');render();save()}},!p.inventory[id]||!!p.studyUntil);
else addButton(card,p.equipped.includes(id)?'收起':'使用',()=>{if(a.slot==='theme'&&visiting)endVisit(true);toggleEquip(p,id);if(p.equipped.includes(id))restoreFurniture(p,a.slot);save();layout();render();if(a.type==='room'){panel.close();if(a.slot!=='theme'){toggleEdit(true)}}else{openTreasure(category)}});
grid.append(card)}
const categories=[['food','食物'],['body','衫'],['head','帽／頭飾'],['neck','頸鏈'],['room','傢俬'],['theme','房間'],['gift','禮物']];
const fits=(a,c)=>c==='room'?a.type==='room'&&a.slot!=='theme':c==='theme'?a.slot==='theme':c==='food'||c==='gift'?a.type===c:a.slot===c;
function boxSwitcher(){
 const bar=$('boxMode');
 bar.hidden=false;bar.replaceChildren();
 const label=document.createElement('span');
 label.textContent=testMode?'測試中 · 全部 '+Object.keys(ITEMS).length+' 件':'獨立測試存檔';
 bar.append(label);
 addButton(bar,testMode?'返回正式版':'試用全部 '+Object.keys(ITEMS).length+' 件',()=>{
  save();
  const url=new URL(location.href);
  if(testMode)url.searchParams.delete('test');
  else url.searchParams.set('test','all');
  url.searchParams.set('box',category);
  location.replace(url.href);
 });
}
function catalogue(mode,c){if(testMode&&mode==='treasure')refillTestBox(p);view=mode;category=c;setPanel(mode==='shop'?'🛍 商店':'🧰 寶物箱');if(mode==='treasure')boxSwitcher();tabs.className='tabs';for(const [k,v] of categories){let b=addButton(tabs,v,()=>catalogue(mode,k));b.classList.toggle('active',k===c)}const grid=document.createElement('div');grid.className='grid';if(mode==='treasure'&&c==='room')for(const k of (p.hiddenFurniture||[])){const card=document.createElement('article');card.className='card';card.innerHTML='<div class="ico">'+art(k)+'</div><strong>'+names[k]+'</strong><small>已收起 · 位置已保存</small>';addButton(card,'擺返出嚟',()=>{restoreFurniture(p,k);layout();save();panel.close();editButtons()});grid.append(card)}for(const [id,a] of Object.entries(ITEMS))if(fits(a,c)&&(mode==='shop'||(['food','gift'].includes(a.type)?p.inventory[id]>0:p.owned.includes(id))))makeCard(id,mode,grid);if(!grid.children.length){const blank=document.createElement('div');blank.className='empty';blank.textContent='仲未有嘢呀，去商店睇睇！';body.append(blank)}else body.append(grid);
 panel.scrollTop=0;
 const active=tabs.querySelector('.active');
 if(active)tabs.scrollLeft=active.offsetLeft-tabs.offsetLeft-(tabs.clientWidth-active.offsetWidth)/2;
}
function openShop(c='food'){catalogue('shop',c)}function openTreasure(c=testMode?'room':'food'){catalogue('treasure',c)}function openFood(){if(p.studyUntil||p.sleeping||busy)return;view='food';setPanel('今日食啲咩好？');const grid=document.createElement('div');grid.className='grid';for(const [id,a] of Object.entries(ITEMS))if(a.type==='food'&&p.inventory[id]>0)makeCard(id,'treasure',grid);if(!grid.children.length){body.innerHTML='<p class="empty">零食食晒啦！</p>';addButton(body,'去商店',()=>openShop('food'))}else body.append(grid)}
$('treasure').onclick=()=>openTreasure();$('close').onclick=()=>panel.close();panel.addEventListener('close',()=>{for(const t of gameTimers)clearTimeout(t);gameTimers=[];view='room';if(!busy)roamAt=Date.now()+1000;});
document.querySelector('[data-action=feed]').onclick=openFood;document.querySelector('[data-action=wash]').onclick=wash;document.querySelector('[data-action=sleep]').onclick=sleep;document.querySelector('[data-action=study]').onclick=school;document.querySelector('[data-action=shop]').onclick=()=>openShop();document.querySelector('[data-action=gift]').onclick=()=>openTreasure('gift');
$('left').onclick=()=>$('actions').scrollBy({left:-$('actions').clientWidth,behavior:'smooth'});$('right').onclick=()=>$('actions').scrollBy({left:$('actions').clientWidth,behavior:'smooth'});
function games(){if(p.studyUntil||p.sleeping||busy)return;view='games';setPanel('🎮 小遊戲');let intro=document.createElement('p');intro.textContent='撳到 8 粒星星就完成。冇限時，慢慢玩！';body.append(intro);addButton(body,'⭐ 接星星',()=>startStars()).className='primary'}
function startStars(){setPanel('⭐ 接星星');view='game';let score=0,label=document.createElement('h3');label.className='gamescore';label.textContent='0 / 8';body.append(label);const field=document.createElement('div');field.className='gamefield';body.append(field);const target=()=>{if(!panel.open||view!=='game')return;const b=addButton(field,'⭐',()=>{b.remove();score++;label.textContent=score+' / 8';if(score>=8){finishGame(p,score);save();render();field.innerHTML='<p style="text-align:center;padding:70px 10px;font-size:24px">好叻呀！<br>⭐ +1</p>';addButton(body,'返房間',()=>{panel.close();maybeVisit(true)}).className='primary'}else gameTimers.push(setTimeout(target,300+Math.random()*500))});b.className='target';b.innerHTML='<img src="./art/star.png" alt="星星">';b.style.left=(5+Math.random()*72)+'%';b.style.top=(5+Math.random()*68)+'%'};target()}
document.querySelector('[data-action=games]').onclick=games;
const friends=[['Hello Kitty','cat'],['XO','penguin'],['My Melody','bunny'],['Kuromi','kuromi'],['布甸狗','pudding'],['Keroppi','frog'],['Pochacco','dog'],['Twin Stars','twins']];
function friendArt(type){let fill={cat:'#fff',penguin:'#42465b',bunny:'#ffaccd',kuromi:'#625483',pudding:'#ffdf91',frog:'#b8df9f',dog:'#fff',twins:'#ffe0cf'}[type]||'#fff';let extra=type==='cat'?'<path d="M28 42L28 12L58 32M102 32l30-20v30" fill="#fff"/><path d="M93 24Q66 4 71 31Q65 55 93 39L115 15Q137 43 93 39Z" fill="#f16b86"/>':type==='penguin'?'<path d="M28 45L20 14L50 27L66 3L83 28L110 10L119 44" fill="#42465b"/>':type==='bunny'||type==='kuromi'?'<path d="M35 39Q16 2 36 4Q55 5 62 36M95 36Q102 4 120 2Q137 12 113 42" fill="'+fill+'"/>':type==='pudding'?'<ellipse cx="80" cy="27" rx="27" ry="10" fill="#a9806e"/>':type==='frog'?'<circle cx="50" cy="30" r="24" fill="#b8df9f"/><circle cx="111" cy="30" r="24" fill="#b8df9f"/>':type==='dog'?'<path d="M33 42Q7 33 11 75Q30 83 39 61M116 42Q144 32 147 70Q139 83 121 61" fill="#45485a"/>':'<path d="M42 40Q29 5 80 6Q126 5 119 40Z" fill="#b3d9fa"/>';return svg(extra+'<ellipse cx="80" cy="102" rx="35" ry="26" fill="'+fill+'"/><ellipse cx="80" cy="59" rx="48" ry="38" fill="'+fill+'"/><ellipse cx="62" cy="55" rx="4" ry="7" fill="'+(type==='penguin'?'#fff':'#555b7e')+'" stroke="none"/><ellipse cx="98" cy="55" rx="4" ry="7" fill="'+(type==='penguin'?'#fff':'#555b7e')+'" stroke="none"/><ellipse cx="80" cy="69" rx="7" ry="4" fill="'+(type==='penguin'?'#ffcf69':'#f1aeac')+'"/><path d="M54 93Q80 110 106 93L111 117H49Z" fill="#a8d2f4"/>','0 0 160 135')}
function visitActorPosition(actor,to){actor.el.style.left=to.x+'%';actor.el.style.top=to.y+'%';actor.el.style.zIndex=String(Math.round(to.y)+1)}
function visitActorWalk(actor,to){actor.path=roomPath(p,actor.pos,to);if(!actor.path.length&&Math.hypot(actor.pos.x-to.x,actor.pos.y-to.y)>.25)return false;actor.el.classList.remove('seated');actor.el.classList.add('walking');startMotion();return true}
function visitActorStep(actor,ms){if(actor.delayMs>0){actor.delayMs-=ms;actor.el.style.visibility='hidden';return}actor.el.style.visibility='';if(actor.path.length){actor.pos=travel(actor.pos,actor.path,ms);visitActorPosition(actor,actor.pos)}if(!actor.path.length&&actor.el.classList.contains('walking')){actor.el.classList.remove('walking');if(visitStage===1)actor.el.classList.add('seated');if(visitStage===3){actor.el.classList.add('leaving');actor.removeAt=Date.now()+230}}}
function endVisit(immediate=false){if(!visiting)return;const t=document.querySelector('.obj[data-key=table]');if(t)t.style.zIndex=String(Math.round(p.layout.table.y));if(immediate){$('visitors').replaceChildren();$('visitSnacks')?.remove();visiting=false;visitorUntil=0;visitorActors=[];visitStage=0;petEl.classList.remove('tea-time');petEl.style.zIndex=String(Math.round(pos.y)+1);petEl.classList.remove('walk');path=[];arrive=null;roamAt=Date.now()+1200;return}if(visitStage===3)return;visitStage=3;petEl.classList.remove('tea-time');petEl.style.zIndex=String(Math.round(pos.y)+1);$('visitSnacks')?.remove();for(const a of visitorActors)visitActorWalk(a,a.door);visitorUntil=Date.now()+45000}
function stepVisit(ms){if(!visiting)return;const now=Date.now();
 for(const a of visitorActors)visitActorStep(a,ms);
 if(visitStage===1&&visitorActors.every(a=>!a.path.length)&&!arrive&&!path.length){visitStage=2;visitorUntil=now+18000;petEl.classList.toggle('look-right',pos.x<p.layout.table.x);petEl.classList.add('tea-time');for(const a of visitorActors){a.el.classList.add('seated');a.el.style.zIndex=a.pos.y<p.layout.table.y?'99':'101'};petEl.style.zIndex='101';const table=document.querySelector('.obj[data-key=table]');table.style.zIndex='100';const snack=document.createElement('span');snack.id='visitSnacks';snack.className='visit-snacks';snack.innerHTML='<img src="./art/roll.png" alt=""><img src="./art/milk.png" alt=""><img src="./art/cake.png" alt="">';table.append(snack);heart()}
 if(visitStage===2&&now>=visitorUntil)endVisit();else if(visitStage===3&&(visitorActors.every(a=>a.removeAt<=now)))endVisit(true)
}
function maybeVisit(force=false){if(visitDone||visiting||busy||editing||p.studyUntil||p.sleeping||panel.open||(!force&&Date.now()<visitAt))return;if(force&&Date.now()<visitAt-30000)return;
 const list=chooseVisitors(),seats=chooseVisitPlan(p,pos,list.length);if(!seats){visitAt=Date.now()+15000;return}
 visitDone=true;visiting=true;visitStage=1;
 visitorActors=list.map(([name,type],i)=>{let el=document.createElement('div');el.className='visitor walking'+(list.length===2?' twins':'');el.dataset.type=type;el.innerHTML='<img class="standing" src="./art/friend-'+type+'.png" alt="'+name+'">'+floorPose(type);el.onclick=()=>heart();$('visitors').append(el);const actor={el,type,pos:{...seats.door},door:{...seats.door},path:[],delayMs:i*900};visitActorPosition(actor,actor.pos);visitActorWalk(actor,seats.guests[i]);return actor});
 visitorUntil=Date.now()+45000;path=[];arrive=null;walkTo(seats.pet,()=>{petEl.classList.toggle('look-right',pos.x<p.layout.table.x);petEl.classList.add('tea-time')});
}
function idle(){if(busy||editing||panel.open||p.studyUntil||p.sleeping||visiting||path.length||arrive)return;if(Date.now()<roamAt)return;roamAt=Date.now()+4800+Math.random()*4100;const to=idleDestination(p,pos);if(!to)return;walkTo(to,()=>{const q=Math.random();if(q<.2)heart();else if(q<.55){petEl.classList.add('idle-wiggle');setTimeout(()=>petEl.classList.remove('idle-wiggle'),900)}},'',3)}
if(p.studyUntil){behavior='study';seatAtDesk()}if(p.sleeping){behavior='sleep';setPos(p.layout.bed.x,p.layout.bed.y);petEl.classList.add('sleep')}
petEl.insertAdjacentHTML("beforeend",floorPose("pet"));
layout();render();save();
const requestedBox=new URLSearchParams(location.search).get('box');
if(testMode||requestedBox){
 openTreasure(categories.some(([id])=>id===requestedBox)?requestedBox:'body');
 if(requestedBox){
  const clean=new URL(location.href);clean.searchParams.delete('box');
  history.replaceState(history.state,'',clean.href);
 }
}
let lastFrame=0,framePending=false;
function startMotion(){
 if(framePending)return;
 lastFrame=performance.now();framePending=true;requestAnimationFrame(animate);
}
function animate(now){
 const ms=Math.max(0,Math.min(150,now-lastFrame));lastFrame=now;
 stepWalk(ms);stepVisit(ms);
 if(path.length||(visiting&&visitStage!==2))requestAnimationFrame(animate);
 else framePending=false;
}
setInterval(()=>{
 if(visiting&&visitStage===2&&Date.now()>=visitorUntil)endVisit();
 idle();maybeVisit();
},100);
setInterval(()=>{advance(p);render();save()},1000);
window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save();else{lastFrame=performance.now();advance(p);render();save()}})
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').then(r=>r.update()).catch(()=>{});
