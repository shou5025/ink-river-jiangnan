import * as THREE from 'three';
export const CITY_GATE_S=1964;
export const CITY_GATE_NAME='煙雨江城';
// An actual river-wide vaulted opening. Exactly the wet channel width
// at the central section of the gate, with its original 4.75 m crown.
export function watergateProfile(halfWidth){return {inner:halfWidth,spring:2.0,rise:2.75,depth:4.85,top:10.15,bottom:-1.15};}
export function watergateCeiling(p,x){return Math.abs(x)<=p.inner?p.spring+p.rise*Math.sqrt(Math.max(0,1-(x/p.inner)**2)):p.bottom;}
export function watergateLimit(p,h){if(h<=p.spring)return p.inner;return p.inner*Math.sqrt(Math.max(0,1-((h-p.spring)/p.rise)**2));}
// Gently funnel both player and NPC hulls toward the same opening as
// the stone mesh. Full clearance applies before the bow reaches the vault.
export function watergateSafeOffset(distance,offset,centerDelta,p,sideMargin=1.65){
 const d=Math.abs(distance),u=Math.max(0,Math.min(1,(d-6.5)/24)),blend=1-u*u*(3-2*u);
 const limit=Math.max(.8,watergateLimit(p,2.75)-sideMargin);
 const corrected=Math.max(centerDelta-limit,Math.min(centerDelta+limit,offset));
 return offset+(corrected-offset)*blend;
}
function masonryUV(g){const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(Math.abs(n.getZ(i))>.9)uv.setXY(i,x*.49,y*.53);else if(Math.abs(n.getY(i))>.7)uv.setXY(i,x*.49,z*.53);else uv.setXY(i,z*.49,y*.53);}uv.needsUpdate=true;return g;}
function extrude(shape,depth){return masonryUV(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:48}));}
export function makeWatergateWall(p,outer,crest){
 const shape=new THREE.Shape();shape.moveTo(-outer,p.bottom);shape.lineTo(-outer,crest(-outer));
 for(let i=1;i<=Math.ceil(outer*4);i++){const x=-outer+2*outer*i/Math.ceil(outer*4);shape.lineTo(x,crest(x));}
 shape.lineTo(outer,p.bottom);shape.lineTo(p.inner,p.bottom);shape.lineTo(p.inner,p.spring);
 for(let j=1;j<=80;j++){const a=Math.PI*j/80;shape.lineTo(p.inner*Math.cos(a),p.spring+p.rise*Math.sin(a));}
 shape.lineTo(-p.inner,p.bottom);shape.closePath();
 const g=extrude(shape,p.depth);g.translate(0,0,-p.depth/2);return g;
}
// Stone voussoirs at the two mouths of the barrel vault. Inset mortar gaps
// are backed by the monolithic wall, not gaps through the wall.
export function makeWatergateFacing(p){
 const out=[];const count=29,trim=.51;
 for(let j=0;j<count;j++){const a=(j+.025)*Math.PI/count,b=(j+.975)*Math.PI/count,shape=new THREE.Shape();
  const point=(angle,pad)=>[(p.inner+pad)*Math.cos(angle),p.spring+(p.rise+pad)*Math.sin(angle)];shape.moveTo(...point(a,0));shape.lineTo(...point(a,trim));
  for(let k=1;k<=4;k++)shape.lineTo(...point(a+(b-a)*k/4,trim));shape.lineTo(...point(b,0));for(let k=3;k>=0;k--)shape.lineTo(...point(a+(b-a)*k/4,0));shape.closePath();out.push(extrude(shape,.18));
 }
 return out;
}
