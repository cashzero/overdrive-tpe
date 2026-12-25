import {juniper} from './juniper.mjs';
import {doorGap,doorPull,doorTop} from './door.mjs';
import {optic,indicator,housing,smoked} from './optics.mjs';
import {joint,jointOffset,deck,lampEdges,rearPanel,ruby} from './rear.mjs';
import {wingMirror} from './wing_mirror.mjs';
// Model Y Long Range. All coordinates in metres, +Z forward.
// Dimensions and wheel centres follow the two Taiwan owner's manuals.
// The body curves are authored here, independently of the common sedan mesh.
import {curve,shell} from './shell.mjs';
const {PI,cos,sin,abs,min,max,exp}=Math;
const mix=(a,b,t)=>a+(b-a)*t, sat=x=>min(1,max(0,x));
const bell=t=>exp(-t*t);
const seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const sides=[-1,1], paint=0,glass=1,chrome=2,head=4,tail=5,turn=8,alloy=9,gun=10,drl=18;
const black=[.004,.006,.009,3],clad=[.025,.029,.034,3],red=[.235,.004,.008,3];
const silver=[.42,.45,.49,3],smoke=[.055,.063,.071,3];

// Seven pairs of swept, two-tone vanes on the 19-inch Gemini cover.
export function gemini({s,cx,cy,z,half,rim,hi,ring,patch}){
  ring(alloy,[[rim,half],[rim-.007,half+.006],[rim-.018,half+.005],[rim-.022,half]]);
  ring(silver,[[.092,half+.013],[.039,half+.019],[0,half+.019]]);
  ring(gun,[[.039,half+.019],[.031,half+.02],[0,half+.02]]);
  for(let i=0;i<7;i++){
    const a=i*2*PI/7;
    function blade(mat,start,end,offset){
      patch(mat,hi?7:3,hi?3:1,(u,v)=>{
        const r=mix(.065,rim-.01,u),angle=a+mix(mix(...start,u),mix(...end,u),v);
        const x=cx+half+.015-.012*u*u+offset+.002*sin(PI*v);
        return [s*x,cy+r*cos(angle),z+r*sin(angle)];
      },[s,0,0]);
    }
    blade(smoke,[-.46,-.19],[.435,.462],0);
    blade(silver,[-.45,-.188],[.19,.095],.003);
    blade(alloy,[.236,.298],[.401,.433],.004);
  }
}


