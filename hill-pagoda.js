import * as THREE from 'three';

// Tiger-Hill-inspired masonry pagoda, not a timber gallery tower.
// Dimensions are in the original tower's local units (scale 2,2.5,2).
// Preserve the -X entrance plane, door sill and the established access route.
export const HILL_PAGODA_FLOORS=Object.freeze([
 {r:2.73,h:2.16},{r:2.57,h:2.04},{r:2.38,h:1.93},{r:2.17,h:1.80},
 {r:1.95,h:1.66},{r:1.73,h:1.53},{r:1.49,h:1.38}
]);
const PI=Math.PI,TAU=PI*2,APOTHEM=Math.cos(PI/8);
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function part(root,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
 const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);root.add(o);return o;
}
function block(root,m,w,h,d,x,y,z){
 return part(root,new THREE.BoxGeometry(w,h,d),m,x,y,z);
}
function octagon(root,m,rTop,rBottom,h,y){
 return part(root,new THREE.CylinderGeometry(rTop,rBottom,h,8,1,false),m,0,y,0,0,PI/8);
}
// Semicircular doorway, framed with dressed brick. Width is the span of
// the whole semicircle; the sill is retained as a true horizontal surface.
function arch(p,x0,y0,w,h){
 const a=w*.5,y1=y0+h-a;
 p.moveTo(x0-a,y0);p.lineTo(x0+a,y0);p.lineTo(x0+a,y1);
 p.absarc(x0,y1,a,0,PI,false);p.lineTo(x0-a,y0);p.closePath();return p;
}
function slit(x,y,w,h){
 const a=new THREE.Path();a.moveTo(x-w/2,y);a.lineTo(x+w/2,y);a.lineTo(x+w/2,y+h);a.lineTo(x-w/2,y+h);a.closePath();return a;
}
function archFrame(root,m,x,y,w,h,t,z=.015){
 const a=w*.5,cy=y+h-a;
 // Individual voussoir wedges, dark tiny mortar joints visible without
 // conspicuous geometry. Columns/jambs terminate correctly at the spring.
 for(let k=0;k<9;k++){
  const a0=PI*k/9+.012,a1=PI*(k+1)/9-.012,s=new THREE.Shape();
  s.moveTo(x+a*Math.cos(a0),cy+a*Math.sin(a0));s.lineTo(x+(a+t)*Math.cos(a0),cy+(a+t)*Math.sin(a0));
  s.absarc(x,cy,a+t,a0,a1,false);s.lineTo(x+a*Math.cos(a1),cy+a*Math.sin(a1));
  s.absarc(x,cy,a,a1,a0,true);s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:.035,bevelEnabled:false,curveSegments:3});
  part(root,g,m,0,0,z);
 }
 for(const sign of [-1,1])block(root,m,t,h-a,.055,x+sign*(a+t*.5),y+(h-a)*.5,z+.011);
}
export function createHillPagoda(tower,{pale,brick,darkBrick,threshold,shadow,crown},entry){
 const floors=HILL_PAGODA_FLOORS,first=entry?.firstFloor??.65,sill=entry?.doorSill??.22;
 let y=first,entrance=null;
 // Slender silhouette with low rings of corbelled masonry in place
 // of wide, dramatically upturned Chinese wooden roofs.
 for(let i=0;i<floors.length;i++){
  const {r,h}=floors[i],w=2*r*Math.sin(PI/8),ap=r*APOTHEM,openingW=r*.29,openingH=h*(i===0?.68:.52);
  const bottom=i===0?sill:.25,slitW=w*.095,slitH=h*.33;
  octagon(tower,threshold,r+.075,r+.10,.075,y+.0375);
  octagon(tower,brick,r+.015,r+.075,.065,y+.108);
  for(let j=0;j<8;j++){
   const a=j*TAU/8,face=new THREE.Group();face.position.set(Math.sin(a)*ap,y,Math.cos(a)*ap);face.rotation.y=a;tower.add(face);
   const shape=new THREE.Shape();shape.moveTo(-w*.5,0);shape.lineTo(w*.5,0);shape.lineTo(w*.5,h);shape.lineTo(-w*.5,h);shape.closePath();
   shape.holes.push(arch(new THREE.Path(),0,bottom,openingW,openingH));
   // Three typical bays: the arched portal, and narrow vertical
   // rectangular blind/vent windows either side. No modern glass.
   const slitY=bottom+h*.08,slitX=w*.33;
   for(const sign of [-1,1])shape.holes.push(slit(sign*slitX,slitY,slitW,slitH));
   const wallG=new THREE.ExtrudeGeometry(shape,{depth:.16,bevelEnabled:false,curveSegments:12});wallG.translate(0,0,-.16);
   part(face,wallG,pale);
   // Deep recess: at the river entrance the dark backing sits well
   // behind the genuine wall opening, preserving the top stair.
   const entryFace=i===0&&j===6,backZ=entryFace?-.42:-.20,archShape=arch(new THREE.Shape(),0,bottom,openingW,openingH);
   part(face,new THREE.ShapeGeometry(archShape,12),shadow,0,0,backZ);
   for(const sign of [-1,1]){
    const x=sign*slitX;
    block(face,shadow,slitW,slitH,.02,x,slitY+slitH*.5,-.18);
    // Slim stone rebates and lintels.
    block(face,brick,slitW+.07,.065,.045,x,slitY+slitH+.024,.022);
    block(face,brick,slitW+.065,.045,.047,x,slitY-.025,.022);
   }
   archFrame(face,brick,0,bottom,openingW,openingH,.045+i*.001,.009);
   block(face,threshold,openingW+.08,.055,.14,0,bottom-.028,-.015);
   // Frieze, pilaster bases and bracket courses suggest the brick
   // dougong imitation in the surviving tower. Compact, not open.
   block(face,darkBrick,w*.98,.09,.08,0,h-.17,.028);
   for(let k=0;k<3;k++){
    const x=w*(k-1)*.29;
    block(face,darkBrick,w*.12,.17,.14,x,h-.095,.068);
    block(face,brick,w*.17,.055,.20,x,h-.014,.088);
   }
   if(entryFace)entrance={x:-ap,y:y+bottom,z:0,width:openingW,height:openingH,backZ};
   // Octagon corner, shallow attached masonry column and square
   // imposts. The cylinder is mostly within the two adjoining faces.
   const c=a+PI/8,cr=r*.998;
   part(tower,new THREE.CylinderGeometry(.055,.07,h-.12,8),brick,Math.sin(c)*cr,y+h*.51,Math.cos(c)*cr);
   block(face,darkBrick,.12,.09,.09,w*.45,.19,.048);
   block(face,brick,.13,.095,.10,w*.45,h-.23,.055);
  }
  // Corbelled compact eave, layered weathered horizontal brick/stone
  // courses. Lower storeys have a slightly more generous cornice.
  const spread=.29-i*.015,ry=y+h;
  octagon(tower,darkBrick,r+.035,r+.015,.065,ry+.027);
  octagon(tower,brick,r+spread*.55,r+.035,.085,ry+.100);
  octagon(tower,darkBrick,r+spread,r+spread*.55,.075,ry+.180);
  octagon(tower,brick,r+spread+.018,r+spread,.061,ry+.245);
  octagon(tower,threshold,r+spread-.035,r+spread+.02,.045,ry+.297);
  y+=h+.32;
 }
 // Truncated masonry crown, like the surviving silhouette of Yunyan
 // Temple rather than a shiny tall finial or sweeping timber roof.
 const r=floors.at(-1).r;
 octagon(tower,brick,r*.79,r*.96,.25,y+.125);
 octagon(tower,darkBrick,r*.61,r*.82,.17,y+.335);
 octagon(tower,brick,r*.31,r*.64,.35,y+.57);
 octagon(tower,threshold,r*.21,r*.37,.12,y+.795);
 part(tower,new THREE.SphereGeometry(.20,10,6,0,TAU,0,PI/2),crown,0,y+.855,0);
 tower.userData.hillPagoda={levels:7,facets:8,entrance,height:y+1.055,material:'weathered brick and lime masonry'};
 return tower.userData.hillPagoda;
}
