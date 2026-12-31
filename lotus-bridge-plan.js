// A diagonal garden walk from the nearer left shore to the pagoda stair.
// The central high arch stays centered on the navigable channel.
export const LOTUS_BRIDGE_ANGLE=.30;
// Shared elevations and radii keep the bridge landing, stair and front
// gallery threshold exactly aligned. All heights are in physical metres.
export const LOTUS_PAGODA_ENTRY={off:10.30,footOff:.65,landingY:.28,towerBaseY:.35,verticalScale:2.5,horizontalScale:2,firstFloor:.65,doorSill:.22,firstRadius:2.73};
export function pagodaEntryPlan(){
 const q=LOTUS_PAGODA_ENTRY,foot=q.footOff-q.off,door=-q.firstRadius*Math.cos(Math.PI/8)*q.horizontalScale,top=q.towerBaseY+(q.firstFloor+q.doorSill)*q.verticalScale;
 const n=Math.ceil((top-q.landingY)/.155),steps=[];
 for(let i=0;i<n;i++){const x0=foot+(door-foot)*i/n,x1=foot+(door-foot)*(i+1)/n,y=q.landingY+(top-q.landingY)*(i+1)/n;steps.push({x0,x1,y,width:3.18-.72*i/(n-1)});}
 return {foot,door,top,landingY:q.landingY,steps,run:door-foot,rise:top-q.landingY};
}

export function lotusWingPlan(half){
 return [
  {side:-1,points:[{s:897.0,off:-9.5},{s:891,off:-12.0},{s:884,off:-13.2},{s:889,off:-16.0},{s:881,off:-17.6},{s:877,off:-half(877)-.65}]},
  {side:1,points:[{s:903.0,off:9.5},{s:909,off:12.6},{s:916,off:13.3},{s:912,off:16.6},{s:919,off:18.6},{s:923,off:half(923)+LOTUS_PAGODA_ENTRY.footOff}]}
 ];
}
export function lotusBridgeDistance(s,off,half){
 let best=Infinity;for(const w of lotusWingPlan(half)){for(let i=1;i<w.points.length;i++){const a=w.points[i-1],b=w.points[i],dx=b.off-a.off,dz=b.s-a.s,t=Math.max(0,Math.min(1,((off-a.off)*dx+(s-a.s)*dz)/(dx*dx+dz*dz)));best=Math.min(best,Math.hypot(off-a.off-t*dx,s-a.s-t*dz));}}
 // Include the central diagonal arch and approach.
 const t=Math.max(-9.9,Math.min(9.9,off*Math.cos(LOTUS_BRIDGE_ANGLE)+(s-900)*Math.sin(LOTUS_BRIDGE_ANGLE)));
 return Math.min(best,Math.hypot(off-t*Math.cos(LOTUS_BRIDGE_ANGLE),s-900-t*Math.sin(LOTUS_BRIDGE_ANGLE)));
}
