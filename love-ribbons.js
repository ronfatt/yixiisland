import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
const knots=[vec(-2.05,3.04,1.12),vec(-.84,3.78,1.05),vec(.81,3.9,.95),vec(2.18,3.12,.98)];

export function wishTree(){
  const root=new THREE.Group(), pieces=[], strips=[];
  const wood=0x74462c,gold=0xf1ac36;
  function piece(geo,color,position,scale,rotation=0){
    const mesh=new THREE.Mesh(geo);mesh.position.copy(position);mesh.scale.copy(scale);mesh.rotation.z=rotation;
    mesh.updateMatrix();geo.applyMatrix4(mesh.matrix);pieces.push({geo,color});
  }
  function limb(a,b,r,s,color=wood){
    const diff=b.clone().sub(a),g=new THREE.CylinderGeometry(s,r,diff.length(),7);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(vec(0,1,0),diff.normalize()));
    piece(g,color,a.clone().lerp(b,.5),vec(1,1,1));
  }
  for(const sign of [-1,1]){
    const spine=[vec(-sign*.45,.08,0),vec(sign*.14,1.0,.03),vec(sign*.83,2.0,0),vec(sign*.84,2.56,0),vec(sign*.42,2.78,.02),vec(0,2.56,.08)];
    for(let i=1;i<spine.length;i++)limb(spine[i-1],spine[i],.48-i*.052,.47-i*.063);
    for(let i=0;i<3;i++)limb(spine[1],vec(sign*(.8+i*.24),.12,(i-1)*.85),.34,.07);
  }
  for(let i=0;i<18;i++){
    const a=i*2.4, pos=i<4?knots[i]:vec(Math.cos(a)*2.45,3.25+.56*Math.sin(a*2),Math.sin(a)*1.5);
    const start=vec(Math.sign(pos.x)*.76,2.18,0),elbow=vec(pos.x*.76,pos.y-.45,pos.z*.55);
    limb(start,elbow,.24,.16);limb(elbow,pos,.17,.075);
    for(let k=0;k<3;k++){
      const p=pos.clone().add(vec(Math.cos(a+k)*.37,.47+k*.18,Math.sin(a+k)*.29));
      piece(new THREE.IcosahedronGeometry(1,0),[0x71933a,0x8ca932,0xacc44c,0x4f832e][(i+k)%4],p,vec(.91,.58,.8),a);
    }
    piece(new THREE.IcosahedronGeometry(1,0),0xcb382a,pos,vec(.24,.14,.15),.2);
    if(i%4===0){const end=pos.clone().add(vec(.15,-.62,0));limb(pos,end,.018,.017,gold);piece(new THREE.CylinderGeometry(.075,.135,.18,8),gold,end,vec(1,1,1));}
    for(let k=0;k<2;k++)strips.push({p:pos,phase:i*1.8+k,width:.16+k*.065,len:1.05+.78*Math.abs(Math.sin(a+2*k)),lean:k?.38:-.28});
  }
  // Batch all bark, foliage, knots and bells into a single vertex-colored mesh.
  const geometries=pieces.map(({geo,color})=>{const g=geo.index?geo.toNonIndexed():geo;g.deleteAttribute('uv');const c=new THREE.Color(color),n=g.attributes.position.count,arr=new Float32Array(n*3);for(let i=0;i<n;i++)c.toArray(arr,i*3);g.setAttribute('color',new THREE.BufferAttribute(arr,3));return g;});
  const body=new THREE.Mesh(mergeGeometries(geometries),new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true}));body.castShadow=true;root.add(body);
  const segments=6,capacity=strips.length+30,positions=new Float32Array(capacity*segments*18);
  const cloth=new THREE.BufferGeometry();cloth.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));
  const tint=new Float32Array(positions.length);
  for(let i=0;i<capacity;i++)for(let j=0;j<segments;j++){
    const shade=new THREE.Color(i<strips.length?[0xab201e,0xe4432d,0xc52622,0xf14e30][i%4]:0xf83926);
    shade.multiplyScalar(.86+.14*Math.cos(i+j));
    for(let k=0;k<6;k++)shade.toArray(tint,((i*segments+j)*6+k)*3);
  }
  cloth.setAttribute('color',new THREE.BufferAttribute(tint,3));
  const silk=new THREE.Mesh(cloth,new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true,side:THREE.DoubleSide}));silk.frustumCulled=false;root.add(silk);
  let ribbons=strips,last=-1;
  function wind(time){
    if(time-last<1/25&&time>=last)return;last=time;
    let n=0;
    for(const r of ribbons){
      function corner(j,side){const t=j/segments,wave=Math.sin(time*2+r.phase-t*4);
        positions[n++]=r.p.x+side*r.width*(1-.25*t)+t*(r.lean+t*(.26+.24*wave));
        positions[n++]=r.p.y-r.len*t+(j===segments?side*.06:0);
        positions[n++]=r.p.z+t*(.09+.15*Math.cos(time*1.7+r.phase-t*4))+side*.04*Math.sin(t*6+r.phase);
      }
      for(let j=0;j<segments;j++){corner(j,-1);corner(j+1,-1);corner(j,1);corner(j,1);corner(j+1,-1);corner(j+1,1);}
    }
    cloth.setDrawRange(0,n/3);cloth.attributes.position.needsUpdate=true;
  }
  function setWishes(rows){ribbons=strips.concat(rows.slice(0,30).map((row,i)=>({p:knots[row.branch??i%4],phase:i+2,width:.15,len:1.45,lean:.18+(i%5)*.1})));last=-1;wind(performance.now()/1000);}
  setWishes([]);
  return {root,wind,setWishes};
}

// Reuse one close-up renderer when the player revisits the grove.
let portrait;
export function ribbonPortrait(container,rows,choose,label){
  if(!portrait){
    const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(480,320,false);
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1.5,.1,40);
    camera.position.set(0,3.15,10.4);camera.lookAt(0,2.55,0);camera.updateMatrixWorld();
    const model=wishTree();scene.add(model.root,new THREE.HemisphereLight(0xfff2cf,0xd2b794,2.2));
    const sun=new THREE.DirectionalLight(0xffedce,2);sun.position.set(-3,6,4);scene.add(sun);
    portrait={renderer,model,camera,scene,version:0};
  }
  const {renderer,model,camera,scene}=portrait,version=++portrait.version;
  model.setWishes(rows);container.className='silk-portrait';container.replaceChildren(renderer.domElement);
  const targets=knots.map((p,i)=>{
    const screen=p.clone().project(camera),b=document.createElement('button');
    b.type='button';b.hidden=true;b.textContent='＋';b.setAttribute('aria-label',label+' '+(i+1));
    b.style.left=(50+screen.x*50)+'%';b.style.top=(50-screen.y*50)+'%';
    b.onclick=()=>choose(i);container.append(b);return b;
  });
  let last=0;
  function frame(ms){if(version!==portrait.version||!container.isConnected||container.closest('[hidden]'))return;
    if(ms-last>=40){model.wind(ms/1000);renderer.render(scene,camera);last=ms;}requestAnimationFrame(frame);}
  requestAnimationFrame(frame);
  return enabled=>targets.forEach(b=>b.hidden=!enabled);
}
