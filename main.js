import {makeMachine,blessingGame} from './three-blessings.js';
import {createJourneys} from './island-journeys.js';
import {createCaishen,wealthSlip,wealthDay} from './caishen.js';
import {createGrove} from './grove.js';
import {trackGameEvent,featureUsage} from './telemetry.js';
import {initLanguageUI,setLanguage,getLanguage,bindCanvasLanguage,localText} from './i18n.js';
import {createWildlife} from './wildlife.js';
import {createKoiPond} from './koi.js';
import {buildPagoda} from './pagoda.js';
import {createDayNight} from './day-night.js';
import {setupInstall} from './install-app.js';
import {createRoamingNPCs} from './roaming-npcs.js';
import {mountQuestionHistory} from './history-view.js';
import {createMembership} from './membership.js';
import {calculateBazi} from './shared/bazi.js';
import {chartHTML} from './chart-view.js';
import {attachAIReading} from './reading-view.js';
import {createMasterModel} from './poly-models.js';
import {createBackgroundMusic} from './background-music.js';
import {createMasterChat} from './master-chat.js';
import {buildTaraPavilion,TARA,taraBlessingHTML} from './tara.js';
import {buildShrine,SHRINE} from './shrine.js';
import {ZODIACS,buildZodiacGarden,zodiacHTML} from './zodiac.js';
import {WORLD,PALETTE} from './world-config.js';
import {createAvatar,disposeAvatar} from './avatars.js';
import {mountCreator} from './creator.js';
import * as THREE from 'three';
import { astro } from 'iztro';
import lunar from 'lunar-javascript';
const $=s=>document.querySelector(s);const setGameText=(selector,text)=>{const el=$(selector),value=localText(text)??text;if(el.textContent!==value)el.textContent=value;}; const day=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kuala_Lumpur'}).format(new Date());
let data={},panel='',result;let membership;const persist=()=>membership.save(data);
$('#date').innerHTML=`${day.replaceAll('-',' . ')}<small>小岛初晴 · 适合与自己相逢</small>`;
const scene=new THREE.Scene();scene.background=new THREE.Color(PALETTE.sky);scene.fog=new THREE.Fog(PALETTE.sky,100,220);
const renderer=new THREE.WebGLRenderer({canvas:$('#world'),antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.setClearColor(PALETTE.sky);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const camera=new THREE.PerspectiveCamera(35,innerWidth/innerHeight,.1,300);camera.position.set(49,49,64);camera.lookAt(-5,0,0);
const hemisphere=new THREE.HemisphereLight('#fff5e4','#649464',1.9);scene.add(hemisphere);const light=new THREE.DirectionalLight('#fff0d1',2.6);light.position.set(-18,36,16);light.castShadow=true;light.shadow.mapSize.set(2048,2048);Object.assign(light.shadow.camera,{left:-36,right:36,top:36,bottom:-36});light.shadow.bias=-.001;light.shadow.normalBias=.02;scene.add(light);
const island=new THREE.Group();island.position.x=5;scene.add(island);
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:1,flatShading:true});const M={grass:mat(PALETTE.grass),wood:mat('#805238'),red:mat(PALETTE.red),roof:mat(PALETTE.roof),sand:mat(PALETTE.sand),cream:mat('#fff1ce'),stone:mat('#d5c9af')};
function mesh(geo,m,x,y,z,parent=island){const o=new THREE.Mesh(geo,typeof m==='string'?mat(m):m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
const box=(w,h,d,m,x,y,z,p)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
const sphere=(r,m,x,y,z,p,s=1)=>{const o=mesh(new THREE.IcosahedronGeometry(r,2),m,x,y,z,p);o.scale.y=s;return o};
const cyl=(rt,rb,h,m,x,y,z,p)=>mesh(new THREE.CylinderGeometry(rt,rb,h,12),m,x,y,z,p);
mesh(new THREE.CylinderGeometry(WORLD.radius,WORLD.radius-1.5,1.4,64),M.sand,0,-.8,0);mesh(new THREE.CylinderGeometry(WORLD.radius-.8,WORLD.radius,.3,64),M.grass,0,0,0);const shore=cyl(WORLD.radius+2,WORLD.radius+2.5,.04,PALETTE.shallows,0,-1.59,0);shore.castShadow=false;
const water=mesh(new THREE.PlaneGeometry(240,240), PALETTE.ocean,0,-1.65,0,scene);water.rotation.x=-Math.PI/2;
// Curving sandy path, individual irregular stepping stones.
for(let i=0;i<22;i++){const z=11-i*.76,x=Math.sin(i*.31)*1.6;const p=cyl(1.65,1.65,.035,M.sand,x,.18,z);p.scale.x=1.12;if(i%2===0){const st=cyl(.43,.48,.09,M.cream,x+.15,.25,z);st.scale.z=.72;st.rotation.y=i;}}
const {temple,gate,signCanvas}=buildShrine(island);
function lantern(x,z){cyl(.055,.07,2.5,M.wood,x,1.4,z);cyl(.42,.42,.12,'#d6a14b',x,2.6,z);sphere(.45,'#ffc338',x,2.98,z,undefined,1.15);cyl(.17,.21,.15,'#f6d878',x,3.49,z);cyl(.035,.035,.25,'#d2a04e',x,3.66,z)}for(const z of [1,6,11.5])for(const x of [-2.3,2.8])lantern(x,z);
let seed=12;function rand(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646}const foliage=PALETTE.foliage;function tree(x,z,i){const h=1.7+rand()*.9;cyl(.17,.29,h,M.wood,x,h/2+.1,z);const m=mat(foliage[i%5]);sphere(1.16,m,x,h+.9,z,undefined,1.35);sphere(.78,m,x-.5,h+.35,z+.2);sphere(.81,m,x+.5,h+.45,z-.1);}
for(let i=0;i<64;i++){const a=i*2.399,r=WORLD.walkRadius-4+rand()*3,x=Math.cos(a)*r,z=Math.sin(a)*r;if(WORLD.futureZones.some(p=>Math.hypot(x-p.x,z-p.z)<p.radius+1)||Math.hypot(x-WORLD.zodiac.x,z-WORLD.zodiac.z)<9.2||Math.hypot(x-WORLD.tara.x,z-WORLD.tara.z)<7.6)continue;tree(x,z,i)}
for(const [x,z,i] of [[10,-13,2],[-16,3,4],[17,-2,1],[-2,18,4],[-18,-5,1]])tree(x,z,i);
// Wishing pond and the offering shop on its west bank.
const pond=cyl(2.2,2.3,.08,PALETTE.shallows,WORLD.pond.x,.22,WORLD.pond.z);pond.scale.z=.72;for(let i=0;i<12;i++){const a=i*Math.PI/6;sphere(.28,M.stone,WORLD.pond.x+2.2*Math.cos(a),.25,WORLD.pond.z+1.65*Math.sin(a),undefined,.55)}for(let i=0;i<4;i++){const o=cyl(.3,.3,.03,'#7fa17a',WORLD.pond.x+Math.sin(i*3)*1.3,.29,WORLD.pond.z+Math.cos(i*4));}
const stall=new THREE.Group();stall.position.set(WORLD.pond.x-5,0,WORLD.pond.z+2.5);island.add(stall);for(const x of [-1,1])for(const z of [-.7,.7])box(.1,2.8,.1,M.wood,x,1.5,z,stall);box(2.2,1,.95,M.wood,0,.65,0,stall);for(let i=0;i<5;i++){const aw=box(.49,.1,2.2,i%2?'#fff1cc':'#1bafa6',-1+i*.5,2.8,0,stall);aw.rotation.x=.18;}box(2.3,.15,1.1,'#c9a06a',0,1.2,0,stall);
// A hanging wooden sign and two offerings on the counter.
const shopSign=document.createElement('canvas');shopSign.width=512;shopSign.height=144;
const signInk=shopSign.getContext('2d');signInk.fillStyle='#69452f';signInk.fillRect(0,0,512,144);
signInk.strokeStyle='#eac58b';signInk.lineWidth=4;signInk.strokeRect(8,8,496,128);
signInk.fillStyle='#ffe6ae';signInk.font='bold 78px serif';signInk.textAlign='center';signInk.textBaseline='middle';signInk.fillText('结缘品小铺',256,76);
const shopTexture=new THREE.CanvasTexture(shopSign);shopTexture.colorSpace=THREE.SRGBColorSpace;
bindCanvasLanguage(shopSign,'Blessing Shop',shopTexture,'#69452f','#ffe6ae');
for(const x of [-.74,.74])cyl(.025,.025,.29,'#a88056',x,2.5,1.05,stall);
box(2.12,.58,.1,M.wood,0,2.25,1.05,stall);
mesh(new THREE.PlaneGeometry(2.1,.56),new THREE.MeshBasicMaterial({map:shopTexture}),0,2.25,1.107,stall);
for(const x of [-.77,-.49]){
 cyl(.115,.08,.09,'#a66948',x,1.32,.29,stall);
 sphere(.057,'#ffbc42',x,1.416,.29,stall,1.55);
}
box(.41,.06,.25,'#b75539',.65,1.31,.3,stall);
box(.32,.025,.17,'#f7dcaa',.65,1.35,.3,stall);
function character(x,z,coat='#6a9391',fox=false){const g=new THREE.Group();g.position.set(x,.2,z);island.add(g);sphere(.5,coat,0,.62,0,g,1.1);cyl(.48,.61,.65,coat,0,.45,0,g);sphere(.63,fox?'#d99250':'#deb28c',0,1.5,0,g);if(!fox){sphere(.65,'#5d4635',0,1.66,-.16,g,.8);sphere(.28,'#5d4635',-.43,1.85,-.08,g);sphere(.28,'#5d4635',.43,1.85,-.08,g);}else for(const ex of [-.43,.43]){const e=mesh(new THREE.ConeGeometry(.23,.55,4),'#bb733b',ex,2.05,0,g);e.rotation.z=ex>0?-.2:.2}for(const ex of [-.23,.23]){sphere(.065,'#3e352e',ex,1.55,.58,g);sphere(.1,'#e5a090',ex*1.5,1.39,.5,g, .5);sphere(.15,'#68503d',ex,.14,.16,g,.65)}sphere(.07,'#714834',0,1.37,.61,g,.6);sphere(.14,coat,-.54,.72,0,g,1.5);sphere(.14,coat,.54,.72,0,g,1.5);return g}
const player=character(.6,14.2,'#688f9e');const fox=character(0,-.25,'#bd6548',true);stall.add(fox);character(-2,-.4,'#dad1b2',true);
for(let i=0;i<240;i++){let x=(rand()-.5)*WORLD.walkRadius*2,z=(rand()-.5)*WORLD.walkRadius*2;if(x*x+z*z>WORLD.walkRadius**2||Math.abs(x)<2.4||Math.hypot(x-WORLD.zodiac.x,z-WORLD.zodiac.z)<6.5||Math.hypot(x-WORLD.tara.x,z-WORLD.tara.z)<6)continue;const flower=rand()>.4;if(flower){cyl(.018,.018,.22,'#759361',x,.3,z);sphere(.08,['#ffca39','#ef6b9c','#b784de'][i%3],x,.46,z)}else box(.025,.16,.025,'#55aa42',x,.24,z)}
let target=new THREE.Vector3(player.position.x,.2,player.position.z),clock=0;const keys={};onkeydown=e=>{if(document.querySelector('.three-fortunes[open]'))return;if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;keys[e.key.toLowerCase()]=true;if(e.key==='f')document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()};onkeyup=e=>keys[e.key.toLowerCase()]=false;
const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
function update(dt){clock+=dt;if(!$('#modal').hidden)return;const x=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),z=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);if(x||z)target.copy(player.position).add(new THREE.Vector3(x*dt*4,0,z*dt*4));if(target.length()>WORLD.walkRadius)target.clampLength(0,WORLD.walkRadius);const delta=target.clone().sub(player.position);if(delta.length()>.07){player.position.addScaledVector(delta.normalize(),Math.min(dt*3,player.position.distanceTo(target)));player.rotation.y=Math.atan2(delta.x,delta.z);player.position.y=.2+Math.sin(clock*12)*.06;}else player.position.y=.2;fox.rotation.y=Math.sin(clock*.7)*.16;}
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;if(!document.body.classList.contains('playing')&&innerWidth<850){camera.position.set(50,65,88);camera.lookAt(0,0,1);camera.fov=42}else if(!document.body.classList.contains('playing')){camera.position.set(49,49,64);camera.lookAt(-5,0,0)}camera.updateProjectionMatrix()}onresize=resize;resize();let last=0;renderer.setAnimationLoop(t=>{update(Math.min((t-last)/1000,.05));last=t;renderer.render(scene,camera)});window.advanceTime=ms=>{update(ms/1000);renderer.render(scene,camera)};
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const trigrams=[{n:'乾',b:7,e:'金',v:'以清晰的目标开始，给重要的事留一段完整时间。'},{n:'兑',b:3,e:'金',v:'真诚表达，也给对方说完的空间。'},{n:'离',b:5,e:'火',v:'先看清事实，再表达判断，让心意被温柔看见。'},{n:'震',b:1,e:'木',v:'把想法拆成小步，今天先完成第一步。'},{n:'巽',b:6,e:'木',v:'循序渐进，轻柔而持续的行动也有力量。'},{n:'坎',b:2,e:'水',v:'面对不确定，先核实信息，为自己留好余地。'},{n:'艮',b:4,e:'土',v:'适时停一停，整理边界，休息也是前行的一部分。'},{n:'坤',b:0,e:'土',v:'照顾日常，耐心承接，从一件踏实的小事开始。'}];
const names=[['乾','履','同人','无妄','姤','讼','遁','否'],['夬','兑','革','随','大过','困','咸','萃'],['大有','睽','离','噬嗑','鼎','未济','旅','晋'],['大壮','归妹','丰','震','恒','解','小过','豫'],['小畜','中孚','家人','益','巽','涣','渐','观'],['需','节','既济','屯','井','坎','蹇','比'],['大畜','损','贲','颐','蛊','蒙','艮','剥'],['泰','临','明夷','复','升','师','谦','坤']];
function chart(){return astro.bySolar(data.profile.birth,+data.profile.time,data.profile.gender,true,'zh-CN')}
function divine(){const now=new Date();const local=new Date(now.toLocaleString('en-US',{timeZone:'Asia/Kuala_Lumpur'}));const l=lunar.Solar.fromYmdHms(local.getFullYear(),local.getMonth()+1,local.getDate(),local.getHours(),local.getMinutes(),0).getLunar();const year=l.getYearZhiIndex()+1,month=Math.abs(l.getMonth()),d=l.getDay(),hour=Math.floor((local.getHours()+1)%24/2)+1;const total=year+month+d;const u=(total-1)%8,lo=(total+hour-1)%8,moving=(total+hour-1)%6;const bits=(trigrams[u].b<<3)|trigrams[lo].b,changed=bits^(1<<moving),cu=trigrams.findIndex(t=>t.b===(changed>>3)),cl=trigrams.findIndex(t=>t.b===(changed&7));const c=chart(),h=c.horoscope(day,(local.getHours()===23?12:Math.floor((local.getHours()+1)/2)));const focus=c.palaces[h.daily.index];return {day,u,lo,moving,cu,cl,castAt:now.toISOString(),name:names[u][lo],changed:names[cu][cl],palace:focus.name,stars:focus.majorStars.map(s=>s.name).join('、')||'借对宫参看',sihua:h.daily.mutagen,inputs:{year,month,day:d,hour},time:local.toTimeString().slice(0,5)}}
function profileForm(){const p={...data.profile,name:data.avatar?.name||data.profile?.name||''};return `<div class="sub">旅 人 初 见</div><h2>让星辰认识你</h2><p class="sub">留下出生资料，为你点亮专属的星盘。<br>会员登录后自动存到云端；游客资料留在本机。</p><form id="profile-form"><label>旅人称呼</label><input name="name" maxlength="16" placeholder="怎么称呼你？" value="${escape(p.name||'')}"><label>公历出生日期</label><input type="date" name="birth" min="1901-01-01" max="${day}" value="${p.birth||''}" required><div class="row"><div><label>出生时辰（出生地钟表时间）</label><select name="time">${['早子 00:00–00:59','丑 01:00–02:59','寅 03:00–04:59','卯 05:00–06:59','辰 07:00–08:59','巳 09:00–10:59','午 11:00–12:59','未 13:00–14:59','申 15:00–16:59','酉 17:00–18:59','戌 19:00–20:59','亥 21:00–22:59','晚子 23:00–23:59'].map((s,i)=>`<option value="${i}" ${+p.time===i?'selected':''}>${s}</option>`).join('')}</select></div><div><label>排盘性别</label><select name="gender"><option ${p.gender==='女'?'selected':''}>女</option><option ${p.gender==='男'?'selected':''}>男</option></select></div></div><p class="muted">采用 iztro 默认排盘规则与闰月调整，不校正真太阳时；不清楚出生时辰时，请先确认资料。</p><button class="primary">保存档案，点亮星盘 ↗</button><p id="form-error" role="alert"></p></form>`}
function fortuneHTML(r){const upper=trigrams[r.u],lower=trigrams[r.lo];return `<div class="sub">${r.day} · 每日一遇</div><h2>风有信，花有期</h2><div class="hex">${Array.from({length:6},(_,i)=>( ((upper.b<<3)|lower.b)>>(5-i))&1?'━━━━':'━━　━━').join('<br>')}</div><div class="chips"><span>${r.name}卦</span><span>第 ${r.moving+1} 爻动</span><span>之 ${r.changed}</span></div><div id="panel-ai-reading"></div><details><summary style="font-size:11px;cursor:pointer">看看今日运程如何生成</summary><p class="muted">紫微：iztro 本命盘与流日宫位；流日四化：${r.sihua?.join('、')||'无'}。梅花：首次问卦时的吉隆坡农历年月日时起卦，年支数 ${r.inputs.year}、月 ${r.inputs.month}、日 ${r.inputs.day}、时支数 ${r.inputs.hour}；年月日除8取上卦，加时除8取下卦，总和除6取动爻（余0取8或6）。易经：以本卦、动爻、变卦组织主题。此版本为卦象主题简释，尚未逐爻引用爻辞。融合为产品自定义：紫微选择观察领域，梅花选择变化主题，八卦意象生成行动建议；不输出吉凶概率或确定预测。每日首次结果固定存档。</p></details><button class="primary" id="plant">种下今日心愿 ❀</button><p class="sub">传统文化体验与自我观察，不代表事实预测。</p>`}
function show(type){if(['profile','fortune','chart','garden','journal'].includes(type)&&!membership?.state().user){membership?.open();return;}if(!['fortune','chart','garden','journal'].includes(type))featureUsage.close();panel=type;$('#modal').hidden=false;let html='';if(['fortune','chart'].includes(type)&&!data.profile){html=profileForm();panel='profile'}else if(type==='profile')html=profileForm();else if(type==='fortune'){if(!result){result=divine();data.readings={...data.readings,[day]:result};persist()}html=fortuneHTML(result)}else if(type==='chart'){const c=chart();html=chartHTML(c,calculateBazi(data.profile),data.profile);}else if(type==='garden'){const flowers=data.flowers||[];html=`<div class="sub">把愿望交给时间</div><h2>心愿慢慢开花</h2><div class="stamps">${(flowers.length?flowers.slice(-5):['·','·','·']).map(()=>'<span>❀</span>').join('')}</div><p class="sub">已种下 ${flowers.length} 朵心愿花 · 每天可种一朵</p>${flowers.map(f=>`<div class="card"><h3>❀ ${f.day}</h3><p>${escape(f.text)}</p></div>`).reverse().join('')}<form id="wish-form"><label>今天，想对自己说什么？</label><input name="wish" maxlength="80" required placeholder="愿我有认真生活，也有好好休息。"><button class="primary">种下今日心愿</button></form>`}else if(type==='journal'&&membership?.state().user){const entries=Object.values(data.readings||{});html=`<div class="sub">日子留下的温柔痕迹</div><h2>我的运程手帐</h2><div class="stamps"><span>星</span><span>卦</span><span>❀</span></div><p class="sub">${entries.length} 次相遇 · ${(data.flowers||[]).length} 朵心愿</p>${entries.length?entries.reverse().map(r=>`<button class="card entry" data-day="${r.day}" style="display:block;width:100%;text-align:left"><h3>${r.day} · ${r.name}之${r.changed}</h3><p>今日观察：${r.palace}　↗</p></button>`).join(''):'<p class="sub">手帐还空着。去易玺神社，遇见今天的第一支签。</p>'}` }else html=`<div class="sub">欢迎来到易玺小岛</div><h2>慢慢走，就很好</h2><div class="card"><h3>01 · 认识自己</h3><p>在旅人档案填写公历生日、时辰与排盘性别。</p></div><div class="card"><h3>02 · 与今日相遇</h3><p>点击开启今日运程，或漫步到易玺神社前。每个吉隆坡自然日保留首次问卦结果。</p></div><div class="card"><h3>03 · 给日子留一点光</h3><p>种下一句心愿，在手帐里重访过去的相遇。点击地面、WASD 或方向键漫步；F 切换全屏。</p></div><p class="muted">登录后，就能建立角色，留下自己的游岛回忆。</p>`;if(panel===type&&['fortune','chart','garden','journal'].includes(type)){if(!(type==='fortune'&&featureUsage.state()?.feature==='pond'))featureUsage.open(type);if(['chart','journal'].includes(type))featureUsage.complete(type);}$('#content').innerHTML=html;bind();if(type==='chart'&&data.profile)mountChartReading();if(type==='fortune'&&data.profile)mountPanelAI('fortune');}
function bind(){$('#profile-form')?.addEventListener('submit',e=>{e.preventDefault();const p=Object.fromEntries(new FormData(e.target));const prev=data.profile;try{data.profile=p;chart();data.readings={};result=undefined;persist();show('chart')}catch(err){data.profile=prev;$('#form-error').textContent='无法排盘，请检查出生日期与时辰。'}});$('#wish-form')?.addEventListener('submit',e=>{e.preventDefault();const flowers=data.flowers||[];if(flowers.some(f=>f.day===day)){toast('今天的心愿已种下，明天再来看看。');return}const text=new FormData(e.target).get('wish').trim();if(!text)return;data.flowers=[...flowers,{day,text}];persist();featureUsage.complete('garden');show('garden');toast('心愿已种下，愿日子慢慢开花。')});$('#plant')?.addEventListener('click',()=>show('garden'));$('#edit')?.addEventListener('click',()=>show('profile'));document.querySelectorAll('.entry').forEach(el=>el.onclick=()=>{$('#content').innerHTML=fortuneHTML(data.readings[el.dataset.day]);bind();mountPanelAI('fortune',null,data.readings[el.dataset.day])})}
function toast(t){if(innerWidth<=850&&(/正前往|去易玺神社门前/.test(t)))return;$('#toast').textContent=t;$('#toast').style.opacity=1;setTimeout(()=>$('#toast').style.opacity=0,3000)}$('#close').onclick=()=>{featureUsage.close();$('#modal').hidden=true;panel=''};$('#modal').onclick=e=>{if(e.target===$('#modal'))$('#close').click()};addEventListener('keydown',e=>{if(e.key==='Escape')$('#close').click()});$('#draw').onclick=()=>show('fortune');$('#profile').onclick=()=>show('profile');$('#help').onclick=()=>show('help');document.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>show(b.dataset.panel));const music=createBackgroundMusic($('#sound'),{notify:toast});window.render_game_to_text=()=>JSON.stringify({mode:panel||'island',music:music.state(),coordinates:'origin at island center; x right, z toward entrance',player:{x:player.position.x,z:player.position.z},profile:!!data.profile,today:result?.name,flowers:data.flowers?.length||0});

