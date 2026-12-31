// A smooth swept curtain response. Use one anchor at the hanging shoot's
// low tip, not a pointwise cylinder or ellipsoid around body/hat/roof.
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
export function curtainPush(along,lateral,worldY,hull,roof,crew){
 if(hull[0]<=0)return 0;
 const y=worldY-hull[2];let front=-100,rear=100,w=0,limit=0;
 if(y<.48){front=hull[0]*.5;rear=-front;w=hull[1]*.50+.045;limit=.48;}
 if(roof[1]>0&&y<roof[3]+.09){front=Math.max(front,roof[0]+roof[1]);rear=Math.min(rear,roof[0]-roof[1]);w=Math.max(w,roof[2]+.085);limit=Math.max(limit,roof[3]);}
 if(crew[1]>0&&y<crew[3]+.07){front=Math.max(front,crew[0]+crew[1]+.10);rear=Math.min(rear,crew[0]-crew[1]-.10);w=Math.max(w,crew[2]+.18);limit=Math.max(limit,crew[3]);}
 if(w<=0||along>front+.035||along<rear-.34||Math.abs(lateral)>w+.05)return 0;
 // Open progressively after contact at its leading edge, and linger
 // briefly only behind its trailing edge.
 const enter=1-smooth(front-.30,front+.035,along),exit=smooth(rear-.34,rear+.04,along),height=1-smooth(limit-.045,limit+.085,y);
 return Math.max(0,w+.06-Math.abs(lateral))*enter*exit*height;
}
export const willowContactGLSL=`
float willowCurtainPush(vec2 q,float worldY,vec4 hull,vec4 roof,vec4 crew){
 if(hull.x<=0.)return 0.;
 float y=worldY-hull.z,front=-100.,rear=100.,w=0.,limit=0.;
 if(y<.48){front=hull.x*.5;rear=-front;w=hull.y*.50+.045;limit=.48;}
 if(roof.y>0.&&y<roof.w+.09){front=max(front,roof.x+roof.y);rear=min(rear,roof.x-roof.y);w=max(w,roof.z+.085);limit=max(limit,roof.w);}
 if(crew.y>0.&&y<crew.w+.07){front=max(front,crew.x+crew.y+.10);rear=min(rear,crew.x-crew.y-.10);w=max(w,crew.z+.18);limit=max(limit,crew.w);}
 if(w<=0.||q.x>front+.035||q.x<rear-.34||abs(q.y)>w+.05)return 0.;
 float enter=1.-smoothstep(front-.30,front+.035,q.x),exit=smoothstep(rear-.34,rear+.04,q.x),height=1.-smoothstep(limit-.045,limit+.085,y);
 return max(0.,w+.06-abs(q.y))*enter*exit*height;
}
`;
