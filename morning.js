import * as THREE from 'three';
import {windFieldGLSL} from './wind-field.js?v=10105';
import {sunVisibilityGLSL,riverMaskGLSL,dawnZoneGLSL} from './sun-visibility.js?v=9943';
// Depth-aware single-scattering approximation. The lit air is integrated along the actual
// camera ray up to the first opaque surface; no textured "light cones" or floating shadow cards.
export function createMorning(renderer,sun,cinematic=false){
 // Stable default allocates no HDR framebuffer or screen-space filters.
 if(!cinematic)return {setQuality:()=>{},render:(scene,camera)=>renderer.render(scene,camera),resize:()=>{},scattering:{uniforms:{reachGain:{value:1}}},composite:{uniforms:{marshClarity:{value:0}}},stats:{depthAware:false,cinematicOptional:true,hdr:false,bloom:false,physicalFog:true,contactAO:false,foregroundMist:false,stableDirectRendering:true}};

 const hdr=!!renderer.extensions?.has?.('EXT_color_buffer_float');
 const type=hdr?THREE.HalfFloatType:THREE.UnsignedByteType;
 const target=new THREE.WebGLRenderTarget(2,2,{type,depthBuffer:true,stencilBuffer:false});
 target.depthTexture=new THREE.DepthTexture(2,2,THREE.UnsignedIntType);target.depthTexture.minFilter=target.depthTexture.magFilter=THREE.NearestFilter;
 target.texture.colorSpace=THREE.LinearSRGBColorSpace;target.texture.minFilter=target.texture.magFilter=THREE.LinearFilter;
 const scatter=new THREE.WebGLRenderTarget(2,2,{type,depthBuffer:false,stencilBuffer:false});scatter.texture.minFilter=scatter.texture.magFilter=THREE.LinearFilter;const bloomA=new THREE.WebGLRenderTarget(2,2,{type,depthBuffer:false}),bloomB=new THREE.WebGLRenderTarget(2,2,{type,depthBuffer:false});const brightSeed=new THREE.WebGLRenderTarget(2,2,{type,depthBuffer:false});const glareTarget=new THREE.WebGLRenderTarget(2,2,{type,depthBuffer:false});for(const q of [bloomA,bloomB,brightSeed,glareTarget])q.texture.minFilter=q.texture.magFilter=THREE.LinearFilter;
 const invProj=new THREE.Matrix4(),cameraWorld=new THREE.Matrix4(),eye=new THREE.Vector3(),lightDir=new THREE.Vector3(),shadowMatrix=new THREE.Matrix4();
 const steamNoise=(()=> {
  const N=64,bytes=new Uint8Array(N*N*N*2);let seed=6328945;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const octaves=[4,9,18].map(n=>({n,a:Float32Array.from({length:n*n*n},rand),b:Float32Array.from({length:n*n*n},rand)}));
  const lerp=(a,b,t)=>a+(b-a)*t,curve=t=>t*t*(3-2*t);
  function noise(o,x,y,z,channel){
   const n=o.n,a=o[channel],xx=x*n/N,yy=y*n/N,zz=z*n/N,i=Math.floor(xx),j=Math.floor(yy),k=Math.floor(zz),u=curve(xx-i),v=curve(yy-j),w=curve(zz-k);
   const at=(x,y,z)=>a[((z%n)*n+y%n)*n+x%n];
   return lerp(lerp(lerp(at(i,j,k),at(i+1,j,k),u),lerp(at(i,j+1,k),at(i+1,j+1,k),u),v),lerp(lerp(at(i,j,k+1),at(i+1,j,k+1),u),lerp(at(i,j+1,k+1),at(i+1,j+1,k+1),u),v),w);
  }
  for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const i=((z*N+y)*N+x)*2;
   bytes[i]=Math.round(255*(.63*noise(octaves[0],x,y,z,'a')+.27*noise(octaves[1],x,y,z,'a')+.10*noise(octaves[2],x,y,z,'a')));
   bytes[i+1]=Math.round(255*(.48*noise(octaves[0],x,y,z,'b')+.35*noise(octaves[1],x,y,z,'b')+.17*noise(octaves[2],x,y,z,'b')));
  }
  const tex=new THREE.Data3DTexture(bytes,N,N,N);tex.format=THREE.RGFormat;tex.type=THREE.UnsignedByteType;tex.minFilter=tex.magFilter=THREE.LinearFilter;tex.wrapS=tex.wrapT=tex.wrapR=THREE.RepeatWrapping;tex.unpackAlignment=1;tex.needsUpdate=true;return tex;
 })();
 const steamFieldGLSL=`
 uniform highp sampler3D steamNoise;
 uniform float steamZone,steamMarsh;
 float steamDensity(vec3 p,float time,float wind){
  if(p.y<-.10||p.y>4.20)return 0.;
  float at=mod(atan(-p.z,p.x+318.3098861838)*318.3098861838,2000.);
  float lake=smoothstep(802.,844.,at)*(1.-smoothstep(1083.,1125.,at)),marsh=smoothstep(1542.,1585.,at)*(1.-smoothstep(1890.,1930.,at));
  float region=max(lake,marsh);
  if(region<.002||p.y>mix(1.85,4.20,marsh))return 0.;
  float water=solarRiverMask(p);
  if(water<.002)return 0.;
  // Broad horizontal spacing and tapered upright plumes. Advection
  // moves the entire 3D pattern continuously in world coordinates, and
  // the second channel breaks up tops into wispy rising pockets.
  vec3 q=vec3((p.x-wind*.25)*.048,(p.y-time*.057)*.178,(p.z+wind*.68)*.048);
  vec2 cloud=texture(steamNoise,q).rg;
  float billow=smoothstep(.42,.65,cloud.r);
  float wisps=smoothstep(.30,.70,cloud.g);
  float top=.48+1.26*wisps;
  float base=smoothstep(-.10,.12,p.y);
  float vertical=base*(1.-smoothstep(top*.34,top,p.y));
  float edges=smoothstep(.12,.76,billow*mix(.61,1.12,wisps));
  float oldSteam=water*region*vertical*edges*mix(.74,1.0,marsh);
  if(marsh<.002)return oldSteam;
  // Wetland steam rises from sparse, persistent roots in actual water.
  // The volume moves upwards about 0.106 m/s; greater wind shear and
  // progressively finer wisps appear with height. The second texture
  // channel varies the local plume top, not one horizontal slab boundary.
  float y=max(0.,p.y)*.80;
  vec2 flow=vec2(-wind*.25-y*(.20+.06*y),wind*.68+y*(.13+.045*y));
  vec2 root=texture(steamNoise,vec3((p.x+flow.x*.32)*.095,.37,(p.z+flow.y*.32)*.095)).rg;
  vec2 adv=texture(steamNoise,vec3((p.x+flow.x)*.113,(y-time*.085)*.205,(p.z+flow.y)*.113)).rg;
  float source=smoothstep(.28,.68,root.r);
  float plume=smoothstep(.32,.70,adv.r);
  float wispy=smoothstep(.28,.74,adv.g);
  float plumeTop=1.10+2.20*smoothstep(.26,.76,root.g*.54+adv.g*.46);
  float dissolve=exp(-y*.43)*(1.-smoothstep(plumeTop*.48,plumeTop,y));
  float origin=smoothstep(-.10,.105,p.y);
  // Decrease bulk near the water; more contrast between open water and
  // isolated pockets, keeping the original integrated optical depth.
  float core=origin*source*plume*mix(.63,1.20,wispy)*dissolve;
  float newSteam=water*marsh*core*1.20;
  return mix(oldSteam,newSteam,marsh);
 }
 `;

 const quadVS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const scattering=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,
  uniforms:{depthTex:{value:target.depthTexture},shadowTex:{value:null},shadowReady:{value:0},airSamples:{value:30},reachGain:{value:1},marshDawn:{value:0},lotusUpperClarity:{value:0},invProj:{value:invProj},cameraWorld:{value:cameraWorld},eye:{value:eye},sunDir:{value:lightDir},sunTint:{value:sun.color},sunPower:{value:sun.intensity},steamNoise:{value:steamNoise},steamZone:{value:0},steamMarsh:{value:0},shadowMatrix:{value:shadowMatrix},clock:{value:0},airWind:{value:0},shadowTexel:{value:1/2048}},
  vertexShader:quadVS,
  fragmentShader:`
  varying vec2 vUv;
  uniform sampler2D depthTex,shadowTex;uniform float shadowReady,clock,airWind,shadowTexel,reachGain,sunPower,lotusUpperClarity,marshDawn;uniform int airSamples;
  uniform mat4 invProj,cameraWorld,shadowMatrix;uniform vec3 eye,sunDir,sunTint;
  uniform vec3 mistCenter[3],mistRadius[3];uniform float mistActive[3];
  float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
${sunVisibilityGLSL}
${dawnZoneGLSL}
${riverMaskGLSL}
${steamFieldGLSL}
  float readShadow(vec3 p){
   if(shadowReady<.5)return 0.;
   vec2 v=solarVisibility(shadowTex,shadowMatrix*vec4(p,1.),shadowTexel);
   return v.x*v.y;
  }
  float mistDensity(vec3 p){
   // Irregular volumes of air, not painted screen-space stripes. Light
   // mist drifts with the same wind displacement as the river surface wisps.
   vec3 q=p+vec3(-airWind*.25,0.,airWind*.78);
   float broad=.53+.23*sin(q.x*.56+q.z*.31+sin(q.y*.79))+.15*sin(q.z*.73-q.x*.24+q.y*.61);
   float detail=.52+.27*sin(q.x*1.38+q.z*.96-q.y*1.17)+.15*sin(q.z*2.1+q.x*.97+q.y*1.51);
   float pockets=smoothstep(.24,.78,broad*.74+detail*.26);
   float h=(p.y-1.55)/3.00;float low=exp(-h*h);
   float high=1.-smoothstep(7.5,13.,p.y);
   float original=(.003+.022*low)*(.27+.73*pockets)*high*(1.-.20*lotusUpperClarity*smoothstep(2.65,5.5,p.y));
   if(steamZone<.001)return original;
   // Only local river steam contributes density. Lotus stays below
   // 1.85m; irregular marsh plumes dissolve naturally below 4.20m.
   float steam=steamDensity(p,clock,airWind)*.105;
   return mix(original,original*.40+steam,steamZone);
  }
  // Project a reflected ray back onto the true navigable water region.
  // No light is bounced from a bank, building or imaginary infinite plane.
  float scatteringPhase(float mu){
   // Henyey–Greenstein forward scattering, bounded at the unresolved
   // solar disc. The small isotropic term includes diffuse sky light.
   float g=.52;
   return clamp(.20+.68*(1.-g*g)/pow(max(.10,1.+g*g-2.*g*mu),1.5),.32,2.55);
  }
  void main(){
   float depth=texture2D(depthTex,vUv).r;
   vec4 clip=vec4(vUv*2.-1.,depth*2.-1.,1.);
   vec4 view=invProj*clip;view/=view.w;
   vec3 surface=(cameraWorld*vec4(view.xyz,1.)).xyz,delta=surface-eye,ray=normalize(delta);
   float dist=min(64.,length(delta)),stepLen=dist/float(max(1,airSamples));
   float phase=scatteringPhase(dot(ray,sunDir));
   vec3 bounceDir=reflect(-sunDir,vec3(0.,1.,0.));
   float reflectance=.02+.98*pow(1.-clamp(sunDir.y,0.,1.),5.);
   float bouncePhase=scatteringPhase(dot(ray,-bounceDir));
   float direct=0.,reflected=0.,trans=1.;
   for(int j=0;j<30;j++){if(j>=airSamples)break;
    float distance=(float(j)+.5)*stepLen;vec3 p=eye+ray*distance;
    float density=mistDensity(p),localRange=smoothstep(.4,2.2,distance)*(1.-smoothstep(42.,64.,distance));
    float sunlit=readShadow(p)*dawnSunDisc(p);
    // Beer–Lambert transmittance and actual sunlight occlusion: no
    // additive lighting in the shadowed volumes between the sunbeams.
    float extinction=1.-exp(-density*stepLen);
    // Low sunlit steam only: the sky and shadowed vapour retain
    // their earlier extinction and density.
    float warmLow=marshDawn*(1.-smoothstep(1.0,2.65,p.y))*.83;
    direct+=trans*extinction*sunlit*phase*localRange*(1.+warmLow);
    // A weak, Fresnel-limited reflection illuminates the underside of
    // low mist only where its source on the water receives sunlight.
    if(p.y>.035&&p.y<2.65&&mod(float(j),2.)<.5){
     vec3 source=p-bounceDir*(p.y/max(.08,bounceDir.y));source.y=.07;
     float canal=solarRiverMask(source);
     if(canal>.01){
      float bounced=readShadow(source)*dawnSunDisc(source)*canal*reflectance*exp(-p.y*.83);
      reflected+=trans*extinction*bounced*bouncePhase*localRange*1.65;
     }
    }
    trans*=exp(-density*stepLen*.94);
   }
   // Alpha stores depth, so the volume cannot bleed over near objects.
   vec3 tint=mix(sunTint,vec3(1.),mix(.16,.018,marshDawn));
   float brightness=clamp(sunPower/2.52,0.,mix(1.30,1.51,marshDawn))*reachGain;
   gl_FragColor=vec4(tint*min((direct*.88+reflected)*brightness,mix(.33,.43,marshDawn)),dist/64.);
  }`});
 const bright=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{source:{value:target.texture},depthTex:{value:target.depthTexture},invProj:{value:invProj},cameraWorld:{value:cameraWorld},texel:{value:new THREE.Vector2(1,1)},hdr:{value:hdr?1:0}},vertexShader:quadVS,fragmentShader:`varying vec2 vUv;uniform sampler2D source,depthTex;uniform mat4 invProj,cameraWorld;uniform vec2 texel;uniform float hdr;
 vec3 extract(vec3 c){float peak=max(max(c.r,c.g),c.b),threshold=mix(.80,.97,hdr);float weight=smoothstep(threshold,threshold+.32,peak);return min(c,vec3(3.))*weight*min(1.,max(0.,peak-threshold+.15));}
 float waterSpark(vec2 uv){
  // All non-water alpha (grass coverage, insects, rain) must be ignored.
  // Otherwise a pale cutout is accidentally expanded as a golden sun flare.
  float d=texture2D(depthTex,uv).r;
  vec4 view=invProj*vec4(uv*2.-1.,d*2.-1.,1.);
  float h=(cameraWorld*vec4(view.xyz/view.w,1.)).y;
  float waterBand=smoothstep(-.32,-.11,h)*(1.-smoothstep(.10,.34,h));
  return waterBand*(1.-texture2D(source,uv).a);
 }
 void main(){
 // Extract individual luminous pixels BEFORE downsampling. Otherwise small
 // glitter cores average with green water and disappear below threshold.
 vec3 c=extract(texture2D(source,vUv).rgb)*.28;
 c+=extract(texture2D(source,vUv+texel*vec2(-1.,-1.)).rgb)*.18;
 c+=extract(texture2D(source,vUv+texel*vec2(1.,-1.)).rgb)*.18;
 c+=extract(texture2D(source,vUv+texel*vec2(-1.,1.)).rgb)*.18;
 c+=extract(texture2D(source,vUv+texel*vec2(1.,1.)).rgb)*.18;
 // Water writes a hint only for its sparse, directly lit glints.
 float spark=waterSpark(vUv);
 spark=max(spark,waterSpark(vUv+texel*vec2(-1.,-1.)));
 spark=max(spark,waterSpark(vUv+texel*vec2(1.,-1.)));
 spark=max(spark,waterSpark(vUv+texel*vec2(-1.,1.)));
 spark=max(spark,waterSpark(vUv+texel*vec2(1.,1.)));
 gl_FragColor=vec4(c,smoothstep(.05,.95,spark));}`});
 const blur=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{source:{value:null},direction:{value:new THREE.Vector2()}},vertexShader:quadVS,fragmentShader:`varying vec2 vUv;uniform sampler2D source;uniform vec2 direction;
 void main(){vec3 c=texture2D(source,vUv).rgb*.204164;for(int i=1;i<=5;i++){float n=float(i);float w=exp(-.115*n*n)*.119;c+=(texture2D(source,vUv+direction*n).rgb+texture2D(source,vUv-direction*n).rgb)*w;}gl_FragColor=vec4(c,1.);}`});
 const glare=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{glintTex:{value:brightSeed.texture},scenePixel:{value:new THREE.Vector2(1,1)}},vertexShader:quadVS,fragmentShader:`varying vec2 vUv;uniform sampler2D glintTex;uniform vec2 scenePixel;
 void main(){float x=0.,y=0.;for(int i=1;i<=5;i++){float k=float(i),w=exp(-.47*k);vec2 dx=vec2(scenePixel.x*k*3.,0.),dy=vec2(0.,scenePixel.y*k*2.4);x+=(texture2D(glintTex,vUv+dx).a+texture2D(glintTex,vUv-dx).a)*w;y+=(texture2D(glintTex,vUv+dy).a+texture2D(glintTex,vUv-dy).a)*w;}gl_FragColor=vec4(min(1.,.38*x+.27*y),0.,0.,1.);}`});
 const composite=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:true,
  uniforms:{steamNoise:{value:steamNoise},steamZone:{value:0},steamMarsh:{value:0},mistSamples:{value:12},aoSamples:{value:8},sceneTex:{value:target.texture},depthTex:{value:target.depthTexture},invProj:{value:invProj},cameraWorld:{value:cameraWorld},clock:{value:0},riverWind:{value:0},mistCenter:{value:Array.from({length:3},()=>new THREE.Vector3())},mistRadius:{value:Array.from({length:3},()=>new THREE.Vector3(4,1.5,6))},mistActive:{value:new Float32Array(3)},lightTex:{value:scatter.texture},bloomTex:{value:bloomA.texture},glareTex:{value:glareTarget.texture},shaftEnabled:{value:1},bloomEnabled:{value:1},lightPixel:{value:new THREE.Vector2(1,1)},scenePixel:{value:new THREE.Vector2(1,1)},hdr:{value:hdr?1:0},marshClarity:{value:0},highAirClarity:{value:0},lotusUpperClarity:{value:0},lotusHorizonMist:{value:0},mapleLowClarity:{value:0},marshHorizonMist:{value:0},marshDawn:{value:0},postStrength:{value:1}},
  vertexShader:quadVS,
  fragmentShader:`
  ${windFieldGLSL}
  varying vec2 vUv;uniform sampler2D sceneTex,lightTex,bloomTex,depthTex,glareTex;uniform float shaftEnabled,bloomEnabled;uniform mat4 invProj,cameraWorld;uniform float clock,riverWind,marshClarity,highAirClarity,lotusUpperClarity,lotusHorizonMist,mapleLowClarity,marshHorizonMist,marshDawn;uniform float mistActive[3];uniform vec3 mistCenter[3],mistRadius[3];uniform vec2 lightPixel,scenePixel;uniform float hdr,postStrength;uniform int mistSamples,aoSamples;
  ${riverMaskGLSL}
  ${steamFieldGLSL}
  vec3 viewAt(vec2 uv){float d=texture2D(depthTex,clamp(uv,vec2(.001),vec2(.999))).r;vec4 p=invProj*vec4(uv*2.-1.,d*2.-1.,1.);return p.xyz/p.w;}
  // Subtle depth-based contact occlusion at actual junctions (shoes/deck,
  // beams/walls, steps/ground). No fake projected planes in air.
  float contactAO(vec2 uv){
   vec3 p=viewAt(uv);float depth=-p.z;if(depth>40.||depth<.12)return 0.;
   vec3 dx=dFdx(p),dy=dFdy(p);vec3 crossN=cross(dx,dy);float normalLen=length(crossN);if(normalLen<.000001)return 0.;vec3 n=crossN/normalLen;if(dot(n,-p)<0.)n=-n;
   float fade=1.-smoothstep(26.,40.,depth),radius=.43,screenR=clamp(.38/depth,.003,.065);
   float ao=0.;for(int i=0;i<8;i++){if(i>=aoSamples)break;float a=float(i)*2.39996323,r=(.48+.50*float(i)/float(max(1,aoSamples-1)))*screenR;vec2 aspect=vec2(scenePixel.x/scenePixel.y,1.);
    vec3 q=viewAt(uv+vec2(cos(a),sin(a))*r*aspect),delta=q-p;float len=length(delta);float valid=(1.-smoothstep(.10,radius,len))*smoothstep(.008,.036,len);
    float facing=max(0.,dot(n,delta/max(.005,len))-.10);ao+=facing*valid;
   }return clamp(ao*.52*8./float(max(1,aoSamples)),0.,.80)*fade;
  }
  vec3 sampleLight(vec2 uv,float distance){
   // Bilateral upsample: mist in the background cannot bleed onto a
   // foreground hull, person, eave or bridge edge.
   vec3 total=vec3(0.);float weight=0.;
   for(int i=0;i<5;i++){
    vec2 offset=i==0?vec2(0.):i==1?vec2(1.,0.):i==2?vec2(-1.,0.):i==3?vec2(0.,1.):vec2(0.,-1.);
    vec4 q=texture2D(lightTex,uv+offset*lightPixel);
    float w=(i==0?.42:.145)*exp(-abs(q.a-distance)*72.);
    total+=q.rgb*w;weight+=w;
   }
   return total/max(.001,weight);
  }
  vec3 glow(vec2 pos){vec3 v=texture2D(sceneTex,pos).rgb;return max(v-vec3(mix(.88,1.,hdr)),vec3(0.));}
  // Only redistribute bright light, not the underlying scene colour.
  // A small full-resolution diffusion kernel joins speckled fibres and
  // leaf tips while the wide bloom retains a gentle optical halo.
  vec3 lightExcess(vec2 uv){
   vec3 c=texture2D(sceneTex,clamp(uv,vec2(.001),vec2(.999))).rgb;
   float peak=max(c.r,max(c.g,c.b));
   return max(c-vec3(.48),vec3(0.))*smoothstep(.54,.88,peak);
  }
  vec3 softLocalHighlight(vec2 uv){
   vec3 center=lightExcess(uv),g=center*.32;
   for(int j=0;j<8;j++){
    float angle=float(j)*.78539816;
    vec2 offset=vec2(cos(angle),sin(angle))*scenePixel*1.85;
    g+=lightExcess(uv+offset)*.085;
   }
   return .68*(g-center)+.18*g;
  }
  float oldTownMist(vec3 p){
   float at=mod(atan(-p.z,p.x+318.3098861838)*318.3098861838,2000.);
   return max(1.-smoothstep(145.,215.,at),smoothstep(1930.,1990.,at));
  }
  float riverVapor(vec3 p){
   float rs=atan(-p.z,p.x+318.3098861838)*318.3098861838,rx=length(vec2(p.x+318.3098861838,p.z))-318.3098861838,b=rs*.02513274123;
   float mid=6.8*sin(b)+2.*sin(2.*b),at=mod(rs,2000.);
   float a=smoothstep(250.,265.,at)*(1.-smoothstep(308.,340.,at)),b0=smoothstep(860.,885.,at)*(1.-smoothstep(1005.,1065.,at)),c0=smoothstep(1580.,1630.,at)*(1.-smoothstep(1820.,1915.,at));
   if(a>0.)mid=mix(mid,(318.3098861838+3.2)/cos((at-280.)/318.3098861838)-318.3098861838,a);
   if(b0>0.)mid=mix(mid,(318.3098861838+3.2)/cos((at-945.)/318.3098861838)-318.3098861838,b0);
   if(c0>0.)mid=mix(mid,(318.3098861838+3.2)/cos((at-1725.)/318.3098861838)-318.3098861838,c0);
   float marsh=smoothstep(1540.,1600.,at)*(1.-smoothstep(1905.,1970.,at));
   float hw=5.4+.95*sin(b+1.)+.35*sin(3.*b)+15.1*smoothstep(820.,880.,at)*(1.-smoothstep(1040.,1110.,at))+19.2*marsh;
   float canal=1.-smoothstep(hw-.55,hw+.12,abs(rx-mid));
   float u=rx-mid-riverWind*.18,v=rs-riverWind;
   // Broad irregular banks drift lengthwise and across the water. A soft
   // second frequency breaks them up without turning them into dots.
   float waves=.48+.29*sin(v*.39+u*.72+.65*sin(u*.51))+ .18*sin(v*.83-u*.38)+.08*sin(v*1.47+u*.91);
   float gust=inkLocalGust(vec2(rx,-rs),clock);
   float wisps=smoothstep(.27,.77,waves);
   // Move a veil of elongated vapour into the wind direction, leaving
   // translucent gaps behind the advancing front. Existing depth samples.
   if(gust>.00001){
    float drift=rx*.29-rs*.51-clock*2.25;
    float ribbons=smoothstep(.26,.80,.5+.34*sin(drift+.65*sin(rs*.16+clock*.21))+.13*sin(drift*2.2+rx*.17));
    wisps=mix(wisps,ribbons*1.75,gust*.90);
   }
   float height=exp(-max(0.,p.y)*1.55)*(1.-smoothstep(.72,1.65,p.y));
   return canal*wisps*height;
  }
  // Instead of uniform samples from the camera (which almost all miss
  // a thin surface layer at six samples), sample the actual segment of
  // the unobstructed view ray within 1.65m of the river. Four samples
  // at EVERY quality level preserve the same smoke density and motion.
  float surfaceVaporTau(vec3 eye,vec3 dir,float total){
   float end=min(total,76.),start=0.;
   if(abs(dir.y)<.00001){if(eye.y>=1.65||eye.y<-.12)return 0.;}
   else{
    float a=(-.12-eye.y)/dir.y,b=(1.65-eye.y)/dir.y;
    start=max(0.,min(a,b));end=min(end,max(a,b));
   }
   float len=end-start;if(len<=0.)return 0.;
   float tau=0.;
   for(int j=0;j<4;j++){
    float at=start+len*(float(j)+.5)*.25;
    vec3 p=eye+dir*at;
    float town=oldTownMist(p);
    float fade=1.-smoothstep(45.,76.,at);
    float marshAt=mod(atan(-p.z,p.x+318.3098861838)*318.3098861838,2000.);
    float dawnZone=marshDawn*smoothstep(1540.,1600.,marshAt)*(1.-smoothstep(1905.,1970.,marshAt));
    float vapor=riverVapor(p);
    float ordinary=vapor*mix(.057,.255,town);
    float dawnVapor=.250*vapor*smoothstep(.025,.25,vapor);
    tau+=mix(ordinary,dawnVapor,dawnZone)*fade*len*.25;
   }
   return tau;
  }
  // The old sinusoidal ribbons are replaced in the two wide reaches
  // by the new low, irregular volumetric plumes. Clip the ray segment
  // before the first opaque surface, and never paint a horizon stripe.
  float openWaterSteam(vec3 dst){
   vec3 eye=cameraWorld[3].xyz,delta=dst-eye;
   float total=length(delta);if(total<.1)return 0.;
   vec3 dir=delta/total;float run=min(total,68.),lo=0.,hi=run;
   float steamTop=mix(1.85,4.20,steamMarsh);
   if(abs(dir.y)<.00001){if(eye.y>=steamTop||eye.y<-.10)return 0.;}
   else{
    float a=(-.10-eye.y)/dir.y,b=(steamTop-eye.y)/dir.y;
    lo=max(0.,min(a,b));hi=min(run,max(a,b));
   }
   float span=hi-lo;if(span<=0.)return 0.;
   float tau=0.;
   // Integrate the visible region, not the whole ray. Same 8 samples
   // as the previous version; individual plume tops dissolve in density.
   for(int i=0;i<8;i++){
    float d=lo+span*(float(i)+.5)*.125;
    vec3 p=eye+dir*d;
    float fade=smoothstep(1.7,4.2,d)*(1.-smoothstep(49.,68.,d));
    tau+=steamDensity(p,clock,riverWind)*fade;
   }
   return tau*span*.125*mix(.105,.138,steamMarsh);
  }
  // One neutral mist volume along the actual ray. Do not apply a
  // separate veil based on the height/material of the destination.
  // All density transitions (including the river surface) are smooth.
  float ambientRiverMist(vec3 dst){
   vec3 eye=cameraWorld[3].xyz,delta=dst-eye;
   float total=length(delta);if(total<.025)return 0.;
   float run=min(total,32.);vec3 dir=delta/total;
   float tau=0.;
   float cameraRoute=mod(atan(-eye.z,eye.x+318.3098861838)*318.3098861838,2000.);
   if(cameraRoute>=270.&&cameraRoute<=1875.)return surfaceVaporTau(eye,dir,total);
   for(int j=0;j<12;j++){
    if(j>=mistSamples)break;float t=(float(j)+.5)/float(max(1,mistSamples));vec3 p=eye+dir*(run*t);
    float town=oldTownMist(p);
    float y=(p.y-1.55)/2.7;
    float h=exp(-y*y)*(1.-smoothstep(4.8,7.1,p.y));
    float drifting=.58+.25*sin(p.x*.43+p.z*.36-riverWind*.24)+.15*sin(p.z*.77+p.y*.82+riverWind*.10);
    float w=.26+.74*smoothstep(.22,.78,drifting);
    float distanceFade=1.-smoothstep(19.,32.,run*t);
    tau+=town*h*w*.017*distanceFade*smoothstep(2.5,9.,run*t)*run/float(max(1,mistSamples));
   }
   return tau+surfaceVaporTau(eye,dir,total);
  }
  // A camera ray intersecting an actual local fog volume receives fog
  // only over its path through the moving ellipsoid, capped by scene depth.
  float crossingFog(vec3 dst,vec3 center,vec3 radius,float strength){
   if(strength<.001)return 0.;
   vec3 eye=cameraWorld[3].xyz,d=dst-eye;
   float len=length(d);if(len<1.8)return 0.;
   vec3 o=(eye-center)/radius,v=d/radius;
   float A=dot(v,v),B=dot(o,v),C=dot(o,o)-1.,disc=B*B-A*C;
   if(A<.000001||disc<=0.)return 0.;
   float rt=sqrt(disc),lo=max(1.8/len,(-B-rt)/A),hi=min(1.,(-B+rt)/A);
   if(hi<=lo)return 0.;
   float optical=0.;
   for(int j=0;j<4;j++){
    float u=mix(lo,hi,(float(j)+.5)/4.);vec3 p=o+v*u,wp=eye+d*u;
    float envelope=pow(max(0.,1.-dot(p,p)),1.24);
    float w=.55+.26*sin(wp.x*.82+wp.z*.51-riverWind*.48)+.16*sin(wp.z*1.39-wp.y*.92+riverWind*.36);
    // Exclude the immediate camera neighbourhood with a smooth fade.
    optical+=envelope*max(.08,w)*smoothstep(1.8,4.8,len*u);
   }
   float tau=len*(hi-lo)*optical*.071*strength;
   return .36*(1.-exp(-tau/.36));
  }
  // Tiny lens diffraction arms on the few genuine golden peaks, not
  // sprites over the water. Existing wide bloom supplies the soft halo.
  float goldenGlare(vec2 uv){return texture2D(glareTex,uv).r;}
  void main(){vec3 c=texture2D(sceneTex,vUv).rgb;if(postStrength>.0001){c*=1.-contactAO(vUv)*.38*postStrength;
   if(bloomEnabled>.5){vec3 glowSum=glow(vUv+vec2(scenePixel.x*3.,0.))+glow(vUv-vec2(scenePixel.x*3.,0.))+glow(vUv+vec2(0.,scenePixel.y*3.))+glow(vUv-vec2(0.,scenePixel.y*3.));
   c+=(texture2D(bloomTex,vUv).rgb*.68+glowSum*.017)*postStrength;}
   vec3 rayView=viewAt(vUv);
   float airHeight=(cameraWorld*vec4(rayView,1.)).y;float visibleShaft=mix(.31,.80,smoothstep(.06,.65,airHeight));
   // Depth-aware foreground river mist, stronger close to the water and
   // with slowly moving density variations. No floating shadow planes.
   vec3 vp=viewAt(vUv),wp=(cameraWorld*vec4(vp,1.)).xyz;float d=-vp.z;
   if(bloomEnabled>.5){float glowObjects=smoothstep(.28,.60,wp.y)*(1.-smoothstep(44.,85.,d))*(1.-oldTownMist(wp));
   if(glowObjects>.001)c+=softLocalHighlight(vUv)*glowObjects*postStrength;}

   float nearFog=(1.-exp(-d*.082))*(1.-smoothstep(23.,78.,d));
   float lowMist=exp(-max(0.,wp.y)*.59),vapor=.79+.15*sin(wp.x*.42+wp.z*.29+clock*.20)+.06*sin(wp.z*.77-clock*.17);
   // The relief applies only to high, distant pixels. At river and
   // human height the original mist computation is exactly unchanged.
   float lakeUpperKeep=1.-.20*lotusUpperClarity*smoothstep(1.7,5.5,wp.y)*smoothstep(12.,32.,d);
   float altitudeRelief=highAirClarity*smoothstep(2.8,7.5,wp.y)*smoothstep(12.,35.,d);
   float mapleGroundRelief=mapleLowClarity*(1.-smoothstep(2.7,5.8,wp.y))*smoothstep(.12,.42,wp.y)*smoothstep(12.,28.,d);
   float townSurface=oldTownMist(wp);
   float density=nearFog*(.035+.11*lowMist)*vapor*(1.-townSurface)*(1.-.58*altitudeRelief)*(1.-.15*mapleGroundRelief)*lakeUpperKeep;
   c=mix(c,vec3(.39,.49,.40),clamp(density*.78*(1.-.69*marshClarity)*postStrength*(1.-.73*steamZone),0.,mix(.10,.13,oldTownMist(wp))));
   float localFog=steamZone>.999?0.:ambientRiverMist(wp)*(1.-steamZone);
   float oldFogZone=oldTownMist(cameraWorld[3].xyz);
   // Combine extinction in one continuous volume instead of applying
   // independent, flattening colour washes. These pockets are anchored
   // in the river, depth-clipped and never attached to the camera.
   float cloud=0.;
   for(int j=0;j<3;j++)cloud+=crossingFog(wp,mistCenter[j],mistRadius[j],mistActive[j]);
   float tau=(localFog+.42*(1.-exp(-cloud/.42)))*postStrength*(1.-.60*marshClarity+.68*marshDawn);
   float cap=mix(mix(.23,.38,oldFogZone),.34,marshDawn);
   float gatePixelAt=mod(atan(-wp.z,wp.x+318.3098861838)*318.3098861838,2000.);
   float gatePixelDistance=abs(mod(gatePixelAt-1964.+1000.,2000.)-1000.);
   float frontGateAir= smoothstep(12.,32.,gatePixelDistance);
   float merged=cap*(1.-exp(-tau/cap))*mix(1.,frontGateAir,marshDawn)*(1.-.55*altitudeRelief)*(1.-.15*mapleGroundRelief)*lakeUpperKeep;
   c=mix(c,mix(mix(vec3(.54,.61,.56),vec3(.60,.66,.61),oldFogZone),vec3(.78,.67,.53),.52*marshDawn),merged);
   if(steamZone>.001){
    float vaporTau=openWaterSteam(wp)*steamZone*postStrength;
    float opacity=.38*(1.-exp(-vaporTau/.38));
    // Unlit vapor remains soft neutral-olive grey; the actual shadowed
    // solar scattering pass below supplies the subdued amber light.
    vec3 oldSteamTint=mix(vec3(.53,.55,.48),vec3(.66,.59,.45),steamMarsh*.65+.18);
    vec3 steamTint=mix(oldSteamTint,vec3(.60,.61,.57),steamMarsh*.67);
    c=mix(c,steamTint,opacity);
   }
   // Direct scattering is already depth-integrated and attenuated; retain
   // the lit pockets after the neutral ambient veil.
   if(shaftEnabled>.5)c+=sampleLight(vUv,min(64.,length(rayView))/64.)*visibleShaft*(1.+.47*marshDawn)*mix(1.,.28+.72*frontGateAir,marshDawn)*postStrength*(1.-.68*altitudeRelief)*(1.-.15*mapleGroundRelief);

   float waterGlareMask=smoothstep(-.24,-.08,airHeight)*(1.-smoothstep(.15,.38,airHeight));
   if(bloomEnabled>.5&&waterGlareMask>0.)c+=vec3(1.,.69,.25)*goldenGlare(vUv)*.90*postStrength*waterGlareMask;
   // At the broad lotus basin, the far bank and the mountain backdrop
   // need to meet through the same soft atmospheric volume. Integrate a
   // smooth distance extinction over near-horizontal world-space rays;
   // no fog planes, polygon boundaries, or fixed screen-space stripe.
   if(max(lotusHorizonMist,marshHorizonMist)>.001){
    vec3 horizonRay=wp-cameraWorld[3].xyz;
    float horizonDistance=length(horizonRay);
    vec3 horizonDir=horizonRay/max(.001,horizonDistance);
    float horizonAngle=smoothstep(-.25,-.065,horizonDir.y)*(1.-smoothstep(.035,.235,horizonDir.y));
    // Faint broad, drifting variations prevent a uniform horizontal band.
    float billow=.84+.10*sin(horizonDir.x*13.+horizonDir.z*9.-riverWind*.08)+.06*sin(horizonDir.z*23.-horizonDir.x*7.+clock*.05);
    float horizonTau=max(0.,horizonDistance-38.)*.017*smoothstep(38.,60.,horizonDistance);
    float marshTau=max(0.,horizonDistance-65.)*.020*smoothstep(65.,112.,horizonDistance);
    // Depth-resolved very distant air softens the distant ground/sky
    // seam; use broad varying elevation falloff instead of a hard layer.
    float undulation=.010*sin(horizonDir.x*11.+horizonDir.z*8.+riverWind*.06)+.007*sin(horizonDir.z*25.-horizonDir.x*12.+clock*.027);
    float elevation=horizonDir.y+.012-undulation;
    float marshProfile=exp(-pow(elevation/(.046+.020*billow),2.))*(1.-smoothstep(.032,.105,horizonDir.y));
    // Depth-independent shared haze at the very distant ground/sky
    // junction; soft falloff above the horizon leaves high mountains open.
    float seamProfile=1.-smoothstep(.025,.080,abs(elevation));
    float seamMist=smoothstep(85.,165.,horizonDistance)*seamProfile;
    float lotusMist=.65*(1.-exp(-horizonTau))*lotusHorizonMist*horizonAngle*billow;
    float upperMistRelief=1.-.20*smoothstep(.005,.075,horizonDir.y);
    float gateAt=mod(atan(-wp.z,wp.x+318.3098861838)*318.3098861838,2000.);
    // The city wall and opening are real opaque landmarks, not a
    // ground/sky seam. Fade only this synthetic horizon band near gate.
    float gateDistance=abs(mod(gateAt-1964.+1000.,2000.)-1000.);
    float gateKeep=smoothstep(38.,85.,gateDistance);
    float marshMist=.80*max(.62*(1.-exp(-marshTau))*marshProfile,seamMist)*marshHorizonMist*upperMistRelief*gateKeep;
    float distantMist=max(lotusMist,marshMist)*postStrength*lakeUpperKeep;
    // The distant air and sunlit wetland share the same warm palette.
    vec3 hazeColor=mix(vec3(.56,.62,.59),vec3(.88,.70,.47),marshDawn*.98);
    c=mix(c,hazeColor,distantMist);
   }
   // A gentle depth-aware filmic contrast adjustment. Preserve the mist
   // and mountain layers, and don't crush black fabric or pale highlights.
   float luminance=max(0.,dot(c,vec3(.2126,.7152,.0722)));
   float grade=mix(.94,1.105,smoothstep(.075,.56,luminance));
   float foreground=1.-smoothstep(35.,135.,d);
   float contrastAmount=postStrength*(.12+.88*foreground);
   c*=mix(1.,grade,contrastAmount);
   if(any(isnan(c))||any(isinf(c)))c=texture2D(sceneTex,vUv).rgb;}gl_FragColor=vec4(clamp(c,vec3(0.),vec3(20.)),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
 // Both atmospheric passes reference the same moving world-space volumes.
 for(const key of ['mistCenter','mistRadius','mistActive'])scattering.uniforms[key]=composite.uniforms[key];
 const fxScene=new THREE.Scene(),fxCam=new THREE.OrthographicCamera(-1,1,1,-1,0,2),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),scattering);quad.frustumCulled=false;fxScene.add(quad);
 let shaftsEnabled=true,bloomEnabled=true;const setEffects=e=>{shaftsEnabled=e.shafts!==false;bloomEnabled=e.bloom!==false;composite.uniforms.shaftEnabled.value=shaftsEnabled?1:0;composite.uniforms.bloomEnabled.value=bloomEnabled?1:0;};
 let scale=.46;const resize=(w,h)=>{
  const pixel=document.documentElement.dataset.inkResolution&&document.documentElement.dataset.inkResolution!=='auto'?renderer.getPixelRatio():Math.min(renderer.getPixelRatio?.()??1,1.35),rw=Math.max(320,Math.floor(w*pixel)),rh=Math.max(240,Math.floor(h*pixel));
  target.setSize(rw,rh);bloomA.setSize(Math.max(96,Math.round(rw*.23)),Math.max(72,Math.round(rh*.23)));bloomB.setSize(bloomA.width,bloomA.height);brightSeed.setSize(bloomA.width,bloomA.height);glareTarget.setSize(bloomA.width,bloomA.height);glare.uniforms.scenePixel.value.set(1/rw,1/rh);bright.uniforms.texel.value.set(1/rw,1/rh);scatter.setSize(Math.max(160,Math.round(rw*scale)),Math.max(120,Math.round(rh*scale)));
  composite.uniforms.lightPixel.value.set(1/scatter.width,1/scatter.height);composite.uniforms.scenePixel.value.set(1/rw,1/rh);
 };
 const setQuality=p=>{scale=p.scatter;scattering.uniforms.airSamples.value=p.airSamples;composite.uniforms.mistSamples.value=p.mistSamples;composite.uniforms.aoSamples.value=p.aoSamples;resize(innerWidth,innerHeight);};
 resize(innerWidth,innerHeight);
 function render(scene,camera,t,wind=0,mist=null){
  const previous=renderer.getRenderTarget();renderer.setRenderTarget(target);renderer.render(scene,camera);
  camera.updateMatrixWorld(true);
  invProj.copy(camera.projectionMatrixInverse);cameraWorld.copy(camera.matrixWorld);eye.setFromMatrixPosition(camera.matrixWorld);lightDir.copy(sun.position).sub(sun.target.position).normalize();shadowMatrix.copy(sun.shadow.matrix);scattering.uniforms.clock.value=t;scattering.uniforms.sunPower.value=sun.intensity;scattering.uniforms.airWind.value=wind;scattering.uniforms.shadowTexel.value=1/sun.shadow.mapSize.x;composite.uniforms.clock.value=t;composite.uniforms.riverWind.value=wind;for(let i=0;i<3;i++){const q=mist?.[i];composite.uniforms.mistActive.value[i]=q?.active||0;if(q){composite.uniforms.mistCenter.value[i].copy(q.center);composite.uniforms.mistRadius.value[i].copy(q.radius);}}
  if(sun.shadow.map){scattering.uniforms.shadowReady.value=1;scattering.uniforms.shadowTex.value=sun.shadow.map.texture;}
  if(shaftsEnabled){quad.material=scattering;renderer.setRenderTarget(scatter);renderer.render(fxScene,fxCam);}
  if(bloomEnabled){quad.material=bright;renderer.setRenderTarget(brightSeed);renderer.render(fxScene,fxCam);quad.material=glare;renderer.setRenderTarget(glareTarget);renderer.render(fxScene,fxCam);quad.material=blur;blur.uniforms.source.value=brightSeed.texture;blur.uniforms.direction.value.set(1.6/bloomA.width,0);renderer.setRenderTarget(bloomB);renderer.render(fxScene,fxCam);blur.uniforms.source.value=bloomB.texture;blur.uniforms.direction.value.set(0,1.6/bloomB.height);renderer.setRenderTarget(bloomA);renderer.render(fxScene,fxCam);}
  quad.material=composite;renderer.setRenderTarget(previous);renderer.render(fxScene,fxCam);
 }
 return {render,resize,setQuality,setEffects,target,scatter,scattering,composite,bright,blur,stats:{cinematicOptional:true,depthAware:true,samples:30,screenScale:.46,depthBilateral:true,shadowedAirWisps:true,hdr,bloom:true,physicalFog:true,contactAO:true,foregroundMist:true}};
}
