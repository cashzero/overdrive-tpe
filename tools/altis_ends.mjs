// Corolla Altis E210 的車頭與車尾。輪廓由實車照片反推成 (q,h) 座標，定義見 surface.mjs。
import {track,sat,smooth,mix,sideOf,within,inside,outline} from './surface.mjs';
import {optic,compactOptic} from './optics.mjs';
import {crest} from './crest.mjs';
const {abs,min,max,sin,PI}=Math;
const black=[.006,.007,.009,31],smoke=[.012,.012,.014,31],dark=[.004,.005,.007,3],trim=[.03,.033,.037,31];
const chrome=2,satin=27,tail=5,turn=[.5,.5,-1,8],drl=18; // turn：近、遠景用的透明殼方向燈，閃爍時才呈橘色

// ───────── 車尾 ─────────
// 保桿肩線：上方是往內收的斜面，下方鼓出。
const shoulder=outline([[1.02,.875],[.914,.788],[.881,.75],[.846,.697],[.819,.657,.02],[.782,.652],[.682,.657],[.545,.662,.02],[.505,.633,.02],[.361,.629],[.18,.635],[0,.637],[-.18,.635],[-.3,.632]],false,.02);
// 反光片上方的拱形內凹。
const scoop=outline([[.44,.615],[.555,.613],[.652,.607],[.738,.595],[.778,.573],[.799,.542],[.813,.492],[.822,.442],[.832,.40],[.832,.343,.036],[.72,.345]],false,.012).filter(([q,h],i,a)=>h>.3435||q>.75);
const lipTop=outline([[.832,.343],[.72,.345],[.6,.344],[.547,.355],[.488,.38],[.373,.394],[.195,.402],[0,.406],[-.195,.402],[-.3,.398]],false,.02);
const recess=[...scoop,...lipTop.filter(([q])=>q<.75),[-.3,.62]];
const recessEdge=recess.slice(0,-1);
const rear={
  start:1.70,join:1.60,lid:1.80,ref:[.6],
  depth:track([[.16,2.21],[.26,2.262],[.33,2.296],[.42,2.303],[.6,2.306],[.7,2.298],[.8,2.282],[.92,2.268],[1.0,2.262],[1.06,2.264]]),
  power:track([[.25,3.5],[.42,3.05],[.66,2.75],[.85,2.4],[1.05,2.25]]),
  foot:track([[0,.337],[.33,.334],[.47,.322],[.57,.289],[.8,.284],[.95,.281],[1.15,.259],[1.3,.25]]),
  roll:(q,k)=>{const t=smooth((k.qOf(1.80)-q)/.2),f=smooth((q-.62)/.14);return [mix(.013,.085,f)*t,mix(.026,.13,f)*t]},
  press(q,h){
    let d=0;
    if(h>.6&&q<1.03){
      const [s]=sideOf(shoulder,q,h),a=q>.9?1-smooth((q-.9)/.12):1;
      if(s<0)d-=a*.027*(1-(1-sat(-s/.075))**2);
    }
    if(q<1.02&&h<.66){
      // 反光片所在的內凹：外側是陡牆，往車尾中央漸淡，底部接下唇朝上的窄面。
      const e=abs(sideOf(recessEdge,q,h)[0]);
      if(inside(recess,q,h)){
        const w=smooth((q-.40)/.26),ramp=sat((.6-h)/.17);
        d-=.024*mix(ramp*ramp,1,w)*(1-(1-sat(e/.024))**2);
      }else if(h<.42)d+=.005*(1-(1-sat(e/.045))**2)*smooth((.42-h)/.08)*smooth((1.02-q)/.17);
    }
    // 車牌周圍的廂蓋淺凹。
    d-=.008*(1-smooth((q-.34)/.16))*smooth((h-.69)/.07)*(1-smooth((h-.85)/.075));
    return d;
  }
};
const lampR=[[1.125,.893,.004],[1.075,.942],[1.034,.968],[.992,.983],[.917,.993],[.835,.993],[.763,.990],[.696,.987],[.571,.980],[.438,.975],[.338,.969,.012],[.297,.944,0],
  [.345,.918],[.426,.889],[.502,.856],[.539,.842,.02],[.62,.842],[.70,.8425],[.80,.8425],[.859,.846],[.952,.861],[1.042,.881]];
