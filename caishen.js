import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const minute=60000, dayMs=1440*minute, offset=8*60*minute;
const paths=[[1,13],[-8,9],[8,-4],[-9,-3],[7,14],[-8,19],[4,4]];
const slips=[
 ['小满','Enough for today','先把手边的一件事做圆满，细水也能养出一池莲。','Finish one small thing well. A quiet stream can feed a whole lotus pond.','愿你手中有余，心里有底。','May you have a little to spare and peace of mind.'],
 ['结善缘','An open door','今天记得谢谢那个帮过你的人。有些好机会，是从一句问候开始的。','Thank someone who helped you. A simple hello can open a door.','愿你来往有暖意，合作遇知音。','May you find warmth in good company.'],
 ['聚沙','Grain by grain','把一笔容易忘的小开销记下来，零钱也值得有个去处。','Write down one little expense you often forget. Even small coins deserve a place.','愿你的积累，慢慢长成喜欢的日子。','May small savings grow into days you love.'],
 ['识宝','A hidden treasure','翻翻手边闲置的东西，说不定今天需要的那件，早就在家里了。','Look through what you already own. What you need today might be waiting at home.','愿你眼里有光，识得手中宝。','May you notice the treasures already in your hands.'],
 ['留白','Room to breathe','遇到心动的东西，先绕小岛走一圈。回来还喜欢，再做决定。','When something catches your eye, take a stroll around the island before deciding.','愿你每次选择都从容。','May each choice come easily to you.'],
 ['巧手','A skill to share','把你拿手的小本事展示给一个人，也听听对方的想法。','Share a small skill with someone today and hear what they think.','愿你的用心，遇上欣赏它的人。','May someone recognize the care in your work.'],
 ['丰禾','A good harvest','看一眼最近做成的小事，给那个管用的办法再留点时间。','Think of one thing that went well lately. Make a little more room for what worked.','愿你耕耘有喜，收获有时。','May your work bring joy in its season.']
];
function hash(text){
 let n=2166136261;
 for(const c of text)n=Math.imul(n^c.charCodeAt(0),16777619);
 return n>>>0;
}
export function wealthDay(now){return Math.floor((now+offset)/dayMs);}
export function wealthVisits(day){
 const midnight=day*dayMs-offset;
 return paths.map((_,i)=>{
   const from=Math.floor(i*1440/7),until=Math.floor((i+1)*1440/7);
   const start=midnight+(from+2+hash(day+'/hour/'+i)%(until-from-14))*minute;
   return {day,start,end:start+10*minute,place:hash(day+'/place/'+i)%paths.length};
 });
}

