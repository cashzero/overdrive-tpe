// Grille half-widths at measured heights in local metres. The same profiles
// clip the cells, turn the perimeter into the bumper and anchor the lamps.
import {crest} from './crest.mjs';
import {optic,indicator,smoked} from './optics.mjs';
import {joint,jointOffset} from './rear.mjs';
const {abs,max,min,sin,cos,PI}=Math;
const mix=(a,b,t)=>a+(b-a)*t,sat=x=>max(0,min(1,x)),sides=[-1,1];
const front=[0,0,1],black=[.003,.004,.006,3],rubber=[.017,.022,.028,3];
const gloss=1,chrome=2,alloy=9,gun=10,drl=18;
export const noses={
  cross:{rows:[[.565,.556],[.584,.581],[.672,.554],[.764,.502],[.82,.447],[.838,.391]],badge:.727,plate:.493,eye:[.492,.751,.822,.093,.129,.323]},
  yarisCross:{rows:[[.511,.465],[.54,.493],[.708,.441],[.786,.374],[.803,.326]],badge:.695,plate:.446,eye:[.394,.704,.792,.038,.097,.387]},
  crv:{rows:[[.545,.411],[.568,.453],[.761,.549],[.844,.491],[.87,.465]],badge:.746,plate:.481,eye:[.493,.798,.887,.03,.049,.342]},
  hrv:{rows:[[.565,.343],[.596,.41],[.731,.506],[.798,.461],[.822,.397]],badge:.714,plate:.474,eye:[.436,.747,.823,.034,.026,.303]},
  nx:{rows:[[.277,.494],[.313,.573],[.369,.6],[.694,.381],[.741,.361],[.87,.421]],badge:.717,plate:.463,eye:[.367,.685,.764,.051,.132,.433]},
  kicks:{rows:[[.48,.261],[.513,.327],[.723,.414],[.765,.379]],badge:.651,plate:.397,eye:[.411,.627,.736,.036,.111,.39]}
};