// Exploration, character creation and the master's conversation are one game state.
const game={active:false,location:'island',near:null,dialogue:null,step:0,draft:{},question:'',ritual:null,walkTo:null};
const ui=document.createElement('div');ui.id='game-ui';ui.hidden=true;ui.innerHTML=`<div class="game-top"><div class="location-chip"><b id="zone-name">易玺小岛</b><small id="zone-hint">去易玺神社拜访老师父</small></div><button id="avatar-edit">换装 ✧</button></div><div class="destinations"><button data-go="master">⌂ <span>易玺神社</span></button><button data-go="pond">◉ <span>许愿池</span></button><button data-go="tower">♜ <span>天运塔</span></button></div><button id="leave-room" hidden>← 离开易玺神社</button><div id="interaction"><small id="interaction-hint"></small><button id="interact">互动</button></div><div class="game-bottom-note">点击地面 / 方向键移动 · 靠近地点后互动</div><div id="dialogue" hidden><div class="speaker"><span>☯</span><div>易玺大师<small>易玺神社 · 守心人</small></div></div><div id="speech"></div><form id="answer-form"><div id="answer-field"></div><p id="dialogue-error" role="alert"></p><button id="answer-next" type="submit">回答师父 ↗</button></form><button id="dialogue-end" hidden>收下叮咛，继续游岛 →</button></div><div id="ritual" hidden><div class="ritual-symbol">☯</div><h2 id="ritual-title">静心 · 祈福</h2><p id="ritual-copy">师父正在为你祈福，请稍候片刻。</p><div class="ritual-track"><i></i></div><small id="ritual-seconds">5 秒</small></div>`;document.body.append(ui);
// Distinct interactive locations.
const well=new THREE.Group();well.position.set(WORLD.pond.x,.2,WORLD.pond.z);island.add(well);cyl(2.3,2.5,.38,M.stone,0,.08,0,well);cyl(2.05,2.05,.05,'#24bfc2',0,.3,0,well);const rim=new THREE.Mesh(new THREE.TorusGeometry(2.15,.15,6,40),mat('#d8bd8b'));rim.rotation.x=Math.PI/2;rim.position.y=.37;well.add(rim);const ripple=new THREE.Mesh(new THREE.RingGeometry(.55,.59,48),new THREE.MeshBasicMaterial({color:'#fff1b9',transparent:true,opacity:.7,side:THREE.DoubleSide}));ripple.rotation.x=-Math.PI/2;ripple.position.y=.35;well.add(ripple);const coin=cyl(.11,.11,.035,'#ecc05b',0,.5,0,well);coin.visible=false;
const pagoda=buildPagoda(island),tower=pagoda.root,towerHalo=pagoda.halo;
const interior=new THREE.Group();interior.visible=false;scene.add(interior);box(11,.3,11,'#a47f58',0,0,0,interior);for(let i=0;i<16;i++)box(.025,.012,10.8,'#795a3d',-5+i*.7,.16,0,interior);box(11,4,.25,M.cream,0,2,-5.4,interior);for(const x of [-5.4,5.4]){box(.22,4,10.8,M.wood,x,2,0,interior);for(let z=-4;z<5;z+=2)box(.25,3.9,.25,M.red,x,2,z,interior)}for(const x of [-3,3]){box(1.9,2.2,.15,M.wood,x,2.3,-5.2,interior);box(1.65,1.95,.17,'#edd6a3',x,2.3,-5.1,interior);for(let i=-2;i<3;i++)box(.035,1.95,.2,M.wood,x+i*.3,2.3,-5,interior)}box(2.1,2.8,.08,'#d8b97b',0,2.2,-5.1,interior);const wallSign=mesh(new THREE.PlaneGeometry(1.8,.55),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(signCanvas)}),0,2.8,-5,interior);bindCanvasLanguage(signCanvas,'YIXI SHRINE',wallSign.material.map);box(2.8,.18,1.1,M.wood,0,.9,-2.1,interior);for(const x of [-1,1])box(.15,.85,.8,M.wood,x,.4,-2.1,interior);cyl(.55,.6,.12,'#b39f72',0,.22,.5,interior);for(const x of [-3.8,3.8]){cyl(.07,.12,2.2,M.wood,x,1.2,-3.8,interior);sphere(.4,'#efbf6b',x,2.45,-3.8,interior,1.3)}const masterRig=createMasterModel();const master=masterRig.root;interior.add(master);master.position.set(0,.2,-3.4);const blessing=new THREE.Group();interior.add(blessing);for(let i=0;i<20;i++){const p=sphere(.035,'#f0c36b',0,0,0,blessing);p.userData.phase=i/20*Math.PI*2;}blessing.visible=false;
function applyAvatar(){player.children.slice().forEach(o=>{player.remove(o);disposeAvatar(o)});player.add(createAvatar(data.avatar||{}));}
applyAvatar();
let cleanupCreator=null;
function avatarEditor(){if(!membership?.state().user){membership?.open();return;}featureUsage.open('avatar');if(cleanupCreator)cleanupCreator();panel='avatar';$('#modal').hidden=false;$('#modal').classList.add('character-creation');cleanupCreator=mountCreator($('#content'),data.avatar,a=>{featureUsage.complete('avatar');data.avatar=a;if(data.profile&&a.name?.trim())data.profile.name=a.name.trim();persist();applyAvatar();$('#close').click();startGame()},()=>$('#close').click());}
const closeBeforeCreator=$('#close').onclick;$('#close').onclick=()=>{if(cleanupCreator){cleanupCreator();cleanupCreator=null;}$('#modal').classList.remove('character-creation');closeBeforeCreator();};
function startGame(){if(!membership?.state().user){membership?.open();return;}if(!game.active)trackGameEvent('game_started');game.active=true;document.body.classList.add('playing');ui.hidden=false;$('#draw').textContent='继续游岛 ↗';target.copy(player.position);startIslandTutorial();toast('去易玺神社门前，点击「进入易玺神社」拜访师父。')}
function enterTemple(){game.location='interior';island.visible=false;interior.visible=true;interior.add(player);player.position.set(0,.2,2.5);player.rotation.y=Math.PI;target.copy(player.position);$('#leave-room').hidden=false;$('#zone-name').textContent='易玺神社 · 内堂';$('#zone-hint').textContent='走到蒲团前，与易玺大师交谈';game.walkTo=null;}
function leaveTemple(){featureUsage.close('master');game.location='island';interior.visible=false;island.visible=true;island.add(player);player.position.set(0,.2,1.5);target.copy(player.position);$('#leave-room').hidden=true;$('#zone-name').textContent='易玺小岛';$('#zone-hint').textContent='许愿池与天运塔也在等你';endDialogue()}
const dialogueSteps=[{key:'name',text:'小友，欢迎来到易玺神社，老朽易玺。先告诉我，该如何称呼你？',input:'text',placeholder:'输入你的名字',max:16},{key:'birth',text:'名字记住了，老朽的记性还没全交给茶壶。接下来，你的公历生日是哪一天？',input:'date'},{key:'time',text:'你出生在什么时辰？这一项会影响命盘；记不清就直说，老朽不会拿猜的冒充精确。',input:'time'},{key:'timeCertainty',text:'这个出生时辰，你有多确定？记不准没关系，先把不确定说清，比硬说算得准更靠谱。',input:'certainty'},{key:'gender',text:'排紫微命盘还需确认排盘性别，用来确定运限规则。',input:'gender'},{key:'question',text:'资料先记下了。今天最想聊哪件事？工作的转弯、关系里的小疙瘩，都可以慢慢说。我们先理清一件，不急着把一辈子都算完。',input:'textarea',placeholder:'师父，我想问……',max:300}];
function startDialogue(){featureUsage.open('master');masterChat.stop();Object.keys(keys).forEach(k=>keys[k]=false);game.dialogue='onboarding';game.draft={...data.profile,name:data.avatar?.name?.trim()||data.profile?.name||''};game.step=game.draft.name?1:0;game.question='';$('#dialogue').hidden=false;$('#interaction').hidden=true;target.copy(player.position);player.rotation.y=Math.PI;renderDialogue()}
function renderDialogue(){const step=dialogueSteps[game.step];$('#speech').textContent=step.key==='birth'&&game.draft.name?`${game.draft.name}，欢迎来坐坐。名字我记住了，你的公历生日是哪一天？`:step.text;$('#answer-form').hidden=false;$('#dialogue-end').hidden=true;$('#dialogue-error').textContent='';const value=game.draft[step.key]||'';$('#answer-field').innerHTML=step.input==='certainty'?`<select name="reply" aria-label="出生时辰确定程度"><option value="certain">出生记录或家人明确确认</option><option value="approximate" ${value==='approximate'?'selected':''}>大概时辰，可能有误差</option><option value="unknown" ${value==='unknown'?'selected':''}>目前不确定，需要核实</option></select>`:step.input==='time'?`<select name="reply" aria-label="出生时辰">${['早子 00:00–00:59','丑 01:00–02:59','寅 03:00–04:59','卯 05:00–06:59','辰 07:00–08:59','巳 09:00–10:59','午 11:00–12:59','未 13:00–14:59','申 15:00–16:59','酉 17:00–18:59','戌 19:00–20:59','亥 21:00–22:59','晚子 23:00–23:59'].map((s,i)=>`<option value="${i}" ${String(value)===String(i)?'selected':''}>${s}</option>`).join('')}</select>`:step.input==='gender'?`<select name="reply" aria-label="排盘性别"><option ${value==='女'?'selected':''}>女</option><option ${value==='男'?'selected':''}>男</option></select>`:step.input==='textarea'?`<textarea name="reply" required maxlength="300" placeholder="${step.placeholder}" aria-label="你的问题"></textarea>`:`<input name="reply" required type="${step.input}" ${step.input==='date'?`min="1901-01-01" max="${day}"`:'maxlength="16"'} value="${escape(value)}" placeholder="${step.placeholder||''}" aria-label="${step.key==='name'?'你的名字':'公历生日'}">`;$('#answer-next').textContent=step.key==='question'?'请师父解惑 ✧':'回答师父 ↗';if(step.key==='question')$('#answer-field').insertAdjacentHTML('beforeend','<small class="chat-privacy">在线解读服务会处理你的出生资料与本轮对话。回答仅供文化体验与自我观察。</small>');}
$('#answer-form').onsubmit=e=>{e.preventDefault();if(game.ritual)return;const step=dialogueSteps[game.step],value=new FormData(e.target).get('reply').trim();if(!value){$('#dialogue-error').textContent='慢慢来，请先填写你的回答。';return}if(step.key==='question'){game.question=value;$('#dialogue').hidden=true;beginRitual('master');return}game.draft[step.key]=value;if(step.key==='gender'){const prev=data.profile;try{data.profile={...game.draft};chart();if(JSON.stringify(prev)!==JSON.stringify(data.profile)){data.readings={};result=undefined}persist()}catch{data.profile=prev;$('#dialogue-error').textContent='出生资料无法排盘，请离开后重试。';return}}game.step++;renderDialogue()};
function endDialogue(){featureUsage.close('master');masterChat.stop();game.dialogue=null;$('#dialogue').hidden=true;$('#interaction').hidden=false;}
$('#dialogue-end').onclick=endDialogue;
function ensureReading(){if(!result){result=divine();data.readings={...data.readings,[day]:result};persist()}return result}
function questionAdvice(q,r){const topics=[{match:/工作|事业|求职|面试|老板|同事|升职/,title:'工作与前路',advice:'先把你能控制的事列出来：准备材料、确认时间、主动沟通。若要作决定，先核实条件和代价，再迈出一小步。',risk:'避免在信息不齐时急着承诺。'},{match:/感情|恋|爱|伴侣|分手|复合|婚/,title:'关系与心意',advice:'与其反复猜测，不如选一个平静的时机，说明自己的感受与需要，也听听对方的想法。关系的方向，要由双方真实的行动来确认。',risk:'留意把期待当成对方已经作出的承诺。'},{match:/钱|财|投资|生意|收入|买|卖/,title:'金钱与取舍',advice:'先盘点收支和可承受的损失，重要事项核对合同与事实。卦象不能判断收益，具体决策仍要依据可靠信息。',risk:'留意冲动消费与未经核实的获利消息。'},{match:/家|朋友|人际|沟通/,title:'相处与边界',advice:'把真正想表达的话先写下来，分清事实、感受与请求。温和说清边界，比勉强答应更有助于长久相处。',risk:'留意疲惫时的误会和过度承担。'}];const t=topics.find(t=>t.match.test(q))||{title:'心中所问',advice:'把这个问题写成三个部分：已知的事实、你担心的结果、今天能做的行动。先确认最关键的一项信息，再决定下一步。',risk:'留意反复猜测，让行动迟迟无法开始。'};return {title:t.title,text:`${trigrams[r.lo].v}${t.advice}`,risk:t.risk}}
async function saveQuestion(entry){const entries=data.consultations||[];const index=entries.findIndex(e=>e.id===entry.id);if(index<0)entries.push(entry);else entries[index]={...entries[index],...entry};data.consultations=entries;persist();return membership.flush();}
const masterChat=createMasterChat({root:$('#speech'),onQuestion:async entry=>{if(!await saveQuestion(entry))throw new Error('问题还未存入云端，请稍后重试。');},onReply:entry=>{if(entry.mode!=='offline')featureUsage.complete('master');return saveQuestion({...entry,day,hex:entry.context?.meihua.original.name||result?.name||'',context:undefined,status:entry.mode==='offline'?'offline':'answered'});},onFailure:entry=>saveQuestion({...entry,status:'failed'})});
function masterAnswer(){const r=ensureReading(),advice=questionAdvice(game.question,r);game.dialogue='answer';$('#dialogue').hidden=false;$('#answer-form').hidden=true;$('#dialogue-end').hidden=false;masterChat.start({userProfile:data.profile,question:game.question,offline:`${data.profile.name||'小友'}，你问的是「${advice.title}」。今日${r.name}之${r.changed}，流日落本命${r.palace}。${advice.text} ${advice.risk}`});}