// Bake the costume into one mesh and the moving sleeve and scepter into another.
export function wealthFigure(){
 const red=0xc82e25,gold=0xffbf35,jade=0x39986d,hair=0x372923,skin=0xffbb88;
 const parts=[],armParts=[];
 function piece(list,g,color,x,y,z,sx=1,sy=1,sz=1,angle=0){
   if(g.index)g=g.toNonIndexed();
   g.deleteAttribute('uv');g.scale(sx,sy,sz);g.rotateZ(angle);g.translate(x,y,z);
   g.computeVertexNormals();
   const rgb=new THREE.Color(color),a=new Float32Array(g.attributes.position.count*3);
   for(let j=0;j<a.length;j+=3)rgb.toArray(a,j);
   g.setAttribute('color',new THREE.BufferAttribute(a,3));list.push(g);
 }
 const orb=(list,c,x,y,z,a,b,d,rot=0)=>piece(list,new THREE.IcosahedronGeometry(1,1),c,x,y,z,a,b,d,rot);
 const cone=(list,c,x,y,z,top,base,h)=>piece(list,new THREE.CylinderGeometry(top,base,h,12),c,x,y,z);
 function stroke(list,c,points,r){
   const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
   piece(list,new THREE.TubeGeometry(curve,10,r,6,false),c,0,0,0);
 }
 for(const s of [-1,1]){
   cone(parts,hair,s*.28,.31,0,.145,.14,.27);
   orb(parts,hair,s*.28,.15,.12,.24,.16,.31);
 }
 cone(parts,gold,0,.43,0,.65,.7,.1);cone(parts,red,0,.91,0,.43,.72,.94);
 cone(parts,jade,0,.86,0,.6,.62,.13);
 orb(parts,gold,0,.86,.59,.15,.12,.06);
 for(const s of [-1,1]){
   stroke(parts,gold,[[s*.35,1.41,.25],[s*.22,1.25,.44],[0,1.1,.52]],.045);
   orb(parts,skin,s*.54,1.96,0,.13,.2,.14);
 }
 orb(parts,skin,0,1.99,0,.61,.62,.54);
 for(const s of [-1,1]){
   stroke(parts,hair,[[s*.1,2.04,.515],[s*.23,2.10,.505],[s*.34,2.04,.455]],.026);
   stroke(parts,hair,[[s*.11,1.91,.54],[s*.27,1.81,.53],[s*.41,1.86,.44]],.043);
   orb(parts,0xf18c72,s*.39,1.94,.4,.1,.055,.04);
   orb(parts,hair,s*.23,2.20,.47,.135,.041,.033,s*.16);
 }
 orb(parts,skin,0,1.98,.54,.102,.09,.093);
 orb(parts,0x8b3028,0,1.83,.53,.127,.086,.035);
 orb(parts,hair,0,1.58,.44,.26,.29,.16,-.18);
 orb(parts,hair,.09,1.41,.48,.16,.23,.105,-.35);
 orb(parts,red,0,2.48,-.03,.65,.39,.54);
 cone(parts,gold,0,2.34,0,.59,.61,.105);
 orb(parts,gold,0,2.46,.49,.16,.18,.06);
 orb(parts,jade,0,2.47,.54,.108,.13,.054);
 for(const s of [-1,1]){
   stroke(parts,gold,[[s*.48,2.37,0],[s*.72,2.53,0],[s*.92,2.5,0],[s*.98,2.63,0],[s*.84,2.64,0]],.06);
   orb(parts,jade,s*.83,2.4,0,.055,.065,.055);
   piece(parts,new THREE.ConeGeometry(.08,.23,8),red,s*.83,2.24,0,1,-1,1);
 }
 orb(parts,red,-.54,1.22,.12,.27,.32,.27,-.5);
 orb(parts,skin,-.66,1.21,.42,.21,.16,.19);
 orb(parts,gold,-.66,1.4,.49,.37,.18,.23);
 orb(parts,0xffcf49,-.66,1.48,.49,.17,.14,.15);
 for(const s of [-1,1])orb(parts,gold,-.66+s*.27,1.49,.49,.1,.16,.18,-s*.52);
 orb(armParts,red,.12,-.11,.05,.25,.31,.25,.5);
 orb(armParts,gold,.27,-.16,.16,.2,.17,.18);
 stroke(armParts,gold,[[.26,-.26,.23],[.34,.02,.25],[.42,.32,.24],[.55,.49,.23]],.062);
 for(const [x,y,r] of [[.41,.48,.12],[.56,.55,.15],[.69,.47,.11]]){
   orb(armParts,gold,x,y,.24,r,r,.08);
   orb(armParts,jade,x,y,.3,r*.72,r*.72,.06);
 }
 orb(armParts,skin,.30,-.08,.24,.13,.13,.135);
 for(const s of [-1,1]){
   stroke(parts,gold,[[0,.78,.62],[s*.19,.64,.61],[s*.48,.44,.5]],.023);
   stroke(parts,gold,[[s*.28,2.36,.53],[s*.41,2.49,.38],[s*.5,2.57,.22]],.032);
   orb(parts,gold,s*.29,.85,.53,.045,.075,.033);
 }
 orb(parts,jade,0,.86,.65,.098,.077,.035);
 orb(parts,gold,0,.69,.64,.049,.052,.04);
 piece(parts,new THREE.CylinderGeometry(.03,.067,.2,8),red,0,.56,.65);
 const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.68,flatShading:true});
 function bake(list){const mesh=new THREE.Mesh(mergeGeometries(list),material);mesh.castShadow=true;for(const g of list)g.dispose();return mesh;}
 const root=new THREE.Group(),arm=bake(armParts);
 arm.position.set(.42,1.36,.03);root.add(bake(parts),arm);return {root,arm};
}

