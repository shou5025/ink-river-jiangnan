import * as THREE from 'three';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2;
const R=.72,RIBS=36,N=RIBS*2,M=10;
const palettes=['#ceab73','#eee0bb','#aa634e','#b98a57'];
const materialCache=new WeakMap();
let shape;
function height(t,a){
 // The oiled paper is almost a shallow disc, not a cone. Each bamboo
 // stave raises the paper slightly; a tiny sag separates the panels.
 return .169*(1-t*t)-.018*t+.0035*Math.cos(a*RIBS)*t;
}
function point(t,a,drop=0){const r=R*t*(1+.0025*Math.cos(a*RIBS));return V(r*Math.cos(a),height(t,a)-drop,r*Math.sin(a));}
function merged(parts){
 const geo=mergeGeometries(parts,false);for(const p of parts)p.dispose();
 geo.computeBoundingSphere();return geo;
}
function rod(parts,a,b,thick,tip=thick,segments=4){
 const d=b.clone().sub(a);const len=d.length();if(len<.00001)return;
 const geo=new THREE.CylinderGeometry(tip,thick,len,segments,1,true);
 geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));
 geo.translate(...a.clone().add(b).multiplyScalar(.5).toArray());parts.push(geo);
}
function ring(parts,r,t,y,seg=72){
 const g=new THREE.TorusGeometry(r,t,5,seg);g.rotateX(Math.PI/2);g.translate(0,y,0);parts.push(g);
}
function cap(parts,y,r1,r2,h){
 const g=new THREE.CylinderGeometry(r1,r2,h,12,1);g.translate(0,y,0);parts.push(g);
}
function makeShape(){
 const positions=[],uv=[],C=[],I=[];
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
  const t=j/M,a=i/N*TAU,pt=point(t,a);positions.push(...pt.toArray());uv.push(.5+.5*t*Math.cos(a),.5+.5*t*Math.sin(a));
  // Honeyed paper, radial fibres and irregular hand-oiled margins;
  // keep contrast restrained so seams do not look like striped plastic.
  const edge=THREE.MathUtils.smoothstep(t,.87,1),panel=.974+.018*Math.sin(Math.floor(i/2)*2.31)+.009*Math.cos(a*4+j*.45),grain=.012*Math.sin(j*2.37+i*1.73);
  C.push(panel+grain-.06*edge,panel+grain-.095*edge,panel+grain-.12*edge);
  if(j<M&&i<N){const k=j*(N+1)+i,b=k+N+1;I.push(k,k+1,b,b,k+1,b+1);}
 }
 const paper=new THREE.BufferGeometry();paper.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));paper.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));paper.setAttribute('color',new THREE.Float32BufferAttribute(C,3));paper.setIndex(I);paper.computeVertexNormals();paper.computeBoundingSphere();
 const bamboo=[],thread=[],wood=[];
 // 36 fine split-bamboo ribs. Narrow curved tips follow the paper right
 // to the perimeter. An actual lower collar supports each stretcher.
 const collarY=-.215,joinT=.46;
 for(let i=0;i<RIBS;i++){
  const a=i/RIBS*TAU,pts=[];
  for(let j=0;j<=8;j++)pts.push(point(.025+.975*j/8,a,.009));
  for(let j=0;j<8;j++)rod(bamboo,pts[j],pts[j+1],.0047-j*.00024,.0045-j*.00023);
  const collar=V(.029*Math.cos(a),collarY,.029*Math.sin(a)),joint=point(joinT,a,.019);
  rod(bamboo,collar,joint,.0041,.0032);
  // The woven lacing runs between adjacent slanting stretchers, producing
  // the recognisable basket-like fan under traditional oil-paper umbrellas.
  const next=(i+1)/RIBS*TAU,nextBase=V(.029*Math.cos(next),collarY,.029*Math.sin(next)),nextJoint=point(joinT,next,.019);
  for(let j=0;j<5;j++){
   const u=.18+j*.144,v=u+.105;
   rod(thread,collar.clone().lerp(joint,u),nextBase.clone().lerp(nextJoint,v),.00165,.00165,4);
   rod(thread,collar.clone().lerp(joint,v),nextBase.clone().lerp(nextJoint,u),.00165,.00165,4);
  }
  // Dark paper-bound tips sit slightly above the bamboo stave.
  rod(wood,point(.978,a,.007),point(1.007,a,.006),.0044,.0035,5);
 }
 ring(wood,R,.0068,-.018,144);
 ring(thread,.04,.006,collarY+.018,36);
 cap(wood,collarY,.027,.031,.047);
 cap(wood,.174,.024,.033,.030);
 cap(wood,.196,.011,.021,.019);
 // Pole remains through hand grip, with bamboo nodes and a genuine
 // lower runner. No curved modern handle and no self-lit materials.
 const shaft=[],grip=[];
 rod(shaft,V(0,-.27,0),V(0,.920,0),.0122,.010,10);
 for(const y of [-.19,.06,.32,.54,.77]){const g=new THREE.TorusGeometry(.0121,.0018,4,12);g.rotateX(Math.PI/2);g.translate(0,y,0);shaft.push(g);}
 rod(grip,V(0,-.27,0),V(0,-.145,0),.017,.015,10);
 cap(grip,-.271,.017,.017,.015);
 return {paper,bamboo:merged(bamboo),thread:merged(thread),wood:merged(wood),shaft:merged(shaft),grip:merged(grip)};
}
function materials(texture){
 let m=materialCache.get(texture);if(m)return m;
 const std=(color,roughness=.83)=>new THREE.MeshStandardMaterial({color,roughness,metalness:0});
 m={paper:palettes.map(color=>new THREE.MeshStandardMaterial({color,map:texture,roughness:.78,metalness:0,side:THREE.DoubleSide,vertexColors:true})),bamboo:std('#ba935f'),thread:std('#8b6740'),wood:std('#644329'),shaft:std('#a58250'),grip:std('#69482d')};
 materialCache.set(texture,m);return m;
}
export function makeOilPaperUmbrella(paperTexture,variant=0){
 const p=new THREE.Group(),canopy=new THREE.Group();p.add(canopy);canopy.position.y=.72;
 shape??=makeShape();const m=materials(paperTexture),v=((variant%palettes.length)+palettes.length)%palettes.length;
 const add=(parent,key,mat)=>{const mesh=new THREE.Mesh(shape[key],mat);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);};
 add(canopy,'paper',m.paper[v]);add(canopy,'bamboo',m.bamboo);add(canopy,'thread',m.thread);add(canopy,'wood',m.wood);
 add(p,'shaft',m.shaft);add(p,'grip',m.grip);
 p.userData.canopy=canopy;p.userData.bambooRibs=RIBS;p.userData.paperColor=palettes[v];return p;
}
export function openOilPaperUmbrella(p,amount){
 const a=Math.max(0,Math.min(1,amount)),u=a*a*(3-2*a),c=p.userData.canopy;
 c.scale.set(.10+.90*u,.92+.08*u,.10+.90*u);c.position.y=.72;
}
