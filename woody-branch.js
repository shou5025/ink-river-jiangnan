import * as THREE from 'three';
// A woody shoot grows in short straight-ish internodes, changing direction
// at forks and buds. Only the immediate seam at each knot is rounded. A
// Catmull-Rom spline over the whole bough would erase those angular turns.
export function woodyBranchCurve(points,round=.11){
 const path=new THREE.CurvePath();let previous=points[0].clone();
 for(let i=1;i<points.length-1;i++){
  const a=points[i-1],b=points[i],c=points[i+1],d0=a.distanceTo(b),d1=b.distanceTo(c),cut=Math.min(d0,d1)*round;
  if(cut<1e-5)continue;
  const left=b.clone().lerp(a,cut/d0),right=b.clone().lerp(c,cut/d1);
  if(previous.distanceTo(left)>1e-6)path.add(new THREE.LineCurve3(previous,left));
  path.add(new THREE.QuadraticBezierCurve3(left,b,right));previous=right;
 }
 if(previous.distanceTo(points.at(-1))>1e-6)path.add(new THREE.LineCurve3(previous,points.at(-1)));
 path.woodySegments=points.length===2?1:Math.max(6,(points.length-1)*6);return path;
}
