// Play supplied recordings one at a time, in their original key and tempo.
// The same media element is reused, so the two songs never overlap.
export function createRiverPlaylist(tracks,onChange=()=>{},AudioClass=globalThis.Audio){
 const list=tracks.map(q=>typeof q==='string'?{src:q,title:q,gain:.31}:q);
 let index=0,allowed=false;
 const audio=typeof AudioClass==='function'&&list.length?new AudioClass(list[0].src):null;
 const active=()=>list[index];
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 function level(){
  if(!audio)return;
  const q=active(),t=Math.max(0,audio.currentTime||0),d=audio.duration,lead=smooth(t/1.5),tail=Number.isFinite(d)&&d>0?smooth((d-t)/1.6):1;
  try{audio.volume=Math.max(0,Math.min(1,(q.gain??.31)*Math.min(lead,tail)));}catch{}
 }
 function play(){
  if(audio&&allowed){level();try{audio.play()?.catch?.(()=>{});}catch{}}
 }
 function select(next){
  if(!audio)return;
  index=(next+list.length)%list.length;
  audio.pause();audio.src=active().src;audio.loop=false;
  try{audio.currentTime=0;}catch{}
  level();onChange(active(),index);play();
 }
 if(audio){
  audio.loop=false;audio.preload='auto';level();
  audio.addEventListener('timeupdate',level);audio.addEventListener('loadedmetadata',level);
  audio.addEventListener('ended',()=>select(index+1));
 }
 return {setPlaying:yes=>{allowed=!!yes;if(allowed)play();else audio?.pause();},
  stats:()=>({currentTrack:active()?.title??null,trackIndex:index,trackCount:list.length,source:active()?.src??null,playing:!!audio&&!audio.paused,volume:audio?.volume??0})};
}
