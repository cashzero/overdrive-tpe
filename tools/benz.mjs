import {joint,jointOffset} from './rear.mjs';
// X254 and W206. Metres in the local frame of the nose.
import {optic,indicator,smoked} from './optics.mjs';
const {PI,sin,cos,abs,sign}=Math, mix=(a,b,t)=>a+(b-a)*t;
const power=(a,p)=>sign(a)*abs(a)**p;
const black=[.003,.004,.006,3];
const chrome=2,alloy=9,gun=10,front=[0,0,1],sides=[-1,1];

// Turned rim, dark convex radome, three diamond-section spokes. The centre
// ridge of each spoke dies into the inner edge of the rim.
function star(patch,point,dir,n,detail){
  const disc=(k,a,b,h,z)=>patch(k,n,1,(u,v)=>{
    const r=mix(a,b,v),t=2*PI*u;
    return point(r*sin(t),r*cos(t),mix(h,z,v));
  },dir);
  disc(black,1.06,.995,-.155,.025);
  disc(alloy,1,.975,.016,.059);
  disc(chrome,.975,.924,.059,.061);
  disc(gun,.924,.89,.061,.018);
  disc(1,.899,0,.018,.069);
  for(let j=0;j<3;j++){
    const a=j*PI*2/3;
    for(const s of sides){
      // The three pairs of facets share their inner vertices at 120 degrees.
      const blade=(t,v,h)=>{
        const w=mix(.177,.014,t)*v*s,r=mix(.102*v,.953,t);
        return point(cos(a)*w+sin(a)*r,cos(a)*r-sin(a)*w,h);
      };
      patch(s>0?alloy:chrome,detail?6:1,1,(u,v)=>
        blade(u,v,mix(.176-.10*v,.072,u)),dir);
      if(detail)patch(gun,4,1,(u,v)=>blade(u,1,mix(.076-.004*u,.02,v)),dir);
    }
  }
}

