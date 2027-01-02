import * as THREE from 'three';
// The original standing male scan has both hands physically fused in a
// clasping pose. Animation of that surface is inherently unsafe. Retain the
// original face, hair, trousers and shoes; replace the joined upper-body
// surface with a fitted tunic and two independent deformable arm meshes.
const v=(x,y,z)=>new THREE.Vector3(x,y,z),clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
function builder(){const P=[],U=[],J=[],W=[],I=[];function point(p,u,t,weights){P.push(...p.toArray());U.push(u,t);const a=weights.filter(q=>q[1]>1e-7).slice(0,4),sum=a.reduce((n,q)=>n+q[1],0);for(let j=0;j<4;j++){J.push(a[j]?.[0]??0);W.push((a[j]?.[1]??0)/sum);}}
 function ringTube(rings,n=24){const first=P.length/3;for(let j=0;j<rings.length;j++){const r=rings[j];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,pos=r.point(a);point(pos,i/n*2,j*.15,r.weights);if(j&&i<n){const q=first+(j-1)*(n+1)+i,b=q+n+1;I.push(q,b,q+1,b,b+1,q+1);}}}return first;}
 function done(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(J,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(W,4));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();return g;}
 return {point,ringTube,done};}
function between(a,b,t){return a.clone().lerp(b,t);}
function basis(axis){const u=v(0,0,1).cross(axis).normalize();if(u.lengthSq()<.01)u.set(1,0,0);return [u,axis.clone().cross(u).normalize()];}
function ellipseRing(c,axis,rx,rz,weights,fold=.0,phase=0){const [u,w]=basis(axis);return {weights,point:a=>{const f=1+fold*(Math.sin(a*5+phase)+.45*Math.cos(a*9-phase));return c.clone().addScaledVector(u,Math.cos(a)*rx*f).addScaledVector(w,Math.sin(a)*rz*f);}};}
export function makeIndependentNpcGeometry(joint,work=false,pedestrian=false){
 const shirt=builder(),skin=builder(),collar=builder();
 const torso=[[.845,.205,.131,-.019],[.866,.207,.134,-.019],[.94,.193,.133,-.011],[1.02,.180,.132,-.007],[1.10,.179,.137,-.009],[1.20,.186,.139,-.012],[1.29,.186,.132,-.015],[1.35,.179,.114,-.017],[1.39,.161,.096,-.016],[1.425,.108,.078,-.010],[1.448,.071,.065,-.004],[1.46,.069,.063,-.004]];
 const torsoW=y=>{const a=smooth((y-.94)/.13),b=smooth((y-1.14)/.14);return [[joint.Pelvis,1-a],[joint.Spine,a*(1-b)],[joint.Chest,a*b]];};
 shirt.ringTube(torso.map(([y,rx,rz,cz],i)=>({weights:torsoW(y),point:a=>{const fold=1+.032*Math.sin(a*7+i*.44)+.016*Math.sin(a*13-i*.7);return v(rx*Math.cos(a)*fold,y,cz+rz*Math.sin(a)*fold);}})),40);
 collar.ringTube([[1.430,.083,.071],[1.448,.079,.065],[1.469,.074,.061],[1.477,.071,.059]].map(([y,rx,rz])=>({weights:[[joint.Chest,1]],point:a=>v(rx*Math.cos(a),y,-.004+rz*Math.sin(a))})),36);
 // Exact native rest joint positions, computed from the inverse-bind pose.
 const jPos=joint.positions;
 const armData=[];
 for(const side of ['L','R']){
  const U=joint['UpperArm'+side],F=joint['Forearm'+side],H=joint['Hand'+side],sg=side==='L'?1:-1,A=jPos[U],B=jPos[F],C=jPos[H];
  // A pedestrian sleeve follows the sloping shoulder instead of rising
  // around the outward arm joint like a rigid padded epaulette. Keep the
  // original elbow/wrist path and shoulder overlap into the torso.
  const path=new THREE.CatmullRomCurve3([A.clone().add(v(-sg*.083,pedestrian?-.053:-.025,-.008)),A.clone().add(v(-sg*.010,pedestrian?-.035:.005,0)),between(A,B,.34),between(A,B,.79),B,between(B,C,.24),between(B,C,.62),C],false,'centripetal');
  const armWeights=t=>{const root=1-smooth((t-.065)/.30),elbow=smooth((t-.37)/.33),wrist=smooth((t-.94)/.06);return [[joint.Chest,root],[U,(1-root)*(1-elbow)],[F,(1-root)*elbow*(1-wrist)],[H,(1-root)*elbow*wrist]];};
  const end=work?.72:.94,rings=[];
  // Rounded biceps, substantial elbow and tapering cuffs. Work clothes
  // remain short-sleeved but do not collapse into a narrow stick.
  // Only the active walking male garment receives the softer, narrower
  // shoulder cap. The sleeves taper through the arm and retain a little
  // cloth volume at the cuff to cover the native hand seam.
  const sleeveRadius=t=>pedestrian
    ?.048+.017*Math.exp(-Math.pow((t-.32)/.23,2))+.025*smooth((t-.53)/.41)
    :.078+.016*Math.exp(-Math.pow((t-.16)/.20,2))+.010*Math.sin(Math.PI*t)+.010*smooth((t-.43)/.49);
  const forearmRadius=t=>.032+.016*(1-t)+.012*Math.exp(-Math.pow((t-.69)/.20,2));for(let i=0;i<=28;i++){const t=end*i/28,p=path.getPointAt(t),axis=path.getTangentAt(t),r=sleeveRadius(t)*(1+.035*Math.sin(i*1.37));rings.push(ellipseRing(p,axis,r,r*.91,armWeights(t),.035,t*8));}shirt.ringTube(rings,24);
  const cuffR=sleeveRadius(end);collar.ringTube([end-.024,end,end+.020].map((t,i)=>ellipseRing(path.getPointAt(t),path.getTangentAt(t),cuffR*(i===2?.84:1.025),cuffR*(i===2?.78:.94),armWeights(t))),24);
  const bare=[];for(let i=0;i<=15;i++){const t=end+(1-end)*i/15,p=path.getPointAt(t),axis=path.getTangentAt(t),r=forearmRadius(t);bare.push(ellipseRing(p,axis,r,r*.91,armWeights(t)));}skin.ringTube(bare,24);
  // One palm plus four individual softly bent fingers and a thumb, all
  // bound only to their own wrist, never to the other arm.
  const dir=C.clone().sub(B).normalize(),[across,normal]=basis(dir),palmLen=.075,handW=[[H,1]];
  const palm=[[0,.033,.029],[.022,.043,.029],[.047,.044,.027],[palmLen,.040,.023],[.082,.025,.017]].map(([d,r1,r2])=>({weights:handW,point:a=>C.clone().addScaledVector(dir,d).addScaledVector(across,Math.cos(a)*r1).addScaledVector(normal,Math.sin(a)*r2)}));skin.ringTube(palm,24);
  for(let k=0;k<4;k++){const x=(k-1.5)*.019,L=[.045,.058,.060,.048][k],base=C.clone().addScaledVector(dir,.066).addScaledVector(across,x),curve=new THREE.CatmullRomCurve3([base,base.clone().addScaledVector(dir,L*.48).addScaledVector(normal,-.006),base.clone().addScaledVector(dir,L*.73).addScaledVector(normal,-.019),base.clone().addScaledVector(dir,L*.64).addScaledVector(normal,-.030)]);const segments=[];for(let i=0;i<=8;i++){const t=i/8,r=.0100*(1-.43*t)*(i===8?.25:1);segments.push(ellipseRing(curve.getPoint(t),curve.getTangent(t),r,r,handW));}skin.ringTube(segments,10);}
  const thumb=C.clone().addScaledVector(dir,.027).addScaledVector(across,sg*.030),thumbCurve=new THREE.CatmullRomCurve3([thumb,thumb.clone().addScaledVector(across,sg*.024).addScaledVector(dir,.018),thumb.clone().addScaledVector(across,sg*.029).addScaledVector(dir,.039).addScaledVector(normal,-.016),thumb.clone().addScaledVector(across,sg*.019).addScaledVector(dir,.053).addScaledVector(normal,-.027)]);skin.ringTube(Array.from({length:10},(_,i)=>{const t=i/9,r=.0134*(1-.47*t)*(i===9?.25:1);return ellipseRing(thumbCurve.getPoint(t),thumbCurve.getTangent(t),r,r*.85,handW);}),12);
  armData.push({side,upper:U,forearm:F,hand:H,sleeveEnd:end});
 }
 return {shirt:shirt.done(),skin:skin.done(),collar:collar.done(),armData};
}
// Keep the original textured garment, cuffs and hands. Only remove the
// few triangles welded between separate limbs in the source clasped pose.
// An inset, textured backing closes the small holes hidden by the clasp.
export function repairNpcMale(source,linen,work=false,pedestrian=false){
 let old;source.traverse(o=>{if(o.isSkinnedMesh&&!old)old=o;});if(!old)return null;
 const original=old.geometry,geometry=original.clone(),pos=geometry.attributes.position,uv=geometry.attributes.uv,idx=geometry.index,si=geometry.attributes.skinIndex,sw=geometry.attributes.skinWeight;
 const joints={positions:[]};old.skeleton.bones.forEach((b,i)=>{joints[b.name]=i;joints.positions[i]=new THREE.Vector3().setFromMatrixPosition(old.skeleton.boneInverses[i].clone().invert());});
 const names=old.skeleton.bones.map(b=>b.name),region=k=>/ArmL|ForearmL|HandL|ShoulderL/.test(names[k])?1:/ArmR|ForearmR|HandR|ShoulderR/.test(names[k])?-1:0;
 const side=[],dominant=[],keep=[],cross=[new Set(),new Set()],nativePoints=[],nativeUV=[];
 for(let i=0;i<pos.count;i++){
  const ids=[si.getX(i),si.getY(i),si.getZ(i),si.getW(i)],weights=[sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)];let best=weights.indexOf(Math.max(...weights)),j=ids[best],sg=region(j);
  dominant[i]=j;side[i]=sg;nativePoints.push(new THREE.Vector3().fromBufferAttribute(pos,i));nativeUV.push([uv.getX(i),uv.getY(i)]);
  // Prevent any original cross-body bone weights, while leaving the
  // natural shoulder blend of the unmodified clothing intact.
  const w=weights.map((x,k)=>region(ids[k])&&region(ids[k])!==sg?0:x);
  if(sg&&pos.getY(i)<1.20)for(let k=0;k<4;k++)if(region(ids[k])===0)w[k]=0;
  let sum=w.reduce((a,b)=>a+b,0);if(sum<1e-6){w[best]=1;sum=1;}
  if(sg){
   const sideName=sg>0?'L':'R',U=joints['UpperArm'+sideName],F=joints['Forearm'+sideName],H=joints['Hand'+sideName];
   const A=joints.positions[U],B=joints.positions[F],C=joints.positions[H],p=nativePoints[i];
   const a=B.clone().sub(A),b=C.clone().sub(B),alen=a.length(),blen=b.length();
   const qa=clamp(p.clone().sub(A).dot(a)/(alen*alen)),qb=clamp(p.clone().sub(B).dot(b)/(blen*blen));
   const da=p.distanceToSquared(A.clone().addScaledVector(a,qa)),db=p.distanceToSquared(B.clone().addScaledVector(b,qb));
   const join=smooth(.5+(da-db)/.025),t=(qa*alen*(1-join)+(alen+qb*blen)*join)/(alen+blen);
   const root=1-smooth((t-.035)/.34),elbow=smooth((t-.34)/.32),past=p.clone().sub(C).dot(b.clone().normalize());
   // The whole native garment is weighted along the anatomical arm axis.
   // Smooth transitions prevent adjacent triangles near a wrist or elbow
   // from choosing unrelated bones and stretching into a long filament.
   const wrist=smooth((past+.032)/.063)*smooth((t-.79)/.17);
   const ws=[root,(1-root)*(1-elbow),(1-root)*elbow*(1-wrist),(1-root)*elbow*wrist];
   si.setXYZW(i,joints.Chest,U,F,H);sw.setXYZW(i,...ws);
  }else sw.setXYZW(i,...w.map(x=>x/sum));
 }
 let splitCross=0,splitTorso=0,sleeveFaces=0;
 for(let i=0;i<idx.count;i+=3){
  const t=[idx.getX(i),idx.getX(i+1),idx.getX(i+2)],sg=t.map(k=>side[k]),y=t.reduce((a,k)=>a+pos.getY(k),0)/3;
  if(sg.includes(-1)&&sg.includes(1)){splitCross++;for(const k of t)if(side[k])cross[side[k]===1?1:0].add(k);continue;}
  const shoulderSeam=sg.includes(0)&&sg.some(x=>x!==0)&&t.every(k=>pos.getY(k)>1.315)&&y<1.46;
  if(sg.includes(0)&&sg.some(x=>x!==0)&&y>.92&&y<1.47&&!shoulderSeam){splitTorso++;continue;}
  // Keep every original palm patch, but replace the coalesced fabric
  // sleeve with one continuous surface so the elbow never forms a bulb.
  if(!shoulderSeam&&sg.some(x=>x!==0)&&!t.some(k=>names[dominant[k]].startsWith('Hand'))){sleeveFaces++;continue;}
  keep.push(...t);
 }
 geometry.setIndex(keep);geometry.attributes.skinWeight.needsUpdate=true;geometry.attributes.skinIndex.needsUpdate=true;old.geometry=geometry;
 // Only an interior liner is procedural. Transfer UVs from the same
 // native garment, so even a revealed inner fold retains its material.
 const interior=makeIndependentNpcGeometry(joints,false,pedestrian).shirt,ip=interior.attributes.position,iu=interior.attributes.uv;
 const ringGroups=[[0,12,41],[12*41,29,25],[12*41+29*25,29,25]];
 for(const [start,rings,n] of ringGroups)for(let j=0;j<rings;j++){
  const c=new THREE.Vector3();for(let k=0;k<n-1;k++)c.add(new THREE.Vector3().fromBufferAttribute(ip,start+j*n+k));c.multiplyScalar(1/(n-1));
  for(let k=0;k<n;k++){const i=start+j*n+k,p=new THREE.Vector3().fromBufferAttribute(ip,i).lerp(c,start===0?.13:0.0);ip.setXYZ(i,p.x,p.y,p.z);}
 }
 const clothIds=dominant.map((j,i)=>({j,i})).filter(({j,i})=>!names[j].startsWith('Hand')&&pos.getY(i)>.84&&pos.getY(i)<1.47).map(q=>q.i);
 // These generated sleeves share the whole-body garment shader and the
 // native UV/cloth palette. Do not normalize their height as a standalone
 // mesh: it would turn sleeve cuffs into trouser/skin material.
 const clothMask=new Float32Array(ip.count).fill(1),clothAO=new Float32Array(ip.count),clothFold=new Float32Array(ip.count),clothPos=new Float32Array(ip.count*3),nativeAO=original.getAttribute('_self_ao'),mappedAO=new Float32Array(ip.count),sleeveMask=new Float32Array(ip.count);
 for(let i=0;i<ip.count;i++){const p=new THREE.Vector3().fromBufferAttribute(ip,i);let best=Infinity,b=clothIds[0];for(const k of clothIds){const d=p.distanceToSquared(nativePoints[k]);if(d<best){best=d;b=k;}}iu.setXY(i,...nativeUV[b]);
  clothPos.set(p.toArray(),i*3);clothAO[i]=.96;clothFold[i]=.0015*Math.sin(p.y*68+p.x*55+p.z*17);mappedAO[i]=nativeAO?Math.max(.80,nativeAO.getX(b)):.95;sleeveMask[i]=i>=12*41?1:0;
 }
 interior.setAttribute('garmentMask',new THREE.BufferAttribute(clothMask,1));
 interior.setAttribute('garmentAO',new THREE.BufferAttribute(clothAO,1));
 interior.setAttribute('garmentFold',new THREE.BufferAttribute(clothFold,1));
 interior.setAttribute('garmentPos',new THREE.BufferAttribute(clothPos,3));
 interior.setAttribute('_self_ao',new THREE.BufferAttribute(mappedAO,1));
 interior.setAttribute('npcSleeveMask',new THREE.BufferAttribute(sleeveMask,1));
 ip.needsUpdate=true;iu.needsUpdate=true;interior.computeVertexNormals();
 function add(g,mt,name,skin=false){const mesh=new THREE.SkinnedMesh(g,mt);mesh.name=name;mesh.userData.fabricLayer=skin;mesh.userData.npcOriginalGarment=!skin;if(skin)mesh.userData.independentNpcPart='skin';mesh.position.copy(old.position);mesh.quaternion.copy(old.quaternion);mesh.scale.copy(old.scale);mesh.bind(old.skeleton,old.bindMatrix);mesh.bindMode=old.bindMode;mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;old.parent.add(mesh);}
 const fabric=old.material.clone();fabric.side=THREE.DoubleSide;fabric.normalMap=null;fabric.roughness=.94;add(interior,fabric,'NpcOriginalGarmentBacking');
 // Cap the tiny exposed surface between the original clasped palms, using
 // original hand UVs and a firm single-wrist bind, instead of new fingers.
 for(const sg of [-1,1]){
  const ids=[...cross[sg===1?1:0]],hand=joints[sg>0?'HandL':'HandR'];
  if(ids.length<3)continue;
  const chosen=[];for(const k of ids)if(!chosen.some(q=>nativePoints[q].distanceToSquared(nativePoints[k])<.0000001))chosen.push(k);
  const center=chosen.reduce((a,k)=>a.add(nativePoints[k]),new THREE.Vector3()).multiplyScalar(1/chosen.length);center.x-=sg*.005;
  chosen.sort((a,b)=>Math.atan2(nativePoints[a].z-center.z,nativePoints[a].y-center.y)-Math.atan2(nativePoints[b].z-center.z,nativePoints[b].y-center.y));
  const P=[...center.toArray()],U=[...nativeUV[chosen[0]]],I=[],J=[hand,0,0,0],W=[1,0,0,0];
  for(const k of chosen){P.push(...nativePoints[k].toArray());U.push(...nativeUV[k]);J.push(hand,0,0,0);W.push(1,0,0,0);}
  for(let i=0;i<chosen.length;i++){const next=(i+1)%chosen.length;I.push(0,i+1,next+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(J,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(W,4));g.setIndex(I);g.computeVertexNormals();
  const skin=old.material.clone();skin.normalMap=null;skin.side=THREE.DoubleSide;add(g,skin,'NpcOriginalPalmCap_'+sg,true);
 }
 source.userData.independentNpcArms=true;source.userData.originalGarmentRestored=true;source.userData.splitCross=splitCross;source.userData.splitTorso=splitTorso;source.userData.wideSleeves=true;
 return {splitCross,splitTorso,sleeveFaces,kept:keep.length/3,original:idx.count/3};
}

// Lower only independently articulated NPC shoulder attachment points,
// in model-up coordinates (not the arbitrarily oriented local bone axes).
// Do not change the inverse-bind pose or arm lengths; the existing soft
// chest blend follows the drop while elbow/wrist IK retains the grip.
export function lowerNpcShoulders(src,bones,drop=.078){
 if(!src?.userData.independentNpcArms||src.userData.loweredNpcShoulders)return;
 src.updateWorldMatrix(true,true);
 const modelQ=src.getWorldQuaternion(new THREE.Quaternion());
 for(const side of ['L','R']){
  const upper=bones['UpperArm'+side];if(!upper?.parent)continue;
  const localDrop=v(0,-drop,0).applyQuaternion(modelQ)
    .applyQuaternion(upper.parent.getWorldQuaternion(new THREE.Quaternion()).invert());
  upper.position.add(localDrop);
 }
 src.userData.loweredNpcShoulders=drop;
 src.updateWorldMatrix(true,true);
}
