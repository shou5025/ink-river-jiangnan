// Small, space-separated routes for a riverside market. Coordinates are local
// metres on the raised market terrace: x across the bank, z along the bank.
const PI=Math.PI,TAU=2*PI;
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const mod=(x,m)=>((x%m)+m)%m;
export function marketPose(config,t){
 const {role,side,phase=0,z=0}=config,clock=t+phase;
 if(role==='vendor'){
  const gesture=Math.pow(Math.max(0,Math.sin(clock*.65)),4);
  return {x:side*(config.vendorX??3.04),z:z+.035*Math.sin(clock*.22),yaw:-side*PI/2,walk:0,gesture,mode:'selling'};
 }
 if(role==='shopper'){
  const period=15+config.index*.37,age=mod(clock,period),shift=age<3?smooth(age/3):age<9?1:age<12?1-smooth((age-9)/3):0;
  const walk=age<3?Math.sin(PI*age/3):age>=9&&age<12?Math.sin(PI*(age-9)/3):0;
  const dir=config.index%2===0?1:-1;
  return {x:side*((config.shopperX??1.08)+.32*shift),z:z+dir*(.52-.45*shift),yaw:side*PI/2+dir*.16*(1-shift),walk:walk*.42,gesture:age>=3&&age<9?Math.pow(Math.max(0,Math.sin((age-3)*1.00)),2):0,mode:walk>.1?'approaching':'browsing'};
 }
 const {lo,hi,lane}=config,len=hi-lo,travel=Math.max(4,len/(config.speed||.64)),pause=2.3,cycle=2*(travel+pause),age=mod(clock,cycle);
 let walk=0,zz,yaw;
 if(age<travel){const f=age/travel;zz=lo+len*f;walk=Math.min(1,smooth(age/.50),smooth((travel-age)/.50));yaw=0;}
 else if(age<travel+pause){zz=hi;yaw=PI*smooth((age-travel)/pause);}
 else if(age<2*travel+pause){const elapsed=age-travel-pause;zz=hi-len*elapsed/travel;walk=Math.min(1,smooth(elapsed/.50),smooth((travel-elapsed)/.50));yaw=PI;}
 else {zz=lo;yaw=PI*(1-smooth((age-2*travel-pause)/pause));}
 return {x:side*lane,z:zz,yaw,walk,gesture:0,mode:walk>.1?'walking':'turning'};
}