export function benzNose({id,d,hi,far,patch,face,crown,body,oval,belt,width,plate}){
  const glc=id==='glc',Z=d.hz,Y=glc?.694:.574,R=glc?.116:.106;
  const W=glc?.583:.559,H=glc?.16:.139;
  const mat=hi?27:alloy;
  const steps=n=>hi?n:far?Math.max(1,Math.ceil(n/6)):Math.ceil(n/2);
  const panel=(x,y,o)=>face(1,x,y,o);
  // A continuous, swept perimeter. The upper shoulders lean into the lamps
  // and the lower edge drops towards the centre of the car.
  const rim=(u,r,o)=>{
    const t=u*2*PI,b=power(sin(t),glc?.481:.58),a=power(cos(t),glc?.432:.505);
    const x=W*r*a*(1-(glc?.082:.108)*b-.028*b*b);
    const y=Y+H*r*b+.022*a*a*r-.018*r*a*a*b;
    return panel(x,y,o);
  };
  const n=hi?96:far?20:40;
  patch(hi?28:black,n,hi?12:far?2:4,(u,v)=>rim(u,.973*v,.01),front);
  const surround=(k,a,b,h,z)=>patch(k,n,1,(u,v)=>rim(u,mix(a,b,v),mix(h,z,v)),front);
  surround(black,1.063,1.036,.003,.023);
  surround(glc?gun:mat,1.036,1.012,.023,.032);
  surround(glc?1:chrome,1.012,.969,.032,.032);
  surround(gun,.969,.95,.032,.011);
  if(hi){
    // Staggered miniature three-point studs over the diamond mesh.
    for(let j=-6;j<=6;j++)for(let i=-14;i<=14;i++){
      const x=(i+(j&1)*.5)*.038,y=j*.023;
      if((abs(x)/(W*.935))**4+(abs(y)/(H*.89))**4>1||Math.hypot(x,y)<R*1.11||abs(y)<.028)continue;
      patch(mat,6,1,(u,v)=>{
        const a=u*2*PI,r=(Math.round(6*u)%2?.0026:.009)*v;
        return panel(x+r*sin(a),Y+y+r*cos(a),.018-.005*v);
      },front);
    }
  }
  for(const s of sides){
    const blade=(u,v,o)=>{
      const x=mix(R*.65,W*.942,u);
      const h=.017+.037*(1-u)**12+.005*(1-u);
      return panel(s*x,Y+.009*u+h*(2*v-1),o+.006*sin(PI*v));
    };
    patch(mat,steps(24),steps(6),(u,v)=>blade(u,v,.032),front);
    patch(chrome,steps(24),steps(1),(u,v)=>blade(u,.74+.141*v,.034),front);
    if(!far)for(const a of [.228,.584]){
      patch(black,12,3,(u,v)=>blade(a+.326*u,.273+.469*v,.035),front);
    }
  }
  const z=panel(0,Y,.043)[2];
  star(patch,(x,y,h)=>[x*R,Y+y*R,z+h*R],front,hi?72:far?12:24,hi);
  if(hi){
    const camera=panel(0,Y-R-.021,.027);
    oval(gun,...camera,.021,.016,.011);
    oval(1,0,camera[1],camera[2]+.008,.011,.01,.006);
    star(patch,(x,y,h)=>crown(Z-.106-.036*y,x*.043,.006+h*.035),[0,1,0],40,false);
    for(const s of sides)patch(joint,50,4,(u,v)=>{
      const z=mix(Z-.02,d.profile[0]+.06,u);
      return crown(z,s*(.631+.152*u+jointOffset(v)/.84),.004);
    },[0,1,0]);
  }
  // Swept black lamp carrier, two internal lenses and a tapering light guide.
  for(const s of sides){
    const dir=[s*.45,0,1],bottom=glc?.681:.617;
    const eye=(u,v,o)=>{
      const x0=glc?.588:.586,top=glc?.832:.711;
      const y=glc?mix(bottom-.034*sin(PI*u)+.047*u,top+.065*u,v)
        :mix(bottom-.027*sin(PI*u)+.012*u,top+.067*u-.037*(1-u)**3,v);
      const x=mix(x0-(glc?.064:.047)*v,width(Z,y)-.013+.011*v,u)+.022*(2*v-1)**4*(1-2*u);
      return panel(s*x,y,o+.01*sin(PI*u)*sin(PI*v));
    };
    patch(black,steps(26),steps(8),(u,v)=>eye(u,v,.014),dir);
    patch(hi?smoked:gun,steps(26),steps(6),(u,v)=>eye(.021+.958*u,.056+.881*v,.019),dir);
    if(hi){
      optic(patch,eye,dir,.56,.438,.154,.228,.032);
      optic(patch,eye,dir,.238,.47,.113,.178,.032,'matrix');
      patch(indicator,9,2,(u,v)=>eye(.788+.136*u,.324+.205*v,.032),dir);
    }else patch(4,10,2,(u,v)=>eye(.19+.52*u,.284+.278*v,.026),dir);
    patch(18,steps(24),steps(2),(u,v)=>eye(.021+.932*u,.741+.062*sin(PI*u)+.087*v,.031),dir);
    if(!glc)patch(18,steps(12),1,(u,v)=>eye(.033+.039*v,.217+.567*u,.031),dir);
    const wrap=(u,v,o)=>{
      const p=eye(.994,v,.014+o),z=Z-(glc?.266:.221)*u;
      const q=body(s,z,mix(p[1],belt(z)-.087+.011*v,u),.009+o);
      p[0]+=s*o;
      const t=Math.min(1,u*3.7);
      return q.map((a,i)=>mix(p[i],a,t*(2-t)));
    };
    const flank=[s,0,.28];
    patch(black,steps(16),steps(6),(u,v)=>wrap(u,v,0),flank);
    if(hi){
      patch(smoked,16,5,(u,v)=>wrap(.956*u,.061+.869*v,.004),flank);
      patch(18,20,2,(u,v)=>wrap(.804*u,.745+.068*u+.087*v,.01),flank);
      patch(gun,18,2,(u,v)=>wrap(.701*u,.195+.047*u+.043*v,.009),flank);
    }
  }
  if(!glc){
    sedanBumper({panel,patch,plate,steps,hi});
    return;
  }
  // The lower intake turns up to meet the two painted corner blades.
  const base=.248,ledge=.498;
  const mouth=(u,v,o)=>{
    const t=2*u-1;
    return panel(t*mix(.704,.537,v),mix(base,ledge,v)+.018*t*t,o);
  };
  patch(hi?29:black,steps(52),steps(6),(u,v)=>mouth(u,v,.017),front);
  patch(1,steps(48),steps(3),(u,v)=>mouth(u,.13*v,.03),front);
  for(const s of sides){
    const dir=[s*.46,0,1];
    const corner=(u,v,o)=>{
      const x=mix(.429-.048*v,.818-.044*(2*v-1)**4,u);
      const y=mix(base+.006+.111*(1-u)**1.74,ledge+.07*u-.037*u**8,v);
      return panel(s*x,y,o);
    };
    patch(1,steps(24),steps(10),(u,v)=>corner(u,v,.026),dir);
    patch(1,steps(19),steps(8),(u,v)=>corner(.021+.947*u,.058+.873*v,.03),dir);
    // Body coloured bridge and a turned lower lip.
    patch(0,steps(24),steps(6),(u,v)=>{
      const x=mix(.387+.178*(1-v),.721-.034*(2*v-1)**4,u);
      const y=mix(base+.025,ledge-.066+.006*u,v);
      return panel(s*x,y,.043+.013*sin(PI*v));
    },dir);
    if(hi){
      // Two short vanes cut into the side opening and a rolled painted lip
      // carries the bridge down to the black front splitter.
      for(const t of [.25,.48])patch(gun,16,3,(u,v)=>corner(.647+.32*u,t+.049*v-.039*u,.061+.005*sin(v*PI)),dir);
      patch(0,steps(24),steps(3),(u,v)=>panel(s*(.383+.199*u),mix(ledge-.068,base+.022,u)+.021*v,.048+.009*sin(PI*v)),dir);
      patch(1,steps(24),steps(2),(u,v)=>panel(s*(.381+.186*u),mix(ledge-.078,base+.019,u)+.012*v,.051),dir);
      patch(0,28,3,(u,v)=>panel(s*(.38+.34*u),ledge+.021*u+.028*v,.031+.014*sin(PI*v)),dir);
    }
    patch(gun,steps(24),steps(2),(u,v)=>corner(u,.066*v,.048),dir);
    if(hi){
      const p=panel(s*.581,ledge-.104,.063);
      oval(gun,...p,.016,.016,.005);
      oval(0,p[0],p[1],p[2]+.003,.013,.013,.004);
    }
  }
  if(hi){
    for(const v of [.124,.287])patch(gun,steps(48),steps(2),(u,h)=>mouth(.102+.796*u,v+.052*h,.036),front);
    for(let j=-6;j<=6;j++)patch(black,1,3,(u,v)=>mouth(.5+j*.055+.009*u,.107+.301*v,.035),front);
    patch(0,48,5,(u,v)=>panel((u-.5)*.812,ledge-.069+.09*v,.039+.006*sin(PI*v)),front);
  }
  const fy=.415;
  plate(1,fy,panel(0,fy,.059)[2]);
}

