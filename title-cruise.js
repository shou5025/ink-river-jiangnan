// Scenic title voyage: pilot selects a navigable lane, forecasts traffic
// encounters, and reduces rowing effort when no safe passing lane remains.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function titleCruise({s,offset,speed,traffic,half,center,nearPeriod,safe,blocked}){
 const cruiseSpeed=1.85,span=Math.min(5.2,Math.max(0.7,half(s)-1.9));
 const natural=Math.min(1.6,span*.5);
 const options=[natural,offset,0,-natural,span,-span,span*.65,-span*.65];
 let best=null;
 const nearby=traffic.filter(q=>Math.abs(nearPeriod(q.s,s)-s)<44);
 for(const desired of options){
  const lane=safe(s,desired);let risk=0,minGap=99;
  for(let step=1;step<=7;step++){
   const time=step*1.2,ss=s+time*cruiseSpeed;
   // A real hull cannot jump laterally to its selected lane.
   const candidate=safe(ss,offset+clamp(lane-offset,-time*1.15,time*1.15));
   if(blocked(ss,candidate)){risk+=160;minGap=Math.min(minGap,time);continue;}
   for(const q of nearby){
    const future=nearPeriod(q.s,s)+(q.moored?0:(q.direction||1)*(q.speed||0)*time);
    const dx=center(ss)+candidate-center(future)-(q.x||0),ds=ss-future;
    const length=(4.3+(q.length||4))*.56+1.5,width=(1.65+(q.width||1.45))*.62+.25;
    const clearance=(ds/length)**2+(dx/width)**2;
    if(clearance<2.2){risk+=(2.2-clearance)*13/(.6+time*.13);minGap=Math.min(minGap,time);}
   }
  }
  const cost=risk+Math.abs(lane-natural)*.46+Math.abs(lane-offset)*.32;
  if(!best||cost<best.cost)best={lane,cost,risk,minGap};
 }
 const targetSpeed=best.minGap<2.6?0:best.minGap<4.5?.65:best.risk>12?1.0:cruiseSpeed;
 return {targetOffset:best.lane,targetSpeed,steer:clamp((best.lane-offset)*.72,-.86,.86)};
}
