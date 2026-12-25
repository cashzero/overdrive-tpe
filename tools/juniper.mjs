import {optic,smoked,housing,indicator} from './optics.mjs';
import {joint,jointOffset,ruby} from './rear.mjs';
const {PI,sin,cos,abs}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
const paint=0,glass=1,head=4,tail=5,turn=8,alloy=9,gun=10,drl=18;
const black=[.004,.006,.008,3],clad=[.024,.028,.032,3],red=[.19,.005,.007,3];
const front=[0,0,1],back=[0,0,-1];

// 19-inch wheel covers. Each vane has a recessed graphite trailing edge.
export function crossflow({s,cx,cy,z,half,rim,hi,ring,patch}){
  ring(gun,[[rim,half],[rim*.97,half+.006],[rim*.91,half+.004],[rim*.86,half]]);
  for(let i=0;i<7;i++){
    const pt=(u,v,o)=>{
      const r=mix(.046,rim*.974,u),a=(i+.13*u)*2*PI/7+v*(.64-.29*u);
      return [s*(cx+half+.008+.013*sin(PI*u)+o),cy+r*cos(a),z+r*sin(a)];
    };
    for(const [k,a,b] of [[gun,-.56,-.21],[alloy,-.21,.19],[gun,.19,.52]]){
      patch(k,hi?8:3,hi?3:1,(u,v)=>pt(u,mix(a,b,v),.005*sin(PI*v)),[s,0,0]);
    }
    if(hi)patch(gun,7,3,(u,v)=>pt(u,.52+.41*v*u,-.006),[s,0,0]);
  }
  ring(gun,[[.052,half+.012],[.042,half+.022],[0,half+.022]]);
  ring(alloy,[[.038,half+.023],[.036,half+.024]]);
}

