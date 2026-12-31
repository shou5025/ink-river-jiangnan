import * as THREE from 'three';
// Rough-hewn actual stones: four concentric irregular rings carry relief into each face.
// The flat fan of the old beveled block is replaced by many uneven, shallow ridges and chips.
export function masonryBuilder(seed=7183){
 let state=seed>>>0;const random=()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296},rr=(a,b)=>a+(b-a)*random();
 const P=[],C=[],UV=[],I=[],sprouts=[];let count=0;
 const cols=['#f1eee7','#f7f1e5','#e1e2df','#dbe0d6','#eee9dd','#f3ebe1','#e2e7dc','#d9ddd1','#f4efe5'];
 function stone(poly,map,thickness=.10,plant=true){
  if(poly.length<3)return;count++;
  // Subdivide edges to give the stone outline dents instead of a perfect rectangle or wedge.
  const outlines=[];
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length];outlines.push(a);
   const span=Math.hypot(b[0]-a[0],b[1]-a[1]);if(span>.25){const u=rr(.36,.66);outlines.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]);}
  }
  poly=outlines;
  const n=poly.length,cx=poly.reduce((a,p)=>a+p[0],0)/n,cy=poly.reduce((a,p)=>a+p[1],0)/n;
  const color=new THREE.Color(cols[Math.floor(random()*cols.length)]),start=P.length/3,offx=random()*4,offy=random()*4,ang=rr(-PI,PI),tx=Math.cos(ang),ty=Math.sin(ang),scale=rr(1.06,1.78);
  const widths=[1,.92,.63,.30];
  function vert(x,y,depth,k){
   const v=map(x,y,depth);P.push(...v);const sh=k===0?rr(.49,.70):k===1?rr(.72,.91):rr(.90,1.10);C.push(color.r*sh,color.g*sh,color.b*sh);
   UV.push(offx+scale*(tx*(x-cx)-ty*(y-cy)),offy+scale*(ty*(x-cx)+tx*(y-cy)));
  }
  for(let ring=0;ring<widths.length;ring++)for(let i=0;i<n;i++){
   const p=poly[i],shrink=widths[ring]*rr(.94,1.03),x=cx+(p[0]-cx)*shrink,y=cy+(p[1]-cy)*shrink;
   // Relief is irregular along every edge and grain direction. Avoid a pointed central pyramid.
   const depth=ring===0?rr(.002,.025):thickness*(ring===1?rr(.42,1.10):rr(.58,1.27));
   vert(x,y,depth,ring);
  }
  vert(cx+rr(-.03,.03),cy+rr(-.02,.02),thickness*rr(.60,1.07),4);
  for(let i=0;i<n;i++){const j=(i+1)%n;for(let k=0;k<widths.length-1;k++){
   const a=start+k*n+i,b=start+k*n+j,c=start+(k+1)*n+i,d=start+(k+1)*n+j;I.push(a,b,c,b,d,c);
  }const a=start+3*n+i,b=start+3*n+j;I.push(a,b,start+4*n);}
  // Root plants in a subset of genuine upper seams, not at arbitrary positions in a wall.
  if(plant&&random()<.16){
   let p=poly.reduce((a,b)=>b[1]>a[1]?b:a,poly[0]);const q=map(p[0],p[1]-.009,.021),q2=map(p[0],p[1]-.009,.16);
   sprouts.push({p:q,n:[q2[0]-q[0],q2[1]-q[1],q2[2]-q[2]],size:rr(.55,1.25),fern:rndSmall()});
  }
 }
 function rndSmall(){return random()<.24}
 function block(x0,y0,x1,y1,map,thickness=.09,clip=null){
  if(x1-x0<.11||y1-y0<.095)return;
  const w=x1-x0,h=y1-y0,g=Math.min(w,h)*rr(.10,.27),notch=()=>rr(.008,g*.8);
  let poly=[[x0+g,y0+notch()],[(x0+x1)/2+rr(-w*.10,w*.10),y0+notch()],[x1-g,y0+notch()],[x1-notch(),y0+g],[x1-notch(),y1-g],[x1-g,y1-notch()],[(x0+x1)/2+rr(-w*.10,w*.10),y1-notch()],[x0+g,y1-notch()],[x0+notch(),y1-g],[x0+notch(),y0+g]];
  if(clip)poly=poly.map(q=>[q[0],clip(q[0],q[1])]);
  if(poly.reduce((m,q)=>Math.max(m,q[1]),-100)-poly.reduce((m,q)=>Math.min(m,q[1]),100)<.09)return;
  stone(poly,map,thickness)
 }
 function finish(){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();return g;
 }
 return {stone,block,finish,rr,sprouts,get count(){return count}};
}
const PI=Math.PI;
