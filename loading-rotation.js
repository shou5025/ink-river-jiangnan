(function(){
 const stage=document.querySelector('#load .scrollStage'),frames=window.inkScrollFrames;
 if(!stage||!Array.isArray(frames)||!frames.length)return;
 const load=document.getElementById('load'),status=stage.querySelector('#loadStatus'),bar=stage.querySelector('.scrollTrack span'),progress=stage.querySelector('.scrollProgress');
 const media=window.matchMedia('(prefers-reduced-motion: reduce)'),firstPanel=stage.querySelector('.scrollPanel'),other=firstPanel.cloneNode(true);
 let index=0;try{index=(Number(localStorage.getItem('inkScrollStartV2')||0)||0)%frames.length;if(index<0)index=0;localStorage.setItem('inkScrollStartV2',String((index+1)%frames.length));}catch{}
 const panels=[firstPanel,other];stage.classList.add('load-two-panels');other.querySelector('img').removeAttribute('src');stage.insertBefore(other,progress);other.setAttribute('aria-hidden','true');
 let shown=0,timer=0,finished=false,animations=[];
 function active(){return !finished&&load.style.display!=='none';}
 function fill(panel,frame){const img=panel.querySelector('img');panel.dataset.layout=frame.layout;panel.querySelector('.scrollName').textContent=frame.name;img.alt=frame.alt||frame.name;img.decoding='async';img.src=frame.previewSrc||frame.src;return img.decode().then(()=>true,()=>false);}
 const warm=fill(firstPanel,frames[index]);firstPanel.classList.add('shown');
 function after(ms){return new Promise(r=>setTimeout(r,ms));}
 function paint(){return Promise.race([new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))),after(100)]);}
 function stopAnimations(){for(const a of animations)a.cancel();animations=[];}
 async function pair(shownSince,armed=()=>{}){
  if(!active()||media.matches||frames.length<2){armed();return;}
  const next=(index+1)%frames.length,to=panels[1-shown],from=panels[shown];
  // Decode just the next preview now, not when its seven seconds are up.
  // Both pictures are ready before we hand a single fade to the compositor.
  if(!await fill(to,frames[next])){armed();if(active())timer=setTimeout(()=>pair(performance.now()),7000);return;}
  if(!active())return;
  await paint();if(!active())return;
  const delay=Math.max(0,7000-(performance.now()-shownSince));
  let compositor=false;
  if(typeof to.animate==='function'){
   try{
    for(const p of panels)p.style.transition='none';
    const options={duration:450,delay,easing:'ease',fill:'both'};
    animations=[from.animate([{opacity:1},{opacity:0}],options),to.animate([{opacity:0},{opacity:1}],options)];
    compositor=true;armed();
    await Promise.all(animations.map(a=>a.finished));
   }catch{if(!active())return;stopAnimations();compositor=false;for(const p of panels)p.style.removeProperty('transition');}
  }
  if(!active())return;
  if(!compositor){armed();await after(delay);if(!active())return;}
  to.classList.add('shown');from.classList.remove('shown');to.setAttribute('aria-hidden','false');from.setAttribute('aria-hidden','true');
  if(compositor){stopAnimations();}else{await after(480);if(!active())return;}
  from.querySelector('img').removeAttribute('src');index=next;shown=1-shown;
  // One presentation at a time. A blocked main thread may delay recycling,
  // but never skips ahead or queues several transitions after it resumes.
  pair(performance.now());
 }
 window.inkScrollReady=Promise.race([warm,after(550)]).then(paint).then(()=>{const start=performance.now();return Promise.race([new Promise(armed=>{pair(start,armed);}),after(1000)]);});
 const update=()=>{const m=status.textContent.match(/(\d+)\s*\/\s*(\d+)/);if(m&&Number(m[2])>0)bar.style.width=(6+88*Math.min(1,Number(m[1])/Number(m[2])))+'%';};
 new MutationObserver(update).observe(status,{childList:true,subtree:true,characterData:true});update();
 new MutationObserver(()=>{if(!active()){finished=true;clearTimeout(timer);stopAnimations();for(const p of panels){p.querySelector('img').removeAttribute('src');p.remove();}}}).observe(load,{attributes:true,attributeFilter:['style']});
})();