function beginRitual(kind){featureUsage.open(kind==='master'?'master':kind);game.ritual={kind,elapsed:0,duration:['master','tara'].includes(kind)?5:kind==='pond'?1.8:2};target.copy(player.position);$('#interaction').hidden=true;$('#ritual').hidden=false;$('#ritual .ritual-symbol').textContent=kind==='tara'?'❀':'☯';$('#ritual-title').textContent={master:'静心 · 祈福',pond:'一枚心愿 · 入水生光',tower:'抚塔 · 观照今日',tara:'合掌 · 礼敬绿度母'}[kind];$('#ritual-copy').textContent={master:'师父合掌，为你祈一份清明与从容。',pond:'让涟漪带来今天的启示。',tower:'看见需要留意的事，也看见能做的改变。',tara:'放缓呼吸，以一念慈悲，愿身心安宁。'}[kind];coin.visible=kind==='pond';towerHalo.visible=kind==='tower';blessing.visible=kind==='master';}
function towerAnswer(){const r=ensureReading();panel='tower';$('#modal').hidden=false;$('#content').innerHTML=`<div class="sub">天运塔 · 今日观照</div><h2>今天，留意这一点</h2><div class="hex">✧</div><div id="panel-ai-reading"></div><p class="sub">${r.day} · ${r.name}之${r.changed}</p><button class="primary" id="tower-done">收下提醒，继续前行</button>`;$('#tower-done').onclick=()=>$('#close').click();mountPanelAI('tower');data.towerVisits={...data.towerVisits,[day]:'已查看今日AI提醒'};persist()}

