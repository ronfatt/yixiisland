import * as THREE from 'three';
import {featureUsage,finishGroveJourney} from './telemetry.js';
import {ribbonPortrait,wishTree} from './love-ribbons.js';
import lunar from 'lunar-javascript';
import {createBird,createPet} from './animal-models.js';
import {getLanguage} from './i18n.js';

const names=['青木雀','丹火鹦','黄土犬','白金猫','玄水犀鸟'];
const english=['Jade Sparrow','Ember Parrot','Amber Hound','Silver Cat','River Hornbill'];
const colors=[0x58b77c,0xef6653,0xe3ae50,0xf2e7be,0x4696c5];
const terms='立春 雨水 惊蛰 春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至 小寒 大寒'.split(' ');
const termNames='Spring Begins|Rain Water|Insects Awaken|Spring Equinox|Clear and Bright|Grain Rain|Summer Begins|Grain Buds|Grain in Ear|Summer Solstice|Minor Heat|Major Heat|Autumn Begins|End of Heat|White Dew|Autumn Equinox|Cold Dew|Frost Descends|Winter Begins|Minor Snow|Major Snow|Winter Solstice|Minor Cold|Major Cold'.split('|');
const tr=(zh,en)=>getLanguage()==='en'?en:zh;
const localDay=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kuala_Lumpur'}).format(new Date());
const routes=['pond','tower','tara'];
const places={pond:['许愿池','Wishing Pond'],tower:['天运塔','Fortune Pagoda'],tara:['绿度母亭','Tara Pavilion']};
const place=id=>tr(...places[id]);

