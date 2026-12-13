import * as THREE from 'three';
export const PRESETS=[
{id:'sunny',name:'初晴',tag:'把晴天装进口袋',hairStyle:'long',outfit:'hoodie',accessory:'flower',coat:'#78abc3',hair:'#604337',skin:'#e2ae86',accent:'#f7ebc9'},
{id:'bamboo',name:'竹青',tag:'一身清风，一路从容',hairStyle:'short',outfit:'robe',accessory:'satchel',coat:'#8fa88d',hair:'#343b35',skin:'#f0c7a1',accent:'#e9dfb9'},
{id:'peach',name:'桃夭',tag:'让小小心愿开成花',hairStyle:'buns',outfit:'dress',accessory:'ribbon',coat:'#d89398',hair:'#704b3e',skin:'#f0c7a1',accent:'#fff0d5'},
{id:'star',name:'星澜',tag:'循着星光，找到方向',hairStyle:'ponytail',outfit:'cape',accessory:'moon',coat:'#788aa8',hair:'#393746',skin:'#bc8765',accent:'#e8ce87'},
{id:'orange',name:'橙野',tag:'带着好奇，去见世界',hairStyle:'spiky',outfit:'jacket',accessory:'glasses',coat:'#d69a53',hair:'#855a39',skin:'#dfb089',accent:'#f7ead1'}];
export const HAIRS=[['long','长直发'],['short','清爽短发'],['buns','双丸子'],['ponytail','高马尾'],['spiky','蓬松短发']];
export const OUTFITS=[['hoodie','云朵卫衣'],['robe','清风交领'],['dress','花间裙装'],['cape','观星斗篷'],['jacket','山野外套']];
export const ACCESSORIES=[['none','不佩戴'],['flower','小花发夹'],['satchel','旅行挎包'],['ribbon','蝴蝶结'],['moon','月牙胸针'],['glasses','圆框眼镜']];
export function createAvatar(options={}){
 const a={...PRESETS.find(p=>p.id===options.preset)||PRESETS[0],...options};const g=new THREE.Group();g.userData.avatar={...a};
 const materials=new Map();const mat=c=>{if(!materials.has(c))materials.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.88}));return materials.get(c)};
 const add=(geometry,color,x,y,z,sx=1,sy=1,sz=1,parent=g)=>{const m=new THREE.Mesh(geometry,mat(color));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m};
 const ball=(color,x,y,z,sx,sy,sz)=>add(new THREE.SphereGeometry(1,32,24),color,x,y,z,sx,sy,sz);
 const tube=(r1,r2,h,c,x,y,z)=>add(new THREE.CylinderGeometry(r1,r2,h,32),c,x,y,z);
 const arc=(c,r,start,end,x,y,z,thick=.015)=>{const points=[];for(let i=0;i<=24;i++){const t=start+(end-start)*i/24;points.push(new THREE.Vector3(Math.cos(t)*r,Math.sin(t)*r,0))}return add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),24,thick,8,false),c,x,y,z)};
 // Two short legs, rounded shoes and a soft, slightly pear-shaped torso.
 for(const x of [-.19,.19]){tube(.115,.1,.35,'#4c5765',x,.28,0);ball('#76523c',x,.12,.075,.15,.105,.23);const side=Math.sign(x);
   const sleeve=ball(a.coat,side*.43,.69,.015,.13,.28,.14);
   const hand=ball(a.skin,side*.45,.49,.04,.105,.13,.11);
   const shoulder=new THREE.Group();shoulder.position.set(side*.42,.93,0);g.add(shoulder);
   shoulder.attach(sleeve);shoulder.attach(hand);
   if(side<0){shoulder.name='ribbon-shoulder';hand.name='ribbon-hand';}
 }
 tube(.29,.4,.61,a.coat,0,.67,0);ball(a.coat,0,.9,0,.32,.19,.24);tube(.12,.13,.15,a.skin,0,1.03,0);
 // A large rounded head, expressive eyes with iris rings and catchlights.
 const faceWidth=a.face==='round'?1.07:a.face==='soft'?.96:1;
 ball(a.skin,0,1.63,.025,.67*faceWidth,.63,.57);for(const x of [-.65,.65])ball(a.skin,x*faceWidth,1.6,0,.09,.14,.085);
 for(const x of [-.255,.255]){ball('#5b4137',x,1.64,.535,.151,.193,.041);ball('#fff5e3',x,1.64,.566,.132,.171,.028);ball('#62483b',x,1.635,.591,.104,.143,.018);ball('#29292c',x,1.64,.605,.078,.12,.012);ball('#fffdf5',x-.027,1.689,.618,.035,.046,.008);ball('#fffdf5',x+.031,1.592,.617,.013,.016,.005);ball('#d78f85',x*1.53,1.43,.51,.105,.046,.014);const brow=ball(a.hair,x,1.88,.51,.12,.022,.025);brow.rotation.z=x<0?.06:-.06;}
 ball('#c68b68',0,1.47,.586,.058,.035,.023);arc('#775042',.12,Math.PI*1.12,Math.PI*1.88,0,1.39,.575,.012);
 // Smooth hair shell plus distinct silhouettes for the five hairstyles.
 add(new THREE.SphereGeometry(1,32,24,0,Math.PI*2,0,1.32),a.hair,0,1.65,-.035,.705,.66,.61);
 ball(a.hair,0,1.68,-.24,.68,.59,.39);
 if(a.hairStyle==='long'){ball(a.hair,0,1.3,-.35,.65,.68,.25);for(const x of [-.58,.58])ball(a.hair,x,1.39,-.035,.15,.55,.19);for(let i=0;i<4;i++){const b=ball(a.hair,-.36+i*.23,2.0,.39,.21,.17,.17);b.rotation.z=-.22;}}
 if(a.hairStyle==='short'){for(let i=0;i<4;i++){const b=ball(a.hair,-.38+i*.24,2.01,.4,.22,.16,.17);b.rotation.z=-.3;}for(const x of [-.6,.6])ball(a.hair,x,1.76,.03,.1,.22,.16);}
 if(a.hairStyle==='buns'){for(const x of [-.57,.57]){ball(a.hair,x,2.12,-.1,.26,.26,.25);tube(.24,.24,.06,a.accent,x,2.12,-.1);}for(const x of [-.32,0,.32])ball(a.hair,x,2.01,.39,.2,.16,.17);}
 if(a.hairStyle==='ponytail'){ball(a.hair,0,2.1,-.45,.27,.26,.26);ball(a.hair,0,1.67,-.64,.26,.55,.25);ball(a.accent,0,2.12,-.47,.29,.06,.28);for(const x of [-.35,-.08,.2]){const m=ball(a.hair,x,2,.39,.22,.17,.16);m.rotation.z=-.3;}}
 if(a.hairStyle==='spiky'){for(let i=0;i<7;i++){const x=-.52+i*.17;const m=ball(a.hair,x,2.08+Math.sin(i*2)*.08,.22,.19,.23,.24);m.rotation.z=-.4+i*.13;}for(const x of [-.6,.6])ball(a.hair,x,1.78,0,.11,.2,.18);}
 if(a.outfit==='hoodie'){tube(.18,.24,.065,a.accent,0,.99,0);ball(a.coat,0,.49,.318,.24,.1,.025);for(const x of [-.085,.085])tube(.012,.012,.15,a.accent,x,.85,.292);}
 if(a.outfit==='robe'){tube(.32,.43,.24,a.coat,0,.47,0);const l=add(new THREE.BoxGeometry(.055,.43,.025),a.accent,-.055,.82,.32);l.rotation.z=.65;const r=add(new THREE.BoxGeometry(.05,.35,.025),a.accent,.06,.85,.32);r.rotation.z=-.65;tube(.35,.35,.08,'#687c63',0,.57,0);ball(a.accent,.07,.56,.35,.08,.04,.025);}
 if(a.outfit==='dress'){tube(.28,.48,.49,a.coat,0,.54,0);tube(.46,.48,.055,a.accent,0,.31,0);tube(.3,.31,.065,a.accent,0,.77,0);for(let i=0;i<3;i++)ball(a.accent,0,.87-i*.1,.32,.025,.025,.02);}
 if(a.outfit==='cape'){add(new THREE.SphereGeometry(1,32,20,0,Math.PI*2,0,1.8),a.coat,0,.83,-.15,.47,.35,.39);tube(.17,.19,.07,a.accent,0,1.0,0);for(let i=0;i<3;i++)ball(a.accent,0,.78-i*.13,.35,.022,.022,.02);}
 if(a.outfit==='jacket'){add(new THREE.BoxGeometry(.15,.52,.04),a.accent,0,.7,.31);for(const x of [-.21,.21]){ball('#bc7e3f',x,.61,.29,.11,.08,.035);const collar=add(new THREE.BoxGeometry(.13,.22,.05),a.accent,x*.55,.93,.3);collar.rotation.z=x<0?-.45:.45;}ball('#9a784e',0,.72,-.29,.31,.31,.15);}
 if(a.accessory==='flower'){for(let i=0;i<5;i++){const t=i*Math.PI*2/5;ball('#f5e1aa',.57+Math.cos(t)*.075,1.94+Math.sin(t)*.075,.32,.055,.055,.025)}ball('#c9974d',.57,1.94,.35,.04,.04,.02);}
 if(a.accessory==='satchel'){const strap=add(new THREE.BoxGeometry(.05,.67,.025),'#b99b67',0,.73,.36);strap.rotation.z=-.7;ball('#bd9b67',.34,.45,.2,.17,.17,.11);ball(a.accent,.34,.48,.29,.15,.07,.025);}
 if(a.accessory==='ribbon'){for(const x of [-.11,.11]){const bow=ball(a.accent,x,2.16,.17,.14,.09,.06);bow.rotation.z=x<0?-.3:.3}ball(a.coat,0,2.16,.23,.05,.05,.03);}
 if(a.accessory==='moon'){arc(a.accent,.09,Math.PI*.35,Math.PI*1.7,.19,.88,.345,.027);ball(a.accent,.27,.92,.36,.018,.018,.015);}
 if(a.accessory==='glasses'){for(const x of [-.255,.255])arc('#735e48',.177,0,Math.PI*2,x,1.64,.635,.016);arc('#735e48',.075,0,Math.PI,-0,1.64,.635,.013);}
 return g;
}
export function disposeAvatar(g){const mats=new Set();g.traverse(o=>{if(o.isMesh){o.geometry.dispose();mats.add(o.material)}});mats.forEach(m=>m.dispose())}
