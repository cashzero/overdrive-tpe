// Corolla Cross XG10 的車頭與車尾。輪廓由實車照片反推成 (q,h) 座標，定義見 surface.mjs。
// 掀背車尾是一張從保桿包到車頂的曲面，D 柱與後窗都在上面。
import {track,sat,smooth,mix,sideOf,within,inside,outline} from './surface.mjs';
import {optic,compactOptic} from './optics.mjs';
import {crest} from './crest.mjs';
const {abs,min,max,sin,cos,PI}=Math;

const black=[.006,.007,.009,31],smoke=[.012,.012,.014,31],dark=[.004,.005,.007,3],clad=[.029,.035,.041,3],gloss=[.017,.019,.022,31];
const chrome=2,satin=27,tail=5,turn=[.5,.5,-1,8],drl=18; // turn：近、遠景用的透明殼方向燈，閃爍時才呈橘色

// ───────── 車尾 ─────────
// 尾門下緣也是保桿上緣，繞過轉角後斜降到輪拱。
const bumperTop=[[0,.697,0],[.27,.701],[.54,.700],[.639,.701],[.743,.689],[.855,.644],[.911,.593],[.968,.532],[1.012,.485,.03],[1.08,.476]];
const bumperLine=outline([[-.3,.695],...bumperTop],false,.02);
// 反光片內側的凹面：外緣是反光片，上緣往車尾中央淡出。
const pocket=outline([[.47,.606],[.56,.602],[.674,.590],[.782,.574,.03],[.888,.440,.03],[.80,.422],[.70,.422]],false,.014);
const pocketPoly=[...pocket,[.60,.44],[.47,.56]];
// 車牌區上緣的字板與兩側斜面。
const recess=outline([[.56,.68],[.475,.765],[.345,.948,.02],[.187,.953],[0,.955],[-.187,.953],[-.3,.95]],false,.014);
const recessPoly=[...recess,[-.3,.68]];
const bandTop=outline([[.36,.945],[.318,.972],[.279,.995],[.250,1.003],[.187,1.006],[0,1.010],[-.187,1.006],[-.3,1.0]],false,.014);
const lean=z=>.40*smooth((-z-.45)/1.02);
const rear={
  start:1.52,join:1.47,lid:1.47,tall:true,ref:[.9],
  // 左右對稱點聯立求得的控制點：玻璃下角 (.603,1.214,-1.843)、尾門下角 (.610,.701,-2.082)、飾板角 (.466,.527,-2.130)。
  depth:track([[.2,2.04],[.36,2.08],[.45,2.108],[.6,2.128],[.75,2.128],[.85,2.124],[1.0,2.112],[1.06,2.099],[1.11,2.072],[1.17,2.02],[1.25,1.945],[1.34,1.855],[1.43,1.755],[1.48,1.67],[1.56,1.55]]),
  power:track([[.3,2.6],[.6,3.2],[.70,3.4],[.95,3.2],[1.08,2.8],[1.2,2.35],[1.5,2.4]]),
  foot:track([[0,.436],[.3,.428],[.62,.396],[.75,.379],[.9,.369],[1.1,.362],[1.4,.36]]),
  // 腰線以上沿用車頂接縫處的座艙斷面。
  width(z,h,g){
    const y=max(z,-1.47),b=g.belt(y),e=g.edge(y);
    // 腰線上下兩段斷面在離開車側後逐漸融成圓順的肩部。
    const k=g.incline+lean(y),t=(h-b)/e,w=.004+.066*smooth((-z-1.47)/.1);
    const low=()=>g.width0(z,min(h,b))+(h>b?(h-b)*(g.width0(z,b)-g.width0(z,b-.01))/.01:0),high=()=>g.width0(y,b)-k*e+e*(1-t)*(k+.147*t);
    return h<b-w?low():h>b+w?high():mix(low(),high(),smooth((h-b+w)/(2*w)));
  },
  roll:(q,k)=>{const t=smooth((k.qOf(1.475)-q)/.14);return [.018*t,.03*t]},
  press(q,h){
    let d=0;
    if(h<.72){
      const t=sideOf(bumperLine,q,h)[0];
      if(t<0)d+=mix(.070,.016,smooth(q/.66))*sat(-t/.024);
      // 保桿下半往內收，防刮飾板再往外頂。
      d-=.012*smooth((.60-h)/.05)*smooth((.56-q)/.1)*smooth((h-.40)/.04);
      if(q>.42&&q<.95&&h>.40&&inside(pocketPoly,q,h)){
        const e=abs(sideOf(pocket,q,h)[0]);
        d-=.024*(1-(1-sat(e/.026))**2)*smooth((q-.47)/.16);
      }
    }else if(h<1.03){
      if(inside(recessPoly,q,h)){
        const e=abs(sideOf(recess,q,h)[0]);
        d-=.052*smooth((h-.715)/.17)*(1-(1-sat(e/.034))**2);
      }else if(q<.38&&h>.93){
        // 車名字板比尾門略突出，上緣有一道圓順的折線。
        const e=sideOf(bandTop,q,h)[0];if(e>0)d+=.006*(1-(1-sat(e/.028))**2)*smooth((.335-q)/.10);
      }
    }
    return d;
  }
};
const lampR=[[1.118,1.030,.004],[1.099,1.050],[1.061,1.080],[1.014,1.108],[.971,1.125],[.932,1.133],[.863,1.133],[.765,1.131],[.677,1.128],[.575,1.123],[.496,1.117],[.449,1.110],[.402,1.097],[.360,1.082],[.331,1.068],[.315,1.050],[.321,1.030],[.345,1.012],[.382,1.006],[.494,1.0055],[.577,1.0055],[.67,1.005],[.742,1.0025],[.805,1.0015],[.863,1.002],[.937,1.003],[.997,1.005],[1.063,1.009],[1.095,1.016]];
const wedge=[[1.084,1.036,.003],[1.054,1.056],[1.014,1.083],[.976,1.110],[.945,1.116,.006],[.917,1.116],[.930,1.085],[.945,1.030,.003],[1.005,1.029],[1.066,1.030]];
const redOut=[[.938,1.026],[.923,1.066],[.914,1.091],[.898,1.115,.012],[.753,1.113],[.612,1.108],[.497,1.102],[.45,1.095],[.398,1.081],[.348,1.064]];
const redIn=[[.826,1.026],[.820,1.040],[.812,1.052],[.800,1.063],[.782,1.070],[.756,1.073],[.702,1.074],[.595,1.074],[.434,1.071],[.350,1.062]];
const clearA=[[.814,1.024,.003],[.806,1.040],[.797,1.053],[.777,1.064],[.74,1.067],[.704,1.067,.003],[.686,1.026,.003],[.75,1.025]];
const clearB=[[.690,1.067,.003],[.592,1.067],[.499,1.065],[.385,1.062],[.338,1.055],[.332,1.044],[.350,1.029],[.384,1.026],[.498,1.027],[.581,1.027],[.670,1.026,.003]];
const reverse=[[.600,1.063,.003],[.482,1.061,.003],[.476,1.031,.003],[.590,1.032,.003]];
const stripTop=[[.822,1.0185],[.745,1.0195],[.671,1.021],[.579,1.0215],[.496,1.0215],[.383,1.0205],[.352,1.023]];
const stripLow=[[.822,1.0065],[.745,1.0075],[.671,1.0095],[.579,1.010],[.496,1.010],[.383,1.0105],[.352,1.018]];
const splitR=[[.766,1.131],[.752,1.124],[.737,1.117],[.723,1.104],[.699,1.062],[.681,1.028],[.671,1.005]];
const gateLow=[[.671,1.004],[.660,.968],[.655,.894],[.655,.834],[.654,.780],[.649,.748],[.642,.727]];
const gateUp=[[.766,1.131],[.773,1.145],[.788,1.172],[.812,1.213],[.850,1.278],[.940,1.352],[1.035,1.415]];
const glassR=[[0,1.462,0],[.40,1.462],[.78,1.456],[.965,1.440,.015],[.955,1.395],[.900,1.350],[.812,1.243],[.776,1.219,.02],[.701,1.205],[.48,1.188],[.225,1.174],[0,1.168,0]];
const reflectorR=[[.772,.566,.004],[.789,.559,.004],[.806,.547],[.834,.508],[.861,.472],[.878,.446,.004],[.866,.443,.004],[.839,.453,.004],[.818,.488],[.79,.535]];
const guardTop=[[.617,.427],[.594,.463],[.55,.507],[.523,.526],[.471,.536],[.324,.543],[.15,.549],[0,.551]];
const guardLow=[[.607,.418],[.551,.429],[.477,.441],[.32,.462],[.15,.474],[0,.478]];

