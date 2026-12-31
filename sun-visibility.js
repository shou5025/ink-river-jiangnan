// Shared optical shadow query for the opaque surface, water and volumetric air.
// Decode the packed Three.js depth, then interpolate visibility (not depth)
// between texel centres. This avoids hard raster blocks on a glossy surface.
export const sunVisibilityGLSL=`
float sunDepthAt(sampler2D map,vec2 uv){
 return dot(texture2D(map,clamp(uv,vec2(.00025),vec2(.99975))),vec4(.99609375,.00389099121,.00001519918,.00000005960));
}
float sunDepthCompare(sampler2D map,vec2 uv,float z){
 return smoothstep(z-.00024,z+.00024,sunDepthAt(map,uv));
}
vec2 solarVisibility(sampler2D map,vec4 projected,float texel){
 vec3 q=projected.xyz/projected.w;
 float border=min(min(q.x,1.-q.x),min(q.y,1.-q.y));
 float coverage=smoothstep(.012,.18,border)*smoothstep(.003,.045,q.z)*(1.-smoothstep(.955,.997,q.z));
 if(coverage<.0001)return vec2(0.);
 vec2 index=q.xy/texel-.5,base=(floor(index)+.5)*texel,f=fract(index);
 float z=q.z-.00038;
 float a=sunDepthCompare(map,base,z),b=sunDepthCompare(map,base+vec2(texel,0.),z);
 float c=sunDepthCompare(map,base+vec2(0.,texel),z),d=sunDepthCompare(map,base+vec2(texel),z);
 float raw=mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
 return vec2(raw,coverage);
}
`;

export const riverMaskGLSL=`
  float solarRiverMask(vec3 p){
   float rs=atan(-p.z,p.x+318.3098861838)*318.3098861838,rx=length(vec2(p.x+318.3098861838,p.z))-318.3098861838;
   float b=rs*.02513274123,at=mod(rs,2000.),mid=6.8*sin(b)+2.*sin(2.*b);
   float a=smoothstep(250.,265.,at)*(1.-smoothstep(308.,340.,at)),b0=smoothstep(860.,885.,at)*(1.-smoothstep(1005.,1065.,at)),c0=smoothstep(1580.,1630.,at)*(1.-smoothstep(1820.,1915.,at));
   if(a>0.)mid=mix(mid,(318.3098861838+3.2)/cos((at-280.)/318.3098861838)-318.3098861838,a);
   if(b0>0.)mid=mix(mid,(318.3098861838+3.2)/cos((at-945.)/318.3098861838)-318.3098861838,b0);
   if(c0>0.)mid=mix(mid,(318.3098861838+3.2)/cos((at-1725.)/318.3098861838)-318.3098861838,c0);
   float marsh=smoothstep(1540.,1600.,at)*(1.-smoothstep(1905.,1970.,at));
   float hw=5.4+.95*sin(b+1.)+.35*sin(3.*b)+15.1*smoothstep(820.,880.,at)*(1.-smoothstep(1040.,1110.,at))+19.2*marsh;
   return 1.-smoothstep(hw-.55,hw+.12,abs(rx-mid));
  }

`;

// A world-space dawn exposure plan. It is fixed to the river, not the
// camera: the shaded old town remains dim while the open reaches brighten.
export const dawnZoneGLSL=`
float dawnZoneWeight(vec3 p){
 float at=mod(atan(-p.z,p.x+318.3098861838)*318.3098861838,2000.);
 float w=.18;
 w=mix(w,.96,smoothstep(180.,268.,at));
 w=mix(w,1.,smoothstep(268.,325.,at));
 w=mix(w,.48,smoothstep(445.,480.,at));
 w=mix(w,.70,smoothstep(588.,635.,at));
 w=mix(w,1.,smoothstep(812.,875.,at));
 w=mix(w,.74,smoothstep(1080.,1135.,at));
 w=mix(w,.46,smoothstep(1270.,1360.,at));
 w=mix(w,.15,smoothstep(1395.,1420.,at));
 w=mix(w,.92,smoothstep(1540.,1615.,at));
 w=mix(w,.18,smoothstep(1890.,1964.,at));
 return w;
}
// Diffuse dawn remains visible in low-exposure regions, but no resolved
// solar disc or intense specular beam exists below the cloud threshold.
float dawnSunDisc(vec3 p){
 float w=dawnZoneWeight(p);
 return smoothstep(.26,.68,w)*w;
}
`;