const spots={master:{x:0,z:.7,label:'进入易玺神社',hint:'易玺大师正在阁内候你',radius:1.7},pond:{x:WORLD.pond.x,z:WORLD.pond.z+2.7,label:'抛一枚心愿币',hint:'许愿池 · 一币一遇，看看今日运程',radius:2.3},tower:{x:WORLD.tower.x,z:WORLD.tower.z+2.4,label:'触摸天运塔',hint:'天运塔 · 看看今天需要留意什么',radius:2}};
const machine=makeMachine(island,stall);
spots.blessings={x:machine.root.position.x,z:machine.root.position.z+2,radius:1.65,label:'天赐三福',hint:'每日一次 · 拉下如意杆'};
spots.shop={x:stall.position.x,z:stall.position.z+1.8,radius:1.8,label:'逛结缘品小铺',hint:'许愿池畔 · 线下佛堂服务'};
function openOfferingShop(){
 game.walkTo=null;target.copy(player.position);featureUsage.close();
 panel='offering-shop';$('#modal').hidden=false;
 $('#content').innerHTML=`<h2>结缘品小铺</h2><dl class="offerings">
 <dt>点灯服务（线下）</dt><dd>在佛堂供一盏灯，为自己或挂念的人祈愿平安。</dd>
 <dt>代祈福服务（线下）</dt><dd>托佛堂代为祈福，把对家人、朋友的祝愿带到佛前。</dd>
 </dl>`;
}
function openBlessings(draw=false){
 target.copy(player.position);game.walkTo=null;featureUsage.close();blessings.open(draw);
}
function interact(){if(document.querySelector('.three-fortunes[open]')||caishen.busy()||grove.busy()||game.dialogue||game.ritual||!$('#modal').hidden)return;if(game.location==='interior'){if(game.near==='teacher')startDialogue();return}if(journeys.interact(game.near))return;if(game.near==='blessings'){openBlessings();return;}if(game.near==='shop'){openOfferingShop();return}if(game.near==='grove'){openGrove('tree');return}if(game.near==='tara'){beginTaraPrayer();return}if(game.near?.startsWith('zodiac-')){openZodiac(game.near.slice(7));return}if(game.near==='master')enterTemple();else if(['pond','tower'].includes(game.near)){if(!data.profile){toast('师父还不认识你，先到易玺神社留下出生资料。');return}beginRitual(game.near)}}
$('#interact').onclick=interact;$('#leave-room').onclick=leaveTemple;$('#avatar-edit').onclick=avatarEditor;document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{if(game.dialogue||game.ritual)return;if(game.location==='interior')leaveTemple();const s=spots[b.dataset.go];target.set(s.x,.2,s.z);game.walkTo=b.dataset.go;toast(`正前往${b.textContent.trim()}，抵达后点击互动。`)});document.querySelectorAll('[data-key]').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[b.dataset.key]=true};const release=()=>keys[b.dataset.key]=false;b.onpointerup=release;b.onpointercancel=release;b.onlostpointercapture=release});addEventListener('blur',()=>Object.keys(keys).forEach(k=>keys[k]=false));addEventListener('keydown',e=>{if(e.key.toLowerCase()==='e'&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))interact()});
const oldUpdate=update;update=function(dt){if(!game.active){oldUpdate(dt);return}clock+=dt;if(game.ritual){const ritual=game.ritual;ritual.elapsed+=dt;const p=Math.min(1,ritual.elapsed/ritual.duration);$('#ritual .ritual-track i').style.width=`${p*100}%`;setGameText('#ritual-seconds',`${Math.max(0,Math.ceil(ritual.duration-ritual.elapsed))} 秒`);if(ritual.kind==='master'){masterRig.setPrayer(p);blessing.children.forEach((o,i)=>{const a=o.userData.phase+clock*1.3;o.position.set(Math.cos(a)*(1.3+p),.4+(i%5)*.4+Math.sin(clock*2+i)*.2,-2.1+Math.sin(a)*(1.3+p))})}if(ritual.kind==='tara')animateTaraPrayer(p);if(ritual.kind==='pond'){coin.position.set(0,.6+Math.sin(p*Math.PI)*3.5,2.8*(1-p));coin.rotation.x=clock*14;ripple.scale.setScalar(1+p*2)}if(ritual.kind==='tower'){towerHalo.rotation.z=clock;towerHalo.position.y=.7+p*10.6}if(p>=1){game.ritual=null;$('#ritual').hidden=true;coin.visible=false;towerHalo.visible=false;blessing.visible=false;masterRig.setPrayer(0);$('#interaction').hidden=false;if(ritual.kind==='master')masterAnswer();else if(ritual.kind==='pond'){ensureReading();show('fortune')}else if(ritual.kind==='tara'){finishTaraPrayer();showTaraBlessing()}else towerAnswer()}}else if(!game.dialogue&&$('#modal').hidden){const x=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),z=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);if(x||z){game.walkTo=null;const yaw=orbitViews[game.location].yaw;const direction=new THREE.Vector3(x*Math.cos(yaw)+z*Math.sin(yaw),0,-x*Math.sin(yaw)+z*Math.cos(yaw)).normalize();target.copy(player.position).addScaledVector(direction,dt*4);}if(game.location==='interior'){target.x=THREE.MathUtils.clamp(target.x,-4.4,4.4);target.z=THREE.MathUtils.clamp(target.z,-.6,4.5)}else{const flat=Math.hypot(target.x,target.z);if(flat>WORLD.walkRadius){target.x*=WORLD.walkRadius/flat;target.z*=WORLD.walkRadius/flat}if(target.z<-.3&&target.z>-6.5&&Math.abs(target.x)<4.2)target.z=.7;}const delta=target.clone().sub(player.position);if(delta.length()>.07){player.position.addScaledVector(delta.normalize(),Math.min(dt*3.7,player.position.distanceTo(target)));player.rotation.y=Math.atan2(delta.x,delta.z);player.position.y=.2+Math.sin(clock*12)*.06}else player.position.y=.2;game.near=null;if(game.location==='interior'){if(Math.hypot(player.position.x,player.position.z+.6)<2)game.near='teacher'}else {let nearest=Infinity;for(const [key,s] of Object.entries(spots)){const distance=Math.hypot(player.position.x-s.x,player.position.z-s.z);if(distance<s.radius&&distance<nearest){game.near=key;nearest=distance}}}$('#interaction').hidden=!game.near;setGameText('#interact',game.near==='teacher'?'与师父交谈 · E':spots[game.near]?.label||'互动');setGameText('#interaction-hint',game.near==='teacher'?'易玺大师 · “小友，请坐。”':spots[game.near]?.hint||'');}
updateOrbitCamera(dt);ripple.scale.setScalar(1+Math.sin(clock*1.4)*.15);};
const originalRender=window.render_game_to_text;window.render_game_to_text=()=>JSON.stringify({...JSON.parse(originalRender()),avatar:player.children[0]?.userData.avatar,camera:{...orbitViews[game.location]},game:{active:game.active,location:game.location,near:game.near,dialogue:game.dialogue,step:dialogueSteps[game.step]?.key,ritual:game.ritual?{kind:game.ritual.kind,elapsed:game.ritual.elapsed,duration:game.ritual.duration}:null},shrine:{name:SHRINE.name,master:SHRINE.master,masterModel:masterRig.stats,templeZ:SHRINE.templeZ,gateZ:SHRINE.gateZ},tara:{name:TARA.name,statueHeight:TARA.statueHeight,pavilionHeight:TARA.pavilionHeight,location:WORLD.tara,blessed:!!data.taraBlessings?.[day],kneeling:!!taraPose,model:taraPavilion.statue.userData.model},world:{radius:WORLD.radius,walkRadius:WORLD.walkRadius,futureZones:WORLD.futureZones,zodiac:WORLD.zodiac},destinations:spots,zodiac:{selected:selectedZodiac,visited:Object.keys(data.zodiacVisits||{}),statues:zodiacGarden.statues.map(({id,name,x,z})=>({id,name,x,z}))}});
$('#draw').onclick=()=>data.avatar?startGame():avatarEditor();$('#profile').onclick=()=>game.active?avatarEditor():show('profile');$('#help').onclick=()=>{show('help');$('#content').innerHTML=`<h2>小岛游玩指南</h2><div class="card"><h3>⌂ 易玺神社</h3><p>控制旅人走到阁门前，点击进入。内堂走到师父面前，逐句回答名字、生日、时辰、排盘性别和问题。静候五秒祈福，收下解答。</p></div><div class="card"><h3>◉ 许愿池</h3><p>在池边抛一枚硬币，涟漪之后会出现今日运程。需先向师父登记出生资料。</p></div><div class="card"><h3>♜ 天运塔</h3><p>走近并触摸塔身，看看今日需要留意的倾向与一个具体的小行动。</p></div><p class="sub">点击地面、WASD 或方向键移动。<br>在景点菜单选择地点，可以自动步行前往。靠近后点互动或按 E。<br>会员登录后同步云端；解读为传统文化体验。</p>`};
const oldShow=show;show=function(type){oldShow(type);if(type==='journal'&&membership?.state().user){$('#content').insertAdjacentHTML('afterbegin','<button id="journal-question-history" class="member-secondary">师父问事历史 · 随时回看 ↗</button>');$('#journal-question-history').onclick=openQuestionHistory;}};

