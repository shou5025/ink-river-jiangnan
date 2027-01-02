import {makeAvianFoot,poseAvianFoot,poseWadingFoot} from './avian-foot.js?v=12552';
import * as THREE from 'three';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=(a,b,x)=>{let u=clamp((x-a)/(b-a));return u*u*(3-2*u)},lerp=(a,b,t)=>a+(b-a)*t;
const white=new THREE.MeshStandardMaterial({color:'#f6f4ec',roughness:.83}),soft=new THREE.MeshStandardMaterial({color:'#f2efe4',roughness:.9,side:THREE.DoubleSide}),featherWhite=new THREE.MeshStandardMaterial({color:'#fcfaf2',roughness:.82,side:THREE.DoubleSide}),black=new THREE.MeshStandardMaterial({color:'#272b2b',roughness:.80}),redLeg=new THREE.MeshStandardMaterial({color:'#a36a55',roughness:.78}),faceRed=new THREE.MeshStandardMaterial({color:'#9c3b37',roughness:.8}),billRed=new THREE.MeshStandardMaterial({color:'#a76b51',roughness:.72}),iris=new THREE.MeshStandardMaterial({color:'#b9ad76',roughness:.48}),pupil=new THREE.MeshStandardMaterial({color:'#172022',roughness:.36});
const cranePlumage=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.81,side:THREE.DoubleSide});
export function setCraneFeatherMaps(maps){
 if(!maps)return;
 for(const m of [white,soft,cranePlumage]){m.map=maps.craneBody;m.bumpMap=maps.craneBodyBump;m.bumpScale=.0038;m.needsUpdate=true;}
 for(const m of [featherWhite,black]){m.map=maps.flightFeather;m.bumpMap=maps.flightFeatherBump;m.bumpScale=.0030;m.needsUpdate=true;}
}
const sphere=new THREE.SphereGeometry(1,20,14),cylinder=new THREE.CylinderGeometry(1,1,1,8),cone=new THREE.CylinderGeometry(.04,1,1,10);
function ell(p,mt,x,y,z,sx,sy,sz){let o=new THREE.Mesh(sphere,mt);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o}
function bone(p,mat=black,g=cylinder){const o=new THREE.Mesh(g,mat);p.add(o);return o;}
function segment(o,a,b,r){let d=b.clone().sub(a);o.position.copy(a).lerp(b,.5);o.scale.set(r,d.length(),r);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());}
// Curved, narrow feather with rounded tip and embossed shaft. Long flight
// feathers overlap like shingles, not separate rigid rectangular paddles.
function feather(g,a,b,width,camber=0,mt=featherWhite){
 const P=[],I=[],UV=[],d=b.clone().sub(a),side=V(-d.z,0,d.x).normalize(),n=9;
 for(let i=0;i<=n;i++){const t=i/n,c=a.clone().lerp(b,t),w=width*Math.pow(Math.sin(Math.PI*t),.51)*(1.07-.14*t);c.y+=camber*Math.sin(Math.PI*t);for(let j=0;j<3;j++){const f=j-1,q=c.clone().addScaledVector(side,w*f);q.y-=.010*f*f*Math.sin(Math.PI*t);P.push(...q.toArray());UV.push(j/2,t);}if(i<n){let k=i*3;I.push(k,k+3,k+1,k+1,k+3,k+4,k+1,k+4,k+2,k+2,k+4,k+5);}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));geo.setIndex(I);geo.computeVertexNormals();g.add(new THREE.Mesh(geo,mt));
}
function combineFeathers(group){
 const buckets=new Map();
 for(const o of [...group.children]){if(!o.isMesh||o.userData.wingSkin||o.geometry===sphere||o.geometry===cylinder||o.geometry===cone)continue;
  const list=buckets.get(o.material)||[];list.push(o);buckets.set(o.material,list);
 }
 for(const [mat,list] of buckets){if(list.length<2)continue;
  const merged=mergeGeometries(list.map(o=>o.geometry),false);if(!merged)continue;
  const o=new THREE.Mesh(merged,mat);group.add(o);
  for(const q of list){group.remove(q);q.geometry.dispose();}
 }
}
// Continuous tail, breast, S-neck and head surface. Each ring follows
// the centerline tangent, with smooth radii and one continuous UV layout.
function continuousCrane(p){
 const segments=60,N=20,P=new Float32Array((segments+1)*(N+1)*3),C=new Float32Array(P.length),UV=[],I=[];
 for(let j=0;j<=segments;j++)for(let k=0;k<=N;k++){UV.push(k/N,j/segments*2.2);if(j<segments&&k<N){const a=j*(N+1)+k,b=a+N+1;I.push(a,a+1,b,b,a+1,b+1);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('color',new THREE.BufferAttribute(C,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);
 const mesh=new THREE.Mesh(g,cranePlumage);mesh.frustumCulled=false;p.add(mesh);return {g,segments,N};
}
function shapeCrane(neck,points,head,air=0){
 const q=head.quaternion,forward=V(0,0,1).applyQuaternion(q),up=V(0,1,0).applyQuaternion(q),last=points.at(-1);
 // Breast rests directly against the flexible neck root. The head
 // emergence and beak base are part of the same swept mesh.
 const controls=[V(0,.345,-.247),V(0,.344,-.188),V(0,.352,-.103),V(0,.365,-.012),V(0,.375,.071),points[0],points[1],points[2],points[3],last.clone().addScaledVector(forward,-.028).addScaledVector(up,-.019),last,last.clone().addScaledVector(forward,.032),last.clone().addScaledVector(forward,.061)];
 const radii=[[.001,.001],[.068,.062],[.105,.092],[.115,.104],[.100,.092],[.069,.074],[.049,.048],[.034,.035],[.027,.029],[.026,.029],[.038,.044],[.033,.035],[.004,.006]];
 // The airborne breast tapers into a swept tail; use the same continuous
 // mesh, gently slim its belly and shoulder during flight, not on land.
 const stream=[.74,.79,.82,.83,.86,.90,.90,.90,.93,.92,.93,.94,1.];
 for(let i=0;i<radii.length;i++){radii[i][0]*=lerp(1,stream[i],air);radii[i][1]*=lerp(1,stream[i]*.96,air);}
 controls[0].z-=.052*air;controls[1].z-=.034*air;controls[2].z-=.014*air;
 const l=controls.length-1,curve=new THREE.CatmullRomCurve3(controls,false,'centripetal'),{g,segments,N}=neck,a=g.attributes.position,col=g.attributes.color,cream=new THREE.Color('#faf7ed'),red=new THREE.Color('#a7473d');
 // Interpolating radii with a smooth Catmull-Rom curve avoids flat joints.
 function radius(k,u,axis){const p0=radii[Math.max(0,k-1)][axis],p1=radii[k][axis],p2=radii[Math.min(l,k+1)][axis],p3=radii[Math.min(l,k+2)][axis];return Math.max(.001,.5*((2*p1)+(-p0+p2)*u+(2*p0-5*p1+4*p2-p3)*u*u+(-p0+3*p1-3*p2+p3)*u*u*u));}
 for(let j=0;j<=segments;j++){const t=j/segments,f=t*l,k=Math.min(l-1,Math.floor(f)),u=f-k,c=curve.getPoint(t),tangent=curve.getTangent(t),right=V(1,0,0);right.addScaledVector(tangent,-right.dot(tangent)).normalize();const ort=tangent.clone().cross(right).normalize(),rx=radius(k,u,0),ry=radius(k,u,1);
  for(let n=0;n<=N;n++){const angle=n/N*TAU,xx=Math.cos(angle),yy=Math.sin(angle),v=c.clone().addScaledVector(right,rx*xx).addScaledVector(ort,ry*yy),id=j*(N+1)+n;a.setXYZ(id,v.x,v.y,v.z);
   const face=smooth(.80,.96,t)*smooth(.25,.85,Math.abs(xx))*(.80+.20*smooth(-.5,.4,yy)),front=smooth(.91,.995,t),color=cream.clone().lerp(red,Math.max(face*.98,front*.97));color.multiplyScalar(.96+.04*Math.sin(j*1.9+n*2.3)**2);col.setXYZ(id,color.r,color.g,color.b);}
 }
 a.needsUpdate=true;col.needsUpdate=true;g.computeVertexNormals();seamNormals(g,N,segments);g.computeBoundingSphere();
}
// The shoulder and distal hand share a sculpted, deforming wing surface.
// Rings run along the span; the wrist movement blends across several rows.
// Thus the wing has no separate spheres, gaps, or rigid hinge silhouette.
function makeWingSkin(shoulder,wrist,side){
 const N=12,L=24,rootX=-.078,span=.584,P=[],I=[],UV=[],weights=[];
 // Each curve encodes wing chord, camber height and thickness. The
 // scapular end is broad and rooted inside the breast; distal hand tapers.
 const keys=[
  [-.078,.025,.010,.001,.001],[-.040,.010,.006,.044,.033],
  [.010,.001,.004,.091,.041],[.080,.001,-.007,.108,.037],
  [.170,.008,-.018,.101,.030],[.250,.012,-.020,.086,.024],
  [.310,.015,-.013,.068,.021],[.370,.016,-.006,.053,.016],
  [.430,.018,.005,.037,.010],[.485,.019,.016,.018,.006],
  [.506,.019,.020,.001,.001]
 ];
 function sample(x,k){
  let i=0;while(i<keys.length-2&&x>keys[i+1][0])i++;
  const a=keys[i],b=keys[i+1],u=clamp((x-a[0])/(b[0]-a[0])),c=keys[Math.max(0,i-1)][k],d=keys[Math.min(keys.length-1,i+2)][k];
  return .5*((2*a[k])+(-c+b[k])*u+(2*c-5*a[k]+4*b[k]-d)*u*u+(-c+3*a[k]-3*b[k]+d)*u*u*u);
 }
 for(let j=0;j<=L;j++){
  const x=rootX+span*j/L,y=sample(x,1),z=sample(x,2),chord=Math.max(.001,sample(x,3)),thick=Math.max(.001,sample(x,4));
  weights.push(smooth(.225,.385,x));
  for(let k=0;k<=N;k++){
   const t=k/N*TAU;
   P.push(side*x,y+Math.sin(t)*thick,z+Math.cos(t)*chord);
   UV.push(k/N,j/L);
   if(j<L&&k<N){const a=j*(N+1)+k,b=a+N+1;
    if(side>0)I.push(a,b,a+1,b,b+1,a+1);else I.push(a,a+1,b,b,a+1,b+1);}
  }
 }
 const g=new THREE.BufferGeometry(),base=new Float32Array(P);
 g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(base),3).setUsage(THREE.DynamicDrawUsage));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);
 g.computeVertexNormals();
 const skin=new THREE.Mesh(g,soft);skin.userData.wingSkin=true;
 skin.frustumCulled=false;shoulder.add(skin);
 return {g,base,N,L,weights,wrist};
}
function seamNormals(g,N,L){
 const n=g.attributes.normal;
 for(let j=0;j<=L;j++){const a=j*(N+1),b=a+N;
  const x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),len=Math.hypot(x,y,z)||1;
  n.setXYZ(a,x/len,y/len,z/len);n.setXYZ(b,x/len,y/len,z/len);}
 n.needsUpdate=true;
}
// Keep the two feather rows on one continuous deforming skin.
 // A shared neutral coordinate system avoids the clipped trailing edge
 // which appeared when long rigid secondary, primary fans rotated apart.
 function bindFlightFeathers(shoulder){
  const parts=[];
  for(const mesh of shoulder.children){
   if(!mesh.isMesh||mesh.userData.wingSkin)continue;
   const g=mesh.geometry,pos=g.attributes.position,base=new Float32Array(pos.array),
    weights=Float32Array.from({length:pos.count},(_,i)=>smooth(.225,.385,Math.abs(base[3*i])));
   pos.setUsage(THREE.DynamicDrawUsage);mesh.frustumCulled=false;
   parts.push({g,base,weights});
  }
  return parts;
 }
 const wingPoint=V(0,0,0),wingBent=V(0,0,0);
 function bendFlightFeathers(parts,wrist){
  const p=wrist.position,q=wrist.quaternion;
  for(const part of parts){
   const {g,base,weights}=part,a=g.attributes.position;
   for(let id=0;id<a.count;id++){
    const w=weights[id];if(w<.001)continue;
    wingPoint.fromArray(base,id*3);
    wingBent.copy(wingPoint).sub(p).applyQuaternion(q).add(p);
    wingPoint.lerp(wingBent,w);a.setXYZ(id,wingPoint.x,wingPoint.y,wingPoint.z);
   }
   a.needsUpdate=true;g.computeVertexNormals();
  }
 }
