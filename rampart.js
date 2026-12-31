import * as THREE from 'three';
// Solid continuous crenellated masonry swept over the real wall crest.
// The low parapet wall and raised merlons share the same surface. The
// regular gaps are embrasures cut in the top profile, never floating boxes.
export function makeCrenellatedParapet({start,end,origin=start,point,width=.58,low=.39,high=1.04,pitch=1.52,tooth=.92,bottom=-.13,step=.42}){
 const P=[],UV=[],I=[],eps=1e-7,wrap=x=>((x%pitch)+pitch)%pitch,level=u=>wrap(u-origin)<tooth?high:low;
 const breaks=[start,end];for(let i=Math.floor((start-origin)/pitch)-1;i<=Math.ceil((end-origin)/pitch)+1;i++)for(const x of [origin+i*pitch,origin+i*pitch+tooth])if(x>start+eps&&x<end-eps)breaks.push(x);breaks.sort((a,b)=>a-b);
 function add(p,u,v){const id=P.length/3;P.push(p.x,p.y,p.z);UV.push(u,v);return id;}
 function face(a,b,c,d,uv){const n=add(a,...uv[0]);add(b,...uv[1]);add(c,...uv[2]);add(d,...uv[3]);I.push(n,n+1,n+2,n,n+2,n+3);}
 const x0=-width/2,x1=width/2;
 function straight(a,b,h){const lo0=point(a,x0,bottom),lo1=point(b,x0,bottom),hi0=point(a,x0,h),hi1=point(b,x0,h),rlo0=point(a,x1,bottom),rlo1=point(b,x1,bottom),rhi0=point(a,x1,h),rhi1=point(b,x1,h),A=a*.49,B=b*.49;
  face(lo0,lo1,hi1,hi0,[[A,lo0.y*.53],[B,lo1.y*.53],[B,hi1.y*.53],[A,hi0.y*.53]]);
  face(rlo1,rlo0,rhi0,rhi1,[[B,rlo1.y*.53],[A,rlo0.y*.53],[A,rhi0.y*.53],[B,rhi1.y*.53]]);
  face(hi0,hi1,rhi1,rhi0,[[A,0],[B,0],[B,width*.53],[A,width*.53]]);
  face(rlo0,rlo1,lo1,lo0,[[A,width*.53],[B,width*.53],[B,0],[A,0]]);
 }
 function cap(u,lo,hi){if(Math.abs(lo-hi)<eps)return;const a=point(u,x0,lo),b=point(u,x1,lo),c=point(u,x1,hi),d=point(u,x0,hi);face(a,b,c,d,[[0,a.y*.53],[width*.53,b.y*.53],[width*.53,c.y*.53],[0,d.y*.53]]);}
 let last=null;
 for(let i=0;i<breaks.length-1;i++){const a=breaks[i],b=breaks[i+1],h=level((a+b)/2),count=Math.max(1,Math.ceil((b-a)/step));
  if(last!==null)cap(a,last,h);else cap(a,bottom,h);
  for(let j=0;j<count;j++)straight(a+(b-a)*j/count,a+(b-a)*(j+1)/count,h);last=h;
 }
 cap(end,last??low,bottom);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();g.userData={start,end,low,high,pitch,tooth,continuousBase:true};return g;
}
