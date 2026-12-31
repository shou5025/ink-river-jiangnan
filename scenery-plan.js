// Authored continuous itinerary; technical mesh sectors are unrelated to
// the nine named landscape regions. Distances are real route metres.
export const LENGTH=2000;
export const REACHES=[
 {start:0,end:190,name:'煙雨古鎮'}, {start:190,end:340,name:'綠柳岸'},
 {start:340,end:460,name:'銀杏禪院'}, {start:460,end:610,name:'桃花塢'},
 {start:610,end:820,name:'繁華市集'}, {start:820,end:1110,name:'蓮池水市'},
 {start:1110,end:1320,name:'紅楓酒樓'}, {start:1320,end:1550,name:'繡球花徑'},
 {start:1550,end:2000,name:'芒草淺灘'}
];
export const wrap=s=>((s%LENGTH)+LENGTH)%LENGTH;
export const regionAt=s=>REACHES.findIndex(q=>wrap(s)>=q.start&&wrap(s)<q.end);
export const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
export const shallowReach=s=>smooth(1540,1600,wrap(s))*(1-smooth(1905,1970,wrap(s)));
export const willowReach=s=>smooth(176,198,wrap(s))*(1-smooth(324,345,wrap(s)));
export const lakeReach=s=>smooth(820,880,wrap(s))*(1-smooth(1040,1110,wrap(s)));
// Soft flower banks, except the actual bridge/landing foundations.
export const flowerReach=s=>{const at=wrap(s);const d=Math.min(...[1339,1424,1513].map(x=>Math.abs(x-at)));return smooth(1310,1328,at)*(1-smooth(1535,1550,at))*smooth(3.2,6.5,d);};
export const naturalReach=s=>Math.max(willowReach(s),shallowReach(s),flowerReach(s));
// Nine-turn bridge crosses the broad water at the requested 900 m landmark.
export const LOTUS_BRIDGE_S=900;
export const LOTUS_PAGODA_S=923;
export const bridgeSites=[36,112,184,450,497,606,729,LOTUS_BRIDGE_S,1132,1252,1395,1964];
const stops=[
 [13,-1,'石橋碼頭'],[89,1,'煙雨古鎮'],[174,-1,'柳岸茶寮'],
 [263,1,'垂柳灣'],[339,-1,'綠柳岸'],[397,1,'銀杏禪院'],
 [463,-1,'桃花渡'],[513,1,'桃花塢'],[589,-1,'香草亭'],
 [674,1,'東市渡'],[720,-1,'魚米市集'],[763,1,'茶肆街'],
 [839,-1,'荷風渡'],[944,1,'荷花池'],[974,-1,'水榭碼頭'],
 [1064,1,'曲水亭'],[1120,-1,'金楓渡'],[1190,1,'紅楓酒樓'],
 [1263,-1,'望江樓'],[1339,1,'花溪渡'],[1424,-1,'百花埠'],
 [1513,1,'繡球花徑'],[1589,-1,'秋水橋'],[1674,1,'芒草渡'],
 [1839,-1,'山水驛'],[1924,1,'歸帆亭'],[1974,-1,'歸帆驛']
];
export const stopsPlan=stops.map(([s,side,name])=>({s,side,name,district:regionAt(s),unique:true}));
