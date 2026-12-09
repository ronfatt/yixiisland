import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export function createKoiPond(parent){
 const group=new THREE.Group();group.name='wishing-pond-koi';parent.add(group);
 const geometry=new THREE.SphereGeometry(1,12,8),colors=['#fff1d9','#ed6b34','#edb743','#293e48'];const mats=colors.map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.55,flatShading:true,emissive:c,emissiveIntensity:.08}));
 function finGeometry(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,-.12,0,-.16,-.02,.012,-.11,0,0,0,.02,.012,-.11,.12,0,-.16],3));g.computeVertexNormals();return g;}const tailGeo=finGeometry(),tailMat=mats[1].clone();tailMat.side=THREE.DoubleSide;
 const fish=Array.from({length:6},(_,i)=>{const root=new THREE.Group();group.add(root);const pieces=new Map();const transform=new THREE.Object3D();function oval(index,x,y,z,sx,sy,sz){transform.position.set(x,y,z);transform.scale.set(sx,sy,sz);transform.updateMatrix();const g=geometry.clone().applyMatrix4(transform.matrix);if(!pieces.has(index))pieces.set(index,[]);pieces.get(index).push(g);}
 const body=i===2?2:i===4?1:0;oval(body,0,0,0,.105,.052,.25);oval(body,0,.005,.17,.08,.048,.09);
 if(body===0){oval(1,-.015,.045,.12,.065,.017,.075);oval(i===5?3:1,.015,.046,-.065,.075,.015,.08);if(i===3)oval(3,-.03,.052,.025,.04,.009,.035);}
 for(const sign of [-1,1]){oval(3,sign*.057,.032,.205,.013,.012,.014);oval(body,sign*.11,-.012,.025,.07,.009,.09);}
 for(const [index,list]of pieces){root.add(new THREE.Mesh(mergeGeometries(list,false),mats[index]));list.forEach(g=>g.dispose());}
 const tail=new THREE.Mesh(tailGeo,tailMat);tail.position.z=-.22;root.add(tail);root.scale.setScalar(.85+(i%3)*.12);return {root,tail,phase:i*Math.PI/3,radius:.65+(i%3)*.34,speed:(i%2?-.15:.13)*(1+i*.08)};});
 // A thin transparent surface leaves the fish visible beneath the rim.
 const surface=new THREE.Mesh(new THREE.CircleGeometry(2.02,48),new THREE.MeshStandardMaterial({color:'#80ded9',transparent:true,opacity:.15,roughness:.3,depthWrite:false,side:THREE.DoubleSide}));surface.rotation.x=-Math.PI/2;surface.position.y=.5;group.add(surface);
 let elapsed=0;function update(dt){elapsed+=Math.min(dt,.1);fish.forEach((f,i)=>{const a=f.phase+elapsed*f.speed,r=f.radius+.07*Math.sin(elapsed*.22+i);f.root.position.set(Math.cos(a)*r,.395+Math.sin(elapsed*.7+i)*.004,Math.sin(a)*r*.78);const dx=-Math.sin(a)*f.speed,dz=Math.cos(a)*f.speed*.78;f.root.rotation.y=Math.atan2(dx,dz);f.tail.rotation.y=Math.sin(elapsed*4.3+i)*.38;});}
 update(0);return {update,state:()=>({count:fish.length,fish:fish.map(f=>({x:+f.root.position.x.toFixed(3),z:+f.root.position.z.toFixed(3),tail:+f.tail.rotation.y.toFixed(3)}))})};
}
