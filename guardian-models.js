import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {kit} from './poly-models.js';

const gold=0xffbf46, ivory=0xfff3ce, ink=0x302332, jade=0x219885, red=0xd52d39;
const silk=0xfff9ea, rose=0xff839b, silver=0xdbdbe6, sky=0x79e8eb;
const costumes={
  matchmaker:[0xc72e46,0xfa836b,silver],
  scholar:[0x187e81,0x8ceeda,ink],
  earth:[0xaa5328,0xefac46,ivory],
  longevity:[0xef8140,0xc53637,silk],
  general:[0x363673,0xb32a35,ink],
  dragon:[0x166496,0x22b8b1,0x153552],
  mercy:[silk,0x91dacd,ink]
};

// Keep just two draw calls per visitor: the figure and the moving offering.
function surface(group,material){
  group.updateMatrixWorld(true);
  const parts=[];
  group.traverse(node=>{
    if(!node.isMesh)return;
    const g=node.geometry.index?node.geometry.toNonIndexed():node.geometry.clone();
    g.deleteAttribute('uv');
    g.applyMatrix4(node.matrixWorld);
    const rgb=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<rgb.length;i+=3)node.material.color.toArray(rgb,i);
    g.setAttribute('color',new THREE.BufferAttribute(rgb,3));
    parts.push(g);
  });
  const mesh=new THREE.Mesh(mergeGeometries(parts),material);
  for(const part of parts)part.dispose();
  mesh.castShadow=true;
  return mesh;
}

