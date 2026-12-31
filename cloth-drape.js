import * as THREE from 'three';
// Garment drape in rest space. Width changes and fine folds follow the
// original model and existing rig, leaving head, shoes and hands untouched.
const cache=new WeakMap();
const smooth=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)};
const gauss=(x,c,w)=>Math.exp(-Math.pow((x-c)/w,2));
export function clothDrape(source,gender='man',seated=false){
 let variants=cache.get(source);if(!variants){variants=new Map();cache.set(source,variants);}
 const key=gender+':'+seated;if(variants.has(key))return variants.get(key);
 const g=source.clone();g.computeBoundingBox();
 const pos=g.attributes.position,norm=g.attributes.normal,idx=g.attributes.skinIndex,weights=g.attributes.skinWeight;
 if(!pos||!norm){variants.set(key,g);return g;}
 const bottom=g.boundingBox.min.y,height=g.boundingBox.max.y-bottom,target=seated?1.375:1.75,unit=target/Math.max(.001,height);
 const mask=new Float32Array(pos.count),foldAO=new Float32Array(pos.count),foldHeight=new Float32Array(pos.count),bodyPos=new Float32Array(pos.count*3);
 let moved=0,maxMove=0;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i)*unit,y=(pos.getY(i)-bottom)*unit,z=pos.getZ(i)*unit,nx=norm.getX(i),ny=norm.getY(i),nz=norm.getZ(i),ax=Math.abs(x),theta=Math.atan2(z,x);
  bodyPos.set([x,y,z],i*3);
  const neckline=seated?1.04:1.44;
  let cloth=(1-smooth(neckline,neckline+.085,y))*smooth(.065,.15,y);
  if(idx&&weights){
   let skin=0;for(let a=0;a<4;a++){const axis=['getX','getY','getZ','getW'][a],joint=idx[axis](i);if(joint===3||joint===4||joint===8||joint===12)skin+=weights[axis](i);}
   cloth*=1-smooth(.12,.76,skin);
  }else{
   // In non-rigged seated scans keep the exposed hands and face completely intact.
   if(seated)cloth*=1-.86*smooth(.17,.29,ax)*smooth(.54,.74,y)*(1-smooth(.92,1.08,y));
   else cloth*=1-.90*smooth(.27,.40,ax)*smooth(.75,.92,y)*(1-smooth(1.19,1.4,y));
  }
  mask[i]=cloth;
  // Fold field is intentionally irregular: gravity folds fall mostly vertically,
  // compressed seams fold across the waist / knees; not uniform ridges.
  const waist=seated?.70:1.015,torsoTop=seated?1.035:1.39,torsoBottom=seated?.54:.76;
  const torso=smooth(torsoBottom,torsoBottom+.11,y)*(1-smooth(torsoTop-.08,torsoTop,y))*(1-smooth(.23,.34,ax));
  const belt=gauss(y,waist,.050)*torso;
  const looseTorso=torso*(1-.86*belt);
  const vertical=Math.sin(theta*7.0+y*4.0+.36*Math.sin(theta*3.0+y*11))*0.64+Math.sin(theta*13.0-y*2.7+.4*Math.sin(y*13))*0.36;
  const waistGather=gauss(y,waist-.055,.115)*torso;
  const wrinkle=Math.sin((y-waist)*75+Math.sin(theta*4.3)*1.45+theta*.55)*.6+Math.sin((y-waist)*126+theta*1.7)*.4;
  const sleeve=smooth(.14,.26,ax)*smooth(.68,.89,y)*(1-smooth(1.37,1.46,y));
  const creaseSleeve=Math.sin(y*68+ax*55+z*17)*.62+Math.sin(y*123-ax*26+z*21)*.38;
  let relief=looseTorso*vertical*.0065+waistGather*wrinkle*.0055+sleeve*creaseSleeve*.0050;
  let drape=looseTorso*.010-belt*.007+sleeve*.006;
  if(gender==='woman'){
   const skirt=smooth(.08,.20,y)*(1-smooth(waist-.18,waist-.025,y));
   const drop=1-smooth(.14,waist,y);
   const pleat=Math.sin(theta*9+y*.65+.3*Math.sin(theta*4.))+ .33*Math.sin(theta*17-y*2.2);
   relief+=skirt*pleat*(.006+.006*drop);drape+=skirt*drop*.024;
  }else{
   const pants=smooth(.11,.22,y)*(1-smooth(.69,.86,y));
   const legX=x-Math.sign(x||1)*.115,legA=Math.atan2(z+.015,legX),knee=gauss(y,.49,.105);
   relief+=pants*(Math.sin(legA*5+y*.8)*.0045+knee*Math.sin(y*88+legA*1.8)*.0045);
   drape+=pants*.0045;
  }
  if(seated){relief*=.52;drape*=.42;}
  const amount=cloth*Math.max(-.013,Math.min(.024,relief+drape));
  const dist=amount/unit;
  if(Math.abs(amount)>.0003)moved++;maxMove=Math.max(maxMove,Math.abs(amount));
  pos.setXYZ(i,pos.getX(i)+nx*dist,pos.getY(i)+ny*dist*.35,pos.getZ(i)+nz*dist);
  foldHeight[i]=relief*cloth;
  const valley=Math.max(0,-relief)/.011;
  foldAO[i]=Math.max(.69,1-cloth*(Math.min(.23,valley*.19)+.10*belt+.045*waistGather));
 }
 pos.needsUpdate=true;
 // Preserve scan normals across duplicated UV seams, lightly blend generated
 // normals for the added macrogeometry rather than hard-splitting the skin.
 const original=norm.array.slice();g.computeVertexNormals();const na=g.attributes.normal;
 for(let i=0;i<na.count;i++){
  const k=i*3,m=.42*mask[i];let x=original[k]*(1-m)+na.getX(i)*m,y=original[k+1]*(1-m)+na.getY(i)*m,z=original[k+2]*(1-m)+na.getZ(i)*m,l=Math.hypot(x,y,z)||1;na.setXYZ(i,x/l,y/l,z/l);
 }
 na.needsUpdate=true;
 g.setAttribute('garmentMask',new THREE.BufferAttribute(mask,1));
 g.setAttribute('garmentAO',new THREE.BufferAttribute(foldAO,1));
 g.setAttribute('garmentFold',new THREE.BufferAttribute(foldHeight,1));
 g.setAttribute('garmentPos',new THREE.BufferAttribute(bodyPos,3));
 g.computeBoundingBox();g.computeBoundingSphere();g.userData.clothDrape={moved,maxMove,gender,seated};
 variants.set(key,g);return g;
}
