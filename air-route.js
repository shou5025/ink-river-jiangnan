// Keep one atmosphere rendering path for the entire loop. The explicit
// cinematic=0 diagnostic switch remains session-wide, never per district.
export function atmosphereAt(_s,mode=null){
 const reduced=mode==='0';
 return {reduced,blend:reduced?1:0,postStrength:reduced?0:1};
}
