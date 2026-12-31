import {lotusBridgeDistance} from './lotus-bridge-plan.js?v=9916';
// Lotus beds occupy the shallow banks. The vendor boats lie in the next
// inward band; ordinary traffic uses the uninterrupted centre lane.
const smooth=(a,b,x)=>{const v=Math.max(0,Math.min(1,(x-a)/(b-a)));return v*v*(3-2*v)};
export const MARKET_WARES=['水果','蔬菜','茶葉','陶器','布料','漁獲','花卉'];
export function marketBandOffset(s,half){return Math.max(6.65,Math.min(10.5,half(s)*.50));}
export function marketReach(s){const at=((s%2000)+2000)%2000;return smooth(846,867,at)*(1-smooth(1057,1077,at));}
export function marketTrafficLane(s,offset,half){
 const w=marketReach(s),limit=Math.max(3.8,marketBandOffset(s,half)-5.10),safe=(half(s)-1)*(1-w)+Math.min(half(s)-1,limit)*w;
 return Math.max(-safe,Math.min(safe,offset));
}
export function lotusBedLimit(s,half){
 const w=marketReach(s),max=half(s)-marketBandOffset(s,half)-2.25;
 return (half(s)-5.9)*(1-w)+Math.max(.85,max)*w;
}
export function makeWaterMarketPlan(half,docks,bridgeS){
 const layout=[[-1,[868,880,915,927,939,951,963,987,998,1009,1020,1032,1044,1056]],[1,[871,883,914,925,934,956,967,978,990,1002,1014,1026,1038,1054]]];
 const plan=[];
 for(const [side,sites] of layout)for(let i=0;i<sites.length;i++){
  let start=sites[i];const valid=at=>Math.abs(at-bridgeS)>=11&&!docks.some(d=>d.side===side&&Math.abs(d.s-at)<8)&&half(at)>=13&&lotusBridgeDistance(at,side*marketBandOffset(at,half),half)>3.9&&!plan.some(q=>q.moorSide===side&&Math.abs(q.start-at)<5.7);
  if(!valid(start)){const candidates=[-4,4,-7,7,-10,10].map(d=>start+d);const next=candidates.find(valid);if(next===undefined)continue;start=next;}
  const ware=(i*3+(side>0?2:0))%MARKET_WARES.length;
  const length=3.9+.9*(.5+.5*Math.sin(start*.83+side)),width=1.30+.40*(.5+.5*Math.sin(start*.47-side));
  const moorOffset=side*(marketBandOffset(start,half)+.30*Math.sin(start*.27+side));
  plan.push({start,moorSide:side,basin:true,marketRow:true,moorOffset,ware,awning:ware===2||ware===4||ware===6||i%4===1,moored:true,direction:1,length,width,type:1,lane:0,speed:0});
 }
 return plan;
}
// Local shopper sampans travel between adjacent stalls rather than circling
// the whole city. Keep them out of the central fairway and docking corridors.
export function makeMarketCustomers(vendors,docks,half){
 const customers=[];
 for(const side of [-1,1]){
  const rows=vendors.filter(q=>q.moorSide===side&&q.start>(side<0?911:924)).sort((a,b)=>a.start-b.start);
  for(let i=0;i<rows.length-1;i+=2){
   const a=rows[i].start,b=rows[i+1].start;if(b-a<5.5||b-a>25||docks.some(q=>q.side===side&&q.s>a-4&&q.s<b+4))continue;
   const near=side*(marketBandOffset((a+b)/2,half)-2.85);
   if(lotusBridgeDistance(a,near,half)<3||lotusBridgeDistance(b,near,half)<3)continue;
   customers.push({start:a,customer:true,customerSide:side,a,b,phase:(customers.length*.317)%1,direction:1,type:2,lane:0,length:3.15+.25*(i%2),width:1.17+.08*(i%2),speed:.58+.10*(i%2)});
  }
 }
 return customers;
}
export function marketCustomerMotion(q,t,half){
 const period=Math.max(31,2*(q.b-q.a)/.68+14),u=((t/period+q.customerPhase)%1+1)%1;
 let s,heading,speed,stop;
 if(u<.13){s=q.a;heading=Math.PI*(1-smooth(0,.13,u));speed=0;stop=1;}
 else if(u<.50){const v=(u-.13)/.37;s=q.a+(q.b-q.a)*smooth(0,1,v);heading=0;speed=(q.b-q.a)*6*v*(1-v)/(.37*period);stop=0;}
 else if(u<.63){s=q.b;heading=Math.PI*smooth(.50,.63,u);speed=0;stop=1;}
 else{const v=(u-.63)/.37;s=q.b-(q.b-q.a)*smooth(0,1,v);heading=Math.PI;speed=(q.b-q.a)*6*v*(1-v)/(.37*period);stop=0;}
 const x=q.customerSide*(marketBandOffset(s,half)-2.90-.18*Math.sin(Math.PI*u*2)**2);
 return {s,x,heading,speed,stop};
}