export function createGrove({island,player,read,save,tree,ribbons,walk,notify,root,close}){
 const group=new THREE.Group();group.position.set(-12,0,22);island.add(group);
 function mesh(geometry,color,x,y,z){const m=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color,flatShading:true}));m.position.set(x,y,z);m.castShadow=true;group.add(m);return m;}
 const treeModel=wishTree();group.add(treeModel.root);
 const keepsake=mesh(new THREE.OctahedronGeometry(.34),0xffd260,0,0,0);island.attach(keepsake);keepsake.visible=false;
 const pets=[createBird('sparrow'),createBird('parrot'),createPet('dog'),createPet('cat',1),createBird('hornbill')];
 pets.forEach(({root},i)=>{root.visible=false;island.add(root);const bead=new THREE.Mesh(new THREE.OctahedronGeometry(.12),new THREE.MeshStandardMaterial({color:colors[i],emissive:colors[i],emissiveIntensity:.25}));bead.position.y=1;root.add(bead);});
 const state=()=>read().grove||{};
 function patch(changes){read().grove={...state(),...changes};save();}
 let tab='practice',pending=false;
 function button(label,fn){const b=document.createElement('button');b.className='member-secondary';b.textContent=label;b.onclick=fn;root.append(b);return b;}
 function paragraph(value){const p=document.createElement('p');p.className='sub';p.textContent=value;root.append(p);}
 function navigate(id){close();walk(id);}
 function currentTerm(day){const [y,m,d]=day.split('-').map(Number);return lunar.Solar.fromYmd(y,m,d).getLunar().getPrevJieQi(true);}
 function open(page='practice'){
 featureUsage.open(page);tab=page;root.replaceChildren();const heading=document.createElement('h2');heading.textContent=tr('南岸缘林','South Shore Grove');root.append(heading);
 const nav=document.createElement('nav');nav.className='grove-tabs';root.append(nav);
 for(const [id,zh,en] of [['practice','修行','Practice'],['tree','姻缘树','Love Tree'],['season','奇遇','Season'],['pet','灵宠','Pet']]){
 const b=document.createElement('button');b.textContent=tr(zh,en);b.setAttribute('aria-pressed',String(tab===id));b.onclick=()=>open(id);nav.append(b);}
 const day=localDay(),s=state();
 if(tab==='practice'){
 const quest=s.quest?.day===day?s.quest:null;
 const hex=read().readings?.[day];const collected=quest?.collected||[];
 if(collected.length===3){paragraph(tr('三枚修行印已集齐，明天再来。','Three seals collected. Come back tomorrow.'));return;}
 const start=(hex?.moving??Math.floor(Date.parse(day)/86400000))%3;
 const id=quest?.id||routes.map((_,i)=>routes[(start+i)%3]).find(route=>!collected.includes(route));
 paragraph(tr('今日修行印 '+collected.length+' / 3','Practice seals '+collected.length+' / 3'));
 const words={pond:['到池边看一圈涟漪，等它慢慢散去。','Watch one ripple fade beside the pond.'],tower:['走到塔下，抬头数一数飞檐。','Stand beneath the pagoda and count its eaves.'],tara:['到亭前停一停，把一句祝福送给挂念的人。','Pause at the pavilion and think of someone you wish well.']};
 paragraph((hex?tr('今日'+hex.name+'卦 · ','Today’s reading · '):'')+tr(...words[id]));
 
 button(tr('出发 · ','Walk to ')+place(id),()=>{patch({quest:{day,id,collected}});navigate(id);});
 }else if(tab==='season'){
 const term=currentTerm(day),i=Math.max(0,terms.indexOf(term.getName())),key=term.getSolar().toYmd(),id=routes[i%3];
 const motif=[['花信','a blossom'],['鸣蝉','a cicada'],['金叶','a golden leaf'],['霜花','a frost flower']][Math.floor(i/6)];
 paragraph(tr(terms[i]+' · '+motif[0],termNames[i]+' · '+motif[1]));
 if(s.stamps?.[key])paragraph(tr('节气印已收入手帐','Season seal collected'));
 else button(tr('到'+place(id)+'寻'+motif[0],'Find '+motif[1]+' at '+place(id)),()=>{patch({outing:{key,id}});navigate(id);});
 paragraph(tr('已收藏节气印 '+Object.keys(s.stamps||{}).length,'Season seals collected · '+Object.keys(s.stamps||{}).length));
 }else if(tab==='pet'){
 const choice=document.createElement('select');choice.setAttribute('aria-label',tr('选择灵宠','Choose a companion'));names.forEach((name,i)=>choice.add(new Option(tr(name,english[i]),i)));choice.value=s.pet??0;root.append(choice);
 button(tr('结伴游岛','Explore together'),()=>{patch({pet:Number(choice.value)});featureUsage.complete('pet');close();notify(tr('灵宠跟上来啦','Your companion is following you'));});
 }else drawTree();
 }
 async function drawTree(action='read',code=null){
 const marker=document.createElement('div');root.append(marker);

 if(action!=='read'&&pending)return;
 if(action!=='read')pending=true;
 try{const t=await tree(action,code);if(!marker.isConnected)return;
 treeModel.root.scale.setScalar(t?1+Math.min(t.growth,12)*.024:1);
 if(!t){button(tr('种下姻缘树','Plant a love tree'),()=>{openBusy('plant');});
 const field=document.createElement('input');field.placeholder=tr('朋友的邀请码','Friend’s invitation code');root.append(field);
 button(tr('加入朋友的树','Join a friend’s tree'),()=>{const value=field.value.trim();if(/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(value))openBusy('join',value);else notify(tr('请检查邀请码','Check the invitation code'));});return;}
 paragraph(tr(['初生嫩芽','枝叶渐茂','缘树开花'][Math.min(2,Math.floor(t.growth/3))]+' · '+t.growth+' 滴水',['Seedling','Leafy sapling','Blooming tree'][Math.min(2,Math.floor(t.growth/3))]+' · '+t.growth+' drops'));
 paragraph(tr(t.people===2?'两位旅人共同照料':'邀请一位朋友一起照料',t.people===2?'Two travelers tend this tree':'Invite one friend to tend this tree'));
 if(t.people===1){const code=document.createElement('input');code.readOnly=true;code.value=t.code;code.setAttribute('aria-label',tr('邀请码','Invitation code'));code.onclick=()=>code.select();root.append(code);}
 if(t.watered)paragraph(tr('今天已浇水','Watered today'));else button(tr('浇一滴水','Water the tree'),()=>openBusy('water'));
 await mountWishes(marker);
 }catch{if(marker.isConnected){paragraph(tr('未能取回姻缘树，请检查邀请码或稍后再试。','Could not reach the tree. Check the invitation or try again.'));button(tr('重新查看','Reload'),()=>open('tree'));}}finally{if(action!=='read')pending=false;}
 }
 async function mountWishes(marker){
   let wishes=await ribbons();
   if(!marker.isConnected)return;
   const art=document.createElement('div');root.append(art);
   const input=document.createElement('input');
   input.maxLength=120;input.placeholder=tr('写在红彩带上的心愿','A wish for your red ribbon');
   input.setAttribute('aria-label',input.placeholder);root.append(input);
   let requestId,previousWish;
   let selecting=false,busy=false,showBranches;
   const help=document.createElement('p');help.className='sub';help.setAttribute('role','status');root.append(help);
   const send=button(tr('选树枝挂红绸','Choose a branch'),()=>{
     if(!input.value.trim()){input.focus();return;}
     input.blur();selecting=true;showBranches(true);handle.hidden=false;
     help.textContent=tr('把红绸拖到枝头，也可以轻点枝头。','Drag the ribbon to a branch, or tap a branch.');
     art.scrollIntoView({block:'nearest'});
   });
   // After choosing a branch, the silk handle can be dragged onto any lit knot.
   const handle=document.createElement('button');handle.type='button';
   handle.className='silk-handle';handle.hidden=true;handle.textContent=tr('拖动红绸','Drag ribbon');
   root.insertBefore(handle,help);
   let drag=null;
   handle.onpointerdown=e=>{
     drag={x:e.clientX,y:e.clientY};handle.setPointerCapture(e.pointerId);
   };
   handle.onpointermove=e=>{
     if(drag)handle.style.transform='translate('+ (e.clientX-drag.x)+'px,'+(e.clientY-drag.y)+'px)';
   };
   function drop(e){
     if(!drag)return;
     drag=null;handle.style.transform='';
     if(e.type==='pointercancel')return;
     const knots=[...art.querySelectorAll('button')];
     const index=knots.findIndex(b=>{const r=b.getBoundingClientRect();return e.clientX>=r.left-5&&e.clientX<=r.right+5&&e.clientY>=r.top-5&&e.clientY<=r.bottom+5;});
     if(index>=0)tie(index);
   }
   handle.onpointerup=drop;handle.onpointercancel=drop;
   async function tie(branch){
     if(!selecting||busy)return;
     const wish=input.value.trim();
     if(!wish){input.focus();return;}
     if(previousWish!==wish){requestId=crypto.randomUUID();previousWish=wish;}
     busy=true;send.disabled=true;input.disabled=true;showBranches(false);
     try{
       wishes=await ribbons(requestId,wish,branch);
       if(!marker.isConnected)return;
       handle.hidden=true;selecting=false;previousWish=null;input.value='';
       featureUsage.complete('tree');render();
       help.textContent=tr('心愿已系在枝头','Your wish is tied to the branch');
     }catch{showBranches(true);help.textContent=tr('红绸还没系好，请再点一次枝头。','Tap the branch to try again.');}
     finally{busy=false;input.disabled=false;send.disabled=false;}
   }
   const history=document.createElement('details');
   const title=document.createElement('summary');title.textContent=tr('树上的心愿','Wishes on the tree');
   history.append(title);const list=document.createElement('div');history.append(list);root.append(history);
   function render(){
     treeModel.setWishes(wishes);
     showBranches=ribbonPortrait(art,wishes,tie,tr('系上红绸','Tie to branch'));
     list.replaceChildren();
     for(const wish of wishes){const p=document.createElement('p');p.dataset.noTranslate='';p.textContent=wish.wish;list.append(p);}
   }
   render(false);
 }
 async function openBusy(action,code){
 if(pending)return;
 pending=true;
 const controls=[...root.querySelectorAll('button,input')];
 controls.forEach(control=>control.disabled=true);
 try{await tree(action,code);featureUsage.complete('tree');if(controls[0]?.isConnected)open('tree');}
 catch{if(controls[0]?.isConnected)notify(tr('请检查邀请码，或稍后再试。','Check the invitation or try again.'));}
 finally{pending=false;controls.forEach(control=>control.disabled=false);}
 }
 let previous=null;
 function update(dt,active,near){
 const s=state();const pet=active?pets[s.pet]:null;
 treeModel.wind(performance.now()/1000);
 if(previous!==pet){if(previous)previous.root.visible=false;if(pet){pet.root.visible=true;pet.root.position.copy(player.position);}previous=pet;}
 if(pet){const pos=pet.root.position,dx=player.position.x-pos.x,dz=player.position.z-pos.z,dist=Math.hypot(dx,dz);if(dist>1){const step=Math.min(dist-1,dt*4.7);pos.x+=dx/dist*step;pos.z+=dz/dist*step;pet.root.rotation.y=Math.atan2(dx,dz);}pos.y=player.position.y+(pet.wings ? .6 : 0)+Math.sin(performance.now()/200)*.04;}
 keepsake.visible=Boolean(active&&s.outing);
 if(keepsake.visible){const pos={pond:[-11,10],tower:[11,-5.6],tara:[-12,-4.1]}[s.outing.id];if(pos){keepsake.position.set(pos[0],1.15+Math.sin(performance.now()/420)*.12,pos[1]);keepsake.rotation.y+=dt;}}
 if(!active||!near)return;
 if(s.quest?.id===near&&!s.quest.done&&s.quest.day===localDay()){patch({quest:{day:s.quest.day,id:null,collected:[...(s.quest.collected||[]),near]}});if(state().quest.collected.length===3)finishGroveJourney('practice');notify(tr('今日修行完成 · 收下修行印','Daily practice complete · seal collected'));}
 if(s.outing?.id===near){const term=currentTerm(localDay()).getSolar().toYmd();if(term===s.outing.key){patch({outing:null,stamps:{...s.stamps,[term]:true}});finishGroveJourney('season');notify(tr('发现节气信物 · 已收下','Season keepsake discovered'));}else patch({outing:null});}
 }
 return {open,update};
}
