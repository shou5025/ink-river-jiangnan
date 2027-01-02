import * as THREE from 'three';
// Hydrangea macrophylla: irregular hemispheres of individual four-sepal
// florets, broad toothed leaves, visible stems and subtle tonal variations.
export function makeHydrangea(seed=318,palette=['#8b9ecb','#a6b3dd','#7586b8'],lod=false,slopeFlowerScale=.9){
 const slope=typeof lod==='string'&&lod.startsWith('slope'),compact=typeof lod==='string'&&lod.includes('-compact'),distant=typeof lod==='string'&&lod.includes('-distant'),simple=compact||distant,leafy=lod==='slope-leafy'||lod==='slope-green'||lod==='slope-mixed'||simple,green=typeof lod==='string'&&lod.includes('green');
 const P=[],C=[],I=[],UV=[],flowerHeads=[],headIds=[],bentHeads=[];const shapeSeed=seed;let activeHead=-1;const r=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},rr=(a,b)=>a+(b-a)*r(),pick=a=>a[Math.floor(r()*a.length)];
 const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
 function point(p,c,u=.065,v=.5){P.push(p.x,p.y,p.z);const lift=slope?(activeHead>=0?1.10:1.12):1;C.push(c.r*lift,c.g*lift,c.b*lift);UV.push(u,v);headIds.push(activeHead);}
 function stem(a,b,w,col){const d=b.clone().sub(a),u=vec(0,1,0).cross(d).normalize();if(u.lengthSq()<.01)u.set(1,0,0);const v=d.clone().normalize().cross(u),n=P.length/3;
  const sides=distant?3:5;for(let i=0;i<=sides;i++){let t=i*Math.PI*2/sides;for(const q of [a,b])point(q.clone().addScaledVector(u,w*Math.cos(t)).addScaledVector(v,w*Math.sin(t)),col);if(i<sides){const j=n+i*2;I.push(j,j+1,j+2,j+1,j+3,j+2);}}
 }
 const greens=['#4c7d36','#5e9445','#79a35b','#39683b','#88aa61','#558046'];
 function leaf(base,angle,len){
  len*=slope?.53:.72;
  const d=vec(Math.cos(angle),rr(.06,.40),Math.sin(angle)).normalize(),u=vec(-Math.sin(angle),0,Math.cos(angle)),color=new THREE.Color(pick(greens)),n=P.length/3,rows=distant?2:compact?3:slope?6:lod?6:8,cols=simple?1:slope?2:lod?3:4;
  const tilt=rr(-.055,.055),droop=rr(.035,.084);
  for(let j=0;j<=rows;j++){const t=j/rows,wide=len*.40*Math.pow(Math.sin(Math.PI*t),.73)*(j%2?.83:1);
   for(let k=0;k<=cols;k++){const f=(k/cols-.5)*2,p=base.clone().addScaledVector(d,len*t).addScaledVector(u,wide*f);p.y+=.026*Math.sin(Math.PI*t)-droop*t*t-.021*f*f*Math.sin(Math.PI*t)+tilt*f*t;point(p,color.clone().multiplyScalar(Math.abs(f)<.01?1.12:.88+.12*Math.sin(t*Math.PI)+rr(-.035,.035)),.17+.27*k/cols,.06+.88*t);}
   if(j<rows)for(let k=0;k<cols;k++){const a=n+j*(cols+1)+k,b=a+cols+1;I.push(a,b,a+1,b,b+1,a+1);}
  }
 }
 // Open foliage and alpha-cut individual four-sepal florets are the
 // visible shrub at every LOD. Even distant heads have gaps between flowers;
 // no opaque green or flower-coloured sphere underneath.
 const stemColor=new THREE.Color('#737b39');
 // The species is a woody deciduous shrub, not a set of isolated cut stems.
 // Build a lower canopy of broad overlapping leaves from branching shoots.
 for(let j=0;j<(distant?8:compact?10:leafy?13:slope?10:lod?13:18);j++){
  const a=j*2.39996+rr(-.22,.22),dist=rr(.09,.25),top=vec(Math.cos(a)*dist,rr(.20,.36),Math.sin(a)*dist);
  stem(vec(0,.035,0),top,.005,stemColor);
  for(let q=0;q<(distant?2:slope?2:lod?2:3);q++){const p=top.clone().multiplyScalar(.58+.18*q);leaf(p,a+rr(-.65,.65)+q*.93,rr(.18,leafy?.33:.246));leaf(p,a+Math.PI+rr(-.55,.55),rr(.15,leafy?.30:.21));}
 }

 for(let j=0;j<(green?0:leafy?3:5);j++){
  const branchStart=P.length;let angle=j*2.4+rr(-.25,.25),dist=j===0?0:rr(.08,.22),h=rr(.26,leafy?.31:.35)+(j===0?.025:0),head=vec(Math.cos(angle)*dist,h,Math.sin(angle)*dist);
  stem(vec(0,0,0),head,.008,stemColor);for(let k=0;k<(simple?1:slope?2:4);k++){const a=head.clone().multiplyScalar(.43+k*.17);leaf(a,angle+k*2.2,rr(.16,.245));leaf(a,angle+k*2.2+Math.PI,rr(.14,.22));}
  // Uppermost leaves cradle the flower head; only the top of the
  // flower cluster projects above the shrub instead of a bare stalk.
  for(let k=0;k<(simple?1:slope?2:4);k++){const a=angle+k*Math.PI*.5+rr(-.20,.20),b=head.clone().add(vec(0,-rr(.025,.062),0));leaf(b,a,rr(.14,.20));}
  const radius=rr(.070,.105),florets=distant?32:compact?48:leafy?64:slope?64:lod?62:88,headPalette=Array.isArray(palette[0])?pick(palette):palette;const flowerScale=slope?slopeFlowerScale:1,flowerStart=P.length;flowerHeads.push(head.clone().add(vec(0,radius*.98*flowerScale,0)));activeHead=j;
  for(let k=0;k<florets;k++){
   const a=k*2.39996+rr(-.24,.24),y=-.43+1.43*(k+.5)/florets,rho=Math.sqrt(1-y*y),normal=vec(Math.cos(a)*rho,y,Math.sin(a)*rho),c=head.clone().addScaledVector(normal,radius*rr(.84,1.07)),u=vec(0,1,0).cross(normal).normalize(),v=normal.clone().cross(u),sz=rr(.0085,.012)*(distant?1.40:compact?1.20:slope?1.03:lod?1.06:1),color=new THREE.Color(pick(headPalette)).multiplyScalar(1.22);
   // Individual curved five-vertex florets: the alpha-masked overlay
   // supplies four fine sepals, with curved normals catching scene light.
   // They are arranged in three dimensions all over the round flower head.
   const rot=rr(0,Math.PI/2),d=u.clone().multiplyScalar(Math.cos(rot)).addScaledVector(v,Math.sin(rot)),w=normal.clone().cross(d);
   const cr=sz*1.35,base=P.length/3;
   if(!simple)point(c.clone().addScaledVector(normal,.004),color,.75,.5);
   for(const [x,z,tu,tv] of [[-1,-1,.505,.01],[1,-1,.995,.01],[1,1,.995,.99],[-1,1,.505,.99]])point(c.clone().addScaledVector(d,cr*x).addScaledVector(w,cr*z).addScaledVector(normal,-.0015),color,tu,tv);
   if(simple)I.push(base,base+1,base+2,base,base+2,base+3);else I.push(base,base+1,base+2,base,base+2,base+3,base,base+3,base+4,base,base+4,base+1);
  }
  // Shrink each individually randomized flower head about its own center.
  // Its foliage, floret count, relative size variance and bend are unchanged.
  if(slope)for(let i=flowerStart;i<P.length;i+=3){
   P[i]=head.x+(P[i]-head.x)*flowerScale;P[i+1]=head.y+(P[i+1]-head.y)*flowerScale;P[i+2]=head.z+(P[i+2]-head.z)*flowerScale;
  }
  activeHead=-1;
  // Some flower-laden shoots gently lean under their weight. The whole
  // branch (stem, attached leaves and unaltered round floret head) rotates
  // about its root, independently of the already planted shrub inclination.
  // Static geometry only: no extra instances, vertices, or scenery RNG calls.
  let bendHash=(Math.imul(shapeSeed,0x9e3779b1)^Math.imul(j+1,0x85ebca77))>>>0;
  bendHash=(Math.imul(bendHash^(bendHash>>>16),0x7feb352d))>>>0;
  bendHash=(Math.imul(bendHash^(bendHash>>>15),0x846ca68b))>>>0;
  bendHash=(bendHash^(bendHash>>>16))>>>0;
  if(slope&&bendHash%1000<330){
   const deg=12+8*((bendHash>>>12)%1000)/999,theta=angle+.30*(((bendHash>>>22)%1000)/999-.5);
   const axis=vec(Math.sin(theta),0,-Math.cos(theta)),q=new THREE.Quaternion().setFromAxisAngle(axis,deg*Math.PI/180);
   const v=vec(0,0,0);
   for(let i=branchStart;i<P.length;i+=3){v.set(P[i],P[i+1],P[i+2]).applyQuaternion(q);P[i]=v.x;P[i+1]=v.y;P[i+2]=v.z;}
   flowerHeads[j].applyQuaternion(q);bentHeads.push({head:j,degrees:deg});
  }
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setAttribute('hydroHeadId',new THREE.Float32BufferAttribute(headIds,1));g.setIndex(I);g.computeVertexNormals();g.userData.flowerHeads=flowerHeads;g.userData.bentHeads=bentHeads;return g;
}

