// Passenger progression uses an absolute dock index, including following laps.
// Missing a waiting passenger is free; missing a drop-off incurs a fare penalty.
export const LATE_PENALTY=30;
export const targetIndex=(trip,aboard,lateStops=0)=>trip+(aboard?1+lateStops:0);
export function advanceMissed(s,dockAt,trip,aboard,lateStops,missed){
 const skipped=[];
 while(s>dockAt(targetIndex(trip,aboard,lateStops)).s+4.3){
  const d=dockAt(targetIndex(trip,aboard,lateStops));skipped.push(d);
  if(aboard)lateStops++;else{trip++;missed++;}
 }
 return {trip,lateStops,missed,skipped};
}
export function disembark(score,trip,lateStops){
 const fare=150-LATE_PENALTY*lateStops;
 return {score:Math.max(0,score+fare),trip:targetIndex(trip,true,lateStops),aboard:false,lateStops:0,fare,penalty:LATE_PENALTY*lateStops};
}
