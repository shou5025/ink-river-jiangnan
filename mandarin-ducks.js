import * as THREE from 'three';
import {ROUTE_LENGTH,mod,nearPeriod,ringPoint,yawFor} from './route.js?v=65';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
import {riverSurfaceHeight} from './floating.js';
import {LOTUS_BRIDGE_S} from './scenery-plan.js?v=997';
const TAU=2*Math.PI,lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=(a,b,x)=>{const q=clamp((x-a)/(b-a),0,1);return q*q*(3-2*q);};
const col=c=>new THREE.Color(c),V=(x,y,z)=>new THREE.Vector3(x,y,z);
const blend=(a,b,t)=>a.clone().lerp(b,t);
// Identification: Hong Kong Bird Watching Society (Aix galericulata) and
// Taishan Scenic Area management's male/female plumage documentation.
// Model length ~46cm, male distinctive sail tertials and cream supercilium,
// female subtle grey face, cream eye-ring/stripe, spotted flanks.
const palette={
 cream:col('#f0e6c9'),white:col('#e8e8d6'),dark:col('#242d27'),
 crown:col('#253d35'),copper:col('#71452c'),orange:col('#aa5429'),
 purple:col('#514050'),buff:col('#bd986f'),back:col('#485047'),
 femaleHead:col('#777c70'),femaleBack:col('#606256'),femaleFlank:col('#8c8170'),
 femaleSpot:col('#c7bc9f'),billRed:col('#ad4a38'),billGray:col('#5e665b'),
 sail:col('#bc662b'),sailEdge:col('#e4a45a'),green:col('#2d4d46')
};
function featherTexture(){
 const w=128,h=128,a=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h,row=Math.floor(u*12),q=u*12-row,d=(v*19+(row%2)*.5)%1,arc=Math.abs(d-.5)*2;
  const scallop=smooth(.65,.98,q+.12*arc*arc),vein=.025*Math.sin((v*91+u*17)*TAU),
   barb=.023*Math.sin((u*72+v*54)*TAU),noise=.022*Math.sin(x*12.9898+y*78.233);
  const k=Math.round(clamp(.98-.09*scallop+vein+barb+noise,.74,1)*255),i=(y*w+x)*4;
  a[i]=a[i+1]=a[i+2]=k;a[i+3]=255;
 }
 const tex=new THREE.DataTexture(a,w,h,THREE.RGBAFormat);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
}
function geomFrom(p,c,uv,idx){
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
// Smooth longitudinal oval sections, broad chest, tapered rump/neck/face.
function loft(profile,rows,around,paint){
 const p=[],c=[],uv=[],idx=[];
 function value(t){
  const n=profile.length-1,a=clamp(t*n,0,n),i=Math.min(n-1,Math.floor(a)),f=a-i;
  const prev=profile[Math.max(0,i-1)],q=profile[i],r=profile[i+1],next=profile[Math.min(n,i+2)];
  return q.map((v,k)=>{const b=(r[k]-prev[k])*.5,d=(next[k]-v)*.5;return (2*f*f*f-3*f*f+1)*v+(f*f*f-2*f*f+f)*b+(-2*f*f*f+3*f*f)*r[k]+(f*f*f-f*f)*d;});
 }
 for(let i=0;i<=rows;i++)for(let j=0;j<=around;j++){
  const t=i/rows,a=j/around*TAU,[z,w,ym,h]=value(t),sin=Math.sin(a),cos=Math.cos(a),x=sin*Math.max(.0002,w),y=ym+cos*Math.max(.0002,h);
  const color=paint(x,y,z,sin,cos,t);
  p.push(x,y,z);c.push(color.r,color.g,color.b);uv.push(t,j/around);
  if(i<rows&&j<around){const k=i*(around+1)+j,b=k+around+1;idx.push(k,b,k+1,k+1,b,b+1);}
 }
 return geomFrom(p,c,uv,idx);
}
function feather(start,end,across,width,bend,color0,color1,rows=10,cols=4){
 const p=[],c=[],uv=[],idx=[],a=V(...start),d=V(...end).sub(a),b=V(...across).normalize(),n=new THREE.Vector3().crossVectors(d,b).normalize();
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
  const t=i/rows,k=j/cols*2-1,rad=width*Math.pow(Math.sin(Math.PI*t),.55)*(.76+.40*t);
  const pos=a.clone().addScaledVector(d,t).addScaledVector(b,k*rad).addScaledVector(n,bend*Math.sin(t*Math.PI)*(1-.66*k*k));
  const color=blend(color0,color1,smooth(.30,.94,t));color.multiplyScalar(1-.13*Math.abs(k)+.025*Math.cos(j*Math.PI));
  p.push(pos.x,pos.y,pos.z);c.push(color.r,color.g,color.b);uv.push(t,j/cols);
  if(i<rows&&j<cols){const x=i*(cols+1)+j,y=x+cols+1;idx.push(x,y,x+1,x+1,y,y+1);}
 }
 return geomFrom(p,c,uv,idx);
}
function sail(sign){
 const p=[],c=[],uv=[],idx=[],N=16,M=8;
 for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
  const t=i/N,u=j/M*2-1,w=.048*Math.pow(Math.sin(t*Math.PI),.57)*(.63+.65*t);
  const z=.035+.079*t+u*w,y=.082+.119*t+.012*Math.sin(t*Math.PI)-.024*u*t*u*Math.sin(t*Math.PI);
  const x=sign*(.056+.012*t+.016*Math.sin(t*Math.PI)*(1-u*u));
  let color=blend(palette.orange,palette.sail,smooth(.10,.82,t));
  color=blend(color,palette.sailEdge,smooth(.78,1,Math.abs(u))*smooth(.1,.6,t)*.74);
  const vein=1-.04*Math.sin(t*19+u*10);color.multiplyScalar(vein);
  p.push(x,y,z);c.push(color.r,color.g,color.b);uv.push(t,j/M);
  if(i<N&&j<M){const a=i*(M+1)+j,b=a+M+1;idx.push(a,b,a+1,a+1,b,b+1);}
 }
 return geomFrom(p,c,uv,idx);
}
function bodyColor(male,x,y,z,sin,cos,t){
 const side=Math.abs(sin),top=smooth(.21,.82,cos),belly=1-smooth(-.78,-.30,cos);
 if(male){
  let c=blend(palette.buff,palette.back,top*.88);
  c=blend(c,palette.white,belly*.85);
  c=blend(c,palette.purple,(1-smooth(-.109,-.060,z))*(1-belly*.72));
  // Paired near-vertical cream bars separating purplish breast and flanks.
  const bar=Math.max(1-smooth(.005,.008,Math.abs(z+.079+cos*.010)),1-smooth(.004,.007,Math.abs(z+.052+cos*.010)));
  c=blend(c,palette.cream,bar*smooth(.44,.69,side)*(1-smooth(.72,.96,cos)));
  return c;
 }
 let c=blend(palette.femaleFlank,palette.femaleBack,top);
 c=blend(c,palette.femaleSpot,belly*.7);
 // Cream teardrop plumage patches, irregular staggered on lower flanks.
 const u=(z+.2)*30,v=(cos+.9)*5,row=Math.floor(v),dx=((u+row*.48)%1+.5)%1-.5,dy=(v%1)-.50;
 const spot=(1-smooth(.57,.93,Math.hypot(dx/.32,dy/.38)))*smooth(.48,.79,side)*(1-smooth(.25,.70,cos));
 return blend(c,palette.femaleSpot,spot*.92);
}
function headColor(male,x,y,z,sin,cos,t){
 const side=Math.abs(sin),fore=smooth(-.179,-.15,z);
 if(male){
  let c=blend(palette.orange,palette.crown,smooth(.21,.74,cos));
  c=blend(c,palette.copper,smooth(.40,.82,cos)*(1-fore)*.55);
  // Long cream stripe from the bill and over the eye to the rear crest.
  const line=.181+.008*Math.sin((z+.190)*25)-.075*Math.max(0,z+.114);
  const stripe=(1-smooth(.012,.021,Math.abs(y-line)))*smooth(.50,.72,side)*smooth(-.196,-.182,z)*(1-smooth(-.088,-.074,z));
  c=blend(c,palette.cream,stripe);
  return c;
 }
 let c=blend(palette.femaleHead,palette.back,smooth(.35,.90,cos)*.45);
 const dy=(y-.172)/.011,dz=(z+.166)/.0105,r=Math.hypot(dy,dz);
 const ring=(1-smooth(.18,.42,Math.abs(r-1)))*smooth(.66,.85,side);
 const eyeLine=(1-smooth(.003,.006,Math.abs(y-(.171-.22*(z+.166)))))*smooth(-.166,-.155,z)*(1-smooth(-.106,-.086,z))*smooth(.62,.83,side);
 c=blend(c,palette.cream,Math.max(ring,eyeLine));
 return c;
}
export function buildMandarinDuck(male=true,texture=null){
 const root=new THREE.Group(),body=new THREE.Group(),head=new THREE.Group();root.add(body);body.add(head);
 const map=texture||featherTexture(),mat=new THREE.MeshStandardMaterial({map,vertexColors:true,roughness:.78,metalness:.025,side:THREE.DoubleSide});
 const plain=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.68,side:THREE.DoubleSide});
 const mesh=(g,parent=body,m=mat)=>{const o=new THREE.Mesh(g,m);parent.add(o);o.castShadow=false;o.receiveShadow=true;return o;};
 // The body is ~0.35m axial length, the bill-to-tail span is ~.46m.
 mesh(loft([[-.165,.004,.064,.012],[-.147,.036,.055,.046],[-.107,.067,.055,.070],[-.045,.082,.056,.083],[.018,.084,.054,.078],[.075,.067,.055,.061],[.124,.043,.068,.038],[.164,.019,.084,.016],[.19,.002,.088,.007 ]],39,34,(...p)=>bodyColor(male,...p)));
 // Smooth tapering neck joins chest and raised head.
 mesh(loft([[-.164,.005,.099,.008],[-.151,.028,.101,.045],[-.133,.038,.107,.063],[-.103,.033,.108,.057],[-.081,.003,.085,.012 ]],18,22,(x,y,z,sin,cos)=>male?blend(palette.purple,palette.orange,smooth(.13,.165,y)):blend(palette.femaleBack,palette.femaleHead,smooth(.08,.16,y))));
 // Head local model pivot lets the bird turn and nod independently.
 const hp=V(0,.143,-.127);head.position.copy(hp);
 function headMesh(g,m=mat){g.translate(-hp.x,-hp.y,-hp.z);return mesh(g,head,m);}
 headMesh(loft([[-.191,.006,.157,.014],[-.179,.026,.160,.030],[-.162,.040,.166,.043],[-.139,.044,.167,.046],[-.115,.038,.163,.041],[-.093,.026,.154,.030],[-.076,.002,.146,.005 ]],40,36,(...p)=>headColor(male,...p)));
 // Flat, rounded, slightly elongated duck bill; a pale tip and real nostrils.
 headMesh(loft([[-.239,.002,.147,.003],[-.234,.016,.148,.006],[-.216,.019,.148,.008],[-.197,.024,.151,.010],[-.181,.023,.151,.011],[-.175,.006,.151,.004 ]],17,18,(x,y,z)=>blend(male?palette.billRed:palette.billGray,palette.cream,1-smooth(-.238,-.229,z))),plain);
 const black=new THREE.MeshStandardMaterial({color:'#181b17',roughness:.40});
 const eyeRing=new THREE.MeshStandardMaterial({color:'#c8c3aa',roughness:.68});
 const eyeMat=new THREE.MeshStandardMaterial({color:'#221b14',roughness:.21});
 const glint=new THREE.MeshStandardMaterial({color:'#dad8cc',roughness:.33});
 for(const sign of [-1,1]){
  const eye=new THREE.Mesh(new THREE.SphereGeometry(.0057,12,8),eyeMat);eye.position.set(sign*.037,.171,-.165).sub(hp);eye.scale.set(.62,1,1);head.add(eye);
  if(!male){
   const ring=new THREE.Mesh(new THREE.TorusGeometry(.0071,.00085,5,16),eyeRing);
   ring.position.set(sign*.0368,.171,-.165).sub(hp);ring.rotation.y=Math.PI*.5;ring.scale.set(1,1.06,1);head.add(ring);
  }
  const shine=new THREE.Mesh(new THREE.SphereGeometry(.0014,6,5),glint);shine.position.set(sign*.040,.173,-.167).sub(hp);head.add(shine);
  const nostril=new THREE.Mesh(new THREE.SphereGeometry(.0015,6,5),black);nostril.position.set(sign*.014,.157,-.203).sub(hp);nostril.scale.set(.8,.45,1.3);head.add(nostril);
  if(male){
   // Mandarin drake neck hackles: individual curved, tapered rusty feathers.
   for(let i=0;i<6;i++){
    const t=i/5;
    headMesh(feather([sign*(.034+.005*t),.150-.013*t,-.145+.013*t],[sign*(.052+.005*t),.113-.017*t,-.077+.011*t],[0,.85,-.48],.0069,.007,palette.orange,col('#cc7540'),10,5));
   }
   headMesh(feather([sign*.020,.194,-.136],[sign*.029,.157,-.060],[1,0,0],.012,.008,palette.crown,palette.copper,11,5));
  }
  // Folded wings, thin dark flight feather tips and an iridescent speculum.
  const wing=loft([[-.083,.002,.075,.006],[-.045,.024,.082,.031],[.010,.029,.087,.040],[.064,.023,.095,.035],[.116,.006,.098,.010 ]],16,20,(x,y,z,sin,cos)=>blend(male?col('#575448'):palette.femaleBack,palette.dark,smooth(.055,.115,z)*.72));wing.translate(sign*.060,0,0);mesh(wing);
  const tone=male?col('#51483d'):col('#66685b');
  for(let i=0;i<7;i++){
   const r=i/6;mesh(feather([sign*(.065+.009*r),.107-.025*r,.022+.013*r],[sign*(.057+.020*r),.099-.023*r,.148-.017*r],[sign*.82,.40,0],.010,.004,tone,palette.dark,9,4));
  }
  // Secondary wing patch is small and dark, not a neon reflective strip.
  const spec=mesh(feather([sign*.084,.091,.015],[sign*.079,.086,.068],[0,1,0],.010,.004,palette.green,col('#50635d'),11,5));
  if(male)mesh(sail(sign));
 }
 // Short layered tail feathers taper naturally behind the rump.
 for(let k=-2;k<=2;k++){const sign=k/2;mesh(feather([.014*sign,.079,.116],[.028*sign,.091,.203-Math.abs(sign)*.012],[1,0,0],.010,.003,male?palette.back:palette.femaleBack,palette.dark,10,4));}
 // Combine every static feather/body section by material, preserving
 // independently moving head. This keeps the pair to a few draw calls.
 function compact(parent){
  const groups=new Map();
  for(const child of [...parent.children])if(child.isMesh){if(!groups.has(child.material))groups.set(child.material,[]);groups.get(child.material).push(child);}
  for(const [material,objects] of groups){
   if(objects.length<2)continue;
   const gs=objects.map(o=>{o.updateMatrix();return o.geometry.clone().applyMatrix4(o.matrix);}),merged=mergeGeometries(gs);
   for(const g of gs)g.dispose();if(!merged)continue;
   for(const o of objects){parent.remove(o);o.geometry.dispose();}
   const m=new THREE.Mesh(merged,material);m.receiveShadow=true;m.castShadow=false;parent.add(m);
  }
 }
 compact(body);compact(head);
 if(!male)root.scale.setScalar(.94);
 root.userData.species='Aix galericulata';root.userData.sex=male?'male':'female';root.userData.head=head;
 return {root,body,head};
}
export function createMandarinDucks(scene,center,half,fluid,onWake=null){
 const tx=featherTexture(),pair=[buildMandarinDuck(true,tx),buildMandarinDuck(false,tx)],anchorS=LOTUS_BRIDGE_S+1.4;
 for(const d of pair){scene.add(d.root);d.root.visible=false;}
 let visible=0,last=-100,wakeLast=-100,wakes=0,poses=0;
 function path(t,i,anchor){
  // A slow elongated loop on the pagoda/right side of the central
  // stone arch. Both birds pass underneath and return: the arch is
  // diagonal, hence the slightly downstream centre and lateral taper.
  // Keep the hull fairway (±3.7m) clear and stay within the 6.15m
  // arch aperture, not through the solid arch springings or garden piers.
  const phase=t*.054,lead=i===0?-.42:.48;
  const ss=anchor+3.8*Math.sin(phase)+.28*Math.sin(phase*2+.3)+lead*(.9+.12*Math.sin(phase*2));
  const off=5.34-.025*(ss-anchor)+.10*Math.cos(phase)+(i===0?-.10:.10);
  return {ss,x:center(ss)+off,z:-ss,off};
 }
 function update(t,viewer,boat){
  const at=mod(viewer,ROUTE_LENGTH),anchor=nearPeriod(anchorS,viewer,ROUTE_LENGTH),d=anchor-viewer;
  if(at<820||at>1110||d<-26||d>50){for(const q of pair)q.root.visible=false;visible=0;return;}
  const nearest=Math.abs(d),interval=nearest<14?0:nearest<30?1/24:1/14;
  if(t-last<interval&&visible)return;last=t;visible=2;poses++;
  for(let i=0;i<pair.length;i++){
   const q=pair[i],p=path(t,i,anchor),next=path(t+.04,i,anchor),dx=next.x-p.x,dz=next.z-p.z,y=riverSurfaceHeight(p.x,p.z,t,fluid);
   const heading=-Math.atan2(dx,-dz),bob=.0025*Math.sin(t*2.4+i*1.8);
   q.root.position.copy(ringPoint(V(p.x,y-.034+bob,p.z)));q.root.rotation.set(.020*Math.sin(t*1.9+i),heading+yawFor(p.ss),.024*Math.sin(t*1.36+i*2));
   q.head.rotation.set(.045*Math.sin(t*.78+i*1.4),.13*Math.sin(t*.36+i*1.6)+.04*Math.sin(t*2.3+i),.015*Math.sin(t*.68+i));
   q.root.visible=true;
   if(onWake&&t-wakeLast>.8&&Math.hypot(p.x-boat.x,p.z-boat.z)<22){const ws=p.ss-Math.cos(heading)*.18,wx=p.x+Math.sin(heading)*.18;onWake(ws,wx-center(ws),.14);wakes++;}
  }
  if(t-wakeLast>.8)wakeLast=t;
 }
 return {update,stats:()=>({mandarinDucks:pair.length,visible,poses,wakes,triangles:pair.reduce((n,d)=>{d.root.traverse(o=>{if(o.isMesh)n+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;});return n;},0),lotusOnly:true}),pair};
}
