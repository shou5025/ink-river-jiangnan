import * as THREE from 'three';
import {SECTOR,ROUTE_LENGTH,mod,nearPeriod,ringPoint,yawFor} from './route.js?v=65';
import {riverSurfaceHeight} from './floating.js';
const TAU=Math.PI*2,V=(x,y,z)=>new THREE.Vector3(x,y,z);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createDragonflies(scene,center,half){
 let seed=91742;const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296},rr=(a,b)=>a+(b-a)*rnd();
 const wingGeo=new THREE.BufferGeometry(),p=[0,0,0,.023,0,-.010,.057,.001,-.008,.076,.001,0,.056,0,.012,.022,0,.008],idx=[0,1,2,0,2,3,0,3,4,0,4,5];wingGeo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));wingGeo.setIndex(idx);wingGeo.computeVertexNormals();
 const wingMat=new THREE.MeshStandardMaterial({color:'#b8cfc4',transparent:false,opacity:1,depthWrite:true,roughness:.31,side:THREE.DoubleSide});
 const eye=new THREE.MeshStandardMaterial({color:'#3d4c37',roughness:.48}),tones=['#5d7b72','#846245','#77942b','#466b85'].map(color=>new THREE.MeshStandardMaterial({color,roughness:.54}));
 const swarm=[];
 for(let i=0;i<48;i++){
  const root=new THREE.Group(),bodyMat=tones[i%4],thorax=new THREE.Mesh(new THREE.SphereGeometry(.011,8,6),bodyMat);thorax.scale.set(.85,.88,1.42);root.add(thorax);
  const tail=new THREE.Mesh(new THREE.CylinderGeometry(.005,.0025,.071,7),bodyMat);tail.rotation.x=Math.PI/2;tail.position.z=.038;root.add(tail);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.0095,8,6),bodyMat);head.position.z=-.016;root.add(head);
  for(const side of [-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.006,7,5),eye);e.position.set(side*.006,.003,-.020);root.add(e);}
  const wings=[];for(const side of [-1,1])for(const front of [-1,1]){const hinge=new THREE.Group();hinge.position.set(side*.008,.005,front*.011);root.add(hinge);const wing=new THREE.Mesh(wingGeo,wingMat);wing.scale.set(side,1,front===1?1.03:.83);hinge.add(wing);wings.push({hinge,side,front});}
  root.scale.setScalar(rr(.94,1.48));scene.add(root);root.visible=false;
  swarm.push({root,wings,at:i*SECTOR/48+rr(-1.3,1.3),side:i%2?1:-1,phase:rr(0,TAU),cycle:rr(13,21),period:rr(7.5,12.5),offset:rr(0,20),roamer:i<3,anchor:null,habitatThreshold:rnd()});
 }
 // Patchy habitat instead of a constant screen density: lotus bays and
 // planted reaches support more dragonflies than busy masonry-fronted docks.
 const inHydrangea=s=>{const at=mod(s,ROUTE_LENGTH);return at>=1320&&at<1550;};
 function habitat(s){
  if(inHydrangea(s))return 0;
  const local=mod(s,SECTOR),district=Math.floor(mod(s,ROUTE_LENGTH)/SECTOR);
  const patch=Math.max(...[19,83,174,226].map(v=>Math.exp(-Math.pow((local-v)/12.5,2))));
  const gain=[.70,.79,.30,1.0,.52,.73,.42][district]??.50;
  return .07+.93*gain*(.12+.88*patch);
 }
 let count=0,localHabitat=0;
 function update(t,viewer){count=0;localHabitat=habitat(viewer+7);const visibleCap=Math.round(1+7*localHabitat);for(const q of swarm){if(q.roamer&&(q.anchor===null||q.anchor<viewer-3||q.anchor>viewer+17))q.anchor=viewer+2.8+(q.phase/TAU)*7.0;const base=q.roamer?q.anchor:nearPeriod(q.at,viewer,SECTOR),cycle=(t+q.offset)%q.cycle;
  const suitability=habitat(base),isPresent=q.roamer?q.habitatThreshold<Math.min(1,suitability+.37):q.habitatThreshold<Math.min(1,suitability+.18);q.root.visible=!inHydrangea(base)&&!inHydrangea(viewer)&&count<visibleCap&&isPresent&&base>viewer-6&&base<viewer+34&&(q.roamer?cycle<q.period+1.5:cycle<q.period);if(!q.root.visible)continue;
  function path(tt){const a=tt*.86+q.phase,ss=base+Math.sin(a*.64)*(q.roamer?1.55:2.5),hw=half(ss),sweep=.95+2.6*(.5+.5*Math.sin(a*1.13)),off=q.roamer?hw*.48*Math.sin(a*.91+q.side):q.side*Math.max(.10,hw-sweep)+Math.sin(a*2.1)*.40;return V(center(ss)+off,.66+.86*(.5+.5*Math.sin(a*1.5))+.19*Math.sin(a*3.9),-ss);}
  const pos=path(t),next=path(t+.035),d=next.clone().sub(pos);if(inHydrangea(-pos.z)){q.root.visible=false;continue;}count++;q.root.position.copy(ringPoint(pos));q.root.rotation.set(-Math.atan2(d.y,Math.hypot(d.x,d.z))*.28,-Math.atan2(d.x,-d.z)+yawFor(-pos.z),.18*Math.sin(t*3+q.phase));
  for(const w of q.wings){w.hinge.rotation.z=w.side*Math.sin(t*TAU*13+q.phase+w.front*.6)*.59;w.hinge.rotation.y=w.side*w.front*.13;}
 }}
 return{update,stats:()=>({dragonflies:swarm.length,visible:count,habitatDensity:Math.round(localHabitat*100)/100})};
}
export function createFishSurfaceEvents(scene,riverbed,center,half,fluid,onRipple,onSplash){
 const koi=riverbed.koiAssets,models=Array.from({length:5},(_,i)=>koi.create(i)),minnow=koi.create(3),whitefish=riverbed.createWhitefishBreachModel();for(const m of [...models,minnow,whitefish]){m.root.visible=false;scene.add(m.root);}
 let event=null,next=3.8,nextWhitefish=0,pokes=0,jumps=0,whitefishJumps=0,seed=7031;const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296},rr=(a,b)=>a+(b-a)*rnd();
 function update(t,viewer,boat){
  if(event?.type==='whitefishJump'&&Math.abs(-event.source.pz-viewer)>30){event.source.breaching=false;event.model.root.visible=false;event=null;nextWhitefish=t+30;}
  // This special atlas remains tied to the one live juvenile, rather than
  // inventing a new fish above water. A shared event slot guarantees only
  // one fish is breaching at once, with ample quiet time between leaps.
  if(!event&&t>=nextWhitefish&&mod(viewer,ROUTE_LENGTH)>=1550&&mod(viewer,ROUTE_LENGTH)<=1920){
   const candidates=riverbed.whitefishSurfaceCandidates().filter(f=>{const s=-f.pz,at=mod(s,ROUTE_LENGTH);return s>viewer+3.5&&s<viewer+13.5&&at>=1580&&at<=1915&&Math.abs(f.px-center(s))<half(s)-.75&&Math.abs(f.px-boat.x)<4.0&&Math.hypot(f.px-boat.x,f.pz-boat.z)>3;});
   if(candidates.length){
    const f=candidates.sort((a,b)=>Math.abs(-a.pz-viewer-6.5)-Math.abs(-b.pz-viewer-6.5))[0];
    f.breaching=true;const s=-f.pz,x=f.px,duration=.36+.045*(.5+.5*Math.sin(f.phase));
    event={type:'whitefishJump',model:whitefish,source:f,s,x,heading:f.heading,birth:t,duration,ring:true,landed:false};
    whitefishJumps++;onRipple(s,x-center(s),.33);
   }
  }
  if(t>=next&&!event){
   let type=rnd()<.58?'poke':'jump',s=viewer+rr(3.8,12),x=center(s)+rr(-half(s)*.64,half(s)*.64),source=null;
   if(type==='poke'){const candidates=riverbed.surfaceCandidates().filter(f=>f.ss>viewer+3&&f.ss<viewer+14&&f.yDepth<.72&&Math.abs(f.off)<half(f.ss)-.6);if(candidates.length){source=candidates[Math.floor(rnd()*candidates.length)];s=source.ss;x=center(s)+source.off;source.breaching=true;source.root.visible=false;}}
   const model=type==='poke'?models[source?.kind??Math.floor(rr(0,5))]:minnow,heading=rr(0,TAU),duration=type==='poke'?rr(1.4,2.1):rr(.43,.65);
   if(Math.hypot(x-boat.x,-s-boat.z)<2.9)x+=Math.sign(x-boat.x||1)*1.9;
   x=clamp(x,center(s)-half(s)+.65,center(s)+half(s)-.65);
   event={type,model,source,s,x,heading,birth:t,duration,ring:false,landed:false};if(type==='poke')pokes++;else{jumps++;onRipple(s,x-center(s),.65); }
  }
  if(!event)return;
  const e=event,age=t-e.birth,f=clamp(age/e.duration,0,1),speed=e.type==='whitefishJump'?1.12:e.type==='jump'?1.20:.28;
  const z=-e.s-Math.cos(e.heading)*age*speed,x=e.x+(e.type==='whitefishJump'?-1:1)*Math.sin(e.heading)*age*speed,ss=-z,off=clamp(x-center(ss),-half(ss)+.40,half(ss)-.40),xx=center(ss)+off,water=riverSurfaceHeight(xx,z,t,fluid);
  const m=e.model;m.root.visible=true;
  if(e.type==='poke'){
   const rise=Math.sin(Math.PI*f)**.75,pitch=.82*rise;m.root.scale.setScalar(.76);
   m.root.position.copy(ringPoint(V(xx,water-.32+.22*rise,z)));m.root.rotation.set(pitch,e.heading+yawFor(ss),.07*Math.sin(age*6));
   if(f>.20&&!e.ring){e.ring=true;onRipple(ss,off,.78);}
   if(f>.75&&!e.landed){e.landed=true;onRipple(ss,off,.46);}
  }else if(e.type==='whitefishJump'){
   const h=Math.max(0,4.905*age*(e.duration-age)),source=e.source;
   m.root.scale.set(source.size*.89,source.size*.89,source.size);
   m.root.position.copy(ringPoint(V(xx,water+h-.015,z)));
   m.root.rotation.set(Math.atan2(4.905*(e.duration-2*age),speed),e.heading+yawFor(ss),.04*Math.sin(age*13));
   // Move the identical individual through the trajectory. On reentry the
   // underwater simulation resumes from this actual landing position.
   source.px=xx;source.pz=z;source.heading=e.heading;source.vx=-Math.sin(e.heading)*.32;source.vz=-Math.cos(e.heading)*.32;
   m.pose(t);
  }else{
   const height=Math.max(0,4.905*age*(e.duration-age));m.root.scale.setScalar(.25);
   m.root.position.copy(ringPoint(V(xx,water+height-.025,z)));m.root.rotation.set(Math.atan2(4.905*(e.duration-2*age),speed),e.heading+yawFor(ss),0);
  }
  if(e.type!=='whitefishJump')koi.pose(m,t,e.heading,e.type==='jump'?3.2:1.2);
  if(age>=e.duration){
   m.root.visible=false;if(e.source)e.source.breaching=false;
   if(e.type==='jump'){onRipple(ss,off,.75);onSplash(V(xx,water+.015,z));}
   if(e.type==='whitefishJump'){e.source.curDepth=.10;e.source.actualDepth=.10;onRipple(ss,off,.48);onSplash(V(xx,water+.01,z));nextWhitefish=t+27+14*(.5+.5*Math.sin(e.source.phase*1.85));}
   event=null;if(e.type!=='whitefishJump')next=t+rr(6.5,11.5);
  }
 }
 return{update,stats:()=>({koiPokes:pokes,fishJumps:jumps,whitefishJumps,active:event?.type||null})};
}
