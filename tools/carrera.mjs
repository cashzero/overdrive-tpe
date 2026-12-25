import {doorGap,doorPull,doorTop} from './door.mjs';
import {shield} from './crest.mjs';
import {optic} from './optics.mjs';
import {exhaust,ruby} from './rear.mjs';
import {wingMirror} from './wing_mirror.mjs';
// 992.1 coupé. The fender crests sit above the centre of the bonnet.
import {curve,shell} from './shell.mjs';
const {PI,sin,cos,abs,max,exp}=Math;
const sat=x=>Math.min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,bell=t=>exp(-t*t);
const seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const sides=[-1,1],paint=0,glass=1,chrome=2,head=4,tail=5,turn=8,gun=10,drl=18;
const black=[.004,.005,.008,3],clad=[.022,.025,.028,3],red=[.23,.003,.006,3];

export function carrera({d,hi,far,patch,line,box,oval,plate,label}){
  const {hz:Z,hx:X,hy:Y,r:R}=d,lod=(a,b,c)=>hi?a:far?c:b;
  const low=.133,lip=R+.031;
  // Longitudinal position, shoulder height, centre height.
  const windowMat=far?1:[X-.11,.793,-.21,1];
  const sections=[
    [-Z,.797,.797],[-2.21,.839,.86],[-2.08,.88,.881],[-1.89,.9,.933],
    [-1.64,.91,1.026],[-1.34,.89,1.138],[-1.02,.859,1.232],[-.67,.834,1.289],
    [-.393,.816,Y],[-.136,.802,1.28],[.116,.796,1.214],[.368,.797,1.097],
    [.716,.8,.922],[.917,.813,.821],[1.115,.827,.768],[1.418,.826,.709],
    [1.71,.789,.645],[1.906,.738,.588],[2.06,.638,.528],[2.167,.523,.482],[Z,.421,.421]
  ];
  const belt=curve(sections,1),roof=curve(sections,2);
  const floor=z=>low+.052*sat((-z-1.56)/.66);
  const width=(z,y)=>X-.075+.077*bell((z+1.18)/.732)+.051*bell((z-1.407)/.648)
    -.078*sat((.41-y)/.265)**1.56-.038*bell((belt(z)-y)/.075)
    -.011*bell((y-.411)/.122)-.076*sat((abs(z)-1.69)/.571)**2;
  const bend=(z,x,y)=>{
    const f=z>0,q=sat((abs(z)-1.73)/(Z-1.73));
    const inset=f?.038*sat((.28-y)/.148)+.023*sat((y-.346)/.092)
      :.089*sat((.49-y)/.3)+.036*bell((y-.55)/.115);
    return z-Math.sign(z)*q*q*(inset+(f?.254:.188)*(abs(x)/.806)**3.6);
  };
  const ridge=(z,u)=>sin(PI*abs(u))*(
    .126*bell((abs(u)-.807)/.179)*bell((z-1.65)/.555)*sat((Z-z)/.193)
    +.084*bell((abs(u)-.833)/.19)*bell((z+1.561)/.566)*sat((Z+z)/.181));
  const {body,cabin,crown,face,edge}=shell({d,patch,lod,sections,belt,roof,floor,width,bend,ridge,low,lip,
    trim:paint,archWidth:.018,skirtHeight:.084,incline:.49,railLimits:[-1.89,.917],
    underbody:()=>box(black,0,.184,0,1.366,.087,3.67)});
  const across=lod(36,22,14);
  for(const front of [true,false]){
    const wind=(u,v,o)=>{
      const z=front?mix(.094+.095*u*u,.886-.084*u*u,v):mix(-1.763+.156*u*u,-.728-.068*u*u,v);
      return crown(z,u*(front?.926:.799-.024*v),o);
    };
    patch(black,across,12,(u,v)=>wind(2*u-1,v,.007),[0,1,0]);
    patch(windowMat,across,12,(u,v)=>wind((2*u-1)*.977,.037+.918*v,.012),[0,1,0]);
  }
  for(const s of sides){
    const dir=[s,0,0];
    const win=(z,v,o)=>{
      const h=edge(z),base=.014+.048*sat((-z-.72)/.624)**2;
      return cabin(s,z,mix(base,max(base+.002,h-.039),v)/max(h,.001),o);
    };
    patch(black,lod(42,27,13),6,(u,v)=>win(mix(-1.34,.755,u),v,.009),dir);
    for(const [a,b] of [[-1.309,-.629],[-.57,.73]]){
      patch(windowMat,lod(23,15,8),5,(u,v)=>win(mix(a,b,u)-.068*v,.036+.913*v,.015),dir);
    }
    if(!far){
      line(black,.007,seq(28,t=>win(mix(-1.34,.748,t),0,.016)));
      for(const [a,b] of [[-.61,-.619],[.804,.776]]){
        if(hi)doorTop(patch,s,cabin,a,win);
        if(hi)doorGap(patch,s,body,t=>[mix(a,b,t)-.03*sin(PI*t),mix(belt(a),.218,t)]);
        else line(clad,.0039,seq(17,t=>body(s,mix(a,b,t)-.03*sin(PI*t),mix(belt(a),.218,t),.004)));
      }
      if(hi)doorGap(patch,s,body,t=>[mix(-.619,.776,t),.219],true);
      else line(clad,.004,seq(15,t=>body(s,mix(-.619,.776,t),.219,.014)));
      if(hi)doorPull(patch,s,body,-.429,.755,paint,{flush:true,compact:true});
      else patch(gun,12,2,(u,v)=>body(s,-.516+.174*u,.743+.024*v,.012),dir);
      if(hi)wingMirror(patch,'carrera',s,body(s,.623,.747),.968,.9,.474);
      else{
        line(black,.026,[body(s,.623,.747),[s*.919,.858,.57],[s*.976,.893,.555]]);
        oval(black,s*.968,.9,.537,.097,.049,.086);
        oval(paint,s*.968,.918,.551,.098,.047,.084);
        oval(chrome,s*.968,.903,.461,.075,.035,.012);
      }
      line(clad,.003,seq(26,t=>crown(mix(.878,2.106,t),s*(.593-.127*t),.004)));
    }
    // Nested ellipses follow the fender; four daylight elements surround each projector.
    const lens=(k,rx,rz,o,x0=0,z0=0)=>{
      patch(k,lod(32,18,12),lod(6,4,2),(u,v)=>{
        const x=.779+x0+rx*v*cos(2*PI*u),z=1.98+z0+rz*v*sin(2*PI*u);
        return crown(z,s*x,o+.009*(1-v*v));
      },[s*.35,1,1]);
    };
    lens(black,.176,.174,.011);
    lens(gun,.153,.158,.019);
    lens(glass,.135,.138,.026);
    if(hi)optic(patch,(u,v,o)=>crown(1.98-v,s*(.779+u),o),[s*.35,1,1],0,0,.082,.074,.043);
    else lens(head,.067,.062,.036);
    if(!far)for(const a of sides)for(const b of sides)lens(drl,.021,.018,.044,.08*a,.073*b);
    const intake=(u,v,o)=>face(1,s*(.432+.292*u-.016*v),.193+.027*u+v*(.177-.013*u),o);
    patch(black,12,3,(u,v)=>intake(u,v,.011),[s*.46,0,1]);
    patch(drl,10,1,(u,v)=>intake(.076+.861*u,.84+.081*v,.019),[s*.46,0,1]);
    if(!far){
      for(const h of [.22,.46,.66])patch(clad,10,1,(u,v)=>intake(u,h+.063*v,.017),[s*.46,0,1]);
      patch(turn,6,1,(u,v)=>body(s,1.772+.122*u,.507+.014*u+.026*v,.01),dir);
    }
  }
  const band=(k,s,w,y,h,o)=>patch(k,across,2,(u,v)=>face(s,(2*u-1)*w,y+(v-.5)*h,o),[0,0,s]);
  band(black,1,.409,.268,.159,.009);
  band(clad,1,.696,.159,.044,.012);
  if(!far)for(let j=0;j<3;j++)band(clad,1,.404,.219+j*.044,.01,.014);
  if(hi)shield(patch,crown);
  plate(1,.318,Z+.014);
  // Flush spoiler, vertical engine grille, central brake light and continuous light bar.
  patch(black,across,6,(u,v)=>crown(-2.06+.296*v,(2*u-1)*.653,.011),[0,1,0]);
  if(!far){
    for(let i=-11;i<=11;i++){
      if(i===0)continue;
      patch(abs(i)===1?19:gun,2,8,(u,v)=>crown(-2.059+.289*v,(i+.36*u-.18)*.055,.018),[0,1,0]);
    }
    line(clad,.004,seq(36,t=>crown(-2.185+.069*(2*t-1)**2,(2*t-1)*.932,.006)));
    label(31,0,.593,-Z+.015,.362,.048,-1);
  }
  band(black,-1,.759,.715,.118,.009);
  band(hi?ruby:red,-1,.75,.747,.037,.018);
  band(tail,-1,.745,.75,.019,.023);
  band(clad,-1,.702,.302,.206,.013);
  for(const s of sides){
    const rear=[s*.52,0,-1];
    patch(tail,12,2,(u,v)=>face(-1,s*(.457+.291*u),.688+.021*u+.017*v,.019),rear);
    patch(red,14,2,(u,v)=>body(s,-Z+.424*u,.702+.063*u+(.078-.064*u)*v,.014),rear);
    if(!far){
      patch(turn,8,1,(u,v)=>face(-1,s*(.512+.205*u),.671+.021*u+.011*v,.022),rear);
      const x=s*.536,z=face(-1,x,.295)[2];
      if(hi){exhaust(patch,x,.295,z-.061,.114,.065);continue}
      oval(chrome,x,.295,z-.029,.114,.065,.046);
      oval(black,x,.295,z-.057,.102,.053,.027);
    }
  }
  plate(-1,.482,-Z+.022);
}
