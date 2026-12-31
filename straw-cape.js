import * as THREE from 'three';
// Short shoulder-only rain mantle: hundreds of stiff radial rice stalks.
// The fringe stops at the upper arm, not the waist, with an open front.
export function makeStrawCape(seed=72183){
 const TAU=Math.PI*2,rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296},rr=(a,b)=>a+(b-a)*rand(),v=(x,y,z)=>new THREE.Vector3(x,y,z);
 const colorNames=['#8c6c3e','#ad874e','#9b7947','#bd9b60','#745837','#cca96c','#9c7a4b','#b18e58','#86673f'];
 const colors=colorNames.map(x=>new THREE.Color(x));
 const start=1.02,end=TAU-1.02;
 function surface(u,t,extra=0){
  const a=.84+(TAU-1.68)*u,side=Math.abs(Math.sin(a));
  const r=Math.pow(t,.80),rx=.102+.179*r,rz=.082+.110*r;
  return v(Math.sin(a)*(rx+extra),1.462-(.207-.045*side)*t,Math.cos(a)*(rz+extra)-.024);
 }
 function geometry(P,C,I){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;
 }
 const P=[],C=[],I=[],n=84,rows=18,base=new THREE.Color('#644b30');
 for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
  const a=i/n,t=j/rows*(.78+.065*Math.sin(i*.49)+.035*Math.cos(i*1.37)),pt=surface(a,t,.025);pt.y+=.012;P.push(...pt.toArray());const sh=.82+.12*Math.sin(i*2.7)+.06*Math.cos(j*4.3+i);
  C.push(base.r*sh,base.g*sh,base.b*sh);if(j<rows&&i<n){let q=j*(n+1)+i,b=q+n+1;I.push(q,b,q+1,b,b+1,q+1)}
 }
 const shell=geometry(P,C,I);
 const F=[],FC=[],FI=[];
 // Individual rigid rays fan out from the collar to the shoulder edges.
 // Short staggered tiers create a bristling, cut straw profile, with tips
 // extending outward slightly instead of curling down the torso.
 const sides=6,rings=5;
 for(let tier=0;tier<5;tier++){
  const count=182+tier*22;
  for(let j=0;j<count;j++){
   const u=Math.max(.002,Math.min(.998,(j+.5+rr(-.47,.47))/count)),a=.84+(TAU-1.68)*u,side=Math.abs(Math.sin(a)),color=colors[Math.floor(rand()*colors.length)],id=F.length/3,radius=rr(.0015,.0031);
   const origin=surface(u,Math.max(.008,.025+tier*.087+rr(-.015,.071)),rr(.008,.036)),endU=Math.max(.001,Math.min(.999,u+rr(-.036,.036)));
   const tierDepth=tier/4;origin.y+=rr(-.006,.030)+.034*(1-tierDepth);
   const tip=surface(endU,rr(.95,1.13),rr(.024,.058)+.046*(1-tierDepth));
   tip.x+=rr(-.014,.014);tip.z+=rr(-.017,.017);
   // The thatch is made of individually cut stalks, not five circular hems.
   // Clumps vary coherently along the shoulder, while individual lengths,
   // angles, and slight straggling directions differ within every clump.
   const bundle=.095*Math.sin(u*47+1.8)+.075*Math.sin(u*113+.66*tier)+.035*Math.sin(u*189);
   const lengthFactor=rr(.62,1.20)+bundle+(tier===4?.27:tier===3?.14:0);
   const angle=(75-45*tierDepth+rr(-9.6,9.6)+4*Math.sin(u*43+tier))*Math.PI/180;
   const safeAngle=Math.max(21*Math.PI/180,Math.min(84*Math.PI/180,angle));
   let dx=(tip.x-origin.x)*lengthFactor,dz=(tip.z-origin.z)*lengthFactor;
   const radial=Math.hypot(dx,dz),maxDrop=origin.y-(1.09+.035*side+rr(0,.035)-(tier>=3?(.055+.040*(1-side))*(tier===4?1:.55):0)),drop=radial/Math.tan(safeAngle);
   const f=Math.min(1,maxDrop/Math.max(.0001,drop));dx*=f;dz*=f;
   tip.set(origin.x+dx,origin.y-drop*f,origin.z+dz);
   // A very slight individually oriented bow; most straw is almost straight.
   const bow=(tier===2?rr(.014,.032):rr(-.008,.009)),crossbow=rr(-.008,.008),points=[];
   for(let k=0;k<=rings;k++){const f=k/rings,p=origin.clone().lerp(tip,f),bend=Math.sin(f*Math.PI);p.y+=bow*bend;p.x+=crossbow*bend*Math.cos(a);p.z-=crossbow*bend*Math.sin(a);points.push(p);}
   const oval=rr(.86,1.16),twist=rr(0,TAU);
   for(let k=0;k<=rings;k++){
    const f=k/rings,p=points[k],axis=points[Math.min(rings,k+1)].clone().sub(points[Math.max(0,k-1)]).normalize();
    let ux=axis.clone().cross(v(0,0,1)).normalize();if(ux.lengthSq()<.1)ux=axis.clone().cross(v(1,0,0)).normalize();const uz=axis.clone().cross(ux).normalize();
    const node=k===2?1.13:1,r=radius*node*(1-.20*f);
    for(let h=0;h<sides;h++){const a=twist+h/sides*TAU,q=p.clone().addScaledVector(ux,r*Math.cos(a)).addScaledVector(uz,r*Math.sin(a)*oval);F.push(...q.toArray());const shade=.80+.16*Math.cos(a+.4)+.045*Math.sin(k*5+j);FC.push(color.r*shade,color.g*shade,color.b*shade);
     if(k<rings){const a0=id+k*sides+h,b=id+k*sides+(h+1)%sides;FI.push(a0,b,a0+sides,b,b+sides,a0+sides);}
    }
   }
   const cutTip=F.length/3;F.push(...points[rings].toArray());FC.push(color.r*.48,color.g*.43,color.b*.35);
   for(let h=0;h<sides;h++)FI.push(id+rings*sides+h,id+rings*sides+(h+1)%sides,cutTip);
  }
 }
 const fibers=geometry(F,FC,FI);
 // A braided fastening cord follows the collar and is tied loosely on the chest.
 const collarPts=[];for(let i=0;i<=48;i++){const p=surface(i/48,.008,.010);p.y+=.005;collarPts.push(p);}
 const collar=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(collarPts),48,.008,6,false);
 return {shell,fibers,collar};
}
