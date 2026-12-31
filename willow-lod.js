import * as THREE from 'three';
// Reuse original vertex positions, colour, normals and wind attributes.
// A far folded leaf keeps its complete outline while replacing the
// four triangular folds with two triangles. No leaves are discarded.
export function simplifyWillowLeaves(g){
 const p=g.attributes.position,i=g.index?.array;if(!p||!i||p.count%5||i.length!==p.count/5*12)return null;
 const out=new (p.count>65535?Uint32Array:Uint16Array)(i.length/2);
 for(let a=0,j=0;a<p.count;a+=5,j+=6){
  const k=a/5*12;if(i[k]!==a||i[k+1]!==a+1||i[k+2]!==a+2||i[k+11]!==a+3)return null;
  out.set([a,a+1,a+3,a+1,a+4,a+3],j);
 }
 return compactIndex(g,out);
}
// Every original twig is a set of five-vertex rings, with 4 sides.
// Preserve root and tip, join every second ring (same width and sway).
export function simplifyWillowTwigs(g){
 const p=g.attributes.position,ix=g.index?.array;if(!p||!ix||ix.length%24)return null;
 const out=[];let start=0,end=0;
 function finish(){
  for(let a=start;a<end;){const b=Math.min(end,a+10);
   for(let h=0;h<4;h++)out.push(a+h,a+h+1,b+h,a+h+1,b+h+1,b+h);
   a=b;
  }
 }
 for(let j=0;j<ix.length;j+=24){
  const a=ix[j],b=ix[j+2];if(b!==a+5||ix[j+1]!==a+1||ix[j+23]!==b+3)return null;
  if(j===0){start=a;end=b;}else if(a===end)end=b;else{finish();start=a;end=b;}
 }
 finish();return compactIndex(g,new (p.count>65535?Uint32Array:Uint16Array)(out));
}
function compactIndex(g,index){
 const o=new THREE.BufferGeometry();for(const [key,a] of Object.entries(g.attributes))o.setAttribute(key,a);
 o.setIndex(new THREE.BufferAttribute(index,1));o.boundingBox=g.boundingBox?.clone()||null;o.boundingSphere=g.boundingSphere?.clone()||null;if(!o.boundingSphere){g.computeBoundingSphere();o.boundingSphere=g.boundingSphere.clone();}return o;
}
export function createWillowBudget(scene,leafMaterial,twigMaterial){
 const items=[],cache=new WeakMap(),point=new THREE.Vector3();
 scene.traverse(o=>{if(!o.isMesh||(o.material!==leafMaterial&&o.material!==twigMaterial))return;
  const base=o.geometry;if(!base.attributes.willowAnchor)return;
  if(!cache.has(base))cache.set(base,o.material===leafMaterial?simplifyWillowLeaves(base):simplifyWillowTwigs(base));
  const lod=cache.get(base);if(lod)items.push({o,base,lod,far:false,distance:0});
 });
 function update(camera,quality){
  let full=0,used=0,near=0,far=0;
  const limit=quality===2?28:quality===1?22:17;
  for(const q of items){if(!q.o.parent)continue;
   // The bounding sphere radius allows complex crowns to retain near detail
   // whenever a branch reaches the boat. Use hysteresis to avoid popping.
   point.copy(q.base.boundingSphere.center).applyMatrix4(q.o.matrixWorld);
   q.distance=Math.max(0,point.distanceTo(camera.position)-q.base.boundingSphere.radius*q.o.matrixWorld.getMaxScaleOnAxis());
   q.far=q.far?q.distance>limit-4:q.distance>limit+4;
   q.o.geometry=q.far?q.lod:q.base;
   if(q.o.visible){full+=q.base.index.count/3;used+=q.o.geometry.index.count/3;if(q.far)far++;else near++;}
  }
  stats={meshes:items.length,near,far,fullTriangles:full,selectedTriangles:used};
 }
 function reflection(fn){const changed=[];
  for(const q of items)if(q.distance>7&&q.o.geometry!==q.lod){changed.push([q.o,q.o.geometry]);q.o.geometry=q.lod;}
  try{return fn();}finally{for(const [o,g] of changed)o.geometry=g;}
 }
 let stats={meshes:items.length};
 return {update,reflection,stats:()=>stats};
}