function rearEnd(c){
  const {kit,skins,deck,split,d,patch,label,plate,oval,line,deckAt,windowMat}=c,{M,hi,far,lod,up}=kit,skin=skins.rear;
  const L=(p,closed=true,o)=>kit.line(p,{closed,...o});
  const lamp=L(lampR),pane=L(glassR,false),{low,high,cut}=split('rear',L(bumperTop,false));
  const mid=l=>{const i=l.findIndex(p=>p[0]<=1e-6),a=l[i-1],b=l[i];return [...l.slice(0,i).map(p=>[...p]),[0,mix(a[1],b[1],a[0]/(a[0]-b[0]||1))]]};
  kit.panel(0,kit.oneSide(skin,bumperLine,.006),[[...cut.slice(0,-1),...high,...pane],lamp],{quiet:c.inRoll('rear'),seeds:c.rollRows('rear').filter(p=>p[1]>1.47),
    folds:[{line:mid(recess.filter(p=>p[1]>.772)),rows:[-.036,-.018,-.004,.004],near:[-.036,-.002],step:.05}]});
  kit.panel(clad,kit.oneSide(skin,bumperLine,-.006),[low],{folds:[{line:L(bumperTop,false).slice(1,-2).map(([q,h])=>[q,h-.026]).reverse(),rows:[-.010,-.003,.004,.012],near:[-.006,.006],step:.05},
    {line:pocket.slice(4),rows:[-.012,-.003,.008,.018,.028],near:[-.004,.026],step:.03}]});
  deck('rear');
  // 尾燈。
  if(hi){
    kit.sweep(0,skin,lamp,[[0,0,0],[.0012,.0013,.55],[.0018,.007,.95]]);
    kit.sweep(dark,skin,lamp,[[.0016,.006,0],[.008,.0075,0]]);
  }
  const inner=hi?kit.inset(lamp,.0032):lamp;
  kit.panel(M(smoke,1),skin,[inner],{off:hi?(q,h)=>-(.0022+.016*smooth(within(inner,q,h)/.016)):.002,tol:.003,bend:.5});
  kit.strip((u,v)=>[u,v,-1,tail],skin,redOut,redIn,{off:up(-.0075),crown:.003,wall:[[.16,.003,.004,31],.0175]});
  if(!far){
    const cell=(path,k,near,off=-.008)=>{
      const p=L(path),q0=min(...p.map(a=>a[0])),q1=max(...p.map(a=>a[0])),h0=min(...p.map(a=>a[1])),h1=max(...p.map(a=>a[1]));
      kit.panel(hi?k(q=>(q-q0)/(q1-q0),h=>(h-h0)/(h1-h0)):near,skin,[p],{off:up(off,off>-.008?1:0),tol:.003,bend:.5});
      if(hi)kit.sweep([.07,.075,.08,31],skin,p,[[0,-off,-.6],[-.0012,.0175,-.95]]);
    };
    cell(wedge,()=>()=>[.085,.004,.006,31],[.12,.004,.006,3]);
    cell(clearA,(u,v)=>(q,h)=>[.5,v(h),-6,22],turn);
    if(hi)cell(clearB,(u,v)=>(q,h)=>[.4,.2+.5*v(h),7,32],9);
    cell(reverse,(u,v)=>(q,h)=>[.5,.6+.4*v(h),5,32],9,-.0065);
    kit.strip(chrome,skin,stripTop,stripLow,{off:up(-.006),crown:.002});
    kit.ribbon(dark,skin,L(splitR,false),hi?.0055:.009,{off:hi?-.0015:up(0,1)});
  }else kit.panel(turn,skin,[L(clearA)],{off:up(0,1)});
  // 後窗：黑邊、除霧線玻璃、雨刷。
  const paneLoop=[...pane];
  kit.panel(dark,skin,[paneLoop],{off:M(-.004,-.001),tol:lod(.003,.006,.02)});
  const clear=L([[0,1.462,0],[.40,1.462],[.76,1.456],[.925,1.436,.03],[.905,1.385],[.862,1.338],[.788,1.252,.04],[.70,1.231],[.48,1.213],[.225,1.199],[0,1.194,0]],false);
  kit.panel(hi?[...windowMat.slice(0,3),23]:windowMat,skin,[clear],{off:up(-.0015),tol:lod(.003,.006,.02)});
  if(hi)kit.sweep(dark,skin,[...pane].reverse(),[[0,0,-.4],[.003,.0045,.9]],{closed:false});
  const on=(q,h,o)=>{const v=skin.point(q,h);return v.p.map((x,i)=>x+o*v.n[i])};
  if(!far){
    const hub=on(.02,1.212,.022);
    oval(dark,...hub,.036,.026,.026);
    if(hi){line(dark,.009,[[...hub],on(.10,1.224,.040),on(.22,1.232,.036),on(.30,1.236,.030)]);line(dark,.0055,[on(.03,1.216,.020),on(.17,1.222,.020),on(.30,1.232,.020),on(.44,1.246,.020)])}
    else line(dark,.012,[hub,on(.22,1.23,.028),on(.42,1.244,.022)]);
  }
  // 尾翼：由車頂順接，尾端折下成一道唇。
  const roofY=(x,z)=>deckAt(-1)(abs(x),z),half=.572;
  const trail=u=>[u*half,1.516-.046*abs(u)**2.1,-1.722+.150*abs(u)**2.4],lip=u=>[u*(half-.012),1.449-.024*u*u,-1.742+.150*abs(u)**2.4];
  const top=(u,v)=>{
    const [x,y,z]=trail(u),x0=u*(half-.018),y0=roofY(x0,1.445)+.001;
    return [mix(x0,x,v),mix(y0,y,v**1.7)+.005*sin(PI*v),mix(-1.445,z,v)];
  };
  const under=(u,v)=>{const a=lip(u);return [a[0]*mix(1,.97,v),mix(a[1],1.436,v),mix(a[2],-1.60,v)]};
  const nu=lod(28,16,6);
  patch(0,nu,lod(8,4,2),(u,v)=>top(2*u-1,v),[0,1,-.2]);
  patch(0,nu,lod(4,2,1),(u,v)=>{const a=trail(2*u-1),b=lip(2*u-1),k=sin(PI*v)*.004;return [mix(a[0],b[0],v),mix(a[1],b[1],v),mix(a[2],b[2],v)-k]},[0,0,-1]);
  patch(0,nu,2,(u,v)=>under(2*u-1,v),[0,-1,0]);
  for(const s of [-1,1])patch(0,lod(8,4,2),2,(u,v)=>{const a=top(s,u),b=under(s,1-u);return [mix(a[0],b[0],v),mix(a[1],min(a[1]-.004,b[1]),v),mix(a[2],b[2],v)]},[s,0,0]);
  if(!far)line(19,.0075,Array.from({length:9},(_,i)=>{const x=-.105+.21*i/8;return [x,1.441,-1.728+.02*(x/.1)**2*.1]}));
  // 尾門、葉子板與保桿的板件縫。
  kit.seam(skin,gateLow);if(!far)kit.ribbon(dark,skin,L([[.6425,.729],[.636,.712],[.628,.701]],false),hi?.0045:.008,{off:up(.0036)});
  kit.seam(skin,gateUp);
  if(!far)kit.ribbon(dark,skin,L(bumperTop,false),.005,{off:up(.001)});
  // 反光片、防刮飾板、雷達。
  const ref=L(reflectorR,true,{longest:lod(.03,.2,.5)});
  kit.panel(M((q,h)=>[(q-.77)/.12,(h-.44)/.13,0,21],[.30,.006,.009,3]),skin,[ref],{off:hi?(q,h)=>.004+.0018*sat(within(ref,q,h)/.01):up(0),tol:.003,seeds:kit.along([[.785,.553],[.862,.458]],[0],.03)});
  if(hi)kit.sweep(dark,skin,ref,[[0,-.004,-.6],[-.002,.003,-.9]]);
  kit.strip(0,skin,guardTop,guardLow,{off:up(.010),crown:.010,across:lod(6,3,1),wall:[clad,.004]});
  if(hi){
    const step=L([[.40,.452],[.375,.474],[.34,.484],[.23,.490],[.19,.482],[.165,.466]],false);
    kit.ribbon([.045,.05,.056,31],skin,step,.005,{off:.0195});
    for(const q of [.22,.62])for(const [k,r,o] of [[[.02,.022,.025,3],.0112,.001],[[.035,.041,.048,3],.0092,.0016]])kit.panel(k,skin,[kit.disc(q,.628,r,12)],{off:o,tol:.01});
  }
  kit.apron(dark,skin,rear.foot,.34,.03,.035);
  // 車牌是平面，取凹槽內上下緣最凸處再留 3 mm。
  plate(-1,.838,Math.min(...[.765,.80,.835,.87,.905].flatMap(h=>[0,.16].map(q=>skin.point(q,h).p[2])))-.003,false);
  const zb=skin.point(0,1.085).p[2]-.006;
  if(hi)crest({patch:c.turned(zb),label,d},1.085,zb,[.060,.041],32);
  else if(!far){oval(dark,0,1.085,zb+.006,.060,.041,.012);label(6,0,1.085,zb-.008,.119,.081,-1)}
  if(!far)kit.decal(skin,(u,v)=>[mix(.235,-.235,u),mix(.966,.992,v)],(u,v)=>[u,v,31,16],up(.004));
}

