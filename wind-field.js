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

// Marsh-only gust front. Larger coherent bursts travel diagonally across
// the grass at walking speed, with secondary ripples following the crest.
// This is separate from the water and leaf gusts so those are unchanged.
export function meadowGust(x,s,t){
 const at=wrap(s),on=smooth(1545,1580,at)*(1-smooth(1940,1965,at));
 if(on<.00001)return 0;
 const q=at-.68*x+5.0*t+2.4*Math.sin(x*.12)+1.5*Math.sin(at*.065);
 const crest=.5+.5*Math.cos(q*.263),tail=.5+.5*Math.cos(q*.57+.7);
 const packet=.78+.22*Math.sin(at*.085+t*.26)**2;
 return on*packet*(.12+.88*smooth(.27,.83,crest))*(.84+.16*tail);
}
export const meadowWindGLSL=`
float inkMeadowGust(vec2 p,float t){
 float s=mod(-p.y,2000.);
 float on=smoothstep(1545.,1580.,s)*(1.-smoothstep(1940.,1965.,s));
 float q=s-.68*p.x+5.*t+2.4*sin(p.x*.12)+1.5*sin(s*.065);
 float crest=.5+.5*cos(q*.263),tail=.5+.5*cos(q*.57+.7);
 float packet=sin(s*.085+t*.26);
 return on*(.78+.22*packet*packet)*(.12+.88*smoothstep(.27,.83,crest))*(.84+.16*tail);
}
`;
