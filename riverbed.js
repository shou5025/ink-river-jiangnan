import {shoreBedHeight,clipSubmergedGeometry} from './shoreline.js?v=1258';
import {shallowReach} from './scenery-plan.js?v=68';
import * as THREE from 'three';
import {loadKoiAssets} from './koi.js?v=999';
import {makeShoals} from './shoals.js?v=12568';
import {SECTOR,SECTORS,ROUTE_LENGTH,K,nearPeriod,ringPoint,yawFor,bendStatic,repeatSector,shapeSectorClone} from './route.js?v=65';
// Bathymetric riverbed: real 3D terrain, rooted aquatic vegetation and animated fish.
// It is rendered separately as the scene transmitted through the water surface.
export async function createRiverbed(renderer,loader,center,halfwidth,fluid,shore={}){
 const scene=new THREE.Scene();scene.background=new THREE.Color('#17452e');scene.fog=new THREE.FogExp2('#2b553a',.019);
 const hemi=new THREE.HemisphereLight('#e3e8d1','#526650',2.1);scene.add(hemi);
 const sun=new THREE.DirectionalLight('#ead4a3',1.35);sun.position.set(-48,22,-14);scene.add(sun);
 const TAU=2*Math.PI,V=(x,y,z)=>new THREE.Vector3(x,y,z);let seed=611786;
 const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},rr=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)];
 const smooth=(a,b,x)=>{let k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)};
 function depth(s,x){
  const edge=Math.max(0,halfwidth(s)-Math.abs(x)),a=K*s,mid=smooth(.12,3.85,edge);
  const pools=2.08+1.02*(.5+.5*Math.sin(a*3+.8))+.72*(.5+.5*Math.cos(a*5-x*.7));
  const shoal=.38*Math.exp(-(((x-.95*Math.sin(a*2))/.92)**2))*(.5+.5*Math.sin(a*4));
  return (.17+.09*(.5+.5*Math.sin(a*4+x*.63))+mid*(pools-shoal))*(1-.61*shallowReach(s));
 }
 function bedY(s,x){const y=-depth(s,x)+.035*Math.sin(s*K*27+x*1.4)+.030*Math.cos(x*2.0-s*K*13);return shore.bankY?shoreBedHeight(s,x,halfwidth,y,shore.bankY):y;}
 const bedMap=await loader.loadAsync('./art/riverbed.webp');bedMap.colorSpace=THREE.SRGBColorSpace;bedMap.wrapS=bedMap.wrapT=THREE.RepeatWrapping;bedMap.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const grassMap=await loader.loadAsync('./art/watergrass.webp');
 // Explicit absolute-route bathymetry, so the underwater shore follows
 // the same widening, terrain and river curves as the visible bank.
 const bedMeshes=[];
 const clock={value:0};const bedMat=new THREE.MeshStandardMaterial({map:bedMap,color:'#c2bea0',roughness:.99,side:THREE.DoubleSide});
 bedMat.onBeforeCompile=shader=>{
  shader.uniforms.bedTime=clock;shader.uniforms.shoreSoil={value:shore.soilMap||bedMap};shader.uniforms.shoreStone={value:shore.stoneMap||bedMap};shader.vertexShader='varying vec3 riverBedWorld;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n riverBedWorld=(modelMatrix*vec4(position,1.)).xyz;');
  shader.fragmentShader='uniform float bedTime;uniform sampler2D shoreSoil,shoreStone;varying vec3 riverBedWorld;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n vec2 c=riverBedWorld.xz;float rs=mod(atan(-c.y,c.x+318.3098861838)*318.3098861838,2000.);float marsh=smoothstep(1540.,1600.,rs)*(1.-smoothstep(1905.,1970.,rs));float patches=smoothstep(.31,.75,.52+.25*sin(c.x*.51+c.y*.31+sin(c.y*.77))+.17*sin(c.x*1.76-c.y*.82));vec3 mud=mix(vec3(.051,.033,.020),vec3(.024,.070,.028),patches);vec3 sand=mix(vec3(.47,.37,.19),vec3(.71,.61,.34),patches);float textureLum=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));diffuseColor.rgb=mix(mud,sand,marsh)*(.55+textureLum*1.3);float willow=smoothstep(185.,198.,rs)*(1.-smoothstep(334.,345.,rs));float peach=smoothstep(455.,472.,rs)*(1.-smoothstep(810.,835.,rs));float grassZone=max(willow,peach);float rx=length(vec2(c.x+318.3098861838,c.y))-318.3098861838;float blades=smoothstep(.35,.86,sin(rx*65.+rs*.35+sin(rs*1.5+rx*4.)*.92+sin(rs*.61-rx*8.)*1.8)*.5+.5);float bedCover=smoothstep(.16,.45,.55+.27*sin(rs*.24+rx*.7)+.12*sin(rx*3.6-rs*.57));vec3 longGrass=mix(vec3(.034,.121,.019),vec3(.157,.312,.052),blades);diffuseColor.rgb=mix(diffuseColor.rgb,longGrass,grassZone*bedCover*.85);float depthShade=smoothstep(.15,2.6,-riverBedWorld.y);diffuseColor.rgb*=1.-(1.-marsh)*(.12+.17*depthShade)*(1.-.66*grassZone*bedCover);float a=rs*.02513274123;float mid=6.8*sin(a)+2.*sin(2.*a);float h=5.4+.95*sin(a+1.)+.35*sin(3.*a);float w0=smoothstep(250.,265.,rs)*(1.-smoothstep(308.,340.,rs)),w1=smoothstep(860.,885.,rs)*(1.-smoothstep(1005.,1065.,rs)),w2=smoothstep(1580.,1630.,rs)*(1.-smoothstep(1820.,1915.,rs));mid=mix(mid,(318.3098861838+3.2)/cos((rs-280.)/318.3098861838)-318.3098861838,w0);mid=mix(mid,(318.3098861838+3.2)/cos((rs-945.)/318.3098861838)-318.3098861838,w1);mid=mix(mid,(318.3098861838+3.2)/cos((rs-1725.)/318.3098861838)-318.3098861838,w2);h+=15.1*smoothstep(820.,880.,rs)*(1.-smoothstep(1040.,1110.,rs))+19.2*marsh; float lateral=rx-mid,edge=max(0.,h-abs(lateral));float floral=smoothstep(1310.,1328.,rs)*(1.-smoothstep(1535.,1550.,rs));float nature=max(max(willow,marsh),floral);float drift=.26*sin(rs*.64+edge*1.84)+.14*cos(rs*1.53-edge*4.0);float bank=1.-smoothstep(.16,mix(1.75,3.25,nature),max(0.,edge+drift)); vec3 soilTex=texture2D(shoreSoil,vec2(rs*.24,-edge*.48)).rgb;vec3 stoneTex=texture2D(shoreStone,vec2(rs*.46,edge*.55)).rgb; vec3 earth=soilTex*mix(vec3(.52,.48,.33),vec3(.72,.65,.42),marsh);vec3 stoneBed=stoneTex*vec3(.40,.48,.32);vec3 seam=mix(stoneBed,earth,nature);seam=mix(seam,mud, .14+.25*patches);diffuseColor.rgb=mix(diffuseColor.rgb,seam,bank*.83); float p0=sin(c.x*3.1+sin(c.y*2.8-bedTime*.45)*1.40+bedTime*.5);float p1=sin(c.y*3.8+sin(c.x*2.2+bedTime*.54)*1.75);float ca=pow(max(0.,1.-abs(p0+p1)*2.7),3.)*.19*exp(riverBedWorld.y*.96);diffuseColor.rgb+=vec3(.24,.34,.18)*ca;');
 };bedMat.customProgramCacheKey=()=> 'bed-shore-9921';
 for(let from=0;from<2000;from+=80){const P=[],UV=[],I=[],rows=120,cols=64;
  for(let j=0;j<=rows;j++){const s=from+j*80/rows;for(let i=0;i<=cols;i++){let off=(i/cols*2-1)*halfwidth(s),x=center(s)+off;const p=ringPoint(V(x,bedY(s,off)-.023,-s));P.push(...p.toArray());UV.push(x*.44,-s*.44);if(j<rows&&i<cols){const a=j*(cols+1)+i,b=a+cols+1;I.push(a,b,a+1,b,b+1,a+1);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,bedMat);o.userData.explicitBed=true;scene.add(o);bedMeshes.push({o,at:from+40});}

 // Alpha-tested, multi-angle foliage planes with root-fixed deformation.
 const atlas=(u,v)=>{const c=document.createElement('canvas');c.width=c.height=512;const w=grassMap.image.width/2,h=grassMap.image.height/2;c.getContext('2d').drawImage(grassMap.image,u*w,v*h,w,h,0,0,512,512);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
 const grassMats=[];for(let j=0;j<2;j++)for(let i=0;i<2;i++){const mt=new THREE.MeshStandardMaterial({map:atlas(i,j),color:['#9cbd72','#86b562','#b1cb7d','#74a858'][j*2+i],roughness:.9,side:THREE.DoubleSide,alphaTest:.36});mt.onBeforeCompile=shader=>{
  shader.uniforms.bedTime=clock;shader.vertexShader='uniform float bedTime;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float phase=position.x*.3;\n #ifdef USE_INSTANCING\n phase+=instanceMatrix[3].x*.22+instanceMatrix[3].z*.31;\n #endif\n float top=position.y*position.y;transformed.x+=sin(bedTime*.80+phase+position.y*2.4)*top*.17;transformed.z+=cos(bedTime*.65+phase)*top*.095;');
 };mt.customProgramCacheKey=()=> 'aquatic-sway'+i+j;grassMats.push(mt)}
 const plants=[[],[],[],[]];for(const sign of [-1,1])for(let i=0;i<185;i++){
   const s=rr(.12,SECTOR-.12),edge=rr(.46,3.0),x=sign*(halfwidth(s)-edge),y=bedY(s,x)+.017,kind=Math.floor(rand()*4),h=Math.min(-y-.08,rr(.27,.78));
   if(h<.10)continue;
   for(let k=0;k<3;k++)plants[kind].push({s:s+rr(-.23,.23),x:x+rr(-.20,.20),y,h:h*rr(.86,1.06),w:rr(.24,.65),rot:rr(0,TAU)+k*Math.PI/3});
 }
 const plantGeo=new THREE.PlaneGeometry(1,1,3,6);plantGeo.translate(0,.5,0);
 const obj=new THREE.Object3D();let plantCount=0;
 for(let i=0;i<4;i++){const arr=plants[i],m=new THREE.InstancedMesh(plantGeo,grassMats[i],arr.length);
  arr.forEach((o,j)=>{obj.position.set(center(o.s)+o.x,o.y,-o.s);obj.rotation.set(rr(-.08,.08),o.rot,rr(-.08,.08));obj.scale.set(o.w,o.h,1);obj.updateMatrix();m.setMatrixAt(j,obj.matrix);});m.instanceMatrix.needsUpdate=true;scene.add(m);plantCount+=arr.length;}
 // Dense clumps of real submerged ribbon grasses, roots anchored to the sediment;
 // the upper leaves reach toward the water surface but never protrude above it.
 const subP=[],subC=[],subI=[];
 for(let i=0;i<14;i++){const a=TAU*i/14+rr(-.17,.17),h=rr(.50,1.0),lean=rr(.09,.40),w=rr(.019,.049),rootX=rr(-.10,.10),rootZ=rr(-.10,.10),col=new THREE.Color(pick(['#82b549','#72a845','#a4c65b','#4c853c','#b0c66a'])),base=subP.length/3;
  for(let j=0;j<=8;j++){let q=j/8,r=lean*q*q,ww=w*Math.pow(1-q,.6)+.001;for(const sign of [-1,1]){subP.push(rootX+Math.cos(a)*r+sign*Math.sin(a)*ww,h*q,rootZ+Math.sin(a)*r-sign*Math.cos(a)*ww);let shade=.64+.45*q;subC.push(col.r*shade,col.g*shade,col.b*shade);}
   if(j<8){let u=base+j*2;subI.push(u,u+2,u+1,u+1,u+2,u+3)}
  }
 }
 const subGeo=new THREE.BufferGeometry();subGeo.setAttribute('position',new THREE.Float32BufferAttribute(subP,3));subGeo.setAttribute('color',new THREE.Float32BufferAttribute(subC,3));subGeo.setIndex(subI);subGeo.computeVertexNormals();
 const subMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.83,side:THREE.DoubleSide});
 subMat.onBeforeCompile=shader=>{shader.uniforms.bedTime=clock;shader.vertexShader='uniform float bedTime;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float subPhase=instanceMatrix[3].z*.43+instanceMatrix[3].x*.63;float bend=position.y*position.y;transformed.x+=bend*.20*sin(bedTime*.95+position.y*2.7+subPhase);transformed.z+=bend*.12*cos(bedTime*.77+subPhase);');};subMat.customProgramCacheKey=()=> 'submergedRibbon9';
 const ribbonCount=650,ribbons=new THREE.InstancedMesh(subGeo,subMat,ribbonCount);
 for(let i=0;i<ribbonCount;i++){const s=rr(.12,SECTOR-.12),sign=i%2?-1:1,edge=rr(.85,3.8),x=sign*(halfwidth(s)-edge),y=bedY(s,x)+.02;
  obj.position.set(center(s)+x,y,-s);obj.rotation.set(0,rr(0,TAU),0);const tall=Math.max(.16,Math.min(1.45,-y-.105));obj.scale.set(rr(.58,1.12),tall,rr(.58,1.12));obj.updateMatrix();ribbons.setMatrixAt(i,obj.matrix);}
 ribbons.instanceMatrix.needsUpdate=true;ribbons.computeBoundingSphere();scene.add(ribbons);plantCount+=ribbonCount;
 const staticBase=scene.children.filter(o=>o.isMesh&&!o.userData.explicitBed),sectorBed=bedMeshes.slice();for(const o of staticBase){bendStatic(o);sectorBed.push({o,at:SECTOR*.5});for(let k=1;k<SECTORS;k++){const c=repeatSector(o,k);shapeSectorClone(c,k,false);scene.add(c);sectorBed.push({o:c,at:k*SECTOR+SECTOR*.5});}}
 // Exact stone-face and natural shore geometry is visible through water,
 // with the original UV texture coordinates. Above-water triangles are clipped.
 const shoreMaterials=new Map();let shoreMeshes=0;
 for(const src of shore.sources||[]){if(!src.geometry||!src.geometry.attributes.position)continue;const g=clipSubmergedGeometry(src);if(!g)continue;
  let mt=shoreMaterials.get(src.material);if(!mt){mt=src.material.clone();const original=src.material;mt.onBeforeCompile=original.onBeforeCompile;mt.customProgramCacheKey=()=>original.customProgramCacheKey()+'_shore77';mt.color?.multiplyScalar(.79);mt.side=THREE.DoubleSide;shoreMaterials.set(original,mt);}
  const o=new THREE.Mesh(g,mt);o.position.copy(src.position);o.quaternion.copy(src.quaternion);o.scale.copy(src.scale);scene.add(o);shoreMeshes++;
 }
 // Ribbons of flowing submerged grass, rooted along the shallow willow
 // reach, with all tips bending downstream and drifting together in current.
 const flowP=[],flowC=[],flowI=[];
 for(let i=0;i<15;i++){const x0=rr(-.16,.16),z0=rr(-.14,.16),len=rr(.68,1.72),h=rr(.55,1.05),w=rr(.019,.052),col=new THREE.Color(pick(['#79ad35','#a0c548','#54902f','#b2cc62','#6da63e'])),base=flowP.length/3;
  for(let j=0;j<=9;j++){const t=j/9,x=x0+.11*Math.sin(i*1.91+t*2.8)*t,z=z0-len*t*t,y=h*Math.sin(t*2.19),ww=w*Math.sin(Math.PI*(.07+.89*t))+.001;for(const sg of [-1,1]){flowP.push(x+sg*ww,y,z);const shade=.65+.43*t;flowC.push(col.r*shade,col.g*shade,col.b*shade);}if(j<9){const q=base+j*2;flowI.push(q,q+1,q+2,q+1,q+3,q+2);}}
 }
 const flowGeo=new THREE.BufferGeometry();flowGeo.setAttribute('position',new THREE.Float32BufferAttribute(flowP,3));flowGeo.setAttribute('color',new THREE.Float32BufferAttribute(flowC,3));flowGeo.setIndex(flowI);flowGeo.computeVertexNormals();
 const flowMat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.88});
 flowMat.onBeforeCompile=sh=>{sh.uniforms.bedTime=clock;sh.vertexShader='uniform float bedTime;\n'+sh.vertexShader;sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float h=position.y*position.y;float p=instanceMatrix[3].x*.8+instanceMatrix[3].z*.9;transformed.x+=sin(bedTime*1.1+p+position.z*2.)*h*.10;transformed.z-=h*(.06+.05*sin(bedTime*.92+p));');};flowMat.customProgramCacheKey=()=> 'flow-grass66';
 for(let start=190;start<341;start+=24){const end=Math.min(341,start+24),items=[];for(const side of [-1,1])for(let j=0;j<220;j++){const ss=rr(start,end),ed=rr(.45,halfwidth(ss)-.10),density=.72+.23*Math.sin(ss*.28+side);if(rand()>density)continue;const x=side*(halfwidth(ss)-ed);items.push({ss,x,y:bedY(ss,x)+.008});}
  const grass=new THREE.InstancedMesh(flowGeo,flowMat,items.length);items.forEach((q,i)=>{obj.position.copy(ringPoint(V(center(q.ss)+q.x,q.y,-q.ss)));obj.rotation.set(0,yawFor(q.ss)+rr(-.13,.13),0);obj.scale.set(rr(.80,1.28),Math.max(.18,Math.min(1.45,-q.y-.045)),rr(.70,1.28));obj.updateMatrix();grass.setMatrixAt(i,obj.matrix);});grass.instanceMatrix.needsUpdate=true;grass.computeBoundingSphere();scene.add(grass);sectorBed.push({o:grass,at:(start+end)*.5});plantCount+=items.length;}
 // Rooted middle-channel meadows, with clear sandy gaps between patches.
 // Taller flexible ribbon plants reach toward the light from the deeper
 // bed without protruding through the surface or intersecting boat travel.
 let middleGrassClumps=0,middleGrassPatches=0;
 for(let start=0;start<ROUTE_LENGTH;start+=40){
  const end=Math.min(start+40,ROUTE_LENGTH),items=[],willow=start>=180&&start<341,
   wetland=start>=1560&&start<1940,groups=willow?5:wetland?3:2;
  for(let k=0;k<groups;k++){
   if(!willow&&rand()<.13)continue;
   const anchor=rr(start+3,end-3),ratio=rr(-.53,.53),span=rr(1.0,4.2),width=rr(.65,1.8),count=Math.floor(rr(willow?25:13,willow?42:30));middleGrassPatches++;
   for(let j=0;j<count;j++){const a=rr(0,TAU),r=Math.sqrt(rand()),ss=anchor+Math.cos(a)*span*r,x=Math.max(-halfwidth(ss)*.71,Math.min(halfwidth(ss)*.71,ratio*halfwidth(ss)+Math.sin(a)*width*r)),y=bedY(ss,x)+.014;
    if(y>-.40)continue;items.push({ss,x,y,nearSurface:willow?rr(.48,1.23):rr(.65,1.65)});
   }
  }
  if(!items.length)continue;const grass=new THREE.InstancedMesh(flowGeo,flowMat,items.length);
  items.forEach((q,i)=>{obj.position.copy(ringPoint(V(center(q.ss)+q.x,q.y,-q.ss)));obj.rotation.set(0,yawFor(q.ss)+rr(-.30,.30),0);const tall=Math.max(.16,Math.min(2.75,(-q.y-q.nearSurface)/1.08));obj.scale.set(rr(.70,1.28),tall,rr(.70,1.34));obj.updateMatrix();grass.setMatrixAt(i,obj.matrix);});
  grass.instanceMatrix.needsUpdate=true;grass.computeBoundingSphere();scene.add(grass);sectorBed.push({o:grass,at:(start+end)*.5});middleGrassClumps+=items.length;plantCount+=items.length;
 }
 // The peach blossom reach receives the same flowing grass type and
 // visible seeded river-floor meadow as the willow reach. Extra clumps
 // are rooted in the depth field, with patchy bare mud between them.
 let peachGrassClumps=0,peachGrassPatches=0;
 {
  const savedSeed=seed;
  for(let start=462;start<825;start+=24){const end=Math.min(825,start+24),items=[],market=start>=610;
   for(const side of [-1,1])for(let j=0;j<(market?145:190);j++){const ss=rr(start,end),ed=rr(.45,halfwidth(ss)-.10),density=.67+.24*Math.sin(ss*.24+side);if(rand()>density)continue;const x=side*(halfwidth(ss)-ed),y=bedY(ss,x)+.014;if(y>-.43)continue;items.push({ss,x,y,high:false});}
   for(let group=0;group<(market?2:3);group++){const anchor=rr(start+2,end-2),ratio=rr(-.48,.48),span=rr(1.4,3.5),width=rr(.70,1.65),count=Math.floor(rr(24,38));peachGrassPatches++;
    for(let j=0;j<count;j++){const theta=rr(0,TAU),r=Math.sqrt(rand()),ss=Math.max(start,Math.min(end,anchor+Math.cos(theta)*span*r)),x=Math.max(-halfwidth(ss)*.64,Math.min(halfwidth(ss)*.64,ratio*halfwidth(ss)+Math.sin(theta)*width*r)),y=bedY(ss,x)+.014;if(y>-.55)continue;items.push({ss,x,y,high:true});}
   }
   const grass=new THREE.InstancedMesh(flowGeo,flowMat,items.length);
   items.forEach((q,i)=>{obj.position.copy(ringPoint(V(center(q.ss)+q.x,q.y,-q.ss)));obj.rotation.set(0,yawFor(q.ss)+rr(-.25,.25),0);const tall=q.high?Math.max(.16,Math.min(2.75,(-q.y-rr(.48,1.20))/1.08)):Math.max(.18,Math.min(1.45,-q.y-.055));obj.scale.set(rr(.72,1.28),tall,rr(.77,1.31));obj.updateMatrix();grass.setMatrixAt(i,obj.matrix);});
   grass.instanceMatrix.needsUpdate=true;grass.computeBoundingSphere();scene.add(grass);sectorBed.push({o:grass,at:(start+end)*.5});peachGrassClumps+=items.length;plantCount+=items.length;
  }
  seed=savedSeed;
 }
 // Five nishikigoi varieties, with UV skin maps, fan fins and a continuous swimming bend.
 const koi=await loadKoiAssets(loader);
 const fish=[],koiSchools=[];
 function addFish(at,side,kind,groupPhase,i,spread=1){
  const model=koi.create(kind),root=model.root;
  const scale=rr(.66,1.14);root.scale.setScalar(scale);scene.add(root);
  const layer=i%5<2?0:i%5<4?1:2,preferred=layer===0?rr(.22,.54):layer===1?rr(.57,1.15):rr(1.25,3.08);
  fish.push({root,model,at,side,kind,phase:groupPhase+i*.63,amp:rr(.88,2.4)*spread,rate:rr(.27,.43),edge:rr(1.1,3.25),centerOffset:rr(-.48,.48)*Math.min(1,spread),preferred,layer,diveAmp:rr(.065,.21),stroke:rr(.85,1.28),yDepth:0});
 }
 // Irregular shoal neighbourhoods with both calm gaps and fish-rich pools.
 // Counts, member spread and longitudinal distances vary independently.
 const koiSites=[3,11,13.7,19.8,38,55,67,69.7,73.6,94,117,119.6,124,151,170,187,190.2,196.4,221,239];
 const koiCounts=[4,2,9,4,1,3,10,5,2,1,7,13,4,2,1,9,5,3,2,1];
 for(let i=0;i<koiSites.length;i++){
  const at=koiSites[i]+rr(-.55,.55),side=i%4===0?0:i%2?-1:1,phase=rr(0,TAU),count=koiCounts[i],spread=count>6?rr(.67,1.08):rr(1.0,1.45);
  koiSchools.push({at,count,spread});
  for(let j=0;j<count;j++)addFish(at+rr(-1.4,1.4)*spread,side,(i+j)%5,phase,j,spread);
 }
 // The opening has a visible group but not a continuous carpet of koi.
 for(let j=0;j<5;j++)addFish(5+rr(-1.5,1.5),0,j%5,.4,j,.85);
 const shoals=makeShoals(scene,center,halfwidth,bedY,fluid);
 function update(t,viewer,dt,boats=[]){
  shoals.update(t,viewer,dt,boats);
  clock.value=t;for(const q of sectorBed)q.o.visible=Math.abs(nearPeriod(q.at,viewer)-viewer)<SECTOR*.5+90;
  for(const f of fish){const anchor=nearPeriod(f.at,viewer,SECTOR);f.root.visible=anchor>viewer-5&&anchor<viewer+41;if(!f.root.visible)continue;
   const aa=t*f.rate*.84+f.phase,ss=anchor+Math.sin(aa)*f.amp,turnRadius=f.side?Math.min(.78,f.edge*.43):.90+.28*Math.sin(f.phase)**2,off=(f.side?f.side*(halfwidth(ss)-f.edge):f.centerOffset*halfwidth(ss))+Math.cos(aa)*turnRadius;
   const waterY=Math.min(-.14,Math.max(bedY(ss,off)+.19,-f.preferred+f.diveAmp*Math.sin(aa*.82+f.phase)));f.yDepth=-waterY;f.ss=ss;f.off=off;if(f.breaching)f.root.visible=false;f.root.position.copy(ringPoint(V(center(ss)+off,waterY,-ss)));
   const next=aa+.025,s2=anchor+Math.sin(next)*f.amp,x2=center(s2)+(f.side?f.side*(halfwidth(s2)-f.edge):f.centerOffset*halfwidth(s2))+Math.cos(next)*turnRadius;
   const dx=x2-(center(ss)+off),dz=-s2+ss,targetHeading=-Math.atan2(dx,-dz)+yawFor(ss);if(f.heading===undefined||f.anchor!==anchor){f.heading=targetHeading;f.anchor=anchor;}const turn=Math.atan2(Math.sin(targetHeading-f.heading),Math.cos(targetHeading-f.heading));const step=THREE.MathUtils.clamp(turn,-1.25*dt,1.25*dt);f.heading+=step;f.root.rotation.y=f.heading;f.root.rotation.z=THREE.MathUtils.clamp(-turn*.11,-.12,.12)+.018*Math.sin(t*1.5+f.phase);f.root.rotation.x=Math.cos(aa*.82+f.phase)*.055;
   koi.pose(f.model,t,f.phase,f.stroke);
  }
 }
 const target=new THREE.WebGLRenderTarget(Math.max(320,Math.round(innerWidth*.66)),Math.max(240,Math.round(innerHeight*.66)),{depthBuffer:true,stencilBuffer:false,type:THREE.UnsignedByteType,format:THREE.RGBAFormat});
 target.depthTexture=new THREE.DepthTexture(target.width,target.height,THREE.UnsignedIntType);target.depthTexture.minFilter=target.depthTexture.magFilter=THREE.NearestFilter;target.texture.minFilter=target.texture.magFilter=THREE.LinearFilter;target.texture.generateMipmaps=false;
 const render=(renderer,camera)=>{const previous=renderer.getRenderTarget();renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(previous)};
 let resolution=.66;const resize=(w,h)=>target.setSize(Math.max(320,Math.round(w*resolution)),Math.max(240,Math.round(h*resolution)));
 const setQuality=p=>{resolution=p.bed;resize(innerWidth,innerHeight);};
 return {scene,target,update,render,resize,setQuality,depth,huntCandidates:shoals.huntCandidates,takeMinnow:shoals.takeMinnow,whitefishSurfaceCandidates:shoals.whitefishSurfaceCandidates,createWhitefishBreachModel:shoals.createWhitefishBreachModel,koiAssets:koi,surfaceCandidates:()=>fish.filter(f=>f.root.visible&&!f.breaching&&Number.isFinite(f.ss)),stats:()=>({fish:fish.length,koiSchools:koiSchools.map(q=>({at:q.at,count:q.count})),plants:plantCount,ribbonGrass:ribbonCount,middleGrassClumps,middleGrassPatches,peachGrassClumps,peachGrassPatches,shoreMeshes,continuousBedChunks:bedMeshes.length,visibleFish:fish.filter(f=>f.root.visible).length,depths:fish.filter(f=>f.root.visible).map(f=>Math.round(f.yDepth*100)/100).sort((a,b)=>a-b),depthLayers:3,koi:koi.stats,shoals:shoals.stats()})};
}
