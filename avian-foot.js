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
