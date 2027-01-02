import * as THREE from 'three';
const wrap=s=>((s%2000)+2000)%2000,clamp=x=>Math.max(0,Math.min(1,x)),smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
// Light dawn rain is continuous across the loop seam, then eases into
// the willow district. The later hydrangea shower retains its own timing.
export function townDrizzleAt(s){const x=wrap(s);return .68*Math.max(smooth(1976,1998,x),1-smooth(142,193,x));}
export function hydrangeaDrizzleAt(s){const x=wrap(s);return smooth(1398,1413,x)*(1-smooth(1533,1552,x));}
 export function drizzleAt(s){const x=wrap(s);return Math.max(townDrizzleAt(x),hydrangeaDrizzleAt(x));}
 // Measured in the same route coordinates as each drop. Positive vz
 // moves its falling tip toward decreasing S, i.e. into arriving boats.
 // Fine rain approaches from upstream and fans past the boat on both sides.
 export function hydrangeaRainWind(s,x,t,relativeX=x,ahead=0,fallSpeed=3.4){
  const zone=hydrangeaDrizzleAt(s);
  const wave=.5+.5*Math.sin(wrap(s)*.18+x*.25+t*1.72+.36*Math.sin(t*.63));
  const gust=smooth(.18,.82,wave);
  const near=(1-smooth(5,30,ahead))*smooth(-15,-4,ahead);
  const variation=.86+.14*Math.sin(wrap(s)*.16+x*.26+t*.80);
  const tilt=15+15*gust,horizontal=fallSpeed*Math.tan(tilt*Math.PI/180);
  const fan=Math.tanh(relativeX/1.15)*(.12+.30*near)*variation;
  return {vx:zone*horizontal*fan,vz:zone*horizontal*Math.sqrt(1-fan*fan),gust:zone*gust,tilt};
 }
