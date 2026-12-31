// A traditional stern-side sculling oar revolves around one fixed socket.
// The stroke is a small elliptical sweep coupled to feathering, with both
// half-strokes remaining mostly immersed. All coordinates are boat-local.
export function scullPose(phase,engagement,pivot,inner,outer,reverse=false,npc=false){
 const k=Math.max(0,Math.min(1,engagement)),a=phase*Math.PI*2*(reverse?-1:1);
 const yaw=npc?.36+k*.074*Math.sin(a):.52+k*.27*Math.sin(a);
 const pitch=npc?.52+.065*k+.025*k*Math.cos(a):.34+(.62-.34)*k+k*.075*Math.cos(a);
 const co=Math.cos(pitch),direction={x:Math.cos(yaw)*co,y:-Math.sin(pitch),z:Math.sin(yaw)*co};
 const handle={x:pivot.x-direction.x*inner,y:pivot.y-direction.y*inner,z:pivot.z-direction.z*inner};
 const tip={x:pivot.x+direction.x*outer,y:pivot.y+direction.y*outer,z:pivot.z+direction.z*outer};
 return {handle,tip,direction,roll:k*(reverse?-1:1)*.36*Math.cos(a),lean:k*.045*Math.sin(a),pivot};
}
export function scullThrust(phase){return .40+.60*Math.abs(Math.cos(phase*Math.PI*2));}

// Integrate a phase instead of dividing absolute elapsed time by a
// changing speed-dependent period (which created sudden rapid reversals).
export function advanceNpcScull(state,time,speed,seedPhase=0){
 const dt=state.last==null?0:Math.max(0,Math.min(.09,time-state.last));
 const u=Math.max(0,Math.min(1,(Math.abs(speed)-.045)/.47)),target=u*u*(3-2*u),engagement=(state.engagement??target)+(target-(state.engagement??target))*Math.min(1,dt*2.3);
 const speedBlend=Math.max(0,Math.min(1,Math.abs(speed)/1.35)),period=4.7-.75*speedBlend+.18*Math.sin(seedPhase*Math.PI*2);
 const phase=((state.phase??seedPhase)+dt*engagement/period)%1;
 return {last:time,phase,engagement,period};
}

// Place the NPC stern socket and rower as one anthropometric rig. Moving
// wider hulls sideways does not change the distance from the shoulder to the
// grip. Both grips are forward of the torso throughout the entire cycle.
export function npcScullLayout(length,width){
 const pivot={x:width*.38,y:.62,z:length*.31-.018};
 return {pivot,driver:{x:pivot.x-.59,y:.14,z:length*.31},inner:.79,outer:1.48,grips:[.075,.255]};
}
