// Detect positive wave run-up against the actual wet/dry bank boundary.
// Two-sided samples are in logical river coordinates; foam and droplets share
// the solver's water field. Cooldowns prevent continuous fountains.
export function createBankSpray(center,half,height,emit){
 const stations=new Map();let next=-1,events=0;
 return {reset(){stations.clear();next=-1;events=0},stats(){return events},
 update(t,s,fluid){
  if(t<next)return;next=t+.105;
  const candidates=[];
  for(let k=Math.floor((s-13)/1.35);k<=Math.ceil((s+26)/1.35);k++)for(const side of [-1,1]){
   const ss=k*1.35, z=-ss, wall=center(ss)+side*half(ss),x=wall-side*.24;
   const j=Math.floor((z-fluid.origin.y)/fluid.dx),i=Math.floor((x-fluid.origin.x)/fluid.dx),q=j*fluid.w+i;
   if(i<1||i>=fluid.w-1||j<1||j>=fluid.h-1||!fluid.landMask[q])continue;
   const h=height(x,z,t,fluid),prev=height(x,z,t-.105,fluid),v=fluid.V[q]+(h-prev)/.105;
   const inner=height(x-side*.38,z,t,fluid);
   const runUp=Math.max(0,h-inner),energy=Math.max(0,h)*.85+Math.max(0,v)*.12+runUp*.48;
   const key=k*2+(side===1?1:0),old=stations.get(key)??-99;
   const threshold=.034+.012*(.5+.5*Math.sin(k*7.31+side));
   if(h>.013&&v>.018&&energy>threshold&&t-old>.65+.25*Math.abs(Math.sin(k*3.11)))candidates.push({key,ss,x,z,side,energy,h});
  }
  candidates.sort((a,b)=>b.energy-a.energy);
  for(const q of candidates.slice(0,3)){
   stations.set(q.key,t);events++;const strength=Math.min(1.2,.16+(q.energy-.025)*7);
   emit(q, strength);fluid.impulse(q.x,q.z,0,.27,.14*strength);
  }
  if(stations.size>130)for(const [key,time] of stations)if(t-time>10)stations.delete(key);
 }};
}
