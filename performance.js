// Adaptive graphics budget. Never disables water reflections, real shadows,
// particles or depth fog; scales their cost only after sustained frame load.
export const GRAPHICS_LEVELS=[
 {name:'省效能',pixel:.77,reflection:.49,bed:.43,scatter:.25,airSamples:13,mistSamples:6,aoSamples:4,shadowSamples:6,shadowInterval:.19,shadowDistance:.48,plantHz:18,fishHz:20},
 {name:'流暢',pixel:.99,reflection:.64,bed:.52,scatter:.34,airSamples:19,mistSamples:8,aoSamples:6,shadowSamples:8,shadowInterval:.135,shadowDistance:.34,plantHz:25,fishHz:26},
 {name:'精緻',pixel:1.30,reflection:.85,bed:.66,scatter:.46,airSamples:30,mistSamples:12,aoSamples:8,shadowSamples:12,shadowInterval:.095,shadowDistance:.24,plantHz:40,fishHz:38}
];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export class GraphicsBudget{
 constructor(mode='auto',now=0){this.mode=mode;this.level=mode==='high'?2:mode==='low'?0:1;this.last=now;this.ema=25;this.bad=0;this.good=0;this.elapsed=0;this.lastChange=now;this.samples=0;this.regions=new Map();this.pixelFactor=1;this.pixelBad=0;this.pixelGood=0;this.lastScaleChange=now;}
 get profile(){return GRAPHICS_LEVELS[this.level];}
 get pixel(){return this.profile.pixel*this.pixelFactor;}
 setMode(mode,now){this.mode=['auto','high','balanced','low'].includes(mode)?mode:'auto';const prev=this.level;this.level=mode==='high'?2:mode==='low'?0:1;this.bad=this.good=this.pixelBad=this.pixelGood=0;this.pixelFactor=1;this.lastScaleChange=this.lastChange=now;return prev!==this.level;}
 observe(ms,now,region){
  // Ignore laptop sleep, hidden tabs and startup spikes; a long render is
  // still a real sample and must not be averaged out by a clipped physics dt.
  if(!Number.isFinite(ms)||ms<=0||ms>500)return false;
  const seconds=ms/1000;this.elapsed+=seconds;this.samples++;
  const w=1-Math.exp(-seconds/1.2);this.ema+=(ms-this.ema)*w;
  const r=this.regions.get(region)||{samples:0,mean:0,max:0,slow:0};
  r.samples++;r.mean+=(ms-r.mean)/r.samples;r.max=Math.max(r.max,ms);if(ms>45)r.slow++;this.regions.set(region,r);
  if(this.elapsed<4)return false;
  // Manual quality remains the selected visual-effects profile. Adapt
  // only the internal 3D pixel count when it cannot sustain the frame budget.
  if(this.ema>43){this.pixelBad+=seconds;this.pixelGood=0;}
  else if(this.ema<26){this.pixelGood+=seconds;this.pixelBad=0;}
  else{this.pixelBad=Math.max(0,this.pixelBad-seconds);this.pixelGood=0;}
  const min=this.level===2?.58:this.level===1?.61:.68;
  if((this.mode!=='auto'||this.level===0)&&now-this.lastScaleChange>3000&&this.pixelBad>1.8&&this.pixelFactor>min+.001){
   this.pixelFactor=Math.max(min,this.pixelFactor-.12);this.pixelBad=this.pixelGood=0;this.lastScaleChange=now;return true;
  }
  if(now-this.lastScaleChange>10000&&this.pixelGood>9&&this.pixelFactor<.999){
   this.pixelFactor=Math.min(1,this.pixelFactor+.08);this.pixelBad=this.pixelGood=0;this.lastScaleChange=now;return true;
  }
  if(this.mode!=='auto')return false;
  if(this.ema>36){this.bad+=seconds;this.good=0;}else if(this.ema<22){this.good+=seconds;this.bad=Math.max(0,this.bad-seconds*2);}else{this.bad=Math.max(0,this.bad-seconds);this.good=0;}
  if(this.level>0&&this.bad>2.5&&now-this.lastChange>=4000){this.level--;this.pixelFactor=1;this.bad=this.good=this.pixelBad=this.pixelGood=0;this.lastScaleChange=this.lastChange=now;return true;}
  if(this.level<2&&this.good>16&&now-this.lastChange>=19000){this.level++;this.pixelFactor=1;this.bad=this.good=this.pixelBad=this.pixelGood=0;this.lastScaleChange=this.lastChange=now;return true;}
  return false;
 }
 stats(){return {mode:this.mode,level:this.level,profile:this.profile.name,pixelFactor:this.pixelFactor,frameMs:Math.round(this.ema*10)/10,fps:Math.round(1000/this.ema),regions:Array.from(this.regions,([region,r])=>({region,frames:r.samples,avgMs:Math.round(r.mean*10)/10,peakMs:Math.round(r.max),slowPct:Math.round(100*r.slow/r.samples)}))};}
}
export function compactEvents(events,output,time,viewer,maxAge,maxRange){
 let n=0;
 for(const e of events){const age=time-e.birth;if(age<0||age>maxAge||e.strength<=0||Math.abs(-e.z-viewer)>maxRange)continue;if(n>=output.length)break;output[n++].set(e.x,e.z,age,e.strength);}
 return n;
}

// WebGL2 disjoint timer queries: real asynchronous GPU time rather than
// the CPU's time inside renderer.render(). Never block for a result.
export function createGpuMonitor(gl,enabled){
 let ext=null;try{if(enabled)ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');}catch{}
 let queue=[],active=null,ms=null;
 return {get ms(){return ms;},begin(){
  if(!ext)return;
  try{
   if(gl.getParameter(ext.GPU_DISJOINT_EXT)){for(const q of queue)gl.deleteQuery(q);queue=[];ms=null;return;}
   while(queue.length&&gl.getQueryParameter(queue[0],gl.QUERY_RESULT_AVAILABLE)){const q=queue.shift(),value=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;gl.deleteQuery(q);if(Number.isFinite(value)&&value>=0)ms=ms===null?value:ms*.77+value*.23;}
   if(queue.length>=4)return;active=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,active);
  }catch{active=null;}
 },end(){if(!ext||!active)return;try{gl.endQuery(ext.TIME_ELAPSED_EXT);queue.push(active);}catch{}active=null;}};
}

// A maximum *pixel count*, not just a device pixel ratio, prevents a large
// high-DPI window from asking the GPU to shade millions of costly water
// pixels. CSS and interface text retain their native screen sharpness.
export function renderPixelRatio(g,w,h,dpr=1){const cap=[900000,1350000,2050000][g.level];const area=Math.max(1,w*h);return Math.min(dpr,g.pixel,Math.sqrt(cap/area)*Math.sqrt(g.pixelFactor));}
