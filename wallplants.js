import * as THREE from 'three';
// Small moss cushions and pinnate ferns, rooted into the actual stone joints.
const PI=Math.PI,TAU=2*PI;
export function makeWallPlants(scene,sites){
 let seed=84176;const r=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},rr=(a,b)=>a+(b-a)*r();
 function geo(P,C,I){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g}
 // Moss is a low relief cluster of tiny irregular cushions with seamed, multiple tones.
 const P=[],C=[],I=[];
 for(let i=0;i<28;i++){
  const angle=rr(0,TAU),rad=rr(0,.12),x=Math.cos(angle)*rad,y=Math.sin(angle)*rad*.7,z=rr(.001,.009),sx=rr(.022,.058),sy=rr(.015,.039),base=P.length/3;
  const col=new THREE.Color(['#587130','#526c33','#667742','#354b2b','#71834b'][i%5]);
  for(let k=0;k<=6;k++){let a=k*TAU/6;P.push(x+Math.cos(a)*sx,y+Math.sin(a)*sy,z+rr(0,.012));C.push(col.r,col.g,col.b)}
  P.push(x,y,z+.009);C.push(col.r*.8,col.g*.9,col.b*.8);for(let k=0;k<6;k++)I.push(base+k,base+k+1,base+7);
 }
 const mossG=geo(P,C,I);
 const F=[],FC=[],FI=[];
 // Every frond has a curved central rachis and individually shaped paired leaflets.
 for(let b=0;b<8;b++){
  const a=rr(0,TAU),length=rr(.14,.29),spread=rr(.11,.25),axisX=Math.cos(a),axisZ=Math.sin(a),color=new THREE.Color(['#326d30','#527f38','#608b3b','#438039'][b%4]);
  const spine=t=>new THREE.Vector3(axisX*spread*t*t,length*(.52*Math.sin(t*PI)-.82*t*t),.014+Math.abs(axisZ)*spread*Math.sin(t*PI*.72));
  for(let j=1;j<=10;j++){
   const t=j/11,root=spine(t),leafLen=.065*Math.pow(Math.sin(t*PI),.65);
   for(const side of [-1,1]){
    const tip=root.clone().add(new THREE.Vector3(-axisZ*leafLen*side,.018+(1-t)*.017,axisX*leafLen*side+.008));
    const mid=root.clone().lerp(tip,.50),width=.018*Math.sin(t*PI)+.005,ix=F.length/3;
    for(const p of [root,mid.clone().add(new THREE.Vector3(axisX*width,-width*.35,Math.abs(axisZ)*width)),tip,mid.clone().add(new THREE.Vector3(-axisX*width,width*.35,-Math.abs(axisZ)*width))]){F.push(p.x,p.y,p.z);let c=color.clone().multiplyScalar(rr(.84,1.13));FC.push(c.r,c.g,c.b)}
    FI.push(ix,ix+1,ix+2,ix,ix+2,ix+3);
   }
   const next=spine((j+1)/11);
   const x0=F.length/3;for(const p of [root.clone().add(new THREE.Vector3(.003,0,0)),root.clone().add(new THREE.Vector3(-.003,0,0)),next.clone().add(new THREE.Vector3(.003,0,0)),next.clone().add(new THREE.Vector3(-.003,0,0))]){F.push(p.x,p.y,p.z);FC.push(.16,.22,.08)}
   FI.push(x0,x0+1,x0+2,x0+1,x0+3,x0+2);
  }
 }
 const fernG=geo(F,FC,FI);
 // Ivy creeps down the stone face, hugging its contour, with tiny leaf lobes
 // pointing down or sideways rather than upright stems sprouting from flat stone.
 const V=[],VC=[],VI=[];
 for(let i=0;i<4;i++){const len=rr(.17,.42),x0=rr(-.05,.05),side=i%2?-1:1;
  function stem(t){return new THREE.Vector3(x0+side*.075*t+.025*Math.sin(t*9+i),-len*t,.010+.012*Math.sin(t*PI));}
  for(let j=0;j<11;j++){const t=j/11,a=stem(t),b=stem((j+1)/11),id=V.length/3;
    for(const q of [a.clone().add(new THREE.Vector3(.002,0,0)),a.clone().add(new THREE.Vector3(-.002,0,0)),b.clone().add(new THREE.Vector3(.002,0,0)),b.clone().add(new THREE.Vector3(-.002,0,0))]){V.push(q.x,q.y,q.z);VC.push(.12,.15,.055)}VI.push(id,id+1,id+2,id+1,id+3,id+2);
    if(j%2===0)continue;
    for(const sign of [-1,1]){const center=a.clone().add(new THREE.Vector3(sign*rr(.019,.039),-.015,.006)),w=rr(.022,.041),h=rr(.032,.052),n=7,base=V.length/3,col=new THREE.Color(['#49632f','#567b36','#3d5a31','#668448'][(i+j)%4]);
      V.push(center.x,center.y,center.z+.011);VC.push(col.r*.92,col.g*.95,col.b*.92);
      for(let z=0;z<=n;z++){const angle=z/n*TAU,r2=z%2===0?1:.67;V.push(center.x+Math.cos(angle)*w*r2,center.y+Math.sin(angle)*h*r2,center.z);VC.push(col.r,col.g,col.b);if(z<n)VI.push(base,base+1+z,base+2+z)}
    }
  }
 }
 const vineG=geo(V,VC,VI);
 // Southern maidenhair: arching black stipes, twice-divided triangular
 // fronds and distinctly wedge-based, lobed, radiating pale-green pinnules.
 const A=[],AC=[],AI=[],black=new THREE.Color('#352a24');
 function wire(a,b,w){const id=A.length/3,d=b.clone().sub(a),u=new THREE.Vector3(-d.y,d.x,0).normalize().multiplyScalar(w);if(u.lengthSq()<1e-12)u.set(w,0,0);
  for(const p of [a.clone().add(u),a.clone().sub(u),b.clone().add(u),b.clone().sub(u)]){A.push(p.x,p.y,p.z);AC.push(black.r,black.g,black.b)}AI.push(id,id+1,id+2,id+1,id+3,id+2);}
 function fan(base,dir,size,col,twist){const id=A.length/3,n=9,axis=dir.clone().normalize(),across=new THREE.Vector3(-axis.y,axis.x,twist).normalize();
  A.push(base.x,base.y,base.z);AC.push(col.r*.76,col.g*.86,col.b*.70);
  // Broad curved distal margin with irregular rounded notches, narrow cuneate base.
  for(let k=0;k<=n;k++){const angle=(k/n-.5)*2.08,notch=k%3===1?.86:k%3===2?.97:1.01,r=size*notch,v=base.clone().addScaledVector(axis,r*Math.cos(angle)).addScaledVector(across,r*Math.sin(angle)*.96);
   v.z+=.0025*Math.sin(k*PI/n);A.push(v.x,v.y,v.z);const shade=.91+.15*Math.cos(k*PI/n)+rr(-.03,.03);AC.push(col.r*shade,col.g*shade,col.b*shade);if(k<n)AI.push(id,id+1+k,id+2+k);
  }
 }
 const palette=['#75974c','#90ae64','#82a35d','#688743','#93ae67','#7b9d58','#71934e'];
 for(let j=0;j<6;j++){
  const a=-1.22+j*.488+rr(-.18,.18),len=rr(.24,.39),dx=Math.sin(a)*len*.86,reach=rr(.14,.28),lift=rr(.10,.22),hang=rr(.04,.18),col=new THREE.Color(palette[j]);
  const spine=t=>new THREE.Vector3(dx*t*t,lift*Math.sin(t*PI*.82)-hang*t*t*t,.009+reach*Math.sin(t*PI*.66));
  for(let k=0;k<12;k++)wire(spine(k/12),spine((k+1)/12),.00125*(1-k/18));
  for(let k=0;k<4;k++){
   for(const side of [-1,1]){
    const t=.27+k*.174+(side===1?.018:0),base=spine(t),tangent=spine(t+.025).sub(spine(t-.025)).normalize();
    let across=new THREE.Vector3(-tangent.y,tangent.x,rr(-.15,.15)).normalize().multiplyScalar(side);
    const branchLen=rr(.047,.076)*(1-(t-.26)*.91),out=across.clone().multiplyScalar(.84).addScaledVector(tangent,.48).normalize();
    const branch=u=>base.clone().addScaledVector(out,branchLen*u).addScaledVector(tangent,.020*u*u).add(new THREE.Vector3(0,-.008*u*u,.009*Math.sin(u*PI)));
    for(let n=0;n<3;n++)wire(branch(n/3),branch((n+1)/3),.00076*(1-n/8));
    for(let n=1;n<=2;n++){
     const u=n/3,b=branch(u);
     for(const sign of [-1,1]){
      const dir=out.clone().multiplyScalar(.62).addScaledVector(tangent,sign*.66).normalize(),tip=b.clone().addScaledVector(dir,.009+rr(0,.004));wire(b,tip,.0005);
      const shade=col.clone().multiplyScalar(rr(.90,1.09));fan(tip,dir,rr(.013,.022)*(1-.28*t),shade,rr(-.65,.65));
     }
    }
    fan(branch(1),out,rr(.013,.021),col,rr(-.4,.4));
   }
  }
  fan(spine(1),spine(1).sub(spine(.95)),.017,col,.2);
 }
 const adiantumG=geo(A,AC,AI);
 let mossSites=sites.filter(q=>q.p[1]>.035),ferns=mossSites.filter(q=>q.fern&&q.p[1]>.16&&r()<.70),vines=[],adiantum=mossSites.filter(q=>q.p[1]>.18&&r()<(q.p[1]<1.3?.39:.19));
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96,side:THREE.DoubleSide}),moss=new THREE.InstancedMesh(mossG,mat,mossSites.length),fern=new THREE.InstancedMesh(fernG,mat,ferns.length),vine=new THREE.InstancedMesh(vineG,mat,vines.length),maidenhair=new THREE.InstancedMesh(adiantumG,new THREE.MeshStandardMaterial({color:'#dfe4d3',vertexColors:true,roughness:.98,metalness:0,side:THREE.DoubleSide}),adiantum.length),o=new THREE.Object3D();
 function place(arr,m,fern0){for(let i=0;i<arr.length;i++){const q=arr[i],N=new THREE.Vector3(...q.n).normalize();if(N.lengthSq()<.1)N.set(0,0,1);o.position.set(...q.p).addScaledVector(N,fern0?.012:.009);o.rotation.set(0,Math.atan2(N.x,N.z),0);if(!fern0)o.rotateZ(rr(-PI,PI));else if(fern0===2||fern0===3)o.rotateZ(rr(-.17,.17));o.scale.setScalar(q.size*(fern0===3?rr(1.02,1.40):fern0?rr(.58,.98):rr(.75,1.23)));o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();m.userData.bankBuilt=true;m.receiveShadow=true;scene.add(m)}
 place(mossSites,moss,false);place(ferns,fern,true);if(vines.length)place(vines,vine,2);place(adiantum,maidenhair,3);return{moss:mossSites.length,ferns:ferns.length,vines:vines.length,maidenhair:adiantum.length};
}
