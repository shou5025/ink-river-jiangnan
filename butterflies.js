import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x));
// Small, unsynchronized flutter cycles: the centre of travel is deliberately
// waved across and above its nominal route, with alternating accelerations.
// Keep exact takeoff/landing endpoints. Use this same trajectory when checking
// clearance, not a separate straight line that might miss flower heads.
export function butterflyFlightMotion12567(f,u,phase,output=V(0,0,0)){
 const arch=Math.sin(Math.PI*u),a2=arch*arch,e=u*u*(3-2*u);
 const effort=f.effort||1;
 const progress=clamp(e+a2*(.030*Math.sin(TAU*3.1*u+phase)+.013*Math.sin(TAU*5.1*u+.73*phase)));
 const dx=f.to.x-f.from.x,dz=f.to.z-f.from.z,dist=Math.hypot(dx,dz),amp=f.cross?Math.min(.34,dist*.042):Math.min(.18,dist*.15);
 const wander=amp*a2*(.73*Math.sin(TAU*2.4*u+phase)+.27*Math.sin(TAU*4.1*u+.55*phase));
 output.copy(f.from).lerp(f.to,progress);
 if(dist>.0001){output.x-=dz/dist*wander;output.z+=dx/dist*wander;}
 if(f.via)output.lerp(f.via,.92*a2);
 const bob=(f.cross?.135:.115)*Math.sin(TAU*(5.0+.38*Math.sin(phase))*u+phase)+.055*Math.sin(TAU*8.1*u+.7*phase);
 const variableLift=f.lift+arch*bob*(.87+.13*effort);
 output.y+=.05+arch*variableLift;
 return output;
}
export function createButterflies(scene,spots,routeDelta,seed=87561,river=null){
 let state=seed>>>0;const rand=()=>{state=(1664525*state+1013904223)>>>0;return state/4294967296},rr=(a,b)=>a+(b-a)*rand();
 // Jiangsu swallowtails: Papilio xuthus (yellow-black) and P. polytes
 // (dark wings, pale hindwing band), plus Pachliopta aristolochiae (common rose).
 // Shared small painted wing atlases; verified from Nanjing specimen and NMNS morphology.
 const bodyMat=new THREE.MeshStandardMaterial({color:'#30312a',roughness:.87}),roseBodyMat=new THREE.MeshStandardMaterial({color:'#c54a60',roughness:.89}),roseDorsalMat=new THREE.MeshStandardMaterial({color:'#292827',roughness:.87});
 const bodyGeo=new THREE.SphereGeometry(1,9,6),antennaGeo=new THREE.CylinderGeometry(.00055,.00055,.025,5);
 function wingGeo(back,commonRose12563=false){
  const sh=new THREE.Shape();sh.moveTo(0,0);
  if(back&&commonRose12563){sh.bezierCurveTo(.014,-.012,.034,-.010,.044,.001);sh.quadraticCurveTo(.051,.007,.049,.013);sh.quadraticCurveTo(.055,.018,.048,.023);sh.quadraticCurveTo(.051,.029,.043,.033);sh.quadraticCurveTo(.046,.038,.038,.041);sh.quadraticCurveTo(.036,.048,.039,.061);sh.quadraticCurveTo(.038,.068,.034,.061);sh.quadraticCurveTo(.032,.054,.031,.049);sh.quadraticCurveTo(.030,.045,.026,.042);sh.quadraticCurveTo(.020,.046,.016,.038);sh.quadraticCurveTo(.006,.041,0,0);}
  else if(back){sh.bezierCurveTo(.015,-.010,.038,-.012,.046,.002);sh.bezierCurveTo(.055,.016,.049,.026,.042,.031);sh.quadraticCurveTo(.045,.036,.039,.039);sh.quadraticCurveTo(.036,.045,.038,.058);sh.quadraticCurveTo(.033,.064,.029,.049);sh.quadraticCurveTo(.026,.043,.024,.041);sh.quadraticCurveTo(.015,.045,.010,.032);sh.quadraticCurveTo(.003,.019,0,0);}
  else if(commonRose12563){sh.bezierCurveTo(.020,-.020,.044,-.048,.056,-.042);sh.bezierCurveTo(.063,-.027,.060,-.005,.048,.011);sh.quadraticCurveTo(.018,.015,0,0);}
  else{sh.bezierCurveTo(.020,-.017,.043,-.045,.055,-.039);sh.bezierCurveTo(.069,-.020,.059,.006,.044,.014);sh.quadraticCurveTo(.015,.016,0,0);}
  const g=new THREE.ShapeGeometry(sh,16),a=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getY(i);uv.setXY(i,x/.07,(z+.05)/.12);a.setXYZ(i,x,.003*Math.sin(x/.07*Math.PI),z);}
  g.computeVertexNormals();return g;
 }
 function paint(kind,back){
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  g.fillStyle='#242727';g.fillRect(0,0,256,256);g.setTransform(256/.07,0,0,-256/.12,0,256*.07/.12);
  const oval=(x,z,rx,rz,rot,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,z,rx,rz,rot,0,TAU);g.fill();};
  const line=(pts,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(...pts[0]);for(const pt of pts.slice(1))g.lineTo(...pt);g.stroke();};
  if(kind===2){
   // Black/brown ground scales, fine gray-white bands on each side of the dark
   // forewing veins, a variable cream hindwing band and rose-red lunules.
   // Source: Nanjing 2021 IISDW specimen and NMNS collection 000383.
   const ground=g.createLinearGradient(.003,-.010,.061,.016);ground.addColorStop(0,'#242323');ground.addColorStop(.54,back?'#292627':'#3a3939');ground.addColorStop(1,'#242426');
   g.fillStyle=ground;g.fillRect(0,-.05,.07,.12);
   if(!back){
    const rays=[[.026,-.029],[.041,-.040],[.052,-.043],[.060,-.033],[.061,-.019],[.056,-.006],[.045,.010],[.028,.013]];
    // Slate-gray elongated intervein membrane, not bright decorative bars.
    for(const [x,z] of rays){
     const a=Math.atan2(z,x);
     g.save();g.translate(x*.69,z*.70);g.rotate(a);g.scale(x*.33,.0030);const veinGlow=g.createRadialGradient(0,0,0,0,0,1);veinGlow.addColorStop(0,'#929196');veinGlow.addColorStop(.45,'#6d6c70');veinGlow.addColorStop(1,'rgba(78,77,81,0)');g.fillStyle=veinGlow;g.beginPath();g.arc(0,0,1,0,TAU);g.fill();g.restore();
     line([[.003,0],[x*.48,z*.48],[x,z]],.00085,'#242528');
    }
    // paired veins with softer gray scale edging away from root
    for(const [x,z] of [[.044,-.036],[.060,-.023],[.055,.001]])line([[.013,-.003],[x*.67,z*.58],[x,z]],.00043,'#77767c');
   }else{
    // Four distinct irregular cream markings beyond the hindwing discal cell.
    const leaf=(x,z,rx,rz,rot,col)=>{g.save();g.translate(x,z);g.rotate(rot);g.fillStyle=col;g.beginPath();g.moveTo(-rx*.58,-rz);g.quadraticCurveTo(rx*.5,-rz*1.10,rx*.94,-rz*.18);g.quadraticCurveTo(rx*.90,rz*.7,rx*.36,rz);g.quadraticCurveTo(-rx*.8,rz*.84,-rx*.91,rz*.05);g.closePath();g.fill();g.restore();};
    for(const [x,z,rx,rz,a] of [[.026,.011,.0031,.008,-.92],[.0315,.0165,.0034,.0085,-.56],[.031,.023,.00325,.0075,-.15],[.0235,.0265,.0024,.0058,.51]])leaf(x,z,rx,rz,a,'#e9e3d1');
    for(const [x,z] of [[.047,.003],[.050,.014],[.046,.025],[.039,.035],[.028,.043],[.019,.039],[.009,.027]])line([[.003,.001],[x*.56,z*.61],[x,z]],.00065,'#242324');
    // Pink-red crescent spots along the actual scalloped hindwing margin.
    const crescent=(x,z,rx,rz,a)=>{g.save();g.translate(x,z);g.rotate(a);const rose=g.createLinearGradient(0,-rz,0,rz);rose.addColorStop(0,'#d75b72');rose.addColorStop(.66,'#bc4058');rose.addColorStop(1,'#a93649');g.fillStyle=rose;g.beginPath();g.moveTo(-rx,.12*rz);g.quadraticCurveTo(-rx*.50,-rz,rx*.10,-rz);g.quadraticCurveTo(rx*.92,-rz*.86,rx,.08*rz);g.quadraticCurveTo(rx*.45,.45*rz,-.02*rx,.28*rz);g.quadraticCurveTo(-rx*.45,.15*rz,-rx,.12*rz);g.fill();g.restore();};
    for(const [x,z,rx,rz,a] of [[.042,.011,.0036,.0034,1.25],[.0435,.018,.0040,.0040,1.55],[.0407,.0260,.0041,.0042,1.95],[.0355,.0335,.0043,.0042,2.35],[.0278,.0384,.00335,.00365,2.7],[.0192,.0359,.0034,.0040,3.1],[.0125,.028,.0028,.0040,3.75]])crescent(x,z,rx,rz,a);
    line([[.005,.009],[.009,.020],[.011,.026]],.0018,'#963c4b');
   }
  }else if(kind===0){
   const pale='#e4d48a',dark='#252827';
   if(!back){
    oval(.030,-.013,.024,.020,-.55,pale);
    for(const [x,z] of [[.047,-.035],[.058,-.025],[.057,-.010],[.050,.002],[.036,.010]])line([[.003,0],[x*.56,z*.62],[x,z]],.0027,dark);
    for(const [x,z,ang] of [[.019,-.021,.7],[.031,-.030,.5],[.044,-.032,.25],[.053,-.025,-.2],[.054,-.014,-.15],[.048,-.002,.5]])oval(x,z,.003,.006,ang,pale);
    line([[.008,-.004],[.018,-.014],[.025,-.023],[.032,-.030]],.005,dark);
   }else{
    oval(.024,.014,.022,.022,-.3,pale);
    for(const [x,z] of [[.045,.009],[.044,.024],[.035,.039],[.022,.039],[.011,.026]])line([[.002,0],[x*.56,z*.60],[x,z]],.0028,dark);
    for(const [x,z] of [[.044,.015],[.041,.026],[.033,.036],[.023,.037],[.014,.032]]){oval(x,z,.0035,.0026,.4,'#6c929d');oval(x-.002,z+.004,.0027,.0024,.3,pale);}
    oval(.020,.031,.004,.0035,.1,'#b66b3a');oval(.020,.031,.002,.002,.1,dark);oval(.033,.048,.0018,.007,.1,pale);
   }
  }else if(back){
   for(const [x,z,r] of [[.025,.013,-.7],[.032,.018,-.45],[.031,.024,.1],[.024,.027,.5],[.016,.024,.85]])oval(x,z,.005,.009,r,'#e6e1c6');
   for(const [x,z] of [[.044,.020],[.038,.032],[.026,.036],[.016,.031]])oval(x,z,.0027,.003,.4,'#a74d47');
  }else{
   for(const [x,z,a] of [[.048,-.027,.2],[.052,-.017,-.2],[.047,-.007,.3],[.038,.002,.7]])oval(x,z,.0012,.0032,a,'#d4d0b2');
   for(const [x,z] of [[.054,-.03],[.056,-.012],[.046,.005]])line([[.004,0],[x,z]],.0008,'#41433d');
  }
  g.resetTransform();let n=back?319:613;
  for(let i=0;i<2800;i++){n=(1664525*n+1013904223)>>>0;const x=n%256;n=(1664525*n+1013904223)>>>0;const y=n%256;g.fillStyle=i%2?'rgba(255,255,225,.065)':'rgba(0,0,0,.065)';g.fillRect(x,y,1,1);}
  const m=new THREE.CanvasTexture(c);m.colorSpace=THREE.SRGBColorSpace;m.anisotropy=2;return new THREE.MeshStandardMaterial({map:m,side:THREE.DoubleSide,roughness:.89});
 }
 const wingsGeo=[wingGeo(false),wingGeo(true)],roseWingsGeo=[wingGeo(false,true),wingGeo(true,true)],wingMats=[0,1,2].map(k=>[paint(k,false),paint(k,true)]);
 function makeModel(kind){
  const p=new THREE.Group(),wings=[];const rose=kind===2,body=new THREE.Mesh(bodyGeo,rose?roseBodyMat:bodyMat);body.scale.set(.004,.004,.023);p.add(body);
  if(rose){const dorsal=new THREE.Mesh(bodyGeo,roseDorsalMat);dorsal.scale.set(.0025,.0019,.0195);dorsal.position.y=.0026;dorsal.position.z=-.002;p.add(dorsal);}
  const head=new THREE.Mesh(bodyGeo,bodyMat);head.scale.set(.0047,.0047,.0047);head.position.z=-.021;p.add(head);
  if(rose){const face=new THREE.Mesh(bodyGeo,roseBodyMat);face.scale.set(.0044,.0025,.00265);face.position.set(0,-.0011,-.0241);p.add(face);}
  for(const side of [-1,1]){
   const ant=new THREE.Mesh(antennaGeo,bodyMat);ant.position.set(side*.004,.006,-.031);ant.rotation.set(-.95,0,side*.40);p.add(ant);
   const hinge=new THREE.Group();hinge.position.set(side*.003,.002,0);p.add(hinge);
   for(let j=0;j<2;j++){const w=new THREE.Mesh((rose?roseWingsGeo:wingsGeo)[j],wingMats[kind][j]);w.scale.x=side;hinge.add(w);}
   wings.push({hinge,side});
  }p.scale.setScalar(2*rr(.94,1.13)*(rose?1.16:1));scene.add(p);p.visible=false;return {p,wings,kind};
 }
 const swarm=[];
 for(const side of [-1,1])for(let at=1316;at<=1540;at+=11.5){
  const near=spots.filter(q=>q.side===side&&Math.abs(q.s-at)<8);if(near.length<2)continue;
  for(let j=0;j<(near.length>16?3:2);j++){const home=near[Math.floor(rr(0,near.length))],model=makeModel([4,8,11].includes(swarm.length%12)?2:swarm.length%3===0?1:0);swarm.push({...model,home,roamer:!!river&&j===0&&Math.floor(at/11.5)%2===0,spot:home,phase:rr(0,TAU),next:0,flight:null,yaw:rr(0,TAU),active:false,crossAfter:0});}
 }
 let flying=0,resting=0,landings=0,crossings=0,crossingNow=0,nextCross=0;
 // Sparse bank-to-bank routes for the existing independent roamer butterflies.
 // Bucket the actual flower-head positions once; no per-frame flower scans.
 const flowerBuckets=new Map(),shoreGap=new Map(),tmp=V(0,0,0);
 const canCross=!!(river?.logicalPoint&&river?.bankY),flightA=V(0,0,0),flightB=V(0,0,0);
 if(canCross)for(const q of spots){
  const key=Math.floor(q.s/3);if(!flowerBuckets.has(key))flowerBuckets.set(key,[]);
  flowerBuckets.get(key).push(q);
  const v=river.logicalPoint(q.point,q.s,tmp),ss=-v.z;
  shoreGap.set(q,q.side*(v.x-river.center(ss))-river.half(ss));
 }
 function localFlowers(ss,r=1.3){const pts=[];for(let k=Math.floor((ss-r)/3);k<=Math.floor((ss+r)/3);k++)pts.push(...(flowerBuckets.get(k)||[]));return pts;}
 function crossFlight12566(q,t,viewer){
  if(!canCross||t<nextCross||t<q.crossAfter||routeDelta(q.spot.s,viewer)<4||routeDelta(q.spot.s,viewer)>26||crossingNow>=2)return null;
  const a=q.spot,from=a.point.clone(),mid=a.s,sd=a.side;
  // Same neighbourhood, opposite bank, not the high garden rows or a bridge opening.
  const candidates=localFlowers(mid,7).filter(b=>b.side!==sd&&Math.abs(b.s-q.home.s)<8&&Math.abs(b.s-mid)<6&&(shoreGap.get(b)??8)<2.5&&Math.abs(shoreGap.get(b)??8)<2.9&&!(river.blocked||[]).some(x=>x>Math.min(mid,b.s)-6&&x<Math.max(mid,b.s)+6));
  candidates.sort((a0,b0)=>Math.abs(shoreGap.get(a0))+.24*Math.abs(a0.s-mid-1.5)-Math.abs(shoreGap.get(b0))-.24*Math.abs(b0.s-mid-1.5));
  const desired=Math.min(8,candidates.length),start=Math.floor(rand()*desired);
  for(let k=0;k<Math.min(5,desired);k++){
   const target=candidates[(k+start)%desired],to=target.point.clone(),d=to.clone().sub(from),dist=Math.hypot(d.x,d.z);
   if(dist<6||dist>20)continue;
   // Actual river ring and shoreline heights: ensure the wings stay beyond the
   // ground and near-bank flower canopy during lift-off and landing.
   const effort=Math.max(.90,q.p.scale.x/2.06);
   let lift=.47+.21*rand(),crossed=false;
   const preview={from,to,via:null,cross:true,lift:0,effort},probe=V(0,0,0);
   for(let j=1;j<40;j++){
    const u=j/40,arch=Math.sin(Math.PI*u);
    const p=butterflyFlightMotion12567(preview,u,q.phase,probe);
    const z=river.logicalPoint(p,mid,tmp),ss=-z.z,offset=z.x-river.center(ss),side=offset<0?-1:1,gap=Math.abs(offset)-river.half(ss);
    if(Math.abs(offset)<.8)crossed=true;
    let floor=.33;
    if(gap>-.3){
     floor=Math.max(floor,river.bankY(ss,side,gap)+.27);
     const nearEndpoint=Math.min(Math.hypot(p.x-from.x,p.z-from.z),Math.hypot(p.x-to.x,p.z-to.z));
     if(nearEndpoint>.23)for(const f of localFlowers(ss,.85)){
      if(f.side!==side||Math.abs(f.s-ss)>1.1)continue;
      if(Math.hypot(p.x-f.point.x,p.z-f.point.z)<.47)floor=Math.max(floor,f.point.y+.22);
     }
    }
    lift=Math.max(lift,(floor-p.y)/arch+.13);
   }
   if(!crossed||lift>2.35)continue;
   nextCross=t+1.7+rand()*.9;q.crossAfter=t+18+rand()*10;crossingNow++;crossings++;
   return {from,to,target,via:null,cross:true,start:t,duration:Math.max(7.4,Math.min(13.8,dist/1.42+1.4))*effort,lift,effort};
  }
  return null;
 }
 function choose(q){const candidates=spots.filter(p=>p.side===q.spot.side&&Math.abs(p.s-q.home.s)<7.5&&p.point.distanceToSquared(q.spot.point)>.16&&p.point.distanceToSquared(q.spot.point)<9);
  return candidates.length?candidates[Math.floor(rr(0,candidates.length))]:q.home;
 }
 function update(t,viewer){
  flying=0;resting=0;crossingNow=swarm.filter(q=>q.flight?.cross&&Math.abs(routeDelta(q.home.s,viewer))<32).length;
  for(const q of swarm){const active=Math.abs(routeDelta(q.home.s,viewer))<32;q.p.visible=active;
   if(!active){q.active=false;q.flight=null;continue;}if(!q.active){q.active=true;q.next=t+rr(.2,2.7);}
   if(!q.flight&&t>=q.next){if(q.roamer)q.flight=crossFlight12566(q,t,viewer);if(!q.flight){const target=choose(q);if(target===q.spot){q.next=t+1;}else{const from=q.spot.point.clone(),to=target.point.clone(),dist=from.distanceTo(to),lift=rr(.34,.75)+dist*.17;const mid=(q.spot.s+target.s)*.5,via=q.roamer&&rand()<.58?river.ringPoint(V(river.center(mid)+q.spot.side*(river.half(mid)-1.1),Math.max(.8,Math.min(2.3,(from.y+to.y)*.5)),-mid)):null;const effort=Math.max(.90,q.p.scale.x/2.06);q.flight={from,to,target,via,start:t,duration:(rr(1.7,3.7)+dist*.75+(via?3:0))*effort,lift:lift*.82,effort};}}}
   if(q.flight){
    const f=q.flight,u=clamp((t-f.start)/f.duration),arch=Math.sin(Math.PI*u);
    butterflyFlightMotion12567(f,u,q.phase,q.p.position);
    const dir=butterflyFlightMotion12567(f,Math.min(1,u+.012),q.phase,flightA).sub(butterflyFlightMotion12567(f,Math.max(0,u-.012),q.phase,flightB));
    if(dir.lengthSq()>.000001){
     const targetYaw=Math.atan2(-dir.x,-dir.z),turn=Math.atan2(Math.sin(targetYaw-q.yaw),Math.cos(targetYaw-q.yaw));
     q.yaw+=turn*.42;
     const pitch=Math.max(-.16,Math.min(.16,Math.atan2(dir.y,Math.hypot(dir.x,dir.z))*.30));
     q.p.rotation.set(pitch+.025*Math.sin(t*7.3+q.phase),q.yaw,Math.max(-.16,Math.min(.16,turn*.24))+.045*arch*Math.sin(t*5.9+q.phase),'YXZ');
    }
    // Butterflies clap their wings upwards and open them out, not the
    // downward bird-like stroke. Irregular phase and left/right steering.
    const pulse=t*TAU*((6.2+.36*Math.sin(q.phase))/Math.sqrt(f.effort||1))+1.12*Math.sin(t*3.1+q.phase)+.53*Math.sin(t*6.8+q.phase*.61);
    const flutter=.09+1.31*Math.pow(.5+.5*Math.sin(pulse),.81);
    for(const w of q.wings)w.hinge.rotation.z=w.side*(flutter+.055*w.side*Math.sin(t*4.3+q.phase));
    flying++;if(u>=1){if(f.cross)crossingNow=Math.max(0,crossingNow-1);q.spot=f.target;q.flight=null;q.next=t+rr(1.5,4.8);landings++;}
   }else{
    q.p.position.copy(q.spot.point).add(V(0,.05,0));q.p.rotation.set(0,q.yaw,0);
    const fold=.87+.49*Math.sin(t*1.7+q.phase)**2;for(const w of q.wings)w.hinge.rotation.z=w.side*fold;
    resting++;
   }
  }
 }
 return {update,stats:()=>({total:swarm.length,flying,resting,landings,crossings,crossingNow,species:3,speciesCounts:[0,1,2].map(k=>swarm.filter(q=>q.kind===k).length),flowerSpots:spots.length}),swarm};
}
