import {waterCausticGLSL} from './water-caustic.js?v=123';
import {sunVisibilityGLSL,riverMaskGLSL,dawnZoneGLSL} from './sun-visibility.js?v=9943';
// Environment shadow is filtered at the actual shaded body location.
// Self-occlusion uses current world-space pose proxy volumes: no lagging
// animated character depth-map silhouettes are needed.
export function characterLightChunk(chunk){
 const native='directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;';
 const stable='directLight.color *= directLight.visible ? stableCharacterSun( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, humanLightMatrix * vec4( humanLightProbe, 1.0 ), humanLightMatrix * vec4( vHumanShadowWorld + humanLightSun * .19, 1.0 ) ) * characterSelfSun(vHumanShadowWorld) : 1.0;';
 if(!chunk.includes(native))throw new Error('Directional character light hook not found');
 return chunk.replace(native,stable);
}
export const humanLightGLSL=`
uniform vec3 humanLightProbe,humanLightSun;
uniform mat4 humanLightMatrix;
uniform vec4 humanSelfA[6],humanSelfB[6],humanHat;
uniform vec3 humanHatNormal;
uniform mat4 humanCapeInverse;
uniform float humanCapeActive,humanCapeReceiver;
varying vec3 vHumanShadowWorld;
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
${sunVisibilityGLSL}
${riverMaskGLSL}
${dawnZoneGLSL}
float shadeMap(sampler2D tex,vec2 size,vec4 projection,float radius,float margin){
 vec2 vs=solarVisibility(tex,projection,1./size.x);
 return mix(.38,vs.x,vs.y);
}
float stableCharacterSun(sampler2D tex,vec2 size,float strength,vec4 broad,vec4 detail){
 broad.z-=.0008*broad.w;
 // The broad pose probe prevents flicker; the finer, world-stable field
 // retains tree canopy silhouettes and building/bridge shadow edges.
 float stable=shadeMap(tex,size,broad,11.,.0020);
 float projected=shadeMap(tex,size,detail,3.2,.00125);
 // Fine per-fibre shadow sampling is prone to aliasing on the straw
 // cape; use the broad character probe, with a softly filtered footprint.
 float capeStable=stable;
 float visibility=mix(stable,projected,.83);
 visibility=mix(visibility,capeStable,humanCapeReceiver);
 // Visible sunlit cloth, woven straw and skin gain the same real direct
 // light as the river, while underlying shadow detail stays readable.
 // BRDF and normals still determine which side of each limb is illuminated.
 float direct=mix(.33,1.78,visibility);
 return mix(1.,direct,strength);
}
// Shared reflection solver for cloth, wood, stone and thin foliage.
${waterCausticGLSL}
vec3 humanWaterBounce(vec3 p,vec3 n,sampler2D map,vec2 size){
 // No moving high-frequency water caustic pattern on individual straw.
 if(humanCapeReceiver>.5)return vec3(0.);
 return reflectedRiverLight(p,n,humanLightSun,humanLightMatrix,map,size);
}
// Soft capsule visibility along the real sun vector. Reject the capsule
// containing the shaded skin itself; it can only obscure another part.
float selfCapsule(vec3 p,vec3 light,vec4 A,vec4 B){
 float radius=A.w;if(radius<=0.)return 0.;
 vec3 a=A.xyz,b=B.xyz,axis=b-a;
 float l2=max(dot(axis,axis),.00001),u0=clamp(dot(p-a,axis)/l2,0.,1.);
 float own=length(p-a-axis*u0);
 float away=smoothstep(radius*.95,radius*1.20,own);
 vec3 d=p-a;float v=dot(axis,light),den=max(l2-v*v,.00001);
 float u=clamp((dot(axis,d)-dot(light,d)*v)/den,0.,1.);
 vec3 closest=a+u*axis;
 float t=dot(closest-p,light),dist=length((closest-p)-light*t);
 float softness=.019+.038*max(0.,t);
 return away*smoothstep(.035,.11,t)*(1.-smoothstep(radius-softness,radius+softness,dist));
}
float hatDisk(vec3 p,vec3 light,vec3 c,vec3 n,float r){
 float den=dot(light,n);if(abs(den)<.035)return 0.;
 float t=dot(c-p,n)/den;
 vec3 q=p+light*t-c;float d=length(q);
 return smoothstep(.025,.075,t)*(1.-smoothstep(r-.025,r+.045,d));
}
float capeOcclusion(vec3 p,vec3 light){
 if(humanCapeActive<.5||humanCapeReceiver>.5)return 0.;
 vec3 q=(humanCapeInverse*vec4(p,1.)).xyz;
 vec3 L=normalize(mat3(humanCapeInverse)*light);
 float shadow=0.;
 // Five short ray samples through the flared rear shoulder shell.
 // The local coordinates track the actual animated chest attachment.
 for(int i=1;i<=6;i++){
  vec3 x=q+L*(float(i)*.055);
  float t=clamp((1.462-x.y)/.22,0.,1.);
  float ry=pow(t,.80),rx=.102+.179*ry,rz=.082+.110*ry;
  vec2 e=vec2(x.x/rx,(x.z+.024)/rz);
  float band=1.-smoothstep(.14,.40,abs(length(e)-1.));
  float hem=smoothstep(1.12,1.25,x.y)*(1.-smoothstep(1.43,1.49,x.y));
  float rear=1.-smoothstep(.04,.13,x.z);
  shadow=max(shadow,band*hem*rear);
 }
 return shadow*.88;
}
float characterSelfSun(vec3 p){
 vec3 L=normalize(humanLightSun);float occ=0.;
 for(int i=0;i<6;i++)occ=max(occ,selfCapsule(p,L,humanSelfA[i],humanSelfB[i]));
 if(humanHat.w>.01){
  vec3 n=normalize(humanHatNormal);
  float h1=hatDisk(p,L,humanHat.xyz+n*.035,n,humanHat.w*.87);
  float h2=hatDisk(p,L,humanHat.xyz+n*.12,n,humanHat.w*.43);
  occ=max(occ,max(h1,h2));
 }
 occ=max(occ,capeOcclusion(p,L));
 return 1.-mix(.55,.28,humanCapeReceiver)*occ;
}
// Warm backlit rim on actual grazing surfaces, approximating the small
// fibres on straw, woven cloth and hair. This is directional, shadowed
// scattering, not a screen-space outline or emissive material.
float humanSunRim(vec3 p,vec3 n,vec3 eyeDir,sampler2D shadowTex,vec2 size){
 vec3 L=normalize(humanLightSun),Lv=normalize(mat3(viewMatrix)*L);
 float backlit=smoothstep(.08,.73,-dot(eyeDir,Lv));
 float lightSide=smoothstep(-.16,.38,dot(n,Lv));
 float rim=pow(1.-clamp(dot(n,eyeDir),0.,1.),4.2);
 float litPlane=.18*pow(max(0.,dot(n,Lv)),1.65);
 float directionalEdge=rim*lightSide*(.42+.58*backlit);
 if(directionalEdge+litPlane<.0005)return 0.;
 vec2 visibility=solarVisibility(shadowTex,humanLightMatrix*vec4(p+L*.22,1.),1./size.x);
 float lit=smoothstep(.35,.91,visibility.x*visibility.y);
 return (directionalEdge+litPlane)*lit*dawnSunDisc(p)*(.34+.66*characterSelfSun(p));
}

#endif
`;
