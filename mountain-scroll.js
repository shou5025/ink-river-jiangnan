import * as THREE from 'three';
// All four levels use the same painted landscape. The three foreground layers
// are independent curved canvases, not solid polygonal ridge silhouettes.
// Paper/cloud areas are optically translucent; ink pigment supplies the shape.
export function makeMountainLayers(scene,art,radius,highClarity={value:0},lotusUpperClarity={value:0},marshSkyDawn={value:0}){
 const defs=[
  {distance:270,height:196,repeat:4,shift:.32,alpha:.48,haze:.40,seed:5},
  {distance:166,height:140,repeat:6,shift:.81,alpha:.65,haze:.28,seed:13},
  {distance:88,height:92,repeat:8,shift:.16,alpha:.81,haze:.19,seed:21}
 ];
 const meshes=[];
 for(let k=0;k<defs.length;k++){
  const def=defs[k],rad=radius+def.distance,bottom=-13;
  const geo=new THREE.CylinderGeometry(rad,rad,def.height-bottom,288,1,true);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.BackSide,toneMapped:false,
   uniforms:{highClarity,lotusUpperClarity,marshSkyDawn,art:{value:art},air:{value:new THREE.Color('#c4cfca')},repeatInk:{value:def.repeat},offsetInk:{value:def.shift},opacityInk:{value:def.alpha},hazeInk:{value:def.haze},seed:{value:def.seed},low:{value:bottom},high:{value:def.height}},
   vertexShader:'varying vec2 vUv; varying float vDistance; void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vDistance=length(mv.xyz);gl_Position=projectionMatrix*mv;}',
   fragmentShader:`
    varying vec2 vUv;varying float vDistance;
    uniform sampler2D art;uniform vec3 air;uniform float repeatInk,offsetInk,opacityInk,hazeInk,seed,low,high,highClarity,lotusUpperClarity,marshSkyDawn;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);}
    void main(){
     // Mirror rather than tile the painting across hard discontinuities.
     float tile=vUv.x*repeatInk+offsetInk;
     float u=1.-abs(1.-2.*fract(tile*.5));
     vec2 paintUV=vec2(clamp(u,.001,.999),clamp(vUv.y,.001,.999));
     vec3 pigment=texture2D(art,paintUV).rgb;
     float luma=dot(pigment,vec3(.2126,.7152,.0722));
     // Extract the actual blue-grey ink from the light paper via a soft tonal key.
     // Pale clouds remain translucent; brush edges keep their native feathering.
     float density=1.-smoothstep(.23,.69,luma);
     float cool=smoothstep(-.02,.09,pigment.b-pigment.r);
     float mask=density*(.65+.35*cool);
     float edge=smoothstep(.025,.19,vUv.y)*(1.-smoothstep(.93,.999,vUv.y));
     float height=mix(low,high,vUv.y);
     float h=smoothstep(8.,58.,height);
     vec2 circle=vec2(cos(vUv.x*6.283185307),sin(vUv.x*6.283185307));float band=19.+8.*noise(circle*5.6+vec2(seed,2.3))+5.*noise(circle*11.2+vec2(seed,seed));
     float cloud=exp(-pow((height-band)/10.,2.))*(.4+.6*noise(circle*4.6+vec2(seed*.2,2.1)));
     float upper=smoothstep(9.,40.,height)*highClarity;
     float haze=clamp((hazeInk+.18*(1.-h)+.20*cloud+.055*(1.-exp(-vDistance*.004)))*(1.-.58*upper),.10,.72);
     float lotusUpper=lotusUpperClarity*smoothstep(3.5,14.,height);
     haze*=1.-.20*lotusUpper;
     haze*=(1.-.72*marshSkyDawn*h)*(1.-.20*marshSkyDawn)*(1.-.20*marshSkyDawn*h);
     vec3 c=mix(pigment,air,haze);
     // Preserve brush luminance while harmonizing the entire dawn
     // panorama: gold-grey at the foot, soft warm-grey at the peaks.
     float inkLuma=dot(c,vec3(.2126,.7152,.0722));
     float dawnGradient=1.-h;
     vec3 dawnTone=mix(vec3(1.23,1.024,.74),vec3(1.37,1.028,.57),dawnGradient);
     float upperLight=.16*smoothstep(.06,.70,inkLuma)*smoothstep(.08,.78,h);
     vec3 dawnInk=min(vec3(1.),(inkLuma+upperLight)*dawnTone);
     c=mix(c,dawnInk,marshSkyDawn*mix(.88,.96,dawnGradient));
     float alpha=min(1.,opacityInk*(1.+.24*upper))*mask*edge*(1.-.55*cloud*(1.-.67*upper)*(1.-.20*lotusUpper));
     alpha*=1.-.25*marshSkyDawn*h;
     gl_FragColor=vec4(c,alpha);
     #include <colorspace_fragment>
    }`});
  const o=new THREE.Mesh(geo,m);o.position.set(-radius,(def.height+bottom)*.5,0);o.renderOrder=-10+k;o.frustumCulled=false;scene.add(o);meshes.push(o);
 }
 return {meshes,stats:{layers:defs.length+1,distances:defs.map(d=>radius+d.distance),physicalParallax:true,altitudeHaze:true,cloudBands:true,paintedInkTexture:true,seamlessPanorama:true,hardRidgeGeometry:false}};
}
