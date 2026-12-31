import {makeAvianFoot,poseAvianFoot} from './avian-foot.js?v=9931';
import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=(a,b,x)=>{let u=clamp((x-a)/(b-a));return u*u*(3-2*u)},lerp=(a,b,t)=>a+(b-a)*t;
const white=new THREE.MeshStandardMaterial({color:'#f6f4ec',roughness:.83}),soft=new THREE.MeshStandardMaterial({color:'#f2efe4',roughness:.9,side:THREE.DoubleSide}),featherWhite=new THREE.MeshStandardMaterial({color:'#fcfaf2',roughness:.82,side:THREE.DoubleSide}),black=new THREE.MeshStandardMaterial({color:'#272b2b',roughness:.80}),yellow=new THREE.MeshStandardMaterial({color:'#d2b54d',roughness:.75}),iris=new THREE.MeshStandardMaterial({color:'#d9c481',roughness:.48}),pupil=new THREE.MeshStandardMaterial({color:'#172022',roughness:.36});
const sphere=new THREE.SphereGeometry(1,20,14),cylinder=new THREE.CylinderGeometry(1,1,1,8),cone=new THREE.CylinderGeometry(.04,1,1,10);
function ell(p,mt,x,y,z,sx,sy,sz){let o=new THREE.Mesh(sphere,mt);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o}
function bone(p,mat=black,g=cylinder){const o=new THREE.Mesh(g,mat);p.add(o);return o;}
function segment(o,a,b,r){let d=b.clone().sub(a);o.position.copy(a).lerp(b,.5);o.scale.set(r,d.length(),r);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());}
// Curved, narrow feather with rounded tip and embossed shaft. Long flight
// feathers overlap like shingles, not separate rigid rectangular paddles.
function feather(g,a,b,width,camber=0,mt=featherWhite){
 const P=[],I=[],d=b.clone().sub(a),side=V(-d.z,0,d.x).normalize(),n=7;
 for(let i=0;i<=n;i++){const t=i/n,c=a.clone().lerp(b,t),w=width*Math.pow(Math.sin(Math.PI*t),.63);c.y+=camber*Math.sin(Math.PI*t);for(let j=0;j<3;j++){const f=j-1,q=c.clone().addScaledVector(side,w*f);q.y-=.010*f*f*Math.sin(Math.PI*t);P.push(...q.toArray());}if(i<n){let k=i*3;I.push(k,k+3,k+1,k+1,k+3,k+4,k+1,k+4,k+2,k+2,k+4,k+5);}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setIndex(I);geo.computeVertexNormals();g.add(new THREE.Mesh(geo,mt));
}
function bodyShell(p){
 const rings=[[-.207,.008,.009,.345],[-.17,.055,.045,.342],[-.105,.087,.076,.350],[0,.097,.091,.365],[.095,.084,.081,.374],[.151,.052,.056,.388],[.177,.014,.018,.399]],P=[],I=[],n=18;
 for(let j=0;j<rings.length;j++){const [z,rx,ry,y]=rings[j];for(let i=0;i<=n;i++){let a=i/n*TAU;P.push(rx*Math.cos(a),y+ry*Math.sin(a),z);if(j<rings.length-1&&i<n){let k=j*(n+1)+i,b=k+n+1;I.push(k,k+1,b,k+1,b+1,b)}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();p.add(new THREE.Mesh(g,white));
}
function neckMesh(p){
 const n=19,N=10,P=new Float32Array((n+1)*(N+1)*3),I=[];
 for(let j=0;j<n;j++)for(let k=0;k<N;k++){const a=j*(N+1)+k,b=a+N+1;I.push(a,a+1,b,b,a+1,b+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3).setUsage(THREE.DynamicDrawUsage));g.setIndex(I);const o=new THREE.Mesh(g,white);o.frustumCulled=false;p.add(o);return {g,n,N};
}
function shapeNeck(neck,points){
 const curve=new THREE.CatmullRomCurve3(points),{g,n,N}=neck,a=g.attributes.position;
 for(let j=0;j<=n;j++){const t=j/n,c=curve.getPoint(t),tangent=curve.getTangent(t),u=V(1,0,0),v=tangent.clone().cross(u).normalize(),r=.045*Math.pow(1-t,1.75)+.019;for(let k=0;k<=N;k++){const ang=k/N*TAU,q=c.clone().addScaledVector(u,r*Math.cos(ang)*.86).addScaledVector(v,r*Math.sin(ang));a.setXYZ(j*(N+1)+k,q.x,q.y,q.z);}}
 a.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
}
export function createEgret(){
 const p=new THREE.Group(),body=new THREE.Group();p.add(body);bodyShell(body);
 const neck=neckMesh(body),head=new THREE.Group();body.add(head);
 ell(head,white,0,0,.005,.034,.042,.055);
 const bill=bone(head,black,cone);segment(bill,V(0,-.003,.045),V(0,-.022,.164),.013);
 const gape=bone(head,black,cone);segment(gape,V(0,-.015,.040),V(0,-.022,.163),.0075);
 for(const sign of [-1,1]){ell(head,iris,sign*.030,.012,.024,.0075,.008,.0075);ell(head,pupil,sign*.034,.012,.025,.005,.0045,.0045);}
 // The delicate head plumes and long scapulars are subtly swept back.
 for(let i=0;i<2;i++)feather(head,V((i-.5)*.012,.034,-.020),V((i-.5)*.024,.025,-.113-i*.016),.004,.003,soft);
 for(let i=0;i<5;i++)feather(body,V((i-2)*.021,.39,-.075),V((i-2)*.025,.335,-.235+Math.abs(i-2)*.012),.018,.008,soft);
 const wings=[],legs=[];
 for(const side of [-1,1]){
  const folded=new THREE.Group();body.add(folded);
  ell(folded,soft,side*.073,.367,-.031,.043,.069,.137);
  for(let j=0;j<8;j++)feather(folded,V(side*(.081+.003*j),.414-.008*j,.080-.007*j),V(side*(.064+.003*j),.333-.004*j,-.184-j*.004),.019,.017,featherWhite);
  const shoulder=new THREE.Group(),wrist=new THREE.Group();shoulder.position.set(side*.064,.395,.051);wrist.position.set(side*.245,.012,-.015);body.add(shoulder);shoulder.add(wrist);
  // rounded shoulder and sculpted leading edge; compact elbow, broad
  // secondaries and ten graduated primaries from the outer wrist.
  ell(shoulder,soft,side*.112,.017,.002,.147,.034,.073);
  for(let j=0;j<10;j++){const u=j/9,x=.012+.222*u;feather(shoulder,V(side*x,.010,.055-.036*u),V(side*(x+.038),-.007,-.188+.038*u),.028-.005*u,.021,featherWhite)}
  ell(wrist,soft,side*.065,.004,.000,.11,.023,.055);
  for(let j=0;j<10;j++){const u=j/9,root=V(side*(.004+.105*u),0,.035-.067*u),tip=V(side*(.112+.137*Math.sin(u*Math.PI*.61)), -.011-.008*u,-.187+.158*u);feather(wrist,root,tip,.025-.006*u,.016,featherWhite)}
  wings.push({side,folded,shoulder,wrist});
  const upper=bone(body),lower=bone(body),ankle=bone(body,yellow),foot=makeAvianFoot(body,yellow,'egret');legs.push({side,upper,lower,ankle,foot});
 }
 const rig={p,body,neck,head,wings,legs};poseEgret(rig,0,0,0);return rig;
}
export function poseEgret(r,t,phase,progress=0){
 // progress=0 means roosting. Transitions around the flight loop flex
 // neck, legs and wings continuously. The gliding envelope is gradual.
 const flying=progress>0&&progress<1,air=flying?smooth(0,.095,progress)*(1-smooth(.87,1,progress)):0,open=flying?smooth(0,.042,progress)*(1-smooth(.95,1,progress)):0;
 const look=(1-air)*(.50+.50*Math.sin(t*.58+phase)),forage=(1-air)*Math.pow(Math.max(0,Math.sin(t*.31+phase)),3);
 const upright=[V(0,.382,.106),V(0,.441,.179),V(0,.527,.115),V(0,.609,.103),V(0,.643,.178)],flight=[V(0,.382,.106),V(0,.469,.159),V(0,.482,.088),V(0,.430,.146),V(0,.430,.253)];
 const points=upright.map((q,j)=>q.clone().lerp(flight[j],air).add(V((j/4)**2*.018*Math.sin(t*.42+phase)*(1-air),-forage*.083*(j/4)**1.8,forage*.068*(j/4)**2)));
 shapeNeck(r.neck,points);r.head.position.copy(points.at(-1));r.head.rotation.set(.09+forage*.36,look*.19-.095,0);
 const gliding=flying?smooth(.13,.25,progress)*(1-smooth(.74,.87,progress))*smooth(.27,.79,.5+.5*Math.sin(t*.82+phase)):0,stroke=t*TAU*2.55+phase,beat=Math.sin(stroke)+.14*Math.sin(stroke*2-.60),amp=(1-gliding)*.87;
 r.body.rotation.x=air*(.06+.05*Math.sin(stroke))+(1-air)*forage*.05;
 r.body.rotation.z=air*.10*Math.sin(progress*TAU);
 for(const w of r.wings){const side=w.side;w.folded.visible=open<.12;w.shoulder.visible=open>=.12;
  w.shoulder.rotation.z=side*lerp(-1.28,.12+amp*beat,open);
  w.shoulder.rotation.y=side*lerp(.92,.11-.12*(1-gliding)*Math.sin(stroke-.48),open);
  w.shoulder.rotation.x=lerp(0,.065*(1-gliding)*Math.cos(stroke),open);
  w.wrist.rotation.z=side*lerp(-.60,.10+.40*(1-gliding)*Math.sin(stroke-.83),open);
  w.wrist.rotation.y=side*lerp(.95,.19+.20*(1-gliding)*Math.sin(stroke-.70),open);
 }
 for(const l of r.legs){const x=l.side*.039,A=V(x,.324,-.020),K=V(x,.182,-.052).lerp(V(x,.321,-.205),air),F=V(x,.036,.021).lerp(V(x,.294,-.408),air),T=F.clone().add(V(0,-.003,.014*(1-air)-.022*air));segment(l.upper,A,K,.008);segment(l.lower,K,F,.0058);segment(l.ankle,F,T,.006);
  poseAvianFoot(l.foot,T,air,l.side);
 }
}