$('#draw').innerHTML='创造旅人，开始游岛 <span>↗</span>';
const fortuneDock=document.querySelector('[data-panel=fortune]');fortuneDock.onclick=()=>{if(game.active)document.querySelector('[data-go=pond]').click();else avatarEditor()};

// Pointer gestures distinguish a tap-to-walk from camera rotation and pinch zoom.
const orbitViews={island:{yaw:Math.atan2(9,22),pitch:.67,distance:37},interior:{yaw:.3,pitch:.6,distance:18}};
const gesture={pointers:new Map(),dragged:false,pinched:false,lastX:0,lastY:0,span:0};
const orbitCanvas=$('#world');
const canOrbit=()=>game.active&&$('#modal').hidden&&!document.querySelector('.three-fortunes[open]');
let pulling;
orbitCanvas.addEventListener('pointerdown',e=>{
 if(pulling||!canOrbit()||game.location!=='island'||game.dialogue||game.ritual||grove.busy()||caishen.busy()||gesture.pointers.size||e.button!==0)return;
 pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);
 ray.setFromCamera(pointer,camera);
 if(!ray.intersectObject(machine.lever,true).length)return;
 pulling={id:e.pointerId,y:e.clientY};
 orbitCanvas.setPointerCapture(e.pointerId);e.preventDefault();e.stopImmediatePropagation();
},true);
orbitCanvas.addEventListener('pointermove',e=>{
 if(pulling?.id===e.pointerId)machine.lever.rotation.x=THREE.MathUtils.clamp((e.clientY-pulling.y)/40,0,1.55);
});
function endPull(e){
 if(pulling?.id!==e.pointerId)return;
 pulling=null;machine.lever.rotation.x=0;
 if(e.type==='pointerup'&&canOrbit())openBlessings(true);
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])orbitCanvas.addEventListener(type,endPull);
function pinchSpan(){const p=[...gesture.pointers.values()];return p.length>=2?Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y):0}
function clampView(){const v=orbitViews[game.location];v.pitch=THREE.MathUtils.clamp(v.pitch,.25,1.3);v.distance=THREE.MathUtils.clamp(v.distance,game.location==='interior'?9:12,game.location==='interior'?26:(v.overview?72:85))}
orbitCanvas.addEventListener('pointerdown',e=>{if(!canOrbit()||![0,2].includes(e.button))return;e.preventDefault();if(!gesture.pointers.size){gesture.dragged=false;gesture.pinched=false;}gesture.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY});gesture.lastX=e.clientX;gesture.lastY=e.clientY;orbitCanvas.setPointerCapture(e.pointerId);if(gesture.pointers.size>=2){gesture.pinched=true;gesture.dragged=true;gesture.span=pinchSpan()}});
orbitCanvas.addEventListener('pointermove',e=>{const p=gesture.pointers.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(!canOrbit())return;const v=orbitViews[game.location];if(gesture.pointers.size>=2){const span=pinchSpan();if(gesture.span>0&&span>0)v.distance*=gesture.span/span;gesture.span=span;gesture.dragged=true;}else {if(Math.hypot(p.x-p.startX,p.y-p.startY)>7)gesture.dragged=true;if(gesture.dragged){grove.releaseView();if(Math.hypot(p.x-p.startX,p.y-p.startY)>35)advanceIslandTutorial('orbit');v.yaw-=dx*.007;v.pitch+=dy*.005;}}clampView()});
function finishPointer(e,cancelled=false){const p=gesture.pointers.get(e.pointerId);if(!p)return;gesture.pointers.delete(e.pointerId);if(!cancelled&&!gesture.dragged&&!gesture.pinched&&e.button===0&&canOrbit()&&!game.dialogue&&!game.ritual){pointer.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(pointer,camera);if(game.location==='island'){
 if(!grove.busy()&&caishen.tap(ray,membership.state().user?.id)){target.copy(player.position);game.walkTo=null;return;}
 if(grove.tap(ray)||journeys.tap(ray))return;
 if(ray.intersectObject(machine.root,true).length){openBlessings();return;}
 if(ray.intersectObject(stall,true).length){openOfferingShop();return;}
 }const point=new THREE.Vector3();const hit=game.location==='island'?ray.intersectObjects(zodiacGarden.group.children,true).find(h=>h.object.userData.zodiacId):null;if(hit){const station=zodiacGarden.statues.find(s=>s.id===hit.object.userData.zodiacId);if(station){if(game.near===`zodiac-${station.id}`)openZodiac(station.id);else target.set(station.x,.2,station.z);}return;}if(ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-.2),point)){point.x-=game.location==='interior'?0:5;const limit=game.location==='interior'?7:WORLD.walkRadius;if(Math.hypot(point.x,point.z)<limit){game.walkTo=null;target.set(point.x,.2,point.z);advanceIslandTutorial('walk')}}}if(orbitCanvas.hasPointerCapture(e.pointerId))orbitCanvas.releasePointerCapture(e.pointerId);if(gesture.pointers.size){const remaining=[...gesture.pointers.values()][0];remaining.startX=remaining.x;remaining.startY=remaining.y;}else gesture.span=0;}
orbitCanvas.addEventListener('pointerup',e=>finishPointer(e));orbitCanvas.addEventListener('pointercancel',e=>finishPointer(e,true));orbitCanvas.addEventListener('lostpointercapture',e=>{gesture.pointers.delete(e.pointerId)});orbitCanvas.addEventListener('contextmenu',e=>e.preventDefault());orbitCanvas.addEventListener('wheel',e=>{if(!canOrbit())return;e.preventDefault();orbitViews[game.location].distance*=Math.exp(THREE.MathUtils.clamp(e.deltaY,-200,200)*.0015);clampView()},{passive:false});
const roomWalls=interior.children.filter(o=>o.isMesh&&o.position.y>.5&&(Math.abs(o.position.x)>5||o.position.z<=-5));roomWalls.forEach(o=>{o.material=o.material.clone();o.material.transparent=true});
function updateOrbitCamera(dt){const indoor=game.location==='interior',v=orbitViews[game.location];const viewingTara=!indoor&&!v.overview&&Math.hypot(player.position.x-WORLD.tara.x,player.position.z-WORLD.tara.approachZ)<7;const viewingTower=!indoor&&!v.overview&&Math.hypot(player.position.x-WORLD.tower.x,player.position.z-WORLD.tower.z)<6;const focus=indoor?new THREE.Vector3(0,1,-1):new THREE.Vector3(v.overview?5:player.position.x+5,viewingTara||viewingTower?4:.8,v.overview?0:player.position.z-(viewingTara?2.5:0));const offset=new THREE.Vector3(Math.sin(v.yaw)*Math.cos(v.pitch),Math.sin(v.pitch),Math.cos(v.yaw)*Math.cos(v.pitch)).multiplyScalar(!indoor&&v.overview?(innerWidth<850?150:96)*v.distance/37:v.distance);camera.position.lerp(focus.clone().add(offset),Math.min(1,dt*9));camera.lookAt(focus);camera.fov=indoor?42:innerWidth<850?53:44;camera.updateProjectionMatrix();for(const wall of roomWalls){const front=Math.abs(wall.position.x)>5?camera.position.x*wall.position.x>0:camera.position.z*wall.position.z>0;wall.material.opacity=front?.16:1;wall.material.depthWrite=!front;}}
const resetView=document.createElement('button');resetView.id='reset-view';resetView.textContent='⟳ 视角复位';resetView.title='恢复当前场景默认视角';$('.game-top').append(resetView);resetView.onclick=()=>{orbitViews[game.location]=game.location==='interior'?{yaw:.3,pitch:.6,distance:18}:{yaw:Math.atan2(9,22),pitch:.67,distance:37};toast('视角已复位')};
$('.game-bottom-note').textContent='拖动旋转视角 · 滚轮缩放 · 点击地面移动';const helpWithOrbit=$('#help').onclick;$('#help').onclick=()=>{helpWithOrbit();$('#content').insertAdjacentHTML('beforeend','<div class="card"><h3>360° 自由视角</h3><p>电脑按住画面拖动旋转，滚轮拉近或拉远；手机单指拖动旋转，双指捏合缩放。轻点地面移动。视角复位可恢复默认角度；室内前景墙会自动变透明。</p></div>')};

