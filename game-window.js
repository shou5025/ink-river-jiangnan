// The standalone window, fullscreen and scenic screensaver controls are
// independent of Three.js, so they work on the title and in normal play.
const $=id=>document.getElementById(id);
const root=document.documentElement;
const params=new URLSearchParams(location.search);
const installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const separate=installed||params.get('window')==='1';
const modes=['auto','720','1080','1440','2160'];
const timers=['0','1','3','5','10'];
function saved(key,values,fallback){try{let v=localStorage.getItem(key);if(key==='inkRiverResolution')v=({'0.5':'1080','0.67':'1440','0.75':'1440','0.85':'2160','1':'2160'})[v]||v;return values.includes(v)?v:fallback;}catch{return fallback;}}
function store(key,value){try{localStorage.setItem(key,value);}catch{}}
let resolution=saved('inkRiverResolution',modes,'auto'),idleMinutes=saved('inkRiverIdleScreen',timers,'0'),keepScreen=saved('inkRiverWakeScreen',['0','1'],'0')==='1';
root.dataset.inkResolution=resolution;
let ambient=false,windowHandle=null,noticeTimer=0,lastActivity=performance.now(),wasFullscreen=false,ambientOpenedFullscreen=false,wakeLock=null,promptInstall=null;
function notify(text){$('windowNotice').textContent=text;$('windowNotice').hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('windowNotice').hidden=true,3800);}
function fullscreenActive(){return Boolean(document.fullscreenElement||document.webkitFullscreenElement);}
function syncFullscreen(){const active=fullscreenActive();$('fullscreenToggle').textContent=active?'離開全螢幕':'全螢幕';$('fullscreenToggle').setAttribute('aria-pressed',String(active));if(ambient&&wasFullscreen&&!active)leaveAmbient(false);wasFullscreen=active;syncResolution();}
async function setFullscreen(on){try{if(on&&!fullscreenActive()){const request=root.requestFullscreen||root.webkitRequestFullscreen;if(!request){notify('瀏覽器不支援網頁全螢幕，請使用視窗的全螢幕按鈕。');return false;}await request.call(root);return true;}if(!on&&fullscreenActive()){const exit=document.exitFullscreen||document.webkitExitFullscreen;if(exit)await exit.call(document);}return true;}catch{notify('未能進入全螢幕，可使用瀏覽器或視窗的全螢幕按鈕。');return false;}}
function closeMenu(){ $('displayPanel').hidden=true;$('displayToggle').setAttribute('aria-expanded','false');}
function placePanels(){const top=Math.ceil($('audioControls').getBoundingClientRect().bottom+6);for(const id of ['displayPanel','effectPanel'])$(id).style.top=top+'px';}
function syncResolution(){const canvas=document.querySelector('#view canvas');const viewport=Math.round(innerWidth*devicePixelRatio)+' × '+Math.round(innerHeight*devicePixelRatio);const info='螢幕區域 '+viewport+(canvas?'｜3D '+canvas.width+' × '+canvas.height:'');if($('resolutionInfo').textContent!==info)$('resolutionInfo').textContent=info;$('resolutionSelect').value=resolution;}
function setResolution(v){if(!modes.includes(v))return;resolution=v;root.dataset.inkResolution=v;store('inkRiverResolution',v);window.dispatchEvent(new Event('resize'));requestAnimationFrame(syncResolution);}
function suspend(on){root.classList.toggle('ink-window-suspended',on);$('windowHandoff').hidden=!on;window.dispatchEvent(new CustomEvent('inkriver:suspend',{detail:on}));lastActivity=performance.now();}
function openSeparate(){closeMenu();if(separate){notify('目前就是獨立遊戲視窗。');return;}
 if(windowHandle&&!windowHandle.closed){try{windowHandle.focus();}catch{}return;}
 const url=new URL(location.href);url.searchParams.set('window','1');url.searchParams.delete('screensaver');
 const width=Math.max(300,Math.min(1440,screen.availWidth||innerWidth)),height=Math.max(260,Math.min(1000,screen.availHeight||innerHeight));
 try{windowHandle=window.open(url.href,'InkRiverGame','popup=yes,resizable=yes,scrollbars=no,width='+width+',height='+height);if(!windowHandle){notify('獨立視窗被阻擋，請允許此網站的彈出視窗。');return;}try{windowHandle.opener=null;windowHandle.focus();}catch{}suspend(true);$('returnWindow').focus();}
 catch{notify('無法開啟獨立視窗，仍可直接使用全螢幕。');}
}
function returnHere(){try{if(windowHandle&&!windowHandle.closed)windowHandle.close();}catch{}windowHandle=null;suspend(false);$('displayToggle').focus();}
async function requestWake(){if(!ambient||!keepScreen||document.hidden||!navigator.wakeLock||wakeLock)return;try{wakeLock=await navigator.wakeLock.request('screen');wakeLock.addEventListener('release',()=>wakeLock=null);if(!ambient){await wakeLock.release();wakeLock=null;}}catch{}}
function enterAmbient(fullscreen=false){if(ambient||!document.body.classList.contains('title-mode')||$('load').style.display!=='none')return;closeMenu();$('effectPanel').hidden=true;$('effectsToggle').setAttribute('aria-expanded','false');ambient=true;ambientOpenedFullscreen=false;root.classList.add('ink-ambient');$('windowNotice').hidden=true;wasFullscreen=fullscreenActive();window.dispatchEvent(new CustomEvent('inkriver:ambient',{detail:true}));requestWake();
 if(fullscreen&&!fullscreenActive()){setFullscreen(true).then(ok=>{if(ok&&ambient)ambientOpenedFullscreen=true;else if(ok&&!ambient&&fullscreenActive())setFullscreen(false);});}
}
function leaveAmbient(exit=true){if(!ambient)return;ambient=false;root.classList.remove('ink-ambient');window.dispatchEvent(new CustomEvent('inkriver:ambient',{detail:false}));if(wakeLock){wakeLock.release().catch(()=>{});wakeLock=null;}if(exit&&ambientOpenedFullscreen&&fullscreenActive())setFullscreen(false);ambientOpenedFullscreen=false;lastActivity=performance.now();$('displayToggle').focus({preventScroll:true});}
$('displayToggle').onclick=()=>{const p=$('displayPanel');p.hidden=!p.hidden;$('displayToggle').setAttribute('aria-expanded',String(!p.hidden));if(!p.hidden){$('effectPanel').hidden=true;$('effectsToggle').setAttribute('aria-expanded','false');placePanels();syncResolution();}};
$('displayClose').onclick=()=>{closeMenu();$('displayToggle').focus();};
$('effectsToggle').addEventListener('click',()=>{closeMenu();placePanels();});
$('fullscreenToggle').onclick=()=>{closeMenu();setFullscreen(!fullscreenActive());};
$('windowToggle').onclick=openSeparate;if(separate)$('windowToggle').hidden=true;
$('returnWindow').onclick=()=>{if(windowHandle&&!windowHandle.closed){try{windowHandle.focus();}catch{}}else returnHere();};
$('resumeHere').onclick=returnHere;
$('resolutionSelect').onchange=e=>setResolution(e.target.value);
$('idleSelect').value=idleMinutes;$('idleSelect').onchange=e=>{idleMinutes=timers.includes(e.target.value)?e.target.value:'0';store('inkRiverIdleScreen',idleMinutes);lastActivity=performance.now();};
$('wakeScreen').checked=keepScreen;$('wakeScreen').onchange=e=>{keepScreen=e.target.checked;store('inkRiverWakeScreen',keepScreen?'1':'0');};
$('routeQuick').onclick=()=>{const p=$('displayPanel');p.hidden=false;$('displayToggle').setAttribute('aria-expanded','true');$('effectPanel').hidden=true;$('effectsToggle').setAttribute('aria-expanded','false');placePanels();syncResolution();$('routeSelect').focus({preventScroll:true});};
$('routeGo').onclick=()=>{if(!document.body.classList.contains('title-mode')||$('load').style.display!=='none')return;const picker=$('routeSelect'),at=Number(picker.value);if(!Number.isFinite(at))return;window.dispatchEvent(new CustomEvent('inkriver:route-jump',{detail:at}));closeMenu();notify('已前往 '+picker.options[picker.selectedIndex].textContent);$('routeQuick').focus({preventScroll:true});};
$('ambientStart').onclick=()=>enterAmbient(true);
$('displayPanel').addEventListener('keydown',e=>e.stopPropagation());$('displayPanel').addEventListener('keyup',e=>e.stopPropagation());
window.addEventListener('keydown',e=>{if(ambient){e.stopImmediatePropagation();e.preventDefault();leaveAmbient();return;}if(root.classList.contains('ink-window-suspended')){e.stopImmediatePropagation();if(e.key==='Escape')returnHere();return;}if(e.key.toLowerCase()==='f'&&!e.repeat&&!/INPUT|SELECT|TEXTAREA/.test(e.target?.tagName||'')){e.preventDefault();setFullscreen(!fullscreenActive());}lastActivity=performance.now();},true);
window.addEventListener('pointerdown',e=>{if(ambient){e.preventDefault();e.stopImmediatePropagation();leaveAmbient();const swallow=click=>{click.preventDefault();click.stopImmediatePropagation();};window.addEventListener('click',swallow,{capture:true,once:true});setTimeout(()=>window.removeEventListener('click',swallow,true),600);}lastActivity=performance.now();},true);
window.addEventListener('pointermove',()=>{if(!ambient)lastActivity=performance.now();},{passive:true});
window.addEventListener('touchstart',()=>{if(!ambient)lastActivity=performance.now();},{passive:true});
document.addEventListener('fullscreenchange',syncFullscreen);document.addEventListener('webkitfullscreenchange',syncFullscreen);
document.addEventListener('visibilitychange',()=>{lastActivity=performance.now();if(!document.hidden){syncResolution();requestWake();}});
window.addEventListener('resize',()=>{placePanels();requestAnimationFrame(syncResolution);});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptInstall=e;if(!installed)$('installGame').hidden=false;});
$('installGame').onclick=async()=>{if(!promptInstall)return;try{await promptInstall.prompt();await promptInstall.userChoice;}catch{}promptInstall=null;$('installGame').hidden=true;};
window.addEventListener('appinstalled',()=>{$('installGame').hidden=true;});
if(typeof ResizeObserver!=='undefined')new ResizeObserver(placePanels).observe($('audioControls'));
let autoLaunch=params.get('screensaver')==='1';
setInterval(()=>{if(windowHandle){try{if(windowHandle.closed)returnHere();}catch{}}
 if(autoLaunch&&$('load').style.display==='none'){autoLaunch=false;enterAmbient(false);}
 if(!ambient&&!root.classList.contains('ink-window-suspended')&&idleMinutes!=='0'&&!document.hidden&&document.body.classList.contains('title-mode')&&performance.now()-lastActivity>=Number(idleMinutes)*60000)enterAmbient(false);
 syncResolution();
},800);
syncFullscreen();placePanels();
