import {createRiverPlaylist} from './river-playlist.js?v=37';
// A private user-supplied background recording and original procedural effects.
// Web Audio starts only after a user gesture, compatible with browser autoplay rules.
export function createRiverSound(source,musicButton,fxButton){
 let ctx=null,master=null,ambGain=null,rainGain=null,noiseBuf=null,started=false,musicOn=true,fxOn=true,paused=false,rainLevel=0,lastLeaf=-10,lastSplash=-10,lastBird=0,lastFrog=0,lastPond=0,lastRecordedOar=-10,lastPull=-10,lastDrip=-10;
 const fieldBuffers=new Map(),fieldLoops=new Map();let fieldLoading=false;
 const tracks=Array.isArray(source)?source:[source],music=createRiverPlaylist(tracks,()=>labels());
 function labels(){if(musicButton){const name=music.stats().currentTrack;musicButton.textContent=musicOn?'配樂 ♪':'配樂 關';musicButton.title=musicOn&&name?'正在播放：'+name:'配樂關閉';musicButton.setAttribute('aria-label',musicButton.title);musicButton.setAttribute('aria-pressed',String(musicOn));}if(fxButton){fxButton.textContent=fxOn?'音效 開':'音效 關';fxButton.setAttribute('aria-pressed',String(fxOn));}}
 function sync(){labels();music.setPlaying(started&&musicOn&&!paused&&!(globalThis.document?.hidden));
  if(ctx&&master){master.gain.setTargetAtTime(fxOn&&!paused&&!globalThis.document?.hidden?0.87:0.0,ctx.currentTime,.09);}}
 function loadField(){
  if(!ctx||fieldLoading||typeof fetch!=='function')return;fieldLoading=true;
  const names=['hull-loop','wake-loop','hangzhou-pond',...Array.from({length:8},(_,i)=>'pull-'+i),...Array.from({length:8},(_,i)=>'oar-'+i),...Array.from({length:2},(_,i)=>'lift-'+i),...Array.from({length:5},(_,i)=>'frog-'+i)];
  for(const name of names)fetch('./art/audio/field/'+name+'.wav?v=30').then(r=>{if(!r.ok)throw Error('missing field effect');return r.arrayBuffer();}).then(bytes=>ctx.decodeAudioData(bytes)).then(buffer=>{fieldBuffers.set(name,buffer);if(name==='hull-loop'||name==='wake-loop'){const b=ctx.createBufferSource(),g=ctx.createGain();b.buffer=buffer;b.loop=true;g.gain.value=0;b.connect(g).connect(master);b.start();fieldLoops.set(name,g);}}).catch(()=>{});
 }
 function real(name,gain,pan=0,rate=1,duration=null,offset=0){
  if(!canFX()||!fieldBuffers.has(name))return false;
  const b=ctx.createBufferSource(),g=ctx.createGain(),buffer=fieldBuffers.get(name);b.buffer=buffer;b.playbackRate.value=rate;offset=Math.min(offset,Math.max(0,buffer.duration-.12));const len=Math.min(duration||buffer.duration-offset,buffer.duration-offset);
  const at=ctx.currentTime;g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(Math.max(.001,gain),at+.019);g.gain.setValueAtTime(Math.max(.001,gain),at+Math.max(.022,len/rate-.12));g.gain.linearRampToValueAtTime(.0001,at+len/rate);
  b.connect(g);if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p).connect(master);}else g.connect(master);
  b.start(at,offset,len);return true;
 }
 function start(){
  if(!started){started=true;
   const AC=globalThis.AudioContext||globalThis.webkitAudioContext;
   if(AC){try{ctx=new AC();master=ctx.createGain();master.gain.value=fxOn?.87:0;master.connect(ctx.destination);
    noiseBuf=ctx.createBuffer(1,Math.floor(ctx.sampleRate*4),ctx.sampleRate);
    const a=noiseBuf.getChannelData(0);let brown=0;
    for(let i=0;i<a.length;i++){brown=(brown+.038*(Math.random()*2-1))/.999+(-brown*.025);brown=Math.max(-1,Math.min(1,brown));a[i]=(Math.random()*2-1)*.25+brown*.75;}
    const n=ctx.createBufferSource();n.buffer=noiseBuf;n.loop=true;
    const hi=ctx.createBiquadFilter();hi.type='highpass';hi.frequency.value=90;
    const lo=ctx.createBiquadFilter();lo.type='lowpass';lo.frequency.value=650;
    ambGain=ctx.createGain();ambGain.gain.value=.024;n.connect(hi).connect(lo).connect(ambGain).connect(master);n.start();
    // Quiet stereo rain: a continuous diffuse bed plus many soft,
    // independently timed water/roof grain impacts, wrapped at the loop seam.
    const rainBuf=ctx.createBuffer(2,Math.floor(ctx.sampleRate*12),ctx.sampleRate);
    const rainL=rainBuf.getChannelData(0),rainR=rainBuf.getChannelData(1),count=rainL.length;
    let wetTail=0;for(let i=0;i<count;i++){const n=Math.random()*2-1;wetTail=wetTail*.78+n*.22;const shared=.075*n+.12*wetTail;rainL[i]=shared+.035*(Math.random()*2-1);rainR[i]=shared+.035*(Math.random()*2-1);}
    for(let k=0;k<2200;k++){const start=Math.floor(Math.random()*count),length=Math.floor(ctx.sampleRate*(.008+.026*Math.random())),volume=.032+.115*Math.pow(Math.random(),3),pan=Math.random(),left=Math.sqrt(1-pan),right=Math.sqrt(pan);let smooth=0;
      for(let j=0;j<length;j++){const n=Math.random()*2-1;smooth=.52*smooth+.48*n;const env=Math.min(1,j/Math.max(1,ctx.sampleRate*.0009))*Math.exp(-5*j/length),pulse=(.65*n+.35*smooth)*volume*env,i=(start+j)%count;rainL[i]+=pulse*left;rainR[i]+=pulse*right;}}
    const rainNoise=ctx.createBufferSource(),rainHi=ctx.createBiquadFilter(),rainLo=ctx.createBiquadFilter();rainNoise.buffer=rainBuf;rainNoise.loop=true;rainHi.type="highpass";rainHi.frequency.value=570;rainLo.type="lowpass";rainLo.frequency.value=5600;rainGain=ctx.createGain();rainGain.gain.value=0;rainNoise.connect(rainHi).connect(rainLo).connect(rainGain).connect(master);rainNoise.start();loadField();
   }catch{ctx=null;}}
  }
  if(ctx?.state==='suspended')ctx.resume().catch(()=>{});sync();
 }
 function canFX(){return ctx&&master&&started&&fxOn&&!paused&&!globalThis.document?.hidden;}
 function noise(duration,gain,frequency,pan=0,low=180){
  if(!canFX()||!noiseBuf)return;
  const at=ctx.currentTime,n=ctx.createBufferSource();n.buffer=noiseBuf;
  const lowF=ctx.createBiquadFilter();lowF.type='highpass';lowF.frequency.value=low;
  const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.setValueAtTime(frequency,at);filter.frequency.exponentialRampToValueAtTime(Math.max(low+30,frequency*.40),at+duration);
  const volume=ctx.createGain();volume.gain.setValueAtTime(.0001,at);volume.gain.exponentialRampToValueAtTime(Math.max(.0002,gain),at+Math.min(.027,duration*.18));volume.gain.exponentialRampToValueAtTime(.0001,at+duration);
  n.connect(lowF).connect(filter).connect(volume);
  if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));volume.connect(p).connect(master);}else volume.connect(master);
  n.start(at,Math.random()*2.1,duration);n.stop(at+duration+.03);
 }
 function plop(gain,f=230,pan=0,duration=.14){
  if(!canFX())return;const at=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(f*.49,at+duration);g.gain.setValueAtTime(gain,at);g.gain.exponentialRampToValueAtTime(.0001,at+duration);o.connect(g);
  if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p).connect(master);}else g.connect(master);o.start(at);o.stop(at+duration+.04);
 }
 function splash(kind,energy=1,pan=.6){
  if(!canFX())return;const now=ctx.currentTime,e=Math.max(.15,Math.min(1.5,energy));
  // Each stroke has a brief soft entry, a quieter sustained swish while
  // submerged, and an independent short draining sound at exit.
  if(kind===0){
   if(now-lastRecordedOar<.28)return;lastRecordedOar=now;lastPull=now;
   if(real('oar-'+Math.floor(Math.random()*8),.24+.15*e,pan,.95+Math.random()*.09))return;
   noise(.18,.09*e,1350,pan,150);
  }else if(kind===1){
   if(now-lastPull<.38)return;lastPull=now;
   if(real('pull-'+Math.floor(Math.random()*8),.19+.14*e,pan,.96+Math.random()*.08))return;
   noise(.31,.055*e,1000,pan,140);
  }else if(kind===2){
   if(now-lastSplash<.25)return;lastSplash=now;
   if(real('lift-'+Math.floor(Math.random()*2),.16+.12*e,pan,.97+Math.random()*.08))return;
   noise(.13,.034*e,2200,pan,400);
  }else{ // fish breaking surface, independent of the rowing rhythm
   plop(.017*e,315,pan,.085);noise(.10,.035*e,2100,pan,280);
  }
 }
 function drip(power=.2,pan=.65){if(!canFX())return;const now=ctx.currentTime;if(now-lastDrip<.13)return;lastDrip=now;plop(.011*Math.min(1.,power*3),490+Math.random()*160,pan,.055);noise(.04,.009,2400,pan,500);}
 function leaf(petal,pan=0){if(!canFX())return;const now=ctx.currentTime;if(now-lastLeaf<.20)return;lastLeaf=now;plop(petal?.012:.023,330+Math.random()*90,pan,.09);noise(.075,.019,1800,pan,350);}
 function dock(board){if(!canFX())return;noise(.19,.055,650,0,90);plop(.025,board?133:104,0,.18);}
 function bump(){if(!canFX())return;noise(.27,.13,440,0,50);plop(.045,88,0,.18);}
 function update(speed=0,offset=0,halfwidth=5.4,rain=0,wind=0){if(!canFX())return;
  const v=Math.min(1.65,Math.abs(speed)),now=ctx.currentTime;rainLevel=Math.max(0,Math.min(1,rain));if(rainGain)rainGain.gain.setTargetAtTime(.29*rainLevel,now,.85);
  if(fieldLoops.has('hull-loop'))fieldLoops.get('hull-loop').gain.setTargetAtTime(.15+.26*v,now,.28);
  if(fieldLoops.has('wake-loop'))fieldLoops.get('wake-loop').gain.setTargetAtTime(.035+.21*v,now,.35);
  if(ambGain)ambGain.gain.setTargetAtTime((fieldLoops.size?.010:.027+Math.min(.07,v*.019))+.095*Math.max(0,Math.min(1,wind)),now,.33);
  if(now>lastFrog){lastFrog=now+7+Math.random()*14;const side=Math.random()<.5?-1:1,distance=Math.max(.4,halfwidth-side*offset),gain=.13+.29*(1-Math.min(1,distance/7));real('frog-'+Math.floor(Math.random()*5),gain,side*.82,.94+Math.random()*.10);}
  if(now>lastPond){lastPond=now+24+Math.random()*31;real('hangzhou-pond',.18,Math.random()<.5?-.6:.6,1,rrLength(),Math.random()*3);}
  function rrLength(){return 9+Math.random()*5;}
  if(now>lastBird){lastBird=now+12+Math.random()*17;
   // A distant, non-musical two-part chirp, softly blended into the river ambience.
   const at=now+.03;for(let i=0;i<2;i++){const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';const start=at+i*.14;o.frequency.setValueAtTime(1700+Math.random()*420,start);o.frequency.exponentialRampToValueAtTime(2900+Math.random()*450,start+.058);o.frequency.exponentialRampToValueAtTime(2100,start+.13);g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(.018,start+.035);g.gain.exponentialRampToValueAtTime(.0001,start+.14);o.connect(g);g.connect(master);o.start(start);o.stop(start+.15);}
  }
 }
 if(musicButton)musicButton.onclick=()=>{start();musicOn=!musicOn;sync();};
 if(fxButton)fxButton.onclick=()=>{start();fxOn=!fxOn;sync();};
 globalThis.window?.addEventListener('pointerdown',e=>{if(e.target!==musicButton&&e.target!==fxButton)start();});
 globalThis.window?.addEventListener('keydown',()=>{if(!started||(ctx&&ctx.state!=='running')||(musicOn&&!music.stats().playing))start();});
 globalThis.document?.addEventListener('visibilitychange',sync);labels();
 return{start,splash,drip,leaf,dock,bump,update,pause:p=>{paused=p;sync();},stats:()=>({started,musicOn,fxOn,contextRunning:ctx?.state==='running',...music.stats(),recordedEffects:fieldBuffers.size,recordedLoops:fieldLoops.size,rainLevel})};
}
