import * as THREE from 'three';
// Individually modeled willow shoots and overlapping lanceolate leaves.
// Long pendulous leading twigs plus shorter forked side shoots make a full crown.
export function makeWillowHangings(tips,seed=11){
 let state=seed>>>0;const rand=()=>{state=(1664525*state+1013904223)>>>0;return state/4294967296},rr=(a,b)=>a+(b-a)*rand(),TAU=2*Math.PI;
 const P=[],C=[],I=[],PW=[],PP=[],PA=[],T=[],TC=[],TI=[],TW=[],TP=[],TA=[],V=(x,y,z)=>new THREE.Vector3(x,y,z);let leaves=0,branches=0,anchor=V(0,0,0),emitShoot=true,shootOrdinal=seed%10;
 const greens=['#8fa64a','#779843','#a9bc68','#667c36','#bfcb7a','#8fa74b'].map(c=>new THREE.Color(c)),wood=new THREE.Color('#77764b');
 function twig(at,n,thickness,phase,flexAt){if(!emitShoot)return;branches++;let base=T.length/3;
  for(let k=0;k<=n;k++){const t=k/n,pt=at(t),d=at(Math.min(1,t+.035)).sub(at(Math.max(0,t-.035))).normalize(),axis=Math.abs(d.z)>.86?V(1,0,0):V(0,0,1),u=d.clone().cross(axis).normalize(),v=d.clone().cross(u).normalize(),radius=thickness*(1-t)+.0014;
   for(let h=0;h<=4;h++){const ang=h/4*TAU,p=pt.clone().addScaledVector(u,Math.cos(ang)*radius).addScaledVector(v,Math.sin(ang)*radius);T.push(p.x,p.y,p.z);TW.push(flexAt(t));TP.push(phase);TA.push(anchor.x,anchor.y,anchor.z);TC.push(wood.r,wood.g,wood.b);if(k<n&&h<4){const o=base+k*5+h,b=o+5;TI.push(o,o+1,b,o+1,b+1,b);}}
  }
 }
 // A folded five-vertex lanceolate leaf, aligned to the fine drooping
 // shoot. This is lighter than the old 12-vertex leaf and allows more
 // individual leaves to form a dense natural curtain at comparable cost.
 function leaf(root,angle,t,size=1,flex=0,phase=0){
  const out=V(Math.cos(angle),0,Math.sin(angle)),dir=out.clone().multiplyScalar(rr(.28,.73)).add(V(0,-rr(.56,.93),0)).normalize();
  const w=rr(.012,.024)*size,l=rr(.15,.25)*(1-.24*t)*size,right=V(-Math.sin(angle),rr(-.22,.22),Math.cos(angle)).normalize(),col=greens[Math.floor(rand()*greens.length)],idx=P.length/3;if(!emitShoot)return;leaves++;
  for(const [u,h,shade] of [[0,0,.92],[.43,-1,.91],[.48,0,1.12],[.43,1,.89],[1,0,1.01]]){
   const p=root.clone().addScaledVector(dir,l*u).addScaledVector(right,h*w).addScaledVector(out,-.028*Math.sin(Math.PI*u)+Math.abs(h)*.011);P.push(p.x,p.y,p.z);PW.push(Math.min(1,flex+.028*u));PP.push(phase);PA.push(anchor.x,anchor.y,anchor.z);C.push(col.r*shade,col.g*shade,col.b*shade);
  }
  I.push(idx,idx+1,idx+2,idx,idx+2,idx+3,idx+1,idx+4,idx+2,idx+2,idx+4,idx+3);
 }
 for(const tip of tips){
  const a=tip.angle,rad=V(Math.cos(a),0,Math.sin(a)),side=V(-Math.sin(a),0,Math.cos(a));
  for(let j=0,N=tip.openWater?(tip.midBranch?1:tip.compact?2:6):(tip.midBranch?2:tip.compact?3:9);j<N;j++){
   // Retain the exact original positions and random stream of surviving shoots.
   emitShoot=(shootOrdinal++%10)!==0;
   // Scale each shoot across the available vertical span instead of clipping
   // every shoot to its group's ceiling, which created square-ended tufts.
   const cap=tip.maxLength??4.65,rank=(j+.5)/N,variation=.5+.5*Math.sin(rank*TAU+tip.end.y*.88+tip.angle*2.4);
   // Long pendant shoots use their actual distance to the surface.
   // Different ranks reach different levels: some skim the water, others
   // stop higher, instead of being uniformly clipped by boat height.
   const preferred=cap*(tip.midBranch?rr(.53,.94):tip.compact?rr(.58,.97):rr(tip.openWater?.90:.83,1.0));
   const len=Math.min(preferred,cap)*(tip.openWater?.88+.12*(.56*variation+.44*rand()):.79+.21*(.56*variation+.44*rand())),spread=tip.midBranch?rr(.32,.83):tip.compact?rr(.25,.61):rr(.45,1.10),cross=(j-(N-1)*.5)*rr(.12,.25),phase=rr(0,TAU);
   const direction=tip.tangent?.clone()||rad.clone().add(V(0,-.18,0)).normalize(),root=tip.end.clone();
   const c1=root.clone().addScaledVector(direction,Math.min(.88,len*.28)).addScaledVector(side,cross*.38),c2=root.clone().addScaledVector(rad,spread*.91).addScaledVector(side,cross*.8).add(V(0,-len*.51,0)),end=root.clone().addScaledVector(rad,spread*.58).addScaledVector(side,cross*.68).add(V(0,-len,0));
   const curve=new THREE.CubicBezierCurve3(root,c1,c2,end);
   function at(t){return curve.getPoint(t).addScaledVector(side,.07*Math.sin(t*6+phase)*t);}
   anchor=at(.96);anchor.y=at(1).y-.10;
   const motionPhase=phase+tip.end.z*.21+tip.end.x*.31,flexAt=t=>Math.pow(t,1.65)*Math.min(1,len/2.15);
   twig(at,17,.0085,motionPhase,flexAt);
   const nn=Math.floor(len/(tip.openWater?rr(.088,.12):rr(.069,.096)));
   for(let k=1;k<=nn;k++){const t=k/(nn+1),angle=phase+k*2.39996323+rr(-.38,.38);leaf(at(t),angle,t,1,flexAt(t),motionPhase);
    if(tip.openWater?k%2===0:k%4!==0){const u=Math.min(.99,t+.36/(nn+1));leaf(at(u),angle+1.7+rr(-.45,.45),u,rr(.85,1.1),flexAt(u),motionPhase);}
   }
   // Compact, leafy young offshoots fill the canopy above the long wisps.
   for(let fork=0;fork<(tip.compact?1:2);fork++){
    const t=rr(.12,.29)+fork*.22,root=at(t),angle=a+(j%2?1:-1)*rr(.65,1.7)+fork*.54,axis=V(Math.cos(angle),0,Math.sin(angle)),short=rr(.35,.80),bend=rr(.20,.42);
    function shoot(u){return root.clone().addScaledVector(axis,bend*Math.sin(u*Math.PI*.71)).add(V(0,-short*Math.pow(u,1.13),0));}
    const baseFlex=flexAt(t),childFlex=u=>baseFlex+Math.pow(u,1.6)*.26*(1-baseFlex);
    twig(shoot,7,.004,motionPhase,childFlex);
    const n=Math.ceil(short/rr(.064,.09));for(let i=1;i<=n;i++){let u=i/(n+1),a=angle+i*2.39996323;leaf(shoot(u),a,u,.85,childFlex(u),motionPhase);if(i%2)leaf(shoot(u),a+2.1,u,.80,childFlex(u),motionPhase);}
   }
  }
 }
 function geo(p,c,i,w,ph,anchors){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('windWeight',new THREE.Float32BufferAttribute(w,1));g.setAttribute('windPhase',new THREE.Float32BufferAttribute(ph,1));g.setAttribute('willowAnchor',new THREE.Float32BufferAttribute(anchors,3));g.setIndex(i);g.computeVertexNormals();return g;}
 return {foliage:geo(P,C,I,PW,PP,PA),twigs:geo(T,TC,TI,TW,TP,TA),leaves,branches};
}
