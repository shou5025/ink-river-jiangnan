// Deliberately uneven river traffic. Quiet runs and occasional pairs replace
// equal spacing; opposite-direction traffic remains a minority.
export function makeTrafficPlan(length=2000,seed=421137){
 const r=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 const n=24,weights=Array.from({length:n},()=>.28+Math.pow(r(),1.65)*2.2),sum=weights.reduce((a,b)=>a+b,0),plan=[];
 let at=18,opposite=0,consecutive=0;
 const maxOpposite=7;
 for(let i=0;i<n;i++){
  let reverse=opposite<maxOpposite&&consecutive<2&&(r()<.35||maxOpposite-opposite>=n-i-2);
  if(i===n-1&&plan[0]?.direction===-1&&consecutive===2)reverse=false;
  if(reverse){opposite++;consecutive++;}else consecutive=0;
  const direction=reverse?-1:1,kind=r()<.38?0:r()<.62?1:2;
  plan.push({start:at%length,direction,type:kind,lane:direction>0?.22+r()*.31:-.22-r()*.31,length:3.45+r()*1.35,width:1.18+r()*.43,speed:.98+r()*.14,phase:r()*Math.PI*2});
  at+=11+(length-n*11)*weights[i]/sum;
 }
 return plan;
}
export function trafficSpeedTargets(boats,t,length){
 const mod=(x,m)=>((x%m)+m)%m;
 return boats.map(b=>{
  if(b.moored||b.customer)return 0;
  let target=b.cruise*(.94+.13*Math.sin(t*.21+b.phase)+.055*Math.sin(t*.47+b.phase*1.41));
  for(const o of boats){
   if(o===b||o.moored||o.customer||o.direction!==b.direction)continue;
   const gap=mod((o.s-b.s)*b.direction,length),clearance=(b.length+o.length)*.52+13.0+2.3*Math.sin(b.phase);
   if(gap<46)target=Math.min(target,Math.max(.05,o.speed+(gap-clearance)*.12));
  }return Math.max(.05,target);
 });
}