function bendWingSkin(skin){
 const {g,base,N,L,weights,wrist}=skin,a=g.attributes.position,p=wrist.position;
 for(let j=0;j<=L;j++){const q=weights[j];if(q<.001)continue;
  for(let k=0;k<=N;k++){const id=j*(N+1)+k;
   wingPoint.fromArray(base,id*3);
   wingBent.copy(wingPoint).sub(p).applyQuaternion(wrist.quaternion).add(p);
   wingPoint.lerp(wingBent,q);a.setXYZ(id,wingPoint.x,wingPoint.y,wingPoint.z);
  }
 }
 a.needsUpdate=true;g.computeVertexNormals();seamNormals(g,N,L);
}
export function createCrane(){
 const p=new THREE.Group(),body=new THREE.Group();p.add(body);
 const neck=continuousCrane(body),head=new THREE.Group();body.add(head);
 // Crimson face coloration is integrated into the continuous surface.
 const bill=bone(head,billRed,cone);segment(bill,V(0,-.004,.057),V(0,-.020,.185),.016);
 const gape=bone(head,billRed,cone);segment(gape,V(0,-.016,.052),V(0,-.020,.182),.009);
 for(const sign of [-1,1]){ell(head,iris,sign*.034,.012,.033,.0075,.008,.0075);ell(head,pupil,sign*.039,.012,.034,.005,.0045,.0045);}
 // Crane head is smooth; long curved white scapulars cover the tail.
 for(let i=0;i<5;i++)feather(body,V((i-2)*.021,.39,-.075),V((i-2)*.025,.335,-.235+Math.abs(i-2)*.012),.018,.008,soft);
 const wings=[],legs=[];
 for(const side of [-1,1]){
  const folded=new THREE.Group();body.add(folded);
  ell(folded,soft,side*.073,.367,-.031,.043,.069,.137);
  for(let j=0;j<9;j++)feather(folded,V(side*(.091+.003*j),.426-.008*j,.080-.007*j),V(side*(.074+.003*j),.343-.004*j,-.215-j*.005),.020,.017,j>5?black:featherWhite);
  const shoulder=new THREE.Group(),wrist=new THREE.Group();shoulder.position.set(side*.064,.395,.051);wrist.position.set(side*.30,.012,-.015);body.add(shoulder);shoulder.add(wrist);
  // rounded shoulder and sculpted leading edge; compact elbow, broad
  // secondaries and ten graduated primaries from the outer wrist.
  const wingSkin=makeWingSkin(shoulder,wrist,side);
  // Graduated secondaries, long across the wrist. Their trailing
  // tips sweep into the first black primary without a sudden notch.
  for(let j=0;j<12;j++){
   const u=j/11,x=.014+.29*u;
   feather(shoulder,V(side*x,.026,.055-.046*u),V(side*(x+.038+.106*u*u),-.008+.020*u*u,-.228-.040*u*u),.038-.004*u,.020,featherWhite);
  }
  // The innermost primaries meet the long secondaries at the same
  // trailing-edge depth: evenly spaced tips form one graceful arc.
  for(let j=0;j<10;j++){
   const u=j/9;
   const root=V(side*(.30+.004+.126*u),.012,-.054+.082*u);
   const tip=V(side*(.30+.17+.219*Math.sin(u*Math.PI*.59)),.016+.048*u,-.268+.309*u);
   feather(shoulder,root,tip,.030-.008*u,.020,black);
  }
  // Coverts overlap the wrist joint on the same soft skin.
  for(let j=0;j<7;j++){
   const u=j/6,root=V(side*(.308+.105*u),.039,-.050+.068*u),tip=V(side*(.387+.121*u),.026,-.152+.152*u);
   feather(shoulder,root,tip,.029,.013,featherWhite);
  }
  combineFeathers(folded);combineFeathers(shoulder);
  const flightFeathers=bindFlightFeathers(shoulder);
  wings.push({side,folded,shoulder,wrist,wingSkin,flightFeathers});
  const upper=bone(body,redLeg),lower=bone(body,redLeg),ankle=bone(body,redLeg),foot=makeAvianFoot(body,redLeg,'crane');legs.push({side,upper,lower,ankle,foot});
 }
 const rig={p,body,neck,head,wings,legs,species:'white-crane'};poseCrane(rig,0,0,0);return rig;
}
export function poseCrane(r,t,phase,progress=0,wingRate=1.54,glideRate=.54,flightDuration=21,prepare=0,launchTime=progress*flightDuration){
 // progress=0 means roosting. Transitions around the flight loop flex
 // neck, legs and wings continuously. The gliding envelope is gradual.
 const flying=progress>0&&progress<1,flightTime=progress*flightDuration;
 const air=flying?(.28+.72*smooth(0,.062,progress))*(1-smooth(.89,1,progress)):prepare*.28;
 const open=flying?(.80+.20*smooth(0,.03,progress))*(1-smooth(.94,1,progress)):prepare*.80;
 const launch=flying?Math.exp(-flightTime/2.3):prepare;
 const look=(1-air)*(.50+.50*Math.sin(t*.58+phase)),forage=(1-air)*Math.pow(Math.max(0,Math.sin(t*.31+phase)),3);
 const upright=[V(0,.382,.106),V(0,.475,.173),V(0,.593,.127),V(0,.715,.155),V(0,.817,.198)],flight=[V(0,.382,.106),V(0,.391,.245),V(0,.394,.392),V(0,.393,.535),V(0,.395,.665)];
 const points=upright.map((q,j)=>q.clone().lerp(flight[j],air).add(V((j/4)**2*.018*Math.sin(t*.42+phase)*(1-air),-forage*.12*(j/4)**1.8,forage*.068*(j/4)**2)));
 r.head.position.copy(points.at(-1));r.head.rotation.set(lerp(.09,.018,air)+forage*.36,(look*.19-.095)*(1-air),0);shapeCrane(r.neck,points,r.head,air);
 const gliding=flying?smooth(.13,.22,progress)*(1-smooth(.77,.91,progress))*smooth(.18,.65,.5+.5*Math.sin(t*glideRate+phase)):0;
 // Integrate the extra launch cadence so it slows continuously after
 // the first vigorous strokes. Phase offsets remain independent.
 const extraRate=1.48,decay=1.90,prepDuration=.75;
 const prepClock=Math.max(0,Math.min(1,(launchTime+prepDuration)/prepDuration));
 const prepCycles=extraRate*prepDuration*.5;
 const boost=flying?prepCycles+extraRate*decay*(1-Math.exp(-flightTime/decay)):prepare>0?prepCycles*prepClock*prepClock:0;
 const stroke=(t*wingRate+boost)*TAU+phase+.09*Math.sin(t*.77+phase);
 const beat=Math.sin(stroke)+.13*Math.sin(stroke*2-.70),amp=(1-gliding)*(.69+.35*launch);
 r.body.position.y=-.045*prepare+.025*launch*(flying?Math.pow(Math.max(0,-Math.sin(stroke)),2):0);
 r.body.rotation.x=air*(.018+.055*launch+.026*Math.sin(stroke))+(1-air)*forage*.05+.10*prepare;
 r.body.rotation.z=air*.055*Math.sin(progress*TAU);
 for(const w of r.wings){const side=w.side;w.folded.visible=open<.12;w.shoulder.visible=open>=.12;
  w.shoulder.rotation.z=side*lerp(-1.28,.12+amp*beat+.06*launch,open);
  w.shoulder.rotation.y=side*lerp(.92,.17-.10*(1-gliding)*Math.sin(stroke-.48),open);
  w.shoulder.rotation.x=lerp(0,.065*(1-gliding)*Math.cos(stroke),open);
  w.wrist.rotation.z=side*lerp(-.60,.10+(.38+.14*launch)*(1-gliding)*Math.sin(stroke-.80),open);
  w.wrist.rotation.y=side*lerp(.95,.23+.14*(1-gliding)*Math.sin(stroke-.70),open);
  if(w.shoulder.visible){bendWingSkin(w.wingSkin);bendFlightFeathers(w.flightFeathers,w.wrist);}
 }
 const legAir=flying?smooth(0,.042,progress)*(1-smooth(.89,1,progress)):0;
 for(const l of r.legs){const x=l.side*.039,slim=x*(1-.42*legAir),A=V(x,.324,-.020),K=V(x,.182,-.052).lerp(V(slim,.326,-.250),legAir),F=V(x,.036,.021).lerp(V(slim,.309,-.542),legAir),T=F.clone().add(V(0,-.003,.014*(1-legAir)-.022*legAir));if(prepare>0){F.y-=r.body.position.y;T.y-=r.body.position.y;K.y-=r.body.position.y*.42;}segment(l.upper,A,K,.008);segment(l.lower,K,F,.0058);segment(l.ankle,F,T,.006);
  poseAvianFoot(l.foot,T,legAir,l.side);
 }
}

