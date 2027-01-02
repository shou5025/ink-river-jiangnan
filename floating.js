import * as THREE from 'three';
import {windWaveHeight} from './wind-field.js?v=10105';
import {SECTOR,mod,nearPeriod,ringPoint,yawFor} from './route.js?v=65';
// Floating vegetation uses the same base wave components and local boat pressure field
// as the water shader, so the leaves are not painted on the surface.
const PI=Math.PI,TAU=2*PI;
const terms=[[.60,1.95,.035,.84,0],[-1.30,3.18,.019,1.37,2.1],[2.10,4.65,.012,2.08,.7],[-3.5,6.10,.008,2.84,4.0],[6.8,-9.8,.0045,3.25,1.7],[12.5,17.3,.0019,4.5,2.7]];
// Shared local height for surface vegetation and splash collisions.
export function riverSurfaceHeight(x,z,t,fluid){
 let h=0;for(const [kx,kz,a,w,p] of terms)h+=1.32*a*Math.sin(x*kx+z*kz-w*t+p);
 const u=Math.floor((x-fluid.origin.x)/fluid.dx),v=Math.floor((z-fluid.origin.y)/fluid.dx);
 if(u>=0&&u<fluid.w&&v>=0&&v<fluid.h)h+=fluid.H[v*fluid.w+u];
 return .83*(h+windWaveHeight(x,z,t));
}
export function createFloating(scene,center,half,fluid){
 let seed=736191;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},rr=(a,b)=>a+(b-a)*rnd();
 function leafMesh(kind,variant=0){
  const P=[],C=[],I=[];
  function blade(cx,cz,len,w,angle,hex,form){
   const c=new THREE.Color(hex),idx=P.length/3,rows=form===1?4:9;
   for(let j=0;j<=rows;j++){const q=j/rows,zz=(q-.5)*len,sw=w*(Math.sin(Math.PI*q)**(form===1?.57:1.10)+.02)*.5;
    for(let k=-1;k<=1;k++){let x=k*sw,y=.005*Math.sin(q*PI)+.009*Math.abs(k)*Math.sin(q*PI)*(form===2?1.7:.55);
     P.push(cx+x*Math.cos(angle)+zz*Math.sin(angle),y,cz+zz*Math.cos(angle)-x*Math.sin(angle));
     let l=(k===0?.94:1.03)*(.82+.17*Math.sin(q*PI));C.push(c.r*l,c.g*l,c.b*l);
    }
    if(j<rows){let a=idx+j*3,b=a+3;I.push(a,b,a+1,a+1,b,b+1,a+1,b+1,a+2,a+2,b+1,b+2)}
   }
  }
  if(kind===0){
   // Each colony has its own coherent palette: lush green and pale yellow,
   // shaded green, golden senescent leaves, or red-brown aquatic foliage.
   const palettes=[
    ['#5b8138','#6e9a46','#749d4d','#8ba85a','#a9b568','#c5c579'],
    ['#3d652e','#517638','#5b833e','#719448','#84a459'],
    ['#9b9d4b','#b7af54','#c9ba65','#d2c17a','#a3b061'],
    ['#843b36','#9c5143','#a65b4c','#b46e54','#8f5242','#ba8060']
   ],pal=palettes[variant],n=[34,28,24,19][variant];
   for(let i=0;i<n;i++){let a=rr(0,TAU),r=rr(.006,.18)*Math.sqrt(rnd()),len=rr(.025,.081)*(variant===3?.86:1),idx=Math.floor(rr(0,pal.length));
    if(variant===0&&rnd()<.73)idx=Math.floor(rr(0,4));
    blade(Math.cos(a)*r,Math.sin(a)*r,len,len*rr(.60,.89),rr(0,TAU),pal[idx],1);
   }
  }
  else if(kind===1)blade(0,0,.17,.092,0,'#a67337',0);
  else if(kind===2)blade(0,0,.15,.086,0,'#6d8944',0);
  else blade(0,0,.095,.068,0,'#dfa4aa',2);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;
 }
 const species=[{kind:0,variant:0,count:1320},{kind:0,variant:1,count:590},{kind:0,variant:2,count:245},{kind:0,variant:3,count:120},{kind:1,count:165},{kind:2,count:140},{kind:3,count:225}],objects=[],data=[],dummy=new THREE.Object3D();
 const colonyStats=[0,0,0,0],colonySizes=[[],[],[],[]];let bankPatches=0,driftingPatches=0;
 for(const {kind:k,variant=0,count} of species){
  const material=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:k===3?.72:.67,metalness:0});
  const m=new THREE.InstancedMesh(leafMesh(k,variant),material,count);scene.add(m);m.frustumCulled=false;m.count=0;objects.push(m);const arr=[];
  if(k===0){
   // Assemble multiple nonuniform patches around one common shore site.
   // Their drift and color family stay together instead of scattering confetti.
   const freeQuota=Math.round(count*[.18,.16,.16,.12][variant]);let freeUsed=0,bankUsed=0;
   while(arr.length<count){
    const remainingFree=freeQuota-freeUsed,remainingBank=count-freeQuota-bankUsed;
    const s=rr(0,SECTOR),side=rnd()<.5?-1:1,free=remainingFree>0&&(remainingBank===0||rnd()<.31),edge=free?rr(1.55,half(s)*.94):rr(.16,.47),phase=rr(0,TAU),drift=free?rr(.075,.15):rr(.008,.026);
    const ranges=[[9,28],[4,19],[2,8],[1,4]][variant],n=Math.min(free?remainingFree:remainingBank,free?Math.floor(rr(2,8)):Math.floor(rr(ranges[0],ranges[1]+1)));
    const radius=free?rr(.18,.75):[rr(.58,1.6),rr(.42,1.2),rr(.25,.65),rr(.10,.42)][variant],width=radius*(free?rr(.35,.65):rr(.12,.26));
    const size=[rr(.82,1.60),rr(.65,1.30),rr(.48,1.0),rr(.46,.93)][variant];
    colonyStats[variant]++;colonySizes[variant].push(n);if(free){driftingPatches+=n;freeUsed+=n;}else{bankPatches+=n;bankUsed+=n;}
    for(let i=0;i<n;i++){const a=rr(0,TAU),r=Math.sqrt(rnd()),ss=mod(s+Math.cos(a)*radius*r,SECTOR),ee=free?Math.max(.85,Math.min(half(ss)*.98,edge+Math.sin(a)*width*r)):Math.max(.13,Math.min(.72,edge+Math.sin(a)*width*r));
     arr.push({s:ss,xRatio:side*(1-ee/half(ss)),phase:phase+rr(-.16,.16),angle:rr(0,TAU),sc:size*rr(.65,1.29)*(free?.94:1),drift,free,push:0});
    }
   }
  }else for(let i=0;i<count;i++){let s=rr(0,SECTOR),edge=rr(.25,half(s)*.97),side=i%2?-1:1;arr.push({s,xRatio:side*(1-edge/half(s)),phase:rr(0,TAU),angle:rr(0,TAU),sc:rr(.65,1.35),drift:rr(.055,.14),push:0});}
  data.push(arr);
 }
 function sample(x,z,t){return riverSurfaceHeight(x,z,t,fluid);}
 function update(t,viewer,boat,dt){
  for(let k=0;k<species.length;k++){
   const m=objects[k],arr=data[k];let rendered=0;
   for(let i=0;i<arr.length;i++){
    const q=arr[i],ss=nearPeriod(mod(q.s+t*q.drift,SECTOR),viewer,SECTOR),hw=half(ss),x0=hw*q.xRatio+Math.sin(t*.2+q.phase)*(k<4?(q.free?.30:.065):.16);
    const dx=center(ss)+x0-boat.x,dz=-ss-boat.z,near=Math.hypot(dx,dz);
    const target=near<2.6?Math.sign(dx||1)*Math.max(0,1-near/2.6)*.55:0;q.push+=(target-q.push)*Math.min(1,dt*1.8);
    if(ss<viewer-15||ss>viewer+65)continue;
    {const x=center(ss)+Math.max(-hw+.08,Math.min(hw-.08,x0+q.push)),z=-ss,y=sample(x,z,t);dummy.position.copy(ringPoint(new THREE.Vector3(x,y+.008,z)));dummy.rotation.set(.65*Math.atan2(sample(x,z+.07,t)-sample(x,z-.07,t),.14),q.angle+yawFor(ss)+Math.sin(t*.23+q.phase)*.25,-.65*Math.atan2(sample(x+.07,z,t)-sample(x-.07,z,t),.14));dummy.scale.setScalar(q.sc);}
    dummy.updateMatrix();m.setMatrixAt(rendered++,dummy.matrix);
   }m.count=rendered;if(rendered){m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,rendered*16);m.instanceMatrix.needsUpdate=true;}
  }
 }
 return {update,meshes:objects,stats:{duckweedPatches:2275,bankPatches,driftingPatches,duckweedColonies:colonyStats,duckweedColonySizes:colonySizes.map(a=>[Math.min(...a),Math.max(...a)]),floatingLeaves:305,floatingPetals:225}};
}
