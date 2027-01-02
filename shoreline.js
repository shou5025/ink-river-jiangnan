import * as THREE from 'three';
import {naturalReach,shallowReach,smooth} from './scenery-plan.js?v=992';
// Shared mathematical seam between visible terrain and real submerged bank.
export function shoreTongue(s,side,d){return shallowReach(s)*Math.max(0,Math.sin(s*.083+side*.9))*1.8*(1-Math.min(1,Math.max(0,d)/4));}
// Maintain the low, shallow sandbar up to the exterior gate mouth.
 // The navigation width and river centre are unchanged; only the terrain
 // and the corresponding submerged bank profile follow this local taper.
export function gateSandbankReach(s){const at=((s%2000)+2000)%2000;return smooth(1918,1940,at)*(1-smooth(1961.7,1964,at));}
export function shorelineNaturalReach(s){return Math.max(naturalReach(s),gateSandbankReach(s));}
export function naturalToeWidth(s){return .14+2.31*Math.max(naturalReach(s),.65*gateSandbankReach(s));}
export function shoreBedHeight(s,x,half,nativeY,bankY){
 const side=x<0?-1:1,edge=Math.max(0,half(s)-Math.abs(x)),tongue=shoreTongue(s,side,0),d=-edge+tongue,f=smooth(.01,.10,shorelineNaturalReach(s));if(f<=0)return nativeY;
 const toe=-naturalToeWidth(s),y=d>=toe?Math.min(-.025,bankY(s,side,d)):bankY(s,side,toe)*(1-smooth(0,1.65,toe-d))+nativeY*smooth(0,1.65,toe-d);
 return nativeY+(y-nativeY)*f;
}
// Clip actual bank triangles at water level, retaining UVs and interpolated
// normals and vertex colors. No synthetic reflection of the dry bank.
export function clipSubmergedGeometry(source,level=.045){
 const g=source.geometry,p=g.attributes.position,ix=g.index,attrs=['position','normal','uv','color'].filter(x=>g.attributes[x]),out=Object.fromEntries(attrs.map(k=>[k,[]]));
 const n=ix?ix.count:p.count;
 const vertex=i=>Object.fromEntries(attrs.map(k=>{const a=g.attributes[k];return [k,Array.from({length:a.itemSize},(_,j)=>a.array[i*a.itemSize+j])]}));
 function interp(a,b,t){return Object.fromEntries(attrs.map(k=>[k,a[k].map((v,j)=>v+(b[k][j]-v)*t)]));}
 function append(a){for(const k of attrs)out[k].push(...a[k]);}
 for(let i=0;i<n;i+=3){const ids=[ix?ix.getX(i):i,ix?ix.getX(i+1):i+1,ix?ix.getX(i+2):i+2];if(ids.every(v=>p.getY(v)>level))continue;
 const tri=ids.map(vertex),poly=[];let prev=tri[2];for(const cur of tri){const a=prev.position[1]<=level,b=cur.position[1]<=level;if(a!==b)poly.push(interp(prev,cur,(level-prev.position[1])/(cur.position[1]-prev.position[1])));if(b)poly.push(cur);prev=cur;}
 for(let k=1;k+1<poly.length;k++){append(poly[0]);append(poly[k]);append(poly[k+1]);}}
 if(!out.position.length)return null;
 const result=new THREE.BufferGeometry();for(const k of attrs)result.setAttribute(k,new THREE.Float32BufferAttribute(out[k],g.attributes[k].itemSize));if(!result.attributes.normal)result.computeVertexNormals();result.computeBoundingSphere();return result;
}
