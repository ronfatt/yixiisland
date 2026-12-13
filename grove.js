import * as THREE from 'three';
import {featureUsage,finishGroveJourney} from './telemetry.js';
import {wishTree} from './love-ribbons.js';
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

export function createGrove({island,player,read,save,tree,ribbons,walk,notify,root,close,camera,target,enterMap,owner,readWish}){
 const group=new THREE.Group();group.position.set(-12,0,22);island.add(group);
 function mesh(geometry,color,x,y,z){const m=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color,flatShading:true}));m.position.set(x,y,z);m.castShadow=true;group.add(m);return m;}
 const treeModel=wishTree();group.add(treeModel.root);
 const keepsake=mesh(new THREE.OctahedronGeometry(.34),0xffd260,0,0,0);island.attach(keepsake);keepsake.visible=false;
 const pets=[createBird('sparrow'),createBird('parrot'),createPet('dog'),createPet('cat',1),createBird('hornbill')];
 pets.forEach(({root},i)=>{root.visible=false;island.add(root);const bead=new THREE.Mesh(new THREE.OctahedronGeometry(.12),new THREE.MeshStandardMaterial({color:colors[i],emissive:colors[i],emissiveIntensity:.25}));bead.position.y=1;root.add(bead);});
 const state=()=>read().grove||{};
 function patch(changes){read().grove={...state(),...changes};save();}
 let tab='practice';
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
 let inspect=false,ritual=null,account=null,version=0,lastLoad=0,loaded=false;
 const controls=document.createElement('div');controls.className='branch-picker';document.body.append(controls);
 const markers=treeModel.tips.map((tip,index)=>{
   const b=document.createElement('button');b.textContent=String(index+1);controls.append(b);
   b.onclick=()=>select(index);return b;
 });
 const cancel=document.createElement('button');controls.append(cancel);cancel.className='silk-cancel';
 const carried=mesh(new THREE.BoxGeometry(.19,.42,.045),0xe73529,0,0,0);carried.visible=false;
 function reset(){
   const arm=player.getObjectByName('ribbon-shoulder');if(arm)arm.rotation.set(0,0,0);
   inspect=false;ritual=null;controls.hidden=true;carried.visible=false;document.body.classList.remove('tying-silk');
 }
 cancel.onclick=()=>{reset();target.copy(player.position);featureUsage.close('tree');};
 reset();
 async function loadWishes(){
   const stamp=++version;lastLoad=performance.now();
   try{const existing=await tree('read');if(stamp!==version)return;
     const rows=existing?await ribbons():[];
     if(stamp===version&&account===owner()){treeModel.setWishes(rows);loaded=true;}
   }catch{/* Retry while on the island. */}
 }
 function drawTree(){
   const input=document.createElement('textarea');input.maxLength=120;input.rows=2;
   input.placeholder=tr('写在红彩带上的心愿','A wish for your red ribbon');input.setAttribute('aria-label',input.placeholder);root.append(input);
   button(tr('选树枝挂红绸','Choose a branch'),()=>{
     const wish=input.value.trim();if(!wish){input.focus();return;}
     close();enterMap();featureUsage.open('tree');
     ritual={phase:'choose',id:crypto.randomUUID(),wish};target.copy(player.position);
     document.body.classList.add('tying-silk');controls.hidden=false;cancel.hidden=false;
     cancel.textContent=tr('取消','Cancel');
     markers.forEach((b,i)=>{b.hidden=false;b.onclick=()=>select(i);b.setAttribute('aria-label',tr('系上红绸 ','Tie to branch ')+(i+1));});
     toastChoose();
   });
 }
 function toastChoose(){notify(tr('轻点想系红绸的枝头','Tap a branch for your ribbon'));}
 function select(index){
   if(ritual?.phase!=='choose')return;
   const tip=treeModel.tips[index];
   Object.assign(ritual,{index,phase:'walk',elapsed:0});
   target.set(group.position.x+tip.x-.45,.2,group.position.z+tip.z+.25);
   ritual.destination=target.clone();markers.forEach(b=>b.hidden=true);
 }
 async function finish(r){
   r.phase='save';cancel.hidden=true;++version;
   try{
     await tree('plant');if(ritual!==r||owner()!==account)return;
     const rows=await ribbons(r.id,r.wish,r.index);if(ritual!==r||owner()!==account)return;
     treeModel.setWishes(rows);loaded=true;featureUsage.complete('tree');featureUsage.close('tree');
     reset();inspect=true;target.set(group.position.x+(r.index<2?-3:3),.2,group.position.z+2.8);
     notify(tr('心愿已系在枝头，点红绸可重读','Wish tied. Tap the ribbon to read it.'));
   }catch{if(ritual!==r)return;r.phase='retry';cancel.hidden=false;
     const b=markers[r.index];b.hidden=false;b.onclick=()=>{b.hidden=true;b.onclick=()=>select(r.index);finish(r);};
     notify(tr('未能保存，点枝头重试','Could not save. Tap the branch to retry.'));
   }
 }
 const projected=new THREE.Vector3();
 function frame(){
   const focus=group.getWorldPosition(projected);
   focus.y+=1.95;focus.z+=.8;
   camera.position.copy(focus).add(new THREE.Vector3(.25,1.1,innerWidth/innerHeight<.75?11.5:8.6));
   camera.lookAt(focus);camera.updateMatrixWorld();
   markers.forEach((b,i)=>{
     if(b.hidden)return;
     const p=treeModel.root.localToWorld(treeModel.tips[i].clone()).project(camera);
     b.style.left=(p.x+1)*50+'%';b.style.top=(1-p.y)*50+'%';
   });
 }
 function animateSilk(dt,active){
   const uid=owner();
   if(uid!==account){reset();account=uid;++version;loaded=false;treeModel.setWishes([]);if(uid)loadWishes();}
   if(!active)return;
   if(uid&&!loaded&&!ritual&&performance.now()-lastLoad>15000)loadWishes();
   const r=ritual;if(!r){if(inspect&&player.position.distanceTo(group.position)<5)frame();else inspect=false;return;}
   if(r.phase==='walk'){
     target.copy(r.destination);
     if(player.position.distanceTo(target)<.14){r.phase='tie';player.rotation.y=Math.PI;}
   }
   if(r.phase!=='walk'||player.position.distanceTo(target)<5)frame();
   const arm=player.getObjectByName('ribbon-shoulder'),hand=player.getObjectByName('ribbon-hand');
   if(r.phase==='tie'){
     r.elapsed+=dt;const lift=Math.min(1,r.elapsed/.85);
     if(arm){arm.rotation.x=-2.57*lift;arm.rotation.z=.09*Math.sin(r.elapsed*13)*lift;}
     if(r.elapsed>=1.9)finish(r);
   }
   carried.visible=!!hand&&['walk','tie','save','retry'].includes(r.phase);
   if(carried.visible){hand.getWorldPosition(projected);carried.position.copy(group.worldToLocal(projected));carried.position.y-=.17;}
 }
 function tap(ray){
   if(ritual)return true;
   const rows=owner()&&owner()===account?treeModel.pick(ray):[];
   if(!rows.length){inspect=false;return false;}
   readWish();root.replaceChildren();
   const title=document.createElement('h2');title.textContent=tr('红绸上的心愿','A ribbon wish');
   const text=document.createElement('p');text.dataset.noTranslate='';text.textContent=rows[0].wish;root.append(title,text);
   if(rows.length>1){
     let selected=0;
     button(tr('查看重叠的红绸','Read overlapping ribbons'),()=>{
       selected=(selected+1)%rows.length;text.textContent=rows[selected].wish;
     });
   }
   return true;
 }
 let previous=null;
 function update(dt,active,near){
 animateSilk(dt,active);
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
 return {open,update,tap,releaseView:()=>{inspect=false;},busy:()=>Boolean(ritual)};
}
