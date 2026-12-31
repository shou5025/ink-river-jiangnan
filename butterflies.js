import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x));
export function createButterflies(scene,spots,routeDelta,seed=87561){
 let state=seed>>>0;const rand=()=>{state=(1664525*state+1013904223)>>>0;return state/4294967296},rr=(a,b)=>a+(b-a)*rand();
 const palettes=[['#e6d475','#d9bc4b','#685838'],['#f2ede0','#c9d5c1','#43483b'],['#be7137','#e1a54c','#49362b'],['#414c50','#6a9a9f','#282b2c']];
 const bodyMat=new THREE.MeshStandardMaterial({color:'#403a2d',roughness:.87}),wingMat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.84});
 const bodyGeo=new THREE.SphereGeometry(1,9,6),antennaGeo=new THREE.CylinderGeometry(.0007,.0007,.025,4);
 function wingGeo(type,back){
  const sh=new THREE.Shape();sh.moveTo(0,0);
  if(back){sh.bezierCurveTo(.015,-.018,.044,-.022,.046,-.004);sh.bezierCurveTo(.052,.020,.032,.038,.016,.031);sh.quadraticCurveTo(.004,.019,0,0);}
  else{sh.bezierCurveTo(.020,-.017,.046,-.044,.057,-.033);sh.bezierCurveTo(.076,-.009,.053,.015,.031,.017);sh.quadraticCurveTo(.012,.013,0,0);}
  const g=new THREE.ShapeGeometry(sh,10),a=g.attributes.position,c=new Float32Array(a.count*3),cols=palettes[type].map(x=>new THREE.Color(x));
  for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),u=x/(back?.052:.070),z=y,edge=u>.77||Math.abs(y)>.026;
   const patch=.5+.5*Math.sin(x*115+y*156+type*2),col=cols[0].clone().lerp(cols[1],patch*.58);
   if(edge)col.lerp(cols[2],type===0?.40:type===1?.82:.90);else if(type===2||type===3)col.lerp(cols[2],.22*Math.sin(x*320+y*250)**6);
   a.setXYZ(i,x,.004*Math.sin(u*Math.PI),z);c.set([col.r,col.g,col.b],i*3);
  }g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();return g;
 }
 const wingsGeo=palettes.map((_,i)=>[wingGeo(i,false),wingGeo(i,true)]);
 function makeModel(kind){
  const p=new THREE.Group(),wings=[];const body=new THREE.Mesh(bodyGeo,bodyMat);body.scale.set(.004,.004,.023);p.add(body);
  const head=new THREE.Mesh(bodyGeo,bodyMat);head.scale.set(.0047,.0047,.0047);head.position.z=-.021;p.add(head);
  for(const side of [-1,1]){
   const ant=new THREE.Mesh(antennaGeo,bodyMat);ant.position.set(side*.004,.006,-.031);ant.rotation.set(-.95,0,side*.40);p.add(ant);
   const hinge=new THREE.Group();hinge.position.set(side*.003,.002,0);p.add(hinge);
   for(let j=0;j<2;j++){const w=new THREE.Mesh(wingsGeo[kind][j],wingMat);w.scale.x=side;hinge.add(w);}
   wings.push({hinge,side});
  }p.scale.setScalar(rr(.85,1.24));scene.add(p);p.visible=false;return {p,wings};
 }
 const swarm=[];
 for(const side of [-1,1])for(let at=1316;at<=1540;at+=11.5){
  const near=spots.filter(q=>q.side===side&&Math.abs(q.s-at)<8);if(near.length<2)continue;
  for(let j=0;j<(near.length>16?3:2);j++){const home=near[Math.floor(rr(0,near.length))],model=makeModel((swarm.length+j)%4);swarm.push({...model,home,spot:home,phase:rr(0,TAU),next:0,flight:null,yaw:rr(0,TAU),active:false});}
 }
 let flying=0,resting=0,landings=0;
 function choose(q){const candidates=spots.filter(p=>p.side===q.home.side&&Math.abs(p.s-q.home.s)<7.5&&p.point.distanceToSquared(q.spot.point)>.16&&p.point.distanceToSquared(q.spot.point)<9);
  return candidates.length?candidates[Math.floor(rr(0,candidates.length))]:q.home;
 }
 function update(t,viewer){
  flying=0;resting=0;
  for(const q of swarm){const active=Math.abs(routeDelta(q.home.s,viewer))<32;q.p.visible=active;
   if(!active){q.active=false;q.flight=null;continue;}if(!q.active){q.active=true;q.next=t+rr(.2,2.7);}
   if(!q.flight&&t>=q.next){const target=choose(q);if(target===q.spot){q.next=t+1;}else{const from=q.spot.point.clone(),to=target.point.clone(),dist=from.distanceTo(to),lift=rr(.34,.75)+dist*.17;q.flight={from,to,target,start:t,duration:rr(1.7,3.7)+dist*.5,lift};}}
   if(q.flight){
    const f=q.flight,u=clamp((t-f.start)/f.duration),s=u*u*(3-2*u),d=f.to.clone().sub(f.from),perp=V(-d.z,0,d.x).normalize(),arch=Math.sin(Math.PI*u);
    q.p.position.copy(f.from).lerp(f.to,s).addScaledVector(perp,.19*arch*Math.sin(u*TAU*1.8+q.phase));q.p.position.y+=.026+arch*(f.lift+.12*Math.sin(u*TAU*3+q.phase));
    q.yaw=Math.atan2(-d.x,-d.z)+.26*Math.sin(t*3+q.phase);q.p.rotation.set(.14*Math.sin(t*5+q.phase),q.yaw,.20*Math.sin(t*4.7+q.phase),'YXZ');
    const flutter=.54+.77*Math.sin(t*TAU*(5.0+.45*Math.sin(q.phase))+q.phase);for(const w of q.wings)w.hinge.rotation.z=w.side*flutter;
    flying++;if(u>=1){q.spot=f.target;q.flight=null;q.next=t+rr(1.5,4.8);landings++;}
   }else{
    q.p.position.copy(q.spot.point).add(V(0,.025,0));q.p.rotation.set(0,q.yaw,0);
    const fold=.87+.49*Math.sin(t*1.7+q.phase)**2;for(const w of q.wings)w.hinge.rotation.z=w.side*fold;
    resting++;
   }
  }
 }
 return {update,stats:()=>({total:swarm.length,flying,resting,landings,species:4,flowerSpots:spots.length}),swarm};
}
