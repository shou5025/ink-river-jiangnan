// The 2 km circular route's last reach is an open estuary with islands,
// winding raised timber paths and a continuously navigable central fairway.
export const marshIslets=[
 // The entrance opens gradually into a broad marsh. Small sandbars at
 // different depths in the scene introduce the reeds before the first dock.
 {s:1566,x:8.55,rs:4.6,rx:1.85},{s:1577,x:-11.0,rs:5.1,rx:2.35},
 {s:1589,x:13.0,rs:8.5,rx:3.3},{s:1602,x:-13.9,rs:7.2,rx:2.8},
 {s:1616,x:13.0,rs:9.6,rx:3.9},{s:1635,x:-12.6,rs:14.5,rx:4.0},
 {s:1650,x:17.1,rs:7.7,rx:3.4},{s:1657,x:-17.0,rs:5.5,rx:2.5},
 {s:1674,x:-12.1,rs:7.6,rx:3.8},{s:1695,x:-13.8,rs:13.1,rx:5.0},
 {s:1698,x:17.7,rs:6.1,rx:2.8},{s:1717,x:11.8,rs:9.0,rx:3.8},
 {s:1737,x:-16.1,rs:12.7,rx:4.5},{s:1754,x:14.4,rs:14.0,rx:4.9},
 {s:1760,x:-18.3,rs:5.2,rx:2.5},{s:1778,x:-11.9,rs:8.8,rx:3.6},
 {s:1794,x:17.5,rs:10.2,rx:3.4},{s:1815,x:-15.0,rs:7.5,rx:3.9},
 {s:1828,x:12.4,rs:9.0,rx:3.4},{s:1846,x:18.2,rs:6.1,rx:2.8},
 {s:1860,x:13.8,rs:11.2,rx:4.0},{s:1883,x:-12.0,rs:10.8,rx:3.9},
 {s:1895,x:17.2,rs:8.8,rx:3.6},{s:1902,x:-17.0,rs:6.4,rx:2.7}
];
export const marshWalks=[{start:1604,end:1659,side:1,depth:8.5},{start:1690,end:1818,side:-1,depth:9.5},{start:1853,end:1907,side:1,depth:8.0}];
const wrap=s=>((s%2000)+2000)%2000;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export function boardOffset(q,s,half){const t=clamp((s-q.start)/(q.end-q.start),0,1),wave=Math.sin(Math.PI*t)**.85;return q.side*(half(s)+3.8-wave*(3.8+q.depth+1.75*Math.sin(t*7*Math.PI+q.side*.7)));}
export function islandRadius(q,angle){return 1+.10*Math.sin(angle*3+q.s*.17)+.055*Math.cos(angle*5-q.s*.21);}
export function islandGround(q,s,x){const a=(s-q.s)/q.rs,b=(x-q.x)/q.rx,r=Math.hypot(a,b)/islandRadius(q,Math.atan2(b,a));return -.55+1.04*Math.max(0,1-r*r)**.62;}
export function wetlandBlocked(s,x,half){
 const at=wrap(s);
 // Inflate the island edges by the hull envelope, leaving a clear central
 // route and unobstructed cross-channel paths at every dock.
 if(marshIslets.some(q=>(((at-q.s)/(q.rs*1.16+2.25))**2+((x-q.x)/(q.rx*1.16+1.02))**2)<1))return true;
 for(const q of marshWalks)if(at>=q.start-2.15&&at<=q.end+2.15&&Math.abs(x-boardOffset(q,clamp(at,q.start,q.end),half))<2.2)return true;
 return false;
}
// Continuous forward flight: an oval loop with no reversing translation.
// Local heading is calculated from its analytic tangent, not elapsed time.
export function birdPath(a,side){const theta=2*Math.PI*a;return {ds:Math.sin(theta)*16,dx:-side*6.5*(1-Math.cos(theta)),height:Math.pow(Math.max(0,Math.sin(Math.PI*a)),.9)*4.4};}
