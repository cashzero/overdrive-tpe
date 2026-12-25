import {crest} from './crest.mjs';
import {optic,housing,indicator,smoked} from './optics.mjs';
import {joint,jointOffset} from './rear.mjs';

const {sin,cos,PI,abs}=Math,mix=(a,b,t)=>a+(b-a)*t;
const black=[.003,.005,.007,3],paint=0,chrome=2,alloy=9,gun=10,drl=18;
const front=[0,0,1];
export function toyotaFront({id,d,hi,far,patch,face,crown,plate,label}){
  const w=id==='wish',n=hi?40:far?10:20,Z=d.hz;
  const panel=(x,y,o)=>face(1,x,y,o);
  const grille=(t,v,o)=>{
    const x=w?t*(.448+.086*v-.021*v**8):t*(.706-.104*v-.131*v**4-.052*(1-v)**8);
    const y=w?.222+.169*v+.012*t*t:.217+.292*v-.022*t**6+.008*t*t;
    return panel(x,y,o);
  };
  const strip=(mat,a,b,h,width,o,depth=0)=>patch(mat,n,hi?4:1,
    (u,v)=>grille(mix(a,b,u),h+v*width,o+depth*sin(PI*v)),front);
  strip(gun,-1,1,0,1,.011);
  strip(black,-.986,.986,.028,.938,.017);
  if(w){
    strip(paint,-1,1,.326,.149,.026,.011);
    strip(alloy,-.974,.974,.47,.029,.028);
    if(hi)for(let i=-6;i<=6;i++)strip(gun,i*.14-.006,i*.14+.006,.05,.947,.021);
  }else{
    // Horizontal vanes terminate in overlapping, faceted scales on both cheeks.
    for(let i=0;i<6;i++){
      const v=.066+.151*i;
      strip(1,-.974,.974,v,.073,.022,.011);
      strip(gun,-.78,.78,v+.059,.016,.033);
      if(hi)for(const s of [-1,1])for(let j=0;j<4;j++){
        const centre=.573+.108*j+.031*(i%2);
        patch(1,6,4,(a,b)=>{
          const q=2*a-1,r=2*b-1;
          return grille(s*(centre+.057*q),v+.039+.073*r*(1-abs(q))-.031*q,
            .036+.012*(1-abs(q))*(1-abs(r)));
        },front);
      }
    }
    strip(gun,-.964,.964,.017,.028,.03);
  }
  const py=w?.356:.359;
  plate(1,py,panel(0,py,.057)[2]);
  for(const s of [-1,1]){
    const dir=[.44*s,0,1];
    const bar=(u,v,o)=>{
      const h=w?.068+.023*(1-u)**3:.055+.009*u;
      return panel(s*u*(w?.431:.765),(w?.588:.593)+(w?.038:.124)*u*u+v*h,o);
    };
    patch(black,n/2,4,(u,v)=>bar(u,v,.018),dir);
    if(!far){
      patch(1,n/2,3,(u,v)=>bar(u,.139+.772*v,.023),dir);
      patch(w?chrome:gun,n/2,1,(u,v)=>bar(u,v*.089,.025),dir);
      if(w)patch(chrome,4,4,(u,v)=>bar(.398+.039*u+.062*v,v*.862,.031+.008*sin(PI*u)),dir);
    }
    const lens=(u,v,o)=>{
      const x=w?.405+.397*u-.047*u**5*(2*v-1)**4:.341+.479*u-.019*u**5*(2*v-1)**4;
      const h=w?.047+.116*sin(PI*.63*u):.027+.107*sin(PI*.59*u);
      const y=(w?.632:.618)+(w?.084:.081)*u+(v-.5)*h;
      return panel(s*x,y,o+.006*sin(PI*v)*sin(PI*u));
    };
    const layer=(mat,a,b,c,e,o)=>patch(mat,n/2,hi?6:2,(u,v)=>lens(mix(a,b,u),mix(c,e,v),o),dir);
    layer(black,0,1,0,1,.026);
    layer(hi?smoked:gun,.013,.986,.052,.948,.031);
    if(hi){
      housing(patch,lens,.026);
      if(w){
        layer(alloy,.031,.943,.115,.841,.035);
        optic(patch,lens,dir,.409,.48,.135,.298,.041,'bulb');
        optic(patch,lens,dir,.748,.506,.162,.324,.041);
        layer(indicator,.086,.242,.253,.713,.042);
      }else{
        for(const u of [.482,.735])optic(patch,lens,dir,u,.432,.106,.224,.038,'matrix');
        layer(indicator,.892,.973,.288,.586,.039);
      }
      patch(joint,48,4,(u,v)=>crown(mix(Z-.026,d.profile[0]+.037,u),
        s*(mix(w?.535:.624,.804,u)+jointOffset(v)/.81),.005),[0,1,1]);
    }else layer(4,.302,.831,.309,.685,.039);
    if(!w){
      layer(drl,.084,.973,.759,.873,.041);
      layer(drl,.855,.901,.439,.809,.042);
      // Corner slot and body-colour lip follow the bumper turn.
      for(const [mat,x,h] of [[black,.033,.192],[gun,.017,.169],[1,.012,.139]]){
        patch(mat,5,8,(u,v)=>panel(s*(.774+.016*v+x*(u-.5)*sin(PI*v)**.42),
          .432+h*(v-.5),.032-x*.5),dir);
      }
      patch(paint,18,4,(u,v)=>panel(s*(.456+.318*u),.205+.046*u**3+.032*v,.008+.017*sin(PI*v)),dir);
    }
    if(!far){
      const x=w?.615:.593,y=w?.302:.287,r=w?.057:.038;
      const ring=(mat,a,b,o)=>patch(mat,hi?28:12,3,(u,v)=>{
        const t=2*PI*u,q=r*mix(a,b,v);
        return panel(s*(x+q*cos(t)),y+q*sin(t),o-(w?.029:0)+.005*sin(PI*v));
      },dir);
      patch(w?paint:1,28,5,(u,v)=>{
        const t=2*PI*u,q=r*mix(w?1.92:1.57,1,v);
        return panel(s*(x+q*cos(t)),y+q*sin(t),.001+(w?.021:.05)*v+.006*sin(PI*v));
      },dir);
      ring(w?chrome:gun,1,.78,.051);
      ring(black,.779,0,.049);ring(alloy,.62,.35,.053);ring(1,.35,0,.057);
    }
  }
  const y=w?.724:.711,z=panel(0,y,.029)[2];
  if(hi)crest({d,patch,label},y,z);
  else label(6,0,y,z+.007,.151,.103,1);
}