// Broad promenades connect the existing attractions and four future building meadows.
function promenade(points,width=1.3){const curve=new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,.18,z)));const count=Math.ceil(curve.getLength()/1.1);for(let i=0;i<=count;i++){const p=curve.getPoint(i/count);const tile=cyl(width,width,.035,M.sand,p.x,.18,p.z);tile.scale.z=.85;if(i%4===0){const stone=cyl(.36,.4,.045,M.cream,p.x,.23,p.z);stone.scale.z=.7;}}}
promenade([[0,5],[-4,7],[-7,10],[WORLD.pond.x,9.7]]);promenade([[1,3],[5,1],[9,-2],[WORLD.tower.x,-5.6]]);promenade([[0,7],[-1,13],[-8,17],[-10,19]],1.1);promenade([[-1,-7],[-6,-11],[-13,-13]],1.1);promenade([[7,1],[11,5],[15,11]],1.1);promenade([[4,-7],[5,-13],[1,-18]],1.1);
// Small planting edges define future plots without filling their usable interiors.
for(const zone of WORLD.futureZones){for(let i=0;i<9;i++){const a=i/9*Math.PI*1.4;const x=zone.x+Math.cos(a)*(zone.radius+.7),z=zone.z+Math.sin(a)*(zone.radius+.7);if(Math.hypot(x,z)>WORLD.walkRadius)continue;cyl(.02,.02,.25,'#3e9a48',x,.3,z);sphere(.11,['#fa719e','#ffd246','#ac77d7'][i%3],x,.5,z)}}
for(const [x,z] of [[-8,10],[8,-1],[-3,14],[5,10],[-6,-12]]){const bench=new THREE.Group();bench.position.set(x,.2,z);island.add(bench);box(1.5,.12,.5,'#bd7943',0,.55,0,bench);box(1.5,.5,.1,'#d49353',0,.85,-.2,bench);for(const bx of [-.55,.55])box(.12,.55,.4,M.wood,bx,.25,0,bench)}
const overviewButton=document.createElement('button');overviewButton.id='map-overview';overviewButton.textContent='⌘ 俯瞰全岛';$('.game-top').append(overviewButton);overviewButton.onclick=()=>{const view=orbitViews.island;view.overview=!view.overview;if(view.overview){view.savedDistance=view.distance;view.distance=37}else{view.distance=view.savedDistance||37}overviewButton.textContent=view.overview?'⌖ 跟随旅人':'⌘ 俯瞰全岛';if(game.location==='interior')toast('离开内堂后即可查看全岛。')};const resetBeforeMap=resetView.onclick;resetView.onclick=()=>{resetBeforeMap();overviewButton.textContent='⌘ 俯瞰全岛'};


const zodiacGarden=buildZodiacGarden(island);let selectedZodiac=null;
for(const station of zodiacGarden.statues)spots[`zodiac-${station.id}`]={x:station.x,z:station.z,radius:.96,label:`触碰「${station.name}」生肖像`,hint:`十二生肖庭 · 2027 丁未年 · 生肖${station.name}`};
function openZodiac(id){const sign=ZODIACS.find(s=>s.id===id);if(!sign)return;featureUsage.open('zodiac');selectedZodiac=id;target.copy(player.position);data.zodiacVisits={...data.zodiacVisits,[id]:{year:2027,day}};persist();panel='zodiac';$('#modal').hidden=false;$('#content').innerHTML=zodiacHTML(id,Object.keys(data.zodiacVisits).length);$('#zodiac-return').onclick=()=>$('#close').click();mountPanelAI('zodiac',id);}
const zodiacNav=document.createElement('button');zodiacNav.dataset.go='zodiac';zodiacNav.innerHTML='♧ <span>生肖庭</span>';$('.destinations').append(zodiacNav);zodiacNav.onclick=()=>{if(game.dialogue||game.ritual)return;if(game.location==='interior')leaveTemple();const station=zodiacGarden.statues[0];target.set(station.x,.2,station.z);game.walkTo='zodiac-rat';Object.assign(orbitViews.island,{yaw:.12,pitch:.8,distance:innerWidth<850?33:25,overview:false});overviewButton.textContent='⌘ 俯瞰全岛';toast('正前往十二生肖庭。走近任一生肖像，触碰查看2027年运程。')};
const updateBeforeZodiac=update;update=function(dt){updateBeforeZodiac(dt);if(!game.active||game.location!=='island')return;for(const station of zodiacGarden.statues){const active=game.near===`zodiac-${station.id}`;station.marker.material.color.set(active?'#f5a632':'#dfaf50');station.marker.material.emissive.set(active?'#9c651d':'#000000');station.marker.scale.setScalar(active?1.12+Math.sin(clock*3)*.07:1);station.model.position.y=.07+(active?Math.sin(clock*2.5)*.025:0);}}
const helpBeforeZodiac=$('#help').onclick;$('#help').onclick=()=>{helpBeforeZodiac();$('#content').insertAdjacentHTML('beforeend','<div class="card"><h3>十二生肖庭 · 2027年运程</h3><p>点击右侧生肖庭可步行前往。12座生肖像环绕庭院，走近任一立像，点击触碰或按 E 查看对应生肖年运。也可轻点3D立像，人物会走到它面前。已探访的生肖会记入存档，登录后随账号同步。</p></div>')};
const showBeforeZodiac=show;show=function(type){showBeforeZodiac(type);if(type==='journal'&&membership?.state().user){const visited=Object.keys(data.zodiacVisits||{});$('#content').insertAdjacentHTML('beforeend',`<h2 style="font-size:18px;margin-top:28px">十二生肖探访 · ${visited.length}/12</h2><p class="sub">${visited.length?ZODIACS.filter(s=>visited.includes(s.id)).map(s=>s.name).join(' · '):'到生肖庭走一走，认识十二位生肖守护者。'}<br>2027 丁未年 · 生肖公共年运</p>`)}};

// A straight stone approach keeps the relocated paifang connected to the forecourt.
promenade([[0,15],[0,11.5],[0,8],[0,3]],1.35);


const taraPavilion=buildTaraPavilion(island);let taraPose=null,taraRoute=[];
spots.tara={x:WORLD.tara.x,z:WORLD.tara.approachZ,radius:1.2,label:'跪拜绿度母 · 领受祝福',hint:'绿度母亭 · 合掌礼敬，愿心安宁'};
promenade([[-2,2],[-6,0],[-9,-3],[WORLD.tara.x,WORLD.tara.approachZ]],1.25);
function beginTaraPrayer(){if(game.ritual||game.dialogue||!$('#modal').hidden)return;Object.keys(keys).forEach(k=>keys[k]=false);player.position.set(WORLD.tara.x,.2,WORLD.tara.approachZ);target.copy(player.position);player.rotation.y=Math.PI;const model=player.children[0];const parts=model.children.slice().map(o=>({o,position:o.position.clone(),quaternion:o.quaternion.clone(),scale:o.scale.clone()}));const pivot=new THREE.Group();pivot.position.y=.42;model.add(pivot);for(const {o,position} of parts)if(position.y>.35)pivot.attach(o);taraPose={model,parts,pivot};beginRitual('tara');taraPavilion.particles.visible=true;}
function animateTaraPrayer(p){if(!taraPose)return;const {parts,pivot}=taraPose;const kneel=Math.min(1,p/.18,(1-p)/.16);pivot.position.y=.42-.26*kneel;pivot.rotation.x=.16*kneel+Math.sin(Math.max(0,Math.min(1,(p-.2)/.6))*Math.PI)*.65;for(const {o,position} of parts){if(position.y<.35){o.position.z=position.z-.23*kneel;o.rotation.x=-.8*kneel;}else if(Math.abs(position.x)>.4&&position.y<1){const targetX=Math.sign(position.x)*.15;o.position.x=position.x+(targetX-position.x)*kneel;o.position.y=(position.y-.42)+( .42-(position.y-.42))*kneel;o.position.z=position.z+(.32-position.z)*kneel;}}taraPavilion.particles.children.forEach((o,i)=>{const a=o.userData.phase+clock*.8;o.position.set(Math.cos(a)*2.8,1.1+(i%8)*.45+Math.sin(clock*2+i)*.15,Math.sin(a)*2.1+2);});taraPavilion.halo.material.emissive.setRGB(.18,.12,.03);}
function finishTaraPrayer(){if(taraPose){const {model,parts,pivot}=taraPose;for(const {o,position,quaternion,scale} of parts){model.add(o);o.position.copy(position);o.quaternion.copy(quaternion);o.scale.copy(scale);}model.remove(pivot);taraPose=null;}taraPavilion.particles.visible=false;taraPavilion.halo.material.emissive.setRGB(0,0,0);player.position.y=.2;}
function showTaraBlessing(){featureUsage.complete('tara');data.taraBlessings={...data.taraBlessings,[day]:{day,text:TARA.blessing}};persist();panel='tara';$('#modal').hidden=false;$('#content').innerHTML=taraBlessingHTML(data.avatar?.name||data.profile?.name||'旅人');$('#tara-return').onclick=()=>$('#close').click();}
const taraNav=document.createElement('button');taraNav.dataset.go='tara';taraNav.innerHTML='❀ <span>绿度母亭</span>';$('.destinations').append(taraNav);taraNav.onclick=()=>{if(game.dialogue||game.ritual)return;if(game.location==='interior')leaveTemple();taraRoute=[];if(player.position.x>4)taraRoute.push([6,2]);if(player.position.x>-6)taraRoute.push([-6,2]);taraRoute.push([-9,-2],[WORLD.tara.x,WORLD.tara.approachZ]);const first=taraRoute.shift();target.set(first[0],.2,first[1]);game.walkTo='tara';Object.assign(orbitViews.island,{yaw:.12,pitch:.47,distance:innerWidth<850?34:29,overview:false});overviewButton.textContent='⌘ 俯瞰全岛';toast('正前往主殿左后方的绿度母亭，走近蒲团可合掌跪拜。')};
const helpBeforeTara=$('#help').onclick;$('#help').onclick=()=>{helpBeforeTara();$('#content').insertAdjacentHTML('beforeend','<div class="card"><h3>绿度母亭 · 跪拜祝福</h3><p>主殿左后方的开放亭内供奉按四视图制作的低多边形绿度母坐像。走到蒲团前，点击跪拜或按 E，完成五秒礼拜后收下祝福文。无需出生资料，祝福会保存在手帐。</p></div>')};
const showBeforeTara=show;show=function(type){showBeforeTara(type);if(type==='journal'&&membership?.state().user){const entries=Object.values(data.taraBlessings||{});$('#content').insertAdjacentHTML('beforeend',`<h2 style="font-size:18px;margin-top:28px">绿度母的祝福</h2>${entries.length?entries.slice().reverse().map(e=>`<div class="card"><h3>❀ ${escape(e.day)} · 合掌礼敬</h3><p>${escape(e.text)}</p></div>`).join(''):'<p class="sub">到绿度母亭静心片刻，收下一份祝愿。</p>'}`)}};

