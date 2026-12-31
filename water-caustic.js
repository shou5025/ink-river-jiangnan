// A bounded first-bounce caustic approximation. The reflected ray is
// traced back to the live river, with the same analytical crest phases
// as waterField, and its local heightfield correction from the fluid.
export const waterCausticGLSL=`
uniform float bounceClock,bounceViewer;
uniform sampler2D bounceFluid;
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
vec3 reflectedRiverLight(vec3 p,vec3 normalView,vec3 sunDir,mat4 lightMatrix,sampler2D shadowMap,vec2 shadowSize){
 if(p.y<=.055||p.y>6.6||dawnSunDisc(p)<.025)return vec3(0.);
 vec3 L=normalize(sunDir),R=reflect(-L,vec3(0.,1.,0.));
 vec3 approximateSource=p-R*(p.y/max(.10,R.y));approximateSource.y=.055;
 // The first guess must be near the actual river, then refine the
 // reflection direction using its evolving normal, not a painted pattern.
 if(solarRiverMask(approximateSource)<.001)return vec3(0.);
 vec3 n,H;float h;bounceWaves(approximateSource,n,H,h);
 vec3 ray=reflect(-L,n);
 vec2 flatSlope=R.xz/max(.15,R.y),waveSlope=ray.xz/max(.22,ray.y);
 vec2 refine=(waveSlope-flatSlope)*min(p.y,2.8)*.26;
 float refineLen=length(refine);refine*=min(1.,.65/max(.001,refineLen));
 vec3 source=approximateSource-vec3(refine.x,0.,refine.y);
 float water=solarRiverMask(source);
 if(water<.001)return vec3(0.);
 bounceWaves(source,n,H,h);source.y=h+.055;
 vec3 toReceiver=normalize(p-source);ray=reflect(-L,n);
 if(ray.y<.055)return vec3(0.);
 float directional=smoothstep(.63,.96,dot(ray,toReceiver));
 vec3 incidentView=normalize(mat3(viewMatrix)*(-toReceiver));
 float cosine=max(0.,dot(normalView,incidentView));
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
 float pattern=.28+2.05*focus;
 float fresnel=.02+.98*pow(1.-clamp(dot(L,n),.04,1.),5.);
 float fade=smoothstep(.055,.20,p.y)*(1.-smoothstep(3.7,6.6,p.y))*exp(-p.y*.16);
 float energy=sun*water*cosine*directional*fade*min(.28,fresnel)*4.35*pattern;
 return vec3(1.,.87,.62)*min(1.05,energy);
}
`;