const redOut=[[.345,.954],[.523,.954],[.661,.951],[.741,.950],[.815,.952],[.846,.946],[.863,.926],[.875,.893],[.887,.852]];
const redIn=[[.345,.942],[.434,.930],[.555,.926],[.674,.9205],[.72,.920],[.764,.916],[.785,.903],[.797,.882],[.812,.846]];
const garnishTop=[[0,.950,0],[.299,.949,.03],[.388,.916],[.466,.884],[.519,.863],[.549,.856],[.626,.857],[.778,.857]];
const garnishLow=[[0,.927,0],[.297,.928,.03],[.345,.912],[.426,.884],[.502,.849],[.539,.834,.02],[.687,.837],[.774,.8385]];
const reverseA=[[.777,.880,.003],[.764,.909,.006],[.745,.914],[.662,.9155,.002],[.654,.866,.002],[.782,.864,.003]];
const reverseB=[[.640,.918,.002],[.545,.921,.002],[.582,.902],[.624,.893],[.634,.893,.002]];
const cellR=[[.632,.887,.002],[.578,.888],[.535,.909],[.474,.925,.003],[.462,.919,.003],[.523,.884],[.568,.872],[.627,.872,.002]];
const reflectorR=[[.806,.401,.004],[.665,.405],[.523,.397,.001],[.553,.386],[.579,.377],[.625,.371],[.756,.370],[.806,.372,.006]];
const splitR=[[.697,.990],[.684,.969],[.667,.951],[.649,.915],[.643,.876],[.628,.837]];

// 倒車雷達：與車身同色，外圍一圈細縫。
const sensor=(kit,skin,q,h)=>{
  kit.panel(trim,skin,[kit.disc(q,h,.0112,14)],{off:.0010,tol:.01});
  kit.panel(0,skin,[kit.disc(q,h,.0092,12)],{off:.0016,tol:.01});
};

