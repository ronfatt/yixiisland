import * as THREE from 'three';
import lunar from 'lunar-javascript';
import {guardianFigure} from './guardian-models.js';
import {getLanguage} from './i18n.js';
import {calculateBazi} from './shared/bazi.js';
import {localParts,meihuaAt} from './shared/fortune-engine.js';
import {createAvatar,disposeAvatar} from './avatars.js';

const tr=(zh,en)=>getLanguage()==='en'?en:zh;
const elements=['木','火','土','金','水'];
const colors=[0x60b876,0xf36b42,0xe6ab4d,0xffe9ab,0x55c9e5];
const wood=0x854630,gold=0xffc355,teal=0x147e76;
const directions=['北','东北','东','东南','南','西南','西','西北'];
const compass=['N','NE','E','SE','S','SW','W','NW'];
const objects=[['竹林','Bamboo'],['宫灯','Lantern'],['假山','Rocks'],['铜钱','Coin'],['锦鲤池','Koi pond']];
const signs=[
 ['枯木待春','Thirsty grove','引泉浇树','Water the grove','嫩叶回来了。给一件刚起步的事多一点耐心。','New leaves! Give a new project time to grow.'],
 ['赤霞不散','Crimson haze','引水降温','Cool the embers','晚霞散了。回复那条难回的消息前，先慢慢呼吸。','The haze lifts. Take a breath before a difficult reply.'],
 ['山石松动','Shifting stones','垒石补山','Stack the stones','山脚稳住了。把手边最小的一件事做完吧。','The hill is steady. Finish one small task.'],
 ['古钟失声','The silent bell','敲响古钟','Ring the bell','钟声又响了。今天试着把自己的需要说清楚。','The bell rings again. Make one need clear today.'],
 ['水雾迷踪','Mist on the water','点灯引路','Light the way','水雾散开了。先弄清一个疑问，再往前走。','The mist lifts. Resolve one uncertainty before moving on.']
];
const guardians=[
 ['月老','Yue Lao','结红线','Tie a red thread','愿有情人肯听彼此把话说完。','May those in love hear each other out.'],
 ['福德正神','Earth God','埋福种','Plant a seed','愿你脚下有根，心中有家。','May you feel rooted and at home.'],
 ['山神','Mountain Spirit','叠山石','Stack stones','愿你翻过一座山，也记得歇脚。','May you find rest on the climb.'],
 ['文昌帝君','Wenchang','蘸墨开笔','Dip the brush','愿你落笔有思，学有所获。','May your thoughts flow onto the page.'],
 ['龙王','Dragon King','唤甘霖','Call the rain','愿甘霖落在你耕耘的地方。','May rain find what you have planted.'],
 ['花神','Flower Spirit','拈花','Pick a blossom','愿你看见身边的小美好。','May small joys catch your eye.'],
 ['太阳星君','Sun Lord','迎日光','Greet the sun','愿你有勇气开一个好头。','May you find courage to begin.'],
 ['寿星公','Longevity Star','接寿桃','Receive a peach','愿你有闲吃饭，有伴散步。','May you have time to eat and company on your walks.'],
 ['风伯','Wind Lord','放纸鸢','Fly a kite','愿你借一阵顺风，走得轻松些。','May a fair wind ease your way.'],
 ['观音菩萨','Guanyin','奉莲花','Offer a lotus','愿你善待他人，也善待自己。','May kindness reach others and yourself.'],
 ['福星','Fortune Star','接福印','Receive a seal','愿你回家时，总有一盏灯亮着。','May a light welcome you home.'],
 ['太阴星君','Moon Lady','捧月光','Gather moonlight','愿你卸下白天的忙碌，今夜好眠。','May you set the day aside and rest well.']
];

