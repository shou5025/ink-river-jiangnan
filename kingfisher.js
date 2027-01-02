import * as THREE from 'three';
// Original common kingfisher geometry: bright turquoise back, cobalt
// wings, orange breast, compact tail, long black spear-shaped bill.
export function createKingfishers(scene,sites,routeDelta,api,maps=null){
 const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.86}),teal=mat('#229dbb'),blue=mat('#286e9d'),orange=mat('#c57c39'),white=mat('#eadcc1'),black=mat('#242a25'),fishMat=mat('#a8bbac'),leg=mat('#874e32');
 const blueCover=blue.clone();if(maps){for(const m of [blue,teal]){m.map=maps.flightFeather;m.bumpMap=maps.flightFeatherBump;m.bumpScale=.0012;}blueCover.map=maps.flightFeather;blueCover.bumpMap=maps.flightFeatherBump;blueCover.bumpScale=.00075;}blueCover.side=THREE.DoubleSide;
 const ball=new THREE.SphereGeometry(1,12,9),cone=new THREE.ConeGeometry(1,1,8),wing=new THREE.Shape();wing.moveTo(0,0);wing.quadraticCurveTo(.09,.035,.14,-.018);wing.lineTo(.11,-.075);wing.lineTo(.025,-.105);wing.closePath();const wingGeo=new THREE.ShapeGeometry(wing,8);wingGeo.rotateX(-Math.PI/2);blue.side=THREE.DoubleSide;
 const sph=(p,m,x,y,z,sx,sy,sz)=>{const o=new THREE.Mesh(ball,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o;};
 const v=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI,TAU=2*PI;
 const plumage=new THREE.MeshStandardMaterial({vertexColors:!maps?.kingfisherBody,roughness:.68,side:THREE.DoubleSide,map:maps?.kingfisherBody??null,bumpMap:maps?.kingfisherBodyBump??null,bumpScale:.00085});
 // Crown and back colouring are authored in the continuous UV atlas.
 // Flight feathers are blue on the upper plane and grey-tan below.
 function flightMaterial(source,cover=false){
  const m=source.clone();m.side=THREE.DoubleSide;m.roughness=.76;
  m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n if(gl_FrontFacing) diffuseColor.rgb=mix(diffuseColor.rgb, '+(cover?'vec3(.44,.235,.074)':'vec3(.27,.29,.30)')+', .88);');};
  m.customProgramCacheKey=()=>cover?'kingfisher-underwing-coverts12558':'kingfisher-underwing-flight12558';return m;
 }
 const flightBlue=flightMaterial(blue),flightTeal=flightMaterial(teal),wingCover=flightMaterial(blueCover,true);
 // A slim, flattened spear-shaped bill, with the lower mandible separate.
 function beakGeom(lower=false){
  const pts=[],idx=[],rings=12,radial=8;
  for(let i=0;i<=rings;i++){const u=i/rings,z=.042+.108*u,width=.010*(1-u)**.85+.00025,h=(lower?.0038:.0052)*(1-u)**.72+.00015;
   for(let j=0;j<radial;j++){const a=j/radial*Math.PI*2,sy=Math.sin(a);pts.push(Math.cos(a)*width,(lower?-.012+.005*u:-.003-.004*u)+sy*h,z);if(i<rings){let n=i*radial+j,m=i*radial+(j+1)%radial;idx.push(n,m,n+radial,m,m+radial,n+radial);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return g;
 }
 const upperBill=beakGeom(),lowerBill=beakGeom(true),lowerBillMat=mat('#4f352b');

 // One continuous watertight feather surface, with overlapping neck
 // weights for head movement. No separate head/torso ovoids.
 const sm=(a,b,x)=>{let q=Math.max(0,Math.min(1,(x-a)/(b-a)));return q*q*(3-2*q)};
 // kingfisher-streamlined12560: elongated fusiform breast tapering into the tail.
 // Preserve the head-bone centre and atlas longitude/latitude mapping.
 const profile=[[-.110,.0008,.0008,.046],[-.092,.015,.017,.046],[-.060,.028,.031,.047],[-.030,.038,.038,.052],[0,.041,.040,.058],[.028,.039,.037,.069],[.047,.035,.034,.083],[.064,.035,.035,.098],[.083,.034,.035,.103],[.100,.023,.026,.100],[.112,.009,.011,.091],[.116,.0008,.001,.089]];
 function section(z){let j=0;while(j<profile.length-2&&profile[j+1][0]<z)j++;const a=profile[j],b=profile[j+1],c=profile[Math.max(0,j-1)],d=profile[Math.min(profile.length-1,j+2)],h=b[0]-a[0],t=(z-a[0])/h,t2=t*t,t3=t2*t;return [1,2,3].map(k=>{const m0=(b[k]-c[k])/(b[0]-c[0]),m1=(d[k]-a[k])/(d[0]-a[0]);return (2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*h*m0+(-2*t3+3*t2)*b[k]+(t3-t2)*h*m1;});}
 function continuousBody(){
  const P=[],C=[],I=[],UV=[],SI=[],SW=[],N=32,M=48,bright=new THREE.Color('#1d9eae'),deep=new THREE.Color('#225487'),chest=new THREE.Color('#d48741'),cream=new THREE.Color('#f1e7ce');
  for(let j=0;j<=M;j++){const z=profile[0][0]+(profile.at(-1)[0]-profile[0][0])*j/M,[w,h,y]=section(z),head=sm(.012,.082,z);
   for(let k=0;k<=N;k++){const a=k/N*TAU,xx=Math.cos(a),yy=Math.sin(a);P.push(Math.max(.0005,w)*xx,y+Math.max(.0005,h)*yy,z);UV.push(k/N,j/M);SI.push(0,1,0,0);SW.push(1-head,head,0,0);
    const body=chest.clone().lerp(deep,sm(-.25,.53,yy)*.82).lerp(bright,sm(.42,.96,yy)*.92);
    const cheek=sm(.22,.76,Math.abs(xx))*(1-sm(.02,.50,yy))*sm(.050,.074,z),throat=(1-sm(-.78,-.18,yy))*sm(.067,.099,z),collar=sm(.70,.95,Math.abs(xx))*(1-sm(.058,.080,z))*sm(.031,.046,z);
    const hc=deep.clone().lerp(bright,sm(.16,.84,yy)*.75).lerp(chest,cheek*.93).lerp(cream,Math.max(throat,collar*.92));body.lerp(hc,sm(.035,.083,z));body.multiplyScalar(.95+.08*Math.sin(k*2.42+j*.69)**2);C.push(body.r,body.g,body.b);
    if(j<M&&k<N){const n=j*(N+1)+k,b=n+N+1;I.push(n,n+1,b,b,n+1,b+1);}
   }
  }
  for(const end of [0,M]){const first=end*(N+1),id=P.length/3,z=profile[end===0?0:profile.length-1][0],y=profile[end===0?0:profile.length-1][3];P.push(0,y,z);C.push(.13,.27,.32);UV.push(.5,end/M);const h=sm(.012,.082,z);SI.push(0,1,0,0);SW.push(1-h,h,0,0);for(let k=0;k<N;k++)I.push(id,first+k,first+k+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(SI,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(SW,4));g.setIndex(I);g.computeVertexNormals();return g;
 }
 const torso=continuousBody();
 function foldedCover(sign){const P=[],I=[],UV=[],N=16,M=8;for(let i=0;i<=N;i++){const t=i/N,z=.031-.125*t,span=.029*Math.pow(Math.sin(PI*t),.68),yc=-.009-.010*t;for(let k=0;k<=M;k++){const u=k/M*2-1,x=sign*(-.006+.020*Math.pow(Math.sin(PI*t),.72)*Math.sqrt(Math.max(0,1-u*u)));P.push(x,yc+span*u,z);UV.push(k/M,t);if(i<N&&k<M){const a=i*(M+1)+k,b=a+M+1;I.push(a,a+1,b,b,a+1,b+1);}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();return g;}
 function curvedFeather(a,b,w,camber,mat0,parent){const P=[],I=[],UV=[],d=b.clone().sub(a),right=v(-d.z,0,d.x).normalize();const rings=12,across=4;for(let i=0;i<=rings;i++){let t=i/rings,c=a.clone().lerp(b,t);c.y+=camber*Math.sin(PI*t);const half=w*Math.pow(Math.max(0,Math.sin(PI*t)),.42);for(let k=0;k<=across;k++){let j=k/across*2-1;const p=c.clone().addScaledVector(right,half*j);p.y-=.0022*j*j*Math.sin(PI*t);P.push(...p.toArray());UV.push(k/across,t);}if(i<rings){for(let k=0;k<across;k++){let q=i*(across+1)+k,r=q+across+1;I.push(q,r,q+1,q+1,r,r+1);}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();const m=new THREE.Mesh(g,mat0);parent.add(m);return m;}
 const birds=sites.map((site,i)=>{
  i=site.ordinal??i; // Preserve each retained territory’s existing size and phase.
  const p=new THREE.Group(),head=new THREE.Bone(),root=new THREE.Bone(),fish=new THREE.Group(),wings=[],feet=new THREE.Group();p.add(fish,feet);
  const surface=new THREE.SkinnedMesh(torso,plumage);p.add(surface);surface.add(root);root.add(head);head.add(fish);head.position.set(0,.098,.060);surface.updateMatrixWorld(true);surface.bind(new THREE.Skeleton([root,head]));surface.frustumCulled=false;
  // Small, glossy eyes integrated into the head, not protruding buttons.
  for(const side of [-1,1]){sph(head,black,side*.032,.013,.024,.0048,.0055,.0053);sph(head,mat('#c8d7d5'),side*.0358,.015,.025,.00125,.00125,.00125);}
  head.add(new THREE.Mesh(upperBill,black),new THREE.Mesh(lowerBill,lowerBillMat));
  for(let j=0;j<5;j++)curvedFeather(v((j-2)*.008,.047,-.064),v((j-2)*.008,.035,-.145+Math.abs(j-2)*.004),.0095,.003,blue,p);
  for(const sign of [-1,1]){
   const anchor=new THREE.Group(),tip=new THREE.Group(),fold=new THREE.Group();anchor.position.set(sign*.033,.076,.007);p.add(anchor);anchor.add(tip,fold);
   fold.add(new THREE.Mesh(foldedCover(sign),blueCover));
   for(let j=0;j<7;j++){const u=j/6;curvedFeather(v(sign*(-.002+.004*u),-.002-u*.008,.025-.008*u),v(sign*(.005+.004*u),-.010-u*.010,-.077+u*.008),.009,.004,blue,fold);}
   // Shoulder and forearm form a continuous thin cambered leading edge.
   // The hand sweeps backwards; longest primaries sit near its outer third,
   // while the inboard secondary feathers form the full rounded trailing edge.
   // All dimensions are local to the existing, unchanged animation pivots.
   const f=([ax,az,bx,bz,w],mat0,y=.001)=>curvedFeather(v(sign*ax,y,az),v(sign*bx,y-.006,bz),w,.0037,mat0,tip);
   // Compact secondary fan, rooted against torso, filling elbow-to-wrist contour.
   const secondary=[[.002,.018,.018,-.070,.018],[.015,.027,.039,-.080,.018],[.033,.033,.059,-.084,.019],[.052,.036,.080,-.084,.019],[.073,.036,.104,-.080,.019],[.093,.033,.127,-.071,.019],[.111,.029,.150,-.063,.018]];
   secondary.forEach((q,j)=>f(q,j%4===1?flightTeal:flightBlue));
   // Long, overlapping asymmetric wing hand: strong narrow pointed outer silhouette,
   // no tiny detached feathers, no inflated wing sphere.
   const primaries=[[.095,.025,.157,-.073,.018],[.109,.025,.179,-.074,.018],[.123,.023,.201,-.070,.018],[.137,.020,.218,-.059,.0165],[.151,.016,.230,-.043,.015],[.163,.012,.233,-.024,.0135],[.173,.008,.229,-.006,.012],[.179,.004,.221,.009,.0105],[.180,.000,.205,.021,.009]];
   primaries.forEach((q,j)=>f(q,j%4===1?flightTeal:flightBlue,.002));
   // Low-profile overlapping coverts close the shoulder and cover feather roots
   // without a bulbous toy-like shoulder. Existing feather material/bump retained.
   const covers=[[.001,.020,.024,-.041,.017],[.016,.032,.044,-.041,.017],[.035,.041,.064,-.038,.018],[.054,.043,.085,-.035,.018],[.075,.042,.109,-.031,.017],[.097,.038,.134,-.026,.016],[.119,.031,.157,-.020,.015],[.139,.024,.179,-.015,.014],[.155,.017,.194,-.013,.013]];
   covers.forEach(q=>f(q,wingCover,.006));
   // Narrow convex leading-edge coverts over the skeleton, closing the scallops.
   // These are flattened, tapered ellipsoids, not exposed round shoulder balls.
   sph(tip,blueCover,sign*.040,.002,.026,.052,.006,.017);
   sph(tip,blueCover,sign*.119,.003,.026,.049,.005,.013);
   sph(tip,blueCover,sign*.174,.002,.015,.031,.004,.010);
   tip.visible=false;wings.push({anchor,fold,tip,sign});
   sph(feet,leg,sign*.017,.013,0,.004,.014,.005);
   for(let j=-1;j<=1;j++)curvedFeather(v(sign*.017,-.002,.004),v(sign*.017+j*.006,-.003,.021),.0026,0,leg,feet);
  }
  fish.position.set(0,-.007,.10);sph(fish,fishMat,0,0,0,.052,.011,.013);const ft=new THREE.Mesh(cone,fishMat);ft.scale.set(.025,.042,.009);ft.rotation.z=-Math.PI/2;ft.position.x=.056;fish.add(ft);fish.visible=false;
  p.scale.setScalar(1.04+(i%3)*.055);p.visible=false;scene.add(p);
  return {p,site,home:site,sites:site.perches||[site],index:0,head,fish,wings,feet,active:false,phase:i*1.91,yaw:site.yaw??0,next:0,flight:null,mealUntil:0};
 });
 let dives=0,catches=0,visible=0,flights=0,relocations=0;
 function poseFly(b,t,pitch,yaw){b.p.rotation.set(pitch,yaw,0,'YXZ');b.head.rotation.set(0,0,0);b.feet.visible=false;for(const w of b.wings){w.fold.visible=false;w.tip.visible=true;const f=t*TAU*9.8+b.phase;w.anchor.rotation.z=w.sign*(.10+.78*Math.sin(f)+.12*Math.sin(2*f-.7));w.anchor.rotation.y=w.sign*(.12+.13*Math.sin(f-.6));w.tip.rotation.z=w.sign*.22*Math.sin(f-.72);}}
 function posePerch(b,t){b.p.position.copy(b.site.point);b.p.rotation.set(0,b.yaw+.12*Math.sin(t*.7+b.phase),0,'YXZ');b.head.rotation.y=.30*Math.sin(t*1.42+b.phase);b.head.rotation.x=.12*Math.sin(t*1.11+b.phase);b.feet.visible=true;for(const w of b.wings){w.fold.visible=true;w.tip.visible=false;w.anchor.rotation.z=0;w.anchor.rotation.y=0;w.tip.rotation.z=0;}}
 function targetWorld(target){const f=target.fish;return api.world(f.px,f.pz,api.water(f.px,f.pz)+.035);}
 function update(t,viewer){
  visible=0;flights=0;for(const b of birds){
   const active=Math.abs(routeDelta(b.home.s,viewer))<68;b.p.visible=active;for(const perch of b.sites)if(perch.perch)perch.perch.visible=active;
   if(!active){b.active=false;b.flight=null;b.fish.visible=false;continue;}visible++;
   if(!b.active){b.next=t+1.7+(b.phase%2.9);b.active=true;posePerch(b,t);}
   if(!b.flight&&t>b.next&&Math.abs(routeDelta(b.site.s,viewer))<33){
    let target=null,best=15*15;for(const q of api.candidates()){const f=q.fish;if((f.caughtUntil||0)>t||!Number.isFinite(f.px))continue;const point=targetWorld(q),d=b.site.point.distanceToSquared(point);if(d<best){best=d;target=q;}}
    if(target){b.flight={phase:'dive',target,start:t,duration:Math.max(.72,Math.min(1.7,Math.sqrt(best)/7.4)),from:b.site.point.clone()};dives++;}else b.next=t+1.6;
   }
   if(!b.flight){if(t>b.mealUntil)b.fish.visible=false;posePerch(b,t);continue;}
   const f=b.flight,u=Math.max(0,Math.min(1,(t-f.start)/f.duration));flights++;
   if(f.phase==='dive'){
    const target=targetWorld(f.target),dest=target.clone().add(v(0,.14,0));const prev=b.p.position.clone();
    b.p.position.copy(f.from).lerp(dest,u);b.p.position.y+=.66*Math.sin(Math.PI*u);const delta=b.p.position.clone().sub(prev);const yaw=Math.hypot(delta.x,delta.z)>.001?Math.atan2(delta.x,delta.z):b.yaw;
    const divePitch=-Math.atan2(delta.y,Math.max(.01,Math.hypot(delta.x,delta.z))),contact=sm(.82,1,u);
    poseFly(b,t,divePitch+(1.12-divePitch)*contact,yaw);
    // Align the actual bill tip to the moving water target at contact;
    // retain the continuous dive and launch from that same endpoint.
    if(contact>0){b.p.updateMatrixWorld(true);const actualTip=b.head.localToWorld(v(0,-.007,.150));const touch=target.clone().add(v(0,-.032,0));b.p.position.addScaledVector(touch.sub(actualTip),contact);}
    if(u>=1){const fish=f.target.fish;api.splash(fish.px,fish.pz);const got=api.catchFish(f.target,t);if(got){catches++;b.fish.visible=true;}const nextIndex=(b.index+1)%b.sites.length,dest=b.sites[nextIndex],from=b.p.position.clone(),dist=from.distanceTo(dest.point);b.flight={phase:'return',start:t,duration:Math.max(.95,Math.min(6.2,dist/7.7+.42)),from,dest,nextIndex};}
   }else{
    const prev=b.p.position.clone(),ease=u*u*(3-2*u);b.p.position.copy(f.from).lerp(f.dest.point,ease);b.p.position.y+=(.32+.20*Math.min(4,f.duration))*Math.sin(Math.PI*u);
    const delta=b.p.position.clone().sub(prev),heading=Math.hypot(delta.x,delta.z)>.0001?Math.atan2(delta.x,delta.z):b.yaw,settle=sm(.80,1,u),yaw=heading+Math.atan2(Math.sin(f.dest.yaw-heading),Math.cos(f.dest.yaw-heading))*settle;
    poseFly(b,t,-Math.atan2(delta.y,Math.max(.01,Math.hypot(delta.x,delta.z)))*(1-settle),yaw);b.feet.visible=u>.89;
    if(u>=1){if(f.nextIndex!==b.index)relocations++;b.index=f.nextIndex;b.site=f.dest;b.yaw=f.dest.yaw;b.flight=null;b.mealUntil=t+2.0+.7*Math.sin(b.phase+t)**2;b.next=t+11+(b.phase%7)+2.6*Math.sin(t*.13+b.phase)**2;posePerch(b,t);}

   }
  }
 }
 return {update,stats:()=>({species:'翠鳥',total:birds.length,visible,flights,dives,catches,relocations,perchCount:birds.reduce((n,b)=>n+b.sites.length,0)}),birds};
}