// W206. The painted crosspiece separates two broad brake ducts from
// the centre intake. The lower chrome edge sweeps up at both corners.
function sedanBumper({panel,patch,plate,steps,hi}){
  const sweep=t=>{
    const a=Math.min(1,Math.max(0,(t-.46)/.38));
    return a*a*(3-2*a);
  };
  const opening=(u,v,o)=>{
    const t=u*2-1,a=abs(t);
    const x=t*(.773-.024*(2*v-1)**4);
    return panel(x,mix(.187+.029*a**6,.368+.107*a**4-.047*a**12,v),o);
  };
  patch(black,steps(68),steps(10),(u,v)=>opening(u,v,.013),front);
  patch(hi?29:black,steps(68),steps(8),(u,v)=>opening(.012+.976*u,.037+.921*v,.02),front);
  for(const s of sides){
    const dir=[s*.38,0,1];
    const sill=(u,v,o)=>panel(.763*s*u,.193+.017*u**6+.031*(1-u**2)+v*.019,o);
    patch(1,steps(36),steps(3),(u,v)=>sill(u,v,.038),dir);
    patch(chrome,steps(36),steps(2),(u,v)=>sill(u,.14+.31*v,.044),dir);
    patch(0,steps(44),steps(6),(u,v)=>{
      const y=.311-.091*sweep(u)+.032*u**12;
      return panel(s*.747*u,y+(.054-.012*u)*v,.041+.012*sin(PI*v));
    },dir);
    if(!hi)continue;
    for(const t of [.31,.58]){
      patch(gun,22,3,(u,v)=>opening(.5+s*(.331+.155*u),t+.021*u+.043*v,.032+.007*sin(v*PI)),dir);
    }
    for(let j=1;j<=5;j++)patch(10,2,2,(u,v)=>{
      const x=.078*j+.009*u;
      return panel(s*x,.224+.089*v,.033+.006*u);
    },dir);
  }
  plate(1,.327,panel(0,.327,.063)[2]);
}
