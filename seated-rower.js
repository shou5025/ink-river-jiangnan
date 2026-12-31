// The standing and seated male scans share UVs and the same garment.
// Retarget only the lower half to the actual sculpted seated geometry;
// retain the independent arm skeleton and original palm/cloth treatment.
import * as THREE from 'three';
const key=(u,v)=>Math.round(u*1e6)+':'+Math.round(v*1e6);
const lowerCache=new WeakMap();
export const SEATED_LIFT=.374251;
export function retargetSeatedLegs(source,seatedModel){
 let reference=null;
 seatedModel?.traverse(o=>{if(o.isMesh&&!reference)reference=o.geometry;});
 if(!reference)return false;
 let map=lowerCache.get(reference);
 if(!map){
  map=new Map();const p=reference.attributes.position,uv=reference.attributes.uv;
  for(let i=0;i<p.count;i++){const k=key(uv.getX(i),uv.getY(i));if(!map.has(k))map.set(k,new THREE.Vector3().fromBufferAttribute(p,i));}
  lowerCache.set(reference,map);
 }
 let adjusted=0;
 source.traverse(o=>{
  if(!o.isSkinnedMesh||o.userData.npcOriginalGarment||o.userData.independentNpcPart)return;
  const g=o.geometry.clone(),p=g.attributes.position,uv=g.attributes.uv;
  if(!uv||!p)return;
  let changed=0;
  for(let i=0;i<p.count;i++){
   const y=p.getY(i);if(y>=.92)continue;
   const v=map.get(key(uv.getX(i),uv.getY(i)));if(!v)continue;
   const t=Math.min(1,Math.max(0,(.92-y)/.16)),w=t*t*(3-2*t);
   p.setXYZ(i,p.getX(i)+(v.x-p.getX(i))*w,y+(v.y+SEATED_LIFT-y)*w,p.getZ(i)+(v.z-p.getZ(i))*w);changed++;
  }
  if(changed){p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();o.geometry=g;adjusted+=changed;}
  else g.dispose();
 });
 return adjusted>100;
}
