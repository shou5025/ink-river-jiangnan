import * as THREE from 'three';
// Original 3D maple leaf with serrated lobes, cupped lamina, main and
// secondary veins and a slender petiole. Geometry is in XY, thickness in Z.
export function makeMapleLeaf(){
 const outline=[
 [0,-.058],[-.018,-.052],[-.035,-.043],[-.060,-.058],[-.057,-.024],[-.094,-.021],[-.079,.001],[-.101,.022],[-.068,.027],[-.077,.063],[-.044,.047],[-.036,.081],[-.016,.063],[0,.112],[.014,.086],[.025,.060],[.047,.078],[.052,.046],[.081,.064],[.069,.032],[.099,.025],[.075,.004],[.091,-.017],[.054,-.022],[.060,-.052],[.031,-.043],[.019,-.058]
 ];
 const P=[],C=[],I=[],rings=7,N=outline.length*3;
 function zAt(x,y){return .008*Math.sin(x*28+y*21)+.005*(x*x/.011)+.003*Math.cos(y*51);}
 const rim=[];
 for(let k=0;k<outline.length;k++){let a=outline[k],b=outline[(k+1)%outline.length];for(let j=0;j<3;j++){let q=j/3,x=a[0]+(b[0]-a[0])*q,y=a[1]+(b[1]-a[1])*q;if(j===1){x*=.964;y*=.964;}rim.push([x,y]);}}
 for(let j=0;j<=rings;j++)for(let k=0;k<=N;k++){
  const r=j/rings,q=rim[k%N],x=q[0]*r,y=.002+(q[1]-.002)*r,z=zAt(x,y);P.push(x,y,z);
  const shade=.84+.11*Math.sin(x*82+y*46)+.045*Math.cos(x*190-y*73)-.12*Math.pow(r,5);
  C.push(shade,shade*.95,shade*.82);
  if(j<rings&&k<N){const a=j*(N+1)+k,b=a+N+1;I.push(a,b,a+1,b,b+1,a+1);}
 }
 function line(a,b,width,color){const d=new THREE.Vector2(b[0]-a[0],b[1]-a[1]).normalize(),u=[-d.y*width,d.x*width],id=P.length/3;
  for(const [p,sign] of [[a,-1],[a,1],[b,-1],[b,1]]){const x=p[0]+u[0]*sign,y=p[1]+u[1]*sign;P.push(x,y,zAt(x,y)+.0008);C.push(...color);}I.push(id,id+1,id+2,id+1,id+3,id+2);}
 const base=[0,-.055],ends=[[-.058,-.037],[-.089,.019],[-.070,.059],[0,.108],[.076,.060],[.091,.023],[.058,-.043]];
 for(let j=0;j<ends.length;j++){let tip=ends[j],mid=[base[0]*.42+tip[0]*.58,base[1]*.42+tip[1]*.58];line(base,mid,.0010,[.56,.49,.38]);line(mid,tip,.00045,[.61,.53,.39]);
  for(let k=1;k<=3;k++){let t=k*.21,root=[base[0]+(tip[0]-base[0])*t,base[1]+(tip[1]-base[1])*t],dx=tip[0]-base[0],dy=tip[1]-base[1],l=.012*(1-t);for(const side of [-1,1]){let end=[root[0]+dx*.12+side*dy*l/.15,root[1]+dy*.12-side*dx*l/.15];line(root,end,.00042,[.65,.56,.43]);}}
 }
 line([-.001,-.056],[.003,-.103],.0015,[.51,.41,.29]);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;
}
export function makeCurvedPetal(){
 const P=[],C=[],I=[],n=16,w=8;
 for(let j=0;j<=n;j++){const t=j/n,y=-.035+.099*t,span=.044*Math.pow(Math.sin(t*Math.PI),.70)+.0006;
  for(let k=0;k<=w;k++){const u=k/w*2-1,x=u*span,z=.012*(t*t+.8*u*u*Math.sin(Math.PI*t))+.003*Math.sin(t*6+u*2);P.push(x,y,z);
   let r=.88+.12*t,g=.70+.22*(1-t)+.026*Math.cos(u*11),b=.77+.18*(1-t);C.push(r,g,b);
   if(j<n&&k<w){const a=j*(w+1)+k,b=a+w+1;I.push(a,b,a+1,b,b+1,a+1);}
  }
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;
}

// Long lanceolate willow leaf or softly serrated oval autumn leaf.
// Both have a tapered petiole, midrib and cupped lamina.
export function makeSimpleLeaf(willow=false){
 const P=[],C=[],I=[],n=22,w=6,L=willow?.102:.110,maxW=willow?.0105:.029;
 for(let j=0;j<=n;j++){
  const t=j/n,y=L*(t-.42),span=maxW*Math.pow(Math.sin(t*Math.PI),willow?.73:.78)*(1+.035*Math.sin(j*2.8))+.0001;
  for(let k=0;k<=w;k++){const u=k/w*2-1,x=u*span+.004*Math.sin(t*3.14),z=.004*(u*u)+.007*t*t+.002*Math.sin(t*5);P.push(x,y,z);
   const rib=Math.abs(u)<.08?.82:1,shade=(.85+.10*Math.cos(t*8+u*3))*rib;
   C.push(shade,shade*.97,shade*.86);if(j<n&&k<w){const a=j*(w+1)+k,b=a+w+1;I.push(a,b,a+1,b,b+1,a+1);}
  }
 }
 const j=P.length/3;P.push(-.001,-L*.42,0,.001,-L*.42,0,-.001,-L*.42-.012,0,.001,-L*.42-.012,0);for(let a=0;a<4;a++)C.push(.65,.59,.38);I.push(j,j+2,j+1,j+1,j+2,j+3);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;
}

// Ginkgo biloba: a fan-shaped lamina with a central cleft, fine radiating
// dichotomous veins, tapered petiole and subtle cupping.
export function makeGinkgoLeaf(){
 const P=[],C=[],I=[],n=22,rows=5;
 function rim(a){const notch=1-.22*Math.exp(-Math.pow(a/.13,2));return .048*notch*(1+.035*Math.cos(a*13));}
 for(let r=0;r<=rows;r++)for(let i=0;i<=n;i++){
  const a=(i/n-.5)*2.45,f=r/rows,rg=rim(a)*f,x=Math.sin(a)*rg,y=Math.cos(a)*rg-.018,z=.004*Math.sin(a*2.3)*f+.005*f*f;
  P.push(x,y,z);const v=.89+.11*Math.cos(i*2.2)*f-.08*f*f*f;C.push(v,v*.97,v*.83);
  if(r<rows&&i<n){const q=r*(n+1)+i,b=q+n+1;I.push(q,b,q+1,b,b+1,q+1);}
 }
 const base=P.length/3;P.push(-.001,-.018,0,.001,-.018,0,-.001,-.041,0,.001,-.041,0);for(let i=0;i<4;i++)C.push(.60,.48,.25);I.push(base,base+2,base+1,base+1,base+2,base+3);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;
}
