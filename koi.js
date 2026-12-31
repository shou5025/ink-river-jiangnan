import * as THREE from 'three';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
// Original nishikigoi meshes, based on the compact shoulder, rounded head,
// tapered caudal peduncle and fan-shaped paired fins seen in actual koi.
const TAU=Math.PI*2,V=(x,y,z)=>new THREE.Vector3(x,y,z);
const shapeX=[[0,.019],[.035,.049],[.095,.073],[.19,.104],[.35,.119],[.48,.112],[.63,.086],[.77,.056],[.90,.034],[1,.023]];
const shapeY=[[0,.019],[.035,.044],[.095,.073],[.19,.106],[.35,.137],[.49,.131],[.63,.104],[.77,.068],[.90,.046],[1,.028]];
const smoothProfile=(knots,u)=>{
 let j=0;while(j<knots.length-2&&u>knots[j+1][0])j++;
 const [a,x]=knots[j],[b,y]=knots[j+1],t=THREE.MathUtils.clamp((u-a)/(b-a),0,1);
 const x0=knots[Math.max(0,j-1)],x1=knots[Math.min(knots.length-1,j+2)];
 const m0=(y-x0[1])/(b-x0[0])*(b-a),m1=(x1[1]-x)/(x1[0]-a)*(b-a);
 return Math.max(.005,(2*t*t*t-3*t*t+1)*x+(t*t*t-2*t*t+t)*m0+(-2*t*t*t+3*t*t)*y+(t*t*t-t*t)*m1);
};
// Slim the entire continuous model, keeping eyes, gills and fin roots
// attached. Keep the caudal fan relatively broad and the head gently rounded.
function streamline(g){
 const a=g.attributes.position;
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),y=a.getY(i),z=a.getZ(i),
   head=1-THREE.MathUtils.smoothstep(z,-.38,-.17),
   tail=THREE.MathUtils.smoothstep(z,.26,.43),
   sx=.72+.15*head+.15*tail,sy=.75+.14*head+.22*tail;
  a.setXYZ(i,x*sx,y*sy,z);
 }
 a.needsUpdate=true;g.computeVertexNormals();return g;
}
// Two signed wave bases create a travelling bend along the spine.
// Body and tail share the same bases so their attachment never splits;
// pectoral fins have a separate slow fan motion.
function bending(g,isFin=false){
 const P=g.attributes.position,N=g.attributes.normal,targets=[],normals=[];
 for(let mode=0;mode<3;mode++){
  const a=new Float32Array(P.count*3),base=new Float32Array(P.array);
  const wave=(z)=>{const q=THREE.MathUtils.clamp((z+.30)/.94,0,1),amp=.125*Math.pow(q,1.75);return mode===0?amp*Math.cos(3.6*q):mode===1?-amp*Math.sin(3.6*q):0;};
  for(let i=0;i<P.count;i++){
   const x=P.getX(i),y=P.getY(i),z=P.getZ(i),delta=wave(z),slope=(wave(z+.002)-wave(z-.002))/.004;
   const fan=mode===2&&isFin?THREE.MathUtils.smoothstep(Math.abs(x),.08,.21)*(1-THREE.MathUtils.smoothstep(z,-.03,.13)):0;
   a[i*3]=delta+x*(1/Math.sqrt(1+slope*slope)-1);
   a[i*3+1]=fan*.038;
   a[i*3+2]=-x*slope/Math.sqrt(1+slope*slope)+fan*.017;
   for(let k=0;k<3;k++)base[i*3+k]+=a[i*3+k];
  }
  const copy=g.clone();copy.setAttribute('position',new THREE.BufferAttribute(base,3));copy.computeVertexNormals();
  const nn=copy.attributes.normal.array,rel=new Float32Array(nn.length);for(let i=0;i<nn.length;i++)rel[i]=nn[i]-N.array[i];
  targets.push(new THREE.Float32BufferAttribute(a,3));normals.push(new THREE.Float32BufferAttribute(rel,3));copy.dispose();
 }
 g.morphTargetsRelative=true;g.morphAttributes.position=targets;g.morphAttributes.normal=normals;return g;
}
function bodyGeometry(){
 const n=52,m=32,P=[],UV=[],I=[];
 for(let j=0;j<=n;j++){
  const u=j/n,z=-.43+.82*u,wx=smoothProfile(shapeX,u),hy=smoothProfile(shapeY,u);
  for(let k=0;k<=m;k++){
   const a=k/m*TAU,yy=Math.sin(a),x=wx*Math.cos(a)*(1-.10*Math.max(yy,0));
   P.push(x,hy*yy+.012*Math.sin(u*Math.PI),z);UV.push(k/m,u);
   if(j<n&&k<m){const i=j*(m+1)+k,b=i+m+1;I.push(i,i+1,b,b,i+1,b+1)}
  }
 }
 // End caps close the rounded mouth and caudal joint.
 for(let k=1;k<m-1;k++){I.push(0,k+1,k);const i=n*(m+1);I.push(i,i+k,i+k+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();
 return bending(streamline(g));
}
function finsGeometry(){
 const P=[],C=[],I=[];
 // Fin ray fan: curved webbing, alternating subtle ribs and lighter tips.
 function fan(root,rim,shade=1){
  const base=P.length/3,n=rim.length;
  for(let j=0;j<4;j++){const t=j/3;
   for(let i=0;i<n;i++){
    const q=root.clone().lerp(rim[i],t);
    q.y+=.012*Math.sin(t*Math.PI)*Math.sin(Math.PI*i/(n-1));
    P.push(q.x,q.y,q.z);
    const tone=shade*(.68+.28*t+.045*Math.cos(i*Math.PI));C.push(tone,tone*.985,tone*.94);
    if(j<3&&i<n-1){const a=base+j*n+i,b=a+n;I.push(a,b,a+1,b,b+1,a+1)}
   }
  }
 }
 // Forked caudal fin with two curved lobes, offset along the taper.
 const rim=[];for(let i=0;i<=20;i++){const t=i/20,y=(t*2-1)*.153,a=Math.abs(t*2-1),z=.404+.205*Math.pow(a,.76)+.018*Math.sin(Math.PI*a);rim.push(V(.035*Math.sin(t*TAU)+y*.16,y,z))}
 fan(V(0,0,.370),rim,1);
 for(const sign of [-1,1]){
  const rim=[];for(let i=0;i<=18;i++){const t=i/18,a=Math.PI*t;rim.push(V(sign*(.092+.123*Math.sin(a)**.96),-.034-.037*Math.sin(a),-.192+.235*t))}
  fan(V(sign*.085,-.033,-.19),rim,.98);
  const pelvic=[];for(let i=0;i<=12;i++){const t=i/12;pelvic.push(V(sign*(.063+.059*Math.sin(Math.PI*t)), -.055-.034*Math.sin(Math.PI*t),.055+.15*t))}
  fan(V(sign*.065,-.055,.063),pelvic,.88);
 }
 const dors=[];for(let i=0;i<=20;i++){const t=i/20;dors.push(V(.009*Math.sin(t*TAU),.115+.092*Math.sin(t*Math.PI)**.64,.015+.26*t))}
 fan(V(0,.127,-.01),dors,.92);
 const anal=[];for(let i=0;i<=12;i++){const t=i/12;anal.push(V(0,-.060-.065*Math.sin(Math.PI*t),.155+.17*t))}
 fan(V(0,-.088,.145),anal,.85);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return bending(streamline(g),true);
}
function detailGeometry(){
 const geos=[];
 function add(g,color){g=g.index?g.toNonIndexed():g;const c=new THREE.Color(color),C=new Float32Array(g.attributes.position.count*3);for(let i=0;i<C.length;i+=3){C[i]=c.r;C[i+1]=c.g;C[i+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(C,3));geos.push(g)}
 for(const sg of [-1,1]){
  const eye=new THREE.SphereGeometry(.014,10,8);eye.scale(.72,1,1);eye.translate(sg*.070,.035,-.346);add(eye,'#302d22');
  const eyeHi=new THREE.SphereGeometry(.0065,8,5);eyeHi.translate(sg*.075,.039,-.351);add(eyeHi,'#a6b6ad');
  const barb=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(sg*.013,-.021,-.429),V(sg*.025,-.025,-.437),V(sg*.041,-.02,-.433)]),7,.003,5,false);add(barb,'#b89264');
 }
 const mouth=new THREE.TorusGeometry(.020,.005,6,18);mouth.scale(1,.58,1);mouth.translate(0,-.018,-.43);add(mouth,'#bf9c77');
 const g=mergeGeometries(geos);geos.forEach(q=>q.dispose());return streamline(g);
}
export async function loadKoiAssets(loader){
 const textures=await Promise.all(Array.from({length:5},(_,i)=>loader.loadAsync('./art/koi/koi-'+i+'.png')));
 const bodies=textures.map((map,i)=>{map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;return new THREE.MeshStandardMaterial({map,roughness:.47,metalness:i===3?.18:.035,color:'#ffffff',emissive:i===3?'#6b4a10':'#a8a18b',emissiveIntensity:.035})});
 const fins=Array.from({length:5},(_,i)=>new THREE.MeshStandardMaterial({color:i===3?'#d9ab50':'#e4ddc8',roughness:.64,vertexColors:true,side:THREE.DoubleSide}));
 const body=bodyGeometry(),fin=finsGeometry(),detail=detailGeometry(),detailMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55});
 return {
  create(kind){
   const root=new THREE.Group(),b=new THREE.Mesh(body,bodies[kind]),f=new THREE.Mesh(fin,fins[kind]),d=new THREE.Mesh(detail,detailMat);
   root.add(b,f,d);return {root,b,f};
  },
  pose(model,t,phase,rate){
   const clock=t*TAU*rate*.72+phase,glide=.72+.22*Math.sin(t*.51+phase*.7);
   for(const m of [model.b,model.f]){m.morphTargetInfluences[0]=Math.sin(clock)*glide;m.morphTargetInfluences[1]=Math.cos(clock)*glide;m.morphTargetInfluences[2]=m===model.f?.72*Math.sin(clock*.67+phase):0;}
  },
  stats:{varieties:5,bodyTriangles:body.index.count/3,finTriangles:fin.index.count/3,streamlined:true}
 };
}
