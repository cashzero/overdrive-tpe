// Details for the player mesh. Axes, lamp coordinates and panel offsets are
// shared with the body so all hardware follows the curvature of the car.
const {abs,min,max,sin,cos,PI}=Math;
const mix=(a,b,t)=>a+(b-a)*t,sat=t=>min(1,max(0,t));
const smooth=t=>sat(t)**2*(3-2*sat(t));
const black=[.003,.004,.007,3],plastic=[.018,.021,.026,3],chrome=2,alloy=9,gun=10;
const sides=[-1,1],back=[0,0,-1];
// A wide strip carries the cross-section coordinate of a much narrower
// panel joint. This gives the fragment shader room to filter both edges.
export const joint=(u,v)=>[v,0,0,24];
export const jointOffset=v=>(v-.5)*.036;
export const ruby=(u,v)=>[u,v,0,21];

// Half widths at the floor and the top of the pressed licence-plate pocket.
// The bumper continues behind the deck lid. Its shoulder lines up with the sill.
export function rearPanel(id,cap){
  const bumper=['sienta','gr','mazda3'].includes(id),ev=id==='modelY'||id==='model3';
  const y=id==='modelY'?.784:id==='model3'?.605:bumper?.386:cap-.349;
  const sill=id==='modelY'?.614:id==='model3'?.443:bumper?.547:cap-.506;
  const [a,b]=({altis:[.254,.427],camry:[.249,.389],m3:[.267,.414],c300:[.268,.365],
    modelY:[.293,.423],model3:[.268,.38],focus:[.274,.379],fit:[.253,.358],
    golf:[.266,.359],fit3:[.265,.33]})[id]||[.254,bumper?.306:.36];
  const well=v=>mix(a,b,sat(v));
  const inset=(x,h)=>{
    x=abs(x);
    const t=(h-y+.119)/.237;
    const cavity=smooth(5.4*t)*smooth(6.4*(1-t))*smooth((well(t)-x)/.084);
    const fold=h-sill-.023*(x/.61)**4;
    const centre=smooth((.71-x)/.203);
    const lip=smooth((fold+.017)/.053)*(1-smooth((fold-.046)/.158));
    const step=smooth((fold+.057)/.057)*(1-smooth(fold/.031));
    const crown=smooth((cap-h)/.063)*(1-smooth((cap-h-.053)/.117));
    return (ev?.061:.052)*cavity+centre*(.027*lip+.014*step+.014*crown);
  };
  return {y,sill,well,inset};
}

export function deck({id,patch,face,oval,d},panel){
  const {sill,y,well}=panel;
  const ev=d.ev,wide=id==='modelY',w=wide?.714:d.hx*.65;
  const bumper=y<sill;
  const seam=(x,h)=>face(-1,x,h,.006);
  const strip=(k,width,base,rise,height,o)=>patch(k,48,2,(u,v)=>{
    const a=u*2-1;
    return face(-1,a*width,base+rise*a*a+(v-.5)*height,o);
  },back);
  for(const s of sides){
    // Rounded boot corners lead into the split between the inner and outer lamps.
    const upper=wide?.94:id==='model3'?.781:d.profile[5]-.117;
    const top=wide?.607:id==='model3'?.573:d.hx*.694;
    patch(joint,48,4,(u,v)=>{
      const x=mix(w,top,u)-.061*(1-u)**8;
      return seam(s*(x+jointOffset(v)),mix(sill+.061,upper,u)-.044*(1-u)**9);
    },back);
    patch(joint,48,4,(u,v)=>seam(s*u*(w-.061),sill+.017*u**4+jointOffset(v)),back);
    const x=s*.125;
    const p=face(-1,x,y+.098,.018);
    oval(black,...p,.035,.009,.009);
    oval(alloy,p[0],p[1]-.003,p[2]-.005,.023,.004,.006);
    // Flush parking sensors follow the bumper crown.
    if(!bumper)for(const a of [.268,d.hx*.73]){
      const h=sill-.064+.019*(a/.65)**2;
      for(const [k,r,o] of [[plastic,.013,.006],[0,.01,.008]])
        patch(k,14,1,(u,v)=>face(-1,s*a+r*v*cos(2*PI*u),h+r*v*sin(2*PI*u),o),back);
    }
  }
  strip(black,well(.94)-.039,y+.107,-.005,.014,.012);
  if(!ev)strip(['altis','camry7','altis10','altis11','c300'].includes(id)?chrome:gun,well(1)-.039,y+.116,-.007,.011,.017);
  const [x,h,z]=face(-1,0,y+.103,.022);
  oval(black,x,h,z,.023,.014,.012);
  oval(1,x,h-.002,z-.008,.01,.008,.008);
}

// Edge returns prevent daylight showing between the casing and the lens
// at oblique angles. The vertical cut is the movable part of the lamp.
export function lampEdges(patch,lens,s,split,depth){
  for(const end of sides){
    patch(black,28,2,(u,v)=>lens(u,end>0?1:0,mix(-.006,depth,v)),[0,end,0]);
    patch(black,8,2,(u,v)=>lens(end>0?1:0,u,mix(-.006,depth,v)),[s*end,0,0]);
  }
  if(split>0)patch(black,3,14,(u,v)=>lens(split+.014*u-.023*v,v,depth+.023),[s*.36,0,-1]);
}

// Rolled stainless rim, dark inner wall and recessed bore.
export function exhaust(patch,x,y,z,w=.067,h=.052){
  const profile=[[1,-.075],[1,.004],[.955,.012],[.845,.012],[.819,.008],[.819,-.051],[0,-.051]];
  for(let i=1;i<profile.length;i++){
    const [r,a]=profile[i-1],[q,b]=profile[i];
    patch([0,gun,alloy,chrome,gun,black,black][i],32,1,(u,v)=>{
      const t=u*2*PI,k=mix(r,q,v);
      return [x+w*k*cos(t),y+h*k*sin(t),z-mix(a,b,v)-.009*sin(t)];
    },[i<4?-1:1,0,-1]);
  }
}

export function valance({patch,d,id,face,floor}){
  const base=floor(-d.hz);
  const sport=['m3','gr','focus','golf','mazda3','camry','focus3'].includes(id);
  const mid=d.hx*(sport?.68:.57);
  const edge=t=>base+.056+(sport?.072:.042)*(1-smooth((abs(t)-.73)/.27));
  const skin=(t,v,o)=>face(-1,t*mid,mix(base+.003,edge(t),v),o);
  patch(plastic,52,5,(u,v)=>skin(2*u-1,v,.019+.008*sin(PI*v)),back);
  patch(gun,52,1,(u,v)=>skin(2*u-1,.922+.078*v,.028),back);
  if(sport)for(const x of [-.46,-.2,.2,.46]){
    patch(gun,6,6,(u,v)=>{
      const t=u*2-1;
      return skin(x+.019*t,.028+.789*v,.024+.038*(1-t*t)*(1-v));
    },back);
  }
  for(const s of sides){
    const start=d.hx-.347;
    const socket=(u,v,o)=>face(-1,s*(start+.193*u),base+.136+.038*u+(v-.5)*(.038+.031*u)*(1-.36*(2*u-1)**6),o);
    patch(black,16,4,(u,v)=>socket(u,v,.012),back);
    patch(ruby,16,4,(u,v)=>socket(.043+.911*u,.18+.65*v,.019),back);
  }
}
