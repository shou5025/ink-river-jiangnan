(function(){
 const stage=document.querySelector('#load .scrollStage');if(!stage)return;
 const frames=window.inkScrollFrames;if(!Array.isArray(frames)||!frames.length)return;
 const panel=stage.querySelector('.scrollPanel'),image=panel.querySelector('img'),name=panel.querySelector('.scrollName'),status=stage.querySelector('#loadStatus'),bar=stage.querySelector('.scrollTrack span');
 const preview=document.body.classList.contains('scroll-preview'),nav=stage.querySelector('.scrollNav');
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 let index=0,changing=false,last=performance.now(),timer=0,cache=new Map();
 const first=frames[0];cache.set(first.src,Promise.resolve(image));
 function getImg(f){if(!cache.has(f.src)){const temp=new Image();temp.fetchPriority='low';temp.decoding='async';temp.src=f.src;cache.set(f.src,temp.decode().then(()=>temp).catch(()=>null));}return cache.get(f.src);}
 function setCounter(){const c=stage.querySelector('.scrollCounter');if(c)c.textContent=(index+1)+' / '+frames.length;}
 function apply(f){image.src=f.src;image.alt=f.alt||f.name;name.textContent=f.name;panel.dataset.layout=f.layout;stage.dataset.layout=f.layout;setCounter();}
 function active(){const x=document.getElementById('load');return Boolean(x&&x.style.display!=='none'&&x.isConnected);}
 function schedule(){clearTimeout(timer);if(!preview&&!media.matches&&active())timer=setTimeout(()=>show(index+1),6000);}
 async function show(n){
  if(changing||!active())return;n=(n+frames.length)%frames.length;const frame=frames[n];changing=true;
  const next=await getImg(frame);
  if(!next||!active()){changing=false;schedule();return;}
  panel.classList.add('changing');
  await new Promise(r=>setTimeout(r,media.matches?0:400));
  if(!active()){changing=false;return;}index=n;apply(frame);panel.classList.remove('changing');last=performance.now();changing=false;
  if(!preview)getImg(frames[(index+1)%frames.length]);schedule();
 }
 apply(first);
 if(preview){nav?.querySelector('button[data-prev]')?.addEventListener('click',()=>show(index-1));nav?.querySelector('button[data-next]')?.addEventListener('click',()=>show(index+1));window.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(index-1);if(e.key==='ArrowRight')show(index+1);});}
 else {
  // First artwork is available immediately; only one next image is warmed.
  // Start from another page of the scroll on repeat visits.
  try {const n=Number(sessionStorage.getItem('inkScrollStart')||'0')%frames.length;sessionStorage.setItem('inkScrollStart',String((n+1)%frames.length));if(n>0)setTimeout(()=>show(n),500);}catch{}
  getImg(frames[1%frames.length]);schedule();
  const update=()=>{const m=status.textContent.match(/(\d+)\s*\/\s*(\d+)/);if(m&&Number(m[2])>0){const amount=Number(m[1])/Number(m[2]);bar.style.width=(6+88*Math.min(1,amount))+'%';}};
  new MutationObserver(update).observe(status,{childList:true,subtree:true,characterData:true});update();
  new MutationObserver(()=>{if(!active())clearTimeout(timer);}).observe(document.getElementById('load'),{attributes:true,attributeFilter:['style']});
 }
})();
