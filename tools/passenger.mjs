import {doorGap,doorPull,doorTop} from './door.mjs';
import {rearPanel} from './rear.mjs';
import {wingMirror} from './wing_mirror.mjs';
// Body stations are metres along the centre line, shared by all three LODs.
// These styling dimensions are authored approximations, not survey data.
import {bodySections} from './body_sections.mjs';
import {curve,shell} from './shell.mjs';
import {liftgate,suvTail} from './crossover.mjs';
import {noses} from './suv_front.mjs';
import {fascia} from './fascia.mjs';
import {ends,endSpecs} from './ends.mjs';
import {shapes} from './end_data.mjs';
import {track} from './surface.mjs';
const {abs,min,max,sin,PI,exp}=Math;
const mix=(a,b,t)=>a+t*(b-a),sat=t=>min(1,max(0,t)),bell=t=>exp(-t*t);
const seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const sides=[-1,1],paint=0,glass=1,chrome=2,gun=10,turn=8,tail=5;
const black=[.004,.006,.009,3],clad=[.027,.031,.035,3],red=[.25,.006,.009,3];
// Front and rear sill heights, cabin taper, rear window tip, B pillar,
// kick-up, crown fall at rear, fender volume, bonnet ribs.
const profiles={
  altis10:   [.831,.923,.335,-1.437,-.134,.026,.072,.018,.028],
  altis11:   [.864,.979,.361,-1.544,-.179,.057,.065,.028,.064],
  camry7:    [.862,.966,.332,-1.62,-.214,.035,.045,.017,.046],
  camry8:    [.842,.996,.421,-1.666,-.225,.088,.088,.049,.071],
  fit2:      [.802,.914,.263,-1.531,-.041,.039,.056,.023,.027],
  fit3:      [.812,.978,.316,-1.568,-.102,.087,.047,.034,.061],
  tiida1:    [.847,.953,.268,-1.656,-.088,.037,.028,.021,.031],
  focus3:    [.831,1.022,.371,-1.554,-.143,.114,.066,.053,.062],
  rav4xa30:  [.973,1.069,.236,-1.801,-.172,.031,.031,.05,.036],
  rav4xa40:  [.993,1.094,.342,-1.779,-.156,.116,.074,.037,.057],
  crv4:      [.974,1.066,.282,-1.784,-.154,.161,.039,.035,.044],
  crv5:      [.981,1.099,.314,-1.863,-.181,.129,.056,.058,.089],
  fit:       [.813,.92,.286,-1.619,-.084,.046,.038,.019,.027],
  tiida:     [.879,.978,.354,-1.516,-.127,.084,.067,.026,.056],
  focus:     [.852,.978,.412,-1.545,-.206,.099,.059,.05,.083],
  mazda3:    [.863,1.004,.462,-1.273,-.24,.122,.122,.066,.036],
  golf:      [.868,.952,.34,-1.588,-.165,.033,.039,.028,.05],
  gr:        [.846,1.033,.41,-1.281,-.511,.086,.132,.078,.086],
  altis:     [.935,1.03,.404,-1.488,-.186,.056,.084,.031,.051],
  camry:     [.846,.974,.441,-1.615,-.217,.092,.076,.034,.071],
  m3:        [.856,.966,.388,-1.546,-.28,.039,.066,.072,.086],
  c300:      [.871,.976,.43,-1.531,-.269,.072,.091,.039,.047],
  cross:     [1.062,1.158,.322,-1.50,-.158,.072,.052,.038,.022],
  yarisCross:[.944,1.077,.329,-1.63,-.125,.099,.047,.043,.082],
  rav4:      [1.001,1.103,.29,-1.801,-.175,.06,.051,.052,.101],
  crv:       [1.011,1.076,.314,-1.972,-.212,.029,.037,.036,.053],
  kicks:     [.956,1.047,.353,-1.603,-.131,.106,.063,.037,.072],
  hrv:       [.936,1.065,.387,-1.607,-.172,.081,.117,.044,.044],
  glc:       [1.014,1.102,.392,-1.756,-.235,.071,.092,.047,.048],
  nx:        [1.012,1.12,.405,-1.699,-.211,.142,.083,.062,.079],
  wish:      [.861,1.005,.3,-1.857,-.122,.071,.049,.023,.054],
  sienta:    [.873,.976,.243,-1.835,-.071,.026,.024,.026,.032]
};