// ───────── 車頭 ─────────
const hoodCut=[[0,.905,0],[.204,.903],[.36,.899],[.425,.894,.02],[.480,.878,0]];
const lampTop=[[.480,.878,0],[.679,.909],[.918,.940],[1.281,.963,.01],[1.361,.926,0]];
const lampLow=[[1.361,.926,0],[1.299,.876],[1.219,.844],[1.123,.812],[1.06,.797],[.989,.789],[.835,.790],[.790,.804],[.752,.819],[.704,.823],[.545,.8185,0]];
const frameOut=[[.545,.8185,0],[.577,.791],[.615,.714],[.655,.613,.02],[.656,.582,.02],[.632,.538,0]];
const bumperLow=[[.632,.538,0],[.669,.500],[.734,.455,.03],[.788,.447],[.964,.448,.02],[.995,.425],[1.032,.381,.02],[1.166,.371]];
const chinTop=[[0,.618,0],[.258,.620],[.425,.618,.02],[.488,.600],[.561,.564],[.632,.538,0]];
const mesh=[[0,.884,0],[.215,.883],[.382,.881,.02],[.470,.835],[.533,.768],[.568,.682],[.576,.652,.02],[.545,.636,.02],[.433,.643],[.256,.645],[0,.647,0]];
const intake=[[0,.482,0],[.221,.482],[.465,.483],[.503,.477,.01],[.512,.391,.01],[.485,.377],[.077,.369],[0,.369,0]];
const chinFold=[[.488,.600],[.542,.550],[.603,.486],[.642,.446],[.687,.398],[.732,.369],[.787,.362],[.967,.373],[1.02,.373]];
const fogR=[[.533,.459,.004],[.585,.456],[.628,.391,.006],[.565,.379],[.536,.394],[.522,.427]];
const skid=[[0,.366,0],[.266,.367],[.444,.367],[.535,.359],[.573,.334],[.618,.302,0]];
const skidLow=[[0,.298,0],[.2,.299],[.44,.300],[.5,.301],[.56,.301],[.618,.300,0]];
const guides=[[[.846,.7985],[.990,.7985],[1.030,.812],[1.080,.846],[1.131,.888]],[[.850,.808],[.978,.809],[1.012,.830],[1.066,.868],[1.114,.902]]];
const bumperAll=[...outline(chinTop,false,.02),...outline(bumperLow,false,.02).slice(1)];
const foldLine=outline(chinFold,false,.02);
const front={
  start:1.72,join:1.45,lid:1.45,deckTo:1.15,ref:[.6],
  depth:track([[.2,2.16],[.30,2.19],[.37,2.212],[.46,2.216],[.62,2.205],[.80,2.175],[.90,2.13],[1.0,2.08]]),
  power:track([[.3,2.6],[.6,2.2],[.9,2.2]]),
  foot:track([[0,.297],[.6,.300],[.79,.294],[1.0,.280],[1.16,.266],[1.4,.266]]),
  roll:(q,k)=>{const t=smooth((k.qOf(1.48)-q)/.25);return [mix(.022,.045,smooth((q-.4)/.4))*t,.085*t]},
  press(q,h){
    let d=0;
    // 保桿飾板略高於鈑金，折線以下是垂直面。
    if(h<.66){
      const t=sideOf(bumperAll,q,h)[0];
      if(q>.5&&q<1.05){const f=sideOf(foldLine,q,h)[0];if(t<0&&f>0)d-=.016*sat(f/.05)*smooth((q-.55)/.1)*smooth(-t/.05)}
      if(q<.62)d+=.016*smooth((.60-h)/.035)*smooth((h-.40)/.05)*smooth((.60-q)/.1);
    }
    // 頭燈下方鈑金往內收，外側留出肩線。
    if(h>.5&&h<.84&&q>.62&&q<1.0)d-=.014*sin(PI*sat((h-.5)/.32))*smooth((q-.66)/.08)*(1-smooth((q-.84)/.14));
    return d;
  }
};