export function createCaishen({island,camera,show}){
 const {root,arm}=wealthFigure();island.add(root);root.visible=false;
 const glow=new THREE.PointLight(0xffdfaa,12,6);glow.position.set(1,3,2.3);root.add(glow);
 const coins=new THREE.InstancedMesh(new THREE.TorusGeometry(.094,.035,5,10),new THREE.MeshStandardMaterial({color:0xffc52f,emissive:0xbd730c,emissiveIntensity:.5}),28);
 coins.frustumCulled=false;root.add(coins);coins.visible=false;
 const pose=new THREE.Object3D(),focus=new THREE.Vector3(),aim=new THREE.Vector3();
 let day,visits=[],visit=null,ritual=null;
 function current(now){
   const today=wealthDay(now);if(today!==day){day=today;visits=wealthVisits(day);}
   return visits.find(v=>v.start<=now&&now<v.end);
 }
 function update(dt,enabled,owner){
   if(!enabled||!owner||ritual&&owner!==ritual.owner){ritual=null;visit=null;root.visible=false;coins.visible=false;return;}
   visit=ritual?.visit||current(Date.now());
   root.visible=Boolean(visit);if(!visit)return;
   const [x,z]=paths[visit.place];root.position.set(x,.24,z);
   if(!ritual){arm.rotation.z=.06*Math.sin(performance.now()/520);coins.visible=false;return;}
   ritual.time+=dt;
   const t=ritual.time;arm.rotation.z=-.10+.35*Math.sin(Math.min(1,t/.65)*Math.PI/2)+.36*Math.sin(t*9);
   root.getWorldPosition(focus);focus.y+=1.55;
   aim.copy(focus);aim.x+=1.65;aim.y+=.68;aim.z+=innerWidth<600?5.35:4.85;
   const blend=Math.min(1,t/.38);
   camera.position.lerpVectors(ritual.cameraStart,aim,blend*blend*(3-2*blend));camera.lookAt(focus);camera.updateMatrixWorld();
   coins.visible=t>.55;
   for(let i=0;i<coins.count;i++){
     const age=t-.55-(i%7)*.095,angle=i*2.4,spread=.85+(i%4)*.46;
     pose.scale.setScalar(age>0&&age<1.7?1:0);
     pose.position.set(.45+Math.cos(angle)*age*spread,2+3*age-2.55*age*age,.4+Math.sin(angle)*age*spread);
     pose.rotation.set(age*5+i,age*4,angle);pose.updateMatrix();coins.setMatrixAt(i,pose.matrix);
   }
   coins.instanceMatrix.needsUpdate=true;
   if(t>=2.75){const {owner,visit}=ritual;ritual=null;coins.visible=false;show(visit.day,hash(owner+'/'+visit.day)%slips.length);}
 }
 function tap(ray,owner){
   if(ritual)return true;
   if(!owner||!root.visible||current(Date.now())!==visit||!ray.intersectObjects(root.children.filter(o=>o!==coins),false).length)return false;
   ritual={visit,owner,time:0,cameraStart:camera.position.clone()};return true;
 }
 function state(){
   if(!root.visible)return {visible:false};
   focus.set(0,1.9,.2);root.localToWorld(focus).project(camera);
   return {visible:true,phase:ritual?'blessing':'visiting',screen:{x:(focus.x+1)*innerWidth/2,y:(1-focus.y)*innerHeight/2}};
 }
 return {update,tap,state,busy:()=>Boolean(ritual)};
}
export function wealthSlip(index,en){const s=slips[index],i=en?1:0;return [s[i],s[2+i],s[4+i]];}
