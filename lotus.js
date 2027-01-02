import {lotusBridgeDistance} from './lotus-bridge-plan.js?v=9916';
import {lotusBedLimit} from './water-market.js?v=9916';
import {naturalReach,LOTUS_BRIDGE_S} from './scenery-plan.js?v=997';
import * as THREE from 'three';
import {makeChestnutRosette} from './water-chestnut.js?v=1023';
import {riverSurfaceHeight} from './floating.js?v=1023';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
import {SECTOR,ROUTE_LENGTH,nearPeriod,yawFor,ringPoint} from './route.js?v=65';
// Small, isolated rooted lotus groups. Leaves have a central dimple, radial veins
// and soft ripples; blossom petals have curved 3D profiles, not billboards.
const PI=Math.PI,TAU=PI*2;
export function createLotus(scene,center,half,docks,fluid){
 let seed=371675;const r=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},rr=(a,b)=>a+(b-a)*r();
 const leafP=[],leafC=[],leafI=[],rings=8,sides=40;
 for(let j=0;j<=rings;j++)for(let k=0;k<=sides;k++){
  const t=j/rings,a=k/sides*TAU,rad=t*(1+.055*Math.sin(a*7+.6)+.028*Math.sin(a*13)+.035*Math.sin(a*3));
  const y=.068*t*t+.027*Math.sin(3*a)*t*t+.016*Math.sin(9*a+.6)*t*t*t-.011*Math.pow(Math.max(0,Math.cos(a*13)),10)*t+.014*Math.sin(a*4+1.)*t;
  leafP.push(.33*rad*Math.cos(a),y,.33*rad*Math.sin(a));
  const vein=Math.pow(Math.max(0,Math.cos(a*13)),13)*.13;const col=new THREE.Color('#719d53');const sh=.73+.18*t+vein+.055*Math.sin(a*7+t*9);leafC.push(col.r*sh,col.g*sh,col.b*sh);
  if(j<rings&&k<sides){const q=j*(sides+1)+k,b=q+sides+1;leafI.push(q,b,q+1,b,b+1,q+1)}
 }
 function geometry(P,C,I){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g}
 const leafGeo=geometry(leafP,leafC,leafI),leafMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.69,side:THREE.DoubleSide});
 const P=[],C=[],I=[];
 // Sculpted lotus corolla: broad curved outer petals, erect inner petals, and
 // a rounded tapered petal tip. Several width samples retain a smooth cupped surface.
 const petalCols=8,petalRows=13;
 for(let layer=0;layer<4;layer++){
  const n=[9,9,8,6][layer],radial=[.180,.148,.111,.074][layer],height=[.100,.155,.177,.159][layer],width=[.068,.064,.050,.033][layer];
  for(let i=0;i<n;i++){
   const a=i/n*TAU+layer*.39+.036*Math.sin(i*2.1+layer),base=P.length/3,len=radial*(.93+.08*Math.sin(i*1.9+layer)),h=height*(.95+.10*Math.cos(i*1.6)),w0=width*(.91+.09*Math.sin(i*1.7+layer)),rootR=.018+layer*.007;
   for(let j=0;j<=petalRows;j++){
    const t=j/petalRows,rad=rootR+len*Math.sin(t*PI*.5),yy=.010+layer*.007+h*Math.pow(t,.88)+(layer===0?-.034*t*t*t:.014*Math.sin(t*PI)),w=w0*Math.pow(Math.sin(t*PI),.68)*(1-.13*t)+.0007;
    for(let k=0;k<=petalCols;k++){
     const u=k/petalCols*2-1,cu=u*u*Math.sin(t*PI),rim=.0038*Math.sin(12*t+layer+i)*Math.abs(u);
     const pr=rad-.026*cu,py=yy+.029*cu+rim;
     P.push(Math.cos(a)*pr-Math.sin(a)*u*w,py,Math.sin(a)*pr+Math.cos(a)*u*w);
     const col=new THREE.Color().lerpColors(new THREE.Color('#fff0e7'),new THREE.Color('#d273a3'),Math.pow(t,.76));
     const vein=.025*Math.cos(u*PI*3.6+t*PI*.7)*(Math.sin(t*PI));col.multiplyScalar(1+.052*Math.abs(u)+vein-.055*Math.pow(t,5));
     C.push(col.r,col.g,col.b);
     if(j<petalRows&&k<petalCols){const q=base+j*(petalCols+1)+k,b=q+petalCols+1;I.push(q,b,q+1,b,b+1,q+1)}
    }
   }
  }
 }
 const bloomGeo=geometry(P,C,I),bloomMat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.65});
 // Same original curved petal and radial leaf surfaces, sampled less
 // densely only at a distance where their tiny details are sub-pixel.
 function resampleGrid(srcP,srcC,grids,oldRows,oldCols,rows,cols){
  const p=[],c=[],idx=[],oldStride=(oldRows+1)*(oldCols+1),stride=(rows+1)*(cols+1);
  for(let g=0;g<grids;g++)for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
   const old=g*oldStride+Math.round(j*oldRows/rows)*(oldCols+1)+Math.round(k*oldCols/cols),n=old*3;
   p.push(srcP[n],srcP[n+1],srcP[n+2]);c.push(srcC[n],srcC[n+1],srcC[n+2]);
   if(j<rows&&k<cols){const a=g*stride+j*(cols+1)+k,b=a+cols+1;idx.push(a,b,a+1,b,b+1,a+1);}
  }
  return geometry(p,c,idx);
 }
 const distantLeafGeo=resampleGrid(leafP,leafC,1,8,40,4,20);
 const distantBloomGeo=resampleGrid(P,C,32,13,8,5,4);
 // First-day Nelumbo nucifera flowers form a rounded, overlapping floral
 // chamber with a narrow opening; they are not reduced copies of day-two
 // open flowers. Construct the curved upright spoon-shaped petals directly.
 // Reference: https://pmc.ncbi.nlm.nih.gov/articles/PMC2749538/
 // Photographic stages: https://li01.tci-thaijo.org/index.php/anres/article/download/243862/166479/837579
 function partiallyOpen(rows,cols){
  const p=[],c=[],idx=[];
  const layers=[
   // Shorter outer petals flare just a little above their rounded shoulder.
   {n:7,r:[.013,.065,.143,.119],y:[.003,.008,.065,.107],span:1.54,phase:.14},
   {n:8,r:[.017,.098,.143,.095],y:[.009,.025,.096,.161],span:1.67,phase:.52},
   // Inner erect petals overlap and close inwards over the receptacle.
   {n:9,r:[.025,.100,.111,.050],y:[.016,.046,.153,.197],span:1.76,phase:.19},
   {n:6,r:[.029,.071,.078,.025],y:[.021,.061,.166,.205],span:1.48,phase:.65}
  ];
  const bez=(a,t)=>{const u=1-t;return a[0]*u*u*u+3*a[1]*u*u*t+3*a[2]*u*t*t+a[3]*t*t*t;};
  const pale=new THREE.Color('#fff0d2'),outerGreen=new THREE.Color('#b5c27d'),blush=new THREE.Color('#e9a2c0'),pink=new THREE.Color('#cb6599'),innerPink=new THREE.Color('#d37ba8');
  for(let layer=0;layer<layers.length;layer++){
   const L=layers[layer];
   for(let i=0;i<L.n;i++){
    const base=p.length/3,angle=i/L.n*TAU+L.phase+.073*Math.sin(i*2.17+layer),width=.93+.12*Math.sin(i*1.73+layer),height=.94+.11*Math.cos(i*1.87+layer),flaring=1+.095*Math.cos(i*2.03+layer);
    for(let j=0;j<=rows;j++){
     const t=j/rows,bulge=Math.sin(PI*t),profile=bez(L.r,t)*(.90+.10*flaring)+.006*flaring*bulge;
     const y0=bez(L.y,t)*height,span=PI/L.n*L.span*width*Math.pow(Math.max(0,bulge),.56)*(1-.21*t)+.005;
     for(let k=0;k<=cols;k++){
      const u=k/cols*2-1,roll=u*u*bulge;
      // Cylindrical curvature wraps adjacent petals around each other.
      // The cupped edges curve inward and upward, not into rigid points.
      const a=angle+u*span+.045*Math.sin(t*PI)*Math.sin(i+layer),rad=Math.max(.005,profile-(.009+.004*(layer>1))*roll);
      const yy=y0+(.013+.003*(layer>1))*roll+.002*bulge*Math.sin(5.8*u+1.7*t+i);
      p.push(rad*Math.cos(a),yy,rad*Math.sin(a));
      const col=(layer===0?pale.clone().lerp(outerGreen,.44*Math.max(0,1-2.5*t)):pale.clone()).lerp(blush,Math.pow(t,.69)).lerp(layer<2?pink:innerPink,Math.pow(t,1.8)*.59);
      const vein=.028*Math.cos(u*PI*4.5+.7*t)*bulge;col.multiplyScalar(1+vein-.035*Math.abs(u)*bulge+.025*Math.sin(i*2.2));
      c.push(col.r,col.g,col.b);
      if(j<rows&&k<cols){const q=base+j*(cols+1)+k,b=q+cols+1;idx.push(q,b,q+1,b,b+1,q+1);}
     }
    }
   }
  }
  const g=geometry(p,c,idx);g.computeBoundingSphere();return g;
 }
 const semiBloomGeo=partiallyOpen(13,8),distantSemiBloomGeo=partiallyOpen(5,4);

 const budPts=[[0,0],[.024,.018],[.043,.052],[.047,.087],[.037,.128],[.019,.157],[0,.178]].map(p=>new THREE.Vector2(...p));const budGeo=new THREE.LatheGeometry(budPts,18);
 const stamenGeo=new THREE.TorusGeometry(.043,.007,5,30);stamenGeo.rotateX(-PI/2);
 const leafs=[],flowers=[];
 // Original bank placements become floating Trapa/duckweed below. Keep
 // the deterministic seed so that the large lotus basin is unchanged.
 for(let i=0;i<25;i++){
  const ss=3+i*(SECTOR-6)/24+rr(-1.5,1.5),side=i%2?-1:1;
  if(docks.some(d=>d.side===side&&Math.abs(d.s-ss)<4)||[36,112,202].some(d=>Math.abs(d-ss)<3.8))continue;
  for(let j=0;j<rr(8,13);j++){const s=ss+rr(-1.4,1.4),edge=rr(.27,.86);leafs.push({s,side,edge,height:rr(.045,.33),sc:rr(.58,1.05),angle:rr(0,TAU),phase:rr(0,TAU)});}
  for(let j=0;j<(i%3===0?3:2);j++){const s=ss+rr(-.95,.95);flowers.push({s,side,edge:rr(.39,.80),height:rr(.27,.59),sc:rr(.69,.95),angle:rr(0,TAU),phase:rr(0,TAU),bud:r()<.14});}
 }
 // Large irregular lotus beds in the broad water-market reach, clustered
 // around open navigational corridors and away from passenger ramps.
 for(const side of [-1,1])for(const at of [853,865,877,891,905,919,933,947,961,975,989,1003,1017,1031,1045,1059,1073]){
  // Irregular overlapping stands with higher mature leaves and lower
  // waterline leaves. Broad flower beds flank a clear navigation opening.
  const patchEdge=2.7+4.8*(.5+.5*Math.sin(at*.27+side)),patchWidth=2.2+1.5*(.5+.5*Math.cos(at*.19+side));
  for(let j=0;j<69;j++){const s=at+rr(-5.2,5.2),edge=Math.min(Math.max(.65,patchEdge+rr(-patchWidth,patchWidth)),lotusBedLimit(s,half));if(edge<.70)continue;
   if(docks.some(d=>d.side===side&&Math.abs(d.s-s)<4.2)||lotusBridgeDistance(s,side*(half(s)-edge),half)<1.8)continue;
   const tall=r()<.70;leafs.push({s,side,edge,height:tall?rr(.48,.98):rr(.055,.37),sc:rr(.93,1.48),angle:rr(0,TAU),phase:rr(0,TAU),period:ROUTE_LENGTH});}
  for(let j=0;j<11;j++){const s=at+rr(-4.8,4.8);
   const edge=Math.max(.9,Math.min(patchEdge+rr(-patchWidth,patchWidth),lotusBedLimit(s,half)));if(docks.some(d=>d.side===side&&Math.abs(d.s-s)<4.2)||lotusBridgeDistance(s,side*(half(s)-edge),half)<1.8)continue;
   flowers.push({s,side,edge,height:rr(.82,1.35),sc:rr(.95,1.32),angle:rr(0,TAU),phase:rr(0,TAU),bud:r()<.16,period:ROUTE_LENGTH});}
 }
 // Individually model buds, green seed cups, dry seed heads and curled
 // senescent leaves instead of a garden of identical open blooms.
 const stages={open:0,semi:0,bud:0,pod:0,spent:0,withered:0};
 // Independent, fixed plant identity hash: no new calls to the placement
 // RNG and no per-frame size/age changes. Only the main lotus basin varies.
 const habit=(q,salt)=>{const n=Math.sin(q.phase*174.17+q.s*35.79+q.angle*59.37+q.side*13.51+salt*91.77)*43758.5453123;return n-Math.floor(n);};
 for(const q of flowers){const v=r();q.stage=q.bud?'bud':v<.26?'pod':v<.40?'spent':'open';
  if(q.period&&q.stage==='open'&&habit(q,1)<.37)q.stage='semi';
  if(q.period){
   const ranges={open:[.72,1.52,.76,1.40],semi:[.57,1.43,.80,1.35],bud:[.50,1.36,.79,1.31],pod:[.65,1.49,.80,1.38],spent:[.57,1.38,.75,1.32]},a=ranges[q.stage];
   q.height=a[0]+(a[1]-a[0])*habit(q,2);q.sc=a[2]+(a[3]-a[2])*habit(q,3);
  }
  stages[q.stage]++;
 }
 // Replace exactly a fifth of the fully open basin flowers, selected by
 // an independent fixed per-plant hash. Buds, half blooms and original seed
 // heads remain untouched, as do the selected flowers' position and size.
 const ripeBlooms=flowers.filter(q=>q.period&&q.stage==='open').sort((a,b)=>habit(a,22)-habit(b,22));
 for(const q of ripeBlooms.slice(0,Math.round(ripeBlooms.length*.20))){q.stage='withered';stages.open--;stages.withered++;}
 let dryCount=0;for(const q of leafs){
  q.dryIndex=r()<.075?dryCount++:-1;if(q.dryIndex>=0)q.height*=.82;
  if(q.period){
   const oldHeight=q.height;
   // The frog checks green leaf height <= .88m (including .015m bob)
   // and radius >= .26m. Preserve exact eligibility on every frame:
   // vary leaves only inside their original above/below-threshold class.
   if(oldHeight<.865){const min=oldHeight<.39?.055:.31,max=oldHeight<.39?.44:.849;q.height=min+(max-min)*habit(q,4);}
   else if(oldHeight>.895){q.height=.91+.22*habit(q,4);}
   q.sc=.82+.66*habit(q,5);
  }
 }
 const dryGeo=leafGeo.clone(),dp=dryGeo.attributes.position,dc=dryGeo.attributes.color;
 const dryCol=new THREE.Color('#aa985f'),dryGreen=new THREE.Color('#68764a');
 for(let i=0;i<dp.count;i++){const x=dp.getX(i),z=dp.getZ(i),a=Math.atan2(z,x),rad=Math.min(1,Math.hypot(x,z)/.33),fold=.85+.12*Math.sin(a*3+.8)+.07*Math.sin(a*6);
  const droop=-.22*Math.pow(rad,1.65)*fold,shrink=1-.28*Math.pow(rad,1.5);dp.setXYZ(i,x*shrink,dp.getY(i)*.40+droop+.017*Math.sin(a*7)*rad*rad,z*shrink);
  const c=dryCol.clone().lerp(dryGreen,(.5+.5*Math.sin(a*3.2+rad*8.3))*.32);c.multiplyScalar(.83+.15*Math.sin(a*4+rad*3));dc.setXYZ(i,c.r,c.g,c.b);}
 const cut=[];const original=dryGeo.index.array;for(let i=0;i<original.length;i+=3){const j=original[i],k=original[i+1],l=original[i+2],x=(dp.getX(j)+dp.getX(k)+dp.getX(l))/3,z=(dp.getZ(j)+dp.getZ(k)+dp.getZ(l))/3,a=Math.atan2(z,x),r=Math.hypot(x,z);if(r>.18&&Math.sin(a*7+.8)>.91)continue;cut.push(j,k,l);}dryGeo.setIndex(cut);dryGeo.computeVertexNormals();
 function cupGeometry(dry){
  const pieces=[];function tint(g,color){g=g.index?g.toNonIndexed():g;const c=new THREE.Color(color),a=new Float32Array(g.attributes.position.count*3);for(let i=0;i<a.length;i+=3){a[i]=c.r;a[i+1]=c.g;a[i+2]=c.b;}g.setAttribute('color',new THREE.BufferAttribute(a,3));pieces.push(g);}
  const cup=new THREE.CylinderGeometry(.098,.039,.102,24);cup.translate(0,.059,0);tint(cup,dry?'#785a36':'#91a25a');
  for(let j=0;j<7;j++){const a=j*TAU/6,r=j===6?0:.047;const hole=new THREE.CircleGeometry(.011,11);hole.rotateX(-PI/2);hole.translate(r*Math.cos(a),.1105,r*Math.sin(a));tint(hole,dry?'#382a1e':'#465b37');}
  const g=mergeGeometries(pieces,false);pieces.forEach(x=>x.dispose());return g;
 }
 // Residual post-bloom lotus flower: a green-yellow seed receptacle remains
 // above a sparse, asymmetric skirt of partly shed, drying petals; papery
 // folds and stamens hang beneath, with a short curved peduncle at the tip.
 // Botanical reference: https://www.gardensbythebay.com.sg/en/learn-with-us/explore-resources/whats-blooming/nelumbo-nucifera.html
 // Photographic reference: https://baonghean.vn/tram-lang-sen-tan-cuoi-mua-xu-nghe-10201902.html
 // (The actual photographs are references, not scene textures.)
 function witheredLotusGeometry(){
  const P=[],C=[],I=[],tilt=-.38,ct=Math.cos(tilt),st=Math.sin(tilt),cx=.051,cy=.038;
  const skin=new THREE.Color('#9ba45b'),rimCol=new THREE.Color('#b9af80'),dark=new THREE.Color('#635738'),seedColor=new THREE.Color('#c0b58b');
  const faded=new THREE.Color('#dfb5ac'),pale=new THREE.Color('#e3d1b2'),dry=new THREE.Color('#856245'),edgeCol=new THREE.Color('#98704e'),straw=new THREE.Color('#a88a52');
  function point(x,y,z,col,rotate=true){
   P.push(rotate?cx+x*ct-y*st:x,rotate?cy+x*st+y*ct:y,z);C.push(col.r,col.g,col.b);
  }
  // A curved top stem connects seamlessly to the original stem (x=y=z=0).
  const path=[[0,-.008],[.002,.011],[.017,.028],[.035,.037],[cx,cy]],N=6;
  for(let j=0;j<path.length;j++){const [x,y]=path[j],a=path[Math.max(0,j-1)],b=path[Math.min(j+1,path.length-1)],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy),rad=.009-.003*j/(path.length-1);
   for(let k=0;k<=N;k++){const th=k/N*TAU,co=rad*Math.cos(th),si=rad*Math.sin(th),col=straw.clone().lerp(skin,.37+.24*Math.cos(th));point(x+dy/d*co,y-dx/d*co,si,col,false);
    if(j<path.length-1&&k<N){const q=j*(N+1)+k,b=q+N+1;I.push(q,b,q+1,b,b+1,q+1);}
   }
  }
  // Scalloped immature receptacle; broadened flat cap with actual visible
  // seed pits and raised nut centers, olive-green fading to tan at the rim.
  const rings=[[.027,.003],[.038,.018],[.058,.044],[.076,.063],[.079,.070]],segs=28,base=P.length/3;
  for(let j=0;j<rings.length;j++)for(let k=0;k<=segs;k++){
   const a=k/segs*TAU,r=rings[j][0]*(1+.034*Math.cos(a*13)+.02*Math.sin(a*5)),y=rings[j][1]+.0015*Math.cos(a*7)*j/(rings.length-1),col=skin.clone().lerp(rimCol,j*.12).multiplyScalar(.91+.09*Math.cos(a*13));
   point(r*Math.cos(a),y,r*Math.sin(a),col);
   if(j<rings.length-1&&k<segs){const q=base+j*(segs+1)+k,b=q+segs+1;I.push(q,b,q+1,b,b+1,q+1);}
  }
  const cap=P.length/3;point(0,.070,0,rimCol);
  for(let k=0;k<=segs;k++){const a=k/segs*TAU,r=.078*(1+.034*Math.cos(a*13)+.02*Math.sin(a*5));point(r*Math.cos(a),.070,r*Math.sin(a),rimCol.clone().lerp(skin,.43+.13*Math.sin(a*11)));if(k<segs)I.push(cap,cap+k+2,cap+k+1);}
  for(let j=0;j<13;j++){const a=j*2.399963,r=.063*Math.sqrt((j+.5)/13),x=r*Math.cos(a),z=r*Math.sin(a),size=.0075+.0007*Math.sin(j*1.7),n=8,q=P.length/3;
   point(x,.0711,z,dark);for(let k=0;k<=n;k++){const th=k/n*TAU;point(x+size*Math.cos(th),.0711,z+size*Math.sin(th),dark);if(k<n)I.push(q,q+k+2,q+k+1);}
   const bud=P.length/3;point(x,.075,z,seedColor);
   for(let k=0;k<=n;k++){const th=k/n*TAU;point(x+size*.54*Math.cos(th),.0716,z+size*.54*Math.sin(th),seedColor.clone().lerp(skin,.40));if(k<n)I.push(bud,bud+k+2,bud+k+1);}
  }
  // Several petals have already fallen. The few survivors retain traces
  // of muted pink at their roots but are wrinkled, curling and brown-tipped.
  const angles=[.12,.82,2.19,2.80,4.15,5.08,5.82],rows=8,cols=4;
  for(let i=0;i<angles.length;i++){const a=angles[i],radial=.077+.031*(.5+.5*Math.cos(i*2.1)),length=.092+.042*(.5+.5*Math.sin(i*2.3)),w0=.033+.009*Math.cos(i*1.4),base=P.length/3;
   for(let j=0;j<=rows;j++){const t=j/rows,b=Math.sin(PI*t),roll=Math.pow(t,1.9),r=.024+radial*Math.sin(t*PI*.72)+.013*Math.sin(t*PI*1.75),y=.002+.019*b-length*roll+.017*Math.sin(1.1*PI*t+i)*roll;
    const w=w0*Math.pow(Math.max(0,b),.61)*(.93+.22*Math.sin(t*11+i))+.001;
    for(let k=0;k<=cols;k++){const u=k/cols*2-1,phi=a+.33*t*Math.sin(i*1.1+t*1.7),fold=.017*u*u*b+.009*Math.sin(u*PI*1.8+t*7+i)*b,rr=r-.013*u*u*b;
     const co=faded.clone().lerp(pale,.38+.24*Math.sin(i*1.6)).lerp(dry,Math.pow(t,1.3)*(.67+.17*Math.sin(i*1.7))).lerp(edgeCol,Math.pow(Math.abs(u),2.8)*t*.66);
     co.multiplyScalar(.88+.12*Math.sin(7*t+u*2+i)+.07*Math.cos(u*PI*4.1)*b);
     point(rr*Math.cos(phi)-u*w*Math.sin(phi),y+fold,rr*Math.sin(phi)+u*w*Math.cos(phi),co);
     if(j<rows&&k<cols){const q=base+j*(cols+1)+k,b=q+cols+1;if(!(j===rows-1&&((k===0&&i%2===0)||(k===cols-1&&i%3===0))))I.push(q,b,q+1,b,b+1,q+1);}
    }
   }
  }
  // Thin, dry stamens under the receptacle, contrasting the broad remnants.
  for(let i=0;i<17;i++){const a=i*2.399963,r=.031,base=P.length/3,len=.030+.024*(.5+.5*Math.sin(i*2));
   for(let j=0;j<=3;j++){const t=j/3,rad=r+.023*Math.sin(t*PI*.70),h=.010-len*t;
    for(const sign of [-1,1])point(rad*Math.cos(a)-Math.sin(a)*sign*.0017,h,rad*Math.sin(a)+Math.cos(a)*sign*.0017,straw.clone().lerp(dry,.4*t));
    if(j<3){const q=base+j*2;I.push(q,q+2,q+1,q+1,q+2,q+3);}
   }
  }
  const result=geometry(P,C,I);result.computeBoundingSphere();return result;
 }
 const podMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.87,side:THREE.DoubleSide});
 const dryMesh=new THREE.InstancedMesh(dryGeo,leafMat,dryCount),podMesh=new THREE.InstancedMesh(cupGeometry(false),podMat,flowers.length),spentMesh=new THREE.InstancedMesh(cupGeometry(true),podMat,flowers.length);
 const stemGeo=new THREE.CylinderGeometry(.009,.013,1,6,1),stemMat=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.86}),stemMesh=new THREE.InstancedMesh(stemGeo,stemMat,leafs.length+flowers.length);
 const leafMesh=new THREE.InstancedMesh(leafGeo,leafMat,leafs.length),flowerMesh=new THREE.InstancedMesh(bloomGeo,bloomMat,flowers.length),centers=new THREE.InstancedMesh(new THREE.CylinderGeometry(.034,.024,.036,18),new THREE.MeshStandardMaterial({color:'#c6bc69',roughness:.8}),flowers.length),buds=new THREE.InstancedMesh(budGeo,new THREE.MeshStandardMaterial({color:'#d28dab',roughness:.7}),flowers.length),stamens=new THREE.InstancedMesh(stamenGeo,new THREE.MeshStandardMaterial({color:'#e4bb4c',roughness:.84}),flowers.length);
 const distantLeafMesh=new THREE.InstancedMesh(distantLeafGeo,leafMat,leafs.length),distantFlowerMesh=new THREE.InstancedMesh(distantBloomGeo,bloomMat,flowers.length);
 const semiFlowerMesh=new THREE.InstancedMesh(semiBloomGeo,bloomMat,flowers.length),distantSemiFlowerMesh=new THREE.InstancedMesh(distantSemiBloomGeo,bloomMat,flowers.length);
 const witheredMesh=new THREE.InstancedMesh(witheredLotusGeometry(),podMat,stages.withered);
 for(let i=0;i<leafs.length+flowers.length;i++){const dry=i<leafs.length?leafs[i].dryIndex>=0:flowers[i-leafs.length].stage==='spent';stemMesh.setColorAt(i,new THREE.Color(dry?'#987146':'#678949'));}stemMesh.instanceColor.needsUpdate=true;
 for(const m of [stemMesh,leafMesh,flowerMesh,centers,buds,stamens,dryMesh,podMesh,spentMesh,distantLeafMesh,distantFlowerMesh,semiFlowerMesh,distantSemiFlowerMesh,witheredMesh]){m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;scene.add(m);}
 leafs.forEach((q,i)=>q.frogKey=i);
 const contactSites=[],frogSites=new Map(),o=new THREE.Object3D(),V=(x,y,z)=>new THREE.Vector3(x,y,z);
 // Compact native Trapa rosettes and duckweed colonies replace the ordinary
 // banks' expensive rooted lotus leaves, stems, and blossoms. These are
 // generated once at the former leaf/flower locations. Frog site IDs and
 // qualifying site counts remain the same as before.
 const ordinaryLeaves=leafs.filter(q=>!q.period),ordinaryFlowers=flowers.filter(q=>!q.period);
 const surfaceMat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.72});
 const chestnut=new THREE.InstancedMesh(makeChestnutRosette(false,0,true),surfaceMat,ordinaryLeaves.length);
 function duckweedGeo(){
  const p=[],c=[],idx=[],palette=['#54813d','#779e4c','#9ba95a','#b0b576'];
  for(let j=0;j<27;j++){
   const a=j*2.399963,d=.27*Math.sqrt((j+.5)/27),x=d*Math.cos(a),z=d*Math.sin(a),r=.019+.017*(.5+.5*Math.sin(j*9.1)),base=p.length/3,col=new THREE.Color(palette[j%4]);
   p.push(x,.006,z);c.push(col.r,col.g,col.b);
   for(let k=0;k<6;k++){const th=k*TAU/6+a;p.push(x+r*Math.cos(th),.002,z+r*.76*Math.sin(th));c.push(col.r*.88,col.g*.88,col.b*.88);idx.push(base,base+1+k,base+1+(k+1)%6);}
  }return geometry(p,c,idx);
 }
 const duckweed=new THREE.InstancedMesh(duckweedGeo(),surfaceMat,ordinaryFlowers.length);
 for(const m of [chestnut,duckweed]){m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;scene.add(m);m.count=0;}
 const floatingBankMeshes=[chestnut,duckweed];
 const meshes=[stemMesh,leafMesh,flowerMesh,centers,buds,stamens,dryMesh,podMesh,spentMesh,distantLeafMesh,distantFlowerMesh,semiFlowerMesh,distantSemiFlowerMesh,witheredMesh,...floatingBankMeshes];
 const freshStem=new THREE.Color('#678949'),dryStem=new THREE.Color('#987146'),witherStem=new THREE.Color('#888449');
 // An instance hidden with scale~0 still executes every vertex shader,
 // even in the costly shadow and mirror passes. Submit ONLY active plants.
 for(const m of meshes)m.count=0;
 let detailDistance=25;const setQuality=p=>{detailDistance=p.plantHz>=38?34:p.plantHz>=24?25:20;};
 function update(t,viewer){
  contactSites.length=0;frogSites.clear();
  const counts=new Map(meshes.map(m=>[m,0]));
  const put=(m)=>{const i=counts.get(m);m.setMatrixAt(i,o.matrix);counts.set(m,i+1);return i;};
  for(const [arr,type] of [[leafs,0],[flowers,1]])for(const q of arr){
   const ss=nearPeriod(q.s,viewer,q.period||SECTOR);
   if(ss<=viewer-14||ss>=viewer+65||naturalReach(ss)>=.12)continue;
   const x=center(ss)+q.side*(half(ss)-q.edge),z=-ss,bob=.015*Math.sin(t*1.28+q.phase),h=q.height+bob,lean=.038*Math.sin(t*.92+q.phase);
   if(!q.period){
    // Ordinary riverside lotus is removed. Keep its frog encounters on
    // broad, interlocking chestnut mats rather than on invisible petals.
    // The unique lotus basin is omitted here to avoid overplanting it.
    const at=((ss%ROUTE_LENGTH)+ROUTE_LENGTH)%ROUTE_LENGTH;
    if(at>=820&&at<=1110)continue;
    const water=riverSurfaceHeight(x,z,t,fluid),scale=type===0?q.sc*1.82:q.sc*1.25;
    o.position.copy(ringPoint(V(x,water+.014,z)));
    o.rotation.set(.08*Math.sin(t*1.13+q.phase),q.angle+yawFor(ss),.06*Math.cos(t*.88+q.phase));
    o.scale.setScalar(scale);o.updateMatrix();put(type===0?chestnut:duckweed);
    if(type===0&&q.dryIndex<0&&q.sc>.78&&ss>viewer-12&&ss<viewer+20)
     frogSites.set(q.frogKey,{id:q.frogKey,x,z,r:.33*q.sc,h:water+.014+.034*scale});
    continue;
   }
   contactSites.push({x:x+lean,z:z+.020*Math.cos(t*.76+q.phase),r:(type===0?.33:.18)*q.sc,h});
   if(type===0&&q.dryIndex<0&&q.sc>.78&&ss>viewer-12&&ss<viewer+20)frogSites.set(q.frogKey,{id:q.frogKey,x:x+lean,z:z+.020*Math.cos(t*.76+q.phase),r:.33*q.sc,h});
   const root=ringPoint(V(x,-.34,z)),top=ringPoint(V(x+lean,h,z+.020*Math.cos(t*.76+q.phase))),dv=top.clone().sub(root);
   o.position.copy(root).addScaledVector(dv,.5);o.quaternion.setFromUnitVectors(V(0,1,0),dv.clone().normalize());o.scale.set(1,dv.length(),1);o.updateMatrix();
   const stem=put(stemMesh);stemMesh.setColorAt(stem,type===0?(q.dryIndex>=0?dryStem:freshStem):(q.stage==='spent'?dryStem:q.stage==='withered'?witherStem:freshStem));
   o.position.copy(top);o.rotation.set(.17*Math.sin(q.phase+t*.92),q.angle+yawFor(ss),.15*Math.cos(q.phase+t*.89));o.scale.setScalar(q.sc);o.updateMatrix();
   const far=Math.hypot(ss-viewer,q.side*(half(ss)-q.edge))>detailDistance;
   if(type===0)put(q.dryIndex>=0?dryMesh:far?distantLeafMesh:leafMesh);
   else if(q.stage==='open'||q.stage==='semi'){
    const semi=q.stage==='semi';
    put(semi?(far?distantSemiFlowerMesh:semiFlowerMesh):(far?distantFlowerMesh:flowerMesh));
    // Only the small receptacle is faintly visible down the narrow
    // first-day opening. Its stamens remain tucked inside the cup.
    o.position.y+=(semi?.059:.080)*q.sc;if(semi)o.scale.setScalar(q.sc*.76);o.updateMatrix();put(centers);
    o.position.y-=.012*q.sc;o.updateMatrix();put(stamens);
   }
   else put(q.stage==='withered'?witheredMesh:q.stage==='bud'?buds:q.stage==='pod'?podMesh:spentMesh);
  }
  for(const m of meshes){m.count=counts.get(m);m.visible=m.count>0;if(m.count){m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,m.count*16);m.instanceMatrix.needsUpdate=true;}}
  if(stemMesh.count&&stemMesh.instanceColor){stemMesh.instanceColor.clearUpdateRanges();stemMesh.instanceColor.addUpdateRange(0,stemMesh.count*3);stemMesh.instanceColor.needsUpdate=true;}
 }
 const basinStages={open:0,semi:0,bud:0,pod:0,spent:0,withered:0};for(const q of flowers)if(q.period)basinStages[q.stage]++;
 return{update,setQuality,contactSites,frogSites,floatingBankMeshes,stats:{lotusLeaves:leafs.length-ordinaryLeaves.length,lotusFlowers:flowers.length-ordinaryFlowers.length,lotusDryLeaves:leafs.filter(q=>q.period&&q.dryIndex>=0).length,lotusStages:basinStages,bankChestnutMats:ordinaryLeaves.length,bankDuckweedMats:ordinaryFlowers.length,lotusCastsShadows:true,compactVisibleInstances:true}};
}
