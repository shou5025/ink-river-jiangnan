import * as THREE from 'three';
import {SECTOR,ROUTE_LENGTH,nearPeriod,ringPoint,yawFor} from './route.js?v=65';
import {riverSurfaceHeight} from './floating.js?v=1023';
// Small freshwater minnows: three-dimensional tapered bodies with translucent
// fins, drawn as natural silhouettes in the refracted underwater pass.
export function makeShoals(scene,center,half,bedY,fluid){
 let seed=962351;const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296},rr=(a,b)=>a+(b-a)*rnd(),TAU=2*Math.PI;
 const P=[],I=[],C=[],F=[];
 const rings=[[-.51,.012,.013],[-.44,.075,.065],[-.26,.121,.087],[.02,.109,.071],[.28,.065,.044],[.47,.024,.018],[.54,.018,.014]];
 const n=10;
 for(let j=0;j<rings.length;j++)for(let k=0;k<=n;k++){
  const [z,w,h]=rings[j],a=k/n*TAU;P.push(w*1.16*Math.cos(a),h*Math.sin(a),z);let c=.54+.38*(1-Math.sin(a))*.5;C.push(c,c*.98,c*.94);F.push(0);
  if(j<rings.length-1&&k<n){const q=j*(n+1)+k,b=q+n+1;I.push(q,q+1,b,q+1,b+1,b);}
 }
 function fin(points,kind=2){let o=P.length/3;for(const p of points){P.push(...p);C.push(.74,.78,.68);F.push(kind);}for(let i=1;i<points.length-1;i++)I.push(o,o+i,o+i+1);}
 fin([[0,0,.42],[0,.15,.81],[0,.012,.68],[0,-.15,.81]],1);
 fin([[0,.06,-.13],[0,.17,.03],[0,.05,.24]]);
 for(const side of [-1,1])fin([[side*.065,.015,-.26],[side*.19,-.03,.02],[side*.08,-.045,.15]]);
 const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geom.setAttribute('color',new THREE.Float32BufferAttribute(C,3));geom.setAttribute('finKind',new THREE.Float32BufferAttribute(F,1));geom.setIndex(I);geom.computeVertexNormals();
 const timer={value:0},swimPhase=new THREE.InstancedBufferAttribute(new Float32Array(2400),1),swimSpeed=new THREE.InstancedBufferAttribute(new Float32Array(2400),1),fishReveal=new THREE.InstancedBufferAttribute(new Float32Array(2400),1),scaleFlash=new THREE.InstancedBufferAttribute(new Float32Array(2400),1),riverSpecies=new THREE.InstancedBufferAttribute(new Float32Array(2400),1);
 geom.setAttribute('swimPhase',swimPhase);geom.setAttribute('swimSpeed',swimSpeed);geom.setAttribute('fishReveal',fishReveal);geom.setAttribute('scaleFlash',scaleFlash);geom.setAttribute('riverSpecies',riverSpecies);
 const material=new THREE.MeshStandardMaterial({color:'#dedfce',vertexColors:true,side:THREE.DoubleSide,roughness:.56,metalness:.035,blending:THREE.NoBlending});
 // The underwater render target already stores RGBA. Mark the actual
 // depth-tested, animated model's pixels in its otherwise unused alpha;
 // opaque sand, rock, plants and koi continue writing alpha=1.
 // The water pass refracts these same pixels, no extra geometry or render.
 material.onBeforeCompile=sh=>{
  sh.uniforms.shoalTime=timer;
  sh.vertexShader='uniform float shoalTime; attribute float swimPhase,swimSpeed,fishReveal,scaleFlash,finKind,riverSpecies; varying float vMinnowReveal,vScaleFlash,vWhitefish;\n'+sh.vertexShader;
  // Local Taihu species keep their grey-silver skin. Only the fin
  // vertices of the new instances receive their muted characteristic
  // colors: yellow-orange tail on 黄尾鲴 and red fins on 红鳍原鲌.
  // Base minnow geometry/color is exactly unchanged for every other fish.
  sh.vertexShader=sh.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n #if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR)\n if(riverSpecies>.5&&riverSpecies<1.5&&finKind>.5&&finKind<1.5){vColor.rgb*=vec3(1.12,.80,.40);}else if(riverSpecies>1.5&&riverSpecies<2.5&&finKind>.5){vColor.rgb*=vec3(1.12,.49,.46);}\n #endif\n');
  sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vMinnowReveal=fishReveal;vScaleFlash=scaleFlash;vWhitefish=step(2.5,riverSpecies);if(riverSpecies>2.5){transformed.y+=.065*(1.-smoothstep(-.50,-.30,position.z));}float tail=smoothstep(-.20,.82,position.z);float ph=swimPhase;transformed.x+=sin(shoalTime*(8.8+swimSpeed*4.6)-position.z*5.2+ph)*tail*tail*(.075+.065*swimSpeed);');
  sh.fragmentShader='varying float vMinnowReveal,vScaleFlash,vWhitefish;\n'+sh.fragmentShader;
  // Real light-dependent specular reflection from the scales, not an
  // emissive pulse. Briefly reduce roughness during a turn; the directional
  // underwater light and view half-vector decide if a flash is visible.
  sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.23,vScaleFlash*.72);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n reflectedLight.directSpecular*=1.0+1.65*vScaleFlash;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n float normalAlpha=1.0-clamp(vMinnowReveal,0.0,.94);\n // Reserve alpha below .06 for the actual close silver whitefish pixels.\n gl_FragColor.a=mix(normalAlpha,.006,vWhitefish*smoothstep(.58,.91,vMinnowReveal));');
 };material.customProgramCacheKey=()=> 'minnow-reveal-12566-whitefish-lane';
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
 // Two distinct, muted freshwater color families; neither is emissive.
 // A minority of naturally grey-green fish preserves local variety.
 const palettes={blue:['#34547d','#27466e','#3d5e80','#314b73'],red:['#bb4932','#a8392b','#b9563e','#943729'],natural:['#849785','#a3ad96','#748d7b','#9ba797']};
 const townRed=['#b64c35','#a34331','#bf583d','#9f4938'].map(c=>new THREE.Color(c));
 const townFry=['#a66a52','#b77a5c','#98614a','#b57a65'].map(c=>new THREE.Color(c));
 const fryPalettes={blue:['#647e98','#56738c','#76899b','#536d85'],red:['#a66550','#b57860','#93604f','#ba846d'],natural:['#9bab91','#879b83','#b0b7a0','#718d79']};
 for(let i=0;i<schoolSites.length;i++){
  const at=schoolSites[i].at+rr(-.55,.55),side=i%3===0?0:i%2?1:-1,ratio=side?side*rr(.16,i%5===0?.68:.34):rr(-.19,.19),phase=rr(0,TAU),profile=schoolSites[i].profile,count=Math.floor(rr(profile.count[0],profile.count[1]+1)),members=[];
  const spread=Math.sqrt(count/18)*profile.spread*rr(.78,1.30),baseSize=rr(profile.size[0],profile.size[1]),baseDepth=rr(...profile.depth),colorFamily=['blue','red','blue','red','natural'][i%5];
  for(let j=0;j<count;j++){let a=rr(0,TAU),rad=Math.sqrt(rnd()),size=profile.id==='mixed'?rr(...profile.size):Math.max(profile.size[0]*.88,Math.min(profile.size[1]*1.12,baseSize*rr(.86,1.16)));members.push({x:Math.cos(a)*rad*rr(.47,.90)*spread,z:Math.sin(a)*rad*rr(.65,1.35)*spread,phase:rr(0,TAU),size:size*(profile.id==='fry'?1.13:1.10),depth:Math.max(.036,baseDepth*(i%3===1?.53:.36))+rr(0,profile.id==='fry'?.018:.035),side:j%2?1:-1,cruise:profile.id==='fry'?rr(.27,.58):rr(.24,.52),react:rr(.9,3.7),turn:rr(1.6,3.2),tint:new THREE.Color((profile.id==='fry'?fryPalettes:palettes)[colorFamily][j%4]),townTint:colorFamily!=='red'&&(i*7+j*3)%10<7?(profile.id==='fry'?townFry:townRed)[(i+j)%4]:null});}
  schools.push({at,ratio,phase,members,profile:profile.id,colorFamily,whitefishEligible:i%2===0,curious:i%3!==1,anchor:null,x:0,z:0,vx:0,vz:0,alarm:0,heading:phase,spread});population+=count;
 }
 // Nearby schools can mingle for a while, then return to their usual
 // paths. Multiple eligible pairs create different combinations over time.
 const pairPlans=[];for(let i=0;i<schools.length;i++)for(let j=i+1;j<Math.min(schools.length,i+4);j++){
  const a=schools[i],b=schools[j];if(a.profile===b.profile||Math.abs(a.at-b.at)>14)continue;
  pairPlans.push({a,b,id:i+':'+j,period:rr(54,96),duration:rr(18,29),phase:rr(0,85)});
 }
 // Taihu Li Shan Bay survey: 黄尾鲴 (Xenocypris davidi) and
 // 翘嘴鲌 (Culter alburnus) juveniles, unique to these marsh sites.
 // Sparse medium silver-grey river fish are unique to the marsh:
 // full-route period so a technical sector never clones them elsewhere.
 const marshSilver=['#929f90','#a8ad9e','#788675','#a2a692','#879382'].map(c=>new THREE.Color(c));
 const whiteSilver=['#d0d5d0','#dee1da','#c3cece','#d5dcd5','#ccd5d1'].map(c=>new THREE.Color(c));
 const marshPlans=[[1609,-1,4,.55],[1647,1,4,.62],[1689,-1,5,.61],[1729,1,3,.56],[1764,-1,5,.62],[1805,1,4,.55],[1843,-1,3,.62],[1879,1,4,.56],[1910,-1,4,.52]];
 for(let i=0;i<marshPlans.length;i++){
  const [at,side,count,ratio]=marshPlans[i],members=[],phase=.62+i*1.49;
  for(let j=0;j<count;j++){
   // 1.32 times instance scale = 20–35 cm from snout to tail.
   const juvenile=i%2===1||i===2||i===6,size=juvenile?.125+.022*((j*7+i*3)%11)/10:.155+.108*((j*7+i*3)%11)/10,theta=(j*2.39996+i*.91),rad=.38+.14*(j%3);
   members.push({x:Math.cos(theta)*rad,z:Math.sin(theta)*rad*1.6,phase:phase+j*.93,size,depth:juvenile?.061+.008*((j+i)%5):.090+.012*((j+i)%5),side:j%2?1:-1,
    cruise:.66+.042*(j%4),react:1.8+.18*(j%4),turn:1.45+.22*(j%4),tint:(juvenile?whiteSilver:marshSilver)[(j+i)%marshSilver.length],townTint:null,riverForm:juvenile?'Culter alburnus':'Xenocypris davidi'});
  }
  schools.push({at,period:ROUTE_LENGTH,marshMedium:true,crossSide:side,crossStart:null,ratio:side*ratio,phase,members,profile:'marshMedium',colorFamily:'natural',curious:false,anchor:null,x:0,z:0,vx:0,vz:0,alarm:0,heading:phase,spread:1.02});
  population+=count;
 }
 let minglingPairs=0,mixEvents=0,lastMixIds=new Set();const combinationHistory=new Set();
 const mixableTypes=[...new Set(pairPlans.map(p=>[p.a.profile,p.b.profile].sort().join('+')))];
 const mesh=new THREE.InstancedMesh(geom,material,population);mesh.frustumCulled=false;mesh.count=0;scene.add(mesh);
 const o=new THREE.Object3D(),townTint=new THREE.Color();let visible=0,alerted=0,escapeEvents=0;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 let maxStep=0,maxTurn=0,activeHunt=[],activeWhitefish=[],birdCatches=0,approaching=0,disturbedFish=0,nearBoatFish=0,readableFish=0,townRedVisible=0,marshMediumVisible=0,marshNearBoat=0,marshLaneFish=0,convertedWhitefishVisible=0,convertedWhitefishGroups=0,depthSum=0,minVisibleDepth=Infinity,maxVisibleDepth=0,flashingFish=0;
 // Use actual hull footprints plus the shallow-water solver, not a large
 // fixed circular exclusion zone which makes fish disappear before the
 // boat gets near. Wake, oar and ripple disturbances propagate to fish.
 function waterThreat(x,z){
  const u=Math.floor((x-fluid.origin.x)/fluid.dx),v=Math.floor((z-fluid.origin.y)/fluid.dx);
  if(u<=0||u>=fluid.w-1||v<=0||v>=fluid.h-1)return [0,0,0];
  const i=v*fluid.w+u;if(!fluid.mask[i])return [0,0,0];
  const dx=(fluid.H[i+1]-fluid.H[i-1])/(2*fluid.dx),dz=(fluid.H[i+fluid.w]-fluid.H[i-fluid.w])/(2*fluid.dx);
  const strength=clamp((Math.abs(fluid.V[i])-.032)*5.0+Math.hypot(dx,dz)*2.1+fluid.foam[i]*2.4,0,1);
  return [strength,dx,dz];
 }
 function hullThreat(boat,x,z){
  const dx=x-boat.x,dz=z-boat.z;if(Math.abs(dx)>8||Math.abs(dz)>8)return [0,0,0];
  const along=dx*(boat.dx??0)+dz*(boat.dz??-1),cross=-dx*(boat.dz??-1)+dz*(boat.dx??0);
  const speed=Math.abs(boat.speed||0),radiusX=(boat.width||1.65)*.46+(boat.moored?.40:.48+Math.min(.55,speed*.22)),
   radiusZ=(boat.length||4.3)*.47+(boat.moored?.30:.45+Math.min(1.1,speed*.53));
  const d=Math.hypot(cross/radiusX,along/radiusZ),threat=clamp((1.45-d)*1.75,0,1)*(boat.moored?.75:1);
  if(threat<=0)return [0,0,0];
  // Flee out toward the nearer hull flank rather than remaining on a
  // track directly in front of the advancing bow.
  const side=Math.sign(cross)||1,cx=-(boat.dz??-1)*side,cz=(boat.dx??0)*side,inv=1/Math.max(.12,Math.hypot(dx,dz));
  return [threat,dx*inv*.30+cx*.70,dz*inv*.30+cz*.70];
 }
 function update(t,viewer,dt,boats){
  timer.value=t;dt=Math.min(.065,Math.max(0,dt||0));visible=0;alerted=0;maxStep=0;maxTurn=0;activeHunt=[];activeWhitefish=[];approaching=0;disturbedFish=0;nearBoatFish=0;readableFish=0;townRedVisible=0;marshMediumVisible=0;marshNearBoat=0;marshLaneFish=0;convertedWhitefishVisible=0;convertedWhitefishGroups=0;depthSum=0;minVisibleDepth=Infinity;maxVisibleDepth=0;flashingFish=0;
  const goals=new Map(),mixing=new Map(),activeMixIds=new Set();
  for(const q of schools){const anchor=nearPeriod(q.at,viewer,q.period||SECTOR);if(anchor<viewer-11||anchor>viewer+58)continue;
   const home=((anchor%ROUTE_LENGTH)+ROUTE_LENGTH)%ROUTE_LENGTH;
   // Every other ordinary school keeps its exact size class and count,
   // but becomes a local juvenile whitefish school in the shallow marsh.
   // Absolute 2km home, never just a matching 250m technical sector;
   // exclude the watergate transition. Existing medium schools unchanged.
   const convertedWhitefish=!!q.whitefishEligible&&home>=1550&&home<1960;
   let z=-anchor+Math.sin(t*.19+q.phase)*2.0+Math.sin(t*.063+q.phase*.7)*.6,x=center(-z)+q.ratio*half(-z)+Math.sin(t*.26+q.phase)*.60;
   if(q.marshMedium&&q.members[0].riverForm==='Culter alburnus'){
    // Juvenile silver whitefish hold a real territory in the standard
    // sailing corridor: slow, small independent shoal loops, not bank-to-
    // bank crossings that reach the bow too late. The existing hull and
    // surface disturbance avoidance moves the actual fish away on passage.
    const phase=t*(.155+.009*Math.sin(q.phase))+q.phase;
    z=-anchor+2.7*Math.sin(phase)+.55*Math.sin(phase*1.71);
    x=center(-z)+1.40*Math.cos(phase)+.22*Math.sin(phase*2.31);
   }else if(q.marshMedium){
    // Open-water crossing, not a bank-bound patrol. Alternate sides over
    // a broad transverse route through the boat's normal sailing lane.
    const dist=anchor-viewer;
    if(q.anchor!==anchor)q.crossStart=null;
    const period=37+3*Math.sin(q.phase),span=Math.min(9.2,half(anchor)*.72);
    let phase=t*TAU/period+q.phase;
    if(q.crossStart===null&&dist<24&&dist>-4){q.crossStart=t;q.crossFrom=q.anchor===anchor?Math.sign(q.x-center(-q.z))||q.crossSide:q.crossSide;}
    if(q.crossStart!==null){
      const age=t-q.crossStart;
      if(age<15){
       // Start crossing before the boat reaches the shoal. Aim across
       // the centre and stay in the vicinity, not attached to the boat.
       const progress=Math.min(1,age/12);
       x=center(-z)+q.crossFrom*span*(.35-1.35*progress);
      } else phase=(age-15)*TAU/period+Math.PI*(q.crossFrom>0?1:0);
    }
    if(q.crossStart===null||t-q.crossStart>=15)x=center(-z)+span*Math.cos(phase);
    z=-anchor+2.2*Math.sin(phase*.72+q.phase);
   }
   if(convertedWhitefish){
    // Linger in a natural small oval astride the navigation corridor.
    // Unconverted fish retain their old patrol; individuals still
    // scatter when a hull or water disturbance reaches them.
    const phase=t*(.13+.015*Math.sin(q.phase))+q.phase;
    z=-anchor+2.0*Math.sin(phase)+.48*Math.sin(phase*1.83);
    x=center(-z)+clamp(q.ratio*half(-z),-1.15,1.15)*.55+1.25*Math.cos(phase);
    convertedWhitefishGroups++;
   }
   goals.set(q,{anchor,x,z,convertedWhitefish});}
  const candidates=[];for(const p of pairPlans){const A=goals.get(p.a),B=goals.get(p.b);if(!A||!B||Math.abs(A.anchor-B.anchor)>15)continue;const age=((t+p.phase)%p.period+p.period)%p.period;if(age>=p.duration)continue;
    const wave=Math.sin(Math.PI*age/p.duration),weight=Math.max(0,wave)**.62;if(weight>.08)candidates.push({p,A,B,weight});}
  candidates.sort((a,b)=>b.weight-a.weight);minglingPairs=0;
  for(const {p,A,B,weight} of candidates){if(mixing.has(p.a)||mixing.has(p.b))continue;const midX=(A.x+B.x)*.5,midZ=(A.z+B.z)*.5;
   mixing.set(p.a,{partner:p.b,weight});mixing.set(p.b,{partner:p.a,weight});A.x+=(midX-A.x)*weight;B.x+=(midX-B.x)*weight;A.z+=(midZ-A.z)*weight;B.z+=(midZ-B.z)*weight;
   if(weight>.54){activeMixIds.add(p.id);minglingPairs++;combinationHistory.add([p.a.profile,p.b.profile].sort().join('+'));if(!lastMixIds.has(p.id))mixEvents++;}}
  lastMixIds=activeMixIds;
  // At most one naturally curious shoal comes toward the current boat.
  // Its leader aims ahead and to one side where the fish are visible;
  // homes remain fixed around the route and the attraction stops as
  // soon as there is a local alarm. Fry and other shoals continue freely.
  const player=boats[0];let selected=null,best=Infinity;
  if(player)for(const [q,g] of goals){
   if(!q.curious||q.profile==='fry'||q.alarm>.12)continue;
   const dx=g.x-player.x,dz=g.z-player.z,along=dx*player.dx+dz*player.dz,d=Math.hypot(dx,dz);
   if(along<3.0||along>14.0||d>17||Math.abs(g.anchor-viewer)>16)continue;
   const cost=Math.abs(along-7.0)+Math.abs(dx*player.dz-dz*player.dx)*.75;
   if(cost<best){best=cost;selected=q;}
  }
  if(selected){
   const g=goals.get(selected),sg=Math.sign((g.x-player.x)*(-player.dz)+(g.z-player.z)*player.dx)||1,
    lead=4.2+Math.min(1.2,Math.abs(player.speed||0)*.45),flank=sg*(1.65+.34*Math.sin(t*.37+selected.phase)),
    tx=player.x+player.dx*lead-player.dz*flank,tz=player.z+player.dz*lead+player.dx*flank,
    m=center(-tz),hw=half(-tz),blend=.76;
   g.x+=(clamp(tx,m-hw+.85,m+hw-.85)-g.x)*blend;g.z+=(clamp(tz,-g.anchor-6.8,-g.anchor+6.8)-g.z)*blend;approaching=selected.members.length;
  }
  for(const q of schools){
   const goal=goals.get(q);if(!goal)continue;const {anchor,x:goalX,z:goalZ,convertedWhitefish}=goal;const mingle=mixing.get(q);
   if(q.anchor===null||Math.abs(q.anchor-anchor)>(q.period||SECTOR)*.5){
    q.anchor=anchor;q.x=goalX;q.z=goalZ;q.vx=.24*Math.cos(q.phase);q.vz=.26*Math.sin(q.phase);q.alarm=0;
    for(const f of q.members){f.breaching=false;f.px=q.x+f.x;f.pz=q.z+f.z;f.vx=q.vx+.055*Math.sin(f.phase);f.vz=q.vz+.055*Math.cos(f.phase);f.heading=-Math.atan2(f.vx,-f.vz);f.alarm=0;f.curDepth=f.depth;f.wag=0;}
   }
   // Only the school's loose centre is steered by the migrating route.
   // Its members retain independent absolute positions and velocities.
   let fx=(goalX-q.x)*.38,fz=(goalZ-q.z)*.38,danger=0;
   const [wt,wx,wz]=waterThreat(q.x,q.z);danger=Math.max(danger,wt);fx-=wx*wt*3.5;fz-=wz*wt*3.5;
   for(const boat of boats){
    const [v,dx,dz]=hullThreat(boat,q.x,q.z);if(v<=0)continue;
    fx+=dx*v*3.4;fz+=dz*v*3.4;danger=Math.max(danger,v);
   }
   if(danger>.22&&q.alarm<.12)escapeEvents++;
   q.alarm+=(danger-q.alarm)*Math.min(1,dt*(danger>q.alarm?2.5:.48));if(q.alarm>.18)alerted++;
   q.vx+=(fx-q.vx)*Math.min(1,dt*1.25);q.vz+=(fz-q.vz)*Math.min(1,dt*1.25);
   const limiting=(q.marshMedium?1.10:.58)+q.alarm*1.25,gs=Math.hypot(q.vx,q.vz);if(gs>limiting){q.vx*=limiting/gs;q.vz*=limiting/gs;}
   q.x+=q.vx*dt;q.z+=q.vz*dt;
   const s0=-q.z,h0=half(s0),m0=center(s0);q.x=clamp(q.x,m0-h0+.9,m0+h0-.9);q.z=clamp(q.z,-anchor-7.2,-anchor+7.2);
   // Snapshot old state to avoid simulation order affecting the shoal.
   for(const f of q.members){f.ox=f.px;f.oz=f.pz;f.ovx=f.vx;f.ovz=f.vz;}
   for(const f of q.members){
    if(f.breaching)continue; // same identified juvenile is temporarily above water
    let closeX=0,closeZ=0,alignX=0,alignZ=0,repelX=0,repelZ=0,n=0,localDanger=0,escapeX=0,escapeZ=0;
    // Nearby fish align and cohere, with short-range separation preventing
    // overlap. A turning school changes course progressively, not rigidly.
    for(const g of q.members){if(g===f)continue;const dx=g.ox-f.ox,dz=g.oz-f.oz,d2=dx*dx+dz*dz;if(d2>1.0)continue;
     closeX+=g.ox;closeZ+=g.oz;alignX+=g.ovx;alignZ+=g.ovz;n++;
     const spacing=Math.max(.075,Math.min(.255,.045+(f.size+g.size)*.92));if(d2<spacing*spacing){const d=Math.sqrt(Math.max(.0001,d2)),push=(spacing-d)/d;repelX-=dx*push;repelZ-=dz*push;}
    }
    if(mingle&&mingle.weight>.25)for(const g of mingle.partner.members){if(!Number.isFinite(g.px)||!Number.isFinite(g.pz))continue;const dx=g.px-f.ox,dz=g.pz-f.oz,d2=dx*dx+dz*dz,margin=.10+(f.size+g.size)*.38;if(d2<margin*margin){const d=Math.sqrt(Math.max(.001,d2)),push=(margin-d)/d;repelX-=dx*push*.85;repelZ-=dz*push*.85;}}
    const [turb,wx,wz]=waterThreat(f.ox,f.oz);if(turb>.15){disturbedFish++;localDanger=Math.max(localDanger,turb);const n=Math.hypot(wx,wz)||1;escapeX-=wx/n*turb;escapeZ-=wz/n*turb;}
    for(const b of boats){const [threat,dx,dz]=hullThreat(b,f.ox,f.oz);if(threat<=0)continue;
     localDanger=Math.max(localDanger,threat);escapeX+=dx*threat;escapeZ+=dz*threat;}
    if(player&&Math.hypot(f.ox-player.x,f.oz-player.z)<10)nearBoatFish++;
    f.alarm+=(localDanger-f.alarm)*Math.min(1,dt*(localDanger>f.alarm?f.react*1.65:.43));
    const crowdDist=Math.hypot(q.x-f.ox,q.z-f.oz),pull=.32+Math.max(0,crowdDist-q.spread*.84)*.27;
    let desiredX=q.vx*.70+(q.x-f.ox)*pull+Math.sin(t*.71+f.phase)*.13+escapeX*f.alarm*2.65+repelX*.79;
    let desiredZ=q.vz*.70+(q.z-f.oz)*pull+Math.cos(t*.57+f.phase)*.13+escapeZ*f.alarm*2.65+repelZ*.79;
    if(n){desiredX+=(alignX/n-f.ovx)*.32+(closeX/n-f.ox)*.15;desiredZ+=(alignZ/n-f.ovz)*.32+(closeZ/n-f.oz)*.15;}
    const want=Math.hypot(desiredX,desiredZ),maxSpeed=f.cruise+.22+1.75*f.alarm;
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
    const species=f.riverForm||(convertedWhitefish?'Culter alburnus':null);
    // Original fry remain genuinely tiny; other juvenile whitefish retain
    // the size variation of their source school within the 20cm ceiling.
    const size=convertedWhitefish&&q.profile!=='fry'?Math.min(.149,Math.max(.076,f.size*1.04)):f.size;
    const baseDepth=convertedWhitefish?Math.min(f.depth,.073):f.depth;
    const off=x-mid,targetDepth=baseDepth+.24*f.alarm+.024*Math.sin(t*.78+f.phase)+.012*Math.sin(t*1.31+f.phase*2.0);
    const oldDepth=f.curDepth;f.curDepth+=(targetDepth-f.curDepth)*Math.min(1,dt*(1.1+f.alarm*1.2));const water=riverSurfaceHeight(x,z,t,fluid);
    // Keep the highest tail/fin below the moving surface even when
    // pitched or rolling. Very shallow cruising (about 4–14 cm), followed
    // by a natural deeper dive when disturbed, makes actual shoals legible.
    const minDepth=.031+.19*size,bed=bedY(s,off),y=Math.min(water-minDepth,Math.max(bed+.055,water-f.curDepth));
    if((f.caughtUntil||0)>t||water-minDepth<bed+.03)continue;
    const depth=water-y,boatDistance=player?Math.hypot(x-player.x,z-player.z):Math.abs(s-viewer),
     distanceFade=clamp((18-boatDistance)/6,0,1),depthFade=clamp((.34-depth)/.20,0,1),
     reveal=.94*distanceFade*depthFade;
    f.actualDepth=depth;depthSum+=depth;minVisibleDepth=Math.min(minVisibleDepth,depth);maxVisibleDepth=Math.max(maxVisibleDepth,depth);
    if(reveal>.55)readableFish++;
    // Independent timing and individual turning angle expose a few
    // reflective scales for a moment. It fades with depth/distance and
    // stays on the actual animated fish mesh. No opacity or glow effect.
    const cadence=t*(.28+.10*Math.sin(f.phase*1.73))+f.phase*2.27,
     pulsePhase=clamp(1-Math.abs((cadence-Math.floor(cadence))-.50)/.045,0,1),pulse=Math.sin(pulsePhase*Math.PI*.5)**2,
     pivot=clamp(Math.abs(turn)/Math.max(.004,dt*1.9),0,1),
     flash=reveal*pulse*(.20+.80*pivot);
    if(flash>.35)flashingFish++;
    if(f.curDepth<.29&&f.size<.145)activeHunt.push({fish:f,school:q});
    if(f.riverForm==='Culter alburnus'&&depth<.21&&f.alarm<.4)activeWhitefish.push(f);
    o.position.copy(ringPoint(new THREE.Vector3(x,y,z)));o.rotation.set(clamp((f.curDepth-oldDepth)*17,-.16,.16),f.heading+yawFor(s),clamp(-turn*.75,-.16,.16));// 黄尾鲴 elongated silver body; juvenile 翘嘴鲌 very slim, silver, upturned jaw.
    if(species==='Xenocypris davidi')o.scale.set(size*.91,size*1.02,size);else if(species==='Culter alburnus')o.scale.set(size*.89,size*.89,size);else o.scale.setScalar(size);o.updateMatrix();mesh.setMatrixAt(visible,o.matrix);// Anchor AND actual fish position use the complete 2 km route.
    // No match merely because another sector has the same local offset.
    let pigment=convertedWhitefish?whiteSilver[Math.floor(f.phase*3.7)%whiteSilver.length]:f.tint;
    if(f.townTint){const home=((anchor%ROUTE_LENGTH)+ROUTE_LENGTH)%ROUTE_LENGTH,at=((s%ROUTE_LENGTH)+ROUTE_LENGTH)%ROUTE_LENGTH;
     if(home<190&&at<190){const edge=clamp(Math.min(at,190-at)/2,0,1),w=edge*edge*(3-2*edge);pigment=townTint.copy(f.tint).lerp(f.townTint,w);if(w>.5)townRedVisible++;}
    }
    if(convertedWhitefish)convertedWhitefishVisible++;
    if(q.marshMedium){marshMediumVisible++;if(Math.abs(off)<4.5)marshLaneFish++;if(boatDistance<12)marshNearBoat++;}
    mesh.setColorAt(visible,pigment);swimPhase.setX(visible,f.phase);swimSpeed.setX(visible,clamp(speed/.95,0,1.8));fishReveal.setX(visible,reveal);scaleFlash.setX(visible,flash);riverSpecies.setX(visible,species==='Xenocypris davidi'?1:species==='Culter alburnus'?3:0);visible++;
   }
  }
  mesh.count=visible;mesh.instanceMatrix.needsUpdate=true;swimPhase.needsUpdate=true;swimSpeed.needsUpdate=true;fishReveal.needsUpdate=true;scaleFlash.needsUpdate=true;riverSpecies.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 }
 function createWhitefishBreachModel(){
  const geometry=geom.clone();
  for(const name of ['swimPhase','swimSpeed','fishReveal','scaleFlash','riverSpecies','finKind'])geometry.deleteAttribute(name);
  const pos=geometry.attributes.position;
  for(let i=0;i<pos.count;i++){const z=pos.getZ(i),u=clamp((z+.50)/.20,0,1);pos.setY(i,pos.getY(i)+.065*(1-u*u*(3-2*u)));}
  geometry.computeVertexNormals();
  const m=new THREE.MeshStandardMaterial({color:'#aab6b4',vertexColors:true,side:THREE.DoubleSide,roughness:.39,metalness:.035});
  const pulse={value:0};
  m.onBeforeCompile=sh=>{sh.uniforms.whitefishTailTime=pulse;sh.vertexShader='uniform float whitefishTailTime;\n'+sh.vertexShader;sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float wag=smoothstep(-.20,.82,position.z);transformed.x+=sin(whitefishTailTime*19.-position.z*5.2)*wag*wag*.13;');};
  m.customProgramCacheKey=()=> 'whitefish-surface-12551';
  const root=new THREE.Mesh(geometry,m);root.visible=false;
  return {root,pose:(t)=>{pulse.value=t;}};
 }
 function takeMinnow(target,t){
  const f=target?.fish,q=target?.school;if(!f||!q||f.breaching||(f.caughtUntil||0)>t)return false;
  f.caughtUntil=t+32;q.alarm=1;birdCatches++;
  for(const g of q.members){const dx=g.px-f.px,dz=g.pz-f.pz,d=Math.hypot(dx,dz);if(d<1.7&&d>.015){g.alarm=Math.max(g.alarm,.85);g.vx+=dx/d*.55;g.vz+=dz/d*.55;g.curDepth+=.11;}}
  return true;
 }
 return {update,huntCandidates:()=>activeHunt,takeMinnow,whitefishSurfaceCandidates:()=>activeWhitefish.filter(f=>!f.breaching),createWhitefishBreachModel,stats:()=>({birdCatches,schools:schools.length,minnows:population,schoolCenters:schools.map(q=>Math.round(q.at*10)/10),visible,alerted,escapeEvents,approaching,disturbedFish,nearBoatFish,readableFish,townRedVisible,marshMediumVisible,marshNearBoat,marshLaneFish,convertedWhitefishVisible,convertedWhitefishGroups,marshWhitefishTemplateCount:schools.filter(q=>q.whitefishEligible).length,marshMediumGroups:marshPlans.length,marshMediumCount:marshPlans.reduce((n,p)=>n+p[2],0),marshMediumSpecies:['黃尾鯝 (Xenocypris davidi)','太湖白魚幼魚／翹嘴鮊 (Culter alburnus)'],flashingFish,meanDepth:visible?depthSum/visible:0,minVisibleDepth:visible?minVisibleDepth:0,maxVisibleDepth,colorFamilies:Object.fromEntries(['blue','red','natural'].map(c=>[c,schools.filter(q=>q.colorFamily===c).length])),maxStep,maxTurn,individualSteering:true,minglingPairs,mixEvents,mixableTypes,observedCombinations:[...combinationHistory],miniatureSchools:schools.filter(q=>q.profile==='fry').length,schoolTypes:[...profiles,fryProfile].map(p=>({id:p.id,count:p.count,sizeMetres:p.size.map(x=>x*1.32),groups:schools.filter(s=>s.profile===p.id).length})),minSchool:Math.min(...schools.map(q=>q.members.length)),maxSchool:Math.max(...schools.map(q=>q.members.length))}),schools};
}
