import * as THREE from 'three';
// Trapa: radial mats of floating, serrated diamond-shaped green leaves
// with raised midribs; a few four-petalled white flowers among the foliage.
export function makeChestnutRosette(flower=false,variant=0,compact=false){
 const P=[],C=[],I=[],green=['#467a38','#638f43','#39703d','#7e994e'],TAU=2*Math.PI;
 function point(x,y,z,c){P.push(x,y,z);C.push(c.r,c.g,c.b);}
 for(let j=0;j<15;j++){
  const a=j*2.399963+variant*.47,inner=j>9,len=inner?.095+.012*Math.sin(j):.147+.020*Math.sin(j*3.7),w=len*.47,baseR=inner?.015:.025,rows=compact?3:7,n=P.length/3;
  const col=new THREE.Color(green[(j+variant)%4]);
  for(let k=0;k<=rows;k++){const t=k/rows,rad=baseR+t*len,edge=Math.max(.02,1-Math.abs(t-.51)/.51)*(k%2===1?.88:1),width=w*edge;for(let u=-1;u<=1;u++){let x=Math.cos(a)*rad-Math.sin(a)*width*u,z=Math.sin(a)*rad+Math.cos(a)*width*u,y=.013+.024*Math.sin(t*Math.PI)-.010*Math.abs(u);point(x,y,z,col.clone().multiplyScalar(u===0?1.16:.89+.10*t));}if(k<rows){const b=n+k*3;I.push(b,b+3,b+1,b+1,b+3,b+4,b+1,b+4,b+2,b+2,b+4,b+5);}}
 }
 if(flower){const c=new THREE.Color('#f3f0df');for(let j=0;j<4;j++){const a=j*TAU/4,n=P.length/3;for(const [r,x]of [[0,0],[.021,-.017],[.041,0],[.021,.017]])point(Math.cos(a)*r-Math.sin(a)*x,.063+.012*r/.041,Math.sin(a)*r+Math.cos(a)*x,c);I.push(n,n+1,n+2,n,n+2,n+3);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;
}
