import * as THREE from 'three';
export const CITY_GATE_S=1964;
export const CITY_GATE_NAME='煙雨江城';
// A local city watergate rather than a broad low bridge: narrower
// vertical jambs lead into a near-semicircular stone barrel vault.
// The river itself retains its original width before and after the gate.
export function watergateProfile(halfWidth){const inner=halfWidth*.84;return {inner,spring:2.20,rise:inner*.86,depth:4.85,top:10.15,bottom:-1.15};}
export function watergateCeiling(p,x){return Math.abs(x)<=p.inner?p.spring+p.rise*Math.sqrt(Math.max(0,1-(x/p.inner)**2)):p.bottom;}
export function watergateLimit(p,h){if(h<=p.spring)return p.inner;return p.inner*Math.sqrt(Math.max(0,1-((h-p.spring)/p.rise)**2));}
// Gently funnel both player and NPC hulls toward the same opening as
// the stone mesh. Full clearance applies before the bow reaches the vault.
export function watergateSafeOffset(distance,offset,centerDelta,p,sideMargin=1.65){
 const d=Math.abs(distance),u=Math.max(0,Math.min(1,(d-6.5)/24)),blend=1-u*u*(3-2*u);
 // The narrow stone throat needs space for the side-sculling oar as
 // well as the hull. Apply only inside this existing gate approach.
 const limit=Math.max(.8,watergateLimit(p,2.75)-Math.max(sideMargin,2.80));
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
// Remove only the original shore triangles lying within the gate's
// solid foundation span. Intersecting faces are clipped at the actual
// gate planes, retaining their stone UV, color and normal attributes.
export function clipGateShoreGeometry(g,local,halfDepth,inner,soil=false){
 if(!g?.attributes.position)return null;
 if(!g.boundingBox)g.computeBoundingBox();
 const b=g.boundingBox.clone().applyMatrix4(local);
 if(b.min.z>=halfDepth||b.max.z<=-halfDepth||b.min.x>inner+3.3||b.max.x< -inner-3.3)return null;
 const attrs=['position','normal','uv','color'].filter(k=>g.attributes[k]),p=g.attributes.position,ix=g.index,count=ix?ix.count:p.count,P=new THREE.Vector3(),out=Object.fromEntries(attrs.map(k=>[k,[]]));
 let changed=false;
 const vertex=i=>({z:P.fromBufferAttribute(p,i).applyMatrix4(local).z,x:P.x,data:attrs.map(k=>{const a=g.attributes[k];return Array.from({length:a.itemSize},(_,j)=>a.array[i*a.itemSize+j]);})});
 const append=v=>{for(let k=0;k<attrs.length;k++)out[attrs[k]].push(...v.data[k]);};
 function clip(poly,axis,plane,sign){
  if(!poly.length)return [];const result=[];let prev=poly[poly.length-1];
  for(const cur of poly){
   const a=sign*(prev[axis]-plane)>=0,b=sign*(cur[axis]-plane)>=0;
   if(a!==b){const t=(plane-prev[axis])/(cur[axis]-prev[axis]);result.push({z:prev.z+(cur.z-prev.z)*t,x:prev.x+(cur.x-prev.x)*t,data:prev.data.map((v,i)=>v.map((n,j)=>n+(cur.data[i][j]-n)*t))});}
   if(b)result.push(cur);prev=cur;
  }return result;
 }
 function emit(poly){for(let j=1;j+1<poly.length;j++){append(poly[0]);append(poly[j]);append(poly[j+1]);}}
 for(let i=0;i<count;i+=3){
  const tri=[vertex(ix?ix.getX(i):i),vertex(ix?ix.getX(i+1):i+1),vertex(ix?ix.getX(i+2):i+2)];
  const near=tri.some(v=>Math.abs(v.x)<=inner+2.8&&Math.abs(v.x)>=Math.max(0,inner-2.7));
  if(!near||tri.every(v=>v.z>=halfDepth)||tri.every(v=>v.z<=-halfDepth)||tri.every(v=>Math.abs(v.x)<=inner)){emit(tri);continue;}
  // The water-side part of the original shore is not inside solid masonry:
  // retain it even inside the gate's longitudinal span. Clipping the
  // whole span used to expose the sky at the curved quay joint.
  changed=true;emit(clip(tri,'z',-halfDepth,-1));emit(clip(tri,'z',halfDepth,1));
  const inside=clip(clip(tri,'z',-halfDepth,1),'z',halfDepth,-1);
  emit(clip(clip(inside,'x',-inner,1),'x',inner,-1));
 }
 if(!changed)return null;
 const geo=new THREE.BufferGeometry();for(const k of attrs)geo.setAttribute(k,new THREE.Float32BufferAttribute(out[k],g.attributes[k].itemSize));
 if(!geo.attributes.normal)geo.computeVertexNormals();geo.computeBoundingSphere();return geo;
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

// Gate hall roof: a lower broad hipped canopy and an upper hip-and-gable
// (歇山頂) roof. The latter has real triangular timber gables above its
// lower hipped skirts. The concave roof pitch, lifted eaves and curled
// ridge terminals are one coherent profile, not stacked flat pyramids.
export function makeGateHallRoof({y,w,d,rise,upper=false,lift=upper?.66:.72}){
 const hx=w/2,hz=d/2,ridge=hx*(upper?.70:.59),hipLine=upper?.32:0;
 const V=(x,Y,z)=>new THREE.Vector3(x,Y,z),pow=Math.pow;
 function height(x,z,hip=false){
  const a=Math.abs(x)/hx,b=Math.abs(z)/hz;
  const qx=Math.abs(x)<=ridge&&!hip?0:hipLine+(1-hipLine)*Math.max(0,(Math.abs(x)-ridge)/(hx-ridge));
  const q=Math.min(1,Math.max(b,qx));
  const corner=lift*pow(a,5.2)*pow(b,4.2);
  const edgeWave=.055*pow(Math.max(a,b),7)*(pow(a,4)+pow(b,4));
  const ridgeCurl=upper?.11*pow(Math.min(1,Math.abs(x)/ridge),7)*pow(1-q,5):0;
  return y+rise*(1-pow(q,.61))+corner+edgeWave+ridgeCurl;
 }
 const mainPoint=(x,z)=>V(x,height(x,z,false),z);
 const hipPoint=(x,z)=>V(x,height(x,z,true),z);
 const point=(x,z)=>Math.abs(x)<=ridge?mainPoint(x,z):hipPoint(x,z);
 const surfaces=[],gables=[],lines=[],C=36,R=22;
 function sheet(x0,x1,fn,N){
  const P=[],UV=[],I=[];
  for(let i=0;i<=N;i++)for(let j=0;j<=R;j++){const x=x0+(x1-x0)*i/N,z=-hz+2*hz*j/R,q=fn(x,z);P.push(...q.toArray());UV.push(x/w+.5,z/d+.5);if(i<N&&j<R){const a=i*(R+1)+j,b=a+R+1;I.push(a,a+1,b,b,a+1,b+1);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();return g;
 }
 if(upper){
  surfaces.push(sheet(-ridge,ridge,mainPoint,28),sheet(-hx,-ridge,hipPoint,9),sheet(ridge,hx,hipPoint,9));
  for(const sign of [-1,1]){
   // Hip-gable panel terminates precisely at the lower roof surface
   // and reaches the main pitched roof on both diagonal sides.
   const P=[],UV=[],I=[],N=15,edge=[];
   for(let j=0;j<=N;j++){
    const z=-hz*hipLine+2*hz*hipLine*j/N,lo=hipPoint(sign*ridge,z),hi=mainPoint(sign*ridge,z);
    P.push(...lo.toArray(),...hi.toArray());UV.push(j/N,0,j/N,1);edge.push(hi.clone().add(V(0,.035,0)));
    if(j<N){const a=j*2;I.push(a,a+1,a+2,a+1,a+3,a+2);}
   }
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();gables.push(g);
   lines.push({pts:edge,r:.052,kind:'gable'});
  }
 }else surfaces.push(sheet(-hx,hx,point,C));
 // Fascia/contact sampling is continuous except for the vertical timber
 // hip-gables, which are already separately closed by the panels above.
 const P=[];
 for(let i=0;i<=C;i++)for(let j=0;j<=R;j++)P.push(...point(-hx+w*i/C,-hz+d*j/R).toArray());
 const crest=Array.from({length:15},(_,i)=>mainPoint(-ridge+2*ridge*i/14,0).add(V(0,.077,0)));lines.push({pts:crest,r:.105,kind:'ridge'});
 for(const sign of [-1,1]){
  for(const sz of [-1,1]){
   const hip=Array.from({length:13},(_,i)=>{const t=i/12,z=sz*hz*(hipLine+(1-hipLine)*t);return hipPoint(sign*(ridge+(hx-ridge)*t),z).add(V(0,.045,0));});lines.push({pts:hip,r:.063,kind:'hip'});
  }
  if(upper){const a=mainPoint(sign*ridge,0);lines.push({pts:[a.clone().add(V(-sign*.14,.07,0)),a.clone().add(V(sign*.02,.12,0)),a.clone().add(V(sign*.18,.25,0)),a.clone().add(V(sign*.20,.38,0)),a.clone().add(V(sign*.13,.46,0))],r:.055,kind:'ridgeTerminal'});}
 }
 // A dark blue-gray ceramic bead follows the real curved eave perimeter.
 for(const sign of [-1,1]){
  lines.push({pts:Array.from({length:33},(_,i)=>point(-hx+w*i/32,sign*hz).add(V(0,.038,0))),r:.064,kind:'eave'});
  lines.push({pts:Array.from({length:17},(_,i)=>point(sign*hx,-hz+d*i/16).add(V(0,.038,0))),r:.058,kind:'eave'});
 }
 return {surfaces,gables,lines,P,C,R,ridge,stats:{upper,cornerLift:height(hx,hz)-height(0,hz),ridgeHeight:height(0,0),eaveHeight:height(0,hz),width:w,depth:d}};
}
