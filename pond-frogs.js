import * as THREE from 'three';
// One small, articulated pond frog at a time. Spawn only on real green
// lotus leaves already in the current scene; long quiet intervals.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
export function createPondFrogs(scene,{world,water,center,half,onRipple,onSplash,rr=(a,b)=>a+Math.random()*(b-a)}){
 const frog=new THREE.Group(),g=new THREE.SphereGeometry(1,12,8);
 const material=(c,r=.72)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
 const olive=material('#70874b'),back=material('#455e35'),belly=material('#c3b88b'),stripe=material('#34462e'),iris=material('#b9a476',.48),pupil=material('#222922',.38);
 function part(mat,x,y,z,sx,sy,sz){const o=new THREE.Mesh(g,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.receiveShadow=true;frog.add(o);return o;}
 const body=part(olive,0,.045,.019,.059,.040,.079);
 part(back,0,.062,.023,.054,.029,.075);part(belly,0,.025,.007,.048,.021,.064);
 part(olive,0,.057,-.049,.061,.035,.047);
 for(const side of [-1,1]){
  part(olive,side*.042,.084,-.056,.021,.022,.023);
  part(iris,side*.047,.089,-.064,.016,.015,.019);
  part(pupil,side*.051,.090,-.075,.011,.0048,.008);
  part(stripe,side*.055,.057,-.035,.007,.009,.038);
 }
 const legs=[-1,1].map(side=>({side,thigh:part(back,0,0,0,1,1,1),shin:part(olive,0,0,0,1,1,1),foot:part(belly,0,0,0,1,1,1),upper:part(olive,0,0,0,1,1,1),fore:part(olive,0,0,0,1,1,1),hand:part(belly,0,0,0,1,1,1)}));
 const Y=new THREE.Vector3(0,1,0),a=new THREE.Vector3(),b=new THREE.Vector3(),d=new THREE.Vector3();
 function limb(o,A,B,r){a.fromArray(A);b.fromArray(B);d.subVectors(b,a);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(Y,d.clone().normalize());o.scale.set(r,d.length()*.60+r*.25,r*.90);}
 function pose(kick,swim,t){
  body.scale.y=.040*(1+.05*Math.sin(t*3.1));
  for(const l of legs){const s=l.side,hip=[s*.044,.037,.061],knee=[s*(.079-.017*kick),.025+.011*kick,.016+.092*kick],ankle=[s*(.058+.023*kick),.014+.008*swim,.095+.111*kick],foot=[s*(.066+.033*kick),.012,.123+.116*kick];
   limb(l.thigh,hip,knee,.024);limb(l.shin,knee,ankle,.012);limb(l.foot,ankle,foot,.010);
   const shoulder=[s*.044,.046,-.050],elbow=[s*.070,.020,-.039+.058*swim],hand=[s*.056,.009,-.084+.064*swim];
   limb(l.upper,shoulder,elbow,.010);limb(l.fore,elbow,hand,.007);
   l.hand.position.set(hand[0],hand[1],hand[2]-.009);l.hand.scale.set(.014,.005,.013);
  }
 }
 scene.add(frog);frog.visible=false;
 let active=null,nextAttempt=8,events=0,splashes=0,swim=0;
 const stop=t=>{frog.visible=false;active=null;nextAttempt=t+rr(27,52);};
 function reset(t=0){active=null;frog.visible=false;nextAttempt=t+rr(7,15);}
 function spawn(viewer,t,boat,sites){
  // Stay ahead of the viewer, close enough for a real 15-cm frog to
  // read on the leaf, but never appear right beneath the camera.
  const candidates=[];
  for(const site of sites.values()){
   const s=-site.z,ds=s-viewer,dx=site.x-boat.x;
   if(ds<4.5||ds>14||Math.abs(dx)>13.5||site.r<.26||site.h>.88)continue;
   const off=site.x-center(s),side=Math.sign(off)||1,tx=site.x-side*.91,tz=site.z-.32,ts=-tz;
   if(Math.abs(tx-center(ts))>half(ts)-.48)continue;
   candidates.push({site,tx,tz,side,score:Math.abs(ds-8)+Math.abs(dx)*.24});
  }
  if(!candidates.length){nextAttempt=t+3.5;return;}
  candidates.sort((a,b)=>a.score-b.score);
  const q=candidates[Math.floor(rr(0,Math.min(5,candidates.length)))],st=q.site;
  active={id:st.id,x:st.x,z:st.z,y:st.h+.008,tx:q.tx,tz:q.tz,birth:t,rest:rr(2.4,4.7),jump:rr(.48,.66),duration:rr(3.4,5.2),side:q.side,entered:false,lastRipple:-100};
  events++;frog.visible=true;
 }
 function update(viewer,t,boat,sites,dt){
  if(!active){if(t>=nextAttempt)spawn(viewer,t,boat,sites);return;}
  const q=active,elapsed=t-q.birth;
  if(Math.abs(-q.z-viewer)>22||elapsed>q.rest+q.jump+q.duration+1.0){stop(t);return;}
  let x=q.x,z=q.z,y=q.y,dirX=q.tx-q.x,dirZ=q.tz-q.z,kick=0,swimming=0,pitch=0;
  if(elapsed<q.rest){const st=sites.get(q.id);if(!st){stop(t);return;}
   q.x=x=st.x;q.z=z=st.z;q.y=y=st.h+.008;
   kick=.07*Math.max(0,Math.sin(elapsed*2.1));
  }else if(elapsed<q.rest+q.jump){
   const u=clamp((elapsed-q.rest)/q.jump,0,1);x=q.x+(q.tx-q.x)*u;z=q.z+(q.tz-q.z)*u;
   y=q.y*(1-u)+(water(x,z,t)-.008)*u+.26*4*u*(1-u);
   kick=Math.sin(Math.PI*u*.80);pitch=-.13+.48*u;
  }else{
   if(!q.entered){q.entered=true;splashes++;onSplash(q.tx,q.tz);onRipple(q.tx,q.tz,.56);}
   const u=clamp((elapsed-q.rest-q.jump)/q.duration,0,1);
   const cycle=(elapsed-q.rest-q.jump)*2.2,stroke=.5+.5*Math.sin(cycle*Math.PI*2);
   // Swim along the inner edge of the lotus bed, head barely above water,
   // with asymmetrical extension/recovery visible just beneath the surface.
   x=q.tx-q.side*.45*smooth(u);z=q.tz-1.65*u+.045*Math.sin(cycle*Math.PI*2);
   const ss=-z;x=clamp(x,center(ss)-half(ss)+.46,center(ss)+half(ss)-.46);
   dirX=-q.side*.45;dirZ=-1.65;swimming=1;kick=stroke;
   y=water(x,z,t)-.045+.014*Math.sin(cycle*Math.PI*2);
   if(elapsed-q.rest-q.jump>q.duration)y-=.13*smooth(elapsed-q.rest-q.jump-q.duration);
   if(t-q.lastRipple>.65&&u<1){q.lastRipple=t;onRipple(x,z,.18);swim++;}
  }
  const point=world(x,y,z),head=world(x+dirX,y,z+dirZ);
  frog.position.copy(point);frog.rotation.set(pitch,Math.atan2(-(head.x-point.x),-(head.z-point.z)),0);
  pose(kick,swimming,t);frog.visible=true;
 }
 return {update,reset,stats:()=>({active:!!active,encounters:events,jumps:splashes,swimRipples:swim}),frog};
}
