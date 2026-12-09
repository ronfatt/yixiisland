import * as THREE from 'three';
import {createBird,createPet} from './animal-models.js';
export function createWildlife(parent){
 let seed=Date.now()%2147483646+1,time=0;const random=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646;};const group=new THREE.Group();group.name='island-wildlife';parent.add(group);
 const birdRoutes=[
 [[-18,-5,4.6],[-16,3,4.6]], [[-18,8,.24],[-17,12,.24],[-14,15,.24]],
 [[-6,17,.24],[-3,19,.24],[-5,15,.24]], [[15,16,.24],[17,13,.24],[19,10,.24]],
 [[17,-2,4.6],[20,2,.24],[18,5,.24]], [[6,-12,4.6],[7,-16,.24],[3,-17,.24]]
 ];
 const birds=birdRoutes.map((route,i)=>{const kind=['hornbill','hornbill','sparrow','sparrow','parrot','parrot'][i],rig=createBird(kind);group.add(rig.root);rig.root.position.set(route[0][0],route[0][2],route[0][1]);return {kind,...rig,route,index:0,next:1,wait:2+random()*6,phase:0,flying:false};});
 const routes=[ [[-17,0],[-18,3],[-16,7],[-15,10],[-17,12]],[[16,-1],[18,1],[20,3],[21,5]], [[-5,13],[-7,16],[-4,18],[-2,16]],[[6,16],[7,18],[10,19],[13,18]] ];
 const pets=routes.map((route,i)=>{const kind=i<2?'cat':'dog',rig=createPet(kind,i%2);group.add(rig.root);rig.root.position.set(route[0][0],.25,route[0][1]);return {kind,...rig,route,index:0,next:1,wait:random()*4,speed:.65,moving:false,running:false};});
 function update(dt,{player,night=0,paused=false}={}){if(paused)return;dt=Math.min(dt,.1);time+=dt;
  for(const b of birds){if(!b.flying){b.wait-=dt;b.body.rotation.y=Math.sin(time*.7+b.index)*.13;b.wings.forEach((wing,i)=>wing.rotation.z=(i?1:-1)*.32);if(b.wait>0)continue;b.next=(b.index+(random()>.5?1:b.route.length-1))%b.route.length;b.from=b.root.position.clone();const end=b.route[b.next];b.to=new THREE.Vector3(end[0],end[2],end[1]);b.duration=2+b.from.distanceTo(b.to)/2.5;b.phase=0;b.flying=true;}
   b.phase=Math.min(1,b.phase+dt/b.duration);const p=b.phase,s=p*p*(3-2*p);b.root.position.lerpVectors(b.from,b.to,s);b.root.position.y+=Math.sin(p*Math.PI)*3.5;b.root.rotation.y=Math.atan2(b.to.x-b.from.x,b.to.z-b.from.z);b.body.rotation.y=0;b.body.rotation.x=-Math.cos(p*Math.PI)*.12;b.wings.forEach((wing,i)=>wing.rotation.z=(i?1:-1)*(Math.sin(time*13)*.8+.1));if(p===1){b.flying=false;b.index=b.next;b.wait=3+random()*(5+night*12);b.body.rotation.x=0;}
  }
  for(const p of pets){p.tail.rotation.y=Math.sin(time*(p.kind==='dog'?6:1.7))*(p.kind==='dog'?.45:.18);if(p.wait>0){p.wait-=dt;p.moving=false;p.body.position.y=p.kind==='cat'?-.02:0;p.legs.forEach(l=>l.rotation.x=0);continue;}
   const [x,z]=p.route[p.next],dx=x-p.root.position.x,dz=z-p.root.position.z,distance=Math.hypot(dx,dz);if(distance<.08){p.index=p.next;p.next=(p.index+(random()>.5?1:p.route.length-1))%p.route.length;p.wait=1+random()*5;p.running=random()>.55;p.speed=p.running?1.65+random()*.4:.55+random()*.3;p.moving=false;continue;}
   if(player&&Math.hypot(player.x-p.root.position.x,player.z-p.root.position.z)<.85){p.moving=false;p.legs.forEach(l=>l.rotation.x=0);continue;}
   const step=Math.min(distance,p.speed*dt);p.root.position.x+=dx/distance*step;p.root.position.z+=dz/distance*step;const yaw=Math.atan2(dx,dz);p.root.rotation.y+=Math.atan2(Math.sin(yaw-p.root.rotation.y),Math.cos(yaw-p.root.rotation.y))*Math.min(1,dt*7);p.moving=true;const stride=time*(p.running?15:8);p.body.position.y=Math.abs(Math.sin(stride))*(p.running?.04:.015);p.legs.forEach((leg,i)=>leg.rotation.x=Math.sin(stride+(i===0||i===3?0:Math.PI))*(p.running?.65:.35));
  }
 }
 return {update,state:()=>({birds:birds.map(b=>({species:b.kind,x:+b.root.position.x.toFixed(2),y:+b.root.position.y.toFixed(2),z:+b.root.position.z.toFixed(2),flying:b.flying})),pets:pets.map(p=>({species:p.kind,x:+p.root.position.x.toFixed(2),z:+p.root.position.z.toFixed(2),activity:p.moving?(p.running?'running':'walking'):'resting'}))})};
}
