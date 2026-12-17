import * as THREE from 'three';
import {getLanguage,bindCanvasLanguage} from './i18n.js';
import {buildReadingContext} from './shared/fortune-engine.js';

const tr=(zh,en)=>getLanguage()==='en'?en:zh;
const names=['月老','文昌帝君','财神爷','福德正神','寿星公','太岁星君','龙王','观音菩萨'];
const english=['Yue Lao','Wenchang','Caishen','Earth God','Longevity','Tai Sui','Dragon King','Guanyin'];
const name=i=>tr(names[i],english[i]);
const themes=[
 ['良缘','Connection','遇见懂你的人','meet someone who understands you','一句真心的问候','a sincere hello','给挂念的人发条消息','Send a note to someone you miss'],
 ['文运','Learning','理清心中的疑问','find clarity','书中偶遇的一句话','a line in a book','写下今天最想弄懂的问题','Write down a question you want to solve'],
 ['丰盈','Abundance','看见手边的机会','notice an opportunity','你已有的一项本事','a skill you already have','盘点一件能派上用场的闲置物品','Find a new use for something you own'],
 ['安居','Home','找到安稳的落脚处','find a place to rest','身边熟悉的人','people who know you','把家里最常用的角落收拾好','Tidy your favorite corner at home'],
 ['长乐','Joy','忙里也有闲情','find joy in a busy day','留给自己的片刻清闲','a quiet moment','留出一顿从容吃完的饭','Make time for an unhurried meal'],
 ['守正','Resolve','做选择时心里有底','choose with confidence','事先想好的底线','a clear boundary','答应别人之前，先看一眼日程','Check your schedule before saying yes'],
 ['顺流','Flow','在转弯处找到新路','discover a new way forward','临时改变的计划','a change of plans','给卡住的事换一种做法','Try another approach to a stalled task'],
 ['慈心','Kindness','对自己也多一分温柔','be gentle with yourself','愿意听你说话的人','a good listener','给自己和别人一次重新开始的机会','Give yourself and others a fresh start']
];
const titles=['红线同心','文星高照','三财临门','福满家门','福寿绵长','岁岁平安','风调雨顺','三重慈悲'];
const icon=i=>'/blessing-'+i+'.webp';
function reading(reels){
 const [a,b,c]=reels,unique=new Set(reels).size;
 const repeated=a===b||a===c?a:b;
 const title=unique===1?tr(titles[a],themes[a][1]+' × 3'):
   unique===2?tr(themes[repeated][0]+'双至',themes[repeated][1]+' × 2'):
   tr(reels.map(i=>themes[i][0]).join(' · '),reels.map(i=>themes[i][1]).join(' · '));
 const text=tr('愿你今天'+themes[a][2]+'。'+themes[b][4]+'，也许正好能帮上忙。'+name(c)+'提醒你，'+themes[c][6]+'。',
   'May you '+themes[a][3]+'. Help may come from '+themes[b][5]+'. '+name(c)+' suggests: '+themes[c][7]+'.');
 return {unique,title,text};
}