function rearEnd(c){
  const {kit,skins,frame,deck,d,patch,label,plate,oval,mesh}=c,{M,hi,far,lod,up}=kit,skin=skins.rear;
  const L=(p,closed=true,o)=>kit.line(p,{closed,...o});
  const lamp=L(lampR);
  // 取中線右半邊，最後一點剛好落在中線。
  const cut=(l,f)=>{const i=l.findIndex(p=>p[0]<=1e-6),r=l.slice(0,i).filter(f).map(p=>[...p]),a=l[i-1],b=l[i];return [...r,[0,mix(a[1],b[1],a[0]/(a[0]-b[0]||1))]]};
  const folds=[{line:cut(shoulder,([q])=>q<.955&&q>=0),rows:[-.040,-.024,-.012,-.004,.004,.014],near:[-.038,-.005,.012]},
    {line:cut(recessEdge,([q])=>q>=0&&(q>.50||recessEdge.findIndex(p=>p[0]===q)>scoop.length*.5)),rows:[-.024,-.013,-.0045,.0045,.013],near:[-.024,-.002,.010],step:.03}];
  kit.panel(0,skin,[frame('rear'),lamp],{folds,seeds:c.rollRows('rear'),quiet:c.inRoll('rear')});
  const trunk=deck('rear');
  // 燈殼：車身開孔翻邊、黑色間隙、內凹燈座，再放導光體。
  if(hi){
    kit.sweep(0,skin,lamp,[[0,0,0],[.0012,.0013,.55],[.0018,.007,.95]]);
    kit.sweep(dark,skin,lamp,[[.0016,.006,0],[.008,.0075,0]]);
  }
  const lens=L(lampR.map(p=>p),true),inner=hi?kit.inset(lens,.0032):lens;
  const well=(q,h)=>-(.0022+.015*smooth(within(inner,q,h)/.016));
  kit.panel(M((q,h)=>{
    const t=smooth((q-.80)/.1)*smooth((1.09-q)/.18)*smooth((.99-h)/.03);
    return [mix(.010,.052,t),mix(.010,.005,t),mix(.012,.007,t),31];
  },1),skin,[inner],{off:hi?well:.002,tol:.003,bend:.5});
  const tube=(u,v)=>[u,v,-1,tail];
  kit.strip(tube,skin,redOut,redIn,{off:up(-.0075),crown:.004,wall:[[.16,.003,.004,31],.0175]});
  if(!far){
    const cell=(path,k,near)=>{
      const p=L(path),q0=min(...p.map(a=>a[0])),q1=max(...p.map(a=>a[0])),h0=min(...p.map(a=>a[1])),h1=max(...p.map(a=>a[1]));
      kit.panel(hi?k((q)=>(q-q0)/(q1-q0),(h)=>(h-h0)/(h1-h0)):near,skin,[p],{off:up(-.008),tol:.003,bend:.5});
      if(hi)kit.sweep([.07,.075,.08,31],skin,p,[[0,.008,-.6],[-.0012,.0175,-.95]]);
    };
    cell(reverseA,(u,v)=>(q,h)=>[.5,v(h),-9,22],turn);
    cell(reverseB,(u,v)=>(q,h)=>[.5,v(h),5,32],9);
    if(hi)cell(cellR,(u,v)=>(q,h)=>[.034,.037,.042,31],10);
    if(hi)for(const h of [.8745,.8905])kit.ribbon([.02,.022,.025,31],skin,L([[.66,h],[.779,h-.003]],false),.0028,{off:-.0062});
  }else kit.panel(turn,skin,[L(reverseA)],{off:up(0,1)});
  // 鍍鉻飾條從外側燈下緣一路收上來，橫過整個廂蓋。
  kit.strip(chrome,skin,garnishTop,garnishLow,{off:up(.003,1),crown:.005,wall:[chrome,.006]});
  if(hi)kit.ribbon(dark,skin,L(splitR,false),.0055,{off:-.0015});else if(!far)kit.ribbon(dark,skin,L(splitR,false),.009,{off:up(0,1)});
  // 廂蓋、保桿與葉子板的板件縫。
  const onLid=skin.trail(outline([[.594,1.745],[.602,1.86],[.604,1.93]],false,.02)).reverse();
  if(!far&&onLid.length)kit.seam(skin.over,[[.697,.988],[.706,1.012],[.735,1.05],...onLid],{longest:.03});
  kit.seam(skin,[[.629,.838],[.609,.803],[.576,.752],[.547,.702],[.522,.672],[.488,.660],[.42,.6575],[.3,.658],[.177,.663],[.0,.667]]);
  kit.seam(skin,[[1.124,.892],[1.174,.846],[1.242,.773],[1.373,.662],[1.413,.617]],{side:1});
  // 反光片與導光片同一種稜鏡材質。
  const ref=L(reflectorR,true,{longest:lod(.04,.2,.5)});
  kit.panel(M((q,h)=>[(q-.52)/.29,(h-.37)/.035,0,21],[.30,.006,.009,3]),skin,[ref],{off:hi?(q,h)=>.0045+.0018*sat(within(ref,q,h)/.012):up(0),tol:.003,seeds:kit.along([[.785,.387],[.58,.389]],[0],.03)});
  if(hi)kit.sweep(dark,skin,ref,[[0,-.0045,-.6],[-.002,.003,-.9]]);
  if(!far){
    for(const q of [.262,.70])if(hi)sensor(kit,skin,q,.557);
    kit.panel(M([.04,.042,.046,31],dark),skin,[L([[.0,.927,0],[.12,.927,.004],[.112,.917,.004],[0,.917,0]])],{off:up(.007),tol:.01});
  }
  // 後保桿下方的深色擋板，低角度時不會看穿到底盤。
  kit.apron(dark,skin,rear.foot,.30,.028);
  const zp=skin.point(0,.833).p[2];
  plate(-1,.833,zp+.004,false);
  const zb=skin.point(0,1.0).p[2]-.006;
  if(hi)crest({patch:c.turned(zb),label,d},1.0,zb,[.056,.038],32);
  else if(!far){oval(dark,0,1.0,zb+.006,.056,.038,.012);label(6,0,1.0,zb-.008,.111,.076,-1)}
  if(!far)kit.decal(skin,(u,v)=>[mix(.415,.25,u),mix(.717,.747,v)+.022*u],(u,v)=>[u,v,31,16],.004);
}

