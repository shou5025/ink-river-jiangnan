import {woodyBranchCurve} from './woody-branch.js?v=9930';
import * as THREE from 'three';
// Three flowering stages. Upright, overlapping magnolia tepals have a
// cupped cross-section and a gradual rose-to-ivory colour gradient.
export function makeMagnoliaBloom(stage=0){
 const opening=stage===true?.34:stage===false?1:[1,.68,.28][stage]??1;
 const P=[],C=[],I=[],rows=5,cols=2,N=9,base=new THREE.Color('#a3396e'),middle=new THREE.Color('#e394af'),lip=new THREE.Color('#fff1ef');
 for(let k=0;k<N;k++){
  const a=k*2*Math.PI/N+(k>=6?.24:0),layer=k>=6?.76:1,spread=k>=6?.49:1,angle=a+.08*Math.sin(k*2);
  const n=P.length/3;
  for(let j=0;j<=rows;j++){const t=j/rows,rr=(.009+.043*Math.sin(t*Math.PI*.85)+(.035+opening*.075)*t*t)*layer*spread*opening+.008*(1-opening)*t,y=(.006+.155*t-.028*opening*t*t*t)*layer*(1.15-.15*opening),w=(.003+.044*Math.pow(Math.sin(Math.PI*t),.72))*layer*(.59+.41*opening);
   for(let i=0;i<=cols;i++){const f=(i/cols-.5)*2,r=rr-.018*f*f*Math.sin(t*Math.PI),yy=y-.012*f*f*Math.sin(t*Math.PI);P.push(Math.cos(angle)*r-Math.sin(angle)*w*f,yy,Math.sin(angle)*r+Math.cos(angle)*w*f);
    const c=base.clone().lerp(middle,Math.min(1,t*1.65)).lerp(lip,Math.pow(t,1.9)*.94);if(k>=6)c.lerp(lip,.28);c.multiplyScalar(.96+.04*Math.cos(f*Math.PI));C.push(c.r,c.g,c.b);}
   if(j<rows)for(let i=0;i<cols;i++){const v=n+j*(cols+1)+i,b=v+cols+1;I.push(v,b,v+1,b,b+1,v+1);}
  }
 }
 // Short ochre bracts immediately below the flower, like a real bud scale.
 for(let k=0;k<3;k++){const a=k*2*Math.PI/3,n=P.length/3,col=new THREE.Color('#885d3e');for(const [r,y,f] of [[.006,-.008,0],[.016,.008,-.008],[.017,.027,0],[.016,.008,.008]]){P.push(Math.cos(a)*r-Math.sin(a)*f,y,Math.sin(a)*r+Math.cos(a)*f);C.push(col.r,col.g,col.b);}I.push(n,n+1,n+2,n,n+2,n+3);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;
}
const V=(x,y,z)=>new THREE.Vector3(x,y,z),TAU=2*Math.PI;
// Seven habits: upright, broad, leaning, forked, vase, slender and
// old asymmetric. Main limbs branch repeatedly into short crooked twigs.
export const MAGNOLIA_FORMS=[
 {height:8.8,width:.83,lean:.42,limbs:8,leaders:1},
 {height:8.3,width:1.25,lean:.38,limbs:9,leaders:1},
 {height:9.7,width:1.06,lean:1.7,limbs:8,leaders:1},
 {height:9.2,width:1.02,lean:.92,limbs:9,leaders:2},
 {height:7.5,width:1.25,lean:.66,limbs:8,leaders:3},
 {height:10.5,width:.74,lean:.35,limbs:8,leaders:1},
 {height:8.1,width:1.43,lean:1.8,limbs:9,leaders:2}
];
export function makeMagnoliaTree({seed=337,form=0,age=1,side=1,barkMat,bloomMat,blooms}){
 let state=seed>>>0;const r=()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296},rr=(a,b)=>a+(b-a)*r(),shape=MAGNOLIA_FORMS[form%7],p=new THREE.Group(),height=shape.height*age*rr(.93,1.09),turn=r()*TAU,baseR=height*(shape.leaders>1?.035:.037);
 const perches=[],ends=[];let flowers=0,descending=0,twigCount=0,leafCount=0;
 function branch(points,r0,r1){
  const curve=woodyBranchCurve(points,r0>.13?.13:.085),radial=r0>.13?9:r0>.035?6:r0>.018?5:3,segments=points.length===2?1:r0>.13?Math.max(26,curve.woodySegments):r0>.035?Math.max(16,curve.woodySegments):r0>.018?10:6;
  const g=new THREE.TubeGeometry(curve,segments,1,radial,false),a=g.attributes.position,uv=g.attributes.uv,len=curve.getLength();
  for(let i=0;i<a.count;i++){let t=Math.floor(i/(radial+1))/segments,q=(i%(radial+1))/radial,c=curve.getPointAt(t),rad=(r1+(r0-r1)*Math.pow(1-t,.90))*(1+.08*Math.sin(q*TAU*3+t*8.3)+.045*Math.cos(q*TAU*5-t*3.7));let v=V(a.getX(i),a.getY(i),a.getZ(i)).sub(c).multiplyScalar(rad).add(c);a.setXYZ(i,v.x,v.y,v.z);uv.setXY(i,t*len/1.4,q*Math.max(.22,TAU*r0/1.2));}
  g.computeVertexNormals();p.add(new THREE.Mesh(g,barkMat));return curve;
 }
 const lean=shape.lean*age,dir=turn,dx=Math.cos(dir),dz=Math.sin(dir),H=height*.78;
 const trunk=[V(0,-.06,0),V(dx*lean*.16,H*.18,dz*lean*.16),V(dx*lean*.46+rr(-.28,.28),H*.38,dz*lean*.42+rr(-.25,.25)),V(dx*lean*.80,H*.61,dz*lean*.72),V(dx*lean*.72+rr(-.15,.15),H*.84,dz*lean*.93),V(dx*lean,H,dz*lean)];
 const main=branch(trunk,baseR,.023);
 for(let k=0;k<4;k++){const a=turn+k*2.4,R=baseR*rr(1.9,3.2);branch([V(0,.23,0),V(Math.cos(a)*R*.65,.09,Math.sin(a)*R*.65),V(Math.cos(a)*R,-.07,Math.sin(a)*R)],baseR*.32,.012);}
 // Real secondary trunks rise from low, irregular forks instead of
 // repeating a single central pole. Old trees have eccentric sweeping crowns.
 const leaders=[main];
 for(let j=1;j<shape.leaders;j++){
  const a=turn+j*2.25,root=main.getPoint(.15+j*.09),len=height*rr(.56,.73),reach=height*rr(.19,.32),d=V(Math.cos(a),0,Math.sin(a));
  const q=root.clone().addScaledVector(d,reach);
  q.y+=len;
  leaders.push(branch([root,root.clone().addScaledVector(d,reach*.19).add(V(0,len*.18,0)),root.clone().addScaledVector(d,reach*.74).add(V(rr(-.18,.18),len*.48,rr(-.20,.20))),q.clone().addScaledVector(d,.18).add(V(0,-len*.20,0)),q],baseR*rr(.52,.68),.017));
 }
 const leafGeo=(()=>{
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,-.041,.073,.024,0,.081,.045,.042,.074,.021,0,.176,.073],3));
  const colors=['#63734b','#71974f','#a7bb71','#71974f','#759c55'].map(c=>new THREE.Color(c));g.setAttribute('color',new THREE.Float32BufferAttribute(colors.flatMap(c=>[c.r,c.g,c.b]),3));g.setIndex([0,1,2,0,2,3,1,4,2,2,4,3]);g.computeVertexNormals();return g;
 })();
 function blossom(q,angle,stage){
  const flower=new THREE.Mesh(blooms[stage],bloomMat),sz=rr(1.05,1.65);flower.position.copy(q);flower.scale.set(sz*rr(.91,1.07),sz,sz);
  // Upright flowers are independent of the angle of the support twig.
  flower.rotation.set(rr(-.20,.20),angle+rr(-.9,.9),rr(-.22,.22));p.add(flower);flowers++;ends.push(q);
 }
 function youngLeaf(q,a){
  const leaf=new THREE.Mesh(leafGeo,bloomMat);leaf.position.copy(q);leaf.rotation.set(rr(.25,.85),a,rr(-.7,.7));leaf.scale.setScalar(rr(.7,1.25));p.add(leaf);leafCount++;
 }
 for(let i=0;i<shape.limbs+3;i++){
  const count=shape.limbs+3,leader=leaders[i%leaders.length],f=.19+.68*(i/(count-1))+rr(-.037,.04),
   a=turn+i*2.399963+rr(-.38,.38),root=leader.getPoint(f),env=Math.sin(Math.PI*(.19+f*.67)),
   span=height*(.22+.23*env)*shape.width*rr(.82,1.17),rise=height*rr(.05,.25),d=V(Math.cos(a),0,Math.sin(a)),
   old=i%3===0 || (form===6&&i%2===0),drop=old?height*rr(.09,.19):height*rr(-.035,.06);
  const lateral=V(-Math.sin(a),0,Math.cos(a)),zig=(i%2?1:-1),turn0=span*rr(.055,.145)*zig;
  const shoulder=root.clone().addScaledVector(d,span*.22).addScaledVector(lateral,-turn0*.24).add(V(0,rise*.70+.12,0)),
   elbow=root.clone().addScaledVector(d,span*.48).addScaledVector(lateral,turn0).add(V(0,rise*.86,0)),
   sweep=root.clone().addScaledVector(d,span*.73).addScaledVector(lateral,-turn0*.63).add(V(0,rise*.92-drop*.36+rr(-.14,.18),0)),
   end=root.clone().addScaledVector(d,span).addScaledVector(lateral,-turn0*.25).add(V(0,rise-drop,0));
  // Distinct woody angular growth segments instead of long bowed arcs.
  // Secondary branches emerge at these knots and flowers remain upright.
  const limb=branch([root,shoulder,elbow,sweep,end],baseR*(old?.45:.36-.13*f),.011);
  if(old)descending++;
  perches.push(limb.getPoint(.57));
  for(let j=0;j<6;j++){
   const u=.20+j*.15+rr(-.017,.017),b=a+(j%2?1:-1)*rr(.52,1.33),start=limb.getPoint(u),
    rad=height*rr(.075,.15)*shape.width,dir=V(Math.cos(b),0,Math.sin(b)),hang=(j+i)%3===0,
    lift=height*rr(.035,.10),top=start.clone().addScaledVector(dir,rad).add(V(0,hang?-lift*.76:lift,0));
   const mid=start.clone().addScaledVector(dir,rad*.46).add(V(-Math.sin(b)*rad*.16,hang?lift*.20:lift*.69,Math.cos(b)*rad*.16));
   const fork=branch([start,mid,top.clone().lerp(mid,.34).add(V(Math.sin(b)*rad*.12,hang?-lift*.20:.05,-Math.cos(b)*rad*.12)),top],baseR*rr(.085,.13),.0047);
   if(hang)descending++;
   for(let k=0;k<4;k++){
    const base=fork.getPoint(.19+k*.255),ang=b+(k%2?1:-1)*rr(.48,1.28),l=rr(.22,.56)*age,down=(hang||k===2)&&r()<.70,
     tip=base.clone().add(V(Math.cos(ang)*l,down?-rr(.07,.30)*age:rr(.11,.38)*age,Math.sin(ang)*l));
    const crook=base.clone().lerp(tip,.54).add(V(rr(-.08,.08),down?.075:rr(-.08,.10),rr(-.08,.08)));
    branch([base,crook,tip],rr(.007,.012),.0022);twigCount++;
    // A short rising flower-bearing shoot from the drooping wood.
    const ped=tip.clone().add(V(rr(-.055,.055),rr(.065,.13),rr(-.055,.055)));
    branch([tip,ped],.0045,.0026);blossom(ped,ang,r()<.14?2:r()<.26?1:0);
    if(down)descending++;
    if(r()<.105)youngLeaf(crook,ang);
    // Some terminal twigs fork again, creating airy but flower-rich sprays.
    if(k%2===0&&j>0&&r()<.58){const a2=ang+rr(.45,1.1),q=crook.clone().add(V(Math.cos(a2)*l*.63,rr(.09,.22),Math.sin(a2)*l*.63));branch([crook,crook.clone().lerp(q,.5).add(V(0,-.028,0)),q],.0055,.0017);blossom(q,a2,r()<.25?1:0);twigCount++;}
   }
   if(r()<.85)blossom(top,b,r()<.17?2:0);
  }
 }
 // Crown top itself terminates in smaller flowering shoots.
 for(let i=0;i<5;i++){const a=turn+i*2.4,start=main.getPoint(.88+i*.024),q=start.clone().add(V(Math.cos(a)*height*.07,height*rr(.065,.15),Math.sin(a)*height*.07));branch([start,start.clone().lerp(q,.5).add(V(.08,.04,-.09)),q],.018,.003);blossom(q,a,r()<.25?2:0);}
 p.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(p,true);
 p.userData={form,flowers,descending,twigCount,leafCount,angularWood:true,height:b.max.y,span:Math.max(b.max.x-b.min.x,b.max.z-b.min.z)};
 return {p,perches,ends};
}
