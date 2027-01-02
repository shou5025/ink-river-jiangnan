import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2;
const makeRng=seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
// Fine silk strands with open spaces between individual spikelets.
// Atlas left strip is for solid grass blades (with longitudinal veins).
export function makeMiscanthusAtlas(){
 const cv=document.createElement('canvas');cv.width=cv.height=1024;const c=cv.getContext('2d'),r=makeRng(49109),fuzz=makeRng(76403);c.scale(2,2);
 c.fillStyle='#f9faef';c.fillRect(12,0,100,512);
 for(let k=0;k<42;k++){c.strokeStyle=k%3?'rgba(137,151,114,.09)':'rgba(255,255,255,.54)';c.lineWidth=.6+r()*1.9;const x=17+r()*90;c.beginPath();c.moveTo(x,0);c.lineTo(x+3*(r()-.5),512);c.stroke();}
 // White, densely overlapping silk on a long tapering rachis. Paint the
 // optical coverage independently of colour: transparent texels must also
 // carry pale RGB, so texture filtering never turns the fine fibres black.
 const cx=319,body=(t)=>98*Math.pow(Math.sin(Math.PI*t),.69)*(1.06-.36*t);
 for(let j=0;j<210;j++){
  const t=.028+.935*r(),y=474-377*t,wd=body(t),dir=j%2?1:-1,len=wd*(.45+.59*r()),tipX=cx+dir*len,tipY=y-(13+48*r())*(1-t*.25);
  const fog=c.createLinearGradient(cx,y+12,tipX,tipY);fog.addColorStop(0,'rgba(255,255,255,.32)');fog.addColorStop(.52,'rgba(255,255,255,.62)');fog.addColorStop(1,'rgba(255,255,255,0)');
  c.strokeStyle=fog;c.lineWidth=4+9*r();c.lineCap='round';c.beginPath();c.moveTo(cx+dir*r()*6,y+16);c.quadraticCurveTo(cx+dir*len*.52,y-9,tipX,tipY);c.stroke();
  for(let k=0;k<8;k++){
   const f=.18+k*.105,xx=cx+dir*len*f,yy=y+(tipY-y)*f,reach=9+18*r();
   c.strokeStyle='rgba(255,255,255,'+(.42+.38*r())+')';c.lineWidth=.65+1.55*r();c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(xx+dir*reach*.45,yy-6,xx+dir*reach,yy-12-15*r());c.stroke();
   c.fillStyle='rgba(255,255,255,.64)';c.beginPath();c.ellipse(xx+dir*reach*.50,yy-7,1.2+r()*1.9,3+r()*3.4,dir*.66,0,TAU);c.fill();
   for(let h=0;h<5;h++){
    const x0=xx+dir*reach*(.45+.30*fuzz()),y0=yy-6-fuzz()*3,length=12+25*fuzz(),dx=dir*length*(.30+.65*fuzz()),dy=-length*(.48+.74*fuzz());
    const grad=c.createLinearGradient(x0,y0,x0+dx,y0+dy);grad.addColorStop(0,'rgba(255,255,255,.78)');grad.addColorStop(.58,'rgba(255,255,255,.52)');grad.addColorStop(1,'rgba(255,255,255,0)');c.strokeStyle=grad;c.lineWidth=.42+.82*fuzz();c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x0+dx*.43+dir*fuzz()*2,y0+dy*.34,x0+dx,y0+dy);c.stroke();
   }
  }
 }
 c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=2.3;c.beginPath();c.moveTo(cx,497);c.quadraticCurveTo(cx+5,280,cx,20);c.stroke();
 // DataTexture stores non-premultiplied RGB in even fully transparent pixels.
 // The subtle ivory hue is baked over the full plume region, including mips.
 const pixels=c.getImageData(0,0,1024,1024).data;
 for(let y=0;y<1024;y++)for(let x=256;x<1024;x++){const i=(y*1024+x)*4,d=pixels[i+3]/255;const grain=.5+.5*Math.sin(x*.071+y*.12)*Math.cos(y*.043-x*.054);pixels[i]=248+5*grain;pixels[i+1]=246+7*grain;pixels[i+2]=240+11*grain;pixels[i+3]=Math.round(255*Math.pow(d,.76));}
 const data=new Uint8Array(pixels.length);for(let row=0;row<1024;row++)data.set(pixels.subarray(row*4096,(row+1)*4096),(1023-row)*4096);
 const tex=new THREE.DataTexture(data,1024,1024,THREE.RGBAFormat);tex.flipY=false;tex.colorSpace=THREE.SRGBColorSpace;tex.generateMipmaps=true;tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.anisotropy=8;tex.needsUpdate=true;return tex;
}
export function makeMiscanthus(coarse=false,far=false,ultra=false){
 const P=[],C=[],I=[],UV=[],spike=[],r=makeRng(188729),rg=(a,b)=>a+(b-a)*r();
 function vertex(p,col,u,v,k=0){P.push(...p.toArray());C.push(col.r,col.g,col.b);UV.push(u,v);spike.push(k);}
 function ribbon(a,b,widthA,widthB,col,colB=col){const axis=b.clone().sub(a),ort=V(-axis.z,0,axis.x).normalize();if(ort.lengthSq()<.000001)ort.set(1,0,0);const n=P.length/3;
  for(const [pt,w,v] of [[a,widthA,0],[b,widthB,1]])for(const sign of [-1,1])vertex(pt.clone().addScaledVector(ort,sign*w*.5),v===0?col:colB,sign<0?.05:.20,v);I.push(n,n+2,n+1,n+1,n+2,n+3);}
 let tuftLeaves=0,plumes=0;
 for(let i=0;i<(ultra?2:far?3:coarse?10:22);i++){const a=rg(0,TAU),h=rg(.58,1.35),bend=rg(.32,.86),root=V(rg(-.15,.15),0,rg(-.15,.15)),col=new THREE.Color(['#adbf81','#bdcb91','#a8bb77','#9eb376','#c7d19d'][i%5]);let prev=root;
  const N=ultra?1:far?2:coarse?5:8,tipColor=new THREE.Color(['#c9cc9b','#d9cda4','#c3ce91','#ded4af','#c7c49c'][i%5]);for(let j=1;j<=N;j++){const t=j/N,v=root.clone().add(V(Math.cos(a)*bend*t*t,h*(t-.42*t*t*t),Math.sin(a)*bend*t*t));ribbon(prev,v,.037*(1-(j-1)/N*.88),.037*(1-t*.94),col.clone().lerp(tipColor,Math.pow((j-1)/N,1.1)*.77),col.clone().lerp(tipColor,Math.pow(t,1.1)*.77));prev=v;}tuftLeaves++;
 }
 for(let i=0;i<(far?3:coarse?5:8);i++){const a=rg(0,TAU),h=rg(1.16,1.90),bend=rg(.14,.52),root=V(rg(-.20,.20),0,rg(-.20,.20)),rootColor=new THREE.Color(['#b4c18b','#bfd09a','#c2ca98','#a9be80'][i%4]),topColor=new THREE.Color(['#d0cb9e','#ded6ad','#c9cd9d','#d6d0a8'][i%4]);
  const stemColor=t=>rootColor.clone().lerp(topColor,.18+.82*Math.pow(t,.95));
  const stem=t=>root.clone().add(V(Math.cos(a)*bend*t*t,h*t,Math.sin(a)*bend*t*t));const N=far?1:coarse?5:8;for(let j=0;j<N;j++)ribbon(stem(j/N),stem((j+1)/N),.010*(1-j/N*.27),.008,stemColor(j/N),stemColor((j+1)/N));
  const base=stem(.82),L=rg(.54,.79),lean=rg(.23,.46),headColor=new THREE.Color(['#fffefa','#f6f6f0','#efefe8','#fffdf5'][i%4]),spread=rg(.25,.35)*(far?1.40:1);
  const axis=t=>base.clone().add(V(Math.cos(a)*lean*t*t,L*(t-.18*t*t),Math.sin(a)*lean*t*t));
  // Multiple curved, intersecting surfaces make a volumetric conical
  // panicle; each has actual fine alpha-masked hairs and spikelet texture.
  const nplanes=ultra?1:far?2:coarse?3:4,rows=ultra?1:far?2:5;
  for(let k=0;k<nplanes;k++){const phi=a+k*Math.PI/nplanes,dir=V(Math.cos(phi),0,Math.sin(phi)),n=P.length/3;
   for(let j=0;j<=rows;j++){const t=j/rows,p=axis(t),w=spread*.52;
    for(const sign of [-1,1])vertex(p.clone().addScaledVector(dir,sign*w).add(V(0,0,0)),headColor,sign<0?.257:.994,t*.98+.01,1);
    if(j<rows){const v=n+j*2;I.push(v,v+2,v+1,v+1,v+2,v+3);}
   }
  }
  // The rachis and a few thin three-dimensional branches are still real wood.
  if(!far)for(let j=0;j<4;j++)ribbon(axis(j/4),axis((j+1)/4),.006,.003,stemColor(.78+j*.055),topColor);
  if(!far)for(let j=0;j<(coarse?4:7);j++){const t=.11+j*.105,phi=j*2.39996+rg(-.25,.25),p=axis(t),w=spread*.29*Math.sin(t*Math.PI);ribbon(p,p.clone().add(V(Math.cos(phi)*w,.05,Math.sin(phi)*w)),.003,.0017,stemColor(.86),topColor);}
  plumes++;
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setAttribute('plume',new THREE.Float32BufferAttribute(spike,1));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();return {g,tuftLeaves,plumes};
}
// Seamless distant hill carpet: many overlapping weathered blades and
// small silvery seed clusters viewed at landscape scale.
export function makeMarshGroundTexture(){
 const cv=document.createElement('canvas');cv.width=cv.height=512;const c=cv.getContext('2d'),r=makeRng(60771),im=c.createImageData(512,512);
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  const u=x*TAU/512,v=y*TAU/512,f=.5+.22*Math.sin(u*2+v)+.13*Math.cos(u-v*3)+.08*Math.sin(u*7+v*11),g=.94+.12*r(),i=(y*512+x)*4;
  // pale green / dry gold meadow, with a silver-white plume canopy
  im.data[i]=(184+55*f)*g;im.data[i+1]=(189+51*f)*g;im.data[i+2]=(147+76*f)*g;im.data[i+3]=255;
 }c.putImageData(im,0,0);
 const repeat=(x,y,f)=>{for(const dx of [-512,0,512])for(const dy of [-512,0,512])if(x+dx>-48&&x+dx<560&&y+dy>-48&&y+dy<560)f(x+dx,y+dy);};
 // Field-scale sweep: curved fine blades with green bases and straw tips.
 for(let i=0;i<4200;i++){
  const x=r()*512,y=r()*512,u=x*TAU/512,v=y*TAU/512,direction=-.61+.48*Math.sin(u*2+v)+.22*Math.cos(v*4-u),len=5+r()*15,dx=Math.cos(direction)*len,dy=Math.sin(direction)*len,L=.5+r()*1.2,color=r()<.38?'rgba(113,139,82,.36)':r()<.48?'rgba(184,187,134,.54)':'rgba(230,223,180,.57)';
  repeat(x,y,(X,Y)=>{c.strokeStyle=color;c.lineWidth=L;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+dx*.42,Y+dy*.18-2,X+dx,Y+dy);c.stroke();});
 }
 // Long ivory panicles arranged in natural clumps and irregular windrows.
 // Not dots: each has a taper, central rachis and a feathered shoulder.
 for(let i=0;i<3150;i++){
  const x=r()*512,y=r()*512,u=x*TAU/512,v=y*TAU/512,field=.5+.30*Math.sin(u*3+v*2)+.18*Math.cos(u*6-v*5);
  if(r()>.58+.39*field)continue;
  const len=5+r()*11,ang=-.60+.40*Math.sin(u*2+v)+.18*Math.cos(v*4-u)+(r()-.5)*.42,dx=Math.cos(ang)*len,dy=Math.sin(ang)*len,w=1.2+r()*1.45,
   shade=['#e3dfcf','#f2eee0','#faf7ec','#e8e7d8'][Math.floor(r()*4)];
  repeat(x,y,(X,Y)=>{
   c.strokeStyle='rgba(155,155,113,.25)';c.lineWidth=w+1;c.lineCap='round';c.beginPath();c.moveTo(X,Y+.7);c.quadraticCurveTo(X+dx*.5,Y+dy*.45+.7,X+dx,Y+dy+.7);c.stroke();
   c.strokeStyle=shade;c.lineWidth=w;c.beginPath();c.moveTo(X+dx*.10,Y+dy*.10);c.quadraticCurveTo(X+dx*.55,Y+dy*.38-1,X+dx,Y+dy);c.stroke();
   c.strokeStyle='rgba(255,252,239,.72)';c.lineWidth=.60;c.beginPath();c.moveTo(X+dx*.3,Y+dy*.23);c.quadraticCurveTo(X+dx*.72,Y+dy*.49-1.6,X+dx,Y+dy);c.stroke();
  });
 }
 // Broader overlapping panicle crowns and shaded hollows survive mip
 // filtering at scenic distance. Each tuft has an ivory crest, straw
 // side and muted green at the base (never an emissive white blob).
 for(let i=0;i<365;i++){
  const x=r()*512,y=r()*512,u=x*TAU/512,v=y*TAU/512,angle=-.64+.48*Math.sin(u*2+v)+.22*Math.cos(v*3-u),length=14+17*r(),width=5+7*r(),light=.5+.5*Math.sin(u*3+v*2+.6*Math.sin(v*4));
  repeat(x,y,(X,Y)=>{
   c.save();c.translate(X,Y);c.rotate(angle);
   c.fillStyle='rgba(128,146,91,.44)';c.beginPath();c.ellipse(-length*.12,width*.38,length*.58,width*.74,.15,0,TAU);c.fill();
   const sm=['#e6e2ca','#f1eee0','#f8f5e9','#d8d7bd'][Math.floor(light*3.999)];
   for(let k=0;k<13;k++){const f=k/12,yy=(f-.5)*width*1.25,len=length*(.55+.45*Math.sin(Math.PI*f));c.strokeStyle=k%3===0?'#c8c9ad':sm;c.lineWidth=1.2+1.2*(1-Math.abs(f-.5)*2);c.beginPath();c.moveTo(-len*.45,yy+width*.15);c.quadraticCurveTo(0,yy-width*.27,len*.55,yy*.36-width*.12);c.stroke();}
   c.restore();
  });
 }
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=4;return tex;
}
// Separate sandbar silt, not the shared dark grass terrain map. Pale
// mineral grains and subtle reed debris, fully seamless in both axes.
export function makeShoalSiltTexture(size=256){
 const data=new Uint8Array(size*size*4),r=makeRng(712529);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size*TAU,v=y/size*TAU;
  const dune=.5+.19*Math.sin(2*u+v)+.14*Math.cos(3*v-u)+.10*Math.sin(7*u-5*v);
  const grain=(r()-.5)*13,vein=.5+.5*Math.sin(15*u+10*v+.6*Math.sin(v*3));
  const i=(y*size+x)*4;
  data[i]=Math.max(0,Math.min(255,241+12*dune+grain));
  data[i+1]=Math.max(0,Math.min(255,236+13*dune+grain-2*vein));
  data[i+2]=Math.max(0,Math.min(255,210+23*dune+grain-3*vein));data[i+3]=255;
 }
 const tex=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
 tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
 tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
}