// Ground-only motion. The original flight/wing/takeoff/landing rig is
// unchanged. Stance points are supplied in root-local coordinates from
// world-locked footholds; invert the moving chest before solving the legs.
export function poseCraneWading(r,t,phase,feet,peck=0,targetY=.07,blend=1){
 const swing=Math.max(...feet.map(f=>f.swing||0));const bob=.005*swing;
 r.body.position.y=lerp(r.body.position.y,bob,blend);
 r.body.rotation.x=lerp(r.body.rotation.x,.016+.095*peck,blend);r.body.rotation.z=lerp(r.body.rotation.z,0,blend);
 r.body.updateMatrixWorld(true);
 const upright=[V(0,.382,.106),V(0,.475,.173),V(0,.593,.127),V(0,.715,.155),V(.018*Math.sin(t*.6+phase),.817,.198)];
 // Lower the curved neck forward so the bill, not the breast, reaches
 // the water. Brief natural scanning turns between individual pecks.
 const tilt=1.10,pitch=r.body.rotation.x,headY=clamp((targetY+.185*Math.sin(tilt+pitch)+.580*Math.sin(pitch)-r.body.position.y+.020*Math.cos(tilt+pitch))/Math.max(.9,Math.cos(pitch)),.15,.64),
 low=[V(0,.382,.106),V(0,.427,.214),V(0,.372,.365),V(0,headY+.095,.506),V(0,headY,.580)];
 const points=upright.map((a,i)=>a.clone().lerp(low[i],peck));
 const amount=blend,normalForage=Math.pow(Math.max(0,Math.sin(t*.31+phase)),3);
 for(let j=0;j<points.length;j++){const f=j/4,old=upright[j].clone().add(V(f*f*.018*Math.sin(t*.42+phase),-normalForage*.12*f**1.8,normalForage*.068*f*f));points[j].lerp(old,1-amount);}
 r.head.position.copy(points.at(-1));r.head.rotation.set(lerp(.09+normalForage*.36,lerp(.07,tilt,peck),amount),(.095*Math.sin(t*.52+phase))*(1-peck),0);
 shapeCrane(r.neck,points,r.head,0);
 const inverse=r.body.quaternion.clone().invert();
 for(const l of r.legs){
  const f=feet.find(q=>q.side===l.side);if(!f)continue;
  const original=V(l.side*.039,.033,.035),T=original.lerp(f.point,blend).sub(r.body.position).applyQuaternion(inverse);
  const A=V(l.side*.039,.324,-.020),F=T.clone().add(V(0,.003,-.014)),D=F.clone().sub(A),length=Math.max(.0001,D.length()),dir=D.multiplyScalar(1/length);
  // The backward bending hock supplies the lift while the planted toe
  // remains fixed. Only a few millimetres of stretch at extreme slopes.
  const upper=Math.max(.164,length*.475),lower=Math.max(.177,length-upper+.0002),along=(length*length+upper*upper-lower*lower)/(2*length),
   bend=V(0,0,-1).addScaledVector(dir,dir.z).normalize(),K=A.clone().addScaledVector(dir,along).addScaledVector(bend,Math.sqrt(Math.max(0,upper*upper-along*along)));
  segment(l.upper,A,K,.008);segment(l.lower,K,F,.0058);segment(l.ankle,F,T,.006);
  poseWadingFoot(l.foot,T,l.side,(f.curl||0)*blend,(f.pitch||0)*blend);
 }
}
