import * as THREE from 'three';
import {sampleDayCycle} from './shared/day-cycle.js';
import {WORLD} from './world-config.js';
export function createDayNight({scene,island,interior,hemisphere,sun,water,shore,temple,gate,tower,stall,tara,zodiac,onTime=()=>{}}){
 const outdoor=new THREE.Group();outdoor.name='island-night-lights';island.add(outdoor);
 const bulbs=[],pools=[];const palette=['#ffc56d','#ff8db3','#86dfed','#b7a1ff','#99eab7'];
 const bulbGeo=new THREE.IcosahedronGeometry(.12,1),poleMat=new THREE.MeshStandardMaterial({color:'#69503c',roughness:1});
 function bulb(x,y,z,color,r=.12){bulbs.push({x,y,z,color,r});}
 function pool(x,z,color,r=2,y=.34){pools.push({x,z,color,r,y});}
 function strand(points,colorIndex=0){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const line=new THREE.Mesh(new THREE.TubeGeometry(curve,24,.022,4,false),poleMat);outdoor.add(line);for(let i=0;i<=12;i++){const p=curve.getPoint(i/12);bulb(p.x,p.y-.07,p.z,palette[(i+colorIndex)%palette.length],.11);}}
 // Discreet colored eave lights; all coordinates are island-local.
 for(const x of [-3.5,-2.5,-1.5,0,1.5,2.5,3.5])bulb(x,4.35,-.52,'#ffd58a',.09);
 for(const x of [-3.8,-2.5,-1.3,0,1.3,2.5,3.8])bulb(x,5.11,11.9,palette[Math.abs(Math.round(x*2))%5],.085);
 for(const z of [1,6,11.5])for(const x of [-2.3,2.8]){bulb(x,2.98,z,'#ffc66d',.32);pool(x,z,'#ffb766',2.1);}
 for(const x of [-2.1,2.1]){bulb(x,3.53,-.7,'#ff9e68',.24);pool(x,-.6,'#ffc46d',2.6);}
 pool(0,-.8,'#ffc56d',4);pool(0,11.5,'#ffb47b',3.6);
 for(const b of tower.userData.nightBulbs||[])bulb(WORLD.tower.x+b.x,b.y+.2,WORLD.tower.z+b.z,b.color,b.r);
 pool(WORLD.tower.x,WORLD.tower.z,'#a090ff',4.1);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;bulb(WORLD.tara.x+Math.cos(a)*4,6.6,WORLD.tara.z+Math.sin(a)*3.4,'#b0f0c3',.13);}
 pool(WORLD.tara.x,WORLD.tara.z,'#80eec4',5,.55);pool(WORLD.tara.x,WORLD.tara.approachZ,'#b5e4bb',2.8);
 for(let i=0;i<16;i++){const a=i*Math.PI/8;bulb(WORLD.pond.x+Math.cos(a)*2.3,.48,WORLD.pond.z+Math.sin(a)*1.7,palette[i%5],.09);}
 pool(WORLD.pond.x,WORLD.pond.z,'#66dded',3.6,.32);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;const x=WORLD.zodiac.x-Math.sin(a)*5.2,z=WORLD.zodiac.z+Math.cos(a)*5.2;bulb(x,.62,z,palette[i%5],.085);pool(x,z,palette[i%5],1.1);}
 const {x:shopX,z:shopZ}=stall.position;
 strand([[shopX-1,2.85,shopZ+1],[shopX,2.68,shopZ+1],[shopX+1,2.85,shopZ+1]]);pool(shopX,shopZ+1,'#ffd58a',2.3);
 // Two small festival strings frame the open forecourt without covering buildings.
 for(const x of [-6,6]){for(const z of [4,12]){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.045,.06,3.6,6),poleMat);pole.position.set(x,1.9,z);outdoor.add(pole);}strand([[x,3.65,4],[x,3.05,8],[x,3.65,12]],x<0?0:2);pool(x,8,palette[x<0?1:2],2.8);}
 const bulbMaterial=new THREE.MeshBasicMaterial({color:'#ffffff'});const instances=new THREE.InstancedMesh(bulbGeo,bulbMaterial,bulbs.length);const transform=new THREE.Object3D();bulbs.forEach((b,i)=>{transform.position.set(b.x,b.y,b.z);transform.scale.setScalar(b.r/.12);transform.updateMatrix();instances.setMatrixAt(i,transform.matrix);instances.setColorAt(i,new THREE.Color(b.color));});instances.instanceMatrix.needsUpdate=true;outdoor.add(instances);
 const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d'),gradient=ctx.createRadialGradient(32,32,1,32,32,32);gradient.addColorStop(0,'rgba(255,255,255,.65)');gradient.addColorStop(.4,'rgba(255,255,255,.25)');gradient.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);const glowTexture=new THREE.CanvasTexture(c);
 const poolMat=new THREE.MeshBasicMaterial({map:glowTexture,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-1});const poolGeo=new THREE.PlaneGeometry(2,2);poolGeo.rotateX(-Math.PI/2);const poolMesh=new THREE.InstancedMesh(poolGeo,poolMat,pools.length);pools.forEach((p,i)=>{transform.position.set(p.x,p.y,p.z);transform.scale.set(p.r,1,p.r);transform.updateMatrix();poolMesh.setMatrixAt(i,transform.matrix);poolMesh.setColorAt(i,new THREE.Color(p.color));});outdoor.add(poolMesh);
 const glows=new THREE.Group();outdoor.add(glows);for(const b of bulbs.filter(b=>b.r>=.24)){const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture,color:b.color,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));sprite.position.set(b.x,b.y,b.z);sprite.scale.setScalar(1.7);glows.add(sprite);}
 // Fixed budget: three exterior fill lights and one indoor light, no extra shadows.
 const fills=[['#ffd098',0,3.5,-.2,15,22],['#9be8c9',WORLD.tara.x,4,WORLD.tara.z+1.5,16,30],['#ffd2a0',WORLD.tower.x,4,WORLD.tower.z,15,22]].map(([color,x,y,z,range,power])=>{const l=new THREE.PointLight(color,0,range,1.4);l.position.set(x,y,z);l.userData.nightPower=power;outdoor.add(l);return l;});
 const roomLight=new THREE.PointLight('#ffcb8d',14,19,1.2);roomLight.position.set(0,3.4,-1);interior.add(roomLight);
 const glowingMaterials=[];function mark(object,predicate,color,strength){object.traverse(o=>{if(!o.isMesh||!o.material?.isMeshStandardMaterial||!predicate(o))return;o.material=o.material.clone();o.material.emissive.set(color);glowingMaterials.push({material:o.material,strength});});}
 mark(temple,o=>o.material.map||o.material.color.getHexString()==='e5c78a','#ffca7c',.7);mark(gate,o=>!!o.material.map,'#ffd28c',.6);
 mark(tower,o=>o.material.color.getHexString()==='c59451','#ffd08c',1.15);mark(stall,o=>o.position.y===1.2,'#ffd19c',.25);
 mark(interior,o=>o.material.map||o.material.color.getHexString()==='efbf6b','#ffd098',.5);
 // Backdrop uses one small texture; regenerated only when the wall clock changes.
 water.material.transparent=true;water.material.depthWrite=false;water.material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>','#include <fog_fragment>\n gl_FragColor.a *= 1.0 - smoothstep(65.0, 110.0, vFogDepth);');};water.material.needsUpdate=true;
 const skyCanvas=document.createElement('canvas');skyCanvas.width=1024;skyCanvas.height=Math.round(1024*innerHeight/innerWidth);const skyCtx=skyCanvas.getContext('2d');const makeSkyTexture=()=>{const t=new THREE.CanvasTexture(skyCanvas);t.colorSpace=THREE.SRGBColorSpace;return t;};let skyTexture=makeSkyTexture();scene.background=skyTexture;
 const stars=Array.from({length:110},(_,i)=>({x:((i*173.31)%997)/997*1024,y:((i*71.19)%359)/359*340,r:i%9===0?1.5:.7}));
 const color=new THREE.Color(),other=new THREE.Color();function mix(key,s){return color.set(s.a[key]).lerp(other.set(s.b[key]),s.mix);}
 let last=0,state=null;function update(force=false){const now=Date.now();const height=Math.round(1024*innerHeight/innerWidth);if(!force&&Math.abs(now-last)<15000&&skyCanvas.height===height)return;if(skyCanvas.height!==height){skyTexture.dispose();skyCanvas.height=height;skyTexture=makeSkyTexture();scene.background=skyTexture;}last=now;const s=sampleDayCycle(new Date(now));state=s;const top=mix('sky',s).getStyle(),bottom=mix('horizon',s).getStyle();const bg=skyCtx.createLinearGradient(0,0,0,height);bg.addColorStop(0,top);bg.addColorStop(1,bottom);skyCtx.fillStyle=bg;skyCtx.fillRect(0,0,1024,height);if(s.night>.2){skyCtx.globalAlpha=s.night*.85;skyCtx.fillStyle='#e2ecff';for(const star of stars){skyCtx.beginPath();skyCtx.arc(star.x,star.y/512*height,star.r,0,Math.PI*2);skyCtx.fill();}skyCtx.globalAlpha=s.night;skyCtx.fillStyle='#fff1cb';skyCtx.beginPath();skyCtx.arc(853,height*.17,15,0,Math.PI*2);skyCtx.fill();skyCtx.globalAlpha=1;}skyTexture.needsUpdate=true;
 scene.fog.color.copy(mix('horizon',s));hemisphere.color.copy(mix('hemi',s));hemisphere.groundColor.copy(mix('ground',s));hemisphere.intensity=s.ambient;sun.color.copy(mix('sun',s));sun.intensity=s.power;
 water.material.color.copy(mix('ocean',s));shore.material.color.copy(mix('shallow',s));bulbMaterial.color.setScalar(.23+.77*s.night);poolMat.opacity=s.night*.65;outdoor.visible=true;glows.children.forEach(o=>o.material.opacity=s.night*.5);fills.forEach(l=>{l.intensity=s.night*l.userData.nightPower;l.visible=s.night>.01});glowingMaterials.forEach(({material,strength})=>material.emissiveIntensity=s.night*strength);onTime(s);document.body.classList.toggle('island-night',s.night>.2);
 }
 update(true);return {update,state:()=>({time:state.time,timeZone:state.timeZone,period:state.label,night:+state.night.toFixed(3),bulbs:bulbs.length,fillLights:4})};
}
