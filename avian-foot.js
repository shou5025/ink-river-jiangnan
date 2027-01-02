import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),cylinder=new THREE.CylinderGeometry(.79,1,1,8),clawGeo=new THREE.CylinderGeometry(.16,1,1,7),padGeo=new THREE.SphereGeometry(1,10,7);
const talon=new THREE.MeshStandardMaterial({color:'#4e4a3d',roughness:.69});
function piece(p,g,m){const o=new THREE.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;}
function link(o,a,b,r){const d=b.clone().sub(a);o.position.copy(a).lerp(b,.5);o.scale.set(r,Math.max(.0001,d.length()),r);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());}
// Separate toes, articulating joints and darker downturned toenails.
export function makeAvianFoot(p,material,kind='crane'){
 const group=new THREE.Group();p.add(group);const pad=piece(group,padGeo,material),digits=[];pad.scale.set(.012,.008,.015);
 for(let i=0;i<4;i++)digits.push({segments:[piece(group,cylinder,material),piece(group,cylinder,material),piece(group,cylinder,material)],nail:[piece(group,clawGeo,talon),piece(group,clawGeo,talon)]});return {group,pad,digits,kind};
}
export function poseAvianFoot(f,ankle,air,side){f.group.position.copy(ankle);f.group.rotation.y=Math.PI*air+side*.07*(1-air);const L=f.kind==='egret'?.075:.092,curl=f.kind==='crane'?.42:1;
 for(let i=0;i<4;i++){
  const angle=(i===3?Math.PI+side*.23:(i-1)*.70+side*.045)*(1-air*.68),length=(i===3?L*.66:i===1?L:L*.86)*(1-air*.11),dx=Math.sin(angle),dz=Math.cos(angle),spread=i===3?.003:(i-1)*.005;
  // When flying, the feet trail behind and the toes curl; on landing they
  // spread before contact, with separate ends and a rear balancing digit.
  const a=V(spread,0,0),b=V(spread+dx*length*.34,-.002-air*.010*curl,dz*length*.34),c=V(spread+dx*length*.69,-.004-air*.025*curl,dz*length*.69),d=V(spread+dx*length*.90,-.007-air*.034*curl,dz*length*.90),end=V(spread+dx*(length+.010),-.012-air*.044*curl,dz*(length+.010));
  const q=f.digits[i],radius=i===1?.0063:.0055;link(q.segments[0],a,b,radius);link(q.segments[1],b,c,radius*.79);link(q.segments[2],c,d,radius*.60);const n=d.clone().lerp(end,.56);n.y+=.0015;link(q.nail[0],d,n,radius*.52);link(q.nail[1],n,end,radius*.32);
 }
}

// Wading differs from flying: the foot still faces forward. Curl the digits
// under the foot early in swing, then unfold them before the pad touches.
export function poseWadingFoot(f,ankle,side,curl=0,pitch=0){
 f.group.position.copy(ankle);f.group.rotation.set(pitch,side*.07,0);
 const L=.092;
 for(let i=0;i<4;i++){
  const rear=i===3,angle=rear?Math.PI+side*.23:((i-1)*.70+side*.045)*(1-curl*.77),length=rear?L*.66:i===1?L:L*.86,dx=Math.sin(angle),dz=Math.cos(angle),spread=rear?.003:(i-1)*.005*(1-curl*.75);
  const pts=[V(spread,0,0)];let pos=pts[0].clone();
  for(let k=0;k<4;k++){const size=length*[.34,.35,.21,.10][k]+(k===3?.010:0),flex=(rear?-.18:1)*(k+1)*.49*curl;pos=pos.clone().add(V(dx*size*Math.cos(flex),-size*Math.sin(flex)-.0025,dz*size*Math.cos(flex)));pts.push(pos);}
  const q=f.digits[i],r=i===1?.0063:.0055;for(let k=0;k<3;k++)link(q.segments[k],pts[k],pts[k+1],r*[1,.79,.60][k]);const n=pts[3].clone().lerp(pts[4],.56);n.y+=.0015;link(q.nail[0],pts[3],n,r*.52);link(q.nail[1],n,pts[4],r*.32);
 }
}