export function createDrizzle(scene,{center,half,world,surface,ground,wind,waterField,waterUniforms,impact,blocked}){
 const baseN=720,oldHydrangeaN=864,N=1728,R=160,P=new Float32Array(N*12),other=new Float32Array(N*12),A=new Float32Array(N*4),F=new Float32Array(N*4),streakUV=[],streakIndices=[],Q=new Float32Array(R*12),alphas=new Float32Array(R*4),uv=[],idx=[];
 const drops=Array.from({length:N},()=>({active:false})),rings=Array.from({length:R},()=>({active:false}));let cursor=0,seed=578193,impacts=0,wetHits=0,lastViewer=null,activeLimit=0;
 const r=(a=0,b=1)=>{seed=(seed*1664525+1013904223)>>>0;return a+(b-a)*seed/4294967296;};
 // A sub-pixel feathered ribbon replaces the hard one-pixel GL line.
 // Width is in physical viewport pixels, independent of distance/DPR.
 for(let i=0;i<N;i++){const j=i*4;streakUV.push(-1,0,1,0,1,1,-1,1);streakIndices.push(j,j+1,j+2,j,j+2,j+3);}
 const streakGeo=new THREE.BufferGeometry();
 streakGeo.setAttribute('position',new THREE.BufferAttribute(P,3).setUsage(THREE.DynamicDrawUsage));
 streakGeo.setAttribute('otherEnd',new THREE.BufferAttribute(other,3).setUsage(THREE.DynamicDrawUsage));
 streakGeo.setAttribute('rainA',new THREE.BufferAttribute(A,1).setUsage(THREE.DynamicDrawUsage));
 streakGeo.setAttribute('rainFine',new THREE.BufferAttribute(F,1).setUsage(THREE.DynamicDrawUsage));
 streakGeo.setAttribute('uv',new THREE.Float32BufferAttribute(streakUV,2));streakGeo.setIndex(streakIndices);streakGeo.setDrawRange(0,0);
 const viewport=new THREE.Vector4(0,0,1,1);
 const streakMat=new THREE.ShaderMaterial({uniforms:{rainViewport:{value:viewport}},transparent:true,depthWrite:false,depthTest:true,side:THREE.DoubleSide,vertexShader:`
 attribute float rainA,rainFine;attribute vec3 otherEnd;uniform vec4 rainViewport;varying float a;varying float edge;
 void main(){
  vec4 mv=modelViewMatrix*vec4(position,1.),ov=modelViewMatrix*vec4(otherEnd,1.);
  vec4 p=projectionMatrix*mv,q=projectionMatrix*ov;
  vec2 size=max(rainViewport.zw,vec2(1.0));
  if(p.w<=.1||q.w<=.1){a=0.;edge=0.;gl_Position=vec4(2.,2.,2.,1.);return;}
  vec2 d=(q.xy/q.w-p.xy/p.w)*size;d/=max(length(d),.0001);
  vec2 n=vec2(-d.y,d.x)*(1.-2.*uv.y);
  float radius=mix(.78,.48,rainFine);
  p.xy+=n*uv.x*radius*2./size*p.w;
  gl_Position=p;edge=uv.x;
  a=rainA*.68*smoothstep(.8,2.8,-mv.z)*(1.-smoothstep(27.,57.,-mv.z));
 }`,fragmentShader:`varying float a;varying float edge;
 void main(){float coverage=1.-smoothstep(.05,1.,abs(edge));gl_FragColor=vec4(.76,.81,.81,a*coverage);\n#include <colorspace_fragment>\n}`});
 const streak=new THREE.Mesh(streakGeo,streakMat);streak.visible=false;streak.frustumCulled=false;streak.renderOrder=21;
 streak.onBeforeRender=renderer=>renderer.getCurrentViewport(viewport);scene.add(streak);
 for(let i=0;i<R;i++){uv.push(-1,-1,1,-1,1,1,-1,1);const j=i*4;idx.push(j,j+1,j+2,j,j+2,j+3);}
 const ringGeo=new THREE.BufferGeometry();ringGeo.setAttribute('position',new THREE.BufferAttribute(Q,3).setUsage(THREE.DynamicDrawUsage));ringGeo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));ringGeo.setAttribute('rainA',new THREE.BufferAttribute(alphas,1).setUsage(THREE.DynamicDrawUsage));ringGeo.setIndex(idx);
 const uniforms={};for(const key of ['viewerS','time','wakeBoats','wakeParams','paddleRipples','leafRipples','dripRipples','trackRipples','trackDirs','fluidTexture','fluidOrigin','fluidSize','paddleCount','leafCount','dripCount','trackCount'])uniforms[key]=waterUniforms[key];
 const ringMat=new THREE.ShaderMaterial({uniforms,transparent:true,depthTest:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`attribute float rainA;varying float a;varying vec2 circle;`+waterField+`\nvoid main(){vec3 w=(modelMatrix*vec4(position,1.)).xyz;w.y=field(logicalXZ(w.xz)).x*.83+.019;vec4 mv=viewMatrix*vec4(w,1.);a=rainA*(1.-smoothstep(20.,43.,-mv.z));circle=uv;gl_Position=projectionMatrix*mv;}`,fragmentShader:`varying float a;varying vec2 circle;void main(){float d=length(circle);float outerX=(d-.78)/.072,innerX=(d-.50)/.085;float outer=exp(-outerX*outerX);float inner=exp(-innerX*innerX)*.30;float alpha=(outer+inner)*a;gl_FragColor=vec4(.69,.78,.70,alpha);\n#include <colorspace_fragment>\n}`});
 const ripples=new THREE.Mesh(ringGeo,ringMat);ripples.visible=false;ripples.frustumCulled=false;ripples.renderOrder=20;scene.add(ripples);
 const ring=(s,x,t,strength)=>{rings[cursor]={s,x,birth:t,strength,life:r(.64,1.02),radius:hydrangeaDrizzleAt(s)>0?r(.105,.235):r(.14,.29),active:true};cursor=(cursor+1)%R;};
 function spawn(d,viewer,initial){for(let j=0;j<7;j++){const s=viewer+r(-11,50),strength=drizzleAt(s);if(r()>strength)continue;const x=center(s)+r(-half(s)-7,half(s)+7),y=initial?r(.08,10.5):r(8.5,11.2),town=townDrizzleAt(s)>0;Object.assign(d,{s,x,y,strength,v:r(2.8,4.4)*(town?1:.86),vx:r(.07,.21),vz:r(-.09,.07),len:town?r(.12,.29):r(.10,.24),opacity:town?r(.16,.40):r(.20,.43),active:true});return;}d.active=false;}
 function update(viewer,t,dt,boatSpeed=0,boatLateral=0,boatOffset=0){const active=drizzleAt(viewer+10)>0||drizzleAt(viewer+30)>0||drizzleAt(viewer-8)>0;const jump=lastViewer===null||Math.abs(viewer-lastViewer)>12;lastViewer=viewer;dt=Math.min(.065,Math.max(0,dt));const forward=Number.isFinite(boatSpeed)?Math.max(-1.35,Math.min(3.2,boatSpeed)):0,side=Number.isFinite(boatLateral)?boatLateral:0,viewerX=side+forward*(center(viewer+.2)-center(viewer-.2))/.4,windX=.18*wind();let visible=0,liveRings=0;if(!active){reset(false);return;}
  const viewerZone=hydrangeaDrizzleAt(viewer+10),limit=baseN+Math.round((N-baseN)*viewerZone),impactLimit=baseN+Math.round((oldHydrangeaN-baseN)*viewerZone);
  for(let i=limit;i<activeLimit;i++)drops[i].active=false;activeLimit=limit;streakGeo.setDrawRange(0,limit*6);
  for(let i=0;i<limit;i++){const d=drops[i];
   if(jump)d.active=false;if(!d.active)spawn(d,viewer,true);if(d.active){
    const rainWind=hydrangeaRainWind(d.s,d.x,t,d.x-center(d.s)-boatOffset,d.s-viewer,d.v),rainZone=hydrangeaDrizzleAt(d.s);
    const oldS=d.s;d.x+=dt*((d.vx+windX)*(1-rainZone)+rainWind.vx);d.s-=dt*(d.vz+rainWind.vz);d.x+=(center(d.s)-center(oldS))*hydrangeaDrizzleAt(oldS);d.y-=d.v*dt;const rel=d.x-center(d.s),onWater=Math.abs(rel)<half(d.s)-.22,hit=blocked?.(d.s,d.x)??null,floor=hit??(onWater?surface(d.x,-d.s,t):ground(d.s,rel<0?-1:1,Math.abs(rel)-half(d.s))+.06);
    if(d.y<=floor||d.s<viewer-14||d.s>viewer+54||drizzleAt(d.s)<=0){if(d.y<=floor&&i<impactLimit){impacts++;if(onWater&&hit===null){wetHits++;ring(d.s,d.x,t,d.strength);if(wetHits%5===0&&Math.abs(d.s-viewer)<24)impact?.(d.x,-d.s,.005*d.strength);}}spawn(d,viewer,false);}
    if(d.active){const flow=hydrangeaRainWind(d.s,d.x,t,d.x-center(d.s)-boatOffset,d.s-viewer,d.v),fine=hydrangeaDrizzleAt(d.s);
     const exposure=d.len/d.v,routeBack=(center(d.s+flow.vz*exposure)-center(d.s))*fine;const u=world(d.x,d.y,-d.s),v=world(d.x-((d.vx+windX)*(1-fine)+flow.vx-viewerX)*exposure+routeBack,d.y+d.len,-d.s-(d.vz+flow.vz+forward)*exposure),a=d.opacity*d.strength;
     // Normalize hydrangea streaks in world space so boat motion and curved
     // route geometry cannot turn the intended 15–30 degree fall horizontal.
     // Keep the upper tip ahead of the falling tip, even while reversing.
     if(fine>0){const head=Math.max(.12,d.vz+flow.vz+forward),ds=head*exposure,back=center(d.s+ds)-center(d.s),target=world(d.x-flow.vx*exposure+back,d.y+d.len,-d.s-ds),dx=target.x-u.x,dz=target.z-u.z,h=Math.hypot(dx,dz),desired=d.len*Math.tan(flow.tilt*Math.PI/180),scale=desired/Math.max(.00001,h);v.x+=(u.x+dx*scale-v.x)*fine;v.z+=(u.z+dz*scale-v.z)*fine;}
     F.fill(fine,i*4,i*4+4);P.set([u.x,u.y,u.z,u.x,u.y,u.z,v.x,v.y,v.z,v.x,v.y,v.z],i*12);other.set([v.x,v.y,v.z,v.x,v.y,v.z,u.x,u.y,u.z,u.x,u.y,u.z],i*12);A.set([a,a,a*.10,a*.10],i*4);visible++;}else A.fill(0,i*4,i*4+4);
   }else A.fill(0,i*4,i*4+4);
  }
  for(let i=0;i<R;i++){const q=rings[i];if(!q.active){alphas.fill(0,i*4,i*4+4);continue;}const age=(t-q.birth)/q.life;if(age>=1||age<0||Math.abs(q.s-viewer)>45){q.active=false;alphas.fill(0,i*4,i*4+4);continue;}const size=.034+q.radius*Math.pow(age,.78),a=.39*q.strength*Math.pow(1-age,1.25);let j=0;for(const [sx,sz] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const v=world(q.x+sx*size,.02,-q.s+sz*size);Q.set([v.x,v.y,v.z],i*12+j*3);alphas[i*4+j++]=a;}liveRings++;}
  streak.visible=visible>0;ripples.visible=liveRings>0;for(const g of [streakGeo,ringGeo]){g.attributes.position.needsUpdate=true;g.attributes.rainA.needsUpdate=true;}for(const [attribute,count] of [[streakGeo.attributes.position,limit*12],[streakGeo.attributes.otherEnd,limit*12],[streakGeo.attributes.rainA,limit*4],[streakGeo.attributes.rainFine,limit*4]]){attribute.clearUpdateRanges();attribute.addUpdateRange(0,count);attribute.needsUpdate=true;}const rainFlow=hydrangeaRainWind(viewer,center(viewer),t,0,0);current={visible,liveRings,relativeForward:forward,relativeSide:viewerX,rainHeadwind:rainFlow.vz,rainCrosswind:rainFlow.vx};
 }
 let current={visible:0,liveRings:0};function reset(clearCounts=true){streak.visible=ripples.visible=false;drops.forEach(d=>d.active=false);rings.forEach(q=>q.active=false);A.fill(0);alphas.fill(0);lastViewer=null;activeLimit=0;streakGeo.setDrawRange(0,0);current={visible:0,liveRings:0};if(clearCounts)impacts=wetHits=0;}
 return {update,reset,reflectionObjects:[ripples],stats:()=>({...current,impacts,wetHits,ranges:[[1976,2000],[0,193],[1398,1552]],continuous:true,streakWidthPixels:1.56,hydrangeaStreakWidthPixels:.96,townDropBudget:baseN,hydrangeaDropBudget:N,hydrangeaImpactBudget:oldHydrangeaN,hydrangeaTiltDegrees:[15,30],feathered:true})};
}
