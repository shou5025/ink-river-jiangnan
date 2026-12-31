// Independent deterministic tree habits; not synchronized across banks.
const fract=x=>x-Math.floor(x);
export function treeNoise(s,side,salt=0){return fract(Math.sin(s*127.1+side*311.7+salt*74.71)*43758.5453123);}
export function treeHabit(s,side,offset=0){
 const v=treeNoise(s,side,1+offset*.17),a=treeNoise(s,side,2+offset*.17),b=treeNoise(s,side,3+offset*.17);
 const form=Math.floor(treeNoise(s,side,6+offset*.17)*7),age=v<.22?'young':v<.76?'mature':'ancient';
 return {form,age,height:age==='young'?.64+.25*a:age==='mature'?.94+.19*a:1.16+.23*a,
 width:age==='young'?.66+.30*b:age==='mature'?.86+.32*b:1.15+.28*b,
 direction:treeNoise(s,side,4+offset*.17)*Math.PI*2,
 waterReach:age==='young'?.06+.25*b:age==='mature'?.25+1.75*b:.9+2.2*b,
 branchBias:treeNoise(s,side,5+offset*.17)};
}
export function branchSpread(h,a,j,s,side){
 const asymmetry=.72+.45*(.5+.5*Math.cos(a-h.direction));
 return asymmetry*(.66+.62*treeNoise(s,side,11+j));
}

// A wandering opening above the channel, rather than a uniform aisle.
// Planar lane remains clear beneath the high canopies.
export function skyOpening(s,halfWidth){
 const center=halfWidth*(.37*Math.sin(s*.082)+.11*Math.sin(s*.037+1.6));
 const width=halfWidth*(.18+.10*(.5+.5*Math.sin(s*.113+2.2)));
 return {center,width,left:center-width,right:center+width};
}
export function canopyDepth(s,side,halfWidth,habit,branch=0){
 const aperture=skyOpening(s,halfWidth),edge=side<0?aperture.left:aperture.right;
 const distance=Math.max(0,halfWidth-side*edge);
 const fullness=habit.age==='young'?.14:habit.age==='ancient'?.86:.60;
 return Math.min(halfWidth*1.35,distance*fullness*(.74+.26*treeNoise(s,side,branch+201)));
}

// Seven persistent silhouettes: upright conical, broad dome, leaning,
// twin leader, open vase, slender spire, asymmetrical spreading crown.
export const TREE_FORMS=[
 {width:.84,height:1.12,lean:.25,leader:1,branches:7,spread:.83},
 {width:1.23,height:.94,lean:.28,leader:1,branches:9,spread:1.15},
 {width:1.04,height:.97,lean:1.0,leader:1,branches:7,spread:1.04},
 {width:1.08,height:1.02,lean:.57,leader:2,branches:8,spread:1.02},
 {width:1.17,height:.91,lean:.45,leader:3,branches:7,spread:1.16},
 {width:.68,height:1.23,lean:.15,leader:1,branches:10,spread:.69},
 {width:1.36,height:.89,lean:.95,leader:2,branches:6,spread:1.26}
];
