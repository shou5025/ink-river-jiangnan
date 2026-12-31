import {woodyBranchCurve} from './woody-branch.js?v=9930';
import * as THREE from 'three';
const v=(x,y,z)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2;
const atHeight=(curve,y)=>{let lo=0,hi=1;for(let i=0;i<25;i++){const t=(lo+hi)*.5;if(curve.getPoint(t).y<y)lo=t;else hi=t;}return curve.getPoint((lo+hi)*.5);};
// A maple is a three-dimensional hierarchy: curved load-bearing limbs,
// alternating lateral branches, forked twig ends, leaf fans above, beside
// and beneath the wood. No single vertical plane of leaf tufts.
export function mapleCrownPlan({height:h,width=1,lean=0,twist=0,seed=1,clear=(p,pad)=>p}){
 let state=seed>>>0;const r=(a,b)=>{state=(state*1664525+1013904223)>>>0;return a+(b-a)*state/4294967296;};
 const bark=[],sprays=[],perches=[],limbs=[],tierCounts={up:0,side:0,down:0};
 const trunkTop=h*.89,rad=h*.035;
 const trunk=[v(0,0,0),v(lean*.25,trunkTop*.24,.10),v(lean*.51,trunkTop*.49,-.15),v(lean*.84,trunkTop*.74,.22),v(lean,trunkTop,.03)];const trunkCurve=woodyBranchCurve(trunk,.15);
 bark.push({points:trunk,r0:rad,r1:.024});
 for(let i=0;i<6;i++){const a=twist+i*2.39996,d=rad*r(1.9,2.85);bark.push({points:[v(Math.cos(a)*rad*.42,.19,Math.sin(a)*rad*.42),v(Math.cos(a)*d*.65,.09,Math.sin(a)*d*.65),v(Math.cos(a)*d,-.06,Math.sin(a)*d)],r0:rad*.27,r1:.016});}
 const n=10+Math.floor(r(0,3));
 function spray(point,a,size,kind){const p=clear(point.clone(),size*.65);sprays.push({point:p,a,size,kind,roll:r(-.9,.9),tilt:kind==='down'?r(-1.20,-.52):kind==='side'?r(-.85,.85):r(.32,1.18)});tierCounts[kind]++;return p;}
 for(let i=0;i<n;i++){
  const f=.29+.65*i/(n-1)+r(-.023,.027),a=twist+i*2.39996+r(-.34,.34),s=atHeight(trunkCurve,trunkTop*f);const envelope=Math.sin(Math.PI*(.08+.83*f));
  const span=h*(.15+.25*envelope)*width*r(.79,1.07),rise=h*r(.065,.16)*(1-.18*f),b=a+r(-.34,.34),tip=clear(s.clone().add(v(Math.cos(b)*span,rise-r(.03,.10)*span,Math.sin(b)*span)),.45);
  // The bottom limb first climbs, bends laterally, then relaxes at the tip.
  const axis=v(Math.cos(a),0,Math.sin(a)),sway=v(-Math.sin(a),0,Math.cos(a));
  const p1=s.clone().addScaledVector(axis,span*.23).addScaledVector(sway,span*r(-.10,.10));p1.y+=rise*.70+.16;
  const p2=s.clone().lerp(tip,.62).addScaledVector(sway,span*r(-.12,.12));p2.y+=rise*.25+.12;
  const p3=s.clone().lerp(tip,.85).addScaledVector(sway,span*r(-.075,.075));p3.y+=rise*.08+.06;
  const limb=woodyBranchCurve([s,p1,p2,p3,tip],.12);bark.push({points:[s,p1,p2,p3,tip],r0:rad*(.37-.19*f),r1:.010});limbs.push(limb);perches.push(limb.getPoint(.44));
  const nTwig=6;
  for(let k=0;k<nTwig;k++){
   const u=.22+k*.145,base=limb.getPoint(u),sign=(k%2?1:-1),angle=a+sign*r(.62,1.48),len=h*r(.066,.128)*(1-.25*u),kind=k%3===1?'down':k%3===2?'side':'up';
   const dy=kind==='down'?-h*r(.025,.067):kind==='side'?h*r(-.015,.025):h*r(.035,.087);
   let end=clear(base.clone().add(v(Math.cos(angle)*len,dy,Math.sin(angle)*len)),.45);
   const bend=base.clone().lerp(end,.52).add(v(Math.cos(angle+sign*1.57)*len*.16,kind==='down'?.14:.22,Math.sin(angle+sign*1.57)*len*.16));
   const branch=woodyBranchCurve([base,bend,end],.11);bark.push({points:[base,bend,end],r0:rad*(.082-.031*u),r1:.0038});
   const size=h*r(.118,.164);
   // Several real twig tips occupy different parts of every branch volume.
   // Lower sprays are attached to descending twig wood, not free clouds.
   for(let m=0;m<3;m++){
    const q=branch.getPoint(.54+m*.23),c=angle+(m%2?1:-1)*r(.50,1.20),d=len*r(.26,.49),dir=m===0?'down':m===1?'side':kind;
    const ddy=dir==='down'?-h*r(.020,.045):dir==='side'?h*r(-.012,.021):h*r(.016,.043);
    const qtip=clear(q.clone().add(v(Math.cos(c)*d,ddy,Math.sin(c)*d)),size*.65);
    const qmid=q.clone().lerp(qtip,.54).add(v(0,.10,0));bark.push({points:[q,qmid,qtip],r0:rad*.025,r1:.0018});
    spray(qtip,c,size*r(.86,1.05),dir);
   }
   spray(end,angle,size*r(.94,1.15),kind);
  }
  // Leaf-bearing branch end wraps around the upper and lower sides of limb.
  for(let m=0;m<3;m++){const a0=b+(m-1)*.8,q=limb.getPoint(.86+m*.055),kind=m===0?'down':m===1?'side':'up',len=h*r(.035,.070),end=clear(q.clone().add(v(Math.cos(a0)*len,(m-1)*h*.035,Math.sin(a0)*len)),.7);bark.push({points:[q,q.clone().lerp(end,.5).add(v(0,.06,0)),end],r0:rad*.027,r1:.0019});spray(end,a0,h*r(.115,.158),kind);}
 }
 // Densely forked upper leader, but no isolated bare vertical spike.
 for(let i=0;i<7;i++){const a=twist+i*2.39996,base=atHeight(trunkCurve,trunkTop*(.80+.17*i/6)),end=clear(base.clone().add(v(Math.cos(a)*h*r(.06,.12),h*r(.06,.13),Math.sin(a)*h*r(.06,.12))),.7);bark.push({points:[base,base.clone().lerp(end,.55).add(v(0,.18,0)),end],r0:rad*.066,r1:.003});spray(end,a,h*r(.12,.16),i%3===0?'down':i%3===1?'side':'up');}
 for(const b of bark)b.curve=woodyBranchCurve(b.points,.12);return {bark,sprays,perches,limbs,tierCounts};
}
