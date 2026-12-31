// Local travelling gusts shared by water, moving mist, plants and leaves.
// Logical +x / +z (toward decreasing route distance) is an oblique headwind.
// Outside the two exposed reaches the additional wind is exactly zero.
const smooth=(a,b,x)=>{const q=Math.max(0,Math.min(1,(x-a)/(b-a)));return q*q*(3-2*q)};
const wrap=s=>((s%2000)+2000)%2000;
export function windExposure(s){
 const a=wrap(s);
 return .94*smooth(815,865,a)*(1-smooth(1050,1105,a))+
 smooth(1540,1590,a)*(1-smooth(1890,1945,a));
}
export function localGust(x,s,t){
 const exposure=windExposure(s);if(exposure<.00001)return 0;
 // A travelling front, followed by a lull. Phase varies across the reach,
 // not just in time, so different clumps bend consecutively.
 const wave=.5+.5*Math.cos((wrap(s)-.55*x+3.8*t)*.115);
 return exposure*smooth(.30,.79,wave)*(.78+.22*Math.sin(t*.19+.8)**2);
}
export function windWaveHeight(x,z,t){
 const g=localGust(x,-z,t);
 if(g===0)return 0;
 return g*(.016*Math.sin(1.2*x+2.7*z-2.9*t+.4)+.014*Math.sin(5.8*x+10.5*z-5.6*t)+.006*Math.sin(9.3*x+16.7*z-8.0*t+1.9));
}
export const windFieldGLSL=`
float inkWindExposure(float s){
 float at=mod(s,2000.);
 return .94*smoothstep(815.,865.,at)*(1.-smoothstep(1050.,1105.,at))+
 smoothstep(1540.,1590.,at)*(1.-smoothstep(1890.,1945.,at));
}
float inkLocalGust(vec2 p,float t){
 float exposure=inkWindExposure(-p.y);if(exposure<.00001)return 0.;
 float wave=.5+.5*cos((mod(-p.y,2000.)-.55*p.x+3.8*t)*.115);
 float w=sin(t*.19+.8);
 return exposure*smoothstep(.30,.79,wave)*(.78+.22*w*w);
}
vec2 inkWindLogical(vec2 p){
 return vec2(length(p+vec2(318.3098861838,0.))-318.3098861838,-atan(-p.y,p.x+318.3098861838)*318.3098861838);
}
`;
