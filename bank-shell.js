import * as THREE from 'three';
// One watertight wall-and-coping strip. The upper vertices continue over the
// exact terrain edge, so the irregular stonework cannot expose the background.
export function makeBankShell(center,half,terrainY,sector,side){
 const P=[],UV=[],I=[],levels=7,rows=levels+4,N=Math.ceil(sector/.42);
 for(let i=0;i<=N;i++){
  const s=sector*i/N,h=terrainY(s,side,0);
  for(let k=0;k<rows;k++){
   let d,y;
   if(k<=levels){
    const f=k/levels,taper=Math.pow(1-f,1.5),irregular=(.048*Math.sin(s*8.2+k*2.1+side)+.035*Math.sin(s*3.77-k*1.9))*taper;
    d=irregular-.055*Math.pow(f,3);y=-.42+(h+.42)*f+.025*Math.sin(s*5.1+k)*taper;
   }else{
    d=[0,.12,.27][k-levels-1];y=terrainY(s,side,d)+.017;
   }
   P.push(center(s)+side*(half(s)+d),y,-s);UV.push(s*.46,k<=levels?y*.55:h*.55+d*.55);
   if(i>0&&k<rows-1){const a=(i-1)*rows+k,b=i*rows+k;I.push(a,a+1,b,b,a+1,b+1);}
  }
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
// Collision corridor with the actual dock width/depth and a hull radius margin.
export function dockSafeOffset(s,offset,docks,nearPeriod,half){
 let out=offset;
 for(const d of docks){
  const delta=Math.abs(nearPeriod(d.s,s)-s);if(delta>5.4||Math.sign(out)!==d.side)continue;
  const q=Math.min(1,Math.max(0,(5.4-delta)/1.65)),blend=q*q*(3-2*q);
  const max=Math.max(.8,half(s)-1.0-blend*1.68);out=d.side*Math.min(Math.abs(out),max);
 }
 return out;
}
