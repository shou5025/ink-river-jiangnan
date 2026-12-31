import {lotusBridgeDistance} from './lotus-bridge-plan.js?v=9916';
import {lotusBedLimit} from './water-market.js?v=9916';
import {naturalReach,LOTUS_BRIDGE_S} from './scenery-plan.js?v=997';
import * as THREE from 'three';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
import {SECTOR,ROUTE_LENGTH,nearPeriod,yawFor,ringPoint} from './route.js?v=65';
// Small, isolated rooted lotus groups. Leaves have a central dimple, radial veins
// and soft ripples; blossom petals have curved 3D profiles, not billboards.
const PI=Math.PI,TAU=PI*2;
export function createLotus(scene,center,half,docks){
 let seed=371675;const r=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},rr=(a,b)=>a+(b-a)*r();
 const leafP=[],leafC=[],leafI=[],rings=8,sides=40;
 for(let j=0;j<=rings;j++)for(let k=0;k<=sides;k++){
  const t=j/rings,a=k/sides*TAU,rad=t*(1+.055*Math.sin(a*7+.6)+.028*Math.sin(a*13)+.035*Math.sin(a*3));
  const y=.068*t*t+.027*Math.sin(3*a)*t*t+.016*Math.sin(9*a+.6)*t*t*t-.011*Math.pow(Math.max(0,Math.cos(a*13)),10)*t+.014*Math.sin(a*4+1.)*t;
  leafP.push(.33*rad*Math.cos(a),y,.33*rad*Math.sin(a));
  const vein=Math.pow(Math.max(0,Math.cos(a*13)),13)*.13;const col=new THREE.Color('#719d53');const sh=.73+.18*t+vein+.055*Math.sin(a*7+t*9);leafC.push(col.r*sh,col.g*sh,col.b*sh);
  if(j<rings&&k<sides){const q=j*(sides+1)+k,b=q+sides+1;leafI.push(q,b,q+1,b,b+1,q+1)}
 }
 function geometry(P,C,I){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g}
 const leafGeo=geometry(leafP,leafC,leafI),leafMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.69,side:THREE.DoubleSide});
 const P=[],C=[],I=[];
 // Sculpted lotus corolla: broad curved outer petals, erect inner petals, and
 // a rounded tapered petal tip. Several width samples retain a smooth cupped surface.
 const petalCols=8,petalRows=13;
 for(let layer=0;layer<4;layer++){
  const n=[9,9,8,6][layer],radial=[.180,.148,.111,.074][layer],height=[.100,.155,.177,.159][layer],width=[.068,.064,.050,.033][layer];
  for(let i=0;i<n;i++){
   const a=i/n*TAU+layer*.39+.036*Math.sin(i*2.1+layer),base=P.length/3,len=radial*(.93+.08*Math.sin(i*1.9+layer)),h=height*(.95+.10*Math.cos(i*1.6)),w0=width*(.91+.09*Math.sin(i*1.7+layer)),rootR=.018+layer*.007;
   for(let j=0;j<=petalRows;j++){
    const t=j/petalRows,rad=rootR+len*Math.sin(t*PI*.5),yy=.010+layer*.007+h*Math.pow(t,.88)+(layer===0?-.034*t*t*t:.014*Math.sin(t*PI)),w=w0*Math.pow(Math.sin(t*PI),.68)*(1-.13*t)+.0007;
    for(let k=0;k<=petalCols;k++){
     const u=k/petalCols*2-1,cu=u*u*Math.sin(t*PI),rim=.0038*Math.sin(12*t+layer+i)*Math.abs(u);
     const pr=rad-.026*cu,py=yy+.029*cu+rim;
     P.push(Math.cos(a)*pr-Math.sin(a)*u*w,py,Math.sin(a)*pr+Math.cos(a)*u*w);
     const col=new THREE.Color().lerpColors(new THREE.Color('#fff0e7'),new THREE.Color('#d273a3'),Math.pow(t,.76));
     const vein=.025*Math.cos(u*PI*3.6+t*PI*.7)*(Math.sin(t*PI));col.multiplyScalar(1+.052*Math.abs(u)+vein-.055*Math.pow(t,5));
     C.push(col.r,col.g,col.b);
     if(j<petalRows&&k<petalCols){const q=base+j*(petalCols+1)+k,b=q+petalCols+1;I.push(q,b,q+1,b,b+1,q+1)}
    }
   }
  }
 }
 const bloomGeo=geometry(P,C,I),bloomMat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.65});
 // Same original curved petal and radial leaf surfaces, sampled less
 // densely only at a distance where their tiny details are sub-pixel.
 function resampleGrid(srcP,srcC,grids,oldRows,oldCols,rows,cols){
  const p=[],c=[],idx=[],oldStride=(oldRows+1)*(oldCols+1),stride=(rows+1)*(cols+1);
  for(let g=0;g<grids;g++)for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
   const old=g*oldStride+Math.round(j*oldRows/rows)*(oldCols+1)+Math.round(k*oldCols/cols),n=old*3;
   p.push(srcP[n],srcP[n+1],srcP[n+2]);c.push(srcC[n],srcC[n+1],srcC[n+2]);
   if(j<rows&&k<cols){const a=g*stride+j*(cols+1)+k,b=a+cols+1;idx.push(a,b,a+1,b,b+1,a+1);}
  }
  return geometry(p,c,idx);
 }
 const distantLeafGeo=resampleGrid(leafP,leafC,1,8,40,4,20);
 const distantBloomGeo=resampleGrid(P,C,32,13,8,5,4);

 const budPts=[[0,0],[.024,.018],[.043,.052],[.047,.087],[.037,.128],[.019,.157],[0,.178]].map(p=>new THREE.Vector2(...p));const budGeo=new THREE.LatheGeometry(budPts,18);
 const stamenGeo=new THREE.TorusGeometry(.043,.007,5,30);stamenGeo.rotateX(-PI/2);
 const leafs=[],flowers=[];
 // 10 uneven clusters, no docks or navigational channel. They are at most ~1 m from the masonry.
 for(let i=0;i<25;i++){
  const ss=3+i*(SECTOR-6)/24+rr(-1.5,1.5),side=i%2?-1:1;
  if(docks.some(d=>d.side===side&&Math.abs(d.s-ss)<4)||[36,112,202].some(d=>Math.abs(d-ss)<3.8))continue;
  for(let j=0;j<rr(8,13);j++){const s=ss+rr(-1.4,1.4),edge=rr(.27,.86);leafs.push({s,side,edge,height:rr(.045,.33),sc:rr(.58,1.05),angle:rr(0,TAU),phase:rr(0,TAU)});}
  for(let j=0;j<(i%3===0?3:2);j++){const s=ss+rr(-.95,.95);flowers.push({s,side,edge:rr(.39,.80),height:rr(.27,.59),sc:rr(.69,.95),angle:rr(0,TAU),phase:rr(0,TAU),bud:r()<.14});}
 }
 // Large irregular lotus beds in the broad water-market reach, clustered
 // around open navigational corridors and away from passenger ramps.
 for(const side of [-1,1])for(const at of [853,865,877,891,905,919,933,947,961,975,989,1003,1017,1031,1045,1059,1073]){
  // Irregular overlapping stands with higher mature leaves and lower
  // waterline leaves. Broad flower beds flank a clear navigation opening.
  const patchEdge=2.7+4.8*(.5+.5*Math.sin(at*.27+side)),patchWidth=2.2+1.5*(.5+.5*Math.cos(at*.19+side));
  for(let j=0;j<69;j++){const s=at+rr(-5.2,5.2),edge=Math.min(Math.max(.65,patchEdge+rr(-patchWidth,patchWidth)),lotusBedLimit(s,half));if(edge<.70)continue;
   if(docks.some(d=>d.side===side&&Math.abs(d.s-s)<4.2)||lotusBridgeDistance(s,side*(half(s)-edge),half)<1.8)continue;
   const tall=r()<.70;leafs.push({s,side,edge,height:tall?rr(.48,.98):rr(.055,.37),sc:rr(.93,1.48),angle:rr(0,TAU),phase:rr(0,TAU),period:ROUTE_LENGTH});}
  for(let j=0;j<11;j++){const s=at+rr(-4.8,4.8);
   const edge=Math.max(.9,Math.min(patchEdge+rr(-patchWidth,patchWidth),lotusBedLimit(s,half)));if(docks.some(d=>d.side===side&&Math.abs(d.s-s)<4.2)||lotusBridgeDistance(s,side*(half(s)-edge),half)<1.8)continue;
   flowers.push({s,side,edge,height:rr(.82,1.35),sc:rr(.95,1.32),angle:rr(0,TAU),phase:rr(0,TAU),bud:r()<.16,period:ROUTE_LENGTH});}
 }
 // Individually model buds, green seed cups, dry seed heads and curled
 // senescent leaves instead of a garden of identical open blooms.
 const stages={open:0,bud:0,pod:0,spent:0};for(const q of flowers){const v=r();q.stage=q.bud?'bud':v<.26?'pod':v<.40?'spent':'open';stages[q.stage]++;}
 let dryCount=0;for(const q of leafs){q.dryIndex=r()<.075?dryCount++:-1;if(q.dryIndex>=0)q.height*=.82;}
 const dryGeo=leafGeo.clone(),dp=dryGeo.attributes.position,dc=dryGeo.attributes.color;
 const dryCol=new THREE.Color('#aa985f'),dryGreen=new THREE.Color('#68764a');
 for(let i=0;i<dp.count;i++){const x=dp.getX(i),z=dp.getZ(i),a=Math.atan2(z,x),rad=Math.min(1,Math.hypot(x,z)/.33),fold=.85+.12*Math.sin(a*3+.8)+.07*Math.sin(a*6);
  const droop=-.22*Math.pow(rad,1.65)*fold,shrink=1-.28*Math.pow(rad,1.5);dp.setXYZ(i,x*shrink,dp.getY(i)*.40+droop+.017*Math.sin(a*7)*rad*rad,z*shrink);
  const c=dryCol.clone().lerp(dryGreen,(.5+.5*Math.sin(a*3.2+rad*8.3))*.32);c.multiplyScalar(.83+.15*Math.sin(a*4+rad*3));dc.setXYZ(i,c.r,c.g,c.b);}
 const cut=[];const original=dryGeo.index.array;for(let i=0;i<original.length;i+=3){const j=original[i],k=original[i+1],l=original[i+2],x=(dp.getX(j)+dp.getX(k)+dp.getX(l))/3,z=(dp.getZ(j)+dp.getZ(k)+dp.getZ(l))/3,a=Math.atan2(z,x),r=Math.hypot(x,z);if(r>.18&&Math.sin(a*7+.8)>.91)continue;cut.push(j,k,l);}dryGeo.setIndex(cut);dryGeo.computeVertexNormals();
 function cupGeometry(dry){
  const pieces=[];function tint(g,color){g=g.index?g.toNonIndexed():g;const c=new THREE.Color(color),a=new Float32Array(g.attributes.position.count*3);for(let i=0;i<a.length;i+=3){a[i]=c.r;a[i+1]=c.g;a[i+2]=c.b;}g.setAttribute('color',new THREE.BufferAttribute(a,3));pieces.push(g);}
  const cup=new THREE.CylinderGeometry(.098,.039,.102,24);cup.translate(0,.059,0);tint(cup,dry?'#785a36':'#91a25a');
  for(let j=0;j<7;j++){const a=j*TAU/6,r=j===6?0:.047;const hole=new THREE.CircleGeometry(.011,11);hole.rotateX(-PI/2);hole.translate(r*Math.cos(a),.1105,r*Math.sin(a));tint(hole,dry?'#382a1e':'#465b37');}
  const g=mergeGeometries(pieces,false);pieces.forEach(x=>x.dispose());return g;
 }
 const podMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.87,side:THREE.DoubleSide});
 const dryMesh=new THREE.InstancedMesh(dryGeo,leafMat,dryCount),podMesh=new THREE.InstancedMesh(cupGeometry(false),podMat,flowers.length),spentMesh=new THREE.InstancedMesh(cupGeometry(true),podMat,flowers.length);
 const stemGeo=new THREE.CylinderGeometry(.009,.013,1,6,1),stemMat=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.86}),stemMesh=new THREE.InstancedMesh(stemGeo,stemMat,leafs.length+flowers.length);
 const leafMesh=new THREE.InstancedMesh(leafGeo,leafMat,leafs.length),flowerMesh=new THREE.InstancedMesh(bloomGeo,bloomMat,flowers.length),centers=new THREE.InstancedMesh(new THREE.CylinderGeometry(.034,.024,.036,18),new THREE.MeshStandardMaterial({color:'#c6bc69',roughness:.8}),flowers.length),buds=new THREE.InstancedMesh(budGeo,new THREE.MeshStandardMaterial({color:'#d28dab',roughness:.7}),flowers.length),stamens=new THREE.InstancedMesh(stamenGeo,new THREE.MeshStandardMaterial({color:'#e4bb4c',roughness:.84}),flowers.length);
 const distantLeafMesh=new THREE.InstancedMesh(distantLeafGeo,leafMat,leafs.length),distantFlowerMesh=new THREE.InstancedMesh(distantBloomGeo,bloomMat,flowers.length);
 for(let i=0;i<leafs.length+flowers.length;i++){const dry=i<leafs.length?leafs[i].dryIndex>=0:flowers[i-leafs.length].stage==='spent';stemMesh.setColorAt(i,new THREE.Color(dry?'#987146':'#678949'));}stemMesh.instanceColor.needsUpdate=true;
 for(const m of [stemMesh,leafMesh,flowerMesh,centers,buds,stamens,dryMesh,podMesh,spentMesh,distantLeafMesh,distantFlowerMesh]){m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;scene.add(m);}
 leafs.forEach((q,i)=>q.frogKey=i);
 const contactSites=[],frogSites=new Map(),o=new THREE.Object3D(),V=(x,y,z)=>new THREE.Vector3(x,y,z);
 const meshes=[stemMesh,leafMesh,flowerMesh,centers,buds,stamens,dryMesh,podMesh,spentMesh,distantLeafMesh,distantFlowerMesh];
 const freshStem=new THREE.Color('#678949'),dryStem=new THREE.Color('#987146');
 // An instance hidden with scale~0 still executes every vertex shader,
 // even in the costly shadow and mirror passes. Submit ONLY active plants.
 for(const m of meshes)m.count=0;
 let detailDistance=25;const setQuality=p=>{detailDistance=p.plantHz>=38?34:p.plantHz>=24?25:20;};
 function update(t,viewer){
  contactSites.length=0;frogSites.clear();
  const counts=new Map(meshes.map(m=>[m,0]));
  const put=(m)=>{const i=counts.get(m);m.setMatrixAt(i,o.matrix);counts.set(m,i+1);return i;};
  for(const [arr,type] of [[leafs,0],[flowers,1]])for(const q of arr){
   const ss=nearPeriod(q.s,viewer,q.period||SECTOR);
   if(ss<=viewer-14||ss>=viewer+65||naturalReach(ss)>=.12)continue;
   const x=center(ss)+q.side*(half(ss)-q.edge),z=-ss,bob=.015*Math.sin(t*1.28+q.phase),h=q.height+bob,lean=.038*Math.sin(t*.92+q.phase);
   contactSites.push({x:x+lean,z:z+.020*Math.cos(t*.76+q.phase),r:(type===0?.33:.18)*q.sc,h});
   if(type===0&&q.dryIndex<0&&q.sc>.78&&ss>viewer-12&&ss<viewer+20)frogSites.set(q.frogKey,{id:q.frogKey,x:x+lean,z:z+.020*Math.cos(t*.76+q.phase),r:.33*q.sc,h});
   const root=ringPoint(V(x,-.34,z)),top=ringPoint(V(x+lean,h,z+.020*Math.cos(t*.76+q.phase))),dv=top.clone().sub(root);
   o.position.copy(root).addScaledVector(dv,.5);o.quaternion.setFromUnitVectors(V(0,1,0),dv.clone().normalize());o.scale.set(1,dv.length(),1);o.updateMatrix();
   const stem=put(stemMesh);stemMesh.setColorAt(stem,type===0?(q.dryIndex>=0?dryStem:freshStem):(q.stage==='spent'?dryStem:freshStem));
   o.position.copy(top);o.rotation.set(.17*Math.sin(q.phase+t*.92),q.angle+yawFor(ss),.15*Math.cos(q.phase+t*.89));o.scale.setScalar(q.sc);o.updateMatrix();
   const far=Math.hypot(ss-viewer,q.side*(half(ss)-q.edge))>detailDistance;
   if(type===0)put(q.dryIndex>=0?dryMesh:far?distantLeafMesh:leafMesh);
   else if(q.stage==='open'){put(far?distantFlowerMesh:flowerMesh);o.position.y+=.080*q.sc;o.updateMatrix();put(centers);o.position.y-=.012*q.sc;o.updateMatrix();put(stamens);}
   else put(q.stage==='bud'?buds:q.stage==='pod'?podMesh:spentMesh);
  }
  for(const m of meshes){m.count=counts.get(m);m.visible=m.count>0;if(m.count){m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,m.count*16);m.instanceMatrix.needsUpdate=true;}}
  if(stemMesh.count&&stemMesh.instanceColor){stemMesh.instanceColor.clearUpdateRanges();stemMesh.instanceColor.addUpdateRange(0,stemMesh.count*3);stemMesh.instanceColor.needsUpdate=true;}
 }
 return{update,setQuality,contactSites,frogSites,stats:{lotusLeaves:leafs.length,lotusFlowers:flowers.length,lotusDryLeaves:dryCount,lotusStages:stages,lotusCastsShadows:true,compactVisibleInstances:true}};
}
