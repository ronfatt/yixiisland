import {bindCanvasLanguage} from './i18n.js';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {WORLD} from './world-config.js';
export const PAGODA={levels:9,height:12.4,baseRadius:2.05};
export function buildPagoda(parent){
 const root=new THREE.Group();root.name='nine-storey-heavenly-pagoda';root.position.set(WORLD.tower.x,.2,WORLD.tower.z);parent.add(root);
 const colors={stone:'#c5bda6',edge:'#e4d9be',wall:'#f5e3bd',wood:'#553b2e',red:'#9f4330',roof:'#237f73',ridge:'#65aa91',gold:'#d2aa5b',window:'#c59451'};const materials=new Map();
 function material(c){if(!materials.has(c))materials.set(c,new THREE.MeshStandardMaterial({color:c,roughness:c===colors.gold?.5:.86,metalness:c===colors.gold?.18:0,flatShading:true}));return materials.get(c);}
 const add=(geo,c,x=0,y=0,z=0,p=root)=>{const m=new THREE.Mesh(geo,material(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m;};
 const cyl=(r1,r2,h,c,x,y,z,n=8)=>{const g=new THREE.CylinderGeometry(r1,r2,h,n,1,false,Math.PI/8);return add(g,c,x,y,z);};
 const box=(w,h,d,c,x,y,z,p=root)=>add(new THREE.BoxGeometry(w,h,d),c,x,y,z,p);
 function line(points,c,r=.022){return add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),Math.max(8,points.length*3),r,4,false),c);}
 function arch(w,h){const shape=new THREE.Shape();shape.moveTo(-w/2,0);shape.lineTo(w/2,0);shape.lineTo(w/2,h-w/2);shape.absarc(0,h-w/2,w/2,0,Math.PI,false);shape.closePath();return new THREE.ExtrudeGeometry(shape,{depth:.035,bevelEnabled:false,curveSegments:6});}
 // Three stepped octagonal terraces and carved banding.
 cyl(2.05,2.15,.16,colors.stone,0,.08,0);cyl(1.89,1.98,.18,colors.edge,0,.25,0);cyl(1.75,1.85,.22,colors.stone,0,.45,0);cyl(1.86,1.86,.08,colors.edge,0,.6,0);
 for(let i=0;i<3;i++)box(1.16,.14,.42,colors.edge,0,.1+i*.14,2.03-i*.28);
 const nightBulbs=[];const profile=[{r:1,y:.1},{r:.88,y:.03},{r:.64,y:.25},{r:.42,y:.48}];
 for(let level=0;level<9;level++){
  const y=.66+level*1.12,r=1.2-level*.065,eave=r+.49-level*.012;
  cyl(r,r,.82,colors.wall,0,y+.41,0);cyl(r+.12,r+.12,.08,colors.wood,0,y+.04,0);cyl(r+.23,r+.23,.065,colors.edge,0,y+.1,0);
  // Recessed arched windows, fine latticework and corner columns on all eight faces.
  for(let side=0;side<8;side++){
   const a=side*Math.PI/4,faceR=r*Math.cos(Math.PI/8);const panel=new THREE.Group();panel.position.set(Math.sin(a)*faceR,y+.2,Math.cos(a)*faceR);panel.rotation.y=a;root.add(panel);
   const door=level===0&&side===0;const w=door?.48:.28,h=door?.57:.43;
   add(arch(w+.09,h+.055),colors.wood,0,-.015,.012,panel);add(arch(w,h),door?colors.red:colors.window,0,0,.055,panel);
   for(const x of [-w/4,w/4])box(.018,h*.65,.025,colors.gold,x,h*.33,.1,panel);
   box(w,.018,.025,colors.wood,0,h*.48,.105,panel);
   if(door){box(.025,.48,.025,colors.gold,0,.24,.115,panel);for(const x of [-.07,.07])add(new THREE.TorusGeometry(.037,.009,4,12),colors.gold,x,.26,.13,panel);}
   const corner=a+Math.PI/8,cx=Math.sin(corner)*r,cz=Math.cos(corner)*r;
   cyl(.045,.057,.78,colors.red,cx,y+.4,cz,8);cyl(.065,.065,.055,colors.gold,cx,y+.08,cz,8);
   const rail=r+.17;const ra=a-Math.PI/8+.04,rb=a+Math.PI/8-.04;
   // Leave the south-facing ground-level entrance open.
   if(level>0||side!==0){line([[Math.sin(ra)*rail,y+.3,Math.cos(ra)*rail],[Math.sin(rb)*rail,y+.3,Math.cos(rb)*rail]],colors.gold,.018);for(const angle of [ra,(ra+rb)/2,rb])cyl(.018,.021,.21,colors.edge,Math.sin(angle)*rail,y+.2,Math.cos(angle)*rail,6);}
   const bracket=new THREE.Group();bracket.position.set(Math.sin(a)*r,y+.78,Math.cos(a)*r);bracket.rotation.y=a;root.add(bracket);box(.17,.075,.32,colors.wood,0,0,.06,bracket);box(.25,.065,.19,colors.gold,0,.08,.12,bracket);
  }
  // Four octagonal roof rings create concave slopes and upturned corners.
  const positions=[],indices=[],base=y+.88;
  for(const ring of profile)for(let i=0;i<16;i++){const a=Math.PI/8+i*Math.PI/8,corner=i%2===0,factor=corner?1:Math.cos(Math.PI/8);positions.push(Math.sin(a)*eave*ring.r*factor,base+ring.y+(corner&&ring.r===1?.13:0),Math.cos(a)*eave*ring.r*factor);}
  for(let j=0;j<3;j++)for(let i=0;i<16;i++){const a=j*16+i,b=j*16+(i+1)%16;indices.push(a,b,a+16,b,b+16,a+16);}
  const roof=new THREE.BufferGeometry();roof.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));roof.setIndex(indices);roof.computeVertexNormals();const roofMesh=add(roof,colors.roof);roofMesh.material.side=THREE.DoubleSide;
  const edge=[];for(let i=0;i<=16;i++){const a=Math.PI/8+i*Math.PI/8,corner=i%2===0;edge.push([Math.sin(a)*eave*(corner?1:Math.cos(Math.PI/8)),base+.1+(corner?.13:0),Math.cos(a)*eave*(corner?1:Math.cos(Math.PI/8))]);}line(edge,colors.gold,.025);
  for(let side=0;side<8;side++){const a=Math.PI/8+side*Math.PI/4;line(profile.map(p=>[Math.sin(a)*eave*p.r,base+p.y+(p.r===1?.13:0)+.015,Math.cos(a)*eave*p.r]),colors.ridge,.023);
   const x=Math.sin(a)*eave,z=Math.cos(a)*eave;cyl(.012,.012,.14,colors.gold,x,base+.02,z,6);add(new THREE.ConeGeometry(.055,.085,6),colors.gold,x,base-.08,z);if(side%2===0)nightBulbs.push({x:x*.98,y:base+.15,z:z*.98,color:level%3===0?'#ffdaa0':'#97d8cf',r:.055});
  }
 }
 // Lotus finial, stacked rings, slender spire and pearl.
 const top=11.14;cyl(.35,.52,.19,colors.gold,0,top,0);for(let i=0;i<8;i++){const a=i*Math.PI/4;const petal=add(new THREE.SphereGeometry(1,8,6),colors.gold,Math.sin(a)*.29,top+.16,Math.cos(a)*.29);petal.scale.set(.12,.23,.12);petal.rotation.z=-Math.sin(a)*.35;petal.rotation.x=Math.cos(a)*.35;}
 cyl(.12,.22,.55,colors.gold,0,top+.43,0);for(let i=0;i<4;i++)cyl(.22-i*.027,.22-i*.027,.045,colors.gold,0,top+.24+i*.15,0,16);cyl(.015,.07,.49,colors.gold,0,top+.9,0);add(new THREE.SphereGeometry(.105,12,8),colors.gold,0,top+1.15,0);
 // Keep the tower name as a readable relief plaque.
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=160;const ctx=canvas.getContext('2d');ctx.fillStyle='#553b2e';ctx.fillRect(0,0,512,160);ctx.strokeStyle='#d2aa5b';ctx.lineWidth=8;ctx.strokeRect(10,10,492,140);ctx.fillStyle='#f5dda0';ctx.font='bold 104px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('天运塔',256,87);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;bindCanvasLanguage(canvas,'HEAVENLY TOWER',texture,'#553b2e','#f5dda0');const plaqueMat=new THREE.MeshStandardMaterial({map:texture,roughness:.8});const plaque=new THREE.Mesh(new THREE.BoxGeometry(.95,.28,.04),plaqueMat);plaque.position.set(0,.5,1.88);root.add(plaque);
 // Merge static surfaces by material: detail does not mean hundreds of draw calls.
 root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),groups=new Map(),original=[];root.traverse(o=>{if(!o.isMesh||o===plaque)return;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));for(const key of Object.keys(g.attributes))if(!['position','normal'].includes(key))g.deleteAttribute(key);if(!groups.has(o.material))groups.set(o.material,[]);groups.get(o.material).push(g);original.push(o);});original.forEach(o=>o.parent.remove(o));for(const [m,list]of groups){const mesh=new THREE.Mesh(mergeGeometries(list,false),m);mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);list.forEach(g=>g.dispose());}
 const halo=new THREE.Mesh(new THREE.TorusGeometry(1.9,.024,6,64),new THREE.MeshBasicMaterial({color:'#ffd78d',transparent:true,opacity:.75}));halo.rotation.x=Math.PI/2;halo.visible=false;root.add(halo);
 root.userData.nightBulbs=nightBulbs;root.userData.pagoda={...PAGODA,staticDrawCalls:groups.size+1};return {root,halo};
}