export function makeMachine(island,shop){
 const root=new THREE.Group();island.add(root);
 root.position.set(shop.position.x-3.55,.18,shop.position.z+.25);
 const red=0xb62c21,gold=0xffbc45,wood=0x6c291d;
 function solid(geometry,color,x,y,z,parent=root){
   const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color,flatShading:true,emissive:color,emissiveIntensity:.2}));
   mesh.position.set(x,y,z);parent.add(mesh);mesh.castShadow=true;return mesh;
 }
 const box=(color,x,y,z,w,h,d)=>solid(new THREE.BoxGeometry(w,h,d),color,x,y,z);
 box(wood,0,.15,0,2.74,.3,1.58);
 box(red,0,1.23,0,2.48,2.1,1.25);
 for(const y of [.32,.9,2.19])box(gold,0,y,0,2.6,.095,1.37);
 box(wood,0,1.55,.65,2.37,1.14,.14);
 box(gold,0,.76,.73,2.65,.12,.46);
 for(const s of [-1,1]){
   box(gold,s*1.21,1.28,.625,.08,1.9,.09);
   solid(new THREE.IcosahedronGeometry(.14,1),gold,s*1.28,2.84,.05);
   box(0x167d75,s*.69,2.69,0,1.48,.19,1.64).rotation.z=s*.18;
 }
 const plaque=document.createElement('canvas');plaque.width=512;plaque.height=134;
 const ctx=plaque.getContext('2d');ctx.fillStyle='#722317';ctx.fillRect(0,0,512,134);
 ctx.strokeStyle='#ffc352';ctx.lineWidth=7;ctx.strokeRect(6,6,500,122);
 ctx.fillStyle='#ffe59a';ctx.font='bold 88px serif';ctx.textAlign='center';ctx.fillText('天赐三福',256,100);
 function panel(texture,x,y,w,h,z){
   texture.colorSpace=THREE.SRGBColorSpace;
   const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texture,transparent:true}));
   mesh.position.set(x,y,z);root.add(mesh);
 }
 const sign=new THREE.CanvasTexture(plaque);
 bindCanvasLanguage(plaque,'Three Blessings',sign,'#722317','#ffe59a');panel(sign,0,2.48,2.25,.59,.87);
 const loader=new THREE.TextureLoader();
 for(const [i,id] of [0,2,7].entries()){
   const x=(i-1)*.75;
   box(0xffedc1,x,1.56,.735,.71,.97,.05);
   panel(loader.load(icon(id)),x,1.55,.72,.76,.77);
 }
 const lever=new THREE.Group();lever.position.set(1.43,1.15,0);root.add(lever);
 solid(new THREE.CylinderGeometry(.055,.075,1.13,10),gold,0,.57,0,lever);
 solid(new THREE.IcosahedronGeometry(.234,2),red,0,1.18,0,lever);
 solid(new THREE.IcosahedronGeometry(.103,1),gold,0,1.39,0,lever);
 return {root,lever};
}

function node(tag,cls,text){
 const el=document.createElement(tag);el.className=cls;
 if(text!==undefined)el.textContent=text;
 return el;
}
function button(label,fn){
 const b=node('button','',label);b.onclick=fn;return b;
}
async function shareCard(day,reels){
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1200;
 const ctx=canvas.getContext('2d'),{title,text}=reading(reels);
 ctx.fillStyle='#821e1a';ctx.fillRect(0,0,1080,1200);
 ctx.fillStyle='#fff2ce';ctx.fillRect(36,36,1008,1128);
 ctx.strokeStyle='#d39b48';ctx.lineWidth=5;ctx.strokeRect(55,55,970,1090);
 ctx.textAlign='center';ctx.fillStyle='#81281a';ctx.font='bold 68px serif';ctx.fillText(tr('天赐三福','Three Blessings'),540,166);
 ctx.font='36px serif';ctx.fillText(day,540,233);
 await Promise.all(reels.map(async(id,i)=>{
   const img=new Image();img.src=icon(id);await img.decode();
   ctx.drawImage(img,92+i*309,274,280,280);
   ctx.fillText(name(id),232+i*309,601,280);
 }));
 ctx.font='bold 49px serif';ctx.fillText(title,540,730,875);
 ctx.font='37px serif';let line='',y=822;
 for(const word of getLanguage()==='en'?text.split(/(?<= )/):[...text]){
   if(ctx.measureText(line+word).width>870){ctx.fillText(line,540,y);line='';y+=54;}
   line+=word;
 }
 ctx.fillText(line,540,y);
 ctx.font='30px serif';ctx.fillText(tr('易玺小岛','Yixi Island')+'  ·  yxisland.online',540,1083);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve));
 const file=new File([blob],'yixi-'+day+'.png',{type:'image/png'});
 if(navigator.canShare?.({files:[file]})){
   try{await navigator.share({files:[file]});return true;}catch(error){if(error.name==='AbortError')return;}
 }
 const link=document.createElement('a');link.download=file.name;link.href=URL.createObjectURL(file);
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}