const geometry={
 ball:new THREE.IcosahedronGeometry(1,1),box:new THREE.BoxGeometry(),
 disk:new THREE.CylinderGeometry(1,1,1,16),cone:new THREE.CylinderGeometry(.45,1,1,8),
 ring:new THREE.TorusGeometry(1,.085,6,36)
};
const materials=new Map();
function part(parent,type,color,x,y,z,w,h=w,d=w){
 if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,flatShading:true,emissive:color,emissiveIntensity:.16}));
 const mesh=new THREE.Mesh(geometry[type],materials.get(color));
 mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh;
}
function group(parent,x,y,z){
 const node=new THREE.Group();node.position.set(x,y,z);parent.add(node);return node;
}
function ornament(parent,type){
 if(type===0){
   for(const x of [-.32,0,.31]){
     const h=x===0?1.9:1.35;
     part(parent,'disk',0x4b9261,x,h/2,0,.06,h,.06);
     for(const s of [-1,1])part(parent,'ball',0x8abc44,x+s*.14,h-.19+s*.14,0,.28,.1,.15).rotation.z=s*.65;
   }
 }else if(type===1){
   part(parent,'disk',wood,0,.52,0,.075,1.04,.075);
   part(parent,'ball',0xff582e,0,1.25,0,.35,.47,.35);
   for(const y of [.87,1.64])part(parent,'disk',gold,0,y,0,.21,.08,.21);
 }else if(type===2){
   for(const x of [-.34,0,.34])part(parent,'ball',0x938d83,x,.32,0,.42,x===0?1.1:.6,.44);
 }else if(type===3){
   part(parent,'disk',wood,0,.15,0,.4,.3,.4);
   part(parent,'ring',gold,0,.76,0,.5);
   part(parent,'box',gold,0,.76,0,.36,.36,.1).rotation.z=.785;
 }else{
   part(parent,'disk',0xe0c797,0,.07,0,.77,.14,.66);
   part(parent,'disk',0x3fbbca,0,.15,0,.66,.04,.55);
   for(const s of [-1,1])part(parent,'ball',s>0?0xff7133:0xfff5e1,s*.24,.19,0,.1,.06,.25).rotation.y=s*.75;
 }
}
function cottage(parent){
 part(parent,'box',0xffdfae,0,.68,0,2.1,1.36,1.55);
 part(parent,'box',wood,0,.55,.79,.55,1.1,.05);
 for(const s of [-1,1]){
   part(parent,'box',0xec5035,s, .72,.78,.12,1.44,.12);
   part(parent,'box',gold,s*.65,.82,.79,.37,.46,.05);
   part(parent,'box',teal,0,1.62,s*.51,2.67,.16,1.26).rotation.x=s*.52;
 }
 part(parent,'box',gold,0,1.97,0,2.73,.12,.15);
}
const models={0:'matchmaker',1:'earth',3:'scholar',4:'dragon',7:'longevity',9:'mercy'};
function makeGuardian(parent){
 const sage=group(parent,0,.28,0);
 part(sage,'ring',gold,0,1.95,-.48,1.08);
 const robe=part(sage,'cone',teal,0,.77,0,.79,1.35,.79);
 part(sage,'disk',gold,0,.18,0,.81,.1,.81);
 part(sage,'ball',0xffc08f,0,1.92,0,.68,.68,.65);
 const crown=part(sage,'cone',gold,0,2.53,0,.58,.46,.58);
 for(const x of [-1,1]){
   part(sage,'ball',0x4a2925,x*.24,1.94,.61,.048,.074,.045);
   part(sage,'ball',0xff9180,x*.35,1.8,.54,.1,.055,.04);
   part(sage,'ball',0xffc08f,x*.51,1,.43,.17);
 }
 const beard=part(sage,'ball',0xfff5dd,0,1.42,.48,.36,.51,.24);
 const emblem=group(sage,0,2.64,0);emblem.scale.setScalar(.38);
 let visitor=null;
 function change(index){
   if(visitor){
     parent.remove(visitor.root);
     visitor.root.children.forEach(mesh=>mesh.geometry.dispose());
     visitor.arm.material.dispose();
     visitor=null;
   }
   sage.visible=!models[index];
   if(models[index]){
     visitor=guardianFigure(models[index]);
     visitor.root.position.y=.2;
     parent.add(visitor.root);
     return;
   }
   robe.material=materials.get(colors[index%5]);
   crown.scale.y=.3+.12*(index%4);beard.visible=[0,1,2,4,7,8,10].includes(index);
   emblem.clear();ornament(emblem,[1,0,2,0,4,0,3,1,2,4,3,3][index]);
 }
 function animate(time){
   if(visitor)visitor.arm.rotation.z=.063*Math.sin(time*1.8);
 }
 return {change,animate};
}
function elementFor(profile){
 if(!profile?.birth)return null;
 const stem=calculateBazi(profile).dayMaster;
 return Math.floor('甲乙丙丁戊己庚辛壬癸'.indexOf(stem)/2);
}
function mansion(profile){
 const year=Number(profile.birth.slice(0,4));
 const sum=String(year).split('').reduce((n,c)=>n+Number(c),0);
 const female=profile.gender==='女';
 const k=((female?sum+4:11-sum)%9+9)%9||9;
 const number=k===5?(female?8:2):k;
 return {number,east:[1,3,4,9].includes(number)};
}
export function createJourneys({island,player,read,save,spots,open,close,walk,ask,notify}){
 const state=()=>read().grove||{};
 function patch(fields){read().grove={...state(),...fields};save();}
 const sites={};
 function site(id,x,z,label,hint,front=2){
   const root=group(island,x,.18,z);sites[id]=root;
   spots[id]={x,z:z+front,radius:2,label,hint};
   part(root,'disk',0xeac98c,0,.04,0,1.65,.12,1.45);
   return root;
 }
 const omen=site('omen',4,17,'查看五行异象','南径 · 五行台');
 const altar=site('guardian',-6,15,'拜访时辰神明','西径 · 时辰台');
 const home=site('home',13,20,'布置风水家园','东南岸 · 私家庭院',4);
 const mirror=site('mirror',1,-18,'进入平行人生镜','北山 · 两条路',2.6);
 colors.forEach((color,i)=>{
   const a=i*Math.PI*2/5;
   part(omen,'ball',color,1.45*Math.sin(a),.2,1.45*Math.cos(a),.17);
 });
 const guardian=makeGuardian(altar);
 const starSite=site('taisui',-10,14,'拜访太岁星君','西岸 · 岁星台');
 // Leave the offering visible over the traveler's shoulder on narrow screens.
 spots.guardian.x+=1.35;
 spots.taisui.x+=1.35;
 const star=guardianFigure('general');star.root.position.y=.18;starSite.add(star.root);
 starSite.visible=false;spots.taisui.radius=0;
 const feature=group(omen,0,.12,0);feature.scale.setScalar(1.65);
 const aura=group(omen,0,.1,0);
 const halo=part(altar,'ring',gold,0,.2,0,1.4);halo.rotation.x=Math.PI/2;
 const sparkGeo=new THREE.OctahedronGeometry(.085);
 const sparks=new THREE.InstancedMesh(sparkGeo,new THREE.MeshBasicMaterial({color:0xffdf71}),32);
 sparks.visible=false;sparks.frustumCulled=false;island.add(sparks);
 // One draw call for the day's falling leaves, embers, dust, glints or rain.
 const weather=new THREE.InstancedMesh(geometry.ball,new THREE.MeshBasicMaterial({transparent:true,opacity:.72,depthWrite:false}),90);
 weather.frustumCulled=false;island.add(weather);
 const pose=new THREE.Object3D();
 function drift(){
   if(!weather.visible)return;
   const speed=[.38,-.7,.25,-.23,1.8][theme];
   const size=[[.075,.026,.045],[.043,.057,.043],[.053,.048,.044],[.04,.09,.04],[.015,.23,.015]][theme];
   pose.scale.set(...size);
   for(let i=0;i<weather.count;i++){
     const y=THREE.MathUtils.euclideanModulo(i*3.71-phase*speed,6);
     pose.position.set((i*7.13)%18-9+Math.sin(phase+i)*.63,y+.28,(i*3.29)%16-8);
     pose.rotation.set(0,phase+i,theme===4?-.18:phase+i);
     pose.updateMatrix();weather.setMatrixAt(i,pose.matrix);
   }
   weather.position.copy(player.position);weather.instanceMatrix.needsUpdate=true;
 }
 let burst=0;
 function celebrate(node){sparks.position.copy(node.position);burst=2.4;sparks.visible=true;}
 part(home,'disk',0x87bd58,0,.08,0,4.15,.13,4.15);
 const house=group(home,0,.15,0);cottage(house);
 const plots=directions.map((_,i)=>{
   const a=i*Math.PI/4;
   const plot=group(home,2.75*Math.sin(a),.17,-2.75*Math.cos(a));
   part(plot,'disk',0xeace97,0,0,0,.83,.05,.83);
   return group(plot,0,.04,0);
 });
 const flow=group(home,0,.39,0);
 for(let i=0;i<10;i++){
   const a=i*Math.PI/5;part(flow,'ball',gold,1.82*Math.sin(a),0,1.82*Math.cos(a),.073);
 }
 part(mirror,'disk',0x895435,0,.3,0,1.45,.48,1.05);
 part(mirror,'ring',gold,0,2.15,0,1.62);
 part(mirror,'disk',0x578ca9,0,2.15,0,1.59,.1,1.59).rotation.x=Math.PI/2;
 for(let i=0;i<8;i++){
   const a=i*Math.PI/4;part(mirror,'box',0xffdf85,1.35*Math.sin(a),2.15+1.35*Math.cos(a),.1,.39,.095,.1).rotation.z=-a;
 }
 const reflected=group(mirror,0,.91,.32);reflected.scale.setScalar(.84);
 const worlds=[-1,1].map((side,i)=>{
   const id=i?'pathB':'pathA';
   const node=site(id,1+side*4.6,-18,'探索镜中人生','平行人生镜');
   for(const edge of [-1,1]){
     part(node,'disk',wood,edge*1.6,.95,.42,.065,1.65,.065);
     part(node,'ball',i?0x95e8e9:0xff6331,edge*1.6,1.87,.42,.23,.36,.23);
     part(node,'disk',gold,edge*1.6,2.21,.42,.14,.08,.14);
   }
   node.visible=false;
   part(node,'disk',i?0x569cad:0xf2ad73,0,.11,0,2.1,.13,2);
   const tree=group(node,side*.95,.18,-.38);ornament(tree,i?0:1);
   const scene=group(node,-side*.65,.18,-.8);scene.scale.setScalar(.87);
   if(i)cottage(scene);else for(const x of [-1,0,1])part(scene,'cone',0xba7859,x,.45,0,.83,1.5,.83);
   return group(node,side*.41,.17,.59);
 });
 let previousData,previousAvatar,previousProfile,cycle,slot=-1,theme,phase=0;
 let options=null,selected=0,choices=[],cast;
 function renderGarden(){
   const garden=state().garden||{};
   house.rotation.y=Math.PI-(garden.facing??4)*Math.PI/4;
   plots.forEach((plot,i)=>{
     plot.clear();const type=garden.items?.[i];
     if(Number.isInteger(type)&&objects[type])ornament(plot,type);
   });

 }
 function refreshOmen(){
   feature.clear();aura.clear();
   const solved=state().restored===cycle;
   weather.visible=!solved;weather.material.color.setHex(colors[theme]);
   ornament(feature,solved?0:theme);
   if(!solved&&theme===0)feature.children.forEach(m=>m.material=materials.get(wood));
   for(let i=0;i<12;i++){
     const a=i*Math.PI/6;
     const radius=solved ? .105 : theme===4 ? .45 : .18;
     const mote=part(aura,'ball',solved?0xff91ac:colors[theme],1.35*Math.sin(a),.4+i%4*.52,1.35*Math.cos(a),radius);
     if(!solved&&theme===4){mote.scale.y=.21;}
   }
 }
 function clearPaths(){
   options=null;selected=0;choices=[];
   for(const id of ['pathA','pathB']){sites[id].visible=false;spots[id].radius=0;}
 }
 clearPaths();
 function refresh(){
   const now=new Date(),local=localParts(now);
   const next=Math.floor((local.hour+1)%24/2);
   if(next!==slot){slot=next;guardian.change(slot);}
   if(local.date!==cycle||previousProfile!==read().profile||previousData!==read()){
     cycle=local.date;previousProfile=read().profile;previousData=read();
     const noon=new Date(cycle+'T12:00:00+08:00');
     const moon=lunar.Solar.fromYmd(local.year,local.month,local.day).getLunar();
     starSite.visible=[1,15].includes(moon.getDay());
     spots.taisui.radius=starSite.visible?1.8:0;
     theme=((elementFor(previousProfile)??0)+Math.floor(+noon/86400000)+meihuaAt(noon).movingLine)%5;
     refreshOmen();renderGarden();clearPaths();
   }
   if(previousAvatar!==read().avatar||!reflected.children.length){
     previousAvatar=read().avatar;
     for(const node of [reflected,...worlds]){
       if(node.children.length)disposeAvatar(node.children[0]);
       node.clear();node.add(createAvatar(previousAvatar||{}));
     }
   }
 }
 function action(parent,label,fn){
   const b=document.createElement('button');b.type='button';b.className='member-secondary';b.textContent=label;b.onclick=fn;parent.append(b);return b;
 }
 function line(root,text){
   const p=document.createElement('p');p.textContent=text;root.append(p);return p;
 }
 function anomaly(){
   const [zh,en,act,verb,done,finish]=signs[theme];
   const root=open(tr(zh,en));
   if(state().restored===cycle){line(root,tr(done,finish));return;}
   line(root,tr('跟着光点，依次唤醒三枚灵珠。','Follow the light to awaken three pearls in order.'));
   const tray=document.createElement('div');tray.className='pearl-tray';root.append(tray);
   let step=0;
   const order=[theme%3,(theme+1)%3,(theme+2)%3];
   const beads=order.map((_,i)=>action(tray,'✦',()=>{
     if(order[step]!==i)return;
     beads[i].disabled=true;beads[i].textContent='✓';step++;
     if(step<3)beads[order[step]].classList.add('lit');
     else action(root,tr(act,verb),()=>{
       if(localParts().date!==cycle){close();refresh();return;}
       patch({restored:cycle});refreshOmen();celebrate(omen);close();notify(tr(done,finish));
     });
   }));
   beads[order[0]].classList.add('lit');
 }
 function blessing(){
   const [zh,en,act,verb,bless,wish]=guardians[slot];
   const name=tr(zh,en),hour='子丑寅卯辰巳午未申酉戌亥'.charAt(slot);
   const root=open(tr(hour+'时 · '+name,name+' · '+((slot*2+23)%24)+':00–'+(slot*2)+':59'));
   const visited=Array.isArray(state().seals)?state().seals:[];
   line(root,tr('神明印记','Guardian seals')+' · '+visited.length+' / 12');
   if(visited.length){
     const book=document.createElement('details'),title=document.createElement('summary');
     title.textContent=tr('翻看已收集的祝福','Read collected blessings');book.append(title);
     for(const id of visited){
       if(!guardians[id])continue;
       const [name,en,,,zhText,enText]=guardians[id];
       line(book,tr(name+' · '+zhText,en+' · '+enText));
     }
     root.append(book);
   }
   const stamp=cycle+'-'+slot;
   if(state().lastSeal===stamp){line(root,tr(bless,wish));return;}
   action(root,tr(act,verb),()=>{
     refresh();if(stamp!==cycle+'-'+slot){blessing();return;}
     patch({lastSeal:stamp,seals:[...new Set([...visited,slot])]});
     close();celebrate(altar);notify(tr(bless,wish));
   });
 }
 function garden(){
   const root=open(tr('风水家园','Feng shui garden'));
   const saved=state().garden||{};
   const items={...saved.items};
   let facing=saved.facing??4;
   const labels=getLanguage()==='en'?compass:directions;
   const grid=document.createElement('div');grid.className='yard-grid';root.append(grid);
   const palette=document.createElement('select');palette.setAttribute('aria-label',tr('庭院摆件','Garden ornament'));
   for(const [i,name] of objects.entries())palette.add(new Option(tr(...name),i));
   palette.add(new Option(tr('移除摆件','Remove'),-1));
   const hint=line(root,'');hint.className='sub';root.append(palette);
   const feedback=line(root,'');feedback.setAttribute('aria-live','polite');
   function draw(){
     grid.replaceChildren();
     for(const i of [7,0,1,6,-1,2,5,4,3]){
       if(i<0){
         action(grid,tr('转向','Turn')+' · '+labels[facing],()=>{facing=(facing+1)%8;draw();});continue;
       }
       const id=items[i];
       const tile=action(grid,labels[i]+'\n'+(objects[id]?tr(...objects[id]):'＋'),()=>{
         if(palette.value==='-1')delete items[i];else items[i]=Number(palette.value);
         draw();
       });
       if(objects[id])tile.style.backgroundColor='#'+colors[id].toString(16).padStart(6,'0')+'55';
     }
     hint.textContent=tr('选好摆件再点方位，点中央转动屋门。','Choose an item, then a tile. Tap the center to turn the door.');
     const profile=read().profile;
     const variety=new Set(Object.values(items)).size;
     let advice=tr('五行齐备度','Elements')+' '+variety+'/5';
     if(profile){
       const {number,east}=mansion(profile);
       const match=[0,2,3,4].includes(facing)===east;
       const element=elementFor(profile);
       advice+=tr(' · 日主属'+elements[element]+' · 命卦数'+number,' · '+['Wood','Fire','Earth','Metal','Water'][element]+' · Kua '+number);
       advice+=match?tr('，朝向相合。',' · aligned.'):tr('，试试朝'+(east?'东':'西')+'。',' · try facing '+(east?'east.':'west.'));
     }
     if(items[facing]===2)advice+=tr(' 门前有假山，挪开让出入口吧。',' Move the rocks away from the door.');
     feedback.textContent=advice;
   }
   draw();
   action(root,tr('保存庭院','Save garden'),()=>{
     patch({garden:{items,facing}});renderGarden();close();celebrate(home);
   });
   if(read().profile)action(root,tr('保存并请师父看布局','Save and ask the master'),()=>{
     const layout=Object.entries(items).map(([i,id])=>labels[i]+' '+tr(...objects[id])).join('、');
     const question=tr('我在风水家园的屋门朝','My garden door faces ')+labels[facing]+'。'+layout+
       tr('。请结合八字和八宅，给我一条调整布局的游戏建议。',' Please suggest one playful adjustment using my birth chart and Eight Mansions.');
     patch({garden:{items,facing}});renderGarden();close();ask(question);
   });
 }
 function mirrorDoor(){
   if(options){showPaths();return;}
   const root=open(tr('平行人生镜','Mirror of possibilities'));
   line(root,tr('写下正在犹豫的两种选择，走进镜中看看。','Write two choices and meet yourself on each path.'));
   const fields=[tr('例如，留在现在的工作','For example, stay in my job'),tr('例如，开自己的店','For example, open a shop')].map(label=>{
     const input=document.createElement('input');input.placeholder=label;input.maxLength=64;
     input.setAttribute('aria-label',label);root.append(input);return input;
   });
   const error=line(root,'');error.setAttribute('role','alert');
   action(root,tr('开启两条路','Open both paths'),()=>{
     const values=fields.map(el=>el.value.trim());
     if(!values.every(Boolean)||values[0]===values[1]){error.textContent=tr('请写下两个不同的选择。','Enter two different choices.');return;}
     options=values;selected=0;cast=meihuaAt(new Date());
     for(const id of ['pathA','pathB']){sites[id].visible=true;spots[id].radius=1.9;}
     showPaths();
   });
 }
 function showPaths(){
   const root=open(tr('镜中岔路','Two paths'));
   for(const [i,value] of options.entries()){
     const label=(selected&(1<<i)?'✓ ':'')+(i?'B · ':'A · ')+value;
     action(root,label,()=>{close();walk(i?'pathB':'pathA');}).dataset.noTranslate='';
   }
   action(root,tr('重新写选择','Start over'),()=>{clearPaths();mirrorDoor();});
 }
 function reflect(index){
   if(!options)return;

   const root=open(index?tr('海岸小屋','Coastal cottage'):tr('山间灯火','Mountain lights'));
   line(root,options[index]).dataset.noTranslate='';
   const image=cast;
   const gua=index?image.changed:image.original;
   line(root,tr('易玺大师 · '+gua.name+'卦','Master Yixi · Hexagram '+gua.number));
   line(root,index?tr('另一个你在海边安顿下来。半年后，你最想和谁分享这份收获？又要为它放下什么？','You settle by the sea. Six months on, who shares your joy? What did you give up?'):tr('另一个你提灯上山。想象走了三个月，是什么让你还愿意继续？哪一步最费力？','You climb by lantern light. Three months in, what keeps you going? Which step takes the most work?'));
   const forks=index?[
     ['邀请同伴','Invite a companion','有人分担，也要一起商量。你最想先说清哪条界限？','There is help, but decisions are shared. Which boundary matters most?'],
     ['独自试走','Try it solo','你掌握节奏，也要自己找答案。遇到困难时能向谁求助？','You set the pace and solve the problems. Who could help if needed?']
   ]:[
     ['先走一小步','Start small','你留住了回头的余地。哪件事可以在一周内试一次？','You can turn back. What could you test in one week?'],
     ['投入更多时间','Give it more time','灯照得更远了。你愿意从哪件事里腾出时间？','The lantern reaches farther. What would you make less time for?']
   ];
   if(choices[index]===undefined){
     forks.forEach(([zh,en],i)=>action(root,tr(zh,en),()=>{
       choices[index]=i;selected|=1<<index;
       celebrate(sites[index?'pathB':'pathA']);reflect(index);
     }));
     return;
   }
   const fork=forks[choices[index]];
   line(root,tr(fork[2],fork[3]));
   action(root,tr('走另一条路','Walk the other path'),()=>{close();walk(index?'pathA':'pathB');});
   if(selected===3){
     if(read().profile){
       line(root,tr('请教师父时，两项选择将用于生成解读并存入问事历史。','Asking the master sends both choices for a reading and saves them in your history.')).className='sub';
       action(root,tr('请师父比较两条路','Ask the master to compare'),()=>{
         const question=tr('平行人生镜中，我在这两条路之间犹豫。','My two possible paths are')+' A · '+options[0]+' ('+tr(['先走一小步','投入更多时间'][choices[0]],['start small','give it time'][choices[0]])+') / B · '+options[1]+' ('+tr(['邀请同伴','独自试走'][choices[1]],['invite a companion','try solo'][choices[1]])+')'+
           tr('。请结合八字、紫微流日和卦象，分别想象一个具体生活场景，比较机会、代价和可尝试的小步骤。',' Use my birth chart and hexagram to imagine one scene for each, with opportunities, trade-offs and a small experiment.');
         close();ask(question);
       });
     }else line(root,tr('在旅人档案补全出生资料后，可请师父对照命盘。','Add birth details to your profile for a personal reading.'));
   }
   action(root,tr('走出镜子','Leave the mirror'),()=>{clearPaths();close();walk('mirror',false);});
 }
 function yearStar(){
   const root=open(tr('太岁星君 · 流年提醒','Tai Sui · A yearly reminder'));
   const date=localParts();
   const year=lunar.Solar.fromYmd(date.year,date.month,date.day).getLunar().getYearInGanZhi();
   const advice=[
     ['给想学的本事留一点固定时间，从每周一件小练习开始。','Reserve time for a skill you want to learn. Start with one small exercise a week.'],
     ['遇到催你马上决定的事，先问清条件，再答应。','When someone asks for a quick decision, check the terms before agreeing.'],
     ['把答应过的事写下来，给休息也留一个位置。','Write down your commitments and leave room for rest.'],
     ['整理手边的旧计划，挑一件真正想做完的事。','Look over old plans and choose one you really want to finish.'],
     ['计划有变时，给自己多留一条路。','When plans shift, leave yourself a second path.']
   ];
   line(root,tr(year+'年 · ','')+tr(...advice[Math.floor('甲乙丙丁戊己庚辛壬癸'.indexOf(year[0])/2)]));
   celebrate(starSite);
 }
 const actions={taisui:yearStar,omen:anomaly,guardian:blessing,home:garden,mirror:mirrorDoor,pathA:()=>reflect(0),pathB:()=>reflect(1)};
 function interact(id){
   if(!Object.hasOwn(actions,id)||!sites[id].visible)return false;
   refresh();if(!sites[id].visible)return false;
   actions[id]();return true;
 }
 function tap(ray){
   const hit=ray.intersectObjects(Object.values(sites).filter(node=>node.visible),true)[0];
   if(!hit)return false;
   let node=hit.object;while(node.parent!==island)node=node.parent;
   const id=Object.keys(sites).find(key=>sites[key]===node);
   if(player.position.distanceTo(node.position)<5)interact(id);else walk(id);
   return true;
 }
 let checked=-1;
 function update(dt,active){
   if(!active){
     if(previousData&&previousData!==read()){
       previousData=null;clearPaths();renderGarden();weather.visible=false;
       for(const node of [reflected,...worlds]){
         if(node.children.length)disposeAvatar(node.children[0]);
         node.clear();
       }
     }
     burst=0;sparks.visible=false;return;
   }
   const minute=Math.floor(Date.now()/60000);
   if(checked!==minute||previousData!==read()||previousProfile!==read().profile||previousAvatar!==read().avatar){
     refresh();checked=minute;
   }
   phase+=dt;guardian.animate(phase);star.arm.rotation.z=.05*Math.sin(phase);drift();flow.rotation.y=phase*.7;aura.rotation.y=phase*.6;halo.scale.setScalar(1.35+.1*Math.sin(phase*2));
   reflected.rotation.y=.3*Math.sin(phase);
   if(burst>0){
     burst=Math.max(0,burst-dt);sparks.visible=burst>0;
     for(let i=0;i<sparks.count;i++){
       const a=i*2.4+burst,r=(2.5-burst)*(1+i%3*.35);
       pose.position.set(Math.sin(a)*r,.5+(2.4-burst)*(i%5+1)*.5,Math.cos(a)*r);
       pose.scale.setScalar(Math.min(1,burst*2));pose.updateMatrix();sparks.setMatrixAt(i,pose.matrix);
     }
     sparks.instanceMatrix.needsUpdate=true;
   }
 }
 return {tap,interact,update,state:()=>({slot,guardian:models[slot]||guardians[slot]?.[1],taiSui:starSite.visible,theme,restored:Boolean(cycle&&state().restored===cycle),seals:state().seals?.length||0,paths:selected,plots:Object.keys(state().garden?.items||{}).length})};
}