function frontEnd(c){
  const {kit,skins,deck,split,d,patch,label,plate,oval}=c,{M,hi,far,lod,up}=kit,skin=skins.front;
  const L=(p,closed=true,o)=>kit.line(p,{closed,...o});
  const hood=L(hoodCut,false),top=L(lampTop,false),under=L(lampLow,false),side=L(frameOut,false),chin=L(chinTop,false),mouth=L(intake,false);
  const {low,high,cut}=split('front',[...chin,...L(bumperLow,false).slice(1)]);
  const at=cut.findIndex(p=>p[0]===.632),fog=L(fogR);
  const open=[...hood,...top.slice(1),...under.slice(1),...side.slice(1)];
  kit.panel(0,skin,[[...cut.slice(at,-1),...high,...open.slice(0,-1)]],{quiet:c.inRoll('front'),seeds:c.rollRows('front')});
  // 側段比鈑金高出約 1 公分，邊緣是一道立面。
  const proud=q=>.011*smooth((q-.60)/.07);
  kit.panel(clad,skin,[[...low,...mouth],fog],{off:proud,folds:[{line:foldLine.filter(p=>p[0]>.62),rows:[-.016,-.005,.005,.016],near:[-.012,.012],step:.04}]});
  deck('front');
  const lipR=[[0,0,0],[.0012,.0013,.55],[.0018,.008,.95]],shade=[[.0016,.007,0],[.009,.008,0]];
  if(!far){
    kit.rimWall(clad,skin,cut.slice(at),proud);
  }
  if(hi){
    kit.sweep(0,skin,[...open].reverse(),lipR,{closed:false});kit.sweep(dark,skin,[...open].reverse(),shade,{closed:false});
    kit.sweep(clad,skin,[...mouth].reverse(),lipR,{closed:false});
  }
  // 水箱罩外框與蜂巢網。
  const net=L(mesh,false),netEdge=[...outline(mesh,false,.02),[-.3,.647],[-.3,.884]];
  kit.panel(M([.040,.044,.050,31],10),skin,[[...hood,...L([[.480,.878,0],[.545,.8185,0]],false).slice(1),...side.slice(1),...[...chin].reverse().slice(1),...[...net].reverse()]],{off:M(-.002,.001),tol:.003,bend:.3,seeds:kit.along([[.50,.825],[.56,.765],[.60,.69],[.625,.61]],[0],.05)});
  if(hi)kit.sweep([.05,.055,.062,31],skin,[...net].reverse(),[[0,.002,0],[.003,.006,.6],[.006,.022,.95]],{closed:false});
  kit.panel(M((q,h)=>[q,h,-1,29],dark),skin,[net],{off:hi?-.018:-.003,tol:.004,bend:.6});
  if(!hi)for(let i=0,n=lod(0,5,2);i<n;i++){
    const h=mix(.672,.872,(i+.5)/n),w=h>.80?mix(.50,.40,(h-.80)/.08):mix(.565,.51,(h-.65)/.15);
    kit.ribbon([.07,.076,.084,3],skin,L([[0,h],[w,h]],false),lod(0,.010,.014),{off:up(0)});
  }
  // 頭燈。
  const lens=[...top.slice(0,-1),...under.slice(0,-1),[.545,.8185]],inner=hi?kit.inset(lens,.003):lens;
  kit.panel(M(smoke,1),skin,[inner],{off:hi?(q,h)=>-(.002+.024*smooth(within(inner,q,h)/.02)):.002,tol:.003,bend:.5});
  // 內側的銀色反射片（方向燈）與上緣亮條。
  const clearF=L([[.515,.866,.003],[.60,.880],[.76,.899],[.868,.911,.004],[.842,.874],[.812,.851],[.760,.830],[.700,.828],[.552,.826,.004]]);
  kit.panel(hi?(q,h)=>[.5,(h-.826)/.085,-7,22]:turn,skin,[clearF],{off:up(-.012),tol:.004,bend:.5});
  if(hi)kit.sweep([.10,.105,.11,31],skin,clearF,[[0,.012,-.6],[-.001,.024,-.95]]);
  if(!far)kit.strip(M([.30,.32,.34,31],9),skin,[[.880,.928],[1.05,.944],[1.273,.955]],[[.868,.918],[1.05,.931],[1.262,.940]],{off:up(-.010),crown:.002});
  kit.strip((u,v)=>[u,v,-1,drl],skin,guides[1],guides[0],{off:up(-.009),crown:.004,wall:[[.20,.215,.23,31],.025]});
  for(const s of [-1,1]){
    const face=(x,y,o)=>{const v=skin.point(x,y);return [s*(v.p[0]+o*v.n[0]),v.p[1]+o*v.n[1],v.p[2]+o*v.n[2]]},dir=[s*.5,0,1];
    if(hi){
      const ring=(k,q,h,rx,ry,r0,o0,r1,o1)=>patch(k,22,1,(u,v)=>{const a=2*PI*u,r=mix(r0,r1,v);return face(q+rx*r*cos(a),h+ry*r*sin(a),mix(o0,o1,v))},dir);
      ring([.02,.022,.026,31],.972,.862,.040,.036,1.1,-.024,1,-.011);ring([.09,.095,.10,31],.972,.862,.040,.036,1,-.011,.9,-.010);ring(dark,.972,.862,.040,.036,.9,-.010,.82,-.015);
      patch((u,v)=>[.5+.5*v*cos(2*PI*u),.5+.5*v*sin(2*PI*u),1,4],22,4,(u,v)=>{const a=2*PI*u;return face(.972+.033*v*cos(a),.862+.0295*v*sin(a),-.015+.011*(1-v*v))},dir);
      optic(patch,face,dir,.880,.853,.030,.017,-.014,'matrix',12);
      optic(patch,face,dir,.572,.420,.024,.024,-.012,'lens',18);
    }
  }
  if(!hi){
    compactOptic(kit,skin,.972,.862,.040,.036,'lens');
    if(!far)compactOptic(kit,skin,.880,.853,.030,.017,'matrix',false);
  }
  // 保桿：下進氣口三條橫柵、霧燈座、銀色防刮飾板。
  kit.panel(dark,skin,[mouth],{off:hi?(q,h)=>-(.004+.05*smooth(min(h-.369,.482-h,.51-q)/.03)):-.002,tol:.01,bend:9});
  for(let i=0,n=lod(3,3,1);i<n;i++){
    const h=mix(.398,.462,n>1?i/(n-1):.5),p=L([[0,h],[.25,h],[.498,h+.002]],false,{longest:lod(.12,.25,.5)});
    kit.sweep(M([.030,.033,.038,31],10),skin,p,hi?[[0,.018,-.55],[.0045,.011,0],[.0095,.0125,.45],[.012,.036,.8]]:[[0,-.004,0],[.010,-.006,.2]],{closed:false});
  }
  if(hi)kit.sweep(clad,skin,fog,[[0,0,0],[.0015,.0015,.55],[.004,.018,.95]]);
  kit.panel(dark,skin,[fog],{off:hi?-.016:.001,tol:.006,bend:.8});
  if(!hi&&!far)kit.panel(1,skin,[kit.disc(.572,.420,.022,8)],{off:up(0),tol:.02});
  kit.strip([.40,.42,.44,3],skin,skid,skidLow,{off:up(.004),crown:.008,wall:[clad,.006]});
  kit.apron(dark,skin,front.foot,.34,.02,.065);
  // 板縫：葉子板接保桿、引擎蓋側緣一路到 A 柱根部。
  kit.seam(skin,[[1.177,.826],[1.224,.801],[1.272,.775]],{side:1});
  const onHood=skin.trail(outline([[.735,1.12],[.752,1.19],[.775,1.28],[.79,1.35]],false,.02)).reverse();
  if(!far)kit.seam(skin.over,[[1.290,.966],[1.355,.978],...onHood],{longest:.03,off:.007,lift:.006});
  if(hi)for(const [k,r,o] of [[[.03,.033,.037,31],.0112,.001],[0,.0092,.0016]])kit.panel(k,skin,[kit.disc(.740,.542,r,12)],{off:o,tol:.01});
  const zp=skin.point(0,.545).p[2];
  if(!far)kit.panel(M(gloss,dark),skin,[L([[0,.615,0],[.232,.612,.006],[.230,.488,.006],[0,.488,0]])],{off:up(.003),tol:.01});
  plate(1,.535,zp+.004,false);
  const zb=skin.point(0,.812).p[2];
  if(hi)crest({patch,label,d},.812,zb+.002,[.078,.054],36);
  else if(!far){oval(dark,0,.812,zb,.078,.054,.012);label(6,0,.812,zb+.014,.155,.107,1)}
}