export function suvFront({id,d,hi,far,face,body,belt,width,crown,patch,plate,oval,label}){
  const {rows,badge,plate:py,eye}=noses[id],Z=d.hz;
  const nx=id==='nx',cross=id==='cross',yaris=id==='yarisCross',crv=id==='crv',hrv=id==='hrv',kicks=id==='kicks';
  const low=rows[0][0],high=rows.at(-1)[0],steps=n=>hi?n:max(1,Math.ceil(n/(far?5:2)));
  const panel=(x,y,o)=>face(1,x,y,o);
  const span=y=>{
    let i=1;
    while(i<rows.length-1&&rows[i][0]<y)i++;
    const [a,b]=rows[i-1],[c,e]=rows[i];
    return mix(b,e,sat((y-a)/(c-a)));
  };
  const strip=(mat,x0,x1,y0,y1,h,o)=>patch(mat,steps(38),steps(3),(u,v)=>
    panel(mix(x0,x1,u),mix(y0,y1,u)+(v-.5)*h,o+.003*sin(PI*v)),front);
  // Continuous crown and rolled edge around each opening. The grille
  // sits behind the bright surround, with a dark return between the two.
  for(let j=1;j<rows.length;j++){
    const [a,b]=rows[j-1],[c,e]=rows[j];
    const sample=(u,v,o)=>panel((u*2-1)*mix(b,e,v),mix(a,c,v),o);
    patch(black,steps(42),steps(4),(u,v)=>sample(u,v,.009),front);
    for(const s of sides){
      const edge=(u,r,o)=>panel(s*(mix(b,e,u)+r),mix(a,c,u),o);
      const lip=(mat,x0,x1,o0,o1)=>patch(mat,steps(9),1,(u,v)=>edge(u,mix(x0,x1,v),mix(o0,o1,v)),[s*.35,0,1]);
      const w=kicks?.049:cross?.041:nx?.023:hrv?.009:.017;
      lip(gloss,w+.009,w,.003,.027);
      lip(kicks||nx?alloy:cross?gun:hrv?0:gloss,w,0,.027,.038);
      lip(gun,0,-.012,.038,.011);
      if(hi&&(cross||yaris||kicks||nx))lip(chrome,w*.51,w*.27,.034,.038);
    }
  }
  const sill=rows[0][1],brow=rows.at(-1)[1];
  strip(nx?gun:hrv?0:gloss,-sill,sill,low,low,.024,.023);
  strip(hrv?0:gloss,-brow,brow,high,high,.022,.026);
  if(crv||hrv||cross||yaris)strip(crv?gloss:chrome,-brow-.061,brow+.061,high+.011,high+.011,crv?.022:.009,.032);
  if(hrv||!hi){
    const count=hrv?8:5;
    for(let i=0;i<count;i++){
      const y=mix(low,high,(i+.5)/count);
      patch(hrv?0:gun,steps(38),steps(5),(u,v)=>{
        const t=2*u-1,h=y+(v-.5)*(hrv?.019:.011)+.007*t*t;
        return panel(t*(span(h)-.006),h,.02+.009*sin(PI*v));
      },front);
    }
  }else{
    // NX uses tapered vertical fins with a crease through each diamond.
    // Honda has larger raised hexagons than the fine staggered Toyota mesh.
    const dx=nx?.044:crv?.115:yaris?.072:.084,dy=nx?.082:crv?.061:.041;
    for(let r=0,y=low+.022;y<high-.014;y+=dy,r++){
      for(let j=-14;j<=14;j++){
        const x=dx*(j+.5*(r%2));
        if(abs(x)+dx*.44>min(span(y-dy*.41),span(y+dy*.41))-.005)continue;
        if(nx){
          // The spindle weave changes direction across the centreline.
          // Tilt the bright face inwards, leaving the opposing facet dark.
          const fin=(u,v)=>{
            const t=2*v-1;
            return panel(x+(u-.5)*dx*.898*(1-.79*abs(t))+.007*t*Math.sign(x),
              y+t*dy*.504,.013+.015*(1-.56*abs(t))*(1-.75*abs(2*u-1)));
          };
          patch(gloss,2,4,fin,front);
          patch(gun,1,4,(u,v)=>fin(.362+.136*u,v),front);
          patch(alloy,1,2,(u,v)=>fin(.388+.083*u,.41+.242*v),front);
        }else{
          const cell=(u,v)=>{
            const a=2*PI*u,t=1-(crv?.34:.284)*v;
            return panel(x+dx*.494*cos(a)*t,y+dy*.574*sin(a)*t,.022-.011*v);
          };
          patch(gun,6,1,cell,front);
          patch(alloy,1,1,(u,v)=>cell((1+u)/6,v*(crv?.61:.32)),front);
        }
      }
    }
  }
  if(hi){
    for(const s of sides)patch(joint,46,4,(u,v)=>{
      const z=mix(Z-.034,d.profile[0]+.045,u);
      return crown(z,s*(mix(nx?.519:cross?.588:.621,.785,u)+jointOffset(v)/.82),.004);
    },[0,1,0]);
    crest({patch,label,d},badge,panel(0,badge,.048)[2]);
  }else if(!far){
    const z=panel(0,badge,.035)[2];
    oval(black,0,badge,z,.086,.062,.014);label(6,0,badge,z+.016,.161,.107,1);
  }
  for(const s of sides){
    const dir=[s*.38,0,1],flank=[s,0,.32];
    const [inside,lo,top,lift,rise,length]=eye;
    const lamp=(u,v,o)=>{
      const y=mix(lo+lift*u-(kicks?.058:cross?.028:.013)*sin(PI*u),top+rise*u,v);
      const x0=inside+(nx?.06*(1-v):kicks?.047*(1-v):crv?.028*(1-v):.043*(.5-v));
      const x=mix(x0,width(Z,y)-.004,u)+.012*(1-2*u)*(2*v-1)**4;
      return panel(s*x,y,o+.008*sin(PI*u)*sin(PI*v));
    };
    patch(black,steps(28),steps(7),(u,v)=>lamp(u,v,.02),dir);
    patch(hi?smoked:gun,steps(28),steps(7),(u,v)=>lamp(.018+.965*u,.064+.866*v,.025),dir);
    if(hi){
      if(nx||crv||hrv||cross){
        const count=nx?3:hrv?4:crv?5:3;
        for(let i=0;i<count;i++)optic(patch,lamp,dir,.139+(i+.5)*.638/count,nx?.397:.446,.263/count,nx?.152:.219,.034,'matrix');
      }else{
        optic(patch,lamp,dir,.318,.49,.133,.214,.032,'matrix');
        optic(patch,lamp,dir,.641,.476,.122,.225,.032);
      }
      patch(indicator,8,2,(u,v)=>lamp(.811+.124*u,.359+.19*v,.034),dir);
    }else patch(4,8,2,(u,v)=>lamp(.19+.55*u,.29+.284*v,.033),dir);
    // Check-mark DRL on the NX, lower hook on Kicks, a single long
    // upper eyebrow on the Hondas.
    const light=u=>nx?.83-.229*sin(PI*min(1,u*2.53))*(1-u)**2-.23*(1-u)
      :kicks?.771-.57*sin(PI*u)**.54:cross?.233+.347*u**3:.791;
    patch(drl,steps(32),2,(u,v)=>lamp(.036+.904*u,light(u)+(v-.5)*(nx?.155:.107),.046),dir);
    if(nx)patch(drl,10,2,(u,v)=>lamp(.031+.151*u,.741-.347*u+.102*v,.048),dir);
    const wrap=(u,v,o)=>{
      const p=lamp(1,v,.021+o);
      const z=Z-u*length,q=body(s,z,mix(p[1],belt(z)-.06+.011*v,u),.008+o);
      const t=sat(u*4);
      return p.map((a,i)=>mix(a,q[i],t*(2-t)));
    };
    patch(gloss,steps(22),steps(6),(u,v)=>wrap(u,v,0),flank);
    if(!far)patch(drl,steps(16),2,(u,v)=>wrap(.825*u,mix(light(1),.7,u)+.108*(v-.5),.008),flank);
  }
  lowerNose({id,panel,patch,steps,hi,oval,py,body,Z,width});
  plate(1,py,panel(0,py,.057)[2]);
}