export function guardianFigure(id){
  const body=new THREE.Group(),gift=new THREE.Group();
  const {ball,box,cyl,ring,line,limb}=kit();
  const [coat,lining,hair]=costumes[id];
  const mercy=id==='mercy',dragon=id==='dragon',warrior=id==='general';
  const elderly=['matchmaker','earth','longevity'].includes(id);
  const skin=dragon?0x87ddcf:id==='earth'?0xeda26a:0xffc596;
  const sides=[-1,1];
  const stroke=(color,points,r)=>line(body,color,points,r,18,6);
  function gem(parent,x,y,z,color,r){
    ball(parent,gold,x,y,z,r,r,.065);
    ball(parent,color,x,y,z+.052,r*.68,r*.7,.042);
  }
  function flower(parent,x,y,z,r){
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      ball(parent,i%2?rose:0xffb9bc,x+r*.56*Math.sin(a),y+r*.15,z+r*.48*Math.cos(a),r*.35,r*.72,r*.33).rotation.z=-.68*Math.sin(a);
    }
    ball(parent,gold,x,y+r*.6,z,r*.38,r*.26,r*.38);
  }
  // Layered crossed collars and flared sleeves, with a sash visible from behind.
  for(const s of sides)ball(body,ink,s*.27,.115,.08,.21,.12,.31);
  cyl(body,coat,0,.78,0,.405,.73,1.19,16);
  cyl(body,lining,0,.24,0,.7,.75,.14,16);
  cyl(body,gold,0,.31,0,.705,.72,.045,16);
  cyl(body,lining,0,.815,0,.58,.615,.145,16);
  gem(body,0,.83,.61,mercy?rose:jade,.118);
  for(const s of sides){
    stroke(gold,[[s*.35,1.39,.24],[s*.23,1.15,.435],[0,.94,.55]],.041);
    stroke(lining,[[s*.05,.72,.59],[s*.16,.52,.625],[s*.35,.3,.61]],.048);
    limb(body,coat,[s*.675,1.02,.31],[s*.36,1.27,0],.31,.22);
    ball(body,lining,s*.66,1.03,.39,.26,.265,.14);
    ball(body,skin,s*.67,1.09,.53,.145,.149,.14);
    ball(body,skin,s*.59,1.93,.01,.137,.189,.123);
  }
  ball(body,skin,0,1.976,0,.667,.631,.599,2);
  ball(body,hair,0,2.08,-.235,.676,.635,.47);
  for(const s of sides){
    if(elderly||mercy){
      const middle=mercy?1.94:2.055;
      stroke(ink,[[s*.117,1.99,.601],[s*.227,middle,.578],[s*.337,2,.516]],.024);
    }else{
      ball(body,ink,s*.231,1.987,.56,.069,.095,.049);
      ball(body,silk,s*.231-.018,2.023,.602,.019,.021,.014);
    }
    stroke(hair,[[s*.105,warrior?2.115:2.166,.57],[s*.235,2.21,.529],[s*.36,2.17,.461]],elderly?.048:.029);
    ball(body,dragon?0x58b8b3:0xff8f7b,s*.376,1.9,.484,.102,.054,.038);
    if(!mercy&&id!=='scholar'){
      stroke(hair,[[s*.026,1.826,.617],[s*.18,1.775,.59],[s*.35,1.765,.505],[s*.41,1.82,.46]],.052);
    }
  }
  if(!mercy)ball(body,skin,0,1.89,.582,.083,.072,.066);
  stroke(0x982633,[[-.096,1.792,.59],[0,1.755,.58],[.096,1.792,.59]],.018);
  if(elderly||warrior||dragon){
    for(const s of [-1,0,1]){
      const length=id==='longevity'?.55:id==='earth'?.29:.39;
      ball(body,hair,s*.14,1.62-length*.42,.438,.15,length*(1-.22*Math.abs(s)),.148).rotation.z=-s*.27;
    }
  }
  if(id==='matchmaker'){
    ball(body,silver,0,2.43,-.08,.697,.36,.571);
    ball(body,silver,0,2.88,-.08,.284,.292,.27);
    cyl(body,red,0,2.734,-.08,.245,.24,.11);
    limb(body,gold,[-.42,2.76,-.08],[.43,2.85,-.08],.031);
    flower(body,.415,2.86,-.08,.124);
    ball(gift,red,-.72,1.29,.61,.224,.23,.216);
    for(const y of [1.2,1.29,1.38])ring(gift,0xff7561,-.72,y,.61,.209,.016).rotation.x=Math.PI/2;
    line(gift,red,[[-.74,1.3,.77],[-.61,.65,.8],[0,.52,.8],[.68,1.21,.7],[1.12,1.59,.68],[1.02,1.77,.68],[.86,1.68,.68],[.72,1.77,.68],[.6,1.6,.68],[.98,.87,.7]],.031,46);
    ball(gift,gold,.98,.86,.7,.055,.073,.049);
    cyl(gift,red,.98,.72,.7,.035,.086,.216);
  }
  if(id==='scholar'){
    cyl(body,ink,0,2.525,0,.46,.627,.47);
    cyl(body,gold,0,2.33,0,.617,.63,.061);
    box(body,ink,0,2.8,0,1.05,.102,.78);
    gem(body,0,2.49,.556,jade,.105);
    for(const s of sides){
      box(body,ink,s*.79,2.46,0,.61,.142,.14).rotation.z=s*.23;
      ball(body,gold,s*1.074,2.53,0,.059,.056,.067);
    }
    box(body,ivory,-.58,1.23,.66,.48,.39,.118).rotation.z=.15;
    for(const x of [-.825,-.356])cyl(body,0x994938,x,1.226,.694,.058,.058,.515);
    for(const x of [-.69,-.58,-.47])box(body,ink,x,1.24,.728,.019,.213,.02);
    limb(gift,0x733925,[.59,.83,.61],[.985,1.95,.61],.044);
    limb(gift,gold,[.95,1.85,.61],[1,1.98,.61],.071);
    limb(gift,ivory,[1,1.97,.61],[1.1,2.23,.61],.092,.045);
    limb(gift,ink,[1.096,2.19,.61],[1.174,2.35,.61],.053,.002);
  }
  if(id==='earth'||id==='longevity'){
    stroke(0x894222,[[.96,.1,.48],[.724,1.08,.535],[1.04,1.81,.49],[.94,2.115,.49],[.79,2.03,.48]],.055);
    if(id==='earth'){
      ball(body,lining,0,2.419,0,.661,.401,.592);
      cyl(body,red,0,2.345,0,.657,.638,.14);
      ball(body,gold,0,2.846,0,.117,.12,.115);
      gem(body,0,2.401,.628,red,.137);
      ball(body,lining,1.06,1.71,.5,.159,.169,.161);
      ball(body,lining,1.06,1.906,.5,.105,.101,.107);
      ball(gift,gold,-.706,1.335,.59,.33,.186,.224);
      ball(gift,0xffdf73,-.706,1.44,.59,.161,.151,.172);
      for(const s of sides)ball(gift,gold,-.706+s*.267,1.429,.59,.08,.151,.179).rotation.z=-s*.4;
    }else{
      ball(body,skin,0,2.341,-.045,.604,.709,.56,2);
      for(const s of sides)ball(body,silk,s*.598,1.996,-.17,.154,.428,.31);
      for(const s of sides){
        ball(gift,rose,-.71+s*.093,1.488,.582,.234,.29,.271).rotation.z=-s*.39;
        ball(gift,0x65a94c,-.71+s*.2,1.258,.591,.217,.087,.199).rotation.z=s*.46;
      }
      cyl(gift,0xffa1ab,-.71,1.738,.58,.007,.182,.187);
    }
  }
  if(warrior){
    ball(body,0x292b51,0,2.418,-.08,.704,.557,.596);
    cyl(body,gold,0,2.365,0,.696,.667,.132);
    gem(body,0,2.459,.632,red,.165);
    stroke(red,[[0,2.84,0],[.053,3.225,0],[.443,3.247,0],[.73,3.05,0]],.102);
    for(const s of sides){
      ball(body,gold,s*.59,1.33,.063,.398,.224,.376);
      for(let j=0;j<3;j++)box(body,lining,s*.655,2.22-j*.147,0,.178,.168,.56);
      for(let j=0;j<3;j++)ball(body,gold,s*(.15+.15*j),.49,.64-j*.06,.078,.123,.063);
    }
    limb(gift,gold,[.68,.88,.615],[.91,1.94,.615],.052);
    box(gift,gold,.91,1.927,.61,.64,.08,.096);
    box(gift,red,.91,2.259,.599,.456,.63,.084);
    box(gift,gold,.91,2.27,.654,.24,.24,.06).rotation.z=Math.PI/4;
    gem(gift,.91,2.266,.688,ink,.098);
  }
  if(dragon){
    cyl(body,gold,0,2.419,0,.542,.59,.172);
    gem(body,0,2.451,.548,sky,.156);
    for(const s of sides){
      stroke(gold,[[s*.34,2.48,0],[s*.61,2.83,0],[s*.62,3.178,-.08]],.076);
      stroke(gold,[[s*.57,2.775,0],[s*.86,2.901,-.02],[s*.949,3.068,-.03]],.052);
      stroke(sky,[[s*.13,1.866,.625],[s*.61,1.715,.508],[s*.997,1.94,.46],[s*1.112,1.734,.39]],.026);
      for(let i=0;i<3;i++)ball(body,0x199eaa,s*.664,2.26-i*.184,-.095,.343,.116,.16).rotation.z=s*.56;
      for(let j=0;j<3;j++)ball(body,sky,s*(.13+.187*j),.351,.652-j*.07,.108,.073,.084);
    }
    ball(gift,sky,.693,1.476,.612,.262,.267,.26,2);
    ring(gift,gold,.693,1.476,.612,.333,.023).rotation.x=.81;
    ball(gift,silk,.611,1.568,.831,.054,.053,.04);
  }
  if(mercy){
    ring(body,gold,0,1.909,-.53,1.225,.045);
    ball(body,ink,0,2.43,-.119,.687,.455,.566);
    ball(body,ink,0,2.846,-.093,.278,.33,.291);
    ball(body,silk,0,2.407,-.434,.766,.724,.572);
    for(const s of sides){
      stroke(silk,[[0,2.912,0],[s*.595,2.611,-.008],[s*.73,1.97,-.121],[s*.789,1.415,-.197],[s*.878,.64,-.26]],.14);
      stroke(gold,[[0,2.842,.168],[s*.572,2.574,.129],[s*.687,1.947,.03],[s*.813,1.29,-.011]],.024);
      gem(body,s*.624,1.67,.13,jade,.081);
    }
    gem(body,0,2.505,.472,jade,.111);
    ball(body,red,0,2.179,.575,.036,.045,.03);
    flower(gift,-.656,1.313,.61,.361);
    ball(gift,silk,.693,1.339,.559,.165,.207,.169);
    cyl(gift,jade,.693,1.558,.559,.086,.067,.245);
    line(gift,0x478954,[[.693,1.657,.561],[.876,1.993,.46],[1.179,2.161,.416]],.016);
    for(let i=0;i<4;i++)ball(gift,jade,.88+i*.097,1.923+i*.061,.464,.043,.128,.038).rotation.z=.45;
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      ball(body,i%2?rose:0xffb7b6,.774*Math.sin(a),.164,.774*Math.cos(a),.258,.23,.236);
    }
  }
  const material=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.78});
  const root=new THREE.Group(),arm=surface(gift,material);
  arm.geometry.translate(0,-1.1,0);arm.position.y=1.1;
  root.add(surface(body,material),arm);root.name=id;
  return {root,arm};
}
