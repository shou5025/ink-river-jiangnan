import * as THREE from 'three';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
// A handwoven Jiangnan rain hat: a slightly irregular, double-sided bamboo
// shell, bound hem, fine underside ribs and a small inner support ring.
export function makeDouli(style=0){
 const radius=[.292,.313,.277][style%3],rise=[.219,.234,.228][style%3],TAU=Math.PI*2,n=192,rows=30;
 function point(t,a,inside=false){
  const edge=Math.pow(t,12),splinter=.010*Math.sin(31*a+style*1.7)+.008*Math.sin(53*a+.4)+.005*Math.cos(83*a+style);
  const irregular=1+(.009*Math.sin(7*a+.7+style)+.005*Math.sin(13*a+1.1))*t*t+edge*splinter;
  const r=radius*t*irregular;
  const profile=rise*(1-Math.pow(t,.93))+.017*Math.sin(t*Math.PI)-.020*t*t;
  const ribs=.00125*Math.cos(a*72)*Math.sin(t*Math.PI*.95),wave=.0022*Math.sin(a*9+style)*t*t;
  return new THREE.Vector3(r*Math.cos(a),profile+ribs+wave+edge*(.0028*Math.sin(a*43+style)+.0017*Math.cos(a*71))-(inside?.0045:0),r*Math.sin(a));
 }
 function surface(inside){
  const p=[],uv=[],c=[],idx=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
   const t=j/rows,a=i/n*TAU,v=point(t,a,inside);p.push(v.x,v.y,v.z);uv.push(i/n,t);
   const shade=.93+.055*Math.sin(a*17+t*5)+.025*Math.cos(a*29-t*11);c.push(shade,shade,shade);
   if(j<rows&&i<n){let q=j*(n+1)+i,b=q+n+1;if(inside)idx.push(q,b,q+1,b,b+1,q+1);else idx.push(q,q+1,b,b,q+1,b+1);}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(idx);g.computeVertexNormals();return g;
 }
 const ringPts=[];for(let i=0;i<n;i++){const v=point(1,i/n*TAU);v.y-=.0023;ringPts.push(v);}
 const brim=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ringPts,true),192,.0037,6,true);
 const ribs=[],binding=[];
 for(let i=0;i<32;i++){const a=i/32*TAU+style*.02,pts=[];for(let j=0;j<=9;j++){const v=point(.08+.90*j/9,a,true);v.y-=.002;pts.push(v);}ribs.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),10,.0022,5,false));}
 const headRing=[];for(let i=0;i<64;i++){const v=point(.38,i/64*TAU,true);v.y-=.003;headRing.push(v);}ribs.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(headRing,true),64,.0043,6,true));
 // Thin binding stitches wrap over the rolled edge, not a decorative thick ring.
 for(let i=0;i<72;i++){const a=i/72*TAU,pts=[point(.972,a-.002),point(.997,a),point(.997,a+.002,true),point(.976,a+.003,true)];binding.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),5,.00125,4,false));}
 // Natural split bamboo/sedge fibers and fractured overlapping dry-leaf
 // tips, concentrated in irregular patches rather than a uniform sawtooth.
 const F=[],FC=[],FI=[];let seed=1789+style*229;
 const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<114;i++){
  const a=i/114*TAU+(rand()-.5)*.032,patch=.48+.42*Math.sin(a*5.1+style)+.10*Math.cos(a*13);
  if(rand()>.36+.42*patch)continue;
  const base=point(.967+rand()*.015,a),out=new THREE.Vector3(Math.cos(a),0,Math.sin(a)),tan=new THREE.Vector3(-Math.sin(a),0,Math.cos(a));
  const len=.007+rand()*.022,width=.0014+rand()*.0034,tw=(rand()-.5)*.012,drop=-.001-rand()*.008,id=F.length/3;
  const colors=['#bca16c','#d8be85','#b49861','#cab07a','#a88d59'],col=new THREE.Color(colors[Math.floor(rand()*colors.length)]);
  for(let j=0;j<4;j++){const f=j/3,center=base.clone().addScaledVector(out,len*f).addScaledVector(tan,tw*f*f);center.y+=drop*f*f;const w=width*(1-.83*f)*(j===2?.88:1);
   for(const k of [-1,1]){const v=center.clone().addScaledVector(tan,w*k);v.y+=k*.0015*f;F.push(v.x,v.y,v.z);const sh=.84+rand()*.20;FC.push(col.r*sh,col.g*sh,col.b*sh);}
   if(j<3){const q=id+j*2;FI.push(q,q+1,q+2,q+1,q+3,q+2);}
  }
 }
 const frays=new THREE.BufferGeometry();frays.setAttribute('position',new THREE.Float32BufferAttribute(F,3));frays.setAttribute('color',new THREE.Float32BufferAttribute(FC,3));frays.setIndex(FI);frays.computeVertexNormals();
 const frame=mergeGeometries(ribs,false),stitches=mergeGeometries(binding,false);ribs.forEach(g=>g.dispose());binding.forEach(g=>g.dispose());
 return {top:surface(false),bottom:surface(true),brim,frame,stitches,frays,radius,rise};
}
