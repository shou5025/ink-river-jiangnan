import * as THREE from 'three';
import {lakeReach,shallowReach} from './scenery-plan.js?v=68';
export const SECTOR=250,SECTORS=8,ROUTE_LENGTH=SECTOR*SECTORS,RADIUS=ROUTE_LENGTH/(Math.PI*2),K=2*Math.PI/SECTOR;
export const mod=(a,b)=>((a%b)+b)%b;
export const nearPeriod=(a,viewer,period=ROUTE_LENGTH)=>a+Math.round((viewer-a)/period)*period;
export const routeDelta=(a,b)=>nearPeriod(a,b)-b;
export const yawFor=s=>s/RADIUS;
export const baseCenter=s=>6.8*Math.sin(K*s)+2.0*Math.sin(2*K*s);
export const baseHalf=s=>5.4+.95*Math.sin(K*s+1)+.35*Math.sin(3*K*s);
// One unique wide lotus basin, between the two unchanged stone bridges.
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// The two long morning reaches follow a genuine tangent line in world
// space. Smooth approach/departure blends rejoin the winding canal.
export function straightReachShift(s){
 const at=mod(s,ROUTE_LENGTH);
 // Three scenic sight-lines, with smooth approach and exit.
 const plans=[[250,265,308,340,280],[860,885,1005,1065,945],[1580,1630,1820,1915,1725]];
 let delta=0;for(const [a,b,c,d,mid] of plans){const w=smooth(a,b,at)*(1-smooth(c,d,at));if(w>0){const target=(RADIUS+3.2)/Math.cos((at-mid)/RADIUS)-RADIUS;delta+=w*(target-baseCenter(s));}}return delta;
}
export const center=s=>baseCenter(s)+straightReachShift(s);
export const lotusBasinWidth=s=>15.1*lakeReach(s)+19.2*shallowReach(s);
export const half=s=>baseHalf(s)+lotusBasinWidth(s);
export function ringPoint(v,out=new THREE.Vector3()){
 const a=-v.z/RADIUS,r=RADIUS+v.x,y=v.y;return out.set(r*Math.cos(a)-RADIUS,y,-r*Math.sin(a));
}
export function logicalPoint(v,viewer=0,out=new THREE.Vector3()){
 const a=Math.atan2(-v.z,v.x+RADIUS),s=nearPeriod(a*RADIUS,viewer);return out.set(Math.hypot(v.x+RADIUS,v.z)-RADIUS,v.y,-s);
}
const done=new WeakSet();
export function bendStatic(o){
 if(o.isInstancedMesh){
  const m=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),rot=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0);
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);m.decompose(p,q,sc);rot.setFromAxisAngle(Y,yawFor(-p.z));q.premultiply(rot);ringPoint(p,p);m.compose(p,q,sc);o.setMatrixAt(i,m)}o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();return;
 }
 if(o.isMesh&&!done.has(o.geometry)){
  const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,anchor=g.attributes.willowAnchor;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=-z/RADIUS,r=RADIUS+x,c=Math.cos(a),s=Math.sin(a);p.setXYZ(i,r*c-RADIUS,y,-r*s);
   if(n){const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i)*RADIUS/r,nn=Math.hypot(nx,ny,nz)||1;n.setXYZ(i,(nx*c+nz*s)/nn,ny/nn,(-nx*s+nz*c)/nn)}
  }if(anchor){const q=new THREE.Vector3();for(let i=0;i<anchor.count;i++){q.fromBufferAttribute(anchor,i);ringPoint(q,q);anchor.setXYZ(i,q.x,q.y,q.z);}anchor.needsUpdate=true;}p.needsUpdate=true;if(n)n.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();done.add(g);
 }else if(!o.isMesh)o.children.forEach(bendStatic);
}
export function repeatSector(o,k){
 const angle=k*SECTOR/RADIUS,c=Math.cos(angle),s=Math.sin(angle),cl=o.clone(true),x=o.position.x+RADIUS,z=o.position.z;
 cl.position.set(x*c+z*s-RADIUS,o.position.y,-x*s+z*c);cl.rotateOnWorldAxis(new THREE.Vector3(0,1,0),angle);return cl;
}
export function placeRingObject(o){const a=yawFor(-o.position.z);ringPoint(o.position,o.position);o.rotation.y+=a;return o;}
// Static sector clones are in base-sector ring coordinates. Push the
// cloned shoreline, masonry, plants and buildings out as a unit, preserving
// the original detail and leaving every other sector unchanged.
export function shapeSectorClone(root,k,waterbed=false){
 const p=new THREE.Vector3(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),m=new THREE.Matrix4();
 function warp(v,bed=false){
  const a=Math.atan2(-v.z,v.x+RADIUS),s=a*RADIUS,w=lotusBasinWidth(s+k*SECTOR),shift=straightReachShift(s+k*SECTOR);
  const dry=shallowReach(s+k*SECTOR);if(w<.00001&&Math.abs(shift)<.00001&&dry<.00001)return false;
  const radial=Math.hypot(v.x+RADIUS,v.z)-RADIUS,mid=baseCenter(s),off=radial-mid;
  const weight=bed?Math.min(1,Math.abs(off)/baseHalf(s)):1;
  const r=RADIUS+radial+shift+Math.sign(off)*w*weight;
  v.x=r*Math.cos(a)-RADIUS;v.z=-r*Math.sin(a);if(bed)v.y*=1-.61*dry;return true;
 }
 root.traverse(o=>{
  if(o.isInstancedMesh){
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);m.decompose(p,q,sc);if(warp(p)){m.compose(p,q,sc);o.setMatrixAt(i,m)}}
   o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();
  }else if(o.isMesh){
   const src=o.geometry,pos=src.attributes.position;let g=null;
   for(let i=0;i<pos.count;i++){p.fromBufferAttribute(pos,i);if(warp(p,waterbed)){if(!g)g=src.clone();g.attributes.position.setXYZ(i,p.x,p.y,p.z)}}
   if(g){const anchor=g.attributes.willowAnchor;if(anchor){for(let i=0;i<anchor.count;i++){p.fromBufferAttribute(anchor,i);if(warp(p,waterbed))anchor.setXYZ(i,p.x,p.y,p.z);}anchor.needsUpdate=true;}g.attributes.position.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();o.geometry=g;}
  }
 });
 return root;
}
export const widenBasinClone=(root,waterbed=false)=>shapeSectorClone(root,3,waterbed);
// Local XY surface for planar reflector (rotated -PI/2 so its local z is height).
export function ringWater(){
 const P=[],UV=[],I=[],rows=ROUTE_LENGTH*2,cols=42;
 for(let j=0;j<=rows;j++){const s=j/rows*ROUTE_LENGTH,w=half(s)+.18;
  for(let i=0;i<=cols;i++){let x=center(s)+(i/cols*2-1)*w;const a=s/RADIUS;
   P.push((RADIUS+x)*Math.cos(a)-RADIUS,(RADIUS+x)*Math.sin(a),0);UV.push(i/cols,j/rows);
   if(j<rows&&i<cols){const a=j*(cols+1)+i,b=a+cols+1;I.push(a,a+1,b,b,a+1,b+1)}
  }
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();return g;
}

// The circular water is a single Reflector: one mirror pass, one draw call.
// Its original tessellation is retained, but vertex-wave work is submitted
// only for the arc enclosing every conservatively visible section. A repeated
// index sequence allows a single contiguous draw even across the lap seam.
export function createWaterDrawWindow(mesh,sectionRows=40){
 const g=mesh.geometry,rows=ROUTE_LENGTH*2,cols=42,stride=cols*6,p=g.attributes.position,src=g.index.array,sections=[];
 if(src.length!==rows*stride||rows%sectionRows!==0)return {update:()=>src.length/3,fullTriangles:src.length/3};
 const indices=new Uint32Array(src.length*2);indices.set(src);indices.set(src,src.length);g.setIndex(new THREE.BufferAttribute(indices,1));
 mesh.updateMatrixWorld(true);
 const v=new THREE.Vector3(),box=new THREE.Box3();
 for(let row=0;row<rows;row+=sectionRows){
  box.makeEmpty();for(let j=row;j<=row+sectionRows;j++)for(let i=0;i<=cols;i++){v.fromBufferAttribute(p,j*(cols+1)+i);box.expandByPoint(v);}
  // Includes the entire maximum water displacement; box transformed into
  // world coordinates once because the river itself never moves.
  box.min.z-=2;box.max.z+=2;box.applyMatrix4(mesh.matrixWorld);sections.push(box.clone());
 }
 const n=sections.length,visible=new Uint8Array(n),proj=new THREE.Matrix4(),frustum=new THREE.Frustum();
 function update(camera){
  camera.updateMatrixWorld(true);proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(proj);
  let count=0;for(let i=0;i<n;i++){visible[i]=frustum.intersectsBox(sections[i])?1:0;count+=visible[i];}
  if(!count){g.setDrawRange(0,0);return 0;}
  let longest=0,end=-1,run=0;
  for(let i=0;i<2*n;i++){if(!visible[i%n]){run=Math.min(n,run+1);if(run>longest){longest=run;end=i;}}else run=0;}
  const first=(end+1)%n,total=n-longest;
  g.setDrawRange(first*sectionRows*stride,total*sectionRows*stride);
  return total*sectionRows*stride/3;
 }
 return {update,fullTriangles:src.length/3,sections,sectionRows,stride};
}
