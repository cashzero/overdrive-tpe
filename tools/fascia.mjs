import {toyotaFront} from './toyota_front.mjs';
import {noses,suvFront} from './suv_front.mjs';
import {crest,kidneys} from './crest.mjs';
import {benzNose} from './benz.mjs';
import {optic,indicator,housing,smoked} from './optics.mjs';
import {deck,exhaust,lampEdges,ruby,valance} from './rear.mjs';
// Lamp coordinates are measured from the top of the fascia. The last rows
// continue around the corner onto the fender, with no detached side lenses.
const {abs,cos,sin,min,PI}=Math,mix=(a,b,t)=>a+(b-a)*t;
const sides=[-1,1],paint=0,glass=1,chrome=2,head=4,tail=5,turn=8,alloy=9,gun=10,drl=18;
const black=[.003,.004,.007,3],clad=[.026,.03,.038,3],red=[.283,.004,.006,3];
const seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
// Grille cross sections (height, half width), badge height, outer intake type.
const fronts={
  altis10:[[[.496,.256],[.574,.334],[.712,.374]],.622,'round'],
  altis11:[[[.248,.489],[.31,.465],[.523,.345]],.659,'blade'],
  camry7:[[[.518,.303],[.584,.389],[.791,.451]],.68,'blade'],
  camry8:[[[.211,.661],[.31,.629],[.504,.486],[.562,.286]],.668,'slit'],
  fit2:[[[.229,.388],[.338,.427],[.433,.306]],.554,'round'],
  fit3:[[[.211,.427],[.329,.419],[.455,.329]],.607,'tower'],
  tiida1:[[[.552,.306],[.711,.366],[.775,.34]],.668,'round'],
  focus3:[[[.213,.365],[.461,.277],[.537,.249]],.657,'slit'],
  rav4xa30:[[[.64,.254],[.812,.342],[.871,.337]],.762,'tower'],
  rav4xa40:[[[.381,.471],[.456,.448],[.681,.352]],.782,'tower'],
  crv4:[[[.566,.201],[.674,.376],[.866,.491]],.742,'round'],
  crv5:[[[.567,.358],[.663,.458],[.861,.507]],.756,'blade'],
  altis:[[[.223,.594],[.304,.615],[.527,.388],[.589,.242]],.677,'blade'],
  fit:[[[.238,.329],[.283,.408],[.411,.378],[.438,.308]],.588,'round'],
  tiida:[[[.448,.247],[.551,.339],[.731,.431]],.583,'round'],
  mazda3:[[[.382,.043],[.442,.301],[.559,.451],[.706,.51],[.752,.434]],.601,'slit'],
  focus:[[[.341,.367],[.408,.455],[.601,.529],[.723,.422]],.577,'wing'],
  golf:[[[.213,.641],[.306,.694],[.474,.521],[.499,.414]],.695,'hex'],
  gr:[[[.192,.551],[.251,.572],[.593,.496],[.654,.385]],.693,'tower'],
  sienta:[[[.253,.369],[.294,.491],[.47,.406],[.559,.226]],.653,'tear'],
  rav4:[[[.478,.361],[.68,.561],[.761,.514],[.821,.254],[.837,.15]],.791,'tower'],
  m3:[[[.247,.217],[.399,.253],[.687,.245],[.737,.196]],.748,'tower']
};
// Inner edge, vertical offset, height, rise, sweep along fender, DRL style.
const eyes={
  altis10:[.353,.163,.201,.085,.413,'halogen'],altis11:[.323,.115,.134,.062,.423,'arc'],
  camry7:[.418,.153,.187,.048,.389,'reflector'],camry8:[.373,.117,.144,.051,.491,'triple'],
  fit2:[.392,.145,.229,.093,.46,'teardrop'],fit3:[.381,.135,.17,.074,.421,'wing'],
  tiida1:[.353,.167,.244,.081,.321,'teardrop'],focus3:[.333,.142,.154,.071,.597,'halogen'],
  rav4xa30:[.358,.158,.192,.051,.398,'projector'],rav4xa40:[.351,.119,.125,.054,.553,'wing'],
  crv4:[.401,.134,.139,.049,.427,'projector'],crv5:[.462,.128,.155,.053,.457,'double'],
  fit:[.389,.144,.213,.052,.329,'oval'],tiida:[.367,.167,.191,.111,.461,'hook'],
  focus:[.459,.099,.119,.023,.42,'double'],mazda3:[.464,.102,.104,.021,.422,'ring'],
  golf:[.305,.113,.134,.024,.306,'step'],gr:[.323,.123,.148,.055,.347,'hook'],
  altis:[.309,.109,.113,.048,.475,'wing'],
  m3:[.498,.114,.131,.024,.341,'twin'],
  sienta:[.289,.116,.16,.032,.299,'oval'],
  rav4:[.405,.11,.136,.035,.377,'step'],
};
// Tail lamp inner edge, centre drop, depth, rise, side length, light pattern.
const tails={
  altis10:[.315,.126,.218,.018,.336,'bulbs'],altis11:[.204,.129,.153,.028,.351,'taper'],
  camry7:[.296,.147,.194,.034,.379,'blocks'],camry8:[.26,.127,.15,.044,.43,'spear'],
  fit2:[.494,.134,.224,.043,.311,'stack'],fit3:[.49,.118,.231,.036,.261,'l'],
  tiida1:[.489,.15,.249,.054,.382,'stack'],focus3:[.333,.176,.211,.089,.692,'boomerang'],
  rav4xa30:[.521,.139,.226,.035,.294,'triangle'],rav4xa40:[.277,.127,.184,.036,.493,'prism'],
  crv4:[.583,.151,.231,.052,.328,'l'],crv5:[.241,.131,.136,.029,.402,'wing'],
  fit:[.228,.148,.166,.038,.297,'u'],tiida:[.453,.193,.246,.102,.401,'boomerang'],
  focus:[.284,.123,.149,.022,.427,'c'],mazda3:[.337,.144,.136,.021,.371,'rings'],
  golf:[.225,.124,.135,.003,.26,'blocks'],gr:[.345,.17,.207,.019,.263,'u'],
  altis:[.181,.116,.114,.043,.436,'wing'],camry:[.314,.137,.163,.042,.333,'c'],
  m3:[.229,.149,.171,.033,.383,'l'],c300:[.167,.152,.156,.067,.371,'prism'],
  wish:[.237,.147,.171,.045,.428,'blocks'],sienta:[.386,.146,.188,.003,.218,'pill'],
  cross:[.262,.132,.178,.024,.42,'taper'],yarisCross:[.261,.127,.146,.042,.343,'wing'],
  rav4:[.252,.137,.168,.054,.443,'hook'],crv:[.374,.146,.188,.038,.294,'tower'],
  hrv:[.36,.097,.116,.018,.346,'bar'],kicks:[.354,.19,.207,.098,.433,'boomerang'],
  nx:[.321,.106,.131,.039,.551,'spear'],glc:[.182,.138,.145,.025,.382,'arrow']
};
export function fascia({d,panel,style:id,hi,far,lod,body,belt,face,crown,width,patch,line,oval,plate,label,floor,gate}){
  const {hx:X,hz:Z,profile:[,,,,H,J]}=d,suv=d.body==='suv';
  const [rows,logo,vent]=fronts[id]||[],benz=id==='glc'||id==='c300',bmw=id==='m3';
  const toyota=id==='wish'||id==='camry',custom=toyota||benz||noses[id];
  const n=lod(32,20,8);
  const band=(end,k,a,b,h0,h1,w0,w1,o=.013)=>patch(k,abs(a-b)>.81?n:lod(12,8,4),2,
    (u,v)=>face(end,mix(a,b,u),mix(h0,h1,u)+(v-.5)*mix(w0,w1,u),o),[0,0,end]);
  const wide=(end,k,w,y,h,o)=>band(end,k,-w,w,y,y,h,h,o);
  for(const end of sides){
    if(suv&&(end<0||noses[id]))continue;
    const height=suv?.156:end>0?.05:.097;
    patch(suv?clad:gun,n,3,(u,v)=>{
      const y=floor(end*Z)+v*height;
      return face(end,(2*u-1)*(width(end*Z,y)+.005),y,.013);
    },[0,0,end]);
  }
  if(noses[id])suvFront({id,d,hi,far,face,body,belt,width,crown,patch,plate,oval,label});
  else if(benz)benzNose({id,d,hi,far,patch,face,crown,body,oval,line,belt,width,plate});
  else if(toyota)toyotaFront({id,d,hi,far,patch,face,crown,plate,label});
  else conventionalNose();
  function conventionalNose(){
    const mesh=['focus3','fit3','crv5','rav4','focus','gr','golf','mazda3'].includes(id);
    const grille=(x0)=>{
      const start=rows[0][0],stop=rows.at(-1)[0];
      const half=y=>{
        let i=1;
        while(i<rows.length-1&&rows[i][0]<y)i++;
        const [a,b]=rows[i-1],[c,e]=rows[i];
        return mix(b,e,(y-a)/(c-a));
      };
      for(let j=1;j<rows.length;j++){
        const a=rows[j-1][0],b=rows[j][0];
        patch(black,n,3,(u,v)=>{
          const y=mix(a,b,v);return face(1,x0+(2*u-1)*half(y),y,.009);
        },[0,0,1]);
      }
      if(far)return;
      const trim=['tiida','tiida1','camry7','altis10','crv4','rav4xa30'].includes(id)?chrome:id==='mazda3'?alloy:clad;
      for(const s of sides)line(trim,.009,seq(21,t=>{
        const y=mix(start,stop,t);return face(1,x0+s*half(y),y,.015);
      }));
      for(const y of [start,stop])line(trim,.007,seq(17,u=>face(1,x0+(2*u-1)*half(y),y,.015)));
      for(let i=0,y=start+.031;y<stop-.016;i++,y+=mesh?.052:.044){
        if(hi&&mesh){
          // Clip the grille pattern at the perimeter and leave the crest clear.
          const pitch=id==='rav4'?.079:.061;
          for(let j=-11;j<=11;j++){
            const x=(j+.5*(i%2))*pitch;
            if(abs(x)+pitch*.5>min(half(y-.016),half(y+.022))||abs(x)<.107&&abs(logo-y)<.074)continue;
            if(id==='focus'||id==='rav4'){
              // Staggered hexagonal cells, with a bevel on the top edge.
              const hex=(u,v)=>{
                const a=2*PI*u,r=1-.194*v;
                return face(1,x+pitch*.512*cos(a)*r,y+.028*sin(a)*r,.018-.006*v);
              };
              patch(id==='rav4'?gun:clad,6,1,hex,[0,0,1]);
            }else{
              const edge=.014;
              patch(clad,2,1,(u,v)=>face(1,x+pitch*.92*(u-.5),y+edge*abs(2*u-1)+.009*v,.017),[0,0,1]);
            }
          }
        }else band(1,clad,x0-half(y)*.97,x0+half(y)*.97,y,y,.012,.012,.018);
      }
    };
    if(!far&&id==='focus')wide(1,gun,.611,.204,.036,.019);
    if(bmw&&hi)kidneys(patch,face);
    else if(bmw)for(const s of sides)grille(s*.273);else grille(0);
    // Older cars have separate upper and lower intakes, and more chrome.
    if(['altis10','camry7','crv4'].includes(id)){
      const layers=id==='camry7'?4:id==='altis10'?2:3;
      for(let i=0;i<layers;i++){
        const t=(i+.5)/layers,y=mix(rows[0][0],rows.at(-1)[0],t);
        const w=mix(rows[0][1],rows.at(-1)[1],t);
        const thickness=id==='crv4'?.041:id==='camry7'?.028:.017;
        const bow=id==='crv4'?.042:id==='camry7'?.007:.019;
        for(const s of sides)band(1,alloy,0,s*w,y-.011,y+bow,thickness,thickness+.006,.025);
      }
    }
    if(id==='rav4xa30'){
      for(const s of sides){
        band(1,paint,s*.266,s*.352,.623,.881,.062,.036,.024);
        band(1,alloy,0,s*.321,.75,.786,.043,.038,.029);
        band(1,clad,s*.401,s*.683,.34,.421,.171,.271,.012);
      }
    }
    if(id==='tiida1'){
      wide(1,paint,.071,.665,.231,.023);
      for(const s of sides)for(let j=0;j<3;j++){
        const x=.11+j*.083;
        band(1,alloy,s*x,s*(x+.037),.56,.761,.018,.018,.028);
      }
    }
    if(['altis11','fit2','fit3','camry8','rav4xa40','focus3'].includes(id)){
      const wing=id==='fit3'||id==='rav4xa40',slope=wing?.062:id==='camry8'?.051:.019;
      for(const s of sides){
        band(1,black,0,s*.452,logo-.022,logo+slope,.182,.069,.017);
        band(1,id==='fit2'?gun:chrome,0,s*.46,logo,logo+slope,wing?.064:.028,.019,.026);
        if(id==='altis11')band(1,alloy,0,s*.422,logo-.054,logo-.008,.026,.015,.028);
        if(id==='camry8')band(1,paint,s*.066,s*.513,logo-.08,logo-.133,.059,.015,.03);
      }
    }
    if(id==='crv5')for(const s of sides){
      band(1,chrome,0,s*.532,.772,.867,.079,.029,.029);
      band(1,alloy,s*.34,s*.493,.581,.857,.028,.051,.026);
    }
    if(['altis','sienta','fit','golf','gr'].includes(id)){
      wide(1,black,.459,logo,.099,.015);
      wide(1,id==='golf'||id==='gr'?red:id==='fit'?gun:chrome,.455,logo+.02,.017,.024);
    }
    // Lower cooling opening, with separate slats, chin and corner returns.
    const low=floor(Z);
    const intake={
      altis10:[.417,.362,.243,.428,.021],camry7:[.521,.422,.248,.466,.013],
      tiida1:[.416,.391,.267,.436,.016],crv4:[.55,.462,.316,.495,.039],
      rav4xa30:[.493,.387,.296,.57,.012],crv5:[.51,.46,.318,.484,.014],
      rav4:[.573,.453,.30,.451,.024],
      focus:[.522,.432,.224,.317,.031],
      tiida:[.393,.432,.219,.386,.008]
    }[id];
    if(intake){
      const [a,b,lo,top,lift]=intake;
      const ventPoint=(u,v,o)=>{
        const t=2*u-1,x=t*(mix(a,b,v)-.043*(2*v-1)**6);
        return face(1,x,mix(lo,top,v)+lift*t**4,o);
      };
      patch(black,n,6,(u,v)=>ventPoint(u,v,.021),[0,0,1]);
      if(!far){
        for(const y of [.307,.647])
          patch(clad,n,1,(u,v)=>ventPoint(.019+.962*u,y+.074*v,.03),[0,0,1]);
        const trim=id==='rav4'?alloy:gun;
        patch(trim,n,2,(u,v)=>ventPoint(.013+.974*u,-.085+.142*v,.037),[0,0,1]);
        for(const s of sides){
          const y=lo+lift-.011;
          band(1,trim,s*(a-.05),s*(X-.139),y,low+(suv?.089:.066),.023,.011,.032);
          if(id==='rav4')patch(clad,13,3,(u,v)=>{
            const x=mix(.47-.082*v,.676,u);
            return face(1,s*x,.301+.021*u+v*(.13+.11*u),.018);
          },[0,0,1]);
        }
      }
    }
    for(const s of sides){
      if(id==='tiida')band(1,chrome,s*.185,s*.459,.462,H-.055,.039,.078,.026);
      if(id==='mazda3')band(1,chrome,s*.36,s*.685,.501,.616,.038,.009,.025);
      if(id==='focus3'){
        patch(black,9,5,(u,v)=>face(1,s*mix(.405-.096*v,.683-.318*v,u),.233+.257*v,.021),[0,0,1]);
        band(1,gun,s*.436,s*.616,.286,.286,.034,.034,.027);
        continue;
      }
      if(vent==='hex'){
        if(!far)for(const [x,y] of [[.404,.38],[.513,.38],[.458,.325],[.404,.271],[.513,.271]]){
          const [a,b,c]=face(1,s*x,y,.024);oval(drl,a,b,c,.017,.016,.009);
        }
        continue;
      }
      const base=low+(suv?.105:.113),x0=X-(vent==='tower'?.33:.309);
      const spec={
        round:[.164,.134,.009,.014],tear:[.139,.275,.058,.024],slit:[.199,.061,.012,.001],
        tower:[.174,.246,.022,.008],blade:[.177,.221,.027,.089],wing:[.228,.161,.039,.063]
      }[vent];
      const [w,h,slope,cut]=spec;
      const air=(u,v,o)=>{
        const r=vent==='round'||vent==='tear'?.44*(2*v-1)**4:.047*(2*v-1)**4;
        const x=x0+w*mix(r,1-r,u)+v*cut*(1-u);
        return face(1,s*x,base+h*v+slope*u,o);
      };
      patch(black,far?4:9,far?3:8,(u,v)=>air(u,v,.014),[s*.4,0,1]);
      if(vent==='tear')band(1,black,s*.668,s*.697,base+.15,H-.124,.075,.066,.018);
      if(!far){
        patch(vent==='blade'?chrome:gun,8,1,(u,v)=>air(.078+.815*u,.272+.108*v,.024),[s*.4,0,1]);
        if(vent==='round'||vent==='tower'||vent==='tear'||id==='camry7'){
          const [x,y,z]=air(.479,.52,.023);
          if(id==='rav4xa30'||id==='camry7')oval(alloy,x,y,z-.002,.063,.062,.014);
          oval(gun,x,y,z,.049,.046,.016);oval(glass,x,y,z+.012,.037,.035,.012);
        }
      }
    }
  }
  const rearY=J-tails[id][1];
  const bumperPlate=['mazda3','sienta','gr'].includes(id);
  const ry=suv?gate.plateY:bumperPlate?.386:J-.349;
  if(panel){
    deck({id,patch,face,oval,d},panel);
    valance({patch,d,id,face,floor});
  }
  const chromeTrim=benz||['camry','camry7','altis10','altis11','fit3'].includes(id);
  if(!suv&&!far){
    // Recess border, number plate light and a brushed lower bumper insert.
    if(!hi){
      const recess=(u,v,o)=>face(-1,(2*u-1)*mix(.235,.319,v),ry-.102+.205*v,o);
      patch(clad,18,4,(u,v)=>recess(u,v,.006),[0,0,-1]);
      patch(paint,18,4,(u,v)=>recess(.012+.976*u,.04+.891*v,.009),[0,0,-1]);
      wide(-1,chromeTrim?chrome:gun,.303,ry+.104,.016,.017);
    }
    if(benz||id==='focus'){
      const y=floor(-Z)+.087;
      patch(chromeTrim?alloy:gun,32,3,(u,v)=>{
        const x=2*u-1;
        return face(-1,x*(.523+.083*v),y+.053*v+.036*x**4,.024);
      },[0,0,-1]);
      if(benz)for(const s of sides){
        band(-1,alloy,s*.459,s*.703,y,y+.026,.073,.092,.031);
        band(-1,black,s*.473,s*.689,y,y+.026,.048,.065,.038);
      }
    }
  }
  if(['gr','glc','sienta','yarisCross'].includes(id)){
    wide(-1,black,.577,rearY+.012,id==='gr'?.175:tails[id][2]*.717,.013);

  }else if(['altis','altis11','camry7','fit3','wish','tiida'].includes(id))wide(-1,chrome,.518,rearY+.031,.028,.014);
  for(const s of sides){
    for(const end of sides){
      if(custom&&end>0)continue;
      const front=end>0,[inner,drop,height,rise,sweep,pattern]=front?eyes[id]:tails[id];
      const cap=front?H:J,y0=cap-drop;
      const rounded=['oval','pill','teardrop','bulbs'].includes(pattern),pointed=['wing','prism','boomerang','bar','spear','arrow','hook'].includes(pattern);
      const older=front&&['halogen','teardrop','projector','reflector'].includes(pattern);
      const lens=(u,v,o)=>{
        const bow=pattern==='boomerang'?-.061:pattern==='arrow'?.026:pattern==='spear'?-.027:pattern==='hook'?-.013:.007;
        const centre=y0+rise*u+(pattern==='teardrop'?-.041:bow)*sin(u*PI);
        const h=height*(pattern==='triangle'?.143+.882*u:pattern==='reflector'?.94-.246*u:rounded?.72+.28*sin(u*PI):pointed?.211+.79*u**.72:.493+.509*sin(u*PI*.739));
        const y=min(cap-.006,centre+h*(v-.5));
        const q=rounded?u+(.5-u)*.26*(2*v-1)**4:u;
        const bulge=hi?(front?.008:.013)*sin(PI*v)*sin(PI*u):0;
        return face(end,s*mix(inner,width(end*Z,y)+.004,q),y,o+bulge);
      };
      const dir=[s*.39,0,end],m=hi?32:lod(16,10,4);
      if(hi&&!front){
        const split=suv?gate.hi:d.hx*.694;
        const gap=(split-inner)/(width(-Z,y0)-inner);
        lampEdges(patch,lens,s,gap>.13&&gap<.916?gap:0,.021);
      }
      const part=(k,a,b,c,e,o)=>patch(k,m,far?1:2,(u,v)=>lens(mix(a,b,u),mix(c,e,v),o),dir);
      const disc=(k,u0,v0,rx,ry,o)=>patch(k,lod(24,14,8),2,(u,v)=>lens(u0+rx*v*cos(2*PI*u),v0+ry*v*sin(2*PI*u),o),dir);
      patch(black,m,far?2:6,(u,v)=>lens(u,v,.021),dir);
      if(hi&&front)housing(patch,lens,.021);
      patch(front?(hi?smoked:gun):hi?ruby:red,m,far?2:hi?9:5,(u,v)=>lens(.018+.969*u,.069+.861*v,.025),dir);
      if(front){
        if(older){
          // Large pre-LED reflector bowls, with an amber chamber at the tip.
          const drop=pattern==='teardrop',projector=pattern==='projector';
          part(alloy,.051,.841,.108,.894,.029);
          if(pattern==='reflector'){
            part(gun,.091,.801,.171,.839,.032);
            part(alloy,.106,.419,.239,.76,.035);
            if(hi){
              optic(patch,lens,dir,.26,.5,.132,.229,.041,'bulb');
              optic(patch,lens,dir,.634,.491,.14,.296,.04);
            }else{
              part(head,.144,.388,.311,.693,.038);
              disc(glass,.634,.491,.161,.316,.035);
              disc(head,.634,.491,.11,.214,.038);
            }
          }else{
            const bulbs=drop?[[.434,.224]]:projector?[[.254,.102],[.559,.168]]:[[.326,.156],[.618,.117]];
            for(const [u,r] of bulbs){
              if(hi){optic(patch,lens,dir,u,.523,r*.93,drop?.34:.303,.037,projector?'lens':'bulb');continue}
              disc(gun,u,.523,r,drop?.388:.342,.033);
              disc(projector?glass:chrome,u,.523,r*.903,drop?.345:.291,.036);
              disc(head,u,.523,r*.672,drop?.249:.188,.039);
            }
            if(drop)part(chrome,.278,.734,.19,.246,.043);
          }
        }else if(pattern==='oval'||pattern==='ring'){
          disc(drl,.452,.49,.276,.393,.03);
          disc(glass,.452,.49,.228,.322,.034);
          if(hi)optic(patch,lens,dir,.452,.49,.196,.289,.041);
          else disc(head,.452,.49,.137,.19,.039);
        }else{
          if(!hi)part(head,.267,.58,.311,.612,.033);
          if(pattern==='twin'){
            for(const a of [.116,.47]){
              part(drl,a,a+.251,.151,.251,.036);
              part(drl,a,a+.041,.2,.64,.037);
              part(drl,a+.214,a+.251,.2,.64,.037);
            }
          }else{
            const bottom=pattern==='wing'||pattern==='hook';
            part(drl,.03,.954,bottom?.138:.73,bottom?.287:.869,.037);
            if(pattern==='step'||pattern==='hook')part(drl,.109,.174,.195,.796,.038);
            if(pattern==='double')part(drl,.21,.792,.139,.246,.038);
          }
          if(hi){
            // Projector cups and individual rectangular LED reflectors.
            if(pattern==='double'||pattern==='triple'){
              const count=pattern==='triple'?3:4;
              for(let j=0;j<count;j++){
                const a=.211+j*.552/count,w=.477/count;
                optic(patch,lens,dir,a+w*.52+.01,.492,w*.465,.164,.035,'matrix');
              }
            }else for(const u of pattern==='twin'?[.241,.597]:[.329,.579]){
              const h=pattern==='wing'?.552:.496;
              optic(patch,lens,dir,u,h,pattern==='twin'?.067:.084,pattern==='twin'?.174:.203,.035);
            }
          }
        }
        if(hi){
          // Keep the amber reflector inside a tapered recess clear of the light guides.
          const start=older?.814:.76;
          const tip=(u,v,o)=>lens(mix(start,.961,u),.405+(v-.5)*(.146+.092*u)+.051*u,o);
          patch(black,8,2,(u,v)=>tip(u,v,.039),dir);
          patch(indicator,8,3,(u,v)=>tip(.046+.905*u,.093+.814*v,.042),dir);
        }else part(turn,.766,.953,.314,.463,.036);
      }else if(hi&&pattern==='wing'){
        // Split light pipe, smoked central chamber and separate clear lenses.
        part(gun,.134,.938,.238,.68,.031);
        part(tail,.024,.974,.685,.856,.035);
        part(tail,.362,.957,.118,.241,.035);
        part(tail,.851,.957,.211,.724,.036);
        part(alloy,.197,.48,.317,.54,.037);
        part(22,.539,.807,.317,.54,.037);
        for(let i=0;i<5;i++)part(black,.54+i*.054,.547+i*.054,.323,.537,.039);
      }else if(pattern==='stack'){
        const round=id==='fit2';
        if(round){
          disc(tail,.523,.639,.351,.284,.029);
          disc(red,.523,.639,.219,.152,.033);
        }else part(tail,.091,.974,.497,.836,.033);
        part(alloy,.104,.914,.19,.382,.032);
        part(turn,.577,.861,.205,.346,.036);
      }else if(pattern==='triangle'){
        part(tail,.081,.956,.573,.844,.031);
        part(alloy,.343,.944,.257,.49,.034);
        part(turn,.688,.901,.281,.478,.039);
      }else if(pattern==='bulbs'){
        for(const u of [.31,.677]){
          disc(black,u,.559,.197,.294,.032);
          disc(tail,u,.559,.17,.244,.036);
          disc(red,u,.559,.091,.139,.039);
        }
        part(alloy,.157,.855,.103,.254,.032);
        part(turn,.604,.844,.122,.227,.037);
      }else if(pattern==='tower'){
        part(tail,.044,.955,.619,.805,.036);
        part(tail,.837,.956,.174,.853,.036);
        for(let j=0;j<3;j++)part(tail,.221+j*.197,.338+j*.197,.344,.547,.034);
        part(turn,.115,.719,.169,.293,.036);
      }else if(pattern==='spear'||pattern==='hook'){
        part(tail,.011,.981,.642,.829,.035);
        patch(tail,m,2,(u,v)=>lens(.263+.684*u,.612-.436*u+.147*v,.036),dir);
        part(turn,.591,.941,.377,.49,.038);
      }else if(pattern==='arrow'||pattern==='taper'){
        for(let j=0;j<2;j++){
          const a=.075+.421*j;
          patch(tail,m,2,(u,v)=>lens(a+.347*u,.341+.37*u+.14*v,.036),dir);
          part(tail,a,a+.341,.258,.397,.035);
        }
        part(turn,.14,.879,.089,.204,.038);
      }else if(pattern==='rings'||pattern==='pill'){
        for(const u of pattern==='rings'?[.268,.732]:[.52]){
          const r=pattern==='rings'?.174:.356;
          disc(tail,u,.5,r,.374,.033);disc(black,u,.5,r*.738,.253,.037);disc(turn,u,.5,r*.453,.088,.04);
        }
      }else if(pattern==='blocks'){
        for(let j=0;j<5;j++)part(tail,.056+.183*j,.204+.183*j,.264+.067*j,.835,.033);
        part(turn,.203,.647,.188,.314,.034);
      }else{
        part(tail,.035,.972,.71,.868,.033);
        if(['l','bar','prism','c'].includes(pattern))part(tail,.841,.948,.193,.776,.034);
        if(['u','c','boomerang','prism'].includes(pattern))part(tail,.144,.922,.133,.257,.033);
        if(pattern==='u'||pattern==='boomerang')part(tail,.084,.173,.171,.776,.034);
        if(pattern==='prism')part(tail,.252,.736,.411,.547,.034);
        part(turn,.32,.736,.321,.431,.036);
      }
      if(hi&&!front&&['c','u','l','prism','boomerang','bar'].includes(pattern)){
        const start=.321,v=.326;
        part(black,start,start+.331,v-.048,v+.16,.038);
        part(22,start+.012,start+.317,v,v+.114,.042);
        for(let j=0;j<4;j++)part(gun,start+.068+.061*j,start+.074+.061*j,v,v+.114,.045);
      }
      const side=(u,v,o)=>{
        const y1=lens(1,v,.021)[1],z=end*(Z-sweep*u);
        const rise=!front&&id==='kicks'?.091:!front&&id==='nx'?.08:.044;
        const y=mix(y1,belt(z)-rise+.022*(v-.5),u);
        if(hi&&front){
          // Start at the exact outboard perimeter, including rounded apertures.
          // Blend into the fender tangent without a sliver of exposed paint.
          const q=lens(1,v,.021+o-.011),t=min(1,u*5);
          const p=body(s,z,y,o);
          p[2]+=.022-.021*u;
          return p.map((a,i)=>mix(q[i],a,t*(2-t)));
        }
        const p=body(s,z,y,o);
        p[2]+=end*(.022-.021*u);
        return p;
      };
      if(hi&&front){
        const direction=[s,0,.34];
        patch(black,m,8,(u,v)=>side(u,v,.011),direction);
        patch(smoked,m,8,(u,v)=>side(.961*u,.063+.861*v,.014),direction);
        const lower=pattern==='wing'||pattern==='hook';
        const lit=!older&&!rounded&&pattern!=='ring'&&pattern!=='twin';
        const guide=(u,v)=>side(.035+.819*u,mix(lower?.21:.79,.718,u)+(.131-.056*u)*(v-.5),.018);
        patch(lit?drl:alloy,24,2,guide,direction);
      }else{
        patch(front?gun:hi?ruby:red,m,3,(u,v)=>side(u,v,.011),[s,0,end*.34]);
        if(!far)patch(front?(older?alloy:drl):tail,m,1,(u,v)=>side(u,.713+.142*v,.016),[s,0,end*.34]);
      }
    }
    if(!suv&&!hi)band(-1,red,s*(X-.347),s*(X-.175),floor(-Z)+.126,floor(-Z)+.156,.022,.036,.019);
    if(id==='sienta')band(-1,black,.713*s,.625*s,rearY-.05,.38,.127,.068,.013);
    if(!far&&!suv){
      const tips=id==='m3'?[.368,.513]:['gr','golf','focus','mazda3','camry'].includes(id)?[.539]:[];
      for(const a of tips){
        const x=s*a,y=floor(-Z)+.067,z=face(-1,x,y)[2];
        if(hi){exhaust(patch,x,y,z-.047);continue}
        oval(chrome,x,y,z-.009,.068,.054,.052);oval(black,x,y,z-.048,.056,.043,.021);
      }
      if(hi)continue;
      const base=bumperPlate?.547:J-.497;
      line(clad,.0037,seq(17,t=>face(-1,s*(.587+.056*t),mix(base,rearY-.092,t),.006)));
      line(clad,.0037,seq(18,t=>face(-1,s*.587*t,base+.009*t,.006)));
    }
  }
  if(!far){
    for(const end of sides){
      if(end>0&&custom)continue;
      if(end<0&&(id==='nx'||id==='rav4xa30'))continue;
      const y=end>0?logo:rearY+(id==='hrv'?-.014:.007),w=end>0&&benz?.204:bmw?.094:.142;
      const z=face(end,0,y,.031)[2];
      if(end>0&&hi){crest({patch,label,d},y,z+.009);continue}
      oval(black,0,y,z-end*.009,w*.51,w*(benz?.474:.37),.016);
      label(6,0,y,z+end*.009,w,benz?w*.959:w*.741,end);
    }
    if(panel){
      const y=rearY-.097;
      patch((u,v)=>[u,v,31,16],20,3,(u,v)=>face(-1,.448-(u-.5)*.207,y+(v-.5)*.038,.011),[0,0,-1]);
    }else if(!suv)label(31,0,rearY-.087,face(-1,0,rearY-.087,.006)[2],.371,.038,-1);
  }
  const fy=suv?.491:['fit','fit2','fit3','sienta','wish','gr','golf','focus3','altis10','camry7','camry8','tiida1'].includes(id)?.337:.399;
  if(!custom)plate(1,fy,face(1,0,fy,hi?.034:.021)[2]);
  plate(-1,ry,face(-1,0,ry,hi?.012:.02)[2]);
}
