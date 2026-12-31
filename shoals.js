import * as THREE from 'three';
import {SECTOR,nearPeriod,ringPoint,yawFor} from './route.js?v=65';
import {riverSurfaceHeight} from './floating.js';
// Small freshwater minnows: three-dimensional tapered bodies with translucent
// fins, drawn as natural silhouettes in the refracted underwater pass.
export function makeShoals(scene,center,half,bedY,fluid){
 let seed=962351;const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296},rr=(a,b)=>a+(b-a)*rnd(),TAU=2*Math.PI;
 const P=[],I=[],C=[];
 const rings=[[-.51,.012,.013],[-.44,.075,.065],[-.26,.121,.087],[.02,.109,.071],[.28,.065,.044],[.47,.024,.018],[.54,.018,.014]];
 const n=10;
 for(let j=0;j<rings.length;j++)for(let k=0;k<=n;k++){
  const [z,w,h]=rings[j],a=k/n*TAU;P.push(w*Math.cos(a),h*Math.sin(a),z);let c=.62+.26*(1-Math.sin(a))*.5;C.push(c,c*.96,c*.83);
  if(j<rings.length-1&&k<n){const q=j*(n+1)+k,b=q+n+1;I.push(q,q+1,b,q+1,b+1,b);}
 }
 function fin(points){let o=P.length/3;for(const p of points){P.push(...p);C.push(.74,.78,.68);}for(let i=1;i<points.length-1;i++)I.push(o,o+i,o+i+1);}
 fin([[0,0,.42],[0,.15,.81],[0,.012,.68],[0,-.15,.81]]);
 fin([[0,.06,-.13],[0,.17,.03],[0,.05,.24]]);
 for(const side of [-1,1])fin([[side*.065,.015,-.26],[side*.19,-.03,.02],[side*.08,-.045,.15]]);
 const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geom.setAttribute('color',new THREE.Float32BufferAttribute(C,3));geom.setIndex(I);geom.computeVertexNormals();
 const timer={value:0},swimPhase=new THREE.InstancedBufferAttribute(new Float32Array(2400),1),swimSpeed=new THREE.InstancedBufferAttribute(new Float32Array(2400),1);geom.setAttribute('swimPhase',swimPhase);geom.setAttribute('swimSpeed',swimSpeed);const material=new THREE.MeshStandardMaterial({color:'#405645',vertexColors:true,side:THREE.DoubleSide,roughness:.78});
 material.onBeforeCompile=sh=>{sh.uniforms.shoalTime=timer;sh.vertexShader='uniform float shoalTime; attribute float swimPhase,swimSpeed;\n'+sh.vertexShader;sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float tail=smoothstep(-.20,.82,position.z);float ph=swimPhase;transformed.x+=sin(shoalTime*(8.8+swimSpeed*4.6)-position.z*5.2+ph)*tail*tail*(.075+.065*swimSpeed);');};material.customProgramCacheKey=()=> 'minnow-independent-v51';
 // Seven distinct, irregular school scales (counts and actual physical
 // fish length). Each school varies within its size class, not clones.
 const profiles=[
  {id:'tiny',count:[4,7],size:[.057,.080],spread:.78,depth:[.08,.15]},
  {id:'small',count:[8,13],size:[.080,.102],spread:.90,depth:[.08,.19]},
  {id:'young',count:[14,19],size:[.098,.124],spread:1.0,depth:[.10,.21]},
  {id:'medium',count:[20,28],size:[.125,.151],spread:1.0,depth:[.12,.25]},
  {id:'large',count:[29,38],size:[.155,.185],spread:1.10,depth:[.13,.29]},
  {id:'denseSmall',count:[39,50],size:[.081,.119],spread:.88,depth:[.09,.22]},
  {id:'mixed',count:[55,68],size:[.080,.199],spread:1.25,depth:[.11,.34]}
 ];
 const sites=[4.8,7.5,11,16,31,47,49.5,54,58,62,84,99,102.5,105.8,108,128,143,145,149,154,159,178,194,198,200.5,204,207,222,242,245,248];
 const order=Array.from({length:sites.length},(_,i)=>i%profiles.length);for(let i=order.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
 const fryProfile={id:'fry',count:[15,31],size:[.022,.039],spread:.47,depth:[.055,.12]};
 const frySites=[6,15,27,50,57,69,91,103,109,124,146,158,171,196,207,219,239];
 const schoolSites=[...sites.map((at,i)=>({at,profile:profiles[order[i]]})),...frySites.map(at=>({at,profile:fryProfile}))].sort((a,b)=>a.at-b.at);
 const schools=[];let population=0;
 for(let i=0;i<schoolSites.length;i++){
  const at=schoolSites[i].at+rr(-.55,.55),side=i%3===0?0:i%2?1:-1,ratio=side?side*rr(.27,.76):rr(-.42,.42),phase=rr(0,TAU),profile=schoolSites[i].profile,count=Math.floor(rr(profile.count[0],profile.count[1]+1)),members=[];
  const spread=Math.sqrt(count/18)*profile.spread*rr(.78,1.30),baseSize=rr(profile.size[0],profile.size[1]),baseDepth=rr(...profile.depth);
  for(let j=0;j<count;j++){let a=rr(0,TAU),rad=Math.sqrt(rnd()),size=profile.id==='mixed'?rr(...profile.size):Math.max(profile.size[0]*.88,Math.min(profile.size[1]*1.12,baseSize*rr(.86,1.16)));members.push({x:Math.cos(a)*rad*rr(.47,.90)*spread,z:Math.sin(a)*rad*rr(.65,1.35)*spread,phase:rr(0,TAU),size,depth:baseDepth+rr(0,profile.id==='fry'?.04:.12),side:j%2?1:-1,cruise:profile.id==='fry'?rr(.27,.58):rr(.24,.52),react:rr(.9,3.7),turn:rr(1.6,3.2),tint:new THREE.Color((profile.id==='fry'?['#9bab91','#879b83','#b0b7a0','#718d79']:['#63816b','#526c59','#819383','#49644e'])[j%4])});}
  schools.push({at,ratio,phase,members,profile:profile.id,anchor:null,x:0,z:0,vx:0,vz:0,alarm:0,heading:phase,spread});population+=count;
 }
 // Nearby schools can mingle for a while, then return to their usual
 // paths. Multiple eligible pairs create different combinations over time.
 const pairPlans=[];for(let i=0;i<schools.length;i++)for(let j=i+1;j<Math.min(schools.length,i+4);j++){
  const a=schools[i],b=schools[j];if(a.profile===b.profile||Math.abs(a.at-b.at)>14)continue;
  pairPlans.push({a,b,id:i+':'+j,period:rr(54,96),duration:rr(18,29),phase:rr(0,85)});
 }
 let minglingPairs=0,mixEvents=0,lastMixIds=new Set();const combinationHistory=new Set();
 const mixableTypes=[...new Set(pairPlans.map(p=>[p.a.profile,p.b.profile].sort().join('+')))];
 const mesh=new THREE.InstancedMesh(geom,material,population);mesh.frustumCulled=false;mesh.count=0;scene.add(mesh);
 const o=new THREE.Object3D();let visible=0,alerted=0,escapeEvents=0;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 let maxStep=0,maxTurn=0,activeHunt=[],birdCatches=0;
 function update(t,viewer,dt,boats){
  timer.value=t;dt=Math.min(.065,Math.max(0,dt||0));visible=0;alerted=0;maxStep=0;maxTurn=0;activeHunt=[];
  const goals=new Map(),mixing=new Map(),activeMixIds=new Set();
  for(const q of schools){const anchor=nearPeriod(q.at,viewer,SECTOR);if(anchor<viewer-11||anchor>viewer+58)continue;
   const z=-anchor+Math.sin(t*.19+q.phase)*2.0+Math.sin(t*.063+q.phase*.7)*.6,x=center(-z)+q.ratio*half(-z)+Math.sin(t*.26+q.phase)*.60;goals.set(q,{anchor,x,z});}
  const candidates=[];for(const p of pairPlans){const A=goals.get(p.a),B=goals.get(p.b);if(!A||!B||Math.abs(A.anchor-B.anchor)>15)continue;const age=((t+p.phase)%p.period+p.period)%p.period;if(age>=p.duration)continue;
    const wave=Math.sin(Math.PI*age/p.duration),weight=Math.max(0,wave)**.62;if(weight>.08)candidates.push({p,A,B,weight});}
  candidates.sort((a,b)=>b.weight-a.weight);minglingPairs=0;
  for(const {p,A,B,weight} of candidates){if(mixing.has(p.a)||mixing.has(p.b))continue;const midX=(A.x+B.x)*.5,midZ=(A.z+B.z)*.5;
   mixing.set(p.a,{partner:p.b,weight});mixing.set(p.b,{partner:p.a,weight});A.x+=(midX-A.x)*weight;B.x+=(midX-B.x)*weight;A.z+=(midZ-A.z)*weight;B.z+=(midZ-B.z)*weight;
   if(weight>.54){activeMixIds.add(p.id);minglingPairs++;combinationHistory.add([p.a.profile,p.b.profile].sort().join('+'));if(!lastMixIds.has(p.id))mixEvents++;}}
  lastMixIds=activeMixIds;
  for(const q of schools){
   const goal=goals.get(q);if(!goal)continue;const {anchor,x:goalX,z:goalZ}=goal;const mingle=mixing.get(q);
   if(q.anchor===null||Math.abs(q.anchor-anchor)>SECTOR*.5){
    q.anchor=anchor;q.x=goalX;q.z=goalZ;q.vx=.24*Math.cos(q.phase);q.vz=.26*Math.sin(q.phase);q.alarm=0;
    for(const f of q.members){f.px=q.x+f.x;f.pz=q.z+f.z;f.vx=q.vx+.055*Math.sin(f.phase);f.vz=q.vz+.055*Math.cos(f.phase);f.heading=-Math.atan2(f.vx,-f.vz);f.alarm=0;f.curDepth=f.depth;f.wag=0;}
   }
   // Only the school's loose centre is steered by the migrating route.
   // Its members retain independent absolute positions and velocities.
   let fx=(goalX-q.x)*.38,fz=(goalZ-q.z)*.38,danger=0;
   for(const boat of boats){
    const ahead=Math.min(1.9,Math.abs(boat.speed||0)*.76),px=boat.x+(boat.dx||0)*ahead,pz=boat.z+(boat.dz||-1)*ahead,dx=q.x-px,dz=q.z-pz,d=Math.hypot(dx,dz);
    const reach=boat.moored?1.55:4.6;if(d>reach)continue;
    const v=Math.max(0,1-d/reach)*(boat.moored?.50:1),inv=1/Math.max(.12,d);
    fx+=dx*inv*v*3.8;fz+=dz*inv*v*3.8;danger=Math.max(danger,clamp(v*1.75,0,1));
   }
   if(danger>.22&&q.alarm<.12)escapeEvents++;
   q.alarm+=(danger-q.alarm)*Math.min(1,dt*(danger>q.alarm?2.5:.48));if(q.alarm>.18)alerted++;
   q.vx+=(fx-q.vx)*Math.min(1,dt*1.25);q.vz+=(fz-q.vz)*Math.min(1,dt*1.25);
   const limiting=.58+q.alarm*1.25,gs=Math.hypot(q.vx,q.vz);if(gs>limiting){q.vx*=limiting/gs;q.vz*=limiting/gs;}
   q.x+=q.vx*dt;q.z+=q.vz*dt;
   const s0=-q.z,h0=half(s0),m0=center(s0);q.x=clamp(q.x,m0-h0+.9,m0+h0-.9);q.z=clamp(q.z,-anchor-7.2,-anchor+7.2);
   // Snapshot old state to avoid simulation order affecting the shoal.
   for(const f of q.members){f.ox=f.px;f.oz=f.pz;f.ovx=f.vx;f.ovz=f.vz;}
   for(const f of q.members){
    let closeX=0,closeZ=0,alignX=0,alignZ=0,repelX=0,repelZ=0,n=0,localDanger=0,escapeX=0,escapeZ=0;
    // Nearby fish align and cohere, with short-range separation preventing
    // overlap. A turning school changes course progressively, not rigidly.
    for(const g of q.members){if(g===f)continue;const dx=g.ox-f.ox,dz=g.oz-f.oz,d2=dx*dx+dz*dz;if(d2>1.0)continue;
     closeX+=g.ox;closeZ+=g.oz;alignX+=g.ovx;alignZ+=g.ovz;n++;
     const spacing=Math.max(.075,Math.min(.255,.045+(f.size+g.size)*.92));if(d2<spacing*spacing){const d=Math.sqrt(Math.max(.0001,d2)),push=(spacing-d)/d;repelX-=dx*push;repelZ-=dz*push;}
    }
    if(mingle&&mingle.weight>.25)for(const g of mingle.partner.members){if(!Number.isFinite(g.px)||!Number.isFinite(g.pz))continue;const dx=g.px-f.ox,dz=g.pz-f.oz,d2=dx*dx+dz*dz,margin=.10+(f.size+g.size)*.38;if(d2<margin*margin){const d=Math.sqrt(Math.max(.001,d2)),push=(margin-d)/d;repelX-=dx*push*.85;repelZ-=dz*push*.85;}}
    for(const b of boats){const ahead=Math.min(1.4,Math.abs(b.speed||0)*.62),dx=f.ox-b.x-(b.dx||0)*ahead,dz=f.oz-b.z-(b.dz||-1)*ahead,d=Math.hypot(dx,dz),reach=b.moored?1.40:3.9;if(d>reach)continue;
     const threat=clamp((1-d/reach)*1.65,0,1)*(b.moored?.48:1);localDanger=Math.max(localDanger,threat);escapeX+=dx/Math.max(.12,d)*threat;escapeZ+=dz/Math.max(.12,d)*threat;}
    f.alarm+=(localDanger-f.alarm)*Math.min(1,dt*(localDanger>f.alarm?f.react:.43));
    const crowdDist=Math.hypot(q.x-f.ox,q.z-f.oz),pull=.32+Math.max(0,crowdDist-q.spread*.84)*.27;
    let desiredX=q.vx*.70+(q.x-f.ox)*pull+Math.sin(t*.71+f.phase)*.13+escapeX*f.alarm*1.9+repelX*.79;
    let desiredZ=q.vz*.70+(q.z-f.oz)*pull+Math.cos(t*.57+f.phase)*.13+escapeZ*f.alarm*1.9+repelZ*.79;
    if(n){desiredX+=(alignX/n-f.ovx)*.32+(closeX/n-f.ox)*.15;desiredZ+=(alignZ/n-f.ovz)*.32+(closeZ/n-f.oz)*.15;}
    const want=Math.hypot(desiredX,desiredZ),maxSpeed=f.cruise+.18+1.45*f.alarm;
    if(want>maxSpeed){desiredX*=maxSpeed/want;desiredZ*=maxSpeed/want;}
    else if(want<.12){desiredX+=f.ovx*.36+Math.sin(f.phase+t*.24)*.10;desiredZ+=f.ovz*.36+Math.cos(f.phase+t*.24)*.10;}
    // Turn with bounded angular velocity; orientation and displacement follow
    // the individual fish, rather than rotating an array of group offsets.
    const targetHeading=-Math.atan2(desiredX,-desiredZ),delta=wrap(targetHeading-f.heading),turn=clamp(delta,-(f.turn+f.alarm*1.3)*dt,(f.turn+f.alarm*1.3)*dt);
    f.heading=wrap(f.heading+turn);maxTurn=Math.max(maxTurn,Math.abs(turn));
    const current=Math.hypot(f.ovx,f.ovz),desiredSpeed=clamp(Math.hypot(desiredX,desiredZ),.085,maxSpeed),speed=current+(desiredSpeed-current)*Math.min(1,dt*(1.7+f.alarm*3));
    f.vx=-Math.sin(f.heading)*speed;f.vz=-Math.cos(f.heading)*speed;
    let x=f.ox+f.vx*dt,z=f.oz+f.vz*dt;
    const s=-z,hw=half(s),mid=center(s),lim=hw-.28;
    if(x<mid-lim||x>mid+lim){x=clamp(x,mid-lim,mid+lim);f.vx*=-.45;f.heading=-Math.atan2(f.vx,-f.vz);}
    f.px=x;f.pz=z;maxStep=Math.max(maxStep,Math.hypot(x-f.ox,z-f.oz));
    const off=x-mid,targetDepth=f.depth+.22*f.alarm+.065*Math.sin(t*.78+f.phase)+.021*Math.sin(t*1.31+f.phase*2.0);
    const oldDepth=f.curDepth;f.curDepth+=(targetDepth-f.curDepth)*Math.min(1,dt*(1.1+f.alarm*1.2));const water=riverSurfaceHeight(x,z,t,fluid);
    const y=Math.min(water-.065,Math.max(bedY(s,off)+.055,water-f.curDepth));
    if((f.caughtUntil||0)>t)continue;
    if(f.curDepth<.29&&f.size<.145)activeHunt.push({fish:f,school:q});
    o.position.copy(ringPoint(new THREE.Vector3(x,y,z)));o.rotation.set(clamp((f.curDepth-oldDepth)*17,-.16,.16),f.heading+yawFor(s),clamp(-turn*.75,-.16,.16));o.scale.setScalar(f.size);o.updateMatrix();mesh.setMatrixAt(visible,o.matrix);mesh.setColorAt(visible,f.tint);swimPhase.setX(visible,f.phase);swimSpeed.setX(visible,clamp(speed/.95,0,1.8));visible++;
   }
  }
  mesh.count=visible;mesh.instanceMatrix.needsUpdate=true;swimPhase.needsUpdate=true;swimSpeed.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 }
 function takeMinnow(target,t){
  const f=target?.fish,q=target?.school;if(!f||!q||(f.caughtUntil||0)>t)return false;
  f.caughtUntil=t+32;q.alarm=1;birdCatches++;
  for(const g of q.members){const dx=g.px-f.px,dz=g.pz-f.pz,d=Math.hypot(dx,dz);if(d<1.7&&d>.015){g.alarm=Math.max(g.alarm,.85);g.vx+=dx/d*.55;g.vz+=dz/d*.55;g.curDepth+=.11;}}
  return true;
 }
 return {update,huntCandidates:()=>activeHunt,takeMinnow,stats:()=>({birdCatches,schools:schools.length,minnows:population,schoolCenters:schools.map(q=>Math.round(q.at*10)/10),visible,alerted,escapeEvents,maxStep,maxTurn,individualSteering:true,minglingPairs,mixEvents,mixableTypes,observedCombinations:[...combinationHistory],miniatureSchools:schools.filter(q=>q.profile==='fry').length,schoolTypes:[...profiles,fryProfile].map(p=>({id:p.id,count:p.count,sizeMetres:p.size.map(x=>x*1.32),groups:schools.filter(s=>s.profile===p.id).length})),minSchool:Math.min(...schools.map(q=>q.members.length)),maxSchool:Math.max(...schools.map(q=>q.members.length))}),schools};
}
