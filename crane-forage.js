import {islandGround,islandRadius,marshWalks,boardOffset} from './wetland-plan.js?v=9910';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,u)=>a+(b-a)*u,smooth=u=>{u=clamp(u);return u*u*(3-2*u)},TAU=Math.PI*2;
const walkEase=u=>{const x=clamp(u),e=.13;return x<e?x*x/(2*e*(1-e)):x>1-e?1-(1-x)*(1-x)/(2*e*(1-e)):(x-e*.5)/(1-e);};
const angle=(a,b,u)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*u;
const dist=(a,b)=>Math.hypot(a.s-b.s,a.off-b.off);
const between=(a,b,u)=>({s:mix(a.s,b.s,u),off:mix(a.off,b.off,u)});
// Each adult has an independent, reproducible itinerary on the sandbar.
// Only the already-modelled island shelf is used; no new ground or water is made.
export function createCraneForage(island,landing,seed,half,center,world,yawFor){
 const start={s:landing.s,off:landing.off};
 const clearance=p=>Math.abs(p.off)>7.5&&Math.abs(p.off-center(p.s))<half(p.s)-.34&&!marshWalks.some(w=>p.s>=w.start&&p.s<=w.end&&Math.abs(p.off-boardOffset(w,p.s,half))<1.42);
 const bed=p=>islandGround(island,p.s,p.off);
 function at(a,r){const rad=r*islandRadius(island,a);return{s:island.s+island.rs*rad*Math.cos(a),off:island.x+island.rx*rad*Math.sin(a)};}
 const safe=(a,b,strict=true)=>Array.from({length:17},(_,i)=>between(a,b,i/16)).every((p,i)=>bed(p)>-.245&&(!strict||i<2||clearance(p)));
 const candidates=[];
 for(let k=0;k<64;k++){
  const a=TAU*k/64,goal=at(a,.87),len=dist(start,goal);
  if(len>4.8||!clearance(goal)||!safe(start,goal))continue;
  const inland=Math.abs(goal.off)>Math.abs(start.off);
  candidates.push({a,goal,score:len+(inland?.70:0)+.20*Math.sin(k*2.399+seed)});
 }
 if(!candidates.length)for(let k=0;k<64;k++){
  const a=TAU*k/64,goal=at(a,.84),len=dist(start,goal);
  if(len>5.5||!clearance(goal)||!safe(start,goal,false))continue;
  // If the original roost borders an elevated plank path, move away
  // immediately; never approach the boards as a new destination.
  const c=Array.from({length:12},(_,i)=>clearance(between(start,goal,(i+1)/12))).filter(Boolean).length;
  candidates.push({a,goal,score:len+(12-c)*.45});
 }
 if(!candidates.length)return null;
 candidates.sort((a,b)=>a.score-b.score);
 const choice=candidates[0],shore=choice.goal;
 let next=shore;
 for(const sign of [Math.sin(seed)>0?1:-1,Math.sin(seed)>0?-1:1])for(const da of [.30,.21,.13,.08]){
  const p=at(choice.a+sign*da,.87);
  if(dist(shore,p)>.35&&dist(shore,p)<1.28&&clearance(p)&&safe(shore,p)&&safe(p,start)){next=p;break;}
  if(next!==shore)break;
 }
 const startYaw=yawFor(start.s)+landing.side*Math.PI/2;
 const heading=(a,b,fallback)=>{const x=world(a.s,a.off,0),z=world(b.s,b.off,0);return x.distanceTo(z)>.01?Math.atan2(z.x-x.x,z.z-x.z):fallback;};
 const out=heading(start,shore,startYaw),along=heading(shore,next,out),back=heading(next,start,out+Math.PI),wetFacing=heading({s:island.s,off:island.x},next,along);
 // Normalized ground time spans the end of one flight cycle and the next
 // departure. The path returns to the exact former launch location.
 const d0=dist(start,shore),d1=dist(shore,next),d2=dist(next,start),length=d0+d1+d2;
 const travel=.72,walk0=travel*d0/Math.max(.01,length),walk1=travel*d1/Math.max(.01,length),walk2=travel*d2/Math.max(.01,length);
 const keys=[{u:0,p:start,yaw:startYaw},{u:.035,p:start,yaw:startYaw},{u:.075,p:start,yaw:out}];
 let u=.075+walk0;keys.push({u,p:shore,yaw:out});const feed0=u;
 keys.push({u:u+.050,p:shore,yaw:out});u+=.075;keys.push({u,p:shore,yaw:along});
 u+=walk1;keys.push({u,p:next,yaw:along});const feed1=u;
 keys.push({u:u+.014,p:next,yaw:wetFacing},{u:u+.057,p:next,yaw:wetFacing});u+=.080;keys.push({u,p:next,yaw:back});u+=walk2;keys.push({u,p:start,yaw:back});
 keys.push({u:.975,p:start,yaw:startYaw},{u:1,p:start,yaw:startYaw});
 // Use the same position convention as the original flight, with a
 // short smooth stop at each feeding point.
 function sample(norm){
  const a=clamp(norm);let j=0;while(j<keys.length-2&&a>keys[j+1].u)j++;
  const k=keys[j],n=keys[j+1],u=clamp((a-k.u)/Math.max(.00001,n.u-k.u)),v=dist(k.p,n.p)>.01?walkEase(u):smooth(u);
  const p=between(k.p,n.p,v),raw=bed(p),ground=raw+(.015-Math.min(.015,raw))*(1-smooth(Math.min(1,dist(start,p)/.35)));
  return {...p,ground,yaw:angle(k.yaw,n.yaw,v)};
 }
 const pulse=(a,start,duration)=>{const p=(a-start)/duration;if(p<0||p>1)return 0;return Math.pow(Math.sin(Math.PI*p),1.65);};
 function peck(norm){
  const p=clamp(norm);
  return Math.max(pulse(p,feed0+.003,.021),pulse(p,feed0+.028,.022),pulse(p,feed1+.016,.019),pulse(p,feed1+.038,.019));
 }
 return {sample,peck,bed,shore,next,length,feed0,feed1,clearance};
}
// A stance foot is a *fixed world point*, not a sinusoid attached to the
// moving torso. Only the swing foot interpolates to the next foothold.
export function craneForageFeet(plan,age,duration,scale,world,logical,sidePhase=0){
 const interval=1.42,stance=.64,pose=a=>plan.sample(clamp(a/duration));
 function anchor(time,side){
  const p=pose(time),c=world(p.s,p.off,p.ground),x=side*.044*scale,z=.032*scale,cs=Math.cos(p.yaw),sn=Math.sin(p.yaw);
  c.x+=cs*x+sn*z;c.z+=-sn*x+cs*z;
  const q=logical(c,p.s);c.y=plan.bed({s:q.s,off:q.off})+.013*scale;
  return c;
 }
 return [-1,1].map(side=>{
  const offset=(side===1?.5:0)*interval,clock=age+offset,cycle=Math.floor(clock/interval),f=clock/interval-cycle,
   time=cycle*interval-offset+interval*stance*.5,prior=anchor(time,side),next=anchor(time+interval,side);
  if(f<=stance)return {side,point:prior,swing:0,curl:0,pitch:0};
  const v=clamp((f-stance)/(1-stance)),stride=Math.hypot(next.x-prior.x,next.z-prior.z),moving=smooth(stride/.085),lift=Math.min(.17,.052+stride*.39)*Math.sin(Math.PI*v)**1.2*moving;
  const p=prior.clone().lerp(next,smooth(v));p.y+=lift;const fold=smooth(v/.23)*(1-smooth((v-.58)/.36))*moving;return {side,point:p,swing:Math.sin(Math.PI*v)*moving,curl:fold,pitch:.65*fold};
 });
}