export function passenger(ctx){
  const {id,d,sizes,hi,far,patch,line,box,oval,label}=ctx;
  const style=id==='taxi'?'sienta':id;
  const {hx:X,hz:Z,hy:Y,r:R,wh}=d,shape=shapes[style];
  const [F,Tf,roofRear,B,H,J]=['F','Tf','Tr','B','H','J'].map((k,i)=>shape?.[k]??d.profile[i]);
  const [bf,br,incline,tip,nominalPost,kick,drop,flare,ribs]=shape?.side??profiles[style];
  // 取前、後門之間的窗柱。三角窗立柱和後側窗立柱不參與門縫定位。
  const pillar=shape?.glass?.posts?.find(([[z]])=>z<0&&z>-.55);
  const post=shape?.shut||shape?.three||style==='gr'?nominalPost:pillar?.[0][0]??nominalPost;
  const windowMat=far?1:[X-.084,bf,post+.197,1];
  const suv=d.body==='suv',sedan=d.body==='sedan'||!!shape?.sedan,three=id==='gr'||!!shape?.three,mpv=style==='sienta'||id==='wish';
  const spec=endSpecs[style];
  const gate=suv?liftgate(id,d):null;
  const panel=hi&&!suv&&!spec?rearPanel(style,J):null;
  const Tr=suv&&!shape?B+gate.rake:roofRear;
  const sharp=['fit3','altis11','crv5','focus3','rav4xa40','rav4','yarisCross','crv','m3','focus','kicks'].includes(style);
  const upright=style==='sienta'||d.series==='fit'||id==='tiida1',darkRoof=shape?.darkRoof||id==='kicks'||id==='gr'||id==='m3';
  const lod=(a,b,c)=>hi?a:far?c:b;
  const low=shape?.low??(suv?.202:three||id==='m3'?.136:.157);
  // Front and rear glass are tangent to the roof. The rear deck has a separate
  // horizontal section on saloons, including a small kick at its trailing edge.
  const rearBase=max(J,br)+.038;
  const shoulder=z=>mix(br,bf,sat((z-B)/(F-B)))+.018*bell((z-wh[1][2])/.523);
  const stations=[
    [-Z,J,J],
    ...(sedan?[[-Z+.101,J+.019,J+.024],[(B-Z+.101)/2,br-.007,rearBase-.009]]:[]),
    [B,shoulder(B),rearBase],
    [mix(B,Tr,.47),shoulder(mix(B,Tr,.47)),mix(rearBase,Y-drop,sedan?.526:.565)],
    [Tr,shoulder(Tr),Y-drop],
    [mix(Tr,Tf,.269),shoulder(mix(Tr,Tf,.269)),Y-drop*.198],
    [mix(Tr,Tf,.566),shoulder(mix(Tr,Tf,.566)),Y],
    [Tf,shoulder(Tf),Y-(upright?.057:.086)],
    [mix(Tf,F,.447),shoulder(mix(Tf,F,.447)),mix(Y-(upright?.057:.086),bf+.043,.427)],
    [F,bf,bf+.043],
    [mix(F,Z,.483),mix(bf,H,.249)+.014,mix(bf+.043,H,.343)],
    [mix(F,Z,.809),mix(bf,H,.582),mix(bf+.043,H,.687)],
    [Z,H,H]
  ];
  spec?.stations(stations,{rearBase,bf,br});
  const belt=curve(stations,1),roof=curve(stations,2);
  // 後輪後方的切口延續保桿下緣，避免在輪拱與車尾的接縫垂下一片門檻。
  const floor=z=>spec?.rear.archFoot!=null&&z<wh[1][2]?spec.rear.archFoot:low+.038*sat((-z-Z+.53)/.53)+.011*sat((z-Z+.38)/.38);
  const {width,width0,creases,lip,fall,roll}=bodySections({style,d,shape,spec,low,incline,flare,belt,sharp});
  const benz=hi&&(id==='glc'||id==='c300');
  const noseProfile=noses[style];
  const wish=style==='wish',camry=style==='camry';
  const bend=(z,x,y)=>{
    if(spec)return z;
    const f=z>0,cut=f?.461:sedan?.44:.299;
    const r=sat((abs(z)-Z+cut)/cut),round=f?(sharp?.204:upright?.251:.267):sedan?.201:.155;
    const inset=.057*sat((low+.19-y)/.19)**1.4+(f?.013*sat((y-H+.12)/.12):panel?0:.026*bell((y-J+.36)/.122));
    const nose=benz&&f?.038*bell((y-H+.038)/.077)
      +.021*bell((y-H+.387)/.061)*bell((abs(x)-.613)/.159):0;
    const shoulderFold=f&&noseProfile?.028*bell((y-H+.024)/.061)
      +.027*bell((abs(x)-.676)/.137)*bell((y-.512-.33*(abs(x)-.62))/.104)
      -.015*bell((y-.584+.102*abs(x))/.049)*bell((abs(x)-.657)/.17):0;
    // Indent the bumper around the fog recess and roll the shoulder into the lamps.
    const cheek=f&&(wish||camry)?
      .026*bell((abs(x)-.615)/.101)*bell((y-.303)/.081)
      +.018*bell((y-.57-.084*x*x)/.045)
      -.021*bell((abs(x)-.666)/.145)*bell((y-.478)/.082):0;
    const press=f?nose+shoulderFold+cheek:suv?gate.inset(abs(x),y):panel?panel.inset(x,y):0;
    return z-Math.sign(z)*r**1.85*(inset+press+round*(abs(x)/(X-.08))**(sharp?4.6:3.45));
  };
  const ridge=shape?.ridge||((z,u)=>ribs*sin(PI*abs(u))*bell((abs(u)-.74+.13*(z-F))/(sharp?.085:.153))
    *bell((z-F-.582)/.607)*sat((Z-z)/.194)
    +(noseProfile?.014*bell((abs(u)-.533-.124*(Z-z))/.073)*bell((z-F-.68)/.516)*sat((Z-z)/.188):0)
    +(benz?.016*bell((abs(u)-.374-.051*(Z-z))/.054)*bell((z-F-.661)/.513)*sat((Z-z)/.246):0));
  const trim=(suv||shape?.clad)&&!spec?.paintArch?clad:paint;
  const cut=spec&&{deck:[-(spec.rear.deckTo??spec.rear.lid),spec.front.deckTo??spec.front.lid],foot:(z,a)=>z<0&&a<0?spec.rear.archFoot??spec.rear.foot(9):z>0&&a>0?spec.front.foot(9):spec.sill??low,sill:spec.sill,skirt:spec.skirt,
    // 掀背與休旅的腰線往車尾漸漸修圓，與車尾外皮接續，反光才不會切成一塊。
    waist:spec.rear.tall&&(z=>{const t=sat((-z-.2)/.6);return t*t*(3-2*t)})};
  const {body,face,crown,cabin,edge,arch,rail,sideNormal,roofLimit}=shell({cut,fall,roll,sizes,lean:spec?.lean,d,patch,lod,sections:stations,belt,roof,floor,width,bend,ridge,low,lip,
    sculptFront:!!noseProfile||wish||camry,trim,archWidth:spec?.arch??(suv?.049:.019),skirtHeight:suv||shape?.clad?.142:.081,incline,railLimits:[-Z,Z],
    square:id==='rav4'&&!shape,archPow:spec?.archPow,
    lowerTrim(s,dir,body){
      for(const end of sides){
        if(suv&&end<0||spec)continue;
        const start=end>0?wh[0][2]+lip:wh[1][2]-lip;
        patch(suv?clad:gun,lod(12,8,4),2,(u,v)=>{
          const z=mix(start,end*Z,u),height=suv?.11+.047*u:.034+.019*u;
          return body(s,z,floor(z)+v*height,.011);
        },dir);
      }
    },
    underbody:()=>box(black,0,low+.075,(wh[0][2]+wh[1][2])/2,
      2*min(...sizes.map(w=>w.liner)),.09,wh[0][2]-wh[1][2]+.22)
  });
  const roofSkin=(k,a,b,w,o)=>patch(k,lod(20,12,6),lod(22,14,7),(u,v)=>{const z=mix(a,b,v);return crown(z,(2*u-1)*min(w,roofLimit(z)*.991),o)},[0,1,0]);
  if(darkRoof)roofSkin(black,Tr-.036,Tf+.051,.991,.008);
  if(['glc','c300','nx','golf','focus'].includes(id))roofSkin(glass,Tr*.526,Tf+.02,.813,.008);
  if(shape?.pano){
    // 全景玻璃車頂，與後窗連成一片；中間有一道橫梁。
    const [a,b,w,beam]=shape.pano;
    roofSkin(black,a-.02,b+.03,w+.022,.008);
    roofSkin(windowMat,a,b,w,.013);
    if(beam&&!far)line(black,.010,seq(22,t=>crown(beam,(2*t-1)*w,.014)));
  }
  if(!d.taxi&&!far&&shape?.antenna!==false){
    const [x,y,z]=crown(Tr+.24,0);
    if(['altis10','camry7','fit2','tiida1','tiida','focus3','rav4xa30','rav4xa40','crv4','yaris90','yaris150'].includes(id)){
      if(!sedan)line(black,.007,[[x,y,z],[x,min(Y+.066,y+.082),z-.164]]);
    }else if(spec)for(const s of sides)patch(paint,lod(14,7,1),lod(6,3,1),(u,v)=>{
      // 鯊魚鰭天線：前緣斜切，後緣近乎垂直。
      const w=mix(z+mix(.088,-.052,v**1.3),z-mix(.092,.080,v),u);
      return [s*.022*(1-v**1.8)*sin(PI*u**.6)**.75,crown(w,0)[1]-.002+.062*v,w];
    },[s,.3,0]);
    else oval(darkRoof?black:paint,x,y+.018,z,.029,.048,.099);
  }
  for(const end of sides){
    const front=end>0;
    if(!front&&spec?.rear.tall)continue;
    const wind=(u,v,o)=>{
      const u2=u*u;
      const a=front?F-.015-.102*u2:B+.022+(sedan?.118:.051)*u2;
      const b=front?Tf+.026+.067*u2:Tr-.014-.052*u2;
      const w=front?.922:suv?gate.glass:sedan?shape?.rearGlass??.834:mpv?.934:.883;
      return crown(mix(a,b,v),u*(w-.022*v-.033*(2*v-1)**6),o);
    };
    const dir=[0,.65,end];
    const gridU=lod(spec?16:22,14,spec?8:7),gridV=lod(spec?14:17,11,6);
    patch(black,gridU,gridV,(u,v)=>wind(2*u-1,v,spec?lod(.008,.012,.018):.008),dir);
    patch(hi&&!front?[...windowMat.slice(0,3),23]:windowMat,gridU,gridV,(u,v)=>wind((2*u-1)*.969,.046+.888*v,spec?lod(.014,.018,.026):.014),dir);
    if(!far){
      if(front)for(const t of [-.765,.012])line(black,.01,seq(11,u=>wind(t+.706*u,.09+.022*u,.023)));
      if(!front&&!sedan){
        if(hi){
          const hub=wind(.037,.127,.033);
          oval(black,...hub,.035,.027,.031);
          line(black,.011,seq(18,t=>wind(.037+.367*t,.127+.074*t,.044+.009*sin(PI*t))));
          line(clad,.013,seq(22,t=>wind(.259+.476*t,.173+.036*t,.036)));
          line(black,.006,seq(22,t=>wind(.259+.476*t,.173+.036*t,.023)));
        }else line(black,.014,seq(10,u=>wind(.034+.619*u,.132+.069*u,.026)));
      }
    }
    if(!front){
      if(!sedan){
        const spoiler=(u,v)=>{
          const p=crown(Tr+.097,u);
          return [p[0],p[1]+.009-.023*v+.013*sin(PI*v),p[2]-(suv?gate.spoiler:three?.285:.222)*v];
        };
        for(const a of sides)patch(a>0?darkRoof?black:paint:black,far?7:16,far?1:3,(u,v)=>{
          const p=spoiler(u*2-1,v);p[1]+=a*.021;return p;
        },[0,a,0]);
        patch(darkRoof?black:paint,far?7:16,1,(u,v)=>{const p=spoiler(u*2-1,1);p[1]+=(v-.5)*.043;return p},[0,0,-1]);
        for(const s of sides)patch(black,4,1,(u,v)=>{const p=spoiler(s,u);p[1]+=(v-.5)*.043;return p},[s,0,0]);
        line(19,.011,seq(8,t=>spoiler(.64*t-.32,1.025)));
      }else{
        line(19,.01,seq(12,u=>wind((u-.5)*.634,.061,.022)));
        if(id==='m3'||id==='camry'||id==='camry8')line(id==='m3'?gun:paint,.018,seq(24,u=>crown(-Z+.041+.034*(u*2-1)**2,.905*(u*2-1),.018)));
      }
    }
  }
  const nose=F-(upright?.129:.173);
  // 門縫上緣停在側窗下緣。
  const doorHead=z=>{
    const l=shape?.glass?.dlo;if(!l)return belt(z);
    let y=belt(z);
    l.forEach((a,i)=>{const b=l[(i+1)%l.length];if((a[0]-z)*(b[0]-z)<=0&&a[0]!==b[0])y=min(y,mix(a[1],b[1],(z-a[0])/(b[0]-a[0])))});
    return y-.004;
  };
  for(const s of sides){
    const dir=[s,0,0];
    const sideGlass=(z,v,o)=>{
      const h=edge(z),a=.017+kick*sat((post-z)/(post-tip))**3;
      const bottom=min(a,h*.78),cap=max(bottom+.001,h-(upright?.04:.052));
      return cabin(s,z,mix(bottom,cap,v)/max(h,.001),o);
    };
    const cut=v=>id==='crv4'||id==='crv5'?.032+.19*(1-v)**2+.077*v**4:
      id==='rav4xa40'||id==='focus3'?.047+.128*v**2:id==='rav4'?.016+.247*max(0,v-.28)+.062*max(0,1-v*5):.081*(2*v-1)**4;
    const point=(u,v,o)=>sideGlass(mix(tip+cut(v),nose-.046*(2*v-1)**4,u),v,o);
    const quarter=mpv||suv&&!['hrv','nx'].includes(id)||d.series==='fit'||d.series==='tiida'||sedan;
    if(!shape?.glass){
    if(id==='kicks'){
      // Continue the black roof over the rails and down the rear quarter.
      patch(black,lod(42,24,12),4,(u,v)=>{
        const z=mix(B+.048,nose,u),t=sat((tip+.117-z)/.238);
        return cabin(s,z,mix(max(.155,1-.081/max(.081,edge(z))-.49*t),1,v),.006);
      },dir);
      patch(black,14,3,(u,v)=>crown(mix(B+.047,Tr+.084,u),s*(.82+.184*v),.006),[0,1,-1]);
    }
    patch(black,lod(spec?34:50,26,10),lod(spec?6:10,6,3),(u,v)=>point(u,v,.009),dir);
    const bars=[tip];
    if(quarter)bars.push(mix(tip,post,sedan?.174:.279));
    bars.push(post);
    if(upright)bars.push(nose-.294);
    bars.push(nose);
    for(let i=1;i<bars.length;i++){
      const a=bars[i-1],b=bars[i];
      const pillar=(z,v,left)=>{
        const border=z===tip||z===nose;
        const pad=border?.038+(z===tip?cut(.045+.904*v):.087*(2*v-1)**4):z===post?.048:.022;
        const lean=border?0:z===post?-.074:z<post?.044:-.105;
        return z+(left?pad:-pad)+lean*v;
      };
      patch(windowMat,lod(spec?12:18,10,4),lod(spec?6:9,5,2),(u,v)=>sideGlass(mix(pillar(a,v,true),pillar(b,v,false),u),.045+.904*v,.017),dir);
    }
    }
    if(!shape&&(id==='kicks'||id==='rav4'||style==='sienta')){
      patch(black,10,2,(u,v)=>cabin(s,mix(B+.057,tip+.104,u),.146+.382*v,.013),dir);
    }
    if(shape){
      // 高位尾燈由車端資料繪製。
    }else if(d.series==='crv'||id==='fit3'){
      // One continuous light guide around the corner, meeting on the roof rail.
      const pillar=(u,v,o)=>{
        const height=id==='fit3'?.88:id==='crv5'?.9:1;
        const z=mix(B+.016,Tr-.037,v*height);
        const w=id==='crv4'?.201-.121*v:id==='fit3'?.116-.071*v:.168-.081*v;
        const p=u<=0?crown(z,s*(1+u*(id==='fit3'?.086:.163-.062*v))):
          cabin(s,z+u*w,edge(z)/edge(z+u*w));
        p[0]+=s*o*(1+min(0,u)*.75);p[1]+=o*(1-max(0,u));p[2]-=o;
        return p;
      };
      const strip=(k,a,b,t,h,o)=>patch(k,6,lod(15,10,5),
        (u,v)=>pillar(mix(a,b,u),mix(t,h,v),o),[s,.45,-1]);
      for(const e of sides){
        strip(black,0,e,0,1,.02);
        strip(id==='fit3'?gun:red,0,e*.905,0,.974,.026);
        const end=id==='fit3'?.382:id==='crv5'?.779:.927;
        strip(tail,0,e*(id==='crv4'?.683:.338),.008,end,.031);
      }
      if(!far&&id==='crv')for(const v of [.177,.301,.425])strip(tail,-.797,-.188,v,v+.061,.034);
      // Bridge the nearly horizontal lip between the glass and the back panel.
      patch(red,9,6,(u,v)=>{
        const p=pillar(u*2-1,0,.026),q=face(-1,s*(X-.2545+.121*u),J-.044,.032);
        return p.map((x,i)=>mix(q[i],x,v)+(i===1?.04*sin(PI*v):0));
      },[s*.38,1,-1]);
      if(id!=='crv'){
        // Join the outer lens to the vertical light across the belt line.
        patch(red,8,4,(u,v)=>{
          const z=B+.016+u*(id==='fit3'?.101:.156);
          return body(s,z,belt(z)-(.112-.09*u)*(1-v),.023);
        },dir);
        patch(tail,5,3,(u,v)=>{
          const z=B+.017+u*.046;
          return body(s,z,belt(z)-.091*(1-v),.029);
        },dir);
      }
    }else if(id==='fit2'||id==='tiida1'||id==='focus3'){
      // High corner lenses on the early hatchbacks, wrapping onto the D pillar.
      const tipZ=tip+(id==='focus3'?.175:.036);
      const panel=(u,v,o)=>{
        const h=(id==='fit2'?.541:id==='tiida1'?.435:.35)*(1-u**1.37);
        const z=mix(B+.05,tipZ,u)+.07*v;
        return v<.26?body(s,z,belt(z)-(.157-.112*u)*(1-v/.26),o):
          cabin(s,z,h*(v-.26)/.74,o);
      };
      patch(red,12,10,(u,v)=>panel(u,v,.015),dir);
      patch(tail,9,5,(u,v)=>panel(.056+.71*u,.146+.35*v,.021),dir);
      if(!far)patch(id==='fit2'?chrome:turn,9,2,(u,v)=>panel(.061+.655*u,.526+.157*v,.022),dir);
    }else if(id==='tiida'){
      const pillar=(u,v)=>cabin(s,mix(B+.069,tip+.022,u)+.082*v,.05+v*.435,.016);
      patch(red,7,8,pillar,dir);
      patch(tail,4,8,(u,v)=>{const p=pillar(.19+.29*u,v);p[0]+=s*.006;return p},dir);
      const begin=B+.069,end=tip+.022;
      patch(red,8,3,(u,v)=>{
        const z=mix(begin,end,u);
        return body(s,z,belt(z)-(.155-.114*u)*(1-v),.013);
      },dir);
      patch(tail,4,4,(u,v)=>{
        const z=mix(begin,end,.19+.29*u);
        return body(s,z,belt(z)-.133*(1-v),.018);
      },dir);
    }
    if(far)continue;
    const silver=shape?!!shape.chrome:['camry7','camry8','altis11','crv5','crv4','glc','c300','nx','crv','tiida','camry','altis'].includes(id);
    if(!shape?.glass)for(const v of [0,1])line(silver&&(!v||id!=='mazda3')?chrome:black,.008,seq(36,u=>point(u,v,.018)));
    const rearHinge=shape?.doors?.[0]??(quarter?mix(tip,post,sedan?.174:.279):max(tip+.157,wh[1][2]+.033));
    const hinges=three?[shape?.doors?.[0]??post,shape?.doors?.[1]??nose-.029]:[rearHinge,post,shape?.doors?.[1]??nose-(upright?.299:.037)];
    // 掀背車的後門切線沿輪拱收窄。門把和門縫分別定位，讓把手落在肩線上。
    const cuts=shape?.shut;
    const shutGap=(path,horizontal=false)=>doorGap(patch,s,body,path,horizontal,sideNormal);
    const bottom=z=>spec?.skirt?.(z)??low+(suv?.143:.084);
    const aft=max(wh[1][2]+lip+(spec?.arch??0)+.039,hinges[0]+.054);
    const fore=min(wh[0][2]-lip-(spec?.arch??0)-.04,hinges.at(-1));
    if(hi)shutGap(u=>{
      if(cuts)return [mix(cuts[0][0][1],cuts.at(-1)[0][1],u),cuts[0][0][0]];
      const z=mix(aft,fore,u);
      return [z,bottom(z)];
    },true);
    for(const [i,a] of hinges.entries()){
      const b=i===0?aft:i===hinges.length-1?fore:a;
      if(hi&&!shape?.glass)doorTop(patch,s,cabin,a,sideGlass);
      if(cuts){
        const rows=cuts[i],seam=track(rows),y0=rows[0][0],y1=doorHead(a);
        const path=t=>{const y=mix(y0,y1,t);return [seam(y),y]};
        if(hi)shutGap(path);
        else patch(clad,16,1,(u,v)=>{const [z,y]=path(u);return body(s,z+.008*(v-.5),y,.009)},dir);
      }else{
        // 後門從窗腳沿輪拱外緣往前收。用圓滑的最大值接回門板，避免切過護眉。
        const start=doorHead(a),end=bottom(b),r=lip+(spec?.arch??0)+.022,p=spec?.archPow??2;
        const path=t=>{
          const y=mix(start,end,t);
          let z=mix(a,b,t*t*(3-2*t))+(i===0?-.038:.019)*sin(PI*t);
          if(i===0){
            const limit=wh[1][2]+r*(1-sat((y-R)/r)**p)**(1/p);
            z=(z+limit+Math.hypot(z-limit,.009))/2;
          }
          return [z,y];
        };
        if(hi)shutGap(path);
        else patch(clad,22,1,(t,u)=>{const [z,y]=path(t);return body(s,z+.008*(u-.5),y,.009)},dir);
      }
      if(i===hinges.length-1)break;
      if(id==='hrv'&&i===0){
        line(gun,.018,seq(6,t=>sideGlass(tip+.168+.085*t,.294+.283*t,.029)));
        continue;
      }
      const z=shape?.handles?.[i]?.[0]??a+(shape?.pull?.[0]??.176);
      const y=shape?.handles?.[i]?.[1]??belt(z)-(shape?.pull?.[1]??.112);
      if(hi){
        doorPull(patch,s,body,z,y,shape?.pull?shape.pull[2]:silver?27:paint,{compact:X<.879,flush:!!shape?.pull});
        continue;
      }
      if(shape?.pull){
        patch(shape.pull[2]===paint?clad:black,8,1,(u,v)=>body(s,z+.196*(u-.5),y+.024*(v-.5),.010),dir);
        continue;
      }
      oval(black,s*(width(z,y)+.002),y,z,.008,.024,.089);
      oval(silver?chrome:paint,s*(width(z,y)+.012),y+.008,z,.018,.016,.099);
    }
    const rearDoor=wh[1][2]+lip+.025,frontDoor=wh[0][2]-lip-.025;
    if(!shape&&['altis10','camry7','tiida1','rav4xa30'].includes(id)){
      const k=id==='camry7'?chrome:id==='rav4xa30'?clad:paint;
      patch(k,23,4,(u,v)=>{
        const z=mix(rearDoor,frontDoor,u),y=(suv?.5:.441)-.043*u+.034*v;
        return body(s,z,y,.007+.012*sin(PI*v)*sin(PI*u)**.4);
      },dir);
    }
    if(suv||id==='gr'||d.series==='focus'||id==='m3'){
      patch(suv&&silver?chrome:gun,22,2,(u,v)=>{
        const z=mix(rearDoor,frontDoor,u);
        return body(s,z,low+(suv?.077:.045)+.023*v+.026*(1-u)**3,.017);
      },dir);
    }
    if(id==='yarisCross'&&!shape){
      patch(clad,12,2,(u,v)=>cabin(s,mix(B+.034,tip+.102,u),.12+.198*v,.017),dir);
    }
    if(style==='sienta'&&!shape)line(black,.013,seq(18,u=>body(s,mix(B+.045,-.77,u),.825,.013)));
    const raised=shape?.raisedRails||style==='rav4xa30'||style==='rav4xa40';
    if(shape?.flushRails||raised||suv&&!['hrv','nx','cayenne'].includes(id)){
      if(id==='rav4xa30'&&!spec)for(const t of [.077,.923]){
        const [x,y,z]=crown(mix(Tr+.114,Tf-.038,t),s*.877);
        oval(black,x,y+.029,z,.049,.057,.101);
      }
      if(shape?.flushRails){
        // 貼頂式行李架橫斷面為半橢圓，兩端沒入車頂。
        const [back,front]=shape.flushRails;
        patch(chrome,lod(24,12,6),lod(8,4,3),(u,v)=>{
          const z=mix(back,front,u),t=PI*v,r=sin(PI*u)**.4;
          return crown(z,s*(.872+.038*r*Math.cos(t)),r*(.008+.030*sin(t))-.006);
        },[0,1,0]);
      }else if(spec){
        // 車頂架腳座隨頂面起伏，兩端埋入鈑金，避免細管懸空。
        const rail=(u,v)=>{
          const z=mix(Tr+.09,Tf-.045,u),t=PI*v,r=sin(PI*u)**.45;
          const foot=raised?.029*r:0;
          return crown(z,s*(.865+.035*r*Math.cos(t)),foot+.033*r*sin(t)-.004);
        };
        patch(black,lod(23,14,6),lod(6,4,3),rail,[0,1,0]);
        if(raised)for(const t of [.09,.91]){
          const [x,y,z]=rail(t,.5);
          oval(black,x,y-.019,z,.032,.033,.093);
        }
      }
      else line(id==='glc'||id==='crv'?chrome:gun,id==='rav4xa30'?.032:.019,seq(23,t=>crown(mix(Tr+.114,Tf-.038,t),s*.877,.013+.034*sin(PI*t))));
    }
    const M=shape?.mirror,z=M?.[2]??hinges.at(-1)-.128,y=belt(z)+(M?.[1]??.119);
    if(hi)wingMirror(patch,id==='modelYJuniper'?'modelY':id,s,sideGlass(z,.084,.014),X+(M?.[0]??.086),y,z-.119,darkRoof?10:paint);
    else if(M){
      const x=X+M[0];
      line(black,.025,[sideGlass(z,.084,.014),[s*(x-.02),y-.03,z-.048]]);
      oval(black,s*x,y,z-.055,.094,.061,.086);
      oval(paint,s*x,y+.017,z-.042,.094,.050,.080);
      oval(chrome,s*x,y+.005,z-.127,.078,.040,.014);
    }
    else{
      line(black,.025,[sideGlass(z,.084,.014),[s*(X+.077),y,z-.048]]);
      oval(black,s*(X+.094),y,z-.055,.106,.066,.089);
      oval(darkRoof?black:paint,s*(X+.094),y+.022,z-.04,.108,.054,.081);
      oval(chrome,s*(X+.094),y+.006,z-.127,.086,.043,.016);
    }
  }
  if(d.taxi){
    const z=mix(Tr,Tf,.566);
    box(black,0,Y+.006,z,.542,.039,.226);
    box(14,0,Y+.091,z,.49,.143,.17);
    for(const s of sides){
      label(3,0,Y+.093,z+s*.087,.481,.134,s,false,true);
      if(!far)patch((u,v)=>[u,v,4,16],18,4,(u,v)=>body(s,.377-s*(u-.5)*.579,.573+.14*(v-.5),.011),[s,0,0]);
    }
  }
  if(spec){
    spec.draw({...ctx,line,...ends(spec,{creases,d,hi,far,mesh:ctx.mesh,width0,belt,roof,rail,edge,ridge,floor,arch,lip,incline,sideNormal,probe:ctx.probe}),
      d,X,Y,Z,R,low,lip,wh,body,belt,floor,arch,rail,edge,crown,cabin,width,width0,windowMat,
      // 以垂直軸轉 180 度，車頭用的徽章零件可直接用在車尾。
      turned:z0=>(k,n,m,f,dir)=>patch(k,n,m,(u,v)=>{const p=f(u,v);return [-p[0],p[1],2*z0-p[2]]},[-dir[0],dir[1],-dir[2]])});
    return;
  }
  if(gate)suvTail({...ctx,face,body,width,lod,floor},gate);
  fascia({...ctx,panel,style,face,body,belt,crown,width,lod,floor,gate});
}
