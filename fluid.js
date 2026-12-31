import * as THREE from 'three';
// A compact, moving shallow-water solver; displacement, velocity and foam are evolving state.
// Units are metres and seconds. The local reservoir follows the boat without losing previous waves.
export class RiverFluid {
 constructor(center,half){
  this.center=center;this.half=half;this.w=168;this.h=224;this.dx=.22;this.n=this.w*this.h;
  this.H=new Float32Array(this.n);this.V=new Float32Array(this.n);this.next=new Float32Array(this.n);
  this.shiftH=new Float32Array(this.n);this.shiftV=new Float32Array(this.n);this.shiftFoam=new Float32Array(this.n);
  this.foam=new Float32Array(this.n);this.nextFoam=new Float32Array(this.n);this.mask=new Uint8Array(this.n);this.landMask=new Uint8Array(this.n);this.previousMask=new Uint8Array(this.n);this.hullBlocked=0;
  this.bytes=new Uint8Array(this.n*4);this.origin=new THREE.Vector2();this.size=new THREE.Vector2(this.w*this.dx,this.h*this.dx);
  this.texture=new THREE.DataTexture(this.bytes,this.w,this.h,THREE.RGBAFormat,THREE.UnsignedByteType);
  this.texture.minFilter=this.texture.magFilter=THREE.LinearFilter;this.texture.wrapS=this.texture.wrapT=THREE.ClampToEdgeWrapping;
  this.texture.generateMipmaps=false;this.texture.unpackAlignment=1;this.acc=0;this.uploadAcc=0;this.ready=false;this.steps=0;
  this.move(0,0,true);
 }
 move(s,x,force=false){
  const step=1.32,d=this.dx,ox=Math.round((x-this.size.x*.50)/step)*step,oz=Math.round((-s-this.size.y*.69)/step)*step;
  if(this.ready&&!force&&Math.abs(ox-this.origin.x)<1.3&&Math.abs(oz-this.origin.y)<1.3)return false;
  const ix=Math.round((ox-this.origin.x)/d),iz=Math.round((oz-this.origin.y)/d);
  // Reuse scratch storage and copy contiguous rows. Previously each
  // reservoir recenter allocated three full arrays and copied cell by cell.
  function shift(src,dst,w,h){dst.fill(0);const from=Math.max(0,ix),to=Math.max(0,-ix),count=w-Math.abs(ix);if(count<=0)return;for(let z=0;z<h;z++){const oldZ=z+iz;if(oldZ<0||oldZ>=h)continue;const start=oldZ*w+from;dst.set(src.subarray(start,start+count),z*w+to);}}
  if(this.ready&&!force&&Math.abs(ix)<this.w&&Math.abs(iz)<this.h){
   shift(this.H,this.shiftH,this.w,this.h);[this.H,this.shiftH]=[this.shiftH,this.H];
   shift(this.V,this.shiftV,this.w,this.h);[this.V,this.shiftV]=[this.shiftV,this.V];
   shift(this.foam,this.shiftFoam,this.w,this.h);[this.foam,this.shiftFoam]=[this.shiftFoam,this.foam];
  }
  else{this.H.fill(0);this.V.fill(0);this.foam.fill(0)}
  this.origin.set(ox,oz);this.ready=true;
  for(let j=0;j<this.h;j++){const s0=-(oz+(j+.5)*d),mid=this.center(s0),hw=this.half(s0);for(let i=0;i<this.w;i++){const x0=ox+(i+.5)*d,k=j*this.w+i;const edge=Math.min(i,this.w-1-i,j,this.h-1-j);this.mask[k]=this.landMask[k]=Math.abs(x0-mid)<hw-.03&&edge>1?1:0;if(!this.mask[k])this.H[k]=this.V[k]=this.foam[k]=0}}
  this.pack();return true;
 }
 reset(s=0,x=0){this.ready=false;this.acc=0;this.uploadAcc=0;this.steps=0;this.move(s,x,true)}
 // Reflective moving hull boundaries. The old mask represented only the shore;
 // this mask also tracks the actual wetted footprint of every nearby vessel.
 updateHullMask(hulls){
  this.previousMask.set(this.mask);this.mask.set(this.landMask);
  const {w,h,dx,origin,mask,H,V,foam,previousMask}=this;
  let blocked=0;
  for(const b of hulls){const rr0=b.length*.52+dx,ci=(b.x-origin.x)/dx-.5,cj=(b.z-origin.y)/dx-.5,rad=Math.ceil(rr0/dx);
   for(let j=Math.max(1,Math.floor(cj)-rad);j<=Math.min(h-2,Math.ceil(cj)+rad);j++)for(let i=Math.max(1,Math.floor(ci)-rad);i<=Math.min(w-2,Math.ceil(ci)+rad);i++){
    const k=j*w+i;if(!mask[k])continue;const x=origin.x+(i+.5)*dx-b.x,z=origin.y+(j+.5)*dx-b.z;
    const along=x*b.dx+z*b.dz,cross=-x*b.dz+z*b.dx;
    if((along/(b.length*.43))**2+(cross/(b.width*.40))**2<1){mask[k]=0;blocked++;}
   }
  }
  this.hullBlocked=blocked;
  // A moving hull releases cells smoothly: initialize from the adjacent wet surface.
  for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const k=j*w+i;
   if(mask[k]&&!previousMask[k]){let a=0,v=0,n=0;for(const q of [k-1,k+1,k-w,k+w])if(mask[q]&&previousMask[q]){a+=H[q];v+=V[q];n++}H[k]=n?a/n:0;V[k]=n?v/n*.68:0;foam[k]=0;}
   else if(!mask[k]&&previousMask[k]){H[k]=V[k]=foam[k]=0;}
  }
 }
 impulse(x,z,force,radius,foam=0){
  const d=this.dx,fx=(x-this.origin.x)/d-.5,fz=(z-this.origin.y)/d-.5,n=Math.ceil(radius*2/d);
  if(fx<-n||fz<-n||fx>this.w+n||fz>this.h+n)return;
  for(let j=Math.max(1,Math.floor(fz)-n);j<=Math.min(this.h-2,Math.ceil(fz)+n);j++)for(let i=Math.max(1,Math.floor(fx)-n);i<=Math.min(this.w-2,Math.ceil(fx)+n);i++){
   const k=j*this.w+i;if(!this.mask[k])continue;const r2=((i-fx)**2+(j-fz)**2)*d*d/(radius*radius);if(r2>4)continue;
   const g=Math.exp(-r2*1.7);this.V[k]=Math.max(-.9,Math.min(.9,this.V[k]+force*g));this.foam[k]=Math.min(1,this.foam[k]+foam*g)
  }
 }
 hull(x,z,dx,dz,velocity,length,width,dt){
  const speed=Math.abs(velocity);if(speed<.13)return;const force=Math.min(1,speed/1.8),px=-dz,pz=dx;
  const bx=x+dx*length*.40,bz=z+dz*length*.40,sx=x-dx*length*.51,sz=z-dz*length*.51;
  for(let side of [-1,1]){
    this.impulse(bx+px*side*width*.46,bz+pz*side*width*.46,force*dt*1.45,.28+width*.10,force*dt*.34);
    // Water leaving both quarters flows back toward the displaced hull volume.
    this.impulse(sx+px*side*width*.52,sz+pz*side*width*.52,-force*dt*1.42,.30+width*.12,force*dt*.24);
    this.impulse(sx-dx*.36+px*side*width*.74,sz-dz*.36+pz*side*width*.74,force*dt*1.18,.31+width*.11,force*dt*.22);
  }
  this.impulse(sx-dx*.28,sz-dz*.28,force*dt*.90,.34,force*dt*.23);this.impulse(sx-dx*.85,sz-dz*.85,-force*dt*.46,.36,force*dt*.06);this.impulse(bx+dx*.26,bz+dz*.26,force*dt*.72,.25,force*dt*.10);
 }
 step(dt){
  const {w,h,dx,H,V,next,mask,foam,nextFoam}=this,lambda=1.42*1.42/(dx*dx);
  for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
    const k=j*w+i;if(!mask[k]){next[k]=V[k]=nextFoam[k]=0;continue}
    const a=H[k],l=mask[k-1]?H[k-1]:a,r=mask[k+1]?H[k+1]:a,b=mask[k-w]?H[k-w]:a,f=mask[k+w]?H[k+w]:a;
    const xg=(r-l)/(2*dx),zg=(f-b)/(2*dx),lap=(l+r+b+f-4*a);
    const edge=Math.min(i,w-1-i,j,h-1-j),damp=edge<9?.945+.005*edge:.988;
    let v=(V[k]+lambda*lap*dt)*damp;v=Math.max(-1.1,Math.min(1.1,v));V[k]=v;
    next[k]=Math.max(-.22,Math.min(.22,a+v*dt));
    const spread=(foam[k-1]+foam[k+1]+foam[k-w]+foam[k+w])*.25;
    const turbulence=Math.max(0,Math.sqrt(xg*xg+zg*zg)-.27)*.028;
    nextFoam[k]=Math.min(1,Math.max(0,(foam[k]*.88+spread*.12)*.984+turbulence))
  }
  this.H=next;this.next=H;this.foam=nextFoam;this.nextFoam=foam;this.steps++;
 }
 advance(dt,s,x,hulls){
  const moved=this.move(s,x);this.acc=Math.min(this.acc+dt,.10);const step=1/45;
  if(moved||this.acc>=step)this.updateHullMask(hulls);
  while(this.acc>=step){for(const b of hulls)this.hull(b.x,b.z,b.dx,b.dz,b.speed,b.length,b.width,step);this.step(step);this.acc-=step;}
  this.uploadAcc+=dt;if(this.uploadAcc>=1/30){this.pack();this.uploadAcc=0}
 }
 pack(){
  const {w,h,H,foam,bytes,mask,dx}=this,enc=(v,range)=>Math.round(Math.max(0,Math.min(1,.5+v/(2*range)))*255);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=j*w+i,q=k*4;if(mask[k]&&i>0&&i<w-1&&j>0&&j<h-1){bytes[q]=enc(H[k],.24);bytes[q+1]=enc((H[k+1]-H[k-1])/(2*dx),1.0);bytes[q+2]=enc((H[k+w]-H[k-w])/(2*dx),1.0);bytes[q+3]=Math.round(Math.min(1,foam[k])*255)}else{bytes[q]=bytes[q+1]=bytes[q+2]=128;bytes[q+3]=0}}
  this.texture.needsUpdate=true;
 }
 stats(){let max=0,energy=0,foam=0;for(let i=0;i<this.n;i++){let v=Math.abs(this.H[i]);max=Math.max(max,v);energy+=v*v;foam+=this.foam[i]}return {max,energy,foam,steps:this.steps,reflectiveHullCells:this.hullBlocked,reflectiveBanks:true}}
}