// A little original sepal atlas: left tile is opaque neutral for the
// modeled stems/leaves; right tile has four gently veined translucent
// petal lobes and a small recessed floret centre. No whole-shrub card.
export function makeHydrangeaAtlas(){
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=128;
 const c=canvas.getContext('2d');c.fillStyle='#ffffff';c.fillRect(8,8,24,112);
 const leaf=c.createLinearGradient(39,0,117,0);leaf.addColorStop(0,'#c6cac2');leaf.addColorStop(.50,'#f3f5e9');leaf.addColorStop(1,'#c8ccc3');c.fillStyle=leaf;c.fillRect(38,2,82,124);
 c.strokeStyle='rgba(112,127,103,.50)';c.lineWidth=1.35;c.beginPath();c.moveTo(78,0);c.lineTo(78,128);c.stroke();
 for(let j=0;j<8;j++){let y=11+j*14;for(const sign of [-1,1]){c.strokeStyle='rgba(124,139,115,.37)';c.lineWidth=.75;c.beginPath();c.moveTo(78,y+8);c.quadraticCurveTo(78+sign*14,y+2,78+sign*35,y-9);c.stroke();}}

 c.save();c.translate(192,64);c.rotate(Math.PI/4);
 for(let j=0;j<4;j++){
  c.save();c.rotate(j*Math.PI/2);
  const g=c.createLinearGradient(0,4,0,-52);g.addColorStop(0,'#c4bfca');g.addColorStop(.29,'#e6e2e8');g.addColorStop(.77,'#fffdfd');g.addColorStop(1,'#eeebee');
  c.fillStyle=g;c.beginPath();c.moveTo(0,5);c.bezierCurveTo(-15,-6,-26,-21,-21,-38);c.bezierCurveTo(-18,-54,-6,-55,0,-48);c.bezierCurveTo(11,-58,24,-50,23,-34);c.bezierCurveTo(26,-17,13,-4,0,5);c.closePath();c.fill();
  c.lineWidth=.8;c.strokeStyle='rgba(142,134,142,.14)';c.beginPath();c.moveTo(0,-3);c.quadraticCurveTo(1,-22,0,-47);c.stroke();
  for(let n=0;n<3;n++){const y=-13-9*n;c.beginPath();c.moveTo(0,y);c.quadraticCurveTo(7,y-5,12+2*n,y-10);c.moveTo(0,y);c.quadraticCurveTo(-7,y-5,-12-2*n,y-10);c.stroke();}
  c.restore();
 }
 const g=c.createRadialGradient(0,0,0,0,0,8);g.addColorStop(0,'#827b64');g.addColorStop(.5,'#d5d0bb');g.addColorStop(1,'rgba(242,236,224,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,8,0,Math.PI*2);c.fill();c.restore();
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return tex;
}