function lowerNose({id,panel,patch,steps,hi,oval,py,body,Z,width}){
  const nx=id==='nx',cross=id==='cross',yaris=id==='yarisCross',crv=id==='crv',hrv=id==='hrv',kicks=id==='kicks';
  const apron=(u,v,o)=>{
    const t=2*u-1;
    const top=nx?.258:cross?.55-.149*sat((abs(t)-.607)*3.21):crv?.416+.032*t**4:hrv?.433-.061*t**4:yaris?.41-.047*t*t:.332;
    const y=mix(.216,top,v);
    return panel(t*width(Z,y),y,o);
  };
  patch(rubber,steps(64),steps(8),(u,v)=>apron(u,v,.019),front);
  if(!nx){
    const mouth=(u,v,o)=>{
      const t=2*u-1;
      const half=cross?.623-.092*v:crv?.578-.103*v:hrv?.566-.119*v:yaris?.62-.135*v:.479-.059*v;
      const y=mix(kicks?.248:.288,cross?.436:kicks?.338:.414,v);
      return panel(t*(half-.021*(2*v-1)**6),y+.014*t*t,o);
    };
    patch(hi&&(crv||hrv)?29:black,steps(54),steps(4),(u,v)=>mouth(u,v,.028),front);
    if(hi&&!(hrv||crv))for(const t of [.24,.51,.79])patch(gun,36,2,(u,v)=>mouth(.023+.954*u,t+.056*v,.035),front);
    if(hi)for(let i=-5;i<=5;i++)patch(gloss,2,2,(u,v)=>mouth(.498+i*.081+.006*u,v,.033),front);
    patch(hrv||yaris||cross?alloy:gun,steps(48),steps(3),(u,v)=>mouth(.027+.946*u,-.251+.178*v,.041+.007*sin(PI*v)),front);
  }
  for(const s of sides){
    const dir=[s*.53,0,1];
    // Close the bumper around the front corners. The cladding terminates
    // on the rocker strip at the same height as the wheel arch trim.
    patch(rubber,steps(12),steps(5),(u,v)=>{
      const start=apron((s+1)/2,v,.019);
      const p=body(s,Z-.16*u,mix(start[1],.214+.135*v,u),.011);
      return p.map((a,i)=>mix(start[i],a,sat(u*4)));
    },[s,0,.23]);
    const duct=(u,v,o)=>{
      const x0=nx?.696-.087*v:yaris?.694-.116*v:kicks?.601+.077*v:crv?.535+.193*v:.579;
      const x=mix(x0,(yaris?.749:.777)-.017*(2*v-1)**4,u);
      const y=nx?.289+.371*v+.025*u:yaris?.403+.143*u*(1-v)+.244*v+.038*u*v:kicks?.359+.147*v+.062*u:crv?.315+.109*v+.097*u:.333+.069*v+.018*u;
      return panel(s*x,y,o);
    };
    if(!cross){
      patch(gloss,steps(14),steps(8),(u,v)=>duct(u,v,.025),dir);
      if(hi){
        patch(29,14,8,(u,v)=>duct(.097+.807*u,.117+.777*v,.032),dir);
        patch(gun,18,2,(u,v)=>duct(u,.128+.059*v,.041),dir);
      }
    }
    if(hi&&(cross||yaris||kicks||nx)){
      const [x,y]=cross?panel(s*.557,.366,.041):duct(.482,nx?.216:yaris?.64:.54,.036);
      // The outer third of the bumper slopes sharply in Z. A circular
      // lamp in frontal projection must follow that rake at both edges.
      const bezel=(k,a,b,c,e)=>patch(k,24,3,(u,v)=>{
        const r=mix(a,b,v),t=2*PI*u;
        return panel(x+.044*r*cos(t),y+.037*r*sin(t),mix(c,e,v));
      },dir);
      bezel(black,1.06,.793,.034,.045);
      bezel(gun,.793,.592,.045,.04);
      bezel(alloy,.59,.486,.04,.044);
      bezel(1,.486,0,.044,.051);
    }
    if(hi&&(hrv||crv||yaris)){
      const ledge=(u,v,o)=>{
        const t=sat((u-.584)/.181),h=t*t*(3-2*t);
        const y=(crv?.467:.427)-(crv?.093:.052)*h+.012*u;
        return panel(s*u*.793,y+v*(crv?.036:.023),o+.006*sin(v*PI));
      };
      patch(crv?rubber:gloss,38,4,(u,v)=>ledge(u,v,.043),dir);
      patch(crv?gun:alloy,38,2,(u,v)=>ledge(u,.022+.199*v,.048),dir);
      if(crv)patch(gloss,6,16,(u,v)=>panel(s*(.753+.017*u+.009*v),.376+.212*v,.041),dir);
    }
    if(hi&&nx){
      patch(gun,12,4,(u,v)=>panel(s*(.507+.234*u),.259+.059*u+.022*v,.036),dir);
      patch(gloss,16,3,(u,v)=>duct(.211+.673*u,.737+.027*v,.047),dir);
    }
    if(hi){
      const y=py+(nx?.067:.031),p=panel(s*(nx?.667:.638),y,.032);
      oval(gun,...p,.014,.014,.005);
      oval(0,p[0],y,p[2]+.003,.011,.011,.004);
    }
  }
}
