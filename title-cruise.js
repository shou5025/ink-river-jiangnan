// Title screen is a scenic, deterministic tour of the authored channel
// centreline. This is not the interactive game's collision controller:
// traffic and passenger state never affect the demonstration vessel.
export const TITLE_CRUISE_SPEED=1.85;
export function titleCruise(){
 return {targetOffset:0,targetSpeed:TITLE_CRUISE_SPEED,steer:0};
}
export function advanceTitleCruise(s,speed,dt){
 // Start gently; after acceleration, maintain a steady touring pace.
 const next=TITLE_CRUISE_SPEED+(speed-TITLE_CRUISE_SPEED)*Math.exp(-1.7*dt);
 return {s:s+next*dt,speed:next,offset:0,lateral:0};
}

// Regular moving boats independently make room for the demo vessel. The
// spatial envelope reaches full clearance before the bow-to-bow meeting,
// and releases gradually behind the player. Market boats remain at stalls.
const smooth=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
export function titlePassingOffset({distance,base,half,width,direction,passingSide}){
 const side=passingSide|| (direction<0?-1:1);
 const near=smooth(-22,-8,distance)*(1-smooth(13,40,distance));
 const max=Math.max(0,half-width*.5-.9);
 const clearance=Math.min(max,Math.max(2.45,Math.min(4.2,half*.55),(.825+width*.5)+.7));
 return base+side*Math.max(0,clearance-side*base)*near;
}
