import * as THREE from 'three';
// A primary rainbow is a viewing-angle phenomenon: red on the outside,
// violet on the inside, around the antisolar point. Only its angular
// position follows the eye, not the ship's heading or screen axes.
export function createMarshRainbow(sunDir){
 const anti=sunDir.clone().normalize().negate(),up=new THREE.Vector3(0,1,0),u=up.clone().addScaledVector(anti,-up.dot(anti)).normalize(),v=anti.clone().cross(u).normalize();
 const R=210,N=128,P=[],UV=[],I=[],rayY=[],bowType=[];
 // Another 3.5 degrees toward the left across the long marsh viewing direction;
 // rotate the whole world-anchored arc, not independently per camera.
 const leftYaw=7.5*Math.PI/180,leftCos=Math.cos(leftYaw),leftSin=Math.sin(leftYaw);
 // Flatten and gently widen the centreline: 29% less rise, 22% more
 // lateral span. Preserve this curvature; raise and narrow the band independently.
 // Outer secondary (霓): the double internal reflection produces a fainter,
 // wider band, red on the inside, violet outside. Both bows use the same
 // antisolar axis, fixed alignment and existing gentle artistic deformation.
 // Append disjoint strips to one geometry/material: still one draw call.
 function strip(midDegrees,bandDegrees,M,secondary){
 const offset=P.length/3,midRho=midDegrees*Math.PI/180;
 const endY=anti.y*Math.cos(midRho)+u.y*Math.sin(midRho)*Math.cos(1.38);
 for(let j=0;j<=N;j++){
  const theta=-1.38+2.76*j/N;
  const centerY=anti.y*Math.cos(midRho)+u.y*Math.sin(midRho)*Math.cos(theta)+v.y*Math.sin(midRho)*Math.sin(theta);
  // Match the marked outer arc to the actual tilted title camera: the
  // low shoulder extends left of the primary and the crest stays below
  // the old excessive vertical rise. Only the outer strip is reshaped.
  const flatten=(secondary===0?.29:.366)*(centerY-endY),widen=(secondary===0?.22:.419)*Math.sin(midRho)*Math.sin(theta);
  for(let k=0;k<=M;k++){
   // Keep the centre at 43.65 degrees. Contract actual radial-band vertex offsets to exactly 80%.
   const rho=(secondary===0?40.68+5.94*k/M:midDegrees+(bandDegrees*(1-.37*Math.max(0,Math.min(1,(theta+.35)/.65))))*(k/M-.5))*Math.PI/180;
   const d=anti.clone().multiplyScalar(Math.cos(rho)).addScaledVector(u,Math.sin(rho)*Math.cos(theta)).addScaledVector(v,Math.sin(rho)*Math.sin(theta));
   const originalHeight=d.y,mid=anti.clone().multiplyScalar(Math.cos(midRho)).addScaledVector(u,Math.sin(midRho)*Math.cos(theta)).addScaledVector(v,Math.sin(midRho)*Math.sin(theta));
   // Affine contraction retains the exact existing centreline and scales
   // every cross-band spacing by .80 even after the widening deformation.
   d.multiplyScalar(.8).addScaledVector(mid,.2);
   const x=d.x+v.x*widen,z=d.z+v.z*widen;
   const c=secondary===0?leftCos:Math.cos(10.75*Math.PI/180),sn=secondary===0?leftSin:Math.sin(10.75*Math.PI/180);
   P.push((c*x+sn*z)*R,(d.y-flatten)*R+(secondary===0?14:14.52),(-sn*x+c*z)*R);UV.push(k/M,j/N);rayY.push(originalHeight);bowType.push(secondary);
   if(j<N&&k<M){const a=offset+j*(M+1)+k,b=a+M+1;I.push(a,b,a+1,b,b+1,a+1);}
  }
 }
 }
 // Primary: exact legacy 43.65 degree centreline and 5.94 degree raw band.
 // Secondary: centre 52.62°, broader 6.24° contracted band. Its
 // wider/shallow bend matches the marked visible left/upwards curve.
 strip(43.65,5.94,14,0);
 strip(52.62,7.80,8,1);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setAttribute('originalRayHeight',new THREE.Float32BufferAttribute(rayY,1));g.setAttribute('bowType',new THREE.Float32BufferAttribute(bowType,1));g.setIndex(I);g.computeBoundingSphere();
 const material=new THREE.ShaderMaterial({transparent:true,depthTest:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,
  uniforms:{strength:{value:0}},
  vertexShader:'attribute float originalRayHeight,bowType; varying vec2 bandUV; varying float rayHeight,secondaryBow; void main(){bandUV=uv;rayHeight=originalRayHeight;secondaryBow=bowType;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
   varying vec2 bandUV; varying float rayHeight,secondaryBow;uniform float strength;
   void main(){
    float radial=bandUV.x;
    float t=mix(radial,1.-radial,secondaryBow);
    float edge=smoothstep(0.,.12,radial)*(1.-smoothstep(.85,1.,radial));
    // A broader, feathered edge and subdued second reflection.
    edge=mix(edge,smoothstep(0.,.20,radial)*(1.-smoothstep(.80,1.,radial)),secondaryBow);
    vec3 violet=vec3(.40,.31,.74),blue=vec3(.30,.50,.84),cyan=vec3(.29,.75,.80),green=vec3(.41,.78,.42),yellow=vec3(.91,.85,.34),orange=vec3(.96,.60,.31),red=vec3(.91,.34,.28);
    vec3 hue=mix(violet,blue,smoothstep(.07,.24,t));
    hue=mix(hue,cyan,smoothstep(.22,.36,t));hue=mix(hue,green,smoothstep(.35,.52,t));
    hue=mix(hue,yellow,smoothstep(.51,.67,t));hue=mix(hue,orange,smoothstep(.66,.80,t));hue=mix(hue,red,smoothstep(.79,.93,t));
    float ends=smoothstep(0.,.10,bandUV.y)*(1.-smoothstep(.90,1.,bandUV.y));
    float horizon=mix(smoothstep(.015,.105,rayHeight),smoothstep(-.075,.060,rayHeight),secondaryBow);
    float uneven=.84+.16*sin(bandUV.y*18.5+.6*sin(bandUV.y*31.));
    gl_FragColor=vec4(mix(hue,vec3(.72,.73,.68),mix(.35,.40,secondaryBow)),
       strength*edge*ends*horizon*uneven*.38*mix(1.,.75,secondaryBow));
    #include <colorspace_fragment>
   }`});
 const mesh=new THREE.Mesh(g,material);mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=-6;
 const update=(camera,amplitude)=>{mesh.position.copy(camera.position);mesh.visible=amplitude>.001;material.uniforms.strength.value=amplitude;};
 return {mesh,update,axis:anti.clone(),angularWidth:[41.274,46.026],secondaryAngularWidth:[49.5,55.74],bandThicknessScale:.8,verticalLift:14,leftYaw:7.5};
}