export function modelY({id,d,hi,far,patch,line,box,oval,plate}){
  const refresh=id==='modelYJuniper';
  const {hz:Z,hx:X,hy:Y,r:R,wh}=d,low=.172,lip=R+.046;
  const lod=(a,b,c)=>hi?a:far?c:b;
  // Z, shoulder, roof/hood centre. The hatch flows into a short kicked lip.
  const windowMat=far?1:[X-.098,.957,-.024,1];
  const sections=[
    [-Z,1.047,1.047],[-2.34,1.099,1.145],[-2.29,1.119,1.171],
    [-2.18,1.127,1.163],[-2.05,1.132,1.202],[-1.73,1.121,1.303],
    [-1.27,1.084,1.452],[-.87,1.057,1.55],[-.48,1.037,1.601],
    [-.23,1.024,Y-.014],[.09,1.011,1.578],[.42,.995,1.486],
    [.77,.981,1.312],[1.12,.96,1.074],[1.27,.947,.975],
    [1.51,.917,.918],[1.83,.881,.85],[2.04,.827,.789],
    [2.21,.752,.728],[2.31,.673,.672],[Z,.562,.562]
  ];
  if(refresh){
    sections.splice(-5,5,[1.51,.932,.926],[1.83,.907,.878],[2.04,.877,.837],
      [2.21,.846,.803],[2.326,.809,.774],[Z,.758,.758]);
    sections[0]=[-Z,1.108,1.108];
    sections[1]=[-2.34,1.133,1.161];
  }
  const belt=curve(sections,1),roof=curve(sections,2);
  const flare=z=>max(...wh.map(w=>bell((z-w[2])/.5)));
  const floor=z=>low+.051*sat((-z-1.8)/.52)+.012*sat((z-2)/.3);
  const width=(z,y)=>{
    const t=belt(z)-y;
    const pinch=.034-.018*sat((abs(z)-1.3)/.61);
    return X-.043+.034*flare(z)-pinch*bell(t/.093)+.006*bell((t-.119)/.065)
      -.023*bell((y-.47+.045*z)/.154)-.068*sat((.385-y)/.21)**1.5
      -.119*sat((z-1.91)/.47)**2-.113*sat((-z-1.76)/.62)**2;
  };
  const panel=hi&&!refresh?rearPanel('modelY',1.047):null;
  const bend=(z,x,y)=>{
    const f=z>0,sign=f?1:-1,q=sat((abs(z)-(f?1.94:1.85))/(Z-(f?1.94:1.85)));
    if(refresh){
      const side=abs(x);
      const recess=f?.086*sat((.43-y)/.25)**2+.038*sat((y-.56)/.198)**2
        +.024*bell((y-.534)/.081)*bell((side-.731)/.122)-.017*bell((y-.388)/.058)*bell((side-.668)/.2)
        :.098*sat((.468-y)/.26)**2+.042*bell((y-.951)/.094)+.019*bell((y-.566)/.056)
        +.022*sat((y-1.054)/.054);
      return z-sign*q**1.44*(.024+recess+(f?.259:.223)*(side/.866)**4.23);
    }
    const pocket=f?.031*bell((abs(x)-.747)/.109)*bell((y-.398)/.056)
      -.019*bell((abs(x)-.657)/.142)*bell((y-.317)/.046)
      +.019*bell((y-.497+.07*x*x)/.052)*bell((abs(x)-.483)/.324):0;
    const inset=f?pocket+.09*sat((.46-y)/.28)**2+.021*sat((y-.456)/.106)**2
      :.105*sat((.53-y)/.31)**2+(hi?panel.inset(x,y):.042*bell((y-.8)/.126))+.039*sat((y-.91)/.137);
    return z-sign*q**1.35*(inset+(f?.304:.234)*(abs(x)/.875)**3.8);
  };
  const ridge=(z,u)=>bell((abs(u)-.818)/.137)*sin(PI*abs(u))*.069*bell((z-1.87)/.516)*sat((Z-z)/.17);
  const {body,face,cabin,edge,crown,arch}=shell({d,patch,lod,sections,belt,roof,floor,width,bend,ridge,low,lip,
    sculptFront:true,trim:clad,archWidth:.034,skirtHeight:.13,incline:.329,railLimits:[-2.18,1.27],
    lowerTrim(s,dir,body){
      // Black lower trim wraps around the corners to the wheel arches.
      for(const end of sides){
        const start=end>0?wh[0][2]+lip:wh[1][2]-lip;
        patch(clad,lod(14,9,5),end>0?2:6,(u,v)=>{
          const z=mix(start,end*Z,u),h=end>0?.273-.036*u:refresh?.335+.066*sin(PI*u):.335+.178*sat(u*1.8);
          const y=mix(floor(z),h,v),p=body(s,z,y,.009);
          p[2]=bend(z,p[0],y)+end*.021*u;
          return p;
        },dir);
      }
    },
    underbody:()=>box(black,0,.222,0,1.47,.092,3.75)
  });

  // Glass roof and windscreens, with a black frit along their shared perimeter.
  const pano=(u,v,o=0)=>{
    const z=mix(-2.084+.139*u*u,1.221-.093*u*u,v);
    return crown(z,u*(.912+.038*bell((z+.21)/.99)),o);
  };
  patch(black,lod(24,12,8),lod(44,24,14),(u,v)=>pano(2*u-1,v,.008),[0,1,0]);
  patch(windowMat,lod(24,12,8),lod(44,24,14),(u,v)=>pano((2*u-1)*.983,.013+.97*v,.013),[0,1,0]);
  if(!far){
    for(const t of [.251,.743])line(black,.006,seq(26,u=>pano(2*u-1,t,.015)));
    line(19,.012,seq(12,t=>pano(.54*t-.27,.037,.022)));
  }
  for(const s of sides){
    const dir=[s,0,0];
    // Rising lower sill ends in the tapered quarter light behind the back door.
    const win=(z,v,o)=>{
      const h=edge(z),base=.012+.083*sat((-z-1.01)/.66)**2;
      const cap=h-.048-.012*sat((z-.7)/.4);
      return cabin(s,z,mix(base,max(base+.002,cap),v)/max(h,.001),o);
    };
    patch(black,lod(46,26,13),5,(u,v)=>win(mix(-1.67,1.107,u),v,.009),dir);
    for(const [a,b,tilt] of [[-1.619,-1.142,.093],[-1.108,-.214,.059],[-.139,1.075,-.047]]){
      patch(windowMat,lod(20,11,6),4,(u,v)=>{
        const z=mix(a,b,u)+v*mix(tilt,b<-.5?.059:b<0?-.047:-.103,u);
        return win(z,.046+.91*v,.015);
      },dir);
    }
    if(far)continue;
    for(const v of [0,1])line(black,.009,seq(36,t=>win(mix(-1.669,1.106,t),v,.017)));
    // Door shuts, flush paddle handles, side repeater and two-tone mirrors.
    for(const [z0,z1,bow] of [[-1.13,-.853,.047],[-.163,-.155,.024],[1.036,1.01,.017]]){
      if(hi)doorTop(patch,s,cabin,z0,win);
      if(hi)doorGap(patch,s,body,t=>{
        const z=mix(z0,z1,t)-bow*sin(PI*t);
        return [z,max(arch(z)+.046,mix(belt(z),.309,t))];
      });
      else line(clad,.0039,seq(24,t=>{
        const z=mix(z0,z1,t)-bow*sin(PI*t);
        return body(s,z,max(arch(z)+.046,mix(belt(z),.309,t)),.003);
      }));
    }
    for(const z0 of [-.961,.022]){
      if(hi)doorPull(patch,s,body,z0+.098,belt(z0+.098)-.078,10,{flush:true});
      else patch(black,12,2,(u,v)=>{
        const z=z0+.197*u;
        return body(s,z,belt(z)-.078+(v-.5)*(.022+.016*bell((u-.19)/.18)),.006);
      },dir);
    }
    patch(black,6,1,(u,v)=>body(s,1.055+.141*u,.829+.013*u+(v-.5)*(.006+.056*u),.007),dir);
    oval(glass,s*(width(1.17,.83)+.01),.828,1.17,.009,.017,.017);
    const base=win(.86,.16,.016);
    if(hi)wingMirror(patch,'modelY',s,base,.972,1.124,.718);
    else{
      line(black,.023,[base,[s*.94,1.074,.806],[s*.984,1.103,.788]]);
      oval(black,s*.978,1.121,.788,.092,.062,.092);
      oval(paint,s*.978,1.142,.803,.093,.048,.085);
      oval(chrome,s*.98,1.122,.706,.075,.044,.012);
    }
  }

  if(refresh){
    juniper({d,hi,far,patch,face,crown,body,width,floor,plate,oval});
    return;
  }
  // No upper grille. The headlights sit on the fender tops, not the bumper.
  const across=lod(40,22,12);
  const chin=(u,v,o)=>{
    const x=2*u-1;
    return face(1,x*(.597-.092*v-.019*v**5),.208+.119*v+.018*x**6-.009*x*x*v,o);
  };
  patch(black,across,4,(u,v)=>chin(u,v,.009),[0,0,1]);
  patch(clad,across,2,(u,v)=>{
    const y=mix(floor(Z),.221,v);
    const x=2*u-1;
    return face(1,x*(width(Z,y)+.009),y,.009+.012*abs(x)**6);
  },[0,0,1]);
  if(hi){
    for(const h of [.25,.46,.67,.88])patch(clad,40,3,(u,v)=>chin(u,h+.082*v,.012+.009*sin(PI*v)),[0,0,1]);
    for(let i=1;i<18;i++)patch(black,2,5,(u,v)=>chin(i/18+.005*u,v,.014),[0,0,1]);
    patch(gun,40,3,(u,v)=>chin(u,.951+.052*v,.013+.006*sin(PI*v)),[0,0,1]);
  }
  for(const s of sides){
    const dir=[s*.5,1,1];
    const eye=(u,v,o)=>{
      const round=sin(PI*u)**.69;
      const z=2.316-.387*u**1.45+.154*(v-.5)*round;
      const t=.563+.416*u+.056*sin(PI*u)+(v-.5)*(.023+.175*round);
      return crown(z,s*t,o);
    };
    const ne=lod(18,10,6);
    patch(black,ne,5,(u,v)=>eye(u,v,.009),dir);
    if(hi){
      housing(patch,eye,.009);
      patch(smoked,32,8,(u,v)=>eye(.035+.908*u,.101+.789*v,.015),dir);
      // Outer projector and three individually silvered high-beam cells.
      optic(patch,eye,dir,.635,.51,.096,.221,.021);
      for(const t of [.218,.335,.452])optic(patch,eye,dir,t,.491,.051,.178,.021,'matrix');
      patch(alloy,24,1,(u,v)=>eye(.14+.685*u,.755+.025*v-.034*sin(PI*u),.021),dir);
    }else{
      patch(gun,ne,4,(u,v)=>eye(.035+.908*u,.101+.789*v,.015),dir);
      patch(head,ne,3,(u,v)=>eye(.178+.531*u,.338+.31*v,.022),dir);
    }
    patch(drl,ne,1,(u,v)=>eye(.063+.85*u,.096+.097*v,.023),dir);
    if(!far){
      patch(hi?indicator:turn,8,1,(u,v)=>eye(.66+.223*u,.811+.089*v,.025),dir);
      if(hi){
        patch(joint,56,4,(t,v)=>crown(mix(1.166,2.313,t),s*(.849-.285*t**1.45+jointOffset(v)/.81),.005),dir);
        patch(joint,32,4,(t,v)=>crown(2.313+.016*(1-t*t)+jointOffset(v),s*.565*t,.005),dir);
      }
    }
    // Horizontal fog lamp, swept bezel and the vertical air curtain at its tip.
    const normal=[s*.6,0,1];
    const inlet=(u,v,o)=>{
      const x=.544+.252*u+.009*v;
      const top=.405+.048*u+.009*sin(PI*u);
      return face(1,s*x,top-(1-v)*(.023+.046*sin(PI*u*.83)+.129*u**8),o);
    };
    const strip=(mat,a,b,c,e,o)=>patch(mat,lod(28,14,6),hi?5:2,
      (u,v)=>inlet(mix(a,b,u),mix(c,e,v),o+.003*sin(PI*v)),normal);
    strip(clad,0,1,0,1,.012);
    strip(black,.018,.977,.051,.923,.017);
    if(!far){
      strip(smoke,.065,.824,.227,.811,.021);
      strip(drl,.081,.785,.541,.734,.025);
      strip(gun,.063,.81,.205,.286,.023);
      if(hi){
        strip(gun,.915,.944,.069,.94,.022);
        for(let j=0;j<6;j++)strip(alloy,.126+j*.102,.131+j*.102,.291,.504,.024);
        patch(paint,28,4,(u,v)=>{
          const [x,y]=inlet(u,0,0);
          return face(1,x,y-.026*v*sin(PI*u),.011*(1-v)+.009*sin(PI*v));
        },normal);
      }
    }
  }
  plate(1,.409,Z+.006);

  // Tailgate recess, upturned body-colour lip and wrap-around C-shaped lamps.
  patch(clad,across,6,(u,v)=>{
    const x=2*u-1,y=mix(floor(-Z),.456+.057*x*x,v);
    return face(-1,x*(width(-Z,y)+.009),y,.009+.012*abs(x)**6);
  },[0,0,-1]);
  if(!far){
    if(!hi)line(clad,.004,seq(36,t=>face(-1,(2*t-1)*.746,.614,.005)));
    if(!hi)line(black,.008,seq(32,t=>face(-1,(2*t-1)*.302,.901,.014)));
    line(paint,.012,seq(36,t=>crown(-2.304,(2*t-1)*.9,-.006)));
    if(!hi)for(const s of sides)line(clad,.004,seq(18,t=>face(-1,s*(.734-.123*t),.614+.42*t,.007)));
  }
  for(const s of sides){
    const rear=[s*.5,0,-1];
    const lens=(u,v,o)=>{
      const x=.356+.489*u,y=.975+.029*u+.014*sin(u*PI)+(v-.5)*(.061+.097*sin(u*PI*.76));
      return face(-1,s*x,y,o);
    };
    patch(black,18,4,(u,v)=>lens(u,v,.01),rear);
    if(hi)lampEdges(patch,lens,s,.528,.01);
    patch(hi?ruby:red,hi?32:18,hi?9:4,(u,v)=>lens(.014+.975*u,.067+.879*v,.016),rear);
    patch(tail,17,2,(u,v)=>lens(.039+.893*u,.684+.183*v,.024),rear);
    patch(tail,9,2,(u,v)=>lens(.462+.467*u,.114+.127*v,.024),rear);
    patch(tail,3,5,(u,v)=>lens(.835+.093*u,.17+.587*v,.026),rear);
    patch(smoke,11,2,(u,v)=>lens(.146+.683*u,.274+.375*v,.025),rear);
    if(!far){
      patch(alloy,9,1,(u,v)=>lens(.246+.31*u,.371+.162*v,.031),rear);
      patch(hi?22:turn,9,1,(u,v)=>lens(.562+.223*u,.41+.104*v,.031),rear);
    }
    const corner=(u,v,o)=>{
      const a=lens(1,v,o),b=body(s,-1.802,1.067+.024*v,o);
      return [mix(a[0],b[0],u)+s*.018*sin(PI*u),mix(a[1],b[1],u),mix(a[2],b[2],u)];
    };
    patch(hi?ruby:red,10,2,(u,v)=>corner(u,v,.014),rear);
    patch(tail,10,1,(u,v)=>corner(u,.65+.191*v,.023),rear);
    patch(hi?ruby:red,12,3,(u,v)=>face(-1,s*(.609+.151*u),.425+.029*u+.025*v,.021),rear);
  }
  if(hi){
    deck({id:'modelY',patch,face,oval,d},panel);
    patch(gun,52,4,(u,v)=>{
      const a=2*u-1;
      return face(-1,a*(.567+.071*v),.244+.058*v+.044*a**4,.024);
    },[0,0,-1]);
    patch(black,48,3,(u,v)=>face(-1,(2*u-1)*.577,.319+.015*v+.032*(2*u-1)**6,.024),[0,0,-1]);
  }
  plate(-1,.784,hi?face(-1,0,.784,.012)[2]:-Z+.032);
  if(!far){
    // Curved T emblems in relief, including the cap above the stem.
    for(const front of [true,false]){
      const base=front?2.272:1.007;
      const pos=(x,h)=>front?crown(base-h,x/.807,.009):face(-1,x,base+h,.012);
      const dir=front?[0,1,1]:[0,0,-1];
      for(const s of sides){
        patch(gun,9,1,(u,v)=>pos(s*u*.055,.047-.013*u*u+.007*v),dir);
        patch(gun,9,1,(u,v)=>pos(s*u*.052,.039-.013*u*u-.011*v-.014*(1-u)**5*(1-v)),dir);
      }
      patch(gun,2,5,(u,v)=>pos((u-.5)*(.002+.021*v),-.044+.075*v),dir);
    }
  }
}
