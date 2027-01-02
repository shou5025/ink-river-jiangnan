// A small periodic light-density atlas, not a photograph or emissive
// decal. Curved Voronoi folds approximate focused light between wave
// crests. The field will be advected by the actual source-water normals.
export function causticFoldAtlas(size=256,cells=6){
 const data=new Uint8Array(size*size*4);
 const hash=(i,j,s)=>{let x=(Math.imul(i+37,374761393)^Math.imul(j+19,668265263)^Math.imul(s+7,1442695041))>>>0;x=Math.imul(x^(x>>>13),1274126177)>>>0;return (x^(x>>>16))>>>0;};
 const wrap=x=>((x%cells)+cells)%cells,rand=(i,j,s)=>hash(wrap(i),wrap(j),s)/4294967296;
 const smooth=(a,b,x)=>{let t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=(x+.5)/size*cells,v=(y+.5)/size*cells,k=Math.PI*2/cells;
  const px=u+.23*Math.sin(k*(2*v+u))+.11*Math.sin(k*(3*v-2*u)+.7);
  const py=v+.21*Math.sin(k*(2*u-v)+1.1)+.12*Math.sin(k*(3*u+v));
  const ix=Math.floor(px),iy=Math.floor(py);let a=Infinity,b=Infinity,ax=0,ay=0,bx=0,by=0;
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
   const cx=ix+dx,cy=iy+dy,sx=cx+.15+.70*rand(cx,cy,0),sy=cy+.15+.70*rand(cx,cy,1),d=(sx-px)**2+(sy-py)**2;
   if(d<a){b=a;bx=ax;by=ay;a=d;ax=sx;ay=sy;}else if(d<b){b=d;bx=sx;by=sy;}
  }
  // Exact distance to the perpendicular bisector of two nearest sites.
  // The soft shoulder broadens the narrow white fold into a natural glow.
  const d=(b-a)/Math.max(.15,2*Math.hypot(ax-bx,ay-by));
  const width=.052+.116*smooth(.15,.85,.5+.35*Math.sin(k*(u*2-v)+.85*Math.sin(k*v*2))+.15*Math.sin(k*(3*u+2*v)));
  const core=1-smooth(.006,width+.045,d),halo=(1-smooth(width*.48,width*2.85+.045,d))*.51;
  const modulation=.52+.29*Math.sin(k*(u+v*2)+.9*Math.sin(k*u*3))+.19*Math.sin(k*(3*u-2*v)+1.65);
  const local=.19+.81*smooth(.12,.76,modulation);
  const lum=Math.min(1,(core*.74+halo*.51)*local);
  const i=(y*size+x)*4;data[i]=Math.round(lum*255);data[i+1]=Math.round(halo*local*255);data[i+2]=0;data[i+3]=255;
 }
 return data;
}
// A bounded first-bounce caustic approximation. The reflected ray is
// traced back to the live river, with the same analytical crest phases
// as waterField, and its local heightfield correction from the fluid.
export const waterCausticGLSL=`
uniform float bounceClock,bounceViewer,bounceEnabled;
uniform sampler2D bounceFluid;
uniform sampler2D bounceFoldAtlas;
uniform vec2 bounceFluidOrigin,bounceFluidSize;
vec2 bounceLogical(vec2 w){
 float s=atan(-w.y,w.x+318.3098861838)*318.3098861838;
 s+=floor((bounceViewer-s)/2000.+.5)*2000.;
 return vec2(length(w+vec2(318.3098861838,0.))-318.3098861838,-s);
}
void bounceTerm(vec2 p,vec2 k,float a,float omega,float phase,inout vec2 gradient,inout vec3 hessian,inout float height){
 float ph=dot(p,k)-omega*bounceClock+phase,si=sin(ph),co=cos(ph);
 height+=a*si;gradient+=a*k*co;
 hessian-=a*si*vec3(k.x*k.x,k.x*k.y,k.y*k.y)/(1.+.035*dot(k,k));
}
void bounceWaves(vec3 source,out vec3 n,out vec3 hessian,out float h){
 vec2 q=bounceLogical(source.xz),g=vec2(0.);hessian=vec3(0.);h=0.;
 // Exactly the six low-amplitude components of the surface wave field.
 bounceTerm(q,vec2(.60,1.95),.035,.84,0.,g,hessian,h);
 bounceTerm(q,vec2(-1.30,3.18),.019,1.37,2.1,g,hessian,h);
 bounceTerm(q,vec2(2.10,4.65),.012,2.08,.7,g,hessian,h);
 bounceTerm(q,vec2(-3.5,6.10),.008,2.84,4.0,g,hessian,h);
 bounceTerm(q,vec2(6.8,-9.8),.0045,3.25,1.7,g,hessian,h);
 bounceTerm(q,vec2(12.5,17.3),.0019,4.5,2.7,g,hessian,h);
 g*=1.32;h*=1.32;hessian*=1.32;
 vec2 uv=(q-bounceFluidOrigin)/bounceFluidSize;
 float local=smoothstep(.015,.115,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
 if(local>.001){vec4 f=texture2D(bounceFluid,clamp(uv,vec2(.002),vec2(.998)));g+=(f.yz-.50196)*2.*local;h+=(f.x-.50196)*.48*local;}
 float theta=-q.y/318.3098861838;
 vec2 worldGradient=mat2(cos(theta),-sin(theta),sin(theta),cos(theta))*g;
 n=normalize(vec3(-worldGradient.x,1.,-worldGradient.y));h*=.83;
}
vec3 reflectedRiverLightStyled(vec3 p,vec3 normalView,vec3 sunDir,mat4 lightMatrix,sampler2D shadowMap,vec2 shadowSize,float stoneReceiver){
 if(bounceEnabled<.5||p.y<=.055||p.y>6.6||dawnSunDisc(p)<.025)return vec3(0.);
 // Distant receivers need only their ambient/daylight response. Stone
 // keeps its distinct medium-distance reflected waves.
 float receiverDistance=length(cameraPosition-p);
 float distanceFade=1.-smoothstep(mix(32.,60.,stoneReceiver),mix(55.,90.,stoneReceiver),receiverDistance);
 if(distanceFade<.001)return vec3(0.);
 vec3 L=normalize(sunDir),R=reflect(-L,vec3(0.,1.,0.));
 // A fixed world-space water patch illuminates each wall/bridge point.
 // Ray direction and brightness evolve with waves; the pattern itself
 // is not reprojected using a viewer-dependent refined source.
 vec3 source=p-R*(p.y/max(.10,R.y));source.y=.055;
 float water=solarRiverMask(source);
 if(water<.001)return vec3(0.);
 vec3 n,H;float h;bounceWaves(source,n,H,h);
 source.y=h+.055;
 vec3 ray=reflect(-L,n),toReceiver=normalize(p-source);
 if(ray.y<.055)return vec3(0.);
 float alignment=dot(ray,toReceiver);
 float directional=mix(smoothstep(.63,.96,alignment),smoothstep(.39,.87,alignment),stoneReceiver);
 vec3 worldNormal=normalize(transpose(mat3(viewMatrix))*normalView);
 float cosine=max(0.,dot(worldNormal,-toReceiver));
 if(cosine<.001||directional<.001)return vec3(0.);
 vec2 visibility=solarVisibility(shadowMap,lightMatrix*vec4(source+vec3(0.,.055,0.),1.),1./shadowSize.x);
 float sun=smoothstep(.24,.93,visibility.x*visibility.y)*dawnSunDisc(source);
 if(sun<.001)return vec3(0.);
 // Curvature changes the reflected beam density. A bounded Jacobian
 // approximation creates moving bright ribbons, not random sparkle dots.
 float travel=min(1.8,.34*p.y+.20);
 float Jxx=1.-2.*travel*H.x,Jxz=-2.*travel*H.y,Jzz=1.-2.*travel*H.z;
 float determinant=abs(Jxx*Jzz-Jxz*Jxz);
 float focus=clamp(.64/(.30+determinant),.13,2.0);
 // Two overlapping optical-fold fields deform locally as the source
 // waves converge and diverge. Neither is a translated global texture.
 // The angular logical coordinate is periodic around the whole 2 km
 // river; integer longitudinal tile counts preserve the wrap seam.
 float s=mod(atan(-source.z,source.x+318.3098861838)*318.3098861838,2000.);
 vec2 logical=vec2(length(source.xz+vec2(318.3098861838,0.))-318.3098861838,-s);
 vec2 q=logical;float t=bounceClock;
 // Local warping (bounded displacement) makes separate folds stretch,
 // pinch and relax at different phases rather than rocking in unison.
 // Slowly varying periodic world fields control the broad deformation.
 float ring=6.28318530718*s/2000.;
 vec2 warpA=vec2(.076*sin(q.x*.92+ring*177.-t*.76)+.040*sin(q.x*2.2-ring*338.+t*.88),
                 .086*sin(q.x*.64-ring*207.+t*.58)+.032*sin(q.x*1.6+ring*440.-t*1.32));
 vec2 warpB=vec2(.091*sin(q.x*1.3-ring*264.+t*.64)+.037*sin(q.x*2.1+ring*327.-t*.90),
                 .073*sin(q.x*.86+ring*145.-t*.77)+.036*sin(q.x*2.5-ring*462.+t*1.17));
 // Locally refract the stationary fold fields by actual source-water
 // normals; smaller than one tile so the projected image stays anchored.
 vec2 slope=vec2(n.x,n.z);
 vec2 uvA=q*vec2(.137,.119)+warpA+slope*.11;
 vec2 uvB=q*vec2(.169,.153)+vec2(.37,.68)+warpB-slope*.085;
 vec2 foldA=texture2D(bounceFoldAtlas,uvA).rg;
 vec2 foldB=texture2D(bounceFoldAtlas,uvB).rg;
 // Spatially varying convergence redistributes intensity from one set
 // of caustic ridges to another; intersections appear and dissolve.
 // Continuous soft shoulders allow the stone detail to remain visible.
 float blend=.5+.33*sin(q.x*.83+ring*93.-t*.72)+.12*sin(q.x*1.2-ring*184.+t*.51);
 float filament=mix(foldA.r,foldB.r,clamp(blend,.05,.95));
 float shoulder=mix(foldA.g,foldB.g,clamp(blend,.05,.95));
 float ridge=pow(clamp(filament,0.,1.),1.14);
 float pattern=mix(.20+.75*focus+(2.80+.50*focus)*ridge+.48*shoulder,
                   .10+.22*focus+(6.9+1.45*focus)*ridge+.90*shoulder,stoneReceiver);
 float fresnel=.02+.98*pow(1.-clamp(dot(L,n),.04,1.),5.);
 float fade=smoothstep(.055,.20,p.y)*(1.-smoothstep(3.7,6.6,p.y))*exp(-p.y*.16);
 // A resolved water patch contains a distribution of microfacet angles;
 // even the shallow average wave receives some grazing reflected light.
 float reflected=mix(min(.28,fresnel),min(.28,max(.062,fresnel)),stoneReceiver);
 float receiving=mix(cosine,pow(cosine,.72),stoneReceiver);
 float energy=sun*water*receiving*directional*fade*reflected*4.35*pattern*distanceFade;
 return mix(vec3(1.,.87,.62),vec3(1.,.96,.84),stoneReceiver)*min(mix(1.05,2.10,stoneReceiver),energy);
}
vec3 reflectedRiverLight(vec3 p,vec3 normalView,vec3 sunDir,mat4 lightMatrix,sampler2D shadowMap,vec2 shadowSize){
 return reflectedRiverLightStyled(p,normalView,sunDir,lightMatrix,shadowMap,shadowSize,0.);
}
vec3 reflectedStoneRiverLight(vec3 p,vec3 normalView,vec3 sunDir,mat4 lightMatrix,sampler2D shadowMap,vec2 shadowSize){
 return reflectedRiverLightStyled(p,normalView,sunDir,lightMatrix,shadowMap,shadowSize,1.);
}
`;