export function blessingGame({machine,membership,read,notify}){
 const dialog=node('dialog','three-fortunes');
 dialog.setAttribute('aria-label',tr('天赐三福','Three Blessings'));dialog.dataset.noTranslate='';document.body.append(dialog);
 const effects=node('div','island-festival');effects.setAttribute('aria-hidden','true');document.body.append(effects);
 let owner,unsubscribe,sequence=0,session,phase='closed',leverTime=0,festivalTimer;
 function festival(event){
   if(!Number.isInteger(event.deity)||!themes[event.deity])return;
   const marks=['♥','✧','◉','❖','桃','✦','水','❀'];
   effects.replaceChildren();effects.dataset.deity=event.deity;
   for(let i=0;i<35;i++){
     const fleck=node('i','',marks[event.deity]);
     fleck.style.left=(i*37%100)+'%';fleck.style.animationDelay=(i%9)*-.42+'s';
     effects.append(fleck);
   }
   notify(tr(name(event.deity)+'三重赐福 · 全岛接福','Triple blessing from '+name(event.deity)+' for the island!'));
   clearTimeout(festivalTimer);festivalTimer=setTimeout(()=>effects.replaceChildren(),10000);
 }
 function close(){
   sequence++;phase='closed';session=null;dialog.close();
 }
 dialog.oncancel=e=>{e.preventDefault();close();};
 dialog.onclick=e=>{if(e.target===dialog)close();};
 function frame(){
   const paper=node('section','fortune-paper');
   const exit=button('×',close);exit.setAttribute('aria-label',tr('关闭','Close'));exit.className='fortune-exit';
   paper.append(exit,node('h2','',tr('天赐三福','Three Blessings')));
   dialog.replaceChildren(paper);if(!dialog.open)dialog.showModal();
   return paper;
 }
 function deck(paper,reels,spin){
   const rack=node('div','fortune-rack');paper.append(rack);
   const captions=tr(['天时','地利','人和'],['Timing','Place','People']);
   reels.forEach((id,i)=>{
     const col=node('div','fortune-col'),window=node('div','fortune-window'),strip=node('div','fortune-strip');
     const label=node('strong','',spin?'✦':name(id));
     const steps=spin?12+i*4:0;
     for(let j=0;j<=steps;j++){
       const img=new Image();img.alt='';img.src=icon((id+steps-j)%8);strip.append(img);
     }
     window.append(strip);col.append(node('small','',captions[i]),window,label);rack.append(col);
     if(spin){
       const animation=strip.animate([{transform:'translateY(0)'},{transform:'translateY(-'+steps*100+'%)'}],
         {duration:1350+650*i,easing:'cubic-bezier(.25,.42,.19,1)',fill:'forwards'});
       animation.onfinish=()=>{label.textContent=name(id);col.classList.add('landed');};
     }
   });
 }
 function album(){
   phase='album';const paper=frame();
   paper.append(node('p','',tr('赐福图鉴','Collection')+' · '+session.album.length+' / 120'));
   const list=node('div','fortune-book');paper.append(list);
   for(const ids of session.album){
     const row=node('details','');row.append(node('summary','',ids.map(name).join(' · ')),node('p','',reading(ids).text));list.append(row);
   }
   if(!session.album.length)list.append(node('p','',tr('第一组神明等你来遇见。','Your first encounter awaits.')));
   paper.append(button(tr('返回','Back'),()=>display(false)));
 }
 function display(spin){
   const paper=frame(),{today,day}=session;
   const ids=today?.reels??[0,2,7];
   deck(paper,ids,spin);
   const foot=node('div','fortune-foot');paper.append(foot);
   if(!today){
     phase='ready';
     const pull=button(tr('拉下如意杆','Pull the lever'),()=>open(true));pull.className='fortune-pull';
     let start;
     pull.onpointerdown=e=>{start=e.clientY;pull.setPointerCapture(e.pointerId);};
     pull.onpointermove=e=>{
       if(pull.hasPointerCapture(e.pointerId)&&e.clientY-start>32){pull.releasePointerCapture(e.pointerId);open(true);}
     };
     foot.append(node('p','',tr('每日一次 · 马来西亚时间零点更新','Once daily · Resets at midnight in Malaysia')),pull,button(tr('赐福图鉴','Collection'),album));return;
   }
   const token=sequence;
   function reveal(){
     if(token!==sequence||!dialog.open)return;
     phase='result';const {unique,title,text}=reading(ids);
     paper.dataset.match=unique;
     foot.replaceChildren(node('small','',day+' · '+tr(['','三重赐福','双重赐福','三神同贺'][unique],['','Triple blessing','Double blessing','Three guardians'][unique])),
       node('h3','',title),node('p','',text));
     if(read().profile?.birth){
       try{
         const stamp=new Date(today.at);
         const {ziwei,bazi,meihua}=buildReadingContext(read().profile,{now:stamp,castAt:stamp});
         const tips=[['先听听另一方的想法。','Hear the other side first.'],['把想法写成一步行动。','Write down one next step.'],['留一点时间再决定。','Give the decision time.'],['从手边的小事试起。','Start with a small experiment.'],['找一位伙伴商量。','Talk it over with a friend.']];
         const element=Math.floor('甲乙丙丁戊己庚辛壬癸'.indexOf(bazi.dayMaster)/2);
         const tip=tips[(element+ziwei.daily.index+meihua.movingLine+ids[1])%5];
         foot.append(node('p','fortune-study',tr('流日入'+ziwei.daily.originPalace+' · '+meihua.original.name+'卦 · ','Daily palace '+(ziwei.daily.index+1)+' · Hexagram '+meihua.original.number+' · ')+tr(...tip)));
       }catch{/* The three public blessings also work without a chart. */}
     }
     foot.append(button(tr('赐福图鉴','Collection'),album),button(tr('分享祝福卡','Share card'),async()=>{
       const member=owner;
       try{
         const shared=await shareCard(day,ids);
         if(shared&&owner===member)void membership.recordBlessingShare(day).catch(()=>{ /* Sharing already succeeded. */ });
       }catch{foot.append(node('p','',tr('生成失败，请重试。','Try creating the card again.')));}
     }));
   }
   if(spin){phase='rolling';foot.append(node('p','',tr('静候三福…','Waiting for the three blessings…')));setTimeout(reveal,2800);}
   else reveal();
 }
 async function open(draw=false){
   if(!owner||phase==='loading'||phase==='rolling')return;
   phase='loading';const token=++sequence;
   if(draw)leverTime=.75;
   const paper=frame();
   if(draw)deck(paper,[0,2,7],false);
   paper.append(node('p','',tr('请稍候…','One moment…')));
   try{
     const result=await membership.threeBlessings(draw);
     if(token!==sequence||owner!==membership.state().user?.id)return;
     session=result;display(draw&&result.fresh&&!!result.today);
   }catch{
     if(token!==sequence)return;
     phase='error';paper.append(node('p','',tr('暂时无法取回今日结果。','Could not load today’s result.')),button(tr('重新查看','Check again'),()=>open(false)));
   }
 }
 function update(dt,uid){
   if(uid!==owner){
     close();unsubscribe?.();owner=uid;effects.replaceChildren();
     unsubscribe=uid?membership.watchFestivals(event=>{if(owner===uid)festival(event);}):null;
   }
   if(leverTime>0){leverTime=Math.max(0,leverTime-dt);machine.lever.rotation.x=Math.sin(leverTime/.75*Math.PI)*1.55;}
 }
 return {open,update,state:()=>({phase,reels:phase==='result'?session.today.reels:null})};
}
