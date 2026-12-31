import * as THREE from 'three';
// Contact surface is derived from the actual triangulated tiled roof, including
// handmade curvature, ridge upturns, eave chips and individual height jitter.
// No generic triangular gable or arbitrary vertical roof offset.
export function makeRoofContact(vertices,cols,rows,{width,depth,top,x=0,z=0}){
 const tris=[];const point=(i,j)=>vertices.slice((i*(rows+1)+j)*3,(i*(rows+1)+j)*3+3);
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const a=point(i,j),b=point(i+1,j),c=point(i,j+1),d=point(i+1,j+1);tris.push([a,b,c],[b,d,c]);}
 function height(X,Z){for(const [a,b,c] of tris){const ux=b[0]-a[0],uz=b[2]-a[2],vx=c[0]-a[0],vz=c[2]-a[2],dx=X-a[0],dz=Z-a[2],det=ux*vz-vx*uz;if(Math.abs(det)<1e-10)continue;const u=(dx*vz-dz*vx)/det,v=(ux*dz-uz*dx)/det;if(u>=-1e-7&&v>=-1e-7&&u+v<=1+1e-7)return a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]);}throw Error('Roof contact lies outside the tiled roof');}
 const P=[],UV=[],I=[];const corners=[[x-width/2,z-depth/2],[x-width/2,z+depth/2],[x+width/2,z+depth/2],[x+width/2,z-depth/2]];
 for(let f=0;f<4;f++){const a=corners[f],b=corners[(f+1)%4],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),ts=[0,1];
  // Slice each triangle at the wall plane so contact heights are piecewise
  // exact, rather than interpolating a gable across a different roof curve.
  for(const tri of tris)for(let k=0;k<3;k++){const p=tri[k],q=tri[(k+1)%3],ex=q[0]-p[0],ez=q[2]-p[2],det=dx*ez-dz*ex;if(Math.abs(det)<1e-9)continue;const px=p[0]-a[0],pz=p[2]-a[1],t=(px*ez-pz*ex)/det,u=(px*dz-pz*dx)/det;if(t>1e-7&&t<1-1e-7&&u>=-1e-7&&u<=1.0000001)ts.push(t);}
  ts.sort((a,b)=>a-b);const samples=ts.filter((v,i)=>i===0||v-ts[i-1]>1e-6),base=P.length/3;
  samples.forEach((t,i)=>{const X=a[0]+dx*t,Z=a[1]+dz*t,Y=Math.max(top-.025,height(X,Z)+.008);P.push(X,top-.12,Z,X,Y,Z);UV.push(t*len*.38,(top-.12)*.53,t*len*.38,Y*.53);if(i){const n=base+(i-1)*2;I.push(n,n+2,n+1,n+1,n+2,n+3);}});
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();return g;
}
export function makeRoofFascia(P,cols,rows,thickness=.085){const rim=[];for(let i=0;i<=cols;i++)rim.push(i*(rows+1));for(let j=1;j<=rows;j++)rim.push(cols*(rows+1)+j);for(let i=cols-1;i>=0;i--)rim.push(i*(rows+1)+rows);for(let j=rows-1;j>=0;j--)rim.push(j);
 const p=[],uv=[],idx=[];let dist=0;for(let i=0;i<rim.length;i++){const k=rim[i]*3,x=P[k],y=P[k+1],z=P[k+2];if(i){const h=rim[i-1]*3;dist+=Math.hypot(x-P[h],y-P[h+1],z-P[h+2]);}p.push(x,y-.006,z,x,y-thickness,z);uv.push(dist*3,0,dist*3,1);if(i){const a=(i-1)*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;}
