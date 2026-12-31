import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2;
// Stretched oiled-paper canopy on real, evenly spaced bamboo ribs, with
// subtle folds between ribs and a dark wood pole through the hand grip.
export function makeOilPaperUmbrella(paperTexture,variant=0){
 const p=new THREE.Group(),canopy=new THREE.Group();p.add(canopy);canopy.position.y=.72;
 const color=['#d8c59a','#bdc4a0','#d4adad','#d8ceb2'][variant%4],paper=new THREE.MeshStandardMaterial({color,map:paperTexture,roughness:.94,metalness:0,side:THREE.DoubleSide,emissive:color,emissiveIntensity:.045,vertexColors:true}),bamboo=new THREE.MeshStandardMaterial({color:'#836b43',roughness:.93}),wood=new THREE.MeshStandardMaterial({color:'#453622',roughness:.94});
 const radius=.73,N=72,M=9,positions=[],uv=[],C=[],I=[];
 function yAt(t,a){return .24*(1-Math.pow(t,1.40))-.072*t+.012*Math.sin(a*24)*t*t;}
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const t=j/M,a=i/N*TAU,d=radius*t*(1+.008*Math.cos(a*24)),y=yAt(t,a);positions.push(d*Math.cos(a),y,d*Math.sin(a));uv.push(.5+.5*t*Math.cos(a),.5+.5*t*Math.sin(a));const shade=.91+.08*Math.cos(a*24)+.024*Math.sin(a*7+j*.8);C.push(shade,shade,shade);if(j<M&&i<N){const k=j*(N+1)+i,b=k+N+1;I.push(k,k+1,b,b,k+1,b+1);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();canopy.add(new THREE.Mesh(g,paper));
 function rod(parent,a,b,r,mt){const d=b.clone().sub(a),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),6),mt);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());parent.add(o);return o;}
 const top=V(0,.235,0);for(let i=0;i<24;i++){const a=i/24*TAU,points=[];for(let j=0;j<=7;j++){const t=j/7;points.push(V(radius*t*Math.cos(a),yAt(t,a)-.016,radius*t*Math.sin(a)));}const rib=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),7,.0053,4,false),bamboo);canopy.add(rib);rod(canopy,V(0,-.26,0),points[4],.005,bamboo);}
 const rim=new THREE.Mesh(new THREE.TorusGeometry(radius,.008,5,72),bamboo);rim.rotation.x=Math.PI/2;rim.position.y=-.076;canopy.add(rim);
 rod(p,V(0,-.23,0),V(0,1.02,0),.0115,wood);rod(p,V(0,-.21,0),V(0,-.08,0),.018,wood);const finial=new THREE.Mesh(new THREE.SphereGeometry(.029,9,6),wood);finial.position.set(0,.258,0);canopy.add(finial);
 p.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});p.userData.canopy=canopy;return p;
}
export function openOilPaperUmbrella(p,amount){const a=Math.max(0,Math.min(1,amount)),u=a*a*(3-2*a);const c=p.userData.canopy;c.scale.set(.10+.90*u,.92+.08*u,.10+.90*u);c.position.y=.72;}
