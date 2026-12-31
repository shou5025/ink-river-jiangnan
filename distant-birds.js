import * as THREE from 'three';
// Lightweight, articulated silhouettes for birds far beyond the detail
// range of the individual wildlife models. Independent wingbeat phases
// and a loose curved V produce a living flock rather than identical sprites.
const TAU=2*Math.PI,V=(x,y,z)=>new THREE.Vector3(x,y,z);
const sm=(a,b,x)=>{let q=Math.max(0,Math.min(1,(x-a)/(b-a)));return q*q*(3-2*q)};
export function createDistantFlocks(scene,routeDelta,ringPoint,center){
 const flocks=[];let seed=81429;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 const sites=[235,365,580,790,1023,1240,1465,1630,1770,1900];
 for(let i=0;i<sites.length;i++){
  const n=7+Math.floor(rand()*7),vertices=n*30,positions=new Float32Array(vertices*3),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));const mat=new THREE.MeshBasicMaterial({color:i%3?'#565a55':'#686960',side:THREE.DoubleSide,transparent:true,opacity:.72,depthWrite:false,fog:true}),o=new THREE.Mesh(g,mat);o.frustumCulled=false;o.visible=false;scene.add(o);
  const birds=Array.from({length:n},(_,j)=>({phase:rand()*TAU,wing:.39+rand()*.17,dy:(rand()-.5)*2.5,lag:j===0?0:(Math.ceil(j/2))*(1.4+rand()*.5),x:j===0?0:(j%2?1:-1)*Math.ceil(j/2)*(.95+rand()*.6)}));flocks.push({o,g,positions,birds,s:sites[i],phase:rand()*TAU,side:i%2?1:-1,height:14+rand()*8});
 }
 function update(t,viewer){let visible=0;
  for(const f of flocks){const base=viewer+routeDelta(f.s,viewer),delta=base-viewer;
   const orbit=t*.055+f.phase,ss=base+13*Math.sin(orbit),off=f.side*(15+20*Math.cos(orbit)),height=f.height+2.4*Math.sin(orbit*.81);
   const dist=ss-viewer,fade=sm(28,50,dist)*(1-sm(150,197,dist));
   f.o.visible=fade>.015;if(!f.o.visible)continue;visible+=f.birds.length;f.o.material.opacity=fade*.82;
   const c=ringPoint(V(center(ss)+off,height,-ss)),ahead=ringPoint(V(center(ss+.25)+off-.25*f.side*Math.sin(orbit),height,-ss-.25)),forward=ahead.sub(c).normalize(),right=V(-forward.z,0,forward.x),up=V(0,1,0);
   let j0=0;function p(x,y,z,origin){const q=origin.clone().addScaledVector(right,x).addScaledVector(up,y).addScaledVector(forward,z);f.positions[j0++]=q.x;f.positions[j0++]=q.y;f.positions[j0++]=q.z;}
   for(const b of f.birds){const origin=c.clone().addScaledVector(forward,-b.lag).addScaledVector(right,b.x+.65*Math.sin(t*.47+b.phase)).addScaledVector(up,b.dy+.18*Math.sin(t*.63+b.phase)),phase=t*TAU*(1.85+(.10*Math.sin(b.phase)))+b.phase,glide=sm(.25,.8,.5+.5*Math.sin(t*.53+b.phase)),amp=1-.83*glide,span=b.wing;
    // Tapered body, pointed tail and a swept, slightly bent pair of wings.
    p(-.065,0,.11,origin);p(.065,0,.11,origin);p(0,0,-.29,origin);p(-.065,0,.11,origin);p(0,0,.24,origin);p(.065,0,.11,origin);
    for(const sign of [-1,1]){const lift=span*.62*Math.sin(phase)*amp,tip=lift*.80+span*.29*Math.sin(phase-.7)*amp,knee=sign*span*.58,edge=sign*span;
     p(sign*.026,0,.115,origin);p(knee,lift*.67,.16,origin);p(knee,lift*.67,-.14,origin);
     p(sign*.026,0,.115,origin);p(knee,lift*.67,-.14,origin);p(sign*.040,0,-.13,origin);
     p(knee,lift*.67,.16,origin);p(edge,tip,-.065,origin);p(knee,lift*.67,-.14,origin);
     p(edge,tip,-.065,origin);p(sign*span*.91,tip-.018,-.15,origin);p(knee,lift*.67,-.14,origin);
    }
   }f.g.attributes.position.needsUpdate=true;
  }return visible;
 }
 return {update,flocks};
}