// ───────── 車頭 ─────────
const hoodCut=[[0,.746],[.053,.747],[.14,.756],[.319,.779],[.469,.790],[.641,.800],[.797,.810],[.945,.821],[1.123,.833],[1.346,.847,0]];
const lampTop=[[1.346,.847,0],[1.119,.823],[.944,.8075],[.848,.795],[.798,.783],[.696,.762],[.632,.749,0]];
const lampLow=[[1.346,.847,0],[1.221,.798],[1.089,.748],[1.022,.721],[.965,.703],[.920,.693],[.879,.690],[.788,.690],[.693,.690],[.566,.682,.004],[.553,.686,.004],[.594,.718],[.632,.749,0]];
const maskLow=[[.632,.749,0],[.487,.732],[.348,.715],[.185,.692,.02],[.136,.665],[.105,.634],[.073,.612,.02],[0,.605]];
const wingTop=[[.076,.641],[.110,.698],[.124,.716,.012],[.338,.746],[.526,.762],[.694,.779],[.805,.788]];
const wingLow=[[.092,.641],[.137,.685],[.152,.703,.012],[.342,.731],[.527,.751],[.695,.769],[.805,.786]];
const grille=[[0,.578],[.13,.580],[.257,.585],[.338,.592],[.405,.606,.03],[.477,.591],[.536,.561],[.583,.522],[.643,.463],[.687,.405],[.722,.354,.008],[.644,.335],[.565,.316],[.477,.308],[.232,.303],[0,.303]];
const bezelOut=[[.724,.646,0],[.785,.638],[.849,.630],[.890,.617],[.916,.590],[.940,.540],[.984,.446],[1.013,.365],[1.018,.325],[.997,.293],[.955,.280],[.893,.283],[.783,.293],[.719,.301,.003]];
const bezelIn=[[.722,.312,.003],[.823,.309],[.922,.301],[.960,.306],[.980,.330],[.974,.383],[.943,.457],[.914,.550],[.897,.588],[.874,.608],[.823,.621],[.759,.633],[.724,.646,0]];
const guides=[
  [[[.583,.690],[.662,.6965],[.684,.701],[.704,.713],[.722,.728],[.749,.749]],[[.583,.7015],[.655,.7055],[.676,.710],[.692,.720],[.709,.734],[.729,.749]]],
  [[[.701,.6985],[.770,.7005],[.797,.712],[.826,.742],[.858,.768]],[[.701,.710],[.758,.7095],[.783,.719],[.812,.746],[.840,.768]]],
  [[[.797,.701],[.894,.700],[.922,.703],[.952,.717],[.986,.746],[1.020,.761],[1.062,.770]],[[.797,.712],[.888,.711],[.915,.715],[.943,.728],[.974,.757],[1.010,.776],[1.052,.781]]]];
