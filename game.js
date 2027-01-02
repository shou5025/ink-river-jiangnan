import {GraphicsBudget,compactEvents,createGpuMonitor} from './performance.js?v=10111';
import {createWillowBudget} from './willow-lod.js?v=10108';
import {retargetSeatedLegs,SEATED_LIFT} from './seated-rower.js?v=10003';
import {titleCruise,advanceTitleCruise,titlePassingOffset} from './title-cruise.js?v=10104';
import {waterCausticGLSL,causticFoldAtlas} from './water-caustic.js?v=123';
import {sunVisibilityGLSL,riverMaskGLSL,dawnZoneGLSL} from './sun-visibility.js?v=9943';
import {createDrizzle,drizzleAt} from './drizzle.js?v=12549';
import {makeOilPaperUmbrella,openOilPaperUmbrella} from './oil-paper-umbrella.js?v=10007';
import {mapleCrownPlan} from './maple-tree.js?v=9930';
import {makeRoofContact,makeRoofFascia} from './roof-join.js?v=9928';
import {repairNpcMale,lowerNpcShoulders} from './npc-arms.js?v=12524';
import {CITY_GATE_S,CITY_GATE_NAME,watergateProfile,watergateCeiling,watergateLimit,watergateSafeOffset,makeWatergateWall,makeWatergateFacing,makeGateHallRoof,clipGateShoreGeometry} from './city-watergate.js?v=12516';
import {makeCrenellatedParapet} from './rampart.js?v=9925';
import {makeMiscanthus,makeMiscanthusAtlas,makeMarshGroundTexture,makeShoalSiltTexture} from './miscanthus.js?v=125';
import {LOTUS_BRIDGE_ANGLE,lotusWingPlan,lotusBridgeDistance,LOTUS_PAGODA_ENTRY,pagodaEntryPlan} from './lotus-bridge-plan.js?v=9922';
import {createHillPagoda} from './hill-pagoda.js?v=12512';
import {createButterflies} from './butterflies.js?v=12568';
import {createDistantFlocks} from './distant-birds.js?v=995';
import {makeChestnutRosette} from './water-chestnut.js?v=993';
import {createCrane,poseCrane,poseCraneWading,setCraneFeatherMaps} from './crane.js?v=12552';
import {createCraneForage,craneForageFeet} from './crane-forage.js?v=12552';
import {createKingfishers} from './kingfisher.js?v=12566';
import {makeWaterMarketPlan,marketTrafficLane,MARKET_WARES,makeMarketCustomers,marketCustomerMotion} from './water-market.js?v=9916';
import {characterLightChunk,humanLightGLSL} from './human-light.js?v=12554';
import {createTreeBirds} from './tree-birds.js?v=9912';
import {atmosphereAt} from './air-route.js?v=9913';
import {treeHabit,treeNoise,branchSpread,canopyDepth,TREE_FORMS} from './tree-variation.js?v=81';
import {shoreTongue,naturalToeWidth,gateSandbankReach,shorelineNaturalReach} from './shoreline.js?v=1258';
import {createPondFrogs} from './pond-frogs.js?v=10106';
import {marshIslets,marshWalks,boardOffset,islandRadius,islandGround,wetlandBlocked,birdPath} from './wetland-plan.js?v=9910';
import {REACHES,regionAt,shallowReach,willowReach,lakeReach,naturalReach,flowerReach,bridgeSites,stopsPlan,LOTUS_BRIDGE_S,LOTUS_PAGODA_S} from './scenery-plan.js?v=997';
import {makeTrafficPlan,trafficSpeedTargets} from './river-traffic.js?v=9916';
import {marketPose} from './market-life.js?v=60';
import {makeStrawCape} from './straw-cape.js?v=56';
import {makeHydrangea,makeHydrangeaAtlas} from './hydrangea.js?v=12541';
import {makeMagnoliaBloom,makeMagnoliaTree} from './magnolia.js?v=9930';
import {createBankSpray} from './bank-spray.js?v=40';
import {clothDrape} from './cloth-drape.js?v=39';
import {scullPose,scullThrust,advanceNpcScull,npcScullLayout} from './sculling.js?v=9957';
import {makeMountainLayers} from './mountain-scroll.js?v=12547';
import {createDragonflies,createFishSurfaceEvents} from './river-wildlife.js?v=12566';
import {createMandarinDucks} from './mandarin-ducks.js?v=12564';
import {createRiverSound} from './river-sound.js?v=10105';
import {makeMapleLeaf,makeCurvedPetal,makeSimpleLeaf,makeGinkgoLeaf} from './autumn-leaf.js?v=41';
import {makeDouli} from './douli.js?v=42';
import {makeBankShell,dockSafeOffset} from './bank-shell.js?v=24';
import {makeWillowHangings} from './willow.js?v=123';
import {LATE_PENALTY,targetIndex,advanceMissed,disembark} from './dock-progress.js?v=22';
import * as THREE from 'three';
import {createRiverbed} from './riverbed.js?v=12568';
import {masonryBuilder} from './masonry.js?v=23';
import {makeWallPlants} from './wallplants.js?v=91';
import {SECTOR,SECTORS,ROUTE_LENGTH,RADIUS,K,mod,nearPeriod,routeDelta,yawFor,center,half,ringPoint,logicalPoint,bendStatic,repeatSector,placeRingObject,ringWater,createWaterDrawWindow,shapeSectorClone,lotusBasinWidth,baseHalf,baseCenter,straightReachShift} from './route.js?v=10005';
import {createMarshRainbow} from './marsh-dawn.js?v=12568';
import {createMorning} from './morning.js?v=12553';
import {localGust,windExposure,windFieldGLSL,meadowWindGLSL} from './wind-field.js?v=123';
import {createFloating,riverSurfaceHeight} from './floating.js?v=1023';
import {createLotus} from './lotus.js?v=12522';
import {RiverFluid} from './fluid.js?v=10004';
import {clone as cloneSkeleton} from './vendor/SkeletonUtils.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {Reflector} from './vendor/Reflector.js?v=77';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
const capture4kMode=new URLSearchParams(location.search).get("capture4k")==="1";
const captureWidth=3840,captureHeight=2160;
const atmosphereMode=new URLSearchParams(location.search).get("cinematic");
const cinematicMode=atmosphereMode!=="0";let airProfile=atmosphereAt(0,atmosphereMode);
const $=id=>document.getElementById(id);
const mobileTrial=matchMedia('(pointer: coarse)').matches&&Math.min(screen.width,screen.height)<900;
let chosenGraphics=mobileTrial?'low':'auto';try{chosenGraphics=localStorage.getItem('inkRiverGraphics')||chosenGraphics;}catch{}
const effects={reflection:true,caustics:true,softShadows:true,shafts:true,bloom:true};
try{const saved=JSON.parse(localStorage.getItem('inkRiverEffects')||'null');if(saved)for(const k of Object.keys(effects))if(typeof saved[k]==='boolean')effects[k]=saved[k];}catch{}
if(capture4kMode)chosenGraphics="high";
const graphics=new GraphicsBudget(chosenGraphics,performance.now()),perfDisplay=new URLSearchParams(location.search).get('perf')==='1';
const perfTimes={simulation:0,world:0,underwater:0,render:0},perfRegions=new Map();
const streamParents=new WeakMap(),shadowGroups=new WeakMap();
// Park out-of-range static roots, preserving every model and its transform.
// Three.js otherwise visits thousands of invisible children each render pass.
function streamVisible(root,visible){
 root.visible=visible;
 if(root.parent===scene&&!streamParents.has(root))streamParents.set(root,scene);
 const parent=streamParents.get(root);
 if(parent){if(visible&&root.parent!==parent)parent.add(root);else if(!visible&&root.parent===parent)parent.remove(root);}
}
function shadowGroup(root,cast,excludeTransparent=false){
 if(shadowGroups.get(root)===cast)return;shadowGroups.set(root,cast);
 root.traverse(o=>{if(o.isMesh){const ground=!!o.userData.terrainStrip;o.castShadow=cast&&!ground&&!o.userData.capeFineFibres&&o.userData.hydroTier!==2&&(!excludeTransparent||!o.material?.transparent);o.receiveShadow=(!ground||!!o.userData.mapleDappleTerrain)&&!o.userData.stableHumanLight;}});
}
const riverSound=createRiverSound([{src:'./art/audio/jiangnan-original.m4a',title:'江南船歌（純配樂）',gain:.286}],$('musicToggle'),$('fxToggle'));
const PI=Math.PI, TAU=PI*2;
let seed=91317;
function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const rr=(a,b)=>a+(b-a)*rnd(), pick=a=>a[Math.floor(rnd()*a.length)];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const v3=(x,y,z)=>new THREE.Vector3(x,y,z);
const scene=new THREE.Scene();scene.background=new THREE.Color('#d4d9d1');scene.fog=new THREE.FogExp2('#c4cfca',.0118);
// Alleviate only higher atmospheric whitening after the old town. The
// water, bank bases, boat and people keep the same world-space mist.
const highAirClarity={value:0},lotusUpperClarity={value:0};
function clearHighAirAt(at){return smoothStepJS(190,238,at)*(1-smoothStepJS(1900,1980,at));}
// Height at the *rendered* vertex comes from view-space position; this
// respects deformation, instancing, skin animation and mirror cameras.
THREE.ShaderChunk.fog_pars_vertex=THREE.ShaderChunk.fog_pars_vertex.replace('varying float vFogDepth;','varying float vFogDepth; varying float vInkHighClearance; varying float vInkMapleLowRelief; varying float vLakeUpperHeight; varying float vLakeUpperZone;');
THREE.ShaderChunk.fog_pars_fragment=THREE.ShaderChunk.fog_pars_fragment.replace('varying float vFogDepth;','varying float vFogDepth; varying float vInkHighClearance; varying float vInkMapleLowRelief; varying float vLakeUpperHeight; varying float vLakeUpperZone;');
THREE.ShaderChunk.fog_vertex=THREE.ShaderChunk.fog_vertex.replace('vFogDepth = - mvPosition.z;',`vFogDepth = - mvPosition.z;
 float inkWorldY=cameraPosition.y+dot(viewMatrix[1].xyz,mvPosition.xyz);
 float inkRoute=mod(atan(-cameraPosition.z,cameraPosition.x+318.3098861838)*318.3098861838,2000.);
 float inkOutside=smoothstep(182.,230.,inkRoute)*(1.-smoothstep(1900.,1980.,inkRoute));
 vInkHighClearance=inkOutside*smoothstep(2.8,7.5,inkWorldY);
 float mapleZone=smoothstep(1102.,1132.,inkRoute)*(1.-smoothstep(1298.,1312.,inkRoute));
 vInkMapleLowRelief=mapleZone*(1.-smoothstep(2.7,5.8,inkWorldY))*smoothstep(.12,.42,inkWorldY);
 vLakeUpperHeight=inkWorldY;vLakeUpperZone=smoothstep(812.,857.,inkRoute)*(1.-smoothstep(1062.,1102.,inkRoute));`);
THREE.ShaderChunk.fog_fragment=THREE.ShaderChunk.fog_fragment.replace('gl_FragColor.rgb = mix','fogFactor *= (1.0 - .52 * clamp(vInkHighClearance,0.,1.))*(1.0 - .15*clamp(vInkMapleLowRelief,0.,1.)*smoothstep(12.,28.,vFogDepth))*(1.-.20*clamp(vLakeUpperZone,0.,1.)*smoothstep(1.7,5.5,vLakeUpperHeight)*smoothstep(12.,32.,vFogDepth));\n gl_FragColor.rgb = mix');

let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}catch(e){document.getElementById('load').innerHTML='<div class="error">無法啟動 3D 畫面<small>此瀏覽器尚未提供 WebGL 2。請在支援硬體加速的 Chrome、Safari 或 Edge 開啟。</small></div>';throw e}
function selectedRenderRatio(){
 if(capture4kMode)return 1;
 const raw=document.documentElement.dataset.inkResolution||'auto',w=Math.max(1,innerWidth),h=Math.max(1,innerHeight),native=Math.max(1,devicePixelRatio);
 const presets={'720':[1280,720],'1080':[1920,1080],'1440':[2560,1440],'2160':[3840,2160]};
 // Presets are bounding boxes: portrait and 4:3 preserve their native aspect.
 const fit=([x,y])=>Math.min((w>=h?x:y)/w,(w>=h?y:x)/h,native);
 const cap=fit(presets['2160']),floor=fit(presets['720']);
 const legacy=Number(raw),selected=presets[raw]?fit(presets[raw]):raw!=='auto'&&legacy>=.5&&legacy<=1?native*legacy:Math.max(floor,Math.min(native,graphics.pixel));
 return Math.min(cap,selected,renderer.capabilities.maxTextureSize/w,renderer.capabilities.maxTextureSize/h);
}
renderer.setPixelRatio(selectedRenderRatio());if(capture4kMode)renderer.setSize(captureWidth,captureHeight,false);else renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.77;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
$('view').appendChild(renderer.domElement);
const camera=new THREE.PerspectiveCamera(57,capture4kMode?captureWidth/captureHeight:innerWidth/innerHeight,.12,1700);
const hemi=new THREE.HemisphereLight('#d4dfdb','#66705c',.88);scene.add(hemi);
// Early-morning side sun, lifted above the very long grazing shadows.
// Restore the V12–V47 sunrise direction (one consistent sun for the scene).
const SUN_DIR=v3(-.88,.40,-.26).normalize();
const sun=new THREE.DirectionalLight('#ffe0ad',2.85);sun.position.copy(SUN_DIR.clone().multiplyScalar(80));sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-50;sun.shadow.camera.right=50;sun.shadow.camera.top=50;sun.shadow.camera.bottom=-50;sun.shadow.camera.near=.4;sun.shadow.camera.far=160;sun.shadow.bias=-.00013;sun.shadow.normalBias=.018;sun.shadow.radius=2.2;sun.shadow.intensity=1;
sun.target.position.set(0,0,-8);scene.add(sun,sun.target);
const fill=new THREE.DirectionalLight('#c2d4d6',.24);fill.position.set(40,17,-20);scene.add(fill);
// Soft, diffuse skylight in the shadows. Direct sunrise remains separate.
const skyBounce=new THREE.AmbientLight('#d3dcd2',.20);scene.add(skyBounce);const oldTownDiffuse={value:1};
const loader=new THREE.TextureLoader(),morning=createMorning(renderer,sun,cinematicMode);
// Download dependencies concurrently while the CPU builds the scene.
// Keep the same texture objects and rejection path as the original awaits.
const startupURLs=["./art/materials.webp","./art/lantern-paper.jpg","./art/bluebrick.png","./art/woven-bamboo.png","./art/coarse-linen.png","./art/birds/crane-body.jpg","./art/birds/crane-body-bump.png","./art/birds/kingfisher-body12558.jpg","./art/birds/kingfisher-body12558-bump.png","./art/birds/flight-feather.jpg","./art/birds/flight-feather-bump.png","./art/douli-bamboo-weave.jpg?v=27","./art/douli-bamboo-normal.png?v=27","./art/douli-bamboo-rough.png?v=27","./art/stone/dry-color.jpg","./art/stone/dry-normal.jpg","./art/stone/dry-rough.jpg","./art/stone/moss-color.jpg","./art/stone/moss-normal.jpg","./art/stone/moss-rough.jpg","./art/grass/willow-turf-color.jpg","./art/grass/willow-turf-normal.jpg","./art/grass/willow-turf-rough.jpg","./art/foliage.webp","./art/fonts/lantern-brush.webp?v=73","./art/bridge/yushan-painted-wood.jpg?v=12525","./art/bridge/yushan-painted-rough.png?v=12525","./art/bridge/yushan-painted-bump.png?v=12525","./art/peach-bark-color.png","./art/peach-bark-bump.png","./art/peach-bark-gray995.png","./art/peach-bark-gray-bump995.png","./art/trees/lotus-woodland-12518.webp","./art/fonts/city-watergate-stone.jpg?v=9926","./art/fonts/city-watergate-bump.jpg?v=9926","./art/fonts/city-watergate-plaque12512.jpg?v=12512","./art/fonts/city-watergate-upper12545.jpg?v=12545","./art/fonts/city-watergate-upper12545-bump.png?v=12545","./art/fonts/city-watergate-upper12545-emissive.png?v=12545","./art/stone/natural-retaining-broken-wall134.jpg?v=1256","./art/stone/city-natural-normal1256.webp?v=1256","./art/mountains.webp","./art/riverbed.webp","./art/watergrass.webp"];
const startupTextures=new Map(),nativeTextureLoad=loader.loadAsync.bind(loader);
let completedTextures=0,completedModels=0,loadStage='下載遊戲材質';
function refreshStartup(){const el=document.getElementById('loadStatus');if(el)el.textContent=loadStage+' · '+(completedTextures+completedModels)+' / '+(startupURLs.length+7)+' 項資源';}
loader.loadAsync=(url,onProgress)=>{
 if(!startupTextures.has(url)){
  const p=nativeTextureLoad(url,onProgress);
  startupTextures.set(url,p);
  p.then(()=>{if(startupURLs.includes(url)){completedTextures++;refreshStartup();}},()=>{if(startupURLs.includes(url)){completedTextures++;refreshStartup();}});
 }
 return startupTextures.get(url);
};
for(const url of startupURLs)loader.loadAsync(url);
const gltfLoader=new GLTFLoader();
const loadModel=async name=>{try{return (await gltfLoader.loadAsync('./art/models/'+name+'.glb?v=23')).scene}catch(e){console.warn('Model unavailable:',name,e);return null}finally{completedModels++;refreshStartup();}};
const sceneModelsReady=Promise.all([loadModel('hanfu-woman'),loadModel('tang-man'),loadModel('hanfu-rigged'),loadModel('hanfu-seated'),loadModel('tang-seated'),loadModel('tang-rigged'),loadModel('hanfu-worker')]);
const startupFrame=()=>new Promise(resolve=>document.hidden?setTimeout(resolve,0):requestAnimationFrame(()=>setTimeout(resolve,0)));
refreshStartup();

const birdMaps={};await Promise.all([['crane-body','craneBody'],['kingfisher-body12558','kingfisherBody'],['flight-feather','flightFeather']].map(async ([file,key])=>{const [map,bump]=await Promise.all([loader.loadAsync('./art/birds/'+file+'.jpg'),loader.loadAsync('./art/birds/'+file+'-bump.png')]);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=bump.wrapS=bump.wrapT=THREE.RepeatWrapping;map.anisotropy=bump.anisotropy=4;birdMaps[key]=map;birdMaps[key+'Bump']=bump;}));setCraneFeatherMaps(birdMaps);
const tex=await loader.loadAsync('./art/materials.webp');
const paperMap=await loader.loadAsync('./art/lantern-paper.jpg');paperMap.colorSpace=THREE.SRGBColorSpace;
function quadrant(i,j,repX=1,repY=1){
 const c=document.createElement('canvas'); c.width=512;c.height=512; const w=tex.image.width/2,h=tex.image.height/2;
 c.getContext('2d').drawImage(tex.image,i*w+2,j*h+2,w-4,h-4,0,0,512,512);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repX,repY);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;
}
const plaster=quadrant(0,0,1.5,1),tile=quadrant(1,0,5,2),wood=quadrant(0,1,1,1),stone=quadrant(1,1,2,1);
const bluebrick=await loader.loadAsync('./art/bluebrick.png');bluebrick.colorSpace=THREE.SRGBColorSpace;bluebrick.wrapS=bluebrick.wrapT=THREE.RepeatWrapping;bluebrick.repeat.set(2.3,2.9);bluebrick.anisotropy=6;
const [bambooMap,linenMap]=await Promise.all([loader.loadAsync('./art/woven-bamboo.png'),loader.loadAsync('./art/coarse-linen.png')]);for(const t of [bambooMap,linenMap]){t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;}
const [douliMap,douliNormal,douliRough]=await Promise.all([loader.loadAsync('./art/douli-bamboo-weave.jpg?v=27'),loader.loadAsync('./art/douli-bamboo-normal.png?v=27'),loader.loadAsync('./art/douli-bamboo-rough.png?v=27')]);douliMap.colorSpace=THREE.SRGBColorSpace;for(const t of [douliMap,douliNormal,douliRough]){t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());}

const [dryRock,dryNormal,dryRough,mossRock,mossNormal,mossRough]=await Promise.all(['dry-color','dry-normal','dry-rough','moss-color','moss-normal','moss-rough'].map(n=>loader.loadAsync('./art/stone/'+n+'.jpg')));
for(const tex of [dryRock,dryNormal,dryRough,mossRock,mossNormal,mossRough]){tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());}
dryRock.colorSpace=mossRock.colorSpace=THREE.SRGBColorSpace;
const mat=(color,map=null,options={})=>new THREE.MeshStandardMaterial({color,map,roughness:.92,metalness:0,...options});
const m={
 wall:[mat('#f5f0e1',plaster),mat('#cdc9bb',plaster),mat('#ebdfcc',plaster),mat('#aab7b1',plaster)],
 roof:[mat('#879297',tile,{side:THREE.DoubleSide}),mat('#717d88',tile,{side:THREE.DoubleSide}),mat('#a1a7a6',tile,{side:THREE.DoubleSide})],
 dark:mat('#2d3437',wood),beam:mat('#6d5544',wood),warm:mat('#9a6d4e',wood),board:mat('#8d8472',wood),stone:mat('#acaba2',stone),rock:mat('#909a9f',stone),path:mat('#b8b8a7',stone),ground:mat('#8d9a89'),
 brick:mat('#e1ddd2',bluebrick),paperRed:mat('#d63a28',paperMap,{emissive:'#ff592c',emissiveMap:paperMap,emissiveIntensity:1.52}),black:mat('#151f26'),orange:mat('#e6a03e',paperMap,{emissive:'#ff8d31',emissiveMap:paperMap,emissiveIntensity:1.68}),window:mat('#dca86c',null,{emissive:'#db802f',emissiveIntensity:.4}),windowDim:mat('#806947',null,{emissive:'#c69750',emissiveIntensity:.12}),
 trunk:mat('#5b554a',wood),skin:mat('#d6a881'),hair:mat('#25292c'),coat:mat('#586e77'),cream:mat('#cebca0'),sash:mat('#333c40'),maroon:mat('#9b5144'),rope:mat('#b1a084'),
 leaf:['#4b6760','#70877c','#839d86','#b0ad85'].map(c=>mat(c)),flower:['#df9380','#b65d51','#f0b8a5','#e5b2a3'].map(c=>mat(c))
};
// World-space moisture, peeling lime plaster, exposed masonry and old roof tiles.
function aged(material,kind){
 material.onBeforeCompile=sh=>{
  sh.vertexShader='varying vec3 ageWorld; varying vec3 ageNormal;\n'+sh.vertexShader;
  sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n ageWorld=(modelMatrix*vec4(position,1.)).xyz;ageNormal=normalize(mat3(modelMatrix)*normal);');
  sh.fragmentShader='varying vec3 ageWorld;varying vec3 ageNormal;\n float ageHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n float ageNoise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(ageHash(i),ageHash(i+vec2(1,0)),u.x),mix(ageHash(i+vec2(0,1)),ageHash(i+vec2(1,1)),u.x),u.y);}\n'+sh.fragmentShader;
  const common='vec2 ap=vec2(ageWorld.x+ageWorld.z*.83,ageWorld.y);float al=ageNoise(ap*.67),am=ageNoise(ap*3.8),af=ageNoise(ap*17.);float av=al*.53+am*.34+af*.13;float wet=(1.-smoothstep(.4,3.3,ageWorld.y))*smoothstep(.37,.65,av);';
  if(kind===4){
   sh.uniforms.rockMossColor={value:mossRock};sh.uniforms.rockMossNormal={value:mossNormal};sh.uniforms.rockMossRough={value:mossRough};
   sh.fragmentShader='uniform sampler2D rockMossColor,rockMossNormal,rockMossRough;\n'+sh.fragmentShader;
   const normalCode=THREE.ShaderChunk.normal_fragment_maps.replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;', 'vec3 dryN=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;vec3 wetN=texture2D(rockMossNormal,vNormalMapUv*.91+vec2(.17,.29)).xyz*2.-1.;vec3 mapN=normalize(mix(dryN,wetN,stoneMoss));');
   sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>',normalCode);
   sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>',THREE.ShaderChunk.roughnessmap_fragment+'\n roughnessFactor=mix(roughnessFactor,texture2D(rockMossRough,vRoughnessMapUv*.91+vec2(.17,.29)).g,stoneMoss*.8);');
  }
  const effect=kind===4?`
   float stoneMoss=smoothstep(.57,.79,av+wet*.20)*.81;
   vec3 mc=texture2D(rockMossColor,vMapUv*.91+vec2(.17,.29)).rgb;
   diffuseColor.rgb=mix(diffuseColor.rgb,mc*.78,stoneMoss);
   diffuseColor.rgb*=.87+.22*am;diffuseColor.rgb*=1.-wet*.12;
  `:kind===0?`
   float peel=smoothstep(.63,.77,av+.09*(1.-smoothstep(1.0,4.0,ageWorld.y)));
   vec2 wallUV=vec2(abs(ageNormal.x)>abs(ageNormal.z)?ageWorld.z:ageWorld.x,ageWorld.y);float course=floor(wallUV.y*7.4);
   vec2 brick=fract(vec2(wallUV.x*3.6+mod(course,2.)*.5,wallUV.y*7.4));float joint=1.-smoothstep(.02,.10,min(min(brick.x,1.-brick.x),min(brick.y,1.-brick.y)));
   vec3 exposed=mix(vec3(.18,.19,.16)*( .65+.6*am),vec3(.40,.37,.30),joint);
   diffuseColor.rgb=mix(diffuseColor.rgb,exposed,peel*.91);float streak=smoothstep(.56,.80,ageNoise(vec2(ap.x*7.,ap.y*.55)))*.21;
   diffuseColor.rgb*=1.-streak-wet*.26;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.19,.095),wet*.25);
  `:kind===1?`diffuseColor.rgb*=.77+.28*av;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.17,.08),smoothstep(.68,.83,av)*.29);`: `diffuseColor.rgb*=.80+.31*av; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.19,.08),wet*.40);diffuseColor.rgb*=1.-wet*.22;`;
  // On plaster and blue brick, damp moss forms organic, uneven islands
  // close to water and under irregular runoff channels instead of uniform tint.
  let facadeMoss='';
  if(kind===0||kind===2){
   sh.uniforms.facadeMossTex={value:mossRock};
   sh.fragmentShader='uniform sampler2D facadeMossTex;\n'+sh.fragmentShader;
   facadeMoss=`
    vec2 mp=vec2(abs(ageNormal.x)>abs(ageNormal.z)?ageWorld.z:ageWorld.x,ageWorld.y);
    float seep=smoothstep(.64,.88,ageNoise(vec2(mp.x*4.8,mp.y*.32)));
    float damp=1.-smoothstep(1.0,4.65,mp.y);
    float mottled=ageNoise(mp*1.6)*.51+ageNoise(mp*6.4)*.33+ageNoise(mp*24.)*.16;
    float mossCover=smoothstep(.57,.75,mottled+damp*.24+seep*.10)*(.27+.69*damp);
    mossCover*=.72+.28*smoothstep(.15,.75,ageNoise(mp*34.));
    vec3 mossPhoto=texture2D(facadeMossTex,mp*.63+vec2(.28,.13)).rgb;
    vec3 mossShade=mix(vec3(.12,.20,.065),mossPhoto*vec3(.60,.83,.53),.63);
    diffuseColor.rgb=mix(diffuseColor.rgb,mossShade,mossCover*.91);
   `;
   sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 fmp=-vViewPosition,fdx=dFdx(fmp),fdy=dFdy(fmp),fm1=cross(fdy,normal),fm2=cross(normal,fdx);float fdet=dot(fdx,fm1);
    float mb=mossCover*(.0025+.0018*ageNoise(mp*53.));vec3 mgrad=sign(fdet)*(dFdx(mb)*fm1+dFdy(mb)*fm2);if(abs(fdet)>1e-9)normal=normalize(abs(fdet)*normal-mgrad);
   `);
  }
  let facadeMap='#include <map_fragment>\n';
  if(kind===0){
   // Re-sample lime plaster in the physical wall plane. Two irregular
   // and differently oriented scales remove identical tiled weather marks.
   facadeMap=`
   #ifdef USE_MAP
    vec2 wx=vec2(ageWorld.z,ageWorld.y),wz=vec2(ageWorld.x,ageWorld.y);
    float wallBlend=smoothstep(.12,.88,abs(ageNormal.x));
    vec2 wp=mix(wz,wx,wallBlend);
    vec2 warp=vec2(ageNoise(wp*.24),ageNoise(wp*.31+vec2(8.4,3.1)))*.47;
    vec3 a=texture2D(map,wp*.40+warp).rgb;
    vec3 b=texture2D(map,mat2(.83,.55,-.55,.83)*wp*.71+warp*.65+vec2(.31,.72)).rgb;
    float mixTex=smoothstep(.23,.72,ageNoise(wp*.46+vec2(16.8,3.2)));
    diffuseColor.rgb*=mix(a,b,mixTex);
   #endif
   `;
  }
  const wallDamage=kind===0?`
    vec2 rainUV=vec2(ageWorld.x*.61+ageWorld.z*.79,ageWorld.y);
    float runoff=ageNoise(vec2(rainUV.x*1.65,rainUV.y*.18))+ageNoise(rainUV*vec2(.7,.24))*.40;
    float waterMark=smoothstep(.65,1.07,runoff+.10*ageNoise(rainUV*.9))*.23;
    float patinaPatch=smoothstep(.26,.79,ageNoise(rainUV*.31+vec2(8.6,13.1)));
    diffuseColor.rgb*=mix(.87,1.08,patinaPatch)*(1.-waterMark);
   `:kind===2?`
    vec2 brickUV=vec2(ageWorld.x*.68+ageWorld.z*.74,ageWorld.y);
    float row=floor(brickUV.y*7.4),col=floor(brickUV.x*3.6+mod(row,2.)*.5);
    float blockTone=ageHash(vec2(col,row)+vec2(9.4,2.7));
    float worn=ageNoise(brickUV*2.8);
    diffuseColor.rgb*=.85+.21*blockTone+.08*worn;
   `:'';
  sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',facadeMap+common+effect+wallDamage+facadeMoss);
 };
 material.customProgramCacheKey=()=> 'river-aged-v50-'+kind;return material;
}
m.mortar=mat('#b9b5a7');m.rubble=mat('#ffffff',null,{vertexColors:true,side:THREE.DoubleSide});m.woven=mat('#ac946a',bambooMap,{side:THREE.DoubleSide});m.blackWoven=mat('#403f36',bambooMap,{side:THREE.DoubleSide});m.linen=mat('#d8c6a6',linenMap,{side:THREE.DoubleSide,bumpMap:linenMap,bumpScale:.0014,roughness:.96});m.boatPlanks=[m.dark,m.beam,m.board].map(x=>{let q=x.clone();q.side=THREE.DoubleSide;return q;});m.workCloth=[mat('#6e8587',linenMap,{side:THREE.DoubleSide,bumpMap:linenMap,bumpScale:.0013,roughness:.96}),mat('#74765b',linenMap,{side:THREE.DoubleSide,bumpMap:linenMap,bumpScale:.0013,roughness:.96}),mat('#89735e',linenMap,{side:THREE.DoubleSide,bumpMap:linenMap,bumpScale:.0013,roughness:.96}),mat('#8c817b',linenMap,{side:THREE.DoubleSide,bumpMap:linenMap,bumpScale:.0013,roughness:.96})];
m.wall.forEach(x=>aged(x,0));m.roof.forEach(x=>aged(x,1));aged(m.brick,2);
for(const x of [m.stone,m.rock,m.path,m.mortar,m.rubble]){
 x.map=dryRock;x.normalMap=dryNormal;x.normalScale.set(1.22,1.22);x.roughnessMap=dryRough;x.roughness=.97;x.metalness=0;aged(x,4);
 const prior=x.onBeforeCompile,key=x.customProgramCacheKey();
 x.onBeforeCompile=sh=>{prior.call(x,sh);sh.uniforms.oldTownDiffuse=oldTownDiffuse;sh.fragmentShader='uniform float oldTownDiffuse;\n'+sh.fragmentShader;sh.fragmentShader=sh.fragmentShader.replace('#include <aomap_fragment>','#include <aomap_fragment>\n vec3 reflectedStoneBounce=sqrt(max(diffuseColor.rgb,vec3(0.)))*vec3(.066,.079,.070);reflectedLight.indirectDiffuse+=oldTownDiffuse*reflectedStoneBounce*(1.-smoothstep(.06,.30,length(reflectedLight.directDiffuse)));');};
 x.customProgramCacheKey=()=>key+'_softStone91';

}
// The nine-turn bridge is deliberately built of neutral grey natural stone.
const lotusGrayMap=(()=>{
 const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');ctx.drawImage(dryRock.image,0,0,512,512);
 const im=ctx.getImageData(0,0,512,512);for(let i=0;i<im.data.length;i+=4){const v=.24*im.data[i]+.63*im.data[i+1]+.13*im.data[i+2],sh=clamp(128+(v-128)*.88,0,255);im.data[i]=sh;im.data[i+1]=sh;im.data[i+2]=sh;}ctx.putImageData(im,0,0);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=4;return tex;
})();
const greyBridgeMaterial=(color,vertexColors=false)=>mat(color,lotusGrayMap,{normalMap:dryNormal,normalScale:new THREE.Vector2(.94,.94),roughnessMap:dryRough,roughness:.97,vertexColors,side:THREE.DoubleSide});
const lotusBridgeM={...m,stone:greyBridgeMaterial('#a1a4a5'),rock:greyBridgeMaterial('#c1c3c3'),path:greyBridgeMaterial('#c7c8c6'),mortar:greyBridgeMaterial('#818687'),rubble:greyBridgeMaterial('#bbbbbb',true),arch:greyBridgeMaterial('#8a9092',true)};
// Two old-town bridges share weathered ash-gray stone, without changing
// the arch profile or stairs; the other themed crossings retain identity.
const oldTownBridgeM={...m,stone:greyBridgeMaterial('#b7b8b0'),rock:greyBridgeMaterial('#c3c5bc'),path:greyBridgeMaterial('#bfc0b7'),mortar:greyBridgeMaterial('#969995'),rubble:greyBridgeMaterial('#cbd0c5',true)};
for(const mt of [oldTownBridgeM.stone,oldTownBridgeM.rock,oldTownBridgeM.path,oldTownBridgeM.mortar,oldTownBridgeM.rubble])aged(mt,4);
function greyMasonry(g){const c=g.attributes.color;for(let i=0;i<c.count;i++){let v=.2126*c.getX(i)+.7152*c.getY(i)+.0722*c.getZ(i);c.setXYZ(i,v,v,v);}c.needsUpdate=true;return g;}
// A mottled grass/earth surface with fine irregular clumps, not the plain
// fill used by the old exposed terrain slopes. Tiles are generated locally.
const grassTerrainCanvas=document.createElement('canvas');grassTerrainCanvas.width=grassTerrainCanvas.height=512;{
 const c=grassTerrainCanvas.getContext('2d'),im=c.createImageData(512,512);let st=178329;const r=()=>{st=(1664525*st+1013904223)>>>0;return st/4294967296};
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){let a=x/512*TAU,b=y/512*TAU,patch=.5+.20*Math.sin(a*3+b*2)+.14*Math.sin(a*9-b*7),grain=.75+.22*r()+.15*patch,soil=Math.max(0,Math.min(1,patch));const i=(y*512+x)*4;im.data[i]=(139+34*soil)*grain;im.data[i+1]=(162-15*soil)*grain;im.data[i+2]=(105+6*soil)*grain;im.data[i+3]=255;}
 c.putImageData(im,0,0);
 for(let i=0;i<9000;i++){let x=r()*512,y=r()*512,len=1+r()*4; c.strokeStyle=i%6===0?'rgba(110,98,73,.33)':i%3===0?'rgba(174,177,128,.35)':'rgba(68,92,55,.28)';c.lineWidth=.55+r()*.72;c.beginPath();c.moveTo(x,y);c.lineTo(x+(r()-.5)*3,y-len);c.stroke();}
}
const groundPattern=new THREE.CanvasTexture(grassTerrainCanvas);groundPattern.colorSpace=THREE.SRGBColorSpace;groundPattern.wrapS=groundPattern.wrapT=THREE.RepeatWrapping;groundPattern.anisotropy=4;m.ground.map=groundPattern;m.ground.color.set('#a0ad87');m.ground.bumpMap=groundPattern;m.ground.bumpScale=.045;m.ground.needsUpdate=true;
// Detailed turf maps complement the 3D blade clumps on the willow reach.
 const [willowTurfColor,willowTurfNormal,willowTurfRough]=await Promise.all(['color','normal','rough'].map(k=>loader.loadAsync('./art/grass/willow-turf-'+k+'.jpg')));
 willowTurfColor.colorSpace=THREE.SRGBColorSpace;
 for(const t of [willowTurfColor,willowTurfNormal,willowTurfRough]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;}
 const willowTurfMat=new THREE.MeshStandardMaterial({vertexColors:true,map:willowTurfColor,normalMap:willowTurfNormal,normalScale:new THREE.Vector2(.72,.72),roughnessMap:willowTurfRough,roughness:.94,side:THREE.DoubleSide});
const seamPlantSites=[];
const architectureStats={chippedRoofs:0,brickHouses:0,weedClumps:0,lightShafts:0,stoneBlocks:0,archStones:0,mossPatches:0,ferns:0};
const unitBox=new THREE.BoxGeometry(1,1,1), unitSphere=new THREE.SphereGeometry(1,10,8), unitIco=new THREE.IcosahedronGeometry(1,0), unitCyl=new THREE.CylinderGeometry(1,1,1,8);
const batches=new Map();const staticChunks=[];const lanternSites=[],buildingBatchKeys=new Map();
function batchMaterialKey(material,level,side){if(level===undefined)return material;let keys=buildingBatchKeys.get(material);if(!keys)buildingBatchKeys.set(material,keys=new Map());const tag=level+":"+side;if(!keys.has(tag))keys.set(tag,{material,level,side});return keys.get(tag);}
// Hand-authored districts have independent shore clearings, not one repeated
// block pattern. Distances refer to each reach and retain its existing docks.
function isOpenPark(s,level,side=0){if(level===undefined)return false;const d=regionAt(s),at=mod(s,ROUTE_LENGTH);
 // 0–2 are buildings, 3 is ordinary tree, 4 willow, 5 masonry details.
 // Allow a short margin beyond the named flower reach, so a batched
 // building's footprint cannot protrude behind its entrance or exit.
 if(level<=2&&at>=1304&&at<1562)return true;
 // The wine-street covered bridge needs an open approach on both banks.
 if(Math.abs(at-1132)<13.5&&level<=1)return true;
 if(level===0&&[36,112,606,729,1252].some(b=>Math.abs(routeDelta(b,s))<10.5))return true;
 if(d===1)return level===0||level>=3||(level===2&&Math.sin(at*.083+side*1.29)>.45);
 if(d===8&&at<1974)return true;
 // The city gate at 1964 is the boundary: no house batches may be
 // placed on the country side. Only the in-town final terrain is built.
 if(d===2)return level<3||level===3||level===4;
 if(d===3)return level<=4;
 if(d===4)return level===0||level===1&&((at>644&&at<699)||(at>755&&at<802));
 if(d===5)return level<2||level===4||(level===2&&at>850&&at<1075);
 if(d===6&&(level===3||level===4))return true;
 if(d===6&&at>=1280&&(level===3||level===4))return true;
 if(d===6&&at>=1289)return level<2||level===3||level===4||level===5;
 if(d===6)return level===0&&((side<0&&at>1140&&at<1225)||(side>0&&at>1200&&at<1290));
 if(d===7)return true;
 if(level===0&&bridgeSites.some(q=>Math.abs(routeDelta(q,s))<13))return true;
 if(level===0&&stopsPlan.some(q=>q.side===side&&Math.abs(routeDelta(q.s,s))<9))return true;
 return false;
}

function mesh(g,material,parent,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
 const o=new THREE.Mesh(g,material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);parent.add(o);return o;
}
function box(p,material,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){return mesh(unitBox,material,p,x,y,z,sx,sy,sz,rx,ry,rz)}
function sph(p,material,x,y,z,sx,sy,sz){return mesh(unitSphere,material,p,x,y,z,sx,sy,sz)}
function rod(p,material,a,b,r=.08,geometry=unitCyl){
 const d=b.clone().sub(a);const o=mesh(geometry,material,p,0,0,0,r,d.length(),r);o.position.copy(a).add(b).multiplyScalar(.5);
 o.quaternion.setFromUnitVectors(v3(0,1,0),d.normalize());return o;
}
function batch(p){
 if(-p.position.z<0||-p.position.z>=SECTOR)return;p.updateMatrixWorld(true);const cell=Math.floor(-p.position.z/24);let bucket=batches.get(cell);if(!bucket)batches.set(cell,bucket=new Map());
 p.traverse(o=>{if(o.isMesh){
 // Small unsupported timber trim fragments below quay height must not be
 // carried onto the water when building meshes are combined/warped.
 if(p.userData.buildingLevel!==undefined&&p.userData.buildingLevel<=2&&[m.dark,m.beam,m.warm,m.board].includes(o.material)&&o.geometry===unitBox){
  const b=new THREE.Box3().setFromObject(o),dim=b.getSize(v3(0,0,0)),c=b.getCenter(v3(0,0,0)),ss=-c.z,side=p.userData.buildingSide;
  if(dim.y<.34&&Math.max(dim.x,dim.z)<1.35&&c.y<bankH(ss,side)-.12&&Math.abs(c.x-center(ss))<half(ss)-.08)return;
 }
 if(o.userData.lanternGlow){const v=o.getWorldPosition(new THREE.Vector3());lanternSites.push({x:v.x,y:v.y,z:v.z,red:o.userData.lanternGlow.red,buildingLevel:p.userData.buildingLevel,buildingSide:p.userData.buildingSide});}const g=o.geometry.index&&!o.geometry.attributes.willowAnchor?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(g.attributes.willowAnchor)g.attributes.willowAnchor.applyMatrix4(o.matrixWorld);if(o.material.userData?.windTree&&!g.attributes.windWeight){const pos=g.attributes.position,weight=new Float32Array(pos.count);for(let k=0;k<pos.count;k++){const h=Math.max(0,pos.getY(k)-p.position.y);weight[k]=Math.pow(Math.min(1,h/5.2),1.65);}g.setAttribute('windWeight',new THREE.BufferAttribute(weight,1));}const key=batchMaterialKey(o.material,p.userData.buildingLevel,p.userData.buildingSide);let list=bucket.get(key);if(!list)bucket.set(key,list=[]);list.push(g)}})
}
function finishBatches(){for(const [cell,bucket] of batches){const group=new THREE.Group();scene.add(group);for(const [key,arr] of bucket){const material=key.material||key,geo=mergeGeometries(arr,false);if(geo){geo.computeBoundingSphere();const merged=new THREE.Mesh(geo,material);if(key.level!==undefined){merged.userData.buildingLevel=key.level;merged.userData.buildingSide=key.side;}merged.castShadow=true;merged.receiveShadow=true;group.add(merged)}arr.forEach(g=>g.dispose())}staticChunks.push({cell,group});}batches.clear()}
const slope=s=>(center(s+.12)-center(s-.12))/.24;
// Wuzhen-style compact canal, varying from about 8.5 to 13 m wide. All shoreline geometry uses this same function.
const bankH=(s,side)=>{
 const undulation=.38+1.60*Math.pow(.5+.5*Math.sin(s*K*2+side*1.7),1.3)+.47*(.5+.5*Math.sin(s*K*7+side*2.1));
 const dockDistance=Math.min(...[13,50,89,132,174].map(d=>Math.abs(mod(s-d+SECTOR*.5,SECTOR)-SECTOR*.5)));
 const landing=clamp((dockDistance-2)/8,0,1);return .86+(undulation-.86)*landing*landing*(3-2*landing);
};
const hillH=(s,side)=>1.12+2.65*(.5+.5*Math.sin(s*K*2+side*1.55))+.82*(.5+.5*Math.sin(s*K*5+side*3));
const templeSlopeDelta=(s,side,d)=>{
 const at=mod(s,ROUTE_LENGTH),ease=(a,b,x)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u);};
 const zone=ease(342,354,at)*(1-ease(446,458,at));const u=clamp((d-3.15)/6.5,0,1),edge=Math.sin(u*PI)**1.25;
 const court=side>0?ease(9,18,Math.abs(at-397)):1;
 return zone*edge*court*(.50*Math.sin(at*.163+d*.73+side*1.1)+.21*Math.sin(at*.40-d*1.21)+.12*Math.cos(at*.83+d*2.28));
};
const peachSlopeDelta=(s,side,d)=>{const at=mod(s,ROUTE_LENGTH),q=clamp((at-459)/12,0,1)*clamp((611-at)/13,0,1),u=clamp((d-5)/25,0,1);return q*Math.sin(u*PI)**1.25*(2.9+.60*Math.sin(at*.155+d*.62+side)+.34*Math.cos(at*.31-d*.83));};
const flowerHillDelta=(s,side,d)=>{const at=mod(s,ROUTE_LENGTH),a=clamp((at-1318)/22,0,1),b=clamp((1546-at)/20,0,1),u=clamp((d-12.3)/27.7,0,1),crest=Math.sin(u*PI)**1.3;return a*a*(3-2*a)*b*b*(3-2*b)*crest*(3.0+1.1*Math.sin(at*.062+side*1.4)+.55*Math.sin(at*.137-d*.24));};
function templeBridgeTrailShift12524(s,side){
 const at=mod(s,ROUTE_LENGTH);
 if(at<=435||at>=460)return 0;
 const targetX=side*(half(450)+.85+(side>0?3.35:3.18));
 const targetRad=(RADIUS+center(450)+targetX)/Math.cos((at-450)/RADIUS)-RADIUS;
 const targetD=side*(targetRad-center(at))-half(at);
 return (targetD-.98)*smoothStepJS(435,446,at)*(1-smoothStepJS(454,460,at));
}
function templeBridgeLandCut12524(s,side,d,y){
 const at=mod(s,ROUTE_LENGTH);if(at<=435||at>=460||d<=1.85)return y;
 const centerD=.98+templeBridgeTrailShift12524(at,side),near=1-smoothStepJS(1.55,2.10,Math.abs(d-centerD));
 const zone=smoothStepJS(435,438,at)*(1-smoothStepJS(458,460,at)),floor=bankH(at,side)-.045;
 return Math.min(y,y+(floor-y)*near*zone);
}
const landY=(s,side,d)=>{
 const normal=bankH(s,side)+hillH(s,side)*clamp((d-1.95)/5.8,0,1)+1.45*clamp((d-15)/9,0,1)+templeSlopeDelta(s,side,d)+peachSlopeDelta(s,side,d)+flowerHillDelta(s,side,d);
 // The exterior shoal formerly rose to the normal hill over only 2.3m
 // immediately before the wall, exposing a curved dark ridge behind the
 // silver reeds. Broaden that inland ramp while preserving the original
 // quay/toe and the exact land height at the gate and inside the city.
 const at=mod(s,ROUTE_LENGTH),gateNative=gateSandbankReach(s);
 const gateInland=gateNative*(1-smoothStepJS(1948,1964,at));
 const gateSoft=gateNative+(gateInland-gateNative)*smoothStepJS(2.8,8.5,d);
 const marsh=Math.max(shallowReach(s),gateSoft)*smoothStepJS(3,11,d),meadow=bankH(s,side)*.42+.28+.63*smoothStepJS(3,18,d)+.30*Math.sin(s*.053+side*1.3+d*.073)+.22*Math.cos(d*.21-s*.021);
 return templeBridgeLandCut12524(s,side,d,normal*(1-marsh)+meadow*marsh);
};
const settlementStats={front:0,back:0,third:0,stairs:0,galleries:0};
const houseFootprints=[],baseTreeQueue=[];
const stairSites=[],fenceSites=[];
function terrainY(s,side,d){const y=landY(s,side,d);for(const q of stairSites){if(q.side!==side||Math.abs(q.s-s)>1.60||d>=q.run)continue;const n=clamp(d/q.run,0,1);return Math.min(y,q.h*n-.04); }return y;}
const loc=(s,offset=0,y=0)=>v3(center(s)+offset,y,-s);
function strip(side,lo,hi,y,material){
 let P=[],uv=[],idx=[];for(let i=0,N=Math.ceil(SECTOR/.42);i<=N;i++){const s=i*SECTOR/N;
  for(const d of [lo,hi]){let off=side*(half(s)+d);P.push(center(s)+off,terrainY(s,side,d),-s);uv.push(d*.4,s*.2)}
  if(i>0){const a=2*(i-1),b=2*i; idx.push(a,a+1,b,b,a+1,b+1)}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const mm=material.clone();mm.side=THREE.DoubleSide;if(material===m.path)aged(mm,4);mm.userData.noTerrainBounce=true;const ground=new THREE.Mesh(g,mm);ground.receiveShadow=false;ground.castShadow=false;ground.userData.bankBuilt=lo<15;ground.userData.terrainStrip=true;ground.userData.bankMin=lo;ground.userData.bankSide=side;ground.userData.bankMax=hi;scene.add(ground);
}
function wallStrip(side){
 const g=makeBankShell(center,half,terrainY,SECTOR,side);
 const mm=aged(m.mortar.clone(),4);mm.side=THREE.DoubleSide;const wall=new THREE.Mesh(g,mm);wall.receiveShadow=true;wall.castShadow=true;wall.userData.bankBuilt=true;wall.userData.shorelineType="stone";wall.userData.bankShellSide=side;scene.add(wall);architectureStats.sealedBankShells=(architectureStats.sealedBankShells||0)+1;
 // Build independent rockwork in short cullable chunks. Variable courses terminate at real terrain height.
 for(let ss=0;ss<SECTOR;ss+=18){
  const builder=masonryBuilder((Math.floor((ss+40)*100)+side*539+71371)>>>0),end=Math.min(ss+18,SECTOR),r=builder.rr;
  let y=-.32,course=0;
  while(y<2.55){const h=r(.24,.47),yy=y+h;let x=ss+(course%2?-.36:0);
   while(x<end){const w=r(.35,1.04),a=Math.max(ss,x)+.018,b=Math.min(end,x+w)-.018;
    if(b>a){const h0=terrainY(a,side,0),h1=terrainY(b,side,0);
     if(Math.max(h0,h1)>y+.11)builder.block(a,y+.018,b,yy-.018,(q,v,depth)=>[center(q)+side*(half(q)-depth),v,-q],r(.045,.13),(q,v)=>Math.min(v,terrainY(q,side,0)-.012));
    }x+=w;
   }y=yy;course++;
  }
  if(builder.count){const rocks=new THREE.Mesh(builder.finish(),m.rubble);rocks.receiveShadow=true;rocks.userData.bankBuilt=true;rocks.userData.shorelineType="stone";scene.add(rocks);architectureStats.stoneBlocks+=builder.count;seamPlantSites.push(...builder.sprouts);}
 }

}
// Quay steps and irregular stone masonry, separated by narrow alleys.
function shoreDetails(s,side,kind=0){
 const p=new THREE.Group();p.userData.buildingLevel=5;p.userData.buildingSide=side;const h=bankH(s,side);p.position.copy(loc(s,side*half(s),0));p.rotation.y=(side<0?PI/2:-PI/2)+Math.atan(slope(s))*.80;
 const ww=kind===0?2.8:3.55,run=Math.min(3.0,Math.max(1.3,Math.ceil(h/.17)*.29)),rise=landY(s,side,run),n=Math.max(3,Math.ceil(rise/.17));
 if(kind===0){
  stairSites.push({s,side,h:rise,run});
  for(let k=0;k<n;k++){let y=(k+1)*rise/n,zz=-(k+.5)*run/n;box(p,m.stone,0,y/2,zz,ww,y,run/n+.025);}
  for(const v of [-1,1]){for(let j=0;j<n;j++){const yy=(j+1)*rise/n;box(p,m.rock,v*(ww/2+.06),yy+.09,-(j+.5)*run/n,.24,.18,run/n+.035);}}

  settlementStats.stairs++;
 }else{
  const length=rr(2.6,4.7);fenceSites.push({s,side,length});
  for(let i=0;i<6;i++){rr(-length*.46,length*.46);rr(.28,h*.78);rr(.35,.73);rr(.13,.26);rr(.08,.14);rr(-.04,.04);}
  return;
 }
 batch(p);
}
// Curved tile roofs. Tile atlas follows the pitch and each ridge follows an upturned eave.
function roof(p,w,d,y,rise,material,seat=null){
 const cols=26,rows=14,P=[],uv=[],indices=[];const phase=p.position.z*.71+p.position.x*.39+w*2.51+y*.91;
 const hash=i=>{const a=Math.sin(i*83.63+phase*19.27)*43758.53;return a-Math.floor(a)};
 const edgeChip=(i,j)=>((j===0||j===rows)?Math.pow(hash(i+(j===0?81:214)),5)*.25:0);
 function profile(u,v){const q=Math.abs(v-.5)*2;return rise*(1-Math.pow(q,.66))+(.12+.24*Math.pow(1-q,4))*Math.pow(Math.abs(u-.5)*2,6)+.10*Math.pow(q,7)*Math.pow(Math.abs(u-.5)*2,3)}
 for(let i=0;i<=cols;i++)for(let j=0;j<=rows;j++){
  const u=i/cols,v=j/rows,q=Math.abs(v-.5)*2,chip=edgeChip(i,j);
  let x=(u-.5)*(w+1.0),z=(v-.5)*(d+1.15);
  if(i===0||i===cols)x-=Math.sign(x)*(.035+Math.pow(hash(j+17),3)*.15);
  z-=Math.sign(z)*chip;
  const yy=y+profile(u,v)+.040*Math.sin(i*.77+j*.45+phase)+.038*(hash(i*17+j)-.5)+.11*chip;
  P.push(x,yy,z);uv.push(u,v);
 }
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
  const a=i*(rows+1)+j,b=a+(rows+1);
  if((j===0||j===rows-1)&&hash(i+211*j)<.055)architectureStats.chippedRoofs++;
  indices.push(a,b,a+1,b,b+1,a+1)
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();p.add(new THREE.Mesh(g,material));
 // Tile edges are solid and the ridge is attached to the same real surface.
 p.add(new THREE.Mesh(makeRoofFascia(P,cols,rows),material));
 if(seat){const g0=makeRoofContact(P,cols,rows,seat);const closure=new THREE.Mesh(g0,seat.material);p.add(closure);architectureStats.roofWallJoins=(architectureStats.roofWallJoins||0)+1;}
 const pts=[];for(let i=0;i<=cols;i++){const k=(i*(rows+1)+rows/2)*3;pts.push(v3(P[k],P[k+1]+.044,P[k+2]));}
 p.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),cols*2,.080,6,false),m.dark));
 for(const j of [0,rows]){
  let pts=[];const finalize=()=>{if(pts.length>=2)p.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),Math.max(3,pts.length*2),.045,5,false),m.dark));pts=[];};
  for(let i=0;i<=cols;i++){
   const ix=(i*(rows+1)+j)*3;const v=v3(P[ix],P[ix+1]-.026,P[ix+2]);
   if(hash(i+417*j)>.94){architectureStats.chippedRoofs++;}pts.push(v);
  }finalize();
 }
 // Return the actual tessellated roof height at a structural post location.
 return (x,z)=>{
  for(let i=0;i<indices.length;i+=3){
   const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3,ax=P[a],az=P[a+2],bx=P[b],bz=P[b+2],cx=P[c],cz=P[c+2];
   const det=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(det)<1e-8)continue;
   const u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/det,v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/det;
   if(u>=-1e-5&&v>=-1e-5&&u+v<=1.00001)return u*P[a+1]+v*P[b+1]+(1-u-v)*P[c+1];
  }
  return y+profile(clamp(x/(w+1)+.5,0,1),clamp(z/(d+1.15)+.5,0,1));
 };
}
function windowPanel(p,x,y,z,w,h,lit){
 box(p,m.dark,x,y,z,w+.13,h+.13,.11);
 box(p,lit?m.window:m.windowDim,x,y,z+.065,w,h,.045);
 for(let j=-1;j<=1;j++)box(p,m.dark,x+j*w*.29,y,z+.1,.045,h+.08,.05);
 for(let j=-1;j<=1;j++)box(p,m.dark,x,y+j*h*.29,z+.1,w+.04,.045,.05);
 box(p,m.beam,x,y-h/2-.06,z+.14,w+.22,.08,.20);
}
const glowCanvas=document.createElement('canvas');glowCanvas.width=64;glowCanvas.height=64;
{const c=glowCanvas.getContext('2d'),g=c.createRadialGradient(32,32,3,32,32,31);g.addColorStop(0,'rgba(255,177,94,.58)');g.addColorStop(.3,'rgba(255,112,44,.24)');g.addColorStop(1,'rgba(255,112,44,0)');c.fillStyle=g;c.fillRect(0,0,64,64)}
const glowTexture=new THREE.CanvasTexture(glowCanvas);const glowMat=new THREE.SpriteMaterial({map:glowTexture,transparent:true,depthWrite:false,opacity:.65,blending:THREE.AdditiveBlending});
function lantern(p,x,y,z,scale=1,glows=false,red=false){
 rod(p,m.dark,v3(x,y+.50*scale,z),v3(x,y+.24*scale,z),.027*scale);
 const lamp=sph(p,red?m.paperRed:m.orange,x,y,z,.20*scale,(red?.34:.29)*scale,.20*scale);lamp.userData.lanternGlow={red};
 box(p,m.dark,x,y+.24*scale,z,.25*scale,.06*scale,.25*scale);
 box(p,m.dark,x,y-.25*scale,z,.22*scale,.05*scale,.22*scale);
 for(let j=0;j<7;j++){const a=j/7*TAU;rod(p,m.maroon,v3(x+Math.cos(a)*.12*scale,y+.22*scale,z+Math.sin(a)*.12*scale),v3(x+Math.cos(a)*.2*scale,y,z+Math.sin(a)*.2*scale),.013*scale)}
 rod(p,m.maroon,v3(x,y-.26*scale,z),v3(x,y-.43*scale,z),.032*scale);
 if(glows&&false){const sp=new THREE.Sprite(glowMat);sp.position.set(x,y,z);sp.scale.setScalar(scale*1.40);p.add(sp)}
}
function house(s,side,w,d,stories,style=0,setback=0){
 const p=new THREE.Group(),front=setback===0?rr(.32,1.40):setback,base=landY(s,side,front+d*.45)+rr(.02,.22);const yaw=side<0?PI/2:-PI/2;
 houseFootprints.push({s,side,w:w+.65,lo:front-.50,hi:front+d+.50});p.userData.buildingLevel=setback===0?0:setback<16?1:2;p.userData.buildingSide=side;p.position.copy(loc(s,side*(half(s)+front+d/2),base));p.rotation.y=yaw+Math.atan(slope(s))*.85;p.scale.set(1,1.13,1.02);
 if(setback===0)settlementStats.front++;else if(setback<16)settlementStats.back++;else settlementStats.third++;
 const storyH=rr(2.45,2.97),h=stories*storyH+.18;const z=d/2;const brickHouse=setback===0&&(style===1||style===3);if(brickHouse)architectureStats.brickHouses++;
 const plinthH=setback===0?Math.max(.48,base-landY(s,side,front)+.55):Math.max(.48,base-landY(s,side,front)+.28);
 box(p,m.stone,0,-plinthH*.5+.10,0,w+.30,plinthH,d+.27);
 // Background roofs, gables and wings are individually varied, not uniform
 // three-storey boxes with identical rows of lit rectangular windows.
 if(setback>=8.5){
  const type=Math.floor(rr(0,4)),chosen=pick(m.wall),mainW=w*(type===1?.72:.88),mainD=d*(type===2?.76:.88);
  box(p,chosen,0,h*.5+.14,0,mainW,h,mainD);
  for(let f=0;f<stories;f++){const fy=.22+storyH*f,rows=f===0?Math.max(1,Math.floor(mainW/2.25)):2+type%2;
   if(f>0&&type!==3)box(p,m.dark,0,fy+.04,mainD*.5+.05,mainW,.10,.13);
   for(let j=0;j<rows;j++){const x=((j+.5)/rows-.5)*mainW*.90,ww=rr(.47,.80);
    windowPanel(p,x,fy+storyH*.48,mainD*.5+.045,ww,storyH*(f===0?.44:.51),false);}
  }
  if(type===1||type===2){const wing=new THREE.Group();wing.position.set((type===1?-1:1)*mainW*.52,.02,mainD*.05);p.add(wing);box(wing,chosen,0,1.15,0,w*.36,2.30,d*.65);roof(wing,w*.39,d*.67,2.39,.54,m.roof[0],{width:w*.36,depth:d*.65,top:2.30,material:chosen});}
  roof(p,mainW,mainD,h+.17,rr(.65,1.12),pick(m.roof),{width:mainW,depth:mainD,top:h+.14,material:chosen});
  if(type===3){const g=new THREE.Group();g.position.x=mainW*.43;p.add(g);box(g,chosen,0,h*.54,0,.23,h*1.07,mainD+.36);box(g,m.dark,0,h*1.09,0,.36,.14,mainD+.65);}
  batch(p);return;
 }
 if(setback===0&&base>1){
  const landingOff=front-.65-.39,foot=landingOff>0?terrainY(s,side,landingOff):0;
  const lowest=base+(-.26-.07)*1.13;
  // These short decorative house-front steps have no footing when the
  // house sits above the water or its terrace. Retain grounded entrances.
  if(landingOff>0&&lowest<=foot+.19){for(let j=0;j<4;j++)box(p,m.stone,0,-.26+j*.10,d/2+.65-j*.15,w*.55,.14,.78);}
 }
 const chosen=pick(m.wall),houseWall=brickHouse?m.brick:chosen;box(p,houseWall,0,h/2+.17,0,w,h,d);
 // dark timber columns and structural belt
 for(const x of [-w/2+.12,0,w/2-.12]){
  box(p,m.dark,x,h/2+.22,z+.06,.20,h,.19);box(p,m.dark,x,h/2+.22,-z-.04,.18,h,.16);
 }
 for(let k=0;k<=stories;k++)box(p,m.dark,0,.30+storyH*k,z+.08,w+.15,.15,.20);
 const n=Math.max(2,Math.round(w/1.55)),step=(w-.55)/n;
 for(let j=0;j<n;j++){
   let x=-w/2+.3+step*(j+.5);const wide=Math.min(.90,step*.65);
   for(let floor=0;floor<stories;floor++)windowPanel(p,x,.30+storyH*(floor+.49),z+.08,wide,storyH*(floor===0?.48:.54),rnd()>.53);
 }
 if(style===1||stories>=2 && rnd()>.22){
   settlementStats.galleries++;
   const y=stories>=2?storyH+.17:.28,z2=z+1.05;
   box(p,m.board,0,y,z+.56,w+.2,.14,1.23);
   for(const x of [-w*.44,0,w*.44]){const foot=-base/1.13-.19;box(p,m.beam,x,(y+foot)*.5,z+.86,.16,y-foot+.08,.18);box(p,m.stone,x,foot+.10,z+.86,.36,.35,.38);}
   if(style===1&&stories>=2){box(p,m.warm,0,y+1.28,z+.02,w+.06,2.36,.10);
    for(let j=0;j<n;j++)windowPanel(p,-w/2+.3+step*(j+.5),y+1.24,z+.15,Math.min(1.1,step*.75),1.45,true);}

   for(let j=0;j<=Math.ceil(w/.52);j++){const x=-w/2+j*w/Math.ceil(w/.52);
    box(p,brickHouse?m.warm:m.dark,x,y+.48,z2,.075,.82,.075);if(j%5===0&&stories>=2)box(p,m.beam,x,y-.28,z+.70,.13,.85,.13,-.40);
    if(brickHouse&&j<Math.ceil(w/.52)){
      const step=w/Math.ceil(w/.52);rod(p,m.warm,v3(x+.045,y+.28,z2),v3(x+step-.045,y+.70,z2),.023);rod(p,m.warm,v3(x+.045,y+.70,z2),v3(x+step-.045,y+.28,z2),.023);}

   }
   box(p,m.dark,0,y+.87,z2,w+.20,.105,.11);box(p,m.dark,0,y+.21,z2,w+.10,.09,.10);
   const gallery=new THREE.Group();gallery.position.z=z+.57;p.add(gallery);const galleryRoofAt=roof(gallery,w+.15,1.10,y+2.13,.30,pick(m.roof));box(p,m.dark,0,y+2.04,z+.025,w+.13,.26,.22);
   for(const x of [-w*.44,0,w*.44]){
    const bottom=y+.07,top=galleryRoofAt(x,z2-gallery.position.z)+.014;
    box(p,brickHouse?m.warm:m.dark,x,(bottom+top)*.5,z2,.125,top-bottom,.135);
    rod(p,m.beam,v3(x,y+1.66,z+.08),v3(x,y+2.11,z+.72),.07);box(p,m.dark,x,y+1.99,z+.55,.15,.20,1.20);
   }
   box(p,m.dark,0,y+2.05,z2,w+.11,.15,.15);
 }
 // side windows and gable (triangular wall) visible obliquely
 for(const xx of [-w/2,w/2]){
  pick(m.wall); // retain the original deterministic layout sequence
  for(let j=1;j<=stories;j++){
   const ww=box(p,m.dark,xx*1.008,1.48+storyH*(j-1),-.27,.095,1.33,1.18);
   box(p,m.windowDim,xx*1.009,1.48+storyH*(j-1),-.27,.102,1.15,.94);
   for(const k of [-1,0,1])box(p,m.dark,xx*1.012,1.48+storyH*(j-1),-.27+k*.31,.11,1.24,.05);
  }
 }
 roof(p,w,d,h+.18,style===2?1.65:rr(.85,1.45),pick(m.roof),{width:w,depth:d,top:h+.17,material:houseWall});
 if(stories===3&&w>6.7){const upper=new THREE.Group();upper.position.set(rr(-.3,.3),h-0.10,-.48);p.add(upper);const wall=pick(m.wall);box(upper,wall,0,.78,0,w*.66,1.55,d*.72);for(let j=-1;j<=1;j++)windowPanel(upper,j*w*.18,.88,d*.36,.65,1.08,true);roof(upper,w*.70,d*.72,1.65,1.15,pick(m.roof),{width:w*.66,depth:d*.72,top:1.555,material:wall});}
 if(style===3){
  const porch=new THREE.Group();porch.position.z=z+.72;p.add(porch);
  const porchRoofAt=roof(porch,w+.1,1.25,2.58,.58,pick(m.roof));box(p,m.board,0,.25,z+.67,w+.15,.2,1.4);
  for(let j=0;j<3;j++){const x=-w/2+.65+j*(w-1.3)/2,postTop=porchRoofAt(x,.18)+.014;rod(p,m.beam,v3(x,.3,z+.9),v3(x,postTop,z+.9),.095);}
  box(p,m.beam,0,2.61,z+.9,w-1.05,.16,.19);
 }
 if(style===4){const sideWall=new THREE.Group();sideWall.position.set(w*.44,.75,0);p.add(sideWall);box(sideWall,pick(m.wall),0,h*.5,0,.35,h*.96,d+1);box(sideWall,m.dark,0,h*.98,0,.55,.20,d+1.14);}
 for(const x of [-w*.37,w*.37]){
  if(rnd()>.27){const lp=stories>=2?storyH+1.2:2.26;rod(p,m.dark,v3(x,lp+.55,z+.08),v3(x,lp+.55,z+.84),.054);lantern(p,x,lp,z+.72,rr(.80,1.1),false,brickHouse);if(brickHouse&&stories>=2){lantern(p,x,lp-.78,z+.72,.91,false,true);lantern(p,x,lp-1.52,z+.72,.86,false,true);}}
 }
 batch(p);
}
const windClock={value:0},windGust={value:0};
function treeWind(material,key,flutter=0){
 material.userData.windTree=true;
 material.onBeforeCompile=shader=>{
  shader.uniforms.windClock=windClock;shader.uniforms.windGust=windGust;
  shader.vertexShader='uniform float windClock,windGust; attribute float windWeight;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float gust=windGust,flex=windWeight;
   float wave=sin(windClock*1.13+position.z*.24+position.y*.65);
   transformed.x+=flex*wave*(.042+.24*gust);
   transformed.z+=flex*cos(windClock*.83+position.x*.44+position.y*.23)*(.027+.13*gust);
   transformed.x+=flex*sin(windClock*3.8+position.x*2.+position.z*2.3)*${flutter.toFixed(4)}*(.6+gust);
  `);
 };material.customProgramCacheKey=()=>key;
}
treeWind(m.trunk,'tree-trunk-wind38',0);
const foliageAtlas=await loader.loadAsync('./art/foliage.webp');
function leafTexture(i,j){
 const c=document.createElement('canvas');c.width=c.height=512;const w=foliageAtlas.image.width/2,h=foliageAtlas.image.height/2;c.getContext('2d').drawImage(foliageAtlas.image,i*w,j*h,w,h,0,0,512,512);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
const foliageM=[leafTexture(0,0),leafTexture(1,0),leafTexture(0,1),leafTexture(1,1)].map((map,i)=>{
 const material=mat('#ffffff',map,{alphaTest:.32,side:THREE.DoubleSide,roughness:.98});
 treeWind(material,'tree-foliage-wind38-'+i,.024);return material;
});
// Separate Golden ginkgo foliage: actual fan silhouettes with cleft, radiating
// veins, autumn colour variation, irregular cluster outlines and density.
function ginkgoTexture(){
 const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');let seed=625738;
 const r=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 const palette=['#e4b72a','#f5c633','#ffe566','#fadc4d','#e9b832','#cda329','#ffcf43','#dcb647','#efc434'];
 // Several loose masses rather than a solid square.
 const clusters=Array.from({length:13},()=>({x:80+r()*352,y:72+r()*368,rx:30+r()*80,ry:24+r()*66}));
 for(let i=0;i<450;i++){
  const k=clusters[i%clusters.length],a=r()*TAU,dist=Math.sqrt(r()),x=k.x+Math.cos(a)*dist*k.rx,y=k.y+Math.sin(a)*dist*k.ry;
  const sz=7+r()*12,rot=r()*TAU;ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(sz,sz);
  ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-.25,-.23,-.90,-.54,-.88,-.82);
  ctx.bezierCurveTo(-.66,-1.15,-.28,-1.22,-.10,-1.05);ctx.lineTo(0,-.87);ctx.lineTo(.09,-1.06);
  ctx.bezierCurveTo(.34,-1.23,.72,-1.12,.89,-.83);ctx.bezierCurveTo(.84,-.52,.25,-.23,0,0);
  ctx.fillStyle=palette[Math.floor(r()*palette.length)];ctx.fill();
  ctx.strokeStyle='rgba(108,87,34,.32)';ctx.lineWidth=.040;for(let j=-3;j<=3;j++){ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(j*.09,-.52,j*.23,-.95);ctx.stroke();}
  ctx.strokeStyle='#8c7636';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(.04,.40);ctx.stroke();ctx.restore();
 }
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return tex;
}
const ginkgoMat=mat('#ffffff',ginkgoTexture(),{alphaTest:.32,side:THREE.DoubleSide,roughness:.96});treeWind(ginkgoMat,'ginkgo-foliage-wind51',.022);const ginkgoWind=ginkgoMat.onBeforeCompile;ginkgoMat.onBeforeCompile=sh=>{ginkgoWind.call(ginkgoMat,sh);sh.fragmentShader=sh.fragmentShader.replace('#include <fog_fragment>',THREE.ShaderChunk.fog_fragment.replace('fogColor, fogFactor','fogColor, fogFactor * .86'));};ginkgoMat.emissive.set('#ae821b');ginkgoMat.emissiveIntensity=.10;foliageM.push(ginkgoMat);
// Flowering chinaberry (苦楝): airy sprays of compound green leaves
// interleaved with numerous five-petalled pale lilac flower panicles.
// The translucent silhouette is deliberately not a solid pink blossom mass.
function chinaberryTexture(){
 const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');
 let seed=479163;const r=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 // In full bloom: lavender occupies about 70% and green foliage 30%,
 // with smaller green pinnate leaf pockets lying beneath each panicle.
 const greens=['#315d38','#43783e','#4c8646','#5c914b','#78a35b','#8aaa5d','#386943'],petals=['#d8c2ed','#c5a7df','#bb9bd6','#e9dff6','#a787c9','#d6c5ed'];
 const clusters=Array.from({length:15},()=>({x:70+r()*370,y:70+r()*370,rx:23+r()*58,ry:25+r()*57}));
 function leaflet(yy,w,sign,k){ctx.fillStyle=greens[Math.floor(r()*greens.length)];ctx.beginPath();ctx.moveTo(0,yy);ctx.bezierCurveTo(sign*w*.76,yy-w*.08,sign*w*1.21,yy-w*.73,sign*w*1.57,yy-w*1.37);ctx.quadraticCurveTo(sign*w*1.53,yy-w*.10,sign*w*.50,yy+w*.13);ctx.quadraticCurveTo(sign*w*.23,yy+w*.06,0,yy);ctx.fill();ctx.strokeStyle='rgba(189,206,129,.32)';ctx.lineWidth=.45;ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(sign*w*1.10,yy-w*.92);ctx.stroke();}
 for(let i=0;i<200;i++){
  const q=clusters[i%clusters.length],a=r()*TAU,d=Math.sqrt(r()),x=q.x+Math.cos(a)*q.rx*d,y=q.y+.47*q.ry+Math.sin(a)*q.ry*.45*d,ang=r()*TAU,len=15+r()*23;
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.strokeStyle='#6f8450';ctx.lineWidth=.85;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-len);ctx.stroke();
  for(let k=0;k<4;k++){const yy=-len*(.18+k*.19),w=(3.8+r()*2.7)*(1-k*.105);for(const sign of [-1,1])leaflet(yy,w,sign,k);}
  ctx.fillStyle=greens[Math.floor(r()*greens.length)];ctx.beginPath();ctx.moveTo(0,-len+7);ctx.quadraticCurveTo(-4,-len+4,0,-len-7);ctx.quadraticCurveTo(4,-len+4,0,-len+7);ctx.fill();ctx.restore();
 }
 // Abundant individual panicles in every cluster; position higher than
 // the leaves, but scatter across the upper crown rather than a flat sheet.
 for(let i=0;i<190;i++){
  const q=clusters[i%clusters.length],a=r()*TAU,d=Math.sqrt(r()),cx=q.x+Math.cos(a)*q.rx*.98*d,cy=q.y-q.ry*.30+Math.sin(a)*q.ry*.78*d,rot=(r()-.5)*1.45;
  ctx.save();ctx.translate(cx,cy);ctx.rotate(rot);const count=6+Math.floor(r()*5);
  ctx.strokeStyle='rgba(121,117,95,.80)';ctx.lineWidth=.52;ctx.beginPath();ctx.moveTo(0,8);ctx.lineTo(0,-16);ctx.stroke();
  for(let n=0;n<count;n++){
   const h=-3-n*2.5,x=(n%2?1:-1)*(4+r()*8)*(1-n/count*.55),sz=2.8+r()*3.7;
   ctx.beginPath();ctx.moveTo(0,h+4);ctx.lineTo(x,h);ctx.stroke();
   ctx.save();ctx.translate(x,h);ctx.rotate(r()*TAU);ctx.scale(sz,sz);
   ctx.fillStyle=petals[Math.floor(r()*petals.length)];
   for(let j=0;j<5;j++){ctx.save();ctx.rotate(j*TAU/5);ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-.27,-.30,-.42,-.91,-.11,-1.12);ctx.bezierCurveTo(.17,-1.18,.37,-.83,.25,-.47);ctx.quadraticCurveTo(.12,-.14,0,0);ctx.fill();ctx.restore();}
   ctx.fillStyle='#8963aa';ctx.beginPath();ctx.arc(0,0,.21,0,TAU);ctx.fill();ctx.fillStyle='#e6d58b';ctx.beginPath();ctx.arc(0,0,.058,0,TAU);ctx.fill();ctx.restore();
  }ctx.restore();
 }
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return tex;
}
const chinaberryMat=mat('#ffffff',chinaberryTexture(),{alphaTest:.29,side:THREE.DoubleSide,roughness:.96,emissive:'#c0c6b2',emissiveIntensity:.035});
treeWind(chinaberryMat,'chinaberry-peak-bloom9915',.018);
// Maple clusters show pointed palmate leaf shapes and a mixed seasonal
// palette within each crown: cinnabar, copper, amber and a few yellow leaves.
function redMapleTexture(){
 const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');let seed=194410;
 const r=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 const colors=['#d13b29','#e34b2c','#c32e29','#c63b29','#dd572e','#db6c32','#e48b35','#daa043','#e3bb58','#b64936'];
 const clusters=Array.from({length:14},()=>({x:76+r()*360,y:76+r()*360,rx:35+r()*65,ry:28+r()*66}));
 const leaf=[[0,0],[-.18,-.32],[-.72,-.30],[-.46,-.56],[-1.0,-.86],[-.62,-.80],[-.70,-1.2],[-.30,-.91],[-.18,-1.15],[0,-1.63],[.18,-1.16],[.30,-.91],[.70,-1.20],[.62,-.80],[1,-.86],[.46,-.56],[.72,-.30],[.18,-.32]];
 for(let i=0;i<590;i++){const q=clusters[i%clusters.length],a=r()*TAU,d=Math.sqrt(r()),x=q.x+Math.cos(a)*q.rx*d,y=q.y+Math.sin(a)*q.ry*d,sz=5+r()*8.7;
  ctx.save();ctx.translate(x,y);ctx.rotate(r()*TAU);ctx.scale(sz,sz);ctx.beginPath();leaf.forEach(([x,y],k)=>k?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=colors[Math.floor(r()*colors.length)];ctx.fill();ctx.strokeStyle='rgba(92,57,33,.37)';ctx.lineWidth=.045;for(const [x,y] of [[0,-1.5],[-.75,-.82],[.75,-.82],[-.64,-.30],[.64,-.30]]){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(x,y);ctx.stroke();}ctx.restore();
 }
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return tex;
}
const redMapleMat=mat('#fff7e8',redMapleTexture(),{alphaTest:.27,side:THREE.DoubleSide,roughness:.94,emissive:'#ca412a',emissiveIntensity:.135});
treeWind(redMapleMat,'red-maple-layer997',.018);
const foliagePlane=new THREE.PlaneGeometry(1,1,4,4);
const emitters=[];
function tapered(p,material,pts,r0,r1){
 const curve=typeof pts?.getPoint==="function"?pts:new THREE.CatmullRomCurve3(pts),radial=r0>.06?7:5,segments=typeof pts?.getPoint==="function"?(pts.woodySegments??40):r0>.06?Math.max(8,(pts.length-1)*4):Math.max(4,(pts.length-1)*3),geo=new THREE.TubeGeometry(curve,segments,1,radial,false);
 const a=geo.attributes.position;for(let i=0;i<a.count;i++){const k=Math.floor(i/(radial+1)),t=k/(geo.parameters.tubularSegments);const c=curve.getPointAt(t);const v=v3(a.getX(i),a.getY(i),a.getZ(i)).sub(c).multiplyScalar(r0+(r1-r0)*t).add(c);a.setXYZ(i,v.x,v.y,v.z)}geo.computeVertexNormals();p.add(new THREE.Mesh(geo,material));
}
// Riverside crowns deliberately grow toward the open light above the canal.
// The wood remains rooted in the bank; higher branching keeps the boat and
// camera comfortably below the leafy canopy. Every leaf emitter references
// real branch-end locations, preserving their species and spatial origin.
function canopyReach(s,side,offset){return offset<3.25&&[36,112,202].every(b=>Math.abs(s-b)>5.5);}
function overhangEnd(s,side,offset,a,x,near){
 if(!near)return x;
 const h=treeHabit(s,side,offset),toward=Math.max(0,-side*Math.cos(a)),weight=Math.pow(toward,1.55);
 const depth=canopyDepth(s,side,half(s),h,a);
 const target=-side*(offset+depth);
 return x+(target-x)*weight*(.46+.45*h.branchBias);
}
function canopyPoint(p,s,tip,side){
 const ss=s-tip.z,off=p.position.x+tip.x-center(ss);
 return {s:ss,x:off,y:p.position.y+tip.y,waterward:side*off<half(ss)-.25};
}
function trunkAtHeight(curve,height){
 let lo=0,hi=1;for(let i=0;i<24;i++){const t=(lo+hi)*.5;if(curve.getPoint(t).y<height)lo=t;else hi=t;}return curve.getPoint((lo+hi)*.5);
}
function tree(s,side,offset,flower=false,sc=1,forcedKind=null,standalone=false,lotusFlowerForm=false){
 const p=new THREE.Group();p.userData.buildingLevel=3;p.userData.buildingSide=side;p.position.copy(loc(s,side*(half(s)+offset),landY(s,side,offset)+.03));
 const near=canopyReach(s,side,offset),habit=treeHabit(s,side,offset),form=TREE_FORMS[habit.form],h=rr(4.0,6.9)*sc*(near?1.26:1)*habit.height*form.height,lean=rr(.3,1.0)*sc*Math.cos(habit.direction)*(near?1.25:1)*form.lean;const normalKind=flower?2:rnd()<.72?0:3,kind=forcedKind??normalKind;
 rnd();const e={id:emitters.length,s,x:side*(half(s)+offset),y:p.position.y+h,kind,period:standalone?ROUTE_LENGTH:SECTOR,side,canopy:[],perches:[]};emitters.push(e);
 // The mature lotus-bank flowering trees have a low, crooked scaffold;
 // independent deterministic bends preserve the original scene random stream.
 const bendAngle=habit.direction+.65*treeNoise(s,side,906),bendSize=sc*(.44+.55*treeNoise(s,side,907)),bx=Math.cos(bendAngle)*bendSize,bz=Math.sin(bendAngle)*bendSize;
 const pts=lotusFlowerForm?[v3(0,0,0),v3(bx*.19,h*.14,bz*.19),v3(bx*.84,h*.36,bz*.83),v3(bx*.62+lean*.25,h*.61,bz*.43),v3(lean+bx*.92,h,bz*.68)]:[v3(0,0,0),v3(lean*.3,h*.33,.16*sc),v3(lean*.64,h*.68,-.18*sc),v3(lean,h,.05)],trunkCurve=new THREE.CatmullRomCurve3(pts),leaderEnd=pts[pts.length-1];tapered(p,m.trunk,pts,.22*sc,.032*sc);
 for(let k=1;k<form.leader;k++){const a=habit.direction+k*2.39996,root=trunkAtHeight(trunkCurve,h*.27),tip=root.clone().add(v3(Math.cos(a)*sc*.72,h*.60,Math.sin(a)*sc*.72));tapered(p,m.trunk,[root,root.clone().lerp(tip,.52),tip],.105*sc,.022*sc);}
 for(let i=0;i<form.branches;i++){
  const a=habit.direction+i*2.39996+rr(-.48,.48),waterward=near&&habit.age!=="young"&&-side*Math.cos(a)>.35,yy=h*rr(lotusFlowerForm?.23:.37,lotusFlowerForm?.70:.88),rad=rr(1.6,3.0)*sc*(kind===4?.84:1)*habit.width*form.width*branchSpread(habit,a,i,s,side)*(lotusFlowerForm?.79+.12*treeNoise(s,side,921+i):1);
  const start=trunkAtHeight(trunkCurve,waterward?Math.max(yy,4.55-p.position.y):yy),end=v3(overhangEnd(s,side,offset,a,lean*.82+Math.cos(a)*rad,near&&habit.age!=="young"),yy+rr(.6,1.65)*sc*(kind===4?1.25:1),Math.sin(a)*rad);
  if(lotusFlowerForm){const trunkHere=trunkAtHeight(trunkCurve,yy);end.x+=trunkHere.x-lean*.82;end.z+=trunkHere.z;end.y+=h*(.075+.085*treeNoise(s,side,941+i));}
  if(waterward&&side*(p.position.x+end.x-center(s-end.z))<half(s-end.z)-.2){end.y=Math.max(end.y,5.35+.85*treeNoise(s,side,i+50)-p.position.y);}
  const mid=start.clone().lerp(end,.49);mid.y+=.19;
  // Break the straight diagonal: limbs rise from the trunk, bow toward
  // lateral light, and fork at several points along their curved length.
  const curve=lotusFlowerForm?new THREE.CatmullRomCurve3([start,start.clone().lerp(end,.30).add(v3(-Math.sin(a)*rad*.12,h*.075,Math.cos(a)*rad*.12)),mid.clone().add(v3(-Math.sin(a)*rad*.095,h*.055,Math.cos(a)*rad*.095)),start.clone().lerp(end,.76).add(v3(Math.sin(a)*rad*.045,h*.032,-Math.cos(a)*rad*.045)),end]):null;
  if(curve)curve.woodySegments=16;
  const along=u=>curve?curve.getPoint(u):start.clone().lerp(end,u);
  tapered(p,m.trunk,curve||[start,mid,end],waterward?.118*sc:.09*sc,.018*sc);e.perches.push(canopyPoint(p,s,curve?along(.49):mid,side));
  // Maple crowns contain overlapping foliage masses on intermediate
  // branches, not isolated leaves attached to a few branch tips.
  if(kind===0||kind===3){
   for(let j=0;j<3;j++){
    const u=(lotusFlowerForm?.30:.43)+j*.20,root=along(u),angle=a+(j%2?1:-1)*(1.08+.39*Math.sin(i*2.4+j)),spread=(.54+.36*Math.sin(j*1.7+i*.8)**2)*sc;
    const tip=root.clone().add(v3(Math.cos(angle)*spread,.31+.32*Math.sin(i*.9+j*2.3)**2,Math.sin(angle)*spread));
    tapered(p,m.trunk,[root,root.clone().lerp(tip,.56),tip],.025*sc,.0045*sc);
    const width=(1.31+.33*Math.sin(s*.41+i*2.1+j)**2)*sc;
    for(let k=0;k<3;k++)mesh(foliagePlane,foliageM[kind],p,tip.x+.10*Math.sin(k*2.4),tip.y+.15*Math.cos(k*2.1),tip.z+.11*Math.cos(k*2.4),width,width*.87,1,.48*Math.sin(k*2.2+j),angle+k*PI*.60,.46*Math.cos(i+j+k));
    e.canopy.push(canopyPoint(p,s,tip,side));
   }
  }
  for(let j=0;j<4;j++){
   const tip=end.clone().add(v3(rr(-.9,.9)*sc,rr(-.3,.65)*sc,rr(-.9,.9)*sc));
   if(waterward){const at=s-tip.z,off=p.position.x+tip.x-center(at),limit=half(at)-canopyDepth(at,side,half(at),habit,i);if(side*off<limit)tip.x+=side*(limit-side*off);if(side*off<half(at)-.2)tip.y=Math.max(tip.y,5.65-p.position.y);}
   tapered(p,m.trunk,[curve?along(.76):mid.clone().lerp(end,.60),end,tip],.032*sc,.006*sc);
   const w=rr(1.05,1.9)*sc;
   for(let k=0;k<2;k++)mesh(foliagePlane,foliageM[kind],p,tip.x,tip.y,tip.z,w,w*.94,1,rr(-.7,.75),a+k*PI/2+rr(-.4,.4),rr(-.8,.8));
   e.canopy.push(canopyPoint(p,s,tip,side));
  }
 }
 // A living leader must end within a crown, not project above it as
 // an exposed vertical spike. Five staggered terminal sprays keep
 // the upper silhouette airy yet leafy. Layout is deterministic.
 if(kind!==4){
  for(let i=0;i<5;i++){
   const a=habit.direction+i*2.399963,rad=(i===0?.18:.65+.30*treeNoise(s,side,601+i))*sc,root=trunkAtHeight(trunkCurve,h*(.76+.045*i)),tip=v3(leaderEnd.x+Math.cos(a)*rad,h+(.10+.22*Math.sin(i*2.1))*sc,Math.sin(a)*rad+leaderEnd.z);
   tapered(p,m.trunk,[root,root.clone().lerp(tip,.62).add(v3(.09*Math.cos(a),.10,.08*Math.sin(a))),tip],.035*sc,.0045*sc);
   const width=(i===0?1.45:1.18+.25*treeNoise(s,side,711+i))*sc;
   for(let k=0;k<3;k++)mesh(foliagePlane,foliageM[kind],p,tip.x+.09*Math.sin(k*2.4),tip.y+.18*sc,tip.z+.12*Math.cos(k*2.4),width,width*.84,1,.45*Math.sin(k*2.2+i),a+k*PI*.55,.32*Math.cos(k+i));
   e.canopy.push(canopyPoint(p,s,tip,side));
  }
 }
 if(standalone)return p;batch(p)
}
const willowLeafMaterial=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.89,side:THREE.DoubleSide});
const willowTwigMaterial=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.98,side:THREE.DoubleSide});
// Willow wood is rigid; only the pendant shoots deform. The flex and
// phase attributes come from each shoot's own arclength, not tree height.
const willowWood=m.trunk.clone();delete willowWood.userData.windTree;willowWood.onBeforeCompile=()=>{};willowWood.customProgramCacheKey=()=> 'willow-rigid-wood56';
// Long, gravity-shaped willow sprays sway gently with the breeze only.
 // No boat or crew collision field: the hanging lengths are authored to
 // clear the canal, without opening an artificial V as the boat approaches.
function willowWind(material,key){
 material.userData.windTree=true;
 material.onBeforeCompile=sh=>{
  sh.uniforms.windClock=windClock;sh.uniforms.windGust=windGust;
  sh.vertexShader='uniform float windClock,windGust; attribute float windWeight,windPhase;\n'+sh.vertexShader;
  sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float flex=windWeight,gust=windGust,phase=windPhase;
   transformed.x+=flex*sin(windClock*1.07+phase)*(.042+.177*gust);
   transformed.z+=flex*cos(windClock*.88+phase*.71)*(.023+.096*gust);
   transformed.y+=flex*sin(windClock*1.19+phase)*(.007+.024*gust);
  `);
 };material.customProgramCacheKey=()=>key;
}
willowWind(willowTwigMaterial,'willow-natural-twig9911');willowWind(willowLeafMaterial,'willow-natural-leaf9911');
function willowTipOverwater(p,s,tip){const at=s-tip.z;return Math.abs(p.position.x+tip.x-center(at))<half(at)+1.40;}
function willowHangLimit(p,s,tip){
 const at=s-tip.z,relative=p.position.x+tip.x-center(at),outside=Math.abs(relative)-half(at);
 const ground=outside>0?landY(at,relative<0?-1:1,outside):.06;
 // Vary the hanging length of the whole strand rather than clipping
 // vertices at a straight plane. Tip clearance allows for the final
 // downward leaf blade and small gust; banks retain full-length curtains.
 const riverFloor=1.73+.47*(.5+.5*Math.sin(at*1.21+tip.x*.71+tip.y*.39));
 const bankBlend=clamp((outside-1.40)/.70,0,1);
 const floor=outside>0?Math.max(ground+.10,riverFloor*(1-bankBlend)):riverFloor;
 return Math.max(.20,tip.y+p.position.y-floor);
}
function willow(s,side,offset,standalone=false,baseYOverride=null){
 const p=new THREE.Group();p.userData.buildingLevel=4;p.userData.buildingSide=side;p.position.copy(loc(s,side*(half(s)+offset),(baseYOverride??landY(s,side,offset))+.02));
 const near=canopyReach(s,side,offset),habit=treeHabit(s,side,offset),shape=TREE_FORMS[habit.form],h=(near?rr(5.7,7.9):rr(4.9,7.0))*habit.height*shape.height,maturity=clamp((h-3.9)/4.3,0,1),leanAngle=habit.form===2||habit.form===6?(side>0?PI:0)+rr(-.42,.42):habit.direction,lean=h*(.06+.27*shape.lean),lx=Math.cos(leanAngle)*lean,lz=Math.sin(leanAngle)*lean;
 const trunkPts=[v3(0,0,0),v3(lx*.42,h*.21,lz*.35),v3(lx*.81,h*.42,lz*.71),v3(lx,h*.64,lz),v3(lx*.92,h*.83,lz*.92)],trunkCurve=new THREE.CatmullRomCurve3(trunkPts),radius=.19+.18*maturity;tapered(p,willowWood,trunkCurve,radius,.025);
 for(let j=0;j<4;j++){const angle=leanAngle+j*TAU/4+rr(-.25,.25),r=radius*rr(2.3,3.2);tapered(p,willowWood,[v3(Math.cos(angle)*radius*.7,.20,Math.sin(angle)*radius*.7),v3(Math.cos(angle)*r*.57,.07,Math.sin(angle)*r*.57),v3(Math.cos(angle)*r,-.07,Math.sin(angle)*r)],radius*.31,.012);}
 const allowedHang=tip=>willowHangLimit(p,s,tip);
 const tips=[],e={id:emitters.length,s,x:side*(half(s)+offset),y:p.position.y+h*.72,kind:1,side,period:standalone?ROUTE_LENGTH:SECTOR,canopy:[],perches:[]};
 function tipAt(end,tangent,angle,len,compact=false,midBranch=false){
  const cap=allowedHang(end),maxLength=midBranch?Math.min(cap,Math.max(len,cap*.54)):compact?Math.min(cap,Math.max(len,cap*.75)):cap;tips.push({end,angle,tangent,compact,midBranch,maxLength,openWater:willowTipOverwater(p,s,end)});e.canopy.push(canopyPoint(p,s,end.clone().add(v3(0,-Math.min(.4,maxLength*.22),0)),side));
 }
 const N=shape.leader+4+(habit.form===5?1:0);
 for(let j=0;j<N;j++){
  const hero=j===0&&(habit.form===2||habit.form===6||habit.form===1),a=hero?leanAngle:habit.direction+j*2.39996+rr(-.42,.42),waterward=near&&-side*Math.cos(a)>.32,breadth=shape.width*habit.width,frac=hero?rr(.34,.46):j===1?rr(.42,.56):rr(.45,.77),root=trunkAtHeight(trunkCurve,h*frac);
  const span=h*(hero?rr(.49,.68):rr(.23,.44))*breadth*.85,up=hero?h*rr(.03,.14):h*rr(.19,.43),end=root.clone().add(v3(Math.cos(a)*span,up,Math.sin(a)*span));
  if(waterward){const at=s-end.z,cap=half(at)-Math.min(canopyDepth(at,side,half(at),habit,j),h*.43),local=side*(p.position.x+end.x-center(at));if(local<cap)end.x+=side*(cap-local);if(end.y+p.position.y<4.8){const limit=half(at)-.38;if(local<limit)end.x+=side*Math.max(0,limit-side*(p.position.x+end.x-center(at)));}}
  const mid=root.clone().lerp(end,.34).add(v3(.10*Math.sin(j),h*(hero?.045:.12),.11*Math.cos(j))),late=root.clone().lerp(end,.76).add(v3(.07*Math.cos(j),h*.035,.10*Math.sin(j))),main=new THREE.CatmullRomCurve3([root,mid,late,end]);
  tapered(p,willowWood,main,radius*(hero?.67:.34)*rr(.78,1.11),.012);e.perches.push(canopyPoint(p,s,main.getPoint(.63),side));
  for(let k=0;k<4;k++){
   const u=.34+k*.18+rr(-.045,.045),base=main.getPoint(Math.min(.93,u)),angle=a+(k%2?1:-1)*rr(.48,1.35),rad=h*rr(.095,.20)*breadth,crest=base.clone().add(v3(Math.cos(angle)*rad*.6,h*rr(.08,.15),Math.sin(angle)*rad*.6)),tip=base.clone().add(v3(Math.cos(angle)*rad,h*rr(.06,.17),Math.sin(angle)*rad)),fork=new THREE.CatmullRomCurve3([base,crest,tip]);tapered(p,willowWood,fork,radius*.12,.003);
   tipAt(tip,fork.getTangent(1),angle,h*rr(.40,.71),k%2===1,false);
   tipAt(crest,fork.getTangent(.5),angle+rr(-.7,.7),h*rr(.24,.43),true,true);
   const upper=crest.clone().add(v3(Math.cos(angle+1.2)*rad*.46,h*.08,Math.sin(angle+1.2)*rad*.46));tapered(p,willowWood,[crest,crest.clone().lerp(upper,.55),upper],radius*.045,.002);tipAt(upper,upper.clone().sub(crest).normalize(),angle+1.2,h*.27,true,true);
  }
  tipAt(end,main.getTangent(1),a,h*rr(.42,.74),false,false);
 }
 // Crown leader and fresh upper sprays are slender and leafy, not bare poles.
 for(let j=0;j<shape.leader+3;j++){const a=habit.direction+j*2.39996,root=trunkAtHeight(trunkCurve,h*rr(.62,.79)),rad=h*rr(.11,.23)*shape.width,tip=root.clone().add(v3(Math.cos(a)*rad,h*rr(.18,.30),Math.sin(a)*rad)),q=root.clone().lerp(tip,.55).add(v3(0,h*.07,0));tapered(p,willowWood,[root,q,tip],radius*.14,.003);tipAt(tip,tip.clone().sub(q).normalize(),a,h*rr(.25,.48),true,false);tipAt(q,q.clone().sub(root).normalize(),a+.5,h*.22,true,true);}
 emitters.push(e);
 const canopy=makeWillowHangings(tips,Math.floor(s*947+side*33+17891));
 p.add(new THREE.Mesh(canopy.foliage,willowLeafMaterial),new THREE.Mesh(canopy.twigs,willowTwigMaterial));
 architectureStats.willowLeafBlades=(architectureStats.willowLeafBlades||0)+canopy.leaves;architectureStats.willowTwigs=(architectureStats.willowTwigs||0)+canopy.branches;architectureStats.midBranchWillowShoots=(architectureStats.midBranchWillowShoots||0)+tips.filter(t=>t.midBranch).length;
 if(standalone)return p;batch(p);
}
// An individually sculpted willow beside the old-town landing, based on
// the supplied photograph mirrored horizontally. Its root is on the right
// bank, the heavy trunk leans riverward and a single long limb carries
// drooping fine sprays. No billboard or copied silhouette texture.
function mirroredReferenceWillow(ss,off,side=1,variant=0,groundOverride=null){
 const p=new THREE.Group(),baseY=(groundOverride??landY(ss,side,off))+.025;p.position.copy(loc(ss,side*(half(ss)+off),baseY));
 const landmark=variant===5,gateway=variant===6||variant===7;
 const widthScale=Math.min(1.24,Math.max(.88,(half(ss)+off)/6.2))*(landmark?1.22:gateway?(variant===6?1.19:1.06):variant?[.81,1.05,.94,1.14][(variant-1)%4]:1),heightScale=landmark?1.68:gateway?(variant===6?1.43:1.30):1.14*(variant?[1.03,.83,.94,1.15][(variant-1)%4]:1);
 const kink=variant?.14*Math.sin(variant*2.1):0;
 const point=([x,y,z])=>v3(x*side*widthScale,y*heightScale,z*(variant?(.87+.27*Math.sin(variant*1.3)**2):1)+x*kink);
 const rootLine=[[0,0,0],[-.30,.62,.07],[-.74,1.43,.04],[-1.36,2.35,-.05],[-2.04,3.18,.02],[-2.53,3.85,.03],[-2.73,4.43,.05]];
 const trunk=new THREE.CatmullRomCurve3(rootLine.map(point));tapered(p,willowWood,trunk,landmark?.72:.49,landmark?.19:.14);
 for(const [i,a] of [0,.99,2.15,3.50,4.61,5.45].entries()){const r=.84+.27*Math.sin(i*1.6)**2;tapered(p,willowWood,[v3(Math.cos(a)*.29,.32,Math.sin(a)*.29),v3(Math.cos(a)*r*.57,.11,Math.sin(a)*r*.57),v3(Math.cos(a)*r,-.055,Math.sin(a)*r)],.17,.019);}
 const tips=[],e={id:emitters.length,s:ss,x:side*(half(ss)+off),y:baseY+7.1*heightScale/1.14,kind:1,side,period:ROUTE_LENGTH,canopy:[],perches:[]};
 const tipAt=(end,dir,angle,length,compact=false,midBranch=false)=>{
  const cap=willowHangLimit(p,ss,end),maxLength=midBranch?Math.min(cap,Math.max(length,cap*.54)):compact?Math.min(cap,Math.max(length,cap*.75)):cap;
  tips.push({end,tangent:dir,angle,compact,midBranch,maxLength,openWater:willowTipOverwater(p,ss,end)});e.canopy.push(canopyPoint(p,ss,end.clone().add(v3(0,-Math.min(.45,maxLength*.30),0)),side));
 };
 const limbs=[
  {from:.72,pts:[[-2.75,3.61,.02],[-3.65,3.84,.12],[-4.57,3.71,.19],[-5.15,3.92,.12],[-5.72,3.54,.09],[-6.26,3.29,.18]],r:.20,hero:true},
  {from:.65,pts:[[-1.78,4.17,-.13],[-1.34,5.12,-.20],[-.78,6.18,-.17],[-.50,7.02,-.24]],r:.17},
  {from:.95,pts:[[-2.90,4.82,.15],[-3.08,5.98,.22],[-2.70,7.38,.12],[-2.66,8.18,.24]],r:.135},
  {from:.97,pts:[[-3.25,5.02,-.13],[-3.94,5.83,-.32],[-4.39,6.72,-.48],[-4.60,7.48,-.44]],r:.115},
  {from:.74,pts:[[-2.67,4.37,1.07],[-2.45,5.72,1.89],[-2.30,6.31,2.31]],r:.116},
  {from:.91,pts:[[-3.36,4.82,-.81],[-3.95,5.75,-1.75],[-4.56,6.42,-2.16]],r:.109},
  {from:.86,pts:[[-2.31,4.77,-.84],[-1.75,6.02,-1.72],[-1.20,6.62,-2.04]],r:.092}
 ];
 for(let j=0;j<limbs.length;j++){
  const l=limbs[j],root=trunk.getPoint(l.from),curve=new THREE.CatmullRomCurve3([root,...l.pts.map(point)]);tapered(p,willowWood,curve,l.r*(landmark?1.35:1),.009);e.perches.push(canopyPoint(p,ss,curve.getPoint(.65),side));
  for(let k=0;k<5;k++){
   const u=.30+k*.16,base=curve.getPoint(u),dir=curve.getTangent(u),a=Math.atan2(dir.z,dir.x)+(k%2?1:-1)*(.50+.35*Math.sin(k*1.7+j)),rad=(l.hero?.42:.57)+.35*Math.sin(k*2.13+j*.78)**2;
   const crest=base.clone().add(v3(Math.cos(a)*rad*.50,.30+.18*Math.sin(j+k),Math.sin(a)*rad*.50)),tip=crest.clone().add(v3(Math.cos(a)*rad*.75,.16+.24*Math.cos(j*1.4+k),Math.sin(a)*rad*.75)),fork=new THREE.CatmullRomCurve3([base,crest,tip]);tapered(p,willowWood,fork,.022,.003);
   tipAt(tip,fork.getTangent(1),a,l.hero?3.8+1.0*Math.sin(k*1.9)**2:3.4+1.5*Math.sin(j*1.3+k)**2,k%3===1,false);
   tipAt(crest,fork.getTangent(.50),a+.7,2.7+.65*Math.sin(k+j)**2,true,true);
   const small=crest.clone().add(v3(Math.cos(a+1.45)*.42,.35,Math.sin(a+1.45)*.42));tapered(p,willowWood,[crest,crest.clone().lerp(small,.55),small],.009,.0018);tipAt(small,small.clone().sub(crest).normalize(),a+1.45,2.8,true,true);
  }
  const end=curve.getPoint(1),lastDir=curve.getTangent(1);tipAt(end,lastDir,Math.atan2(lastDir.z,lastDir.x),l.hero?4.9:4.5,false,false);
 }
 // Young fine sprays hide the thicker leader's upper fork, giving the
 // photographed irregular rounded crown without a flat crown plane.
 for(let j=0;j<6;j++){const a=j*2.39996,root=trunk.getPoint(.94),base=point([-2.76,6.15,.03]),tip=base.clone().add(v3(Math.cos(a)*1.09,.8+.35*Math.sin(j*2.1),Math.sin(a)*1.38));tapered(p,willowWood,[root,base,tip],.035,.003);tipAt(tip,tip.clone().sub(base).normalize(),a,3.4,true,false);}
 emitters.push(e);const canopy=makeWillowHangings(tips,variant?Math.floor(843810+ss*317+variant*71+side*17):843810);p.add(new THREE.Mesh(canopy.foliage,willowLeafMaterial),new THREE.Mesh(canopy.twigs,willowTwigMaterial));
 p.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 placeRingObject(p);scene.add(p);return {p,s:ss,off,leafBlades:canopy.leaves,twigs:canopy.branches};
}
const districts=REACHES.map(q=>q.name);
const docks=stopsPlan.map(q=>({...q}));
const dockAt=index=>{const physical=mod(index,docks.length),lap=Math.floor(index/docks.length);return {...docks[physical],s:docks[physical].s+lap*ROUTE_LENGTH,physical,index};};

loadStage='建立人物與古鎮';refreshStartup();await startupFrame();
const [womanModel,manModel,riggedHanfu,seatedHanfu,seatedTang,riggedTang,workerHanfu]=await sceneModelsReady;
const npcTang=riggedTang?cloneSkeleton(riggedTang):null,npcWorkerTang=riggedTang?cloneSkeleton(riggedTang):null;
if(npcTang)repairNpcMale(npcTang,linenMap,false,true);if(npcWorkerTang)repairNpcMale(npcWorkerTang,linenMap,true,true);
function fittedModel(source,parent,height,rotation=0){
 if(!source)return null;const q=source.clone(true);q.updateMatrixWorld(true);
 const b=new THREE.Box3().setFromObject(q),size=b.getSize(v3(0,0,0));const factor=height/Math.max(.001,size.y);
 const wrapper=new THREE.Group();parent.add(wrapper);wrapper.add(q);wrapper.userData.humanProbeHeight=height+.18;q.scale.multiplyScalar(factor);q.position.sub(b.getCenter(v3(0,0,0)).multiplyScalar(factor));q.position.y+=height/2;wrapper.rotation.y=rotation;return wrapper;
}
// Real woven fabric albedo and micro-relief are layered over the original
// scanned UV maps. Local coordinates keep the fibres attached during skinning.
function humanFabric(wrapper,seated=false,gender='man'){
 if(!wrapper)return;wrapper.userData.humanProbeHeight=seated?1.46:1.91;wrapper.traverse(o=>{if(!o.isMesh||!o.material?.isMeshStandardMaterial||o.userData.fabricLayer)return;
  o.userData.fabricLayer=true;if(!o.userData.npcOriginalGarment)o.geometry=clothDrape(o.geometry,gender,seated);o.castShadow=true;o.receiveShadow=true;
  const base=o.material,prior=base.onBeforeCompile,key=base.customProgramCacheKey(),mt=base.clone(),bakedAO=!!o.geometry.getAttribute('_self_ao');o.material=mt;mt.roughness=.91;mt.metalness=0;
  mt.onBeforeCompile=sh=>{prior.call(mt,sh);sh.uniforms.humanLinen={value:linenMap};
   sh.vertexShader='attribute float garmentMask,garmentAO,garmentFold;attribute vec3 garmentPos;varying vec3 vFabricPos,vFabricNorm;varying float vGarmentMask,vGarmentAO,vGarmentFold;\n'+sh.vertexShader;
   sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vFabricPos=garmentPos;vFabricNorm=normal;vGarmentMask=garmentMask;vGarmentAO=garmentAO;vGarmentFold=garmentFold;');
   sh.fragmentShader='uniform sampler2D humanLinen;varying vec3 vFabricPos,vFabricNorm;varying float vGarmentMask,vGarmentAO,vGarmentFold;\n'+sh.fragmentShader;
   sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec3 fn=abs(normalize(vFabricNorm));vec2 fuv=mix(vFabricPos.xy,vFabricPos.zy,smoothstep(.39,.83,fn.x));
    vec3 fiber=texture2D(humanLinen,fuv*3.3).rgb;float weave=dot(fiber,vec3(.2126,.7152,.0722));
    float fabricWeight=clamp(vGarmentMask,0.,1.);
    float stitch=sin(fuv.x*2300.)*sin(fuv.y*1900.);
    float pixel=1.-smoothstep(.1,.7,length(fwidth(fuv*vec2(360.,320.))));
    float materialGrain=.90+.26*weave+.06*stitch*pixel;
    float dye=.965+.035*sin(vFabricPos.y*39.+vFabricPos.x*23.);
    diffuseColor.rgb*=mix(1.,materialGrain*dye*vGarmentAO,fabricWeight);
   `);
   sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.86+.11*weave,fabricWeight);');
   if(bakedAO){sh.vertexShader='attribute float _self_ao;varying float vHumanAO;\n'+sh.vertexShader;sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vHumanAO=_self_ao;');sh.fragmentShader='varying float vHumanAO;\n'+sh.fragmentShader;sh.fragmentShader=sh.fragmentShader.replace('#include <aomap_fragment>','#include <aomap_fragment>\n float baked=clamp(vHumanAO,.46,1.);reflectedLight.indirectDiffuse*=mix(.63,1.,baked*vGarmentAO);reflectedLight.indirectSpecular*=baked*vGarmentAO;reflectedLight.directDiffuse*=mix(.86,1.,baked)*mix(.82,1.,vGarmentAO);reflectedLight.indirectDiffuse+=sqrt(max(diffuseColor.rgb,vec3(0.)))*vec3(.060,.076,.066)*(1.-smoothstep(.07,.28,length(reflectedLight.directDiffuse)));');}
   else sh.fragmentShader=sh.fragmentShader.replace('#include <aomap_fragment>','#include <aomap_fragment>\n reflectedLight.indirectDiffuse*=mix(.66,1.,vGarmentAO);reflectedLight.indirectSpecular*=vGarmentAO;reflectedLight.indirectDiffuse+=sqrt(max(diffuseColor.rgb,vec3(0.)))*vec3(.060,.076,.066)*(1.-smoothstep(.07,.28,length(reflectedLight.directDiffuse)));');
   sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 fp=-vViewPosition;vec3 fdx=dFdx(fp),fdy=dFdy(fp);vec3 r1=cross(fdy,normal),r2=cross(normal,fdx);float detf=dot(fdx,r1);
    float bump=(weave*.00042*pixel+vGarmentFold*.085+stitch*pixel*.000035)*fabricWeight;
    vec3 fg=sign(detf)*(dFdx(bump)*r1+dFdy(bump)*r2);if(abs(detf)>1e-8){vec3 slope=fg/abs(detf);slope*=min(1.,.16/max(length(slope),.00001));normal=normalize(normal-slope);}
   `);
  };mt.customProgramCacheKey=()=>key+'_cottonLinen_drape97_'+gender+'_'+(seated?1:0)+'_ao'+(bakedAO?1:0);
 });
}
// Full textured human models for every role; palette variations retain the original face, UVs and fabric detail.
function tintedModel(wrapper,palette=0,headBase=1.34){
 if(!wrapper||palette===0)return;
 const colors=[[1,1,1],[.53,.81,.85],[.86,.73,.57],[.72,.85,.66],[.82,.66,.71],[.63,.69,.86]];const tint=colors[palette%colors.length];
 wrapper.traverse(o=>{if(!o.isMesh)return;const base=o.material;const material=base.clone();material.onBeforeCompile=shader=>{
  shader.vertexShader='varying float clothMask;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n clothMask=(1.-smoothstep('+headBase.toFixed(2)+','+(headBase+.15).toFixed(2)+',position.y))*(1.-smoothstep(.46,.54,abs(position.x))*smoothstep(.86,1.05,position.y));');
  shader.fragmentShader='varying float clothMask;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3('+tint.map(v=>v.toFixed(3)).join(',')+'),clothMask*.92);');
 };material.customProgramCacheKey=()=> 'HanfuV4'+palette+'_'+headBase;o.material=material;});
}
function person(parent,colors={},seated=false,palette=0,gender='woman'){
 if(!seated&&gender==='man'&&riggedTang){const fitted=rigPerson(parent,palette+2,'man');fitted.root.rotation.y=PI;return fitted.root;}
 const source=seated?(gender==='man'?seatedTang:seatedHanfu):(gender==='man'?manModel:womanModel);
 const wrapper=fittedModel(source||womanModel,parent,seated?1.27:1.70,0)||new THREE.Group();
 if(!source&&womanModel===null)parent.add(wrapper);
 if(gender==='man')maleCloth(wrapper,palette+2);else tintedModel(wrapper,palette,seated?.93:.45);humanFabric(wrapper,seated,gender);return wrapper;
}
const fisherStats={strawHats:0,headWraps:0,sashes:0,capes:0,woodBoats:0,wupengBoats:0};
function maleCloth(wrapper,palette){
 const colors=[[.42,.61,1.06],[.28,.45,.75],[.60,.77,.73],[.48,.55,.42],[.86,.74,.53],[.63,.53,.43],[.79,.79,.72],[.53,.65,.87]];const tint=colors[palette%colors.length];
 wrapper.traverse(o=>{if(!o.isMesh)return;const mt=o.material.clone();
 if(o.userData.independentNpcPart){const kind=o.userData.independentNpcPart;if(kind!=='skin'){const colors=['#695a49','#42566c','#526b65','#62684d','#8a7353','#785e50','#827e70','#586c85'];mt.color.set(colors[palette%colors.length]);if(kind==='collar')mt.color.lerp(new THREE.Color('#b8ab8b'),.26);}o.material=mt;return;}
 mt.onBeforeCompile=sh=>{
  sh.vertexShader='varying vec3 fishermanPosition;\n'+sh.vertexShader;
  sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n fishermanPosition=position;');
  sh.fragmentShader='varying vec3 fishermanPosition;\n'+sh.fragmentShader;
  sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n float redness=(diffuseColor.r-diffuseColor.g)/max(.02,diffuseColor.r);float cloth=(1.-smoothstep(1.47,1.51,fishermanPosition.y));float redMask=smoothstep(.28,.57,redness)*cloth;float l=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));vec2 grainUV=fishermanPosition.xy*vec2(710.,760.);float grainFade=1.-smoothstep(.40,2.4,length(fwidth(grainUV)));float grain=.96+.04*sin(grainUV.x)*sin(grainUV.y)*grainFade;diffuseColor.rgb=mix(diffuseColor.rgb,(l*vec3('+tint.map(v=>v.toFixed(3)).join(',')+')+vec3(.035,.038,.030))*grain,redMask*.995);float trousers=(1.-smoothstep(.74,.86,fishermanPosition.y))*smoothstep(.07,.20,fishermanPosition.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.071,.067,.053)+diffuseColor.rgb*.45,trousers*.64);');
 };mt.customProgramCacheKey=()=> 'FisherV9'+palette;o.material=mt;});
}
// Traditional pointed Jiangnan bamboo rain hat: uninterrupted conical profile with
// a single bound rim, subtle radial split-bamboo ribs and hand-woven shading.
// Open curved shells have a naturally dark underside, independent of the
// cast shadow map: the inner half-space sees much less ambient sky.
function insideShell(material,key,inside=.48){
 const prior=material.onBeforeCompile,cache=material.customProgramCacheKey();
 material.onBeforeCompile=sh=>{prior.call(material,sh);sh.fragmentShader=sh.fragmentShader.replace('#include <aomap_fragment>','#include <aomap_fragment>\n float shellAO=gl_FrontFacing?'+inside.toFixed(2)+':.96;reflectedLight.indirectDiffuse*=shellAO;reflectedLight.indirectSpecular*=shellAO;reflectedLight.directDiffuse*=mix(.84,1.,shellAO);');};
 material.customProgramCacheKey=()=>cache+'_inner_'+key;return material;
}
const canopyMaterials=[insideShell(m.woven.clone(),'warm',.46),insideShell(m.blackWoven.clone(),'dark',.41)];
const douliCache=new Map();
function strawHat(src,palette){
 const group=new THREE.Group();group.position.set(0,1.633,-.018);group.userData.selfShadowHat=true;src.add(group);
 const style=palette===0?0:1+(palette%2);group.userData.selfShadowHatRadius=[.292,.313,.277][style];
 if(!douliCache.has(style)){
  const g=makeDouli(style),shade=['#c7b487','#bb9e73','#af956e'][style];
  const outer=new THREE.MeshStandardMaterial({color:shade,map:douliMap,normalMap:douliNormal,normalScale:new THREE.Vector2(.82,.82),roughnessMap:douliRough,roughness:.94,vertexColors:true,side:THREE.FrontSide});
  const inner=outer.clone();inner.color.multiplyScalar(.67);inner.side=THREE.FrontSide;
  const bound=new THREE.MeshStandardMaterial({color:'#826b41',roughness:.98,metalness:0,map:douliMap});
  const frameMat=new THREE.MeshStandardMaterial({color:'#857453',roughness:.96});
  const stitchMat=new THREE.MeshStandardMaterial({color:'#ae925e',roughness:.98});
  const frayMat=new THREE.MeshStandardMaterial({color:'#c4b38e',vertexColors:true,roughness:1,side:THREE.DoubleSide});douliCache.set(style,{g,outer,inner,bound,frameMat,stitchMat,frayMat});
 }
 const {g,outer,inner,bound,frameMat,stitchMat,frayMat}=douliCache.get(style);
 for(const [geom,mat] of [[g.top,outer],[g.bottom,inner],[g.brim,bound],[g.frame,frameMat],[g.stitches,stitchMat],[g.frays,frayMat]]){const o=new THREE.Mesh(geom,mat);o.castShadow=true;o.receiveShadow=true;group.add(o);}
 for(const sign of [-1,1]){const pts=[v3(sign*.116,.090,-.012),v3(sign*.090,-.063,.034),v3(sign*.050,-.187,.066)];group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),10,.0029,5,false),bound));}
 fisherStats.strawHats++;return group;
}
function fabricBand(src,x,y,z,rx,rz,h,material,folds=3,wave=.014){
 const g=new THREE.Group();src.add(g);g.position.set(x,y,z);const P=[],uv=[],idx=[],n=48;
 for(let j=0;j<=4;j++){for(let i=0;i<=n;i++){const a=i/n*TAU,q=j/4,d=1+.028*Math.sin(a*folds+q*5);P.push(rx*d*Math.cos(a),(q-.5)*h+wave*Math.sin(a*3+q*2),rz*d*Math.sin(a));uv.push(i/n*3,q);if(j<4&&i<n){const u=j*(n+1)+i,b=u+n+1;idx.push(u,b,u+1,b,b+1,u+1)}}}
 const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));bg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));bg.setIndex(idx);bg.computeVertexNormals();g.add(new THREE.Mesh(bg,material));return g;
}
function clothRibbon(parent,pts,width,material){
 const P=[],UV=[],I=[];for(let i=0;i<pts.length;i++){const p=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dir=b.clone().sub(a).normalize();const side=v3(-dir.y,dir.x,0).normalize().multiplyScalar(width*(i===pts.length-1?.82:1)/2);
  for(const f of [-1,1]){const q=p.clone().addScaledVector(side,f);P.push(q.x,q.y,q.z);UV.push((f+1)*.5,i/(pts.length-1));}if(i<pts.length-1){let j=i*2;I.push(j,j+1,j+2,j+1,j+3,j+2);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,material);parent.add(o);return o;
}
function dressFisher(src,bones,palette,gender){
 const cloth=m.workCloth[palette%4],sash=gender==='woman'?m.workCloth[(palette+2)%4]:palette===0?m.workCloth[0]:m.linen;
 const accessories=[];
 function bind(o,b){if(b){src.updateMatrixWorld(true);b.attach(o);}accessories.push(o);}
 // Keep precise source faces/hands. Three different head coverings, including bare hair under a cloth headband.
 if(palette%3!==2){bind(strawHat(src,palette),bones.Head);}
 else if(gender==='man'){const band=fabricBand(src,0,1.678,-.020,.100,.108,.034,cloth,4,.004);clothRibbon(band,[v3(.08,-.01,-.08),v3(.08,-.08,-.11),v3(.12,-.18,-.10)],.046,cloth);bind(band,bones.Head);fisherStats.headWraps++;}
 if(gender==='man'){
  // Cross-collar lapels cover the modern buttoned front. Wraps follow the body, chest and pelvis.
  const lapelA=clothRibbon(src,[v3(-.098,1.433,.047),v3(-.055,1.352,.113),v3(.003,1.284,.126),v3(.082,1.190,.142),v3(.138,1.080,.151)],.062,m.linen);bind(lapelA,bones.Chest);
  const lapelB=clothRibbon(src,[v3(.091,1.432,.048),v3(.064,1.352,.111),v3(.016,1.282,.128)],.057,m.linen);bind(lapelB,bones.Chest);
  // Cloth sashes visible from behind and an asymmetrical tied fabric tail.
  const belt=fabricBand(src,0,1.010,-.012,.193,.183,.083,sash,6);
  sph(belt,sash,.08,.005,-.177,.042,.035,.020);
  clothRibbon(belt,[v3(.080,.005,-.187),v3(.107,-.080,-.192),v3(.113,-.168,-.185),v3(.084,-.221,-.178)],.070,sash);
  clothRibbon(belt,[v3(.088,.005,-.187),v3(.035,-.07,-.193),v3(.022,-.161,-.187)],.054,sash);bind(belt,bones.Pelvis);fisherStats.sashes++;
  // Tapered wraps around each lower trouser cuff; shoes and face remain the original scan.
  for(const sign of [-1,1]){
   const cuff=fabricBand(src,sign*.117,.235,-.054,.080,.075,.105,cloth,4);cuff.userData.lowerTrouserCuff=true;bind(cuff,bones.Pelvis);
  }
 }else{
  const belt=fabricBand(src,0,.99,-.015,.168,.123,.078,sash,5);bind(belt,bones.Pelvis);fisherStats.sashes++;
 }
 // A short straw rain shoulder cape on some working men, independent of the arm pose.
 if(gender==='man'&&palette%4===1){
  const P=[],UV=[],I=[];const n=42;
  for(let j=0;j<=4;j++)for(let i=0;i<=n;i++){
   const q=j/4,a=(i/n*1.10+.95)*PI; // from one shoulder around the back to the other
   const rx=.104+.155*q,rz=.078+.125*q;
   P.push(Math.cos(a)*rx,1.40-.20*q+.036*Math.sin(i*4.2)*q*q*q,Math.sin(a)*rz-.015);UV.push(i/n*4,q*2);
   if(j<4&&i<n){let a0=j*(n+1)+i,b=a0+n+1;I.push(a0,b,a0+1,b,b+1,a0+1)}
  }
  // Keep the collar opening and arm gaps so the rowing motion does not drag a whole cloak.
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();const cape=new THREE.Mesh(g,m.woven);cape.userData.simpleRainCape=true;src.add(cape);bind(cape,bones.Chest);fisherStats.capes++;
 }
 return accessories;
}
function rigPerson(parent,palette=0,gender='woman',player=false){
 const wrapper=new THREE.Group();parent.add(wrapper);
 const model=gender==='man'?(player?riggedTang:npcWorkerTang||riggedTang):(workerHanfu||riggedHanfu);
 if(!model){fittedModel(gender==='man'?manModel:womanModel,wrapper,1.72,PI);return {root:wrapper,bones:null,gender};}
 const src=cloneSkeleton(model);wrapper.add(src);src.rotation.y=PI;src.scale.setScalar(.98);
 const bones={};src.traverse(o=>{if(o.isBone){bones[o.name]=o;o.userData.restQ=o.quaternion.clone()}if(o.isSkinnedMesh)o.frustumCulled=false;});
 if(!player&&gender==='man')lowerNpcShoulders(src,bones);
 if(gender==='man')maleCloth(src,palette);else tintedModel(src,palette);humanFabric(src,false,gender);const costume=dressFisher(src,bones,palette,gender);
 return {root:wrapper,bones,src,gender,costume,shortSleeves:gender==='woman'&&!!workerHanfu};
}
// Resting people use actual skeletons. Motion is anchored at the pelvis: feet do
// not slide, while the head, spine, shoulders and hands breathe and gesture.
// Seated assets have a sculpted sitting pose. A tiny upper-body deformation
// preserves that shape and fixed seat contact while giving breathing and head movement.
function seatedIdle(root,phase){
 if(!root)return;
 root.traverse(o=>{if(!o.isMesh)return;const base=o.material,prior=base.onBeforeCompile,key=base.customProgramCacheKey(),mt=base.clone(),phaseUniform={value:phase};o.material=mt;
 mt.onBeforeCompile=sh=>{prior.call(mt,sh);sh.uniforms.seatedClock=windClock;sh.uniforms.seatedPhase=phaseUniform;
  sh.vertexShader='uniform float seatedClock;uniform float seatedPhase;\n'+sh.vertexShader;
  const marker='#include <begin_vertex>';
  sh.vertexShader=sh.vertexShader.replace(marker,marker+'\n float st=seatedClock+seatedPhase;float upper=smoothstep(.57,1.10,position.y);float head=smoothstep(1.10,1.30,position.y);float sway=sin(st*.53)*.016; transformed.x+=upper*sway; transformed.z+=upper*(.010*sin(st*1.58)+.008*sin(st*.61));float ang=head*.11*sin(st*.45);vec2 hx=transformed.xz-vec2(0.,.08);transformed.xz=vec2(hx.x*cos(ang)-hx.y*sin(ang),hx.x*sin(ang)+hx.y*cos(ang))+vec2(0.,.08);');
 };mt.customProgramCacheKey=()=>key+'_seated_idle_v1';});
}
// Different ages and social roles retain the textured base faces, but use
// distinct proportions, hair/cloth treatments and purpose-built garments.
const humanRoleStats={children:0,elders:0,monks:0};
function roleAppearance(src,role,seated=false,index=0){
 if(!src)return;const headShift=seated?.38:0;
 src.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes.garmentPos)return;
  const mt=o.material,prior=mt.onBeforeCompile,key=mt.customProgramCacheKey();
  mt.onBeforeCompile=sh=>{prior.call(mt,sh);
   const head=(1.49-headShift).toFixed(3),hair=(1.62-headShift).toFixed(3),top=(1.67-headShift).toFixed(3),jaw=(1.51-headShift).toFixed(3);
   const ageShader=role==='elder'?`
   float headRole=smoothstep(${head},${head}+.055,vFabricPos.y),darkRole=1.-smoothstep(.045,.25,dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)));
   float hairRole=smoothstep(${hair}-.02,${top},vFabricPos.y)*darkRole;
   float sideRole=smoothstep(.050,.087,abs(vFabricPos.x))*headRole*darkRole;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.44,.43,.40)+diffuseColor.rgb*.45,max(hairRole,sideRole)*.88);
   float chinRole=exp(-pow(vFabricPos.x/.035,2.)-pow((vFabricPos.y-${jaw})/.039,2.))*smoothstep(.038,.090,vFabricPos.z);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.48,.47,.43),chinRole*.62);
   float agedRole=headRole*(1.-hairRole)*(.5+.5*sin(vFabricPos.y*410.+vFabricPos.x*43.));
   diffuseColor.rgb*=1.-.075*agedRole;
   `:role==='monk'?`
   float headRole=smoothstep(${hair}-.035,${hair}+.04,vFabricPos.y);
   float darkRole=1.-smoothstep(.045,.30,dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)));
   float scalpRole=max(headRole,smoothstep(.06,.095,abs(vFabricPos.x))*smoothstep(${head}+.04,${head}+.12,vFabricPos.y))*darkRole;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.48,.365,.285)+diffuseColor.rgb*.25,scalpRole*.96);
   vec3 monkDye=vec3(${index%3===0?'0.46,0.31,0.17':index%3===1?'0.27,0.29,0.25':'0.58,0.40,0.20'});
   float lRole=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));diffuseColor.rgb=mix(diffuseColor.rgb,monkDye*(.42+lRole*.95),vGarmentMask*.93);
   `:`
   float headRole=smoothstep(${head},${head}+.08,vFabricPos.y),skinRole=smoothstep(.10,.28,diffuseColor.r-diffuseColor.b)*headRole;
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.06,1.015,.98),skinRole*.65);
   `;
   sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+ageShader);
  };mt.customProgramCacheKey=()=>key+'_role82_'+role+'_'+seated+'_'+index%3;
 });
}
function elderAppearance(src,seated,index){
 roleAppearance(src,'elder',seated,index);humanRoleStats.elders++;
 // Individual gray whiskers and tapered beard, not a painted square.
 const host=seated?src.children[0]:src;if(!host)return;const group=new THREE.Group();host.add(group);const y=seated?1.137:1.517,gray=mat(index%2?'#9d9e99':'#b7b5a9',null,{roughness:1});
 if(index%2===0){for(let j=0;j<15;j++){const a=(j-7)*.0041,z=.074+.008*Math.cos(j*.7),length=.065+.036*Math.cos(j*.31);tapered(group,gray,[v3(a,y,z),v3(a*.84,y-length*.46,z+.007),v3(a*.43,y-length,z-.006)],.0042,.0008);}}
 else{for(let j=0;j<9;j++){const a=(j-4)*.0057;tapered(group,gray,[v3(a,y+.003,.080),v3(a*.95,y-.023,.090),v3(a*.62,y-.046,.075)],.004,.001);}}
 if(!seated){let head=null;src.traverse(o=>{if(o.isBone&&o.name==='Head')head=o;});src.updateMatrixWorld(true);if(head)head.attach(group);}
}
function childAppearance(rig,index){
 if(!rig?.src)return;roleAppearance(rig.src,'child',false,index);if(rig.bones?.Head)rig.bones.Head.scale.multiplyScalar(1.21+.07*(index%3)/2);if(rig.bones?.Neck)rig.bones.Neck.scale.set(.93,.93,.93);humanRoleStats.children++;rig.role='child';
}
function monkAppearance(rig,index){
 if(!rig?.src)return;roleAppearance(rig.src,'monk',false,index);const src=rig.src;
 const robeMat=mat(['#927046','#696957','#a48243'][index%3],linenMap,{roughness:.96,side:THREE.DoubleSide});
 // Full long robe with non-uniform folds around the hem, a softly draped
 // waist and ankles beneath. This is actual geometry, not a flat poster.
 const pts=[],uv=[],inds=[],N=48,tiers=[[.09,.29],[.18,.295],[.41,.255],[.69,.225],[.90,.188],[1.01,.176]];
 for(let j=0;j<tiers.length;j++)for(let k=0;k<=N;k++){const a=k/N*TAU,[y,r]=tiers[j],pleat=1+(.095-.010*j)*Math.sin(a*11+index*.9)+.032*Math.sin(a*5+index);pts.push(Math.cos(a)*r*pleat,y+.014*Math.sin(a*7)*(1-j/tiers.length),Math.sin(a)*r*.84*pleat);uv.push(k/N*2,j/(tiers.length-1));if(k<N&&j<tiers.length-1){const q=j*(N+1)+k,b=q+N+1;inds.push(q,b,q+1,b,b+1,q+1);}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(inds);geo.computeVertexNormals();const robe=new THREE.Mesh(geo,robeMat);src.add(robe);robe.castShadow=true;robe.receiveShadow=true;
 const wrap=clothRibbon(src,[v3(-.12,1.41,.055),v3(-.06,1.30,.123),v3(.05,1.20,.154),v3(.15,1.06,.15)],.12,robeMat);const sash=fabricBand(src,0,1.005,0,.191,.162,.070,mat(index%2?'#6a5949':'#a38756',linenMap,{side:THREE.DoubleSide}),5);
 const beads=new THREE.Group();src.add(beads);const beadMat=mat('#4f3826',wood,{roughness:.66});for(let k=0;k<24;k++){const a=.03+k/24*TAU;sph(beads,beadMat,Math.cos(a)*.111,1.31+Math.sin(a)*.154,.117+Math.max(0,-Math.sin(a))*.039,.013,.013,.013);}
 src.updateMatrixWorld(true);if(rig.bones?.Pelvis){rig.bones.Pelvis.attach(robe);rig.bones.Pelvis.attach(sash);}if(rig.bones?.Chest){rig.bones.Chest.attach(wrap);rig.bones.Chest.attach(beads);}
 humanRoleStats.monks++;rig.role='monk';rig.mode=1;
}
const idleQ=new THREE.Quaternion(),idleEuler=new THREE.Euler(),idleArmCache=new Map();
const armBoneNames=['UpperArmL','ForearmL','HandL','UpperArmR','ForearmR','HandR'];
function idleArmPoses(rig){
 const cacheKey=rig.gender+":"+(rig.outfit||"default")+(rig.marketRelaxed?":market12522":"")+(rig.src.userData.loweredNpcShoulders?":lowered12524":"");if(idleArmCache.has(cacheKey))return idleArmCache.get(cacheKey);
 const sf=rig.src.scale.x,b=rig.bones;
 const targets=rig.marketRelaxed?[
  [[.225,.85,.045],[-.225,.85,.045]],
  [[.145,.94,.165],[-.145,.94,.165]],
  [[.18,1.51,.08],[-.225,.88,.06]],
  [[.225,.88,.06],[-.18,1.51,.08]],
  [[.13,1.01,.17],[-.225,.88,.06]],
  [[.225,.88,.06],[-.13,1.01,.17]],
  [[.19,1.08,.22],[-.225,.88,.06]],
  [[.225,.88,.06],[-.19,1.08,.22]]
 ]:[
  [[.255,.91,.11],[-.255,.91,.11]], // relaxed arms for active walking only
  [[.075,1.055,.205],[-.075,1.055,.205]], // hands together in front of waist
  [[.185,1.53,.072],[-.205,.935,.055]], // touch temple / fix hair
  [[.205,.935,.055],[-.185,1.53,.072]],
  [[.075,1.12,.21],[-.205,.945,.055]], // brush clothing across chest
  [[.205,.945,.055],[-.075,1.12,.21]],
  [[.23,1.22,.28],[-.205,.935,.055]], // brief conversational gesture
  [[.205,.935,.055],[-.23,1.22,.28]]
 ];
 rig.root.updateWorldMatrix(true,true);const poses=[];
 for(const [index,pair] of targets.entries()){
  if(index===1&&rig.gender==='man'&&!rig.marketRelaxed){poses.push(armBoneNames.map(name=>b[name]?.userData.restQ.clone()||new THREE.Quaternion()));continue;}
  const world=pair.map(p=>rig.root.localToWorld(v3(...p).multiplyScalar(sf)));
  poseArms(rig,world,0);poses.push(armBoneNames.map(name=>b[name]?.quaternion.clone()||new THREE.Quaternion()));
 }
 for(const name of armBoneNames)if(b[name])b[name].quaternion.copy(b[name].userData.restQ);
 idleArmCache.set(cacheKey,poses);return poses;
}
function addIdleWalk(rig){
 const step=rig.stepUniform,amount=rig.walkUniform,woman=rig.gender==='woman';
 rig.src.traverse(o=>{if(!o.isMesh)return;const base=o.material,prior=base.onBeforeCompile,key=base.customProgramCacheKey(),mt=base.clone();o.material=mt;
  mt.onBeforeCompile=sh=>{prior.call(mt,sh);sh.uniforms.idleStep=step;sh.uniforms.idleWalk=amount;
   sh.vertexShader='uniform float idleStep,idleWalk;\n'+sh.vertexShader;
   const lower=woman?'transformed.z+=idleWalk*low*(.065*sin(idleStep+side*1.57)*side);transformed.y+=idleWalk*sole*.021*abs(sin(idleStep));':'float stride=sin(idleStep+side*1.5708);transformed.z+=idleWalk*low*stride*.145;transformed.y+=idleWalk*sole*max(0.,cos(idleStep+side*1.5708))*.055;';
   sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float side=position.x<0.?-1.:1.;float low=1.-smoothstep(.14,.83,position.y);float sole=1.-smoothstep(.03,.47,position.y);'+lower);
  };mt.customProgramCacheKey=()=>key+'_idle_walk25_'+(woman?1:0);
 });
}
function idleRig(parent,gender,palette,height,phase,waiting=false,outfit='default',activeArms=false,pedestrian=true){
 // A native scan already includes the elegant clasped sleeves as one
 // continuous garment. Ordinary people retain that uncut original;
 // independently animated hands are needed only for active roles.
 const foldedSleeves=gender==='man'&&!activeArms&&!!riggedTang;
 const source=gender==='man'?(foldedSleeves?riggedTang:(pedestrian?npcTang:npcWorkerTang)||npcWorkerTang||riggedTang):(!activeArms||outfit==='robe')?(riggedHanfu||workerHanfu):(workerHanfu||riggedHanfu);
 if(!source)return {root:fittedModel(gender==='man'?manModel:womanModel,parent,height,0),bones:null,phase,waiting};
 const root=new THREE.Group();parent.add(root);const src=cloneSkeleton(source);root.add(src);src.scale.setScalar(height/1.72);
 const bones={};src.traverse(o=>{if(o.isBone){o.userData.restQ=o.quaternion.clone();bones[o.name]=o;}if(o.isSkinnedMesh){o.frustumCulled=false;o.receiveShadow=true;}});
 if(gender==='man'&&!foldedSleeves)lowerNpcShoulders(src,bones);
 if(gender==='man')maleCloth(src,palette);else tintedModel(src,palette);humanFabric(src,false,gender);
 const rig={root,src,bones,phase,waiting,gender,outfit,idle:true,foldedSleeves,activeArms,mode:(Math.floor(phase*7)%4+4)%4,span:waiting?.46:.70,axisX:waiting?1:0,axisZ:waiting?0:1,walkUniform:{value:0},stepUniform:{value:0}};
 rig.poses=idleArmPoses(rig);addIdleWalk(rig);return rig;
}
function idleTurn(b,x,y,z){if(!b)return;idleEuler.set(x,y,z,'XYZ');idleQ.setFromEuler(idleEuler);b.quaternion.copy(b.userData.restQ).multiply(idleQ);}
const eased=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function poseIdle(rig,t){
 if(!rig?.bones)return;
 const b=rig.bones,p=rig.phase,clock=t*(.87+.17*Math.sin(p))+p,breath=Math.sin(clock*1.65),shift=Math.sin(clock*.40),look=Math.sin(clock*.45+1.5);
 const period=15.5+2.3*Math.sin(p*1.9),ct=mod(clock,period),pace=rig.span>0&&rig.mode!==3,walkForward=pace&&ct<1.8,walkBack=pace&&ct>3.75&&ct<5.55;
 let travel=0,yaw=0,walk=0;
 if(pace){
  const heading=Math.atan2(rig.axisX,rig.axisZ);
  if(ct<1.8){travel=rig.span*eased(ct/1.8);walk=Math.sin(Math.PI*clamp(ct/1.8,0,1))**.30;yaw=heading*eased(ct/.38);}
  else if(ct<3.75){travel=rig.span;yaw=heading+Math.PI*eased((ct-2.5)/1.25);}
  else if(ct<5.55){travel=rig.span*(1-eased((ct-3.75)/1.8));walk=Math.sin(Math.PI*clamp((ct-3.75)/1.8,0,1))**.30;yaw=heading+Math.PI;}
  else if(ct<6.4){yaw=Math.atan2(Math.sin(heading+Math.PI),Math.cos(heading+Math.PI))*(1-eased((ct-5.55)/.85));}
 }
 const step=clock*8.4+p;rig.walkUniform.value=walk;rig.stepUniform.value=step;
 rig.root.position.set(rig.axisX*travel,walk*.013*(1-Math.cos(step*2)),rig.axisZ*travel);
 rig.root.rotation.y=yaw+(1-walk)*(.10*Math.sin(clock*.29)+.20*Math.sin(clock*.19+p));
 // Relaxation, a glance, then occasional purposeful hand movements.
 const active=pace?ct>6.5:ct>3.8;
 const wave=active?Math.pow(Math.max(0,Math.sin((ct-(pace?6.5:3.8))*.72)),3):0;
 const basePose=1,gesture=2+((Math.floor(clock/period)+rig.mode+Math.floor(p*3))%6+6)%6;
 const mix=rig.activeArms?wave*(1-walk)*.60:0;
 const first=rig.poses[rig.activeArms&&walk>.10?0:basePose],second=rig.poses[gesture];
 for(let i=0;i<armBoneNames.length;i++){const joint=b[armBoneNames[i]];if(!joint)continue;joint.quaternion.copy(first[i]).slerp(second[i],mix);
  if(rig.activeArms&&walk>.05&&i%3===0){idleEuler.set(.085*walk*Math.sin(step+(i>2?PI:0)),0,0);idleQ.setFromEuler(idleEuler);joint.quaternion.multiply(idleQ);}
 }
 idleTurn(b.Spine,.013*breath+.035*shift,.035*Math.sin(clock*.25),.045*shift*(1-walk));
 idleTurn(b.Chest,.021*breath+.045*mix,.060*look*mix,.020*Math.cos(step)*walk);
 idleTurn(b.Neck,.025*Math.sin(clock*.74),.07*look,.025*shift);
 idleTurn(b.Head,-.065*Math.sin(clock*.66)-.065*mix,.28*look+.18*Math.sin(clock*.23)*mix,.042*Math.sin(clock*.31));
 if(rig.role==='monk'){for(let i=0;i<armBoneNames.length;i++){const joint=b[armBoneNames[i]];if(joint)joint.quaternion.copy(rig.poses[1][i]);}idleTurn(b.Head,.09+.05*Math.sin(clock*.28),.13*look,0);idleTurn(b.Chest,.015*breath,0,0);}
 if(rig.role==='elder'){idleTurn(b.Spine,.075+.015*breath,.025*shift,0);idleTurn(b.Head,.11+.04*look,.12*look,0);}
}
function aimJoint(rig,bone,child,target){
 if(!bone||!child)return;bone.quaternion.copy(bone.userData.restQ);rig.root.updateMatrixWorld(true);
 const localAim=target.clone().sub(bone.getWorldPosition(v3(0,0,0))).normalize().applyQuaternion(bone.parent.getWorldQuaternion(new THREE.Quaternion()).invert());
 const restDir=child.position.clone().normalize().applyQuaternion(bone.quaternion);
 bone.quaternion.premultiply(new THREE.Quaternion().setFromUnitVectors(restDir,localAim));rig.root.updateMatrixWorld(true);
}
function poseArms(rig,targets,lean=0,rowingNpc=false,twist=0){
 if(!rig?.bones)return;const b=rig.bones;
 if(b.Chest){b.Chest.quaternion.copy(b.Chest.userData.restQ).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(lean,rowingNpc?twist:0,0,"YXZ")));rig.root.updateMatrixWorld(true);}
 for(let i=0;i<2;i++){
  const side=i===0?'L':'R',upper=b['UpperArm'+side],fore=b['Forearm'+side],hand=b['Hand'+side];if(!upper||!fore||!hand)continue;
  upper.quaternion.copy(upper.userData.restQ);fore.quaternion.copy(fore.userData.restQ);rig.root.updateMatrixWorld(true);
  const shoulder=upper.getWorldPosition(v3(0,0,0)),el0=fore.getWorldPosition(v3(0,0,0)),wr0=hand.getWorldPosition(v3(0,0,0));
  // The oar coordinates describe the palm centre, not the wrist joint.
  // Keep the wrist a palm length toward the body's outer side and orient the
  // closed fingers back onto the actual grip. No wrist targets behind torso.
  const grip=targets[i],sign=i===0?-1:1;
  const wrist=rowingNpc?rig.root.localToWorld(rig.root.worldToLocal(grip.clone()).add(v3(sign*.030/.85,.028/.85,.025/.85))):grip;
  const l1=shoulder.distanceTo(el0),l2=el0.distanceTo(wr0),d=wrist.clone().sub(shoulder),dist=clamp(d.length(),.10,l1+l2-.005);d.normalize();
  const len=(l1*l1-l2*l2+dist*dist)/(2*dist),bendLen=Math.sqrt(Math.max(0,l1*l1-len*len));
  const bend=rig.root.localToWorld(rowingNpc?v3(sign*.75,-.88,.02):rig.marketRelaxed?v3(-sign*.12,-.78,-.48):v3(sign*(rig.idle?-.34:.34),-.54,.17)).sub(rig.root.getWorldPosition(v3(0,0,0)));bend.addScaledVector(d,-bend.dot(d)).normalize();
  const elbow=shoulder.clone().addScaledVector(d,len).addScaledVector(bend,bendLen);
  aimJoint(rig,upper,fore,elbow);aimJoint(rig,fore,hand,wrist);
  if(rowingNpc){const towards=grip.clone().sub(hand.getWorldPosition(v3(0,0,0))).normalize().applyQuaternion(hand.parent.getWorldQuaternion(new THREE.Quaternion()).invert());hand.quaternion.copy(hand.userData.restQ).premultiply(new THREE.Quaternion().setFromUnitVectors(v3(0,1,0),towards));rig.root.updateMatrixWorld(true);}
 }
}
const dockPeople=[]; const dockMarkers=[],dockIdle=[],dockPlatforms=[],bridgePlatforms=[];
const dockPaperTextures=new Map();
const dockBrushAtlas=await loader.loadAsync("./art/fonts/lantern-brush.webp?v=73");
const dockBrushChars="亭古垂埠塢寮山岸市帆徑曲望杏東柳桃楓榭樓橋歸水江池渡溪灣煙球百石碼禪秋米紅綠繡肆芒花茶草荷街酒金銀鎮院集雨頭風香驛魚";
function dockPaper(character){
 if(dockPaperTextures.has(character))return dockPaperTextures.get(character);
 const cv=document.createElement('canvas');cv.width=1024;cv.height=256;const c=cv.getContext('2d');
 const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#c78b45');g.addColorStop(.18,'#efc67d');g.addColorStop(.5,'#ffe1a0');g.addColorStop(.82,'#efc67d');g.addColorStop(1,'#b87c3c');c.fillStyle=g;c.fillRect(0,0,1024,256);
 for(let i=0;i<32;i++){const x=i*32;c.fillStyle='rgba(117,61,30,.13)';c.fillRect(x,0,2,256);}
 const idx=dockBrushChars.indexOf(character);
 for(let i=0;i<4;i++){if(idx>=0)c.drawImage(dockBrushAtlas.image,(idx%8)*256,Math.floor(idx/8)*256,256,256,i*256+24,18,208,220);else{c.font='bold 174px serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#4b311e';c.fillText(character,i*256+128,134);}}
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;dockPaperTextures.set(character,tex);return tex;
}
const dockLampGeo=new THREE.LatheGeometry(Array.from({length:21},(_,i)=>{const u=i/20;return new THREE.Vector2(.19+.181*Math.pow(Math.sin(Math.PI*u),.68),(u-.5)*.55);}),40);
function namedDockLantern(p,d,W){
 const col=new THREE.Group(),upstream=d.s-4.2;col.position.copy(loc(upstream,d.side*(half(upstream)-.28),0));col.rotation.copy(p.rotation);const chars=Array.from(d.name),top=4.85,space=.64,bottom=top-.42-(chars.length-1)*space,py=0;
 rod(col,m.dark,v3(py,Math.max(.52,bankH(upstream,d.side)-.12),-.66),v3(py,top+.16,-.66),.09);rod(col,m.dark,v3(py,top+.16,-.66),v3(py,top+.16,.90),.074);
 rod(col,m.beam,v3(py,top-.64,-.66),v3(py,top+.12,.69),.047);
 const names=[];
 for(let i=0;i<chars.length;i++){
  const yy=top-.42-i*space,tex=dockPaper(chars[i]),paper=mat('#fff1d7',tex,{emissive:'#ffdd94',emissiveMap:tex,emissiveIntensity:.58,roughness:.9});
  const lamp=mesh(dockLampGeo,paper,col,py,yy,.90);lamp.castShadow=true;lamp.receiveShadow=true;names.push(paper);
  for(const dy of [-.277,.277])mesh(new THREE.CylinderGeometry(.205,.205,.045,18),m.dark,col,py,yy+dy,.90);
  rod(col,m.rope,v3(py,yy+.30,.90),v3(py,i===0?top+.16:yy+space-.30,.90),.018);
 }
 rod(col,m.maroon,v3(py,bottom-.29,.90),v3(py,bottom-.43,.90),.022);
 col.userData.nameMaterials=names;col.userData.dockS=d.s;scene.add(col);dockMarkers.push(col);
}
const travelColors=[
 ['#b9a28c','#5c4e42'],['#577f87','#a99d7e'],['#a47570','#8e6269'],['#597260','#424f46'],
 ['#d0c3a3','#8d7960'],['#7c8eae','#4f627d'],['#b19b61','#836942'],['#8c6f88','#af98a3'],
 ['#455d69','#665543'],['#a8b3a4','#758e7e'],['#9e6553','#77513e'],['#c6b8b0','#9b7e74']
];
function passengerWardrobe(rig,index){
 if(!rig.src)return;const cols=travelColors[(index*7+Math.floor(index/5))%travelColors.length].map(c=>new THREE.Color(c));
 rig.src.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.garmentMask)return;const prior=o.material.onBeforeCompile,key=o.material.customProgramCacheKey(),repair=!!o.userData.npcOriginalGarment;
  o.material.onBeforeCompile=sh=>{prior.call(o.material,sh);if(repair){sh.vertexShader='attribute float npcSleeveMask;varying float vNpcSleeveMask;\n'+sh.vertexShader;sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vNpcSleeveMask=npcSleeveMask;');sh.fragmentShader='varying float vNpcSleeveMask;\n'+sh.fragmentShader;}sh.uniforms.travelerTop={value:cols[0]};sh.uniforms.travelerBottom={value:cols[1]};sh.fragmentShader='uniform vec3 travelerTop,travelerBottom;\n'+sh.fragmentShader;
   sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n float dressL=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));vec3 dressDye=mix(travelerBottom,travelerTop,max(smoothstep(.88,1.06,vFabricPos.y),'+(repair?'vNpcSleeveMask':'0.')+'));float skinWarm=smoothstep(.13,.34,diffuseColor.r-diffuseColor.b)*smoothstep(.25,.46,diffuseColor.r);float dressAmount=clamp(vGarmentMask*(1.-skinWarm*.85*(1.-'+(repair?'vNpcSleeveMask':'0.')+')),0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,dressDye*(.20+dressL*1.45),dressAmount*.91);');
  };o.material.customProgramCacheKey=()=>key+'_traveler_dye9953_'+(repair?1:0);
 });
 if(rig.gender==='man'&&index%5===1){const hat=strawHat(rig.src,index+1);rig.src.updateMatrixWorld(true);if(rig.bones?.Head)rig.bones.Head.attach(hat);}
 if(rig.gender==='man'&&index%5===3){const band=fabricBand(rig.src,0,1.678,-.020,.100,.108,.034,m.workCloth[index%4],4,.004);rig.src.updateMatrixWorld(true);if(rig.bones?.Head)rig.bones.Head.attach(band);}
 if(index%4===2){const pouch=new THREE.Group();pouch.position.set(.17,.91,-.055);rig.src.add(pouch);sph(pouch,m.linen,0,0,0,.105,.125,.069);rod(pouch,m.rope,v3(-.045,.10,0),v3(.04,.10,0),.012);rig.src.updateMatrixWorld(true);if(rig.bones?.Pelvis)rig.bones.Pelvis.attach(pouch);}
}
function dock(d,i){
 const p=new THREE.Group(),district=d.district,rich=district===4||district===6,temple=d.name==='銀杏禪院',stoneLanding=temple||district===0||district===2,covered=rich||district===5;
 p.position.copy(loc(d.s,d.side*(half(d.s)-.52),0));p.rotation.y=d.side<0?PI/2:-PI/2;
 const W=rich?4.8:temple?4.6:district===8?3.25:district===1?3.5:3.9,D=2.45;
 if(stoneLanding){
  box(p,m.stone,0,.31,0,W,.61,D);for(let j=0;j<Math.ceil(W/.64);j++){const xx=-W/2+(j+.5)*W/Math.ceil(W/.64);box(p,m.path,xx,.635,0,W/Math.ceil(W/.64)-.018,.06,D-.08);}
  for(const x of [-W*.41,W*.41]){box(p,m.stone,x,.75,.70,.24,.35,.24);mesh(new THREE.SphereGeometry(.16,9,7),m.rock,p,x,.985,.70);}
 }else{
  box(p,m.board,0,.53,0,W,.16,D);for(let j=0;j<Math.ceil(W/.29);j++){const n=Math.ceil(W/.29);box(p,m.warm,-W/2+(j+.5)*W/n,.63,0,W/n-.016,.035,D);}
  for(const x of [-W/2+.18,W/2-.18])for(const z of [-.95,.95]){box(p,m.beam,x,.25,z,.19,1.00,.19);box(p,m.dark,x,.83,z,.23,.13,.23);}
 }
 const oldAccess=[];
 oldAccess.push(box(p,m.stone,0,.37,-1.55,W,.27,.7));for(let j=0;j<4;j++)oldAccess.push(box(p,m.stone,0,.63+j*(bankH(d.s,d.side)-.63)/3,-1.45-j*.25,W*.67,.17,.44));
 p.userData.dockAccess12520={d,W,deck:stoneLanding?.665:.6475,oldAccess};
 if(covered){
  const q=new THREE.Group();q.position.z=-.64;p.add(q);
  for(const x of [-W*.42,W*.42])for(const z of [-.53,.53])box(q,rich?m.maroon:m.dark,x,1.85,z,.15,2.45,.15);
  roof(q,W+.34,1.57,3.13,rich?.73:.47,m.roof[rich?1:0]);
  if(rich){for(const xx of [-W*.36,0,W*.36])lantern(q,xx,2.84,.62,.59,false,true);}
  for(const side of [-1,1]){box(q,m.beam,side*W*.43,.96,0,.10,.13,1.25);for(let j=0;j<4;j++)box(q,m.dark,side*W*.43,.82,-.52+j*.34,.06,.32,.06);}
 }else if(district===1||district===5){for(const x of [-W*.41,W*.41]){box(p,m.beam,x,.81,-.64,.13,.42,.13);rod(p,m.rope,v3(x,.97,-.64),v3(x,.97,-1.15),.018);}}
 namedDockLantern(p,d,W);placeRingObject(p);p.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});scene.add(p);dockPlatforms.push({p,s:d.s});
 const personGroup=new THREE.Group();personGroup.position.copy(loc(d.s,d.side*(half(d.s)-.86),.64));personGroup.rotation.y=d.side<0?PI/2:-PI/2;
 const gender=(i*7+Math.floor(i/5))%5<2?'woman':'man',outfit=gender==='woman'&&i%3!==0?'robe':'default';const rig=idleRig(personGroup,gender,(i*5+Math.floor(i/5))%8,1.62+.15*(.5+.5*Math.sin(i*3.21)),i*1.763+.34,true,outfit,[13,89,1424,1513].includes(d.s));passengerWardrobe(rig,i);dockIdle.push(rig);poseIdle(rig,0);scene.add(personGroup);dockPeople.push(personGroup);
}
// Different actual bridge structures per district rather than one repeated mesh.
const bridgeKinds=['high','low','carved','timber','carved','covered','covered','low','timber'];
// Warm reddish-brown natural timber is exclusive to the flat peach bridge.
const [peachPaintMap,peachPaintRough,peachPaintBump]=await Promise.all(['yushan-painted-wood.jpg','yushan-painted-rough.png','yushan-painted-bump.png'].map(n=>loader.loadAsync('./art/bridge/'+n+'?v=12525')));
peachPaintMap.colorSpace=THREE.SRGBColorSpace;
for(const t of [peachPaintMap,peachPaintRough,peachPaintBump]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());}
const paintedBridgeTimber=(tint,bump=.004)=>mat(tint,peachPaintMap,{roughness:1,roughnessMap:peachPaintRough,bumpMap:peachPaintBump,bumpScale:bump,metalness:0});
// The peach-grove bridge alone borrows the quiet black-and-vermilion
// palette and long shallow curve from Nikko's Shinkyo. Its timber
// textures retain grain and worn varnish; no decorative roof.
const peachBridgeTimber={beam:paintedBridgeTimber('#4d545a',.005),deck:paintedBridgeTimber('#9c8274',.005),rail:paintedBridgeTimber('#ffe7dc',.004),cap:paintedBridgeTimber('#545252',.003)};
peachBridgeTimber.rail.roughness=.78;
peachBridgeTimber.beam.roughness=.86;
peachBridgeTimber.cap.roughness=.66;
const peachPaintedMaterials=new Set(Object.values(peachBridgeTimber));
// Grain in metres, aligned with each timber's long axis rather than the
// default stretched box UVs. Keep grain direction different for posts/rails.
function mapPeachBridgeGrain(g){
 g.computeBoundingBox();const bb=g.boundingBox,sz=bb.getSize(new THREE.Vector3()),extent=[sz.x,sz.y,sz.z],axis=extent.indexOf(Math.max(...extent));
 const pos=g.attributes.position,norm=g.attributes.normal,uv=new Float32Array(pos.count*2),anchor=bb.getCenter(new THREE.Vector3()),shift=Math.sin(anchor.x*34.19+anchor.y*57.3+anchor.z*28.63)*.49;
 for(let i=0;i<pos.count;i++){const a=[pos.getX(i),pos.getY(i),pos.getZ(i)],n=[Math.abs(norm.getX(i)),Math.abs(norm.getY(i)),Math.abs(norm.getZ(i))],others=[0,1,2].filter(k=>k!==axis),v=n[others[0]]>n[others[1]]?others[1]:others[0];
 uv[i*2]=a[axis]/1.55+shift;uv[i*2+1]=a[v]/.31+shift*.73;}
 g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
}
function bridgeProfile(s){
 const at=mod(s,ROUTE_LENGTH),district=regionAt(at),gateway=Math.abs(at-184)<.1,gentleStone=[36,112,606,729,1252].some(b=>Math.abs(at-b)<.1),transition=Math.abs(at-450)<.1,zigzag=Math.abs(at-LOTUS_BRIDGE_S)<.1,flowerCrossing=Math.abs(at-1395)<.1,peachFootbridge=Math.abs(at-497)<.1,wineCrossing=Math.abs(at-1132)<.1,kind=transition?'covered':gateway?'high':zigzag?'carved':at===112?'low':at===606?'carved':at===1252?'high':bridgeKinds[district],rich=district===4||district===6;
 const rise=flowerCrossing?4.12:transition?4.88:kind==='high'?4.38:kind==='low'?3.40:kind==='carved'?3.92:3.76,depth=transition?3.85:rich?3.65:kind==='timber'?2.65:kind==='covered'?3.25:2.95,outer=flowerCrossing?half(s)+6.6:transition?half(s)+7.20:zigzag?7.65:peachFootbridge?half(s)+5.6:gateway?half(s)+5.0:gentleStone?half(s)+5.25:wineCrossing?half(s)+5.35:half(s)+2.35,inner=(gateway||wineCrossing||gentleStone)?half(s)+.85:outer-(flowerCrossing?2.85:transition?6.35:peachFootbridge?4.75:1.5);
 const endGround=gateway?naturalBankY:landY;
 return {kind,district,rich,rise,depth,outer,inner,gateway,gentleStone,transition,zigzag,flowerCrossing,peachFootbridge,wineCrossing,topRise:rise+.25,flatY:flowerCrossing?4.95:transition?6.15:3.43,leftEnd:zigzag?1.23:Math.max(.72,endGround(s,-1,outer-half(s))),rightEnd:zigzag?1.23:Math.max(.72,endGround(s,1,outer-half(s)))};
}
function bridgeDeckY(spec,x){
 if(spec.flowerCrossing){
  // Xitang Huanxiu: a short nearly level crown, then inclined shoulders
  // leading naturally into the differently elevated shores. The original
  // navigable ellipse below is unchanged and retains its stone-ring cover.
  const u=clamp(Math.abs(x)/spec.outer,0,1),end=(x<0?spec.leftEnd:spec.rightEnd)+.07;
  const crown=Math.max(spec.flatY+.56,spec.leftEnd+.25,spec.rightEnd+.25),shoulder=end+(crown-end)*(1-clamp((u-.17)/.83,0,1));
  const arch=Math.abs(x)<spec.inner+.43?.10+(spec.rise+.43)*Math.sqrt(Math.max(0,1-(x/(spec.inner+.43))**2))+.17:0;
  return Math.max(shoulder,arch);
 }
 if(spec.transition)return spec.flatY;
 const u=clamp(Math.abs(x)/spec.outer,0,1),end=x<0?spec.leftEnd:spec.rightEnd;
 if(spec.gateway||spec.wineCrossing||spec.gentleStone){const peak=Math.max(spec.rise+.78,spec.leftEnd+.08,spec.rightEnd+.08),deck=end+(peak-end)*Math.pow(Math.max(0,Math.cos(u*PI*.5)),1.10),arch=Math.abs(x)<spec.inner?.10+spec.rise*Math.sqrt(Math.max(0,1-(x/spec.inner)**2))+.48:0;return Math.max(deck,arch);}
 if(spec.kind==='timber'){
  const f=clamp((spec.outer-Math.abs(x))/(spec.outer-spec.inner),0,1),base=end+(spec.flatY-end)*f;
  // Preserve the original clearance at both springings and increase it
  // gently in the middle; pedestrians and rail bands share this deck.
  if(spec.peachFootbridge&&Math.abs(x)<spec.inner){const v=Math.abs(x)/spec.inner;return base+.92*Math.pow(Math.max(0,Math.cos(v*PI*.5)),1.12);}
  return base;
 }
 const base=.88+(end-.88)*u*u,shape=spec.transition?end+(spec.rise+.70-end)*(1-smoothStepJS(.52,1,u)):base+spec.topRise*Math.cos(u*PI*.5);
 const arch=Math.abs(x)<spec.inner?.10+spec.rise*Math.sqrt(Math.max(0,1-(x/spec.inner)**2))+.48:0;
 return Math.max(shape,arch);
}
// One continuous swept rail section: its top and bottom follow the real deck,
// avoiding disconnected rotating boxes at each segment joint.
function bridgeBand(p,top,outer,z,lo,hi,thickness,material){
 const shape=new THREE.Shape(),N=72,W=2*outer;
 shape.moveTo(-outer,top(-outer)+lo);for(let i=1;i<=N;i++){const x=-outer+i*W/N;shape.lineTo(x,top(x)+lo);}
 for(let i=N;i>=0;i--){const x=-outer+i*W/N;shape.lineTo(x,top(x)+hi);}shape.closePath();
 const g=new THREE.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false});g.translate(0,0,z-thickness*.5);const mesh0=new THREE.Mesh(g,material);p.add(mesh0);return mesh0;
}
function bridge(s){
 const spec=bridgeProfile(s),{kind,rich,depth,outer,inner,rise,topRise}=spec,W=outer*2,p=new THREE.Group();p.position.copy(loc(s,0,0));
 const top=x=>bridgeDeckY(spec,x),arch=.10,referenceBridge=s===36||s===112||spec.flowerCrossing,bm=spec.zigzag?lotusBridgeM:referenceBridge?oldTownBridgeM:m;
 if(spec.zigzag)p.rotation.y=LOTUS_BRIDGE_ANGLE;
 const sideArchs=spec.transition?[-1,1].map(side=>{
  // A true ellipse on a level springline, not an arch warped by slope.
  // The bank is independent and can rise naturally through the opening.
  const x=side*(inner+(side>0?3.35:3.18)),r=side>0?2.30:1.86;
  const spring=side>0?1.46:3.10,peak=side>0?4.96:5.17,rise=peak-spring,floor=()=>-.19;
  const crown=xx=>spring+rise*Math.sqrt(Math.max(0,1-((xx-x)/r)**2));
  const arc=(t,pad=0)=>[x+(r+pad)*Math.cos(t),spring+(rise+pad)*Math.sin(t)];
  return {x,r,floor,spring,rise,crown,arc,side};
 }):[];
 if(kind==='timber'){
  // Flat elevated beam span with shore-only supports and stepped approaches.
  if(spec.peachFootbridge){
   for(const z of [-depth*.39,0,depth*.39])bridgeBand(p,top,outer,z,-.46,-.10,.33,peachBridgeTimber.beam);
   // Black outer fascias form one clean silhouette against water.
   for(const sg of [-1,1]){bridgeBand(p,top,outer,sg*(depth*.5+.018),-.54,-.10,.16,peachBridgeTimber.beam);
    bridgeBand(p,top,outer,sg*(depth*.5+.067),-.12,-.025,.085,peachBridgeTimber.rail);}
  }else for(const z of [-depth*.39,0,depth*.39])box(p,m.beam,0,spec.flatY-.27,z,inner*2+.38,.44,.30);

  for(const side of [-1,1]){const x=side*(inner+.32);for(const z of [-depth*.37,depth*.37]){box(p,bm.stone,x,1.34,z,.48,2.72,.57);box(p,spec.peachFootbridge?peachBridgeTimber.beam:m.beam,x,2.95,z,.62,.38,.55);}}
 }else{
  const shape=new THREE.Shape();shape.moveTo(-outer,-.32);for(let i=0;i<=72;i++){const x=-outer+i*W/72;shape.lineTo(x,top(x));}shape.lineTo(outer,-.32);shape.lineTo(inner,-.32);
  for(let i=0;i<=72;i++){const x=inner-i*inner*2/72;shape.lineTo(x,arch+rise*Math.sqrt(Math.max(0,1-(x/inner)**2)));}
  shape.lineTo(-inner,-.32);shape.lineTo(-outer,-.32);
  for(const q of sideArchs){const hole=new THREE.Path();hole.moveTo(q.x-q.r,q.floor());hole.lineTo(q.x-q.r,q.spring);for(let j=1;j<=64;j++){const t=Math.PI-j*Math.PI/64,[x,y]=q.arc(t);hole.lineTo(x,y);}hole.lineTo(q.x+q.r,q.floor());hole.closePath();shape.holes.push(hole);}
  const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:12});g.translate(0,0,-depth/2);p.add(new THREE.Mesh(g,bm.mortar));
  // One continuous stone soffit from front to back: no broken blocks
  // or different curves on the visible reverse face of the arch.
  for(const q of sideArchs){
   const P=[],UV=[],I=[],N=64,M=8;for(let j=0;j<=N;j++){const theta=j/N*PI,[x,y]=q.arc(theta,-.015);for(let k=0;k<=M;k++){const z=-depth*.5+k/M*depth;P.push(x,y,z);UV.push(theta*q.r*.62,z*.55);if(j<N&&k<M){const a=j*(M+1)+k,b=a+M+1;I.push(a,b,a+1,b,b+1,a+1);}}}
   const lining=new THREE.BufferGeometry();lining.setAttribute('position',new THREE.Float32BufferAttribute(P,3));lining.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));lining.setIndex(I);lining.computeVertexNormals();const stone=bm.stone.clone();stone.side=THREE.DoubleSide;p.add(new THREE.Mesh(lining,stone));
  }
  const masonry=masonryBuilder(Math.floor(s*3187+301)),archMasonry=spec.zigzag?masonryBuilder(Math.floor(s*3187+772)):masonry,r=masonry.rr;
  for(const flag of [-1,1]){
   const map=(x,y,t)=>[x,y,flag*(depth/2+t)];
   let a=0;while(a<PI-.015){let b=Math.min(PI,a+r(.084,.142)),aa=a+.004,bb=b-.004,thick=r(.30,.42);
    archMasonry.stone([[inner*Math.cos(aa),arch+rise*Math.sin(aa)],[inner*Math.cos(bb),arch+rise*Math.sin(bb)],[(inner+thick)*Math.cos(bb),arch+(rise+thick)*Math.sin(bb)],[(inner+thick)*Math.cos(aa),arch+(rise+thick)*Math.sin(aa)]],map,r(.05,.115));architectureStats.archStones++;a=b;}
   for(const q of sideArchs){const n=q.side>0?28:22;for(let j=0;j<n;j++){const a=j*Math.PI/n+.004,b=(j+1)*Math.PI/n-.004;const poly=[q.arc(a,.024),q.arc(b,.024),q.arc(b,.32),q.arc(a,.32)];masonry.stone(poly,map,r(.045,.085),false);architectureStats.archStones++;}
    for(const sign of [-1,1])for(let y=.01;y<q.spring-.02;y+=.32){const a=q.x+sign*(q.r+.028),b=q.x+sign*(q.r+.32),lo=Math.min(a,b),hi=Math.max(a,b);masonry.block(lo,y,hi,Math.min(y+.29,q.spring-.014),map,.055);}
   }
   const bottom=x=>Math.abs(x)<inner+.40?Math.max(.55,arch+(rise+.40)*Math.sqrt(Math.max(0,1-(x/(inner+.40))**2))):.55;
   let y=.55,row=0;while(y<top(0)+.1){const step=r(.25,.42),yy=y+step;let x=-outer+(row%2?-.33:0);while(x<outer){let w=r(.49,1.09),lo=Math.max(-outer+.01,x)+.016,hi=Math.min(outer-.01,x+w)-.016;if(hi-lo>.14&&Math.max(top(lo),top(hi))>y&&Math.min(bottom(lo),bottom(hi))<yy&&!sideArchs.some(q=>lo<q.x+q.r+.26&&hi>q.x-q.r-.26&&[lo,(lo+hi)*.5,hi,clamp(q.x,lo,hi)].some(x=>Math.abs(x-q.x)<q.r+.26&&y<q.crown(clamp(x,q.x-q.r,q.x+q.r))+.28&&yy>q.floor(x)-.06)))masonry.block(lo,y+.015,hi,yy-.015,map,r(.04,.10),(q,v)=>Math.min(top(q)-.017,Math.max(bottom(q)+.015,v)));x+=w;}y=yy;row++;}
  }
  if(masonry.count){const g=masonry.finish();p.add(new THREE.Mesh(spec.zigzag||referenceBridge?greyMasonry(g):g,bm.rubble));architectureStats.stoneBlocks+=masonry.count;}
  if(spec.zigzag&&archMasonry.count){p.add(new THREE.Mesh(greyMasonry(archMasonry.finish()),bm.arch));architectureStats.stoneBlocks+=archMasonry.count;}
 }
 // Treads are flat and deep enough to meet the curved core, with no open
 // seams between plates. Their risers are part of the solid bridge deck.
 const n=Math.ceil(W/.31);
 for(let i=0;i<n;i++){const a=-outer+i*W/n,b=a+W/n,x=(a+b)/2,yy=Math.max(top(a),top(b)),h=Math.abs(top(b)-top(a))+.14;box(p,kind==='timber'?(spec.peachFootbridge?peachBridgeTimber.deck:m.board):bm.path,x,yy-h*.5+.08,0,W/n+.024,h,depth+.10);}
 for(const side of [-1,1]){
  // The shore-facing ends are actual grounded piers and stone approaches.
  const ex=side*(outer-.45),endY=top(side*outer),base=-.38;box(p,bm.stone,ex,(endY+base)*.5,0,.90,endY-base,depth+.22);
  if(spec.peachFootbridge){const x=side*(outer+.23),y=landY(s,side,outer-half(s)+.23)+.055;box(p,bm.path,x,y-.05,0,.56,.12,depth+.16);continue;}
  const run=spec.transition?(side>0?8.5:3.0):spec.flowerCrossing?3.0:spec.zigzag?2.25:spec.gateway?1.8:spec.wineCrossing?2.6:2.8,far=spec.zigzag?1.02:(spec.gateway?naturalBankY:landY)(s,side,outer-half(s)+run)+.055,steps=Math.max(5,Math.ceil(Math.abs(far-endY)/.16));
  for(let j=0;j<steps;j++){const u=(j+.5)/steps,xx=side*(outer+(j+.5)*run/steps),y=endY+(far-endY)*u,h=.16+Math.abs(far-endY)/steps;box(p,bm.path,xx,y-h*.5,0,run/steps+.034,h,depth+.10);if(!spec.zigzag)box(p,bm.stone,xx,(y-h-.38)*.5,0,run/steps+.024,y-h+.38,depth+.06);}
  if(!spec.zigzag){const end=side*(outer+run),w=1.45;box(p,bm.path,end+side*.45,far-.055,0,w,.15,depth+.25);box(p,bm.stone,end+side*.45,(far-.16-.38)*.5,0,w,far-.16+.38,depth+.18);}
 }
 for(const side of [-1,1]){
  const z=side*depth/2,solid=kind==='high'||kind==='low',rail=solid?bm.stone:kind==='carved'?bm.stone:rich?m.maroon:m.dark;
  if(spec.peachFootbridge){
   const rail=peachBridgeTimber.rail,cap=peachBridgeTimber.cap;
   // Deep red main posts and three open, flowing horizontal members.
   // More open bays keep the bridge elegant, and decisive black caps
   // echo the traditional finials without filling the view with pickets.
   bridgeBand(p,top,outer,z,.12,.24,.14,rail);
   bridgeBand(p,top,outer,z,.44,.53,.11,rail);
   bridgeBand(p,top,outer,z,.78,.91,.17,rail);
   const bays=Math.max(6,Math.ceil(W/2.05));
   for(let j=0;j<=bays;j++){
    const x=-outer+j*W/bays,y=top(x);
    box(p,rail,x,y+.50,z,.19,1.00,.20);
    box(p,cap,x,y+1.012,z,.245,.075,.25);
    const finial=new THREE.Mesh(new THREE.SphereGeometry(.104,10,6),cap);finial.scale.set(.86,.78,.86);finial.position.set(x,y+1.09,z);p.add(finial);
    if(j===bays)continue;
    for(const u of [.33,.67]){const xx=x+W/bays*u,yy=top(xx);box(p,rail,xx,yy+.50,z,.062,.70,.075);}
   }
   continue;
  }
  if(spec.flowerCrossing){
   // Understated solid stone side panels on the low inclined parapet.
   // Continuous base prevents visible gaps, individually laid shallow slabs
   // and a narrow rounded-looking cap give the reference's rhythm.
   bridgeBand(p,top,outer,z,.065,.47,.22,bm.stone);
   bridgeBand(p,top,outer,z,.47,.58,.27,bm.rock);
   const n=Math.ceil(W/1.05);
   for(let j=0;j<n;j++){
    const a=-outer+j*W/n,b=a+W/n,x=(a+b)*.5,ya=top(a),yb=top(b),tilt=Math.atan2(yb-ya,b-a),length=Math.hypot(b-a,yb-ya)-.035;
    box(p,bm.stone,x,top(x)+.28,z+side*.116,length,.35,.052,0,0,tilt);
   }
   // Short pilasters define the crown and ends without a tall open fence.
   for(const u of [-.98,-.59,-.17,.17,.59,.98]){
    const x=u*outer,y=top(x),head=Math.abs(u)<.2?.72:.62;
    box(p,bm.stone,x,y+head*.5,z,.22,head,.26);
    box(p,bm.rock,x,y+head+.025,z,.29,.10,.31);
   }
   // The characteristic projecting shoulder stones and narrow framed
   // vertical inscription panels; both sides of the bridge receive them.
   for(const sign of [-1,1]){
    const x=sign*inner*.70,y=.10+(rise+.43)*Math.sqrt(1-(x/(inner+.43))**2)+.12;
    box(p,bm.rock,x,Math.min(y,top(x)-.29),z+side*.10,.32,.24,.32);
    const px=sign*(inner+.42),lo=.72,hi=Math.min(2.78,top(px)-.16),h=hi-lo;
    if(h>.50){box(p,bm.stone,px,(lo+hi)*.5,z+side*.080,.30,h,.14);box(p,bm.path,px,(lo+hi)*.5,z+side*.162,.21,h-.14,.035);}
   }
   continue;
  }
  if(solid){const cap=referenceBridge?.47:.52;bridgeBand(p,top,outer,z,.07,cap,.20,bm.stone);bridgeBand(p,top,outer,z,cap,cap+.15,.29,bm.rock);}
  else{bridgeBand(p,top,outer,z,.12,.25,.16,rail);bridgeBand(p,top,outer,z,.68,.81,.15,rail);}
  const N=Math.max(5,Math.ceil(W/1.45));for(let i=0;i<=N;i++){const x=-outer+i*W/N,y=top(x);if(!solid||i===0||i===N||i%3===0){const ph=referenceBridge?.69:.84;box(p,kind==='timber'?m.beam:rail,x,y+ph*.5,z,.20,ph,.23);box(p,bm.rock,x,y+ph+.02,z,.26,.10,.27);}if(!solid&&i<N){for(const u of [.32,.65]){const xx=x+W/N*u;box(p,rail,xx,top(xx)+.44,z,.057,.46,.08);}}}
 }
 if(spec.zigzag){
  const wings=[],origin=ringPoint(loc(s,0,0)),invYaw=-yawFor(s)-LOTUS_BRIDGE_ANGLE;
  for(const plan of lotusWingPlan(half)){
   const side=plan.side,start=outer+2.25,last=plan.points.at(-1),endY=side>0?landY(LOTUS_PAGODA_S,1,LOTUS_PAGODA_ENTRY.off)+LOTUS_PAGODA_ENTRY.landingY:landY(last.s,side,.65)+.10,points=[v3(side*start,1.02,0)];
   for(let i=1;i<plan.points.length;i++){const q=plan.points[i],u=i/(plan.points.length-1),y=1.02+(endY-1.02)*u;points.push(ringPoint(loc(q.s,q.off,y)).sub(origin).applyAxisAngle(v3(0,1,0),invYaw));}
   wings.push(points);
   for(let i=0;i<points.length;i++){
    const a=points[i];box(p,bm.stone,a.x,a.y-.10,a.z,1.92,.22,1.92);box(p,bm.stone,a.x,(a.y-2.1)*.5,a.z,.64,a.y+2.1,.64);
    if(i===points.length-1)continue;const b=points[i+1],d=b.clone().sub(a),len=Math.hypot(d.x,d.z),yaw=-Math.atan2(d.z,d.x),mid=a.clone().lerp(b,.5),width=1.76;
    box(p,(i%3===1?bm.rock:bm.path),mid.x,mid.y-.10,mid.z,len+.22,.22,width,0,yaw,Math.atan2(d.y,len));const norm=v3(-d.z,0,d.x).normalize();
    for(const sg of [-1,1]){const aa=a.clone().addScaledVector(norm,sg*.82),bb=b.clone().addScaledVector(norm,sg*.82);rod(p,bm.stone,aa.clone().add(v3(0,.60,0)),bb.clone().add(v3(0,.60,0)),.065);rod(p,bm.stone,aa.clone().add(v3(0,.14,0)),bb.clone().add(v3(0,.14,0)),.043);
     for(let k=0;k<=Math.ceil(len/.91);k++){const c=aa.clone().lerp(bb,k/Math.ceil(len/.91));box(p,bm.stone,c.x,c.y+.34,c.z,.105,.67,.11);}}
    // Intermediate stone piers under the lengthened spans.
    const n=Math.ceil(len/3.5);for(let j=1;j<n;j++){const q=a.clone().lerp(b,j/n);box(p,bm.stone,q.x,(q.y-2.2)*.5,q.z,.50,q.y+2.2,.50);}
   }
  }
  for(const side of [-1,1])box(p,bm.stone,side*(outer-.40),-.68,0,1.12,2.9,depth+.38);
  const walk=[...wings[0].slice().reverse(),...Array.from({length:33},(_,i)=>{const x=-outer+2*outer*i/32;return v3(x,top(x)+.11,0);}),...wings[1]];
  const cumulative=[0];for(let i=1;i<walk.length;i++)cumulative.push(cumulative[i-1]+walk[i].distanceTo(walk[i-1]));p.userData.zigzagWalk={walk,cumulative,total:cumulative.at(-1)};
 }
 if(spec.transition){
  // Three joined timber gallery roofs, raised centre and lower wings,
  // open between the columns so moving pedestrians remain visible.
  const span=W*.88,postZ=depth*.38,roofMat=residentialTile;
  const sections=[{a:-span*.5,b:-span*.18,raised:false},{a:-span*.18,b:span*.18,raised:true},{a:span*.18,b:span*.5,raised:false}];
  for(const section of sections){
   const {a,b,raised}=section,mid=(a+b)*.5,width=b-a,deckHeight=Math.max(top(a),top(mid),top(b)),eave=deckHeight+2.43+(raised?.40:0),rise=raised?1.00:.78;
   const gallery=new THREE.Group();gallery.position.x=mid;p.add(gallery);
   roof(gallery,width-.40,depth+.30,eave,rise,roofMat);
   // Fascia, linked wooden ceiling joists and round glazed tile ends.
   for(const z of [-depth*.56,depth*.56]){
    box(gallery,m.dark,0,eave-.095,z,width+.40,.20,.18);
    for(let j=0;j<=Math.ceil(width/.20);j++){const x=(j/Math.ceil(width/.20)-.5)*width;rod(gallery,m.roof[1],v3(x,eave+.015,z*.96),v3(x,eave+.085,z*1.085),.052);}
   }
   const nb=Math.ceil(width/1.20);
   for(let j=0;j<=nb;j++){const xx=a+width*j/nb+(j===0?.10:j===nb?-.10:0),y=top(xx)+.075;
    for(const z of [-postZ,postZ]){
     // Columns terminate against their own roof bay, not floating in air.
     box(p,m.dark,xx,(y+eave-.12)*.5,z,.20,eave-y-.12,.22);
     box(p,bm.stone,xx,y+.085,z,.32,.17,.34);
     box(p,m.beam,xx,eave-.23,z,.40,.16,.31);
     for(const d of [-1,1])rod(p,m.beam,v3(xx,eave-.52,z),v3(xx+d*.23,eave-.26,z),.047);
    }
    box(p,m.beam,xx,eave-.21,0,.13,.19,depth*.89);
   }
   for(const z of [-postZ,postZ]){
    box(p,m.dark,mid,eave-.19,z,width+.08,.18,.19);
    // Repeating square lattice below the opening, leaving clear heads and
    // shoulders for the pedestrians visible from water.
    const cells=Math.ceil(width/.45);for(let j=0;j<cells;j++){const xx=a+(j+.5)*width/cells,yy=top(xx)+.47;
     box(p,m.beam,xx,yy,z,.055,.49,.075);
     box(p,m.beam,xx,yy+.125,z,width/cells*.80,.055,.075);
     box(p,m.beam,xx,yy-.125,z,width/cells*.80,.055,.075);
    }
   }
   if(raised)for(const z of [-postZ,postZ]){box(p,m.warm,mid,eave-.47,z,1.74,.34,.085);for(const xx of [mid-width*.36,mid+width*.36])lantern(p,xx,eave-.72,z,.55,false,true);}
  }
 }else if(kind==='covered'){
  const span=W*.65,roofY=top(0)+2.48;
  for(const xx of [-span*.46,-span*.15,span*.15,span*.46])for(const z of [-depth*.43,depth*.43]){const bottom=top(xx)+.10;box(p,rich?m.maroon:m.dark,xx,(bottom+roofY)/2,z,.22,roofY-bottom,.22);box(p,bm.stone,xx,bottom+.06,z,.30,.16,.30);}
  roof(p,span+.42,depth+.48,roofY,rich?1.12:.82,m.roof[rich?1:0]);
  if(rich){for(const xx of [-span*.35,0,span*.35])for(const z of [-depth*.46,depth*.46])lantern(p,xx,roofY-.28,z,.72,false,true);for(const xx of [-span*.46,span*.46])for(const z of [-depth*.43,depth*.43])box(p,m.warm,xx,roofY-.04,z,.36,.17,.34);}
 }
 if(spec.transition||spec.flowerCrossing||spec.peachFootbridge){
  // This unusually detailed bridge is static. Merge each compatible set
  // of wood, tile and stone meshes into one draw call per material/layout.
  p.updateMatrixWorld(true);const inverse=p.matrixWorld.clone().invert(),batches=new Map();
  p.traverse(o=>{if(!o.isMesh||o.userData?.lanternGlow||Array.isArray(o.material))return;
   const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(inverse.clone().multiply(o.matrixWorld));
   if(spec.peachFootbridge&&peachPaintedMaterials.has(o.material))mapPeachBridgeGrain(g);
   let layouts=batches.get(o.material);if(!layouts)batches.set(o.material,layouts=new Map());
   const key=Object.keys(g.attributes).sort().join(',');let entry=layouts.get(key);if(!entry)layouts.set(key,entry=[]);entry.push({o,g});
  });
  for(const [material,layouts] of batches)for(const list of layouts.values()){
   if(list.length>1||(spec.peachFootbridge&&peachPaintedMaterials.has(material))){const combined=mergeGeometries(list.map(v=>v.g),false);if(combined){p.add(new THREE.Mesh(combined,material));for(const {o} of list)o.removeFromParent();}}
   for(const {g} of list)g.dispose();
  }
 }
 placeRingObject(p);p.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});scene.add(p);bridgePlatforms.push({p,s,kind});
}
// Unequal buildings and layered terrace rows, with occasional landmark pavilions.
const pavilionSites=[];
function pavilion(s,side){
 pavilionSites.push({s,side});houseFootprints.push({s,side,w:6.7,lo:1.8,hi:7.0});
 settlementStats.front++;
 const p=new THREE.Group();p.userData.buildingLevel=0;p.userData.buildingSide=side;p.position.copy(loc(s,side*(half(s)+4.4),bankH(s,side)+.48));p.rotation.y=side<0?PI/2:-PI/2;p.scale.set(1.08,1.19,1.05);
 box(p,m.stone,0,-.18,0,5.7,.65,4.5);box(p,m.board,0,.12,0,5.35,.18,4.10);
 for(const x of [-2.35,0,2.35])for(const z of [-1.75,1.75]){box(p,m.dark,x,1.75,z,.23,3.35,.23);box(p,m.stone,x,.25,z,.42,.39,.42);box(p,m.dark,x,3.18,z,.52,.18,.43);}
 for(const z of [-1.75,1.75]){box(p,m.dark,0,3.04,z,5.05,.28,.24);box(p,m.beam,0,.73,z,5,.095,.13);}
 roof(p,5.55,4.20,3.37,1.58,m.roof[1]);const roof2=new THREE.Group();roof2.position.y=4.22;p.add(roof2);box(roof2,m.beam,0,.40,0,2.5,.78,2.5);roof(roof2,2.8,2.6,.86,.85,m.roof[0],{width:2.5,depth:2.5,top:.79,material:m.beam});
 lantern(p,-1.55,2.28,1.90,1.15);lantern(p,1.55,2.28,1.90,1.15);for(let j=0;j<4;j++)box(p,m.stone,0,-.23*j,2.2+j*.34,3.65,.20,.39);batch(p);
}
for(const side of [-1,1]){
 let ss=2,seq=0;
 while(ss<SECTOR-5){
  const w=rr(4.25,7.9),d=rr(4.3,6.6),mid=ss+w/2;
  const isDock=docks.some(q=>q.side===side&&Math.abs(mid-q.s)<w*.52+2.8);
  const isBridge=[36,112,202].some(q=>Math.abs(mid-q)<w*.52+2.35);
  const plaza=side<0?mid>65&&mid<84:mid>145&&mid<163;
  if(!isDock&&!isBridge&&!plaza&&ss+w<SECTOR-1){
   const style=seq%5,stories=style===2&&w>6.8&&rnd()<.26?3:style===4?1:(rnd()<.30?1:2);
   if(seq===5||seq===25)pavilion(mid,side);else house(mid,side,w,d,stories,style,0);
   if(seq%5===2)shoreDetails(mid+w*.5+1.65,side,0);
   else if(seq%3===0)shoreDetails(mid,side,1);
   if(seq%4===1){const q=mid+w*.48+.40;if(seq%8===1)baseTreeQueue.push({s:q,side,off:.68,willow:true});else baseTreeQueue.push({s:q,side,off:.90,flower:seq%7===0,scale:rr(.90,1.22)});}
  }else if(!plaza&&(isDock||seq%2===0)){baseTreeQueue.push({s:mid+side*1.4,side,off:2.20,willow:true});}
  ss+=w+(seq%5===2?3.30:rr(.18,.66));seq++;
 }
 // Continuous layers behind the houses, staggered towers and rooftops visible over the waterfront.
 let back=1;while(back<SECTOR-6){let w=rr(5.6,10.2),mid=back+w/2;
   house(mid,side,w,rr(5.0,7.8),rnd()<.11&&w>7.4?3:2,0,rr(9.1,11.1));back+=w+rr(.5,1.2);
 }
 let far=1;while(far<SECTOR-9){let w=rr(7.0,12.8),mid=far+w/2;
   house(mid,side,w,rr(6.5,9.5),rnd()<.12&&w>8.5?3:2,0,rr(19.0,23.5));far+=w+rr(2.0,4.0);
 }
 for(let i=0;i<15;i++){const q=rr(1,SECTOR-1);baseTreeQueue.push({s:q,side,off:rr(7.5,10),flower:rnd()<.22,scale:rr(1.0,1.55)})}
}
baseTreeQueue.push({s:2,side:-1,off:1,scale:1.32},{s:5,side:1,off:1.4,flower:true,scale:1.20},{s:19,side:1,off:.83,willow:true});
function safeTreeSpot(q){
 const options=[0,-1.5,1.5,-3.0,3.0,-4.5,4.5,-6,6];
 for(const ds of options){const ss=q.s+ds;if(ss<1||ss>SECTOR-1)continue;
  const off=q.off;
  if(houseFootprints.some(h=>h.side===q.side&&Math.abs(h.s-ss)<h.w*.5+1.65&&off>h.lo-1.0&&off<h.hi+1.0))continue;
  if([36,112,202].some(b=>Math.abs(ss-b)<4.5)||docks.some(d=>d.side===q.side&&Math.abs(d.s-ss)<3.5))continue;
  return {ss,off};
 }return null;
}
const resolvedBaseTrees=baseTreeQueue.map(q=>({q,at:safeTreeSpot(q)})).filter(v=>v.at);
const referenceWillowTarget=resolvedBaseTrees.filter(v=>v.q.willow&&v.q.side===1&&v.at.ss>=57&&v.at.ss<=102).sort((a,b)=>Math.abs(a.at.ss-81)-Math.abs(b.at.ss-81))[0];
let referenceWillow=null;const preservedWillows=[];
for(const item of resolvedBaseTrees){const {q,at}=item;
 if(item===referenceWillowTarget){
  const original=willow(at.ss,q.side,at.off,true),source=emitters.pop();
  // The old tree was shared by repeated scenery sectors. Keep those
  // original copies, but the first old-town reach has its own unique tree.
  for(let k=1;k<SECTORS;k++){const ss=at.ss+k*SECTOR;if(isOpenPark(ss,4,q.side))continue;const c=original.clone(true);c.position.copy(loc(ss,q.side*(half(ss)+at.off),landY(ss,q.side,at.off)+.02));placeRingObject(c);c.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});scene.add(c);preservedWillows.push({o:c,at:ss});
   if(source)emitters.push({...source,id:emitters.length,s:ss,x:q.side*(half(ss)+at.off),y:source.y+landY(ss,q.side,at.off)-landY(at.ss,q.side,at.off),period:ROUTE_LENGTH,canopy:source.canopy.map(t=>({...t,s:t.s+k*SECTOR,x:t.x+q.side*(half(ss)-half(at.ss))})),perches:(source.perches||[]).map(t=>({...t,s:t.s+k*SECTOR,x:t.x+q.side*(half(ss)-half(at.ss)),y:t.y+landY(ss,q.side,at.off)-landY(at.ss,q.side,at.off)}))});
  }
  referenceWillow=mirroredReferenceWillow(at.ss,at.off);
 }else if(q.willow)willow(at.ss,q.side,at.off);else tree(at.ss,q.side,at.off,q.flower,q.scale||1);
}
if(!referenceWillow)referenceWillow=mirroredReferenceWillow(82,.72);

for(const side of [-1,1]){
 wallStrip(side);
 const bands=[0,.35,.7,1.05,1.4,1.75,2.10,2.45,2.8,3.15,3.6,4.4,5.6,7.75,15,24,65];
 for(let i=1;i<bands.length;i++)strip(side,bands[i-1],bands[i],0,bands[i]<=3.15||bands[i-1]===7.75?m.path:bands[i]<=7.75?m.rock:m.ground);
}
function makeWeeds(){
 let seed=27181;const r=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},rg=(a,b)=>a+(b-a)*r();
 const P=[],C=[],I=[];
 for(let i=0;i<17;i++){const a=r()*TAU,h=rg(.10,.46),lean=rg(.035,.22),w=rg(.018,.050),base=v3(rg(-.09,.09),0,rg(-.09,.09)),col=new THREE.Color(['#4a7430','#6f8238','#778d43','#3c632f'][i%4]);const b=P.length/3;
  for(let j=0;j<=5;j++){const q=j/5,radius=lean*q*q,ww=w*Math.pow(1-q,.64)+.001;const x=base.x+Math.cos(a)*radius,y=h*q*(1-.17*q*q),z=base.z+Math.sin(a)*radius;
   for(const sg of [-1,1]){P.push(x+sg*Math.sin(a)*ww,y,z-sg*Math.cos(a)*ww);let shade=.63+.42*q;C.push(col.r*shade,col.g*shade,col.b*shade);}
   if(j<5){const u=b+j*2;I.push(u,u+1,u+2,u+1,u+3,u+2)}
  }
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
 const items=[];for(const side of [-1,1])for(let i=0;i<420;i++){
  let ss=rg(.2,SECTOR-.2);if(stairSites.some(q=>q.side===side&&Math.abs(q.s-ss)<2.1)||docks.some(q=>q.side===side&&Math.abs(q.s-ss)<2.6))continue;
  const wall=r()<.13,d=wall?-.018:rg(.09,.62),y=wall?rg(.11,Math.max(.12,bankH(ss,side)-.09)):terrainY(ss,side,d);
  const count=r()<.25?3:1;for(let j=0;j<count;j++)items.push({ss:ss+rg(-.13,.13),offset:side*(half(ss)+d),y,rot:rg(0,TAU),sc:rg(.55,1.25),wall,side});
 }
 const inst=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1.,side:THREE.DoubleSide}),items.length),o=new THREE.Object3D();
 for(let i=0;i<items.length;i++){const q=items[i];o.position.copy(loc(q.ss,q.offset,q.y));o.rotation.set(q.wall?rg(-.4,.4):0,q.rot,q.wall?-q.side*.88:0);o.scale.set(q.sc,q.sc,q.sc);o.updateMatrix();inst.setMatrixAt(i,o.matrix);}
 inst.userData.bankBuilt=true;inst.receiveShadow=true;inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();scene.add(inst);architectureStats.weedClumps=items.length;
}
makeWeeds();
docks.forEach(dock);const wallFlora=makeWallPlants(scene,seamPlantSites);architectureStats.mossPatches=wallFlora.moss;architectureStats.ferns=wallFlora.ferns;architectureStats.vines=wallFlora.vines;architectureStats.maidenhair=wallFlora.maidenhair;
finishBatches();
const originalChunks=staticChunks.slice(),chunkByGroup=new Map(originalChunks.map(q=>[q.group,q]));
const staticBase=scene.children.filter(o=>o.isMesh||chunkByGroup.has(o)),wideSectorMeshes=[...preservedWillows,{o:referenceWillow.p,at:referenceWillow.s}];
const templeOchre=aged(mat("#c9ad67",plaster),0);
const commercePlaster=aged(mat('#b47759',plaster),0),commerceCream=aged(mat('#d2b38b',plaster),0),commerceBrick=aged(mat('#ad7964',bluebrick),2);
const commerceRed=mat('#8c342b',wood),commerceDeep=mat('#512522',wood),commerceGold=mat('#a5814e',wood),homeBlack=aged(mat('#474f52',tile,{side:THREE.DoubleSide}),1);
const residentialWall=mat('#f6f3e8',null,{roughness:.96,emissive:'#c9c5b4',emissiveIntensity:.065}),residentialTile=aged(mat('#343c40',tile,{side:THREE.DoubleSide}),1);
residentialWall.onBeforeCompile=sh=>{sh.vertexShader='varying vec3 limeWorld;\n'+sh.vertexShader;sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n limeWorld=(modelMatrix*vec4(position,1.)).xyz;');sh.fragmentShader='varying vec3 limeWorld;\n'+sh.fragmentShader;sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n vec2 p=vec2(limeWorld.x+limeWorld.z*.71,limeWorld.y);float n=.5+.20*sin(p.x*1.29+p.y*.88)+.17*sin(p.x*6.7-p.y*3.3)+.10*sin(p.x*17.7+p.y*9.3);float damp=(1.-smoothstep(.75,3.1,limeWorld.y))*smoothstep(.45,.8,n);diffuseColor.rgb*=.89+.13*n;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.30,.23),damp*.30);');};residentialWall.customProgramCacheKey=()=> 'bright-limewhite66';
// Selected front-row houses echo the weathered lime walls in the
// Pingjiang reference. Keep the original white silhouette and local
// wooden doors, window geometry, roof shape and building footprint.
const riverPatinaWall=residentialWall.clone();
{
 const prior=residentialWall.onBeforeCompile;
 riverPatinaWall.onBeforeCompile=sh=>{
  prior.call(riverPatinaWall,sh);
  sh.fragmentShader=`float patinaHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float patinaNoise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(patinaHash(i),patinaHash(i+vec2(1.,0.)),u.x),mix(patinaHash(i+vec2(0.,1.)),patinaHash(i+vec2(1.,1.)),u.x),u.y);}
  `+sh.fragmentShader;
  sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 pp=vec2(limeWorld.x+limeWorld.z*.73,limeWorld.y);
   float coarsePatina=patinaNoise(pp*.61+vec2(7.1,2.5))*.59+patinaNoise(pp*1.67)*.30+patinaNoise(pp*7.4)*.11;
   float dampPatina=1.-smoothstep(2.6,6.0,pp.y);
   float wornPatina=smoothstep(.39,.68,coarsePatina+dampPatina*.12);
   float dripPatina=smoothstep(.58,.86,patinaNoise(pp*vec2(3.7,.42))*.74+patinaNoise(pp*.82)*.26);
   float finePatina=patinaNoise(pp*27.);
   vec3 limePatina=mix(vec3(.19,.21,.195),vec3(.41,.40,.35),finePatina);
   diffuseColor.rgb=mix(diffuseColor.rgb,limePatina,wornPatina*(.34+.29*dampPatina));
   diffuseColor.rgb*=1.-dripPatina*(.11+.15*dampPatina);
  `);
 };
 riverPatinaWall.customProgramCacheKey=()=> 'old-town-lime-peeling12512';
}
function maskNaturalBank(o,k){
 if((!o.userData.bankBuilt&&!o.userData.terrainStrip)||!o.geometry?.attributes.position)return;
 if(o.isInstancedMesh){const mtx=new THREE.Matrix4(),v=new THREE.Vector3(),rot=new THREE.Quaternion(),sc=new THREE.Vector3();const keep=[];for(let i=0;i<o.count;i++){o.getMatrixAt(i,mtx);mtx.decompose(v,rot,sc);const ss=Math.atan2(-v.z,v.x+RADIUS)*RADIUS+k*SECTOR;if(shorelineNaturalReach(ss)<.04)keep.push(mtx.clone());}o.count=keep.length;keep.forEach((m,i)=>o.setMatrixAt(i,m));o.instanceMatrix.needsUpdate=true;if(keep.length)o.computeBoundingSphere();return;}
 const raw=o.geometry,p=raw.attributes.position,ix=raw.index,kept=[],n=ix?ix.count:p.count;
 for(let i=0;i<n;i+=3){const a=ix?ix.getX(i):i,b=ix?ix.getX(i+1):i+1,c=ix?ix.getX(i+2):i+2;
  const x=(p.getX(a)+p.getX(b)+p.getX(c))/3,z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3,ss=Math.atan2(-z,x+RADIUS)*RADIUS+k*SECTOR;
  const marketReplace=o.userData.terrainStrip&&o.userData.bankMin<15&&mod(ss,ROUTE_LENGTH)>785.8&&mod(ss,ROUTE_LENGTH)<862.2;const templeReplace=o.userData.terrainStrip&&o.userData.bankMin>=3.15&&o.userData.bankMin<15&&mod(ss,ROUTE_LENGTH)>337&&mod(ss,ROUTE_LENGTH)<457.5;const peachReplace=o.userData.terrainStrip&&o.userData.bankMin>=3.6&&o.userData.bankMin<24&&mod(ss,ROUTE_LENGTH)>463&&mod(ss,ROUTE_LENGTH)<605;const marshCountryReplace=o.userData.terrainStrip&&o.userData.bankMin>=3.15&&mod(ss,ROUTE_LENGTH)>1548&&mod(ss,ROUTE_LENGTH)<1964;const flowerReplace=o.userData.terrainStrip&&o.userData.bankMin>=15&&mod(ss,ROUTE_LENGTH)>1318&&mod(ss,ROUTE_LENGTH)<1546;
  if((!o.userData.bankBuilt||(shorelineNaturalReach(ss)<.04&&!templeReplace&&!peachReplace&&!marketReplace&&!marshCountryReplace))&&!flowerReplace&&!(o.userData.terrainStrip&&o.userData.bankMin>=15))kept.push(a,b,c);
 }
 if(kept.length===n)return;const g=raw.clone();g.setIndex(kept);g.computeBoundingSphere();o.geometry=g;if(!kept.length){o.visible=false;o.castShadow=false;}
}
function oldTownSoftGround(src){
 const mt=src.clone(),prior=src.onBeforeCompile,key=src.customProgramCacheKey();
 mt.onBeforeCompile=sh=>{prior.call(mt,sh);
  sh.uniforms.townGroundPath={value:m.path.color};sh.uniforms.townGroundRock={value:m.rock.color};
  sh.vertexShader='varying vec3 townSoilPosition;varying vec2 townSoilUV;\n'+sh.vertexShader;
  sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n townSoilPosition=(modelMatrix*vec4(position,1.)).xyz;townSoilUV=uv;');
  sh.fragmentShader='varying vec3 townSoilPosition;varying vec2 townSoilUV;uniform vec3 townGroundPath,townGroundRock;\n'+sh.fragmentShader;
  sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float townAt=mod(atan(-townSoilPosition.z,townSoilPosition.x+318.3098861838)*318.3098861838+2000.,2000.);
   float townDist=townSoilUV.x/.4;
   float townZone=1.-smoothstep(174.,190.,townAt);
   float townWarp=.31*sin(townAt*.57+townDist*.52)+.18*sin(townAt*1.39-townDist*.91)+.10*cos(townAt*2.73);
   float townEdge=min(abs(townDist-3.15),abs(townDist-7.75));
   float townSoft=townZone*(1.-smoothstep(.24,1.02,townEdge));
   float townRock=smoothstep(2.64,3.70,townDist+townWarp)*(1.-smoothstep(7.18,8.36,townDist+townWarp));
   vec3 townTint=mix(townGroundPath,townGroundRock,townRock);
   vec3 townFine=texture2D(map,vMapUv).rgb;
   vec3 townBlur=(texture2D(map,vMapUv+vec2(.029,.012)).rgb+texture2D(map,vMapUv+vec2(-.023,.019)).rgb+texture2D(map,vMapUv+vec2(.009,-.033)).rgb+texture2D(map,vMapUv+vec2(-.013,-.020)).rgb)*.25;
   vec3 townBlend=townTint*mix(townFine,townBlur,.44)*(.95+.09*sin(townAt*.71+townDist*1.9));
   diffuseColor.rgb=mix(diffuseColor.rgb,townBlend,townSoft);
  `);
  sh.fragmentShader=sh.fragmentShader.replace('#include <clearcoat_normal_fragment_begin>','normal=normalize(mix(normal,nonPerturbedNormal,townSoft*.36));\n#include <clearcoat_normal_fragment_begin>');
 };
 mt.customProgramCacheKey=()=>key+'_oldtownSoftGround12515';return mt;
}
// One local material treatment for the Lotus exit/Red Maple entrance.
// Use the real Willow Bank photo turf, following existing ground shape.
// No painted-in hard dark strips: the directional sun shadow map supplies
// the stable dapple of the actual neighboring foliage.
const mapleTurfCache=new Map();
const mapleShadeCanvas=document.createElement('canvas');mapleShadeCanvas.width=2048;mapleShadeCanvas.height=640;
const mapleShadeAtlas=new THREE.CanvasTexture(mapleShadeCanvas);mapleShadeAtlas.minFilter=THREE.LinearFilter;mapleShadeAtlas.magFilter=THREE.LinearFilter;mapleShadeAtlas.generateMipmaps=false;
// Sun-project the real crown sprays into a stationary ground texture.
function bakeMapleDapple12520(){
 const c=mapleShadeCanvas.getContext('2d'),W=mapleShadeCanvas.width,H=mapleShadeCanvas.height;
 c.fillStyle='#000';c.fillRect(0,0,W,H);c.globalCompositeOperation='screen';
 const xScale=W/300,yScale=H/160;
 for(const e of emitters){
  if(e.period!==ROUTE_LENGTH||e.s<1048||e.s>1330||!e.canopy?.length)continue;
  for(let j=0;j<e.canopy.length;j+=2){
   const q=e.canopy[j],p=ringPoint(loc(q.s,q.x,q.y)),hit=p.clone();let ground=Math.max(0,q.y-8);
   for(let n=0;n<6;n++){
    hit.copy(p).addScaledVector(SUN_DIR,-Math.max(0,p.y-ground)/SUN_DIR.y);
    const v=logicalPoint(hit,q.s),ss=-v.z,off=v.x-center(ss),d=Math.abs(off)-half(ss);
    ground=.36*ground+.64*(d>0?landY(ss,Math.sign(off),d):0);
   }
   const v=logicalPoint(hit,q.s),ss=-v.z,xx=(ss-1035)*xScale,yy=(80-v.x)*yScale;
   if(xx<-20||xx>W+20||yy<-20||yy>H+20)continue;
   const k=treeNoise(e.s,e.side||1,j+471),rad=.36+.71*k;
   c.save();c.translate(xx,yy);c.scale(xScale,yScale);
   c.rotate((k-.5)*2.3);c.scale(1.0+.35*k,.58+.3*k);
   const g=c.createRadialGradient(0,0,.05,0,0,rad);
   g.addColorStop(0,'rgba(255,255,255,.49)');g.addColorStop(.38,'rgba(255,255,255,.39)');g.addColorStop(.77,'rgba(255,255,255,.15)');g.addColorStop(1,'rgba(255,255,255,0)');
   c.fillStyle=g;c.fillRect(-rad,-rad,rad*2,rad*2);c.restore();
  }
 }
 c.globalCompositeOperation='source-over';mapleShadeAtlas.needsUpdate=true;
}
const maplePaving12522=(()=>{
 const cv=document.createElement('canvas');cv.width=cv.height=512;const c=cv.getContext('2d');let seed0=12522081;const r=()=>{seed0=(Math.imul(seed0,1664525)+1013904223)>>>0;return seed0/4294967296;};
 c.fillStyle='#4e4a3f';c.fillRect(0,0,512,512);
 for(let row=0;row<6;row++){
  const y=row*512/6,h=512/6,offset=r()*80,segments=[];let x=0;
  for(let i=0;i<5;i++){const end=i===4?512:x+(512-x)/(5-i)*(.70+r()*.62);segments.push({x,w:end-x,k:r(),dx:(r()-.5)*10,dy:(r()-.5)*8});x=end;}
  for(const q of segments)for(const shift of [-512,0,512]){
   const a=q.x+offset+shift,b=a+q.w;c.save();c.beginPath();c.moveTo(a+1.4,y+1.5);c.lineTo(b-1.7,y+1.5);c.lineTo(b+q.dx-1.4,y+h*.55+q.dy);c.lineTo(b-1.4,y+h-1.7);c.lineTo(a+1.4,y+h-1.7);c.lineTo(a+q.dx+1.5,y+h*.55);c.closePath();c.clip();
   c.fillStyle='#8b8875';c.fillRect(a-15,y-5,q.w+30,h+10);c.globalAlpha=.82;c.drawImage(dryRock.image,a-24+q.k*13,y-11,q.w+48,h+22);c.globalAlpha=.16+q.k*.15;c.fillStyle=q.k>.52?'#a49b82':'#696d60';c.fillRect(a-15,y-5,q.w+30,h+10);c.restore();
   c.strokeStyle='rgba(217,207,183,.22)';c.lineWidth=1;c.beginPath();c.moveTo(a+3,y+3);c.lineTo(b-3,y+3);c.stroke();
  }
 }
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
})();
// Irregular weathered stepping-stone cutouts for the Ginkgo river trail.
// Transparent spaces stay golden leaf litter, not rectangular mortar.
const templeStepping12522=(()=>{
 const cv=document.createElement('canvas');cv.width=1536;cv.height=384;const c=cv.getContext('2d');let state=12523971;const r=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 function stone(x,y,rx,ry,a){
  // Atlas X runs along the path; Y crosses it. Retain the same original
  // radial contour and RNG, but make the long axis transverse.
  rx*=.89;ry*=1.40;
  const edge=Math.hypot(rx*Math.sin(a),ry*Math.cos(a))*1.015;
  y=Math.max(edge+2,Math.min(384-edge-2,y));
  const tint=r(),outline=Array.from({length:9},(_,k)=>{const ang=k/9*TAU,rad=.82+r()*.21;return [rx*Math.cos(ang)*rad,ry*Math.sin(ang)*rad];});
  for(const dx of [-1536,0,1536]){
   c.save();c.translate(x+dx,y);c.rotate(a);c.beginPath();outline.forEach(([u,v],k)=>k?c.lineTo(u,v):c.moveTo(u,v));c.closePath();c.clip();
   c.fillStyle='#817d70';c.fillRect(-rx-6,-ry-6,rx*2+12,ry*2+12);c.globalAlpha=.90;c.drawImage(dryRock.image,-rx-13,-ry-13,rx*2+26,ry*2+26);c.globalAlpha=.18;c.fillStyle=tint>.5?'#a8a28a':'#6b7168';c.fillRect(-rx-4,-ry-4,rx*2+8,ry*2+8);
   c.globalAlpha=.65;c.lineWidth=2.6;c.strokeStyle='#5e5e50';c.stroke();c.restore();
  }
 }
 // Stagger the two rows along the route by half a nominal stone. Each
 // differs in width, length, rotation, spacing and a few missing stones.
 for(let row=0;row<2;row++){
  for(let j=0;j<10;j++){
   const x=(j+.5)*153.6+row*71+(r()-.5)*43,y=row*146+119+(r()-.5)*58;
   if(r()<.10){stone(x,y,51+r()*16,53+r()*15,(r()-.5)*.65);continue;}
   stone(x,y,65+r()*24,68+r()*18,(r()-.5)*.38);
   if(r()<.13)stone(x+64,y+(r()-.5)*55,13+r()*10,10+r()*9,(r()-.5)*.6);
  }
 }
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=4;return t;
})();
// A separate right-bank temple footpath atlas. Its full 20m run is
// authored as irregular longitudinal cells instead of two repeated rows.
// The alpha spaces remain the existing yellow leaf cover, not dark mortar.
const rightTempleStepping12561=(()=>{
 const cv=document.createElement('canvas');cv.width=4096;cv.height=384;const c=cv.getContext('2d');let state=12561083;
 const r=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 const outlines=[
  [[-1,-.53],[-.62,-1],[.43,-.91],[1,-.48],[.91,.58],[.48,1],[-.66,.91],[-.97,.42]],
  [[-1,-.63],[-.24,-1],[.87,-.73],[1,.33],[.31,1],[-.70,.88]],
  [[-.91,-.95],[.58,-1],[1,-.38],[.72,.88],[-.43,1],[-1,.31]],
  [[-1,-.52],[-.51,-1],[.61,-.83],[1,.15],[.74,.81],[0,1],[-.81,.69]],
  [[-.65,-1],[.59,-.96],[1,-.25],[.88,.65],[.13,1],[-.93,.78],[-1,-.10]]
 ];
 function stone(x,y,w,h,a){
  const profile=outlines[Math.floor(r()*outlines.length)],co=Math.cos(a),si=Math.sin(a);
  const points=profile.map(([u,v])=>{const dx=(u+(r()-.5)*.19)*w*.5,dy=(v+(r()-.5)*.17)*h*.5;return [dx*co-dy*si,dx*si+dy*co];});
  // Fit the rotated outline within its allocated stone cell; adjacent
  // pieces cannot overlap, and the narrow leaf-filled joints remain.
  const spanX=Math.max(...points.map(q=>Math.abs(q[0]))),spanY=Math.max(...points.map(q=>Math.abs(q[1]))),fitX=Math.min(1,w*.5/spanX),fitY=Math.min(1,h*.5/spanY);
  const tint=r(),cropX=r(),cropY=r(),crop=.58+r()*.36,img=dryRock.image,iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
  c.save();c.translate(x,y);c.beginPath();points.forEach(([u,v],i)=>i?c.lineTo(u*fitX,v*fitY):c.moveTo(u*fitX,v*fitY));c.closePath();c.clip();
  c.fillStyle='#817d70';c.fillRect(-w*.55,-h*.55,w*1.1,h*1.1);
  c.globalAlpha=.90;c.drawImage(img,cropX*iw*(1-crop),cropY*ih*(1-crop),iw*crop,ih*crop,-w*.56,-h*.56,w*1.12,h*1.12);
  c.globalAlpha=.13+.10*tint;c.fillStyle=tint>.54?'#a8a28a':'#6b7168';c.fillRect(-w*.55,-h*.55,w*1.1,h*1.1);
  c.globalAlpha=.62;c.lineWidth=2.4;c.strokeStyle='#5e5e50';c.stroke();c.restore();
 }
 // Variable lengths, some whole-width slabs and some independently split
 // stones. There is always one substantial tread, never random gravel.
 const lengths=Array.from({length:34},()=>.68+r()*.76),sum=lengths.reduce((a,b)=>a+b,0);let x=0;
 for(let i=0;i<lengths.length;i++){
  const l=lengths[i]/sum*cv.width,margin=5+r()*7,mid=x+l*.5,w=l-margin*2;
  if(r()<.32){
   const seam=166+r()*55,gap=7+r()*13,h1=seam-22-r()*13,h2=362-seam-r()*16;
   stone(mid+(r()-.5)*4,14+h1*.5,w*(.86+r()*.14),h1-gap*.5,(r()-.5)*.45);
   stone(mid+(r()-.5)*4,370-h2*.5,w*(.78+r()*.22),h2-gap*.5,(r()-.5)*.52);
  }else{
   const h=204+r()*112,cy=192+(r()-.5)*(350-h);
   stone(mid,cy,w,h,(r()-.5)*.48);
  }
  x+=l;
 }
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=4;return t;
})();
const mapleFallMicro12522=(()=>{
 const cv=document.createElement('canvas');cv.width=cv.height=512;const c=cv.getContext('2d');let seed0=12522853;const r=()=>{seed0=(Math.imul(seed0,1664525)+1013904223)>>>0;return seed0/4294967296;},palette=['#b5472f','#ca5433','#dc793d','#c15a37','#a84030','#d99152','#b95537'];
 const outline=[[0,-1],[.20,-.39],[.68,-.59],[.51,-.13],[1,-.02],[.57,.31],[.36,.28],[.23,.71],[0,.45],[-.23,.71],[-.36,.28],[-.57,.31],[-1,-.02],[-.51,-.13],[-.68,-.59],[-.20,-.39]];
 for(let j=0;j<350;j++){const x=r()*512,y=r()*512,size=6.2+r()*7.0,a=r()*TAU,color=palette[Math.floor(r()*palette.length)],alpha=.85+r()*.15;for(const dx of [-512,0,512])for(const dy of [-512,0,512]){c.save();c.translate(x+dx,y+dy);c.rotate(a);c.scale(size,size);c.fillStyle=color;c.globalAlpha=alpha;c.beginPath();outline.forEach(([u,v],i)=>i===0?c.moveTo(u,v):c.lineTo(u,v));c.closePath();c.fill();c.strokeStyle='rgba(112,72,43,.65)';c.lineWidth=.10;c.beginPath();c.moveTo(0,-.65);c.lineTo(0,.95);c.stroke();c.restore();}}
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
})();
// Fallen chinaberry blossoms share the meadow's world coordinates; no additional polygons.
const lotusBlossomMicro12559=(()=>{
 const cv=document.createElement('canvas');cv.width=cv.height=512;const c=cv.getContext('2d');let seed=12559081;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const colors=['#c7b7db','#e4d9e8','#af91c0','#e1d6d6','#d1bcd9'];
 for(let i=0;i<690;i++){const x=r()*512,y=r()*512,a=r()*TAU,z=2.8+r()*3.0,col=colors[Math.floor(r()*colors.length)];for(const dx of [-512,0,512])for(const dy of [-512,0,512]){
 c.save();c.translate(x+dx,y+dy);c.rotate(a);c.globalAlpha=.55+r()*.40;c.fillStyle=col;
 const petals=i%4===0?2:5;for(let j=0;j<petals;j++){c.save();c.rotate(j*TAU/5);c.beginPath();c.ellipse(0,z*.78,z*.27,z*.66,0,0,TAU);c.fill();c.restore();}
 if(petals===5){c.fillStyle='#775b8c';c.beginPath();c.ellipse(0,0,z*.37,z*.37,0,0,TAU);c.fill();}c.restore();
 }}
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
})();
const lotusBlossomDensityCanvas12559=document.createElement('canvas');lotusBlossomDensityCanvas12559.width=1024;lotusBlossomDensityCanvas12559.height=512;
const lotusBlossomDensity12559=new THREE.CanvasTexture(lotusBlossomDensityCanvas12559);lotusBlossomDensity12559.minFilter=THREE.LinearFilter;lotusBlossomDensity12559.magFilter=THREE.LinearFilter;lotusBlossomDensity12559.generateMipmaps=false;
function bakeLotusBlossom12559(){
 const cv=lotusBlossomDensityCanvas12559,c=cv.getContext('2d'),w=cv.width,h=cv.height;c.fillStyle='#000';c.fillRect(0,0,w,h);c.globalCompositeOperation='screen';
 const stamp=(at,rad,radius,alpha,stretch=1)=>{const x=(at-780)*w/300,y=(80-rad)*h/160;if(x<0||x>w||y<0||y>h)return;
 c.save();c.translate(x,y);c.scale(w/300,h/160);c.scale(stretch,1);const g=c.createRadialGradient(0,0,.2,0,0,radius);g.addColorStop(0,'rgba(255,255,255,'+alpha+')');g.addColorStop(.45,'rgba(255,255,255,'+alpha*.72+')');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(-radius,-radius,radius*2,radius*2);c.restore();};
 let trees=0,canopyStamps=0;
 for(const e of emitters){if(!e.lotusFlowerLitter12559)continue;trees++;
  // Real flowering crowns, with a gentle downslope spread, not global
  // pink texture painted over unrelated slopes.
  const root=center(e.s)+e.x;stamp(e.s,root,5.9,.91,1.28);stamp(e.s+.7,root-e.side*1.4,5.2,.58,1.34);
  for(let j=0;j<e.canopy.length;j+=4){const q=e.canopy[j];if(q.waterward||Math.abs(q.x)<half(q.s)+.35)continue;stamp(q.s,center(q.s)+q.x,2.0+treeNoise(e.s,e.side,j+12562)*1.2,.24,1.22);canopyStamps++;}
 }c.globalCompositeOperation='source-over';lotusBlossomDensity12559.needsUpdate=true;architectureStats.lotusBlossomFloor12562={trees,canopyStamps};
}
const mapleFallDensityCanvas12522=document.createElement('canvas');mapleFallDensityCanvas12522.width=1536;mapleFallDensityCanvas12522.height=512;
const mapleFallDensity12522=new THREE.CanvasTexture(mapleFallDensityCanvas12522);mapleFallDensity12522.minFilter=THREE.LinearFilter;mapleFallDensity12522.magFilter=THREE.LinearFilter;mapleFallDensity12522.generateMipmaps=false;
function bakeMapleFall12522(){
 const c=mapleFallDensityCanvas12522.getContext('2d'),w=mapleFallDensityCanvas12522.width,h=mapleFallDensityCanvas12522.height;
 c.fillStyle='#000';c.fillRect(0,0,w,h);c.globalCompositeOperation='screen';let trees=0,stamps=0;
 const stamp=(at,rad,size,alpha,stretch)=>{const x=(at-1035)*w/300,y=(80-rad)*h/160;if(x<0||x>w||y<0||y>h)return;c.save();c.translate(x,y);c.scale(w/300,h/160);c.scale(stretch,1);const g=c.createRadialGradient(0,0,.12,0,0,size);g.addColorStop(0,'rgba(255,255,255,'+alpha+')');g.addColorStop(.42,'rgba(255,255,255,'+(alpha*.72)+')');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(-size,-size,size*2,size*2);c.restore();stamps++;};
 for(const e of emitters){if(!e.mapleFall12522)continue;trees++;const root=center(e.s)+e.x;stamp(e.s,root,3.10,.98,1.15);stamp(e.s+.45,root-e.side*.40,5.70,.76,1.32);
  for(let j=0;j<e.canopy.length;j+=3){const q=e.canopy[j];if(q.waterward||Math.abs(q.x)<half(q.s)+.12)continue;stamp(q.s,center(q.s)+q.x,1.65+treeNoise(e.s,e.side,j+775)*1.15,.26,1.18);}}
 c.globalCompositeOperation='source-over';mapleFallDensity12522.needsUpdate=true;architectureStats.mapleFall12522={trees,stamps};
}
function mapleTurfMaterial(src,distanceExpression,wasShadowed){
 let variants=mapleTurfCache.get(src);if(!variants){variants=new Map();mapleTurfCache.set(src,variants);}
 const cacheKey=distanceExpression+'_'+wasShadowed;if(variants.has(cacheKey))return variants.get(cacheKey);
 const mt=src.clone(),prior=src.onBeforeCompile,key=src.customProgramCacheKey();mt.userData.noTerrainBounce=true;mt.userData.mapleTurf12523=true;
 mt.onBeforeCompile=sh=>{prior.call(mt,sh);
  sh.uniforms.mapleWillowColor={value:willowTurfColor};sh.uniforms.lotusBlossomMicro12559={value:lotusBlossomMicro12559};sh.uniforms.lotusBlossomDensity12559={value:lotusBlossomDensity12559};
  sh.uniforms.mapleWillowNormal={value:willowTurfNormal};
  sh.uniforms.mapleShadowAtlas={value:mapleShadeAtlas};
  sh.uniforms.mapleStonePhoto={value:dryRock};sh.uniforms.maplePaving12522={value:maplePaving12522};sh.uniforms.mapleFallMicro12522={value:mapleFallMicro12522};sh.uniforms.mapleFallDensity12522={value:mapleFallDensity12522};
  sh.vertexShader='varying vec3 mapleTurfWorld;varying vec2 mapleTurfBaseUV;\n'+sh.vertexShader;
  sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n mapleTurfWorld=(modelMatrix*vec4(position,1.)).xyz;mapleTurfBaseUV=uv;');
  sh.fragmentShader='varying vec3 mapleTurfWorld;varying vec2 mapleTurfBaseUV;uniform sampler2D mapleWillowColor,mapleWillowNormal,mapleShadowAtlas,mapleStonePhoto,maplePaving12522,mapleFallMicro12522,mapleFallDensity12522,lotusBlossomMicro12559,lotusBlossomDensity12559;\n'+
  `float mapleGrassHash12523(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
    float mapleGrassNoise12523(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(mapleGrassHash12523(i),mapleGrassHash12523(i+vec2(1.,0.)),u.x),mix(mapleGrassHash12523(i+vec2(0.,1.)),mapleGrassHash12523(i+vec2(1.,1.)),u.x),u.y);}
  `+sh.fragmentShader;
  sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float mapleTurfAt=mod(atan(-mapleTurfWorld.z,mapleTurfWorld.x+318.3098861838)*318.3098861838+2000.,2000.);
   float mapleTurfD=${distanceExpression};
   float mapleTurfReach=smoothstep(${distanceExpression==='mapleTurfBaseUV.x/.7'?'846.,868.':'792.,816.'},mapleTurfAt)*(1.-smoothstep(1302.,1320.,mapleTurfAt));
   float mapleTurfZone=mapleTurfReach*(1.-smoothstep(48.,68.,mapleTurfD));
   float mapleShadeZone=smoothstep(1058.,1080.,mapleTurfAt)*(1.-smoothstep(1302.,1320.,mapleTurfAt))*(1.-smoothstep(48.,68.,mapleTurfD));
   float unifiedLotusShade=smoothstep(846.,868.,mapleTurfAt)*(1.-smoothstep(1060.,1086.,mapleTurfAt))*(1.-smoothstep(48.,68.,mapleTurfD));
   float maplePath=${distanceExpression==='mapleTurfBaseUV.x/.7'?'1.':'0.'};
   float mapleShadeRad=length(vec2(mapleTurfWorld.x+318.3098861838,mapleTurfWorld.z))-318.3098861838;
   float mapleDapple=mapleShadeZone>.0001?texture2D(mapleShadowAtlas,clamp(vec2((mapleTurfAt-1035.)/300.,(mapleShadeRad+80.)/160.),0.,1.)).r:0.;
   vec2 turfP=mapleTurfWorld.xz;
   float mapleGrassReach=smoothstep(1070.,1088.,mapleTurfAt)*(1.-smoothstep(1299.,1320.,mapleTurfAt));
   float lotusGrassReach=smoothstep(792.,816.,mapleTurfAt)*(1.-smoothstep(1065.,1087.,mapleTurfAt))*smoothstep(1.95,2.65,mapleTurfD)*(1.-maplePath);
   vec2 turfUV=vec2(mapleTurfAt,mapleTurfD)*.69+vec2(.13*sin(turfP.x*.21+turfP.y*.13),.10*cos(turfP.x*.24-turfP.y*.17));
   vec2 mapleGrassUV=turfP*.35+vec2(.31,.47);
   if(mapleTurfZone>.0001){
    vec3 turfA=texture2D(mapleWillowColor,turfUV).rgb;
    vec3 turfB=texture2D(mapleWillowColor,mat2(.83,-.55,.55,.83)*turfUV*.76+vec2(.38,.71)).rgb;
    float turfMottle=.50+.24*sin(turfP.x*.51+turfP.y*.34)+.17*cos(turfP.y*.59-turfP.x*.23);
    vec3 turfColor=mix(turfA,turfB,.29+.17*turfMottle)*vec3(1.04,.98,1.09)*(.80+.24*turfMottle);
    // The photographic source has very little low-frequency contrast in
    // its mips. Reveal its visible individual blades and organic, irregular
    // clumps of short grass, dried tips, dark soil gaps and greener growth.
    // Never create stripes following the road, nor change the Lotus reach.
    if(mapleGrassReach>.001&&maplePath<.5){
     vec3 photo=mix(texture2D(mapleWillowColor,mapleGrassUV).rgb,texture2D(mapleWillowColor,mat2(.83,-.55,.55,.83)*mapleGrassUV*.81+vec2(.53,.27)).rgb,.32);
     float photoY=dot(photo,vec3(.2126,.7152,.0722));
     float photoRelief=clamp((photoY-.132)*2.55+.132,.043,.55)/max(.042,photoY);
     float tuftNoise=.50*mapleGrassNoise12523(turfP*.48)+.33*mapleGrassNoise12523(turfP*1.12+vec2(4.1,8.3))+.17*mapleGrassNoise12523(turfP*3.7);
     float smallClearings=smoothstep(.37,.73,mapleGrassNoise12523(turfP*.94+vec2(7.8,-3.1)));
     float grassContrast=mix(.67,1.40,smoothstep(.22,.78,tuftNoise));
     vec3 varied=photo*photoRelief*grassContrast*mix(vec3(.94,1.08,.98),vec3(1.46,1.18,.87),smallClearings*.72);
     turfColor=mix(turfColor,varied,mapleGrassReach);
    }
    // Lotus slope: restrained yellow-green grass with fine, non-striping
    // blade detail and a continuous photo-based ground material.
    if(lotusGrassReach>.001){
     vec2 lp=turfP*.61+vec2(.72,.18);
     vec3 fineA=texture2D(mapleWillowColor,lp).rgb;
     vec3 fineB=texture2D(mapleWillowColor,mat2(.85,-.53,.53,.85)*lp*.82+vec2(.27,.64)).rgb;
     vec3 grassPhoto=mix(fineA,fineB,.34);
     float grassY=dot(grassPhoto,vec3(.2126,.7152,.0722));
     float grassFine=clamp((grassY-.132)*2.45+.145,.048,.53)/max(.045,grassY);
     float meadowNoise=.54*mapleGrassNoise12523(turfP*.64)+.32*mapleGrassNoise12523(turfP*1.77+vec2(5.1,2.9))+.14*mapleGrassNoise12523(turfP*4.2);
     vec3 meadowColor=grassPhoto*grassFine*mix(vec3(1.08,1.12,.87),vec3(1.40,1.30,.96),smoothstep(.20,.77,meadowNoise));
     meadowColor*=mix(.73,1.34,smoothstep(.20,.78,meadowNoise));
     turfColor=mix(turfColor,meadowColor,lotusGrassReach*.94);
     float blossomReach=lotusGrassReach*(1.-smoothstep(968.,1002.,mapleTurfAt));
     if(blossomReach>.001){
      float rootFlower=texture2D(lotusBlossomDensity12559,clamp(vec2((mapleTurfAt-780.)/300.,(mapleShadeRad+80.)/160.),0.,1.)).r;
      float blossomPatch=smoothstep(.20,.73,mapleGrassNoise12523(turfP*.79+vec2(1.9,2.4)));
      // Visible blossoms on the tree-lined approach retain clustered color
      // when the tiny individual petals become sub-pixel across the slope.
      float groveEntry=smoothstep(790.,807.,mapleTurfAt)*(1.-smoothstep(855.,872.,mapleTurfAt));
      float blossomDrift=smoothstep(.31,.72,mapleGrassNoise12523(turfP*.29+vec2(5.8,3.2)));
      rootFlower=max(rootFlower,groveEntry*blossomDrift*.73);
      float cover=rootFlower*mix(.38,1.,blossomPatch)*blossomReach;
      vec4 blossom=texture2D(lotusBlossomMicro12559,turfP*.69);
      vec4 blossom2=texture2D(lotusBlossomMicro12559,turfP.yx*vec2(-.89,.89)+vec2(.28,.31));
      // At oblique camera angles the actual tiny petals merge in mipmaps.
      // A restrained dry mauve litter tint represents their aggregate color.
      float carpet=smoothstep(.12,.80,rootFlower)*mix(.46,1.,blossomPatch)*blossomReach;
      turfColor=mix(turfColor,mix(turfColor*vec3(1.10,.94,1.15),vec3(.38,.25,.40),.72),carpet*.69);
      turfColor=mix(turfColor,blossom.rgb,blossom.a*cover);
      turfColor=mix(turfColor,blossom2.rgb,blossom2.a*cover*.85);
     }
    }
    // Replace the stretched near-rock albedo as well as the far slope.
    // A separate flat world-space stone sample keeps the real paths.
    if(maplePath>.5){
    vec2 stUV=turfP*.59+vec2(.16*sin(turfP.y*.27),.13*cos(turfP.x*.33));
    vec3 stonePhoto=texture2D(mapleStonePhoto,stUV).rgb;
    vec3 stonePhoto2=texture2D(mapleStonePhoto,mat2(.80,.60,-.60,.80)*stUV*.82+vec2(.21,.36)).rgb;
    float stoneGrain=dot(mix(stonePhoto,stonePhoto2,.54),vec3(.2126,.7152,.0722));
    vec3 trail=mix(vec3(.115,.116,.085),vec3(.39,.37,.28),smoothstep(.04,.55,stoneGrain));
    turfColor=mix(turfColor,trail,.83);
    float paveZone=smoothstep(1045.,1070.,mapleTurfAt)*(1.-smoothstep(1300.,1320.,mapleTurfAt));
    vec3 pave=texture2D(maplePaving12522,vec2(mapleTurfAt,mapleTurfD)*.36).rgb;
    turfColor=mix(turfColor,pave*vec3(.95,.95,.89),paveZone*.96);
    }
    turfColor=mix(turfColor,turfColor*vec3(1.06,.98,.83),(1.-smoothstep(0.,1.45,mapleTurfD))*.33);
    float leafZone=smoothstep(1070.,1087.,mapleTurfAt)*(1.-smoothstep(1288.,1318.,mapleTurfAt));
    if(leafZone>.001){
     vec2 densityUV=clamp(vec2((mapleTurfAt-1035.)/300.,(mapleShadeRad+80.)/160.),0.,1.);
     float rootDensity=texture2D(mapleFallDensity12522,densityUV).r;
     float leafDrift=.55+.26*sin(turfP.x*.43+turfP.y*.67)+.19*cos(turfP.x*.73-turfP.y*.29);
     float canopy=smoothstep(.015,.75,rootDensity);
     vec2 leafUV=turfP*.36+vec2(.19*sin(turfP.x*.53+turfP.y*.32),.22*cos(turfP.y*.43-turfP.x*.33));
     vec4 leaf=texture2D(mapleFallMicro12522,leafUV);
     float outerDrift=smoothstep(.40,.83,mapleGrassNoise12523(turfP*.88+vec2(-2.6,8.5)));
     float underWeight=mix(.17+.32*outerDrift,.99,canopy)*mix(.61,1.,smoothstep(.16,.83,leafDrift));
     turfColor=mix(turfColor,turfColor*vec3(1.42,.89,.60),canopy*.27*leafZone);
     turfColor=mix(turfColor,leaf.rgb,leaf.a*underWeight*leafZone);
     vec4 rootLeaf=texture2D(mapleFallMicro12522,leafUV.yx*vec2(-1.,1.)+vec2(.327,.681));
     turfColor=mix(turfColor,rootLeaf.rgb,rootLeaf.a*smoothstep(.30,.83,rootDensity)*.91*leafZone);
    }
    diffuseColor.rgb=mix(diffuseColor.rgb,turfColor,mapleTurfZone);
    diffuseColor.rgb*=1.-mapleShadeZone*mapleDapple*.40;
   }
  `);
  sh.fragmentShader=sh.fragmentShader.replace('#include <metalnessmap_fragment>','roughnessFactor=mix(roughnessFactor,.98,mapleTurfZone);\n#include <metalnessmap_fragment>');
  // Match the willow normal map without the hard specular ridges of the
  // underlying old rock. Use derivatives for the local tangent frame.
  sh.fragmentShader=sh.fragmentShader.replace('#include <clearcoat_normal_fragment_begin>',`
   if(mapleTurfZone>.0001){
    vec3 n0=nonPerturbedNormal,dp1=dFdx(-vViewPosition),dp2=dFdy(-vViewPosition);
    vec2 uv1=dFdx(turfUV),uv2=dFdy(turfUV);
    vec3 perp2=cross(dp2,n0),perp1=cross(n0,dp1);
    vec3 T=perp2*uv1.x+perp1*uv2.x,B=perp2*uv1.y+perp1*uv2.y;
    float tbnScale=inversesqrt(max(.00000001,max(dot(T,T),dot(B,B))));
    vec3 tn=mix(texture2D(mapleWillowNormal,turfUV).xyz,texture2D(mapleWillowNormal,mapleGrassUV).xyz,mapleGrassReach*(1.-maplePath));
    if(lotusGrassReach>.001)tn=mix(tn,texture2D(mapleWillowNormal,turfP*.61+vec2(.72,.18)).xyz,lotusGrassReach*.90);
    tn=tn*2.-1.;tn.xy*=mix(mix(.50,.92,mapleGrassReach*(1.-maplePath)),.78,lotusGrassReach);
    vec3 turfNormal=normalize(mat3(T*tbnScale,B*tbnScale,n0)*tn);
    normal=normalize(mix(normal,normalize(mix(turfNormal,n0,maplePath*.68)),mapleTurfZone));
   }
   #include <clearcoat_normal_fragment_begin>
  `);
  sh.fragmentShader=sh.fragmentShader.replace('#include <shadowmap_pars_fragment>',`#include <shadowmap_pars_fragment>
   #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
   float mapleSoftShadow(sampler2D sm,vec2 size,float bias,float intensity,vec4 sc,vec2 world){
    sc.xyz/=sc.w;sc.z+=bias;
    float boundary=min(min(sc.x,1.-sc.x),min(sc.y,1.-sc.y));
    if(boundary<=.002||sc.z<0.||sc.z>1.)return 1.;
    float radius=3.4+.7*sin(world.x*.51+world.y*.29);
    vec2 texel=radius/size;
    float shadow=texture2DCompare(sm,sc.xy,sc.z)*.32;
    // Four samples with actual sun-map coordinates, widened gently to
    // create soft penumbrae, not a repeating baked leaf texture.
    for(int j=0;j<4;j++){
     float a=float(j)*1.5707963+.35;
     vec2 off=vec2(cos(a),sin(a))*texel;
     shadow+=texture2DCompare(sm,sc.xy+off,sc.z)*.17;
    }
    return mix(1.,shadow,.76*intensity*smoothstep(.002,.025,boundary));
   }
   #endif
  `);
  const line='directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;';
  const shadowExpr=wasShadowed?'getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] )':'1.0';
  const shadowCode=`if(directLight.visible && receiveShadow){
   float originalMapleShade=${shadowExpr};
   float unifiedShade=max(mapleShadeZone,unifiedLotusShade);
   float dappledMapleShade=unifiedShade>.0001?mapleSoftShadow(directionalShadowMap[ i ],directionalLightShadow.shadowMapSize,directionalLightShadow.shadowBias,directionalLightShadow.shadowIntensity,vDirectionalShadowCoord[ i ],turfP):originalMapleShade;
   directLight.color*=mix(originalMapleShade,dappledMapleShade,unifiedShade);
  }`;
  sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace(line,shadowCode));
 };
 mt.customProgramCacheKey=()=>key+'_lotus-maple-dapple12523_'+cacheKey;variants.set(cacheKey,mt);return mt;
}
// 12519: repair ONLY abandoned stair pockets at the end of Red Maple.
// The original stair mesh is batched by 24m cell; use its actual visibility
// decision instead of the nominal route point. Retained stair pockets stay cut.
function mapleStairSite12519(at){return at>=1280&&at<1320||at>=610&&at<=820;}
function mapleRecessRemoved12519(q,k){
 const at=k*SECTOR+q.s;
 const batchAt=k*SECTOR+Math.floor(q.s/24)*24+12;
 return mapleStairSite12519(at)&&(isOpenPark(batchAt,5,q.side)||(batchAt>=610&&batchAt<=820));
}
function mapleRestoreRecess12519(o,k){
 if((k!==5&&k!==2&&k!==3)||!o.geometry?.attributes.position)return;
 const shell=o.userData.bankShellSide!==undefined,side=shell?o.userData.bankShellSide:o.userData.bankSide;
 if(!shell&&!o.userData.terrainStrip)return;
 const sites=stairSites.filter(q=>q.side===side&&mapleRecessRemoved12519(q,k));
 if(!sites.length)return;
 const p=o.geometry.attributes.position;
 const N=Math.ceil(SECTOR/.42),cols=shell?11:2;
 if(p.count!==(N+1)*cols)return;
 let g=null;
 for(let i=0;i<=N;i++){
  const base=i*SECTOR/N,at=k*SECTOR+base,q=sites.find(q=>Math.abs(q.s-base)<=1.60);
  if(!q||shorelineNaturalReach(at)>=.04)continue;
  const dh=landY(base,side,0)-terrainY(base,side,0);
  for(let j=0;j<cols;j++){
   const d=shell?(j<=7?0:[0,.12,.27][j-8]):(j===0?o.userData.bankMin:o.userData.bankMax);
   const delta=shell&&j<=7?dh*j/7:landY(base,side,d)-terrainY(base,side,d);
   if(delta<=1e-6)continue;
   if(!g)g=o.geometry.clone();
   const v=i*cols+j,positions=g.attributes.position;
   positions.setY(v,p.getY(v)+delta);
   if(shell){const uv=g.attributes.uv;uv.setY(v,uv.getY(v)+(j<=7?delta:dh)*.55);}
  }
 }
 if(g){g.attributes.position.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();o.geometry=g;}
}
function carveTempleClone12524(o,k){
 if(k!==1||!o.userData.terrainStrip||!o.geometry?.attributes.position)return;
 const side=o.userData.bankSide,src=o.geometry,p=src.attributes.position;let g=null;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),ss=Math.atan2(-z,x+RADIUS)*RADIUS+k*SECTOR;
  if(ss<=435||ss>=460)continue;
  const radial=Math.hypot(x+RADIUS,z)-RADIUS,d=side*(radial-center(ss))-half(ss),y=p.getY(i),low=templeBridgeLandCut12524(ss,side,d,y);
  if(low<y-.000001){if(!g)g=src.clone();g.attributes.position.setY(i,low);}
 }
 if(g){g.attributes.position.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();o.geometry=g;}
}
function sectorVisual(root,k,local=0){root.traverse(o=>{if(!o.isMesh)return;
 carveTempleClone12524(o,k);
 mapleRestoreRecess12519(o,k);
 if((k===3||k===4||k===5)&&o.userData.terrainStrip&&o.userData.bankMin<15){
  o.material=mapleTurfMaterial(o.material,'mapleTurfBaseUV.x/.4',false);o.userData.mapleDappleTerrain=true;o.receiveShadow=true;
 }
 if(k===0&&o.userData.terrainStrip&&o.userData.bankMin<15&&o.material.map===dryRock)o.material=oldTownSoftGround(o.material);
 const at=k*SECTOR+local,d=regionAt(at),level=o.userData.buildingLevel;
 maskNaturalBank(o,k);
 if(isOpenPark(at,level,o.userData.buildingSide)||(level===5&&at>=610&&at<=820)){o.visible=false;o.castShadow=false;return;}
 const wm=m.wall.indexOf(o.material),rm=m.roof.indexOf(o.material);
 if(level!==undefined&&level<3){
  if(d===0||d===1||d===8){if(wm>=0||o.material===m.brick)o.material=level===0&&d===0&&at>=36&&at<=144?riverPatinaWall:residentialWall;else if(rm>=0)o.material=residentialTile;}
  if(d===3){if(wm>=0||o.material===m.brick)o.material=m.wall[0];if(rm>=0)o.material=m.roof[0];}
  if(d===4||d===6){if(wm>=0)o.material=wm%2===0?commercePlaster:commerceCream;else if(rm>=0)o.material=m.roof[1];else if(o.material===m.brick)o.material=commerceBrick;else if(o.material===m.dark)o.material=commerceDeep;else if(o.material===m.beam)o.material=commerceRed;else if(o.material===m.warm)o.material=commerceGold;}
 }
 if(foliageM.slice(0,4).includes(o.material)){if(d===4||(d===5&&at<980))o.material=chinaberryMat;else if(d===3)o.material=foliageM[2];else if(d===6)o.material=redMapleMat;else if(d===0||d===5||d===7)o.material=foliageM[1];}
 });}
for(const o of staticBase){bendStatic(o);const chunk=chunkByGroup.get(o);if(chunk)chunk.at=chunk.cell*24+12;else wideSectorMeshes.push({o,at:SECTOR*.5});
 for(let k=1;k<SECTORS;k++){const c=repeatSector(o,k);shapeSectorClone(c,k);sectorVisual(c,k,chunk?chunk.cell*24+12:120);scene.add(c);if(chunk)staticChunks.push({cell:chunk.cell,at:k*SECTOR+chunk.cell*24+12,group:c});else wideSectorMeshes.push({o:c,at:k*SECTOR+SECTOR*.5});}
 sectorVisual(o,0,chunk?chunk.cell*24+12:120);
}
// Fill the original relief-block opening only where the corresponding
// stair was hidden. The restored shell already seals the full wall underneath.
for(const k of [2,3,5])for(const q of stairSites){
 const at=k*SECTOR+q.s,side=q.side;
 if(!mapleRecessRemoved12519(q,k))continue;
 const start=at-1.60,end=at+1.60;
 const builder=masonryBuilder(Math.floor(at*1073+side*157+12519)),r=builder.rr;
 const top=ss=>shorelineNaturalReach(ss)<.04?landY(mod(ss,SECTOR),side,0)-.017:-.43;
 for(let y=-.045,course=0;y<2.55;course++){
  const h=r(.24,.43),yy=y+h;
  for(let ss=start-(course%2?.26:0);ss<end;){
   const w=r(.35,.90),a=Math.max(start,ss)+.018,b=Math.min(end,ss+w)-.018;
   if(b>a&&Math.min(top(a),top(b))>y+.08)builder.block(a,y+.015,b,yy-.016,(u,v,depth)=>[center(u)+side*(half(u)-depth),v,-u],r(.045,.115),(u,v)=>Math.min(v,top(u)));
   ss+=w;
  }
  y=yy;
 }
 if(builder.count){
  const o=new THREE.Mesh(builder.finish(),m.rubble);o.receiveShadow=true;o.userData.shorelineType='stone';bendStatic(o);scene.add(o);wideSectorMeshes.push({o,at});
  architectureStats.stoneBlocks+=builder.count;
 }
}
// Seal every visible sector joint with a short continuous stone backing
// behind the relief blocks. Vertices cross the seam in one coordinate
// system even when neighboring authored chunks have different edge noise.
const bankSeamMaterial=aged(m.mortar.clone(),4);bankSeamMaterial.side=THREE.DoubleSide;
for(let at=0;at<ROUTE_LENGTH;at+=SECTOR)for(const side of [-1,1]){
 if(naturalReach(at)>.07)continue;
 const P=[],UV=[],I=[],N=40,rows=6,span=2.45;
 for(let j=0;j<=N;j++){const ss=at-span+2*span*j/N,s0=mod(ss,SECTOR),h=terrainY(s0,side,0),blend=1-smoothStepJS(.03,.09,naturalReach(ss));
  for(let k=0;k<rows;k++){const d=k<4?.095:k===4?.21:.44,y=k<4?-.72+(h+.76)*k/3:terrainY(s0,side,d)+.031;const pt=ringPoint(loc(ss,side*(half(ss)+d),y));P.push(...pt.toArray());UV.push(ss*.46,y*.55);if(j<N&&k<rows-1){const a=j*rows+k,b=a+rows;I.push(a,b,a+1,b,b+1,a+1);}}
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));geo.setIndex(I);geo.computeVertexNormals();const o=new THREE.Mesh(geo,bankSeamMaterial);o.receiveShadow=true;o.castShadow=true;o.userData.shorelineType='stone';scene.add(o);wideSectorMeshes.push({o,at});
 architectureStats.sealedBankJoints=(architectureStats.sealedBankJoints||0)+1;
}
// Small reference-based market pilot only. A gently battered stone base
// keeps its upper coping fixed; the existing stair and dock mouths stay open.
const marketPilotStart=632,marketPilotEnd=710;
const oldTownRailSections=[{start:44,end:82,side:1},{start:120,end:151,side:-1}];
function oldTownRailing(at,side){return oldTownRailSections.some(q=>q.side===side&&at>=q.start-1&&at<=q.end+1);}
function marketAccessDistance(at,side){
 return Math.min(...docks.filter(q=>q.side===side).map(q=>Math.abs(routeDelta(q.s,at))-5.0),
  ...bridgeSites.map(q=>Math.abs(routeDelta(q,at))-6.0),
  ...stairSites.filter(q=>q.side===side).map(q=>Math.abs(q.s-mod(at,SECTOR))-2.5));
}
function marketPilotBlend(at,side){
 return smoothStepJS(marketPilotStart,marketPilotStart+6,at)*(1-smoothStepJS(marketPilotEnd-6,marketPilotEnd,at))*smoothStepJS(0,2.0,marketAccessDistance(at,side));
}
function marketBatter(p){
 const q=logicalPoint(p,670),at=-q.z,side=Math.sign(q.x-center(at)),blend=marketPilotBlend(at,side);
 if(blend<.0001)return false;
 const depth=clamp(bankH(at,side)-p.y,0,2.3),shift=.12*depth*blend;
 if(shift<.0001)return false;
 const theta=at/RADIUS;p.x-=side*shift*Math.cos(theta);p.z+=side*shift*Math.sin(theta);return true;
}
for(const entry of wideSectorMeshes){
 const o=entry.o;if(entry.at!==625||!o.userData.bankBuilt||(!o.isInstancedMesh&&o.userData.shorelineType!=='stone'))continue;
 o.updateMatrixWorld(true);const inverse=o.matrixWorld.clone().invert(),v=new THREE.Vector3();
 if(o.isInstancedMesh){
  const mx=new THREE.Matrix4(),pos=new THREE.Vector3(),rot=new THREE.Quaternion(),sc=new THREE.Vector3();let changed=false;
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,mx);mx.decompose(pos,rot,sc);v.copy(pos).applyMatrix4(o.matrixWorld);if(!marketBatter(v))continue;pos.copy(v).applyMatrix4(inverse);mx.compose(pos,rot,sc);o.setMatrixAt(i,mx);changed=true;}
  if(changed){o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();}
 }else{
  const geo=o.geometry.clone(),p=geo.attributes.position;let changed=false;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if(!marketBatter(v))continue;v.applyMatrix4(inverse);p.setXYZ(i,v.x,v.y,v.z);changed=true;}
  if(changed){p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();o.geometry=geo;}else geo.dispose();
 }
}
// Rebuild the shoreline railings along the ACTUAL river after sector
// warping. No railing is allowed inside a bridge footprint or its stairs.
for(const q of fenceSites)for(let k=0;k<SECTORS;k++){
 const ss=q.s+SECTOR*k,side=q.side,halfLen=q.length*.5;
 if((ss>marketPilotStart+2&&ss<marketPilotEnd-2)||oldTownRailing(ss,side))continue;
 if(isOpenPark(ss,5,side)||naturalReach(ss)>.04||bridgeSites.some(b=>Math.abs(routeDelta(b,ss))<halfLen+5.8)||docks.some(d=>d.side===side&&Math.abs(routeDelta(d.s,ss))<halfLen+3.0))continue;
 const p=new THREE.Group(),N=Math.max(3,Math.ceil(q.length/1.05)),points=[];
 for(let i=0;i<=N;i++){const at=ss-halfLen+q.length*i/N,d=.30,y=terrainY(mod(at,SECTOR),side,d)+.055,pt=ringPoint(loc(at,side*(half(at)+d),y));points.push(pt);box(p,m.stone,pt.x,pt.y+.29,pt.z,.17,.58,.17,0,yawFor(at),0);}
 for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],delta=b.clone().sub(a),center0=a.clone().lerp(b,.5),rot=new THREE.Quaternion().setFromUnitVectors(v3(1,0,0),delta.clone().normalize());for(const [height,thick] of [[.05,.15],[.53,.12]]){const o=box(p,m.rock,center0.x,center0.y+height,center0.z,delta.length()+.045,thick,.21);o.quaternion.copy(rot);}}
 p.updateMatrixWorld(true);const buckets=new Map();p.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.toNonIndexed();g.applyMatrix4(o.matrixWorld);if(!buckets.has(o.material))buckets.set(o.material,[]);buckets.get(o.material).push(g);});const merged=new THREE.Group();
 for(const [mat0,arr] of buckets){const g=mergeGeometries(arr,false);if(g){const o=new THREE.Mesh(g,mat0);o.receiveShadow=true;o.castShadow=true;merged.add(o);}arr.forEach(g=>g.dispose());}scene.add(merged);wideSectorMeshes.push({o:merged,at:ss});architectureStats.alignedBankRailings=(architectureStats.alignedBankRailings||0)+1;
}
await startupFrame();
for(const at of bridgeSites)if(at!==CITY_GATE_S)bridge(at);
// The low stone balustrades in the photo have broad cap rails, simple
// rectangular openings and posts tied into the real quay rather than a
// decorative fence floating on the slope.
for(const q of oldTownRailSections){
 const p=new THREE.Group(),points=[],side=q.side;
 let prev=null;
 for(let at=q.start;at<q.end-1.25;at+=1.35){
  const end=at+1.35;
  if([at,(at+end)*.5,end].some(ss=>marketAccessDistance(ss,side)<.35)){prev=null;continue;}
  const point=ss=>ringPoint(loc(ss,side*(half(ss)+.23),terrainY(mod(ss,SECTOR),side,.23)+.04));
  const a=point(at),b=point(end),delta=b.clone().sub(a),mid=a.clone().lerp(b,.5);
  const post=(x,ss)=>{box(p,oldTownBridgeM.stone,x.x,x.y+.31,x.z,.28,.62,.26,0,yawFor(ss),0);box(p,oldTownBridgeM.rock,x.x,x.y+.62,x.z,.33,.10,.31,0,yawFor(ss),0);};
  if(prev===null)post(a,at);post(b,end);prev=end;
  const rotation=new THREE.Quaternion().setFromUnitVectors(v3(1,0,0),delta.clone().normalize());
  for(const [h,w,d] of [[.07,.14,.22],[.57,.13,.24]]){const rail=box(p,oldTownBridgeM.stone,mid.x,mid.y+h,mid.z,delta.length()+.045,w,d);rail.quaternion.copy(rotation);}
  points.push(at);
 }
 p.updateMatrixWorld(true);const buckets=new Map();
 p.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.toNonIndexed();g.applyMatrix4(o.matrixWorld);if(!buckets.has(o.material))buckets.set(o.material,[]);buckets.get(o.material).push(g);});
 const merged=new THREE.Group();
 for(const [mt,arr] of buckets){const geo=mergeGeometries(arr,false);if(geo){const o=new THREE.Mesh(geo,mt);o.castShadow=true;o.receiveShadow=true;merged.add(o);}arr.forEach(g=>g.dispose());}
 scene.add(merged);wideSectorMeshes.push({o:merged,at:(q.start+q.end)*.5});
 architectureStats.oldTownReferenceRails=(architectureStats.oldTownReferenceRails||0)+points.length;
}
// One mature landmark ginkgo: a substantial furrowed trunk, long spreading
// limbs and a layered 19–21 m canopy clearly visible above the roofs.
function grandGinkgo(s,side,offset){
 const p=new THREE.Group();p.position.copy(loc(s,side*(half(s)+offset),landY(s,side,offset)+.13));
 const h=19.2,lean=-side*.84,perches=[];
 const trunk=[v3(0,0,0),v3(lean*.15,3.5,.14),v3(lean*.38,7.4,-.19),v3(lean*.70,12.1,.38),v3(lean,19.0,-.22)];
 tapered(p,m.trunk,trunk,.79,.075);
 // Buttress roots taper naturally into the soil rather than protrude as sticks.
 for(let j=0;j<7;j++){const a=j*TAU/7+rr(-.20,.20),r=rr(.95,1.45);tapered(p,m.trunk,[v3(Math.cos(a)*.45,.42,Math.sin(a)*.45),v3(Math.cos(a)*.74,.12,Math.sin(a)*.74),v3(Math.cos(a)*r,-.09,Math.sin(a)*r)],rr(.19,.29),.035);}
 for(let j=0;j<15;j++){
  const a=j*2.399963+rr(-.19,.19),tier=j%5,yy=5.2+tier*2.2+rr(-.65,.55),rad=(7.6-tier*.88)*rr(.80,1.09),rise=rr(2.4,4.7);
  const start=v3(lean*yy/h,yy,0),mid=v3(Math.cos(a)*rad*.52,yy+rise*.36,Math.sin(a)*rad*.52),end=v3(Math.cos(a)*rad,yy+rise,Math.sin(a)*rad);
  tapered(p,m.trunk,[start,mid,end],rr(.23,.39)*(1-tier*.085),.066);perches.push(canopyPoint(p,s,mid,side));
  for(let k=0;k<5;k++){
   const theta=a+rr(-.85,.85),root=mid.clone().lerp(end,.32+.13*k),tip=root.clone().add(v3(Math.cos(theta)*rr(1.2,3.1),rr(.65,2.5),Math.sin(theta)*rr(1.2,3.1)));
   tapered(p,m.trunk,[root,root.clone().lerp(tip,.54),tip],.073,.009);
   // Crossed, irregular golden leaf clusters form a dense volumetric crown.
   for(let m0=0;m0<4;m0++){const q=tip.clone().add(v3(rr(-.9,.9),rr(-.3,1.15),rr(-.9,.9))),size=rr(2.4,3.8);mesh(foliagePlane,ginkgoMat,p,q.x,q.y,q.z,size,size*.88,1,rr(-.55,.72),theta+m0*PI*.53,rr(-.65,.65));}
  }
 }
 for(let k=0;k<12;k++){const a=k*TAU/12,r=rr(.75,2.8),tip=v3(lean+Math.cos(a)*r,rr(17.2,20.6),Math.sin(a)*r);tapered(p,m.trunk,[trunk[3],trunk[4],tip],.10,.012);for(let j=0;j<3;j++)mesh(foliagePlane,ginkgoMat,p,tip.x,tip.y,tip.z,rr(2.8,3.9),rr(2.5,3.8),1,rr(-.6,.6),a+j*PI*.56,rr(-.6,.6));}
 emitters.push({id:emitters.length,s,x:side*(half(s)+offset),y:p.position.y+14.0,kind:4,side,period:ROUTE_LENGTH,perches});
 return p;
}
const landmarkS=397,landmarkSide=1,landmarkTreeS=391.0,landmarkTreeOff=5.15,oldGinkgoSource=grandGinkgo(landmarkTreeS,landmarkSide,landmarkTreeOff),oldGinkgo=new THREE.Group();
oldGinkgoSource.scale.set(1.07,1.06,1.07);oldGinkgoSource.updateMatrixWorld(true);const ginkgoBuckets=new Map();
oldGinkgoSource.traverse(o=>{if(!o.isMesh)return;const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geo.applyMatrix4(o.matrixWorld);const p=geo.attributes.position,w=new Float32Array(p.count);for(let i=0;i<p.count;i++)w[i]=Math.pow(Math.min(1,Math.max(0,p.getY(i)-oldGinkgoSource.position.y)/11),1.65);geo.setAttribute('windWeight',new THREE.BufferAttribute(w,1));if(!ginkgoBuckets.has(o.material))ginkgoBuckets.set(o.material,[]);ginkgoBuckets.get(o.material).push(geo);});
for(const [material,list] of ginkgoBuckets){const geo=mergeGeometries(list,false);const m=new THREE.Mesh(geo,material);m.castShadow=true;m.receiveShadow=true;oldGinkgo.add(m);list.forEach(g=>g.dispose());}
bendStatic(oldGinkgo);scene.add(oldGinkgo);
// The venerable tree stands on real soil before the temple rather than
// piercing the flat courtyard apron or the moon-gate walk.
const oldTreePitR=1.70,oldTreePitLong=1.95;
function oldTreeSoilY(ss,off){
 const ratio=Math.hypot((ss-landmarkTreeS)/oldTreePitLong,(off-landmarkTreeOff)/oldTreePitR),t=clamp(ratio,0,1),centerY=landY(landmarkTreeS,landmarkSide,landmarkTreeOff)+.13;
 return (centerY*(1-t*t)+(landY(ss,landmarkSide,off)+.060)*t*t);
}
{
 const P=[],C=[],UV=[],I=[],N=48,M=8,saved=seed;
 for(let ring=0;ring<=M;ring++)for(let i=0;i<=N;i++){
  const a=i/N*TAU,r=ring/M,ss=landmarkTreeS+Math.sin(a)*oldTreePitLong*r,off=landmarkTreeOff+Math.cos(a)*oldTreePitR*r;
  const v=ringPoint(loc(ss,landmarkSide*(half(ss)+off),oldTreeSoilY(ss,off)));P.push(...v.toArray());UV.push(ss*.68,off*.68);
  const color=new THREE.Color('#a19c79').lerp(new THREE.Color('#c2b38d'),.35+.28*Math.sin(a*5+r*12));C.push(color.r,color.g,color.b);
  if(ring<M&&i<N){const j=ring*(N+1)+i,b=j+N+1;I.push(j,b,j+1,b,b+1,j+1);}
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));geo.setIndex(I);geo.computeVertexNormals();
 const soil=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:groundPattern,vertexColors:true,roughness:1,side:THREE.DoubleSide}));soil.receiveShadow=true;oldGinkgo.add(soil);
 const stones=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),m.rock,27),ob=new THREE.Object3D();
 for(let i=0;i<stones.count;i++){const a=i/stones.count*TAU,ss=landmarkTreeS+Math.sin(a)*oldTreePitLong,off=landmarkTreeOff+Math.cos(a)*oldTreePitR;ob.position.copy(ringPoint(loc(ss,landmarkSide*(half(ss)+off),landY(ss,landmarkSide,off)+.105)));ob.rotation.set(rr(-.25,.25),rr(0,TAU),rr(-.15,.15));ob.scale.set(rr(.21,.33),rr(.095,.15),rr(.14,.22));ob.updateMatrix();stones.setMatrixAt(i,ob.matrix);}
 stones.instanceMatrix.needsUpdate=true;stones.computeBoundingSphere();stones.receiveShadow=true;oldGinkgo.add(stones);seed=saved;
}
// Golden leaf carpet on the ground beneath the landmark, following land and
// plaza height. The individual low-poly fan silhouettes never float.
function ginkgoCarpet(){
 const P=[0,0,0],I=[],n=14;for(let i=0;i<=n;i++){const a=(i/n-.5)*2.40,r=.050*(1-.22*Math.exp(-Math.pow(a/.13,2)));P.push(Math.sin(a)*r,.002*Math.sin(i*.6),Math.cos(a)*r);if(i<n)I.push(0,i+1,i+2);}
 P.push(-.001,0,0,.001,0,0,-.001,0,-.024,.001,0,-.024);I.push(n+2,n+3,n+4,n+3,n+5,n+4);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
 const mat=new THREE.MeshStandardMaterial({color:'#ffffff',side:THREE.DoubleSide,roughness:.94}),nLeaves=4800,mesh=new THREE.InstancedMesh(g,mat,nLeaves),ob=new THREE.Object3D(),palette=['#e2ae32','#efd150','#c9982b','#edc44a','#a98c31','#d5b741','#e6bd42'];
 let seed=561972;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<nLeaves;i++){
  const a=rand()*TAU,r=Math.sqrt(rand()),ss=landmarkTreeS+Math.sin(a)*r*7.8,off=clamp(landmarkTreeOff+Math.cos(a)*r*3.4,.15,8.55);
  let y=landY(ss,landmarkSide,off);
  if(Math.hypot((ss-landmarkTreeS)/oldTreePitLong,(off-landmarkTreeOff)/oldTreePitR)<1)y=oldTreeSoilY(ss,off);else if(Math.abs(ss-(landmarkS-2))<7.65&&off>.37&&off<3.95)y=Math.max(y,bankH(landmarkS-2,landmarkSide)+.335);
  ob.position.copy(ringPoint(loc(ss,landmarkSide*(half(ss)+off),y+(off<3.48?.072:.058)+rand()*.012)));ob.rotation.set((rand()-.5)*.25,rand()*TAU,(rand()-.5)*.30);ob.scale.setScalar(.60+rand()*.95);ob.updateMatrix();mesh.setMatrixAt(i,ob.matrix);mesh.setColorAt(i,new THREE.Color(palette[Math.floor(rand()*palette.length)]));
 }
 mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;oldGinkgo.add(mesh);return mesh;
}
// A few full golden ginkgos: broad lower tiers, dense inner leaf masses,
// gradually tapered shoulders and a living pointed crown. Smaller cards
// with fewer subdivisions keep the dense silhouette inexpensive to render.
const denseGinkgoCard=new THREE.PlaneGeometry(1,1,2,2);
function fullCrownGinkgo(ss,side,off,j){
 const p=new THREE.Group();p.position.copy(loc(ss,side*(half(ss)+off),landY(ss,side,off)+.035));
 let n=0;const rand=()=>treeNoise(ss,side,710+j*31+n++),r=(a,b)=>a+(b-a)*rand();
 const h=r(12.1,15.6),width=r(.84,1.09),lean=r(-.55,.55),twist=r(0,TAU),radius=h*.032;
 const trunk=[v3(0,0,0),v3(lean*.20,h*.27,.07),v3(lean*.52,h*.52,-.12),v3(lean*.86,h*.76,.15),v3(lean,h*.95,-.05)];const curve=new THREE.CatmullRomCurve3(trunk);
 tapered(p,m.trunk,curve,radius,.016);
 for(let i=0;i<5;i++){const a=i*TAU/5+r(-.28,.28),d=radius*r(2.8,3.5);tapered(p,m.trunk,[v3(Math.cos(a)*radius*.64,.32,Math.sin(a)*radius*.64),v3(Math.cos(a)*d*.63,.12,Math.sin(a)*d*.63),v3(Math.cos(a)*d,-.06,Math.sin(a)*d)],radius*.34,.016);}
 const e={id:emitters.length,s:ss,x:side*(half(ss)+off),y:p.position.y+h*.75,kind:4,period:ROUTE_LENGTH,side,canopy:[],perches:[]};emitters.push(e);
 const tiers=[ [.24,.25,6],[.32,.30,7],[.42,.29,7],[.52,.26,6],[.62,.22,6],[.72,.17,5],[.82,.11,4],[.90,.054,3] ];
 function tuft(pos,angle,size,stretch=1){
  for(let k=0;k<3;k++){const q=pos.clone().add(v3(r(-.14,.14)*size,r(-.11,.16)*size,r(-.14,.14)*size));mesh(denseGinkgoCard,ginkgoMat,p,q.x,q.y,q.z,size*r(.91,1.1),size*stretch*r(.80,1.08),1,r(-.58,.58),angle+k*PI*.62+r(-.18,.18),r(-.48,.48));}
 }
 for(let k=0;k<tiers.length;k++){
  const [f,rad,count]=tiers[k],root0=trunkAtHeight(curve,h*f);
  for(let i=0;i<count;i++){
   const a=twist+k*2.39996+i*TAU/count+r(-.23,.23);
   const span=h*rad*width*r(.82,1.13),rise=h*r(.07,.105),root=root0.clone().add(v3(0,r(-.018,.018)*h,0)),middle=root.clone().add(v3(Math.cos(a)*span*.58,rise*.39,Math.sin(a)*span*.58)),end=root.clone().add(v3(Math.cos(a)*span,rise,Math.sin(a)*span));
   tapered(p,m.trunk,[root,middle,end],radius*(.20-.11*f),.008);
   if(i%2===0)e.perches.push(canopyPoint(p,ss,middle,side));
   const b=a+r(-.72,.72),tip=middle.clone().lerp(end,.34).add(v3(Math.cos(b)*h*.055,h*r(.035,.071),Math.sin(b)*h*.055));tapered(p,m.trunk,[middle,middle.clone().lerp(tip,.54),tip],radius*.066,.004);
   tuft(end,a,h*r(.133,.165)*(1-.22*f),.96);
   tuft(tip,b,h*r(.137,.169)*(1-.18*f),1.03);
   e.canopy.push(canopyPoint(p,ss,end,side));
  }
  // Fill the centre rather than leaving a hollow crown of leaf-covered tips.
  if(k<7){const q=root0.clone().add(v3(r(-.04,.04)*h,h*.077,r(-.04,.04)*h));tuft(q,twist+k*1.9,h*(.185-.075*f),1.14);}
 }
 tuft(trunk[4].clone().add(v3(0,h*.025,0)),twist,h*.095,1.45);
 p.userData.fullGoldenCrown=true;return p;
}
function variedGinkgo(ss,side,off,j){
 const habitIndex=(j+(side>0?3:0))%7;
 if(habitIndex===0||habitIndex===3||habitIndex===5)return fullCrownGinkgo(ss,side,off,j);
 const p=new THREE.Group();p.position.copy(loc(ss,side*(half(ss)+off),landY(ss,side,off)+.035));
 const habit=(j+(side>0?3:0))%7,form=TREE_FORMS[habit],target=[12.3,13.8,11.7,14.6,9.7,16.2,10.4][habit]+rr(-.65,.65),h=target*.86,lean=rr(-.65,.65)*form.lean,twist=ss*.087;
 const trunk=[v3(0,0,0),v3(lean*.21,h*.25,.09),v3(lean*.65,h*.49,.24*Math.sin(twist)),v3(lean,h*.79,-.30*Math.cos(twist)),v3(lean*.83,h,.13)];const curve=new THREE.CatmullRomCurve3(trunk);const radius=target*.034;tapered(p,m.trunk,curve,radius,.019);
 for(let i=0;i<5;i++){const a=i*TAU/5+rr(-.3,.3),r=radius*rr(2.7,3.7);tapered(p,m.trunk,[v3(Math.cos(a)*radius*.68,.35,Math.sin(a)*radius*.68),v3(Math.cos(a)*r*.65,.10,Math.sin(a)*r*.65),v3(Math.cos(a)*r,-.07,Math.sin(a)*r)],radius*.36,.018);}
 const emit={id:emitters.length,s:ss,x:side*(half(ss)+off),y:p.position.y+target*.83,kind:4,period:ROUTE_LENGTH,side,canopy:[],perches:[]};emitters.push(emit);
 const branches=12+form.branches-7,shape=form.width;
 for(let k=0;k<branches;k++){
  const f=.25+.70*k/(branches-1)+rr(-.048,.048),root=trunkAtHeight(curve,h*clamp(f,.24,.94)),a=k*2.399963+twist+rr(-.35,.35),crownEnvelope=Math.pow(Math.max(.13,1-f),.62),span=target*(.10+.27*crownEnvelope)*shape*rr(.82,1.14),rise=target*rr(.14,.29);
  const mid=root.clone().add(v3(Math.cos(a)*span*.47,rise*.46,Math.sin(a)*span*.47)),tip=root.clone().add(v3(Math.cos(a)*span,rise,Math.sin(a)*span));
  if(-side*Math.cos(a)>.35&&side*(p.position.x+tip.x-center(ss-tip.z))<half(ss)-.6)tip.y=Math.max(tip.y,5.9-p.position.y);
  tapered(p,m.trunk,[root,mid,tip],radius*rr(.21,.39)*(1-.52*f),.014);emit.perches.push(canopyPoint(p,ss,mid,side));
  for(let u=0;u<5;u++){const base=root.clone().lerp(tip,.23+u*.18),b=a+rr(-1.24,1.24),rad=target*rr(.055,.12)*(1-.40*f),end=base.clone().add(v3(Math.cos(b)*rad,target*rr(.04,.15),Math.sin(b)*rad));tapered(p,m.trunk,[base,base.clone().lerp(end,.50).add(v3(0,.13,0)),end],radius*.10,.003);
   for(let k0=0;k0<3;k0++){const q=end.clone().add(v3(rr(-.38,.38),rr(-.18,.52),rr(-.38,.38))),size=target*rr(.16,.22);mesh(foliagePlane,ginkgoMat,p,q.x,q.y,q.z,size,size*rr(.74,1.12),1,rr(-.72,.72),b+k0*PI*.59,rr(-.55,.55));}emit.canopy.push(canopyPoint(p,ss,end,side));}
 }
 // Foliage around the upper leader removes isolated bare poles and creates
 // an irregular rounded apex, sometimes a narrow spire, sometimes broad.
 for(let k=0;k<6;k++){const a=k*2.39996+twist,r=target*rr(.045,.115),q=trunk[4].clone().add(v3(Math.cos(a)*r,rr(.20,1.0),Math.sin(a)*r));tapered(p,m.trunk,[trunk[3],trunk[4],q],radius*.12,.004);for(let i=0;i<3;i++)mesh(foliagePlane,ginkgoMat,p,q.x,q.y+.20,q.z,target*.18,target*rr(.15,.20),1,rr(-.6,.6),a+i*PI*.54,rr(-.5,.5));emit.canopy.push(canopyPoint(p,ss,q,side));}
 return p;
}
function templeGrove(){
 const group=new THREE.Group(),buckets=new Map();
 for(const side of [-1,1])for(let j=0;j<7;j++){
  const ss=351+j*15.6+(side>0?3.4:0)+1.35*Math.sin(j*2.51+side);if(Math.abs(ss-landmarkS)<9&&side===landmarkSide)continue;
  if(bridgeSites.some(b=>Math.abs(ss-b)<(b===450?8:4.2))||docks.some(d=>d.side===side&&Math.abs(d.s-ss)<4.2))continue;
  const src=variedGinkgo(ss,side,3.05+1.3*Math.sin(j*1.7+side)**2,j);
  for(const z of [-.72,.72])box(src,m.stone,0,.14,z,1.58,.27,.18);for(const x of [-.72,.72])box(src,m.stone,x,.14,0,.18,.27,1.30);src.updateMatrixWorld(true);
  src.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.index&&!o.geometry.attributes.willowAnchor?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(g.attributes.willowAnchor)g.attributes.willowAnchor.applyMatrix4(o.matrixWorld);const pos=g.attributes.position,w=new Float32Array(pos.count);for(let i=0;i<pos.count;i++)w[i]=Math.pow(Math.min(1,Math.max(0,pos.getY(i)-src.position.y)/5.2),1.65);g.setAttribute('windWeight',new THREE.BufferAttribute(w,1));if(!buckets.has(o.material))buckets.set(o.material,[]);buckets.get(o.material).push(g);});
 }
 for(const [mat,list] of buckets){const g=mergeGeometries(list,false);const o=new THREE.Mesh(g,mat);o.castShadow=true;o.receiveShadow=true;group.add(o);list.forEach(g=>g.dispose());}
 bendStatic(group);scene.add(group);return group;
}
const templeGinkgoGrove=templeGrove();
const goldenCarpet=ginkgoCarpet();
// An extended autumn riverbank carpet on both shores, with clustered golden
// leaves beneath the 100 m temple precinct rather than a uniform yellow sheet.
function goldenApproach(){
 const count=12800,o=new THREE.InstancedMesh(goldenCarpet.geometry,goldenCarpet.material,count),ob=new THREE.Object3D(),colors=['#e7b92e','#f0cf50','#c69b32','#d4ad41','#f4d462','#a9812d'];
 let seed=287193;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<count;i++){
  let ss=350+100*rand(),side=i%2?1:-1,off=.12+Math.pow(rand(),1.22)*6.65;for(let attempt=0;attempt<8;attempt++){const drift=.50+.32*Math.sin(ss*.40+off*1.10+side)+.18*Math.cos(ss*.71-off*1.9);if(rand()<drift)break;ss=350+100*rand();off=.12+Math.pow(rand(),1.22)*6.65;}
  let y=landY(ss,side,off);if(side===landmarkSide&&Math.abs(ss-(landmarkS-2))<7.65&&off>.37)y=Math.max(y,bankH(landmarkS-2,side)+.335);
  ob.position.copy(ringPoint(loc(ss,side*(half(ss)+off),y+(off<3.48?.072:.058)+rand()*.012)));ob.rotation.set((rand()-.5)*.16,rand()*TAU,(rand()-.5)*.16);ob.scale.setScalar(.60+rand()*.88);ob.updateMatrix();o.setMatrixAt(i,ob.matrix);o.setColorAt(i,new THREE.Color(colors[Math.floor(rand()*colors.length)]));
 }
 o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true;o.computeBoundingSphere();o.receiveShadow=true;scene.add(o);return o;
}
const templeLeafCarpet=goldenApproach();
// A dense leaf-litter texture complements individually modeled ginkgo leaves.
// Transparent gaps expose the true grass and stone surfaces, so the golden
// ground is neither uniformly painted yellow nor inexplicably bare.
const litterCanvas=document.createElement('canvas');litterCanvas.width=litterCanvas.height=512;{
 const c=litterCanvas.getContext('2d');let st=793641;const r=()=>{st=(1664525*st+1013904223)>>>0;return st/4294967296},colors=['#b48b2d','#cfaa3f','#dbb83e','#e4c04d','#edcc58','#c6992e','#f0d46a','#a47b29'];
 for(let i=0;i<930;i++){const x=r()*512,y=r()*512,sz=6+r()*11,a=r()*TAU;c.save();c.translate(x,y);c.rotate(a);c.fillStyle=colors[Math.floor(r()*colors.length)];c.globalAlpha=.80+r()*.2;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-sz*.90,-sz*.57,-sz*.93,-sz*.87);c.quadraticCurveTo(-sz*.52,-sz*1.26,-sz*.12,-sz*1.17);c.lineTo(0,-sz*1.04);c.lineTo(sz*.12,-sz*1.17);c.quadraticCurveTo(sz*.52,-sz*1.26,sz*.93,-sz*.87);c.quadraticCurveTo(sz*.85,-sz*.57,0,0);c.fill();c.strokeStyle='rgba(115,83,29,.45)';c.lineWidth=.6;c.beginPath();c.moveTo(0,2);c.lineTo(0,-sz*.70);c.stroke();c.restore();}
}
const litterTex=new THREE.CanvasTexture(litterCanvas);litterTex.colorSpace=THREE.SRGBColorSpace;litterTex.wrapS=litterTex.wrapT=THREE.RepeatWrapping;litterTex.anisotropy=4;const litterMat=new THREE.MeshStandardMaterial({map:litterTex,side:THREE.DoubleSide,roughness:.97,alphaTest:.25,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
litterMat.onBeforeCompile=sh=>{sh.vertexShader='varying vec3 litterWorld;\n'+sh.vertexShader;sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n litterWorld=(modelMatrix*vec4(position,1.)).xyz;');sh.fragmentShader='varying vec3 litterWorld;\n'+sh.fragmentShader;sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float msk=.50+.27*sin(litterWorld.x*.93+litterWorld.z*.49)+.17*cos(litterWorld.x*.37-litterWorld.z*.81)+.09*sin(litterWorld.x*2.0+litterWorld.z*1.7);diffuseColor.a*=smoothstep(.12,.66,msk);');};litterMat.customProgramCacheKey=()=> 'patchy-ginkgo-litter73';
// Use the existing ginkgo leaf artwork as an opaque, diffuse-only surface.
const templeLeafGroundTex=(()=>{
 const cv=document.createElement('canvas');cv.width=cv.height=512;const ctx=cv.getContext('2d');
 ctx.fillStyle='#77623a';ctx.fillRect(0,0,512,512);
 for(const [x,y] of [[0,0],[223,117],[101,351],[372,245]])for(const dx of [-512,0,512])for(const dy of [-512,0,512])ctx.drawImage(litterCanvas,x+dx,y+dy);
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
})();
const templeLeafGroundMat=new THREE.MeshLambertMaterial({map:templeLeafGroundTex,color:'#c9bb98',side:THREE.DoubleSide});
templeLeafGroundMat.userData.noTerrainBounce=true;
// The temple ground is one continuous diffuse leaf cover, evaluated in
// world space across the existing path, hillside and backing terrain. No
// per-triangle material switch or rectangular leaf plane is needed.
const templeRoadWeedTex=(()=>{
 const cv=document.createElement('canvas');cv.width=cv.height=512;const c=cv.getContext('2d');let seed0=285112;const r=()=>{seed0=(Math.imul(seed0,1664525)+1013904223)>>>0;return seed0/4294967296;};
 for(let j=0;j<64;j++){const x0=r()*512,y0=r()*512,radius=6+r()*17,blades=4+Math.floor(r()*12);
  for(let i=0;i<blades;i++){const a=r()*TAU,x=x0+(r()-.5)*radius,y=y0+(r()-.5)*radius,len=4+r()*14,w=.4+r()*1.25;
   c.strokeStyle=['#344c25','#59713c','#6f8543','#485f2f','#91a45c'][i%5];c.globalAlpha=.55+r()*.40;c.lineWidth=w;c.lineCap='round';
   for(const dx of [-512,0,512])for(const dy of [-512,0,512]){c.beginPath();c.moveTo(x+dx,y+dy);c.quadraticCurveTo(x+dx+Math.cos(a)*len*.50,y+dy+Math.sin(a)*len*.36,x+dx+Math.cos(a)*len,y+dy+Math.sin(a)*len);c.stroke();}
  }
 }
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
})();
const templeBlendCache=new Map();
function templeGroundBlend(src,distanceExpression,side=0,stonePath=false,rightJoin=false){
 let variants=templeBlendCache.get(src);if(!variants){variants=new Map();templeBlendCache.set(src,variants);}
 const templeVariantKey=distanceExpression+'_side'+side+'_path'+stonePath+'_join'+rightJoin;if(variants.has(templeVariantKey))return variants.get(templeVariantKey);
 const mt=src.clone(),prior=src.onBeforeCompile,oldKey=src.customProgramCacheKey();
 mt.onBeforeCompile=sh=>{
  prior.call(mt,sh);sh.uniforms.templeLeafCover={value:templeLeafGroundTex};sh.uniforms.templeLeafTint={value:new THREE.Color('#c9bb98')};sh.uniforms.templeWillowTurf={value:willowTurfColor};sh.uniforms.templeWeedDetail={value:templeRoadWeedTex};sh.uniforms.templeRoadRice={value:riceFieldMap};sh.uniforms.templePaving12522={value:maplePaving12522};sh.uniforms.templeStepping12522={value:side===1&&stonePath?rightTempleStepping12561:templeStepping12522};
  sh.vertexShader='varying vec3 templeBlendWorld;varying vec2 templeBlendUV;\n'+sh.vertexShader;
  sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n templeBlendWorld=(modelMatrix*vec4(position,1.)).xyz;templeBlendUV=uv;');
  sh.fragmentShader='uniform sampler2D templeLeafCover,templeWillowTurf,templeWeedDetail,templeRoadRice,templePaving12522,templeStepping12522;uniform vec3 templeLeafTint;varying vec3 templeBlendWorld;varying vec2 templeBlendUV;\n'+sh.fragmentShader;
  sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 tp=templeBlendWorld.xz;
   float templeRoute=mod(atan(-tp.y,tp.x+318.3098861838)*318.3098861838+2000.,2000.);
   float templeDist=${distanceExpression};
   float edgeNoise=.9*sin(tp.x*.67+tp.y*.81)+.6*cos(tp.x*1.43-tp.y*.56);
   float templeZone=smoothstep(330.,343.5,templeRoute+edgeNoise)*(1.-smoothstep(454.,465.,templeRoute+edgeNoise));
   float templeCover=templeZone*(1.-smoothstep(15.,22.,templeDist+edgeNoise*.55));
   float templeRoadExterior=0.;
   if(${side===-1?'true':'false'}){
    float roadEase=smoothstep(346.,373.,templeRoute);
    float roadCenter=mix(6.05,10.4+.22*sin(templeRoute*.079)+.13*sin(templeRoute*.193),roadEase);
    float roadOutside=templeDist-roadCenter-1.625;
    float roadZone=smoothstep(343.,354.,templeRoute)*(1.-smoothstep(442.,452.,templeRoute));
    templeRoadExterior=roadZone*smoothstep(.04,.70,roadOutside+edgeNoise*.13);
    templeCover*=1.-templeRoadExterior;
    if(templeRoadExterior>.0001){
     vec2 vergeUV=vec2(templeRoute,templeDist)*.69;
     vec3 verge=texture2D(templeWillowTurf,vergeUV).rgb*vec3(.85,.89,.72);
     float vergePatch=.53+.24*sin(templeRoute*.39+templeDist*.56)+.17*cos(templeRoute*.76-templeDist*.91);
     vec4 weedDetail=texture2D(templeWeedDetail,vec2(templeRoute,templeDist)*.48+vec2(.13,.23));
     verge=mix(verge,weedDetail.rgb,weedDetail.a*smoothstep(.30,.69,vergePatch)*.88);
     float riceWeight=smoothstep(4.2,10.8,roadOutside+edgeNoise*.25);
     vec3 rice=texture2D(templeRoadRice,vec2(templeRoute*.43,templeDist*.43)*vec2(.62,.46)).rgb;
     rice=mix(rice,texture2D(templeRoadRice,vec2(templeRoute*.43,templeDist*.43)*vec2(.63,.89)).rgb,.27);
     float riceParcel=.5+.5*sin(floor((templeRoute+templeDist*.13)/24.)*2.31+floor((templeDist-templeRoute*.045)/15.)*4.71);
     rice*=mix(.74,1.22,riceParcel);
     diffuseColor.rgb=mix(diffuseColor.rgb,mix(verge,rice,riceWeight),templeRoadExterior);
    }
   }
   float templeStoneMatte=0.;
   if(${stonePath?'true':'false'}){
    float clearing=.50+.23*sin(tp.x*.91+tp.y*.39)+.16*cos(tp.x*.51-tp.y*.83)+.11*sin(tp.x*2.31+tp.y*1.77);
    float pathCenter=.96+.105*sin(templeRoute*.115)+.062*sin(templeRoute*.31+.7);
    float bridgeShift=0.;
    if(templeRoute>435.&&templeRoute<460.){
     float tt=templeRoute*.02513274123;
     float bankMid=6.8*sin(tt)+2.*sin(2.*tt);
     float bankHalf=5.4+.95*sin(tt+1.)+.35*sin(3.*tt);
     float bridgeTargetX=${(side*(half(450)+.85+(side>0?3.35:3.18))).toFixed(8)};
     float targetRad=(318.3098861838+${center(450).toFixed(8)}+bridgeTargetX)/cos((templeRoute-450.)/318.3098861838)-318.3098861838;
     float targetD=${side.toFixed(1)}*(targetRad-bankMid)-bankHalf;
     bridgeShift=(targetD-.98)*smoothstep(435.,446.,templeRoute)*(1.-smoothstep(454.,460.,templeRoute));
    }
    pathCenter+=bridgeShift;
    templeCover=max(templeCover,.96*(1.-smoothstep(462.,467.,templeRoute)));
    float pathU=(templeDist-pathCenter)/1.18+.5;
    float narrowPath=smoothstep(.005,.075,pathU)*(1.-smoothstep(.925,.995,pathU));
    vec2 stepUV=vec2(templeRoute*${side===1&&stonePath?'0.05':'0.18'},pathU);
    vec4 paving=texture2D(templeStepping12522,stepUV);
    float stoneMask=smoothstep(.10,.66,paving.a)*narrowPath;templeStoneMatte=stoneMask*templeZone;
    float bare=smoothstep(.11,.61,clearing)*.94*stoneMask;
    diffuseColor.rgb=mix(diffuseColor.rgb,paving.rgb*vec3(.84,.82,.74),templeZone*.94*stoneMask);
    templeCover*=1.-bare;
   }
   if(templeCover>.0001){vec3 leafGround=texture2D(templeLeafCover,tp*.64).rgb*templeLeafTint;
   float leafDrift=.94+.09*sin(tp.x*.78+tp.y*.46+sin(tp.y*.31))+.045*cos(tp.x*1.72-tp.y*1.15);
   diffuseColor.rgb=mix(diffuseColor.rgb,leafGround*leafDrift,templeCover);}`);
  // Willow receives real shadows, the established temple slope does not.
  // Feather this difference over the actual right-hand transition surface,
  // instead of cutting light/shadow at the old straight mesh boundary.
  if(rightJoin){
   const marker='directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;';
   const fadeShadow=`if(directLight.visible && receiveShadow){
    float oldRightShadow=getShadow(directionalShadowMap[ i ],directionalLightShadow.shadowMapSize,directionalLightShadow.shadowIntensity,directionalLightShadow.shadowBias,directionalLightShadow.shadowRadius,vDirectionalShadowCoord[ i ]);
    directLight.color*=mix(1.,oldRightShadow,1.-smoothstep(322.,349.,templeRoute+edgeNoise*.65));
   }`;
   sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace(marker,fadeShadow));
  }
  // Flatten only the added leaf cover's rock normal perturbation and
  // remove its specular glints. Original ground outside the mask is unchanged.
  sh.fragmentShader=sh.fragmentShader.replace('#include <clearcoat_normal_fragment_begin>','if(max(max(templeCover,templeRoadExterior),templeStoneMatte)>.0001)normal=normalize(mix(normal,nonPerturbedNormal,max(max(templeCover,templeRoadExterior),templeStoneMatte)));\n#include <clearcoat_normal_fragment_begin>');
  sh.fragmentShader=sh.fragmentShader.replace('vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;','vec3 outgoingLight = totalDiffuse + totalSpecular*(1.-max(max(templeCover,templeRoadExterior),templeStoneMatte)) + totalEmissiveRadiance;');
 };
 mt.userData.templeLeafBlend=true;mt.customProgramCacheKey=()=>oldKey+'_temple-blend12520_'+templeVariantKey;variants.set(templeVariantKey,mt);return mt;
}
for(const entry of wideSectorMeshes){
 const o=entry.o;if(entry.at!==375||!o.userData.terrainStrip||!o.material?.isMeshStandardMaterial)continue;
 o.material=templeGroundBlend(o.material,'templeBlendUV.x/.4',o.userData.bankSide);
}
// Pink peach petals and a few withered leaves; transparent between
// clusters. Composite into the original ground materials, not another plane.
const [peachLitterTex,peachSparseLitterTex]=(()=>{
 const cv=document.createElement('canvas'),sparse=document.createElement('canvas'),sizePX=1024;cv.width=cv.height=sparse.width=sparse.height=sizePX;const c=cv.getContext('2d'),cSparse=sparse.getContext('2d');
 let st=771531;const rnd=()=>{st=(Math.imul(1664525,st)+1013904223)>>>0;return st/4294967296;};
 const palette=['#f7ccd9','#ebadc6','#efb9d2','#fbe1e7','#e1a1c0','#dfa8bf'];
 // This micro atlas contains only independently scattered individual
 // petals, not a repeated set of large round clusters. The nonrepeating
 // route-space drift map makes the actual broad clumps at metre scale.
 for(let i=0;i<7200;i++){
  const x=rnd()*sizePX,y=rnd()*sizePX,size=3.0+rnd()*4.2,angle=rnd()*TAU,opacity=.84+rnd()*.16,color=i%22===0?'#89704f':palette[Math.floor(rnd()*palette.length)];
  const dxs=[0],dys=[0];if(x<9)dxs.push(sizePX);else if(x>sizePX-9)dxs.push(-sizePX);if(y<9)dys.push(sizePX);else if(y>sizePX-9)dys.push(-sizePX);
  for(const dx of dxs)for(const dy of dys){
   for(const ctx of (i%11===0?[c,cSparse]:[c])){
    ctx.save();ctx.translate(x+dx,y+dy);ctx.rotate(angle);ctx.globalAlpha=opacity;ctx.fillStyle=color;
    ctx.beginPath();ctx.moveTo(0,size*.65);ctx.bezierCurveTo(-size*.93,size*.2,-size*.83,-size*.82,-size*.18,-size*.88);ctx.quadraticCurveTo(size*.12,-size*.65,size*.32,-size*.89);ctx.bezierCurveTo(size*.96,-size*.65,size*.67,size*.22,0,size*.65);ctx.fill();ctx.restore();
   }
  }
 }
 return [cv,sparse].map(canvas=>{const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=4;return tex;});
})();
const peachCanopyBounds={sMin:449,sMax:621,xMin:-43,xMax:43,w:1024,h:512};
// Red = actual canopy footprint. Green = unique wind-deposited petal
// density field for 172 metres of bank. Neither axis repeats; the values
// are a smoothly warped mix of independent hashes at three unequal scales.
// Blue stores a local extra petal deposit immediately around actual roots.
const peachCanopyData=new Uint8Array(peachCanopyBounds.w*peachCanopyBounds.h*4);
function peachDriftNoise(x,y,seed){
 const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
 function hash(a,b){let h=(Math.imul(a,374761393)+Math.imul(b,668265263)+seed)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;}
 const p=hash(i,j),q=hash(i+1,j),r=hash(i,j+1),s=hash(i+1,j+1);
 return (p+(q-p)*u)*(1-v)+(r+(s-r)*u)*v;
}
{
 const {sMin,sMax,xMin,xMax,w,h}=peachCanopyBounds;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const ss=sMin+(i+.5)/w*(sMax-sMin),xx=xMin+(j+.5)/h*(xMax-xMin);
  const wx=ss*.42+xx*.15,wy=xx*.79-ss*.08;
  const bendX=peachDriftNoise(ss*.17,xx*.21,12731)-.5,bendY=peachDriftNoise(ss*.13,xx*.27,69991)-.5;
  const fine=peachDriftNoise(wx+bendX*1.8,wy+bendY*1.5,32019);
  const medium=peachDriftNoise(.19*ss-.10*xx,.32*xx+.045*ss,82301);
  const coarse=peachDriftNoise(ss*.67+xx*.24+bendY,xx*1.34-ss*.12+bendX,27181);
  const shape=.51*fine+.31*medium+.18*coarse;
  peachCanopyData[(j*w+i)*4+1]=Math.round(255*smoothStepJS(.25,.72,shape));
 }
}
const peachCanopyMap=new THREE.DataTexture(peachCanopyData,peachCanopyBounds.w,peachCanopyBounds.h,THREE.RGBAFormat);
peachCanopyMap.minFilter=peachCanopyMap.magFilter=THREE.LinearFilter;peachCanopyMap.needsUpdate=true;
// Paint the smooth footprint of a real branch-end blossom cluster into a
// static, low-resolution route-space texture. X is radial distance from the
// ring baseline (not bank distance); S is distance along the centreline.
// Correct the tangential radius for different inner/outer bank arc lengths.
function stampPeachFootprint(ss,xx,radius){
 const {sMin,sMax,xMin,xMax,w,h}=peachCanopyBounds,u=(ss-sMin)/(sMax-sMin)*w-.5,v=(xx-xMin)/(xMax-xMin)*h-.5;
 const rx=Math.max(1,radius*w/(sMax-sMin)*RADIUS/(RADIUS+xx)),ry=Math.max(1,radius*h/(xMax-xMin));
 for(let j=Math.max(0,Math.ceil(v-ry));j<=Math.min(h-1,Math.floor(v+ry));j++)
  for(let i=Math.max(0,Math.ceil(u-rx));i<=Math.min(w-1,Math.floor(u+rx));i++){
   const d=Math.hypot((i-u)/rx,(j-v)/ry);if(d>=1)continue;
   const q=1-smoothStepJS(.40,1,d),a=Math.round(255*q),idx=(j*w+i)*4;
   // Union of overlapping foliage clusters, not a stack of opaque cards.
   peachCanopyData[idx]=Math.max(peachCanopyData[idx],a);
  }
}
function stampPeachRootDrift(ss,xx,scale,side){
 const {sMin,sMax,xMin,xMax,w,h}=peachCanopyBounds;
 const radius=1.0+.38*scale,rx=radius*w/(sMax-sMin)*RADIUS/(RADIUS+xx),ry=radius*.68*h/(xMax-xMin);
 const u=(ss+.15*Math.sin(ss*.71)-sMin)/(sMax-sMin)*w-.5;
 const v=(xx-side*.16-xMin)/(xMax-xMin)*h-.5;
 for(let j=Math.max(0,Math.ceil(v-ry));j<=Math.min(h-1,Math.floor(v+ry));j++)
  for(let i=Math.max(0,Math.ceil(u-rx));i<=Math.min(w-1,Math.floor(u+rx));i++){
   const dx=(i-u)/rx,dy=(j-v)/ry,edge=Math.hypot(dx+.28*dy,dy)*(.93+.09*Math.sin(dx*4.2+dy*3.8+ss));
   if(edge>=1)continue;
   const q=1-smoothStepJS(.25,1,edge),idx=(j*w+i)*4;
   peachCanopyData[idx]=Math.max(peachCanopyData[idx],Math.round(225*q));
   const old=peachCanopyData[idx+1];
   peachCanopyData[idx+1]=Math.round(old+(255-old)*q*.78);
   // Extra deposits fade sooner than the existing drift stamp. Preserve its
   // fringes and colour; vary the small dense swath to avoid a uniform ring.
   const local=1-smoothStepJS(.18,.84,edge);
   const rootGather=local*(.86+.14*Math.sin(dx*5.1+dy*4.3+ss*.7));
   peachCanopyData[idx+2]=Math.max(peachCanopyData[idx+2],Math.round(255*rootGather));
  }
}
const peachLitterMaterials=new Map();
function peachWithLitter(src,rootsOnly=false){
 if(peachLitterMaterials.has(src))return peachLitterMaterials.get(src);
 const mt=src.clone(),prior=src.onBeforeCompile,oldKey=src.customProgramCacheKey();
 mt.onBeforeCompile=sh=>{
  prior.call(mt,sh);sh.uniforms.peachLitterMap={value:peachLitterTex};sh.uniforms.peachSparseLitterMap={value:peachSparseLitterTex};sh.uniforms.peachCanopyMap={value:peachCanopyMap};
  sh.vertexShader='varying vec3 peachGroundWorld;varying float peachRootUp;\n'+sh.vertexShader;
  sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n peachGroundWorld=(modelMatrix*vec4(position,1.)).xyz; peachRootUp=normalize(mat3(modelMatrix)*objectNormal).y;');
  sh.fragmentShader='uniform sampler2D peachLitterMap,peachSparseLitterMap,peachCanopyMap;varying vec3 peachGroundWorld;varying float peachRootUp;\n'+sh.fragmentShader;
  sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 pl=peachGroundWorld.xz;float routeP=mod(atan(-pl.y,pl.x+318.3098861838)*318.3098861838+2000.,2000.);
   float peachZone=smoothstep(460.,468.,routeP)*(1.-smoothstep(600.,610.,routeP))*smoothstep(.32,.75,peachRootUp);
   float petalsP=0.;
   if(peachZone>.0001){
    float radialP=length(vec2(pl.x+318.3098861838,pl.y))-318.3098861838;
    vec2 canopyUv=vec2((routeP-449.)/172.,(radialP+43.)/86.);
    vec3 orchardP=texture2D(peachCanopyMap,canopyUv).rgb;
    float underP=smoothstep(.10,.86,orchardP.r);
    // Spatially unique density across the full orchard. Small irregular
    // changes in direction and scale also hide the fine atlas repeat;
    // they do not move with the camera, time or tile boundaries.
    float windPatch=smoothstep(.08,.90,orchardP.g);
    vec2 petalUv=pl*.36+vec2(.35*sin(pl.x*.39+pl.y*.11)+.18*sin(pl.y*.71-pl.x*.09),.32*sin(pl.y*.32-pl.x*.17)+.17*sin(pl.x*.66+pl.y*.06));
    // Same clustered, pale pink petal artwork; outside real crowns choose
    // a sparse texture containing one in eleven individual petals, rather
    // than ghosting a full flower carpet at low opacity.
    vec4 petDense=texture2D(peachLitterMap,petalUv),petSparse=texture2D(peachSparseLitterMap,petalUv);
    float routePhaseP=routeP*.02513274123;
    float bankMidP=6.8*sin(routePhaseP)+2.*sin(routePhaseP*2.);
    float bankHalfP=5.4+.95*sin(routePhaseP+1.)+.35*sin(routePhaseP*3.);
    float bankD=abs(radialP-bankMidP)-bankHalfP;
    float lowerSlope=mix(1.,.14,smoothstep(7.5,22.,bankD));
    float densePatch=underP*mix(.28,.97,windPatch)*lowerSlope;
    float aDense=petDense.a*densePatch*peachZone;
    float aSparse=petSparse.a*(1.-densePatch)*mix(.70,.94,windPatch)*peachZone;
    ${rootsOnly?'float rootUp=smoothstep(.35,.85,peachRootUp);aDense=0.;aSparse=petSparse.a*peachZone*.88*rootUp;':''}
    petalsP=aDense+aSparse;
    diffuseColor.rgb=diffuseColor.rgb*(1.-petalsP)+petDense.rgb*aDense+petSparse.rgb*aSparse;
    // Only the immediate foot of a foreground peach tree gets a second,
    // decorrelated sampling of the same small petals. Real gaps remain;
    // the upper slope and all ground beyond these root masks are unchanged.
    float rootGatherP=smoothstep(.06,.92,orchardP.b);
    ${rootsOnly?'rootGatherP*=.52*rootUp;':'rootGatherP*=.72;'}
    if(rootGatherP>.001){
     vec4 extraPetals=texture2D(peachLitterMap,petalUv.yx*vec2(-1.,1.)+vec2(.271,.623));
     float extraA=extraPetals.a*rootGatherP*peachZone;
     diffuseColor.rgb=mix(diffuseColor.rgb,extraPetals.rgb,extraA);
     petalsP+=(1.-petalsP)*extraA;
    }
   }`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <clearcoat_normal_fragment_begin>','if(petalsP>.0001)normal=normalize(mix(normal,nonPerturbedNormal,petalsP));\n#include <clearcoat_normal_fragment_begin>');
  sh.fragmentShader=sh.fragmentShader.replace('vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;','vec3 outgoingLight = totalDiffuse + totalSpecular*(1.-petalsP*.88) + totalEmissiveRadiance;');
 };
 mt.customProgramCacheKey=()=>oldKey+'_peach-litter12525'+(rootsOnly?'_roots':'');peachLitterMaterials.set(src,mt);return mt;
}
// Install only on the detailed peach-bank surfaces. The route mask keeps
// the ginkgo, market and all other sections in those same sectors intact.
for(const entry of wideSectorMeshes){const o=entry.o;if((entry.at===375||entry.at===625)&&o.userData.terrainStrip&&o.userData.bankMin<3.6&&o.material?.isMeshStandardMaterial)o.material=peachWithLitter(o.material);}
// The former rectangular translucent litter sheet is superseded by the
// shared ground blend. Individual modeled ginkgo leaves remain untouched.
const templeLitter=new THREE.Group();scene.add(templeLitter);
// Unique autumn courtyard behind the old ginkgo: an actual moon-gate opening
// in a weathered ochre wall, topped with gray tiles, visible from the river.
function ginkgoTempleCourt(){
 const p=new THREE.Group(),ss=landmarkS+1.8,side=landmarkSide,depth=5.25;
 const base=landY(ss,side,depth);p.position.copy(loc(ss,side*(half(ss)+depth),base));p.rotation.y=-side*PI/2;
 const ochre=aged(mat('#dbac45',plaster),0),ochreDeep=aged(mat('#ba8b35',plaster),0),wallW=9.1,wallH=3.12,gx=2.1,cy=1.42,rad=1.22;
 const wallShape=new THREE.Shape();wallShape.moveTo(-wallW/2,0);wallShape.lineTo(wallW/2,0);wallShape.lineTo(wallW/2,wallH);wallShape.lineTo(-wallW/2,wallH);wallShape.closePath();
 const hole=new THREE.Path();hole.absarc(gx,cy,rad,0,TAU,true);wallShape.holes.push(hole);
 const geo=new THREE.ExtrudeGeometry(wallShape,{depth:.32,bevelEnabled:false,curveSegments:48});geo.translate(0,0,-.16);
 const wall=new THREE.Mesh(geo,ochre);wall.castShadow=true;wall.receiveShadow=true;p.add(wall);
 for(const x of [-3.14,3.80])box(p,m.stone,x,.14,0,x<0?2.8:1.4,.28,.48);
 for(const z of [-.175,.175])mesh(new THREE.TorusGeometry(rad+.035,.072,8,80),m.stone,p,gx,cy,z);
 box(p,m.stone,gx,.12,0,2.05,.20,.78);
 for(let j=0;j<3;j++)box(p,m.path,gx,.035-j*.11,.39+j*.40,1.91,.15,.47);
 roof(p,wallW,.60,wallH-.03,.35,m.roof[1]);
 for(const x of [-4.35,4.35]){box(p,m.beam,x,wallH*.5,0,.26,wallH,.42);box(p,m.stone,x,.24,0,.38,.48,.52);}
 // A compact yellow-walled temple hall through the gateway.
 const shrine=new THREE.Group();shrine.position.set(gx-.35,.62,-2.85);shrine.scale.set(1.65,1.46,1.35);p.add(shrine);
 box(shrine,m.stone,0,.12,0,4.25,.27,2.3);box(shrine,ochreDeep,0,1.52,-.16,3.85,2.65,1.65);
 for(const x of [-1.72,1.72])box(shrine,m.maroon,x,1.48,.91,.20,2.64,.20);
 box(shrine,m.dark,0,1.22,.75,1.18,2.17,.12);
 for(const x of [-1.12,1.12])windowPanel(shrine,x,1.51,.78,.51,.94,true);
 box(shrine,m.warm,0,2.91,.87,3.95,.18,.16);
 roof(shrine,4.1,2.3,2.94,.92,m.roof[0],{width:3.85,depth:1.65,z:-.16,top:2.845,material:ochreDeep});const upper=new THREE.Group();upper.position.set(0,3.15,-.06);shrine.add(upper);box(upper,ochreDeep,0,.28,0,2.4,.56,1.4);roof(upper,2.76,1.67,.59,.52,m.roof[1],{width:2.4,depth:1.4,top:.56,material:ochreDeep});
 for(const x of [-1.35,1.35]){rod(shrine,m.rope,v3(x,2.84,.95),v3(x,2.53,.95),.013);lantern(shrine,x,2.39,.95,.95,false,true);}
 for(const x of [gx-1.44,gx+1.44]){box(p,m.stone,x,.34,.33,.22,.60,.24);mesh(new THREE.SphereGeometry(.13,10,8),m.stone,p,x,.68,.33);}
 // Paved courtyard apron covered by actual small gold fan-shaped leaves.
 box(p,m.stone,.05,-.39,1.15,wallW+.45,.73,2.7);box(p,templeLeafGroundMat,.05,-.075,1.15,wallW+.45,.16,2.7);
 const gate=new THREE.Group();gate.position.set(gx,.015,.64);p.add(gate);
 for(const x of [-1.52,1.52]){box(gate,m.maroon,x,1.56,.38,.23,2.96,.24);box(gate,m.stone,x,.16,.38,.38,.30,.39);}
 box(gate,m.maroon,0,2.86,.38,3.36,.25,.31);roof(gate,3.35,1.38,3.03,.76,m.roof[0]);
 for(const x of [-1.23,1.23])lantern(gate,x,2.30,.43,.63,false,true);
 // Temple courtyard details inspired by the photographed Gaochong Temple:
 // low stone balustrades framing an open approach, a bronze three-legged censer.
 const pale=mat('#a9aaa0',plaster),bronze=mat('#494536',null,{metalness:.48,roughness:.63});
 for(const x0 of [-3.95,.10,4.48]){const z=2.35;box(p,pale,x0,.37,z,.18,.74,.19);box(p,pale,x0,.76,z,.26,.10,.27);}
 for(const [a,b] of [[-3.95,.10]]){for(const y of [.19,.56])box(p,pale,(a+b)/2,y,2.35,b-a,.10,.12);for(let x=a+.34;x<b-.12;x+=.42)box(p,pale,x,.38,2.35,.065,.34,.08);}
 const cx=-1.55,cz=1.18;box(p,m.stone,cx,.08,cz,.91,.16,.73);
 for(let j=0;j<3;j++){const a=j*TAU/3;rod(p,bronze,v3(cx+.23*Math.cos(a),.42,cz+.23*Math.sin(a)),v3(cx+.32*Math.cos(a),.16,cz+.32*Math.sin(a)),.065);}
 const profile=[[0,.27],[.21,.29],[.30,.40],[.34,.55],[.27,.69],[.32,.70],[.32,.74],[.25,.74],[.23,.66]].map(x=>new THREE.Vector2(...x));
 mesh(new THREE.LatheGeometry(profile,32),bronze,p,cx,0,cz);
 for(const side of [-1,1])mesh(new THREE.TorusGeometry(.14,.039,8,20),bronze,p,cx+side*.34,.66,cz,1,1,1,0,0,0);
 mesh(new THREE.ConeGeometry(.34,.19,8),bronze,p,cx,.90,cz);mesh(new THREE.SphereGeometry(.075,12,8),bronze,p,cx,1.02,cz);

 const leafG=new THREE.BufferGeometry(),P=[0,0,0],I=[],N=11;
 for(let j=0;j<=N;j++){let a=(j/N-.5)*2.40,r=.046*(1-.20*Math.exp(-Math.pow(a/.14,2)));P.push(Math.sin(a)*r,0,Math.cos(a)*r);if(j<N)I.push(0,j+1,j+2);}
 leafG.setAttribute('position',new THREE.Float32BufferAttribute(P,3));leafG.setIndex(I);leafG.computeVertexNormals();
 const leafMat=new THREE.MeshStandardMaterial({color:'#ffffff',side:THREE.DoubleSide,roughness:.96}),leaves=new THREE.InstancedMesh(leafG,leafMat,2450),ob=new THREE.Object3D(),gold=['#e8b238','#f6d050','#bf9133','#d3ae43','#f0c74a','#c79931'];
 let seed=971746;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<leaves.count;i++){const x=(rand()-.5)*(wallW+.30),z=.45+rand()*1.90;ob.position.set(x,.021+rand()*.014,z);ob.rotation.set((rand()-.5)*.10,rand()*TAU,(rand()-.5)*.12);ob.scale.setScalar(.75+rand()*.83);ob.updateMatrix();leaves.setMatrixAt(i,ob.matrix);leaves.setColorAt(i,new THREE.Color(gold[Math.floor(rand()*gold.length)]));}
 leaves.instanceMatrix.needsUpdate=true;leaves.instanceColor.needsUpdate=true;leaves.computeBoundingSphere();leaves.receiveShadow=true;p.add(leaves);
 p.traverse(o=>{if(o.isMesh){o.castShadow=o!==leaves;o.receiveShadow=true;}});
 placeRingObject(p);scene.add(p);return p;
}
const autumnTemple=ginkgoTempleCourt();


for(let i=0;i<dockPeople.length;i++){placeRingObject(dockPeople[i]);placeRingObject(dockMarkers[i]);}
const routeStats={length:ROUTE_LENGTH,closed:true,sectors:REACHES.length,docks:docks.length,districts,crowd:0};
const districtGroups=[],townPeople=[];
function districtRoot(ss,side,d,y){const p=new THREE.Group();p.position.copy(loc(ss,side*(half(ss)+d),y));placeRingObject(p);scene.add(p);districtGroups.push({p,s:ss});return p}
function resident(parent,x,z,y,gender,palette,idx,span=.55,activeArms=false){
 const holder=new THREE.Group();holder.position.set(x,y,z);holder.rotation.y=(idx%2?PI:0)+.20*Math.sin(idx*1.32);parent.add(holder);
 const phase=idx*.96+z*.13,rig=idleRig(holder,gender,palette,1.57+.12*Math.sin(idx*3.7),phase,false,'default',activeArms);rig.span=span;poseIdle(rig,0);
 townPeople.push({o:holder,yaw:holder.rotation.y,phase,rig});routeStats.crowd++;return holder;
}
let gardenParts;const flowerSoil=new THREE.MeshStandardMaterial({color:'#6a5032',map:dryRock,normalMap:dryNormal,roughnessMap:dryRough,roughness:1});
function flowerbed(p,x,z,w,l,palette){
 box(p,m.rock,x,.095,z,w,.19,l);box(p,flowerSoil,x,.200,z,w-.13,.075,l-.13);
 for(const sign of [-1,1])for(let j=0;j<Math.ceil(l/.28);j++){const zz=z-l*.5+(j+.5)*l/Math.ceil(l/.28);box(p,m.rock,x+sign*(w*.5-.062),.220+rr(-.012,.025),zz,.14,rr(.12,.18),l/Math.ceil(l/.28)-.012,0,rr(-.045,.045),rr(-.030,.030));}
 // Fine, curved chrysanthemum-like petals and lanceolate foliage, in separate instanced meshes.
 if(!gardenParts){
  function geo(P,I){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
  const P=[],I=[];
  for(let layer=0;layer<2;layer++){
   const n=layer?13:16;
   for(let j=0;j<n;j++){const a=j/n*TAU+layer*.24,base=P.length/3;
    for(let k=0;k<=8;k++){const t=k/8,r=.14+(layer?.56:.91)*t,w=(layer?.15:.17)*Math.pow(Math.sin(PI*t),.68)+.006;
     for(let h=-1;h<=1;h++){const py=.06+layer*.14+.16*Math.sin(t*PI*.8)+.08*h*h*Math.sin(PI*t)-.16*t*t*t;
      P.push(r*Math.cos(a)-h*w*Math.sin(a),py,r*Math.sin(a)+h*w*Math.cos(a));}
     if(k<8){const q=base+k*3,b=q+3;I.push(q,b,q+1,q+1,b,b+1,q+1,b+1,q+2,q+2,b+1,b+2);}
    }
   }
  }
  const petal=geo(P,I),LP=[],LI=[];
  for(let j=0;j<=10;j++){let t=j/10,width=.5*Math.pow(Math.sin(PI*t),.82);
   for(let k=-1;k<=1;k++)LP.push(k*width,.12*Math.sin(PI*t)-.20*t*t-.09*Math.abs(k)*Math.sin(PI*t),t);
   if(j<10){let q=j*3,b=q+3;LI.push(q,b,q+1,q+1,b,b+1,q+1,b+1,q+2,q+2,b+1,b+2);}
  }
  gardenParts={petal,leaf:geo(LP,LI),stem:new THREE.CylinderGeometry(1,1,1,5),heart:new THREE.SphereGeometry(1,10,6),mat:new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.8,side:THREE.DoubleSide})};
 }
 const g=gardenParts,n=Math.floor(w*l*37),o=new THREE.Object3D(),stems=new THREE.InstancedMesh(g.stem,g.mat,n),leaves=new THREE.InstancedMesh(g.leaf,g.mat,n*4),blooms=new THREE.InstancedMesh(g.petal,g.mat,n),hearts=new THREE.InstancedMesh(g.heart,g.mat,n);
 const greens=['#587137','#708844','#496333','#84964c','#3f582b'],yellows=['#c68b39','#dfaa45','#e8b552','#b77930'];
 const set=(mesh,i,x,y,z,sx,sy,sz,rx,ry,rz,color)=>{o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,new THREE.Color(color))};
 for(let i=0;i<n;i++){const xx=x+rr(-w*.44,w*.44),zz=z+rr(-l*.44,l*.44),h=rr(.15,.40),r=rr(.038,.071),yy=.249+h,ang=rr(0,TAU),tx=rr(-.028,.028),tz=rr(-.025,.025);
  set(stems,i,xx,.249+h*.5,zz,.0038,h,.0038,0,0,0,pick(greens));
  for(let j=0;j<4;j++){const len=rr(.065,.13);set(leaves,i*4+j,xx,.249+h*(.23+.17*j),zz,len*.47,len*.55,len,rr(-.85,-.32),ang+j*2.4,rr(-.14,.14),pick(greens));}
  set(blooms,i,xx,yy,zz,r,rr(r*.75,r*1.2),r,tx*7,ang,tz*7,pick(palette));
  set(hearts,i,xx,yy+r*.13,zz,r*.23,r*.11,r*.23,0,ang,0,pick(yellows));
 }
 for(const mesh of [stems,leaves,blooms,hearts]){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.receiveShadow=true;p.add(mesh);}
}
const hydrangeaPalettes=[['#aebfdf','#c5d2e9','#92a9cf'],['#c7b9df','#dfd2eb','#af9dcd'],['#e8c1d0','#f0d6da','#d9aac3'],['#e8e4d8','#f6f1e5','#d5e0cc']];
const hydroGeos=hydrangeaPalettes.map((palette,i)=>makeHydrangea(957+i*193,palette)),hydroReachGeos=hydrangeaPalettes.map((palette,i)=>makeHydrangea(2957+i*193,palette,true));
const hydroMat=new THREE.MeshStandardMaterial({vertexColors:true,map:makeHydrangeaAtlas(),alphaTest:.32,side:THREE.DoubleSide,roughness:.91});
// A small diffuse lift is limited to the flower half of the texture atlas.
hydroMat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*.045*step(.50,vMapUv.x);');};hydroMat.customProgramCacheKey=()=> 'hydrangea-sepal-light9923';
function hydrangeaBed(p,x,z,w,l,variant=0,soil=true,lod=false){
 if(soil){box(p,m.rock,x,.095,z,w,.19,l);box(p,flowerSoil,x,.200,z,w-.10,.075,l-.10);}
 // Rows overlap into one thick natural thicket rather than separate visible
 // stems. Larger bushes sit behind smaller uneven foreground shrubs.
 const groups=[[],[],[],[]],dummy=new THREE.Object3D();
 const side=x>=0?1:-1;
 for(let row=0;row<2;row++){
  const count=Math.max(3,Math.floor(l/(lod?(row===0?.84:.73):(row===0?.64:.57))));
  for(let i=0;i<count;i++){
   const j=(variant%4===3&&i%5===0)?3:(variant%4===2&&i%6===0)?2:i%4===0?1:0;
   const qx=x+side*(row===0?-.20:.20)*w+rr(-.13,.13),qz=z-l*.5+(i+.5+(row===0?.10:-.10))*l/count+rr(-.08,.08);
   dummy.position.set(qx,.24,qz);dummy.rotation.set(rr(-.06,.06),rr(0,TAU),rr(-.06,.06));
   const scale=row===0?rr(1.65,2.03):rr(1.18,1.66);dummy.scale.set(scale*rr(.91,1.14),scale*rr(.90,1.19),scale*rr(.90,1.12));dummy.updateMatrix();groups[j].push(dummy.matrix.clone());
  }
 }
 for(let j=0;j<4;j++)if(groups[j].length){const mesh=new THREE.InstancedMesh((lod?hydroReachGeos:hydroGeos)[j],hydroMat,groups[j].length);groups[j].forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.castShadow=true;mesh.receiveShadow=true;p.add(mesh);}
}

// Small Jiangnan street vendors face the water, with different period-style wares.
const marketCanvas=['#ae9a75','#9f7462','#809687','#b7a782','#8192a0'].map(c=>mat(c,linenMap,{side:THREE.DoubleSide,bumpMap:linenMap,bumpScale:.020}));
const marketFruit=['#a4a350','#bd663e','#d2a23b','#8f8752'].map(c=>mat(c));
const pottery=['#b59a70','#587466','#657d88','#ad765a'].map(c=>mat(c,null,{roughness:.72}));
const marketSigns=new Map();
function marketSign(word){if(marketSigns.has(word))return marketSigns.get(word);const c=document.createElement('canvas');c.width=128;c.height=192;const ctx=c.getContext('2d');ctx.fillStyle='#cfb889';ctx.fillRect(0,0,128,192);ctx.strokeStyle='#6a4632';ctx.lineWidth=6;ctx.strokeRect(5,5,118,182);ctx.font='bold 49px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#483322';for(const [i,ch] of Array.from(word).entries())ctx.fillText(ch,64,53+i*73);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const mt=mat('#ffffff',tex,{roughness:.95,side:THREE.DoubleSide});marketSigns.set(word,mt);return mt;}
const fishSilver=mat('#a1b1ac',null,{roughness:.56,metalness:.12}),fishDark=mat('#6c6252'),riceSack=mat('#c2b28d',linenMap),steamedBun=mat('#e5d9b7'),teaGreen=mat('#63734a');
function marketStall(p,x,z,i,side){
 const stand=new THREE.Group();stand.position.set(x,.04,z);stand.rotation.y=-side*PI/2;p.add(stand);
 const kind=((i%5)+5)%5,food=side<0,tableH=food?[.59,.68,.82,.75,.61][kind]:[.78,.91,.76,.72,.82][kind],W=(food?[1.92,1.42,2.16,1.66,1.82]:[1.64,1.85,2.08,1.64,1.94])[kind],D=food?.76:.67,y=tableH+.074;
 box(stand,food?m.board:m.warm,0,tableH,0,W,.14,D);
 for(const xx of [-W*.40,W*.40])for(const zz of [-D*.36,D*.36])box(stand,m.dark,xx,tableH*.48,zz,.10,tableH*.94,.10);
 if(kind===1||(!food&&kind===2)){box(stand,m.board,0,.28,-.02,W*.89,.09,D*.70);}
 // Fresh food: open wooden tables, simple reed lean-tos, an occasional
 // cloth parasol. Tea and crafts: covered booths, striped fabric, tall racks.
 const cover=food?[0,1,2,0,1][kind]:[3,2,3,1,2][kind],top=food?1.82+kind*.045:2.12+kind*.045;
 if(cover===1||cover===2){for(const xx of [-W*.55,W*.55])for(const zz of [-.46,.46])rod(stand,m.beam,v3(xx,.05,zz),v3(xx,top-.02,zz),food?.033:.042);
  const P=[],UV=[],I=[],nx=12,nz=8;
  for(let a=0;a<=nx;a++)for(let b=0;b<=nz;b++){const u=a/nx,v=b/nz;const bend=cover===1?.09*(1-v):.21*Math.sin(PI*v);P.push((u-.5)*(W+.44),top+bend-.045*Math.sin(PI*u),(v-.5)*1.13);UV.push(u*2,v);if(a<nx&&b<nz){const q=a*(nz+1)+b,k=q+nz+1;I.push(q,k,q+1,q+1,k,k+1);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();stand.add(new THREE.Mesh(g,cover===1&&food?m.woven:marketCanvas[(kind+(food?0:2))%5]));
 }else if(cover===3){for(const xx of [-W*.53,W*.53])for(const zz of [-.45,.45])rod(stand,commerceRed,v3(xx,.06,zz),v3(xx,top-.035,zz),.055);roof(stand,W+.05,1.08,top-.08,.30,m.roof[1]);}
 if(cover!==0){if(food){if(kind===2)lantern(stand,-W*.46,top-.27,.38,.47,false,false);}else lantern(stand,W*.45,top-.27,.42,.55,false,true);}
 const words=food?['魚鮮','穀米','時蔬','果子','竹器']:['茶肆','陶器','布莊','小食','茶點'];const sign=marketSign(words[kind]);
 if(cover!==0)mesh(new THREE.PlaneGeometry(.31,.47),sign,stand,W*.43,top-.43,.48);else{rod(stand,m.warm,v3(-W*.40,.05,.38),v3(-W*.40,1.43,.38),.031);mesh(new THREE.PlaneGeometry(.31,.47),sign,stand,-W*.40,1.19,.39);}
 const jar=(xx,zz,sc,mat0,dy=0)=>{const pts=[[0,0],[.12,0],[.145,.07],[.13,.21],[.065,.25],[.065,.29],[.084,.29]].map(a=>new THREE.Vector2(...a));mesh(new THREE.LatheGeometry(pts,14),mat0,stand,xx,y+dy,zz,sc,sc,sc);};
 const tray=(xx,zz,w=.45)=>box(stand,m.board,xx,y+.04,zz,w,.08,.46);
 if(food&&kind===0){
  for(let a=0;a<3;a++){const xx=(a-1)*W*.28;tray(xx,0,W*.25);for(let j=0;j<5;j++){let xx2=xx+rr(-.12,.12),zz=rr(-.17,.17),sz=rr(.12,.19),angle=rr(-.55,.55);const o=new THREE.Group();o.position.set(xx2,y+.11,zz);o.rotation.y=angle;stand.add(o);sph(o,fishSilver,0,0,0,sz,.035, .055);mesh(new THREE.ConeGeometry(.038,.066,3),fishDark,o,-sz*.83,0,0,1,1,1,0,0,PI/2);sph(o,fishDark,sz*.63,.024,.025,.012,.012,.012);}}
  wickerBasket(stand,-W*.41,.02,.02,.72);
 }else if(food&&kind===1){for(let j=0;j<4;j++){const xx=(j-1.5)*.30;sph(stand,riceSack,xx,y+.16,0,.15,.18,.15);sph(stand,m.linen,xx,y+.32,.002,.085,.045,.081);rod(stand,m.rope,v3(xx-.08,y+.28,0),v3(xx+.08,y+.28,0),.007);}for(const x of [-.37,.37])sph(stand,riceSack,x,.21,.10,.25,.28,.27);
 }else if(food&&(kind===2||kind===3)){for(let a=0;a<3;a++){const xx=(a-1)*W*.30;tray(xx,0,W*.28);for(let j=0;j<19;j++){const sz=rr(.045,.072);let mx=xx+rr(-.16,.16),mz=rr(-.17,.17);sph(stand,kind===3?marketFruit[(a+kind)%4]:m.leaf[(a+j)%4],mx,y+.10+rr(0,.065),mz,sz*(kind===2?.9:1.08),sz,sz*(kind===2?1.55:1));}}}
 else if(food){for(let j=0;j<4;j++)wickerBasket(stand,(j-1.5)*W*.20,y+.01,0,rr(.50,.73));for(const x of [-.40,.40])wickerBasket(stand,x,.04,.06,.85);}
 else if(kind===0||kind===4){for(let a=0;a<4;a++){jar((a-1.5)*W*.19,-.10,.72,pottery[a%4]);mesh(new THREE.CylinderGeometry(.067,.041,.074,12),pottery[(a+2)%4],stand,(a-1.5)*W*.19,y+.06,.18);}sph(stand,pottery[1],0,y+.23,.10,.13,.10,.11);rod(stand,pottery[1],v3(.08,y+.22,.10),v3(.22,y+.31,.10),.026);}
 else if(kind===1){for(let j=0;j<6;j++){jar((j-2.5)*W*.14,-.04,rr(.73,1.12),pottery[j%4]);}for(let j=0;j<3;j++)jar((j-1)*.40,0,1.27,pottery[(j+1)%4],.39-y);}
 else if(kind===2){for(let j=0;j<6;j++){const xx=(j-2.5)*W*.14;mesh(new THREE.CylinderGeometry(.077,.077,.46,12),marketCanvas[j%5],stand,xx,y+.09,.02,1,1,1,PI/2,0,0);}for(let j=0;j<3;j++){box(stand,marketCanvas[(j+1)%5],-W*.30+j*.39,1.59,-.34,.31,.53,.035);}}
 else{for(let j=0;j<3;j++){const xx=(j-1)*W*.25;mesh(new THREE.CylinderGeometry(.21,.21,.13,18),m.woven,stand,xx,y+.065,0);for(let k=0;k<7;k++){const a=k*TAU/7;sph(stand,steamedBun,xx+.12*Math.cos(a),y+.16,.12*Math.sin(a),.056,.047,.055);}}}
}
function relaxMarketRig12522(rig){
 if(!rig?.bones)return;rig.marketRelaxed=true;
 for(const side of ['L','R']){
  const shoulder=rig.bones['Shoulder'+side];
  if(shoulder){shoulder.position.y-=.035;shoulder.position.x*=.96;}
 }
 rig.root.updateWorldMatrix(true,true);rig.poses=idleArmPoses(rig);poseIdle(rig,0);
}
function marketPerson(p,side,role,z,index,extra={}){
 const config={role,side,z,index,phase:rr(0,22),...extra},pose=marketPose(config,0);
 resident(p,pose.x,pose.z,.105,(index+(side>0?1:0)+(role==='shopper'?2:0))%4?'man':'woman',(index+(side>0?4:0))%8,index+48+Number(side>0)*31,0,true);
 const q=townPeople[townPeople.length-1];q.market=config;q.yaw=pose.yaw;q.o.rotation.y=pose.yaw;relaxMarketRig12522(q.rig);
 passengerWardrobe(q.rig,index+(side>0?33:0)+(role==='shopper'?6:0));
 if(role==='shopper'&&index%3===0||role==='walker'&&index%4===0){
  const childHolder=new THREE.Group();p.add(childHolder);const childIndex=index+(side>0?7:0),height=.91+.28*(.5+.5*Math.sin(childIndex*1.79)),child=idleRig(childHolder,childIndex%2?'man':'woman',2+childIndex%5,height,config.phase+.32,false,'default',true);child.span=0;childAppearance(child,childIndex);relaxMarketRig12522(child);
  childHolder.position.set(pose.x+side*.21,.105,pose.z+.54);
  childHolder.rotation.y=pose.yaw;townPeople.push({o:childHolder,yaw:pose.yaw,phase:config.phase+.32,rig:child,market:{...config,companion:true}});routeStats.crowd++;
 }
 if(role==='vendor'&&q.rig.src&&index%3!==1){const apron=mesh(new THREE.PlaneGeometry(.34,.48),mat(side<0?'#79796b':'#a89c83',linenMap,{side:THREE.DoubleSide}),q.rig.src,0,.88,.18);q.rig.src.updateMatrixWorld(true);if(q.rig.bones?.Pelvis)q.rig.bones.Pelvis.attach(apron);}

}
function poseMarket(q,t){
 const pose=marketPose(q.market,t),rig=q.rig;
 q.o.position.x=pose.x+(q.market.companion?q.market.side*.20:0);q.o.position.z=pose.z+(q.market.companion?.51*Math.cos(pose.yaw):0);q.o.rotation.y=pose.yaw;
 poseIdle(rig,t);
 if(!rig.bones)return;
 const step=t*7.6+q.phase;rig.root.rotation.y=0;rig.root.position.set(0,.009*pose.walk*Math.abs(Math.sin(step)),0);rig.walkUniform.value=pose.walk;rig.stepUniform.value=step;
 if(pose.walk>.05){for(let i=0;i<armBoneNames.length;i++){const b=rig.bones[armBoneNames[i]];if(!b)continue;b.quaternion.copy(rig.poses[0][i]);if(i%3===0){idleEuler.set(.11*pose.walk*Math.sin(step+(i>2?PI:0)),0,0);idleQ.setFromEuler(idleEuler);b.quaternion.multiply(idleQ);}}}
 else if(pose.gesture>0){const g=pose.gesture*(q.market.side<0?.70:.48);for(let i=0;i<armBoneNames.length;i++){const b=rig.bones[armBoneNames[i]];if(b)b.quaternion.copy(rig.poses[1][i]).slerp(rig.poses[6+(q.market.index%2)][i],g);}
 idleTurn(rig.bones.Head,.08+.09*g,.10*Math.sin(t*.44+q.phase),.025*Math.sin(t*.51));idleTurn(rig.bones.Chest,.035+.05*g,.025*Math.sin(t*.5),0);}
}
function gardenPavilion(p,z,style){
 const q=new THREE.Group();q.position.set(0,.03,z);p.add(q);box(q,m.stone,0,.10,0,3.0,.25,3.9);box(q,m.board,0,.27,0,2.80,.11,3.65);
 for(const x of [-1.17,1.17])for(const z of [-1.57,1.57]){box(q,m.dark,x,1.68,z,.20,2.72,.20);box(q,m.stone,x,.35,z,.35,.23,.35);}
 for(const z of [-1.57,1.57]){box(q,m.beam,0,2.87,z,2.6,.23,.23);for(let j=0;j<7;j++)box(q,m.dark,-1.16+j*.39,.66,z,.055,.75,.06);box(q,m.warm,0,1.03,z,2.5,.10,.12);}
 // two tiers with swept eaves, carved fascia and the warm lanterns of the waterside reference.
 roof(q,3.05,3.9,2.95,1.05,m.roof[style%3]);const upper=new THREE.Group();upper.position.y=3.66;q.add(upper);box(upper,m.beam,0,.27,0,1.45,.52,2.02);roof(upper,1.66,2.25,.55,.72,m.roof[(style+1)%3],{width:1.45,depth:2.02,top:.53,material:m.beam});
 for(const x of [-1.05,1.05])lantern(q,x,2.35,1.57,.72,false,true);
}
// The morning district's raised, two-storey viewing hall is a unique
// silhouette; the final market district has a long covered waterside arcade.
function morningHall(p){
 const q=new THREE.Group();p.add(q);box(q,m.stone,0,.15,0,3.32,.30,6.2);
 for(const x of [-1.35,1.35])for(const z of [-2.4,0,2.4]){box(q,m.dark,x,1.95,z,.27,3.5,.27);box(q,m.stone,x,.35,z,.37,.35,.37);}
 box(q,m.board,0,3.56,0,3.36,.22,6.25);roof(q,4.1,6.6,3.68,1.05,m.roof[0]);
 const upper=new THREE.Group();upper.position.y=4.24;q.add(upper);box(upper,m.board,0,.20,0,2.55,.24,3.6);
 for(const x of [-1.03,1.03])for(const z of [-1.47,1.47])box(upper,m.beam,x,1.18,z,.20,1.90,.20);
 for(const z of [-1.47,1.47])box(upper,m.dark,0,.69,z,2.20,.13,.12);
 roof(upper,3.04,4.05,2.18,1.05,m.roof[0]);
 for(const z of [-2.25,2.25])lantern(q,-1.34,2.98,z,.85,false,false);
}
const arborFlowers=foliageM[2].clone();delete arborFlowers.userData.windTree;arborFlowers.onBeforeCompile=()=>{};arborFlowers.customProgramCacheKey=()=> "arbor-flowers58";
function flowerArbor(p,side){
 const x=side*.88;
 for(const z of [-5.9,-3.9,-1.9,1.9,3.9,5.9]){
  for(const xx of [x-.34,x+.34]){box(p,m.warm,xx,1.33,z,.12,2.60,.12);}
  box(p,m.warm,x,2.58,z,1.05,.12,.16);
  for(let j=0;j<5;j++){
   const dx=(j-2)*.20,zz=z+.19*Math.sin(j*2.4);
   mesh(foliagePlane,arborFlowers,p,x+dx,2.65+.18*Math.sin(j),zz,.97,.79,1,.76*Math.sin(j),j*1.3,.52*Math.cos(j*1.4));
   mesh(foliagePlane,arborFlowers,p,x+dx,2.58,zz,.92,.83,1,.4,j*1.7+.7,0);
  }
 }
 for(const xx of [x-.33,x+.33])box(p,m.warm,xx,2.60,0,.10,.10,12.2);
}
function coveredMarketArcade(p,side){
 const x=side*1.7;
 for(const z of [-6.2,-3.1,0,3.1,6.2])for(const xx of [x-.54,x+.54])box(p,m.dark,xx,1.57,z,.15,3.0,.15);
 roof(p,1.55,13.1,3.05,.69,m.roof[1]);
 for(const z of [-4.5,0,4.5])lantern(p,x-side*.65,2.62,z,.70,false,true);
}
function wineHouse(ss,side){
 const p=districtRoot(ss,side,8.8,landY(ss,side,8.8));p.rotation.y+=-side*PI/2;
 const W=6.65,D=4.35;
 box(p,m.stone,0,.20,0,W+.32,.41,D+.35);
 for(let floor=0;floor<3;floor++){const y=.39+floor*2.12;
  box(p,commerceCream,0,y+1.04,-.28,W-.28,2.04,D-.48);
  for(const x of [-W*.46,-W*.155,W*.155,W*.46]){box(p,commerceRed,x,y+1.04,D*.42,.25,2.13,.24);for(const zz of [-D*.43,D*.43])box(p,commerceDeep,x,y+.04,zz,.34,.22,.30);}
  for(const x of [-2.13,0,2.13])windowPanel(p,x,y+1.06,D*.43,1.26,1.42,floor!==2);
  if(floor>0){box(p,commerceDeep,0,y-.06,D*.60,W+.20,.16,1.12);for(let j=0;j<13;j++){const x=-W*.48+j*W*.96/12;box(p,commerceRed,x,y+.48,D*.80,.085,.87,.10);}box(p,commerceGold,0,y+.91,D*.80,W+.10,.12,.14);}
  if(floor<2)roof(p,W+.42,D+.18,y+1.98,.48,m.roof[1]);
 }
 roof(p,W+.65,D+.54,6.78,1.18,m.roof[1],{width:W-.28,depth:D-.48,z:-.28,top:6.69,material:commerceCream});
 for(const x of [-2.65,-.90,.90,2.65])for(const y of [2.16,4.26])lantern(p,x,y,D*.70,.92,false,true);
 const cv=document.createElement('canvas');cv.width=256;cv.height=512;const ctx=cv.getContext('2d');ctx.fillStyle='#e8c88a';ctx.fillRect(0,0,256,512);ctx.strokeStyle='#7f2e24';ctx.lineWidth=18;ctx.strokeRect(9,9,238,494);
 for(const [i,c] of [...'酒樓'].entries()){const idx=dockBrushChars.indexOf(c);ctx.drawImage(dockBrushAtlas.image,(idx%8)*256,Math.floor(idx/8)*256,256,256,15,i*256+13,226,226);}
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;const sign=mat('#fff1df',tex,{roughness:.93});box(p,commerceDeep,-W*.42,4.05,D*.89,.52,1.15,.12);mesh(new THREE.PlaneGeometry(.48,1.1),sign,p,-W*.42,4.05,D*.96);
}
// Eight-sided swept roof: individual polygonal eaves rise at the corners.
// Seven-storey Cishou-style octagonal Buddhist pagoda. Solid ochre tower
// core, dark tiled curved eaves, red wooden columns and open galleries.
function octagonalRoof(radius,rise){
 const P=[],UV=[],I=[],levels=10,segments=64;
 for(let j=0;j<=levels;j++){const t=j/levels,r=radius*(.38+.62*t);
  for(let i=0;i<=segments;i++){let k=Math.floor(i/8),u=(i%8)/8,a=k*TAU/8,b=a+TAU/8;const x=(Math.cos(a)*(1-u)+Math.cos(b)*u)*r,z=(Math.sin(a)*(1-u)+Math.sin(b)*u)*r;
   const yy=rise*Math.pow(1-t,1.55)+rise*.78*Math.pow(t,3.6)*Math.pow(Math.abs(2*u-1),4)-rise*.12*Math.sin(PI*t);P.push(x,yy,z);UV.push(i/segments*8,t*2.1);
   if(j<levels&&i<segments){const a=j*(segments+1)+i,b=a+segments+1;I.push(a,b,a+1,a+1,b,b+1);}
  }}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();return g;
}
function lotusPagoda(){
 const ss=LOTUS_PAGODA_S,side=1,off=LOTUS_PAGODA_ENTRY.off,ground=landY(ss,side,off),p=districtRoot(ss,side,off,ground),tower=new THREE.Group();p.add(tower);
 // Seven real floor heights (roughly 3.3–4.8 m) and a 40 m silhouette.
 // A masonry plinth follows the slope and supports the entire enlarged footprint.
 tower.scale.set(2.0,2.5,2.0);tower.position.y=.35;
 const plinthR=7.05,lowest=Math.min(...Array.from({length:16},(_,j)=>{const a=j*TAU/16;return landY(ss-plinthR*Math.sin(a),side,off+plinthR*Math.cos(a));}));
 const foundation=Math.max(.65,ground-lowest+.35);
 mesh(new THREE.CylinderGeometry(plinthR,plinthR+.30,foundation,8),m.stone,p,0,.15-foundation*.5,0,1,1,1,0,PI/8,0);
 mesh(new THREE.CylinderGeometry(plinthR+.07,plinthR+.07,.22,8),m.rock,p,0,.09,0,1,1,1,0,PI/8,0);
 mesh(new THREE.CylinderGeometry(plinthR-.14,plinthR-.14,.12,8),m.path,p,0,.22,0,1,1,1,0,PI/8,0);
 // A raised stone landing receives the nine-turn bridge at exactly
 // the same deck height, then broad shallow stairs reach the first-floor
 // river-facing doorway across the plinth and gallery. No floating gap.
 const access=pagodaEntryPlan(),foot=access.foot;
 const landingBottom=landY(ss,side,LOTUS_PAGODA_ENTRY.footOff)-ground-.18;
 box(p,lotusBridgeM.stone,foot+.17,(access.landingY+landingBottom)*.5,0,1.96,access.landingY-landingBottom,3.42);
 box(p,lotusBridgeM.path,foot+.17,access.landingY-.065,0,2.02,.13,3.50);
 for(const step of access.steps){
  const x=(step.x0+step.x1)*.5,lo=Math.min(landY(ss,side,off+x)-ground-.12,-.28);
  box(p,lotusBridgeM.stone,x,(step.y+lo)*.5,0,step.x1-step.x0+.034,step.y-lo,step.width);
  box(p,lotusBridgeM.path,x,step.y-.062,0,step.x1-step.x0+.045,.124,step.width+.06);
 }
 for(const sign of [-1,1]){
  const path=[v3(foot-.65,access.landingY+.70,sign*1.53),...access.steps.filter((q,i)=>i%3===0||i===access.steps.length-1).map(q=>v3((q.x0+q.x1)*.5,q.y+.70,sign*(q.width*.5-.08)))];
  for(let i=0;i<path.length;i++){const a=path[i];box(p,lotusBridgeM.stone,a.x,a.y-.36,a.z,.14,.72,.14);if(i<path.length-1)rod(p,lotusBridgeM.stone,a,path[i+1],.060);}
 }
 // The same physical stair treads extend the pedestrian traversal,
 // so visitors can actually walk from the garden bridge to the tower.
 const linkedBridge=bridgePlatforms.find(q=>q.s===LOTUS_BRIDGE_S)?.p;
 if(linkedBridge){p.updateMatrixWorld(true);linkedBridge.updateMatrixWorld(true);const route=linkedBridge.userData.zigzagWalk;
  for(const step of access.steps){const local=linkedBridge.worldToLocal(p.localToWorld(v3((step.x0+step.x1)*.5,step.y,0)));route.walk.push(local);}
  const threshold=linkedBridge.worldToLocal(p.localToWorld(v3(access.door-.02,access.top,0)));route.walk.push(threshold);
  route.cumulative=[0];for(let i=1;i<route.walk.length;i++)route.cumulative.push(route.cumulative[i-1]+route.walk[i].distanceTo(route.walk[i-1]));route.total=route.cumulative.at(-1);
 }
 p.userData.pagodaAccess={stepCount:access.steps.length,rise:access.rise,run:access.run,landing:ground+access.landingY,doorThreshold:ground+access.top};
 const pale=aged(mat('#c8c5b8',plaster),0),brick=aged(mat('#92958e',bluebrick),2),darkBrick=aged(mat('#70766f',bluebrick),2),shadow=mat('#252a27',null,{roughness:1}),crown=mat('#6c7269',null,{roughness:1});
 const baseR=3.28;mesh(new THREE.CylinderGeometry(baseR,baseR+.25,.60,8),m.stone,tower,0,.20,0,1,1,1,0,PI/8,0);
 mesh(new THREE.CylinderGeometry(baseR-.13,baseR-.08,.16,8),m.rock,tower,0,.57,0,1,1,1,0,PI/8,0);

 const hillPagoda=createHillPagoda(tower,{pale,brick,darkBrick,threshold:m.stone,shadow,crown},LOTUS_PAGODA_ENTRY);
 p.userData.hillPagoda=hillPagoda;
 // Batch the detailed, stationary tower into a few renderable materials.
 tower.updateMatrixWorld(true);const inv=tower.matrixWorld.clone().invert(),buckets=new Map();
 tower.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(inv.clone().multiply(o.matrixWorld));
  let layouts=buckets.get(o.material);if(!layouts)buckets.set(o.material,layouts=new Map());const key=Object.keys(g.attributes).sort().join(',');let list=layouts.get(key);if(!list)layouts.set(key,list=[]);list.push({o,g});
 });
 for(const [material,layouts] of buckets)for(const list of layouts.values()){if(list.length>1){const geo=mergeGeometries(list.map(v=>v.g),false);if(geo){tower.add(new THREE.Mesh(geo,material));for(const {o} of list)o.removeFromParent();}}for(const {g} of list)g.dispose();}
 // Preserve the river mist, but let the distant tower read as a landmark
 // through it. Only the tower facade gets a slightly softer fog response.
 const towerMaterials=new Map();
 tower.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;const base=o.material;if(!towerMaterials.has(base)){
  const mt=base.clone(),prior=base.onBeforeCompile,key=base.customProgramCacheKey();mt.onBeforeCompile=sh=>{prior.call(mt,sh);sh.fragmentShader=sh.fragmentShader.replace('#include <fog_fragment>',THREE.ShaderChunk.fog_fragment.replace('fogColor, fogFactor','fogColor, fogFactor * .76'));};mt.customProgramCacheKey=()=>key+'_pagodaDistance99';towerMaterials.set(base,mt);
 }o.material=towerMaterials.get(base);});
 p.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});p.userData.lotusPagodaHeight=Math.round(hillPagoda.height*tower.scale.y+tower.position.y);return p;
}
const riversideTempleCampus=[];
function templeHall(at,off,w,d,stories,kind){
 const side=1,ground=landY(at,side,off),p=districtRoot(at,side,off,ground+.06);p.userData.distantTower=true;p.rotation.y-=PI/2;
 const golden=aged(mat(kind===0?'#c6a05e':'#d5ad60',plaster),0),verm=mat('#82443a',wood),tileDark=aged(mat('#444b4b',tile,{side:THREE.DoubleSide}),1),dark=mat('#342e29'),h=kind===0?4.35:3.20;
 // Broad stone foundation descends to the hill, with steps facing the river.
 const lowest=Math.min(landY(at-w*.48,side,Math.max(2,off-d*.52)),landY(at+w*.48,side,Math.max(2,off-d*.52)),ground),foundation=Math.max(.52,ground-lowest+.15);
 box(p,m.stone,0,-foundation*.5+.04,0,w+.68,foundation,d+.65);box(p,m.path,0,.09,0,w+.58,.17,d+.55);
 if(kind!==2)box(p,golden,0,h*.48+.23,-d*.12,w*.84,h*.92,d*.71);
 const bays=kind===0?5:3;
 for(let i=0;i<=bays;i++){const x=(i/bays-.5)*w*.94;box(p,verm,x,h*.52+.14,d*.44,.25,h,.23);box(p,m.stone,x,.23,d*.44,.41,.32,.39);box(p,verm,x,h-.12,d*.44,.42,.31,.39);}
 box(p,verm,0,h-.18,d*.44,w+.17,.31,.30);
 if(kind!==2)for(let i=0;i<bays;i++){const x=((i+.5)/bays-.5)*w*.79;if(i===Math.floor(bays/2)){box(p,dark,x,h*.39+.20,d*.24,w*.13,h*.69,.12);for(const z of [-.45,.45])box(p,verm,x+z,h*.40+.20,d*.25,.11,h*.70,.13);}else windowPanel(p,x,h*.53,d*.25,w*.13,h*.42,true);}
 for(let i=0;i<3;i++)box(p,m.path,0,.10-i*.105,d*.5+.26+i*.35,w*.42,.20,.38);
 roof(p,w+.20,d+.15,h+.15,kind===0?1.45:1.03,tileDark,kind===2?null:{width:w*.84,depth:d*.71,z:-d*.12,top:h*.94+.23,material:golden});
 if(stories>1){const upper=new THREE.Group();p.add(upper);upper.position.set(0,h+.6,-.03);box(upper,golden,0,.68,0,w*.66,1.4,d*.58);roof(upper,w*.72,d*.63,1.48,.95,tileDark,{width:w*.66,depth:d*.58,top:1.38,material:golden});for(const x of [-w*.24,0,w*.24])box(upper,verm,x,.73,d*.30,.16,1.4,.14);}
 if(kind===2){const bronze=mat('#635840',null,{roughness:.56,metalness:.38}),bell=new THREE.LatheGeometry([[0,.95],[.32,.95],[.46,.75],[.47,.35],[.59,.10],[.59,0]].map(q=>new THREE.Vector2(...q)),28);mesh(bell,bronze,p,0,.85,0);rod(p,dark,v3(0,1.8,0),v3(0,h-.26,0),.035);}
 for(const x of [-w*.32,w*.32])lantern(p,x,h-.65,d*.48,.86,false,true);
 riversideTempleCampus.push({p,at,kind});
}
// Gate, two covered galleries, halls and bell pavilion flank an open courtyard.
templeHall(369,8.6,5.4,4.4,1,2);
templeHall(382,10.0,9.0,6.0,1,1);
templeHall(397,12.7,12.1,7.6,2,0);
templeHall(414,10.2,9.3,6.2,1,1);
templeHall(430,8.7,5.6,4.4,1,2);
for(const [start,end] of [[373,377],[385,390],[404,410],[419,426]]){
 const mid=(start+end)/2,off=8.1,p=districtRoot(mid,1,off,landY(mid,1,off)+.035);p.userData.distantTower=true;p.rotation.y-=PI/2;
 const w=end-start+1.4,d=2.25,h=2.68;box(p,m.stone,0,-.22,0,w,.52,d);box(p,m.path,0,.06,0,w,.13,d);
 for(let i=0;i<=Math.ceil(w/1.65);i++)for(const z of [-.91,.91]){const x=-w*.48+i*w*.96/Math.ceil(w/1.65);box(p,m.maroon,x,h*.5,z,.16,h,.16);box(p,m.stone,x,.13,z,.26,.25,.26);}roof(p,w,d,h,.62,m.roof[1]);riversideTempleCampus.push({p,at:mid,kind:3});
}
scenicPromenade(362,438,1,2.7,false,7.1);scenicPromenade(378,421,1,3.4,false,11.0);
for(const [i,ss] of [366,379,390,402,417,433].entries()){
 const off=i%2?8.3:7.55,p=districtRoot(ss,1,off,landY(ss,1,off)+.10),holder=new THREE.Group();p.add(holder);holder.rotation.y=-PI/2+(i%2?.32:-.18);const rig=idleRig(holder,'man',i+2,1.57+.10*Math.sin(i*1.77),i*1.41,false);rig.span=i%3===0?.55:0;monkAppearance(rig,i);poseIdle(rig,0);townPeople.push({o:holder,yaw:holder.rotation.y,phase:i*1.4,rig});routeStats.crowd++;
}
let peachTrailCache12523;
function peachTrailMaterial12523(){
 if(peachTrailCache12523)return peachTrailCache12523;
 const base=peachWithLitter(m.path),mt=base.clone(),prior=base.onBeforeCompile,key=base.customProgramCacheKey();
 mt.onBeforeCompile=sh=>{
  prior.call(mt,sh);sh.uniforms.peachTrailStones12523={value:templeStepping12522};sh.uniforms.peachTrailGround12523={value:groundPattern};sh.uniforms.peachTrailTint12523={value:new THREE.Color('#a6b57d')};
  sh.fragmentShader='uniform sampler2D peachTrailStones12523,peachTrailGround12523;uniform vec3 peachTrailTint12523;\n'+sh.fragmentShader;
  sh.fragmentShader=sh.fragmentShader.replace('    float lowerSlope=mix',`    float trailCenter=.96+.105*sin(routeP*.115)+.062*sin(routeP*.31+.7);
    float trailU=(bankD-trailCenter)/1.18+.5;
    float trailMask=smoothstep(.005,.075,trailU)*(1.-smoothstep(.925,.995,trailU));
    vec4 trailStone=texture2D(peachTrailStones12523,vec2(routeP*.18,trailU));
    float trailStoneAlpha=smoothstep(.10,.66,trailStone.a)*trailMask;
    vec3 trailGrass=texture2D(peachTrailGround12523,vec2(bankD*.47,routeP*.35)).rgb*peachTrailTint12523;
    diffuseColor.rgb=mix(trailGrass,trailStone.rgb*vec3(.94,.94,.90),trailStoneAlpha);
    float lowerSlope=mix`);
 };
 mt.customProgramCacheKey=()=>key+'_flat-stepping-trail12523';peachTrailCache12523=mt;return mt;
}
function marketFade(ss){return smoothStepJS(800,838,ss);}
function marketWalkY(ss,side){return landY(ss,side,4.15-1.74*marketFade(ss))+.085;}
function scenicPromenade(start,end,side,width,market=false,inner=.13){
 const templePath=!market&&start>=348&&end<=456,templeThrough=templePath&&inner<.2,trailEnd=templeThrough?(side<0?465:467):end;const P=[],UV=[],I=[],N=Math.ceil((trailEnd-start)/.50),columns=4;
 for(let j=0;j<=N;j++){const ss=start+(trailEnd-start)*j/N;const y=market?marketWalkY(ss,side):null;
  for(let k=0;k<=columns;k++){const off=inner+k/columns*width*(market?1-.43*marketFade(ss):1)+(templeThrough?templeBridgeTrailShift12524(ss,side):0),yy=templeThrough?bankH(ss,side)+.065:market?y:(flowerReach(ss)>.001?naturalBankY(ss,side,off):landY(ss,side,off))+.055,p=ringPoint(loc(ss,side*(half(ss)+off),yy));P.push(...p.toArray());UV.push(templePath?ss*.64:off*.7,templePath?off*.64:(ss-start)*.7);if(j<N&&k<columns){const a=j*(columns+1)+k,b=a+columns+1;I.push(a,b,a+1,b,b+1,a+1);}}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();const peachPath=!market&&start>=460&&end<=610;const o=new THREE.Mesh(g,templePath?templeGroundBlend(m.path,'templeBlendUV.y/.64',templeThrough?side:0,templeThrough):peachPath?peachTrailMaterial12523():!market&&start>=842&&end<=1310?mapleTurfMaterial(m.path,'mapleTurfBaseUV.x/.7',true):m.path);o.material.side=THREE.DoubleSide;o.receiveShadow=!templePath;o.userData.dockAccessGround=true;scene.add(o);
 if(market){const A=[],UV2=[],J=[];for(let j=0;j<=N;j++){const ss=start+(end-start)*j/N,x=side*(half(ss)+.12);for(const y of [bankH(ss,side)-.04,marketWalkY(ss,side)]){const taper=.10*Math.max(0,marketWalkY(ss,side)-y)*marketPilotBlend(ss,side);A.push(...ringPoint(loc(ss,x-side*taper,y)).toArray());UV2.push((ss-start)*.62,y*.62);}if(j<N){const a=j*2;J.push(a,a+1,a+2,a+1,a+3,a+2);}}const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(A,3));cg.setAttribute('uv',new THREE.Float32BufferAttribute(UV2,2));cg.setIndex(J);cg.computeVertexNormals();const face=new THREE.Mesh(cg,m.stone);face.material.side=THREE.DoubleSide;face.receiveShadow=true;face.userData.dockAccessGround=true;scene.add(face);}
}
for(const side of [-1,1]){scenicPromenade(350,450,side,1.70,false);scenicPromenade(610,838,side,4.02,true);}
// Reference-inspired stone guardrails and hanging rock-crevice ferns.
 // Guardrail sections deliberately end at stair/landing access points.
function marketBankPilot(){
 const railStats={sections:0,posts:0,fernClumps:0};
 // Individual cutout fronds, not a curtain: each has one narrow rachis
 // with paired unequal leaflets and tapered tips. Separate 3D ribbons below
 // bend independently out from the planted roots behind the stone rail.
 const cv=document.createElement('canvas');cv.width=512;cv.height=512;
 const c=cv.getContext('2d');let art=936251;const ar=()=>{art=(Math.imul(art,1664525)+1013904223)>>>0;return art/4294967296;};
 const palette=['#4f6e36','#668443','#537941','#738a48','#405e31','#86954d','#476937'];
 for(let v=0;v<4;v++){
  c.save();c.translate(v*128,0);c.beginPath();c.rect(3,0,122,512);c.clip();
  const lean=(v-1.5)*12;
  const cx=t=>64+lean*t+5*Math.sin(t*PI*2+v)*Math.sin(PI*t);
  c.strokeStyle='#405330';c.lineWidth=2.6;c.beginPath();c.moveTo(cx(0),0);for(let k=1;k<=40;k++)c.lineTo(cx(k/40),508*k/40);c.stroke();
  // Alternate real small pointed oval leaflets; the frond remains open.
  const n=15+v*2;
  for(let j=1;j<=n;j++)for(const sign of [-1,1]){
   const t=(j+(sign>0?.12:-.11))/(n+1),f=Math.pow(Math.sin(PI*t),.66),l=(24+ar()*12)*f,w=(9+ar()*4)*f,x=cx(t),y=508*t,dx=sign*l,dy=10+ar()*7;
   c.fillStyle=palette[(v+j+(sign>0?1:0))%palette.length];c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dx*.43,y-dy-w,x+dx,y-dy*.35);c.quadraticCurveTo(x+dx*.68,y+dy*.58+w,x,y+2);c.fill();
  }
  c.restore();
 }
 const fernTex=new THREE.CanvasTexture(cv);fernTex.colorSpace=THREE.SRGBColorSpace;fernTex.anisotropy=4;
 const fernColor=new THREE.MeshStandardMaterial({map:fernTex,alphaTest:.28,side:THREE.DoubleSide,roughness:1,color:'#e0e6ca'});
 let state=203786;const rnd=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 for(const side of [-1,1]){
  const rails=new THREE.Group(),P=[],I=[];
  const onWalk=(at)=>marketWalkY(at,side)-.022;
  const point=(at,off,y)=>ringPoint(loc(at,side*(half(at)+off),y));
  let last=null;
  for(let at=marketPilotStart+4;at<marketPilotEnd-4;at+=1.42){
   const next=at+1.42,ok=marketAccessDistance(at,side)>.35&&marketAccessDistance((at+next)/2,side)>.35&&marketAccessDistance(next,side)>.35;
   if(!ok){last=null;continue;}
   const a=point(at,.29,onWalk(at)),b=point(next,.29,onWalk(next)),delta=b.clone().sub(a);
   const post=(p,s)=>{box(rails,m.stone,p.x,p.y+.42,p.z,.20,.84,.20,0,yawFor(s),0);box(rails,m.rock,p.x,p.y+.82,p.z,.27,.12,.27,0,yawFor(s),0);railStats.posts++;};
   if(last===null)post(a,at);post(b,next);last=next;
   const mid=a.clone().lerp(b,.5),rotation=new THREE.Quaternion().setFromUnitVectors(v3(1,0,0),delta.clone().normalize());
   for(const [h,w] of [[.11,.15],[.72,.13]]){const beam=box(rails,m.stone,mid.x,mid.y+h,mid.z,delta.length()+.035,w,.18);beam.quaternion.copy(rotation);}
   railStats.sections++;
  }
  rails.updateMatrixWorld(true);const buckets=new Map();
  rails.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.toNonIndexed(),p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
   for(let i=0;i<p.count;i++){const x=p.getX(i)*o.scale.x,y=p.getY(i)*o.scale.y,z=p.getZ(i)*o.scale.z;uv.setXY(i,Math.abs(n.getX(i))>.7?z*.80:x*.80,Math.abs(n.getY(i))>.7?z*.80:y*.80);}
   g.applyMatrix4(o.matrixWorld);if(!buckets.has(o.material))buckets.set(o.material,[]);buckets.get(o.material).push(g);});
  const merged=new THREE.Group();for(const [mat0,arr] of buckets){const g=mergeGeometries(arr,false);if(g){const o=new THREE.Mesh(g,mat0);o.castShadow=true;o.receiveShadow=true;merged.add(o);}arr.forEach(g=>g.dispose());}
  scene.add(merged);wideSectorMeshes.push({o:merged,at:(marketPilotStart+marketPilotEnd)*.5});
  // About one third as many clumps. Roots are visibly on the path side
  // of the railing. Fronds rise from behind, arch above the lower beam,
  // then each bends separately down the stone face. Bare wall predominates.
  const UV=[];
  function wallEdge(at,y){
   const h=marketWalkY(at,side),bh=bankH(at,side),blend=marketPilotBlend(at,side);
   return y>=bh-.04 ? .12-.10*Math.max(0,h-y)*blend : -.055-.12*clamp(bh-y,0,2.3)*blend;
  }
  function patch(at,rootY,depth,width){
   // Choose the opening between two existing rail posts, not an arbitrary
   // wall-face point. Local fronds spread and sag at different depths.
   const stems=10+Math.floor(rnd()*5);
   for(let i=0;i<stems;i++){
    const seed=at+(rnd()-.5)*width*.50,variant=Math.floor(rnd()*4),u0=(variant*128+3)/512,u1=((variant+1)*128-3)/512;
    const len=depth*(.60+.47*rnd()),spread=(rnd()-.5)*width*.88,rootOff=.43+rnd()*.18,arch=.27+rnd()*.13,reach=.13+rnd()*.23,w=.13+rnd()*.10,phase=rnd()*TAU;
    const base=P.length/3,rows=12;
    for(let j=0;j<=rows;j++){
     const t=j/rows,hang=Math.max(0,(t-.25)/.75),ramp=Math.min(1,t/.25);
     const ss=seed+spread*hang*hang+.06*Math.sin(t*PI*2+phase)*t,yy=rootY+arch*Math.sin(PI*ramp*.84)*(1-hang)-len*Math.pow(hang,1.06);
     const edge=wallEdge(ss,yy),out=hang>0?edge-reach*(.65+.35*Math.sin(PI*hang)):rootOff+(edge-reach-rootOff)*ramp;
     const breadth=w*(.25+.75*Math.pow(Math.sin(PI*t),.45)),twist=.5*Math.sin(t*4+phase);
     for(const lr of [-1,1]){const v=point(ss+lr*breadth*.5*Math.cos(twist),out+lr*breadth*.5*Math.sin(twist),yy);P.push(...v.toArray());UV.push(lr<0?u0:u1,1-t);}
     if(j<rows){const k=base+2*j;I.push(k,k+1,k+2,k+1,k+3,k+2);}
    }
   }
   railStats.fernClumps++;
  }
  // One portal near each selected 8–12 m interval. With clump centers
  // restricted to the actual rail bay midpoint, plant roots never run
  // through a post. Suppress anywhere near a landing or railing break.
  let wanted=marketPilotStart+7.5+(side>0?1.3:0);
  for(let at=marketPilotStart+4+.71;at<marketPilotEnd-5;at+=1.42){
   if(at<wanted||marketAccessDistance(at-.71,side)<1.35||marketAccessDistance(at+.71,side)<1.35||marketPilotBlend(at,side)<.72)continue;
   const root=onWalk(at)+.025,depth=Math.min(root-.13,.79+rnd()*.74),width=.74+rnd()*.52;
   if(depth<.52)continue;
   patch(at,root,depth,width);wanted=at+8.7+rnd()*4.5;
  }
  if(I.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();const o=new THREE.Mesh(g,fernColor);o.castShadow=false;o.receiveShadow=true;scene.add(o);wideSectorMeshes.push({o,at:(marketPilotStart+marketPilotEnd)*.5});}
 }
 architectureStats.marketBankPilot={...railStats,start:marketPilotStart,end:marketPilotEnd,batter:'.12 m per vertical metre',landingOpen:true};
}
marketBankPilot();
// A lake promenade, meandering autumn woodland trail and flower-garden
// footpath have different widths and offsets, instead of repeating plazas.
// Keep the existing bank terrace naturally shaped, not a newly cut or
// built-up slope. A narrow flat footpath fits entirely on the pre-existing
// 1.95m riverbank shelf. Original docks and water-side wall are untouched.
scenicPromenade(842,1080,1,1.52,false,.38);
scenicPromenade(850,1070,-1,1.45,false,.45);
scenicPromenade(465,603,-1,1.70,false,.13);
scenicPromenade(467,603,1,1.70,false,.13);
function mapleAccessBlocked12523(ss,side,d,pad=0){
 const local=mod(ss,SECTOR);
 if(docks.some(q=>q.side===side&&Math.abs(routeDelta(q.s,ss))<4.65+pad)&&d<8+pad)return true;
 if(bridgeSites.some(q=>Math.abs(routeDelta(q,ss))<4.85+pad)&&d<10+pad)return true;
 const k=Math.floor(ss/SECTOR);
 if(stairSites.some(q=>q.side===side&&Math.abs(q.s-local)<1.95+pad&&d<q.run+.45+pad&&
   (mapleStairSite12519(k*SECTOR+q.s)?!mapleRecessRemoved12519(q,k):!isOpenPark(ss,5,side))))return true;
 if(houseFootprints.some(q=>q.side===side&&Math.abs(q.s-local)<q.w*.5+.40+pad&&d>q.lo-.35-pad&&d<q.hi+.35+pad&&!isOpenPark(ss,q.lo<6?0:q.lo<16?1:2,side)))return true;
 if([1145,1210,1283].some(a=>Math.abs(ss-a)<5.8+pad)&&d<13+pad)return true;
 return false;
}

// Natural, irregular inlaid stones. Build the path later on the *actual*
// bank geometry, so its gaps reveal the already-approved lawn/litter.
function mapleWoodlandStoneTex12524(rows=3,seed0=125243801){
 const cv=document.createElement('canvas');cv.width=1536;cv.height=384;const c=cv.getContext('2d');
 let state=seed0;const r=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;},W=cv.width,H=cv.height;
 const sites=[];
 // Variable staggered stones, close together but not a rectilinear grid.
 for(let row=0;row<rows;row++){
  let x=12+row*(rows===2?94:37);
  while(x<W+25){sites.push({x,y:(row+.5)*H/rows+(r()-.5)*(rows===2?118:62),tint:r(),shrink:.82+r()*(rows===2?.12:.10),turn:r()});x+=(rows===2?104+r()*124:101+r()*67);}
 }
 // Clip each irregular cell against all nearby sites, including the
 // wrapped longitudinal neighbours. Trim and round edges to reveal moss
 // and fallen leaves between the stones instead of drawn straight seams.
 function cut(poly,p,q){
  const dx=q.x-p.x,dy=q.y-p.y,f=v=>(v[0]-(p.x+q.x)*.5)*dx+(v[1]-(p.y+q.y)*.5)*dy;
  const out=[];for(let k=0;k<poly.length;k++){
   const a=poly[k],b=poly[(k+1)%poly.length],u=f(a),v=f(b);
   if(u<=0)out.push(a);if((u<=0)!==(v<=0)){const t=u/(u-v);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}
  }return out;
 }
 const neighbours=sites.flatMap(p=>[-W,0,W].map(dx=>({...p,x:p.x+dx})));
 function rounded(poly){
  c.beginPath();for(let i=0;i<poly.length;i++){
   const q=poly[i],prev=poly[(i+poly.length-1)%poly.length],next=poly[(i+1)%poly.length];
   const round=rows===2?.36:.23,a=[q[0]*(1-round)+prev[0]*round,q[1]*(1-round)+prev[1]*round],b=[q[0]*(1-round)+next[0]*round,q[1]*(1-round)+next[1]*round];
   if(i===0)c.moveTo(...a);else c.lineTo(...a);c.quadraticCurveTo(...q,...b);
  }c.closePath();
 }
 for(const p of sites){
  const maxCell=rows===2?160:120;let poly=[[p.x-maxCell,-15],[p.x+maxCell,-15],[p.x+maxCell,H+15],[p.x-maxCell,H+15]];
  for(const q of neighbours){if(Math.hypot(q.x-p.x,q.y-p.y)<.01||Math.abs(q.x-p.x)>260)continue;poly=cut(poly,p,q);if(poly.length<3)break;}
  if(poly.length<3)continue;
  poly=poly.map(([x,y],k)=>{const w=p.shrink+(rows===2?.073:.028)*Math.sin(k*2.31+p.turn*TAU);return [p.x+(x-p.x)*w,p.y+(y-p.y)*w]});
  if(rows===2){
   // Cobble silhouettes have unequal round shoulders, not straight cut
   // edges. Sculpt small chips and a gently wandering natural margin.
   const naturalEdge=[];
   for(let k=0;k<poly.length;k++){
    const a=poly[k],b=poly[(k+1)%poly.length],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;
    naturalEdge.push(a);
    for(const u of [.29,.68]){
     const wobble=Math.sin(p.turn*31+k*5.21+u*12.3)*Math.min(9,len*.08);
     naturalEdge.push([a[0]+dx*u+dy/len*wobble,a[1]+dy*u-dx/len*wobble]);
    }
   }
   poly=naturalEdge.map(([x,y])=>{const lip=19+12*Math.sin(x*.022+p.turn*8)+6*Math.cos(x*.068);return [x,Math.max(lip,Math.min(H-lip,y))]});
  }
  const loX=Math.min(...poly.map(q=>q[0])),hiX=Math.max(...poly.map(q=>q[0])),loY=Math.min(...poly.map(q=>q[1])),hiY=Math.max(...poly.map(q=>q[1]));
  for(const shift of [-W,0,W]){
   c.save();c.translate(shift,0);rounded(poly);c.clip();
   c.fillStyle='#77766b';c.fillRect(loX-4,loY-4,hiX-loX+8,hiY-loY+8);
   c.globalAlpha=.86;c.drawImage(dryRock.image,loX-16+p.tint*15,loY-12,hiX-loX+32,hiY-loY+24);
   c.globalAlpha=rows===2?.36:.22;c.fillStyle=rows===2?(p.tint>.70?'#a69881':p.tint>.38?'#696b57':p.tint>.18?'#9b8875':'#61554c'):(p.tint>.7?'#a09581':p.tint>.35?'#687063':'#8b887a');c.fillRect(loX-4,loY-4,hiX-loX+8,hiY-loY+8);
   c.globalAlpha=1;c.lineWidth=3.1;c.strokeStyle='rgba(52,64,38,.65)';rounded(poly);c.stroke();
   // Small irregular moss fringes only on stone margins. Never flat
   // green strips: the original surrounding lawn stays visible.
   for(let j=0;j<poly.length;j++){
    const q=poly[j],g=c.createRadialGradient(q[0],q[1],0,q[0],q[1],11+9*Math.sin(j*1.3+p.turn*8)**2);
    g.addColorStop(0,'rgba(86,111,56,.72)');g.addColorStop(.55,'rgba(96,119,66,.32)');g.addColorStop(1,'rgba(96,119,66,0)');c.fillStyle=g;c.fillRect(q[0]-22,q[1]-22,44,44);
   }c.restore();
  }
 }
 // Scattered smaller stones settle in a few gaps, never a third straight
 // row. Paint under larger stones so joints still read as leafy soil.
 if(rows===2){
  c.save();c.globalCompositeOperation='destination-over';
  for(let j=0;j<36;j++){
   const x=r()*W,y=H*(.14+.72*r()),rx=12+r()*26,ry=9+r()*24,a=r()*TAU,tone=r();
   for(const shift of [-W,0,W]){
    c.save();c.translate(x+shift,y);c.rotate(a);c.beginPath();
    for(let k=0;k<10;k++){const ang=k*TAU/10,radius=.86+.14*Math.sin(k*5.13+j);const xx=Math.cos(ang)*rx*radius,yy=Math.sin(ang)*ry*radius;k?c.lineTo(xx,yy):c.moveTo(xx,yy);}
    c.closePath();c.clip();c.drawImage(dryRock.image,-rx,-ry,2*rx,2*ry);c.globalAlpha=.35;c.fillStyle=tone>.5?'#9b8a6b':'#706e5e';c.fillRect(-rx,-ry,2*rx,2*ry);c.restore();
   }
  }c.restore();
 }
 // Transparent outer margins reveal the grass, so even an irregular
 // path segment never has rectangular cut edges.
 c.save();c.globalCompositeOperation='destination-in';
 const edge=c.createLinearGradient(0,0,0,H);for(const [u,a] of [[0,0],[.06,.22],[.14,1],[.86,1],[.94,.22],[1,0]])edge.addColorStop(u,`rgba(255,255,255,${a})`);
 c.fillStyle=edge;c.fillRect(0,0,W,H);c.restore();
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=4;return t;
}
function mapleWoodlandTrailMaterial12524(){
 const mt=new THREE.MeshStandardMaterial({map:mapleWoodlandStoneTex12524(),vertexColors:true,roughness:1,side:THREE.DoubleSide,transparent:true,depthWrite:false,color:'#e4dfcd'});
 mt.userData.noTerrainBounce=true;
 mt.onBeforeCompile=sh=>{
  sh.uniforms.trailLeaf={value:mapleFallMicro12522};sh.uniforms.trailDensity={value:mapleFallDensity12522};
  sh.vertexShader='varying vec3 trailWorld12524;varying float trailFade12524;attribute float trailFade;\n'+sh.vertexShader;
  sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n trailWorld12524=(modelMatrix*vec4(position,1.)).xyz;trailFade12524=trailFade;');
  sh.fragmentShader='varying vec3 trailWorld12524;varying float trailFade12524;uniform sampler2D trailLeaf,trailDensity;\n'+sh.fragmentShader;
  sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float trailAt=mod(atan(-trailWorld12524.z,trailWorld12524.x+318.3098861838)*318.3098861838+2000.,2000.);
   float trailRad=length(vec2(trailWorld12524.x+318.3098861838,trailWorld12524.z))-318.3098861838;
   float autumn=smoothstep(1070.,1087.,trailAt)*(1.-smoothstep(1291.,1330.,trailAt));
   float roots=texture2D(trailDensity,clamp(vec2((trailAt-1035.)/300.,(trailRad+80.)/160.),0.,1.)).r;
   vec2 p=trailWorld12524.xz;
   vec2 uvFall=p*.36+vec2(.19*sin(p.x*.53+p.y*.32),.22*cos(p.y*.43-p.x*.33));
   vec4 fall=texture2D(trailLeaf,uvFall);
   diffuseColor.rgb=mix(diffuseColor.rgb,fall.rgb,fall.a*autumn*mix(.33,.99,smoothstep(.015,.75,roots)));
   diffuseColor.a*=trailFade12524;
  `);
 };
 mt.customProgramCacheKey=()=> 'maple-natural-forest-path12524';return mt;
}
function mapleGroundRay12524(extra=[]){
 scene.updateMatrixWorld(true);const all=[];
 scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.visible&&o.geometry?.attributes.position&&
  (o.userData.terrainStrip||o.userData.shorelineType==='soil'||o.userData.dockAccessGround||o.material?.userData?.mapleTurf12523))all.push(o);});
 for(const o of extra)if(!all.includes(o))all.push(o);
 const boxes=new Map();for(const o of all){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();boxes.set(o,o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}
 const ray=new THREE.Raycaster(),down=v3(0,-1,0);ray.far=26;
 return pt=>{const origin=pt.clone().setY(20);ray.set(origin,down);const hits=ray.intersectObjects(all.filter(o=>{const b=boxes.get(o);return pt.x>=b.min.x&&pt.x<=b.max.x&&pt.z>=b.min.z&&pt.z<=b.max.z;}),false);return hits.length?hits[0].point.y:null;};
}
function mapleNarrowWalk12524(){
 const mt=mapleWoodlandTrailMaterial12524(),height=mapleGroundRay12524(),paths=[];let triangles=0,falloffRows=0,steepRows=0;
 for(const side of [-1,1]){
  const start=1120,end=1340,N=Math.ceil((end-start)/.42),cols=4,P=[],UV=[],I=[],F=[],C=[],rows=[];
  for(let j=0;j<=N;j++){
   const ss=start+(end-start)*j/N,mid=1.18+.075*Math.sin(ss*.41+side)+.045*Math.cos(ss*.83),w=1.15+.10*Math.sin(ss*.19+side),morph=smoothStepJS(1308,1327,ss);
   const row=[];
   for(let k=0;k<=cols;k++){
    const d=mid-.13*morph+(k/cols-.5)*w,v=ringPoint(loc(ss,side*(half(ss)+d),0)),y=height(v);
    const clear=y!==null&&!mapleAccessBlocked12523(ss,side,d,.07);
    let access=clear?1:0;
    if(clear)for(const pad of [.28,.55,.85,1.17])if(mapleAccessBlocked12523(ss,side,d,pad)){access=smoothStepJS(.07,1.17,pad);break;}
    const fade=access*smoothStepJS(start,start+2.8,ss)*(1.-smoothStepJS(1334,1340,ss));
    row.push({v,d,y,clear,fade});
   }
   // Permit a genuine gently graded foot trail but never paint stone
   // across the steep broken retaining slopes or exposed stairs.
   const lateral=row.every(q=>q.y!==null)?Math.abs(row.at(-1).y-row[0].y)/Math.max(.01,w):1;
   const grade=1.-smoothStepJS(.20,.37,lateral);if(grade<.001)steepRows++;
   if(row.some(q=>q.fade<.99))falloffRows++;
   for(let k=0;k<=cols;k++){
    const q=row[k],v=q.v;v.y=(q.y??landY(ss,side,q.d))+.026;
    P.push(...v.toArray());UV.push(ss/6.0,k/cols);
    F.push(q.fade*grade);const n=.92+.07*Math.sin(ss*.73+k*1.5);C.push(n,n,n);
   }rows.push({row,grade});
  }
  for(let j=0;j<N;j++)for(let k=0;k<cols;k++){
   const q=[rows[j].row[k],rows[j].row[k+1],rows[j+1].row[k],rows[j+1].row[k+1]];
   if(q.some(t=>!t.clear)||Math.min(rows[j].grade,rows[j+1].grade)<.001)continue;
   const a=j*(cols+1)+k,b=a+cols+1;I.push(a,b,a+1,b,b+1,a+1);
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setAttribute('trailFade',new THREE.Float32BufferAttribute(F,1));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();
  const o=new THREE.Mesh(g,mt);o.receiveShadow=true;o.castShadow=false;o.userData.mapleNarrowPath12523=true;o.userData.dockAccessGround=true;scene.add(o);paths.push(o);triangles+=I.length/3;
 }
 architectureStats.mapleNaturalPath12524={triangles,falloffRows,steepRows,end:1340,oldGrassUnchanged:true};return paths;
}
function magnoliaGroundPetals12524(paths){
 const cv=document.createElement('canvas');cv.width=512;cv.height=128;const c=cv.getContext('2d');let seed=125245527;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 // Broad, rounded magnolia tepals, some white ivory and others with a
 // blush near the base. Different outlines and folds, never pink dots.
 for(let v=0;v<4;v++){
  c.save();c.translate(v*128,0);const mid=64+(v%2?3:-3),g=c.createLinearGradient(mid,17,mid,111);
  g.addColorStop(0,v===2?'#e5bdc7':'#f5e9e2');g.addColorStop(.58,v===1?'#e8ccd2':'#f3e3df');g.addColorStop(1,v===3?'#c38298':'#d4a2b1');c.fillStyle=g;
  c.beginPath();c.moveTo(mid,118);c.bezierCurveTo(23+v*2,91,25-v,37,mid-6,11+v*3);c.bezierCurveTo(87+v*2,5+v*4,113-v*3,64,mid,118);c.closePath();c.fill();
  c.strokeStyle='rgba(154,101,121,.28)';c.lineWidth=1.5;c.beginPath();c.moveTo(mid,115);c.quadraticCurveTo(mid+7,60,mid-5,24+v*3);c.stroke();c.restore();
 }
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
 const mt=new THREE.MeshStandardMaterial({map:tex,alphaTest:.23,roughness:1,side:THREE.DoubleSide,vertexColors:true});mt.userData.noTerrainBounce=true;
 const yAt=mapleGroundRay12524(paths),P=[],UV=[],I=[],C=[];let landed=0,nearRoot=0,trail=0,misses=0,trees=0;
 const emit=emitters.filter(e=>e.kind===5&&e.period===ROUTE_LENGTH&&e.s>=1280&&e.s<1344);
 for(const e of emit){
  trees++;const root=Math.abs(e.x)-half(e.s),side=e.side;
  const add=(ss,d,onTrail=false)=>{
   if(ss<1277||ss>1343||d<.27||d>13||mapleAccessBlocked12523(ss,side,d,.16))return;
   const p=ringPoint(loc(ss,side*(half(ss)+d),0)),a=r()*TAU,dir=v3(Math.cos(a),0,Math.sin(a)),cross=v3(-dir.z,0,dir.x),
    L=.115+r()*.103,W=L*(.48+.21*r()),variant=Math.floor(r()*4),m=.83+.17*r(),vtx=[];
   for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    const q=p.clone().addScaledVector(dir,x*L*.5).addScaledVector(cross,z*W*.5),lp=logicalPoint(q,ss),at=-lp.z,off=Math.abs(lp.x-center(at))-half(at),yy=yAt(q);
    if(yy===null){misses++;return;}if(off<.17||mapleAccessBlocked12523(at,side,off,.04))return;
    q.y=yy+.019+Math.abs(x*z)*.001;vtx.push(q);
   }
   const i=P.length/3;for(const q of vtx){P.push(...q.toArray());C.push(m,m,m);}
   const u0=(variant*128+3)/512,u1=((variant+1)*128-3)/512;UV.push(u0,0,u1,0,u1,1,u0,1);I.push(i,i+1,i+2,i,i+2,i+3);
   landed++;if(onTrail)trail++;if(Math.hypot(ss-e.s,d-root)<2.8)nearRoot++;
  };
  // More petals beneath each actual trunk/crown and only a few drifting
  // into outer grass. Include a few wind-carried petals on the footpath.
  for(let j=0;j<85;j++){const a=r()*TAU,R=.24+4.2*r();add(e.s+Math.cos(a)*R,root+Math.sin(a)*R);}
  for(let j=0;j<30;j++){const q=e.canopy[Math.floor(r()*e.canopy.length)];if(!q||q.waterward)continue;add(q.s+(r()-.5)*1.2,Math.abs(q.x)-half(q.s)+(r()-.5)*1.1);}
  for(let j=0;j<29;j++){const ss=e.s+(r()-.5)*11,d=.65+r()*1.02;add(ss,d,true);}
 }
 if(I.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();const o=new THREE.Mesh(g,mt);o.receiveShadow=true;o.castShadow=false;scene.add(o);wideSectorMeshes.push({o,at:1310});}
 architectureStats.magnoliaGroundPetals12524={trees,landed,nearRoot,trail,misses,triangles:I.length/3};
}

scenicPromenade(1310,1545,-1,1.45,false,10.60);
scenicPromenade(1310,1545,1,1.45,false,10.60);
// Mature maple shapes with irregular domed crowns. Forks rise and
// curve independently, and leaf clusters occupy the branch interior.
const mapleCard=new THREE.PlaneGeometry(1,1,2,2);
const mapleBark=mat('#484139',wood,{roughness:1.0});
function redMapleTree(ss,side,off,j,shapeOff=off,shapeS=ss){
 const p=new THREE.Group(),habit=treeHabit(shapeS,side,shapeOff),form=TREE_FORMS[habit.form],bark=mapleBark;
 p.position.copy(loc(ss,side*(half(ss)+off),landY(ss,side,off)+.03));
 const h=(j%6===1?9.1:10.8+2.3*treeNoise(shapeS,side,303)),lean=(treeNoise(shapeS,side,304)*2-1)*form.lean;
 const clear=(q,pad=0)=>{const at=ss-q.z,rel=p.position.x+q.x-center(at);if(side*rel<half(at)+.35)q.y=Math.max(q.y,4.65+pad-p.position.y);return q;};
 const plan=mapleCrownPlan({height:h,width:.90+.21*form.width,lean,twist:habit.direction,seed:Math.floor(shapeS*8721+side*11713),clear});
 const e={id:emitters.length,s:ss,x:side*(half(ss)+off),y:p.position.y+h*.82,kind:0,period:ROUTE_LENGTH,side,canopy:[],mapleFall12522:true,perches:plan.perches.map(q=>canopyPoint(p,ss,q,side))};emitters.push(e);
 for(const b of plan.bark)tapered(p,bark,b.curve,b.r0,b.r1);
 // Each leafy fan has a second, angled surface with different position,
 // including almost-horizontal layers and downward-swept sprays.
 // No global upward rotation; lower leaf surfaces are independently lit.
 for(let i=0;i<plan.sprays.length;i++){
  const q=plan.sprays[i],a=q.a,sz=q.size,dir=q.kind==='down'?-1:q.kind==='up'?1:0;
  for(let k=0;k<2;k++){
   const seed=treeNoise(shapeS,side,2000+i*3+k),pt=q.point.clone().add(v3(.13*sz*Math.cos(a+k*1.7),dir*.12*sz+.13*sz*(seed-.5),.13*sz*Math.sin(a+k*1.7)));
   mesh(mapleCard,redMapleMat,p,pt.x,pt.y,pt.z,sz*(.89+.17*seed),sz*(.78+.18*seed),1,q.tilt+k*.81,a+k*1.68,q.roll+(k?-.39:.18));
  }
  e.canopy.push(canopyPoint(p,ss,q.point,side));
 }
 p.userData.maple={height:h,site:ss,side,limbs:plan.limbs.length,...plan.tierCounts};
 return p;
}
function autumnWoodland(){
 const buckets=new Map(),group=new THREE.Group();
 const sites=[];
 // Dedicated maples on both banks, including the previously uncorrected
 // right bank approaching the 1185m wine house. Keep trunks out of houses.
 const preferred={1:[1118,1154,1172,1184,1201,1227,1240,1268],'-1':[1118,1139,1155,1176,1194,1217,1239,1268]};
 for(const side of [-1,1])for(const [j,goal] of preferred[side].entries()){
  let selected=null;
  for(const ds of [0,-2.2,2.2,-4.6,4.6,-6.4,6.4]){const ss=goal+ds;if(ss<1113||ss>=1278||docks.some(d=>d.side===side&&Math.abs(d.s-ss)<4.2)||bridgeSites.some(b=>Math.abs(b-ss)<7.2)||[1145,1210,1283].some(b=>Math.abs(ss-b)<5)||sites.some(a=>a.side===side&&Math.abs(a.ss-ss)<8.8))continue;
   for(const off of [4.4,5.7,7.2,8.4,17.0,18.4]){const base=mod(ss,SECTOR),blocked=houseFootprints.some(f=>f.side===side&&Math.abs(f.s-base)<f.w*.5+1.0&&off>f.lo-.65&&off<f.hi+.65&&!isOpenPark(ss,f.lo<6?0:f.lo<16?1:2,side));if(blocked)continue;selected={ss,side,off,j};break;}if(selected)break;
  }if(selected){
   // Move just the marked right-bank tree opposite Jin Feng Du; retain
   // its original crown seed and leave the 1.15 m path unobstructed.
   if(side===1&&goal===1118){
    const originalOff=selected.off,originalS=selected.ss,opts=[];
    for(const ns of [originalS,1120,1121.5,1123,1116.5,1114])for(const d of [2.90,3.12,3.35])if(d<originalOff&&!mapleAccessBlocked12523(ns,side,d,.44)&&Math.abs(ns-1132)>7.2)opts.push({ss:ns,off:d});
    const target=opts[0];
    if(target){selected.ss=target.ss;selected.off=target.off;selected.shapeOff=originalOff;selected.shapeS=originalS;}
    architectureStats.jinFengMaple12565={s:selected.ss,side,originalS,originalOff,off:selected.off,lowered:!!target,oldY:landY(originalS,side,originalOff),newY:landY(selected.ss,side,selected.off)};
   }
   sites.push(selected);
  }
 }
 const stats={trees:0,up:0,side:0,down:0,sites:[]};
 for(const {ss,side,off,j,shapeOff=off,shapeS=ss} of sites){
  const src=redMapleTree(ss,side,off,j,shapeOff,shapeS);src.updateMatrixWorld(true);const m=src.userData.maple;stats.trees++;stats.up+=m.up;stats.side+=m.side;stats.down+=m.down;stats.sites.push({ss,side,off});
  src.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.index&&!o.geometry.attributes.willowAnchor?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(g.attributes.willowAnchor)g.attributes.willowAnchor.applyMatrix4(o.matrixWorld);if(o.material.userData?.windTree&&!g.attributes.windWeight){const pos=g.attributes.position,w=new Float32Array(pos.count);for(let i=0;i<pos.count;i++)w[i]=Math.pow(Math.min(1,Math.max(0,pos.getY(i)-src.position.y)/5.2),1.65);g.setAttribute('windWeight',new THREE.BufferAttribute(w,1));}if(!buckets.has(o.material))buckets.set(o.material,[]);buckets.get(o.material).push(g);});
 }
 for(const [mat,list] of buckets){const g=mergeGeometries(list,false);if(g){const o=new THREE.Mesh(g,mat);o.castShadow=true;o.receiveShadow=true;group.add(o);}list.forEach(g=>g.dispose());}
 bendStatic(group);scene.add(group);architectureStats.autumnMaples=stats;return group;
}
const autumnWoodlandTrees=autumnWoodland();
function groundedPeachArbor12523(side){
 const ss=487.4,halfW=1.79,halfL=7.1,p=districtRoot(ss,side,2.18,0);
 function orient(off){
  const mid=ringPoint(loc(ss,side*(half(ss)+off),0)),a=ringPoint(loc(ss-6.8,side*(half(ss-6.8)+off),0)),b=ringPoint(loc(ss+6.8,side*(half(ss+6.8)+off),0));
  p.position.copy(mid);p.rotation.y=Math.atan2(a.x-b.x,a.z-b.z);p.updateMatrixWorld(true);
 }
 function site(x,z){const q=logicalPoint(p.localToWorld(v3(x,0,z)),ss),at=-q.z,d=side*(q.x-center(at))-half(at);return {at,d};}
 let off=2.18;
 for(let k=0;k<2;k++){
  orient(off);let min=Infinity;for(let i=0;i<=24;i++)min=Math.min(min,site(-side*halfW,-halfL+2*halfL*i/24).d);
  off+=Math.max(0,.57-min);
 }
 orient(off);
 function terrain(x,z){const {at,d}=site(x,z);return landY(at,side,d);}
 let high=-Infinity;for(let j=0;j<=28;j++)for(let i=0;i<=8;i++)high=Math.max(high,terrain(-halfW+2*halfW*i/8,-halfL+2*halfL*j/28));
 // One level walking surface; the foundation, not shoreline, absorbs the
 // height change. Keep the original floor material and wooden arbor above.
 p.position.y=high+.04-.095;p.updateMatrixWorld(true);
 const deck=box(p,m.path,0,.04,0,2*halfW,.11,2*halfL);
 const g0=deck.geometry.clone(),uv=g0.attributes.uv,pos=g0.attributes.position,n=g0.attributes.normal;
 for(let i=0;i<uv.count;i++)if(Math.abs(n.getY(i))>.9)uv.setXY(i,pos.getX(i)*2*halfW*.64,pos.getZ(i)*2*halfL*.64);deck.geometry=g0;
 const P=[],UV=[],I=[];
 function skirt(points){const base=P.length/3;for(let i=0;i<points.length;i++){const [x,z]=points[i],low=Math.min(-.08,terrain(x,z)-p.position.y-.13);P.push(x,low,z,x,-.014,z);const u=i*.40;UV.push(u,low*.55,u,-.008);}
  for(let i=0;i+1<points.length;i++){const a=base+i*2,b=a+2;I.push(a,b,a+1,b,b+1,a+1);}
 }
 for(const x of [-halfW,halfW])skirt(Array.from({length:29},(_,i)=>[x,-halfL+2*halfL*i/28]));
 for(const z of [-halfL,halfL])skirt(Array.from({length:9},(_,i)=>[-halfW+2*halfW*i/8,z]));
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();
 const mm=m.stone.clone();mm.side=THREE.DoubleSide;const base=new THREE.Mesh(g,mm);base.castShadow=true;base.receiveShadow=true;p.add(base);
 // Upstream only: meet the old walking path with shallow steps, leaving
 // the downstream bridge/stairs untouched and the deck level for visitors.
 const end=halfL+1.8,width=1.12,target=terrain(0,end)+.065-p.position.y,count=Math.max(1,Math.ceil(Math.abs(target-.095)/.16));
 for(let i=0;i<count;i++){
  const z0=halfL+1.8*i/count,z1=halfL+1.8*(i+1)/count,z=(z0+z1)/2,step=.095+(target-.095)*(i+1)/count;
  const y=Math.max(step,...[-width/2,0,width/2].map(x=>terrain(x,z)-p.position.y+.035)),bottom=Math.min(y-.12,...[-width/2,0,width/2].map(x=>terrain(x,z)-p.position.y-.09));
  box(p,m.stone,0,(y+bottom)*.5,z,width,y-bottom,z1-z0+.025);box(p,m.path,0,y-.025,z,width+.04,.05,z1-z0+.03);
 }
 p.userData.peachArbor12523={ss,off,halfW,halfL,deckY:p.position.y+.095,approachEnd:end};
 return p;
}
function maplePavilionPlacement12523(){
 const side=-1,original=1160,originalOff=2.18,W=3.68,L=15.6;
 const ordinary=stairSites.map(q=>({...q,s:q.s+4*SECTOR})).filter(q=>q.side===side&&q.s>=1140&&q.s<=1180&&!isOpenPark(4*SECTOR+Math.floor((q.s-4*SECTOR)/24)*24+12,5,side));
 const access=[...ordinary.map(q=>({s:q.s,run:q.run,half:2.10})),...docks.filter(q=>q.side===side&&Math.abs(q.s-original)<24).map(q=>({s:q.s,run:4.25,half:3.0}))];
 const trees=(architectureStats.autumnMaples?.sites||[]).filter(q=>q.side===side&&Math.abs(q.ss-original)<19);
 function candidate(at,off,L){
  const world=ringPoint(loc(at,side*(half(at)+off),0)),a=ringPoint(loc(at-7.8,side*(half(at-7.8)+off),0)),b=ringPoint(loc(at+7.8,side*(half(at+7.8)+off),0)),tan=a.clone().sub(b).normalize(),yaw=Math.atan2(tan.x,tan.z),matrix=new THREE.Matrix4().compose(world,new THREE.Quaternion().setFromAxisAngle(v3(0,1,0),yaw),v3(1,1,1)),inv=matrix.clone().invert();
  let min=Infinity,maxGround=-Infinity,frontGround=-Infinity,blocked=false;
  for(const tree of trees){const v=ringPoint(loc(tree.ss,side*(half(tree.ss)+tree.off),0)).applyMatrix4(inv);if(Math.abs(v.x)<W/2+.32&&Math.abs(v.z)<L/2+.38)return {blocked:true};}
  for(let i=0;i<=40;i++)for(const x of [-W/2,-W/2+.25,0,W/2]){
   const z=-L/2+L*i/40,v=v3(x,0,z).applyMatrix4(matrix),q=logicalPoint(v,at),ss=-q.z,d=side*(q.x-center(ss))-half(ss),h=landY(ss,side,Math.max(0,d));
   min=Math.min(min,d);maxGround=Math.max(maxGround,h);
   if(x===W/2)frontGround=Math.max(frontGround,h);
   if(d<.78||access.some(a=>Math.abs(ss-a.s)<a.half&&d<a.run+.40))return {blocked:true};
  }
  // Existing left-bank road at off 1–3.6 stays exposed along its front.
  // No forced displacement of a tree/building to solve the pavilion.
  return {at,off,yaw,min,maxGround,frontGround,blocked,length:L,score:Math.abs(at-original)*.82+Math.abs(off-originalOff)+(15.6-L)*.62};
 }
 const choices=[];
 for(const len of [15.6,14.6,13.6,12.6,11.6])for(let i=0;i<=24;i++)for(const sign of i?[1,-1]:[0])for(let j=0;j<=35;j++){
  const ds=sign*i*.35,dd=j*.11;choices.push({at:original+ds,off:originalOff+dd,len,score:Math.abs(ds)*.82+dd+(15.6-len)*.62});
 }
 choices.sort((a,b)=>a.score-b.score||Math.abs(a.at-original)-Math.abs(b.at-original));
 let q=null;
 for(const c of choices){const hit=candidate(c.at,c.off,c.len);if(!hit.blocked){q=hit;break;}}
 if(!q){
  for(let i=1;i<=12&&!q;i++)for(const sign of [-1,1])for(let j=10;j<=48;j+=2){
   const hit=candidate(original+sign*i,originalOff+j*.11,11.6);if(!hit.blocked){q=hit;break;}
  }
 }
 if(!q){
  // An unexpectedly crowded bank falls back to the original landmark
  // rather than applying an unchecked position.
  const old=candidate(original,originalOff,15.6);
  return null;
 }
 return {...q,width:W,access,treeCount:trees.length};
}
function maplePavilionFoundation12523(p,plan){
 const {at,width:W,length:L}=plan; p.updateMatrixWorld(true);
 // Same 3.68m × 15.6m stone platform and 3.58m path cap. Only the base
 // is closed against actual bank samples, avoiding a floating long slab.
 const perimeter=[];for(let i=0;i<=40;i++)perimeter.push([-W/2,-L/2+L*i/40]);
 for(let i=1;i<=10;i++)perimeter.push([-W/2+W*i/10,L/2]);
 for(let i=1;i<=40;i++)perimeter.push([W/2,L/2-L*i/40]);
 for(let i=1;i<=10;i++)perimeter.push([W/2-W*i/10,-L/2]);
 const P=[],UV=[],I=[];let run=0;
 for(let j=0;j<perimeter.length;j++){
  const [x,z]=perimeter[j],v=p.localToWorld(v3(x,0,z)),q=logicalPoint(v,at),ss=-q.z,d=-(q.x-center(ss))-half(ss),bottom=Math.min(-.38,landY(ss,-1,Math.max(0,d))-p.position.y-.16);
  if(j){const [x0,z0]=perimeter[j-1];run+=Math.hypot(x-x0,z-z0);}
  P.push(x,bottom,z,x,.02,z);UV.push(run*.46,bottom*.55,run*.46,.02*.55);
  if(j){const a=j*2;I.push(a-2,a-1,a,a-1,a+1,a);}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();
 const sideMat=m.stone.clone();sideMat.onBeforeCompile=m.stone.onBeforeCompile;sideMat.customProgramCacheKey=m.stone.customProgramCacheKey;sideMat.side=THREE.DoubleSide;
 const walls=new THREE.Mesh(g,sideMat);walls.receiveShadow=true;p.add(walls);
 const terrace=box(p,m.path,0,.04,0,3.58,.11,L-.10),geo=terrace.geometry.clone(),uv=geo.attributes.uv,pos=geo.attributes.position,n=geo.attributes.normal;
 for(let i=0;i<uv.count;i++){const x=pos.getX(i)*3.58,y=pos.getY(i)*.11,z=pos.getZ(i)*(L-.10);uv.setXY(i,Math.abs(n.getX(i))>.7?z*.55:x*.55,Math.abs(n.getY(i))>.7?z*.55:y*.55);}
 terrace.geometry=geo;
 // A low broad inland step leads onto the retained path, without covering
 // any riverside stone stair. The pavilion's own design is untouched.
 const x=-W/2-.32,v=p.localToWorld(v3(x,0,0)),q=logicalPoint(v,at),ss=-q.z,d=-(q.x-center(ss))-half(ss),ground=landY(ss,-1,Math.max(0,d))-p.position.y,delta=.095-ground;
 if(delta>.20&&delta<.9){const n=Math.ceil(delta/.17),run=.27*n;for(let j=0;j<n;j++){const yy=.095-delta*(j+1)/n,h=Math.max(.14,yy-ground+.12);box(p,m.stone,-W/2-(j+.5)*run/n,yy-h/2,0,run/n+.025,h,1.42);}}
}
function populateDistricts(){
 for(const [ss,side] of [[74,-1],[140,1],[490,-1],[570,1],[660,-1],[780,1],[865,-1],[1000,1],[1160,-1],[1290,1],[1360,-1],[1490,1]]){
  const k=regionAt(ss);if(k===7||ss===1290)continue;const base=bankH(ss,side),peachArbor=ss===490&&side===-1,plan=ss===1160&&side===-1?maplePavilionPlacement12523():null;
  const p=peachArbor?groundedPeachArbor12523(side):plan?districtRoot(plan.at,side,plan.off,plan.maxGround+.045):districtRoot(ss,side,2.18,k===4?marketWalkY(ss,side)+.04:base+.24);
  if(plan){p.rotation.y=plan.yaw;architectureStats.maplePavilion12523={at:plan.at,offset:plan.off,minBankOffset:plan.min,stairClear:!plan.blocked,originalAt:ss,originalOff:2.18,length:plan.length};}
  if(k===4){
   // Retain the stalls' existing flat standing level, but rebuild only the
   // stone terrace perimeter in actual curved river coordinates. This
   // leaves the quay guardrail on its own promenade, never on a floating
   // lip. A continuous stone base closes the exposed terrace edge.
   p.updateMatrixWorld(true);const inv=p.matrixWorld.clone().invert(),top=p.position.y+.095,N=32;
   const P=[],UV=[],I=[],F=[],FV=[],FI=[];
   for(let i=0;i<=N;i++){
    const at=ss-7.8+15.6*i/N,front=.78,back=6.03,edgeFade=smoothStepJS(0,1.2,Math.min(i/N*15.6,(1-i/N)*15.6));
    const y0=marketWalkY(at,side)+.015,deckY=y0+(Math.max(y0,top)-y0)*edgeFade;
    for(const off of [front,1.6,2.5,3.5,4.5,back]){
     const y=off<1.6?y0:deckY,pt=ringPoint(loc(at,side*(half(at)+off),y)).applyMatrix4(inv);
     P.push(...pt.toArray());UV.push((at-ss)*.58,off*.58);
    }
    const low=Math.min(y0-.12,landY(at,side,front)-.12),edge=front-.015;
    for(const y of [low,y0]){const pt=ringPoint(loc(at,side*(half(at)+edge),y)).applyMatrix4(inv);F.push(...pt.toArray());FV.push((at-ss)*.58,y*.55);}
    if(i<N){
     for(let j=0;j<5;j++){const a=i*6+j,b=a+6;I.push(a,b,a+1,b,b+1,a+1);}
     const a=i*2;FI.push(a,a+2,a+1,a+2,a+3,a+1);
    }
   }
   // Close the inland edge and the two short end faces as well,
   // particularly where the existing terrain drops below the terrace.
   const addSkirt=(samples)=>{
    const base=F.length/3;
    for(const [at,off,topY,u] of samples){
     const low=Math.min(topY-.09,landY(at,side,off)-.13);
     for(const y of [low,topY]){const v=ringPoint(loc(at,side*(half(at)+off),y)).applyMatrix4(inv);F.push(...v.toArray());FV.push(u*.58,y*.55);}
    }
    for(let j=0;j+1<samples.length;j++){const a=base+2*j;FI.push(a,a+2,a+1,a+2,a+3,a+1);}
   };
   addSkirt(Array.from({length:N+1},(_,i)=>{const at=ss-7.8+15.6*i/N,off=6.03,edgeFade=smoothStepJS(0,1.2,Math.min(i/N*15.6,(1-i/N)*15.6)),y0=marketWalkY(at,side)+.015;return [at,off,y0+(Math.max(y0,top)-y0)*edgeFade,at-ss];}));
   for(const at of [ss-7.8,ss+7.8])addSkirt([.78,1.6,2.5,3.5,4.5,6.03].map(off=>[at,off,marketWalkY(at,side)+.015,off]));
   for(const [pos,uv,idx,material] of [[P,UV,I,m.path],[F,FV,FI,m.stone]]){
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    const o=new THREE.Mesh(g,material);o.receiveShadow=true;o.material.side=THREE.DoubleSide;p.add(o);
   }
   for(let j=0;j<5;j++){const zz=-5.6+j*2.8;marketStall(p,side*2.15,zz,j,side);marketPerson(p,side,'vendor',zz,j);marketPerson(p,side,'shopper',zz,j+5);}
   for(let j=0;j<3;j++)marketPerson(p,side,'walker',0,j+10,{lane:-.8+j*.16,lo:-6.95,hi:6.95,speed:.62});
  }else if(k!==0){
   if(plan)maplePavilionFoundation12523(p,plan);
   else if(!peachArbor){
    box(p,m.stone,0,-.18,0,3.68,.40,15.6);
    const terrace=box(p,m.path,0,.04,0,3.58,.11,15.5);
    if(k===3){const geo=terrace.geometry.clone(),uv=geo.attributes.uv,pos=geo.attributes.position,n=geo.attributes.normal;for(let vi=0;vi<uv.count;vi++){if(Math.abs(n.getY(vi))>.9)uv.setXY(vi,pos.getX(vi)*3.58*.64,pos.getZ(vi)*15.5*.64);}terrace.geometry=geo;}
   }
   if(k===3)flowerArbor(p,side);else gardenPavilion(p,0,k);
   if(k===7){hydrangeaBed(p,-side*.90,-4.86,1.52,5.0,k);hydrangeaBed(p,-side*.90,4.86,1.52,5.0,k+1);}
   for(let j=0;j<3;j++){
    const holder=resident(p,k===5?-side*.68:side*.65,[-5.0,3.7,5.0][j],.105,j%2?'man':'woman',j%4,j+k*17,k===5?.18:.24);
    if(k===5)holder.userData.lotusPavilionResident={ss,side};
   }
  }
 }
}
function extendedMarketStreet(){
 // A continuous 120 m waterfront market: stalls, shop fronts, and the
 // occasional gap in front of an actual passenger landing or stone bridge.
 const start=616,end=814;let count=0;
 for(const side of [-1,1]){
  let i=0;
  for(let ss=start+(side>0?2.6:0);ss<=end;ss+=(side<0?4.8:6.0)+1.25*Math.sin(i*2.3+side),i++){
   if(docks.some(d=>d.side===side&&Math.abs(d.s-ss)<5.5)||bridgeSites.some(b=>Math.abs(ss-b)<5.1)||Math.abs(ss-(side<0?660:780))<8.0)continue;
   const p=districtRoot(ss,side,.82,marketWalkY(ss,side)+.04);
   marketStall(p,side*1.08,0,(i+(side>0?2:0))%5,side);
   marketPerson(p,side,'vendor',0,i+10,{vendorX:1.94});
   if(i%3===0)marketPerson(p,side,'shopper',0,i+29,{shopperX:.17});
   if(i%5===0)marketPerson(p,side,'walker',0,i+48,{lane:.07,lo:-1.9,hi:1.9,speed:.55});
   count++;
  }
 }
 return {start,end,count};
}
// Broad, sloped drifts of mophead hydrangeas, rooted in the terrain.
// The winding path, bridge approaches and landing access remain clear.
const slopeHydroPalettes=[...hydrangeaPalettes,hydrangeaPalettes[0],[hydrangeaPalettes[0],hydrangeaPalettes[1]],[hydrangeaPalettes[1],hydrangeaPalettes[2]],[hydrangeaPalettes[0],hydrangeaPalettes[1],hydrangeaPalettes[3]]];
const hydroTierGeos=['leafy','compact','distant'].map((tier,ti)=>slopeHydroPalettes.map((palette,i)=>makeHydrangea(7957+i*193+ti*7000,palette,ti===0?(i===4?'slope-green':i>=5?'slope-mixed':'slope-leafy'):'slope-'+(i===4?'green-':'')+tier,ti===0?1:.9)));
// All tiers use open alpha-cut floret heads and modeled leaves; distant
// flowers reduce the card count without adding solid spheres.
const hydroSlopeMat=hydroMat.clone();
function clipHydroHeads(sh){
 sh.vertexShader='attribute float hydroHeadId;\n'+sh.vertexShader;
 sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  #ifdef USE_INSTANCING_COLOR
   if(hydroHeadId>=0.){float hydroMask=mod(floor(instanceColor.r*8000.+.5),8.);if(mod(floor(hydroMask/exp2(hydroHeadId)),2.)>=1.)gl_Position=vec4(2.,2.,2.,1.);}
  #endif`);
}
hydroSlopeMat.onBeforeCompile=sh=>{hydroMat.onBeforeCompile(sh);clipHydroHeads(sh);};
hydroSlopeMat.customProgramCacheKey=()=> 'hydrangea-slope-head-mask12514';
const hydroSlopeDepth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:hydroMat.map,alphaTest:hydroMat.alphaTest,side:THREE.DoubleSide});
hydroSlopeDepth.onBeforeCompile=clipHydroHeads;hydroSlopeDepth.customProgramCacheKey=()=> 'hydrangea-slope-shadow-mask12514';
await startupFrame();
const butterflySpots=[],hydroHillMeshes=[];
function hydrangeaReach(){
 const incomingSeed=seed,legacyRows=[.56,1.45,2.32,3.18,4.04,4.92,5.78,6.66,7.55,8.43,9.34,10.05];
 for(const side of [-1,1])for(let cell=1400;cell<1547;cell+=16)for(let row=0;row<legacyRows.length;row++)for(let ss=cell+.18+(row%2)*.44;ss<Math.min(1547,cell+16);ss+=1.04+rr(-.14,.14)){
  const at=ss+rr(-.18,.18),off=legacyRows[row]+.24*Math.sin(at*.37+row*1.83)+rr(-.17,.17);
  if(docks.some(d=>d.side===side&&Math.abs(d.s-at)<(off<1.7?3.7:1.55))||bridgeSites.some(b=>Math.abs(at-b)<(off<2?1.65:2.05)))continue;
  for(let j=0;j<13;j++)rnd();
 }
 const outgoingSeed=seed;seed=incomingSeed;
 const start=1320,end=1548,rows=[.58,1.55,2.55,3.62,4.72,5.85,7,8.16,9.35,12.65,14.2,15.8,17.6,19.5,21.6,23.8,26.1,28.6,31.2,34,37,40];let beds=0,bushes=0,greenBushes=0,middleBushes=0,leanedBushes=0,originalHeads=0,removedHeads=0;const dummy=new THREE.Object3D(),color=new THREE.Color(),leanAxis=new THREE.Vector3(),leanRotation=new THREE.Quaternion(),counts=Array(8).fill(0),triangles=[0,0,0],tierCounts=[0,0,0];
 for(const side of [-1,1])for(let cell=start;cell<end;cell+=16){
  const mid=(cell+Math.min(end,cell+16))*.5,p=districtRoot(mid,side,0,0);p.userData.flowerReach=true;
  p.updateMatrixWorld(true);const inv=p.matrixWorld.clone().invert(),groups=Array.from({length:3},()=>Array.from({length:8},()=>[]));
  for(let row=0;row<rows.length;row++){
   const nominal=rows[row],tier=nominal<3.5?0:nominal<12?1:2,step=tier===0?1.10:tier===1?1.27:1.65+(nominal-12)*.027;
   for(let i=0,ss=cell+.22+(row%2)*step*.40;ss<Math.min(end,cell+16);ss+=step+rr(-.16,.16),i++){
    let at=ss+rr(-.18,.18),off=nominal+.28*Math.sin(at*.29+row*1.83)+rr(-.16,.16);
    // Keep the footpath and access stairs usable and fade into adjoining reaches.
    if(docks.some(d=>d.side===side&&Math.abs(d.s-at)<(off<1.7?3.7:off<12?1.65:1.4))||bridgeSites.some(b=>Math.abs(at-b)<(off<2?1.9:off<13?2.8:1.6)))continue;
    const entrance=smoothStepJS(1320,1335,at)*(1-smoothStepJS(1538,1549,at));if(entrance<.95&&rnd()>entrance)continue;
    // Scatter individually after the original placement acceptance, with
    // a private deterministic seed so the number, colors and sizes do not
    // change. Jitter in both axes, reaching the inner edges of the path,
    // rather than marching in horizontal bands.
    const originalAt=at,originalOff=off,scatterId=Math.floor(at*1000)+row*8191;
    const noiseA=treeNoise(scatterId,side,1901),noiseB=treeNoise(scatterId,side,1902);
    const trialAt=clamp(at+(noiseA-.5)*step*.82,start+.10,end-.10);
    const crossRange=tier===2?Math.min(1.42,.76+(nominal-12)*.026):.52;
    let trialOff=off+(noiseB-.5)*2*crossRange;
    if(row===0)trialOff=.32+.57*noiseB;
    else if(nominal===9.35)trialOff=clamp(trialOff+.48,8.65,10.22);
    else if(nominal===12.65)trialOff=clamp(trialOff-.30,12.16,13.6);
    else if(nominal<10.6)trialOff=clamp(trialOff,.32,10.22);
    else trialOff=clamp(trialOff,12.16,40.6);
    const restricted=docks.some(d=>d.side===side&&Math.abs(d.s-trialAt)<(trialOff<1.7?3.7:trialOff<12?1.65:1.4))||bridgeSites.some(b=>Math.abs(trialAt-b)<(trialOff<2?1.9:trialOff<13?2.8:1.6));
    if(!restricted){at=trialAt;off=trialOff;}
    const y=naturalBankY(at,side,off),actualOff=off-shoreTongue(at,side,off),q=ringPoint(loc(at,side*(half(at)+actualOff),y+(off>=7.75?.045:0)-.018));
    dummy.position.copy(q);dummy.rotation.set(rr(-.10,.10),rr(0,TAU),rr(-.10,.10));
    // Stable independent scatter: no extra calls to the scene RNG, and no
    // changes to the rooted positions, original yaw, colors or plant count.
    const leanHash=(Math.imul(Math.floor(originalAt*1000),73856093)^Math.imul(row+1,19349663)^Math.imul(side+3,83492791))>>>0;
    if((leanHash%1000)<500){
     const yaw=yawFor(at),ang=(14+7*((leanHash>>>12)%1000)/999)*PI/180;
     leanAxis.set(side*Math.sin(yaw),0,side*Math.cos(yaw));
     leanRotation.setFromAxisAngle(leanAxis,ang);dummy.quaternion.premultiply(leanRotation);leanedBushes++;
    }
    const scale=tier===0?rr(2.5,3.35):tier===1?rr(2.9,3.65):rr(3.85,4.7)+(originalOff-12)*.025;dummy.scale.set(scale*rr(1.02,1.2),scale*rr(.8,1.12),scale*rr(1.02,1.2));dummy.updateMatrix();
    const n=rr(0,1),mix=rr(0,1),band=Math.sin(originalAt*.051+side*.91+row*.83);
    const variant=n<.18?4:n<.58?5+Math.floor(mix*3):mix<.29?0:mix<.53?1:mix<.78?2:3;
    color.setRGB(rr(.92,1.08),rr(.96,1.08),rr(.93,1.08));color.multiplyScalar(.96+.07*band+rr(0,.04));
    if(variant===4)greenBushes++;if(off>1.85&&off<4.3)middleBushes++;
    const heads=hydroTierGeos[tier][variant].userData.flowerHeads;let dropMask=0;originalHeads+=heads.length;
    for(let head=0;head<heads.length;head++)if(treeNoise(scatterId,side,2845+head)<.10){dropMask|=1<<head;removedHeads++;}
    color.r=(Math.floor(color.r*1000)*8+dropMask)/8000;
    groups[tier][variant].push({m:inv.clone().multiply(dummy.matrix),c:color.clone()});counts[variant]++;tierCounts[tier]++;bushes++;
    if(tier===0&&variant!==4&&i%2===0)for(let head=0;head<heads.length;head++)if(!(dropMask&(1<<head)))butterflySpots.push({s:at,side,point:heads[head].clone().applyMatrix4(dummy.matrix)});
   }
  }
  for(let tier=0;tier<3;tier++)for(let j=0;j<8;j++)if(groups[tier][j].length){const list=groups[tier][j],g=hydroTierGeos[tier][j],mesh=new THREE.InstancedMesh(g,hydroSlopeMat,list.length);list.forEach(({m,c},i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c);});mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;mesh.userData.hydroTier=tier;mesh.customDepthMaterial=hydroSlopeDepth;p.add(mesh);hydroHillMeshes.push({o:mesh,s:mid,tier,variant:j});triangles[tier]+=g.index.count/3*list.length;}beds++;
 }
 seed=outgoingSeed;
 return {start,end,beds,bushes,greenBushes,middleBushes,leanedBushes,leanAngleDegrees:[14,21],originalHeads,removedHeads,visibleHeads:originalHeads-removedHeads,slopeRows:rows.length,variants:counts,tierCounts,triangles,farSlopeMetres:40,naturalShore:true};
}
populateDistricts();const hydrangeaStretch=hydrangeaReach();
const rainyWalkers=[];let umbrellaCount=0;
function giveUmbrella(rig,ss,variant){if(!rig?.bones)return;const umbrella=makeOilPaperUmbrella(paperMap,variant);rig.root.add(umbrella);const hats=[];rig.src?.traverse(o=>{if(o.userData.selfShadowHat)hats.push({hat:o,visible:o.visible});});rig.rainUmbrella={umbrella,ss,amount:drizzleAt(ss)>.24?1:0,last:null,hats};umbrella.visible=false;umbrellaCount++;}
// A few walkers remain uncovered; the others carry traditional paper parasols.
for(const [i,[ss,side]] of [[1405,-1],[1417,1],[1433,-1],[1447,1],[1460,-1],[1473,1],[1488,-1],[1501,1],[1520,-1],[1535,1]].entries()){
 const off=11.24,p=districtRoot(ss,side,off,naturalBankY(ss,side,off)+.064),holder=resident(p,0,0,0,i%3===0?'man':'woman',i%5,310+i,.83,i%3!==2),q=townPeople.at(-1);holder.rotation.y=i%2?PI:0;q.yaw=holder.rotation.y;q.rig.mode=0;q.rig.axisX=0;q.rig.axisZ=1;q.rainSite=ss;
 if(i%3!==2)giveUmbrella(q.rig,ss,i);rainyWalkers.push(q);
}
for(let i=0;i<docks.length;i++)if([13,89,1424,1513].includes(docks[i].s))giveUmbrella(dockIdle[i],docks[i].s,i%4);
function poseRainUmbrella(rig,t){const u=rig?.rainUmbrella;if(!u)return;const b=rig.bones,up=b.UpperArmR,fore=b.ForearmR,hand=b.HandR;if(!up||!fore||!hand)return;
 const dt=u.last===null?0:clamp(t-u.last,0,.09),strength=drizzleAt(u.ss+rig.root.position.z),target=strength>.10?1:0;u.last=t;u.amount+=(target-u.amount)*Math.min(1,dt*2.8);u.umbrella.visible=u.amount>.012;for(const h of u.hats)h.hat.visible=h.visible&&!u.umbrella.visible;if(!u.umbrella.visible)return;openOilPaperUmbrella(u.umbrella,u.amount);
 up.quaternion.copy(up.userData.restQ);fore.quaternion.copy(fore.userData.restQ);rig.root.updateMatrixWorld(true);const sc=rig.src.scale.x,shoulder=up.getWorldPosition(v3(0,0,0)),el=fore.getWorldPosition(v3(0,0,0)),h=hand.getWorldPosition(v3(0,0,0));
 const l1=shoulder.distanceTo(el),l2=el.distanceTo(h),wrist=rig.root.localToWorld(v3(-.24,1.13,.23).multiplyScalar(sc)),d=wrist.clone().sub(shoulder),len=clamp(d.length(),.10,l1+l2-.006);d.normalize();const a=(l1*l1-l2*l2+len*len)/(2*len),r=Math.sqrt(Math.max(0,l1*l1-a*a));const bend=rig.root.localToWorld(v3(-.82,-.62,.28)).sub(rig.root.getWorldPosition(v3(0,0,0)));bend.addScaledVector(d,-bend.dot(d)).normalize();aimJoint(rig,up,fore,shoulder.clone().addScaledVector(d,a).addScaledVector(bend,r));aimJoint(rig,fore,hand,wrist);
 const dir=rig.root.localToWorld(v3(.05,.31,.48)).sub(rig.root.getWorldPosition(v3(0,0,0))).normalize(),desired=dir.clone().applyQuaternion(hand.parent.getWorldQuaternion(new THREE.Quaternion()).invert());hand.quaternion.copy(hand.userData.restQ).premultiply(new THREE.Quaternion().setFromUnitVectors(v3(0,1,0),desired));rig.root.updateMatrixWorld(true);const palm=hand.getWorldPosition(v3(0,0,0)).addScaledVector(dir,.047*sc);u.umbrella.position.copy(rig.root.worldToLocal(palm));u.umbrella.rotation.set(.035*Math.sin(t*.83+rig.phase),0,.04*Math.cos(t*.69+rig.phase));
}
const marketStretch=extendedMarketStreet();wineHouse(1145,-1);wineHouse(1210,1);wineHouse(1283,-1);const lotusTower=lotusPagoda();
// Bank slopes and true independent plantings in the two natural landscapes.
function naturalBankY(ss,side,d){
 const f=shorelineNaturalReach(ss),sand=Math.max(shallowReach(ss),gateSandbankReach(ss)),h=landY(ss,side,Math.max(0,d));
 const flower=flowerReach(ss),lane=willowReach(ss),grade=.22+.15*Math.sin(ss*.11+side),raw=d<0?d*.28+.035:.045+grade*Math.min(d,4)+.44*Math.max(0,d-4),shelf=d<0?raw:.045+grade*Math.min(d,4)+.40*Math.max(0,d-8.0);
 let ground=raw*(1-lane)+shelf*lane;
 if(flower>.001){const u=clamp(d/7.75,0,1),edge=landY(ss,side,7.75);ground=d<0?d*.28-.04:(.035+edge*(.58*u+.42*u*u));}
 let y=h*(1-f)+(Math.min(h,ground)*(1-lane)+ground*lane)*f*(1-sand*.16);
 // Exact continuous far-bank junction (no detached shell). The outer
 // terrain starts at 7.75m, and natural ground meets its identical height.
 const join=clamp((d-(5.0+lane*3.0))/(2.75+lane*.75),0,1);y=y*(1-join)+h*join;
 if(d<0){const edge=h*(1-f)+.025*f,toe=naturalToeWidth(ss);y=edge+(Math.max(-toe,d)/toe)*(edge+.76);}
 return y;
}
const marshGroundMap=makeMarshGroundTexture(),marshGroundMat=new THREE.MeshStandardMaterial({vertexColors:true,map:marshGroundMap,bumpMap:marshGroundMap,bumpScale:.022,side:THREE.DoubleSide,roughness:.96});
// Upland meadow is a broad silvery seed-head carpet beneath the fine
// real tufts. Wind translates long, gently curved bands of tone, rather
// than making the ground itself move or glow.
marshGroundMat.onBeforeCompile=sh=>{
 sh.uniforms.marshWind=windClock;sh.uniforms.marshGust=windGust;
 sh.fragmentShader=windFieldGLSL+'uniform float marshWind,marshGust;\n'+sh.fragmentShader;
 sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float meadow=smoothstep(3.3,5.8,vMapUv.y);float s=vMapUv.x/.43;float gust=inkLocalGust(vec2(vMapUv.y/.43,-s),marshWind);float grain=.5+.5*sin(vMapUv.x*4.4-vMapUv.y*3.5);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(.95+.045*grain-.14*gust),meadow);');
};marshGroundMat.customProgramCacheKey=()=> 'miscanthus-meadow-wave10005';

// Mottled understory with distant flower clusters under real 3D shrubs.
// Broad foliage tones fill spaces between the instanced shrubs.
const flowerTurfMap=(()=>{
 const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');ctx.fillStyle='#637a4e';ctx.fillRect(0,0,512,512);let state=312931;const random=()=>{state=(1664525*state+1013904223)>>>0;return state/4294967296};
 const palette=['#779660','#6b8253','#8ba575','#566f45','#94a77a'];
 for(let i=0;i<2600;i++){const x=random()*512,y=random()*512,a=random()*Math.PI,rx=3+random()*6,ry=2+random()*4;ctx.fillStyle=palette[i%palette.length];for(const dx of [-512,0,512])for(const dy of [-512,0,512]){ctx.beginPath();ctx.ellipse(x+dx,y+dy,rx,ry,a,0,TAU);ctx.fill();}}
 const blooms=['#b1c8ed','#c7b9e0','#e2becf','#e9e8db'];
 for(let i=0;i<220;i++){const x=random()*512,y=random()*512,r=5+random()*13,color=blooms[i%4];ctx.globalAlpha=.52;ctx.fillStyle='#48673d';for(const dx of [-512,0,512])for(const dy of [-512,0,512]){ctx.beginPath();ctx.ellipse(x+dx+1,y+dy+r*.25,r*1.10,r*.75,0,0,TAU);ctx.fill();}ctx.fillStyle=color;ctx.globalAlpha=.79;for(let k=0;k<7;k++){const a=k*2.39996,l=r*Math.sqrt(k/7);for(const dx of [-512,0,512])for(const dy of [-512,0,512]){ctx.beginPath();ctx.arc(x+Math.cos(a)*l+dx,y+Math.sin(a)*l+dy,r*.40,0,TAU);ctx.fill();}}}ctx.globalAlpha=1;
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
})();
const flowerGroundMat=new THREE.MeshStandardMaterial({vertexColors:true,map:groundPattern,roughness:1,bumpMap:groundPattern,bumpScale:.025,side:THREE.DoubleSide});
flowerGroundMat.onBeforeCompile=sh=>{sh.uniforms.hydroGroundTex={value:flowerTurfMap};sh.fragmentShader='uniform sampler2D hydroGroundTex;\n'+sh.fragmentShader;sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n float groundDist=vMapUv.y/.48;float route=vMapUv.x/.24;float inland=smoothstep(12.2,15.4,groundDist)*(1.-smoothstep(39.,43.,groundDist))*smoothstep(1320.,1340.,route)*(1.-smoothstep(1535.,1548.,route));vec3 cover=texture2D(hydroGroundTex,vMapUv*vec2(1.45,1.1)).rgb;diffuseColor.rgb=mix(diffuseColor.rgb,cover*.84,inland);');};flowerGroundMat.customProgramCacheKey=()=> 'hydrangea-hill-understory119';
// World-space medium-scale texture relief. Fine panicles/flowers are
// retained near the boat; larger clumps remain legible in far mip levels.
const fieldDetailGLSL=`
 vec2 inkFieldUv(vec2 p){return p*vec2(.38,.33)+vec2(.16*sin(p.y*.24),.12*sin(p.x*.21+p.y*.16));}
 float inkFieldClumps(vec2 p){float x=sin(p.x*.42+p.y*.32+1.0*sin(p.y*.23));float y=cos(p.x*.73-p.y*.57+.67*sin(p.x*.18));return smoothstep(-.72,.91,.65*x+.35*y);}
 vec3 inkSilverRelief(vec3 col,vec2 p,float gust){float pattern=inkFieldClumps(p);float ripple=.5+.5*sin(p.x*1.14-p.y*.87+.90*sin(p.y*.48));return col*mix(.72,1.14,pattern)*(.92+.08*ripple)*(1.-.14*gust);}
`;
const mixedBankMat=new THREE.MeshStandardMaterial({vertexColors:true,map:groundPattern,roughness:1,bumpMap:groundPattern,bumpScale:.022,side:THREE.DoubleSide});
mixedBankMat.onBeforeCompile=sh=>{
 sh.uniforms.flowerCover={value:flowerTurfMap};sh.uniforms.meadowCover={value:marshGroundMap};sh.uniforms.meadowTime=windClock;
 sh.fragmentShader=windFieldGLSL+meadowWindGLSL+fieldDetailGLSL+'uniform sampler2D flowerCover,meadowCover;uniform float meadowTime;\n'+sh.fragmentShader;
 sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 float route=vMapUv.x/.43,groundDist=vMapUv.y/.43;
 float flowers=smoothstep(1310.,1335.,route)*(1.-smoothstep(1524.,1570.,route))*smoothstep(.18,1.2,groundDist)*mix(.65,1.,smoothstep(1.,4.,groundDist));
 float marsh=smoothstep(1520.,1575.,route)*(1.-smoothstep(1952.,1970.,route));
 float medium=smoothstep(16.,62.,length(vViewPosition));
 vec2 p=vec2(route,groundDist);
 if(flowers>.001){vec3 hydro=texture2D(flowerCover,vMapUv*vec2(.83,1.26)).rgb;
  hydro=mix(hydro,texture2D(flowerCover,inkFieldUv(vMapUv)).rgb,medium*.84);
  hydro*=mix(.84,1.15,inkFieldClumps(p));diffuseColor.rgb=mix(diffuseColor.rgb,hydro*.97,flowers);}
 if(marsh>.001){vec3 reed=texture2D(meadowCover,vMapUv).rgb;
  reed=mix(reed,texture2D(meadowCover,inkFieldUv(vMapUv)).rgb,medium*.82);
  float gust=inkMeadowGust(vec2(groundDist,-route),meadowTime);
  reed=inkSilverRelief(reed,p,gust*smoothstep(5.,10.,groundDist));
  diffuseColor.rgb=mix(diffuseColor.rgb,reed,marsh);}`);
};mixedBankMat.customProgramCacheKey=()=> 'hydrangea-to-silver-marsh125';
function sealLandscapeEdge12524(P,UV,I,C,ids,side,outward,along=0){
 if(ids.length<2)return;
 const top=P.length/3;
 for(const id of ids){
  const pt=v3(P[id*3],P[id*3+1],P[id*3+2]),q=logicalPoint(pt,0),at=mod(-q.z,ROUTE_LENGTH),d=side*(q.x-center(at))-half(at);
  // Use same world edge coordinates at top; bottom extends five cm on
  // adjacent ground under the surface, sealing differing longitudinal
  // subdivisions or 4–17cm elevation changes without a new top plane.
  const edge=(length,y)=>ringPoint(loc(at+along*length,side*(half(at+along*length)+d+outward*length),pt.y+y));
  // Gentle soil apron spans the small vertical join before the hidden skirt.
  const lip=edge(.16,-.035),join=edge(.34,-.22),low=edge(.34,-.62);
  P.push(...pt.toArray(),...lip.toArray(),...join.toArray(),...low.toArray());
  for(const u of [0,.055,.12,.22]){UV.push(UV[id*2]+outward*u,UV[id*2+1]+along*u);if(C)C.push(C[id*3],C[id*3+1],C[id*3+2]);}
 }
 for(let j=0;j<ids.length-1;j++)for(let k=0;k<3;k++){const a=top+j*4+k,b=a+4;I.push(a,b,a+1,b,b+1,a+1);}
}
function naturalBankSurface(start,end,side,kind){
 const willowTurf=kind==='willow',marshTurf=false,flowerTurf=kind==='flower-marsh',mixedFlowerMeadow=flowerTurf, P=[],C=[],UV=[],I=[],stoneI=[],gateStoneI=[],rows=Math.ceil((end-start)/.5),ds=[-2.45,-1.55,-.8,-.52,-.30,-.16,-.065,0,.45,1,1.7,2.5,...(willowTurf&&side===1&&start>=344?Array.from({length:25},(_,i)=>3.15+i/24*11.85):[...(willowTurf&&side===1&&start>=320?[3.15]:[]),3.5,4.8,6,7.75,9.4,12]),...(flowerTurf?Array.from({length:25},(_,i)=>13.1+i*1.15):[...(willowTurf&&side===1&&start>=344?[]:[15]),19,24,32]),44,65,74],N=ds.length;
 for(let j=0;j<=rows;j++){const ss=start+(end-start)*j/rows,f=shorelineNaturalReach(ss);for(let i=0;i<N;i++){
  const d=ds[i]<0?ds[i]*naturalToeWidth(ss)/2.45:ds[i],tongue=shoreTongue(ss,side,d);const off=d-tongue;
  const seamUnderlap=d>=0?.020*(1-smoothStepJS(.025,.13,shorelineNaturalReach(ss))):0;
  let y=naturalBankY(ss,side,d)+(d>=7.75?.045:marshTurf&&d>=3.15&&ss<1964?.012:0)-seamUnderlap;
  if(willowTurf&&side===1&&start>=320&&ss<345&&(d===3.15||start>=344&&d>=3.15&&d<=15)){
   // At s344 the original coarser Willow cross-section remains exact;
   // adopt the temple grid without any step or triangular seam.
   const grid=[2.5,3.5,4.8,6,7.75,9.4,12,15],ix=Math.max(1,grid.findIndex(q=>q>=d)),lo=grid[ix-1],hi=grid[ix];
   const sample=q=>naturalBankY(ss,1,q)+(q>=7.75?.045:0)-seamUnderlap;
   y=sample(lo)+(sample(hi)-sample(lo))*clamp((d-lo)/(hi-lo),0,1);
  }
  if(willowTurf&&side===1&&ss>=345&&d>=3.15&&d<=15)y=templeJoinedSlopeY(ss,1,d);
  const v=ringPoint(loc(ss,side*(half(ss)+off),y));P.push(...v.toArray());UV.push(ss*(willowTurf?.69:mixedFlowerMeadow?.43:.24),d*(willowTurf?.69:mixedFlowerMeadow?.43:.48));
  const sand=Math.max(shallowReach(ss),gateSandbankReach(ss)),grass=new THREE.Color('#526c3d'),ochre=new THREE.Color('#93814c'),brown=new THREE.Color('#71604a'),grain=.85+.20*Math.sin(ss*.29+d*1.31)*Math.cos(ss*.64-d*.59);grass.lerp(ochre,sand*.67);if(willowReach(ss)>.01&&d>2){grass.lerp(new THREE.Color('#72784d'),.23+.22*Math.sin(ss*.71+d*1.6));}if(d<1.65)grass.lerp(brown,(1-Math.max(0,d)/1.65)*.70);if(d<.85)grass.lerp(new THREE.Color('#666b42'),(.36+.19*Math.sin(ss*1.19+d*3.8))*(1-clamp(d/.85,0,1))*(1-sand));grass.multiplyScalar(grain);if(willowTurf){const turf=new THREE.Color('#d5e1c3').lerp(new THREE.Color('#a19a7b'),.5+.45*Math.sin(ss*.28+d*.57)*Math.cos(ss*.17-d*.42));turf.multiplyScalar(.94+.13*Math.sin(ss*.63+d*1.7));grass.copy(turf);if(d<.6)grass.lerp(new THREE.Color('#aa9c79'),(1-clamp(d/.6,0,1))*.62);}if(mixedFlowerMeadow){const old=new THREE.Color('#b5c3a5').lerp(new THREE.Color('#a0ac88'),.40+.25*Math.sin(ss*.29+d*.64));grass.set('#d9e1c5').lerp(new THREE.Color('#b5c88c'),.38+.23*Math.sin(ss*.23+d*.51)*Math.cos(ss*.13-d*.62));grass.lerp(new THREE.Color('#f4f4ed').lerp(new THREE.Color('#cbd1c2'),.21+.20*Math.sin(ss*.34+d*.42)),smoothStepJS(4.0,9.5,d));if(d<1.5)grass.lerp(new THREE.Color('#cdd0a5'),(1-clamp(d/1.5,0,1))*.55);grass.lerp(old,1-smoothStepJS(1520,1575,ss));if(ss>1960)grass.lerp(old,smoothStepJS(1960,1980,ss));}C.push(grass.r,grass.g,grass.b);
  if(j<rows&&i<N-1){
   const a=j*N+i,b=a+N,mid=ss+(end-start)/(2*rows);
   if(willowTurf&&side===1&&mid>=345&&(ds[i]<3.15||ds[i]>=15))continue;
   // At the city entrance the natural-bank mesh persists to 1980 m,
   // overlapping the already-built old-town masonry. Its olive soil
   // surface showed between the relief stones. Texture those exact
   // existing faces as the adjoining stone backing instead.
   const builtGate=mid>=1964&&mid<=1980&&naturalReach(mid)<.04;
   const stairJoin=builtGate&&mid>=1974&&ds[i+1]<=2.5&&stairSites.some(q=>q.side===side&&Math.abs(q.s-mod(mid,SECTOR))<2.65);
   const stoneJoin=builtGate&&(ds[i+1]<=.45||stairJoin);
   // The existing sand-to-quay transition rises inside the barrel vault.
   // Use actual stone on its visible throat faces, but keep the natural
   // exterior shoal and every position/index outside these few metres.
   const gateMouth=mid>=CITY_GATE_S-2.25&&mid<=CITY_GATE_S+2.75&&ds[i+1]<=1.0;
   (gateMouth?gateStoneI:stoneJoin?stoneI:I).push(a,b,a+1,b,b+1,a+1);
  }
 }}
 if(willowTurf&&side===1&&end>345){
  for(const [d,sg] of [[3.15,-1],[15,1]]){
   const idx=ds.findIndex(q=>Math.abs(q-d)<.00001),ids=[];
   if(idx>=0)for(let j=0;j<=rows;j++)if(start+(end-start)*j/rows>=345-.00001)ids.push(j*N+idx);
   sealLandscapeEdge12524(P,UV,I,C,ids,1,sg);
  }
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,willowTurf?willowTurfMat:mixedFlowerMeadow?mixedBankMat:new THREE.MeshStandardMaterial({vertexColors:true,map:groundPattern,bumpMap:groundPattern,bumpScale:.035,side:THREE.DoubleSide,roughness:1}));if(willowTurf&&end>331)o.material=templeGroundBlend(o.material,'templeBlendUV.y/.69',side,false,side===1);o.userData.shorelineType="soil";o.receiveShadow=true;scene.add(o);
 for(const [indices,mouth] of [[stoneI,false],[gateStoneI,true]]){
  if(!indices.length)continue;
  const geo=g.clone();geo.setIndex(indices);const uv=geo.attributes.uv,p=geo.attributes.position;
  for(let j=0;j<=rows;j++){const ss=start+(end-start)*j/rows;for(let i=0;i<N;i++){const v=j*N+i;uv.setXY(v,mouth?(ss-CITY_GATE_S)*.49:ss*.46,p.getY(v)*.55+Math.max(0,ds[i])*.55);}}
  geo.computeVertexNormals();geo.computeBoundingSphere();
  const facing=new THREE.Mesh(geo,bankSeamMaterial);facing.userData.shorelineType="stone";facing.userData.gateMouthStone=mouth;facing.castShadow=false;facing.receiveShadow=true;scene.add(facing);
 }

}
for(const side of [-1,1])for(const [a,b,kind] of [[176,side===1?365:345,'willow'],[1310,1980,'flower-marsh']])for(let start=a;start<b;start+=24)naturalBankSurface(start,Math.min(b,start+24),side,kind);
// The waterfront plaza gradually narrows into the lotus approach, while
// the actual ground has a continuous smooth surface rather than separate
// flat strips whose joins show artificial hard edges.
for(const side of [-1,1]){
 const P=[],C=[],UV=[],I=[],N=154,M=60,start=785.8,end=862.2;
 // The local eased ramp preserves the old elevations at either end.
 const roundRamp=u=>{const v=clamp(u,0,1),e=.11;if(v<e)return v*v/(2*e)*(1/(1-e));if(v>1-e)return 1-(1-v)*(1-v)/(2*e)*(1/(1-e));return (v-e*.5)/(1-e);};
 for(let i=0;i<=N;i++){const ss=start+(end-start)*i/N,blend=smoothStepJS(start,start+6,ss)*(1-smoothStepJS(end-6,end,ss));
  for(let j=0;j<=M;j++){const off=.008+j/M*15.0,u=(off-1.95)/5.8,delta=(roundRamp(u)-clamp(u,0,1))*hillH(ss,side),y=landY(ss,side,off)+delta*blend+.018;
   const v=ringPoint(loc(ss,side*(half(ss)+off),y));P.push(...v.toArray());UV.push(ss*.56,off*.56);
   const grass=new THREE.Color('#c4cba9').lerp(new THREE.Color('#a5a78c'),.42+.25*Math.sin(ss*.22+off*.8)+.17*Math.cos(ss*.17-off*1.15));
   if(off<.62)grass.lerp(new THREE.Color('#a3987e'),(1-off/.62)*.66);C.push(grass.r,grass.g,grass.b);
   if(i<N&&j<M){const a=i*(M+1)+j,b=a+M+1;I.push(a,b,a+1,b,b+1,a+1);}
  }
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));geo.setIndex(I);geo.computeVertexNormals();// This dedicated approach mesh replaces the original terrain strips
 // from 785.8 to 862.2. It must receive the lotus meadow shader itself,
 // using its authored .56 UV distance scale and original shadow setting.
 const ground=new THREE.Mesh(geo,mapleTurfMaterial(willowTurfMat,'mapleTurfBaseUV.y/.56',true));ground.receiveShadow=true;ground.userData.shorelineType='soil';ground.userData.lotusApproachTurf12562=true;scene.add(ground);
}
// A short tapering retaining wall transforms the built quay into the
// green willow bank. Its stone courses follow the same terrain profile,
// rather than ending abruptly at the natural-reach visibility threshold.
function willowQuayTransition(start,end,side){
 const P=[],UV=[],I=[],N=Math.ceil((end-start)/.23),rows=5;
 const top=ss=>Math.max(-.06,naturalBankY(ss,side,0)-.015);
 const coordinate=(ss,y,depth=0)=>{const f=willowReach(ss),edge=naturalBankY(ss,side,0),toe=.14+2.31*f,d=-toe*clamp((edge-y)/(edge+.76),0,1)-depth;return [center(ss)+side*(half(ss)+d),y,-ss];};
 for(let i=0;i<=N;i++){const ss=start+(end-start)*i/N,h=top(ss);for(let j=0;j<rows;j++){const y=-.33+(h+.33)*j/(rows-1),v=coordinate(ss,y,.009);P.push(...v);UV.push(ss*.46,y*.55);if(i<N&&j<rows-1){const a=i*rows+j,b=a+rows;I.push(a,a+1,b,b,a+1,b+1);}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();
 const mat0=aged(m.mortar.clone(),4);mat0.side=THREE.DoubleSide;const shell=new THREE.Mesh(g,mat0);shell.receiveShadow=true;shell.userData.shorelineType='stone';bendStatic(shell);scene.add(shell);
 const builder=masonryBuilder(Math.floor(start*3729+side*385));const r=builder.rr;
 for(let y=-.29,course=0;y<2.6;course++){const h=r(.20,.37),yy=y+h;for(let x=start+(course%2?-.23:0);x<end;){const w=r(.31,.77),lo=Math.max(start,x)+.014,hi=Math.min(end,x+w)-.014;if(hi-lo>.10&&Math.max(top(lo),top(hi))>y+.07){builder.block(lo,y,hi,yy,coordinate,r(.035,.091),(q,v)=>Math.min(v,top(q)));}x+=w;}y=yy;}
 if(builder.count){const o=new THREE.Mesh(builder.finish(),m.rubble);o.receiveShadow=true;o.userData.shorelineType='stone';bendStatic(o);scene.add(o);architectureStats.stoneBlocks+=builder.count;}
 // Scattered smaller bank stones bridge the last low course and earth.
 const saved=seed,rockGeo=new THREE.DodecahedronGeometry(1,1),rockMat=m.rock;
 for(let j=0;j<15;j++){const ss=start+Math.abs(end-start)*rr(.10,.96),f=willowReach(ss);if(f<.28||f>.92)continue;const off=rr(.03,.65),r0=.10+.26*rnd(),rock=new THREE.Mesh(rockGeo,rockMat);rock.position.copy(ringPoint(loc(ss,side*(half(ss)+off),naturalBankY(ss,side,off)-r0*.17)));rock.rotation.set(rr(-.65,.65),rr(0,TAU),rr(-.45,.45));rock.scale.set(r0*rr(.8,1.5),r0*.51,r0*rr(.75,1.45));rock.receiveShadow=true;scene.add(rock);}
 seed=saved;
}
for(const side of [-1,1]){willowQuayTransition(178.1,195.8,side);willowQuayTransition(326.2,342.8,side);}

// Broad land beyond the authored riverbanks. Continuous ring coordinates
// retain the field textures even at wide fullscreen aspect ratios.
const riceFieldMap=(()=>{
 const cv=document.createElement('canvas');cv.width=cv.height=512;const c=cv.getContext('2d');let n=91203;const rand=()=>{n=(1664525*n+1013904223)>>>0;return n/4294967296;};
 c.fillStyle='#a39a62';c.fillRect(0,0,512,512);
 const rows=16,step=512/rows;
 for(let row=-1;row<=rows;row++){const yy=row*step,shade=['#cbb670','#d7bc73','#bca65e','#e0c688'][((row%4)+4)%4];
  c.strokeStyle='#887b44';c.lineWidth=9;c.beginPath();for(let x=0;x<=512;x+=8){const y=yy+3*Math.sin(x*Math.PI/128)+1.6*Math.cos(x*Math.PI/64);if(x===0)c.moveTo(x,y+6);else c.lineTo(x,y+6);}c.stroke();
  c.strokeStyle=shade;c.lineWidth=19;c.beginPath();for(let x=0;x<=512;x+=8){const y=yy-4+3*Math.sin(x*Math.PI/128)+1.6*Math.cos(x*Math.PI/64);if(x===0)c.moveTo(x,y);else c.lineTo(x,y);}c.stroke();
  for(let i=0;i<165;i++){const x=512*rand(),z=yy+3*Math.sin(x*Math.PI/128)+1.6*Math.cos(x*Math.PI/64)+(rand()-.5)*18,h=7+rand()*16;c.strokeStyle=['#eed690','#e5c777','#a89959','#c9b66c','#f4dea0'][Math.floor(rand()*5)];c.lineWidth=1.4+rand()*2.2;c.beginPath();c.moveTo(x,z);c.quadraticCurveTo(x+rand()*7,z-h*.66,x+(rand()-.5)*10,z-h);c.stroke();}
 }
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=4;return tex;
})();
const distantFieldMat=new THREE.MeshStandardMaterial({map:groundPattern,side:THREE.DoubleSide,roughness:1});
distantFieldMat.onBeforeCompile=sh=>{
 sh.uniforms.riceFieldTex={value:riceFieldMap};sh.uniforms.meadowFieldTex={value:marshGroundMap};sh.uniforms.flowerFieldTex={value:flowerTurfMap};sh.uniforms.fieldClock=windClock;
 sh.fragmentShader=windFieldGLSL+meadowWindGLSL+fieldDetailGLSL+'uniform sampler2D riceFieldTex,meadowFieldTex,flowerFieldTex;uniform float fieldClock;\n'+sh.fragmentShader;
 sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 float route=vMapUv.x/.43,dist=vMapUv.y/.43;
 float gold=smoothstep(327.,352.,route)*(1.-smoothstep(448.,480.,route))*smoothstep(13.,25.,dist);
 float maple=smoothstep(1100.,1135.,route)*(1.-smoothstep(1280.,1325.,route))*smoothstep(20.,31.,dist);
 float flower=smoothstep(1305.,1340.,route)*(1.-smoothstep(1525.,1575.,route))*smoothstep(12.,24.,dist);
 float marsh=smoothstep(1520.,1575.,route)*(1.-smoothstep(1950.,1972.,route));
 vec2 p=vec2(route,dist);
 float medium=smoothstep(16.,62.,length(vViewPosition));
 if(gold>.001||maple>.001){
  vec3 rice=texture2D(riceFieldTex,vMapUv*vec2(.62,.46)).rgb;
  rice=mix(rice,texture2D(riceFieldTex,inkFieldUv(vMapUv)*vec2(.63,.89)).rgb,medium*.81);
  float rowA=abs(fract((route+dist*.13+1.05*sin(dist*.12))/24.)-.5),rowB=abs(fract((dist-route*.045+.8*sin(route*.071))/15.)-.5);
  float paths=smoothstep(.427,.49,max(rowA,rowB));
  float parcel=.5+.5*sin(floor((route+dist*.13)/24.)*2.31+floor((dist-route*.045)/15.)*4.71);
  float rowRelief=.5+.5*sin(dist*2.65+route*.38+.8*sin(route*.24));
  rice*=mix(.74,1.22,parcel)*mix(.84,1.10,rowRelief);
  rice=mix(rice,vec3(.18,.165,.067),paths*.77);
  diffuseColor.rgb=mix(diffuseColor.rgb*.82,rice,gold);
  diffuseColor.rgb=mix(diffuseColor.rgb,rice*vec3(.88,.62,.44),maple*.52);
 }
 if(flower>.001){vec3 hydro=texture2D(flowerFieldTex,vMapUv*vec2(.83,1.26)).rgb;
  hydro=mix(hydro,texture2D(flowerFieldTex,inkFieldUv(vMapUv)).rgb,medium*.85)*mix(.80,1.14,inkFieldClumps(p));
  diffuseColor.rgb=mix(diffuseColor.rgb,hydro*.94,flower);}
 if(marsh>.001){vec3 cover=texture2D(meadowFieldTex,vMapUv).rgb;
  cover=mix(cover,texture2D(meadowFieldTex,inkFieldUv(vMapUv)).rgb,medium*.85);
  float gust=inkMeadowGust(vec2(dist,-route),fieldClock);cover=inkSilverRelief(cover,p,gust);
  diffuseColor.rgb=mix(diffuseColor.rgb,cover,marsh);}
 // Unplanted hills also retain broad mottled turf variation under fog.
 float plain=(1.-max(max(gold,marsh),max(maple,flower)))*smoothstep(11.,29.,dist);
 diffuseColor.rgb*=mix(1.,mix(.82,1.16,inkFieldClumps(p)),plain);
 `);
};distantFieldMat.customProgramCacheKey=()=> 'regional-field-continuum125';
// Keep exactly the original near-bank color, UV and material shader;
// the backing terrain receives no artificial terrain shadow or water bounce.
// The broad wetland exposes the perimeter of the distant ground carpet.
 // Fade ONLY its farthest surface into the painted horizon; keep all
 // riverbanks, buildings, and near terrain opaque with their original fog.
 const marshFarGroundFade={value:0};
 function fadeMarshFarGround12542(mt,key){
  const prior=mt.onBeforeCompile;mt.alphaHash=true;
  mt.onBeforeCompile=sh=>{prior.call(mt,sh);sh.uniforms.marshFarGroundFade=marshFarGroundFade;
   sh.fragmentShader='uniform float marshFarGroundFade;\n'+sh.fragmentShader;
   sh.fragmentShader=sh.fragmentShader.replace('#include <alphahash_fragment>','diffuseColor.a*=1.-marshFarGroundFade*smoothstep(78.,140.,length(vViewPosition));\n#include <alphahash_fragment>');
  };
  mt.customProgramCacheKey=()=>key;return mt;
 }
 const farDistantFieldMat=distantFieldMat.clone();farDistantFieldMat.onBeforeCompile=distantFieldMat.onBeforeCompile;
 fadeMarshFarGround12542(farDistantFieldMat,'regional-field-far-horizon12542');
 const nearDistantFieldMat=distantFieldMat.clone();
nearDistantFieldMat.onBeforeCompile=distantFieldMat.onBeforeCompile;
nearDistantFieldMat.customProgramCacheKey=()=> 'regional-field-continuum125-near';
nearDistantFieldMat.userData.noTerrainBounce=true;
const stairCheekMaterial=aged(m.stone.clone(),4);stairCheekMaterial.side=THREE.DoubleSide;
// Close the exposed side of each built quay stair recess, without
// filling its central opening or changing the original step geometry.
for(let k=0;k<SECTORS;k++)for(const q of stairSites){
 const at=k*SECTOR+q.s;if(naturalReach(at)>=.04||(mapleStairSite12519(at)?mapleRecessRemoved12519(q,k):isOpenPark(at,5,q.side)))continue;
 for(const sign of [-1,1]){
  const P=[],UV=[],I=[],N=12,ss=at+sign*1.57;
  for(let i=0;i<=N;i++){
   const off=-.035+(q.run+.18)*i/N,top=landY(ss,q.side,Math.max(0,off))+.015;
   const low=-.42;
   for(const y of [low,top]){const p=ringPoint(loc(ss,q.side*(half(ss)+off),y));P.push(...p.toArray());UV.push(off*.64,y*.64);}
   if(i<N){const a=i*2;I.push(a,a+2,a+1,a+2,a+3,a+1);}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();
  const cheek=new THREE.Mesh(g,stairCheekMaterial);cheek.receiveShadow=true;cheek.castShadow=false;scene.add(cheek);wideSectorMeshes.push({o:cheek,at});
 }
}
// Small terrain meshes allow actual camera and mirror frustum rejection.
for(const side of [-1,1])for(let from=0;from<ROUTE_LENGTH;from+=40)for(const ds of [[.02,.65,1.35,2.3,3.15,4.4,5.6,7.75,10,15,24],[24,32,44,65],[65,85,108,140],[140,180,220,260]]){
 const P=[],UV=[],I=[],N=ds.length,R=40;
 for(let j=0;j<=R;j++){const ss=from+j,blend=shorelineNaturalReach(ss);for(let i=0;i<N;i++){
  const d=ds[i],y=(blend>.01?naturalBankY(ss,side,d):landY(ss,side,d))-.18+.195*smoothStepJS(12,16,d),pt=ringPoint(loc(ss,side*(half(ss)+d),y));
  P.push(...pt.toArray());UV.push(ss*.43,d*.43);if(j<R&&i<N-1){
   const a=j*N+i,b=a+N,at=ss+.5,base=mod(at,SECTOR);
   const built=naturalReach(at)<.04&&!isOpenPark(at,5,side)&&!(at>785.8&&at<862.2);
   // Original foreground strips have genuine stair recesses. A coarse
   // landY-only backing quad used to bridge the recess and appear as an
   // olive, visibly untextured shelf over the first/last stone steps.
   const stairOverlap=ds[0]<1&&ds[i+1]<=3.15&&stairSites.some(q=>q.side===side&&Math.abs(q.s-base)<2.65&&d<q.run+.35&&(
    mapleStairSite12519(Math.floor(at/SECTOR)*SECTOR+q.s)?
    shorelineNaturalReach(at)<.04&&!mapleRecessRemoved12519(q,Math.floor(at/SECTOR)):
    built));
   const rightTempleJoin=side===1&&at>=320&&at<365&&d>=3.15&&ds[i+1]<=15;
   // The original fine surface covers the curved approach all the way to
   // the existing Peach join. Coarse backing faces crossing a carved
   // hollow otherwise bridge the cut and protrude through the trail.
   const sideArchTrailBacking=at>=435&&at<460&&d>=.65&&ds[i+1]<=7.75;
   if(!stairOverlap&&!rightTempleJoin&&!sideArchTrailBacking)I.push(a,b,a+1,b,b+1,a+1);
  }
 }}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();const nearBank=ds[0]<1;let surfaceMat=nearBank?nearDistantFieldMat:ds[0]>=24?farDistantFieldMat:distantFieldMat;if(nearBank&&from<465&&from+40>331)surfaceMat=templeGroundBlend(surfaceMat,'templeBlendUV.y/.43',side);const mapleEntrance=from<1320&&from+40>792&&ds[0]<68;
 if(mapleEntrance)surfaceMat=mapleTurfMaterial(surfaceMat,'mapleTurfBaseUV.y/.43',!nearBank);
 const o=new THREE.Mesh(g,surfaceMat);o.userData.dockAccessGround=nearBank;o.receiveShadow=!nearBank||mapleEntrance;o.castShadow=false;scene.add(o);
}
// Two lightweight distant vegetation ribbons, physically positioned in
// world space, like ink landscape scrolls behind the detailed riverbank.
const distantSilhouette=(palette,reed=false)=>{
 const cv=document.createElement('canvas');cv.width=1024;cv.height=128;const ctx=cv.getContext('2d');let st=reed?365929:778127;
 const rnd=()=>{st=(1664525*st+1013904223)>>>0;return st/4294967296;};
 for(let k=0;k<(reed?2000:255);k++){const x=rnd()*1024,cl=.5+.5*Math.sin(x*.038),h=reed?12+rnd()*46:25+rnd()*60*cl,w=reed?.6+rnd()*1.6:4+rnd()*14;
  for(const dx of [-1024,0,1024]){ctx.fillStyle=palette[k%palette.length];ctx.strokeStyle=palette[k%palette.length];ctx.globalAlpha=.62+rnd()*.33;
   if(reed){ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x+dx,128);ctx.quadraticCurveTo(x+dx+3,128-h*.75,x+dx+6,128-h);ctx.stroke();ctx.beginPath();ctx.ellipse(x+dx+6,128-h,w*1.5,7+rnd()*5,.35,0,TAU);ctx.fill();}
   else{ctx.beginPath();ctx.moveTo(x+dx,128);ctx.lineTo(x+dx-w*.28,128-h*.60);ctx.lineTo(x+dx+w*.12,128-h*.64);ctx.closePath();ctx.fill();ctx.beginPath();ctx.ellipse(x+dx,128-h*.66,w,h*.34,.16*Math.sin(k),0,TAU);ctx.fill();}
  }
 }
 ctx.globalAlpha=1;
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=THREE.RepeatWrapping;tex.anisotropy=4;return tex;
};
const distantGinkgo=distantSilhouette(['#a4a27b','#b5a577','#b9ad81','#9e9e7d']),distantSilk=distantSilhouette(['#e3e3d1','#d6d8c4','#c8cdb4','#e7e6d7'],true);
for(const side of [-1,1])for(const [a,b,tex,height] of [[342,458,distantGinkgo,4.8],[1582,1938,distantSilk,1.75]])for(const layer of [0,1]){
 const distance=layer?136:81,mt=new THREE.MeshBasicMaterial({color:layer?'#d2d6ce':'#e0dfd4',map:tex,transparent:true,opacity:layer?.56:.72,depthWrite:false,side:THREE.DoubleSide,fog:true,alphaTest:.025});
 for(let from=a;from<b;from+=40){const to=Math.min(from+40,b),P=[],UV=[],I=[],N=Math.ceil((to-from)/2);
  for(let j=0;j<=N;j++){const ss=from+(to-from)*j/N,d=distance+4*Math.sin(ss*.037+side+layer*.3),base=landY(ss,side,d)-.20,fade=smoothStepJS(a,a+15,ss)*(1-smoothStepJS(b-15,b,ss));for(const dy of [0,height*fade]){const pt=ringPoint(loc(ss,side*(half(ss)+d),base+dy));P.push(...pt.toArray());UV.push(ss*.047,dy>0?1:0);}if(j<N){const k=j*2;I.push(k,k+2,k+1,k+1,k+2,k+3);}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));geo.setIndex(I);geo.computeVertexNormals();geo.computeBoundingSphere();const o=new THREE.Mesh(geo,mt);scene.add(o);
 }
}
// Peach blossoms use a separate authentic five-petalled silhouette. Several
// shades of pale pink spread over twigs, rather than recolored autumn leaves.
function peachTexture(){
 const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');let seed=472098;const r=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};const palette=['#fce7ec','#f9d9e3','#f4c6d7','#ffeef1','#edb3ca','#fadcdf'];
 const clusters=Array.from({length:17},()=>({x:72+r()*368,y:72+r()*368,rx:28+r()*68,ry:24+r()*64}));
 for(let i=0;i<570;i++){const q=clusters[i%clusters.length],a=r()*TAU,f=Math.sqrt(r()),x=q.x+Math.cos(a)*q.rx*f,y=q.y+Math.sin(a)*q.ry*f,sz=4.8+r()*6.4,rot=r()*TAU;
  ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(sz,sz);
  // Broad five rounded petals and a very small rose center.
  const tone=palette[Math.floor(r()*palette.length)];for(let j=0;j<5;j++){ctx.save();ctx.rotate(j*TAU/5);const petal=ctx.createLinearGradient(0,0,0,-1.12);petal.addColorStop(0,'#bd7793');petal.addColorStop(.38,tone);petal.addColorStop(1,tone);ctx.fillStyle=petal;ctx.beginPath();ctx.moveTo(0,.02);ctx.bezierCurveTo(-.65,-.22,-.65,-.90,-.23,-1.02);ctx.bezierCurveTo(.23,-1.13,.65,-.71,.45,-.32);ctx.quadraticCurveTo(.22,-.10,0,.02);ctx.fill();ctx.restore();}
  ctx.fillStyle='#cb779e';ctx.beginPath();ctx.arc(0,0,.16,0,TAU);ctx.fill();ctx.strokeStyle='rgba(177,88,122,.55)';ctx.lineWidth=.035;for(let j=0;j<5;j++){let a=j*TAU/5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*.36,Math.sin(a)*.36);ctx.stroke();}ctx.restore();
 }
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
foliageM[2].map=peachTexture();foliageM[2].color.set('#fff5f7');foliageM[2].emissive.set('#f3b8cb');foliageM[2].emissiveIntensity=.035;foliageM[2].needsUpdate=true;
// Low, spreading, multi-forked orchard peach. Flower clusters grow along
// intermediate twigs and terminals; silhouette is not a handful of crowns
// sitting atop tall bare branches.
const peachPlane=new THREE.PlaneGeometry(1,1,2,2);
const peachVariants=['#fff2f6','#fff5f7','#fce6ed'].map((c,i)=>{const m=foliageM[2].clone();m.color.set(c);m.vertexColors=true;m.emissiveIntensity=.035;treeWind(m,'peach-shaded9914-'+i,.015);return m;});
const peachShadowDepth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:foliageM[2].map,alphaTest:.32,side:THREE.DoubleSide});treeWind(peachShadowDepth,'peach-shadow-depth9914',.015);
// Peach bark uses its own grey-brown fissured colour and height maps,
// unwrapped along each real curve in metres rather than a plank pattern.
loadStage='建立河岸與樹林';refreshStartup();await startupFrame();
const [peachBarkColor,peachBarkHeight]=await Promise.all([loader.loadAsync('./art/peach-bark-color.png'),loader.loadAsync('./art/peach-bark-bump.png')]);
peachBarkColor.colorSpace=THREE.SRGBColorSpace;
for(const tex of [peachBarkColor,peachBarkHeight]){tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());}
const [peachGrayColor,peachGrayHeight]=await Promise.all([loader.loadAsync('./art/peach-bark-gray995.png'),loader.loadAsync('./art/peach-bark-gray-bump995.png')]);peachGrayColor.colorSpace=THREE.SRGBColorSpace;
for(const tex of [peachGrayColor,peachGrayHeight]){tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());}
const peachBark=mat('#e5e1df',peachGrayColor,{bumpMap:peachGrayHeight,bumpScale:.075,roughness:.98});
const peachRootBark=peachWithLitter(peachBark.clone(),true);
// Individually shaped petals are fitted to the actual raised bark geometry;
// they are not another ground-aligned sheet or a distant ground texture.
const peachRootPetalsMat=new THREE.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:.97,metalness:0,side:THREE.DoubleSide,emissive:'#d491ab',emissiveIntensity:.040,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
peachRootPetalsMat.userData.noTerrainBounce=true;
function scatterPeachRootPetals(p,rootMesh,flare=false){
 const geo=rootMesh.geometry;geo.computeBoundingBox();const bb=geo.boundingBox;
 const maxY=flare?Math.min(.30,bb.max.y):bb.max.y;
 // Deterministic per-root random stream; no change to tree shapes or later
 // scenery RNG. The mesh is still unparented, so ray coordinates are local.
 let seed=(Math.imul(Math.round(-p.position.z*100),73856093)^Math.imul(Math.round(p.position.x*100),19349663)^Math.imul(Math.round(bb.min.x*1000),83492791)^Math.round(bb.min.z*1000))>>>0;
 const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const ray=new THREE.Raycaster(),origin=new THREE.Vector3(),down=new THREE.Vector3(0,-1,0);
 // Actual hit on the upward-facing tube. Do not scatter on the submerged/
 // buried tips, vertical trunk, ground, or beyond the root silhouette.
 function hit(x,z){
  origin.set(x,bb.max.y+.1,z);ray.set(origin,down);
  const a=ray.intersectObject(rootMesh,false)[0];
  if(!a||a.point.y<.055||a.point.y>maxY+.001||a.face.normal.y<.34)return null;
  return a.point;
 }
 const P=[],C=[],I=[],placed=[],colors=['#f7ccd9','#ebadc6','#efb9d2','#fbe1e7','#e1a1c0','#dfa8bf'].map(c=>new THREE.Color(c));
 // A few centimetres long on the clearly visible raised shoulders, with a
 // notch at the tip and fine width variation. Project every vertex onto
 // the curved bark itself, rather than merely positioning a flat plane.
 const shape=[[0,-.82],[-.55,-.30],[-.72,.39],[-.31,.82],[0,.61],[.30,.88],[.65,.39],[.48,-.25]];
 // Some roots are entirely bare; others catch one tiny patch off-centre.
 // Small irregular groupings, never an evenly spaced line along each root.
 const chance=r(),max=flare?3:chance<.09?0:chance<.29?4+Math.floor(r()*4):10+Math.floor(r()*9);
 if(!max)return;
 const anchors=[],num=max>10&&r()<.67?2:1;
 for(let j=0;j<100&&anchors.length<num;j++){
  const x=bb.min.x+(bb.max.x-bb.min.x)*r(),z=bb.min.z+(bb.max.z-bb.min.z)*r();
  if(hit(x,z)&&!anchors.some(a=>Math.hypot(x-a.x,z-a.z)<.08))anchors.push({x,z,rx:.040+.066*r(),rz:.028+.064*r(),yaw:r()*TAU});
 }
 if(!anchors.length)return;
 for(let attempt=0;attempt<270&&placed.length<max;attempt++){
  const q=anchors[Math.floor(r()*anchors.length)],a0=r()*TAU,d=Math.sqrt(r()),dx=Math.cos(a0)*d*q.rx,dz=Math.sin(a0)*d*q.rz;
  const x=q.x+dx*Math.cos(q.yaw)-dz*Math.sin(q.yaw),z=q.z+dx*Math.sin(q.yaw)+dz*Math.cos(q.yaw),base=hit(x,z);
  if(!base||placed.some(q=>Math.hypot(x-q[0],z-q[1])<.009))continue;
  const a=r()*TAU,cs=Math.cos(a),sn=Math.sin(a),length=.011+.009*r(),width=length*(.62+.28*r());
  const verts=[];
  for(const [u,v] of shape){const dx=u*width*cs-v*length*sn,dz=u*width*sn+v*length*cs,q=hit(x+dx,z+dz);if(!q||Math.abs(q.y-base.y)>.069){verts.length=0;break;}verts.push(q);}
  if(verts.length!==shape.length)continue;
  const index=P.length/3,c=colors[Math.floor(r()*colors.length)];
  // Small vertical offset clears the bark, survives the exact same later
  // tree scaling/ring bending, and does not make a floating petal card.
  P.push(base.x,base.y+.0045,base.z);C.push(c.r,c.g,c.b);
  for(const v of verts){P.push(v.x,v.y+.004,v.z);C.push(c.r,c.g,c.b);}
  for(let j=0;j<shape.length;j++)I.push(index,index+1+j,index+1+(j+1)%shape.length);
  placed.push([x,z]);
 }
 if(!I.length)return;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();
 const o=new THREE.Mesh(g,peachRootPetalsMat);o.castShadow=false;o.receiveShadow=true;p.add(o);
}
// Fallen petals caught in the sheltered crevices beside the raised roots.
// Use actual root contact tests and the true authored terrain surface, not
// a ring around the trunk; leave the approved larger orchard ground intact.
function scatterPeachCreasePetals(p,ss,side){
 const roots=p.children.filter(o=>o.isMesh&&o.material===peachRootBark);
 if(!roots.length)return;
 const ray=new THREE.Raycaster(),origin=new THREE.Vector3(),down=new THREE.Vector3(0,-1,0),shape=[[0,-.82],[-.55,-.30],[-.72,.39],[-.31,.82],[0,.61],[.30,.88],[.65,.39],[.48,-.25]];
 let seed=(Math.imul(Math.round(ss*100),92837111)^Math.imul(side,689287499))>>>0;
 const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const P=[],C=[],I=[],placed=[],colors=['#edb7cd','#eed1dc','#f4c1d5','#e9acc4','#f4dce3','#d49bb4'].map(c=>new THREE.Color(c));
 const ground=(x,z)=>{const at=ss-z,d=side*(p.position.x+x-center(at))-half(at),inner=side<0?2.0:2.2;const onPath=at>=(side<0?465:467)&&at<=603&&d>=inner&&d<=inner+1.65;return (landY(at,side,d)-p.position.y+(onPath?.055:0)+.008)/p.scale.y;};
 for(const src of roots){
  // Clone only the mesh wrapper. The original local tube vertices are
  // shared, before the later grove bake, so ray checks use exact bark.
  const mesh=new THREE.Mesh(src.geometry,peachRootBark);src.geometry.computeBoundingBox();const bb=src.geometry.boundingBox;
  function above(x,z){
   origin.set(x,bb.max.y+.10,z);ray.set(origin,down);
   const h=ray.intersectObject(mesh,false)[0];return h&&h.point.y>ground(x,z)+.012?h.point:null;
  }
  const ax=bb.min.x-.12,bx=bb.max.x+.12,az=bb.min.z-.12,bz=bb.max.z+.12;
  const nearRoot=(x,z)=>[[.082,0],[-.082,0],[0,.082],[0,-.082],[.068,.068],[-.068,.068],[.068,-.068],[-.068,-.068]].some(([dx,dz])=>above(x+dx,z+dz));
  const anchors=[],num=r()<.59?2:1;
  for(let a=0;a<90&&anchors.length<num;a++){
   const x=ax+(bx-ax)*r(),z=az+(bz-az)*r();
   if(!above(x,z)&&nearRoot(x,z)&&!anchors.some(q=>Math.hypot(x-q.x,z-q.z)<.10))anchors.push({x,z,rx:.045+.078*r(),rz:.036+.078*r(),yaw:r()*TAU});
  }
  if(!anchors.length||r()<.07)continue;
  const max=9+Math.floor(r()*13);
  let made=0;for(let a=0;a<230&&made<max;a++){
   const q=anchors[Math.floor(r()*anchors.length)],ph=r()*TAU,d=Math.sqrt(r()),dx=Math.cos(ph)*d*q.rx,dz=Math.sin(ph)*d*q.rz;
   const x=q.x+dx*Math.cos(q.yaw)-dz*Math.sin(q.yaw),z=q.z+dx*Math.sin(q.yaw)+dz*Math.cos(q.yaw);
   if(above(x,z)||placed.some(q=>Math.hypot(x-q[0],z-q[1])<.010))continue;
   // A petal close to the root's visible footprint, just beyond its
   // edge, sits in the sheltered low space where petals collect.
   if(!nearRoot(x,z))continue;
   const a0=r()*TAU,cs=Math.cos(a0),sn=Math.sin(a0),length=.011+.009*r(),width=length*(.64+.22*r());
   const verts=shape.map(([u,v])=>{const xx=x+u*width*cs-v*length*sn,zz=z+u*width*sn+v*length*cs;return [xx,ground(xx,zz)+.008/p.scale.y,zz];});
   if(verts.some(([xx,y,zz])=>above(xx,zz)))continue;
   const index=P.length/3,c=colors[Math.floor(r()*colors.length)];
   P.push(x,ground(x,z)+.009/p.scale.y,z);C.push(c.r,c.g,c.b);
   for(const v of verts){P.push(...v);C.push(c.r,c.g,c.b);}
   for(let j=0;j<shape.length;j++)I.push(index,index+1+j,index+1+(j+1)%shape.length);
   placed.push([x,z]);made++;
  }
 }
 if(!I.length)return;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();
 const o=new THREE.Mesh(g,peachRootPetalsMat);o.castShadow=false;o.receiveShadow=true;p.add(o);
}
function peachTapered(p,material,pts,r0,r1){
 const curve=typeof pts?.getPoint==="function"?pts:new THREE.CatmullRomCurve3(pts),radial=r0>.18?11:r0>.065?7:5,segments=r0>.18?28:typeof pts?.getPoint==="function"?16:Math.max(5,(pts.length-1)*4);
 const geo=new THREE.TubeGeometry(curve,segments,1,radial,false),a=geo.attributes.position,uv=geo.attributes.uv,length=curve.getLength();
 for(let i=0;i<a.count;i++){const k=Math.floor(i/(radial+1)),q=(i%(radial+1))/radial,t=k/segments,c=curve.getPointAt(t);
  const shape=1+.048*Math.sin(q*TAU*3+t*8.7)+.035*Math.cos(q*TAU*5-t*4.3);
  const radius=(r1+(r0-r1)*Math.pow(1-t,.87))*shape;
  const v=v3(a.getX(i),a.getY(i),a.getZ(i)).sub(c).multiplyScalar(radius).add(c);a.setXYZ(i,v.x,v.y,v.z);
  uv.setXY(i,t*length/1.75,q*Math.max(.26,TAU*r0/1.3));
 }
 geo.computeVertexNormals();const rootMesh=new THREE.Mesh(geo,material);
 if(material===peachRootBark)scatterPeachRootPetals(p,rootMesh);
 p.add(rootMesh);
}
function peachTree(ss,side,off,sc,far=false,landmark=false){
 const form=treeHabit(ss,side,off);if(landmark){form.age='ancient';form.form=side>0?6:1;form.width=1.32;form.height=1.12;form.direction=side>0?PI+.34:.21;}const habit=form.form,shape=TREE_FORMS[habit],p=new THREE.Group();p.position.copy(loc(ss,side*(half(ss)+off),landY(ss,side,off)+.03));const mature=off<3.0,h=(mature?rr(2.10,2.46):rr(1.45,2.33))*sc,lean=Math.cos(form.direction)*rr(.20,.65)*sc;const flowerMat=peachVariants[habit%3];
 const oldBark=peachBark,thick=(mature?.175+habit*.012:.105)*sc*(landmark?.83:1);
 const trunk=[v3(0,0,0),v3(lean*.38,h*.20,.20*Math.sin(ss)),v3(lean*.64-.23*Math.cos(ss*.18)*sc,h*.46,-.31*sc),v3(lean*.82,h*.72,.22*sc),v3(lean,h,.07)];const trunkCurve=new THREE.CatmullRomCurve3(trunk);peachTapered(p,oldBark,trunk,thick,.035*sc);
 if(mature)for(let j=0;j<5;j++){const a=j*2.399963+ss*.31,r=thick*rr(1.6,2.8);peachTapered(p,peachRootBark,[v3(Math.cos(a)*thick*.65,.24,Math.sin(a)*thick*.65),v3(Math.cos(a)*r*.65,.09,Math.sin(a)*r*.65),v3(Math.cos(a)*r,-.05,Math.sin(a)*r)],thick*.29,.014);}
 const e={id:emitters.length,s:ss,x:side*(half(ss)+off),y:p.position.y+h,kind:2,period:ROUTE_LENGTH,side,canopy:[],perches:[]};emitters.push(e);
 if(mature)for(let j=0;j<(habit===1?3:2);j++){const a=ss*.67+j*2.71,root=trunkAtHeight(trunkCurve,h*rr(.18,.39)),rad=sc*rr(1.10,1.65),mid=root.clone().add(v3(Math.cos(a)*rad*.52,h*.25,Math.sin(a)*rad*.52)),tip=root.clone().add(v3(Math.cos(a)*rad,h*.42,Math.sin(a)*rad));peachTapered(p,oldBark,[root,root.clone().lerp(mid,.46).add(v3(.10*Math.cos(a),.15*sc,.10*Math.sin(a))),mid,mid.clone().lerp(tip,.60).add(v3(0,.13*sc,0)),tip],thick*.40,.019);
  for(let f=0;f<3;f++){const b=a+rr(-1,1),end=mid.clone().lerp(tip,.34+.25*f).add(v3(Math.cos(b)*sc*.7,sc*.5,Math.sin(b)*sc*.7));peachTapered(p,oldBark,[mid,tip,end],.042*sc,.007);for(let k=0;k<3;k++)mesh(peachPlane,flowerMat,p,end.x,end.y+.10,end.z,sc*rr(.66,.96),sc*.76,1,rr(-.5,.5),b+k*PI*.51,rr(-.5,.5));e.canopy.push(canopyPoint(p,ss,end,side));}}
 const branches=far?3+habit%3:shape.branches;for(let j=0;j<branches;j++){const a=form.direction+j*2.39996+rr(-.42,.42),spread=(mature?rr(1.80,2.85):rr(1.25,2.55))*sc*shape.width*form.width*branchSpread(form,a,j,ss,side),waterward=mature&&form.age!=="young"&&-side*Math.cos(a)>.25,root=trunkAtHeight(trunkCurve,h*(waterward?rr(.73,.94):rr(.24,.95))),end=root.clone().add(v3(Math.cos(a)*spread,rr(.55,1.78)*sc*shape.height,Math.sin(a)*spread));if(mature&&-side*Math.cos(a)>.25){
  const at=ss-end.z,offset0=p.position.x+end.x-center(at),forward=Math.max(0,-side*Math.cos(a));
  // Mature boughs reach substantially into the river, asymmetrically
  // following the wandering sky aperture. Young trees retain short limbs.
  const extra=form.age==='young'?0:.72+1.05*treeNoise(ss,side,j+991);
  const inset=Math.min(half(at)*1.12,canopyDepth(at,side,half(at),form,j+61)+extra),limit=half(at)-inset;
  let desired=side*offset0+(limit-side*offset0)*Math.pow(forward,.82)*(form.age==='young'?.13:1.0);
  if(form.age!=='young'&&forward>.54&&j%3!==1)desired=Math.min(desired,limit+.24+.36*treeNoise(ss,side,j+996));
  const local=Math.max(limit,desired);end.x+=side*(local-side*offset0);
  if(side*(p.position.x+end.x-center(ss-end.z))<half(ss-end.z)-.2)end.y=Math.max(end.y,5.65+.85*treeNoise(ss,side,j+80)-p.position.y);
 }
  const bend=root.clone().lerp(end,.43).add(v3(.08*Math.sin(j),.24*sc,.11*Math.cos(j)));const main=new THREE.CatmullRomCurve3([root,bend,end]);peachTapered(p,oldBark,main,.074*sc,.009*sc);e.perches.push(canopyPoint(p,ss,main.getPoint(.63),side));
  for(let f=0;f<(far?3:5);f++){
   const u=.26+f*(far?.24:.16)+rr(-.025,.025),base=main.getPoint(u),angle=a+(f%2?1:-1)*rr(.58,1.48),rad=rr(.57,1.05)*sc,tip=base.clone().add(v3(Math.cos(angle)*rad,rr(.18,.57)*sc,Math.sin(angle)*rad));const fork=new THREE.CatmullRomCurve3([base,base.clone().lerp(tip,.57).add(v3(0,.14*sc,0)),tip]);peachTapered(p,oldBark,fork,.025*sc,.003*sc);
   for(let k=0;k<(far?3:4);k++){const z=.25+k*(far?.33:.24),t=fork.getPoint(z),size=rr(far?1.1:.70,far?1.65:1.15)*sc;for(let m0=0;m0<2;m0++)mesh(peachPlane,flowerMat,p,t.x,t.y+.035,t.z,size,size*.92,1,.50*Math.sin(j+f+k),angle+m0*PI*.48+.26*Math.sin(k),.48*Math.cos(f+k));e.canopy.push(canopyPoint(p,ss,t,side));}
  }
 }
 for(let k=0;k<(far?3:5);k++){const a=k*2.39996+ss*.19,r=sc*rr(.28,.75),q=trunk[3].clone().add(v3(Math.cos(a)*r,sc*rr(.30,.95),Math.sin(a)*r));peachTapered(p,oldBark,[trunk[2],trunk[3],q],.034*sc,.004);for(let i=0;i<2;i++)mesh(peachPlane,flowerMat,p,q.x,q.y,q.z,sc*rr(.62,.95),sc*rr(.64,1.03),1,rr(-.5,.5),a+i*PI*.50,rr(-.5,.5));e.canopy.push(canopyPoint(p,ss,q,side));}
 if(mature){p.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(p),height=bounds.max.y-p.position.y,target=landmark?10.6+.65*treeNoise(ss,side,14):form.age==="young"?5.4+1.6*treeNoise(ss,side,14):form.age==="ancient"?9.3+.7*treeNoise(ss,side,14):8.0+1.3*treeNoise(ss,side,14);p.scale.y=target/Math.max(.1,height);e.y=p.position.y+(e.y-p.position.y)*p.scale.y;for(const c of [...(e.canopy||[]),...(e.perches||[])])c.y=p.position.y+(c.y-p.position.y)*p.scale.y;}
 // Use the real projected foliage-card footprint, including asymmetrical
 // waterward limbs and landmark trees, independently of the trunk radius.
 p.traverse(o=>{if(!o.isMesh||!peachVariants.includes(o.material))return;
  const branchS=ss-o.position.z,radial=p.position.x+o.position.x;
  stampPeachFootprint(branchS,radial,.58+.55*Math.max(o.scale.x,o.scale.y));
 });
 if(off<9.)stampPeachRootDrift(ss,p.position.x,sc,side);
 if(mature)scatterPeachCreasePetals(p,ss,side);
 return p;
}

function plantGrove(start,end,kind){
 const group=new THREE.Group(),buckets=new Map(),willowCells=new Map(),landmarks=[{ss:530,side:1,off:1.62},{ss:567,side:-1,off:1.85}];
 for(const side of [-1,1])for(const row of (kind===1?[0]:[0,1,2,3,4]))for(let i=0,ss=start+(side>0?4:0)+row*3.3;ss<end;ss+=(kind===1?5.8+8.5*treeNoise(i,side,row+100):row>1?4.7+6.7*treeNoise(i,side,row+110):3.6+6.3*treeNoise(i,side,row+120)),i++){
  if(kind===2&&row===0&&landmarks.some(q=>q.side===side&&Math.abs(q.ss-ss)<4.3))continue;
  if(docks.some(d=>d.side===side&&Math.abs(d.s-ss)<5)||bridgeSites.some(b=>Math.abs(b-ss)<5)||kind===1&&((side===-1&&Math.abs(ss-209.5)<7.5)||(side===-1&&Math.abs(ss-198.5)<5)||(side===1&&Math.abs(ss-192)<6)))continue;
  const off=kind===1?1.65+2.4*treeNoise(i,side,140):([1.25,6.85,11.4,17.0,22.8][row])+(row>1?2.40:1.65)*treeNoise(i,side,row+145);
  // A handful of individually varied descendants of the photographed
  // old willow replace ordinary specimens in the green-willow reach.
  if(kind===1&&i%7===2){const variant=1+(Math.floor(i/7)*2+(side>0?1:0))%4,old=mirroredReferenceWillow(ss,off,side,variant,naturalBankY(ss,side,off));wideSectorMeshes.push({o:old.p,at:ss});architectureStats.referenceWillowVariants=(architectureStats.referenceWillowVariants||0)+1;continue;}
  const src=kind===1?willow(ss,side,off,true,naturalBankY(ss,side,off)):peachTree(ss,side,off,(row===0?2.02:row>1?1.05:1.10)+.35*treeNoise(i,side,row+150),row>1);
  if(kind===1){const delta=naturalBankY(ss,side,off)-src.position.y;src.position.y+=delta;const e=emitters[emitters.length-1];e.y+=delta;for(const q of [...(e.canopy||[]),...(e.perches||[])])q.y+=delta;}
  bake(src);
 }
 if(kind===2){for(const q of landmarks){const p=peachTree(q.ss,q.side,q.off,2.68,false,true);bake(p);architectureStats.peachLandmarks=(architectureStats.peachLandmarks||0)+1;}}
 function bake(src){src.updateMatrixWorld(true);const willowCell=Math.floor(-src.position.z/20),local=kind===1?(willowCells.get(willowCell)||new Map()):buckets;if(kind===1)willowCells.set(willowCell,local);
  const occupancy=new Map(),cell=1.05,key=(x,y,z)=>Math.floor(x/cell)+':'+Math.floor(y/cell)+':'+Math.floor(z/cell),
   sunLocal=SUN_DIR.clone().applyAxisAngle(v3(0,1,0),-yawFor(-src.position.z));
  if(kind===2)src.traverse(o=>{if(o.isMesh&&peachVariants.includes(o.material)){const k=key(o.position.x,o.position.y,o.position.z);occupancy.set(k,(occupancy.get(k)||0)+1);}});
  src.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.index&&!o.geometry.attributes.willowAnchor?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(g.attributes.willowAnchor)g.attributes.willowAnchor.applyMatrix4(o.matrixWorld);
   if(kind===2&&peachVariants.includes(o.material)){
    let covered=0;for(let step=1;step<=4;step++){const q=o.position.clone().addScaledVector(sunLocal,step*.85);covered+=(occupancy.get(key(q.x,q.y,q.z))||0)/(1+step*.18);}
    const ao=clamp(1-covered*.046,.50,1),radial=Math.hypot(o.position.x,o.position.z),interior=.80+.20*smoothStepJS(.45,3.7,radial),a=g.attributes.position,colors=new Float32Array(a.count*3);
    for(let j=0;j<a.count;j++){const localY=(a.getY(j)-src.position.y)/Math.max(1,src.scale.y),variation=.90+.10*Math.sin(a.getX(j)*1.43+a.getZ(j)*.71+localY*.92),shade=clamp(ao*interior*variation,.43,1);colors[j*3]=shade;colors[j*3+1]=shade*.97;colors[j*3+2]=shade*.99;}
    g.setAttribute('color',new THREE.BufferAttribute(colors,3));
   }
   if(o.material.userData?.windTree&&!g.attributes.windWeight){const a=g.attributes.position,w=new Float32Array(a.count);for(let k=0;k<a.count;k++)w[k]=Math.pow(Math.min(1,Math.max(0,a.getY(k)-src.position.y)/5.2),1.65);g.setAttribute('windWeight',new THREE.BufferAttribute(w,1));}
   if(!local.has(o.material))local.set(o.material,[]);local.get(o.material).push(g);
  });
 }
 for(const materialBuckets of kind===1?willowCells.values():[buckets])for(const [material,arr] of materialBuckets){const g=mergeGeometries(arr,false);if(g){const mesh=new THREE.Mesh(g,material);mesh.castShadow=material!==peachRootPetalsMat;mesh.receiveShadow=true;if(kind===2&&peachVariants.includes(material))mesh.customDepthMaterial=peachShadowDepth;group.add(mesh);}arr.forEach(g=>g.dispose());}
 bendStatic(group);scene.add(group);return group;
}
const magnoliaGrove=(()=>{
 const group=new THREE.Group(),buckets=new Map();
 const blooms=[0,1,2].map(makeMagnoliaBloom),bloomMat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.79,emissive:'#d191ab',emissiveIntensity:.075});
 const barkMat=mat('#bcb4a6',peachBarkColor,{bumpMap:peachBarkHeight,bumpScale:.060,roughness:1});treeWind(barkMat,'magnolia-bark998',0);treeWind(bloomMat,'magnolia-bloom998',.002);
 let trees=0,flowers=0,descending=0,twigs=0,leaves=0;const sizes=[],forms=new Set(),sites=[{ss:1285.4,side:1,off:4.3,form:6,age:1.58,landmark:true}];
 for(const side of [-1,1])for(let i=0,ss=1290+(side>0?4.4:0);ss<1338;ss+=7.3+3.4*treeNoise(i,side,815),i++){
  if(docks.some(d=>d.side===side&&Math.abs(d.s-ss)<5)||bridgeSites.some(b=>Math.abs(b-ss)<8)||side<0&&Math.abs(ss-1283)<9)continue;
  const off=3.95+1.50*treeNoise(i,side,816),form=(i*3+(side<0?0:2))%7,age=i%5===3?.80:i%5===1?1.18:.95+.18*treeNoise(i,side,817);
  if(side===1&&Math.abs(ss-1285.4)<11.8)continue;
  sites.push({ss,side,off,form,age,landmark:false});
 }
 for(const {ss,side,off,form,age,landmark} of sites){
  const {p:src,perches,ends}=makeMagnoliaTree({seed:Math.floor(ss*8737+side*991),form,age,side,barkMat,bloomMat,blooms});
  src.position.copy(loc(ss,side*(half(ss)+off),naturalBankY(ss,side,off)+.02));
  // Magnolia tepals release from real flower-bearing shoot tips, not
  // from the trunk. The separate species survives the water landing.
  const canopy=ends.map(q=>canopyPoint(src,ss,q,side));
  emitters.push({id:emitters.length,s:ss,x:side*(half(ss)+off),y:src.position.y+src.userData.height,kind:5,period:ROUTE_LENGTH,side,canopy,perches:perches.map(q=>canopyPoint(src,ss,q,side))});
  if(landmark)group.userData.landmark={at:ss,side,height:src.userData.height,span:src.userData.span,releasePoints:canopy.length,aboveWater:canopy.filter(q=>q.waterward).length};
  src.updateMatrixWorld(true);src.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);const a=g.attributes.position,w=new Float32Array(a.count);for(let k=0;k<a.count;k++)w[k]=Math.pow(Math.min(1,Math.max(0,a.getY(k)-src.position.y)/src.userData.height),1.65);g.setAttribute('windWeight',new THREE.BufferAttribute(w,1));if(!buckets.has(o.material))buckets.set(o.material,[]);buckets.get(o.material).push(g);if(o.material===barkMat)o.geometry.dispose();});
  trees++;flowers+=src.userData.flowers;descending+=src.userData.descending;twigs+=src.userData.twigCount;leaves+=src.userData.leafCount;sizes.push(src.userData.height);forms.add(form);
 }
 for(const [material,arr] of buckets){const g=mergeGeometries(arr,false);if(g){const o=new THREE.Mesh(g,material);o.castShadow=true;o.receiveShadow=true;group.add(o);}arr.forEach(g=>g.dispose());}
 blooms.forEach(g=>g.dispose());bendStatic(group);scene.add(group);group.userData={...group.userData,trees,flowers,descending,twigs,leaves,forms:forms.size,minHeight:Math.min(...sizes),maxHeight:Math.max(...sizes)};return group;
})();
function lotusWoodland(){
 const group=new THREE.Group(),buckets=new Map(),evergreen=foliageM[3].clone();
 treeWind(evergreen,'emerald-lakeshore-crown76',.021);
 const original=evergreen.onBeforeCompile;evergreen.onBeforeCompile=sh=>{original.call(evergreen,sh);sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n float v=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));diffuseColor.rgb=mix(vec3(.058,.145,.036),vec3(.29,.48,.16),smoothstep(.06,.70,v));');};
 evergreen.customProgramCacheKey=()=> 'emerald-lakeshore-crown76';
 for(const side of [-1,1])for(let j=0;j<24;j++){const ss=789+j*12.75+3.1*Math.sin(j*2.0+side),off=(ss<845?5.9:6.2)+3.0*Math.sin(j*2.35+side)**2;
  if(ss>1030||side>0&&Math.abs(ss-LOTUS_PAGODA_S)<14||Math.abs(ss-LOTUS_BRIDGE_S)<6||docks.some(d=>d.side===side&&Math.abs(d.s-ss)<4))continue;
  const flowerCrown=ss<965||j%3!==0,lotusFlowerForm=flowerCrown&&regionAt(ss)===5;
  const src=tree(ss,side,off,false,1.72+.36*Math.sin(j*1.7)**2,3,true,lotusFlowerForm);
  src.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(src),target=(9.5+3.7*(.5+.5*Math.sin(j*1.91+side)))*(lotusFlowerForm?.87+.07*treeNoise(ss,side,918):1),height=bounds.max.y-src.position.y;src.scale.y=target/Math.max(.1,height);
  const e=emitters[emitters.length-1];e.lotusFlowerLitter12559=flowerCrown;e.y=src.position.y+(e.y-src.position.y)*src.scale.y;for(const c of [...e.canopy,...(e.perches||[])])c.y=src.position.y+(c.y-src.position.y)*src.scale.y;
  src.traverse(o=>{if(o.isMesh&&o.material===foliageM[3])o.material=flowerCrown?chinaberryMat:evergreen;});src.updateMatrixWorld(true);
  bake(src);
 }
 // Only two willow silhouettes soften the transition from the lotus basin
 // into the autumn maple reach. They are offset longitudinally.
 for(const [ss,side,off] of [[1047,1,2.60],[1069,-1,2.88]]){const src=willow(ss,side,off,true);src.updateMatrixWorld(true);bake(src);}
 // Gradual autumn cue, with the established mature red-and-gold maple asset.
 for(const [ss,side,off,j] of [[1085,1,4.6,2],[1098,-1,4.3,4]]){const src=redMapleTree(ss,side,off,j);src.updateMatrixWorld(true);bake(src);}
 function bake(src){src.traverse(o=>{if(!o.isMesh)return;let g=o.geometry.index&&!o.geometry.attributes.willowAnchor?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(g.attributes.willowAnchor)g.attributes.willowAnchor.applyMatrix4(o.matrixWorld);if(o.material.userData?.windTree&&!g.attributes.windWeight){const a=g.attributes.position,w=new Float32Array(a.count);for(let k=0;k<a.count;k++)w[k]=Math.pow(Math.min(1,Math.max(0,a.getY(k)-src.position.y)/5.2),1.65);g.setAttribute('windWeight',new THREE.BufferAttribute(w,1));}if(!buckets.has(o.material))buckets.set(o.material,[]);buckets.get(o.material).push(g);});
 }
 for(const [material,arr] of buckets){const g=mergeGeometries(arr,false);if(g){const o=new THREE.Mesh(g,material);o.castShadow=true;o.receiveShadow=true;group.add(o);}arr.forEach(g=>g.dispose());}bendStatic(group);scene.add(group);return group;
}
const lotusWoodlandTrees=lotusWoodland();
bakeMapleDapple12520();bakeMapleFall12522();bakeLotusBlossom12559();
// Distant landscape ONLY: low shrub islands backed by occasional leafless
// trees. Quiet silhouettes follow the gentle field slope; real foreground
// woodland, pagoda and willow silhouettes remain untouched.
const lotusFarTreeTex=(()=>{
 const cv=document.createElement('canvas');cv.width=2560;cv.height=512;const c=cv.getContext('2d');let st=938711;
 const rnd=()=>{st=(Math.imul(1664525,st)+1013904223)>>>0;return st/4294967296;};
 // Recolor the existing broadleaf bitmap to distant camphor green,
 // preserving the fine photographic variation and transparent silhouette.
 const leaf=document.createElement('canvas');leaf.width=leaf.height=512;const lc=leaf.getContext('2d');
 lc.drawImage(foliageM[3].map.image,0,0,512,512);
 const pix=lc.getImageData(0,0,512,512);
 for(let i=0;i<pix.data.length;i+=4){
  const a=pix.data[i+3];if(!a)continue;
  const y=(pix.data[i]*.2126+pix.data[i+1]*.7152+pix.data[i+2]*.0722)/255;
  pix.data[i]=35+82*y;pix.data[i+1]=56+103*y;pix.data[i+2]=39+75*y;
 }
 lc.putImageData(pix,0,0);const source=leaf;
 function foliage(x,y,w,h,n){
  for(let j=0;j<n;j++){const ww=w*(.63+rnd()*.48),hh=h*(.65+rnd()*.46);c.save();c.translate(x+(rnd()-.5)*w*.32,y+(rnd()-.5)*h*.35);c.rotate((rnd()-.5)*.54);c.globalAlpha=.93+rnd()*.07;c.drawImage(source,-ww/2,-hh/2,ww,hh);c.restore();}
 }
 function branch(x,y,angle,len,w,depth){
  const nx=x+Math.cos(angle)*len,ny=y+Math.sin(angle)*len,bend=(rnd()-.5)*.30*len;
  c.lineCap='round';c.strokeStyle=depth>=3?'#514c44':depth===2?'#645c50':'#6f695b';c.lineWidth=Math.max(1.25,w);
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+nx)/2+bend,(y+ny)/2,nx,ny);c.stroke();
  if(depth<=0||len<7)return;
  const turn=.18+rnd()*.5;
  branch(nx,ny,angle+(rnd()-.5)*.55,len*(.57+rnd()*.21),w*.62,depth-1);
  branch(nx,ny,angle+turn*(rnd()<.5?-1:1),len*(.48+rnd()*.28),w*.46,depth-1);
  if(depth>=2&&rnd()<.69)branch((nx+x)/2+bend*.50,(ny+y)/2,angle+(rnd()<.5?-1:1)*(.55+rnd()*.75),len*(.31+rnd()*.20),w*.38,depth-1);
 }
 for(let form=0;form<5;form++){
  c.save();c.translate(form*512,0);c.beginPath();c.rect(4,0,504,512);c.clip();
  if(form<2){
   // Broad compact leaf masses grow up from the ground, not on tree trunks.
   for(let j=0;j<12;j++){
    const x=96+j*28+(rnd()-.5)*24,y=435-62*Math.sin(j/11*PI)-(rnd()*.86+.14)*75,w=72+rnd()*48,h=132+rnd()*100;
    foliage(x,y,w,h,5);
   }
   for(let j=0;j<6;j++)foliage(98+j*62,467+rnd()*21,106,100,3);
   c.globalCompositeOperation='source-atop';c.globalAlpha=.24;c.fillStyle=form?'#536b4b':'#334f40';c.fillRect(0,0,512,512);c.globalAlpha=1;c.globalCompositeOperation='source-over';
  }else if(form<4){
   // Uneven branching silhouette. A thick lower trunk divides into a
   // handful of tapering crooked winter limbs and sparse terminal twigs.
   c.translate(256,0);c.scale(.84,1);c.translate(-256,0);const x=248+30*(form-2.5);
   branch(x,510,-PI/2+(form===2?.16:-.12),151,20,4);
   branch(x+3,427,-PI/2-(.48+rnd()*.30),128,11,3);
   branch(x+13,381,-PI/2+(.63+rnd()*.30),112,10,3);
   branch(x-10,459,-PI/2+(.70+rnd()*.20),85,7,2);
  }else{
   // Evergreen backdrop for the single blank bend entering Ginkgo Temple.
   c.strokeStyle='#534d40';c.lineWidth=17;c.beginPath();c.moveTo(252,510);c.quadraticCurveTo(230,370,261,286);c.stroke();
   for(let j=0;j<9;j++){const a=j/8*PI,x=105+j*38,y=336-122*Math.sin(a),w=94+rnd()*42,h=99+rnd()*85;foliage(x,y,w,h,6);}
   c.globalCompositeOperation='source-atop';c.globalAlpha=.19;c.fillStyle='#3b573a';c.fillRect(0,0,512,512);c.globalAlpha=1;c.globalCompositeOperation='source-over';
  }
  c.restore();
 }
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return tex;
})();
const lotusFarTreeMat=new THREE.MeshBasicMaterial({map:lotusFarTreeTex,color:'#a4b0a3',side:THREE.DoubleSide,alphaTest:.22,fog:true});
const lotusFarTreeCards=new THREE.Group(),farGinkgoCards=new THREE.Group();
const farTreeStats={shrubs:0,leafless:0,ginkgoBackdrop:0};
function lowWoodlandCards(group,sites){
 const P=[],UV=[],I=[];
 for(const {ss,side,d,h,w,variant,flip} of sites){
  const base=ringPoint(loc(ss,side*(half(ss)+d),landY(ss,side,d)-.10));
  for(const angle of [yawFor(ss)+.43,yawFor(ss)+.43+PI/2]){
   const x=Math.cos(angle)*w/2,z=Math.sin(angle)*w/2,k=P.length/3;
   P.push(base.x-x,base.y,base.z-z,base.x+x,base.y,base.z+z,base.x-x,base.y+h,base.z-z,base.x+x,base.y+h,base.z+z);
   const u0=(variant*512+4)/2560,u1=((variant+1)*512-4)/2560;
   UV.push(flip?u1:u0,0,flip?u0:u1,0,flip?u1:u0,1,flip?u0:u1,1);I.push(k,k+1,k+2,k+1,k+3,k+2);
  }
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeBoundingSphere();
 const o=new THREE.Mesh(g,lotusFarTreeMat);o.castShadow=false;o.receiveShadow=false;group.add(o);
}
// Generated photo-style texture atlas: three delicate leafless-tree
// grove cutouts above three separately rendered low shrub cutouts.
// Do not use the coarse procedural bare tree shapes for the lotus reach.
const lotusWoodlandTex=await loader.loadAsync('./art/trees/lotus-woodland-12518.webp');
lotusWoodlandTex.colorSpace=THREE.SRGBColorSpace;lotusWoodlandTex.anisotropy=4;lotusWoodlandTex.wrapS=lotusWoodlandTex.wrapT=THREE.ClampToEdgeWrapping;
const lotusShrubMat=new THREE.MeshBasicMaterial({map:lotusWoodlandTex,color:'#ffffff',side:THREE.DoubleSide,alphaTest:.20,fog:true});
const lotusWinterMat=new THREE.MeshBasicMaterial({map:lotusWoodlandTex,color:'#ffffff',side:THREE.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,alphaTest:.035,fog:true});
function woodlandFog(shader){
 shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',THREE.ShaderChunk.fog_fragment.replace('fogColor, fogFactor','fogColor, fogFactor * .86'));
}
lotusShrubMat.onBeforeCompile=woodlandFog;lotusShrubMat.customProgramCacheKey=()=> 'lotus-photo-shrubs12518';
lotusWinterMat.onBeforeCompile=sh=>{
 // Fine twig gaps are transparent. The source's pale cutout fringe is
 // optically keyed at render time, not rendered as a translucent cloth.
 woodlandFog(sh);
 sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  vec3 twigSample=texture2D(map,vMapUv).rgb;
  float twigInk=1.-smoothstep(.075,.235,dot(twigSample,vec3(.2126,.7152,.0722)));
  diffuseColor.a*=twigInk;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.071,.076,.065),.56);
 `);
};
lotusWinterMat.customProgramCacheKey=()=> 'lotus-photo-winter12518';
// Photo atlas pixel extents (x is a third; y is the observed art bounds),
// keeping each sprite's complete shape rather than a whole rectangle.
function lotusWoodlandRibbon(sites,trees){
 const P=[],UV=[],I=[],rows=6,mat0=trees?lotusWinterMat:lotusShrubMat;
 for(const q of sites){
  const {ss,side,d,h,w,variant,flip}=q;
  const base=ringPoint(loc(ss,side*(half(ss)+d),landY(ss,side,d)));
  // An oblique low landscape ribbon, oriented towards the approach shot.
  // It is anchored in world space, NOT a camera-following texture.
  const viewS=q.view??ss-72;
  const eye=ringPoint(loc(viewS,0,3.85)),forward=base.clone().sub(eye);forward.y=0;forward.normalize();
  const axis=v3(-forward.z,0,forward.x),uMin=(variant*1774/3+2)/1774,uMax=((variant+1)*1774/3-2)/1774;
  const vBottom=1-(trees?473:837)/887,vTop=1-(trees?72:574)/887;
  for(let k=0;k<=rows;k++){
   const f=k/rows,run=ss+(f-.5)*w;
   // A scalloped bank-following hedge is rooted along the actual outer
   // ground line; its photo cards overlap longitudinally instead of leaving
   // the enormous spaces that a few view-oriented individual boards did.
   // Other cards (pagoda accents and winter crowns) retain the proven
   // oblique geometry so that a turn never presents a blank edge-on plane.
   const beltOff=q.belt?lotusShrubBeltDistance(run,side)+(d-lotusShrubBeltDistance(ss,side)):0;
   const pt=q.belt?ringPoint(loc(run,side*(half(run)+beltOff),0)):base.clone().addScaledVector(axis,(f-.5)*w),logical=logicalPoint(pt,ss),at=-logical.z;
   const off=Math.abs(logical.x-center(at))-half(at),sg=Math.sign(logical.x-center(at));
   const y=landY(at,sg,Math.max(0,off))-.12;
   const fade=q.belt?(.38+.62*smoothStepJS(807,834,at)*(1-smoothStepJS(1100,1124,at))):1;
   const top=h*fade*(q.belt?1+.065*Math.sin(at*.135+side*2.4):1);
   P.push(pt.x,y,pt.z,pt.x,y+top,pt.z);
   const u=flip?uMax+(uMin-uMax)*f:uMin+(uMax-uMin)*f;UV.push(u,vBottom,u,vTop);
   if(k<rows){const a=P.length/3-2;I.push(a,a+2,a+1,a+1,a+2,a+3);}
  }
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeBoundingSphere();
 const o=new THREE.Mesh(g,mat0);o.castShadow=false;o.receiveShadow=false;lotusFarTreeCards.add(o);
}
const lotusShrubSites=[],lotusWinterSites=[];
function shrub(ss,side,d,h,w,variant,view,belt=false){lotusShrubSites.push({ss,side,d,h,w,variant,flip:variant===1,view,belt});}
function winter(ss,side,d,h,w,variant,view){
 // Preserve a lower apparent crown than the mature 9.5–13.2m bank trees,
 // even on the rising terrain. Most winter cards are now nearly double
 // their former 4.5–6m height and 8–12m width.
 const maxHeight=12.05-Math.max(0,landY(ss,side,d)-landY(ss,side,7.5));
 lotusWinterSites.push({ss,side,d,h:Math.min(h,maxHeight),w,variant,flip:variant===0,view});
}
function lotusOuterBeltDistance(ss,side){
 // Quietly meander behind the actual foreground trees (5.9–9.2m).
 // Step back farther at the pagoda so its stone base and foot approach
 // are entirely untouched, then continue the belt into the outgoing curve.
 const pagoda=side>0?Math.exp(-Math.pow((ss-925)/27,2))*5.5:0;
 return 19.2+2.8*Math.sin(ss*.071+side*1.9)+1.15*Math.sin(ss*.133+side*.7)+pagoda;
}
// The right-hand entrance backs away behind the market's outer road and
// third-row houses rather than showing an exposed near-facing texture edge.
// Its first shrubs are much smaller, then ease into the existing lake belt.
function lotusEntranceShrubWeight(ss,side){
 return side>0?1-smoothStepJS(835,887,ss):0;
}
function lotusShrubBeltDistance(ss,side){
 const old=lotusOuterBeltDistance(ss,side),f=lotusEntranceShrubWeight(ss,side);
 return old+Math.max(18,37-old)*f;
}
// Preserve the original photo shrubs immediately behind the pagoda,
// including the view-oriented accents that work when approaching it.
shrub(932,1,24,2.6,9.6,0,805);
shrub(936,1,18.8,2.9,9.2,1,805);
shrub(947,1,13.8,2.5,9.3,2,805);
// Taller bare crowns behind their low green foreground masses; no new
// trees enter the tower footprint, approach, or water.
winter(922,1,31,9.8,20.2,1,807);
winter(934,1,33,11.0,22.7,2,805);
winter(941,1,31,11.5,23.2,0,805);
winter(952,1,29,10.7,21.7,1,805);
winter(966,1,27,9.3,18.9,2,827);
// Just three additional taller distant groves form an asymmetrical rounded
// silhouette behind the tower and the existing lower trees. The middle
// canopy is around twice the former height, and each shoulder tapers down.
// They are intentionally beyond the foreground tree height cap: their
// greater physical distance preserves the foreground perspective, and
// their bases lie farther inland than the existing lower cards.
for(const [ss,d,h,w,variant] of [[932,43,14.6,23,1],[948,44.5,20.8,28,2],[966,40.2,15.4,22.5,0]]){
 lotusWinterSites.push({ss,side:1,d,h,w,variant,flip:variant===0,view:805,highGrove:true});
}

// A connected green outline around both outer banks. Each successive
// 12–15m texture span overlaps the next by more than 3m. Segments vary
// physical height, depth, photographic variant and mirroring so it is
// not a uniformly clipped wall. The far ends gradually soften.
for(const side of [-1,1]){
 for(let i=0,ss=813;ss<=1119;i++,ss+=9.0){
  // Offset every overlapping panel slightly; never leave coplanar alpha-tested surfaces.
  const retreat=lotusEntranceShrubWeight(ss,side);
  const d=lotusShrubBeltDistance(ss,side)+(i%2?.42:-.31)+.18*treeNoise(i,side,849);
  const h=(2.45+1.15*treeNoise(i,side,819)+.45*Math.sin(ss*.082+side))*(1-.43*retreat);
  const w=(12.8+2.9*treeNoise(i,side,820))*(1-.16*retreat);
  shrub(ss,side,d,h,w,Math.floor(treeNoise(i,side,840)*3),undefined,true);
 }
 // A few oblique grove projections retain the dense photo silhouette
 // during the long view down the lake; only farther than existing trees.
 const accents=side>0?[854,879,899,981,1024,1062,1102]:[847,876,907,937,968,999,1034,1071,1107];
 for(let i=0;i<accents.length;i++){
  const ss=accents[i],retreat=lotusEntranceShrubWeight(ss,side),d=lotusShrubBeltDistance(ss,side)+1.2;
  shrub(ss,side,d,(2.6+.95*treeNoise(i,side,832))*(1-.43*retreat),(8.5+2.7*treeNoise(i,side,833))*(1-.16*retreat),(i+1)%3);
 }
 // A sparse, irregular second line of bare grove cutouts behind green
 // shrubs. A few extra grove silhouettes add depth, with larger individual
 // crowns but no unbroken tall forest and no near-water additions.
 const locations=side>0?[844,875,899,988,1024,1060,1091,1112]:[837,864,892,919,949,980,1012,1047,1081,1111];
 for(let i=0;i<locations.length;i++){
  const ss=locations[i],d=lotusOuterBeltDistance(ss,side)+7+4*treeNoise(i,side,841);
  winter(ss,side,d,8.8+2.1*treeNoise(i,side,824),16.5+5.5*treeNoise(i,side,825),i%3);
 }
}
lotusWoodlandRibbon(lotusShrubSites,false);lotusWoodlandRibbon(lotusWinterSites,true);
farTreeStats.shrubs=lotusShrubSites.length;farTreeStats.leafless=lotusWinterSites.length;farTreeStats.photoAtlas=true;farTreeStats.behindPagoda=11;farTreeStats.highGrove=lotusWinterSites.filter(q=>q.highGrove).length;farTreeStats.entranceShrubsRetreated=true;
farTreeStats.continuousOuterBelt={start:813,end:1119,banks:2,segments:lotusShrubSites.filter(q=>q.belt).length};
scene.add(lotusFarTreeCards);
// Keep the distinctive foreground ginkgo trees and trees along Willow Bank;
// fill only the pale distant gap on the approach into the temple reach.
lowWoodlandCards(farGinkgoCards,[
 {ss:336,side:1,d:43,h:4.5,w:6.1,variant:4,flip:0},
 {ss:351,side:1,d:48,h:4.1,w:5.5,variant:4,flip:1},
 {ss:367,side:1,d:51,h:4.8,w:6.5,variant:4,flip:0},
 {ss:347,side:-1,d:49,h:4.2,w:5.9,variant:4,flip:1},
 {ss:366,side:-1,d:55,h:4.6,w:6.3,variant:4,flip:0}
]);farTreeStats.ginkgoBackdrop=5;
scene.add(farGinkgoCards);
architectureStats.farBackdrop=farTreeStats;

const greenWillows=plantGrove(198,335,1),peachGrove=plantGrove(465,605,2);
peachCanopyMap.needsUpdate=true;
const greenWillowLandmark=mirroredReferenceWillow(209.5,2.5,-1,5,naturalBankY(209.5,-1,2.5));wideSectorMeshes.push({o:greenWillowLandmark.p,at:209.5});
architectureStats.bigWillowLandmark={at:209.5,bank:'left',height:14,leaves:greenWillowLandmark.leafBlades};
// The two overlapping willow canopies are anchored in different banks and
// staggered by six and a half metres. Their long, passable leaf curtains
// form a naturally irregular gateway after the new stone arch.
const willowGatewayTrees=[
 mirroredReferenceWillow(192,1.60,1,6,naturalBankY(192,1,1.60)),
 mirroredReferenceWillow(198.5,1.90,-1,7,naturalBankY(198.5,-1,1.90))
];
for(const tr of willowGatewayTrees)wideSectorMeshes.push({o:tr.p,at:tr.s});
architectureStats.willowGateway={bridge:184,trees:willowGatewayTrees.map((q,i)=>({at:q.s,bank:i===0?'right':'left',leaves:q.leafBlades})),stagger:6.5};

const naturalFishermen=[];
const fisherCapeGeo=makeStrawCape(),fisherCapeMat=new THREE.MeshStandardMaterial({color:'#cdb995',vertexColors:true,side:THREE.DoubleSide,roughness:1});
const npcRainCapeGeos=[fisherCapeGeo.shell,fisherCapeGeo.fibers].map(g=>{const q=g.clone(),a=q.attributes.position;for(let i=0;i<a.count;i++)a.setXYZ(i,a.getX(i)*.85,1.462+(a.getY(i)-1.462)*.62,a.getZ(i)*.86);a.needsUpdate=true;q.computeVertexNormals();return q;});
function addNpcRainCape(rig,index){if(!rig?.bones?.Chest||index%3===1)return null;const mantle=new THREE.Group();mantle.userData.npcRainCape=true;for(const g of npcRainCapeGeos){const o=new THREE.Mesh(g,fisherCapeMat);o.castShadow=true;o.receiveShadow=true;mantle.add(o);}const collar=new THREE.Mesh(fisherCapeGeo.collar,m.linen);mantle.add(collar);rig.src.add(mantle);rig.src.updateMatrixWorld(true);rig.bones.Chest.attach(mantle);mantle.visible=false;return mantle;}


// Rainwear is assigned to different people, rather than every passer-by.
// Attach the straw mantle and hat to the actual chest/head skeleton.
let landCapeCount=0;
function giveLandCape(rig,ss,index){
 const cape=addNpcRainCape(rig,0);if(!cape)return;
 let hasHat=false;rig.src.traverse(o=>{if(o.userData.selfShadowHat)hasHat=true;});
 if(!hasHat&&rig.bones.Head){const hat=strawHat(rig.src,index+1);rig.src.updateMatrixWorld(true);rig.bones.Head.attach(hat);}
 rig.landRainCape={cape,ss};cape.visible=drizzleAt(ss)>.10;landCapeCount++;
}
function poseLandCape(rig){const c=rig?.landRainCape;if(c)c.cape.visible=drizzleAt(c.ss)>.10;}
for(let i=0;i<docks.length;i++)if(docks[i].s===174)giveLandCape(dockIdle[i],docks[i].s,i);
for(const [i,q] of rainyWalkers.entries())if(i%3===2&&i!==8)giveLandCape(q.rig,q.rainSite,i);
// Find open, walkable spots clear of front-row buildings, steps and docks.
const oldTownRainWalkers=[];
for(const [i,[target,side]] of [[25,1],[58,-1],[80,1],[135,-1],[157,1]].entries()){
 let site=null;
 for(const delta of [0,-2,2,-4,4,-6,6]){const ss=target+delta,off=1.10;
  if(docks.some(d=>d.side===side&&Math.abs(d.s-ss)<5)||bridgeSites.some(b=>Math.abs(b-ss)<6)||stairSites.some(q=>q.side===side&&Math.abs(q.s-ss)<2.6)||fenceSites.some(q=>q.side===side&&Math.abs(q.s-ss)<(q.length||2)*.5+1)||houseFootprints.some(q=>q.side===side&&Math.abs(routeDelta(q.s,ss))<q.w*.5+1.0&&off>q.lo-.7&&off<q.hi+.7))continue;
  site={ss,off};break;
 }
 if(!site)continue;
 const {ss,off}=site,p=districtRoot(ss,side,off,terrainY(mod(ss,SECTOR),side,off)+.06);
 resident(p,0,0,0,i%2?'man':'woman',i+2,530+i,.40,i%2===0);const q=townPeople.at(-1);
 q.rig.mode=0;q.rig.axisZ=1;q.rig.axisX=0;
 if(i%2===0)giveUmbrella(q.rig,ss,i);else giveLandCape(q.rig,ss,i);
 oldTownRainWalkers.push(q);
}

for(const [idx,[ss,side]] of [[213,-1],[236,1],[284,-1],[306,1],[326,-1]].entries()){
 const off=1.08,p=districtRoot(ss,side,off,naturalBankY(ss,side,off)+.025);p.rotation.y+=-side*PI/2+.12*Math.sin(idx*2.1);
 const sitting=idx!==1&&idx!==3;let rig=null,body;
 if(sitting){
  // Actual pre-sculpted seated male model, with raised knees and feet on
  // the grass. The rounded stone or stool physically supports the pelvis.
  body=person(p,{},true,idx,'man');body.position.set(0,.015,-.04);elderAppearance(body,true,idx);seatedIdle(body,idx*1.71);if(idx!==2){const hat=strawHat(body,idx+1);hat.position.set(0,1.215,-.20);}
  const seatGeo=new THREE.DodecahedronGeometry(1,1);mesh(seatGeo,m.rock,p,0,.20,-.19,.36,.24,.34);
  const cape=new THREE.Group();for(const g of [fisherCapeGeo.shell,fisherCapeGeo.fibers])cape.add(new THREE.Mesh(g,fisherCapeMat));cape.add(new THREE.Mesh(fisherCapeGeo.collar,m.linen));cape.position.set(0,-.33,-.17);cape.scale.setScalar(.95);body.add(cape);
 }else{
  rig=idleRig(p,'man',idx,1.59,idx*1.7,false,'default',true,false);body=rig.root;rig.span=0;rig.role='elder';elderAppearance(rig.src,false,idx);if(rig.bones?.Spine)idleTurn(rig.bones.Spine,.08,0,0);
  if(rig.src){if(idx!==3){const hat=strawHat(rig.src,idx);rig.src.updateMatrixWorld(true);if(rig.bones?.Head)rig.bones.Head.attach(hat);}const cape=new THREE.Group();for(const g of [fisherCapeGeo.shell,fisherCapeGeo.fibers])cape.add(new THREE.Mesh(g,fisherCapeMat));cape.add(new THREE.Mesh(fisherCapeGeo.collar,m.linen));rig.src.add(cape);if(rig.bones?.Chest){rig.src.updateMatrixWorld(true);rig.bones.Chest.attach(cape);}}
 }
 const grip1=sitting?v3(.12,.70,.21):v3(.10,1.04,.28),tip=sitting?v3(.46,1.62+idx*.06,3.10):v3(.37,2.24,3.05),heel=grip1.clone().add(v3(-.04,-.055,-.12)),control=grip1.clone().lerp(tip,.52).add(v3(.04,.29,.12)),curve=new THREE.CatmullRomCurve3([heel,grip1,control,tip]);tapered(p,m.warm,curve,.013,.003);
 let grip2=grip1.clone().lerp(control,.13);
 if(rig){p.updateMatrixWorld(true);poseArms(rig,[p.localToWorld(grip1.clone()),p.localToWorld(grip2.clone())],.09);if(rig.bones?.Head)idleTurn(rig.bones.Head,.14,.09*Math.sin(idx),.025);}
 // The line drops from the flexible rod tip, ending in a tiny float on the water.
 const waterY=-naturalBankY(ss,side,off)+.025,lineEnd=v3(tip.x+.035,waterY,tip.z+.23);
 tapered(p,m.rope,[tip,tip.clone().lerp(lineEnd,.55).add(v3(.05,-.015,.10)),lineEnd],.0015,.0011);
 sph(p,m.maroon,lineEnd.x,lineEnd.y,lineEnd.z,.012,.023,.012);wickerBasket(p,-.46,.02,-.15,.48);
 naturalFishermen.push({p,rig,s:ss,sitting});
}
// One quiet country lane per bank, behind the riverside willows. The road
// follows the same low terrace that supports the trees and fishermen.
const carriageRoadMat=mat('#777565',dryRock,{normalMap:dryNormal,roughnessMap:dryRough,roughness:.99,side:THREE.DoubleSide});
const slabMat=mat('#c9c7b3',dryRock,{normalMap:dryNormal,roughnessMap:dryRough,roughness:.95});
let willowSlabCount=0;
// Right Willow Lane merges into the existing temple promenade at 362m.
// Taper the actual raised stone pavement, not just the underlying soil.
function rightWillowLane12521(at){
 const shift=smoothStepJS(314,362,at),center=6.05+(8.45-6.05)*shift;
 const width=3.25-1.80*smoothStepJS(314,346,at)+1.25*smoothStepJS(346,362,at);
 return {center,width};
}
function rightWillowGround12521(at,d){
 const grid=[2.5,3.5,4.8,6,7.75,9.4,12,15,19,24],j=Math.min(grid.length-1,Math.max(1,grid.findIndex(v=>v>=d))),a=grid[j-1],b=grid[j];
 const sample=x=>naturalBankY(at,1,x)+(x>=7.75?.045:0)-.020*(1-smoothStepJS(.025,.13,shorelineNaturalReach(at)));
 if(at<345)return sample(a)+(sample(b)-sample(a))*clamp((d-a)/(b-a),0,1);
 return templeJoinedSlopeY(at,1,d);
}
function rightLanePoint12521(at,d){
 const lane=rightWillowLane12521(at),edge=clamp(Math.abs(d-lane.center)/(lane.width*.5),0,1),fade=smoothStepJS(308,328,at);
 const old=naturalBankY(at,1,d)+.064-.036*edge;
 const next=rightWillowGround12521(at,d)+.026-.007*edge;
 const join=smoothStepJS(352,362,at),height=(old+(next-old)*fade)*(1-join)+(landY(at,1,d)+.055)*join;
 return ringPoint(loc(at,half(at)+d,height));
}
function rightGinkgoLitter12522(src){
 const mt=src.clone(),prior=src.onBeforeCompile,key=src.customProgramCacheKey();
 mt.onBeforeCompile=sh=>{
  prior.call(mt,sh);sh.uniforms.rightGinkgoLeaves={value:litterTex};
  sh.vertexShader='varying vec3 rightGinkgoWorld;varying float rightGinkgoUp;\n'+sh.vertexShader;
  sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec4 glWorld=vec4(position,1.);vec3 glNormal=objectNormal;
   #ifdef USE_INSTANCING
    glWorld=instanceMatrix*glWorld;glNormal=mat3(instanceMatrix)*glNormal;
   #endif
   rightGinkgoWorld=(modelMatrix*glWorld).xyz;
   rightGinkgoUp=abs(normalize(mat3(modelMatrix)*glNormal).y);`);
  sh.fragmentShader='uniform sampler2D rightGinkgoLeaves;varying vec3 rightGinkgoWorld;varying float rightGinkgoUp;\n'+sh.fragmentShader;
  sh.fragmentShader=sh.fragmentShader.replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
   float glAt=mod(atan(-rightGinkgoWorld.z,rightGinkgoWorld.x+318.3098861838)*318.3098861838+2000.,2000.);
   float glZone=smoothstep(305.,335.,glAt)*(1.-smoothstep(351.,362.,glAt));
   if(glZone>.001){
    vec2 glP=rightGinkgoWorld.xz;
    float glPatch=.55+.25*sin(glP.x*.91-glP.y*.63)+.20*cos(glP.x*.42+glP.y*1.08);
    vec4 glLeaf=texture2D(rightGinkgoLeaves,glP*.56+vec2(.11*sin(glP.y*.59),.16*cos(glP.x*.42)));
    float glA=glLeaf.a*glZone*(.35+.65*smoothstep(.20,.78,glPatch))*smoothstep(.24,.76,rightGinkgoUp);
    diffuseColor.rgb=mix(diffuseColor.rgb,glLeaf.rgb*vec3(.88,.80,.54),glA*.94);
    roughnessFactor=mix(roughnessFactor,.99,glA);
   }`);
 };mt.customProgramCacheKey=()=>key+'_right-ginkgo-litter12522';return mt;
}
const rightWillowSlabs12522=rightGinkgoLitter12522(slabMat);
const rightLaneMaterial12521=(()=>{
 const mt=carriageRoadMat.clone(),prior=carriageRoadMat.onBeforeCompile;
 mt.onBeforeCompile=sh=>{prior.call(mt,sh);sh.uniforms.rightLaneTurf={value:willowTurfColor};
  sh.vertexShader='varying vec3 rightLaneWorld;varying vec2 rightLaneUV;\n'+sh.vertexShader;
  sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n rightLaneWorld=(modelMatrix*vec4(position,1.)).xyz;rightLaneUV=uv;');
  sh.fragmentShader='varying vec3 rightLaneWorld;varying vec2 rightLaneUV;uniform sampler2D rightLaneTurf;\n'+sh.fragmentShader;
  sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float rwRoute=mod(atan(-rightLaneWorld.z,rightLaneWorld.x+318.3098861838)*318.3098861838+2000.,2000.);
   float rwDist=rightLaneUV.x/.66;
   float rwMix=smoothstep(309.,330.,rwRoute)*(1.-smoothstep(330.,343.5,rwRoute));
   vec3 rwTurf=texture2D(rightLaneTurf,vec2(rwRoute,rwDist)*.69).rgb;
   rwTurf*=mix(vec3(.665,.75,.58),vec3(.365,.35,.265),.5+.45*sin(rwRoute*.28+rwDist*.57)*cos(rwRoute*.17-rwDist*.42));
   diffuseColor.rgb=mix(diffuseColor.rgb,rwTurf,rwMix*.93);`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <clearcoat_normal_fragment_begin>','normal=normalize(mix(normal,nonPerturbedNormal,rwMix*.91));\n#include <clearcoat_normal_fragment_begin>');
 };mt.customProgramCacheKey=()=> 'right-willow-to-temple12521';
 return rightGinkgoLitter12522(templeGroundBlend(mt,'templeBlendUV.x/.66',1));
})();
function carriageRoad(side){
 const P=[],UV=[],I=[],N=side<0?326:Math.ceil((362-183.8)/.5),W=3.25,start=183.8,end=side<0?346:362;
 for(let j=0;j<=N;j++){const ss=start+(end-start)*j/N,lane=side<0?{center:6.05,width:W}:rightWillowLane12521(ss),mid=lane.center;
  for(let k=0;k<=6;k++){const off=mid+(k/6-.5)*lane.width,y=naturalBankY(ss,side,off)+.064-.012*Math.abs(k-3),pt=side<0?ringPoint(loc(ss,side*(half(ss)+off),y)):rightLanePoint12521(ss,off);P.push(...pt.toArray());UV.push(off*.66,ss*.66);if(j<N&&k<6){const a=j*7+k,b=a+7;I.push(a,b,a+1,b,b+1,a+1);}}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,side<0?carriageRoadMat:rightLaneMaterial12521);o.receiveShadow=true;scene.add(o);
 const saved=seed,grid=[],ob=new THREE.Object3D();
 for(let row=0;row<5;row++){
  const width=W/5,mid=6.05-W/2+(row+.5)*width;
  for(let ss=start+row*.11;ss<346-.35;){const len=Math.min(rr(.56,1.12),346-ss),at=ss+len*.5,off=mid+rr(-.028,.028);grid.push({at,off,w:width-rr(.020,.036),l:len-.026});ss+=len;}
 }
 // Raised connecting footway in front of the whitewashed dwellings.
 for(let row=0;row<2;row++)for(let ss=start+row*.36;ss<346-.45;){const l=Math.min(rr(.65,1.15),346-ss),off=8.44+row*.49,at=ss+l*.5;grid.push({at,off,w:.47,l:l-.024});ss+=l;}
 for(let ss=201;ss<338;ss+=12.5+rr(-2,2)){
  if(docks.some(d=>d.side===side&&Math.abs(d.s-ss)<3))continue;
  for(let i=0;i<5;i++){const off=7.8+i*.32;grid.push({at:ss,off,w:.30,l:1.22});}
 }
 const visibleGrid=side<0?grid:grid.filter(q=>q.at<(q.off>7.75?331:336));
 const slabs=new THREE.InstancedMesh(unitBox,side<0?slabMat:rightWillowSlabs12522,visibleGrid.length),colors=['#8b8e83','#b3b1a4','#aaa99b','#999f91','#a29f91'];
 const basis=new THREE.Matrix4();
 visibleGrid.forEach((q,i)=>{
  const y=naturalBankY(q.at,side,q.off),pt=ringPoint(loc(q.at,side*(half(q.at)+q.off),y+.070));
  if(side<0||q.at<=308){ob.position.copy(pt);ob.rotation.set(0,yawFor(q.at),0);ob.scale.set(q.w,.098,q.l);}
  else{
   const lane=rightWillowLane12521(q.at),main=q.off<7.75,fade=1-smoothStepJS(main?315:312,main?336:331,q.at),d=main?lane.center+(q.off-6.05)*lane.width/3.25:q.off;
   const point=(a,x)=>main?rightLanePoint12521(a,x):ringPoint(loc(a,half(a)+x,rightWillowGround12521(a,x)+.03));
   const pos=point(q.at,d),dz=point(q.at-.15,d).sub(point(q.at+.15,d)).normalize(),wide=point(q.at,d+.15).sub(point(q.at,d-.15)).normalize();
   const up=dz.clone().cross(wide).normalize(),dx=up.clone().cross(dz).normalize();
   basis.makeBasis(dx,up,dz);ob.quaternion.setFromRotationMatrix(basis);ob.position.copy(pos).addScaledVector(up,.018+.012*fade);
   ob.scale.set(q.w*(main?lane.width/3.25:1)*(.28+.72*fade),.027+.056*fade,q.l*(.25+.75*fade));
  }
  ob.updateMatrix();slabs.setMatrixAt(i,ob.matrix);slabs.setColorAt(i,new THREE.Color(pick(colors)));
 });slabs.instanceMatrix.needsUpdate=true;slabs.instanceColor.needsUpdate=true;slabs.computeBoundingSphere();slabs.receiveShadow=true;scene.add(slabs);willowSlabCount+=visibleGrid.length;seed=saved;
}
carriageRoad(-1);carriageRoad(1);
// Continue the existing 3.25m left-bank slab lane from its exact terminal
// cross-section at metre 346; softly climb toward the upper temple terrace.
const templeOxUpperOffset=at=>6.05+(10.4+.22*Math.sin(at*.079)+.13*Math.sin(at*.193)-6.05)*smoothStepJS(346,373,at);
const templeRoadRise=at=>.064+.040*smoothStepJS(346,355,at);
const templeRoadPoint=(at,lateral=0)=>{const off=templeOxUpperOffset(at)+lateral,edge=.012*Math.abs(lateral/(3.25/6));return ringPoint(loc(at,-(half(at)+off),naturalBankY(at,-1,off)+templeRoadRise(at)-edge));};
function extendTempleCarriageRoad(){
 const start=346,end=446,N=200,W=3.25,P=[],UV=[],I=[];
 for(let j=0;j<=N;j++){const ss=start+(end-start)*j/N,mid=templeOxUpperOffset(ss);
  for(let k=0;k<=6;k++){const d=(k/6-.5)*W;P.push(...templeRoadPoint(ss,d).toArray());UV.push((mid+d)*.66,ss*.66);if(j<N&&k<6){const a=j*7+k,b=a+7;I.push(a,b,a+1,b,b+1,a+1);}}
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));geo.setIndex(I);geo.computeVertexNormals();geo.computeBoundingSphere();
 const road=new THREE.Mesh(geo,carriageRoadMat);road.receiveShadow=true;road.castShadow=false;scene.add(road);wideSectorMeshes.push({o:road,at:396});
 const saved=seed,grid=[],ob=new THREE.Object3D(),basis=new THREE.Matrix4(),colors=['#8b8e83','#b3b1a4','#aaa99b','#999f91','#a29f91'];
 for(let row=0;row<5;row++){
  const width=W/5,mid=-W/2+(row+.5)*width;
  for(let ss=start+row*.10;ss<end-.35;){const len=Math.min(rr(.56,1.12),end-ss),at=ss+len*.5;grid.push({at,d:mid+rr(-.028,.028),w:width-rr(.020,.036),l:len-.026});ss+=len;}
 }
 const slabs=new THREE.InstancedMesh(unitBox,slabMat,grid.length);
 grid.forEach((q,i)=>{
  const pos=templeRoadPoint(q.at,q.d),long=templeRoadPoint(q.at-.15,q.d).sub(templeRoadPoint(q.at+.15,q.d)),wide=templeRoadPoint(q.at,q.d-.15).sub(templeRoadPoint(q.at,q.d+.15));
  const dz=long.clone().normalize(),up=dz.clone().cross(wide).normalize(),dx=up.clone().cross(dz).normalize();
  // Follow the actual slope plane, not a series of floating horizontal slabs.
  basis.makeBasis(dx,up,dz);ob.quaternion.setFromRotationMatrix(basis);ob.position.copy(pos).addScaledVector(up,.006);
  ob.scale.set(q.w*wide.length()/.30,.098,q.l*long.length()/.30);ob.updateMatrix();slabs.setMatrixAt(i,ob.matrix);slabs.setColorAt(i,new THREE.Color(pick(colors)));
 });
 slabs.instanceMatrix.needsUpdate=true;slabs.instanceColor.needsUpdate=true;slabs.computeBoundingSphere();slabs.receiveShadow=true;scene.add(slabs);wideSectorMeshes.push({o:slabs,at:396});
 architectureStats.templeLeftRoad={start,end,width:W,slabs:grid.length,continuousFromWillow:true};seed=saved;
}
extendTempleCarriageRoad();
let mapleVergeGrassTex12522;
function templeVergeCards12521(){
 let rng=12521071;const r=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296;};
 const cv=document.createElement('canvas');cv.width=cv.height=256;const c=cv.getContext('2d');
 for(let j=0;j<48;j++){
  const baseX=107+r()*42,baseY=248-r()*9,spread=(r()-.5)*176,tipX=128+spread,tipY=14+r()*161,w=2+r()*5;
  const bendX=baseX+spread*.20,bendY=baseY-(baseY-tipY)*.61;
  c.fillStyle=['#516534','#688343','#85975c','#415b32','#798d50'][j%5];
  c.beginPath();c.moveTo(baseX-w*.5,baseY);c.quadraticCurveTo(bendX-w,bendY,tipX,tipY);c.quadraticCurveTo(bendX+w,bendY+7,baseX+w*.5,baseY);c.closePath();c.fill();
 }
 const turf=new THREE.CanvasTexture(cv);turf.colorSpace=THREE.SRGBColorSpace;turf.anisotropy=4;mapleVergeGrassTex12522=turf;
 const mats=[new THREE.MeshStandardMaterial({map:turf,side:THREE.DoubleSide,alphaTest:.30,roughness:1}),new THREE.MeshStandardMaterial({map:lotusWoodlandTex,side:THREE.DoubleSide,alphaTest:.22,roughness:1,color:'#a2b096'})];
 const limits=[];let weeds=0,shrubs=0;
 for(let from=347;from<445;from+=18){const end=Math.min(445,from+18),bins=[{P:[],UV:[],I:[]},{P:[],UV:[],I:[]}];
  const surface=(at,d)=>d<=15?templeJoinedSlopeY(at,-1,d):landY(at,-1,d)-.18+.195*smoothStepJS(12,16,d);
  const add=(ss,w,h,extra,kind)=>{
   const d=templeOxUpperOffset(ss)+1.625+w*.5+.36+extra;
   const base=ringPoint(loc(ss,-(half(ss)+d),surface(ss,d)-.035));
   const B=bins[kind],yaw=yawFor(ss)+r()*PI,variant=Math.floor(r()*3),u0=kind?(variant*1774/3+2)/1774:0,u1=kind?((variant+1)*1774/3-2)/1774:1,v0=kind?1-837/887:0,v1=kind?1-574/887:1;
   for(let k=0;k<2;k++){const angle=yaw+k*PI*.5,axis=v3(Math.cos(angle),0,Math.sin(angle)),a=base.clone().addScaledVector(axis,-w*.5),b=base.clone().addScaledVector(axis,w*.5),n=B.P.length/3;
    for(const pt of [a,b]){const logical=logicalPoint(pt,ss),at=-logical.z,off=Math.abs(logical.x-center(at))-half(at);pt.y=surface(at,off)-.035;}
    B.P.push(...a.toArray(),...b.toArray(),a.x,a.y+h,a.z,b.x,b.y+h,b.z);B.UV.push(u0,v0,u1,v0,u0,v1,u1,v1);B.I.push(n,n+1,n+2,n+1,n+3,n+2);}
   limits.push({ss,d,width:w,height:h});if(kind)shrubs++;else weeds++;
  };
  for(let ss=from+.5;ss<end-.2;ss+=.36+r()*1.08){const fade=smoothStepJS(347,358,ss)*(1-smoothStepJS(434,445,ss)),patch=.5+.27*Math.sin(ss*.46)+.16*Math.cos(ss*.97);if(r()>fade*(.38+.57*patch))continue;
   for(let k=0;k<1+Math.floor(r()*3);k++){const at=clamp(ss+(r()-.5)*.68,347.2,444.8),w=.35+r()*.51,h=.23+r()*.36;add(at,w,h,r()*2.35,0);}
   if(r()<.20*fade)add(ss,1.5+r()*.75,.65+r()*.50,.70+r()*1.60,1);
  }
  bins.forEach((bin,i)=>{if(!bin.I.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(bin.P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(bin.UV,2));g.setIndex(bin.I);g.computeVertexNormals();g.computeBoundingSphere();const o=new THREE.Mesh(g,mats[i]);o.castShadow=false;o.receiveShadow=true;scene.add(o);wideSectorMeshes.push({o,at:(from+end)*.5});});
 }
 architectureStats.templeVerge12521={weeds,shrubs,planes:(weeds+shrubs)*2,limits};
}
templeVergeCards12521();
// A small cargo cart with two independently spinning spoke wheels, a
// harnessed articulated horse, real shafts, and a seated driver.
const carriages=[];
function makeCarriage(side,phase,ox=false){
 const p=new THREE.Group(),horse=new THREE.Group(),cart=new THREE.Group(),coat=mat(ox?'#605e53':side<0?'#79533a':'#5b4536'),hoof=mat('#312c28'),mane=mat('#332821'),leather=mat('#59412a');p.add(horse,cart);horse.position.z=1.35;cart.position.z=-1.32;scene.add(p);
 const neck=new THREE.Group(),head=new THREE.Group(),legs=[];
 if(ox){
  // Low broad-chested farm buffalo, curved outward horns and cloven hooves.
  sph(horse,coat,0,1.00,-.09,.43,.42,.80);
  sph(horse,coat,0,1.06,.48,.40,.50,.41);
  sph(horse,coat,0,1.00,-.61,.39,.36,.36);
  neck.position.set(0,1.13,.53);horse.add(neck);
  sph(neck,coat,0,-.01,.20,.28,.32,.36);
  head.position.set(0,.06,.46);neck.add(head);
  sph(head,coat,0,-.02,.13,.24,.24,.29);
  sph(head,hoof,0,-.09,.34,.19,.13,.13);
  const horn=mat('#aaa78d'),ear=mat('#766d60');
  for(const sg of [-1,1]){
   sph(head,ear,sg*.235,.035,.03,.19,.060,.083);
   sph(head,hoof,sg*.184,.035,.18,.023,.026,.025);
   tapered(head,horn,[v3(sg*.14,.14,.03),v3(sg*.35,.17,-.01),v3(sg*.53,.28,-.13),v3(sg*.54,.40,-.24)],.065,.011);
  }
  tapered(horse,mane,[v3(0,1.18,-.78),v3(.04,.92,-.94),v3(.08,.60,-.96),v3(.04,.43,-.99)],.05,.022);
  for(const front of [true,false])for(const sign of [-1,1]){
   const upper=new THREE.Group();upper.position.set(sign*.25,.80,front?.43:-.53);horse.add(upper);
   rod(upper,coat,v3(0,0,0),v3(0,-.38,.035),.105);
   const lower=new THREE.Group();lower.position.set(0,-.38,.035);upper.add(lower);rod(lower,coat,v3(0,0,0),v3(0,-.36,-.035),.068);
   for(const v of [-1,1])sph(lower,hoof,v*.037,-.37,.025,.038,.051,.083);
   legs.push({upper,lower,front,sign});
  }
 }else{
 sph(horse,coat,0,1.11,-.03,.30,.31,.84);sph(horse,coat,0,1.15,.52,.28,.40,.36);sph(horse,coat,0,1.1,-.59,.32,.35,.36);
 neck.position.set(0,1.26,.53);horse.add(neck);
 const neckPts=[v3(0,0,0),v3(0,.26,.18),v3(0,.50,.33),v3(0,.58,.48)];tapered(neck,coat,neckPts,.22,.12);
 head.position.set(0,.59,.45);neck.add(head);sph(head,coat,0,.02,.12,.125,.155,.28);sph(head,coat,0,-.10,.31,.105,.107,.16);sph(head,hoof,0,-.115,.40,.10,.075,.065);
 for(const sg of [-1,1]){const ear=mesh(new THREE.ConeGeometry(.055,.20,7),coat,head,sg*.075,.22,.04,1,.95,.72,0,0,-sg*.18);sph(head,hoof,sg*.119,.06,.14,.022,.025,.022);rod(head,leather,v3(sg*.111,.10,.06),v3(sg*.101,-.08,.29),.014);}
 for(let i=0;i<9;i++){const t=i/8;const c=neckPts[1].clone().lerp(neckPts[3],t);sph(neck,mane,0,c.y+.07,c.z-.13,.080,.106,.09);}
 tapered(horse,mane,[v3(0,1.25,-.75),v3(.03,1.02,-.95),v3(-.04,.63,-1.02),v3(.03,.32,-1.05)],.085,.027);
 for(const front of [true,false])for(const sign of [-1,1]){
  const upper=new THREE.Group();upper.position.set(sign*.19,.99,front?.49:-.57);horse.add(upper);const bend=front?0:.08;
  rod(upper,coat,v3(0,0,0),v3(0,-.46,bend),front?.083:.105);sph(upper,coat,0,-.06,0,.118,.19,.13);
  const lower=new THREE.Group();lower.position.set(0,-.46,bend);upper.add(lower);rod(lower,coat,v3(0,0,0),v3(0,-.45,-bend*.7),.043);sph(lower,hoof,0,-.465,.012,.064,.052,.090);legs.push({upper,lower,front,sign});
 }
 }
 // Chest strap, saddle and long shafts attached to the cart axle frame.
 if(ox){box(horse,m.warm,0,1.24,.47,1.03,.12,.16);for(const sg of [-1,1])rod(horse,leather,v3(sg*.35,1.23,.47),v3(sg*.33,.81,.64),.024);}
 else box(horse,leather,0,1.29,.27,.65,.13,.25);
 for(const sign of [-1,1])rod(p,m.warm,v3(sign*.49,.70,-1.06),v3(sign*.32,.95,1.82),.036);
 box(cart,m.board,0,.83,0,1.34,.18,1.65);box(cart,m.beam,0,.70,0,1.62,.11,.21);
 for(const sg of [-1,1]){box(cart,m.warm,sg*.65,1.02,0,.08,.39,1.65);box(cart,m.beam,0,1.02,sg*.77,1.34,.37,.08);}
 const wheels=[];for(const sg of [-1,1]){
  const w=new THREE.Group();w.position.set(sg*.81,.61,0);cart.add(w);const rim=new THREE.TorusGeometry(.59,.047,6,36);rim.rotateY(PI/2);mesh(rim,m.dark,w,0,0,0);
  mesh(new THREE.CylinderGeometry(.10,.10,.19,12),m.beam,w,0,0,0,1,1,1,0,0,PI/2);for(let j=0;j<12;j++){const a=j*TAU/12;rod(w,m.warm,v3(0,0,0),v3(0,Math.cos(a)*.56,Math.sin(a)*.56),.025);}wheels.push(w);
 }
 box(cart,m.warm,0,1.13,.40,1.20,.12,.42);const driver=person(cart,{},true,4,'man');driver.position.set(0,.75,.34);driver.scale.setScalar(.79);
 const hat=strawHat(driver,2);hat.position.set(0,1.20,-.20);
 if(ox){for(let i=0;i<5;i++)rod(cart,m.warm,v3(-.42+i*.20,.96,-.73),v3(-.39+i*.20,.99,.12),.045);wickerBasket(cart,.28,.94,-.41,.66);}
 else for(let i=0;i<3;i++)wickerBasket(cart,(i-1)*.37,.93,-.49,.63);
 for(const sg of [-1,1])tapered(p,leather,[v3(sg*.16,1.48,-.91),v3(sg*.29,1.36,.17),v3(sg*.12,ox?1.25:1.81,2.35)],.008,.006);
 p.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});return {p,horse,neck,head,legs,wheels,side,phase,ox};
}
carriages.push(makeCarriage(-1,21),makeCarriage(1,67));
{const saved=seed,q=makeCarriage(-1,35,true);q.p.scale.setScalar(.85);q.progress=16;q.lastT=null;carriages.push(q);seed=saved;}
function updateCarriages(t,viewer){
 for(const q of carriages){
  if(q.ox){
   // The farm cart comes towards approaching boats (decreasing S), at a
   // quiet walking pace. No stationary wait at the visible end of the path.
   const dt=q.lastT===null?0:Math.max(0,Math.min(.10,t-q.lastT));q.lastT=t;
   const nearby=Math.abs(routeDelta(395,viewer))<105;
   if(!nearby){q.progress=16;streamVisible(q.p,false);continue;}
   q.progress=(q.progress+dt*.78)%75;
   const ss=442-q.progress,active=Math.abs(routeDelta(ss,viewer))<84;
   streamVisible(q.p,active);if(!active)continue;
   const point=at=>templeRoadPoint(at,0).add(v3(0,.064,0));
   const dir=point(ss-.15).sub(point(ss+.15));
   q.p.position.copy(point(ss));q.p.rotation.set(-Math.atan2(dir.y,Math.hypot(dir.x,dir.z)),Math.atan2(dir.x,dir.z),0,'YXZ');
   const gait=q.progress*5.24+q.phase,walk=1;
   q.horse.position.y=.008*Math.sin(gait*2)*walk;q.neck.rotation.x=.027*Math.sin(gait)*walk;q.head.rotation.x=.025*Math.cos(gait*1.1)*walk;
   q.legs.forEach(l=>{const phase=gait+(l.front?0:PI)+(l.sign>0?PI*.55:0);l.upper.rotation.x=.17*Math.sin(phase)*walk;l.lower.rotation.x=(l.front?-.25:.24)*Math.max(0,Math.sin(phase))*walk;});
   for(const w of q.wheels)w.rotation.x=-q.progress/(.59*.85);
   continue;
  }
  const length=q.ox?80:130,velocity=q.ox?.64:1.10,duration=length/velocity,age=mod(t+q.phase,2*duration+8),out=age<duration+4,turn=out?clamp((age-duration)/4,0,1):clamp((age-(2*duration+4))/4,0,1),travel=out?Math.min(duration,age):Math.min(duration,age-duration-4),ss=(q.ox?357:200)+(out?travel*velocity:length-travel*velocity),off=q.ox?1.28:6.05,active=Math.abs(routeDelta(ss,viewer))<(q.ox?85:130);
  if(q.ox)streamVisible(q.p,active);else q.p.visible=active;if(!active)continue;q.p.position.copy(ringPoint(loc(ss,q.side*(half(ss)+off),(q.ox?landY(ss,q.side,off):naturalBankY(ss,q.side,off))+.10)));q.p.rotation.y=yawFor(ss)+(out?PI:0)+PI*turn;
  const gait=t*(q.ox?3.35:5.15)+q.phase,walk=1-Math.sin(turn*PI)*.8;q.horse.position.y=.013*Math.sin(gait*2)*walk;q.neck.rotation.x=.045*Math.sin(gait)*walk;q.head.rotation.x=.045*Math.cos(gait*1.1);
  q.legs.forEach(l=>{const phase=gait+(l.front?0:PI)+(l.sign>0?PI*.55:0);l.upper.rotation.x=.24*Math.sin(phase)*walk;l.lower.rotation.x=(l.front?-.32:.30)*Math.max(0,Math.sin(phase))*walk;});for(const w of q.wheels)w.rotation.x=-(out?travel*velocity:length+travel*velocity)/(.59*(q.ox?.85:1));
 }
}

// Miscanthus: arching grass blades and dense, fine branched silver panicles,
// built as small true 3D tufts rather than white billboards.
const reedWeather={value:0},reedDawn={value:0};
const reeds=makeMiscanthus(),reedAtlas=makeMiscanthusAtlas(),reedMat=new THREE.MeshStandardMaterial({vertexColors:true,map:reedAtlas,alphaTest:.19,alphaToCoverage:false,side:THREE.DoubleSide,roughness:.97,emissive:'#000000',emissiveIntensity:0});
const reedDepth=new THREE.MeshDepthMaterial({map:reedAtlas,alphaTest:.19,depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});
function reedWindShader(sh,depth=false){
 sh.uniforms.reedTime=windClock;sh.uniforms.reedGust=windGust;if(!depth){sh.uniforms.reedSun={value:SUN_DIR};sh.uniforms.reedWeather=reedWeather;sh.uniforms.reedDawn=reedDawn;}
 sh.vertexShader=windFieldGLSL+meadowWindGLSL+'uniform float reedTime,reedGust; attribute float plume;'+(depth?'':'uniform vec3 reedSun; varying float reedSilk; varying float reedLight; varying float reedBacklight;')+'\n'+sh.vertexShader;
 // Each clump samples the same moving front in world coordinates. A
 // curved height-dependent lean leaves roots fixed and moves the heads
 // through a wide arc, rather than stretching a whole clump sideways.
 const windCode=`
 vec3 p=instanceMatrix[3].xyz;
 vec2 lp=inkWindLogical(p.xz);
 float gust=inkMeadowGust(lp,reedTime);
 float h=clamp(position.y/2.0,0.,1.15);
 float shape=pow(h,.76);
 float ripple=sin(lp.x*.82+lp.y*.80+reedTime*3.7);
 float flutter=plume*shape*(.025+.04*gust)*sin(reedTime*6.3+position.y*7.2+p.z*.63);
 float bend=shape*(.08+.06*ripple+gust*(.88+.08*ripple))+flutter;
 vec2 radial=normalize(p.xz+vec2(318.3098861838,0.));
 vec2 wd=normalize(radial*.56+vec2(-radial.y,radial.x)*.83);
 vec3 dir=vec3(wd.x,0.,wd.y);
 vec3 reedLeanAxis=normalize(vec3(dot(normalize(instanceMatrix[0].xyz),dir),0.,dot(normalize(instanceMatrix[2].xyz),dir)));
 `;
 if(!depth){
  sh.vertexShader=sh.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
  ${windCode}
  vec3 axis=normalize(cross(vec3(0.,1.,0.),reedLeanAxis));
  float normalBend=bend*(1.25+.20*shape);
  objectNormal=objectNormal*cos(normalBend)+cross(axis,objectNormal)*sin(normalBend)+axis*dot(axis,objectNormal)*(1.-cos(normalBend));
  `);
 }
 sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 ${depth?windCode:''}
 float localShift=position.y*sin(bend);
 transformed+=reedLeanAxis*localShift;
 transformed.y=position.y*cos(bend);
 ${depth?'':'reedSilk=plume;reedLight=.52+.48*sin(reedTime*1.8+p.x*.31+p.z*.17+position.y*1.65);reedBacklight=pow(max(0.,dot(normalize(cameraPosition-p),-reedSun)),.65);'}
 `);
 if(!depth){sh.fragmentShader='uniform float reedWeather,reedDawn; varying float reedSilk; varying float reedLight; varying float reedBacklight;\n'+sh.fragmentShader;sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float silkCoverage=smoothstep(.18,.76,diffuseColor.a);diffuseColor.rgb*=mix(.98,.78+.22*silkCoverage,reedSilk);');sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=0.;');}
}
reedMat.onBeforeCompile=sh=>{reedWindShader(sh,false);sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n float reedLit=smoothstep(.06,.60,dot(reflectedLight.directDiffuse,vec3(.2126,.7152,.0722))/max(.08,dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)))); reflectedLight.directSpecular*=.10;reflectedLight.indirectSpecular*=.24;reflectedLight.directDiffuse*=mix(.91,.65,reedSilk);reflectedLight.indirectDiffuse*=mix(1.13,1.05,reedSilk);');sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>','/* Silk is a strongly scattering dielectric: neutral broad skylight fills the fine fibres from both sides. No emissive or bloom pass. */ float silkSky=mix(.50+.13*reedBacklight+.075*reedLight,.22+.06*reedBacklight+.045*reedLight,reedWeather);vec3 silkDiffuse=diffuseColor.rgb*silkSky;float stemSky=mix(.35+.07*reedBacklight,.24+.04*reedBacklight,reedWeather);outgoingLight=mix(max(outgoingLight,diffuseColor.rgb*stemSky),max(outgoingLight,silkDiffuse),reedSilk);/* Tint only daylight intercepted by actual shaded geometry. The diffuse floors remain ivory in shade. */ float silkGold=reedDawn*(1.-reedWeather)*reedLit;float tipRose=reedSilk*smoothstep(.71,.985,vMapUv.y);vec3 plumeGold=mix(vec3(1.30,1.06,.39),vec3(1.12,.97,.94),tipRose);outgoingLight*=mix(vec3(1.),mix(vec3(1.21,1.04,.60),plumeGold,reedSilk),silkGold);float tipLuma=dot(outgoingLight,vec3(.2126,.7152,.0722));outgoingLight=mix(outgoingLight,tipLuma*vec3(1.105,.962,1.035),tipRose*.55); float reedPeak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)); outgoingLight*=min(1.,mix(.78,mix(.76,.44,reedWeather),reedSilk)/max(.001,reedPeak)); diffuseColor.a=1.;\n#include <opaque_fragment>');};reedMat.customProgramCacheKey=()=> 'miscanthus-silk12539';
reedDepth.onBeforeCompile=sh=>reedWindShader(sh,true);reedDepth.customProgramCacheKey=()=> 'miscanthus-silk-depth123';
const farReedMat=reedMat.clone(),baseReedCompile=reedMat.onBeforeCompile;farReedMat.onBeforeCompile=sh=>{baseReedCompile.call(farReedMat,sh);sh.fragmentShader=sh.fragmentShader.replace('float silkSky=mix(.50+.13*reedBacklight+.075*reedLight,.22+.06*reedBacklight+.045*reedLight,reedWeather)','float silkSky=mix(.51+.08*reedBacklight+.065*reedLight,.20+.04*reedBacklight+.04*reedLight,reedWeather)');};farReedMat.customProgramCacheKey=()=> 'silvery-far-meadow12539';
const reedSources=[];
const reedFields=[];let reedCount=0;
for(let start=1560;start<1963;start+=28){const end=Math.min(1963,start+28),items=[];for(const side of [-1,1])for(let i=0;i<152;i++){const ss=start+(end-start)*rr(0,1);if(docks.some(d=>d.side===side&&Math.abs(d.s-ss)<4.8)||bridgeSites.some(b=>Math.abs(b-ss)<5.0))continue;const off=rr(.35,ss>1880?10.5:9.2),clustering=.5+.5*Math.sin(ss*.29+side+off*.63),fade=1-smoothStepJS(1954,1963,ss);if(rnd()>(.51+.44*clustering)*fade)continue;items.push({ss,side,off});}const m0=new THREE.InstancedMesh(reeds.g,reedMat,items.length),o=new THREE.Object3D();items.forEach((q,i)=>{o.position.copy(ringPoint(loc(q.ss,q.side*(half(q.ss)+q.off),naturalBankY(q.ss,q.side,q.off))));o.rotation.y=rr(0,TAU);const patch=.75+.55*(.5+.5*Math.sin(q.ss*.23+q.off*.43+q.side));o.scale.set(rr(.81,1.40),rr(.67,1.15)*patch,rr(.79,1.32));o.updateMatrix();m0.setMatrixAt(i,o.matrix);if(i%5===0)reedSources.push({s:q.ss,point:o.position.clone().add(v3(0,1.66*o.scale.y,0))});});m0.customDepthMaterial=reedDepth;m0.instanceMatrix.needsUpdate=true;m0.computeBoundingSphere();m0.castShadow=true;m0.receiveShadow=true;scene.add(m0);reedFields.push({o:m0,s:(start+end)*.5});reedCount+=items.length;}
const marshMeshes=[],shoalReeds=makeMiscanthus(true),farReeds=makeMiscanthus(true,true),ultraReeds=makeMiscanthus(true,true,true),shoalMat=new THREE.MeshStandardMaterial({vertexColors:true,map:makeShoalSiltTexture(),side:THREE.DoubleSide,roughness:1});
// Dense flowering reed seams at the actual wet bank, especially before
// the city watergate. The broader hill remains low-detail for performance.
const reedEdgeFields=[];let reedEdgeCount=0;
{
 const storedSeed=seed;
 for(let start=1562;start<1961;start+=24){const end=Math.min(1961,start+24),items=[];for(const side of [-1,1])for(let row=0;row<(start>=1838?5:3);row++)for(let at=start+row*.16;at<end;at+=(start>=1880?.87:1.05)){
  const ss=at+rr(-.23,.23),off=.36+row*.69+rr(-.17,.26),p=ss>=1840?.84:.67,variation=.79+.17*Math.sin(ss*.31+row*1.6+side);if(rnd()>p*variation)continue;
  if(docks.some(d=>d.side===side&&Math.abs(d.s-ss)<4.5)||bridgeSites.some(b=>Math.abs(b-ss)<4.1)||marshWalks.some(q=>ss>q.start-1.8&&ss<q.end+1.8&&Math.abs(side*(half(ss)+off)-boardOffset(q,ss,half))<1.5))continue;
  items.push({ss,side,off});
 }if(!items.length)continue;
 const o=new THREE.InstancedMesh(shoalReeds.g,reedMat,items.length),dummy=new THREE.Object3D();items.forEach((q,i)=>{const tongue=shoreTongue(q.ss,q.side,q.off),actualOff=q.off-tongue;dummy.position.copy(ringPoint(loc(q.ss,q.side*(half(q.ss)+actualOff),naturalBankY(q.ss,q.side,q.off)-.023)));dummy.rotation.y=rr(0,TAU);dummy.scale.set(rr(.88,1.26),rr(.92,1.36)*(q.ss>1890?1.09:1),rr(.84,1.21));dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);if(i%8===0)reedSources.push({s:q.ss,point:dummy.position.clone().add(v3(0,1.66*dummy.scale.y,0))});});o.customDepthMaterial=reedDepth;o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.castShadow=true;o.receiveShadow=true;scene.add(o);reedEdgeFields.push({o,s:(start+end)*.5});reedEdgeCount+=items.length;
 }seed=storedSeed;
}
let islandReedCount=0,walkPlanks=0;
{
 const storedSeed=seed;
 for(const q of marshIslets){
  const P=[],UV=[],C=[],I=[],N=64,M=14;
  for(let j=0;j<=M;j++)for(let k=0;k<=N;k++){const a=k/N*TAU,r=j/M*islandRadius(q,a),at=q.s+q.rs*r*Math.cos(a),x=q.x+q.rx*r*Math.sin(a),y=islandGround(q,at,x),pt=ringPoint(loc(at,x,y));P.push(...pt.toArray());UV.push(at*.40,x*.5);const col=new THREE.Color('#e1ddb6').lerp(new THREE.Color('#efecd1'),.5+.4*Math.sin(a*7+r*8));col.lerp(new THREE.Color('#cfceab'),1-smoothStepJS(-.08,.32,y));C.push(col.r,col.g,col.b);if(j<M&&k<N){const z=j*(N+1)+k,b=z+N+1;I.push(z,b,z+1,b,b+1,z+1);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();const land=new THREE.Mesh(g,shoalMat);land.userData.shorelineType="soil";land.receiveShadow=true;scene.add(land);marshMeshes.push({o:land,s:q.s});
  const places=[];for(let at=q.s-q.rs;at<q.s+q.rs;at+=.72)for(let x=q.x-q.rx;x<q.x+q.rx;x+=.72){const ss=at+rr(-.32,.32),off=x+rr(-.32,.32),y=islandGround(q,ss,off),drift=.5+.5*Math.sin(ss*.63+off*.71+q.s*.2);if(y<-.095||rnd()>.76+.20*drift)continue;places.push({ss,off,y});}
  const inst=new THREE.InstancedMesh(shoalReeds.g,reedMat,places.length),ob=new THREE.Object3D();places.forEach((p,i)=>{ob.position.copy(ringPoint(loc(p.ss,p.off,p.y-.025)));ob.rotation.y=rr(0,TAU);const patch=.65+.75*(.5+.5*Math.sin(p.ss*.55+p.off*.63));ob.scale.set(rr(.88,1.48),rr(.76,1.32)*patch,rr(.85,1.42));ob.updateMatrix();inst.setMatrixAt(i,ob.matrix);if(i%6===0)reedSources.push({s:p.ss,point:ob.position.clone().add(v3(0,1.66*ob.scale.y,0))});});inst.customDepthMaterial=reedDepth;inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();inst.castShadow=true;inst.receiveShadow=true;scene.add(inst);marshMeshes.push({o:inst,s:q.s});islandReedCount+=places.length;
 }
 // Footbridge follows the same coordinates used for waterway collision.
 const plankMat=mat('#92734e',wood,{roughness:.95}),railMat=mat('#604e37',wood,{roughness:1});
 for(const q of marshWalks){
  const coords=[],N=Math.ceil((q.end-q.start)/.32),point=(at)=>{const off=boardOffset(q,at,half),d=Math.abs(off)-half(at),t=(at-q.start)/(q.end-q.start),attach=clamp(Math.min(t,1-t)*11,0,1),ground=naturalBankY(at,q.side,Math.max(0,d));return ringPoint(loc(at,off,Math.max(.64,ground+.09)*(1-attach)+.76*attach));};
  for(let i=0;i<=N;i++)coords.push(point(q.start+(q.end-q.start)*i/N));
  const piles=[],planks=[],beams=[],rails=[],uprights=[],ob=new THREE.Object3D();
  const addBox=(arr,c,sz,quat)=>{ob.position.copy(c);ob.scale.copy(sz);ob.quaternion.copy(quat);ob.updateMatrix();arr.push(ob.matrix.clone());};
  const id=new THREE.Quaternion(),sideVec=(i)=>{const tang=coords[Math.min(N,i+1)].clone().sub(coords[Math.max(0,i-1)]);tang.y=0;tang.normalize();return v3(-tang.z,0,tang.x);};
  const beam=(list,a,b,w,h)=>{const d=b.clone().sub(a);addBox(list,a.clone().lerp(b,.5),v3(w,h,d.length()+.025),new THREE.Quaternion().setFromUnitVectors(v3(0,0,1),d.normalize()));};
  for(let i=0;i<N;i++){const a=coords[i],b=coords[i+1],d=b.clone().sub(a);addBox(planks,a.clone().lerp(b,.5),v3(1.85,.14,d.length()+.015),new THREE.Quaternion().setFromUnitVectors(v3(0,0,1),d.normalize()));walkPlanks++;}
  for(let i=0;i<=N;i+=5){const a=coords[i],sv=sideVec(i);
   for(const sign of [-1,1]){const p=a.clone().addScaledVector(sv,sign*.82),bottom=Math.min(-1.55,p.y-.2);addBox(piles,v3(p.x,(p.y+bottom)/2-.07,p.z),v3(.15,p.y-bottom+.1,.15),id);addBox(uprights,p.clone().add(v3(0,.38,0)),v3(.11,.82,.11),id);
    if(i+5<=N){const b=coords[i+5].clone().addScaledVector(sideVec(i+5),sign*.82);for(const dy of [.34,.78])beam(rails,p.clone().add(v3(0,dy,0)),b.clone().add(v3(0,dy,0)),.09,.09);beam(beams,p.clone().add(v3(0,-.14,0)),b.clone().add(v3(0,-.14,0)),.18,.23);}
   }
  }
  for(const [arr,mt] of [[planks,plankMat],[piles,railMat],[beams,railMat],[uprights,railMat],[rails,railMat]])if(arr.length){const im=new THREE.InstancedMesh(unitBox,mt,arr.length);arr.forEach((m,i)=>im.setMatrixAt(i,m));im.instanceMatrix.needsUpdate=true;im.computeBoundingSphere();im.castShadow=true;im.receiveShadow=true;scene.add(im);marshMeshes.push({o:im,s:(q.start+q.end)*.5});}
 }
 seed=storedSeed;
}
// The distant slope is an almost continuous meadow. Hundreds of small
// seed crowns per section replace isolated oversized silhouettes.
const farReedFields=[];let farReedCount=0;
{
 const saved=seed,ob=new THREE.Object3D();
 for(const side of [-1,1])for(let from=1563;from<1961;from+=28){
  const end=Math.min(1961,from+28),items=[];
  for(let ss0=from+.45;ss0<end;ss0+=1.20)for(let d0=8.7;d0<64;d0+=1.27){
   const ss=clamp(ss0+rr(-.48,.48),from,end),off=d0+rr(-.48,.48);
   const patch=.82+.12*Math.sin(ss*.21+off*.44+side)+.07*Math.cos(ss*.32-off*.58);
   const density=patch*(1-.96*smoothStepJS(27,53,off));
   if(rnd()>density)continue;items.push({ss,off});
  }
  const bands=[[],[],[]];
  items.forEach(q=>{ob.position.copy(ringPoint(loc(q.ss,side*(half(q.ss)+q.off-shoreTongue(q.ss,side,q.off)),naturalBankY(q.ss,side,q.off)+.028)));ob.rotation.y=rr(0,TAU);
   const size=1-.25*smoothStepJS(13,53,q.off),cluster=.93+.10*Math.sin(q.ss*.22+q.off*.46);
   ob.scale.set(rr(1.08,1.46)*size,rr(.58,.81)*size*cluster,rr(1.08,1.46)*size);ob.updateMatrix();bands[q.off<18?0:q.off<33?1:2].push(ob.matrix.clone());});
  for(const list of bands){if(!list.length)continue;const o=new THREE.InstancedMesh(farReeds.g,farReedMat,list.length);list.forEach((m,i)=>o.setMatrixAt(i,m));o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.receiveShadow=true;scene.add(o);farReedFields.push({o,s:(from+end)*.5});farReedCount+=list.length;}
 }seed=saved;
}
// Small local mats of native Trapa, away from the central navigation lane.
const chestnutPatches=[],chestnutMat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.66});
const chestnutGeos=[makeChestnutRosette(false,0),makeChestnutRosette(false,1),makeChestnutRosette(true,2)];
{
 let seed0=281073;const r=()=>{seed0=(1664525*seed0+1013904223)>>>0;return seed0/4294967296};
 for(let at=1583;at<1935;at+=8.0)for(const side of [-1,1]){
  const ss=at+3*r(),edge=half(ss),island=marshIslets.find(q=>Math.sign(q.x)===side&&Math.abs(q.s-ss)<q.rs*.8);
  let off=side*(edge-.9-r()*1.3);
  if(island){const a=(ss-island.s)/island.rs,x0=island.rx*Math.sqrt(Math.max(0,1-a*a));off=island.x-side*(x0+.25+.60*r());}
  if(Math.abs(off)<8.0||Math.abs(off)>edge-.30||docks.some(d=>d.side===side&&Math.abs(ss-d.s)<5.5)||marshWalks.some(q=>ss>q.start-2&&ss<q.end+2&&Math.abs(off-boardOffset(q,ss,half))<2.1))continue;
  const points=[[],[],[]];const count=10+Math.floor(r()*15);
  for(let j=0;j<count;j++){const theta=r()*TAU,radius=Math.sqrt(r())*(.52+r()*.72),s0=ss+Math.sin(theta)*radius*2,x0=off+Math.cos(theta)*radius;
   if(Math.abs(x0)<7.7||Math.abs(x0)>half(s0)-.25||marshIslets.some(q=>islandGround(q,s0,x0)>-.045))continue;
   const kind=r()<.12?2:r()<.5?0:1;points[kind].push({s:s0,off:x0,scale:.90+r()*.54,rotation:r()*TAU,phase:r()*TAU});}
  for(let i=0;i<3;i++)if(points[i].length){const mesh=new THREE.InstancedMesh(chestnutGeos[i],chestnutMat,points[i].length);mesh.frustumCulled=false;mesh.visible=false;mesh.receiveShadow=true;scene.add(mesh);chestnutPatches.push({s:ss,o:mesh,points:points[i]});}
 }
}
const chestnutDummy=new THREE.Object3D();
function updateChestnuts(viewer,t){
 for(const q of chestnutPatches){q.o.visible=Math.abs(routeDelta(q.s,viewer))<85;if(!q.o.visible)continue;for(let i=0;i<q.points.length;i++){const d=q.points[i],ss=nearPeriod(d.s,viewer),x=center(ss)+d.off,z=-ss,y=riverSurfaceHeight(x,z,t,fluid);chestnutDummy.position.copy(ringPoint(v3(x,y+.026,z)));chestnutDummy.rotation.set(.035*Math.sin(t*1.1+d.phase),yawFor(ss)+d.rotation,.028*Math.sin(t*1.36+d.phase));chestnutDummy.scale.setScalar(d.scale);chestnutDummy.updateMatrix();q.o.setMatrixAt(i,chestnutDummy.matrix);}q.o.instanceMatrix.needsUpdate=true;}
}
// Natural wind-borne silver seed tufts; only present near the marsh.
const plumeFluff=(()=>{
 const cv=document.createElement('canvas');cv.width=cv.height=96;const ctx=cv.getContext('2d');ctx.translate(48,48);
 for(let i=0;i<26;i++){const a=i*2.39996,x=Math.cos(a)*(23+12*Math.sin(i*3)**2),y=Math.sin(a)*(23+12*Math.sin(i*3)**2);ctx.strokeStyle='rgba(255,249,229,'+(.42+.39*Math.sin(i*3.0)**2)+')';ctx.lineWidth=.75;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(x*.38+3,y*.55,x,y);ctx.stroke();}
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;const count=96,P=new Float32Array(count*3),A=new Float32Array(count),sizes=new Float32Array(count),g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(P,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('fluffAlpha',new THREE.BufferAttribute(A,1).setUsage(THREE.DynamicDrawUsage));g.setAttribute('fluffSize',new THREE.BufferAttribute(sizes,1).setUsage(THREE.DynamicDrawUsage));
 const m0=new THREE.PointsMaterial({map:tex,color:'#fff5dc',size:.12,transparent:true,opacity:.76,depthWrite:false,sizeAttenuation:true});
 m0.onBeforeCompile=sh=>{sh.vertexShader='attribute float fluffAlpha,fluffSize;varying float seedOpacity;\n'+sh.vertexShader;sh.vertexShader=sh.vertexShader.replace('gl_PointSize = size;', 'gl_PointSize = size*fluffSize;seedOpacity=fluffAlpha;');sh.fragmentShader='varying float seedOpacity;\n'+sh.fragmentShader;sh.fragmentShader=sh.fragmentShader.replace('#include <alphatest_fragment>','diffuseColor.a*=seedOpacity;\n#include <alphatest_fragment>');};m0.customProgramCacheKey=()=> 'wind-silk-seeds9918';
 const o=new THREE.Points(g,m0);o.frustumCulled=false;o.visible=false;scene.add(o);return {o,g,count,P,A,sizes,particles:Array.from({length:count},()=>({active:false})),last:null,credit:0};})();
function updatePlumeFluff(viewer,t){
 const f=plumeFluff,at=mod(viewer,ROUTE_LENGTH),zone=smoothStepJS(1548,1570,at)*(1-smoothStepJS(1940,1962,at)),dt=f.last===null?0:clamp(t-f.last,0,.09);f.last=t;
 f.o.visible=zone>.001;if(!f.o.visible){f.particles.forEach(q=>q.active=false);f.credit=0;return;}f.credit=Math.min(3,f.credit+dt*(.9+windGust.value*8.4)*zone);
 if(f.credit>=1){const near=reedSources.filter(q=>Math.abs(routeDelta(q.s,viewer))<47);
  while(f.credit>=1&&near.length){f.credit--;const q=f.particles.find(q=>!q.active);if(!q)break;const src=pick(near);Object.assign(q,{active:true,point:src.point.clone(),birth:t,life:rr(6.5,11),wind:rr(.52,.97),travel:0,spin:rr(0,TAU),size:rr(.50,1.13)});}
 }
 for(let i=0;i<f.count;i++){const q=f.particles[i];if(!q.active){f.A[i]=0;continue;}const elapsed=t-q.birth,age=elapsed/q.life;if(age>=1){q.active=false;f.A[i]=0;continue;}
  q.travel+=dt*(q.wind*.55+.9*windGust.value);const travel=q.travel,dy=.46*Math.sin(age*Math.PI)+.19*Math.sin(elapsed*1.1+q.spin)-.55*age;
  const a=Math.atan2(-q.point.z,q.point.x+RADIUS),wx=.48*Math.cos(a)+.88*Math.sin(a),wz=-.48*Math.sin(a)+.88*Math.cos(a);f.P.set([q.point.x+travel*wx+.21*Math.sin(elapsed*.9+q.spin),q.point.y+dy,q.point.z+travel*wz+.19*Math.sin(elapsed*.73+q.spin*.7)],i*3);
  f.A[i]=zone*smoothStepJS(0,.15,age)*(1-smoothStepJS(.77,1,age));f.sizes[i]=q.size;
 }
 for(const key of ['position','fluffAlpha','fluffSize'])f.g.attributes[key].needsUpdate=true;
}
// Jiangnan city gate on a high bank, not a second pagoda. A long
// crenellated grey-brick city wall follows the land instead of the waterway.
await startupFrame();
const cityGatePlaqueMaps=await Promise.all([loader.loadAsync("./art/fonts/city-watergate-stone.jpg?v=9926"),loader.loadAsync("./art/fonts/city-watergate-bump.jpg?v=9926"),loader.loadAsync("./art/fonts/city-watergate-plaque12512.jpg?v=12512"),loader.loadAsync("./art/fonts/city-watergate-upper12545.jpg?v=12545"),loader.loadAsync("./art/fonts/city-watergate-upper12545-bump.png?v=12545"),loader.loadAsync("./art/fonts/city-watergate-upper12545-emissive.png?v=12545")]);cityGatePlaqueMaps[0].colorSpace=cityGatePlaqueMaps[2].colorSpace=cityGatePlaqueMaps[3].colorSpace=cityGatePlaqueMaps[5].colorSpace=THREE.SRGBColorSpace;
// The enceinte uses the same real stone-photo material as the inner city,
// recut into weathered irregular gray/gray-brown blocks with paired relief.
const [cityStoneMap,cityStoneNormal]=await Promise.all([loader.loadAsync('./art/stone/natural-retaining-broken-wall134.jpg?v=1256'),loader.loadAsync('./art/stone/city-natural-normal1256.webp?v=1256')]);
cityStoneMap.colorSpace=THREE.SRGBColorSpace;
for(const t of [cityStoneMap,cityStoneNormal]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/(.49*4.6),1/(.53*4.6));t.anisotropy=6;}
// Actual submerged gate footing surfaces, baked into world coordinates
// for the already-existing underwater shore pass. No duplicate visible
// main-scene mesh and no changes to water shading.
const gateFootingSources=[];
const marshTower=(()=>{
 const at=CITY_GATE_S,side=1,off=38,p=new THREE.Group();p.userData.distantTower=true;
 const cityGray=(color)=>{const material=aged(mat(color,cityStoneMap,{normalMap:cityStoneNormal,normalScale:new THREE.Vector2(.69,.69),roughnessMap:dryRough,roughness:1,side:THREE.DoubleSide,emissive:'#676c64',emissiveIntensity:.025}),4),prior=material.onBeforeCompile;material.onBeforeCompile=sh=>{prior.call(material,sh);sh.fragmentShader=sh.fragmentShader.replace('av+wet*.20)*.81','av+wet*.18)*.48').replace('mc*.78,stoneMoss','mc*.89,stoneMoss');};material.userData.cityStone=true;material.customProgramCacheKey=()=> 'city-irregular-natural-stone1256';return material;};
 const grey=cityGray('#cad3d2'),stone=cityGray('#e6dfd4'),vaultStone=cityGray('#c7cecc');
 // The photographed gate has distinct vertical damp stains and small
 // natural moss colonies on the stone under its parapet, not a uniformly
 // green wall. Limit this finish to the transverse entrance facade.
 const gateFacade=cityGray('#d1d2ca'),gateFacadePrior=gateFacade.onBeforeCompile;
 gateFacade.onBeforeCompile=sh=>{
  gateFacadePrior.call(gateFacade,sh);
  sh.vertexShader='varying vec3 gateFacadeLocal;\n'+sh.vertexShader;
  sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n gateFacadeLocal=position;');
  sh.fragmentShader='varying vec3 gateFacadeLocal;\n'+sh.fragmentShader;
  sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 gp=gateFacadeLocal.xy;
   float gn=ageNoise(gp*vec2(.48,.22)+vec2(13.8,8.2));
   float gs=ageNoise(gp*vec2(2.8,.29))*.46+ageNoise(gp*vec2(.57,.81))*.54;
   float gateRunoff=smoothstep(.57,.82,gs+.18*gn)*.26;
   float gateMoss=smoothstep(.57,.83,gn*.53+gs*.34+ageNoise(gp*3.4)*.13);
   gateMoss*=smoothstep(.8,3.5,gp.y)*(1.-smoothstep(9.5,11.6,gp.y));
   float gateSideZone=smoothstep(1.5,4.9,abs(gp.x))*(1.-smoothstep(20.,28.,abs(gp.x)));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.125,.173,.086),gateMoss*gateSideZone*.48);
   diffuseColor.rgb*=1.-gateRunoff*(.50+.50*gateSideZone);`);
 };
 gateFacade.customProgramCacheKey=()=> 'city-gate-local-moss12512';
 // Weathered deep red-brown structural wood and pale vertical lattice.
 // Paper panes use reflected sky tone, not glowing yellow residential windows.
 const beam=mat('#854a45',wood,{roughness:.96}),dark=mat('#3d302e',wood,{roughness:.98,side:THREE.DoubleSide}),shutter=mat('#72403d',wood,{roughness:.97}),frame=mat('#874b43',wood,{roughness:.95}),lattice=mat('#927971',wood,{roughness:.96}),paper=mat('#d6d1c8',null,{roughness:.98,emissive:'#b7b2a9',emissiveIntensity:.025}),hallPlaster=mat('#d5d1c7',plaster,{roughness:.99});
 const roofMat=aged(mat('#677375',tile,{side:THREE.DoubleSide,roughness:.98}),1),trimMat=mat('#4a5354',null,{roughness:.98}),ridgeCeramic=mat('#a4aaa6',null,{roughness:.98});
 const archLime=mat('#faf3e8',cityStoneMap,{normalMap:cityStoneNormal,normalScale:new THREE.Vector2(.37,.37),roughness:.97,side:THREE.DoubleSide});archLime.userData.cityStone=true;
 archLime.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.64,.58),.40);');};archLime.customProgramCacheKey=()=> 'city-pale-limestone-arch129';
 const H=watergateProfile(half(CITY_GATE_S)).top,towerBaseHalf=7.28;
 // Physical box UVs retain the natural 6.4m repeat independent of object dimensions.
 function stoneBox(parent,material,x,y,z,w,h,d){const g=new THREE.BoxGeometry(w,h,d),pos=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;for(let i=0;i<pos.count;i++){const px=pos.getX(i)+x,py=pos.getY(i)+y,pz=pos.getZ(i)+z;if(Math.abs(n.getY(i))>.5)uv.setXY(i,px*.49,pz*.53);else if(Math.abs(n.getX(i))>.5)uv.setXY(i,pz*.49,py*.53);else uv.setXY(i,px*.49,py*.53);}uv.needsUpdate=true;return mesh(g,material,parent,x,y,z);}
 // Static gate joinery is built as real depth-bearing timber, batched by
 // material to keep the many lattice mullions down to a few draw calls.
 const timberBatches=new Map(),woodBox=(material,x,y,z,w,h,d)=>{if(!timberBatches.has(material))timberBatches.set(material,[]);timberBatches.get(material).push([x,y,z,w,h,d]);};
 function gateRoof(y,w,d,rise,seat,upper=false){
  const roof0=makeGateHallRoof({y,w,d,rise,upper,lift:upper?.83:.94});
  for(const g of roof0.surfaces)p.add(new THREE.Mesh(g,roofMat));
  p.add(new THREE.Mesh(makeRoofFascia(roof0.P,roof0.C,roof0.R,.102),roofMat));
  for(const g of roof0.gables)p.add(new THREE.Mesh(g,shutter));
  if(seat)p.add(new THREE.Mesh(makeRoofContact(roof0.P,roof0.C,roof0.R,seat),dark));
  for(const line of roof0.lines)p.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line.pts),Math.max(12,line.pts.length*2),line.r,6,false),line.kind==='ridge'||line.kind==='ridgeTerminal'?ridgeCeramic:trimMat));
  return roof0.stats;
 }
 // Tall narrow paper-and-wood lattice panels, with pale vertical bars
 // and restrained dark rails, as in the photographed historic tower.
 function gateWindow(x,y,z,w,h,face,sidePanel=false){
  const pane=(mt,u,v,a,b,dep,front)=>sidePanel?woodBox(mt,x+face*front,y+v,z+u,dep,b,a):woodBox(mt,x+u,y+v,z+face*front,a,b,dep);
  pane(dark,0,0,w+.12,h+.11,.12,0);pane(paper,0,0,w-.11,h-.095,.025,.075);
  const n=Math.max(7,Math.round(w/.145)),f=.060;
  for(let j=0;j<=n;j++){const u=-w/2+w*j/n;pane(j===0||j===n?frame:lattice,u,0,(j===0||j===n)?.085:.042,h,.065,.105);}
  for(const v of [-h/2,-h*.30,h*.30,h/2])pane(frame,0,v,w+.08,(v===-h/2||v===h/2)?.095:f,.075,.117);
  pane(shutter,0,-h/2-.062,w+.17,.105,.16,.14);
 }
 // The broad lower eave projects over a real open perimeter colonnade;
 // the enclosed upper storey has continuous vertical lattice on all sides.
 // Keep the original stone platform and the reserved navigation envelope.
 stoneBox(p,grey,0,H+.19,0,towerBaseHalf*2,.48,5.14);
 stoneBox(p,stone,0,H+.53,0,towerBaseHalf*2-.35,.28,4.98);
 stoneBox(p,grey,0,H+.72,0,towerBaseHalf*2-.63,.18,4.76);
 const roofStats=[];
 function hall(y,w,d,h,bays,upper){
  const span=w*.88,fac=d*.45,bay=span/bays,coreW=w*(upper?.88:.74),coreD=d*(upper?.78:.60),front=upper?fac:coreD*.5;
  stoneBox(p,stone,0,y+.10,0,w+.36,.22,d+.20);
  woodBox(upper?shutter:hallPlaster,0,y+h*.48,0,coreW,h*.93,coreD);
  for(let k=0;k<=bays;k++){const x=-span/2+k*bay;for(const z of [-fac,fac]){
   stoneBox(p,stone,x,y+.12,z,.37,.24,.36);woodBox(beam,x,y+h*.50,z,.27,h,.27);
   // Stepped bracket arms support the actual overhanging tile edge.
   woodBox(dark,x,y+h-.15,z,.68,.19,.60);woodBox(frame,x,y+h-.32,z,.49,.17,.46);woodBox(beam,x,y+h-.48,z,.34,.15,.35);
  }}
  for(const face of [-1,1]){const z=face*fac;
   woodBox(beam,0,y+h-.12,z,w+.28,.27,.32);
   woodBox(dark,0,y+h-.40,z,w+.10,.12,.20);
   if(!upper){
    for(let k=0;k<bays;k++){const x=-span/2+(k+.5)*bay;
     // Open aisle beyond an inset timber hall, with only a short rail
     // in the end bays; no solid outer wall behind the columns.
     if(k!==Math.floor(bays/2)){woodBox(beam,x,y+.53,z,bay-.30,.11,.13);for(let j=-1;j<=1;j++)woodBox(shutter,x+j*bay*.24,y+.34,z,.075,.38,.09);}
     const coreBay=coreW/bays,coreX=-coreW/2+(k+.5)*coreBay;
     const zz=face*(front+.035);
     // Pale lime-plastered walls set behind the red open colonnade;
     // only the central bay is a tall, dark recessed entrance.
     if(k===Math.floor(bays/2)){
      woodBox(dark,coreX,y+h*.43,zz,coreBay*.82,h*.79,.14);
      for(const x of [-1,1])woodBox(frame,coreX+x*coreBay*.43,y+h*.43,zz+face*.045,.11,h*.84,.18);
      woodBox(beam,coreX,y+h*.86,zz+face*.055,coreBay*.94,.16,.18);
     }else{
      if(k===1||k===bays-2)gateWindow(coreX,y+h*.59,zz,coreBay*.50,h*.42,face);
      if(k>0)woodBox(shutter,-coreW/2+k*coreBay,y+h*.49,zz,.12,h*.89,.14);
     }
     woodBox(dark,coreX,y+.18,zz,coreBay,.22,.12);
    }
   }else for(let k=0;k<bays;k++){const x=-span/2+(k+.5)*bay;woodBox(shutter,x,y+.35,z-face*.045,bay-.22,.40,.10);gateWindow(x,y+h*.62,z-face*.04,bay*.78,h*.49,face);}
  }
  for(const side of [-1,1]){
   const x=side*span/2;woodBox(beam,x,y+h-.12,0,.27,.25,d+.27);
   if(!upper){
    woodBox(shutter,x,y+.52,0,.12,.12,d*.82);for(let j=-2;j<=2;j++)woodBox(shutter,x,y+.34,j*d*.16,.09,.38,.08);
    for(const z of [-coreD*.5,0,coreD*.5])woodBox(shutter,side*(coreW*.5+.025),y+h*.48,z,.13,h*.87,.13);
   }
   else{woodBox(beam,x,y+.47,0,.18,.12,d*.84);for(let j=-1;j<=1;j++)gateWindow(x,y+h*.53,j*d*.265,d*.24,h*.64,side,true);}
  }
  // Upper hip-and-gable roof is visibly broad, while the lower hipped
  // canopy has a greater projection and high corner sweep.
  roofStats.push(gateRoof(y+h,w+(upper?2.5:1.95),d+(upper?1.85:1.66),upper?1.76:1.33,{width:coreW,depth:coreD,top:y+h*.94},upper));
 }
 hall(H+.81,13.2,4.48,3.12,5,false);hall(H+4.55,9.65,3.36,2.59,3,true);
 const plaque=mat('#63453e',wood),plaqueY=H+6.39;
 woodBox(mat('#523128',wood,{roughness:.97}),0,plaqueY,1.69,3.89,.95,.14);
 const upperTablet=new THREE.MeshStandardMaterial({map:cityGatePlaqueMaps[3],bumpMap:cityGatePlaqueMaps[4],bumpScale:.012,roughness:.96,metalness:0,emissive:0xffffff,emissiveMap:cityGatePlaqueMaps[5],emissiveIntensity:.22});
 mesh(new THREE.PlaneGeometry(3.67,.83),upperTablet,p,0,plaqueY,1.77);
 for(const [mt,entries] of timberBatches){const o=new THREE.InstancedMesh(unitBox,mt,entries.length),tr=new THREE.Object3D();entries.forEach(([x,y,z,w,h,d],i)=>{tr.position.set(x,y,z);tr.scale.set(w,h,d);tr.updateMatrix();o.setMatrixAt(i,tr.matrix);});o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();p.add(o);}
 // Continuous curved ramparts on BOTH high banks. The right wing
 // connects to the gateway at each end; the left forms a companion wall.
 const leftReturnS=1982;
 const ramparts=[{side:1,start:1964,end:2188},{side:-1,start:leftReturnS,end:2188}];
 const wallThickness=4.85;
 const originalWallOffset=(ss,side)=>off+(side<0?2.0:0)+2.5*Math.sin((ss-at)*.023+side*.7);
 const wallOffset=(ss,side)=>{
  const original=originalWallOffset(ss,side),along=ss-at;
  if(side>=0||along<0||along>=13.5)return original;
  // The old left transverse wall extended 2.19m beyond its return.
  // Align the existing inward wall's OUTER face exactly to the gate's
  // end in gate-local coordinates until it has passed the rear face;
  // then curve it back to its original position inside the town.
  const gateEndRadius=RADIUS+center(at)-half(at)-43;
  const flush=RADIUS+center(ss)-half(ss)-wallThickness*.5-gateEndRadius/Math.cos(along/RADIUS);
  return original+(flush-original)*(1-smoothStepJS(3.4,13.5,along));
 };
 const wallBase=(ss,side)=>landY(ss,side,wallOffset(ss,side))-.44;
 const wallTop=(ss,side)=>landY(ss,side,wallOffset(ss,side))+5.2+.28*Math.sin(ss*.039+side);
 const world=(ss,side,x,y)=>ringPoint(loc(ss,side*(half(ss)+wallOffset(ss,side))+x,y));
 for(const reach of ramparts){
  const {start,end,side}=reach,span=end-start;
  // Each section follows the actual curved terrain; no sharp discontinuity
  // where a straight box tries to meet another straight box.
  for(let from=start;from<end;from+=25){const to=Math.min(end,from+25),N=Math.ceil((to-from)/.63),P=[],UV=[],I=[];
   for(let j=0;j<=N;j++){const ss=from+(to-from)*j/N,base=wallBase(ss,side),top=wallTop(ss,side);
    for(const [x,y] of [[-wallThickness/2,base],[-wallThickness/2,top],[-wallThickness/2-.13,top+.17],[wallThickness/2+.13,top+.17],[wallThickness/2,top],[wallThickness/2,base]]){const q=world(ss,side,x,y);P.push(...q.toArray());UV.push(ss*.49,y*.53);}
    if(j<N)for(let k=0;k<5;k++){const a=j*6+k,b=a+6;I.push(a,b,a+1,b,b+1,a+1);}
   }
   if(from===start)I.push(0,5,1,1,5,4,1,4,2,2,4,3);if(to===end){const k=N*6;I.push(k,k+1,k+5,k+1,k+4,k+5,k+1,k+2,k+4,k+2,k+3,k+4);}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();
   const shell=new THREE.Mesh(g,grey);shell.material.side=THREE.DoubleSide;shell.castShadow=true;shell.receiveShadow=true;scene.add(shell);marshMeshes.push({o:shell,s:(from+to)*.5});
   // A continuous, wall-integrated parapet with cut-in embrasures.
   // Global pitch starts at the wall wing, not each 25m mesh section.
   for(const x of [-wallThickness/2+.24,wallThickness/2-.24]){
    const geo=makeCrenellatedParapet({start:from,end:to,origin:start,width:.62,low:.39,high:1.05,point:(ss,d,y)=>world(ss,side,x+d,wallTop(ss,side)+.12+y)});
    const o=new THREE.Mesh(geo,grey);o.castShadow=true;o.receiveShadow=true;scene.add(o);marshMeshes.push({o,s:(from+to)*.5});
   }

  }
 }
 // One entirely continuous transverse city wall, with a genuine stone
 // barrel-vaulted water gate. It joins both curved ramparts at their ends.
 const gateSpec=watergateProfile(half(CITY_GATE_S)),outer=half(CITY_GATE_S)+43,leftCut=outer-13.0;
 const gateRoot=new THREE.Group();gateRoot.position.copy(loc(CITY_GATE_S,0,0));placeRingObject(gateRoot);scene.add(gateRoot);districtGroups.push({p:gateRoot,s:CITY_GATE_S});gateRoot.userData.distantTower=true;gateRoot.add(p);
 const crest=x=>{
  const side=x<0?-1:1,d=Math.max(0,Math.abs(x)-half(CITY_GATE_S)),land=landY(CITY_GATE_S,side,d)+5.0+.30*Math.sin(d*.14),junction=1-smoothStepJS(0,12,Math.abs(d-wallOffset(CITY_GATE_S,side))),target=land+(wallTop(CITY_GATE_S,side)-land)*junction,blend=smoothStepJS(3.8,21,d),original=gateSpec.top+(target-gateSpec.top)*blend;
  if(side>0)return original;
  const start=wallOffset(CITY_GATE_S,-1)-wallThickness*.5,join=smoothStepJS(start-1.15,start+.12,d);
  return original+(wallTop(CITY_GATE_S,-1)+.17-original)*join;
 };
 // The city wall sits on the same old-town stone foundation as the quay.
 // Its lower legs and upper brick wall share a single exact horizontal join.
 const foundationTop=clamp((bankH(CITY_GATE_S,-1)+bankH(CITY_GATE_S,1))*.5,.85,1.72);
 const upperSpec={...gateSpec,bottom:foundationTop};
 // Preserve the exact central arch, throat and right wing; terminate
 // only the straight left wing where the curved inward return starts.
 function gateFront12522(){
  const shape=new THREE.Shape();shape.moveTo(-leftCut,upperSpec.bottom);shape.lineTo(-leftCut,crest(-leftCut));
  for(let i=1;i<=Math.ceil(outer*4);i++){const x=-outer+2*outer*i/Math.ceil(outer*4);if(x>-leftCut)shape.lineTo(x,crest(x));}
  shape.lineTo(outer,upperSpec.bottom);shape.lineTo(gateSpec.inner,upperSpec.bottom);shape.lineTo(gateSpec.inner,gateSpec.spring);
  for(let j=1;j<=80;j++){const a=PI*j/80;shape.lineTo(gateSpec.inner*Math.cos(a),gateSpec.spring+gateSpec.rise*Math.sin(a));}
  shape.lineTo(-gateSpec.inner,upperSpec.bottom);shape.closePath();
  const g=new THREE.ExtrudeGeometry(shape,{depth:gateSpec.depth,bevelEnabled:false,curveSegments:48});
  const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(Math.abs(n.getZ(i))>.9)uv.setXY(i,x*.49,y*.53);else if(Math.abs(n.getY(i))>.7)uv.setXY(i,x*.49,z*.53);else uv.setXY(i,z*.49,y*.53);}
  g.translate(0,0,-gateSpec.depth/2);return g;
 }
 const gateWall=new THREE.Mesh(gateFront12522(),[gateFacade,vaultStone]);gateRoot.add(gateWall);
 // Lower plinth uses the same recognizable irregular masonry as the
 // upper stonework, in a slightly darker damp-quay tint. The former
 // uniformly dark rock-face photo made the footing look like a hole.
 const gateFoundationMat=m.stone.clone();
 gateFoundationMat.onBeforeCompile=m.stone.onBeforeCompile;gateFoundationMat.customProgramCacheKey=m.stone.customProgramCacheKey;
 gateFoundationMat.side=THREE.DoubleSide;
 const gateFootings=[];
 for(const side of [-1,1]){
  const width=(side<0?leftCut:outer)-gateSpec.inner,depth=gateSpec.depth,hh=foundationTop-gateSpec.bottom;
  gateFootings.push(stoneBox(gateRoot,gateFoundationMat,side*(gateSpec.inner+width/2),(foundationTop+gateSpec.bottom)/2,0,width,hh,depth));
 }
 // Existing stone courses used to intersect the city's lower legs. Cut
 // their actual triangles at the two gate planes, not the entire bank.
 scene.updateMatrixWorld(true);const toGate=gateRoot.matrixWorld.clone().invert();
 for(const footing of gateFootings){
  const source=new THREE.Mesh(footing.geometry.clone().applyMatrix4(footing.matrixWorld),gateFoundationMat);
  source.userData.shorelineType='stone';gateFootingSources.push(source);
 }
 for(const shore of scene.children.slice()){
  if(!shore.isMesh||!shore.userData.shorelineType||!shore.geometry?.attributes.position)continue;
  if(shore.userData.gateMouthStone)shore.material=gateFoundationMat;
  const local=toGate.clone().multiply(shore.matrixWorld);
  const clipped=clipGateShoreGeometry(shore.geometry,local,gateSpec.depth*.5,gateSpec.inner,shore.userData.shorelineType==='soil');
  if(clipped)shore.geometry=clipped;
 }
 const trim=makeWatergateFacing(gateSpec);for(const face of [-1,1]){
  const z=face*(gateSpec.depth*.5-.035);for(const archStone of trim){const o=new THREE.Mesh(archStone,archLime);o.position.z=z-(face<0?.18:0);gateRoot.add(o);}
  for(const side of [-1,1]){const courses=Math.max(1,Math.ceil((gateSpec.spring-foundationTop)/.49)),course=(gateSpec.spring-foundationTop)/courses;for(let j=0;j<courses;j++){const yy=foundationTop+j*course;stoneBox(gateRoot,archLime,side*(gateSpec.inner+.25),yy+course*.5,z+face*.045,.50,course-.018,.22);}}
  // The stone pedestal replaces only battlements beneath the tower.
  const leftStart=-leftCut;
  for(const [start,end] of [[leftStart,-towerBaseHalf],[towerBaseHalf,outer]]){const parapet=makeCrenellatedParapet({start,end,origin:-outer,width:.64,low:.39,high:1.05,point:(x,offset,y)=>v3(x,crest(x)+y,face*(gateSpec.depth*.5-.30)+offset)});gateRoot.add(new THREE.Mesh(parapet,grey));}
 }
 // The left wing now bends physically around a generous smooth corner
 // wholly toward the city's interior. Join the actual existing rampart
 // at its first section, not a second wall protruding into the shoals.
 gateRoot.updateMatrixWorld(true);
 const localReturn=(ss,x=0)=>gateRoot.worldToLocal(world(ss,-1,x,0));
 const retEnd=localReturn(leftReturnS),retNext=localReturn(leftReturnS+.5);
 const retTangent=retNext.clone().sub(retEnd).normalize();
 const retStart=v3(-leftCut,0,0),retCtrl1=retStart.clone().add(v3(-7.6,0,0)),retCtrl2=retEnd.clone().addScaledVector(retTangent,-8.0);
 const retCurve=new THREE.CubicBezierCurve3(retStart,retCtrl1,retCtrl2,retEnd);
 const retEndNormal=localReturn(leftReturnS,-1).sub(retEnd).normalize();
 const returnPoint=(t,across,y)=>{
  t=clamp(t,0,1);const v=retCurve.getPoint(t),dir=retCurve.getTangent(t),n=v3(dir.z,0,-dir.x).normalize();
  n.lerp(retEndNormal,smoothStepJS(.80,1,t)).normalize();
  v.addScaledVector(n,across);v.y=y;return v;
 };
 // Exact shared profile at both ends; first slab retains old crest,
 // last slab mates to the longitudinal rampart's height and thickness.
 const returnTop=t=>crest(-leftCut)+(wallTop(leftReturnS,-1)-crest(-leftCut))*smoothStepJS(0,1,t);
 const returnCap=t=>.17*smoothStepJS(0,1,t);
 const returnWidth=gateSpec.depth/2;
 function curvedCityReturn12522(lo,hi,mat0,cap){
  const P=[],UV=[],I=[],N=64,rows=cap?6:4,arcLength=retCurve.getLength();
  for(let j=0;j<=N;j++){
   const t=j/N,low=lo(t),high=hi(t),over=.13*smoothStepJS(0,1,t);
   const section=cap?[[-returnWidth,low],[-returnWidth,high],[-returnWidth-over,high+returnCap(t)],[returnWidth+over,high+returnCap(t)],[returnWidth,high],[returnWidth,low]]:[[-returnWidth,low],[-returnWidth,high],[returnWidth,high],[returnWidth,low]];
   for(const [across,y] of section){const pt=returnPoint(t,across,y);P.push(...pt.toArray());UV.push((-leftCut-arcLength*t)*.49,y*.53);}
   if(j<N)for(let k=0;k<rows-1;k++){const a=j*rows+k,b=a+rows;I.push(a,b,a+1,b,b+1,a+1);}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();
  const o=new THREE.Mesh(g,mat0);gateRoot.add(o);return o;
 }
 curvedCityReturn12522(()=>gateSpec.bottom,()=>foundationTop,gateFoundationMat,false);
 curvedCityReturn12522(()=>foundationTop,returnTop,gateFacade,true);
 for(const sign of [-1,1]){
  const len=retCurve.getLength(),parapet=makeCrenellatedParapet({start:0,end:len,origin:0,width:.62,low:.39,high:1.05,point:(dist,off,y)=>{const t=dist/len,across=sign*(returnWidth-.24)+off;return returnPoint(t,across,returnTop(t)+returnCap(t)+y);}});
  gateRoot.add(new THREE.Mesh(parapet,grey));
 }
 // The visible left corner originally appeared as an abrupt vertical
 // silhouette from the marsh. Keep the real inward city return intact,
 // and join a separate tapering masonry wing THROUGH its solid core.
 // This wing winds outward inland, never extending into the river or
 // forward into the marsh. Its top and crenellations sink into the hill.
 const leftSpurStartT=.55,leftSpurStart=retCurve.getPoint(leftSpurStartT);
 const leftSpurCurve=new THREE.CatmullRomCurve3([
  leftSpurStart.clone(),
  leftSpurStart.clone().add(v3(-9,0,-2.7)),
  leftSpurStart.clone().add(v3(-21,0,-12.5)),
  leftSpurStart.clone().add(v3(-36,0,-17.5)),
  leftSpurStart.clone().add(v3(-52,0,-12.6)),
  leftSpurStart.clone().add(v3(-68,0,-18.8)),
  leftSpurStart.clone().add(v3(-81,0,-30.1))
 ],false,'centripetal');
 const spurLen=leftSpurCurve.getLength(),spurN=Math.ceil(spurLen/.55);
 const spurGround=(t)=>{
  const v=leftSpurCurve.getPointAt(t),logical=logicalPoint(gateRoot.localToWorld(v.clone()),CITY_GATE_S);
  const ss=-logical.z,d=Math.max(0,-(logical.x-center(ss))-half(ss));
  return landY(ss,-1,d)-.045;
 };
 const spurStartHeight=Math.max(1.05,returnTop(leftSpurStartT)-spurGround(0)-.10);
 const spurWidth=t=>returnWidth*(1-.72*smoothStepJS(.25,1,t));
 const spurTop=t=>spurGround(t)+spurStartHeight*(1-smoothStepJS(.04,.97,t))-.37*smoothStepJS(.80,1,t);
 const spurBase=t=>Math.min(spurGround(t)-.66,spurTop(t)-.40);
 const spurPoint=(t,across,y)=>{
  const v=leftSpurCurve.getPointAt(t),dir=leftSpurCurve.getTangentAt(t),n=v3(dir.z,0,-dir.x).normalize();
  v.addScaledVector(n,across);v.y=y;return v;
 };
 {
  const P=[],UV=[],I=[],stride=4;
  for(let j=0;j<=spurN;j++){
   const t=j/spurN,w=spurWidth(t),base=spurBase(t),top=spurTop(t);
   for(const [cross,y] of [[-w,base],[-w,top],[w,top],[w,base]]){
    const point=spurPoint(t,cross,y);P.push(...point.toArray());UV.push((-leftCut-spurLen*t)*.49,y*.53);
   }
   if(j<spurN)for(let k=0;k<stride;k++){const a=j*stride+k,b=j*stride+(k+1)%stride;I.push(a,a+stride,b,a+stride,b+stride,b);}
  }
  // The final closed cross-section is fully under the surrounding hill.
  const k=spurN*stride;I.push(0,1,2,0,2,3,k,k+2,k+1,k,k+3,k+2);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));geo.setIndex(I);geo.computeVertexNormals();geo.computeBoundingSphere();
  const o=new THREE.Mesh(geo,gateFacade);gateRoot.add(o);
  for(const side of [-1,1]){
   const end=spurLen*.83,geo=makeCrenellatedParapet({start:0,end,origin:0,width:.58,low:.39,high:1.05,point:(dist,off,y)=>{const t=dist/spurLen,scale=1-smoothStepJS(.28,.83,t);return spurPoint(t,side*(spurWidth(t)-.23)+off*scale,spurTop(t)+y*scale);}});
   gateRoot.add(new THREE.Mesh(geo,grey));
  }
 }
 // Continue the formerly exposed right end into the city-side hill.
 // The first section occupies the gate's existing solid terminal, with
 // the exact existing front/back thickness and crest. Beyond that it
 // winds inland, at no point ahead of the existing gate's front plane.
 // Keep the right longitudinal rampart, gate/tower and sandbar intact.
 const rightSpurStart12550=v3(outer-.65,0,0);
 const rightSpurCurve12550=new THREE.CatmullRomCurve3([
  rightSpurStart12550.clone(),
  rightSpurStart12550.clone().add(v3(6.4,0,-.74)),
  rightSpurStart12550.clone().add(v3(17.5,0,-4.9)),
  rightSpurStart12550.clone().add(v3(31,0,-12.7)),
  rightSpurStart12550.clone().add(v3(45,0,-14.9)),
  rightSpurStart12550.clone().add(v3(58,0,-22.3)),
  rightSpurStart12550.clone().add(v3(73,0,-29.8))
 ],false,'centripetal');
 const rightSpurLen12550=rightSpurCurve12550.getLength(),rightSpurN12550=Math.ceil(rightSpurLen12550/.55);
 const rightSpurWidth12550=t=>returnWidth*(1-.72*smoothStepJS(.25,1,t));
 const rightSpurPoint12550=(t,across,y)=>{
  const v=rightSpurCurve12550.getPointAt(t),dir=rightSpurCurve12550.getTangentAt(t),n=v3(-dir.z,0,dir.x).normalize();
  v.z=Math.min(0,v.z);v.addScaledVector(n,across);v.y=y;return v;
 };
 const rightSpurTerrain12550=(t,across)=>{
  const q=logicalPoint(gateRoot.localToWorld(rightSpurPoint12550(t,across,0)),CITY_GATE_S);
  const ss=-q.z,d=Math.max(0,q.x-center(ss)-half(ss));
  return landY(ss,1,d);
 };
 const rightSpurGround12550=t=>Math.min(...[-1,-.5,0,.5,1].map(a=>rightSpurTerrain12550(t,a*rightSpurWidth12550(t))))-.045;
 const rightSpurH12550=Math.max(1.05,crest(outer)-rightSpurGround12550(0));
 const rightSpurTop12550=t=>{
  const natural=rightSpurGround12550(t)+rightSpurH12550*(1-smoothStepJS(.05,.95,t))-.46*smoothStepJS(.77,1,t);
  return crest(outer)+(natural-crest(outer))*smoothStepJS(.009,.075,t);
 };
 const rightSpurBase12550=t=>{
  const natural=Math.min(rightSpurGround12550(t)-.70,rightSpurTop12550(t)-.43);
  return gateSpec.bottom+(natural-gateSpec.bottom)*smoothStepJS(.015,.11,t);
 };
 {
  const P=[],UV=[],I=[],stride=4;
  for(let j=0;j<=rightSpurN12550;j++){
   const t=j/rightSpurN12550,w=rightSpurWidth12550(t),base=rightSpurBase12550(t),top=rightSpurTop12550(t);
   for(const [cross,y] of [[-w,base],[-w,top],[w,top],[w,base]]){
    const point=rightSpurPoint12550(t,cross,y);P.push(...point.toArray());UV.push((outer-.65+rightSpurLen12550*t)*.49,y*.53);
   }
   if(j<rightSpurN12550)for(let k=0;k<stride;k++){const a=j*stride+k,b=j*stride+(k+1)%stride;I.push(a,a+stride,b,a+stride,b+stride,b);}
  }
  // The terminal cap is buried below every sampled cross-section,
  // not exposed as a new vertical silhouette.
  const k=rightSpurN12550*stride;I.push(0,1,2,0,2,3,k,k+2,k+1,k,k+3,k+2);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));geo.setIndex(I);geo.computeVertexNormals();geo.computeBoundingSphere();
  const o=new THREE.Mesh(geo,gateFacade);gateRoot.add(o);
  // Physical merlons continue from the existing two rails then gradually
  // reduce to the hillside. No independent hovering crenellation boxes.
  for(const side of [-1,1]){
   const end=rightSpurLen12550*.83,geo=makeCrenellatedParapet({start:.60,end,origin:-2*outer+.65,width:.64,low:.39,high:1.05,point:(dist,offset,y)=>{const t=dist/rightSpurLen12550,scale=1-smoothStepJS(.28,.83,t);return rightSpurPoint12550(t,side*(rightSpurWidth12550(t)-.30)+offset*scale,rightSpurTop12550(t)+y*scale);}});
   gateRoot.add(new THREE.Mesh(geo,grey));
  }
 }
 // A weathered, engraved light-grey stone tablet inset into the masonry.
 const tabletMaterial=new THREE.MeshStandardMaterial({map:cityGatePlaqueMaps[2],roughness:.99,metalness:0});
 const tabletY=gateSpec.spring+gateSpec.rise+1.30,tabletZ=gateSpec.depth*.5;
 stoneBox(gateRoot,plaque,0,tabletY,tabletZ-.018,5.02,1.26,.28);
 mesh(new THREE.PlaneGeometry(4.80,1.14),tabletMaterial,gateRoot,0,tabletY,tabletZ+.127);
 for(const side of [-1,1])lantern(gateRoot,side*(gateSpec.inner+.43),2.48,-gateSpec.depth*.5-.36,.68,false,false);
 gateRoot.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 architectureStats.cityEntry={at:CITY_GATE_S,name:CITY_GATE_NAME,externalPlaque:true,carvedStoneCalligraphy:true,openRiver:true,waterGate:true,connectedBanks:2,stoneColor:"irregular natural gray/gray-brown stone with aged lime mortar",wallWidth:outer*2,archWidth:gateSpec.inner*2,archHeight:gateSpec.spring+gateSpec.rise,wallCentralHeight:gateSpec.top,countryEnd:CITY_GATE_S};
 architectureStats.marshRamparts=[];
 architectureStats.townRamparts=ramparts.map(q=>({...q,length:q.end-q.start,curved:true,continuousCrenellations:true,setback:off+(q.side<0?2:0)}));
 architectureStats.cityEntry.leftInteriorReturn={curve:true,turnBegins:-leftCut,joinsRoute:leftReturnS,length:retCurve.getLength(),outerEdgeAligned:true,citySideOnly:true};architectureStats.cityEntry.leftSpur={winding:true,slopeTaper:true,length:spurLen,origin:retCurve.getPoint(leftSpurStartT).toArray(),end:leftSpurCurve.getPoint(1).toArray(),buriedTip:true,citySideOnly:true};architectureStats.cityEntry.rightSpur={winding:true,slopeTaper:true,length:rightSpurLen12550,origin:rightSpurCurve12550.getPointAt(0).toArray(),end:rightSpurCurve12550.getPointAt(1).toArray(),buriedTip:true,citySideOnly:true};architectureStats.cityEntry.upperPlaque="雲水城";architectureStats.cityEntry.towerIntegrated=true;architectureStats.cityEntry.towerStyle='Jiangnan reference: muted red open colonnade with pale lime-plaster lower hall, upper lattice and pale calligraphy plaque, two raised gray-tile roofs with pale ridge accents';architectureStats.cityEntry.roofs=roofStats;architectureStats.cityEntry.latticeBatched=true;
 // Close the far side of the town with the wall approaching the existing
 // 184m stone bridge, leaving its river passage and bank approaches open.
 const endS=2188;
 for(const side of [-1,1]){
  const inner=half(endS)+8,outer=half(endS)+wallOffset(endS,side)+wallThickness*.5,L=outer-inner;
  const wing=new THREE.Group();wing.position.copy(loc(endS,0,0));placeRingObject(wing);scene.add(wing);districtGroups.push({p:wing,s:mod(endS,ROUTE_LENGTH)});
  const base=landY(endS,side,8)-.4,top=wallTop(endS,side),x=side*(inner+L*.5);
  stoneBox(wing,grey,x,(base+top)/2,0,L,top-base,wallThickness);
  for(const z of [-wallThickness/2+.30,wallThickness/2-.30])wing.add(new THREE.Mesh(makeCrenellatedParapet({start:x-L/2,end:x+L/2,width:.60,point:(xx,dd,yy)=>v3(xx,top+yy,z+dd)}),grey));
 }
 p.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});return p;
})();
const templeSoilCanvas=document.createElement('canvas');templeSoilCanvas.width=templeSoilCanvas.height=512;{
 const ctx=templeSoilCanvas.getContext('2d'),im=ctx.createImageData(512,512);let seed0=146827;const r=()=>{seed0=(1664525*seed0+1013904223)>>>0;return seed0/4294967296};
 const grids=[9,23,47].map(n=>({n,a:Float32Array.from({length:n*n},r)}));
 function value(o,x,y){const a=x*o.n/512,b=y*o.n/512,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,ux=u*u*(3-2*u),vy=v*v*(3-2*v),at=(x,y)=>o.a[(y%o.n)*o.n+x%o.n];return (at(i,j)*(1-ux)+at(i+1,j)*ux)*(1-vy)+(at(i,j+1)*(1-ux)+at(i+1,j+1)*ux)*vy;}
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){const v=value(grids[0],x,y)*.55+value(grids[1],x,y)*.29+value(grids[2],x,y)*.16,mix=clamp((v-.23)/.54,0,1),grain=.78+.37*r(),i=(y*512+x)*4;im.data[i]=(147+45*mix)*grain;im.data[i+1]=(140+36*mix)*grain;im.data[i+2]=(101+20*mix)*grain;im.data[i+3]=255;}
 ctx.putImageData(im,0,0);for(let i=0;i<3300;i++){const x=r()*512,y=r()*512,d=1+r()*4;ctx.fillStyle=i%7===0?'rgba(91,78,49,.25)':i%4===0?'rgba(193,158,83,.24)':'rgba(103,121,68,.28)';ctx.beginPath();ctx.ellipse(x,y,d,.6+r()*1.2,r()*TAU,0,TAU);ctx.fill();}
}
const templeGroundMap=new THREE.CanvasTexture(templeSoilCanvas);templeGroundMap.colorSpace=THREE.SRGBColorSpace;templeGroundMap.wrapS=templeGroundMap.wrapT=THREE.RepeatWrapping;templeGroundMap.anisotropy=4;
const templeGroundMaterial=new THREE.MeshStandardMaterial({vertexColors:true,map:templeGroundMap,bumpMap:templeGroundMap,bumpScale:.055,side:THREE.DoubleSide,roughness:1});
templeGroundMaterial.onBeforeCompile=sh=>{sh.vertexShader='varying vec3 gardenSoilWorld;\n'+sh.vertexShader;sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n gardenSoilWorld=(modelMatrix*vec4(position,1.)).xyz;');sh.fragmentShader='varying vec3 gardenSoilWorld;\n'+sh.fragmentShader;sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n vec2 q=gardenSoilWorld.xz;float clump=.53+.21*sin(q.x*.46+q.y*.37+sin(q.y*.17))+.17*cos(q.x*.28-q.y*.71)+.08*sin(q.x*1.44+q.y*1.86);float soilPatch=smoothstep(.31,.67,clump);diffuseColor.rgb=mix(diffuseColor.rgb*.62,diffuseColor.rgb*vec3(1.20,1.13,.85),soilPatch);');};templeGroundMaterial.customProgramCacheKey=()=> 'temple-unrepeated-soil1251';templeGroundMaterial.userData.noTerrainBounce=true;
// Exact y of the adjacent Willow mesh boundary, then blend back to
// the authored temple slope by 349m. The actual cart road stays unmodified.
function templeJoinedSlopeY(ss,side,d){
 const grid=[2.5,3.5,4.8,6,7.75,9.4,12,15],idx=grid.findIndex(v=>v>=d),hi=grid[Math.max(1,idx)],lo=grid[Math.max(0,idx-1)];
 const h=v=>naturalBankY(345,side,v)+(v>=7.75?.045:0)-.020;
 const terminal=h(lo)+(h(hi)-h(lo))*clamp((d-lo)/(hi-lo),0,1);
 const current=landY(ss,side,d)+.041;
 return current+(terminal-(landY(345,side,d)+.041))*(1-smoothStepJS(345,349,ss));
}
// Temple hillside: grass and golden leaf litter over the landscaped slope,
// with the masonry retained only at the lower retaining edge and paths.
for(const side of [-1,1]){
 const P=[],C=[],UV=[],I=[],N=side===1?185:225,M=24,start=side===1?365:345,end=457.5;
 for(let j=0;j<=N;j++){const ss=start+(end-start)*j/N;for(let k=0;k<=M;k++){
  const d=3.15+k/M*11.85,pt=ringPoint(loc(ss,side*(half(ss)+d),templeJoinedSlopeY(ss,side,d)));P.push(...pt.toArray());UV.push(d*.52,ss*.31);
  const leaf=.5+.25*Math.sin(ss*.19+d*.72)+.15*Math.cos(ss*.37-d*1.27)+.10*Math.sin(ss*.85+d*1.92),soil=.5+.5*Math.sin(ss*.31+d*.76)*Math.cos(ss*.26-d*.74),col=new THREE.Color('#657642').lerp(new THREE.Color('#8c7551'),soil*.60).lerp(new THREE.Color('#c5a64e'),leaf*.72);C.push(col.r,col.g,col.b);if(j<N&&k<M){const a=j*(M+1)+k,b=a+M+1;I.push(a,b,a+1,b,b+1,a+1);}
 }}
 if(side===1){sealLandscapeEdge12524(P,UV,I,C,Array.from({length:N+1},(_,j)=>j*(M+1)),side,-1);sealLandscapeEdge12524(P,UV,I,C,Array.from({length:N+1},(_,j)=>j*(M+1)+M),side,1);}
 else{const ids=[];for(let j=0;j<=N;j++)if(start+(end-start)*j/N>=435)ids.push(j*(M+1));sealLandscapeEdge12524(P,UV,I,C,ids,side,-1);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,templeGroundBlend(templeGroundMaterial,'templeBlendUV.x/.52',side));o.receiveShadow=false;o.castShadow=false;scene.add(o);
}
// Peach orchard paths pass through grass, not bare stone terraces.
for(const side of [-1,1]){
 const P=[],UV=[],I=[],N=285,M=32;
 for(let j=0;j<=N;j++){const ss=462.5+143.0*j/N;for(let k=0;k<=M;k++){const off=3.6+24.5*k/M,pt=ringPoint(loc(ss,side*(half(ss)+off),landY(ss,side,off)+.047));P.push(...pt.toArray());UV.push(off*.47,ss*.35);if(j<N&&k<M){const a=j*(M+1)+k,b=a+M+1;I.push(a,b,a+1,b,b+1,a+1);}}}
 if(side<0){
  // The orchard's accepted surface stays exactly where it was. Close only
  // its inner edge and the exit face next to the following bridge.
  sealLandscapeEdge12524(P,UV,I,null,Array.from({length:N+1},(_,j)=>j*(M+1)),side,-1);
  sealLandscapeEdge12524(P,UV,I,null,Array.from({length:M+1},(_,i)=>N*(M+1)+i),side,0,1);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,peachWithLitter(new THREE.MeshStandardMaterial({map:groundPattern,color:'#a6b57d',side:THREE.DoubleSide,roughness:1})));o.receiveShadow=true;scene.add(o);
}
// Exposed constructed embankments get irregular embedded rubble courses.
const slopeRockFields=[];
for(const side of [-1,1])for(const [start,end] of [[845,1080],[1294,1340]])for(let from=start;from<end;from+=45){
 const to=Math.min(end,from+45),items=[];for(let ss=from;ss<to;ss+=.64+rr(-.15,.24)){if(docks.some(d=>d.side===side&&Math.abs(d.s-ss)<4.6)||bridgeSites.some(b=>Math.abs(b-ss)<5))continue;for(let j=0;j<5;j++){const off=4.2+j*.65+rr(-.17,.17);items.push({ss:ss+rr(-.14,.14),off});}}
 const rock=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),m.rock,items.length),o=new THREE.Object3D();items.forEach((q,i)=>{o.position.copy(ringPoint(loc(q.ss,side*(half(q.ss)+q.off),landY(q.ss,side,q.off)-.10)));o.rotation.set(rr(-.28,.28),yawFor(q.ss)+rr(-.45,.45),rr(-.25,.25));o.scale.set(rr(.25,.49),rr(.20,.38),rr(.32,.53));o.updateMatrix();rock.setMatrixAt(i,o.matrix);});rock.instanceMatrix.needsUpdate=true;rock.computeBoundingSphere();rock.receiveShadow=true;rock.castShadow=true;architectureStats.removedSlopePolygonRocks12523=(architectureStats.removedSlopePolygonRocks12523||0)+items.length;rock.dispose();rock.geometry.dispose();
}
// Low grass tussocks and rounded shrub foliage cover exposed sloping
// riverbanks, placed against the actual terrain rather than at a flat height.
const slopePlantFields=[];
const slopeGrassGeo=(()=>{
 const P=[],C=[],I=[];
 for(let i=0;i<12;i++){const a=i*2.39996323,h=.16+.30*(.5+.5*Math.sin(i*2.67)),r=.10+.09*Math.sin(i*1.7)**2,w=.025+.018*Math.sin(i*.95)**2,col=new THREE.Color(i%3?'#718345':'#94a052'),base=P.length/3;
  for(let j=0;j<=2;j++){const t=j/2,xx=Math.cos(a)*r*t*t,zz=Math.sin(a)*r*t*t,yy=h*(t-.30*t*t*t),ww=w*(1-t*.94);for(const sign of [-1,1]){P.push(xx+sign*Math.sin(a)*ww,yy,zz-sign*Math.cos(a)*ww);C.push(col.r,col.g,col.b);}if(j<2){const n=base+j*2;I.push(n,n+1,n+2,n+1,n+3,n+2);}}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();return g;
})();
const slopeGrassMat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:1});
function slopePlants(start,end,side){
 const items=[];for(let ss=start;ss<end;ss+=1.12+rr(0,.8)){if(docks.some(d=>d.side===side&&Math.abs(d.s-ss)<4)||bridgeSites.some(b=>Math.abs(b-ss)<5))continue;const isTemple=ss>=348&&ss<=456;for(let j=0;j<(isTemple?13:7);j++)items.push({ss:ss+rr(-.64,.64),off:isTemple?rr(3.45,7.65):rr(1.1,6.8)});}
 const o=new THREE.InstancedMesh(slopeGrassGeo,slopeGrassMat,items.length),ob=new THREE.Object3D();items.forEach((q,i)=>{const y=naturalReach(q.ss)>.04?naturalBankY(q.ss,side,q.off):landY(q.ss,side,q.off)+(q.ss>=348&&q.ss<=456?.045:0);ob.position.copy(ringPoint(loc(q.ss,side*(half(q.ss)+q.off-(naturalReach(q.ss)>.04?shoreTongue(q.ss,side,q.off):0)),y+.015)));ob.rotation.y=rr(0,TAU);ob.scale.setScalar(rr(.62,1.46)*(side<0&&q.ss>=348&&q.ss<=456?.70:1));ob.updateMatrix();o.setMatrixAt(i,ob.matrix);});o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.receiveShadow=true;if(start>=845&&end<=1080){o.dispose();}else{scene.add(o);slopePlantFields.push({o,s:(start+end)*.5});}
}
for(const side of [-1,1])for(const [a,b] of [[350,450],[465,605],[845,1080],[1280,1395],[1560,1930]])for(let ss=a;ss<b;ss+=48)slopePlants(ss,Math.min(b,ss+48),side);
// Three-dimensional fine grasses rise from continuous turf, in irregular
// overlapping clumps with short new tips and taller outward-curving blades.
function mapleSlopeUnderstory12523(){
 let seed0=12523431;const r=()=>{seed0=(Math.imul(seed0,1664525)+1013904223)>>>0;return seed0/4294967296;};
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=256;const ctx=canvas.getContext('2d');
 // Three individually shaped broad grass/weed clumps. Several light ochre
 // tips, overlapping blades and empty spaces, not a flat rectangle.
 for(let v=0;v<3;v++){
  ctx.save();ctx.translate(256*v,0);ctx.beginPath();ctx.rect(2,0,252,256);ctx.clip();
  for(let j=0;j<45+v*5;j++){
   const root=86+r()*84,base=248-r()*6,spread=(r()-.5)*212,tip=128+spread,h=38+r()*186*(v===0?.69:v===1?.86:1),top=base-h,width=(3+r()*6)*(v===2?1.30:1)*.48,bend=root+spread*.28,y=base-h*.63;
   const grad=ctx.createLinearGradient(root,base,tip,top);grad.addColorStop(0,'#485d2e');grad.addColorStop(.55,['#708346','#7c934e','#65833f','#91a75e','#738849'][j%5]);grad.addColorStop(1,j%8===0?'#b4ae71':'#a1b473');ctx.fillStyle=grad;
   ctx.beginPath();ctx.moveTo(root-width*.5,base);ctx.quadraticCurveTo(bend-width,y,tip,top);ctx.quadraticCurveTo(bend+width,y+9,root+width*.5,base);ctx.closePath();ctx.fill();
  }
  ctx.restore();
 }
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
 const mt=new THREE.MeshStandardMaterial({map:tex,side:THREE.DoubleSide,alphaTest:.16,roughness:1,color:'#ece9d8'});
 // Treat crossed grass leaf cards as one upright tuft for diffuse lighting.
 // Preserve foliage alpha/texture, placement, and regular shadow reception.
 mt.onBeforeCompile=sh=>{
  sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec3 tuftUp=normalize((viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz);
   normal=normalize(mix(normal,tuftUp,0.80));`);
 };
 mt.customProgramCacheKey=()=> 'maple-understory-tuft-light12549';
 scene.updateMatrixWorld(true);
 const all=[];scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.visible&&o.geometry?.attributes.position&&!o.userData.mapleNarrowPath12523&&(o.userData.terrainStrip||o.material?.userData?.mapleTurf12523||o.material?.customProgramCacheKey?.().includes('_lotus-maple-dapple1252')))all.push(o);});
 const boxes=new Map();for(const o of all){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();boxes.set(o,o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}
 const ray=new THREE.Raycaster(),down=v3(0,-1,0);ray.far=28;let count=0,rootCount=0,misses=0;const distBins=[0,0,0,0,0],rootStats=[];
 for(const side of [-1,1])for(let from=1080;from<1318;from+=20){
  const end=Math.min(1318,from+20),P=[],UV=[],I=[],roots=emitters.filter(e=>e.mapleFall12522&&e.side===side&&e.s>=from-13&&e.s<end+13);
  const surface=(at,d)=>{
   const pt=ringPoint(loc(at,side*(half(at)+d),20)),cand=all.filter(o=>{const b=boxes.get(o);return pt.x>=b.min.x&&pt.x<=b.max.x&&pt.z>=b.min.z&&pt.z<=b.max.z;});
   ray.set(pt,down);const hits=ray.intersectObjects(cand,false);
   return hits.length?hits[0].point.y:null;
  };
  const allowed=(ss,d,w)=>ss>=1080&&ss<=1318&&d>1.95+w*.55&&d<28-w*.55&&!mapleAccessBlocked12523(ss,side,d,w*.60);
  const add=(ss,d,w,h,variant)=>{
   if(!allowed(ss,d,w))return;
   const root=roots.some(e=>Math.hypot(ss-e.s,d-(Math.abs(e.x)-half(e.s)))<5.5),y=surface(ss,d);if(y===null){misses++;return;}
   const base=ringPoint(loc(ss,side*(half(ss)+d),y-.018)),yaw=yawFor(ss)+r()*PI,verts=[];
   for(let k=0;k<2;k++){
    const angle=yaw+k*PI*.5,axis=v3(Math.cos(angle),0,Math.sin(angle)),ends=[base.clone().addScaledVector(axis,-w*.5),base.clone().addScaledVector(axis,w*.5)];
    for(const pt of ends){const v=logicalPoint(pt,ss),at=-v.z,off=Math.abs(v.x-center(at))-half(at);if(!allowed(at,off,.02))return;const yy=surface(at,off);if(yy===null){misses++;return;}pt.y=yy-.018;}
    verts.push(ends);
   }
   const u0=(variant*256+3)/768,u1=((variant+1)*256-3)/768;
   for(const [a,b] of verts){const i=P.length/3;P.push(...a.toArray(),...b.toArray(),a.x,a.y+h*.83,a.z,b.x,b.y+h*.83,b.z);UV.push(u0,0,u1,0,u0,1,u1,1);I.push(i,i+1,i+2,i+1,i+3,i+2);}
   count++;if(root)rootCount++;distBins[d<4?0:d<8?1:d<13?2:d<20?3:4]++;
  };
  // Stronger coverage of the visible bank slope; wider spacing further
  // uphill. Each seed generates a small irregular patch of varied weeds.
  for(let i=0;i<158;i++){
   const ss=from+r()*(end-from),d=i<68?2.45+r()*4.45:i<122?6.6+r()*8.0:14.3+r()*12.8;
   const fade=smoothStepJS(1080,1095,ss)*(1-smoothStepJS(1299,1318,ss)),patch=.50+.27*Math.sin(ss*.31+d*.68)+.21*Math.cos(ss*.73-d*.83);
   if(r()>fade*(.46+.51*patch))continue;
   const n=2+Math.floor(r()*4);
   for(let k=0;k<n;k++){
    const x=ss+(r()-.5)*1.6,b=d+(r()-.5)*1.8,w=.48+r()*.69,h=.29+r()*.50;
    add(x,b,w,h,Math.floor(r()*3));
   }
  }
  for(const e of roots.filter(t=>t.s>=from&&t.s<end)){
   const d=Math.abs(e.x)-half(e.s),before=count;
   for(let k=0;k<25;k++){const a=r()*TAU,R=.70+r()*4.8;add(e.s+Math.cos(a)*R,d+Math.sin(a)*R,.52+r()*.65,.30+r()*.43,Math.floor(r()*3));}
   rootStats.push({s:e.s,d,count:count-before});
  }
  if(I.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();const o=new THREE.Mesh(g,mt);o.receiveShadow=true;o.castShadow=false;scene.add(o);slopePlantFields.push({o,s:(from+end)*.5});}
 }
 architectureStats.mapleUnderstory12523={count,rootCount,distBins,rootStats,misses,planes:count*2,triangles:count*4,groundMeshes:all.length};
}
const woodlandMaplePaths12524=mapleNarrowWalk12524();
magnoliaGroundPetals12524(woodlandMaplePaths12524);
mapleSlopeUnderstory12523();
const willowMeadowFields=[];let willowGrassClumps=0;
{
 const saved=seed,material=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.92});
 material.onBeforeCompile=sh=>{sh.uniforms.grassClock=windClock;sh.uniforms.grassGust=windGust;sh.vertexShader='uniform float grassClock,grassGust;\n'+sh.vertexShader;sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float blade=position.y*position.y;float ph=instanceMatrix[3].x*.72+instanceMatrix[3].z*.67;transformed.x+=blade*(.13+.30*grassGust)*sin(grassClock*1.8+ph);transformed.z+=blade*.09*cos(grassClock*1.5+ph);');};material.customProgramCacheKey=()=> 'willow-meadow9913';
 const geos=[];
 for(let variant=0;variant<3;variant++){
  const P=[],C=[],I=[],N=variant===2?15:11;
  for(let i=0;i<N;i++){const a=rr(0,TAU),height=rr(.10,.25)*(variant===2?1.65:variant===1?1.12:.78),lean=rr(.035,.16),width=rr(.007,.017),x0=rr(-.13,.13),z0=rr(-.13,.13),col=new THREE.Color(['#77964b','#93ab5e','#506f37','#6b8d40','#8ea34e'][i%5]),base=P.length/3;
   for(let j=0;j<=4;j++){const t=j/4,x=x0+Math.cos(a)*lean*t*t,y=height*(t-.19*t*t*t),z=z0+Math.sin(a)*lean*t*t,w=width*Math.pow(1-t,.72)+.0006;for(const side of [-1,1]){P.push(x+Math.sin(a)*w*side,y,z-Math.cos(a)*w*side);const shade=.60+.45*t;C.push(col.r*shade,col.g*shade,col.b*shade);}if(j<4){const q=base+j*2;I.push(q,q+1,q+2,q+1,q+3,q+2);}}
  }const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();geos.push(g);
 }
 for(const side of [-1,1])for(let from=183;from<343;from+=18){
  const end=Math.min(343,from+18),sets=[[],[],[]],ob=new THREE.Object3D();
  for(let i=0;i<680;i++){const at=rr(from,end),off=rr(.22,8.4),patch=.50+.26*Math.sin(at*.43+off*.76+side)+.22*Math.cos(at*.19-off*1.91),edge=1-smoothStepJS(5.4,8.4,off);
   if(docks.some(d=>d.side===side&&Math.abs(d.s-at)<(off<1.5?3.4:1.5))||bridgeSites.some(b=>Math.abs(b-at)<2.5))continue;
   const fade=willowReach(at);if(rnd()>(.23+.68*patch)*(.55+.45*edge)*fade)continue;
   const variant=off<1.65&&rnd()<.45?2:rnd()<.55?0:1;sets[variant].push({at,off});
  }
  for(let v=0;v<3;v++){const rows=sets[v];if(!rows.length)continue;const m=new THREE.InstancedMesh(geos[v],material,rows.length);
   rows.forEach((q,i)=>{const actual=q.off-shoreTongue(q.at,side,q.off);ob.position.copy(ringPoint(loc(q.at,side*(half(q.at)+actual),naturalBankY(q.at,side,q.off)+(q.off>=7.75?.045:0)+.003)));ob.rotation.set(rr(-.1,.1),rr(0,TAU),rr(-.10,.1));const scale=rr(.75,1.36);ob.scale.set(scale*rr(.85,1.25),scale*rr(.75,1.45),scale*rr(.85,1.25));ob.updateMatrix();m.setMatrixAt(i,ob.matrix);});m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();m.receiveShadow=true;scene.add(m);willowMeadowFields.push({o:m,s:(from+end)*.5});willowGrassClumps+=rows.length;
  }
 }
 // Exact Willow Bank grass geometry with more widely separated clumps,
 // keeping the lotus promenades and dock paths clear.
 seed=125200842;
 for(const side of [-1,1])for(let from=849;from<1104;from+=24){
  const end=Math.min(1104,from+24),sets=[[],[],[]],ob=new THREE.Object3D();
  for(let i=0;i<310;i++){
   const at=rr(from,end),off=rr(.22,10.4);
   const pathLo=side>0?2.8:2.0,pathHi=pathLo+(side>0?2.8:2.);
   if(off>pathLo-.22&&off<pathHi+.22||docks.some(d=>d.side===side&&Math.abs(d.s-at)<4.5)||bridgeSites.some(b=>Math.abs(b-at)<4.2))continue;
   const patch=.46+.28*Math.sin(at*.43+off*.76+side)+.18*Math.cos(at*.19-off*1.91);
   const fade=smoothStepJS(849,870,at)*(1-smoothStepJS(1085,1104,at));
   if(rnd()>(.18+.63*patch)*(.70+.30*(1-smoothStepJS(6.3,10.4,off)))*fade)continue;
   sets[off<1.65&&rnd()<.42?2:rnd()<.62?0:1].push({at,off});
  }
  for(let v=0;v<3;v++){
   const rows=sets[v];if(!rows.length)continue;const m=new THREE.InstancedMesh(geos[v],material,rows.length);
   rows.forEach((q,i)=>{ob.position.copy(ringPoint(loc(q.at,side*(half(q.at)+q.off),landY(q.at,side,q.off)+.062)));ob.rotation.set(rr(-.08,.08),rr(0,TAU),rr(-.08,.08));const sc=rr(.72,1.28);ob.scale.set(sc*rr(.82,1.18),sc*rr(.76,1.24),sc*rr(.82,1.18));if(q.off>(side>0?.28:.35)&&q.off<2.06)ob.scale.setScalar(0);ob.updateMatrix();m.setMatrixAt(i,ob.matrix);});
   m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();m.receiveShadow=true;scene.add(m);willowMeadowFields.push({o:m,s:(from+end)*.5});
  }
 }
 seed=saved;
}
// Lotus natural slope restoration: actual visible grass and small rounded
// shrub clusters rooted in the existing terrain, not a strip or a fake
// retaining wall. No change to landY, existing 3D trees or distant canopy.
const lotusUnderstoryFields12524=[];
function lotusSlopeUnderstory12524(){
 let rng=125240843;const r=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296;};
 const mats=[
  new THREE.MeshStandardMaterial({map:mapleVergeGrassTex12522,side:THREE.DoubleSide,alphaTest:.27,roughness:.98,color:'#fff8de'}),
  new THREE.MeshStandardMaterial({map:lotusWoodlandTex,side:THREE.DoubleSide,alphaTest:.22,roughness:.97,color:'#f1edcb'})
 ];
 mats.forEach((mt,kind)=>{
  const prior=mt.onBeforeCompile;mt.onBeforeCompile=sh=>{
   prior.call(mt,sh);
   sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    float grassLum=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
    float grassLift=smoothstep(.025,.25,grassLum);
    vec3 grassSoft=mix(vec3(.22,.25,.125),vec3(.40,.43,.245),grassLift);
    diffuseColor.rgb=mix(diffuseColor.rgb,grassSoft,${kind?'.28':'.43'});
   `);
   sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.12,.13,.08);');
  };mt.customProgramCacheKey=()=> 'lotus-fine-meadow12530-'+kind;
 });
 scene.updateMatrixWorld(true);
 const surfaces=[];scene.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||!o.visible||!o.geometry?.attributes.position)return;
  if(o.userData.terrainStrip||o.material?.userData?.mapleTurf12523){
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();surfaces.push({o,box:o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)});
  }
 });
 const ray=new THREE.Raycaster(),down=v3(0,-1,0);ray.far=30;
 function ground(at,side,d){
  const pt=ringPoint(loc(at,side*(half(at)+d),20)),objects=surfaces.filter(q=>pt.x>=q.box.min.x&&pt.x<=q.box.max.x&&pt.z>=q.box.min.z&&pt.z<=q.box.max.z).map(q=>q.o);
  ray.set(pt,down);const hits=ray.intersectObjects(objects,false);
  return hits.length?hits[0].point.y:null;
 }
 const stats={grass:0,shrubs:0,triangles:0,misses:0,bands:[0,0,0],groups:0};
 // The terrace is level but the inland edge climbs into the natural bank.
 // Keep the people on the flat riverside shelf, testing their full idle
 // walking area against the same authored terrain used by grass placement.
 const pavilionAudit=[];
 for(const q of townPeople){
  const info=q.o.userData.lotusPavilionResident;if(!info)continue;
  const h=q.o,p=h.parent,{ss,side}=info,deckY=p.position.y+.105;
  let best=null;
  for(const x of [-side*.68,-side*.95,-side*1.20]){
   let highest=-Infinity,valid=true;
   for(const dx of [-.18,0,.18])for(const dz of [-.23,0,.42]){
    const pt=p.localToWorld(v3(x+dx,.105,h.position.z+dz)),logical=logicalPoint(pt,ss),at=-logical.z,d=Math.abs(logical.x-center(at))-half(at),g=ground(at,side,d);
    if(g===null){valid=false;continue;}highest=Math.max(highest,g);
   }
   if(valid&&(!best||highest<best.highest))best={x,highest};
   if(valid&&highest<=deckY-.035)break;
  }
  if(best){
   h.position.x=best.x;h.position.y=Math.max(.105,best.highest-p.position.y+.025);
   q.rig.span=.18;q.rig.axisX=0;q.rig.axisZ=1;
   pavilionAudit.push({ss,side,x:best.x,footY:p.position.y+h.position.y,terrain:best.highest});
  }
 }
 architectureStats.lotusPavilionFooting12531=pavilionAudit;

 function allowed(ss,side,d,pad){
  if(ss<843||ss>1087||d<2.18+pad||d>19.1-pad)return false;
  if(side>0&&Math.abs(ss-923)<15+pad&&d<20)return false;
  return !mapleAccessBlocked12523(ss,side,d,pad);
 }
 for(let from=843;from<1087;from+=36){
  const end=Math.min(1087,from+36),bins=[{P:[],UV:[],I:[]},{P:[],UV:[],I:[]}];
  function add(ss,side,d,w,h,kind){
   if(!allowed(ss,side,d,w*.57))return;
   const y=ground(ss,side,d);if(y===null){stats.misses++;return;}
   const base=ringPoint(loc(ss,side*(half(ss)+d),y-.018)),eye=ringPoint(loc(ss-22,0,3.85)),approach=base.clone().sub(eye);
   approach.y=0;approach.normalize();const axis0=v3(-approach.z,0,approach.x),yaw=Math.atan2(axis0.z,axis0.x)+(r()-.5)*.28,variant=Math.floor(r()*3),u0=kind?(variant*1774/3+2)/1774:0,u1=kind?((variant+1)*1774/3-2)/1774:1,v0=kind?1-837/887:0,v1=kind?1-574/887:1;
   const B=bins[kind],ends=[];
   for(let k=0;k<(kind?1:2);k++){
    const angle=yaw+k*PI*.5,axis=v3(Math.cos(angle),0,Math.sin(angle)),a=base.clone().addScaledVector(axis,-w*.5),b=base.clone().addScaledVector(axis,w*.5);
    for(const pt of [a,b]){const logical=logicalPoint(pt,ss),at=-logical.z,off=Math.abs(logical.x-center(at))-half(at);if(!allowed(at,side,off,.02))return;const yy=ground(at,side,off);if(yy===null){stats.misses++;return;}pt.y=yy-.018;}
    ends.push([a,b]);
   }
   for(const [a,b] of ends){const i=B.P.length/3;B.P.push(...a.toArray(),...b.toArray(),a.x,a.y+h,a.z,b.x,b.y+h,b.z);B.UV.push(u0,v0,u1,v0,u0,v1,u1,v1);B.I.push(i,i+1,i+2,i+1,i+3,i+2);}
   if(kind)stats.shrubs++;else stats.grass++;
   stats.bands[d<7.5?0:d<12.8?1:2]++;
  }
  for(const side of [-1,1])for(let i=0;i<63;i++){
   const ss=from+r()*(end-from),d=i<32?2.8+r()*4.7:i<51?7.5+r()*5.3:12.8+r()*6.0;
   const fade=smoothStepJS(843,859,ss)*(1-smoothStepJS(1074,1087,ss));
   const patch=.52+.26*Math.sin(ss*.31+d*.67+side)+.18*Math.cos(ss*.71-d*.80);
   if(r()>fade*(.45+.50*patch))continue;
   for(let k=0,n=1+Math.floor(r()*2);k<n;k++)add(ss+(r()-.5)*1.85,side,d+(r()-.5)*1.75,.35+r()*.44,.18+r()*.20,0);
   if(r()<.29)add(ss+(r()-.5),side,d+.3+r()*.8,.56+r()*.56,.25+r()*.16,1);
  }
  for(let k=0;k<2;k++){
   const B=bins[k];if(!B.I.length)continue;
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(B.UV,2));g.setIndex(B.I);g.computeVertexNormals();g.computeBoundingSphere();
   const o=new THREE.Mesh(g,mats[k]);o.castShadow=false;o.receiveShadow=k===0;scene.add(o);lotusUnderstoryFields12524.push({o,s:(from+end)*.5});stats.triangles+=B.I.length/3;stats.groups++;
  }
 }
 architectureStats.lotusUnderstory12524=stats;
}
lotusSlopeUnderstory12524();
const templeUndergrowth=[];
{
 const saved=seed,geos=[],mat0=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.94});
 for(let type=0;type<3;type++){
  const P=[],C=[],I=[],palette=['#53713b','#789048','#405e32','#839b53','#496c40'];
  function leaf(a,b,w,col){const d=b.clone().sub(a),axis=v3(-d.z,0,d.x).normalize().multiplyScalar(w),mid=a.clone().lerp(b,.51),i=P.length/3;for(const pt of [a,mid.clone().add(axis),b,mid.clone().sub(axis)]){P.push(...pt.toArray());C.push(col.r,col.g,col.b);}I.push(i,i+1,i+2,i,i+2,i+3);}
  for(let k=0;k<(type===0?9:type===1?18:12);k++){
   const a=k*2.399963+rr(-.18,.18),len=type===0?rr(.36,.61):type===1?rr(.23,.46):rr(.28,.47),h=type===0?rr(.24,.50):rr(.26,.58),col=new THREE.Color(pick(palette)),root=v3(rr(-.07,.07),0,rr(-.07,.07)),point=t=>root.clone().add(v3(Math.cos(a)*len*t,h*(1.45*t-.72*t*t),Math.sin(a)*len*t));
   if(type===0){for(let z=1;z<9;z++){const t=z/10,b=point(t),r=.12*Math.sin(t*PI)**.7;for(const sign of [-1,1]){const tip=b.clone().add(v3(-Math.sin(a)*r*sign+Math.cos(a)*.075,.02,Math.cos(a)*r*sign+Math.sin(a)*.075));leaf(b,tip,.020*(1-.4*t),col.clone().multiplyScalar(rr(.83,1.15)));}leaf(point(t-.1),b,.003,col);}}else{const tip=point(1);leaf(root,tip,type===1?.025:.075,col);}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();geos.push(g);
 }
 for(const side of [-1,1])for(let start=350;start<450;start+=25){const groups=[[],[],[]];
  for(let j=0;j<72;j++){const ss=rr(start,Math.min(450,start+25)),off=rr(3.7,7.45);if(side>0&&Math.abs(ss-397)<7.5)continue;const drift=.5+.30*Math.sin(ss*.38+off*1.67)+.16*Math.cos(ss*.81-off*.85);if(rnd()>drift+.21)continue;
   for(let k=0;k<3;k++){const at=ss+rr(-.58,.58),d=off+rr(-.28,.28);groups[Math.floor(rr(0,3))].push({ss:at,off:d});}}
  for(let i=0;i<3;i++){const rows=groups[i],im=new THREE.InstancedMesh(geos[i],mat0,rows.length),ob=new THREE.Object3D();rows.forEach((q,k)=>{ob.position.copy(ringPoint(loc(q.ss,side*(half(q.ss)+q.off),landY(q.ss,side,q.off)+.055)));ob.rotation.y=rr(0,TAU);ob.scale.set(rr(.68,1.65),rr(.7,1.55),rr(.68,1.65));if(side<0)ob.scale.multiplyScalar(.70);ob.updateMatrix();im.setMatrixAt(k,ob.matrix);});im.instanceMatrix.needsUpdate=true;im.computeBoundingSphere();im.receiveShadow=true;scene.add(im);templeUndergrowth.push({o:im,s:start+12.5});}
 }
 seed=saved;
}
// White cranes, with paired family groups and wide, unhurried flights.
await startupFrame();
const cranes=[],distantFlocks=createDistantFlocks(scene,routeDelta,ringPoint,center);
const craneLanding=(island,j,drift=0)=>{const ss=island.s+(j?1.65:-.55)+drift,off=island.x+(j?.54:-.38)*Math.sign(island.x),ground=Math.max(.015,islandGround(island,ss,off));return {s:ss,off,ground,side:Math.sign(off),island};};
for(const [i,k] of [1,4,6,9,11,13,16,18,20,23].entries()){
 const island=marshIslets[k],phase=rr(0,54),side=Math.sign(island.x),num=i%3===0?2:1;
 const choices=[island,...marshIslets.filter(q=>Math.sign(q.x)!==side).sort((a,b)=>Math.abs(a.s-island.s)-Math.abs(b.s-island.s)).slice(0,2)];
 for(let j=0;j<num;j++){
  const other=marshIslets.filter(q=>Math.sign(q.x)===side&&q!==island&&Math.abs(q.s-island.s)<55).sort((a,b)=>Math.abs(a.s-island.s)-Math.abs(b.s-island.s))[0];
  const route=[choices[0],choices[1],other||choices[0],choices[2]].map((q,k)=>craneLanding(q,j,.35*Math.sin(k*1.9+i)));
  const rig=createCrane(),p=rig.p;p.scale.setScalar(rr(1.47,1.64));
  const craneWorld=(ss,off,y)=>ringPoint(loc(ss,off,y));
  for(const point of route){
   const forageSeed=i*8.73+j*2.36+point.s,planAt=q=>createCraneForage(q.island,q,forageSeed,half,center,craneWorld,yawFor);
   point.forage=planAt(point);
   if(!point.forage){
    // Several old roost sites sit outside the shifted winding channel.
    // Land at the closest wet shelf instead of crossing a dry bank or
    // walking through a timber bridge. Flight easing remains untouched.
    const alternatives=marshIslets.filter(q=>q!==point.island).sort((a,b)=>{
     const score=q=>Math.abs(q.s-point.s)+(Math.sign(q.x)!==point.side?5:0)+(route.some(p=>p!==point&&p.island===q)?28:0);
     return score(a)-score(b);
    });
    for(const island of alternatives){
     const candidate=craneLanding(island,j,.17*Math.sin(forageSeed)),forage=planAt(candidate);
     if(forage){Object.assign(point,candidate,{forage});break;}
    }
   }
  }
  scene.add(p);cranes.push({p,rig,s:island.s,route,phase:phase+j*1.35,posePhase:phase*.37+j*2.74,wingRate:j?1.67:1.43+.055*Math.sin(i*1.7),glideRate:j?.43:.58,flightHeight:j?4.1:4.85,period:54+4*Math.sin(i*1.9),offset:j*.13});
 }
}
function updateNatural(t,viewer){updateCarriages(t,viewer);updateMarshAnglers(t,viewer);distantFlocks.update(t,viewer);updateChestnuts(viewer,t);updatePlumeFluff(viewer,t);
 magnoliaGrove.visible=Math.abs(routeDelta(1335,viewer))<175;lotusWoodlandTrees.visible=Math.abs(routeDelta(960,viewer))<220;lotusFarTreeCards.visible=Math.abs(routeDelta(966,viewer))<260;farGinkgoCards.visible=Math.abs(routeDelta(350,viewer))<200;greenWillows.visible=Math.abs(routeDelta(266,viewer))<165;peachGrove.visible=Math.abs(routeDelta(535,viewer))<165;
 for(const q of templeUndergrowth)streamVisible(q.o,Math.abs(routeDelta(q.s,viewer))<140);for(const q of reedFields){const d=Math.abs(routeDelta(q.s,viewer));streamVisible(q.o,d<120);if(q.o.visible){const near=graphics.level===2?34:graphics.level===1?27:21,mid=graphics.level===2?78:graphics.level===1?62:52;q.o.geometry=d<near?reeds.g:d<mid?shoalReeds.g:farReeds.g;q.o.castShadow=d<mid;}}for(const q of slopePlantFields){const d=Math.abs(routeDelta(q.s,viewer));streamVisible(q.o,d<85);}for(const q of willowMeadowFields)q.o.visible=Math.abs(routeDelta(q.s,viewer))<76;for(const q of lotusUnderstoryFields12524)q.o.visible=Math.abs(routeDelta(q.s,viewer))<108;for(const q of slopeRockFields)q.o.visible=Math.abs(routeDelta(q.s,viewer))<100;
 for(const q of reedEdgeFields){const d=Math.abs(routeDelta(q.s,viewer));streamVisible(q.o,d<105);if(q.o.visible){const near=graphics.level===2?24:graphics.level===1?18:14,mid=graphics.level===2?70:graphics.level===1?58:48;q.o.geometry=d<near?reeds.g:d<mid?shoalReeds.g:farReeds.g;q.o.castShadow=d<mid;}}
 for(const q of farReedFields){const dist=Math.abs(routeDelta(q.s,viewer));streamVisible(q.o,dist<160);if(q.o.visible)q.o.geometry=dist>(graphics.level===2?115:graphics.level===1?85:65)?ultraReeds.g:farReeds.g;}
 for(const q of marshMeshes){const d=Math.abs(routeDelta(q.s,viewer));streamVisible(q.o,d<180);if(q.o.visible&&q.o.material===reedMat){const mid=graphics.level===2?75:graphics.level===1?60:48;q.o.geometry=d<mid?shoalReeds.g:farReeds.g;q.o.castShadow=d<mid;}}
 for(const q of cranes){
  const dist=Math.abs(routeDelta(q.s,viewer));q.p.visible=dist<170;if(!q.p.visible)continue;
  const age=t+q.phase,cycle=Math.floor(age/q.period),time=mod(age,q.period),start=q.route[mod(cycle,q.route.length)],end=q.route[mod(cycle+1,q.route.length)],takeoff=q.period*.54,travel=q.period*.39,raw=clamp((time-takeoff)/travel,0,1),fly=raw>0&&raw<1,prepare=raw===0?smoothStepJS(takeoff-.75,takeoff,time):0;
  // A quick push off the ground precedes a steady crossing. Accelerate
  // over the first couple of strokes and coast down gently for landing.
  const ramp=.075,ease=raw<ramp?raw*raw/(2*ramp*(1-ramp)):raw>1-ramp?1-(1-raw)*(1-raw)/(2*ramp*(1-ramp)):(raw-ramp*.5)/(1-ramp),arc=Math.sin(Math.PI*raw),bend=(q.offset+.9)*Math.sin(Math.PI*ease),ss=start.s+(end.s-start.s)*ease+bend,off=start.off+(end.off-start.off)*ease,ground=start.ground+(end.ground-start.ground)*ease;
  const air=(fly?q.flightHeight*Math.pow(Math.max(0,arc),raw<.5?.82:.98):0),kick=fly?.18*Math.sin(Math.PI*Math.min(1,raw*13)):0;
  q.p.position.copy(ringPoint(loc(ss,off,ground+air+kick+.10*arc*Math.sin(t*.67+q.posePhase))));
  const nextHeading=yawFor(end.s)+end.side*PI/2,oldHeading=yawFor(start.s)+start.side*PI/2;
  const d=ringPoint(loc(end.s,end.off,end.ground)).sub(ringPoint(loc(start.s,start.off,start.ground))),flightYaw=Math.atan2(d.x,d.z);
  let heading=raw===1?nextHeading:oldHeading;
  if(fly||prepare>0){const launch=fly?.42+.58*smoothStepJS(0,.065,raw):prepare*.42,land=smoothStepJS(.88,1,raw);heading=oldHeading+Math.atan2(Math.sin(flightYaw-oldHeading),Math.cos(flightYaw-oldHeading))*launch;heading+=Math.atan2(Math.sin(nextHeading-heading),Math.cos(nextHeading-heading))*land;}
  q.p.rotation.y=heading;poseCrane(q.rig,t,q.posePhase,raw,q.wingRate,q.glideRate,travel,prepare,time-takeoff);
  if(!fly&&prepare===0){
   const stop=raw===1?end:start,plan=stop.forage,rest=q.period-travel-.75;
   const grounded=raw===1?time-(takeoff+travel):time+q.period-(takeoff+travel);
   if(plan&&grounded>=0&&grounded<rest){
    const u=clamp(grounded/rest,0,1),site=plan.sample(u),scale=q.p.scale.x;
    const world=(ss,off,y)=>ringPoint(loc(ss,off,y)),logical=(p,ss)=>{const l=logicalPoint(p,ss),at=-l.z;return {s:at,off:l.x-center(at)};};
    q.p.position.copy(world(site.s,site.off,site.ground));q.p.rotation.y=site.yaw;q.p.updateMatrixWorld(true);
    const feet=craneForageFeet(plan,grounded,rest,scale,world,logical).map(f=>({...f,point:q.p.worldToLocal(f.point)}));
    const peck=plan.peck(u),forward=q.p.localToWorld(v3(0,0,.64)),target=logical(forward,site.s);
    const waterY=riverSurfaceHeight(center(target.s)+target.off,-target.s,t,fluid);
    const targetY=(Math.max(waterY,plan.bed(target))+.012-site.ground)/scale;
    const blend=smoothStepJS(0,.65,grounded)*(1-smoothStepJS(rest-.65,rest,grounded));
    poseCraneWading(q.rig,t,q.posePhase,feet,peck,targetY,blend);
   }
  }
 }


}

// Occasional pedestrians cross the actual stone arch rather than standing
// above the water. Paths and foot height follow the stepped bridge deck.
const bridgeWalkers=[];
for(const bs of bridgeSites){if(bs===CITY_GATE_S)continue;const district=regionAt(bs),base=mod(bs,SECTOR),transition=bs===450,zigzag=bs===LOTUS_BRIDGE_S,n=transition?6:zigzag?6:district===4?3:1;
 for(let i=0;i<n;i++){
  const p=new THREE.Group();p.visible=false;scene.add(p);
  const phase=rr(0,TAU),gender=(district+i+base)%3===0?'woman':'man';
  const rig=idleRig(p,gender,(district+i)%5,rr(1.58,1.73),phase,false,'default',bs===36);rig.span=0;
  if(bs===36)giveUmbrella(rig,bs,2);else if(bs===112)giveLandCape(rig,bs,district+i);
  bridgeWalkers.push({p,rig,bs,lane:i%2?.57:-.38,phase:transition?i*5.7:zigzag?i*12.1:rr(0,28),period:transition?34.2:zigzag?86:rr(32,46),duration:transition?22.5:zigzag?74:rr(13.5,18.5),dir:transition?(i%2?1:-1):(rr(0,1)>.5?1:-1)});
 }
}
function updateBridgeWalkers(viewer,t){
 let active=0;
 for(const q of bridgeWalkers){
  const bs=nearPeriod(q.bs,viewer);const age=mod(t+q.phase,q.period);
  q.p.visible=Math.abs(bs-viewer)<83&&age<q.duration;
  if(!q.p.visible)continue;active++;
  const prof=bridgeProfile(bs),W=prof.outer*2,extent=W*.46,xx=q.dir*(-extent+2*extent*age/q.duration),step=t*7.9+q.phase;
  const y=bridgeDeckY(prof,xx)+.135;
  if(q.bs===LOTUS_BRIDGE_S){const bridge=bridgePlatforms.find(v=>v.s===q.bs).p,route=bridge.userData.zigzagWalk,distance=route.total*(q.dir>0?age/q.duration:1-age/q.duration);let j=0;while(j<route.walk.length-2&&route.cumulative[j+1]<distance)j++;const a=route.walk[j],b=route.walk[j+1],f=clamp((distance-route.cumulative[j])/Math.max(.001,route.cumulative[j+1]-route.cumulative[j]),0,1),delta=b.clone().sub(a),normal=v3(-delta.z,0,delta.x).normalize(),pos=a.clone().lerp(b,f).addScaledVector(normal,q.lane*.75);pos.y+=.11+.01*Math.abs(Math.sin(step));q.p.position.copy(bridge.localToWorld(pos));q.p.rotation.y=bridge.rotation.y+Math.atan2(delta.x*q.dir,delta.z*q.dir);}
  else{q.p.position.copy(ringPoint(v3(center(bs)+xx,y+.010*Math.abs(Math.sin(step)),-bs+q.lane)));q.p.rotation.y=yawFor(bs)+q.dir*PI/2;}
  const rig=q.rig;if(!rig.bones)continue;poseIdle(rig,t);
  rig.root.rotation.y=0;rig.root.position.set(0,.01*Math.abs(Math.sin(step)),0);rig.walkUniform.value=.90;rig.stepUniform.value=step;
  if(rig.activeArms)for(let i=0;i<armBoneNames.length;i++){const b=rig.bones[armBoneNames[i]];if(!b)continue;b.quaternion.copy(rig.poses[0][i]);if(i%3===0){idleEuler.set(.16*Math.sin(step+(i>2?PI:0)),0,0);idleQ.setFromEuler(idleEuler);b.quaternion.multiply(idleQ);}}
  idleTurn(rig.bones.Head,.03*Math.sin(step*.5),.12*Math.sin(t*.60+q.phase),0);poseRainUmbrella(rig,t);poseLandCape(rig);
 }
 return active;
}
let bridgeWalkersVisible=0;

const lanternLights=Array.from({length:5},()=>{const l=new THREE.PointLight('#ff9c58',0,4.6,2);scene.add(l);return l;});
let lanternLast=-100,lanternLastS=-100;
function lightLanterns(s,boatVisual){
 const x=boatVisual.x,z=boatVisual.z;
 if(t-lanternLast>.29||Math.abs(s-lanternLastS)>.62){
 lanternLast=t;lanternLastS=s;const nearest=[];
 for(const q of lanternSites){const ss=nearPeriod(-q.z,s,SECTOR);if(Math.abs(ss-s)>16)continue;const p=ringPoint(v3(q.x+straightReachShift(ss)+Math.sign(q.x-baseCenter(ss))*lotusBasinWidth(ss),q.y,-ss)),d=(p.x-x)**2+(p.z-z)**2;
 if(d<85&&!isOpenPark(ss,q.buildingLevel,q.buildingSide))nearest.push({p,d,red:q.red});}nearest.sort((a,b)=>a.d-b.d);
 for(let i=0;i<4;i++){const l=lanternLights[i],q=nearest[i];if(q){l.position.copy(q.p);l.color.set(q.red?'#ff6c45':'#ffbd70');l.intensity=2.0;}else l.intensity=0;}}
 const lamp=lanternLights[4];lamp.position.copy(playerLantern.getWorldPosition(v3(0,0,0)));lamp.color.set('#ff9c58');lamp.intensity=.9;lamp.distance=2.6;
}

function updateDistricts(s,t){updateNatural(t,s);for(const q of hydroHillMeshes){const d=Math.abs(routeDelta(q.s,s)),tier=q.tier===0?(d>50?2:d>(graphics.level===2?25:18)?1:0):q.tier===1&&d>45?2:q.tier;q.o.geometry=hydroTierGeos[tier][q.variant];q.o.visible=d<(q.tier===2?116:87);}for(const e of districtGroups)streamVisible(e.p,Math.abs(routeDelta(e.s,s))<((e.p===lotusTower||e.p.userData.distantTower)?260:e.p.userData.flowerReach?116:100));for(const o of townPeople){if(!o.o.parent.visible)continue;if(o.market){poseMarket(o,t);continue;}o.o.rotation.y=o.yaw+.055*Math.sin(t*.38+o.phase);poseIdle(o.rig,t);poseRainUmbrella(o.rig,t);poseLandCape(o.rig);}for(let i=0;i<dockIdle.length;i++)if(dockPeople[i].visible){poseIdle(dockIdle[i],t);poseRainUmbrella(dockIdle[i],t);poseLandCape(dockIdle[i]);}bridgeWalkersVisible=updateBridgeWalkers(s,t);}

// Distant ink mountain artwork is placed on a sky plane beyond the navigable 3D world.
const marshSkyDawn12523={value:0};
loadStage='建立遠景與水面';refreshStartup();await startupFrame();
const landscape=await loader.loadAsync('./art/mountains.webp');landscape.colorSpace=THREE.SRGBColorSpace;
landscape.wrapS=THREE.MirroredRepeatWrapping;landscape.repeat.x=4;const sky=new THREE.Mesh(new THREE.CylinderGeometry(RADIUS+385,RADIUS+385,450,144,1,true),new THREE.MeshBasicMaterial({map:landscape,depthWrite:false,fog:false,toneMapped:false,side:THREE.BackSide}));sky.material.onBeforeCompile=shader=>{shader.uniforms.airColor={value:new THREE.Color('#c4cfca')};shader.uniforms.highAirClarity=highAirClarity;shader.uniforms.lotusUpperClarity=lotusUpperClarity;shader.uniforms.marshSkyDawn=marshSkyDawn12523;shader.fragmentShader='uniform vec3 airColor;uniform float highAirClarity,lotusUpperClarity,marshSkyDawn;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat mountainHeight=smoothstep(.15,.57,vMapUv.y);float wisps=.035*sin(vMapUv.x*18.8495559+vMapUv.y*14.)+.025*sin(vMapUv.x*37.6991118-vMapUv.y*21.);float skyHaze=clamp(mix(.64,.22,mountainHeight)+wisps*(1.0-mountainHeight*.65),.16,.72);skyHaze*=1.-.67*highAirClarity*smoothstep(.18,.43,vMapUv.y);skyHaze*=1.-.20*lotusUpperClarity*smoothstep(.182,.24,vMapUv.y);skyHaze*=(1.-.72*marshSkyDawn*smoothstep(.16,.43,vMapUv.y))*(1.-.20*marshSkyDawn)*(1.-.20*marshSkyDawn*smoothstep(.16,.48,vMapUv.y));diffuseColor.rgb=mix(diffuseColor.rgb,airColor,skyHaze);\nfloat skyInkLuma=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));float dawnGradient=1.-mountainHeight;vec3 dawnTone=mix(vec3(1.23,1.024,.74),vec3(1.37,1.028,.57),dawnGradient);float upperLight=.16*smoothstep(.06,.70,skyInkLuma)*smoothstep(.08,.78,mountainHeight);vec3 dawnInk=min(vec3(1.),(skyInkLuma+upperLight)*dawnTone);diffuseColor.rgb=mix(diffuseColor.rgb,dawnInk,marshSkyDawn*mix(.88,.96,dawnGradient));');};sky.position.set(-RADIUS,145,0);scene.add(sky);const farMountains=makeMountainLayers(scene,landscape,RADIUS,highAirClarity,lotusUpperClarity,marshSkyDawn12523);const marshRainbow=createMarshRainbow(SUN_DIR);scene.add(marshRainbow.mesh);const islandHorizonMaterial=fadeMarshFarGround12542(m.ground.clone(),"island-far-horizon12542");const island=new THREE.Mesh(new THREE.CircleGeometry(RADIUS-49,96),islandHorizonMaterial);island.rotation.x=-PI/2;island.position.set(-RADIUS,.40,0);scene.add(island);
// Boat-water interaction: real planar reflection, physically-inspired directional waves, Kelvin-style
// divergent/transverse wakes, and advecting local pressure ripples from the paddle.
// Physically connect each existing dock deck to the bank, cutting only the
// small central stair footprint when the original treads are obstructed.
// The exact existing terrain (not nominal landY) supplies the landing height.
function clipDockBank12520(g,local,xHalf,zStart,zEnd,steps){
 if(!g?.attributes.position)return null;
 const attrs=Object.keys(g.attributes).filter(k=>['position','normal','uv','color'].includes(k)),p=g.attributes.position,ix=g.index,count=ix?ix.count:p.count;
 const pos=new THREE.Vector3(),arr=Object.fromEntries(attrs.map(k=>[k,Array.from(g.attributes[k].array)])),indices=[];
 let changed=false;
 const vertex=i=>{
  const v=pos.fromBufferAttribute(p,i).applyMatrix4(local);
  return {i,x:v.x,y:v.y,z:v.z,data:attrs.map(k=>{const a=g.attributes[k];return Array.from({length:a.itemSize},(_,j)=>a.array[i*a.itemSize+j]);})};
 };
 function clip(poly,axis,plane,sg){
  if(!poly.length)return [];
  const out=[];let a=poly.at(-1);
  for(const b of poly){
   const aa=sg*(a[axis]-plane)>=0,bb=sg*(b[axis]-plane)>=0;
   if(aa!==bb){const t=(plane-a[axis])/(b[axis]-a[axis]);out.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t,data:a.data.map((v,i)=>v.map((u,j)=>u+(b.data[i][j]-u)*t))});}
   if(bb)out.push(b);a=b;
  }
  return out;
 }
 const add=v=>{if(v.i!==undefined)return v.i;const n=arr.position.length/3;for(let k=0;k<attrs.length;k++)arr[attrs[k]].push(...v.data[k]);return n;};
 const emit=poly=>{for(let i=1;i+1<poly.length;i++)indices.push(add(poly[0]),add(poly[i]),add(poly[i+1]));};
 for(let i=0;i<count;i+=3){
  const ids=[ix?ix.getX(i):i,ix?ix.getX(i+1):i+1,ix?ix.getX(i+2):i+2],tri=ids.map(vertex);
  if(tri.every(v=>v.x<=-xHalf)||tri.every(v=>v.x>=xHalf)||tri.every(v=>v.z>=zStart)||tri.every(v=>v.z<=zEnd)||tri.every(v=>v.y<=steps.minY-.055)){indices.push(...ids);continue;}
  let inside=tri;
  // Save the four complementary pieces outside the exact corridor.
  for(const [axis,plane,sign] of [['x',-xHalf,1],['x',xHalf,-1],['z',zEnd,1],['z',zStart,-1]]){
   emit(clip(inside,axis,plane,-sign));inside=clip(inside,axis,plane,sign);
  }
  if(!inside.length)continue;
  changed=true;
  // Preserve only terrain below each tread. The solid stone step occupies
  // the rest, so there is no open hole down to water or a floating shelf.
  for(const step of steps)emit(clip(clip(clip(inside,'z',step.z0,-1),'z',step.z1,1),'y',step.y-.045,-1));
 }
 if(!changed)return null;
 const geo=new THREE.BufferGeometry();
 for(const k of attrs)geo.setAttribute(k,new THREE.Float32BufferAttribute(arr[k],g.attributes[k].itemSize));
 geo.setIndex(indices);if(!geo.attributes.normal)geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();return geo;
}
function dockAccess12520(){
 scene.updateMatrixWorld(true);
 const land=scene.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&o.visible&&o.geometry?.attributes.position&&(o.userData.shorelineType||o.userData.terrainStrip||o.userData.dockAccessGround));
 const worldBoxes=new Map(land.map(o=>{if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();return [o,o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)];}));
 const ray=new THREE.Raycaster(),down=v3(0,-1,0),world=v3(0,0,0),audit=[];
 for(const {p,s} of dockPlatforms){
  const q=p.userData.dockAccess12520;if(!q)continue;delete p.userData.dockAccess12520;
  const {d,W,deck,oldAccess}=q,halfW=Math.min(W*.335,1.12),zStart=-.06,zEnd=d.district===4?-4.48:-2.46;
  const inv=p.matrixWorld.clone().invert(),localBox=new THREE.Box3(v3(-halfW-.08,-.90,zEnd-.12),v3(halfW+.08,6,zStart+.12)),boxWorld=localBox.clone().applyMatrix4(p.matrixWorld);
  const nearby=land.filter(o=>worldBoxes.get(o).intersectsBox(boxWorld));
  function height(x,z){
   world.set(x,9,z).applyMatrix4(p.matrixWorld);ray.set(world,down);ray.far=12;
   const hits=ray.intersectObjects(nearby,false);return hits.length?hits[0].point.y:NaN;
  }
  const landSamples=[-.75,0,.75].map(x=>height(x*halfW,zEnd-.06)).filter(Number.isFinite);
  const ground=landSamples.length?Math.max(...landSamples):naturalBankY(s,d.side,1.94),target=ground+.035;
  const oldTop=bankH(s,d.side)+.085,oldRun=-2.42;
  let obstructed=false;
  for(let j=0;j<=8;j++){const z=-.36-j*.235;const expected=z>-1.225?deck:.715+clamp(Math.round((-z-1.45)/.25),0,3)*(bankH(s,d.side)-.63)/3;
   if([-.5,0,.5].some(x=>height(x*halfW,z)>expected-.015)){obstructed=true;break;}}
  // Preserve genuinely connected original treads and deck.
  if(!obstructed&&Math.abs(oldTop-target)<.12){audit.push({s,retained:true});continue;}
  // Two metres of run remains normal stone stair proportions even at the
  // tallest quay. Where the natural bank is lower, descend to it instead.
  const first=target<deck?-1.225:-.43,n=Math.max(1,Math.ceil(Math.abs(target-deck)/.17)),span=first-zEnd,steps=[{z0:zStart,z1:first,y:deck}];
  for(let i=0;i<n;i++)steps.push({z0:first-span*i/n,z1:first-span*(i+1)/n,y:deck+(target-deck)*(i+1)/n});
  steps.minY=Math.min(deck,target);
  // Retain sample heights on both original banks before cutting. Stone
  // stair cheeks close the new vertical cut faces, including below the
  // market's tall terrace, instead of exposing hollow terrain interiors.
  const cheeks=[];
  for(const sign of [-1,1]){
   const P=[],UV=[],I=[],x=sign*(halfW+.020),sampleX=sign*(halfW+.045);
   for(const st of steps){
    const N=Math.max(1,Math.ceil((st.z0-st.z1)/.20)),base=P.length/3;
    for(let j=0;j<=N;j++){
     const z=st.z0+(st.z1-st.z0)*j/N,h=height(sampleX,z),low=st.y-.05,hi=Math.max(st.y,Number.isFinite(h)?h:st.y);
     P.push(x,low,z,x,hi,z);UV.push(z*.46,low*.55,z*.46,hi*.55);
     if(j<N){const a=base+j*2;I.push(a,a+1,a+2,a+1,a+3,a+2);}
    }
   }
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();
   cheeks.push(g);
  }
  for(const o of nearby){
   const local=inv.clone().multiply(o.matrixWorld),g=clipDockBank12520(o.geometry,local,halfW+.018,zStart,zEnd,steps);
   if(g){o.geometry=g;worldBoxes.set(o,g.boundingBox.clone().applyMatrix4(o.matrixWorld));}
  }
  for(const o of oldAccess)p.remove(o);
  const cheekMat=m.stone.clone();cheekMat.onBeforeCompile=m.stone.onBeforeCompile;cheekMat.customProgramCacheKey=m.stone.customProgramCacheKey;cheekMat.side=THREE.DoubleSide;
  for(const g of cheeks){const o=new THREE.Mesh(g,cheekMat);o.receiveShadow=true;p.add(o);}
  // Existing deck extends to z=-1.225. Leave it intact; its central
  // section can be walked until the new rising stairs begin. New step
  // blocks share edges with one another and overlap the cut by 2cm.
  for(let i=0;i<steps.length;i++){
   const st=steps[i],bottom=-.78,depth=st.z0-st.z1,mid=(st.z0+st.z1)/2;
   if(i===0)continue;
   const tg=new THREE.BoxGeometry(2*halfW+.07,st.y-bottom,depth+.024),pos=tg.attributes.position,normal=tg.attributes.normal,uv=tg.attributes.uv;
   for(let j=0;j<pos.count;j++){
    const x=pos.getX(j),y=pos.getY(j)+(st.y+bottom)/2,z=pos.getZ(j)+mid;
    uv.setXY(j,Math.abs(normal.getX(j))>.5?z*.46:x*.46,Math.abs(normal.getY(j))>.5?z*.55:y*.55);
   }
   const o=mesh(tg,m.stone,p,0,(st.y+bottom)/2,mid);
   o.castShadow=true;o.receiveShadow=true;
  }
  audit.push({s,retained:false,rise:target-deck,steps:n,width:2*halfW,run:span,ground,target});
 }
 architectureStats.dockAccess12520=audit;
}
dockAccess12520();
const fluid=new RiverFluid(center,half);
loadStage='準備水下場景';refreshStartup();await startupFrame();
const riverbed=await createRiverbed(renderer,loader,center,half,fluid,{bankY:naturalBankY,soilMap:groundPattern,stoneMap:dryRock,sources:[...scene.children.filter(o=>o.isMesh&&o.userData.shorelineType),...gateFootingSources]});
const MAX_WAKE_BOATS=6, MAX_PADDLE_RIPPLES=14, MAX_TRACK_RIPPLES=24,MAX_LEAF_RIPPLES=32,MAX_DRIP_RIPPLES=16;
const lotusContact=Array.from({length:28},()=>new THREE.Vector4(0,-1000,0,0));
const duckContact12562=Array.from({length:2},()=>new THREE.Vector4(0,-1000,0,0));
const waterBoats=Array.from({length:MAX_WAKE_BOATS},()=>new THREE.Vector4(0,-1000,0,-1));
const waterBoatParams=Array.from({length:MAX_WAKE_BOATS},()=>new THREE.Vector4(0,4.3,1.65,0));
const waterPaddles=Array.from({length:MAX_PADDLE_RIPPLES},()=>new THREE.Vector4(0,0,100,0));
const waterLeaves=Array.from({length:MAX_LEAF_RIPPLES},()=>new THREE.Vector4(0,0,100,0));
const waterDrips=Array.from({length:MAX_DRIP_RIPPLES},()=>new THREE.Vector4(0,0,100,0));
const waterTrack=Array.from({length:MAX_TRACK_RIPPLES},()=>new THREE.Vector4(0,0,100,0));
const waterTrackDirs=Array.from({length:MAX_TRACK_RIPPLES},()=>new THREE.Vector2(0,-1));
// Author a repeatable, band-limited wave normal field from independent periodic components.
// This is sampled twice at unequal scales and velocities to avoid obvious tiling.
function createWaveNormals(){
 const n=256,bytes=new Uint8Array(n*n*4),terms=[];let seed=73193;const r=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<24;i++){const angle=r()*TAU,k=2+Math.floor(r()*11),kx=Math.round(Math.cos(angle)*k),ky=Math.round(Math.sin(angle)*k);terms.push({kx,ky,phase:r()*TAU,amp:(.12+.12*r())/(Math.sqrt(k)*k)});}
 let gradients=new Float32Array(n*n*2),mx=.001;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let gx=0,gy=0;for(const q of terms){const wave=Math.cos(TAU*(x*q.kx+y*q.ky)/n+q.phase)*q.amp;gx+=wave*q.kx;gy+=wave*q.ky}const i=(y*n+x)*2;gradients[i]=gx;gradients[i+1]=gy;mx=Math.max(mx,Math.abs(gx),Math.abs(gy))}
 for(let i=0;i<n*n;i++){bytes[i*4]=Math.round(127.5+127*gradients[i*2]/mx);bytes[i*4+1]=Math.round(127.5+127*gradients[i*2+1]/mx);bytes[i*4+2]=255;bytes[i*4+3]=255}
 const tex=new THREE.DataTexture(bytes,n,n,THREE.RGBAFormat,THREE.UnsignedByteType);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
}
const waveNormals=createWaveNormals();
const waterField=windFieldGLSL+`
 uniform float viewerS;uniform float time;uniform int paddleCount,leafCount,dripCount,trackCount;uniform vec4 wakeBoats[6];uniform vec4 wakeParams[6];uniform vec4 paddleRipples[14];uniform vec4 leafRipples[32];uniform vec4 dripRipples[16];uniform vec4 trackRipples[24];uniform vec2 trackDirs[24];uniform sampler2D fluidTexture;uniform vec2 fluidOrigin,fluidSize;
 vec2 logicalXZ(vec2 w){float a=atan(-w.y,w.x+318.3098861838);float ss=a*318.3098861838;ss+=floor((viewerS-ss)/2000.+.5)*2000.;return vec2(length(w+vec2(318.3098861838,0.))-318.3098861838,-ss);}
 float sqr(float x){return x*x;}
 float reach(float a,float b,float c,float d,float t){return smoothstep(a,b,t)*(1.-smoothstep(c,d,t));}
 float routeCenter(float ss){float base=sin(ss*.02513274123)*6.8+sin(ss*.05026548246)*2.,at=mod(ss,2000.);float a=reach(250.,265.,308.,340.,at),b=reach(860.,885.,1005.,1065.,at),c=reach(1580.,1630.,1820.,1915.,at);float mid=base;if(a>0.)mid=mix(base,(318.3098861838+3.2)/cos((at-280.)/318.3098861838)-318.3098861838,a);if(b>0.)mid=mix(base,(318.3098861838+3.2)/cos((at-945.)/318.3098861838)-318.3098861838,b);if(c>0.)mid=mix(base,(318.3098861838+3.2)/cos((at-1725.)/318.3098861838)-318.3098861838,c);return mid;}
 vec3 directional(vec2 p,vec2 k,float a,float omega,float phase){float q=dot(p,k)-omega*time+phase;return vec3(a*sin(q),a*k*cos(q));}
 vec4 boatField(vec2 p,vec4 boat,vec4 props){
   float power=props.x; if(power<.015)return vec4(0.);vec2 d=p-boat.xy;if(dot(d,d)>650.)return vec4(0.);
   vec2 dir=normalize(boat.zw),perp=vec2(-dir.y,dir.x);float aft=-dot(d,dir),cross=dot(d,perp),side=abs(cross);
   float l=props.y,width=props.z,velocity=props.w;float bow=aft+l*.49,stern=aft-l*.43;
   if(bow<-.8||stern>24.)return vec4(0.);
   float fade=exp(-max(0.,bow)*.072)*smoothstep(-.65,.38,bow);
   float edge=width*.43+max(0.,bow)*.35;
   float w=.32+max(0.,bow)*.055;
   float envelope=exp(-sqr((side-edge)/w));
   float signSide=sign(cross);
   float k=mix(8.2,3.15,smoothstep(.25,3.1,velocity));
   vec2 gradDir=-dir*k+perp*signSide*(-k*.92);
   float phase=bow*k-side*k*.92;
   float a=.074*power*fade*envelope;
   vec3 cusp=vec3(a*sin(phase),a*gradDir*cos(phase));
   float transWidth=width*.46+max(stern,0.)*.34;
   float tw=smoothstep(-.30,.55,stern)*(1.-smoothstep(transWidth*.75,transWidth,side))*exp(-max(stern,0.)*.16);
   float phi=stern*k*.93+side*side*.07;
   float ta=.043*tw*power;
   vec3 transverse=vec3(ta*sin(phi),ta*(-dir*k*.93+perp*cross*.14)*cos(phi));
   float push=.043*power*exp(-sqr((bow-.2)/.72)-sqr(side/(width*.75+.02)));
   vec3 pressure=vec3(push,push*2.*(bow-.2)/.52*dir);
   // Arc-shaped bow crest from the displacement of water by the leading stem.
   float fore=-aft-l*.44;
   float crossScale=width*.56+.08,arc=fore+.31*sqr(cross/crossScale)-.09;
   float lip=exp(-sqr(arc/.16))*exp(-sqr(side/(width*.74+.10)));
   float lipA=.073*power*lip;
   vec2 dg=dir+perp*(.62*cross/(crossScale*crossScale));
   vec3 bowPush=vec3(lipA,-lipA*2.*arc/.0256*dg);
   // Downstream water refills the volume displaced by the hull; divergent
   // waves originate at the stern with a Kelvin-like V and diminishing crests.
   float tail=max(0.,stern),trailGate=smoothstep(-.14,.38,stern)*exp(-tail*.086);
   float wing=width*.40+tail*.36,wingW=.24+tail*.071;
   float delta=side-wing,wingEnv=exp(-sqr(delta/wingW))*trailGate;
   float waveK=mix(9.0,4.7,smoothstep(.25,2.6,velocity));
   float phaseS=tail*waveK-side*waveK*2.15;
   float ampS=.106*power*wingEnv;
   vec2 phaseGrad=-dir*waveK-perp*signSide*waveK*2.15;
   vec2 envGrad=(-2.*delta/(wingW*wingW))*(perp*signSide+dir*.36)+dir*.086;
   vec3 sternWing=vec3(ampS*cos(phaseS),ampS*(envGrad*cos(phaseS)-phaseGrad*sin(phaseS)));
   float centerWidth=.32+tail*.16,fillEnv=exp(-sqr(cross/centerWidth))*trailGate;
   float refillPhase=tail*5.6,refillAmp=.068*power*fillEnv;
   vec3 refill=vec3(refillAmp*sin(refillPhase),refillAmp*(-dir*5.6*cos(refillPhase)-perp*2.*cross/(centerWidth*centerWidth)*sin(refillPhase)));
   float foam=power*fade*envelope*pow(max(0.,sin(phase)),7.)*.27 + power*tw*exp(-sqr(side/(width*.44+.1)))*.12+lip*power*.085+power*wingEnv*pow(max(0.,cos(phaseS)),8.)*.18;
   return vec4(cusp+transverse+pressure+bowPush+sternWing+refill,foam);

 }
 vec4 paddleField(vec2 p,vec4 ev){
   float age=ev.z,strength=ev.w;if(age<0.||age>4.8||strength<=0.)return vec4(0.);
   vec2 d=p-ev.xy;float r=length(d),radius=.06+age*(.80+age*.07);if(abs(r-radius)>1.2)return vec4(0.);
   float width=.095+age*.12,offset=(r-radius)/width;
   float env=exp(-offset*offset)*exp(-age*.53);float k=mix(27.,12.,smoothstep(0.,3.5,age));
   float q=(r-radius)*k,amp=.065*strength*env;
   float h=amp*sin(q),derivative=amp*(k*cos(q)-2.*offset/width*sin(q));
   float foam=strength*env*pow(max(0.,cos(q)),10.)*.24;
   return vec4(h,derivative*d/max(.01,r),foam);
 }
 vec4 leafField(vec2 p,vec4 ev){
  float age=ev.z,power=ev.w;if(age<0.||age>5.0||power<=0.)return vec4(0.);
  vec2 delta=p-ev.xy;float r=length(delta),radius=.044+age*.55;
  if(abs(r-radius)>.41)return vec4(0.);
  float width=.045+.026*age,q=(r-radius)/width,phase=(r-radius)*37.;
  float leafFade=1.-smoothstep(3.5,5.0,age);float a=.019*power*exp(-q*q-age*.72)*leafFade;
  float h=a*sin(phase),d=a*(37.*cos(phase)-2.*q/width*sin(phase));
  float r2=radius-.105-age*.045,offset2=(r-r2)/(width*.78),p2=(r-r2)*43.;
  float a2=.0075*power*exp(-offset2*offset2-age*.93)*leafFade*smoothstep(.05,.22,age);
  h+=a2*sin(p2);d+=a2*(43.*cos(p2)-2.*offset2/(width*.78)*sin(p2));
  return vec4(h,d*delta/max(.012,r),0.);
 }
 vec4 dripField(vec2 p,vec4 ev){
  float age=ev.z,power=ev.w;if(age<0.||age>1.7||power<=0.)return vec4(0.);
  vec2 d=p-ev.xy;float r=length(d),radius=.021+age*.42;float w=.035+age*.024;if(abs(r-radius)>.18)return vec4(0.);
  float q=(r-radius)/w,ph=(r-radius)*43.,a=.0055*power*exp(-q*q-age*1.6);
  return vec4(a*sin(ph),a*(43.*cos(ph)-2.*q/w*sin(ph))*d/max(.012,r),0.);
 }
 vec4 trailField(vec2 p,vec4 ev,vec2 dir){
   float age=ev.z,power=ev.w;if(age>10.5||age<0.||power<.02)return vec4(0.);
   vec2 d=p-ev.xy,perp=vec2(-dir.y,dir.x);if(dot(d,d)>110.)return vec4(0.);
   float y=dot(d,perp),x=dot(d,dir),side=abs(y);float radius=.45+age*.72;
   float width=.17+age*.095,delta=side-radius;
   float env=exp(-sqr(delta/width)-sqr(x/(.56+age*.12)))*exp(-age*.21);
   float k=9.5,phase=delta*k;float a=.052*env*power;
   return vec4(a*cos(phase),-a*k*sin(phase)*perp*sign(y),env*power*pow(max(0.,cos(phase)),9.)*.12);
 }
 vec4 field(vec2 p){
   vec3 base=directional(p,vec2(.60,1.95),.035,.84,0.)
    +directional(p,vec2(-1.30,3.18),.019,1.37,2.1)
    +directional(p,vec2(2.10,4.65),.012,2.08,.7)
    +directional(p,vec2(-3.5,6.10),.008,2.84,4.0)
    +directional(p,vec2(6.8,-9.8),.0045,3.25,1.7)
    +directional(p,vec2(12.5,17.3),.0019,4.5,2.7);
   vec4 w=vec4(base*1.32,0.);
   float wind=inkLocalGust(p,time);
   if(wind>.00001)w.xyz+=wind*(directional(p,vec2(1.2,2.7),.016,2.9,.4)+directional(p,vec2(5.8,10.5),.014,5.6,0.)+directional(p,vec2(9.3,16.7),.006,8.,1.9));
   vec2 uv=(p-fluidOrigin)/fluidSize;
   float fade=smoothstep(.015,.115,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
   vec4 local=vec4(0.);
   if(fade>.001){vec4 raw=texture2D(fluidTexture,clamp(uv,vec2(.002),vec2(.998)));local=vec4((raw.x-.50196)*.48,(raw.yz-.50196)*2.,raw.w);}
   for(int i=0;i<6;i++)w+=boatField(p,wakeBoats[i],wakeParams[i])*(1.-fade*.42);
   for(int i=0;i<14;i++){if(i>=paddleCount)break;w+=paddleField(p,paddleRipples[i])*(1.-fade*.83);}
   for(int i=0;i<32;i++){if(i>=leafCount)break;w+=leafField(p,leafRipples[i]);}
   for(int i=0;i<16;i++){if(i>=dripCount)break;w+=dripField(p,dripRipples[i]);}
   for(int i=0;i<24;i++){if(i>=trackCount)break;w+=trailField(p,trackRipples[i],trackDirs[i])*(1.-fade*.76);}
   return w+local*fade;
 }
`;
const water=new Reflector(ringWater(),{
 textureWidth:Math.min(1280,Math.round(innerWidth*.92)),textureHeight:Math.min(800,Math.round(innerHeight*.92)),clipBias:.004,multisample:0,textureType:THREE.UnsignedByteType,color:0x78929e,
 shader:{name:'inkWaterV10004',uniforms:{reflectionEnabled:{value:1},softShadows:{value:1},shadowSamples:{value:12},paddleCount:{value:0},leafCount:{value:0},dripCount:{value:0},trackCount:{value:0},reducedMist:{value:0},color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},time:{value:0},viewerS:{value:0},lotusContact:{value:lotusContact},duckContact12562:{value:duckContact12562},wakeBoats:{value:waterBoats},wakeParams:{value:waterBoatParams},paddleRipples:{value:waterPaddles},leafRipples:{value:waterLeaves},dripRipples:{value:waterDrips},trackRipples:{value:waterTrack},trackDirs:{value:waterTrackDirs},fluidTexture:{value:fluid.texture},fluidOrigin:{value:fluid.origin},fluidSize:{value:fluid.size},bedColor:{value:null},bedDepth:{value:null},depthNear:{value:camera.near},depthFar:{value:camera.far},sunShadowMap:{value:null},sunShadowMatrix:{value:sun.shadow.matrix},shadowReady:{value:0},waterSunDir:{value:SUN_DIR},waveNormals:{value:waveNormals}},
 vertexShader:`uniform mat4 textureMatrix;varying vec4 vUv;varying vec4 refractClip;varying vec3 wPos;`+waterField+`
 void main(){vec3 world=(modelMatrix*vec4(position,1.)).xyz;vec4 surf=field(logicalXZ(world.xz));vec3 moved=position; moved.z+=surf.x*.83;vUv=textureMatrix*vec4(position,1.); wPos=(modelMatrix*vec4(moved,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(moved,1.);refractClip=gl_Position; }`,
 fragmentShader:`uniform int shadowSamples;uniform float reflectionEnabled,softShadows;uniform float reducedMist;uniform vec4 lotusContact[28];uniform vec4 duckContact12562[2];uniform sampler2D tDiffuse;uniform sampler2D bedColor;uniform sampler2D bedDepth;uniform float depthNear,depthFar;uniform sampler2D sunShadowMap;uniform mat4 sunShadowMatrix;uniform float shadowReady;uniform vec3 waterSunDir;uniform sampler2D waveNormals;uniform vec3 color;varying vec4 vUv;varying vec4 refractClip;varying vec3 wPos;`+waterField+sunVisibilityGLSL+dawnZoneGLSL+`
 // Soft local hull contact shadow. This is separate from the displaced
 // mirror reflection and remains present when the vessel stops rowing.
 float hullShade(vec2 p,vec4 wave){
   float shade=0.;
   for(int i=0;i<6;i++){
    vec2 d=p-wakeBoats[i].xy;if(dot(d,d)>50.)continue;
    vec2 dir=normalize(wakeBoats[i].zw),perp=vec2(-dir.y,dir.x);
    float l=wakeParams[i].y,w=wakeParams[i].z;
    // Slightly widen toward the middle; the bow and stern taper to a point.
    float axial=dot(d,dir),cross=dot(d,perp);
    float along=axial/(l*.51+.14);
    float widthAt=w*(.48*sqrt(max(.07,1.-along*along)))+.13;
    float side=abs(cross)/widthAt;
    float core=(1.-smoothstep(.54,1.48,side))*(1.-smoothstep(.78,1.16,abs(along)));
    vec2 sunOffset=vec2(.27,.09);
    vec2 ds=d-sunOffset;float e=sqr(dot(ds,dir)/(l*.58+.22))+sqr(dot(ds,perp)/(w*.72+.20));
    float penumbra=exp(-e*2.0);
    float ripple=clamp(.79+.18*sin(dot(wave.yz,perp)*4.+wave.x*11.)+.12*clamp(length(wave.yz),0.,1.),.59,1.13);
    shade=max(shade,clamp((core*.70+penumbra*.32)*ripple,0.,1.));
   }
   return shade;
 }
 float duckContactShade12562(vec2 p){
  float shade=0.;
  for(int j=0;j<2;j++){
   vec4 q=duckContact12562[j];if(q.w<.5)continue;
   vec2 d=p-q.xy;if(dot(d,d)>1.)continue;
   vec2 axis=vec2(-sin(q.z),-cos(q.z)),across=vec2(-axis.y,axis.x);
   float along=dot(d,axis),side=dot(d,across);
   float contact=exp(-3.3*(along*along/.073+side*side/.018));
   float theta=-q.y/318.3098861838;vec2 shadowWorld=-waterSunDir.xz/max(.10,waterSunDir.y);vec2 shadowLocal=mat2(cos(theta),sin(theta),-sin(theta),cos(theta))*shadowWorld;
   vec2 shifted=d-shadowLocal*.085;float a=dot(shifted,axis),b=dot(shifted,across);
   float soft=exp(-2.2*(a*a/.11+b*b/.035));
   shade=max(shade,contact*.50+soft*.32);
  }return min(shade,.78);
 }
 float plantContact(vec2 p,vec4 surf){
  float result=0.;
  for(int j=0;j<28;j++){
   vec4 q=lotusContact[j];if(q.z<=0.)continue;
   vec2 d=p-q.xy;
   float r=q.z+.09+q.w*.13;
   // Ambient sky is occluded immediately beneath a raised leaf, whereas the
   // direct shadow is displaced toward the side opposite the low morning sun.
   float nearD=length(d)/r;
   float contact=(1.-smoothstep(.25,1.40,nearD))*(.78-.25*smoothstep(.08,.58,q.w));
   float theta=-q.y/318.3098861838;vec2 shadowWorld=-waterSunDir.xz/max(.10,waterSunDir.y);vec2 shadowLocal=mat2(cos(theta),sin(theta),-sin(theta),cos(theta))*shadowWorld;vec2 projected=q.xy+shadowLocal*max(0.,q.w-surf.x*.83);
   vec2 sd=p-projected;float softR=q.z+.036+q.w*.065;
   float leafProjection=(1.-smoothstep(.70,1.24,length(sd)/softR))*.74;
   float ripple=.89+.11*sin(dot(surf.yz,vec2(2.5,1.4))+surf.x*9.);
   result=max(result,clamp(max(contact,leafProjection)*ripple,0.,.91));
  }return result;
 }
 // Cubic reconstruction of shadow *visibility*, never packed depths.
 // Four tent-overlap weights in each dimension give continuously varying
 // derivatives at texel boundaries; branch shadows no longer read as squares.
 vec4 waterCubicWeights(float t){float u=1.-t,t2=t*t,t3=t2*t;return vec4(u*u*u,4.-6.*t2+3.*t3,1.+3.*t+3.*t2-3.*t3,t3)/6.;}
 float waterCubicVisibility(vec2 uv,float depth,float texel){
  vec2 q=uv/texel-.5,base=(floor(q)+.5)*texel,f=fract(q);
  vec4 wx=waterCubicWeights(f.x),wy=waterCubicWeights(f.y);
  float vis=0.;
  for(int y=0;y<4;y++)for(int x=0;x<4;x++){
   vis+=wx[x]*wy[y]*sunDepthCompare(sunShadowMap,base+vec2(float(x-1),float(y-1))*texel,depth);
  }
  return vis;
 }
 vec2 lightAt(vec3 p,float soften){
 if(shadowReady<.5)return vec2(.46,0.);
 vec4 projected=sunShadowMatrix*vec4(p,1.);
 vec2 v=solarVisibility(sunShadowMap,projected,1./2048.);
 if(softShadows<.5)return vec2(mix(.38,v.x,v.y),v.x*v.y);
 if(v.y>.001&&dawnSunDisc(p)>.025){
  vec3 q=projected.xyz/projected.w;
  float depth=q.z-.00038,texel=1./2048.,blockerSum=0.,blockerCount=0.;
  float cubic=waterCubicVisibility(q.xy,depth,texel);float ringMin=1.,ringMax=0.;
  // Even the original silver-gold reflection reach uses a subtly smoother
  // base visibility. Keep its legacy wave/gloss equations unchanged.
  {
   for(int i=0;i<8;i++){
    float angle=float(i)*.785398163;
    float delta=depth-sunDepthAt(sunShadowMap,q.xy+vec2(cos(angle),sin(angle))*texel*3.8);float blocked=smoothstep(-.00024,.00024,delta);ringMin=min(ringMin,blocked);ringMax=max(ringMax,blocked);
    float w=smoothstep(.00048,.0022,delta);blockerSum+=max(delta,0.)*w;blockerCount+=w;
   }
   // Uniform regions need no disk blur; keep the original
   // cubic reconstruction and all PCSS taps on actual penumbrae.
   if((cubic>.9995&&ringMax<.0005&&v.x>.9995)||(cubic<.0005&&ringMin>.9995&&v.x<.0005))return vec2(mix(.38,cubic,v.y),cubic*v.y);
   float distanceM=159.6*blockerSum/max(.001,blockerCount);
   float radius=clamp(2.45+.72*distanceM,2.45,11.5)*texel;
   float penumbra=cubic*.20,weight=.20;
   // Stratified concentric disk, with continuous subtexel visibility
   // interpolation and gentle Gaussian weights. No hard grid phase.
   for(int k=0;k<12;k++){
    if(k>=shadowSamples)break;float a=float(k)*2.39996323+.29;
    float t=(float(k)+.5)/float(max(1,shadowSamples)),r=sqrt(t)*radius;
    vec4 sampleP=projected;sampleP.xy+=vec2(cos(a),sin(a))*r*projected.w;
    float w=exp(-1.35*t);
    penumbra+=solarVisibility(sunShadowMap,sampleP,texel).x*w;weight+=w;
   }
   v.x=mix(cubic,penumbra/weight,mix(.32,.93,soften));
  }
 }
 return vec2(mix(.38,v.x,v.y),v.x*v.y);
 }
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
 float cells(vec2 x){vec2 i=floor(x),f=fract(x);float a=8.,b=8.;for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec2 g=vec2(float(z),float(y));vec2 r=g+vec2(hash(i+g),hash(i+g+17.2))-.5-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
 void main(){
 vec2 p=logicalXZ(wPos.xz),uv=vUv.xy/vUv.w;vec4 surf=field(p);
 vec3 V=normalize(cameraPosition-wPos);float dist=length(cameraPosition-wPos);
 float small=noise(p*vec2(8.1,12.6)+vec2(time*.11,-time*.31));
 mat2 r0=mat2(.92,.39,-.39,.92),r1=mat2(.72,-.69,.69,.72);
 vec2 n0=texture2D(waveNormals,r0*p*.23+vec2(time*.034,-time*.051)).rg*2.-1.;
 vec2 n1=texture2D(waveNormals,r1*p*.52+vec2(-time*.052,time*.073)).rg*2.-1.;
 float waveDetail=1.-smoothstep(45.,125.,dist);
 float legacySunReach=reach(285.,325.,435.,478.,mod(-p.y,2000.));
 float openLake=reach(820.,865.,1045.,1110.,mod(-p.y,2000.));
 // Share the approved golden-ginkgo wave BRDF with equally exposed
 // stretches of river. The dawn exposure plan varies smoothly in world
 // space, while actual shadows still gate every specular contribution.
 float reachAt=mod(-p.y,2000.);
 float rainInReach=max(.68*max(smoothstep(1976.,1998.,reachAt),1.-smoothstep(142.,193.,reachAt)),reach(1398.,1413.,1533.,1552.,reachAt));
 float similarSun=.95*smoothstep(.44,.90,dawnZoneWeight(wPos))*(1.-smoothstep(.05,.52,rainInReach));
 float glossReach=max(legacySunReach,max(.90*openLake,similarSun));
 vec2 gradient=surf.yz*mix(1.18,1.0,glossReach)+waveDetail*(transpose(r0)*n0*mix(.205,.22,glossReach)+transpose(r1)*n1*mix(.098,.11,glossReach));
 float theta=-p.y/318.3098861838;vec2 gradWorld=mat2(cos(theta),-sin(theta),sin(theta),cos(theta))*gradient;vec3 N=normalize(vec3(-gradWorld.x,1.,-gradWorld.y));
 float ndv=clamp(dot(N,V),0.,1.);float fres=.025+.975*pow(1.-ndv,5.);
 float ss=-p.y,riverCenter=routeCenter(ss),halfWidth=5.4+sin(ss*.02513274123+1.)*.95+sin(ss*.07539822369)*.35;float at=mod(ss,2000.),marsh=reach(1540.,1600.,1905.,1970.,at),lake=reach(820.,880.,1040.,1110.,at);halfWidth+=15.1*lake+19.2*marsh;
 float edge=max(0.,halfWidth-abs(p.x-riverCenter)),shoreFade=1.-smoothstep(.22,2.4,edge),shallow=1.-smoothstep(.1,mix(2.8,8.5,marsh),edge);
 // The shaded peach reach has its own deeper green body color. The river
 // coordinate, not camera position, blends it into the adjacent reaches.
 float peachWater=reach(445.,478.,591.,618.,at);
 // The actual world-space wave slope displaces the planar reflection. Stronger wakes and
 // reflected pressure waves therefore warp lanterns and buildings instead of moving a separate decal.
 vec2 distort=gradWorld*mix(vec2(.014,.010),vec2(.027,.021),glossReach)*(1.+smoothstep(0.,80.,dist)*mix(.24,.33,glossReach));
 vec3 ref=reflectionEnabled>.5?texture2D(tDiffuse,clamp(uv+distort,vec2(.003),vec2(.997))).rgb:vec3(.27,.40,.32);
 // Preserve real bright sky glints and warm lantern reflections, but tone
 // dim neutral/cool reflections toward the green appearance of this river.
 float refY=dot(ref,vec3(.2126,.7152,.0722));
 float darkRef=1.-smoothstep(.14,.69,refY);
 float nonWarm=1.-smoothstep(.035,.21,ref.r-ref.b);
 vec3 mossReflection=refY*mix(vec3(.59,1.035,.48),vec3(.91,.93,.79),marsh);
 ref=mix(ref,mossReflection,darkRef*nonWarm*.85);
 // Preserve coherent reflections, compress only overbright neutral sky glints—
 // warm lanterns remain recognizable. No white reflected tiles on green water.
 float skyRoll=1./(1.+max(0.,refY-.23)*1.65);
 vec3 skyTint=mix(vec3(.72,.90,.68),vec3(.96,.94,.76),marsh);
 ref=mix(ref,ref*skyRoll*skyTint,nonWarm*smoothstep(.23,.56,refY)*mix(.84,.56,openLake));
 vec3 deep=mix(vec3(.018,.110,.027),vec3(.090,.153,.115),marsh),sand=mix(vec3(.20,.36,.16),vec3(.52,.45,.26),marsh);float algae=.19+.51*noise(p*.19+vec2(time*.004,0.))+.30*noise(p*.78);float algaeBloom=smoothstep(.37,.78,noise(p*.16+vec2(.017*time,0.))*.68+noise(p*.54)*.32);
 float grains=noise(p*1.35+vec2(.03*time,0.))*.14+noise(p*3.6)*.065;
 float c0=cells(p*1.45+vec2(.19*sin(p.y*.73+time*.40),time*.083));float c1=cells(p*2.61+vec2(time*.063,.23*sin(p.x*.61-time*.51)));float caustic=pow(max(0.,1.-c0*5.8),3.)*(.36+.64*pow(max(0.,1.-c1*5.3),2.));
 float bed=smoothstep(.66,.89,noise(p*2.4))*shallow;
 vec3 body=mix(deep,sand,shallow*.88)+vec3(grains*.045,grains*.16,grains*.060);body+=vec3(.034,.077,.009)*algae*(1.-marsh*.86);body=mix(body,vec3(.083,.20,.039),algaeBloom*.20*(1.-marsh*.93));
 body+=vec3(.32,.46,.35)*caustic*shallow*.18*(1.-fres);body-=bed*vec3(.06,.075,.07);
 // Refract the dedicated underwater scene, attenuating the riverbed with actual bathymetric depth.
 vec2 screenUV=refractClip.xy/refractClip.w*.5+.5;
 float lateralBed=p.x-riverCenter,ba=ss*.02513274123;
 float pools=2.08+1.02*(.5+.5*sin(ba*3.+.8))+.72*(.5+.5*cos(ba*5.-lateralBed*.7));
 float shoal=.38*exp(-sqr((lateralBed-.95*sin(ba*2.))/.92))*(.5+.5*sin(ba*4.));
 float riverDepth=.17+.09*(.5+.5*sin(ba*4.+lateralBed*.63))+smoothstep(.12,3.85,edge)*(pools-shoal);riverDepth*=1.-.61*marsh;
 vec2 bend=gradWorld*vec2(.021,.016)*(1.+riverDepth*.30);
 float probeZ=texture2D(bedDepth,clamp(screenUV,vec2(.002),vec2(.998))).r;
 float probeDistance=(depthNear*depthFar)/(depthFar-probeZ*(depthFar-depthNear));
 float nearObjectPath=max(.0,probeDistance-refractClip.w);
 bend*=mix(.27,1.,smoothstep(.12,1.65,nearObjectPath));
 vec2 sampleUV=clamp(screenUV+bend,vec2(.002),vec2(.998));
 vec4 belowSample=texture2D(bedColor,sampleUV);vec3 below=belowSample.rgb;
 // Sample the visible object's true submerged depth, not the bottom's depth for every fish.
 float z=texture2D(bedDepth,sampleUV).r;
 float hitDistance=(depthNear*depthFar)/(depthFar-z*(depthFar-depthNear));
 float path=max(.05,hitDistance-refractClip.w);
 float actualDepth=clamp(path*max(.10,V.y),.04,riverDepth);
 float pathLength=actualDepth/max(.32,ndv);
 // Algal scattering increases with path length: shallow bottom detail and shallow koi remain readable.
 float turbidity=(.20+.43*algae+.72*smoothstep(.24,2.1,actualDepth)+.25*(1.-shallow)+.17*algaeBloom)*(1.-.52*marsh);
 vec3 absorption=exp(-mix(vec3(1.22,.40,1.36),vec3(.34,.38,.55),marsh)*pathLength*(.75+algae*.36));
 float transmission=clamp(exp(-pathLength*turbidity*(1.-.23*shoreFade))*mix(.89,.96,marsh),.025,mix(.84,.94,marsh)+.05*shoreFade);
 vec3 submerged=below*absorption+body*(1.-absorption)*.88;
 body=mix(body,submerged,transmission);body*=mix(vec3(1.),vec3(.71,.86,.75),peachWater*(1.-.53*shallow));float flecks=smoothstep(.82,.94,noise(p*6.4))*shallow*algae;body=mix(body,vec3(.13,.21,.055),flecks*.21);
 // Fresnel keeps the near bank translucent while distant water behaves as a mirror.
 float reflected=clamp((.045+.86*fres+(1.-shallow)*.045)*(1.-.40*shoreFade),0.,.96);vec3 result=mix(body,ref,reflected);
 // The underwater pass alpha identifies only the actual depth-tested
 // silhouettes of close, shallow, animated minnows. Sample the same
 // distorted UV as their color and depth; they track the world and waves.
 // Preserve all other water pixels and add glints/foam normally afterward.
 float minnowReveal=clamp(1.-belowSample.a,0.,.94)*(1.-smoothstep(.30,.62,actualDepth))*(1.-smoothstep(18.,34.,dist));
 vec3 minnowBody=mix(body,below*mix(vec3(1.),absorption,.66),.30);
 result=mix(result,minnowBody,minnowReveal*.78);
 result*=1.-minnowReveal*.43;
 // Alpha below .06 is reserved only for near-surface Culter alburnus.
 // Preserve actual depth-tested texture/shading and the same refracted
 // sample, but do not turn silver scales into the dark minnow silhouette.
 float silverReveal=(1.-smoothstep(.010,.055,belowSample.a))*(1.-smoothstep(.18,.34,actualDepth))*(1.-smoothstep(15.,24.,dist));
 vec3 silverBody=mix(below*mix(vec3(1.),absorption,.35),vec3(.44,.49,.47),.30);
 result=mix(result,silverBody,silverReveal*.84);
 vec2 waterLight=lightAt(wPos+vec3(0.,.055,0.),1.-legacySunReach);float solarDisc=dawnSunDisc(wPos);
 // Under an overcast dawn, the water is illuminated by diffuse sky:
 // a cast-sun shadow mask must not tint it into bright geometric bands.
 float sunlight=mix(.37,waterLight.x,solarDisc),directSun=waterLight.y;
 float openSun=openLake*solarDisc*smoothstep(.20,.91,directSun);float underHull=hullShade(p,surf);vec3 L=normalize(waterSunDir);vec3 H=normalize(L+V);result*=.77+.26*sunlight;result*=1.-.11*peachWater*(1.-sunlight);result*=mix(vec3(.88,.95,1.),vec3(1.03,.99,.87),sunlight);
 result*=mix(vec3(1.),vec3(.48,.65,.40),underHull);float leafShade=plantContact(p,surf);result*=mix(vec3(1.),vec3(.32,.55,.29),leafShade);float duckShade=duckContactShade12562(p);result*=mix(vec3(1.),vec3(.46,.55,.40),duckShade);
 // Low morning light gives each actual displaced wave a sun-facing bright
 // slope and a darker leeward face. Height and slope determine the contrast,
 // including local pressure waves from paddles and stern wakes.
 float waveFacing=dot(N,L);
 float leeward=1.-smoothstep(-.06,.43,waveFacing);
 float trough=1.-smoothstep(-.078,.025,surf.x);
 float crest=smoothstep(.008,.082,surf.x);
 float surfaceContrast=1.-smoothstep(57.,138.,dist);
 // Stronger leeward contrast plus finer directional light across the
 // actual wave field, not extra foam or larger displacement.
 float waveShade=clamp((leeward*.60+trough*.43)*surfaceContrast,0.,.76)*mix(1.,.53,openSun);
 float ambientRim=smoothstep(.18,.70,waveFacing);
 float waveBright=(.255*crest+.209*ambientRim)*surfaceContrast*(.49+.51*sunlight)*(1.-underHull*.86);
 // Shadows retain the green body tint rather than becoming black/blue bands.
 result*=mix(vec3(1.),vec3(.36,.57,.37),waveShade);
 result*=1.+waveBright;
 result+=vec3(.066,.104,.052)*waveBright*(1.-fres*.40);
 // Wave troughs retain deep olive green instead of cold slate blue.
 float shadowY=dot(result,vec3(.2126,.7152,.0722));
 float coolShadow=(1.-smoothstep(.18,.52,shadowY))*smoothstep(-.07,.04,result.b-result.r)*(1.-smoothstep(.04,.16,result.r-result.g));
 result=mix(result,vec3(shadowY*.65,shadowY*1.025,shadowY*.51),coolShadow*.48);
 // A continuous gilded path: resolve broad, connected reflections from
 // the actual wave normals, then a softer warm sky lobe. No random point
 // masks, white flecks, or screen-space painted stripes.
 vec2 goldSlope=surf.yz*1.05+waveDetail*(transpose(r0)*n0*.118+transpose(r1)*n1*.042);
 vec2 goldWorld=mat2(cos(theta),-sin(theta),sin(theta),cos(theta))*goldSlope;
 vec3 smoothN=normalize(vec3(-goldWorld.x,1.,-goldWorld.y));
 float nh=max(0.,dot(smoothN,H)),nl=max(0.,dot(smoothN,L));
 float nv=max(.01,dot(smoothN,V));
 // Horizontal alignment determines the sun's reflected path, widening
 // gently with distance and wave slope as a rough body of water should.
 vec2 viewHorizontal=normalize(V.xz),sunHorizontal=normalize(L.xz);
 float towardSun=max(0.,dot(viewHorizontal,-sunHorizontal));
 float sunPath=pow(towardSun,7.0);
 float distantSlope=1.-smoothstep(50.,145.,dist);
 float lightSlope=smoothstep(.065,.45,nl);
 float warmSky=(.026+.27*pow(lightSlope,1.65))*pow(nh,3.5)*(.60+.40*pow(1.-nv,.50));
 // Long coherent shoulders and a brighter core follow the same
 // displaced crests. The lower-frequency normal is intentionally
 // separate from the small reflection-distortion texture.
 float mirrorShoulder=pow(nh,13.)*(.20+.45*sunPath);
 float mirrorRibbon=pow(nh,48.)*(.46+1.60*sunPath);
 float warmShoulder=warmSky*(.40+.60*smoothstep(-.045,.045,surf.x));
 float earlyRain=.68*max(smoothstep(1976.,1998.,at),1.-smoothstep(142.,193.,at));
 float rainCloud=max(earlyRain,reach(1398.,1413.,1533.,1552.,at));
 float sunVisible=solarDisc*mix(pow(clamp(directSun,0.,1.),1.12),smoothstep(.44,.92,directSun),glossReach)*(1.-underHull*.98)*(1.-leafShade*.95)*(1.-rainCloud*.91);
 float area=sunVisible*distantSlope*(1.-.40*shoreFade);
 float glint=(warmShoulder+mirrorShoulder+mirrorRibbon)*area;
 // Amber at the shoulders, honey-gold at the crest, pale gold only at
 // an intense solar reflection. Keep the green body in the troughs.
 vec3 sunFlash=(vec3(1.,.60,.20)*warmShoulder+vec3(1.,.72,.30)*mirrorShoulder+vec3(1.,.77,.38)*mirrorRibbon)*area;
 // The original V12–V47 glossy water BRDF, shared by comparably
 // sunlit reaches and the golden ginkgo district. Keep the actual
 // present-day shadow mask, water simulation and depth refraction.
 float oldNh=max(0.,dot(N,H)),oldRough=mix(.047+.072*small,.080+.095*small,openLake),oldA2=oldRough*oldRough;
 float oldGgx=oldA2/(3.14159*sqr(oldNh*oldNh*(oldA2-1.)+1.));
 float oldSpec=min(2.7,oldGgx*.19)*smoothstep(.05,.42,dot(N,L))+pow(oldNh,68.)*.058;
 float oldBand=pow(max(dot(normalize(vec3(V.x,0.,V.z)),normalize(vec3(L.x,0.,L.z))),0.),4.);
 float oldMicro=smoothstep(.68,.93,small+.10*sin(p.y*24.6+p.x*3.9+time*2.4));
 float oldScint=pow(oldNh,52.)*smoothstep(.76,.98,noise(p*vec2(17.3,19.1)+vec2(time*.78,-time*.46)))*1.70;
 float oldHighlight=(oldSpec+oldMicro*oldBand*.16+oldScint)*sunVisible*(1.-smoothstep(70.,160.,dist)*.30);
 sunFlash=mix(sunFlash,vec3(1.,.90,.72)*oldHighlight,glossReach);
 glint=mix(glint,oldHighlight,glossReach);
 // A broad, rough-wave reflection under unobstructed lake sky. This is
 // still the same directional sun and physical wave half-vector: no
 // camera-centred stripe and no light behind a real bridge or hull.
 float lakeLobe=openLake*sunVisible*distantSlope*(1.-.62*shoreFade)
   *(.34*pow(nh,5.)+.56*pow(nh,15.))*(.68+.32*pow(1.-nv,.4));
 sunFlash+=vec3(1.,.85,.59)*lakeLobe;
 glint+=lakeLobe;
 // Open reed marsh receives a restrained, directional ribbon of light,
 // rather than the strongest broad white GGX patch of the ginkgo reach.
 // Use the detailed surface normal/real crest and sun shadow; keep all
 // other sections' approved ginkgo-water response unmodified.
 float marshRibbon=(.48*pow(oldNh,6.)+(.33+.54*crest)*pow(oldNh,27.)+.39*pow(oldNh,72.))*sunVisible*distantSlope*(1.-.38*shoreFade);
 // Honey-gold facets follow the unchanged wave half-vector and actual
 // sun visibility, never a screen-wide warm colour grade.
 sunFlash=mix(sunFlash,vec3(1.,.60,.20)*marshRibbon,marsh);
 glint=mix(glint,marshRibbon,marsh);

 // Ink-green shaded water is a pigment/absorption change, not a
 // dark screen overlay. Apply it to the river body before adding the
 // gold light, so bright crests, lanterns and mist stay independent.
 float shadeWater=1.-smoothstep(.18,.82,sunlight);
 float shadedSlope=clamp(.58*leeward+.40*trough,0.,1.);
 float nonGlare=1.-smoothstep(.16,.82,glint);
 float broadWarm=smoothstep(.06,.25,ref.r-ref.b)*smoothstep(.21,.60,refY);
 float brightLantern=smoothstep(.20,.43,ref.r-ref.b)*smoothstep(.34,.68,refY);
 float lanternReflection=mix(brightLantern,broadWarm,solarDisc);
 float inkWeight=clamp(max(shadeWater,.74*shadedSlope*mix(1.,.34,openSun))*nonGlare*(1.-.38*shallow)*(1.-.72*lanternReflection),0.,1.);
 inkWeight*=mix(1.,.83,marsh);
 vec3 inkBody=result*vec3(.34,.49,.42);
 float inkLuma=dot(inkBody,vec3(.2126,.7152,.0722));
 inkBody=mix(inkBody,inkLuma*vec3(.40,1.12,.63),.39);
 result=mix(result,inkBody,inkWeight);
 // A gentle tint of actual reflection under the sun's broad path, rather
 // than a full yellow overlay across every scene.
 result=mix(result,result*vec3(1.24,1.03,.69),area*clamp(.40*lightSlope+.40*sunPath,0.,.67));
 // Warm the solar-side wave shoulders only in the marsh. Shadows and
 // troughs remain original green; horizon and overcast views stay neutral.
 float goldFace=marsh*area*smoothstep(.035,.42,nl)*(.49+.29*pow(oldNh,3.)+.13*crest);
 result=mix(result,result*vec3(1.50,1.065,.46),goldFace);
 // Diffuse gold catches the lit crests even away from the narrow glare.
 // Existing ink-green absorption and under-hull/leaf masks are retained.
 result+=vec3(.130,.067,.012)*goldFace*(.33+.67*clamp(waveBright,0.,1.));
 // A wind front increases the number of small shaded wave faces, as on
 // a real wind-ruffled lake. Preserve the original highlight BRDF;
 // darken the actual rippling body only, with no bright spots or overlay.
 float windFront=inkLocalGust(p,time);
 if(windFront>.00001){
  float ruffle=.5+.5*sin(dot(p,vec2(1.2,2.7))-time*2.9+.4);
  result*=1.-windFront*(.05+.16*ruffle)*(1.-.25*shoreFade);
 }
 result+=sunFlash;
 // Shadowed water still reflects open sky and diffuse light filtering
 // through the canopy. This is soft and broad, with no direct star flares.
 float softSky=(1.-sunVisible)*(.10+.13*sunlight)*(1.-.76*rainCloud)*(1.-underHull*.93)*(1.-leafShade*.65);
 result+=vec3(.77,.72,.43)*warmShoulder*softSky*distantSlope;
 // Rare golden optical accents occur only on the moving illuminated
 // facets, weighted by the same coherent wave normals and local shadows.
 // A macro patch modulates the highlight, never a field of white pixels.
 float facetPatch=noise(p*vec2(1.3,2.15)+vec2(time*.095,-time*.15));
 float facetEnvelope=smoothstep(.72,.94,facetPatch);
 float starCore=(1.85*pow(nh,85.)*sunPath+.46*pow(lightSlope,5.0)*crest)*facetEnvelope*area*(1.-smoothstep(25.,65.,dist));
 starCore*=1.-.78*marsh;
 result+=vec3(1.,.78,.36)*starCore;
 float foam=smoothstep(.13,.67,surf.w)*(.38+.62*noise(p*23.0+vec2(time*.28,-time*.16)));
 float bank=exp(-edge*4.2)*(.35+.65*noise(p*vec2(2.,7.)+vec2(time*.16,-time*.38)));
 result=mix(result,vec3(.43,.60,.37),clamp(foam*.23+bank*.045,0.,.24));
 result=mix(result,mix(vec3(.37,.46,.39),vec3(.42,.45,.33),marsh),1.-exp(-dist*dist*mix(.00018,.000075,marsh)));
 // Direct material fog for the problem area: slowly moving irregular
 // low wisps, integrated into the river shader, without extra screen buffers.
 float cloud0=noise(p*vec2(.22,.115)+vec2(-time*.029,time*.045));
 float cloud1=noise(p*vec2(.51,.31)+vec2(time*.016,-time*.035));
 float smoke=smoothstep(.25,.75,.70*cloud0+.30*cloud1);
 float nearMist=(1.-exp(-dist*.072))*(.095+.16*smoke);
 float remoteMist=(1.-exp(-dist*dist*.00030))*.47;
 float peachNear=peachWater*(1.-smoothstep(21.,85.,dist));
 // Keep longitudinal haze in the distance but avoid whitening the water
 // immediately below the boat; peach reflections and specular crests stay.
 vec3 directFogColor=mix(vec3(.61,.68,.62),vec3(.34,.49,.38),peachNear*.83);
 result=mix(result,directFogColor,reducedMist*min(.65,nearMist+remoteMist)*(1.-.55*marsh)*(1.-.38*peachNear));
 result=mix(result,result*1.16+vec3(.025,.035,.022),reducedMist*.58*(1.-.86*peachNear));
 float shadePeach=peachNear*(.80+.20*reducedMist)*(1.-.35*smoothstep(.045,.24,glint));
 result*=mix(vec3(1.),vec3(.64,.79,.69),shadePeach);
 // In lit air the most intense facets remain luminous through the haze.
 result+=sunFlash*.13*(1.-smoothstep(22.,95.,dist));

 // The opaque water surface also writes a private optical highlight
 // mask in alpha for the postprocess; RGB and depth are unchanged.
 gl_FragColor=vec4(result,1.-clamp(starCore*1.4,0.,1.));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}});water.rotation.x=-PI/2;water.position.set(0,0,0);water.material.uniforms.fluidTexture.value=fluid.texture;water.material.uniforms.bedColor.value=riverbed.target.texture;water.material.uniforms.bedDepth.value=riverbed.target.depthTexture;water.material.uniforms.sunShadowMatrix.value=sun.shadow.matrix;water.material.uniforms.waveNormals.value=waveNormals;scene.add(water);const waterWindow=createWaterDrawWindow(water);let drawnWaterTriangles=waterWindow.fullTriangles;
let surfaceMistTravel=0;
// Irregular air pockets, independent from bridge placement. Some clear reaches remain.
// Distinct drifting banks of mist occupy the canal itself, not the camera.
// The player can enter and leave their soft 3D volumes. Three nearest
// pockets have smooth distance weights to avoid swapping a visible layer.
const mistCrossings=[
 {s:1999,y:1.75,a:1.05,w:5.0,h:2.10,l:7.8},
 {s:20,y:1.48,a:.86,w:4.9,h:1.68,l:6.7},
 {s:42,y:1.62,a:.80,w:4.4,h:1.70,l:7.0},
 {s:66,y:1.25,a:.80,w:4.0,h:1.45,l:5.8},
 {s:93,y:1.65,a:.68,w:4.8,h:1.75,l:6.4},
 {s:124,y:1.42,a:.75,w:4.7,h:1.55,l:6.3},
 {s:154,y:1.32,a:.60,w:4.4,h:1.42,l:6.1},

];
const approachMist=Array.from({length:3},()=>({center:new THREE.Vector3(),radius:new THREE.Vector3(4,1.5,6),active:0}));
function fogPocket(viewer,t){
 const candidates=mistCrossings.map(q=>({q,ss:nearPeriod(q.s,viewer,ROUTE_LENGTH)}));
 for(const v of candidates){const delta=v.ss-viewer;v.weight=(1-smoothStepJS(27,40,delta))*(1-smoothStepJS(9,17,-delta));
  if(v.q.s===1999){const gate=nearPeriod(CITY_GATE_S,viewer,ROUTE_LENGTH);v.weight*=smoothStepJS(gate+1,gate+14,viewer);}
 }
 candidates.sort((a,b)=>b.weight-a.weight||Math.abs(a.ss-viewer-6)-Math.abs(b.ss-viewer-6));
 for(let i=0;i<approachMist.length;i++){
  const v=candidates[i],out=approachMist[i];out.active=0;if(!v||v.weight<=.001)continue;
  const q=v.q,ss=v.ss,phase=ss+Math.sin(t*.115+ss)*(q.marsh?2.8:1.6);
  const crossDrift=Math.sin(surfaceMistTravel*.14+ss*.1)*(q.marsh?3.9:1.30);
  out.center.copy(ringPoint(loc(phase,(q.side?q.side*half(phase)*(q.marsh?.32:.72):0)+crossDrift,q.y+.13*Math.sin(t*.18+ss))));
  out.radius.set(q.w,q.h,q.l);out.active=q.a*v.weight;
 }
}
function updateMist(s,t,dt){
 surfaceMistTravel+=dt*.20;fogPocket(s,t);
}
// Previous translucent cone meshes removed. Depth-aware morning scattering is rendered in morning.js.
architectureStats.lightShafts=0;
let lastShadowS=-100,lastShadowT=-100;
const shadowRight=v3(0,1,0).cross(SUN_DIR).normalize(),shadowUp=SUN_DIR.clone().cross(shadowRight).normalize();
// Stabilize the directional light's projection in world space. Its ortho
// camera tracks the cruiser in whole shadow-map texels, so stationary
// roofs/branches don't swim across pixels as the boat drifts.
function stableShadowTarget(ss){
 const p=ringPoint(loc(ss+15,0,2.2)),texel=(sun.shadow.camera.right-sun.shadow.camera.left)/sun.shadow.mapSize.x;
 const x=p.dot(shadowRight),y=p.dot(shadowUp);
 return p.addScaledVector(shadowRight,Math.round(x/texel)*texel-x).addScaledVector(shadowUp,Math.round(y/texel)*texel-y);
}
function dawnReach(s){const at=mod(s,ROUTE_LENGTH);return Math.max(.65*willowReach(at),.72*lakeReach(at),shallowReach(at));}
const ordinarySunColor=new THREE.Color('#ffe0ad'),marshSunColor=new THREE.Color('#ffb75a'),ordinaryFogColor=new THREE.Color('#c4cfca'),marshFogColor=new THREE.Color('#eed2aa');
function marshDawnWeight(at){return smoothStepJS(1540,1590,at)*(1-smoothStepJS(1875,1940,at));}
function updateMorning(s,t){
 const reach=dawnReach(s),rain=drizzleAt(s);sun.intensity=2.85*(1+.07*reach)*(1-.12*rain);
 const wetland=shallowReach(s);airProfile=atmosphereAt(s,atmosphereMode);
 const at=mod(s,ROUTE_LENGTH),marshDawn=marshDawnWeight(at),townLight=1-smoothStepJS(180,235,at);
 marshSkyDawn12523.value=marshDawn;marshFarGroundFade.value=smoothStepJS(1540,1580,at)*(1-smoothStepJS(1948,1980,at));
 // Sunlight alone warms: untouched ambient/fill keep the green shadows.
 sun.color.copy(ordinarySunColor).lerp(marshSunColor,.99*marshDawn);
 // Lift only the directional light in the open golden wetland, not the
 // exposure, hemisphere fill or neighbouring scenes. Shadow attenuation
 // is compensated below so blocked sunlight retains its former strength.
 const marshSolarGain=1.+.46*marshDawn;sun.intensity*=marshSolarGain;
 scene.fog.color.copy(ordinaryFogColor).lerp(marshFogColor,.72*marshDawn);
 if(morning.scattering.uniforms.marshDawn)morning.scattering.uniforms.marshDawn.value=marshDawn;
 if(morning.composite.uniforms.marshDawn)morning.composite.uniforms.marshDawn.value=marshDawn;
 const steamLake=smoothStepJS(796,835,at)*(1-smoothStepJS(1090,1130,at)),steamMarsh=smoothStepJS(1537,1578,at)*(1-smoothStepJS(1895,1935,at));
 const steamZone=Math.max(steamLake,steamMarsh);
 for(const pass of [morning.scattering,morning.composite])if(pass.uniforms.steamZone){pass.uniforms.steamZone.value=steamZone;pass.uniforms.steamMarsh.value=steamMarsh;}

 marshRainbow.update(camera,smoothStepJS(1545,1580,at)*(1-smoothStepJS(1845,1905,at)));
 oldTownDiffuse.value=townLight*.32;highAirClarity.value=clearHighAirAt(at);lotusUpperClarity.value=smoothStepJS(820,865,at)*(1-smoothStepJS(1070,1110,at));
 reedWeather.value=Math.max(rain,.82*smoothStepJS(1515,1533,at)*(1-smoothStepJS(1555,1604,at)));reedDawn.value=marshDawn;
 const fade=airProfile.blend,safe=fade;
 scene.fog.density=.0118-.0064*wetland-.0025*willowReach(s)+.011*fade+.0011*rain;
 // One stable composite throughout the route. The explicit diagnostic
 // mode, if selected, applies its lighter settings for the entire session.
 renderer.toneMappingExposure=.77+.22*safe;
 hemi.intensity=.80+.42*safe+.04*townLight;
 fill.intensity=.20+.10*safe+.025*townLight;
 skyBounce.intensity=.16+.20*safe+.020*townLight;
 const originalShadow=.86-.12*safe-.06*townLight;
 sun.shadow.intensity=1.-(1.-originalShadow)/marshSolarGain;
 water.material.uniforms.reducedMist.value=safe;
 morning.scattering.uniforms.reachGain.value=(1+.23*reach)*(1-.76*wetland-.24*willowReach(s)+.67*marshDawn);
 morning.composite.uniforms.marshClarity.value=wetland;
 if(morning.composite.uniforms.postStrength)morning.composite.uniforms.postStrength.value=airProfile.postStrength;
 if(morning.composite.uniforms.highAirClarity)morning.composite.uniforms.highAirClarity.value=highAirClarity.value;
 if(morning.composite.uniforms.lotusUpperClarity)morning.composite.uniforms.lotusUpperClarity.value=lotusUpperClarity.value;
 if(morning.scattering.uniforms.lotusUpperClarity)morning.scattering.uniforms.lotusUpperClarity.value=lotusUpperClarity.value;
 if(morning.composite.uniforms.lotusHorizonMist)morning.composite.uniforms.lotusHorizonMist.value=0;
 if(morning.composite.uniforms.mapleLowClarity)morning.composite.uniforms.mapleLowClarity.value=smoothStepJS(1110,1140,at)*(1-smoothStepJS(1306,1320,at));
 if(morning.composite.uniforms.marshHorizonMist)morning.composite.uniforms.marshHorizonMist.value=smoothStepJS(1548,1595,at)*(1-smoothStepJS(1875,1940,at));
 if(Math.abs(s-lastShadowS)>graphics.profile.shadowDistance||t-lastShadowT>graphics.profile.shadowInterval){
  lastShadowS=s;lastShadowT=t;sun.target.position.copy(stableShadowTarget(s));sun.position.copy(sun.target.position).addScaledVector(SUN_DIR,80);sun.target.updateMatrixWorld();
  for(const q of staticChunks)shadowGroup(q.group,Math.abs(routeDelta(q.at,s))<125);
  for(const q of wideSectorMeshes)shadowGroup(q.o,Math.abs(routeDelta(q.at,s))<SECTOR*.5+82,true);
  for(const q of [...dockPlatforms,...bridgePlatforms])shadowGroup(q.p,Math.abs(routeDelta(q.s,s))<125);
  for(const q of districtGroups)shadowGroup(q.p,Math.abs(routeDelta(q.s,s))<90,true);
  for(let i=0;i<dockPeople.length;i++)shadowGroup(dockPeople[i],Math.abs(routeDelta(docks[i].s,s))<70);
  for(const b of traffic)shadowGroup(b.p,Math.abs(b.s-s)<45);
  for(const b of bridgeWalkers)shadowGroup(b.p,Math.abs(routeDelta(b.bs,s))<45);
  renderer.shadowMap.needsUpdate=true;
 }
}
function smoothStepJS(a,b,x){const q=clamp((x-a)/(b-a),0,1);return q*q*(3-2*q)}
const deckMaterials=[m.board,m.warm].map((base,kind)=>Array.from({length:4},(_,i)=>{
 const mt=base.clone();mt.color.multiplyScalar([.98,.88,.78,.66][i]);
 mt.onBeforeCompile=sh=>{sh.vertexShader='varying float vDeckEdge;\n'+sh.vertexShader;sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vDeckEdge=smoothstep(.32,.5,abs(position.x));');sh.fragmentShader='varying float vDeckEdge;\n'+sh.fragmentShader;sh.fragmentShader=sh.fragmentShader.replace('#include <aomap_fragment>','#include <aomap_fragment>\n float deckAO=1.-vDeckEdge*.22;reflectedLight.indirectDiffuse*=deckAO;reflectedLight.indirectSpecular*=deckAO;');};mt.customProgramCacheKey=()=> 'deckAOv23';return mt;
}));
// Hand-painted boat hull, with rounded ends and dark timber planks.
function hull(parent,length=4.3,width=1.65){
 const n=36,planks=6;
 const halfAt=t=>width*.5*(.13+.87*Math.pow(Math.sin(PI*t),.60));
 const sheer=t=>.27+.29*Math.pow(Math.abs(2*t-1),3.5);
 const bottom=t=>-.235+.27*Math.pow(Math.abs(2*t-1),3.);
 function point(t,j,sign){let q=j/planks,w=halfAt(t)*(.52+.48*Math.sin(q*PI*.5)),y=bottom(t)+(sheer(t)-bottom(t))*q;return v3(sign*w,y,(t-.5)*length);}
 for(const sign of [-1,1])for(let j=0;j<planks;j++){
  const P=[],UV=[],I=[];for(let i=0;i<=n;i++){let t=i/n;
   for(const k of [j,j+1]){const v=point(t,k,sign);// Exact shared plank boundaries: timber seams are shading, never gaps.
   P.push(v.x,v.y,v.z);UV.push(t*3.6,k/planks*2);}
   if(i>0){const a=(i-1)*2,b=i*2;I.push(a,b,a+1,b,b+1,a+1)}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();const material=m.boatPlanks[j<2?0:j%3===1?1:2];parent.add(new THREE.Mesh(g,material));
 }
 // solid keel and closed stem, distinct raised rails following the sheer.
 const floorP=[],floorI=[],floorUV=[];for(let i=0;i<=n;i++){const t=i/n;for(const sign of [-1,1]){const v=point(t,0,sign);floorP.push(v.x,v.y,v.z);floorUV.push(sign*.5+.5,t*3);}if(i>0){const a=(i-1)*2,b=i*2;floorI.push(a,b,a+1,b,b+1,a+1)}}
 const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(floorP,3));fg.setAttribute('uv',new THREE.Float32BufferAttribute(floorUV,2));fg.setIndex(floorI);fg.computeVertexNormals();parent.add(new THREE.Mesh(fg,m.boatPlanks[0]));
 for(const sign of [-1,1]){
  for(const k of [1,3,6]){const rail=[];for(let i=0;i<=n;i++){const v=point(i/n,k,sign);v.x+=sign*.012;rail.push(v)}parent.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rail),48,k===6?.043:.015,6,false),k===6?m.beam:m.dark));}
 }
 for(const end of [0,1]){
  const yy=sheer(end),zz=(end-.5)*length;box(parent,m.beam,0,(bottom(end)+yy)*.5,zz,halfAt(end)*2+.035,yy-bottom(end)+.02,.075);
  rod(parent,m.dark,v3(0,bottom(end)-.02,zz),v3(0,yy+.13,zz+(end===0?-.075:.075)),.047);
 }
 // A fitted, solid internal flooring follows the hull on both sides.
 // The decorative deck sits above it; no water is visible through seams.
 const DP=[],DU=[],DI=[],deckY=t=>.129+.20*Math.pow(Math.abs(2*t-1),6);
 const deckHalf=t=>{const q=clamp((deckY(t)-bottom(t))/(sheer(t)-bottom(t)),0,1);return halfAt(t)*(.52+.48*Math.sin(q*PI*.5))-.006;};
 for(let i=0;i<=n;i++){const t=i/n;for(const sign of [-1,1]){DP.push(sign*deckHalf(t),deckY(t),(t-.5)*length);DU.push(sign*.5+.5,t*4);}if(i>0){const a=(i-1)*2,b=i*2;DI.push(a,b,a+1,b,b+1,a+1);}}
 const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.Float32BufferAttribute(DP,3));dg.setAttribute('uv',new THREE.Float32BufferAttribute(DU,2));dg.setIndex(DI);dg.computeVertexNormals();parent.add(new THREE.Mesh(dg,m.board));
 // Real variable-width deck planks over bottom ribs, maintaining playable standing floor height.
 const sections=Math.ceil(length/.23);for(let j=0;j<sections;j++){
  const t=(j+.5)/sections;let w=2*Math.min(deckHalf(j/sections),deckHalf((j+1)/sections))+.012,zz=(t-.5)*length,yy=.14+.20*Math.pow(Math.abs(2*t-1),6);
  const covered=Math.abs(t-.43),shade=covered<.18?3:covered<.28?2:covered<.36?1:0;box(parent,deckMaterials[j%4===0?1:0][shade],0,yy,zz,w,.045,length/sections-.003);
 }
 for(const z of [-length*.275,length*.08])box(parent,m.warm,0,.37,z,width*.76,.085,.30);
 for(const side of [-1,1])for(const t of [.19,.40,.62,.82]){let z=(t-.5)*length,w=halfAt(t);rod(parent,m.beam,v3(side*w*.63,.12,z),v3(side*w*.97,sheer(t)-.025,z),.029);}
 fisherStats.woodBoats++;return parent;
}
// Segmented dark woven wupeng canopy, open bow and stern like the reference crafts.
function wupeng(parent,width,length,base=.42,top=1.61,dark=true){
 const P=[],UV=[],I=[],n=26,k=12;
 for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){let a=(i/n-.5)*PI,t=j/k;P.push(Math.sin(a)*width*.5,base+(top-base)*Math.cos(a),(t-.5)*length);UV.push(i/n*4,t*5);
  if(i<n&&j<k){const q=i*(k+1)+j,b=q+k+1;I.push(q,b,q+1,b,b+1,q+1);}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();parent.add(new THREE.Mesh(g,canopyMaterials[dark?1:0]));
 for(let j=0;j<6;j++){const z=(j/5-.5)*length,pts=[];for(let i=0;i<=20;i++){let a=(i/20-.5)*PI;pts.push(v3(Math.sin(a)*width*.5,base+(top-base)*Math.cos(a)+.012,z))}parent.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,j===0||j===5?.032:.017,6,false),m.beam));}
 for(const side of [-1,1]){
  rod(parent,m.beam,v3(side*(width*.5),base,-length*.5),v3(side*(width*.5),base,length*.5),.032);
  for(const z of [-length*.45,length*.45])rod(parent,m.beam,v3(side*(width*.5),.20,z),v3(side*(width*.5),base,z),.032);
 }
 fisherStats.wupengBoats++;
}
// Small lantern hung from the real arch at the bow or just inside a canopy.
// The paper shell has explicit clearance from the canopy and the hanger
// reaches the underside of the bamboo rib.
function boatLantern(parent,width,length,base,top,front=false,scale=.43){
 const lip=length*.5*(front?-1:1),x=front?0:-width*.24,z=front?lip-.13:lip-.13;
 const arch=base+(top-base)*Math.sqrt(Math.max(0,1-Math.pow(x/(width*.5),2))),y=arch-.38;
 const holder=new THREE.Group();parent.add(holder);
 rod(holder,m.beam,v3(x,arch-.018,lip),v3(x,arch-.018,z),.022);
 rod(holder,m.rope,v3(x,arch-.018,z),v3(x,y+.50*scale,z),.009);
 lantern(holder,x,y,z,scale,false,true);
 const lightAnchor=new THREE.Object3D();lightAnchor.position.set(x,y,z);holder.add(lightAnchor);return lightAnchor;
}
function wickerBasket(parent,x,y,z,sc=1){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(sc);parent.add(g);
 const pts=[[0,0],[.16,0],[.23,.08],[.27,.31],[.25,.35],[.225,.35],[.22,.31],[.17,.075],[0,.035]].map(p=>new THREE.Vector2(...p));
 g.add(new THREE.Mesh(new THREE.LatheGeometry(pts,20),m.woven));
 for(let k=0;k<6;k++)mesh(new THREE.TorusGeometry(.18+.015*k,.007,5,28),m.rope,g,0,.053+k*.049,0,1,1,1,PI/2);
 mesh(new THREE.TorusGeometry(.25,.015,6,30),m.beam,g,0,.34,0,1,1,1,PI/2);
}
const marshAnglers=[];
function makeMarshAnglers(){
 const saved=seed;
 const bambooMat=mat('#837957',wood,{roughness:1}),ropeMat=m.rope;
 for(const [i,[target,side,raft]] of [[1623,1,true],[1741,1,false],[1869,-1,true]].entries()){
  let site=null;
  for(const ds of [0,-4,4,-8,8,-12,12]){const ss=target+ds,W=half(ss);
   for(const depth of [3.1,4.7,6.3,8.0]){
    const off=side*(W-depth);
    if(Math.abs(off)<11.5||docks.some(d=>Math.abs(d.s-ss)<12)||bridgeSites.some(b=>Math.abs(b-ss)<12))continue;
    if([-2.2,0,2.2].some(z=>[-.85,0,.85].some(x=>wetlandBlocked(ss+z,off+x,half)||Math.abs(off+x)>half(ss+z)-.75)))continue;
    site={ss,off};break;
   }
   if(site)break;
  }
  if(!site)continue;
  const p=new THREE.Group(),body=new THREE.Group();scene.add(p);p.add(body);
  if(raft){
   for(let j=0;j<7;j++){const x=(j-3)*.177,len=3.15-.14*Math.abs(j-3);
    mesh(new THREE.CylinderGeometry(.086,.091,len,8),bambooMat,body,x,.015,0,1,1,1,PI/2);
    for(const z of [-.97,.84])mesh(new THREE.TorusGeometry(.091,.012,4,8),ropeMat,body,x,.015,z);
   }
   for(const z of [-.97,.84])rod(body,m.warm,v3(-.62,.11,z),v3(.62,.11,z),.035);
  }else hull(body,3.05,1.19);
  const seatY=raft?.15:.18,z=-.36;
  box(body,m.board,0,seatY+.19,z-.13,.44,.34,.36);
  const person0=person(body,{},true,i+2,'man');person0.position.set(0,seatY,z);person0.scale.setScalar(.92);elderAppearance(person0,true,i);seatedIdle(person0,i*1.71);
  const hat=strawHat(person0,i+1);hat.position.set(0,1.215,-.20);
  const grip=v3(.10,seatY+.62,z+.20),tip=v3(.31,seatY+1.35,2.18);
  tapered(body,m.warm,[grip.clone().add(v3(-.035,-.06,-.13)),grip,grip.clone().lerp(tip,.53).add(v3(.03,.20,0)),tip],.012,.003);
  tapered(body,m.rope,[tip,v3(tip.x+.025,.72,tip.z+.13),v3(tip.x+.045,-.065,tip.z+.21)],.0015,.001);
  sph(body,m.maroon,tip.x+.045,-.048,tip.z+.21,.017,.027,.017);
  wickerBasket(body,-.32,seatY,-.75,.46);
  // Merge stationary craft parts locally by material, preserving the humanoid
  // and its seated animation as separate nodes.
  body.updateMatrixWorld(true);const inv=body.matrixWorld.clone().invert(),buckets=new Map();
  body.traverse(o=>{if(!o.isMesh)return;for(let node=o;node&&node!==body;node=node.parent)if(node===person0)return;
   const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(inv.clone().multiply(o.matrixWorld));const key=Object.keys(g.attributes).sort().join(',');if(!buckets.has(o.material))buckets.set(o.material,new Map());const b=buckets.get(o.material);if(!b.has(key))b.set(key,[]);b.get(key).push({g,o});
  });
  for(const [material,layouts] of buckets)for(const list of layouts.values()){if(list.length>1){const g=mergeGeometries(list.map(q=>q.g),false);if(g){body.add(new THREE.Mesh(g,material));for(const q of list)q.o.removeFromParent();}}list.forEach(q=>q.g.dispose());}
  p.position.copy(ringPoint(loc(site.ss,site.off,.09)));p.rotation.y=yawFor(site.ss)+(i%2?PI:0)+.12; p.userData.marshAngler=true;
  body.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});marshAnglers.push({...site,p,body,phase:i*2.7,raft});
 }
 seed=saved;
}
makeMarshAnglers();
function updateMarshAnglers(t,viewer){
 for(const q of marshAnglers){
  const visible=Math.abs(routeDelta(q.ss,viewer))<92;streamVisible(q.p,visible);if(!visible)continue;
  const y=riverSurfaceHeight(center(q.ss)+q.off,-q.ss,t,fluid);
  q.p.position.y=y+(q.raft?.012:.12);q.body.rotation.x=.012*Math.sin(t*.78+q.phase);q.body.rotation.z=.018*Math.sin(t*.95+q.phase);
 }
}
const boat=new THREE.Group();boat.userData.willowShape={length:4.3,width:1.65,roof:[.60,.915,.725,1.66],base:.48,crew:[-1.20,.25,.31,2.02]};scene.add(boat);hull(boat);
const canopy=new THREE.Group();canopy.position.z=-.60;boat.add(canopy);wupeng(canopy,1.45,1.83,.48,1.66,true);
const playerLantern=boatLantern(canopy,1.45,1.83,.48,1.66,false,.43);wickerBasket(boat,-.49,.18,-1.47,.57);
const boatLiftMats=new Map();
boat.traverse(o=>{if(!o.isMesh||!o.material?.isMeshStandardMaterial)return;const base=o.material;if(!boatLiftMats.has(base)){
 const mt=base.clone(),prior=base.onBeforeCompile,key=base.customProgramCacheKey();mt.onBeforeCompile=sh=>{prior.call(mt,sh);sh.fragmentShader=sh.fragmentShader.replace('#include <aomap_fragment>','#include <aomap_fragment>\n vec3 quietDeckLight=sqrt(max(diffuseColor.rgb,vec3(0.)))*vec3(.095,.113,.102);reflectedLight.indirectDiffuse+=quietDeckLight*(1.-smoothstep(.08,.32,length(reflectedLight.directDiffuse)));');};mt.customProgramCacheKey=()=>key+'_playerWoodShadowLift90';boatLiftMats.set(base,mt);
 }o.material=boatLiftMats.get(base);});
const boatAmbientFill=new THREE.PointLight('#d7dfcb',.72,3.9,2);boatAmbientFill.position.set(0,2.28,.55);boat.add(boatAmbientFill);

// Player boat operator is the same high-detail Hanfu mesh as the dock model, with a new 14-joint skin.
const rower=new THREE.Group();rower.position.set(.02,.18,1.20);boat.add(rower);
const rowerRig=rigPerson(rower,0,'man',true);
let playerCape=null;const capeArmPoints={value:Array.from({length:4},()=>v3(0,-50,0))};
const rowerBounce=new THREE.PointLight('#c4d8cb',3.10,4.7,2);
rowerBounce.position.set(.10,2.15,1.38);rower.add(rowerBounce);

if(rowerRig.src){
 const rainCape=new THREE.Group(),g=makeStrawCape(),cloth=new THREE.MeshStandardMaterial({color:'#c5ae86',vertexColors:true,side:THREE.DoubleSide,roughness:1.,metalness:0});rainCape.userData.selfShadowCape=true;cloth.userData.capeReceiver=true;
 // Fibre ends respond to the same gentle wind that drives river vapour and trees.
 cloth.onBeforeCompile=shader=>{shader.uniforms.capeClock=windClock;shader.uniforms.capeWind=windGust;shader.uniforms.capeArms=capeArmPoints;shader.vertexShader='uniform float capeClock,capeWind;\nuniform vec3 capeArms[4];\nvec3 capeAvoid(vec3 p,vec3 a,vec3 b){vec3 ab=b-a;float h=clamp(dot(p-a,ab)/max(dot(ab,ab),.000001),0.,1.);vec3 d=p-(a+ab*h);float len=length(d);vec3 n=len>.0001?d/len:normalize(vec3(sign(p.x),.5,0.));return p+n*max(0.,.095-len);}\n'+shader.vertexShader;
 shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float loose=pow(clamp((1.38-position.y)/.48,0.,1.),2.);transformed.x+=loose*sin(capeClock*2.4+position.x*24.+position.z*18.)*(.003+.010*capeWind);transformed.z+=loose*cos(capeClock*1.9+position.z*25.)*(.003+.009*capeWind);float sideMask=smoothstep(.10,.20,abs(position.x));transformed=mix(transformed,capeAvoid(transformed,capeArms[0],capeArms[1]),sideMask);transformed=mix(transformed,capeAvoid(transformed,capeArms[2],capeArms[3]),sideMask);');shader.fragmentShader=shader.fragmentShader.replace('#include <aomap_fragment>','#include <aomap_fragment>\n reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.025,.030,.023);');};cloth.customProgramCacheKey=()=> 'player-rice-stalks9926';
 for(const geom of [g.shell,g.fibers]){const m=new THREE.Mesh(geom,cloth);m.userData.capeFineFibres=geom===g.fibers;m.castShadow=!m.userData.capeFineFibres;m.receiveShadow=false;rainCape.add(m);}
 const collar=new THREE.Mesh(g.collar,new THREE.MeshStandardMaterial({color:'#8b734d',roughness:1}));collar.castShadow=true;collar.material.userData.capeReceiver=true;rainCape.add(collar);
 rowerRig.src.add(rainCape);rowerRig.src.updateMatrixWorld(true);if(rowerRig.bones?.Chest)rowerRig.bones.Chest.attach(rainCape);playerCape=rainCape;fisherStats.capes++;
}
const passengerGroup=new THREE.Group();passengerGroup.position.set(0,.18,-.70);boat.add(passengerGroup);box(boat,m.board,0,.51,-.43,1.10,.15,.40);for(const x of [-.38,.38])box(boat,m.dark,x,.32,-.43,.085,.28,.11);
const passengerWoman=person(passengerGroup,{},true,0,'woman');passengerWoman.rotation.y=PI;
const passengerMan=person(passengerGroup,{},true,0,'man');passengerMan.rotation.y=PI;
seatedIdle(passengerWoman,.9);seatedIdle(passengerMan,3.4);const passenger=passengerGroup;passenger.visible=false;passengerMan.visible=false;
// Sculling pin: wooden bracket fastened to the stern gunwale, with a
// rounded socket at the invariant pivot. The oar rotates, never translates
// away from this mounting point.
function scullSocket(parent,pivot,scale=1){
 const x=pivot.x,y=pivot.y,z=pivot.z;
 box(parent,m.beam,x-.045*scale,y-.22*scale,z,.19*scale,.12*scale,.25*scale);
 rod(parent,m.warm,v3(x,y-.25*scale,z),v3(x,y-.045*scale,z),.060*scale);
 const socket=mesh(new THREE.SphereGeometry(.077*scale,12,8),m.dark,parent,x,y,z,1,.72,1);
 return socket;
}
function placeScull(o,pose){
 o.position.set(pose.handle.x,pose.handle.y,pose.handle.z);
 o.quaternion.setFromUnitVectors(v3(0,1,0),v3(pose.direction.x,pose.direction.y,pose.direction.z));
 o.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(v3(0,1,0),pose.roll));
}
const scullPivot=v3(.60,.62,1.42),scullInner=1.09,scullOuter=1.52;
scullSocket(boat,scullPivot);
const oar=new THREE.Group();boat.add(oar);rod(oar,m.warm,v3(0,0,0),v3(0,2.18,0),.037);mesh(new THREE.CapsuleGeometry(.14,.47,3,10),m.warm,oar,0,2.34,0,.23,1,1);
mesh(new THREE.TorusGeometry(.045,.009,5,16),m.rope,oar,0,scullInner,0,1,1,1,PI/2);
const gripTop=v3(0,.10,0),gripLower=v3(0,.33,0),bladeTip=v3(0,2.61,0);
let strokePhase=0,strokeActive=false,lastOarWet=false,lastSplashTime=0;
let leafImpacts=0,leafCursor=0,dripCursor=0;const leafEffects=Array.from({length:MAX_LEAF_RIPPLES},()=>({x:0,z:0,birth:-100,strength:0})),dripEffects=Array.from({length:MAX_DRIP_RIPPLES},()=>({x:0,z:0,birth:-100,strength:0}));
function leafTouch(ss,off,size,petal=false){if(Math.abs(off)>half(ss)-.10)return false;const x=center(ss)+off,z=-ss,e=leafEffects[leafCursor++%MAX_LEAF_RIPPLES];e.x=x;e.z=z;e.birth=t;e.strength=clamp(size*(petal?.78:1.20),.35,1.45);fluid.impulse(x,z,.060*e.strength,.17,0);leafImpacts++;if(typeof s!=='undefined'&&Math.abs(ss-s)<12)riverSound.leaf(petal,Math.max(-1,Math.min(1,off/half(ss))));return true;}
const waveEffects=Array.from({length:MAX_PADDLE_RIPPLES},()=>({x:0,z:0,birth:-100,strength:0}));
const splashGeo=new THREE.SphereGeometry(1,10,7);
{const p=splashGeo.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),taper=y>0?1-.38*y:1;p.setXYZ(i,p.getX(i)*taper,y,p.getZ(i)*taper);}p.needsUpdate=true;splashGeo.computeVertexNormals();}
const splashMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,
 vertexShader:`varying vec3 vN;varying vec3 vV;varying vec3 vL;
 void main(){vec4 pos=modelViewMatrix*instanceMatrix*vec4(position,1.0);vN=normalize(normalMatrix*mat3(instanceMatrix)*normal);vV=-pos.xyz;vL=mat3(viewMatrix)*normalize(vec3(-.94,.19,-.28));gl_Position=projectionMatrix*pos;}`,
 fragmentShader:`varying vec3 vN;varying vec3 vV;varying vec3 vL;
 void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 v=normalize(vV),h=normalize(v+normalize(vL));float f=pow(1.-max(0.,dot(n,v)),3.0);float hi=pow(max(0.,dot(n,h)),52.0);float shine=pow(max(0.,dot(n,normalize(v+vec3(0.,.5,.45)))),26.0)*.28;vec3 tint=mix(vec3(.25,.40,.36),vec3(.73,.85,.80),f);tint+=vec3(1.0,.94,.82)*(hi+shine);gl_FragColor=vec4(tint,clamp(.075+.58*f+.80*hi+.34*shine,0.,.82));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
const droplets=new THREE.InstancedMesh(splashGeo,splashMat,360);scene.add(droplets);droplets.frustumCulled=false;
const sheetP=[],sheetI=[];
for(let i=0;i<=10;i++){const u=i/10,w=.44*Math.sin(Math.PI*u)*(.90+.10*Math.sin(i*2.1))+.012;for(const side of [-1,0,1])sheetP.push(side*w,.50*Math.sin(Math.PI*u*.84)+.15*u, u-.5);if(i<10){const j=i*3,b=j+3;sheetI.push(j,b,j+1,j+1,b,b+1,j+1,b+1,j+2,j+2,b+1,b+2);}}
const sheetGeo=new THREE.BufferGeometry();sheetGeo.setAttribute('position',new THREE.Float32BufferAttribute(sheetP,3));sheetGeo.setIndex(sheetI);sheetGeo.computeVertexNormals();
const splashSheets=new THREE.InstancedMesh(sheetGeo,splashMat,72);splashSheets.frustumCulled=false;splashSheets.count=0;scene.add(splashSheets);
const sheets=Array.from({length:72},()=>({t:-100,p:v3(0,0,0),v:v3(0,0,0),angle:0,size:.1}));let sheetCursor=0;
const splashData=Array.from({length:360},()=>({active:false,t:-100,p:v3(0,0,0),v:v3(0,0,0),size:.01,drip:false}));let splashIndex=0,ringIndex=0,splashCount=0,dripCount=0,dropImpacts=0,wetUntil=-100,lastDrip=-100;
function drop(pos,velocity,size,drip=false){
 const d=splashData[splashIndex++%splashData.length];d.active=true;d.t=t;d.p.copy(pos);d.v.copy(velocity);d.size=size;d.drip=drip;if(drip)dripCount++;else splashCount++;
}
function dropRipple(x,z,power){
 if(Math.abs(x-center(-z))>half(-z)-.06)return;
 const e=dripEffects[dripCursor++%MAX_DRIP_RIPPLES];e.x=x;e.z=z;e.birth=t;e.strength=power;fluid.impulse(x,z,.022*power,.125,0);dropImpacts++;
}
function addSplash(pos,kind=0,flow=v3(0,0,0),energy=1,soundKind=kind){
 if(Math.abs(pos.x-center(-pos.z))>half(-pos.z)-.04)return;
 energy=clamp(energy,.14,1.65);riverSound.splash(soundKind,energy,.62);
 const w=waveEffects[ringIndex++%MAX_PADDLE_RIPPLES];w.x=pos.x;w.z=pos.z;w.birth=t;w.strength=(kind===0?1.14:kind===1?.60:.30)*energy;
 const force=(kind===0?.36:kind===1?.15:.045)*energy;
 fluid.impulse(pos.x,pos.z,force,kind===0?.29:.23,(kind===0?.32:kind===1?.13:.028)*energy);
 const horizontal=Math.hypot(flow.x,flow.z),direction=horizontal>.08?Math.atan2(flow.x,flow.z):0;
 if(kind!==2)fluid.impulse(pos.x-Math.sin(direction)*.23,pos.z-Math.cos(direction)*.23,-force*.46,.27,.025*energy);
 const count=Math.max(2,Math.round((kind===0?21:kind===1?8:13)*energy)),baseY=riverSurfaceHeight(pos.x,pos.z,t,fluid);
 // Water is displaced mainly along the moving blade's direction; fine ejecta
 // spread into a fan. Vertical entry speed provides the upward impulse.
 for(let j=0;j<count;j++){
  const a=direction+rr(-1.05,1.05),r=rr(.015,.085),p=pos.clone();p.x+=Math.cos(a)*r;p.z+=Math.sin(a)*r;
  p.y=kind===2?Math.max(baseY+.025,pos.y):baseY+.025;
  const speed=rr(.18,.57)+Math.min(2.6,horizontal)*rr(.18,.49),up=kind===2?rr(.06,.33)+Math.max(0,flow.y)*.20:rr(.22,.78)+Math.max(0,-flow.y)*rr(.18,.40);
  const v=v3(Math.sin(a)*speed,Math.min(2.05,up)*Math.sqrt(energy),Math.cos(a)*speed);
  drop(p,v,rr(.0045,.017)*Math.pow(energy,.23)*(j%9===0?1.22:1),false);
 }
 if(kind!==1&&energy>.42){for(let j=0;j<Math.max(1,Math.round(4*energy));j++){const sh=sheets[sheetCursor++%sheets.length],a=direction+rr(-.70,.70);sh.t=t;sh.angle=a;sh.size=rr(.085,.18)*Math.sqrt(energy);sh.p.copy(pos);sh.p.y=baseY+.020;sh.v.set(Math.sin(a)*rr(.35,.85)*energy,rr(.33,.78)*energy,Math.cos(a)*rr(.35,.85)*energy);}}
}
function updateSplash(t){
 let count=0;
 for(const d of splashData){if(!d.active)continue;const age=t-d.t;if(age<0||age>1.7){d.active=false;continue;}
  // Analytic gravity plus air drag: small spray beads decelerate faster.
  const k=clamp(.021/d.size,.55,3.8),decay=Math.exp(-k*age),flight=(1-decay)/k;
  const p=d.p.clone().addScaledVector(d.v,flight);p.y+=9.81/k*(flight-age);const level=riverSurfaceHeight(p.x,p.z,t,fluid);
  if(age>.028&&p.y<=level){d.active=false;const impactSpeed=Math.abs((d.v.y+9.81/k)*decay-9.81/k),power=clamp(Math.pow(d.size/.014,2)*impactSpeed*.16,.035,.60);dropRipple(p.x,p.z,power);if(d.drip)riverSound.drip(power);continue;}
  dummy.position.copy(ringPoint(p));const vY=(d.v.y+9.81/k)*decay-9.81/k;
  dummy.rotation.set(Math.atan2(d.v.z,Math.abs(vY)+.08)*.3,0,-Math.atan2(d.v.x,Math.abs(vY)+.08)*.3);
  const r=d.size;dummy.scale.set(r*.80,r*(d.drip?1.22+Math.min(2.5,Math.abs(vY)*.57):1.05+Math.min(1.8,Math.abs(vY)*.35)),r*.80);dummy.updateMatrix();droplets.setMatrixAt(count++,dummy.matrix);
 }
 droplets.count=count;droplets.instanceMatrix.needsUpdate=true;
 let n=0;for(const sh of sheets){const age=t-sh.t;if(age<0||age>.30)continue;const p=sh.p.clone().addScaledVector(sh.v,age);p.y-=3.2*age*age;
  if(p.y<riverSurfaceHeight(p.x,p.z,t,fluid))continue;
  const sc=sh.size*(1+age*2.6)*(1-age/.31);dummy.position.copy(ringPoint(p));dummy.rotation.set(-age*1.4,sh.angle+yawFor(-p.z),0);dummy.scale.set(sc,sc*.65,sc*1.6);dummy.updateMatrix();splashSheets.setMatrixAt(n++,dummy.matrix);
 }splashSheets.count=n;splashSheets.instanceMatrix.needsUpdate=true;
}
const bankSpray=createBankSpray(center,half,riverSurfaceHeight,(q,power)=>{
 const n=Math.max(3,Math.round(6*power)),ds=slope(q.ss),inward=v3(-q.side,0,-q.side*ds).normalize();
 for(let j=0;j<n;j++){
  const zz=q.z+rr(-.19,.19),xx=center(-zz)+q.side*(half(-zz)-rr(.20,.34));
  const p=v3(xx,riverSurfaceHeight(xx,zz,t,fluid)+.018,zz);
  const v=inward.clone().multiplyScalar(rr(.12,.43)*(.6+power)).add(v3(0,rr(.39,.96)*(.60+power),rr(-.19,.19)));
  drop(p,v,rr(.008,.021)*(.78+power*.35));
 }
 if(power>.4){const sh=sheets[sheetCursor++%sheets.length];sh.t=t;sh.angle=Math.atan2(inward.x,inward.z);sh.size=.15+.09*power;sh.p.set(q.x,q.h+.025,q.z);sh.v.copy(inward).multiplyScalar(.29).add(v3(0,.48*power,0));}
});
await startupFrame();
const dragonflies=createDragonflies(scene,center,half),butterflies=createButterflies(scene,butterflySpots,routeDelta,87561,{center,half,ringPoint,logicalPoint,bankY:naturalBankY,blocked:[...bridgeSites,...docks.map(d=>d.s)]});
let fishRippleCount=0;
function rippleFish(ss,off,power){if(Math.abs(off)>half(ss)-.10)return;const x=center(ss)+off,z=-ss,e=leafEffects[leafCursor++%MAX_LEAF_RIPPLES];e.x=x;e.z=z;e.birth=t;e.strength=power;fluid.impulse(x,z,.047*power,.18,0);fishRippleCount++;}
const surfaceFish=createFishSurfaceEvents(scene,riverbed,center,half,fluid,rippleFish,pos=>addSplash(pos,2,v3(0,.35,0),.22,3));
const mandarinDucks=createMandarinDucks(scene,center,half,fluid,(ss,off,power)=>{if(Math.abs(off)<half(ss)-.1)rippleFish(ss,off,Math.max(.20,power*1.7));});
function syncDuckContact12562(viewer){
 for(let i=0;i<mandarinDucks.pair.length;i++){const d=mandarinDucks.pair[i],u=duckContact12562[i];if(!d.root.visible){u.set(0,-1000,0,0);continue;}const pt=logicalPoint(d.root.position,viewer);u.set(pt.x,pt.z,d.root.rotation.y-yawFor(-pt.z),1);}
}
let lastBlade=null,lastWetFraction=0,film=0,dripVolume=0;
let scullEngagement=0;const paddleStats={immersion:0,drag:0,maxImmersion:0,maxDrag:0,entries:0,exits:0,film:0,pivotError:0,sculling:true};
function rowPose(cycle,working,reverse=false,dt=1/60){
 scullEngagement+=(Number(working)-scullEngagement)*Math.min(1,dt*4.1);
 const pose=scullPose(cycle,scullEngagement,scullPivot,scullInner,scullOuter,reverse),lean=pose.lean+(.012*Math.sin(t*1.54)+.008*Math.sin(t*.47))*(1-scullEngagement);
 placeScull(oar,pose);
 rower.updateMatrixWorld(true);oar.updateMatrixWorld(true);
 const actualPivot=oar.localToWorld(v3(0,scullInner,0)),socketWorld=boat.localToWorld(scullPivot.clone());
 paddleStats.pivotError=Math.max(paddleStats.pivotError,actualPivot.distanceTo(socketWorld));
 poseArms(rowerRig,[oar.localToWorld(gripTop.clone()),oar.localToWorld(gripLower.clone())],lean);
 if(playerCape&&rowerRig.bones){rowerRig.root.updateMatrixWorld(true);for(const [i,name] of ['UpperArmL','ForearmL','UpperArmR','ForearmR'].entries()){const b=rowerRig.bones[name];if(b){b.getWorldPosition(capeArmPoints.value[i]);playerCape.worldToLocal(capeArmPoints.value[i]);}}}
 if(rowerRig.bones){const b=rowerRig.bones;idleTurn(b.Head,.025*Math.sin(cycle*TAU)*scullEngagement,.028*Math.sin(cycle*TAU)*scullEngagement+.08*Math.sin(t*.39)*(1-scullEngagement),.017*Math.sin(t*.46));}
 const actualTip=oar.localToWorld(bladeTip.clone()),step=Math.max(.008,dt);
 const flow=lastBlade?actualTip.clone().sub(lastBlade).multiplyScalar(1/step):v3(0,0,0);if(flow.length()>5.5)flow.setLength(5.5);
 // Integrate submerged area along the blade rather than using a single point.
 let immersed=0,wetPos=v3(0,0,0),lowest=actualTip.clone();
 for(let j=0;j<8;j++){const pt=oar.localToWorld(v3(0,2.08+j*.085,0)),surface=riverSurfaceHeight(pt.x,pt.z,t,fluid);
  if(pt.y<lowest.y)lowest.copy(pt);
  const w=clamp((surface-pt.y+.045)/.09,0,1);immersed+=w;wetPos.addScaledVector(pt,w);
 }
 const fraction=immersed/8,wet=fraction>.055;
 if(immersed>.001)wetPos.multiplyScalar(1/immersed);else wetPos.copy(lowest);
 const localWater=riverSurfaceHeight(wetPos.x,wetPos.z,t,fluid),horizontal=Math.hypot(flow.x,flow.z);
 // Drag scales approximately with wetted area and squared blade speed.
 const drag=clamp(fraction*horizontal*horizontal*(.30+.18*Math.abs(Math.cos(cycle*TAU))),0,1.65);
 paddleStats.immersion=fraction;paddleStats.drag=drag;paddleStats.maxImmersion=Math.max(paddleStats.maxImmersion,fraction);paddleStats.maxDrag=Math.max(paddleStats.maxDrag,drag);
 if(wet){film=clamp(Math.max(film,fraction*.84)+fraction*step*.6,0,1);
  if(horizontal>.08&&Math.abs(wetPos.x-center(-wetPos.z))<half(-wetPos.z)-.10){
   const dir=v3(flow.x,0,flow.z).normalize(),pressure=drag*step*.9;
   fluid.impulse(wetPos.x+dir.x*.18,wetPos.z+dir.z*.18,pressure,.27,pressure*.10);
   fluid.impulse(wetPos.x-dir.x*.21,wetPos.z-dir.z*.21,-pressure*.70,.25,pressure*.025);
  }
  if(!lastOarWet){paddleStats.entries++;const pos=wetPos.clone();pos.y=localWater+.018;addSplash(pos,0,flow,clamp(.23+Math.max(0,-flow.y)*.18+drag*.18,.22,.80));lastSplashTime=t;}
  else if(t-lastSplashTime>.30&&drag>.17){const pos=wetPos.clone();pos.y=localWater+.018;addSplash(pos,1,flow,clamp(drag*.45,.12,.72));lastSplashTime=t;}
 }else{
  if(lastOarWet){paddleStats.exits++;const pos=lowest.clone();pos.y=Math.max(localWater+.025,pos.y);addSplash(pos,2,flow,clamp(film*.86+Math.max(0,flow.y)*.14,.22,1.25));}
  // Retained film drains from the lowest edge of the blade; rate falls as it dries.
  const runoff=film*(.92+horizontal*.18)*step;film=Math.max(0,film-runoff);dripVolume+=runoff;
  if(dripVolume>.034&&lowest.y>riverSurfaceHeight(lowest.x,lowest.z,t,fluid)+.025){dripVolume-=.034;
   const p=lowest.clone().add(v3(rr(-.012,.012),-.008,rr(-.012,.012))),size=rr(.0055,.0115)*Math.pow(Math.max(.12,film),.17);
   drop(p,v3(flow.x*.46+rr(-.035,.035),Math.min(.18,flow.y*.12)-.09,flow.z*.46+rr(-.035,.035)),size,true);
  }
 }
 if(wet&&lastWetFraction===0)dripVolume=0;
 paddleStats.film=film;lastWetFraction=fraction;lastOarWet=wet;lastBlade=actualTip.clone();
}
// River traffic. Distinct fishing, merchant and passenger sampans, instead of rubble or logs.
const traffic=[];
const waterMarketGoods={
 tea:mat('#77784b'),fabrics:['#8b4e5b','#6d8994','#dcc486','#a1b28e','#a4776b'].map(c=>mat(c,linenMap)),
 fish:mat('#829994',null,{roughness:.63,metalness:.12}),flower:['#e2a6bc','#e9e0ab','#bca1ca','#efc6b2'].map(c=>mat(c))
};
function vendorGoods(p,config,i,length,width){
 const ware=config.ware??i%7,z=-length*.24;
 const counter=box(p,m.board,0,.43,z,width*.84,.15,length*.44);counter.userData.vendorWare=MARKET_WARES[ware];
 for(let j=0;j<3;j++){const xx=(j-1)*width*.24,zz=z+(.10+.13*Math.sin(j+i));
  if(ware===0||ware===1||ware===5){
   wickerBasket(p,xx,.49,zz,.69);
   for(let n=0;n<9;n++){const x=xx+rr(-.13,.13),f=zz+rr(-.12,.12),y=.72+rr(-.01,.065);
    if(ware===0)sph(p,marketFruit[(n+j)%4],x,y,f,.055,.052,.055);
    else if(ware===1){const g=sph(p,m.leaf[(n+j)%4],x,y,f,.052,.049,.078);g.rotation.y=rr(0,TAU);for(let q=0;q<2;q++)sph(p,m.leaf[(n+1+q)%4],x+rr(-.035,.035),y+.045,f+rr(-.035,.035),.025,.039,.040);}
    else{const fish=sph(p,waterMarketGoods.fish,x,y,f,.043,.026,.12);fish.rotation.y=rr(0,PI);const tail=mesh(new THREE.ConeGeometry(.047,.07,4),waterMarketGoods.fish,p,x,y,f+.11,.80,.80,.40,PI/2,fish.rotation.y);tail.rotation.z=fish.rotation.y;}
   }
  }else if(ware===2||ware===3){
   for(let n=0;n<4;n++){const x=xx+rr(-.10,.10),f=zz+(n-1.5)*.14;const h=ware===2?.21:rr(.18,.35),rad=ware===2?.08:rr(.055,.105);
    const jarGeo=new THREE.LatheGeometry([[0,0],[rad*.77,0],[rad,h*.33],[rad*.83,h*.68],[rad*.47,h*.82],[rad*.48,h]].map(q=>new THREE.Vector2(...q)),12);mesh(jarGeo,ware===2?pottery[(j+n)%2]:pottery[(j+n)%4],p,x,.51,f);
    if(ware===2){mesh(new THREE.CylinderGeometry(rad*.61,rad*.65,.035,12),m.warm,p,x,.51+h+.02,f);box(p,m.cream,x,.62,f+rad*.88,rad*.9,.10,.012);}
   }
  }else if(ware===4){
   for(let n=0;n<4;n++){const y=.55+n*.09;box(p,waterMarketGoods.fabrics[(j+n)%5],xx,y,zz,width*.22,.083,.38,0,rr(-.08,.08));}
   for(let n=0;n<2;n++)mesh(new THREE.CylinderGeometry(.062,.062,.36,12),waterMarketGoods.fabrics[(j+n+2)%5],p,xx+.03,.98,zz+n*.13,1,1,1,0,0,PI/2);
  }else{
   wickerBasket(p,xx,.50,zz,.80);
   for(let n=0;n<7;n++){const x=xx+rr(-.13,.13),f=zz+rr(-.14,.14),y=.85+rr(.00,.18);rod(p,m.leaf[1],v3(xx,.66,zz),v3(x,y,f),.009);for(let q=0;q<5;q++){const a=q*TAU/5;sph(p,waterMarketGoods.flower[(n+j)%4],x+Math.cos(a)*.037,y,f+Math.sin(a)*.037,.035,.015,.035);}}
  }
 }
}
function otherBoat(config,i){
 const p=new THREE.Group(),length=config.length,width=config.width;hull(p,length,width);
 const hasRoof=config.type===0||config.type===2;
 p.userData.willowShape={length,width,base:.38,roof:hasRoof?[.28,length*.215,width*.435,config.type===2?1.50:1.39]:[0,0,0,0],crew:[-length*.31,.22,.26,1.70]};
 const cabin=new THREE.Group();p.add(cabin);cabin.position.z=-.28;
 if(config.type===0||config.type===2){
  const w=width*.87,dep=length*.43;wupeng(cabin,w,dep,.38,config.type===2?1.50:1.39,config.type===2||i%2===0);
  if(config.type===2)boatLantern(cabin,w,dep,.38,1.50,i%2===0,.39);else if(i%5===0)boatLantern(cabin,w,dep,.38,1.39,true,.35);
  if(config.type===0){wickerBasket(p,-width*.25,.16,-length*.33,.65);wickerBasket(p,width*.18,.16,-length*.34,.49);}
 }
 if(config.type===1){
   if(!config.marketRow)for(let j=0;j<4;j++){const x=(j%2-.5)*width*.48,z=-length*.25+Math.floor(j/2)*.63;
    const crate=box(p,j%2?m.warm:m.board,x,.37,z,.44,.34,.53);crate.rotation.y=rr(-.09,.09);
    for(const side of [-1,1])box(p,m.dark,x+side*.16,.53,z,.027,.035,.54);
   }
   if(!config.marketRow)for(let j=0;j<2;j++){const barrel=mesh(new THREE.CylinderGeometry(.19,.21,.39,10),m.warm,p,(j-.5)*.39,.38,.24);for(const y of [.23,.52])mesh(new THREE.TorusGeometry(.2,.025,4,12),m.dark,p,barrel.position.x,y,.24,1,1,1,PI/2)}
   if(config.moored){
     vendorGoods(p,config,i,length,width);
     if(config.basin&&(config.awning??i%3!==0)){
      const awn=length*(config.ware===4?.57:.45),w=width*1.06,cy=config.ware===6?1.63:1.48,z=-length*.16;
      for(const x of [-w*.43,w*.43])for(const dz of [-awn*.42,awn*.42])rod(p,m.beam,v3(x,.28,z+dz),v3(x,cy,z+dz),.025);
      const P=[],UV=[],I=[];for(let a=0;a<=10;a++)for(let b=0;b<=8;b++){const u=a/10,v=b/8;P.push((u-.5)*w,cy+.16*Math.sin(PI*u)-.035*Math.sin(PI*v),z+(v-.5)*awn);UV.push(u,v);if(a<10&&b<8){const j=a*9+b;I.push(j,j+9,j+1,j+1,j+9,j+10);}}
      const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));gg.setIndex(I);gg.computeVertexNormals();p.add(new THREE.Mesh(gg,marketCanvas[i%marketCanvas.length]));
      for(const d of [-1,1])rod(p,m.warm,v3(-w*.5,cy,z+d*awn*.5),v3(w*.5,cy,z+d*awn*.5),.023);
      lantern(p,config.moorSide*width*.44,cy-.19,z+awn*.42,.47,false,true);
     }
   }

 }
 let seatVisual=null;if(config.type===2){const seated=person(p,{},true,i%6,i%2?'man':'woman');seated.position.set(0,.18,-.42);seated.rotation.y=PI;seatedIdle(seated,i*1.32);seatVisual=seated;box(p,m.board,0,.51,-.19,width*.70,.15,.34);}
 const scull=npcScullLayout(length,width),driver=new THREE.Group();p.add(driver);driver.position.set(config.moored?0:scull.driver.x,.14,length*.31);driver.scale.setScalar(.85);const rigInfo=config.moored?idleRig(driver,'man',i%5,1.72,i*.66,false,'default',true,false):rigPerson(driver,1+i%8,'man');
 const seatedCrew=!config.moored&&((config.type===1&&i%2===0)||(config.type===0&&i%4===1))&&!!rigInfo.src&&retargetSeatedLegs(rigInfo.src,seatedTang);
 if(seatedCrew){
  driver.position.y=.14-SEATED_LIFT*.85*.98;
  // Bench with a sculpted seated pelvis in contact, both feet firmly on
  // the deck. The cuffs follow the original seated scan's leg shift.
  const seat=box(p,m.board,scull.driver.x,.425,length*.31+.026,width*.64,.09,.36);
  const supportX=width*.24;for(const sign of [-1,1])box(p,m.beam,scull.driver.x+sign*supportX,.285,length*.31+.026,.095,.22,.29);
  rigInfo.src.updateWorldMatrix(true,true);
  for(const cuff of rigInfo.costume||[])if(cuff.userData.lowerTrouserCuff&&cuff.parent){
   const pt=rigInfo.src.worldToLocal(cuff.getWorldPosition(v3(0,0,0)));pt.y+=SEATED_LIFT;pt.z+=.446;cuff.position.copy(cuff.parent.worldToLocal(rigInfo.src.localToWorld(pt)));
  }
  p.userData.willowShape.crew=[-length*.31,.22,.26,1.37];
 }
 const npcRainCape=config.moored?null:addNpcRainCape(rigInfo,i);
 const npcPivot=config.moored?v3(width*.38,.53,length*.365):v3(scull.pivot.x,seatedCrew?.48:scull.pivot.y,scull.pivot.z),npcInner=scull.inner,npcOuter=scull.outer;scullSocket(p,npcPivot,.75);const paddle=new THREE.Group();p.add(paddle);
 rod(paddle,m.warm,v3(0,0,0),v3(0,1.79,0),.028);mesh(new THREE.CapsuleGeometry(.105,.37,3,10),m.warm,paddle,0,2.00,0,.24,1,1);mesh(new THREE.TorusGeometry(.034,.007,5,14),m.rope,paddle,0,npcInner,0,1,1,1,PI/2);
 if(config.marketRow){for(const z of [-length*.32,length*.32]){rod(p,m.rope,v3(config.moorSide*width*.46,.43,z),v3(config.moorSide*width*.62,-.22,z+.26),.016);const depth=riverbed.depth(config.start,config.moorOffset+config.moorSide*width*.69)+.34;mesh(new THREE.CylinderGeometry(.055,.075,depth,8),m.beam,p,config.moorSide*width*.69,.20-depth*.5,z+.29);}}else if(config.moored){const sg=config.moorSide,bank=bankH(config.start,sg)-.135;for(const z of [-length*.33,length*.30]){const pts=[v3(sg*width*.43,.47,z),v3(sg*.85,.48,z+.17),v3(sg*1.15,Math.max(.66,bank+.07),z+.29)];p.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),12,.017,5,false),m.rope));}}
 p.updateMatrixWorld(true);const staticRoots=p.children.filter(o=>o!==driver&&o!==paddle&&o!==seatVisual),staticParts=new Map();
 for(const root of staticRoots)root.traverse(o=>{if(o.isMesh){const g=o.geometry.index&&!o.geometry.attributes.willowAnchor?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(g.attributes.willowAnchor)g.attributes.willowAnchor.applyMatrix4(o.matrixWorld);let arr=staticParts.get(o.material);if(!arr)staticParts.set(o.material,arr=[]);arr.push(g)}});
 for(const root of staticRoots)p.remove(root);
 for(const [mat,arr] of staticParts){const geo=mergeGeometries(arr,false);if(geo){geo.computeBoundingSphere();p.add(new THREE.Mesh(geo,mat));}arr.forEach(g=>g.dispose());}
 scene.add(p);return {p,s:config.start,initial:config.start,lane:config.lane,x:0,direction:config.direction,speed:config.speed,cruise:config.speed,moored:!!config.moored,moorSide:config.moorSide,marketRow:!!config.marketRow,moorOffset:config.moorOffset,ware:config.ware,customer:!!config.customer,customerSide:config.customerSide,customerPhase:config.phase??0,a:config.a,b:config.b,length,width,type:config.type,driver,rigInfo,seatedCrew,npcRainCape,paddle,npcPivot,npcInner,npcOuter,hit:false,phase:rr(0,TAU)};
}
const movingPlan=makeTrafficPlan(ROUTE_LENGTH);movingPlan.forEach((config,i)=>traffic.push(otherBoat(config,i)));
// A handful of stationary vendor sampans are tied to the two market banks,
// clear of the passenger docks. Other areas remain quiet.
for(const [start,moorSide] of [[637,-1],[658,-1],[688,1],[718,1],[747,-1],[792,1]]){
 const config={start,moorSide,moored:true,direction:1,lane:moorSide*.78,length:rr(3.45,3.9),width:rr(1.16,1.35),type:1,speed:0,ware:traffic.length%7};
 traffic.push(otherBoat(config,traffic.length));
}
const waterMarketPlan=makeWaterMarketPlan(half,docks,LOTUS_BRIDGE_S);
for(const config of waterMarketPlan)traffic.push(otherBoat(config,traffic.length));
const marketCustomerPlan=makeMarketCustomers(waterMarketPlan,docks,half);for(const config of marketCustomerPlan)traffic.push(otherBoat(config,traffic.length));
function poseTraffic(ob,t,viewerS=0,scenic=false,dt=0){
 if(ob.npcRainCape){const wet=drizzleAt(ob.s)>.06;ob.npcRainCape.visible=wet;for(const a of ob.rigInfo.costume||[])if(a.userData.simpleRainCape)a.visible=!wet;}
 if(ob.moored){
  ob.driver.visible=Math.abs(ob.s-viewerS)<82;
  ob.x=(ob.marketRow?ob.moorOffset:ob.moorSide*(half(ob.s)-.94))+.026*Math.sin(t*.73+ob.phase);ob.p.position.copy(loc(ob.s,ob.x,.135+.023*Math.sin(t*1.32+ob.phase)));
  ob.p.rotation.set(.011*Math.sin(t+ob.phase),-Math.atan(slope(ob.s)+(ob.marketRow?0:ob.moorSide*(half(ob.s+.12)-half(ob.s-.12))/.24)),.016*Math.sin(t*1.4+ob.phase));
  if(!ob.p.visible)return;
  const clock=t*.72+ob.phase,call=Math.pow(Math.max(0,Math.sin(clock)),4),sortGoods=Math.pow(Math.max(0,-Math.sin(clock*.46+1.2)),5)*(1-call);
  ob.driver.rotation.y=-ob.moorSide*PI/2+.14*Math.sin(t*.36+ob.phase)+ob.moorSide*.42*sortGoods;
  if(Math.abs(ob.s-viewerS)<48){
   const rig=ob.rigInfo;rig.span=0;poseIdle(rig,t);
   if(rig.bones){const index=Math.sin(clock*1.8)>.1?6:7,target=rig.poses[index];for(let i=0;i<armBoneNames.length;i++){const b=rig.bones[armBoneNames[i]];if(b&&target)b.quaternion.slerp(target[i],call*.94);}
    idleTurn(rig.bones.Head,.14*sortGoods-.045*call,.11*Math.sin(clock*.63),.035*Math.sin(clock));idleTurn(rig.bones.Chest,.11*sortGoods,.035*Math.sin(clock),0);}
  }
  ob.paddle.position.set(-ob.moorSide*ob.width*.35,.32,-ob.length*.23);ob.paddle.rotation.set(PI/2,0,0);return;
 }
 const base=ob.customer?ob.customerX:cityGateSafeOffset(ob.s,zigzagSafeOffset(ob.s,marketTrafficLane(ob.s,(half(ob.s)*(1-shallowReach(ob.s))+8.0*shallowReach(ob.s))*ob.lane+Math.sin(t*.18+ob.phase)*.32+Math.sin(ob.s*.039+ob.phase)*.19,half)),Math.max(1.55,ob.width*.5+.65));
 ob.x=base;let passingTurn=0;
 if(scenic&&!ob.customer&&(Math.abs(routeDelta(ob.s,viewerS))<48||Math.abs(ob.titleShift||0)>.001)){
  const ds=routeDelta(ob.s,viewerS),width=half(ob.s),margin=Math.max(1.55,ob.width*.5+.65);
  if(ds>46||ds< -25)ob.titlePassSide=0;
  if(ds>12&&ds<=46&&!ob.titlePassSide){
   const side=ob.direction<0?-1:1,meeting=viewerS+ds*1.85/Math.max(.36,1.85-ob.direction*ob.speed);
   // Pick the opposite lane only if the anticipated narrow landing
   // leaves insufficient space on the normal passing side. Hold the
   // decision throughout the encounter to prevent oscillation.
   const narrowDock=docks.some(d=>d.side===side&&Math.abs(routeDelta(d.s,meeting))<6&&half(d.s)<4.8);
   ob.titlePassSide=narrowDock?-side:side;
  }
  const target=titlePassingOffset({distance:ds,base,half:width,width:ob.width,direction:ob.direction,passingSide:ob.titlePassSide});
  // Keep the NPC in its existing navigable corridor even during the
  // courtesy manoeuvre. The player's deterministic route does not change.
  const safe=x=>cityGateSafeOffset(ob.s,dockSafeOffset(ob.s,zigzagSafeOffset(ob.s,marketTrafficLane(ob.s,clamp(x,-width+margin,width-margin),half)),docks,nearPeriod,half),margin);
  let desired=safe(target);
  if(Math.abs(ds)<36&&wetlandBlocked(ob.s,desired,half)){
   for(const blend of [.75,.5,.25,0]){
    const candidate=safe(base+(target-base)*blend);
    if(!wetlandBlocked(ob.s,candidate,half)){desired=candidate;break;}
   }
  }
  const old=ob.titleShift||0,delta=clamp((desired-base-old)*Math.min(1,dt*2.4),-.53*dt,.53*dt);
  const shift=old+delta;ob.x=safe(base+shift);
  if(Math.abs(ds)<36&&wetlandBlocked(ob.s,ob.x,half))ob.x=desired;
  ob.titleShift=ob.x-base;
  const turn=dt>.0001?clamp(-Math.atan2((ob.titleShift-old)/dt,Math.max(.5,ob.speed))*ob.direction,-.25,.25):0;
  ob.titleTurn=(ob.titleTurn||0)+(turn-(ob.titleTurn||0))*Math.min(1,dt*2.8);passingTurn=ob.titleTurn;
 }else{ob.titleShift=0;ob.titleTurn=0;ob.titlePassSide=0;}
 ob.p.position.copy(loc(ob.s,ob.x,.135+Math.sin(t*1.17+ob.phase)*.022));
 ob.p.rotation.y=-Math.atan(slope(ob.s))+(ob.customer?ob.customerHeading:(ob.direction<0?PI:0))+passingTurn;
 ob.p.rotation.z=Math.sin(t*1.8+ob.phase)*.018;
 ob.p.rotation.x=Math.sin(t*1.3+ob.phase)*.012;
 if(!ob.p.visible){ob.prevTip=null;return;}
 ob.strokeClock=advanceNpcScull(ob.strokeClock||{},t,ob.speed,ob.phase/TAU);const cycle=ob.strokeClock.phase,engagement=ob.strokeClock.engagement;
 const pose=scullPose(cycle,engagement,ob.npcPivot,ob.npcInner,ob.npcOuter,false,true),lean=pose.lean;
 ob.driver.rotation.z=Math.sin(cycle*TAU)*.018*engagement;
 placeScull(ob.paddle,pose);
 if(Math.abs(ob.s-viewerS)<48){
  ob.p.updateMatrixWorld(true);poseArms(ob.rigInfo,[ob.paddle.localToWorld(v3(0,.075,0)),ob.paddle.localToWorld(v3(0,.255,0))],lean,true,.045*Math.sin(cycle*TAU)*engagement);if(ob.rigInfo.bones)idleTurn(ob.rigInfo.bones.Head,.014*Math.sin(cycle*TAU),.06*Math.sin(t*.47+ob.phase),0);
  // Only nearby traffic excites the local fluid grid; no repeated audible
  // artificial entry splashes while the blade is doing an immersed sweep.
  const tip=ob.paddle.localToWorld(v3(0,ob.npcInner+ob.npcOuter,0)),delta=t-(ob.prevTipT??t);
  if(Math.abs(ob.s-viewerS)<24&&ob.prevTip&&delta>.001&&delta<.10&&tip.y<riverSurfaceHeight(tip.x,tip.z,t,fluid)){
   const v=tip.clone().sub(ob.prevTip).multiplyScalar(1/delta),power=clamp(Math.hypot(v.x,v.z)*.034,0,.12)*delta*6;
   if(Math.abs(tip.x-center(-tip.z))<half(-tip.z)-.10)fluid.impulse(tip.x,tip.z,power,.21,.02*power);
  }
  ob.prevTip=tip;ob.prevTipT=t;
 }else{ob.prevTip=null;}

}
traffic.forEach(ob=>{if(ob.customer){const q=marketCustomerMotion(ob,0,half);ob.s=q.s;ob.customerX=q.x;ob.customerHeading=q.heading;ob.speed=q.speed;}poseTraffic(ob,0);});
// The main scene draws dry portions of the oars. The same mesh transforms
// are also drawn into the underwater color+depth pass, with the wet portion
// clipped against the dynamic surface. Refraction therefore sees the real
// blade rather than the bare riverbed when the oar enters the water.
const wetPaddleMaterial=m.warm.clone();wetPaddleMaterial.side=THREE.DoubleSide;
wetPaddleMaterial.onBeforeCompile=sh=>{
 const u=water.material.uniforms;
 for(const key of ['viewerS','time','wakeBoats','wakeParams','paddleRipples','leafRipples','dripRipples','trackRipples','trackDirs','fluidTexture','fluidOrigin','fluidSize','paddleCount','leafCount','dripCount','trackCount'])sh.uniforms[key]=u[key];
 sh.vertexShader='varying vec3 wetPaddleWorld;\n'+sh.vertexShader;
 sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n wetPaddleWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
 sh.fragmentShader='varying vec3 wetPaddleWorld;\n'+waterField+'\n'+sh.fragmentShader;
 sh.fragmentShader=sh.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n float wetSurface=.83*field(logicalXZ(wetPaddleWorld.xz)).x; if(wetPaddleWorld.y>wetSurface+.006)discard;');
};wetPaddleMaterial.customProgramCacheKey=()=> 'submerged-paddle57';
const wetPaddleMeshes=[],wetPaddleBounds=new THREE.Box3(),wetPaddleStats={meshCount:0,visibleMeshes:0,playerWetMeshes:0};
function registerWetPaddle(owner,paddle,player=false){
 paddle.traverse(src=>{if(!src.isMesh||src.material===m.rope)return;
  src.geometry.computeBoundingBox();
  const proxy=new THREE.Mesh(src.geometry,wetPaddleMaterial);proxy.matrixAutoUpdate=false;proxy.visible=false;riverbed.scene.add(proxy);
  wetPaddleMeshes.push({owner,source:src,proxy,player});
 });
}
registerWetPaddle(boat,oar,true);for(const ob of traffic)if(!ob.moored)registerWetPaddle(ob.p,ob.paddle);
wetPaddleStats.meshCount=wetPaddleMeshes.length;
function syncWetPaddles(){
 wetPaddleStats.visibleMeshes=0;wetPaddleStats.playerWetMeshes=0;
 for(const item of wetPaddleMeshes){
  const {owner,source,proxy,player}=item;proxy.visible=false;
  if(!owner.visible)continue;
  source.updateWorldMatrix(true,false);
  wetPaddleBounds.copy(source.geometry.boundingBox).applyMatrix4(source.matrixWorld);
  if(wetPaddleBounds.min.y>.17)continue;
  proxy.matrix.copy(source.matrixWorld);proxy.matrixWorldNeedsUpdate=true;proxy.visible=true;
  wetPaddleStats.visibleMeshes++;if(player)wetPaddleStats.playerWetMeshes++;
 }
}
boat.traverse(o=>{if(o.isMesh){o.castShadow=!o.userData.capeFineFibres;o.receiveShadow=true;}});for(const b of traffic)b.p.traverse(o=>{if(o.isMesh)o.receiveShadow=true;});
// Prepare every textured person and attached costume just once, after
// construction/wardrobe setup. Each character owns a world-space light probe.
const stableHumanProbes=[];
const humanLightMatrix={value:sun.shadow.matrix};
const foldAtlas=new THREE.DataTexture(causticFoldAtlas(256,6),256,256,THREE.RGBAFormat,THREE.UnsignedByteType);
foldAtlas.wrapS=foldAtlas.wrapT=THREE.RepeatWrapping;foldAtlas.minFilter=THREE.LinearMipmapLinearFilter;foldAtlas.magFilter=THREE.LinearFilter;foldAtlas.generateMipmaps=true;foldAtlas.colorSpace=THREE.NoColorSpace;foldAtlas.needsUpdate=true;
const bounceUniforms={bounceEnabled:{value:1},bounceFoldAtlas:{value:foldAtlas},bounceClock:water.material.uniforms.time,bounceViewer:water.material.uniforms.viewerS,bounceFluid:water.material.uniforms.fluidTexture,bounceFluidOrigin:water.material.uniforms.fluidOrigin,bounceFluidSize:water.material.uniforms.fluidSize,bounceSun:{value:SUN_DIR},bounceShadowMatrix:humanLightMatrix};

const humanLightCode=characterLightChunk(THREE.ShaderChunk.lights_fragment_begin);
function installHumanLighting(root){
 const probe={value:v3(0,0,0)},height=root.userData.humanProbeHeight,materials=new Map(),selfA={value:Array.from({length:6},()=>new THREE.Vector4())},selfB={value:Array.from({length:6},()=>new THREE.Vector4())},hat={value:new THREE.Vector4()},hatNormal={value:v3(0,1,0)},capeInverse={value:new THREE.Matrix4()},capeActive={value:0},bones={};let hatObject=null,capeObject=null;
 root.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.userData.selfShadowHat)hatObject=o;if(o.userData.selfShadowCape)capeObject=o;});
 root.traverse(o=>{
  if(!o.isMesh||o.userData.stableHumanLight)return;
  const replace=base=>{if(!base?.isMeshStandardMaterial)return base;if(materials.has(base))return materials.get(base);
   const mt=base.clone(),prior=base.onBeforeCompile,key=base.customProgramCacheKey();
   mt.onBeforeCompile=sh=>{prior.call(mt,sh);Object.assign(sh.uniforms,bounceUniforms);sh.uniforms.humanLightProbe=probe;sh.uniforms.humanLightMatrix=humanLightMatrix;sh.uniforms.humanLightSun={value:SUN_DIR};sh.uniforms.humanSelfA=selfA;sh.uniforms.humanSelfB=selfB;sh.uniforms.humanHat=hat;sh.uniforms.humanHatNormal=hatNormal;sh.uniforms.humanCapeInverse=capeInverse;sh.uniforms.humanCapeActive=capeActive;sh.uniforms.humanCapeReceiver={value:base.userData.capeReceiver?1:0};
    sh.vertexShader='varying vec3 vHumanShadowWorld;\n'+sh.vertexShader;sh.vertexShader=sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vHumanShadowWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>\n'+humanLightGLSL);
    sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_begin>',humanLightCode);
    sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
 reflectedLight.indirectDiffuse += material.diffuseColor * humanWaterBounce(vHumanShadowWorld,normal,directionalShadowMap[0],directionalLightShadows[0].shadowMapSize);
 float fibreRim=humanCapeReceiver>.5?0.:humanSunRim(vHumanShadowWorld,normal,normalize(vViewPosition),directionalShadowMap[0],directionalLightShadows[0].shadowMapSize);
 float fibreAlbedo=sqrt(max(.015,dot(material.diffuseColor,vec3(.2126,.7152,.0722))));
 // Peak gold remains below the glare threshold except for the most
 // strongly backlit straw and hair edges; shaded interiors stay unchanged.
 if(humanCapeReceiver>.5)reflectedLight.directSpecular*=.20;
 reflectedLight.directSpecular += vec3(1.,.80,.47)*fibreRim*(.78+1.16*fibreAlbedo)*(1.05+.35*roughnessFactor)*${base.userData.capeReceiver?".70":"1."};
#endif`);
   };
   mt.customProgramCacheKey=()=>key+'_stableProjectedSelf12553';materials.set(base,mt);return mt;
  };
  o.material=Array.isArray(o.material)?o.material.map(replace):replace(o.material);
  o.userData.stableHumanLight=true;o.receiveShadow=false;
 });
 stableHumanProbes.push({root,height,probe,selfA,selfB,hat,hatNormal,bones,hatObject,capeInverse,capeActive,capeObject});
}
const humanRoots=[];scene.traverse(o=>{if(o.userData.humanProbeHeight)humanRoots.push(o);});
for(const root of humanRoots)installHumanLighting(root);
const humanShadowTempA=v3(0,0,0),humanShadowTempB=v3(0,0,0),humanShadowScale=v3(1,1,1),humanShadowQ=new THREE.Quaternion();
function updateHumanLighting(){
 for(const q of stableHumanProbes){
  let visible=true;for(let o=q.root;o;o=o.parent){if(!o.visible){visible=false;break;}}if(!visible)continue;
  q.root.updateWorldMatrix(true,false);q.probe.value.set(0,q.height,0).applyMatrix4(q.root.matrixWorld).addScaledVector(SUN_DIR,.22);
  q.root.getWorldScale(humanShadowScale);const scale=Math.max(.52,(Math.abs(humanShadowScale.x)+Math.abs(humanShadowScale.y)+Math.abs(humanShadowScale.z))/3);
  const bones=q.bones,links=[['UpperArmL','ForearmL',.067],['ForearmL','HandL',.050],['UpperArmR','ForearmR',.067],['ForearmR','HandR',.050],['Chest','Pelvis',.130],['Head','Head',.090]];
  for(let i=0;i<links.length;i++){
   const [a,b,r]=links[i];if(!bones[a]||!bones[b]){q.selfA.value[i].set(0,0,0,0);q.selfB.value[i].set(0,0,0,0);continue;}
   bones[a].getWorldPosition(humanShadowTempA);bones[b].getWorldPosition(humanShadowTempB);
   if(i===5){humanShadowTempA.y+=.082*scale;humanShadowTempB.copy(humanShadowTempA);humanShadowTempB.y+=.035*scale;}
   q.selfA.value[i].set(humanShadowTempA.x,humanShadowTempA.y,humanShadowTempA.z,r*scale);
   q.selfB.value[i].set(humanShadowTempB.x,humanShadowTempB.y,humanShadowTempB.z,0);
  }
  if(q.hatObject?.visible){q.hatObject.getWorldPosition(humanShadowTempA);q.hatObject.getWorldQuaternion(humanShadowQ);q.hatObject.getWorldScale(humanShadowScale);const r=(q.hatObject.userData.selfShadowHatRadius||.292)*Math.abs(humanShadowScale.x);q.hat.value.set(humanShadowTempA.x,humanShadowTempA.y,humanShadowTempA.z,r);q.hatNormal.value.set(0,1,0).applyQuaternion(humanShadowQ);}
  else q.hat.value.set(0,0,0,0);if(q.capeObject){q.capeInverse.value.copy(q.capeObject.matrixWorld).invert();q.capeActive.value=1;}else q.capeActive.value=0;
 }
}
const floating=createFloating(scene,center,half,fluid),lotus=createLotus(scene,center,half,docks,fluid);floating.meshes.push(...lotus.floatingBankMeshes);const dummy=new THREE.Object3D();
const pondFrogs=createPondFrogs(scene,{
 center,half,world:(x,y,z)=>ringPoint(v3(x,y,z)),
 water:(x,z,time)=>riverSurfaceHeight(x,z,time,fluid),
 onRipple:(x,z,power)=>{const e=leafEffects[leafCursor++%MAX_LEAF_RIPPLES];e.x=x;e.z=z;e.birth=t;e.strength=power;fluid.impulse(x,z,.034*power,.13,0);},
 onSplash:(x,z)=>addSplash(v3(x,riverSurfaceHeight(x,z,t,fluid),z),2,v3(0,.46,0),.20,3)
});
// A mirror plane cannot correctly reflect objects lying directly on a displaced
// wave surface. They are visible in the real view only, avoiding detached doubles.
const reflectSurface=water.onBeforeRender.bind(water);
water.onBeforeRender=(...args)=>{const prev=floating.meshes.map(o=>o.visible);for(const m of floating.meshes)m.visible=false;try{return reflectSurface(...args)}finally{floating.meshes.forEach((m,i)=>m.visible=prev[i]);}};
// Sparse independent leaf emissions, preserving the species when they settle.
const magnoliaTepal=makeCurvedPetal();magnoliaTepal.scale(.79,1.48,1.7);
const leafGeos=[makeMapleLeaf(),makeSimpleLeaf(true),makeCurvedPetal(),makeSimpleLeaf(false),makeGinkgoLeaf(),magnoliaTepal];
const fallingMat=new THREE.MeshStandardMaterial({color:'#ffffff',vertexColors:true,side:THREE.DoubleSide,roughness:.80});
const settledLeafMat=new THREE.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:.60,side:THREE.DoubleSide});
const goldFallingMat=fallingMat.clone(),goldSettledMat=settledLeafMat.clone();goldFallingMat.emissive.set("#b58c22");goldFallingMat.emissiveIntensity=.19;goldSettledMat.emissive.set("#aa7f1e");goldSettledMat.emissiveIntensity=.085;
const fallingMeshes=leafGeos.map((g,i)=>{const o=new THREE.InstancedMesh(g,i===4?goldFallingMat:fallingMat,384);scene.add(o);o.frustumCulled=false;o.count=0;return o;});
const settledMeshes=leafGeos.map((g,i)=>{const o=new THREE.InstancedMesh(g,i===4?goldSettledMat:settledLeafMat,2400);scene.add(o);o.frustumCulled=false;o.count=0;floating.meshes.push(o);return o;});
const petalPoints=[0,0,.002,-.003,-.010,0,-.010,-.008,.001,-.015,.002,.003,-.012,.013,.005,-.004,.019,.006,0,.015,.006,.004,.019,.006,.012,.012,.005,.015,.001,.003,.010,-.008,.001,.003,-.010,0],petalIndex=[];for(let i=1;i<11;i++)petalIndex.push(0,i,i+1);petalIndex.push(0,11,1);
const peachDriftGeo=new THREE.BufferGeometry();peachDriftGeo.setAttribute('position',new THREE.Float32BufferAttribute(petalPoints,3));peachDriftGeo.setAttribute('color',new THREE.Float32BufferAttribute(new Array(petalPoints.length).fill(1),3));peachDriftGeo.setIndex(petalIndex);peachDriftGeo.computeVertexNormals();
const driftPalette=['#fef0f3','#ffe3eb','#f7ccd9','#f7d7e4','#f2bdd2'],driftData=[],peachBankPetals=[];
{
 const save=seed,ob=new THREE.Object3D();
 for(let start=465;start<605;start+=20){const items=[];for(const side of [-1,1])for(let j=0;j<440;j++){const ss=rr(start,Math.min(start+20,605)),d=rr(.38,8.9),clump=.5+.28*Math.sin(ss*.78+d*1.81)+.20*Math.cos(ss*.54-d*2.3);if(rnd()>clump+.20)continue;items.push({ss,side,d});}
  const o=new THREE.InstancedMesh(peachDriftGeo,settledLeafMat,items.length);items.forEach((q,i)=>{const d=q.d;ob.position.copy(ringPoint(loc(q.ss,q.side*(half(q.ss)+d),landY(q.ss,q.side,d)+.082)));ob.rotation.set(-PI/2+rr(-.15,.15),rr(0,TAU),rr(-.12,.12),'YXZ');ob.scale.setScalar(rr(.74,1.30));ob.updateMatrix();o.setMatrixAt(i,ob.matrix);o.setColorAt(i,new THREE.Color(pick(driftPalette)));});o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true;o.computeBoundingSphere();o.receiveShadow=true;scene.add(o);peachBankPetals.push({o,at:start+10});
 }
 for(let i=0;i<3150;i++){const at=rr(465,605),side=i%2?-1:1,hw=half(at),off=i%3===0?rr(-.85,.85)*hw:side*(hw-rr(.18,hw*.55));driftData.push({at,off,phase:rr(0,TAU),size:rr(.95,1.50),color:new THREE.Color(pick(driftPalette)),speed:rr(.035,.115)});}
 seed=save;
}
const peachSurfacePetals=new THREE.InstancedMesh(peachDriftGeo,settledLeafMat,driftData.length);peachSurfacePetals.frustumCulled=false;peachSurfacePetals.count=0;scene.add(peachSurfacePetals);floating.meshes.push(peachSurfacePetals);
function updatePeachPetals(viewer,t){let n=0;
 for(const b of peachBankPetals)b.o.visible=Math.abs(routeDelta(b.at,viewer))<115;
 if(Math.abs(routeDelta(535,viewer))>150){peachSurfacePetals.count=0;return;}
 for(const q of driftData){let ss=nearPeriod(465+mod(q.at-465+t*q.speed,140),viewer);if(ss<viewer-18||ss>viewer+76)continue;const off=clamp(q.off+.13*Math.sin(t*.29+q.phase),-half(ss)+.15,half(ss)-.15),x=center(ss)+off,z=-ss,y=riverSurfaceHeight(x,z,t,fluid);dummy.position.copy(ringPoint(v3(x,y+.012,z)));dummy.rotation.set(-PI/2,q.phase+yawFor(ss)+.08*Math.sin(t*.35+q.phase),.045*Math.sin(t+q.phase),'YXZ');dummy.scale.setScalar(q.size);dummy.updateMatrix();peachSurfacePetals.setMatrixAt(n,dummy.matrix);peachSurfacePetals.setColorAt(n++,q.color);}
 peachSurfacePetals.count=n;peachSurfacePetals.instanceMatrix.needsUpdate=true;if(peachSurfacePetals.instanceColor)peachSurfacePetals.instanceColor.needsUpdate=true;
}
const leafPalettes=[['#9b302c','#b04338','#bd5332','#d86e3d','#d87c47','#d7a44c','#ba963e','#954e2c'],['#809b42','#a3bc61','#b7c76b','#8ea34e','#adb95b','#c5c468','#c4ac55','#a28f4a'],['#ffd6e0','#ffe3e7','#f7adcb','#fff0eb','#e98ea9','#f4bbd1','#e6a1b4','#ffeded'],['#c28d3e','#c5a645','#9e7140','#d3af61','#c1874b','#ddbb66','#b5974e','#9f7b3e'],['#eac04e','#e8ca68','#f2d36a','#d8af36','#caa03e','#e0bc56'],['#f5dbe8','#fbe7ef','#e6b4d0','#f2c4dd','#fff0f1']];
// A resident scattering of real fan-shaped leaves from earlier autumn
// falls. Keep them in the temple reach; the live drops below still produce
// the actual contact ripples. This uses the existing settled instancer.
const GINKGO_DRIFT_START=344,GINKGO_DRIFT_LENGTH=112;
const ginkgoResident=Array.from({length:420},(_,i)=>{
 const rand=k=>treeNoise(i+340,1,1240+k),s=GINKGO_DRIFT_START+GINKGO_DRIFT_LENGTH*rand(0),hw=half(s),side=rand(1)<.5?-1:1;
 const strand=.55+.29*Math.sin(s*.43+side*2.3),x=(rand(2)<.64?side*(.37+.56*rand(3))*hw:(rand(3)*2-1)*hw*.72)+.15*Math.sin(i*1.9);
 return {active:true,resident:true,s,x:clamp(x,-hw+.14,hw-.14),angle:rand(4)*TAU,size:.88+.43*rand(5)*strand,kind:4,color:new THREE.Color(leafPalettes[4][Math.floor(rand(6)*leafPalettes[4].length)]),drift:.075+.075*rand(7),phase:rand(8)*TAU,sideVel:0};
});
let ginkgoWarm=false;
function ginkgoLeafZone(viewer){const at=mod(viewer,ROUTE_LENGTH);return smoothStepJS(340,352,at)*(1-smoothStepJS(446,460,at));}
// Populate the already-in-flight autumn leaves when jumping directly to
// the temple (including camera capture). Every leaf starts at a real tree
// crown; its independent random age is part of the normal falling cycle.
function warmGinkgoLeaves(near,viewer,t){
 const sites=[];
 for(const e of near){if(e.kind!==4)continue;for(const q of (e.canopy?.length?e.canopy:e.perches||[])){
  const ss=nearPeriod(q.s,e.s,e.period||SECTOR),x=q.x+(e.side||Math.sign(e.x))*lotusBasinWidth(ss);
  if(ss<viewer-6||ss>viewer+27||q.y<2.5||Math.abs(x)>half(ss)+5.0)continue;
  sites.push({e,ss,x,y:q.y});
 }}
 if(!sites.length)return false;
 const edge=sites.filter(q=>Math.abs(q.x)<=half(q.ss)+1.25),front=edge.filter(q=>q.ss<viewer+11);
 let spawned=0;
 for(let i=0;i<56;i++){
  const pool=i<14&&front.length?front:i<40&&edge.length?edge:sites,rand=k=>treeNoise(i+mod(viewer,ROUTE_LENGTH),1,1280+k),p=pool[Math.floor(rand(0)*pool.length)],free=fallingData.find(d=>!d.active);
  if(!free)break;
  const duration=8.1+3.1*rand(1),age=.18+.64*rand(2);
  Object.assign(free,{active:true,kind:4,x0:p.x,s0:p.ss,y0:p.y,birth:t-duration*age,duration,color:new THREE.Color(leafPalettes[4][Math.floor(rand(3)*leafPalettes[4].length)]),size:1.02+.36*rand(4),angle:TAU*rand(5),delay:TAU*rand(6),drift:2.2+3.3*rand(7),side:p.e.side||Math.sign(p.x)||1,bank:Math.max(0,Math.abs(p.x)-half(p.ss)),windOffset:0,windAlong:0});
  leafSpeciesDrops[4]++;spawned++;
 }
 return spawned>0;
}
const fallingData=Array.from({length:384},()=>({active:false}));const treeLeafClocks=new Map();let lastLeafUpdate=null,lastLeafQuery=-100,cachedLeafNear=[],cachedLeafWeights=[],globalLeafCredit=0,globalLeafThreshold=1;const leafSpeciesDrops=Array(leafGeos.length).fill(0);
const settled=Array.from({length:2400},()=>({active:false}));let settledCursor=0,settledCount=0;
function settleLeaf(ss,off,source,petal){
 const q=settled[settledCursor++%settled.length];Object.assign(q,{active:true,s:ss,x:off,angle:source.angle,size:source.size,kind:source.kind,color:source.color.clone(),drift:rr(.075,.15),phase:rr(0,TAU),sideVel:0});settledCount++;
}
function updateFalling(viewer,t){
 const counts=Array(leafGeos.length).fill(0);
 // All actual trees have their own independent clocks; local emission
 // rates add to ~9 leaves/second, and random thresholds desynchronise
 // the individual trees. No round-robin schedule or batch shower.
 const cold=lastLeafUpdate===null,dt=cold?0:clamp(t-lastLeafUpdate,0,.08),golden=ginkgoLeafZone(viewer);lastLeafUpdate=t;if(cold||golden<.08)ginkgoWarm=false;
 // Canopy membership changes over metres, not milliseconds. A quarter
 // second cache avoids allocating and sorting all tree descriptors each frame.
 if(t-lastLeafQuery>.25||lastLeafQuery<0){
 lastLeafQuery=t;
 cachedLeafNear=emitters.filter(e=>!e.noLeafDrop).map(e=>({...e,s:nearPeriod(e.s,viewer,e.period||SECTOR)})).filter(e=>e.s>=viewer-9&&e.s<=viewer+37&&(e.period===ROUTE_LENGTH||!isOpenPark(e.s,e.kind===1?4:3,e.side))).map(e=>({...e,x:e.x+(e.period===ROUTE_LENGTH?0:Math.sign(e.x)*lotusBasinWidth(e.s)),kind:e.kind===5?5:regionAt(e.s)===2&&e.kind!==1?4:regionAt(e.s)===3&&e.kind!==1?2:regionAt(e.s)===6&&e.kind!==1?0:e.kind}));
 const speciesWeight=[1,1.45,1.55,1,4.8+2.0*golden,2.25];cachedLeafWeights=cachedLeafNear.map(e=>{
  const bank=Math.max(0,Math.abs(e.x)-half(e.s));
  return speciesWeight[e.kind]*(.52+.48*Math.exp(-Math.pow((e.s-viewer-8)/14,2)))*(.36+.64*Math.exp(-bank*.15))*(e.canopy?.some(q=>q.waterward)?1.6:1);
 });
 }
 const near=cachedLeafNear,weights=cachedLeafWeights;
 if(golden>.35&&!ginkgoWarm)ginkgoWarm=warmGinkgoLeaves(near,viewer,t);
 const gust=localGust(center(viewer),viewer,t);windGust.value=gust;
 const total=weights.reduce((a,b)=>a+b,0)||1,at=mod(viewer,ROUTE_LENGTH),peach=smoothStepJS(450,468,at)*(1-smoothStepJS(600,616,at)),rate=9+13*peach+11*golden+.30*Math.sin(t*.37+viewer*.09)+(7+7*peach+3*golden)*gust;
 const due=[];globalLeafCredit=Math.min(2.0,globalLeafCredit+dt*rate);
 for(let i=0;i<near.length;i++){
  const e=near[i],key=e.id+':'+Math.floor(mod(e.s,ROUTE_LENGTH)/SECTOR);
  let state=treeLeafClocks.get(key);if(!state){state={credit:rr(0,.72),threshold:rr(.76,1.24)};treeLeafClocks.set(key,state);}
  state.credit=Math.min(2.4,state.credit+dt*rate*weights[i]/total);
  due.push({e,state});
 }
 due.sort((a,b)=>b.state.credit/b.state.threshold-a.state.credit/a.state.threshold);
 for(const event of due.slice(0,2)){
  const free=fallingData.find(d=>!d.active);if(!free||globalLeafCredit<globalLeafThreshold)break;
  globalLeafCredit-=globalLeafThreshold;globalLeafThreshold=rr(.88,1.12);
  const e=event.e,kind=e.kind,light=kind===1||kind===2||kind===5,bank=Math.max(0,Math.abs(e.x)-half(e.s));
  // Emit from a canopy branch, not from the middle of the trunk or the sky.
  const above=e.canopy?.filter(q=>q.waterward),p0=e.canopy?.length?pick(above?.length&&rnd()<.87?above:e.canopy):null;
  const startS=p0?nearPeriod(p0.s,e.s,e.period||SECTOR):e.s+(kind===4?rr(-5.0,5.0):rr(-1.1,1.1));
  const x0=p0?p0.x+(e.side||Math.sign(e.x))*lotusBasinWidth(startS):e.x-Math.sign(e.x)*(kind===4?rr(3.2,6.0):light?rr(.80,1.65):rr(.40,1.45));
  const y0=p0?p0.y:e.y*(kind===1?rr(.66,.87):rr(.72,.98));
  const aboveWater= Math.abs(x0)<half(startS)-.25;
  event.state.credit=Math.max(0,event.state.credit-event.state.threshold);event.state.threshold=rr(.76,1.24);leafSpeciesDrops[kind]++;
  Object.assign(free,{active:true,kind,x0,s0:startS,y0,birth:t,duration:kind===4?rr(7.8,11.2):p0?clamp(y0*rr(.91,1.16),4.3,10.2):kind===2?rr(5.2,8.0):rr(4.0,6.9),color:new THREE.Color(pick(kind===3&&Math.floor(mod(startS,ROUTE_LENGTH)/SECTOR)===5?leafPalettes[1]:leafPalettes[kind])),size:kind===5?rr(.72,1.08):kind===2?rr(.28,.40):kind===0?rr(.36,.65):kind===1?rr(.78,1.12):kind===4?rr(.82+.18*golden,1.15+.21*golden):rr(.60,1.06),angle:rr(0,TAU),delay:rr(0,TAU),drift:kind===4?rr(2.2,5.2):aboveWater?rr(.35,1.75):light?rr(2.0,4.5):rr(1.7,4.4),side:e.side||Math.sign(e.x)||1,bank,windOffset:0,windAlong:0});
 }
 for(const d of fallingData){if(!d.active)continue;
  if(Math.abs(d.s0-viewer)>40){d.active=false;continue;}
  const phase=clamp((t-d.birth)/d.duration,0,1),petal=d.kind===2||d.kind===5;
  const wind=localGust(center(d.s0)+d.x0,d.s0+d.windAlong,t);
  d.windOffset+=dt*wind*.74;d.windAlong-=dt*wind*1.35;
  const ss=d.s0+phase*1.9+d.windAlong+(Math.sin(phase*TAU+d.delay)-Math.sin(d.delay))*.40;
  const x=d.x0-d.side*phase*d.drift+d.windOffset+(Math.sin(phase*TAU*2+d.delay)-Math.sin(d.delay))*(.22+.08*wind),fallY=d.y0*(1-phase)+.018,worldX=center(ss)+x;
  if(Math.abs(x)<half(ss)-.10&&fallY<=riverSurfaceHeight(worldX,-ss,t,fluid)+.018){
   if(leafTouch(ss,x,petal?(d.kind===5?.40:.21):d.size*(d.kind===1?.50:.95),petal))settleLeaf(ss,x,d,petal);d.active=false;continue;
  }
  if(phase>=1){d.active=false;continue;}
  dummy.position.copy(ringPoint(loc(ss,x,fallY)));if(dummy.position.distanceTo(camera.position)<.85||![dummy.position.x,dummy.position.y,dummy.position.z].every(Number.isFinite))continue;dummy.rotation.set(t*.71+d.angle,t*.64+d.delay,phase*5.3);dummy.scale.setScalar(d.size);dummy.updateMatrix();
  const o=fallingMeshes[d.kind],i=counts[d.kind]++;o.setMatrixAt(i,dummy.matrix);o.setColorAt(i,d.color);
 }
 fallingMeshes.forEach((o,i)=>{o.count=counts[i];o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;});
}
function updateSettled(viewer,t,dt){
 const counts=Array(leafGeos.length).fill(0);
 const pools=Math.abs(routeDelta(400,viewer))<110?[settled,ginkgoResident]:[settled];
 for(const pool of pools)for(const q of pool){if(!q.active)continue;
  if(q.resident)q.s=GINKGO_DRIFT_START+mod(mod(q.s,ROUTE_LENGTH)-GINKGO_DRIFT_START,GINKGO_DRIFT_LENGTH);
  q.s=nearPeriod(q.s,viewer);if(q.s<viewer-(q.resident?16:75)||q.s>viewer+(q.resident?55:75))continue;
  if(counts[q.kind]>=settledMeshes[q.kind].instanceMatrix.count)continue;
  const bx=center(q.s)+q.x,dx=bx-boat.position.x,dz=-q.s-boat.position.z,d=Math.hypot(dx,dz),push=d<2.4?Math.sign(dx||1)*.36*(1-d/2.4):0;
  q.sideVel+=(push-q.sideVel)*Math.min(1,dt*1.8);
  const gust=localGust(bx,q.s,t);q.s+=dt*(q.drift-.24*gust);q.x=clamp(q.x+dt*(q.sideVel+.13*gust+.026*Math.sin(t*.8+q.phase)),-half(q.s)+.11,half(q.s)-.11);
  if(q.resident)q.s=nearPeriod(GINKGO_DRIFT_START+mod(mod(q.s,ROUTE_LENGTH)-GINKGO_DRIFT_START,GINKGO_DRIFT_LENGTH),viewer);
  const x=center(q.s)+q.x,z=-q.s,y=riverSurfaceHeight(x,z,t,fluid);
  const sx=(riverSurfaceHeight(x+.065,z,t,fluid)-riverSurfaceHeight(x-.065,z,t,fluid))/.13,sz=(riverSurfaceHeight(x,z+.065,t,fluid)-riverSurfaceHeight(x,z-.065,t,fluid))/.13;
  dummy.position.copy(ringPoint(v3(x,y+.008,z)));dummy.rotation.set(-PI/2+Math.atan(sz),q.angle+yawFor(q.s)+.14*Math.sin(t*.6+q.phase),Math.atan(sx),'YXZ');dummy.scale.setScalar(q.size);dummy.updateMatrix();
  const o=settledMeshes[q.kind],i=counts[q.kind]++;o.setMatrixAt(i,dummy.matrix);o.setColorAt(i,q.color);
 }
 settledMeshes.forEach((o,i)=>{o.count=counts[i];o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;});
}


// Recent stern samples remain behind after turning or stopping.
const trail=[];
const boatDirection=(yaw,reverse=false)=>new THREE.Vector2(-Math.sin(yaw)*(reverse?-1:1),-Math.cos(yaw)*(reverse?-1:1));
function updateWaterEffects(t,s,speed,dt){
 const u=water.material.uniforms;
 const playerDir=boatDirection(boat.rotation.y,speed<0);
 const boats=u.wakeBoats.value,params=u.wakeParams.value;
 boats[0].set(boat.position.x,boat.position.z,playerDir.x,playerDir.y);params[0].set(clamp(Math.abs(speed)/1.8,0,1),4.3,1.65,Math.abs(speed));
 const near=traffic.slice().sort((a,b)=>Math.abs(a.s-s)-Math.abs(b.s-s)).slice(0,MAX_WAKE_BOATS-1);
 for(let i=1;i<MAX_WAKE_BOATS;i++){const b=near[i-1];if(b){const d=boatDirection(b.p.rotation.y);boats[i].set(b.p.position.x,b.p.position.z,d.x,d.y);params[i].set(b.moored?0:clamp(b.speed/1.75,.04,.90),b.length,b.width,b.speed)}else{boats[i].set(0,-1000,0,-1);params[i].set(0,4,1.4,0)}}
 u.leafCount.value=compactEvents(leafEffects,u.leafRipples.value,t,s,5,115);
 u.dripCount.value=compactEvents(dripEffects,u.dripRipples.value,t,s,1.7,115);
 u.paddleCount.value=compactEvents(waveEffects,u.paddleRipples.value,t,s,4.8,115);
 if(Math.abs(speed)>.23&&(trail.length===0||t-trail[0].birth>.32)){const p=boat.position;trail.unshift({x:p.x-playerDir.x*2.18,z:p.z-playerDir.y*2.18,birth:t,power:clamp(Math.abs(speed)/1.8,0,1),dir:playerDir});if(trail.length>MAX_TRACK_RIPPLES)trail.pop();}
 const track=u.trackRipples.value,dirs=u.trackDirs.value;let count=0;
 for(const e of trail){const age=t-e.birth;if(age<0||age>10.5||e.power<.02)continue;track[count].set(e.x,e.z,age,e.power);dirs[count].copy(e.dir);count++;}u.trackCount.value=count;
 const hulls=[{x:boat.position.x,z:boat.position.z,dx:playerDir.x,dz:playerDir.y,speed:Math.abs(speed),length:4.3,width:1.65}];
 for(const b of near){const d=boatDirection(b.p.rotation.y);hulls.push({x:b.p.position.x,z:b.p.position.z,dx:d.x,dz:d.y,speed:b.speed,length:b.length,width:b.width})}
 fluid.advance(dt,s,center(s)+offset,hulls);bankSpray.update(t,s,fluid);u.fluidOrigin.value.copy(fluid.origin);u.fluidSize.value.copy(fluid.size);u.time.value=t;u.viewerS.value=s;
}
const rainBridgeRoofs=[36,112,184,1395].map(at=>({at,spec:bridgeProfile(at)}));
const drizzle=createDrizzle(scene,{center,half,world:(x,y,z)=>ringPoint(v3(x,y,z)),surface:(x,z,time)=>riverSurfaceHeight(x,z,time,fluid),ground:naturalBankY,wind:()=>windGust.value,waterField,waterUniforms:water.material.uniforms,impact:(x,z,power)=>fluid.impulse(x,z,power,.10,0),blocked:(ss,x)=>{for(const {at,spec} of rainBridgeRoofs){const bx=x-center(at);if(Math.abs(routeDelta(at,ss))<spec.depth*.5&&Math.abs(bx)<spec.outer)return bridgeDeckY(spec,bx)+.08;}if(Math.abs(ss-s)<2.35&&Math.abs(x-boat.position.x)<.76)return .85;for(const b of traffic)if(Math.abs(ss-b.s)<b.length*.45&&Math.abs(x-b.p.position.x)<b.width*.46)return b.type===1?.58:1.28;return null;}});
const reflectWithFloating=water.onBeforeRender;water.onBeforeRender=(...args)=>{const saved=drizzle.reflectionObjects.map(o=>o.visible);drizzle.reflectionObjects.forEach(o=>o.visible=false);try{return reflectWithFloating(...args)}finally{drizzle.reflectionObjects.forEach((o,i)=>o.visible=saved[i]);}};
const birdPerches=[];
for(const e of emitters){
 const copies=e.period===SECTOR?SECTORS:1;
 for(let k=0;k<copies;k++){
  const shift=k*SECTOR,at=e.s+shift,chunkAt=Math.floor(e.s/24)*24+12+shift;
  if(e.period===SECTOR&&isOpenPark(chunkAt,e.kind===1?4:3,e.side))continue;
  for(const p of (e.perches||[])){const ss=p.s+shift,off=p.x+(e.period===SECTOR?Math.sign(p.x)*lotusBasinWidth(ss):0),point=ringPoint(loc(ss,off,p.y));birdPerches.push({s:ss,point,side:e.side,treeId:e.id+':'+k,bankDistance:Math.abs(off)-half(ss),waterward:p.waterward});}
 }
}
const treeBirds=createTreeBirds(scene,birdPerches,routeDelta);let birdThreatSample=-100,birdThreats=[];
const kingfisherSites=[];
 // Eight permanent territories, from the 24 viable original sites. No
 // in-view random removal or respawn: keep natural perches and complete
 // hunt/return sequences, with longer quiet stretches between sightings.
const kingfisherHomes12566=new Set([42,235,486,751,998,1220,1439,1698]);
let kingfisherOrdinal12566=0;
function kingfisherPerch(ss,side,i){
 const lateral=side*(half(ss)-(lakeReach(ss)>.25?2.7:.42)),h=.76+.40*Math.sin(i*1.6)**2,perch=new THREE.Group();
 perch.position.copy(ringPoint(loc(ss,lateral,0)));perch.rotation.y=yawFor(ss)+.25*Math.sin(i*2.3);
 const depth=riverbed.depth(ss,lateral)+.13;
 tapered(perch,m.trunk,[v3(side*.18,-depth,0),v3(side*.09,.16,.04),v3(0,h*.72,.02),v3(0,h,0)],.032,.010);
 tapered(perch,m.trunk,[v3(side*.07,.28,.02),v3(-side*.16,h*.6,-.05),v3(-side*.30,h*.73,-.12)],.014,.004);
 scene.add(perch);perch.updateMatrixWorld(true);perch.visible=false;
 return {s:ss,side,perch,point:perch.localToWorld(v3(0,h+.014,0)),yaw:yawFor(ss)-side*PI/2};
}
for(const [i,ss] of [42,112,186,235,275,336,402,486,552,604,678,751,817,859,894,943,998,1081,1140,1220,1307,1374,1439,1526,1618,1698,1804,1907].entries()){
 const side=i%2?1:-1,clear=(at,sg)=>!docks.some(q=>q.side===sg&&Math.abs(q.s-at)<4)&&!bridgeSites.some(q=>Math.abs(q-at)<5);
 if(!clear(ss,side))continue;
 const ordinal=kingfisherOrdinal12566++;if(!kingfisherHomes12566.has(ss))continue;
 const locations=[kingfisherPerch(ss,side,i)];
 for(const [shift,sg] of [[7,-side],[-7,side],[13,-side]]){const at=[0,3,-3,6,-6,9,-9].map(d=>ss+shift+d).find(x=>clear(x,sg)&&locations.every(q=>q.side!==sg||Math.abs(q.s-x)>3));if(at!==undefined)locations.push(kingfisherPerch(at,sg,i+locations.length*11));}
 if(locations.length<2)continue;
 kingfisherSites.push({...locations[0],perches:locations,ordinal});
}
const kingfishers=createKingfishers(scene,kingfisherSites,routeDelta,{
 world:(x,z,y)=>ringPoint(v3(x,y,z)),water:(x,z)=>riverSurfaceHeight(x,z,t,fluid),
 candidates:()=>riverbed.huntCandidates(),
 catchFish:(q,time)=>riverbed.takeMinnow(q,time),
 splash:(x,z)=>{rippleFish(-z,x-center(-z),.90);addSplash(v3(x,riverSurfaceHeight(x,z,t,fluid)+.015,z),2,v3(0,.36,0),.26,3);}
},birdMaps);
function updateTreeBirdThreats(t,s){
 if(t-birdThreatSample>.16){birdThreatSample=t;birdThreats=[ringPoint(boat.position.clone().add(v3(0,1.65,0)))];
  for(const q of traffic)if(q.p.visible&&Math.abs(routeDelta(q.s,s))<40)birdThreats.push(ringPoint(q.p.position.clone().add(v3(0,1.43,0))));
  for(const q of townPeople)if(q.o.parent?.visible)birdThreats.push(q.o.getWorldPosition(v3(0,0,0)).add(v3(0,1.10,0)));
  for(const q of dockPeople)if(q.visible)birdThreats.push(q.getWorldPosition(v3(0,0,0)).add(v3(0,1.15,0)));
  for(const q of naturalFishermen)if(q.p.visible)birdThreats.push(q.p.getWorldPosition(v3(0,0,0)).add(v3(0,q.sitting?.8:1.2,0)));
  for(const q of bridgeWalkers)if(q.p.visible)birdThreats.push(q.p.getWorldPosition(v3(0,0,0)).add(v3(0,1.05,0)));
 }
 treeBirds.update(t,s,birdThreats);kingfishers.update(t,s);
}
const VOYAGE_START_12523=CITY_GATE_S-ROUTE_LENGTH-30;
const initialGuideAt12523=new URLSearchParams(location.search).get("at");
const initialPosition12523=initialGuideAt12523!==null&&Number.isFinite(Number(initialGuideAt12523))?clamp(Number(initialGuideAt12523),0,ROUTE_LENGTH-1):VOYAGE_START_12523;
function voyageProgress12523(ss){const travelled=Math.max(0,ss-VOYAGE_START_12523);return {lap:Math.floor(travelled/ROUTE_LENGTH)+1,metres:mod(travelled,ROUTE_LENGTH)};}
let s=initialPosition12523,offset=0,speed=0,lateral=0,score=0,trip=0,missed=0,lateStops=0,aboard=false,paused=false,ended=false,last=performance.now(),t=0,near=null;
let titleMode=true, titlePlan=titleCruise();
const keys=new Set();
window.addEventListener('inkriver:suspend',e=>{keys.clear();riverSound.pause(!!e.detail||paused);});
window.addEventListener('inkriver:ambient',e=>{keys.clear();if(e.detail&&titleMode)riverSound.start();});
function notify(msg){if(titleMode)return;$('toast').textContent=msg;$('toast').style.opacity=1;clearTimeout(notify.timer);notify.timer=setTimeout(()=>$('toast').style.opacity=0,2400)}
function updateTask(){
 const target=dockAt(targetIndex(trip,aboard,lateStops));dockMarkers.forEach((sp,i)=>{for(const mat of sp.userData.nameMaterials)mat.emissiveIntensity=i===target.physical?1.02:.58;});
 dockPeople.forEach((o,i)=>o.visible=!aboard||i!==mod(trip,docks.length));
 $('score').textContent=score;$('passengers').textContent=aboard?'1/1':'0/1';passenger.visible=aboard;passengerWoman.visible=trip%2===0;passengerMan.visible=trip%2===1;
 $('taskTitle').textContent=aboard?'送客至'+target.name:'前往'+target.name;$('taskText').textContent=aboard?(lateStops?'已錯過 '+lateStops+' 站；本次送客扣 '+(lateStops*LATE_PENALTY)+' 分，下一站仍可下船。':'客人已登船，在下一站靠岸。'):'靠近'+(target.side<0?'左':'右')+'岸碼頭接客。';
}
function doInteract(){if(titleMode||paused||!near)return;if(near.index!==targetIndex(trip,aboard,lateStops)){notify('這不是目前的目的地');return}
 if(Math.abs(speed)>2.25){notify('請先放慢船速');return}
 if(aboard){riverSound.dock(false);const d=disembark(score,trip,lateStops);score=d.score;aboard=d.aboard;trip=d.trip;lateStops=d.lateStops;notify(d.penalty?'乘客下船，錯過站點扣 '+d.penalty+' 分（本趟 '+(d.fare>=0?'+':'')+d.fare+'）':'乘客平安抵達 +150');}
 else{riverSound.dock(true);score+=30;aboard=true;lateStops=0;notify('乘客登船 +30')}
 updateTask();
}
function reset(announce=true){s=VOYAGE_START_12523;near=null;lastPlantTick=lastFishTick=lastAudioTick=lastHudTick=lanternLast=-100;titlePlan=titleCruise();offset=0;speed=0;lateral=0;score=0;trip=0;missed=0;lateStops=0;aboard=false;ended=false;paused=false;riverSound.pause(false);keys.clear();dockPeople.forEach(p=>p.visible=true);traffic.forEach(o=>{o.hit=false;o.s=o.initial;o.speed=o.cruise;if(o.customer){const q=marketCustomerMotion(o,t,half);o.s=q.s;o.customerX=q.x;o.customerHeading=q.heading;o.speed=q.speed;}poseTraffic(o,t)});trail.length=0;strokePhase=0;lastOarWet=false;lastBlade=null;wetUntil=lastDrip=-100;lastWetFraction=film=dripVolume=scullEngagement=0;Object.keys(paddleStats).forEach(k=>paddleStats[k]=k==='sculling'?true:0);splashCount=dripCount=dropImpacts=0;splashData.forEach(d=>d.active=false);sheets.forEach(sh=>sh.t=-100);camInit=false;fluid.reset(s,center(s));bankSpray.reset();drizzle.reset();pondFrogs.reset(t);waveEffects.forEach(w=>{w.birth=-100;w.strength=0});leafEffects.forEach(w=>{w.birth=-100;w.strength=0});dripEffects.forEach(w=>{w.birth=-100;w.strength=0});leafCursor=dripCursor=leafImpacts=0;settledCursor=settledCount=0;settled.forEach(q=>q.active=false);fallingData.forEach(d=>d.active=false);lastLeafUpdate=null;lastLeafQuery=-100;globalLeafCredit=0;globalLeafThreshold=1;windGust.value=0;treeLeafClocks.clear();leafSpeciesDrops.fill(0);updateTask();$('pause').style.display='none';$('prompt').style.display='none';$('toast').style.opacity='0';if(announce)notify('重新試航')}
// Scenic jump is isolated from the passenger game. Reset local wave,
 // camera and wildlife state so nothing from the previous reach follows.
function jumpScenic(at){
 if(!titleMode||!Number.isFinite(at))return false;
 reset(false);s=clamp(at,0,ROUTE_LENGTH-1);speed=1.85;offset=lateral=0;
 fluid.reset(s,center(s));camInit=false;last=performance.now();
 return true;
}
window.addEventListener('inkriver:route-jump',e=>jumpScenic(Number(e.detail)));
function setPause(p){if(titleMode)return;paused=p;riverSound.pause(p);keys.clear();$('pause').style.display=p?'grid':'none'}
$('pauseBtn').onclick=()=>setPause(!paused);$('resume').onclick=()=>setPause(false);$('reset').onclick=()=>reset();$('interact').onclick=doInteract;
function startGame(){if(!titleMode)return;riverSound.start();titleMode=false;reset(false);document.body.classList.remove('title-mode');$('titleScreen').hidden=true;renderer.domElement.focus?.();}
$('titleStart').onclick=startGame;$('titleListen').onclick=()=>{riverSound.start();syncTitleAudio();};
function syncTitleAudio(){if(!titleMode)return;const a=riverSound.stats(),button=$('titleListen');const audible=a.playing||(a.fxOn&&a.contextRunning);button.hidden=!!audible||(!a.musicOn&&!a.fxOn);const hint=audible?'流水、風雨與配樂隨巡航流動':(!a.musicOn&&!a.fxOn?'配樂與音效已關閉':'點一下開啟聲音，即可聆聽自動巡航');if($('titleAudioHint').textContent!==hint)$('titleAudioHint').textContent=hint;}

window.addEventListener('keydown',e=>{if(titleMode){if((e.key==='Enter'||e.key===' ')&&!e.repeat&&e.target?.tagName!=='BUTTON'){e.preventDefault();startGame();}return;}if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','w','a','s','d','W','A','S','D','e','E'].includes(e.key)){e.preventDefault();keys.add(e.key);if(e.key.toLowerCase()==='e'&&!e.repeat)doInteract()}if(e.key==='Escape')setPause(!paused)});
window.addEventListener('keyup',e=>keys.delete(e.key));window.addEventListener('blur',()=>keys.clear());
document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();if(titleMode)return;b.setPointerCapture(e.pointerId);keys.add(k)};b.onpointerup=b.onpointercancel=()=>keys.delete(k);b.onlostpointercapture=()=>keys.delete(k)});
function has(...a){return a.some(v=>keys.has(v))}
const sqrJS=x=>x*x;
let camInit=false,camLogical=v3(0,0,0);
const cameraSafety={adjusted:0,minClearance:99};
function cityGateSafeOffset(s,off,margin=1.65){const bs=nearPeriod(CITY_GATE_S,s,ROUTE_LENGTH);return watergateSafeOffset(s-bs,off,center(bs)-center(s),watergateProfile(half(bs)),margin);}
function zigzagSafeOffset(s,off){const d=Math.abs(routeDelta(LOTUS_BRIDGE_S,s)),f=1-smoothStepJS(7,35,d),limit=(half(s)-1)*(1-f)+3.7*f;return clamp(off,-limit,limit);}
function safeCameraPoint(p){
 const ss=-p.z,mid=center(ss),hw=half(ss),origX=p.x,origY=p.y;
 // Keep camera centre and near-plane corners inside the river corridor.
 p.x=clamp(p.x,mid-hw+1.42,mid+hw-1.42);
 for(const at of bridgeSites){
  const bs=nearPeriod(at,ss,ROUTE_LENGTH),dist=Math.abs(ss-bs);if(dist>6.1)continue;
  const fade=clamp((6.1-dist)/3.35,0,1),w=fade*fade*(3-2*fade),bx=center(bs),inner=bridgeProfile(bs).inner;
  // Use the same inner ellipse as the actual extruded bridge arch,
  // including a safety margin for the stone facing and the near plane.
  const prof=bridgeProfile(bs),requiredHeight=2.34,gate=at===CITY_GATE_S?watergateProfile(half(bs)):null,limit=gate?watergateLimit(gate,requiredHeight+.55)-.30:prof.kind==="timber"?inner-.30:inner*Math.sqrt(Math.max(0,1-Math.pow((requiredHeight+.55-.1)/prof.rise,2)));
  const insideX=clamp(p.x,bx-limit,bx+limit);p.x+=(insideX-p.x)*w;
  const clearance=gate?watergateCeiling(gate,p.x-bx):prof.kind==="timber"?prof.flatY-.48:.10+prof.rise*Math.sqrt(Math.max(0,1-Math.pow((p.x-bx)/inner,2)));
  const ceiling=Math.max(1.83,clearance-.59);p.y=Math.min(p.y,3.85+(Math.min(3.85,ceiling)-3.85)*w);
  if(dist<2.05)cameraSafety.minClearance=Math.min(cameraSafety.minClearance,clearance-p.y);
 }
 p.x=clamp(p.x,mid-hw+1.10,mid+hw-1.10);if(Math.abs(p.x-origX)>.03||Math.abs(p.y-origY)>.03)cameraSafety.adjusted++;
 return p;
}
function cameraDesired(s,offset){
 const behind=7.8,cameraS=s-behind,bank=half(cameraS),wide=Math.max(shallowReach(s),lakeReach(s)),x=center(cameraS)+clamp(offset*(.78+.22*wide),-bank+1.42,bank-1.42);
 const desired=v3(x,3.85,-cameraS);
 if(wide>.001){const p=ringPoint(loc(s,offset,3.85)),tangent=ringPoint(loc(s+.5,offset,3.85)).sub(ringPoint(loc(s-.5,offset,3.85))).normalize();const follow=logicalPoint(p.addScaledVector(tangent,-behind),s);desired.lerp(follow,wide);}
 return safeCameraPoint(desired);
}

let lastPlantTick=-100,lastFishTick=-100,lastAudioTick=-100,lastHudTick=-100;
function reflectResize(){const target=water.getRenderTarget();const p=graphics.profile,scale=Math.min(1,graphics.pixel/p.pixel);target.setSize(Math.max(256,Math.min(1280,Math.round(innerWidth*p.reflection*scale))),Math.max(192,Math.min(800,Math.round(innerHeight*p.reflection*scale))));}
function resize(){const w=capture4kMode?captureWidth:innerWidth,h=capture4kMode?captureHeight:innerHeight;camera.aspect=w/h;camera.updateProjectionMatrix();const pixel=selectedRenderRatio();if(renderer.getPixelRatio()!==pixel)renderer.setPixelRatio(pixel);renderer.setSize(w,h,!capture4kMode);riverbed.resize(w,h);morning.resize(w,h);reflectResize();}
function applyEffects(){
 water.material.uniforms.reflectionEnabled.value=effects.reflection?1:0;
 water.material.uniforms.softShadows.value=effects.softShadows?1:0;
 bounceUniforms.bounceEnabled.value=effects.caustics?1:0;
 morning.setEffects?.(effects);
 for(const input of $('effectPanel').querySelectorAll('input[data-effect]'))input.checked=effects[input.dataset.effect];
 try{localStorage.setItem('inkRiverEffects',JSON.stringify(effects));}catch{}
}
$('effectsToggle').onclick=()=>{const panel=$('effectPanel');panel.hidden=!panel.hidden;$('effectsToggle').setAttribute('aria-expanded',String(!panel.hidden));};
$('effectPanel').addEventListener('keydown',e=>e.stopPropagation());
$('effectPanel').addEventListener('keyup',e=>e.stopPropagation());
$('effectClose').onclick=()=>{$('effectPanel').hidden=true;$('effectsToggle').setAttribute('aria-expanded','false');$('effectsToggle').focus();};
for(const input of $('effectPanel').querySelectorAll('input[data-effect]'))input.addEventListener('change',()=>{effects[input.dataset.effect]=input.checked;applyEffects();});
$('effectRestore').onclick=()=>{for(const k of Object.keys(effects))effects[k]=true;applyEffects();};
function applyGraphics(){
 const p=graphics.profile;renderer.setPixelRatio(selectedRenderRatio());
 water.material.uniforms.shadowSamples.value=p.shadowSamples;
 morning.setQuality(p);riverbed.setQuality(p);lotus.setQuality(p);reflectResize();
 if(capture4kMode)resize();
 const name=graphics.mode==='auto'?'自動 · '+p.name:p.name;
 $('qualityToggle').textContent='畫質 '+name;$('qualityToggle').title='切換 自動、精緻、流暢、省效能';
}
$('qualityToggle').onclick=()=>{const list=['auto','high','balanced','low'],next=list[(list.indexOf(graphics.mode)+1)%list.length];graphics.setMode(next,performance.now());try{localStorage.setItem('inkRiverGraphics',next);}catch{}applyGraphics();};
addEventListener('resize',resize);

// Optional, private authoring mode: collect clean real framebuffer shots in
// one downloadable image, with no overlay, performance text or generated art.
// Normal gameplay never allocates the gallery canvas or performs readbacks.
const galleryCaptureEnabled=new URLSearchParams(location.search).get('galleryCapture')==='1';
let galleryCapture=null;
function captureGalleryFrame(){
 if(!galleryCaptureEnabled||galleryCapture?.done)return;
 if(!galleryCapture){
  const sheet=document.createElement('canvas');sheet.width=1920;sheet.height=1800;
  const ctx=sheet.getContext('2d'),sites=[65,383,470,870,1170,1700];
  const panel=document.createElement('div');panel.id='galleryCapturePanel';panel.style.cssText='position:absolute;z-index:20;left:22px;top:22px;padding:12px 16px;border-radius:4px;background:#22342dee;color:#f9efd9;font:14px system-ui;display:flex;gap:12px;align-items:center';
  const label=document.createElement('span');panel.append(label);document.body.append(panel);
  galleryCapture={sheet,ctx,sites,index:0,frames:0,panel,label,done:false};
  document.documentElement.classList.add('gallery-capture');label.textContent='正在收集實機截圖 · 1 / '+sites.length;
  jumpScenic(sites[0]);return;
 }
 const g=galleryCapture;
 if(++g.frames<16)return;
 try{
  const src=renderer.domElement,w=src.width,h=src.height,aspect=960/600;
  let sw=w,sh=h;if(w/h>aspect)sw=h*aspect;else sh=w/aspect;
  // Only the already rendered WebGL canvas is captured; HTML UI is excluded.
  g.ctx.drawImage(src,(w-sw)/2,(h-sh)/2,sw,sh,(g.index%2)*960,Math.floor(g.index/2)*600,960,600);
 }catch(e){g.done=true;g.label.textContent='截圖失敗：'+e.message;return;}
 g.index++;g.frames=0;
 if(g.index<g.sites.length){g.label.textContent='正在收集實機截圖 · '+(g.index+1)+' / '+g.sites.length;jumpScenic(g.sites[g.index]);return;}
 g.done=true;g.label.textContent='六張實機畫面已準備好';
 const save=document.createElement('button');save.textContent='下載截圖圖組';save.onclick=()=>{
  g.sheet.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='墨舟-載入實機圖組.webp';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);},'image/webp',.88);
 };
 g.panel.append(save);
}

// Author-only capture mode: every PNG is pulled from an actual 3840x2160
// framebuffer on the running device, without title overlays or upscaling.
// Nothing in this mode runs during a normal voyage.
let capture4k=null;
function capture4kTar(files){
 const parts=[],enc=new TextEncoder();
 const put=(h,off,len,value)=>h.set(enc.encode(String(value)).subarray(0,len),off);
 for(const file of files){
  const h=new Uint8Array(512);put(h,0,100,file.name);put(h,100,8,'0000644\0');put(h,108,8,'0000000\0');put(h,116,8,'0000000\0');put(h,124,12,file.blob.size.toString(8).padStart(11,'0')+'\0');put(h,136,12,Math.floor(Date.now()/1000).toString(8).padStart(11,'0')+'\0');h.fill(32,148,156);h[156]=48;put(h,257,6,'ustar\0');put(h,263,2,'00');let sum=0;for(const c of h)sum+=c;put(h,148,8,sum.toString(8).padStart(6,'0')+'\0 ');parts.push(h,file.blob,new Uint8Array((512-file.blob.size%512)%512));
 }parts.push(new Uint8Array(1024));return new Blob(parts,{type:'application/x-tar'});
}
function capture4kFrame(){
 if(!capture4k){const query=new URLSearchParams(location.search),raw=query.get('shots'),custom=raw?raw.split(',').map(Number).filter(x=>Number.isFinite(x)&&x>=0&&x<2000).slice(0,24):[];
  const sites=custom.length?custom:[25,74,228,267,318,381,506,723,864,882,910,1174,1451,1645,1740,1844,1926];
  const panel=document.createElement('div');panel.id='galleryCapturePanel';panel.style.cssText='position:absolute;z-index:20;left:22px;top:22px;padding:12px 16px;border-radius:4px;background:#22342dee;color:#f9efd9;font:14px system-ui;display:flex;gap:12px;align-items:center';
  const label=document.createElement('span');panel.append(label);document.body.append(panel);document.documentElement.classList.add('gallery-capture');
  const still=document.createElement('canvas');still.width=captureWidth;still.height=captureHeight;
  capture4k={panel,label,still,ctx:still.getContext('2d'),sites,index:0,frames:0,pending:false,files:[],done:false};
  label.textContent='收集原生 4K 實機畫面 · 1 / '+sites.length;jumpScenic(sites[0]);return;
 }
 const g=capture4k;if(g.done||g.pending||++g.frames<24)return;
 const src=renderer.domElement;
 if(src.width!==captureWidth||src.height!==captureHeight){g.done=true;g.label.textContent='畫面解析度未達 4K：'+src.width+'×'+src.height;return;}
 g.pending=true;
 try{g.ctx.drawImage(src,0,0);g.still.toBlob(blob=>{
  g.pending=false;if(!blob||blob.size<20000){g.done=true;g.label.textContent='截圖失敗，沒有有效影像';return;}
  g.files.push({name:'ink-river-'+String(g.sites[g.index]).padStart(4,'0')+'m-3840x2160.png',blob});
  g.index++;g.frames=0;
  if(g.index<g.sites.length){g.label.textContent='收集原生 4K 實機畫面 · '+(g.index+1)+' / '+g.sites.length;jumpScenic(g.sites[g.index]);return;}
  g.done=true;paused=true;g.label.textContent='已擷取 '+g.files.length+' 張 3840×2160 原生畫面';
  const save=document.createElement('button');save.textContent='下載原生4K截圖';g.panel.append(save);save.onclick=()=>{const url=URL.createObjectURL(capture4kTar(g.files)),a=document.createElement('a');a.href=url;a.download='ink-river-4k-captures.tar';a.click();setTimeout(()=>URL.revokeObjectURL(url),120000);};
 },'image/png');}catch(e){g.done=true;g.pending=false;g.label.textContent='截圖失敗：'+e.message;}
}

let gpuContextLost=false;
function showGpuNotice(){gpuContextLost=true;if(document.getElementById("gpuContextNotice"))return;const n=document.createElement("div");n.id="gpuContextNotice";n.style.cssText="position:fixed;z-index:9999;left:50%;top:46%;transform:translate(-50%,-50%);padding:18px 25px;background:#f0ead6;color:#36473e;border:1px solid #b8ae90;border-radius:4px;text-align:center;font:16px system-ui";n.innerHTML="3D 繪圖暫時中斷<br><small>請重整此頁，或關閉其他正在執行的遊戲分頁。</small>";document.body.append(n);}
renderer.domElement.addEventListener("webglcontextlost",event=>{event.preventDefault();showGpuNotice();});
renderer.domElement.addEventListener("webglcontextrestored",()=>{gpuContextLost=false;document.getElementById("gpuContextNotice")?.remove();});
function frame(now){requestAnimationFrame(frame);if(renderer.getContext().isContextLost()){showGpuNotice();return;}if(gpuContextLost)return;const raw=now-last,dt=Math.max(0,Math.min(.065,raw/1000));last=now;
 if(document.hidden||document.documentElement.classList.contains('ink-window-suspended'))return;
 if(!capture4kMode&&graphics.observe(raw,now,regionAt(s)))applyGraphics();
 const frameStart=performance.now();

 if(!paused){
 t+=dt;
 const forward=titleMode?titlePlan.targetSpeed>.12:has('ArrowUp','w','W'),back=!titleMode&&has('ArrowDown','s','S'),left=has('ArrowLeft','a','A'),right=has('ArrowRight','d','D');
 strokeActive=forward||back;if(strokeActive)strokePhase=(strokePhase+dt/(forward?2.8:3.25))%1;
 const drive=scullThrust(strokePhase);
 const thrust=strokeActive?(forward?1:-1)*drive*(forward?2.0:1.20):0;
 if(titleMode){
  // Follow the route centreline directly, including around the ring seam.
  // The scenic vessel ignores all gameplay collision and docking checks.
  ({s,speed,offset,lateral}=advanceTitleCruise(s,speed,dt));
 }else{
  speed=clamp(speed+(thrust-.70*speed)*dt,-1.35,3.2);if(!strokeActive&&Math.abs(speed)<.015)speed=0;
  const steer=Number(right)-Number(left);lateral+=(steer*2.25-lateral)*Math.min(1,dt*2.75);
  const previousS=s,previousOffset=offset;s+=speed*dt;
  offset=clamp(offset+lateral*dt,-half(s)+1.0,half(s)-1.0);offset=zigzagSafeOffset(s,offset);offset=dockSafeOffset(s,offset,docks,nearPeriod,half);offset=cityGateSafeOffset(s,offset);
  if(wetlandBlocked(s,offset,half)){if(!wetlandBlocked(s,previousOffset,half)){offset=previousOffset;lateral=0;}else if(!wetlandBlocked(previousS,offset,half)){s=previousS;speed=0;}else{s=previousS;offset=previousOffset;speed=0;lateral=0;}}
 }
 boat.position.copy(loc(s,offset,.13+Math.sin(t*1.7)*.023));boat.rotation.y=-Math.atan(slope(s))-lateral*.13;boat.rotation.z=-lateral*.022+Math.sin(t*1.9)*.018;boat.rotation.x=Math.sin(t*1.35)*.017;
 rower.rotation.z=Math.sin(strokePhase*TAU)*.020*(strokeActive?1:0);boat.updateMatrixWorld(true);rowPose(strokePhase,strokeActive,back,dt);
 updateSplash(t);
 const trafficTargets=trafficSpeedTargets(traffic,t,ROUTE_LENGTH);
 for(let index=0;index<traffic.length;index++){const ob=traffic[index];
  if(ob.customer){const q=marketCustomerMotion(ob,t,half);ob.s=nearPeriod(q.s,s);ob.customerX=q.x;ob.customerHeading=q.heading;ob.speed=q.speed;ob.direction=q.heading<PI*.5?1:-1;}else{ob.speed+=(trafficTargets[index]-ob.speed)*Math.min(1,dt*1.25);ob.s=nearPeriod(ob.moored?ob.initial:ob.s+ob.direction*ob.speed*dt,s);}
  streamVisible(ob.p,ob.s>s-35&&ob.s<s+145);poseTraffic(ob,t,s,titleMode,dt);
  if(titleMode)continue; // NPCs remain animated but cannot affect the scenic route.
  const ds=s-ob.s,dx=(center(s)+offset)-(center(ob.s)+ob.x);
  const collisionRadius=(4.3+ob.length)*.43,collisionWidth=(1.65+ob.width)*.47;
  const contact=sqrJS(ds/collisionRadius)+sqrJS(dx/collisionWidth);
  if(contact<1&&!ob.hit){ob.hit=true;speed*=.35;offset=cityGateSafeOffset(s,clamp(offset+(dx>=0?1:-1)*.30,-half(s)+1.15,half(s)-1.15));score=Math.max(0,score-10);riverSound.bump();notify(ob.moored?'請避開靠岸船隻 −10':'請與來船保持距離 −10');updateTask()}
  if(contact>3.6)ob.hit=false;
 }
 const progress=titleMode?{skipped:[]}:advanceMissed(s,dockAt,trip,aboard,lateStops,missed);
 if(progress.skipped.length){
  trip=progress.trip;lateStops=progress.lateStops;missed=progress.missed;
  const name=progress.skipped[progress.skipped.length-1].name;
  updateTask();notify(aboard?'錯過 '+name+'，下一站可下船；本次扣 '+lateStops*LATE_PENALTY+' 分':'已錯過'+name+'，前往下一站');
 }
 near=null;for(let i=0;i<docks.length;i++){const d=docks[i],ss=nearPeriod(d.s,s),ix=i+Math.round((ss-d.s)/ROUTE_LENGTH)*docks.length;if(Math.abs(ss-s)<3.5&&Math.abs(offset-d.side*(half(ss)-2.10))<1.50){near={...d,s:ss,index:ix,physical:i};break}}
 if(!titleMode&&near&&near.index===targetIndex(trip,aboard,lateStops)){ $('prompt').style.display='block';$('promptText').textContent=near.name+' · '+(Math.abs(speed)>2.25?'減速靠岸':aboard?(lateStops?'下船（扣 '+lateStops*LATE_PENALTY+' 分）':'讓客人下船'):'客人正在等候');$('interact').textContent=aboard?'下船 E':'接客 E';$('interact').disabled=Math.abs(speed)>2.25;}else $('prompt').style.display='none';
 if(!titleMode&&t-lastHudTick>.105){lastHudTick=t; $('speed').textContent=Math.abs(speed)<.7?'靜候':speed>0?'慢划 · '+Math.round(speed*3.6)+' km/h':'倒划';$('progress').style.width=(voyageProgress12523(s).metres/ROUTE_LENGTH*100)+'%';$('taskDistrict').textContent=districts[regionAt(s)]+' ・ 第 '+voyageProgress12523(s).lap+' 圈';const targetDist=dockAt(targetIndex(trip,aboard,lateStops)).s-s;$('voyageDistance').textContent='本圈 '+Math.round(voyageProgress12523(s).metres).toLocaleString('zh-TW')+' m / '+ROUTE_LENGTH.toLocaleString('zh-TW')+' m';$('dockDistance').textContent=Math.abs(targetDist)<4?'已接近碼頭':(targetDist<0?'碼頭在後方 ':'距目標碼頭 ')+Math.round(Math.abs(targetDist))+' m';}
 windClock.value=t;
 updateFalling(s,t);
 dragonflies.update(t,s);butterflies.update(t,s);surfaceFish.update(t,s,boat.position);mandarinDucks.update(t,s,boat.position);syncDuckContact12562(s);
 if(t-lastAudioTick>.070){riverSound.update(speed,offset,half(s),drizzleAt(s),windGust.value);lastAudioTick=t;}
 updateWaterEffects(t,s,speed,dt);drizzle.update(s,t,dt,speed,lateral,offset);
 if(t-lastPlantTick>=1/graphics.profile.plantHz||lastPlantTick<0){
  const plantDt=clamp(t-lastPlantTick,0,.1);lastPlantTick=t;
  floating.update(t,s,boat.position,plantDt);lotus.update(t,s);updateSettled(s,t,plantDt);updatePeachPetals(s,t);
  const plantSites=lotus.contactSites.slice().sort((a,b)=>((a.x-boat.position.x)**2+(a.z-boat.position.z)**2)-((b.x-boat.position.x)**2+(b.z-boat.position.z)**2));
  for(let i=0;i<lotusContact.length;i++){const q=plantSites[i];if(q)lotusContact[i].set(q.x,q.z,q.r,q.h);else lotusContact[i].set(0,-1000,0,0);}
 }pondFrogs.update(s,t,boat.position,lotus.frogSites,dt);updateMist(s,t,dt);
 }
 const simEnd=performance.now();
 for(const q of [...dockPlatforms,...bridgePlatforms])streamVisible(q.p,Math.abs(routeDelta(q.s,s))<165);oldGinkgo.visible=Math.abs(routeDelta(landmarkS,s))<235;autumnTemple.visible=Math.abs(routeDelta(landmarkS+1.8,s))<165;goldenCarpet.visible=Math.abs(routeDelta(landmarkS,s))<70;templeLeafCarpet.visible=Math.abs(routeDelta(landmarkS,s))<135;templeLitter.visible=Math.abs(routeDelta(landmarkS,s))<155;templeGinkgoGrove.visible=Math.abs(routeDelta(landmarkS,s))<155;autumnWoodlandTrees.visible=Math.abs(routeDelta(1220,s))<180;for(const q of staticChunks){const delta=routeDelta(q.at,s);streamVisible(q.group,delta>-72&&delta<182);}for(const q of wideSectorMeshes)streamVisible(q.o,Math.abs(routeDelta(q.at,s))<SECTOR*.5+150);dockMarkers.forEach((o,i)=>streamVisible(o,Math.abs(routeDelta(docks[i].s,s))<145));dockPeople.forEach((o,i)=>streamVisible(o,Math.abs(routeDelta(docks[i].s,s))<96&&(!aboard||i!==mod(trip,docks.length))));
 const ahead=s+8.5,camPos=cameraDesired(s,offset);
 if(!camInit){camLogical.copy(camPos);camInit=true}else camLogical.lerp(camPos,Math.min(1,dt*(camPos.y<camLogical.y?8.5:3.9)));safeCameraPoint(camLogical);
 camera.position.copy(ringPoint(camLogical));const wideView=Math.max(shallowReach(s),lakeReach(s)),look=ringPoint(v3(center(ahead)+offset*.76,1.8,-ahead));if(wideView>.001){const bodyPoint=ringPoint(loc(s,offset,1.65)),routeTangent=ringPoint(loc(s+.5,offset,1.65)).sub(ringPoint(loc(s-.5,offset,1.65))).normalize();look.lerp(bodyPoint.addScaledVector(routeTangent,5.5),wideView);}camera.lookAt(look);drawnWaterTriangles=waterWindow.update(camera);willowBudget.update(camera,graphics.level);
 const schoolBoats=[{x:boat.position.x,z:boat.position.z,dx:-Math.sin(boat.rotation.y),dz:-Math.cos(boat.rotation.y),speed,length:4.3,width:1.65}];
 for(const b of traffic)if(Math.abs(b.s-s)<65)schoolBoats.push({x:b.p.position.x,z:b.p.position.z,dx:-Math.sin(b.p.rotation.y),dz:-Math.cos(b.p.rotation.y),speed:b.speed,moored:b.moored,length:b.length,width:b.width});
 if(t-lastFishTick>=1/graphics.profile.fishHz||lastFishTick<0){const fishDt=paused?0:clamp(t-lastFishTick,0,.065);lastFishTick=t;riverbed.update(t,s,fishDt,schoolBoats);}updateMorning(s,t);updateDistricts(s,t);updateTreeBirdThreats(t,s);
 const visual=[boat,...traffic.filter(o=>o.p.visible).map(o=>o.p)],saved=visual.map(o=>({o,p:o.position.clone(),q:o.quaternion.clone()}));
 for(const v of saved)placeRingObject(v.o);
 updateHumanLighting();
 const worldEnd=performance.now();let bedEnd=worldEnd;gpuMonitor.begin();if(perfDisplay)renderer.info.reset();
 try{syncWetPaddles();riverbed.render(renderer,camera);bedEnd=performance.now();lightLanterns(s,boat.position);if(cinematicMode&&!airProfile.reduced)morning.render(scene,camera,t,surfaceMistTravel,approachMist);else renderer.render(scene,camera);}finally{gpuMonitor.end();for(const v of saved){v.o.position.copy(v.p);v.o.quaternion.copy(v.q);}}
 if(sun.shadow.map){water.material.uniforms.sunShadowMap.value=sun.shadow.map.texture;water.material.uniforms.shadowReady.value=1;}
 if(galleryCaptureEnabled&&!capture4kMode)captureGalleryFrame();
 if(capture4kMode)capture4kFrame();
 const renderEnd=performance.now();
 perfTimes.simulation=simEnd-frameStart;perfTimes.world=worldEnd-simEnd;perfTimes.underwater=bedEnd-worldEnd;perfTimes.render=renderEnd-bedEnd;
 if(perfDisplay&&Math.floor(now/300)!==Math.floor((now-raw)/300))$('perfPanel').textContent=graphics.stats().fps+' FPS · '+graphics.profile.name+' · '+districts[regionAt(s)]+'\n更新 '+perfTimes.simulation.toFixed(1)+'ms / 場景 '+perfTimes.world.toFixed(1)+'ms / 水下 '+perfTimes.underwater.toFixed(1)+'ms / 提交 '+perfTimes.render.toFixed(1)+'ms\nGPU '+(gpuMonitor.ms===null?'未提供':gpuMonitor.ms.toFixed(1)+'ms')+' · 繪製 '+renderer.info.render.calls+' · 解析度 '+Math.round(renderer.getPixelRatio()*100)+'%';
}
// Thin willow foliage transmits a small portion of daylight. Cast its
// moving geometry into the same shadow map, including the actual wind;
 // sparse strand-scale gaps model transmitted canopy light without changing
// the opaque shadows cast by houses, roofs, trunks or bridges.
const willowSunDepth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});
willowWind(willowSunDepth,'willow-transmitted-shadow9943');
{
 const prior=willowSunDepth.onBeforeCompile;willowSunDepth.onBeforeCompile=sh=>{
  prior.call(willowSunDepth,sh);
  sh.vertexShader='varying float vWillowTransmission;\n'+sh.vertexShader;
  sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vWillowTransmission=fract(sin(windPhase*17.13+windWeight*61.7)*43758.5453);');
  sh.fragmentShader='varying float vWillowTransmission;\n'+sh.fragmentShader;
  sh.fragmentShader=sh.fragmentShader.replace('#include <alphatest_fragment>','#include <alphatest_fragment>\n if(vWillowTransmission<.12)discard;');
 };
}
scene.traverse(o=>{if(o.isMesh&&o.material===willowLeafMaterial&&o.geometry.attributes.windPhase)o.customDepthMaterial=willowSunDepth;});
// The boat's dark timber should show the same directional sunlight as its
// crew. Use a brighter exposed-surface response, not an unshadowed lamp.
const boatSunMats=new Map();
for(const root of [boat,...traffic.map(q=>q.p)])root.traverse(o=>{
 if(!o.isMesh||o.userData.stableHumanLight)return;
 const convert=base=>{
  if(!base?.isMeshStandardMaterial)return base;if(boatSunMats.has(base))return boatSunMats.get(base);
  const mt=base.clone(),prior=base.onBeforeCompile,key=base.customProgramCacheKey();
  mt.onBeforeCompile=sh=>{prior.call(mt,sh);};
  mt.customProgramCacheKey=()=>key+'_sunlitTimber9943';
  mt.userData.sunlitTimber=true;boatSunMats.set(base,mt);return mt;
 };
 o.material=Array.isArray(o.material)?o.material.map(convert):convert(o.material);
});
// Direct dawn exposure must be shared by every actual shaded material,
// including instanced leaves, houses, boats and independently skinned NPCs.
// The zone is evaluated in world space; ambient and practical lanterns are
// not scaled, and natural shadows still occlude the same sunlight.
const dawnMaterials=new Set();
const dawnNativeMarker='getDirectionalLightInfo( directionalLight, directLight );';
const dawnNativeReplacement=dawnNativeMarker+`
#if ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
 directLight.color *= vDawnExposure;
#endif
`;
scene.traverse(o=>{
 if(!o.isMesh)return;
 for(const m0 of (Array.isArray(o.material)?o.material:[o.material])){
  if(!m0?.isMeshStandardMaterial||dawnMaterials.has(m0))continue;dawnMaterials.add(m0);
  const prior=m0.onBeforeCompile,oldKey=m0.customProgramCacheKey(),surfaceBounce=!o.userData.stableHumanLight&&!m0.userData.noTerrainBounce&&m0!==reedMat&&m0!==farReedMat&&m0!==marshGroundMat,stoneReceiver=m0.normalMap===dryNormal||m0.map===dryRock||m0.map===lotusGrayMap||m0===m.brick||m0.userData.cityStone===true;
  m0.onBeforeCompile=(shader,r)=>{
   prior.call(m0,shader,r);
   shader.vertexShader='varying float vDawnExposure;\n'+dawnZoneGLSL+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
 vec4 dawnPosition=vec4(transformed,1.);
 #ifdef USE_BATCHING
 dawnPosition=batchingMatrix*dawnPosition;
 #endif
 #ifdef USE_INSTANCING
 dawnPosition=instanceMatrix*dawnPosition;
 #endif
 vDawnExposure=dawnZoneWeight((modelMatrix*dawnPosition).xyz);
 `);
   shader.fragmentShader='varying float vDawnExposure;\n'+shader.fragmentShader;
   if(surfaceBounce){
    Object.assign(shader.uniforms,bounceUniforms);
    shader.vertexShader='varying vec3 vWaterBounceWorld;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('vDawnExposure=dawnZoneWeight((modelMatrix*dawnPosition).xyz);','vWaterBounceWorld=(modelMatrix*dawnPosition).xyz; vDawnExposure=dawnZoneWeight(vWaterBounceWorld);');
    shader.fragmentShader='varying vec3 vWaterBounceWorld;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <shadowmap_pars_fragment>',`#include <shadowmap_pars_fragment>
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
uniform vec3 bounceSun;uniform mat4 bounceShadowMatrix;
${sunVisibilityGLSL}
${riverMaskGLSL}
${dawnZoneGLSL}
${waterCausticGLSL}
#endif`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
reflectedLight.indirectDiffuse += material.diffuseColor*${stoneReceiver?"reflectedStoneRiverLight":"reflectedRiverLight"}(vWaterBounceWorld,normal,bounceSun,bounceShadowMatrix,directionalShadowMap[0],directionalLightShadows[0].shadowMapSize)*${(m0===reedMat||m0===farReedMat)?".06":"1."}${m0.userData.templeLeafBlend?"*(1.-templeCover)":""};
#endif`);
   }

   const replacement=m0.userData.sunlitTimber?dawnNativeReplacement.replace('vDawnExposure;','vDawnExposure*1.25;'):dawnNativeReplacement;
   if(shader.fragmentShader.includes('#include <lights_fragment_begin>')){
    shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace(dawnNativeMarker,replacement));
   }else shader.fragmentShader=shader.fragmentShader.replace(dawnNativeMarker,replacement);
   if(m0===willowLeafMaterial||foliageM.includes(m0)){
    // The directional light has already been shadow-tested at this point.
    // Thin leaves scatter a restrained amount through the back, rather
    // than toggling abruptly from nearly black to white as they turn.
    const directBegin=shader.fragmentShader.indexOf('getDirectionalLightInfo( directionalLight, directLight );');
    if(directBegin>=0){const call='RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );',at=shader.fragmentShader.indexOf(call,directBegin);
     if(at>=0)shader.fragmentShader=shader.fragmentShader.slice(0,at)+`#if ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
        reflectedLight.directDiffuse += material.diffuseColor*directLight.color*vec3(.77,1.,.58)*max(0.,-dot(geometryNormal,directLight.direction))*.15;
       #endif
       `+shader.fragmentShader.slice(at);
    }

    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor=mix(.99,.95,smoothstep(.30,.84,vDawnExposure));`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      float leafSoftness=mix(.17,.49,smoothstep(.27,.83,vDawnExposure));
      reflectedLight.directSpecular*=leafSoftness;
      reflectedLight.indirectSpecular*=mix(.48,.75,leafSoftness);
      reflectedLight.directDiffuse*=.84;
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.075,.095,.065);`);
   }
  };
  m0.customProgramCacheKey=()=>oldKey+'_worldDawn10100_'+(surfaceBounce?1:0)+'_'+(stoneReceiver?1:0);
 }
});
const willowBudget=createWillowBudget(scene,willowLeafMaterial,willowTwigMaterial);scene.updateMatrixWorld(true);const mirrorOriginal=water.onBeforeRender;water.onBeforeRender=(...args)=>{if(!effects.reflection)return;const visible=marshRainbow.mesh.visible;marshRainbow.mesh.visible=false;try{return willowBudget.reflection(()=>mirrorOriginal.apply(water,args));}finally{marshRainbow.mesh.visible=visible;}};
const gpuMonitor=createGpuMonitor(renderer.getContext(),perfDisplay);if(perfDisplay)renderer.info.autoReset=false;
loadStage='準備啟航';refreshStartup();await startupFrame();
applyEffects();applyGraphics();if(perfDisplay)$('perfPanel').hidden=false;updateTask();$('load').style.display='none';$('titleScreen').hidden=false;riverSound.start();if(document.documentElement.classList.contains('ink-window-suspended'))riverSound.pause(true);syncTitleAudio();setInterval(syncTitleAudio,700);requestAnimationFrame(frame);
window.__boatGame={state:()=>({s,performance:{...graphics.stats(),effects:{...effects},cpu:{...perfTimes},gpuMs:gpuMonitor.ms,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,willow:willowBudget.stats(),pixel:renderer.getPixelRatio(),waterTriangles:drawnWaterTriangles,fullWaterTriangles:waterWindow.fullTriangles},wind:{gust:windGust.value,exposure:windExposure(s)},titleMode,autopilot:titleMode,titlePlan:{...titlePlan},mountains:farMountains.stats,weather:{...drizzle.stats(),umbrellas:umbrellaCount,landCapeCount,oldTownRainWalkers:oldTownRainWalkers.length,rainCapeCrew:traffic.filter(b=>b.npcRainCape?.visible).length},wildlife:{mandarinDucks:mandarinDucks.stats(),frogs:pondFrogs.stats(),...dragonflies.stats(),butterflies:butterflies.stats(),...surfaceFish.stats(),fishRippleCount,smallBirds:treeBirds.stats(),kingfishers:kingfishers.stats()},audio:riverSound.stats(),camera:{...cameraSafety,wideRouteFollow:true,farClip:camera.far},leafImpacts,settledLeaves:{total:settledCount,visible:settledMeshes.reduce((n,o)=>n+o.count,0),falling:fallingMeshes.reduce((n,o)=>n+o.count,0),species:leafGeos.length,bySpecies:fallingMeshes.map(o=>o.count),totalBySpecies:leafSpeciesDrops.slice(),peachDriftPetals:peachSurfacePetals.count,treeSources:emitters.length,canopyReleasePoints:emitters.reduce((n,e)=>n+(e.canopy?.length||0),0),overWaterReleasePoints:emitters.reduce((n,e)=>n+(e.canopy?.filter(p=>p.waterward).length||0),0),independentTreeClocks:true,targetPerSecond:9,peachTargetPerSecond:22,gust:windGust.value},splash:{bankImpacts:bankSpray.stats(),spray:splashCount,drips:dripCount,impacts:dropImpacts,paddle:{...paddleStats,underwater:{...wetPaddleStats}}},lighting:{...morning.stats,stableDirectRendering:airProfile.reduced,atmosphere:airProfile,bakedSelfOcclusion:true,stableHumanProbes:stableHumanProbes.length,localLanternLights:lanternLights.length,shadowResolution:sun.shadow.mapSize.x,texelStableShadows:true,dynamicCastShadows:true,waterProjectedShadows:true},lap:voyageProgress12523(s).lap,voyageStart:VOYAGE_START_12523,voyageMetres:voyageProgress12523(s).metres,district:districts[regionAt(s)],route:{...routeStats,reaches:REACHES,marketStretch,waterMarket:{boats:waterMarketPlan.length,customerBoats:marketCustomerPlan.length,wares:MARKET_WARES},hydrangeaStretch,magnolia: magnoliaGrove.userData,natural:{willowSlabCount,willowGrassClumps,reedCount,reedEdgeCount,islandReedCount,farReedCount,marshIslets:marshIslets.length,marshWalks:marshWalks.length,walkPlanks,cranes:cranes.length,fishermen:naturalFishermen.length,carriages:carriages.length},lotusTower:true,lotusTowerHeight:lotusTower.userData.lotusPagodaHeight,lotusTowerAt:LOTUS_PAGODA_S,pagodaAccess:lotusTower.userData.pagodaAccess,lotusBridgeAt:LOTUS_BRIDGE_S,bridgeTypes:bridgePlatforms.map(b=>b.kind),templeReach:{start:350,end:450,station:397,buildings:riversideTempleCampus.length},straightReaches:[{start:SECTOR+20,end:SECTOR+91},{start:5*SECTOR+20,end:5*SECTOR+91}],lotusBasin:{length:290,maxWidth:2*half(940),station:"荷花池"}},offset,speed,score,trip,missed,lateStops,aboard,near:near?.index??null,loaded:true,fluid:fluid.stats(),models:{roles:humanRoleStats,independentNpcArms:!!npcTang?.userData.independentNpcArms,independentNpcCrewArms:!!npcWorkerTang?.userData.independentNpcArms,rigged:!!rowerRig.bones,player:rowerRig.gender,maleCrew:traffic.filter(b=>b.rigInfo.gender==='man').length,seatedCrew:traffic.filter(b=>b.seatedCrew).length,femaleCrew:traffic.filter(b=>b.rigInfo.gender==='woman').length,shortSleeves:traffic.filter(b=>b.rigInfo.shortSleeves).length,idleRigs:dockIdle.filter(q=>q.bones).length+townPeople.filter(q=>q.rig.bones).length,bridgePedestrians:bridgeWalkers.length,bridgeWalkersVisible},traffic:traffic.length,moored:traffic.filter(b=>b.moored).length,autumnTemple:true,moving:traffic.filter(b=>!b.moored).length,settlement:settlementStats,architecture:{...architectureStats,willowSoftPassage:false,willowFreeSway:true,willowTipClearanceMetres:[1.5,2.0],referenceWillow:{s:referenceWillow.s,off:referenceWillow.off,leafBlades:referenceWillow.leafBlades,twigs:referenceWillow.twigs,mirrored:true}},fisher:fisherStats,surface:{...floating.stats,...lotus.stats},riverbed:riverbed.stats()}),reset,interact:doInteract};