const updateBeforeTaraRoute=update;update=function(dt){updateBeforeTaraRoute(dt);if(game.walkTo==='tara'&&taraRoute.length&&!game.ritual&&!game.dialogue&&$('#modal').hidden){if(Object.values(keys).some(Boolean)){taraRoute=[];game.walkTo=null;}else if(player.position.distanceTo(target)<.12){const next=taraRoute.shift();target.set(next[0],.2,next[1]);}}};

// A single mobile menu keeps exploration clear; reuse the established actions.
const mobileMenuButton=document.createElement('button');mobileMenuButton.id='mobile-menu';mobileMenuButton.type='button';mobileMenuButton.textContent='☰';mobileMenuButton.setAttribute('aria-label','打开游岛菜单');mobileMenuButton.setAttribute('aria-expanded','false');document.querySelector('header').append(mobileMenuButton);
const mobileSheet=document.createElement('div');mobileSheet.id='mobile-sheet';mobileSheet.hidden=true;mobileSheet.innerHTML=`<section role="dialog" aria-modal="true" aria-labelledby="mobile-menu-title"><div class="sheet-heading"><h2 id="mobile-menu-title">游岛</h2><button id="mobile-menu-close" aria-label="关闭菜单">×</button></div><div class="mobile-places"><button data-action="[data-go=master]">⌂<span>易玺神社</span></button><button data-action="[data-go=pond]">◉<span>许愿池</span></button><button data-action="[data-go=tower]">♜<span>天运塔</span></button><button data-action="[data-go=zodiac]">♧<span>生肖庭</span></button><button data-action="[data-go=tara]">❀<span>绿度母亭</span></button></div><div class="mobile-links"><button data-action="[data-panel=chart]">我的星盘</button><button data-action="[data-panel=garden]">心愿花园</button><button data-action="[data-panel=journal]">运程手帐</button><button data-action="#profile">旅人档案</button><button data-action="#avatar-edit">角色换装</button><button data-action="#sound" id="mobile-music">背景音乐 · 关</button><button data-action="#reset-view">视角复位</button><button data-action="#map-overview">俯瞰全岛</button><button data-action="#help">操作帮助</button><button id="install-app" type="button">安装到手机桌面</button></div><p class="sheet-hint">轻点地面行走 · 拖动环视 · 双指缩放</p></section>`;document.body.append(mobileSheet);
let menuFocus;
function closeMobileMenu(){mobileSheet.hidden=true;mobileMenuButton.setAttribute('aria-expanded','false');menuFocus?.focus({preventScroll:true});}
mobileMenuButton.onclick=()=>{menuFocus=document.activeElement;mobileSheet.hidden=false;mobileMenuButton.setAttribute('aria-expanded','true');mobileSheet.classList.toggle('before-play',!game.active);$('#mobile-music').textContent='背景音乐 · '+(music.state().enabled?'开':'关');$('#mobile-menu-close').focus({preventScroll:true});};
$('#mobile-menu-close').onclick=closeMobileMenu;mobileSheet.onclick=e=>{if(e.target===mobileSheet)closeMobileMenu();};mobileSheet.querySelectorAll('[data-action]').forEach(button=>button.onclick=()=>{const action=button.dataset.action;closeMobileMenu();document.querySelector(action)?.click();});
mobileSheet.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();closeMobileMenu();}if(e.key==='Tab'){const buttons=[...mobileSheet.querySelectorAll('button')].filter(b=>b.getClientRects().length);const first=buttons[0],last=buttons.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
addEventListener('resize',()=>{if(innerWidth>850&&!mobileSheet.hidden)closeMobileMenu()});

const mobileDock=document.createElement('nav');mobileDock.id='mobile-dock';mobileDock.setAttribute('aria-label','游岛快捷导航');mobileDock.innerHTML='<button id="quick-places"><b>⌂</b><span>景点</span></button><button id="quick-fortune"><b>☯</b><span>今日运程</span></button><button id="quick-journal"><b>▤</b><span>手帐</span></button>';document.body.append(mobileDock);
$('#quick-places').onclick=()=>mobileMenuButton.click();$('#quick-fortune').onclick=()=>{if(!game.active)return;if(!data.profile)document.querySelector('[data-go=master]').click();else fortuneDock.click();};$('#quick-journal').onclick=()=>show('journal');
const tutorial=document.createElement('aside');tutorial.id='island-tutorial';tutorial.hidden=true;tutorial.setAttribute('aria-label','新手游岛教学');tutorial.innerHTML='<div class="tutorial-top"><small id="tutorial-count">1 / 2</small><button id="tutorial-skip">跳过</button></div><h2 id="tutorial-title"></h2><p id="tutorial-copy" aria-live="polite"></p><button id="tutorial-next">下一步 →</button>';document.body.append(tutorial);let tutorialStep=0;
function renderIslandTutorial(){tutorial.hidden=false;document.body.classList.add('learning');$('#tutorial-count').textContent=`${tutorialStep+1} / 2`;$('#tutorial-title').textContent=tutorialStep?'拖一拖，看看四周':'点一点，出发吧';$('#tutorial-copy').textContent=tutorialStep?'用手拖动画面旋转镜头，双指可以拉近或拉远。':'轻点想去的地面，旅人就会走过去。也可在底部「景点」选择目的地。';$('#tutorial-next').textContent=tutorialStep?'知道了，开始游岛':'下一步 →';}
function startIslandTutorial(force=false){if(!game.active||(!force&&data.tutorialVersion===1))return;tutorialStep=0;renderIslandTutorial();}
function finishIslandTutorial(){tutorial.hidden=true;document.body.classList.remove('learning');data.tutorialVersion=1;persist();}
function advanceIslandTutorial(action){if(tutorial.hidden)return;if(tutorialStep===0&&action==='walk'){tutorialStep=1;renderIslandTutorial()}else if(tutorialStep===1&&action==='orbit')finishIslandTutorial();}
$('#tutorial-next').onclick=()=>{if(tutorialStep===0){tutorialStep=1;renderIslandTutorial()}else finishIslandTutorial()};$('#tutorial-skip').onclick=finishIslandTutorial;
const replayTutorial=document.createElement('button');replayTutorial.textContent='重看新手教学';replayTutorial.id='replay-tutorial';replayTutorial.onclick=()=>{closeMobileMenu();if(!game.active)startGame();startIslandTutorial(true)};mobileSheet.querySelector('.mobile-links').append(replayTutorial);
mobileSheet.querySelectorAll('.mobile-places button').forEach(b=>b.addEventListener('click',()=>advanceIslandTutorial('walk')));
const tutorialState=window.render_game_to_text;window.render_game_to_text=()=>JSON.stringify({...JSON.parse(tutorialState()),tutorial:{visible:!tutorial.hidden,step:tutorialStep+1,completed:data.tutorialVersion===1}});

function mountPanelAI(purpose,zodiacId=null,reading=result){let root=$('#panel-ai-reading');if(!root){root=document.createElement('div');root.id='panel-ai-reading';$('#content').querySelector('.primary')?.before(root);}return attachAIReading(root,{purpose,profile:data.profile,zodiacId,castAt:purpose==='zodiac'||purpose==='chart'?undefined:reading?.castAt||(reading?.day&&reading?.time?`${reading.day}T${reading.time}:00+08:00`:undefined)});}
function mountChartReading(){const c=chart();let selected=null;const render=()=>attachAIReading($('#chart-ai-reading'),{purpose:'chart',profile:data.profile,palaceBranch:selected});render();$('#content').querySelectorAll('[data-palace]').forEach(b=>b.onclick=()=>{selected=b.dataset.palace;$('#content').querySelectorAll('[data-palace]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const p=c.palaces.find(p=>p.earthlyBranch===selected);$('#chart-selected').textContent=`${p.name} · ${p.heavenlyStem}${p.earthlyBranch} · ${p.majorStars.map(s=>s.name).join('、')||'无主星'}`;render();});}

// Membership is optional; guest play stays available. Each account has its own cache.
const memberButton=document.createElement('button');memberButton.id='member-account';memberButton.type='button';memberButton.textContent='会员登录';document.querySelector('header nav').append(memberButton);
const memberMenu=document.createElement('button');memberMenu.id='member-menu-account';memberMenu.type='button';memberMenu.textContent='会员登录 / 云存档';mobileSheet.querySelector('.mobile-links').prepend(memberMenu);
function replaceMemberData(next,{source}={}){featureUsage.close();masterChat.stop();if(cleanupCreator){cleanupCreator();cleanupCreator=null;}$('#modal').classList.remove('character-creation');$('#modal').hidden=true;panel='';if(game.location==='interior')leaveTemple();game.dialogue=null;game.ritual=null;game.walkTo=null;taraRoute=[];$('#dialogue').hidden=true;$('#ritual').hidden=true;blessing.visible=false;coin.visible=false;masterRig.setPrayer(0);if(taraPose)finishTaraPrayer();data=next;setLanguage(next.language||getLanguage());result=data.readings?.[day];applyAvatar();game.active=false;document.body.classList.remove('playing','learning');ui.hidden=true;tutorial.hidden=true;player.position.set(.6,.2,14.2);target.copy(player.position);$('#draw').innerHTML=data.avatar?'继续游岛 <span>↗</span>':'创造旅人，开始游岛 <span>↗</span>';resize();if(data.avatar&&['cloud','import','member'].includes(source))startGame();}
membership=createMembership({getData:()=>data,onData:replaceMemberData,onEditBirth:()=>show('profile'),openPanel:render=>{if(game.dialogue||game.ritual){toast('先结束当前互动，再打开会员存档。');return;}if(cleanupCreator){cleanupCreator();cleanupCreator=null;}$('#modal').classList.remove('character-creation');featureUsage.close();panel='member';$('#modal').hidden=false;render($('#content'));},onStatus:state=>{document.querySelectorAll('#menu-signout,#desktop-signout').forEach(b=>b.hidden=!state.user);memberButton.textContent=state.user?'会员云存档':'会员登录';memberMenu.textContent=state.user?'会员与云存档':'会员登录 / 云存档';memberMenu.dataset.syncState=state.phase;}});
memberButton.onclick=()=>membership.open();memberMenu.onclick=()=>{closeMobileMenu();membership.open()};
const renderWithMembership=window.render_game_to_text;window.render_game_to_text=()=>JSON.stringify({...JSON.parse(renderWithMembership()),membership:{configured:membership.state().configured,signedIn:!!membership.state().user,sync:membership.state().phase}});

function openQuestionHistory(){if(!membership.state().user){membership.open();return;}if(game.dialogue||game.ritual){toast('先结束当前互动，再查看历史。');return;}panel='question-history';$('#modal').hidden=false;featureUsage.open('history');mountQuestionHistory($('#content'),{load:async options=>{const rows=await membership.history(options);featureUsage.complete('history');return rows;}});}
const historyMenu=document.createElement('button');historyMenu.id='menu-question-history';historyMenu.textContent='师父问事历史';historyMenu.onclick=()=>{closeMobileMenu();openQuestionHistory()};mobileSheet.querySelector('.mobile-links').prepend(historyMenu);
const logoutMenu=document.createElement('button');logoutMenu.id='menu-signout';logoutMenu.textContent='登出';logoutMenu.hidden=true;logoutMenu.onclick=async()=>{if(game.dialogue||game.ritual){toast('先结束当前互动，再登出。');return;}logoutMenu.disabled=true;try{await membership.signOut();closeMobileMenu();toast('已登出，下次见。')}catch(e){toast(e.message)}finally{logoutMenu.disabled=false}};mobileSheet.querySelector('.mobile-links').append(logoutMenu);
const roamingNPCs=createRoamingNPCs(island);const updateBeforeNPC=update;update=function(dt){updateBeforeNPC(dt);if(game.active&&game.location==='island'&&!game.ritual&&!game.dialogue&&$('#modal').hidden)roamingNPCs.update(dt,player.position)};
const renderWithNPC=window.render_game_to_text;window.render_game_to_text=()=>JSON.stringify({...JSON.parse(renderWithNPC()),npcs:roamingNPCs.state()});

const desktopLogout=document.createElement('button');desktopLogout.id='desktop-signout';desktopLogout.textContent='登出';desktopLogout.hidden=true;desktopLogout.onclick=()=>logoutMenu.onclick();document.querySelector('header nav').append(desktopLogout);

setupInstall(document.querySelector("#install-app"), {notify:toast});

const islandDayNight=createDayNight({scene,island,interior,hemisphere,sun:light,water,shore,temple,gate,tower,stall,tara:taraPavilion,zodiac:zodiacGarden,onTime:s=>{document.querySelector('.brand small').textContent=s.time+' · '+s.label;document.querySelector('.sun').textContent=s.night>.5?'☾':'☼';document.querySelector('#date small').textContent=s.time+' · 小岛'+s.label;}});
const updateWithDayNight=update;update=function(dt){islandDayNight.update();updateWithDayNight(dt)};
const stateWithDayNight=window.render_game_to_text;window.render_game_to_text=()=>JSON.stringify({...JSON.parse(stateWithDayNight()),environment:islandDayNight.state(),pagoda:tower.userData.pagoda});

const koiPond=createKoiPond(well);
const updateWithKoi=update;update=function(dt){updateWithKoi(dt);koiPond.update(dt)};
const stateWithKoi=window.render_game_to_text;window.render_game_to_text=()=>JSON.stringify({...JSON.parse(stateWithKoi()),koi:koiPond.state()});

const wildlife=createWildlife(island);
const updateWithWildlife=update;update=function(dt){updateWithWildlife(dt);wildlife.update(dt,{player:game.active?player.position:null,night:islandDayNight.state().night,paused:game.location==='interior'||game.dialogue||!!game.ritual||!$('#modal').hidden})};
const stateWithWildlife=window.render_game_to_text;window.render_game_to_text=()=>JSON.stringify({...JSON.parse(stateWithWildlife()),wildlife:wildlife.state()});

initLanguageUI({onSave:language=>{if(membership.state().user){data.language=language;persist();}}});

document.addEventListener('reading-ready',event=>{const purpose=event.detail?.purpose,current=featureUsage.state()?.feature;if(purpose==='fortune'&&['fortune','pond'].includes(current))featureUsage.complete(current);else if(['tower','zodiac'].includes(purpose))featureUsage.complete(purpose);});

const stateWithUsage=window.render_game_to_text;window.render_game_to_text=()=>JSON.stringify({...JSON.parse(stateWithUsage()),activity:featureUsage.state()});

spots.grove={x:-12,z:24,radius:2,label:'走进南岸缘林',hint:'姻缘树 · 四时修行'};
function openGrove(page='practice'){
 if(!membership.state().user){membership.open();return;}
 featureUsage.close();panel='grove';$('#modal').hidden=false;grove.open(typeof page==='string'?page:'practice');
}
const grove=createGrove({island,player,camera,target,owner:()=>membership.state().user?.id,
 enterMap:()=>{if(game.location==='interior')leaveTemple();if(!game.active)startGame();game.walkTo=null;},
 readWish:()=>{panel='ribbon';$('#modal').hidden=false;},
read:()=>data,save:persist,tree:membership.tendTree,ribbons:membership.ribbons,
 walk:id=>{if(!game.active)startGame();document.querySelector('[data-go='+id+']').click();},
 notify:toast,root:$('#content'),close:()=>$('#close').click()});
const priorJournal=show;
show=function(type){priorJournal(type);if(type==='journal'&&panel==='journal'){
 const b=document.createElement('button');b.className='member-secondary';b.textContent='南岸缘林 · 今日修行';b.onclick=openGrove;$('#content').prepend(b);
}};
const beforeGroveUpdate=update;
update=function(dt){beforeGroveUpdate(dt);grove.update(dt,game.active&&game.location==='island',game.near);};

function showWealthSlip(index,earnedDay){
 const en=getLanguage()==='en',[title,message,blessing]=wealthSlip(index,en);
 panel='wealth-slip';$('#modal').hidden=false;const content=$('#content');content.replaceChildren();
 const date=new Date(earnedDay*86400000).toISOString().slice(0,10);
 for(const [tag,value] of [['small',(en?'Caishen’s daily fortune':'财神爷 · 每日财运签')+' · '+date],['h2',title],['p',message],['p',blessing]]){
   const el=document.createElement(tag);el.textContent=value;content.append(el);
 }
}
const caishen=createCaishen({island,camera,show:(day,index)=>{
 if(data.grove?.wealthSlip?.day!==day){
   data.grove={...data.grove,wealthSlip:{day,index}};persist();
 }
 showWealthSlip(index,day);
}});
const beforeWealthJournal=show;
show=function(type){
 beforeWealthJournal(type);
 if(game.active&&type==='journal'&&panel==='journal'){
   const explore=document.createElement('button');explore.className='member-secondary';
   explore.textContent=getLanguage()==='en'?'Island encounters':'小岛奇遇';
   explore.onclick=journeyMenu;$('#content').prepend(explore);
 }
 const slip=data.grove?.wealthSlip;
 if(type==='journal'&&panel==='journal'&&slip?.day===wealthDay(Date.now())&&Number.isInteger(slip.index)&&slip.index>=0&&slip.index<7){
   const b=document.createElement('button');b.className='member-secondary';b.textContent=getLanguage()==='en'?'Today’s wealth slip':'今日财运签';
   b.onclick=()=>showWealthSlip(slip.index,slip.day);$('#content').append(b);
 }
};
const beforeWealthUpdate=update;
update=function(dt){
 beforeWealthUpdate(dt);
 const available=game.active&&game.location==='island'&&!game.dialogue&&!game.ritual&&!grove.busy()&&$('#modal').hidden;
 caishen.update(dt,available,game.active?membership.state().user?.id:null);
 player.visible=!caishen.busy();
 document.body.classList.toggle('wealth-blessing',caishen.busy());
};
const beforeWealthState=window.render_game_to_text;
window.render_game_to_text=()=>JSON.stringify({...JSON.parse(beforeWealthState()),caishen:caishen.state()});

function openJourney(title){
 featureUsage.close();game.walkTo=null;target.copy(player.position);
 panel='journey';$('#modal').hidden=false;
 const content=$('#content'),heading=document.createElement('h2');
 heading.textContent=title;content.replaceChildren(heading);
 $('#modal').querySelector('article')?.scrollTo(0,0);return content;
}
function travelToSite(id,auto=true){
 if(game.ritual||game.dialogue||grove.busy()||caishen.busy())return;
 if(game.location==='interior')leaveTemple();
 const spot=spots[id];target.set(spot.x,.2,spot.z);
 if(id==='mirror'&&player.position.z>0){
   target.set(player.position.x<0?-5:5,.2,.8);
 }
 game.walkTo=auto?id:null;
 Object.assign(orbitViews.island,{yaw:.12,pitch:.68,distance:innerWidth<850?21:17,overview:false});
}
const journeys=createJourneys({island,player,read:()=>data,save:persist,spots,open:openJourney,
 close:()=>$('#close').click(),walk:travelToSite,notify:toast,
 ask:question=>{game.question=question;featureUsage.open('master');$('#interaction').hidden=true;masterAnswer();}
});
const journeyNames={omen:['五行小岛异象','Elemental signs'],guardian:['十二时辰神明','Guardians'],home:['风水家园','Feng shui garden'],mirror:['平行人生镜','Life mirror']};
function journeyMenu(){
 if(!game.active||game.ritual||game.dialogue||grove.busy()||caishen.busy())return;
 const root=openJourney(getLanguage()==='en'?'Island encounters':'小岛奇遇');
 for(const [id,names] of Object.entries(journeyNames)){
   const b=document.createElement('button');b.className='member-secondary';b.textContent=names[getLanguage()==='en'?1:0];
   b.onclick=()=>{$('#close').click();travelToSite(id);};root.append(b);
 }
}
const journeyEntry=document.createElement('button');
journeyEntry.innerHTML='✦<span>小岛奇遇</span>';journeyEntry.onclick=()=>{closeMobileMenu();journeyMenu();};
mobileSheet.querySelector('.mobile-places').append(journeyEntry);
const blessings=blessingGame({machine,membership,read:()=>data,notify:toast});
const updateBeforeJourneys=update;
update=function(dt){
 updateBeforeJourneys(dt);
 const active=game.active&&game.location==='island';
 journeys.update(dt,active);
 blessings.update(dt,membership.state().user?.id);
 if(active&&game.walkTo==='mirror'&&player.position.distanceTo(target)<.15){
   if(target.z===.8)target.z=-9;
   else if(target.z===-9)target.set(spots.mirror.x,.2,spots.mirror.z);
 }
 if(active&&game.walkTo&&game.near===game.walkTo&&player.position.distanceTo(target)<.15&&$('#modal').hidden&&!game.ritual&&!game.dialogue&&!grove.busy()&&!caishen.busy()){
   journeys.interact(game.walkTo);
 }
};
const beforeJourneyState=window.render_game_to_text;
window.render_game_to_text=()=>JSON.stringify({...JSON.parse(beforeJourneyState()),journeys:journeys.state(),blessings:blessings.state()});
