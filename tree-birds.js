import * as THREE from 'three';
// Small native white-eye inspired birds with naturally perched rest poses
// and short, forward-facing escape flights. All geometry is original.
export function createTreeBirds(scene,perches,routeDelta,seed=31721){
 let state=seed>>>0;const rnd=()=>{state=(1664525*state+1013904223)>>>0;return state/4294967296},rr=(a,b)=>a+(b-a)*rnd(),v3=(x,y,z)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2;
 const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.85}),olive=mat('#899544'),darkOlive=mat('#526333'),yellow=mat('#d1c55e'),belly=mat('#d5d3ba'),white=mat('#f2efe0'),black=mat('#292c24'),feet=mat('#6e6754');
 const ball=new THREE.SphereGeometry(1,12,9),cone=new THREE.ConeGeometry(1,1,10),eyeRing=new THREE.TorusGeometry(.0098,.00215,6,12),tailGeo=new THREE.ConeGeometry(1,1,7);
 const wingShape=new THREE.Shape();wingShape.moveTo(0,0);wingShape.quadraticCurveTo(.055,.018,.104,-.012);wingShape.quadraticCurveTo(.116,-.037,.084,-.068);wingShape.lineTo(.027,-.105);wingShape.quadraticCurveTo(.014,-.042,0,0);const flightWing=new THREE.ShapeGeometry(wingShape,8);flightWing.rotateX(-Math.PI/2);darkOlive.side=THREE.DoubleSide;
 const sph=(p,m,x,y,z,sx,sy,sz)=>{const o=new THREE.Mesh(ball,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o;};
 function makeBird(){
  const p=new THREE.Group(),head=new THREE.Group(),left=new THREE.Group(),right=new THREE.Group(),flight=new THREE.Group(),feetGroup=new THREE.Group();p.add(head,left,right,flight,feetGroup);
  sph(p,olive,0,.044,0,.043,.042,.058);sph(p,belly,0,.031,.012,.038,.031,.047);sph(p,yellow,0,.060,.038,.026,.022,.027);
  head.position.set(0,.071,.042);sph(head,olive,0,0,0,.033,.034,.035);sph(head,yellow,0,-.018,.021,.021,.015,.020);
  const beak=new THREE.Mesh(cone,black);beak.position.set(0,-.005,.040);beak.scale.set(.006,.022,.007);beak.rotation.x=Math.PI/2;head.add(beak);
  for(const side of [-1,1]){const x=side*.028;const ring=new THREE.Mesh(eyeRing,white);ring.rotation.y=side*Math.PI/2;ring.position.set(x,.009,.012);head.add(ring);sph(head,black,x+side*.002,.009,.012,.0038,.006,.006);}
  const tail=new THREE.Mesh(tailGeo,darkOlive);tail.position.set(0,.028,-.079);tail.rotation.x=-Math.PI/2;tail.scale.set(.018,.058,.009);p.add(tail);
  const wings=[];for(const [sign,anchor] of [[-1,left],[1,right]]){
   anchor.position.set(sign*.031,.053,.012);const folded=sph(anchor,darkOlive,sign*.010,-.006,-.025,.020,.014,.060);folded.rotation.y=sign*.16;
   const w=new THREE.Mesh(flightWing,darkOlive);w.scale.x=sign;anchor.add(w);w.visible=false;
   // Short dark primary feather strokes show an articulated wing silhouette.
   const feathers=[];for(let k=0;k<4;k++){const f=sph(anchor,olive,sign*(.034+k*.017),0,-.050-k*.004,.008,.004,.032);f.rotation.y=sign*.34;f.visible=false;feathers.push(f);}
   wings.push({anchor,folded,w,sign,feathers});
  }
  for(const side of [-1,1]){const x=side*.015;sph(feetGroup,feet,x,.011,.001,.004,.018,.004);for(let j=-1;j<=1;j++){const toe=sph(feetGroup,feet,x+j*.004,-.003,.010,.003,.003,.013);toe.rotation.y=j*.26;}}
  p.scale.setScalar(rr(1.02,1.24));scene.add(p);p.visible=false;return {p,head,wings,feetGroup,tail};
 }
 // A flock is placed from genuine branches in each wooded reach, not
 // at fixed route milestones that may have no nearby tree. Reuse a small
 // pool of visible rigs so more birds do not create thousands of meshes.
 const birds=[],pool=[],MAX_VISIBLE=64,used=new Set(),usable=perches.filter(p=>p.point.y>1.15&&p.point.y<11.5);
 for(let at=13;at<2000;at+=24){
  const near=usable.filter(q=>Math.abs(routeDelta(q.s,at))<13);
  if(!near.length)continue;
  const sides=[-1,1].filter(side=>near.some(q=>q.side===side)),chosen=[];
  if(!sides.length)sides.push(0);
  const count=near.length>=30?Math.floor(rr(5,8)):near.length>=10?Math.floor(rr(4,6)):Math.min(3,near.length);
  for(let j=0;j<count;j++){
   const side=sides[j%sides.length],onSide=near.filter(q=>(side===0||q.side===side)&&!used.has(q)&&chosen.every(c=>c.point.distanceToSquared(q.point)>.30));
   const options=onSide.length?onSide:near.filter(q=>!used.has(q)&&chosen.every(c=>c.point.distanceToSquared(q.point)>.30));
   if(!options.length)break;
   const ranked=options.map(q=>({q,score:Math.abs(q.point.y-3.7)*.44+Math.max(0,q.bankDistance??0)*.55+Math.abs(routeDelta(q.s,at))*.045+rr(0,1.3)-(q.waterward?.7:0)})).sort((a,b)=>a.score-b.score);
   const perch=ranked[Math.floor(rr(0,Math.min(4,ranked.length)))].q;used.add(perch);chosen.push(perch);
   const world=perch.point.clone();world.y+=.026;
   birds.push({model:null,perch,point:world,phase:rr(0,TAU),next:rr(1,8),cool:0,flight:null,yaw:rr(0,TAU),visible:false});
  }
 }
 let rigCount=0;
 function acquire(b){let model=pool.pop();if(!model&&rigCount<MAX_VISIBLE){model=makeBird();rigCount++;}if(!model)return false;b.model=model;Object.assign(b,model);b.p.visible=true;return true;}
 function release(b){if(!b.model)return;b.p.visible=false;pool.push(b.model);b.model=null;b.flight=null;}
 let lastCheck=-100,departures=0,landings=0,flights=0,perched=0,disturbed=0;
 function destination(b,threat,viewer){
  const occupied=new Set();for(const g of birds)if(g!==b&&g.visible){occupied.add(g.perch);if(g.flight)occupied.add(g.flight.target);}
  const candidates=usable.filter(p=>Math.abs(routeDelta(p.s,b.perch.s))<21&&p.point.distanceToSquared(b.point)>3.5&&p.point.distanceToSquared(b.point)<240&&!occupied.has(p));
  if(!candidates.length)return null;
  let viable=candidates.filter(q=>!threat||q.point.distanceToSquared(threat)>b.point.distanceToSquared(threat)+5.0);
  if(!viable.length)viable=candidates;
  return viable[Math.floor(rnd()*viable.length)];
 }
 function startFlight(b,q,t,threat){
  const from=b.point.clone(),to=q.point.clone();to.y+=.026;const delta=to.clone().sub(from),dist=delta.length(),duration=Math.max(.65,Math.min(3.2,dist/5.3)),lift=.35+Math.min(1.35,dist*.085);
  b.flight={from,to,target:q,t,duration,lift};b.next=t+duration+rr(3.0,10.5);b.cool=t+duration+1.6;departures++;if(threat)disturbed++;
 }
 function update(t,viewer,threats=[]){
  const checking=t-lastCheck>.16;if(checking)lastCheck=t;flights=0;perched=0;
  for(const b of birds){
   const active=Math.abs(routeDelta(b.perch.s,viewer))<58||b.flight&&Math.abs(routeDelta(b.flight.target.s,viewer))<58;
   if(!active){release(b);b.visible=false;continue;}
   if(!b.model&&!acquire(b)){b.visible=false;continue;}
   if(!b.visible)b.next=t+rr(.8,5.5);b.visible=true;
   if(checking&&!b.flight&&t>b.cool){
    const threat=threats.find(p=>Math.abs(p.y-b.point.y)<3.5&&Math.hypot(p.x-b.point.x,p.z-b.point.z)<2.75+Math.sin(b.phase)*.22);
    if(threat||t>b.next){const q=destination(b,threat,viewer);if(q)startFlight(b,q,t,threat);else b.next=t+8;}
   }
   if(b.flight){
    const f=b.flight,u=Math.min(1,(t-f.t)/f.duration),e=u*u*(3-2*u);
    b.p.position.copy(f.from).lerp(f.to,e);b.p.position.y+=f.lift*Math.sin(Math.PI*u);
    const delta=f.to.clone().sub(f.from).multiplyScalar(Math.max(.001,6*u*(1-u)));delta.y+=f.lift*Math.PI*Math.cos(Math.PI*u);
    const heading=Math.atan2(delta.x,delta.z);b.p.rotation.set(-Math.atan2(delta.y,Math.max(.15,Math.hypot(delta.x,delta.z)))*.54,heading,0,'YXZ');
    for(const w of b.wings){w.folded.visible=false;w.w.visible=true;w.feathers.forEach(x=>x.visible=true);w.anchor.rotation.z=w.sign*(.14+.88*Math.sin((t-f.t)*TAU*13));}
    b.feetGroup.visible=false;b.head.rotation.set(0,0,0);flights++;
    if(u>=1){b.perch=f.target;b.point.copy(f.to);b.yaw=heading;b.flight=null;landings++;}
   }else{
    b.p.position.copy(b.point);b.p.rotation.set(0,b.yaw+.16*Math.sin(t*.75+b.phase),0,'YXZ');
    b.head.rotation.y=.36*Math.sin(t*1.15+b.phase);b.head.rotation.x=.12*Math.sin(t*1.9+b.phase);b.feetGroup.visible=true;
    for(const w of b.wings){w.folded.visible=true;w.w.visible=false;w.feathers.forEach(x=>x.visible=false);w.anchor.rotation.z=0;}
    perched++;
   }
  }
 }
 return {update,stats:()=>({species:'綠繡眼',total:birds.length,rigs:rigCount,perched,flights,departures,landings,disturbed}),birds};
}