export function juniper({d,hi,far,patch,face,crown,body,width,floor,plate,oval}){
  const Z=d.hz,n=hi?48:far?12:24;
  const bar=(k,f,a,b,c,e,o,dir)=>patch(k,n/2,hi?4:2,(u,v)=>f(mix(a,b,u),mix(c,e,v),o),dir);
  const intake=(t,v,o)=>face(1,t*(.622-.098*v-.027*v**6),.205+.141*v+.012*t**6,o);
  bar(black,intake,-1,1,0,1,.012,front);
  if(!far)for(let i=0;i<4;i++)bar(gun,intake,-.94,.94,.18+i*.207,.215+i*.207,.019,front);
  if(hi)for(let i=-10;i<=10;i++)bar(clad,intake,.09*i-.004,.09*i+.004,.11,.94,.017,front);
  for(const end of [1,-1]){
    patch(clad,n,5,(u,v)=>{
      const t=2*u-1,y=mix(floor(end*Z),end>0?.237:.513-.178*t**8,v);
      return face(end,t*(width(end*Z,y)+.008),y,.011+.009*t**6);
    },[0,0,end]);
  }
  plate(1,.446,face(1,0,.446,.012)[2]);
  plate(-1,.382,face(-1,0,.382,.033)[2]);
  if(!far){
    for(const [k,r,o] of [[black,.019,.009],[gun,.012,.013],[glass,.008,.016]])
      oval(k,...face(1,0,.571,o),r,r,.007);
    bar(gun,(t,v,o)=>face(-1,t*.688,.261+.049*t**6+.026*v,o),-1,1,0,1,.019,back);
  }
  for(const s of [-1,1]){
    const dir=[s*.46,0,1],rear=[s*.48,0,-1];
    // Continuous light guide, widening at the turn signal chamber.
    const brow=(u,v,o)=>{
      const tip=Math.max(0,(u-.562)/.438);
      const x=.821*u-.036*tip**7*(1-v);
      const y=.704+.018*u*u+.046*tip**3+(.039+.035*tip)*(v-.5);
      return face(1,s*x,y,o+.004*sin(PI*v));
    };
    bar(black,brow,0,1,0,1,.016,dir);
    bar(drl,brow,0,.961,.318,.735,.022,dir);
    if(!far){
      bar(hi?indicator:turn,brow,.699,.944,.134,.248,.024,dir);
      bar(gun,brow,.606,.612,.074,.959,.026,dir);
    }
    if(hi)patch(joint,56,4,(t,v)=>crown(mix(1.178,Z,t),
      s*(.841-.243*t**1.28+jointOffset(v)/.82),.005),[0,1,1]);
    const lamp=(u,v,o)=>{
      const x=.521+.275*u-.027*(1-v)**3*u**6;
      const y=.544+.014*u+(.037+.061*sin(PI*.681*u))*(v-.5);
      return face(1,s*x,y,o+.005*sin(PI*u)*sin(PI*v));
    };
    bar(black,lamp,0,1,0,1,.017,dir);
    if(hi){
      housing(patch,lamp,.017);
      bar(smoked,lamp,.024,.97,.081,.891,.022,dir);
      for(const u of [.234,.488,.738])optic(patch,lamp,dir,u,.482,.108,.257,.031,'matrix');
    }else bar(head,lamp,.144,.868,.294,.689,.025,dir);
    const vent=(u,v,o)=>face(1,s*(.738+.018*v+.042*u*(.27+.73*v)),.303+.278*v+.024*u*(1-v),o);
    bar(black,vent,0,1,0,1,.018,dir);
    bar(gun,vent,.674,1,.052,.941,.021,dir);
    patch(paint,n/2,4,(u,v)=>face(1,s*(.567+.177*u),.286+.021*u+.034*v,.003+.011*sin(PI*v)*sin(PI*u)),dir);

    // A dark overhang casts the red light down the sloping tail panel.
    const bridge=(u,v,o)=>face(-1,s*u*(.784+.034*v),.893+.022*u**4+v*(.144-.006*u),o);
    bar(black,bridge,0,1,0,1,.014,rear);
    bar(gun,bridge,0,.931,.051,.662,.022,rear);
    // Diffuse reflector with an upper LED hidden behind the black lip.
    patch((u,v)=>[u,v,1,tail],n/2,hi?8:3,
      (u,v)=>bridge(.988*u,.296+.443*v,.026+.006*v),rear);
    bar(glass,bridge,0,1,.737,.952,.034,rear);
    if(hi){
      patch(joint,38,4,(u,v)=>face(-1,s*(.704-.093*u-.046*(1-u)**8+jointOffset(v)),.575+.333*u,.007),rear);
      patch(joint,32,4,(u,v)=>face(-1,s*.658*u,.564+.011*u**4+jointOffset(v),.007),back);
      for(const x of [.287,.613])oval(black,...face(-1,s*x,.477,.016),.012,.012,.006);
    }
    const corner=(u,v,o)=>{
      const p=bridge(1,v,o),q=body(s,-1.857,1.035+.056*v,o);
      return [mix(p[0],q[0],u)+s*.021*sin(PI*u),mix(p[1],q[1],u),mix(p[2],q[2],u)];
    };
    bar(black,corner,0,1,0,1,.015,rear);
    bar(hi?ruby:red,corner,.014,.914,.29,.704,.021,rear);
    bar(tail,corner,0,.818,.534,.665,.027,rear);
    if(!far)bar(hi?22:turn,corner,.037,.702,.199,.301,.025,rear);
    bar(hi?ruby:red,(u,v,o)=>face(-1,s*(.481+.19*u),.453+.014*u+.024*v,o),0,1,0,1,.024,back);
  }
  if(hi){
    // Raised lettering conforms to the tail panel instead of a flat billboard.
    const strokes=[
      [[0,1,1,1],[.5,1,.5,0]],
      [[1,1,0,1],[0,1,0,0],[0,0,1,0],[0,.52,.85,.52]],
      [[1,1,0,1],[0,1,0,.52],[0,.52,1,.52],[1,.52,1,0],[1,0,0,0]],
      [[0,1,0,0],[0,0,1,0]],
      [[0,0,.5,1],[.5,1,1,0],[.21,.38,.79,.38]]
    ];
    for(const [i,letter] of strokes.entries())for(const [a,b,c,e] of letter){
      const h=Math.hypot(c-a,e-b);
      patch(27,3,2,(u,v)=>face(-1,(2-i)*.093-.047*(mix(a,c,u)-.5+(e-b)*(v-.5)*.115/h),
        .907+.034*(mix(b,e,u)+(a-c)*(v-.5)*.126/h),.037+.002*sin(PI*v)),back);
    }
  }
}