const cheek=[...outline(bezelIn,false,.02),[.60,.66],[.60,.30]];
const front={
  start:1.755,join:1.45,lid:1.45,deckTo:1.2,ref:[.5],
  depth:track([[.16,2.25],[.25,2.296],[.30,2.313],[.40,2.310],[.58,2.313],[.68,2.303],[.75,2.275],[.85,2.225]]),
  power:track([[.25,4.3],[.45,4.2],[.65,3.4],[.78,2.9]]),
  foot:track([[0,.262],[.47,.262],[.555,.260],[.632,.238],[.824,.240],[.958,.212],[1.053,.194],[1.319,.189]]),
  roll:(q,k)=>{const t=smooth((k.qOf(1.48)-q)/.25);return [mix(.024,.05,smooth((q-.4)/.4))*t,.085*t]},
  press(q,h){
    let d=0;
    // 鍍鉻框內側往內收，框本身就是保桿轉角的折面。
    if(q>.62&&q<1.03&&h>.26&&h<.67){
      if(inside(cheek,q,h)){const e=abs(sideOf(bezelInLine,q,h)[0]);d-=.022*(1-smooth(e/.17))*smooth((q-.73)/.12)}
      else if(inside(bezelPoly,q,h)){
        const a=abs(sideOf(bezelInLine,q,h)[0]),b=abs(sideOf(bezelOutLine,q,h)[0]);
        d-=.022*smooth((q-.73)/.12)*b/(a+b+1e-6);
      }
    }
    // 上緣黑色飾帶與下唇之間的車身略為鼓出。
    if(q<.62)d+=.006*smooth((h-.585)/.03)*smooth((.70-h)/.05)*smooth((.62-q)/.2);
    return d;
  }
};
const bezelInLine=outline(bezelIn,false,.02),bezelOutLine=outline(bezelOut,false,.02),bezelPoly=[...bezelOutLine,...bezelInLine];

