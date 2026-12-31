import * as THREE from 'three';
// Conservative world-space event bins. Each bit is one original water
// event; no event is removed from the physical field, only irrelevant
// evaluations are skipped. WebGL2 supports an exact RGBA32UI texture.
export const TILE=5,W=32,H=64;
export function createWaterEventBins(){
 const data=new Uint32Array(W*H*4),origin=new THREE.Vector2(-W*TILE/2,-H*TILE/2);
 const texture=new THREE.DataTexture(data,W,H,THREE.RGBAIntegerFormat,THREE.UnsignedIntType);
 texture.internalFormat='RGBA32UI';texture.magFilter=texture.minFilter=THREE.NearestFilter;texture.generateMipmaps=false;texture.needsUpdate=true;
 const complete={value:1};let writes=0,occupied=0;
 function mark(x,z,r,channel,index){
  if(!Number.isFinite(x+z+r)||r<0){complete.value=0;return;}
  // Cover every fragment in the rectangle around the exact radial support.
  const x0=Math.floor((x-r-origin.x)/TILE),x1=Math.floor((x+r-origin.x)/TILE),z0=Math.floor((z-r-origin.y)/TILE),z1=Math.floor((z+r-origin.y)/TILE),bit=(1<<index)>>>0;
  if(x0<0||x1>=W||z0<0||z1>=H)complete.value=0;
  for(let j=Math.max(0,z0);j<=Math.min(H-1,z1);j++)for(let i=Math.max(0,x0);i<=Math.min(W-1,x1);i++){data[(j*W+i)*4+channel]|=bit;writes++;}
 }
 function update(s,u){
  origin.set(-W*TILE/2,Math.floor((-s-H*TILE/2)/TILE)*TILE);data.fill(0);complete.value=1;writes=0;
  const bb=u.wakeBoats.value,pp=u.wakeParams.value;
  for(let i=0;i<bb.length;i++)if(pp[i].x>=.015)mark(bb[i].x,bb[i].y,Math.sqrt(650)+.035,0,i);
  const lists=[
   [u.paddleRipples.value,u.paddleCount.value,0,6,a=>.06+a*(.8+a*.07)+1.24],
   [u.leafRipples.value,u.leafCount.value,1,0,a=>.044+a*.55+.45],
   [u.dripRipples.value,u.dripCount.value,2,0,a=>.021+a*.42+.22],
   [u.trackRipples.value,u.trackCount.value,3,0,()=>Math.sqrt(110)+.035]
  ];
  for(const [events,count,ch,shift,radius] of lists)for(let i=0;i<count;i++){const e=events[i];if(e.w>0)mark(e.x,e.y,radius(e.z),ch,i+shift);}
  occupied=0;for(let i=0;i<data.length;i+=4)if(data[i]|data[i+1]|data[i+2]|data[i+3])occupied++;
  texture.needsUpdate=true;
 }
 return {texture,origin,complete,update,stats:()=>({tiles:W*H,occupied,bitWrites:writes,complete:!!complete.value})};
}
// Constant periodic noise and cell-distance lookup maps avoid redoing
// hundreds of trigonometric hashes per visible water pixel. Value-noise
// keeps the same smooth interpolation, and the Voronoi distance is sampled
// at 16 texels per cell, with the same F2-F1 definition.
export function createWaterNoiseMaps(){
 const wrap=(x,n)=>((x%n)+n)%n,hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
 function make(data,w,h){const t=new THREE.DataTexture(data,w,h,THREE.RedFormat,THREE.UnsignedByteType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t;}
 const n=128,noise=new Uint8Array(n*n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)noise[y*n+x]=Math.round(hash(x,y)*255);
 const grid=32,size=grid*16,offsetX=new Float32Array(grid*grid),offsetY=new Float32Array(grid*grid),cell=new Uint8Array(size*size);
 for(let y=0;y<grid;y++)for(let x=0;x<grid;x++){offsetX[y*grid+x]=hash(x,y);offsetY[y*grid+x]=hash(x+17.2,y+17.2);}
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const px=(x+.5)/16,py=(y+.5)/16,ix=Math.floor(px),iy=Math.floor(py),fx=px-ix,fy=py-iy;let a=8,b=8;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const k=wrap(iy+j,grid)*grid+wrap(ix+i,grid),dx=i+offsetX[k]-.5-fx,dy=j+offsetY[k]-.5-fy,d=dx*dx+dy*dy;if(d<a){b=a;a=d;}else if(d<b)b=d;}
  cell[y*size+x]=Math.round(Math.min(1,b-a)*255);
 }
 return {noise:make(noise,n,n),cells:make(cell,size,size)};
}