export const cross={
  rear,front,lean,sill:.288,arch:.078,
  skirt:z=>.477-.083*smooth((z+.25)/1.0)-.06*smooth((-.70-z)/.22),
  taper:(z,y)=>.02*smooth((z-1.25)/.5)*smooth((y-.70)/.2)+.075*smooth((-z-.85)/.6)*smooth((y-.93)/.26),
  stations(s){
    const [z,b]=s[3];
    s[0]=[-2.4,b,1.25];s[1]=[-2.0,b,1.35];s[2]=[-1.75,b,1.455];s[3]=[z,b,1.552];
  },
  draw(c){
    rearEnd(c);frontEnd(c);
    const side=c.flank(0,()=>.30);
    // 油箱蓋：起訖點放在上緣直線段的中央，接合處才不會轉折。
    const lid=outline([[-1.45,1.119,0],[-1.54,1.120],[-1.572,1.106],[-1.61,1.045],[-1.643,.985],[-1.637,.960],[-1.60,.954],[-1.46,.950],[-1.428,.960],[-1.395,1.02],[-1.358,1.088],[-1.366,1.110],[-1.40,1.118],[-1.45,1.119],[-1.462,1.1192,0]],false,.014);
    c.kit.seam(side,lid,{only:1,side:1});
  }
};