function frontEnd(c){
  const {kit,skins,frame,deck,d,patch,label,plate,oval}=c,{M,hi,far,lod,up}=kit,skin=skins.front;
  const L=(p,closed=true,o)=>kit.line(p,{closed,...o});
  const cutTop=L(hoodCut,false),low=L(lampLow,false),mask=L(maskLow,false),mouth=L(grille,false);
  // 開孔依序：引擎蓋下緣 → 頭燈 → 黑色飾帶 → 水箱罩。
  const upper=[...cutTop,...low.slice(1),...mask.slice(1)];
  const bezel=L([...bezelOut,...bezelIn.slice(0,-1)].map((p,i,a)=>i===a.length-1?p:p));
  const fog=L([[.857,.366],[.862,.392],[.882,.411],[.93,.418],[.958,.410],[.976,.381],[.980,.332,.006],[.955,.318],[.905,.327],[.873,.343]]);
  kit.panel(0,skin,[frame('front',[upper,mouth]),bezel,fog],{quiet:c.inRoll('front'),seeds:[...c.rollRows('front'),...kit.along(outline([[.70,.675],[.85,.655],[.93,.62],[.98,.52],[1.03,.40],[1.04,.30]],false,.02),[0],.07)]});
  const hood=deck('front');
  const lip=[[0,0,0],[.0012,.0013,.55],[.0018,.008,.95]],shade=[[.0016,.007,0],[.009,.008,0]];
  if(hi)for(const p of [upper,mouth]){const r=[...p].reverse();kit.sweep(0,skin,r,lip,{closed:false});kit.sweep(dark,skin,r,shade,{closed:false})}
  // 引擎蓋下的亮黑飾帶，與頭燈共用同一個開孔。
  const top=L(lampTop,false);
  const bandEdge=[...cutTop.map(([q,h])=>[q,h-M(.0035,0)*sat((1.33-q)/.03)]),...top.slice(1),...mask.slice(1).map(([q,h])=>[q,h+M(.003,0)])];
  kit.panel(M(black,1),skin,[bandEdge],{off:hi?-.0025:.001,tol:.003,bend:.4});
  // 頭燈。
  const lens=ccwLoop([...low.slice(0,-1),...[...top].reverse().slice(0,-1)]),inner=hi?kit.inset(lens,.003):lens;
  kit.panel(M((q,h)=>{const t=smooth((q-1.02)/.2);return [mix(.013,.045,t),mix(.014,.047,t),mix(.017,.052,t),31]},1),skin,[inner],
    {off:hi?(q,h)=>-(.002+.024*smooth(within(inner,q,h)/.02)):.002,tol:.003,bend:.5});
  for(const [a,b] of guides)kit.strip((u,v)=>[u,v,-1,drl],skin,b,a,{off:up(-.009),crown:.0035,wall:[[.20,.215,.23,31],.025]});
  for(const s of [-1,1]){
    const face=(x,y,o)=>{const v=skin.point(x,y);return [s*(v.p[0]+o*v.n[0]),v.p[1]+o*v.n[1],v.p[2]+o*v.n[2]]},dir=[s*.5,0,1];
    if(hi){
      // 投射燈：黑色燈座中央一顆凸透鏡。
      const ring=(k,r0,o0,r1,o1)=>patch(k,22,1,(u,v)=>{const a=2*PI*u,r=mix(r0,r1,v);return face(.940+.033*r*Math.cos(a),.757+.026*r*sin(a),mix(o0,o1,v))},dir);
      ring([.02,.022,.026,31],1.12,-.024,1,-.011);ring([.09,.095,.10,31],1,-.011,.9,-.010);ring(dark,.9,-.010,.82,-.015);
      patch((u,v)=>[.5+.5*v*Math.cos(2*PI*u),.5+.5*v*sin(2*PI*u),1,4],22,4,(u,v)=>{const a=2*PI*u;return face(.940+.027*v*Math.cos(a),.757+.0213*v*sin(a),-.015+.010*(1-v*v))},dir);
      optic(patch,face,dir,.783,.740,.030,.017,-.014,'matrix',12);
      optic(patch,face,dir,.672,.727,.020,.012,-.014,'matrix',12);
      optic(patch,face,dir,.944,.368,.021,.021,-.012,'lens',18);
    }
  }
  if(!hi){
    compactOptic(kit,skin,.940,.757,.033,.026,'lens');
    if(!far){
      compactOptic(kit,skin,.783,.740,.030,.017,'matrix',false);
      compactOptic(kit,skin,.672,.727,.020,.012,'matrix',false);
    }
  }
  const signal=L([[.655,.721,.003],[.70,.731],[.715,.744,.003],[.72,.7555,.003],[.668,.748,.003]].map(([q,h,r])=>[q+.16,h+.018,r]));
  if(hi)kit.panel((q,h)=>[(q-.81)/.07,(h-.74)/.035,1,22],skin,[signal],{off:-.017,tol:.01});
  else kit.panel(turn,skin,[L([[.815,.739],[.86,.749],[.88,.7735],[.828,.766]])],{off:up(0)});
  // 廠徽兩側的鍍鉻翼。
  if(!far){
    kit.strip(chrome,skin,wingTop,wingLow,{off:up(.0025),crown:.004,wall:[chrome,.004]});
  }else kit.strip(chrome,skin,[[.11,.722],[.34,.752],[.72,.786]],[[.13,.690],[.34,.726],[.72,.768]],{off:up(0)});
  // 水箱罩：深色底板、上緣亮黑飾板、十條橫柵。
  const mouthLoop=[...mouth];
  kit.panel(dark,skin,[mouthLoop],{off:hi?(q,h)=>-(.006+.042*smooth(within(mouthEdge,q,h)/.035)):-.004,tol:.008,bend:9});
  const half=h=>{let r=0;for(let i=1;i<mouth.length;i++){const [a,b]=mouth[i-1],[e,f]=mouth[i];if((b>h)!==(f>h))r=max(r,a+(e-a)*(h-b)/(f-b))}return r};
  const rows=lod(10,6,3);
  for(let i=0;i<rows;i++){
    const h=mix(.314,.522,(i+.3)/rows),w=half(h+.004)-.006,path=L([[0,h],[w*.35,h+.001],[w*.7,h+.004],[w,h+.008]],false,{longest:lod(.14,.25,.5)});
    kit.sweep(M([.030,.033,.038,31],10),skin,path,hi?[[0,.020,-.55],[.0045,.013,0],[.0095,.0145,.45],[.012,.036,.8]]:[[0,.002,0],[.009,-.001,.2]],{closed:false});
  }
  const brow=L([[0,.577,0],[.13,.579],[.257,.584],[.338,.590],[.405,.604,.03],[.474,.589],[.530,.561],[.577,.520],[.640,.459],[.683,.402],[.713,.357,.004],[.696,.353,.004],[.655,.415],[.610,.468],[.545,.512],[.46,.527],[.3,.527],[0,.522,0]]);
  kit.panel(M(black,1),skin,[brow],{off:hi?(q,h)=>-(.004+.016*sat((.578-h)/.05)):.001,tol:.003,bend:.4});
  // 保桿轉角的鍍鉻框，沿折面走。
  kit.strip(M(satin,chrome),skin,bezelOut,[...bezelIn].reverse(),{off:up(.001),crown:.007,wall:[satin,.006]});
  if(hi)kit.sweep(0,skin,fog,lip);
  kit.panel(M([.012,.013,.015,31],dark),skin,[fog],{off:hi?(q,h)=>-(.005+.02*smooth(within(fog,q,h)/.03)):.001,tol:.006,bend:.8});
  if(!hi&&!far)kit.panel(1,skin,[kit.disc(.94,.367,.022,8)],{off:up(0),tol:.02});
  // 下方進氣隔板與底部擋板。
  kit.apron(dark,skin,front.foot,.34,.02);
  kit.seam(skin,[[1.215,.797],[1.30,.754],[1.373,.713],[1.462,.657]],{side:1});
  // 引擎蓋側縫由燈尾一路走到 A 柱根部。
  const onHood=skin.trail(outline([[.727,1.235],[.742,1.30],[.765,1.38],[.792,1.45]],false,.02)).reverse();
  if(!far)kit.seam(skin.over,[[1.345,.848],[1.416,.862],[1.462,.878],...onHood],{longest:.05});
  if(hi)sensor(kit,skin,.789,.546);
  const zp=skin.point(0,.438).p[2];
  if(!far)kit.panel(M([.017,.019,.022,31],dark),skin,[L([[0,.525,0],[.225,.527,.006],[.222,.352,.006],[0,.35,0]])],{off:up(.003),tol:.01});
  plate(1,.438,zp-.002,false);
  const zb=skin.point(0,.676).p[2];
  if(hi)crest({patch,label,d},.676,zb+.004,[.067,.047],36);
  else if(!far){oval(dark,0,.676,zb,.067,.047,.012);label(6,0,.676,zb+.014,.133,.093,1)}
  return hood;
}
const mouthEdge=[...outline(grille,false,.02),[-.3,.303],[-.3,.578]];
const ccwLoop=p=>p;

export const altis={
  rear,front,
  taper:(z,y)=>.035*smooth((-z-1.2)/.55)*smooth((y-.70)/.22)+.03*smooth((z-1.25)/.5)*smooth((y-.66)/.2),
  stations(s,{br}){
    s[1]=[-2.2,1.018,1.052];s[2]=[-2.0,br+.004,1.066];
  },
  draw(c){
    rearEnd(c);frontEnd(c);
    const side=c.flank();
    // 加油蓋只在左側。
    c.kit.seam(side,[[-1.422,1.014],[-1.45,1.021],[-1.59,1.018],[-1.609,1.006],[-1.604,.93],[-1.588,.899],[-1.56,.892],[-1.45,.890],[-1.422,.902],[-1.412,.94],[-1.415,.995],[-1.422,1.014]],{only:1,side:1});
  }
};
