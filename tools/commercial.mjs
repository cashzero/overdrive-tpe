import {garbageBody} from './garbage.mjs';
import {mixerBody} from './mixer.mjs';
import {truckCab,truckBed} from './truck_body.mjs';
import {doorGap,doorPull} from './door.mjs';
import {crest} from './crest.mjs';
import {cabEnd} from './cab_ends.mjs';
import {cabs} from './cab_data.mjs';
import {track} from './surface.mjs';
import {ruby} from './rear.mjs';
import {wingMirror} from './wing_mirror.mjs';
// Taiwan cab-over fleet. The same cross sections drive the cab shell, glazing,
// lamps and trim, so the outer pieces follow the windscreen rake and corners.
const {PI,sin,cos,min,max,abs,sqrt}=Math;
const mix=(a,b,t)=>a+(b-a)*t,clamp=x=>max(0,min(1,x));
const seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const sides=[-1,1],paint=0,chrome=2,head=4,tail=5,turn=8,alloy=9,gun=10,rubber=11,drl=18;
const black=[.006,.008,.011,3],clad=[.027,.031,.036,3],white=[.73,.76,.79,3],silver=[.41,.44,.46,3];
const jade=[.008,.248,.252,3],navy=[.007,.063,.119,3],gold=[.86,.39,.012,3],red=[.29,.004,.009,3];

const strokes={
  F:[[[1,1],[0,1],[0,0]],[[0,.52],[.8,.52]]],U:[[[0,1],[0,.12],[.14,0],[.86,0],[1,.12],[1,1]]],S:[[[1,1],[.1,1],[0,.9],[0,.6],[.1,.5],[.9,.5],[1,.4],[1,.1],[.9,0],[0,0]]],
  O:[[[.14,1],[.86,1],[1,.86],[1,.14],[.86,0],[.14,0],[0,.14],[0,.86],[.14,1]]],H:[[[0,0],[0,1]],[[1,0],[1,1]],[[0,.5],[1,.5]]],I:[[[.5,0],[.5,1]]],N:[[[0,0],[0,1],[1,0],[1,1]]],
  C:[[[1,.88],[.86,1],[.14,1],[0,.86],[0,.14],[.14,0],[.86,0],[1,.12]]],A:[[[0,0],[.5,1],[1,0]],[[.18,.34],[.82,.34]]],
  R:[[[0,0],[0,1],[.82,1],[1,.86],[1,.62],[.82,.48],[0,.48]],[[.56,.48],[1,0]]],
  T:[[[0,1],[1,1]],[[.5,1],[.5,0]]],E:[[[1,1],[0,1],[0,0],[1,0]],[[0,.52],[.82,.52]]],
  V:[[[0,1],[.5,0],[1,1]]],L:[[[0,1],[0,0],[1,0]]],K:[[[0,0],[0,1]],[[1,1],[0,.48],[1,0]]],
  B:[[[0,0],[0,1],[.78,1],[.96,.86],[.96,.62],[.78,.52],[0,.52]],[[.78,.52],[1,.38],[1,.14],[.82,0],[0,0]]]
};strokes[7]=[[[0,1],[1,1],[.31,0]]];strokes[5]=[[[1,1],[0,1],[0,.55],[.9,.55],[1,.44],[1,.1],[.9,0],[0,0]]];strokes[0]=strokes.O;
strokes[1]=[[[.26,.82],[.56,1],[.56,0]],[[.2,0],[.88,0]]];strokes[4]=[[[.8,0],[.8,1],[.06,.34],[1,.34]]];
// 由窗台向車頂收窄、前擋中央拱高、頂角半徑（公尺）。各車的前後緣位置沿用車端資料。
const cabCurves={
  jspace:[.069,.014,.123],townace:[.083,.013,.109],canter:[.046,.018,.137],
  garbage:[.049,.021,.148],mixer:[.053,.024,.169],hino500:[.055,.021,.158],semi:[.048,.025,.174],
  bus:[.026,.021,.144],ebus:[.022,.027,.132],minibus:[.062,.028,.195],
  coach:[.044,.049,.203],coach3:[.039,.055,.218]
};
export function commercial({id,d,hi,far,mesh,busSign,patch,line,box,oval,label,plate,fitting}){
  const {hx:X,hz:Z,hy:Y,r:R,wh,heavy}=d;
  const bus=id==='bus',ebus=id==='ebus',mini=id==='minibus',coach=id==='coach',coach3=id==='coach3';
  const isCoach=coach||coach3,isBus=bus||ebus||mini||isCoach;
  const van=id==='jspace',town=id==='townace',hino=id==='hino500',canter=id==='canter',semi=id==='semi';
  const mixer=id==='mixer',garbage=id==='garbage',truck=canter||hino||semi||mixer||garbage;
  const long=isBus||van,lod=(a,b,c)=>hi?a:far?c:b;
  const top=bus?Y-.235:ebus?Y-.260:mini?Y-.023:isCoach?Y-.220:canter?2.37:garbage?2.695:mixer?3.06:semi?3.076:Y;
  const base=bus?.265:ebus?.265:mini?.280:isCoach?.320:semi?.370:heavy?.365:.193;
  const cab=cabs[id],{sill,corner,power,rake,wrap}=cab;
  const shell=isBus&&cab.front.base?cab.front.base:paint;
  const back=long?-Z:Z-(town?1.711:hino?2.244:garbage?2.178:mixer?2.48:semi?2.72:1.936);
  const W=X-(canter?.064:hino?.044:garbage?.053:mixer?.036:semi?.040:.012),deck=R*2+(mini?.055:.079);
  const glass=far?1:[W-.054,sill,Z-(mini?1.15:isCoach?1.45:isBus?1.23:heavy?1.149:1.18),1];
  const roof=top-(coach3?.160:coach?.150:ebus?.120:mini?.166:semi?.160:heavy?.142:.121),n=lod(30,20,12);
  // Front surfaces use absolute metres; the roof arches down toward each gutter.
  const nose=track(cab.profile),low=nose(sill),tailEnd=long&&cab.rear,seat=tailEnd&&track(tailEnd.profile);
  const [taper,bow,radius]=cabCurves[id],fraction=y=>clamp((y-sill)/(roof-sill));
  const width=y=>W-taper*fraction(y)**1.58-.025*clamp((base+.13-y)/.13);
  // 轉角是超橢圓，t=1 時切線剛好接上車側。
  const bend=(t,n)=>1-(1-min(1,abs(t))**n)**(1/n);
  const front=(y,t)=>Z-.022-(y<sill?nose(y):low+rake*fraction(y)-bow*4*fraction(y)*(1-fraction(y))*(1-t*t))-corner*bend(t,power);
  const tailAt=(y,t)=>tailEnd?-Z+.022+seat(y)+tailEnd.corner*bend(t,tailEnd.power):back;
  const face=(x,y,o=0)=>[x,y,front(y,x/width(y))+o];
  const side=(s,z,y,o=0)=>[s*(width(y)+o),y,z];
  const band=(k,x0,x1,y0,y1,h0,h1,o=.009)=>{
    patch(k,abs(x1-x0)>W?n:lod(9,6,3),2,(u,v)=>face(mix(x0,x1,u),mix(y0,y1,u)+mix(h0,h1,u)*(v-.5),o),[0,0,1]);
  };
  const wide=(k,w,y,h,o)=>band(k,-w,w,y,y,h,h,o);
  const cols=lod(26,18,10),spread=u=>{const t=2*u-1;return Math.sign(t)*sin(abs(t)*PI/2)**.8};
  const rows=[base,base+.115,deck,mix(deck,sill,.5),...seq(lod(8,6,3),t=>mix(sill,roof,t))],upper=rows.length-1-4;
  const height=v=>{const p=v*(rows.length-1),i=min(rows.length-2,Math.floor(p));return mix(rows[i],rows[i+1],p-i)};
  const above=v=>height((4+v*upper)/(rows.length-1)),lo=y=>y<sill-1e-6?wrap:0;
  patch(shell,cols,upper,(u,v)=>{const y=above(v);return face(spread(u)*width(y),y)},[0,0,1]);
  if(!tailEnd)patch(shell,2,rows.length-1,(u,v)=>{const y=height(v);return [(2*u-1)*width(y),y,back]},[0,0,-1]);
  cabEnd({hi,far,mesh,patch,label,line,oval,plate,d},cab.front,{end:1,corner,power,wide:width,zAt:y=>Z-.022-nose(y),ref:.75,wrap,low:base,high:sill});
  if(tailEnd)cabEnd({hi,far,mesh,patch,label,line,oval,plate,d},tailEnd,{end:-1,corner:tailEnd.corner,power:tailEnd.power,wide:width,zAt:y=>Z-.022-seat(y),ref:.9,wrap:.02,low:base,high:roof});
  // 接縫底下墊一條同色窄帶，細節層之間不會透光。
  patch(shell,cols,1,(u,v)=>{const y=sill+.02*(2*v-1);return face(spread(u)*width(y)*.998,y,-.004)},[0,0,1]);
  // 兩側以橢圓弧收到雨槽，車頭與車尾的圓角長度不隨巴士軸距拉長。
  const roofEdge=(t,v)=>{
    const x=t*width(roof),r=clamp(1-(width(roof)-abs(x))/radius);
    const crown=(1-.13*t*t)*Math.sqrt(1-r*r);
    const q=sin(PI*(v-.5)),z=mix(tailAt(roof,t),front(roof,t),.5+.5*q);
    const run=front(roof,t)-tailAt(roof,t);
    const end=clamp(1-min(front(roof,t)-z,z-tailAt(roof,t))/min(run*.32,radius*3));
    return [x,roof+(top-roof)*crown*Math.sqrt(1-end*end),z];
  };
  patch(shell,cols,lod(22,16,8),(u,v)=>roofEdge(spread(u),v),[0,1,0]);
  box(black,0,base+.088,(back+Z)/2,W*1.45,.161,Z-back-.33);
  for(const s of sides){
    const dir=[s,0,0],lip=R+(mini?.048:heavy?.067:.047);
    const behind=y=>tailEnd?tailAt(y,1)+.02:back;
    for(const [a,b] of [[2,4],[4,rows.length-1]])patch(shell,2,b-a,(u,v)=>{
      const y=height((a+v*(b-a))/(rows.length-1));
      return side(s,mix(behind(y),front(y,1)-(b===4?wrap:0),u),y);
    },dir);
    for(const z of tailEnd?[1,-1]:[1])patch(shell,1,far?4:14,(u,v)=>{
      const y=mix(base,z>0?sill:roof,v);return side(s,z>0?front(y,1)-wrap+.02*(2*u-1):behind(y)+.02*(2*u-1),y,-.004);
    },dir);
    // Flat sections below the belt end at a real arch instead of covering a tyre.
    let start=null;
    const skirt=(a,b)=>patch(shell,1,2,(u,v)=>{
      const y=height(2*v/(rows.length-1));
      return side(s,mix(a??behind(y),b??front(y,1)-wrap,u),y);
    },dir);
    for(const [,,z] of [...wh].reverse()){
      if(z<back)continue;
      skirt(start,z-lip);start=z+lip;
      const arc=(u,r)=>[z-r*cos(PI*u),R+r*sin(PI*u)];
      patch(shell,n,1,(u,v)=>{const [q,y]=arc(u,lip);return side(s,q,mix(y,deck,v))},dir);
      patch(black,n,1,(u,v)=>side(s,...arc(u,lip),-.34*v),[0,-1,0]);
      patch(black,n,1,(u,v)=>{const [q,y]=arc(u,lip);return [s*(W-.321),mix(base,y,v),q]},dir);
      patch(heavy&&!mini&&!isCoach?clad:shell,n,2,(u,v)=>side(s,...arc(u,lip+v*(mini?.036:heavy?.055:.026)),.022-.016*v*v),dir);
      for(const a of sides)patch(clad,1,1,(u,v)=>side(s,z+a*(lip+.023*u),mix(base,R,v),.01),dir);
    }
    skirt(start,null);
    if(!far){
      const zRear=tailEnd?tailAt(roof,1)+.035:back+.024;
      line(gun,.008,seq(14,t=>side(s,mix(zRear,front(roof,1)-.028,t),roof-.008,.005)));
    }
  }
  // Window surrounds, tapered A pillars and windscreen wipers.
  const windshield=(k,pad,o)=>patch(k,cols,lod(10,7,4),(u,v)=>{
    const y=mix(sill+(isCoach?-.016:.008)+pad,roof-(semi?.078:.029)-pad,v);
    if(mini||isCoach){
      const t=spread(u),r=(mini?.074:.046)*(2*v-1)**8;
      return face(t*(width(y)*.99-pad-r),y,o);
    }
    return face(spread(u)*(width(y)*(heavy?.985:.965)-pad-.019*(2*v-1)**8),y,o);
  },[0,.3,1]);
  windshield(black,0,.009);windshield(glass,.032,.016);
  // 客運的深色 A 柱繞過擋風玻璃兩角，接至前門與駕駛窗的膠框。
  if(isCoach)for(const s of sides){
    patch(black,far?4:8,5,(u,v)=>{
      const y=mix(sill,roof-.065,v),t=1-.057*(1-u)**3;
      return [s*(width(y)+.005)*t,y,front(y,t)+.003];
    },[s,0,1]);
    patch(black,1,5,(u,v)=>{
      const y=mix(sill,roof-.065,v);
      return side(s,front(y,1)+.003-.069*u,y,.005);
    },[s,0,0]);
  }
  if(!far)for(const s of sides){
    const x=s*W*(isBus?.38:.418);
    line(black,isBus?.017:.014,[face(x-.122,sill+.042,.037),face(x+.075,sill+.146,.037)]);
    line(black,isBus?.015:.012,seq(10,t=>face(x+(t-.5)*W*.73,sill+.135+.041*t,.042)));
  }
  const windowPanel=(s,a,b,lo,up,o=.012)=>{
    for(const [k,p] of [[black,0],[glass,.036]]){
      patch(k,2,lod(10,8,4),(u,v)=>{
        const y=mix(lo+p,up-p,v),end=b??front(y,1)-.056;
        const inset=p+.04*(2*v-1)**8;
        return side(s,mix(a+inset,end-inset,u),y,o+p*.19);
      },[s,0,0]);
    }
  };
  const door=Z-(van?1.485:town?1.512:mini?1.25:isCoach?1.72:isBus?1.61:mixer?1.828:semi?1.92:1.621);
  if(truck)truckCab({d,far,canter,semi,side,front,face,W,Z,top,roof,back,sill,door,glass,patch,line,box,oval,fitting});
  else if(!isBus)for(const s of sides){
    windowPanel(s,door+.044,null,sill-.018,roof-(semi?.195:.043));
    if(far)continue;
    const seam=[door+.046,sill-.119];
    if(hi&&(van||town)){
      doorGap(patch,s,side,t=>[door,mix(roof-.014,base+.156,t)]);
      doorPull(patch,s,side,seam[0]+.106,seam[1],gun,{utility:true});
    }else{
      line(black,.006,seq(12,t=>side(s,door,mix(roof-.014,base+.156,t),.006)));
      box(clad,s*(W+.012),seam[1],seam[0]+.106,.021,.061,.19);
      box(gun,s*(W+.028),seam[1]+.009,seam[0]+.106,.018,.026,.147);
    }
    line(gun,.011,seq(6,t=>{
      const y=mix(sill,roof-.086,t);return side(s,front(y,1)-.149,y,.034);
    }));
  }
  if(!far&&(town||van))for(const s of sides){
    const z=front(sill,1)-.080,x=W+.115,y=sill+.117;
    if(hi){
      wingMirror(patch,id,s,side(s,z,sill+.049),x,y,z-.081);
      continue;
    }
    line(black,.017,[side(s,z,sill+.049),[s*x,y-.132,z+.062],[s*x,y+.014,z+.042]]);
    oval(black,s*x,y,z+.049,.103,.116,.062);
    oval(chrome,s*x,y,z-.002,.081,.095,.016);
  }
  const badge=(y,w,h,end=1)=>{
    const z=end>0?front(y,0)+.010:tailAt(y,0)-.010;
    if(hi&&town&&end>0){crest({patch,label,d},y,z+.012);return}
    if(!hi||!van)box(gun,0,y,z,w,.92*h,.016);
    label(6,0,y,z+end*.011,w,h,end);
  };
  if(cab.logo)badge(...cab.logo);
  if(mini&&!far){
    crest({patch,label,d},.906,front(.906,0)+.016,[.108,.074],24);
    const backView=([x,y,z])=>[-x,y,-z];
    const rearPatch=(k,n,m,f,dir)=>patch(k,n,m,(u,v)=>backView(f(u,v)),backView(dir));
    crest({patch:rearPatch,d},1.115,-tailAt(1.115,0)+.013,[.082,.054],18);
    line(black,.012,[[0,1.345,tailAt(1.345,0)-.023],[.14,1.418,tailAt(1.418,.14)-.024]]);
    line(black,.014,seq(6,t=>[.12+.506*t,1.421,tailAt(1.421,.12+.506*t)-.024]));
  }
  if(coach3){
    // 斜槓跨越中線，無法由左右對稱的車頭零件描述。
    band(chrome,-.338,.338,.795,.993,.021,.021,.012);
    if(!far){
      const y=.894,z=front(y,0);
      oval(chrome,0,y,z+.022,.073,.073,.01);
      oval(navy,0,y,z+.031,.056,.056,.006);
      const rear=tailAt(2.276,0);
      oval(chrome,0,2.276,rear-.011,.065,.065,.012);
      oval(navy,0,2.276,rear-.022,.049,.049,.006);
      box(chrome,0,2.276,rear-.03,.101,.016,.004);
      box(chrome,0,y,z+.039,.105,.018,.005);
    }
  }
  // 車頭字樣：以立體筆畫貼著面板排字，由觀看者左側往右。
  if(!far)for(const {t,x,y,w,h,gap,k} of cab.letters??[])[...t].forEach((ch,i)=>{
    for(const path of strokes[ch])line({chrome,gun,redtext:[.42,.006,.010,3]}[k],h*.17,path.map(([u,v])=>face(x+i*(w+gap)+u*w,y+v*h,coach||truck?.016:.006)));
  });
  plate(1,cab.plate,front(cab.plate,0)+.012);
  if(tailEnd){if(tailEnd.logo)badge(...tailEnd.logo,-1);plate(-1,tailEnd.plate,tailAt(tailEnd.plate,0)-.012)}
  if(garbage)return garbageBody({d,far,patch,line,box,oval,plate,label,fitting});
  if(mixer)return mixerBody({d,far,patch,line,box,oval,plate,fitting});
  if(semi){
    // 6x4 底盤縱樑、後驅動雙軸、油箱、工作平台、螺旋風管與第五輪
    const rearLen=back+Z,rcz=(back-Z)/2;
    for(const s of sides){
      box(clad,s*.46,.90,rcz,.11,.24,rearLen+.15);
      // 驅動雙軸輪拱擋泥板（z = -1.60, -2.85）
      const rM=R+.055;
      for(const az of [wh[1][2],wh[2][2]]){
        patch(clad,lod(18,12,6),1,(u,v)=>[s*(.62+.60*v),R+rM*sin(PI*u),az+rM*cos(PI*u)],[0,1,0]);
      }
      box(clad,s*.92,R+rM,(wh[1][2]+wh[2][2])/2,.60,.045,wh[1][2]-wh[2][2]);
      box(rubber,s*.92,R*.78,wh[2][2]-rM,.56,R*.92,.038);
      if(!far){
        box(gun,s*.46,.72,(wh[1][2]+wh[2][2])/2,.10,.08,1.85);
        for(const az of [wh[1][2],wh[2][2]])oval(black,s*.46,.70,az,.11,.10,.11);
      }
    }
    // 兩組驅動軸橋殼
    for(const az of [wh[1][2],wh[2][2]]){
      box(black,0,R,az,1.86,.18,.22);
      oval(black,0,R,az,.22,.22,.24);
    }
    // 左側大型鋁合金油箱、右側尿素箱與電瓶排氣箱
    fitting('fuel',alloy,.95,.68,-.347);
    fitting('toolbox',gun,-.95,.68,-.317);
    if(!far){
      for(const dz of [-.388,.388])fitting('strap',clad,.95,.68,-.347+dz);
      box(silver,-.95,.82,-.05,.24,.18,.30);
    }
    // 駕駛室後方鋁製工作平台與風管架
    box(alloy,0,1.05,-.32,1.24,.045,1.12);
    if(!far){
      for(const s of sides)box(gun,s*.32,1.62,back-.08,.045,1.18,.045);
      box(gun,0,2.18,back-.08,.68,.045,.045);
      // 紅、黃、黑三條螺旋氣電管線延伸接合至貨櫃前壁（z = -0.78）
      for(const [k,ox,oz] of [[red,-.16,0],[gold,0,.03],[black,.16,0]]){
        line(k,.017,seq(14,t=>[ox+.04*sin(t*PI*4),mix(2.12,1.62,t)-.18*sin(t*PI),mix(back-.10,-.78+oz,t)]));
      }
    }
    // 第五輪聯結盤（位於 z = -2.15，拖引半掛車中心）
    const hz5=-2.15;
    box(gun,0,1.10,hz5,1.02,.13,.56);
    patch(clad,lod(20,14,8),1,(u,v)=>{
      const a=u*2*PI,r=mix(.14,.48,v);
      return [r*sin(a),1.23,hz5+r*cos(a)];
    },[0,1,0]);
    for(const s of sides){
      box(clad,s*.28,1.19,hz5-.44,.22,.07,.32);
      box(gun,s*.52,1.09,hz5,.09,.12,.38);
    }
    // 車頭後保險桿橫樑（聯結時隱於半掛車下方，不啟用尾燈材質 5 以免干擾全車尾燈判定）
    box(clad,0,.84,-Z+.06,2.08,.18,.12);
    for(const s of sides){
      box(black,s*.78,.84,-Z+.01,.34,.14,.04);
      box(red,s*.74,.84,-Z-.015,.16,.09,.02);
      box(turn,s*.88,.84,-Z-.015,.07,.09,.02);
    }
    return;
  }
  if(van){
    for(const s of sides){
      const split=-.662;
      windowPanel(s,split,door-.028,sill-.018,roof-.055);
      windowPanel(s,back+.235,split-.008,sill-.018,roof-.055);
      if(!far){
        line(black,.006,seq(10,t=>side(s,split,mix(roof-.036,.356,t),.008)));
        line(black,.006,[side(s,split,.356,.008),side(s,door,.356,.008)]);
        box(gun,s*(W+.008),.936,back+.766,.025,.045,1.413);
        if(hi)doorPull(patch,s,side,door-.213,.889,gun,{utility:true});
        else box(black,s*(W+.024),.889,door-.213,.022,.047,.189);
        box(clad,s*(W+.006),.282,(wh[0][2]+wh[1][2])/2,.026,.069,d.wb-2*(R+.062));
        line(gun,.006,seq(10,u=>side(s,mix(back+.036,front(.972,1),u),.972,.006)));
      }
    }
    // 尾門雨刷、擾流片與第三煞車燈。
    box(paint,0,roof-.006,tailAt(roof,0)-.012,1.24,.030,.10);
    box(19,0,roof-.030,tailAt(roof,0)-.052,.30,.018,.013);
    if(!far){
      oval(black,.036,1.262,tailAt(1.262,0)-.020,.034,.033,.022);
      line(black,.010,[[.036,1.262,tailAt(1.262,0)-.036],[.451,1.300,tailAt(1.3,.5)-.030]]);
      for(let i=-3;i<=3;i++)line(paint,.013,seq(12,t=>roofEdge(i*.2,.14+.72*t)));
    }
    return;
  }
  if(isBus){
    // 五款台灣公車／國道客運共用模組：齊平大客窗、貼身電動客門、兔耳後照鏡、流線空調／電巴頂罩與獨立 LED 燈箱。
    const sign=d.busSign||busSign;
    const hiGlass=roof-(ebus?.255:.305);
    const loGlass=sill+(ebus?.015:.035);
    const zBack=tailAt(sill,1)+.14,zFront=y=>front(y,1)-.055;
    // 連續齊平黑框客窗帶：完全消除分片圓角在窗柱間造成的白色三角破洞。
    const flushGlazing=(s,z0,z1Fn,lo,up,splits,transomY)=>{
      const dir=[s,0,0],rowsG=lod(8,6,3);
      const zEnd=y=>typeof z1Fn==='function'?z1Fn(y):z1Fn;
      // 黑色黏著框外皮＋內縮深色玻璃面
      patch(black,2,rowsG,(u,v)=>{const y=mix(lo,up,v);return side(s,mix(z0,zEnd(y),u),y,.011)},dir);
      patch(glass,2,rowsG,(u,v)=>{const y=mix(lo+.034,up-.034,v);return side(s,mix(z0+.032,zEnd(y)-.032,u),y,.016)},dir);
      // 齊平黑色窗柱分隔條（貼合車窗表面）
      for(const z of splits){
        patch(black,1,rowsG,(u,v)=>{const y=mix(lo+.005,up-.005,v);return side(s,z+(u-.5)*.058,y,.020)},dir);
        if(!far)line(gun,.008,[side(s,z,lo+.04,.024),side(s,z,up-.04,.024)]);
      }
      if(!far){
        // 上下膠條與氣窗推拉中橫框
        for(const y of [lo+.014,up-.014])line(black,.014,[side(s,z0,y,.022),side(s,zEnd(y),y,.022)]);
        if(transomY){
          patch(clad,2,1,(u,v)=>{const y=transomY+(v-.5)*.036;return side(s,mix(z0+.025,zEnd(y)-.025,u),y,.021)},dir);
          for(let i=0;i<splits.length;i++){
            const zm=i?((splits[i-1]+splits[i])/2):(z0+splits[0])/2;
            box(alloy,s*(width(transomY+.07)+.026),transomY+.07,zm,.012,.018,.135);
          }
        }
      }
    };
    // 貼齊車身的精緻電動客門（右側 -X，僅微凸 1.2~1.6 cm，不再浮出車體！）
    const busDoor=(zc,dw,dLo,dHi)=>{
      const s=-1,dir=[-1,0,0],z0=zc-dw/2,z1=zc+dw/2;
      patch(black,2,lod(8,6,3),(u,v)=>side(s,mix(z0,z1,u),mix(dLo,dHi,v),.012),dir);
      const lw=dw*.465;
      for(const a of sides){
        const lz=zc+a*(dw*.25),a0=lz-lw/2,a1=lz+lw/2;
        // 市區公車／電巴雙折門：通透上下玻璃＋下緣塗裝＋中央防夾橡膠縫與不鏽鋼扶手
        patch(glass,2,5,(u,v)=>side(s,mix(a0+.025,a1-.025,u),mix(dLo+.34,dHi-.05,v),.017),dir);
        patch(paint,2,1,(u,v)=>side(s,mix(a0+.02,a1-.02,u),mix(dLo+.04,dLo+.30,v),.017),dir);
        if(!far){
          patch(gold,1,1,(u,v)=>side(s,mix(a0+.03,a1-.03,u),mix(sill-.08,sill-.04,v),.021),dir);
          patch(gun,1,1,(u,v)=>side(s,mix(a0+.03,a1-.03,u),mix(sill+.28,sill+.33,v),.021),dir);
          patch(alloy,1,2,(u,v)=>side(s,lz-a*(lw*.38)+(u-.5)*.024,mix(dLo+.14,dHi-.14,v),.022),dir);
        }
      }
      if(!far){
        // 門縫橡膠與底部防滑金屬踏階
        line(black,.013,[side(s,zc,dLo+.03,.020),side(s,zc,dHi-.03,.020)]);
        patch(alloy,2,1,(u,v)=>side(s,mix(z0,z1,u),dLo+v*.055,.020),dir);
      }
    };
    // 流線色帶輔助：自動避讓所有輪拱
    const stripe=(s,k,z0,z1,yFn,hFn,o=.010)=>patch(k,far?36:84,1,(u,v)=>{
      const z=mix(z0,z1,u),q=clamp((z1-z)/(z1-z0)),e=q*q*(3-2*q);
      const clear=max(...wh.map(w=>R+sqrt(max(0,(R+(mini?.046:.056))**2-(z-w[2])**2))));
      return side(s,z,max(clear>R+.001&&e<.92?clear:0,yFn(e,z)+hFn(e)*v),o);
    },[s,0,0]);
    const zStripe0=tailAt(.7,1)+.01,zStripe1=front(.45,1)-wrap;

    // 裙板按輪拱逐段裁切，低於輪心的部分保持垂直，遠景也不會跨過輪胎。
    const rocker=(s,limit)=>{
      const lip=R+(mini?.048:.067);
      let start;
      const span=stop=>patch(paint,1,3,(u,v)=>{
        const y=mix(base+.002,mini?.485:.496,v);
        const edge=sqrt(lip**2-max(0,y-R)**2)+.006;
        const a=start==null?tailAt(y,1)+.009:start+edge;
        const b=stop==null?(limit??front(y,1)-wrap+(mini?.055:.007)):stop-edge;
        return side(s,mix(a,b,u),y,.012);
      },[s,0,0]);
      for(const [,,z] of [...wh].reverse()){span(z);start=z}
      span(null);
    };
    for(const s of sides){
      const dir=[s,0,0];
      // ── 各車專屬車側車窗、客門與塗裝色帶 ──
      if(bus){
        // Hino HS8JRVL-UTF 低地板市區公車：超低窗台齊平大窗、寬幅無障礙雙折中門＋後段低地板引擎室上揚腰線
        const splits=[-4.50,-3.24,-1.98,-.72,.54,1.80,3.06,4.32];
        if(s===1){
          flushGlazing(1,zBack,zFront,loGlass,hiGlass,splits,2.16);
          if(!far){
            line(black,.007,[side(1,door,base+.14,.014),side(1,door,loGlass,.014)]);
            box(clad,W+.010,sill-.12,door+.15,.018,.055,.16);
          }
        }else{
          // 右側低地板門位：前門 [4.46..5.60]、寬幅無障礙中門 [-0.45..0.85]
          flushGlazing(-1,zBack,-.47,loGlass,hiGlass,[-4.50,-3.24,-1.98],2.16);
          flushGlazing(-1,.87,4.44,loGlass,hiGlass,[2.04,3.24],2.16);
          busDoor(5.03,1.14,base+.02,hiGlass+.01);
          busDoor(.20,1.30,base+.02,hiGlass+.01);
        }
        stripe(s,paint,zStripe0,zStripe1,()=>base+.005,()=>.19,.010);
        stripe(s,paint,zStripe0,-.6,e=>.47+.69*e,e=>.03+.24*e,.012);
        stripe(s,gold,zStripe0,-.6,e=>.50+.93*e,()=>.042,.014);
        if(!far){
          for(const z of [-5.20,-3.95,-1.98,-.98,.98,2.10]){
            line(clad,.006,[side(s,z,.30,.018),side(s,z,1.02,.018)]);
            box(turn,s*(W+.018),.56,z+.18,.014,.045,.13);
          }
          // 低地板後置引擎側面散熱百葉
          for(let i=0;i<7;i++)box(gun,s*(W+.018),.40+.062*i,-Z+1.06,.020,.032,1.54);
          for(const z of [-4.72,-1.38,1.50])box(gun,s*(W+.022),.56,z,.012,.034,.18);
        }
      }else if(ebus){
        // 華德動能 RAC-700 純電低地板公車：極低全黑化飄浮車窗帶＋無障礙寬中門＋科技雙色流線帶
        const splits=[-4.55,-3.25,-1.95,-.65,.65,1.95,3.25,4.45];
        if(s===1){
          flushGlazing(1,zBack,zFront,loGlass,hiGlass,splits,null);
          if(!far)box(clad,W+.010,sill-.12,door+.15,.018,.050,.15);
        }else{
          // 前門 [4.54..5.66]、寬幅無障礙雙開中門 [-0.46..0.90]
          flushGlazing(-1,zBack,-.48,loGlass,hiGlass,[-4.55,-3.25,-1.95],null);
          flushGlazing(-1,.92,4.52,loGlass,hiGlass,[2.12,3.32],null);
          busDoor(5.10,1.12,base+.02,hiGlass+.01);
          busDoor(.22,1.36,base+.02,hiGlass+.01);
        }
        // 電巴飄浮黑化上眉帶＋車身腰線動態塗裝
        patch(black,2,2,(u,v)=>{const y=mix(hiGlass-.01,roof-.02,v);return side(s,mix(zBack,zFront(y),u),y,.010)},dir);
        stripe(s,paint,zStripe0,zStripe1,()=>base+.005,()=>.16,.010);
        stripe(s,paint,zStripe0,zStripe1,e=>.42+.52*e*e,e=>.08+.18*e,.012);
        stripe(s,silver,zStripe0,zStripe1,e=>.50+.70*e*e,()=>.028,.014);
        if(!far){
          // 車側充電蓋板、低地板安全標線與 LED 側邊示廓燈
          for(const z of [-4.95,-3.65,-1.45,1.15,2.45])box(turn,s*(W+.016),.54,z,.012,.038,.12);
          for(const z of [-4.20,-1.20,1.65,3.85])line(clad,.006,[side(s,z,base+.14,.016),side(s,z,loGlass-.02,.016)]);
          for(let i=0;i<5;i++)box(gun,s*(W+.016),.50+.060*i,-Z+.92,.016,.028,1.25);
        }
      }else if(mini){
        // Coaster 的前輪後方是雙扇折門，右前觀景窗下緣隨輪拱向車頭下降。
        const edges=s<0?[zBack,-2.12,-1.06,.01,.966]:[zBack,-2.12,-1.06,.01,1.01,1.92];
        const up=2.285;
        for(let i=1;i<edges.length;i++){
          const a=edges[i-1],b=edges[i];
          windowPanel(s,a+.025,b-.025,1.285,up);
          if(!far){
            line(black,.013,[side(s,a+.04,1.697,.023),side(s,b-.04,1.697,.023)]);
            line(black,.011,[side(s,(a+b)/2,1.70,.023),side(s,(a+b)/2,up-.04,.023)]);
          }
        }
        for(const [k,p] of [[black,0],[glass,.042]]){
          patch(k,8,6,(u,v)=>{
            const y=mix((s<0?1.24-.365*u*u:1.24)+p,up-p,v);
            const inset=p+.072*(2*v-1)**8;
            return side(s,mix(1.968+inset,zFront(y)-inset,u),y,.011+p*.17);
          },dir);
        }
        if(s<0){
          for(const a of [1.001,1.435]){
            patch(shell,1,6,(u,v)=>side(s,a+.422*u,mix(.351,up,v),.007),dir);
            windowPanel(s,a+.024,a+.398,.735,2.135,.016);
            for(const z of [a,a+.425])line(black,.009,seq(5,t=>side(s,z,mix(.338,up,t),.024)));
          }
          box(alloy,-W-.016,.32,1.436,.036,.065,.91);
          box(black,-W-.021,.62,1.433,.01,.15,.036);
        }else if(!far){
          line(clad,.006,[side(s,1.94,.67,.021),side(s,1.94,up,.021)]);
          box(black,W+.02,1.094,2.12,.022,.053,.154);
        }
        const end=s<0?.993:zStripe1;
        const belt=(e,z)=>.659+.256*clamp((-z-.32)/1.57)**2+.194*clamp(1-((z-wh[0][2])/.91)**2)**2;
        stripe(s,paint,zStripe0,end,belt,()=>.11,.017);
        stripe(s,gold,zStripe0,end,(e,z)=>belt(e,z)+.123,()=>.025,.019);
        rocker(s);
        if(!far){
          for(const z of [-2.65,-.45])box(turn,s*(W+.022),.52,z,.016,.041,.11);
          for(let i=0;i<4;i++)box(clad,s*(W+.02),.482+.039*i,.32,.018,.017,.51);
        }
      }else{
        // 高地板客窗和下沉的駕駛窗分開建模。客門上緣依 A 柱後傾量收窄。
        const join=Z-1.55,up=roof-.065;
        const bottom=z=>coach3?1.965-.022*z:1.963-.55*clamp((z-join+.78)/.78);
        const cuts=[zBack,...seq(6,t=>mix(zBack+1.32,join,t))];
        const pane=(a,end,low,high,pad)=>{
          for(const [k,p] of [[black,0],[glass,pad]]){
            patch(k,a<join-2?1:(far?3:6),far?3:6,(u,v)=>{
              const z=mix(a,end(high),u),y=mix(low(z)+p,high-p,v);
              const inset=p>0?p+.018*(2*v-1)**8:0;
              return side(s,mix(a+inset,end(y)-inset,u),y,.011+p*.16);
            },dir);
          }
        };
        for(let i=1;i<cuts.length;i++)pane(cuts[i-1],()=>cuts[i],bottom,up,.04);
        if(s>0){
          pane(join,zFront,z=>coach3?1.75-.29*clamp((z-join)/.9):1.412,up,.055);
          if(!far)line(clad,.012,seq(6,t=>side(s,join+.32,mix(1.75,2.77,t),.026)));
        }else{
          pane(join,zFront,()=>1.379,up,.065);
          pane(join,y=>zFront(y)-wrap,()=>.62,1.381,.067);
          for(const z of [join,front(.62,1)-wrap-.055])
            line(black,.012,[side(s,z,.35,.022),side(s,z,.651,.022)]);
          box(alloy,-W-.015,.365,join+.452,.025,.046,.90);
        }
        // 腰線在門框處收尾。行李艙分隔線只落在前輪與驅動輪之間。
        const end=s<0?join-.02:zStripe1;
        rocker(s,s<0?end:null);
        if(coach3){
          stripe(s,paint,zStripe0,end,e=>1.21+.24*e,e=>.073+.23*e,.012);
          stripe(s,silver,zStripe0,end,e=>1.166+.24*e,()=>.032,.014);
        }else{
          stripe(s,paint,zStripe0,end,e=>1.19+.305*e**3,e=>.084+.24*e**2,.012);
          stripe(s,gold,zStripe0,end,e=>1.292+.305*e**3+.24*e**2,()=>.034,.014);
        }
        if(!far){
          const a=wh[1][2]+R+.21,b=wh[0][2]-R-.21;
          for(const y of [.515,1.594])line(clad,.007,[side(s,a,y,.019),side(s,b,y,.019)]);
          for(let i=0;i<=4;i++){
            const z=mix(a,b,i/4);
            line(clad,.007,[side(s,z,.514,.019),side(s,z,1.594,.019)]);
            if(i===4)break;
            const mid=mix(a,b,(i+.5)/4);
            box(black,s*(W+.018),.687,mid,.019,.075,.157);
            box(alloy,s*(W+.026),.698,mid,.011,.026,.113);
            box(turn,s*(W+.018),.437,mid,.012,.042,.13);
          }
          const vent=-Z+1.15;
          box(black,s*(W+.01),.924,vent,.014,.768,1.37);
          for(let i=-10;i<=10;i++)box(gun,s*(W+.02),.924,vent+i*.064,.019,.764,.021);
          if(coach3)for(let i=0;i<4;i++)
            box(clad,s*(width(1.66+i*.126)+.008),1.66+i*.126,-Z+.292,.018,.088,.104);
          for(const z of [-Z+.42,wh[0][2]+.68])box(turn,s*(W+.018),.666,z,.017,.064,.103);
        }
      }
      // 輪拱黑色護眉與後輪擋泥橡膠片
      for(const [,,center] of wh){
        const rA=R+(mini?.048:isCoach?.067:.058);
        if(bus||ebus)patch(clad,n,1,(u,v)=>{
          const r=rA+v*.046;
          return side(s,center+r*cos(u*PI),R+r*sin(u*PI),.024);
        },dir);
        if(!far)box(rubber,s*(W-.16),R*.68,center-rA-.03,.42,R*.56,.032);
      }
      // ── 側面 LED 行先板玻璃罩（內縮燈箱由著色器渲染） ──
      const [,sy,sz,sw,sh]=sign.side;
      patch((u,v)=>[u,v,52,17],1,1,(u,v)=>side(s,sz-s*(u-.5)*2*(sw+.03),sy+(v-.5)*2*(sh+.020),mini||isCoach?.031:.018),dir);
    }

    // ── 車頭與車尾 LED 行先板玻璃罩 ──
    const F=sign.front,B=sign.rear;
    patch((u,v)=>[u,v,50,17],n,4,(u,v)=>{const x=(2*u-1)*(F[3]+.065),y=F[1]+(2*v-1)*(F[4]+.020);return face(x,y,.024)},[0,0,1]);
    patch((u,v)=>[u,v,51,17],n,4,(u,v)=>{const x=(2*u-1)*(B[3]+.055),y=B[1]+(2*v-1)*(B[4]+.018);return [x,y,tailAt(y,x/width(y))-.008]},[0,0,-1]);

    // ── 巴士專屬後照鏡（台灣經典兔耳長臂大鏡＋右側廣角下視鏡） ──
    if(!far){
      if(isCoach){
        for(const s of sides){
          const ay=roof-.374,az=front(ay,1)-.083;
          for(const [name,k] of [['coachArm',clad],['coachCap',coach3?shell:clad],['coachRim',black],['coachMain',chrome],['coachWide',chrome]])
            fitting(name,k,s*width(ay),ay,az,s);
        }
      }else if(mini){
        for(const s of sides){
          const ay=1.539,az=front(ay,1)-.045,mx=s*(W+.139),mz=az+.12;
          line(black,.017,[side(s,az,ay-.133),[mx,ay-.099,mz],[mx,ay+.122,mz],side(s,az-.045,ay+.235)]);
          fitting('miniCap',black,mx,ay,mz);
          fitting('miniGlass',chrome,mx,ay,mz);
          if(s<0){
            fitting('miniWide',black,mx,ay,mz);
            box(chrome,mx,ay-.216,mz-.046,.116,.076,.008);
            line(black,.013,[side(s,az,ay-.14),[mx,ay-.212,mz]]);
          }
        }
      }else{
        // 市區公車／電動公車：左側 A 柱雙臂大鏡＋右側（-X）經典向前延伸長臂懸吊大鏡與照地圓鏡
        const ly=sill+.36,lz=front(ly,1)-.07;
        line(black,.020,[side(1,lz,ly-.18),[W+.21,ly-.12,lz+.08],[W+.21,ly+.22,lz+.06],side(1,lz-.04,ly+.34)]);
        box(ebus?paint:black,W+.21,ly,lz+.065,.155,.36,.105);
        box(chrome,W+.21,ly,lz+.006,.125,.31,.014);
        box(black,W+.21,ly-.22,lz+.04,.14,.10,.075);
        // 右側長臂向前伸出車頭右側
        const ry=sill+.62,rz=front(ry,1)-.02;
        line(black,.021,[side(-1,rz-.06,ry+.24),[-W-.20,ry+.20,rz+.26],[-W-.22,ry-.10,rz+.38],[-W-.22,ry-.30,rz+.34]]);
        box(ebus?paint:black,-W-.22,ry-.22,rz+.38,.155,.36,.105);
        box(chrome,-W-.22,ry-.22,rz+.32,.125,.31,.014);
        oval(black,-W-.18,ry-.46,rz+.36,.085,.085,.045);
      }
      // 車頂前後高位示廓燈（貼齊前額與車尾上角）
      for(const s of sides){
        const sx=s*(width(roof)-.16);
        box(drl,sx,roof-.012,front(roof,.84)+.014,.095,.030,.028);
        box(tail,sx,roof-.012,tailAt(roof,.84)-.014,.095,.030,.028);
      }
    }

    // ── 流線型車頂空調機組／純電電池艙罩與逃生天窗 ──
    const aeroPod=(z0,z1,w,h,kBody,kStripe)=>{
      const cz=(z0+z1)/2,L=z1-z0;
      patch(kBody,lod(14,10,6),lod(10,8,4),(u,v)=>{
        const t=2*u-1,s2=2*v-1;
        const taperZ=1-.12*abs(s2)**3,taperY=1-.38*abs(s2)**4-.18*t**4;
        return [t*(w/2)*taperZ,top-.02+h*taperY,mix(z0,z1,v)];
      },[0,1,0]);
      for(const s of sides){
        patch(kBody,lod(10,8,4),1,(u,v)=>{
          const s2=2*u-1,taperZ=1-.12*abs(s2)**3,yH=top-.02+h*(1-.38*abs(s2)**4-.18);
          return [s*(w/2)*taperZ,mix(top-.02,yH,v),mix(z0,z1,u)];
        },[s,0,0]);
        if(kStripe)box(kStripe,s*(w/2+.008),top+h*.34,cz,.022,h*.28,L*.74);
        if(!far)box(gun,s*(w/2+.010),top+h*.56,cz,.020,h*.22,L*.62);
      }
    };
    if(ebus){
      // 電動公車一體式超長流線電池＋空調頂罩
      aeroPod(-Z+1.15,Z-1.25,1.98,.265,white,paint);
      for(const s of sides)for(const fz of [-2.4,-.6]){
        oval(gun,s*.46,top+.225,fz,.34,.025,.34);
        if(!far)for(let i=-3;i<=3;i++)box(clad,s*.46,top+.248,fz+i*.078,.62-.02*i*i,.014,.018);
      }
    }else if(mini){
      if(!far){
        for(let i=-3;i<=3;i++)line(shell,.012,seq(12,t=>roofEdge(i*.184,.12+.74*t)));
        fitting('hatch',shell,0,top-.003,-1.83);
      }
    }else if(isCoach){
      const cz=coach3?-.817:-.238;
      fitting('condenser',shell,0,top,cz);
      if(!far){
        for(const s of sides){
          for(let i=0;i<3;i++)box(clad,s*.951,top+.034*i,cz,.012,.017,2.947);
          for(const z of [cz-.896,cz+.896]){
            fitting('fanRing',gun,s*.45,top+.194,z);
            oval(black,s*.45,top+.19,z,.368,.012,.368);
            for(let i=-3;i<=3;i++)box(gun,s*.45,top+.209,z+i*.087,.746-.023*i*i,.013,.016);
          }
        }
        for(const z of [-4.15,3.25])fitting('hatch',white,0,top-.003,z);
      }
    }else{
      // Hino RK8JRVA 翻新流線雙風扇空調機組＋前後逃生天窗
      aeroPod(-2.45,1.25,1.88,.235,white,paint);
      for(const s of sides){
        oval(gun,s*.44,top+.205,-.85,.38,.024,.38);
        if(!far)for(let i=-4;i<=4;i++)box(clad,s*.44,top+.228,-.85+i*.068,.70-.016*i*i,.016,.018);
      }
      if(!far)for(const hz of [-3.95,2.75])box(shell,0,top+.028,hz,.72,.048,.64);
    }
    return;
  }

  // Separate frame rails, rear springs, mudguards and obstacle bars under
  // the cargo body. Preserve an open space between the tyres and the bed.
  const end=back-(town?.079:.116),len=end+Z,cz=(end-Z)/2,rear=wh[1][2];
  if(truck)truckBed({canter,d,deck,end,cz,len,far,box,line,fitting});
  box(gun,0,deck-.026,cz,2*X,.082,len);
  box(black,0,R,rear,X*1.79,.152,.211);
  for(const s of sides){
    box(clad,s*X*.498,deck-.139,cz,.119,.176,len-.099);
    const radius=R+.041;
    patch(clad,lod(22,15,8),1,(u,v)=>[s*(X-.321+.317*v),R+radius*sin(PI*u),rear+radius*cos(PI*u)],[0,1,0]);
    box(rubber,s*(X-.147),R*.815,rear-radius,.276,R*.868,.041);
    if(!far){
      box(gun,s*.47,deck-.259,rear,.089,.051,R*2.71);
      const length=end-rear-radius-.256;
      if(town)box(clad,s*(X-.368),deck-.275,end-length*.5-.085,.489,.248,length*.674);
      if(town)for(const a of sides)box(alloy,s*(X-.112),deck-.275,end-length*(.5+.223*a)-.085,.021,.246,.036);
      if(heavy)for(const y of [.438,.628])box(alloy,s*(X-.069),y,end-length*.5-.092,.049,.052,length);
    }
  }
  if(canter){
    const mid=(Y+deck)/2;
    box(white,0,mid,cz,2*X-.024,Y-deck,len);
    for(const s of sides){
      for(const y of [deck+.074,Y-.069])box(alloy,s*X,y,cz,.035,.103,len);
      if(!far)for(let i=0;i<31;i++)box(silver,s*X,mid,-Z+.087+i*(len-.174)/30,.016,Y-deck-.173,.023);
      box(navy,s*(X+.007),deck+.486,cz,.021,.206,len-.068);
      box(jade,s*(X+.008),deck+.638,cz,.023,.061,len-.068);
      for(const a of sides)box(alloy,s*(X-.029),mid,cz+a*(len/2-.027),.079,Y-deck,.071);
    }
  }else{
    const h=hino?.65:.36;
    box(town?paint:clad,0,deck+.015,cz,2*X-.065,.044,len-.058);
    for(const z of [-Z+.034,end-.034])box(paint,0,deck+h/2,z,2*X,h,.068);
    for(const s of sides){
      const x=s*(X-.023);
      box(paint,x,deck+h/2,cz,.046,h,len);
      box(paint,x,deck+h,cz,.064,.048,len);
      for(let i=0;i<=3;i++){
        const z=mix(-Z+.038,end-.038,i/3);
        box(gun,x+s*.032,deck+.018,z,.047,.061,.131);
        if(i===0||i===3||hino)box(paint,x+s*.025,deck+h*.51,z,.036,h,.063);
        if(!far)box(alloy,s*(X+.018),deck+h-.056,z,.034,.092,.045);
      }
      for(const v of [.22,.51,.80])box(paint,s*X,deck+h*v,cz,.032,.032,len-.044);
      box(gun,s*(X-.084),(top+deck)/2,end,.057,top-deck,.054);
    }
    for(let i=0;i<4;i++)box(paint,0,deck+i*h/4,-Z-.006,2*X-.059,.031,.034);
    if(!far)for(let i=-5;i<=5;i++)box(paint,i*X*.154,deck+.041,cz,.034,.019,len-.157);
    if(!far)for(const s of sides){
      // Tailgate release latches and hinge barrels.
      box(gun,s*(X-.094),deck+h-.088,-Z-.034,.047,.127,.042);
      box(alloy,s*(X-.128),deck+h-.055,-Z-.062,.111,.027,.026);
      for(const x of [.297,.756])box(gun,s*X*x,deck,-Z-.035,.128,.053,.048);
      box(red,s*(X-.153),deck-.024,-Z-.022,.126,.04,.021);
    }
    // Cab guard is an open rack; the backlight remains visible through it.
    box(black,0,(roof+sill)/2,back-.018,W*1.48,(roof-sill)*.73,.029);
    box(glass,0,(roof+sill)/2,back-.041,W*1.39,(roof-sill)*.63,.023);
    for(let i=0;i<5;i++)box(paint,0,mix(deck+h,top,i/4),end,2*X-.131,.044,.051);
    for(const s of sides)box(paint,s*X*.412,(top+deck+h)/2,end,.033,top-deck-h,.038);
  }
  const y=deck-(heavy?.229:.178);
  box(clad,0,y,-Z+.072,1.91*X,.257,.167);
  for(const s of sides){
    if(truck)fitting('tailFrame',black,s*X*.699,y,-Z-.026);
    else box(black,s*X*.699,y,-Z-.029,.403,.185,.057);
    box(tail,s*X*.679,y,-Z-.061,.194,.112,.024);
    box(turn,s*(X*.679+.146),y,-Z-.062,.073,.112,.023);
    box(white,s*(X*.679-.136),y,-Z-.062,.057,.112,.021);
    if(hi){
      patch(ruby,16,6,(u,v)=>[s*(X*.679+.196*(u-.5)),y+.123*(v-.5),-Z-.076-.006*sin(PI*v)],[0,0,-1]);
      for(let j=0;j<4;j++)box(tail,s*(X*.679+.046*(j-1.5)),y,-Z-.083,.033,.081,.007);
      for(const a of sides)oval(alloy,s*(X*.699+a*.18),y+.068,-Z-.06,.008,.008,.005);
      box(gun,s*.139,y+.093,-Z-.039,.079,.027,.067);
      box(white,s*.139,y+.081,-Z-.057,.05,.009,.034);
      for(const t of [.297,.756])for(const v of [-1,1])oval(alloy,s*X*t+.044*v,deck,-Z-.063,.008,.008,.006);
    }
  }
  if(heavy){
    box(alloy,0,y-.233,-Z+.072,1.754*X,.099,.139);
    for(const s of sides){
      box(clad,s*X*.56,y-.147,-Z+.098,.087,.201,.084);
      if(!far)for(let i=0;i<3;i++)box(red,s*X*(.18+.274*i),y-.233,-Z-.003,.149,.061,.014);
    }
  }
  plate(-1,y,-Z-.023);
}

// 半掛尾車（局部座標：z ∈ [-trlHz, +trlHz]，第五輪牽引銷位於 kingZ）
// variant: 'dry' 標準貨櫃 | 'twin20' 雙 20 呎櫃 | 'reefer' 冷凍貨櫃 | 'wing' 鷗翼物流廂 | 'flat' 平板載貨 | 'tank' 槽車罐體
export function semiTrailer({d,far,variant='dry',patch,line,box,oval,plate}){
  const {hx:X,hy:Y,r:R,trl}=d, Z=trl.trlHz, deck=1.28, cw=2*X-.06, ch=Y-deck, mid=(Y+deck)/2;
  const az1=d.wh[3][2]-trl.trlOff, az2=d.wh[4][2]-trl.trlOff;
  const rust=[.34,.035,.022,3],wood=[.16,.11,.06,3],pallet=[.30,.20,.09,3],blue=[.02,.15,.36,3];
  const nCyl=far?12:24;
  // ── 共用半掛車底盤：鵝頸縱樑、雙軸輪拱、駐車腳架、兩側防捲入護欄、後燈樑與 ICC 後保險桿
  for(const s of sides){
    box(clad,s*.56,1.18,0,.13,.20,2*Z-.10);
    const rM=R+.055;
    for(const az of [az1,az2]){
      patch(clad,far?6:14,1,(u,v)=>[s*(.62+.60*v),R+rM*sin(PI*u),az+rM*cos(PI*u)],[0,1,0]);
    }
    box(clad,s*.92,R+rM,(az1+az2)/2,.60,.045,az1-az2);
    box(rubber,s*.92,R*.78,az2-rM,.56,R*.92,.038);
    if(variant==='wing'){
      // 鷗翼物流車配側裙導流板
      box(white,s*(X-.04),.78,-.08,.05,.72,4.25);
      box(paint,s*(X-.025),.52,-.08,.03,.16,4.20);
      if(!far)for(const z of [-1.5,0,1.5])box(turn,s*(X-.01),.52,z,.02,.045,.12);
    }else{
      // 台灣法規標配：兩側鋁製雙層防捲入護欄
      for(const y of [.48,.70])box(alloy,s*(X-.06),y,-.08,.045,.095,4.15);
      if(!far){
        for(const z of [-1.85,-.65,.55,1.75])box(clad,s*(X-.13),.80,z,.055,.68,.06);
        for(const z of [-1.5,0,1.5])box(turn,s*(X-.03),.70,z,.022,.048,.12);
      }
    }
    // 收起狀態駐車支撐腳架
    box(clad,s*.86,.82,2.35,.12,.76,.12);
    box(gun,s*.86,.44,2.35,.22,.045,.28);
    if(!far)line(gun,.022,[[s*.86,.56,2.35],[s*.56,1.10,1.88]]);
  }
  if(!far){
    line(gun,.024,[[-.86,.62,2.35],[.86,.62,2.35]]);
    line(alloy,.014,[[-.92,.82,2.35],[-1.12,.82,2.35],[-1.12,.68,2.24]]);
  }
  box(clad,0,1.23,trl.kingZ,2.08,.09,1.18);
  box(gun,0,1.16,trl.kingZ,.14,.10,.14);
  for(const z of [Z-.09,2.35,0,az1,az2,-Z+.09])box(clad,0,1.18,z,2*X-.08,.18,.14);
  for(const az of [az1,az2]){
    box(black,0,R,az,1.86,.16,.18);
    if(!far)for(const s of sides)oval(black,s*.56,.82,az,.12,.11,.12);
  }
  if(!far&&variant!=='tank'){
    box(gun,0,.78,-.35,1.16,.06,1.12);
    oval(rubber,0,.64,-.35,.50,.15,.50);
  }
  // ── 尾車共用後燈樑、防捲入桿、尾燈與車牌
  const ly=.86;
  box(clad,0,ly,-Z+.09,2*X-.10,.24,.16);
  for(const s of sides){
    box(black,s*.86,ly,-Z-.005,.46,.18,.048);
    box(tail,s*.78,ly,-Z-.034,.22,.11,.024);
    box(turn,s*1.00,ly,-Z-.034,.09,.11,.024);
    box(white,s*.61,ly,-Z-.034,.065,.11,.022);
    if(!far)box(red,s*.46,ly,-Z-.025,.12,.06,.02);
  }
  box(alloy,0,.46,-Z+.09,2.24,.11,.12);
  for(const s of sides){
    box(clad,s*.56,.68,-Z+.12,.10,.36,.10);
    if(!far)for(let i=0;i<3;i++)box(i%2?white:red,s*(.36+i*.32),.46,-Z+.02,.26,.09,.016);
  }
  plate(-1,ly,-Z-.008);

  // 輔助：畫一只標準 ISO 瓦楞貨櫃（範圍 z0..z1，材質 k，可選是否有後對開門與側邊標誌條）
  const containerBox=(z0,z1,k,doors,frontMarks,rearMarks,stripe=false)=>{
    const len=z1-z0,cz=(z0+z1)/2;
    box(k,0,mid,cz,cw,ch,len);
    for(const s of sides){
      for(const y of [deck+.07,Y-.07])box(k,s*(cw/2+.008),y,cz,.04,.14,len+.02);
      for(const a of sides){
        box(k,s*(cw/2-.03),mid,cz+a*(len/2-.04),.12,ch,.12);
        for(const y of [deck+.08,Y-.08])box(gun,s*(cw/2-.01),y,cz+a*(len/2-.02),.16,.16,.16);
      }
      if(!far){
        const ribs=Math.max(8,Math.round((len-.72)/.33));
        for(let i=0;i<=ribs;i++){
          const z=z0+.36+i*(len-.72)/ribs;
          box(k,s*(cw/2+.014),mid,z,.030,ch-.30,.13);
        }
        const st=Math.max(5,Math.round((len-.6)/.75));
        for(let i=0;i<st;i++){
          const z=z0+.35+i*(len-.70)/(st-1);
          box(i%2?white:red,s*(cw/2+.026),deck+.06,z,.012,.055,.30);
        }
        if(stripe){
          // 船公司側面色帶與編號辨識板
          box(white,s*(cw/2+.031),mid+.28,cz+.4,.012,.22,len*.54);
          box(white,s*(cw/2+.031),Y-.46,z0+.95,.012,.36,.72);
        }
      }
      if(frontMarks)box(turn,s*(cw/2-.10),Y-.07,z1+.01,.10,.045,.03);
      if(rearMarks)box(tail,s*(cw/2-.10),Y-.07,z0-.01,.10,.045,.03);
    }
    if(!far)for(let i=-3;i<=3;i++)box(k,i*.31,mid,z1+.012,.14,ch-.30,.028);
    if(doors){
      box(black,0,mid,z0-.012,.038,ch-.16,.024);
      for(const s of sides){
        box(clad,s*(cw/2-.07),mid,z0-.010,.04,ch-.16,.02);
        for(const lx of [.26,.78]){
          box(alloy,s*lx,mid,z0-.036,.032,ch-.24,.032);
          if(!far){
            for(const ly of [deck+.14,Y-.14])box(gun,s*lx,ly,z0-.042,.068,.075,.042);
            box(clad,s*(lx+.09),deck+.78,z0-.054,.22,.038,.032);
          }
        }
        if(!far){
          for(const t of [.14,.38,.62,.86])box(gun,s*(cw/2-.05),mix(deck,Y,t),z0-.026,.16,.065,.04);
          for(let i=0;i<4;i++)box(i%2?white:red,s*(.22+i*.28),deck+.06,z0-.022,.22,.055,.018);
        }
      }
    }
  };

  if(variant==='dry'){
    containerBox(-Z+.04,Z-.04,paint,true,true,true,true);
    return;
  }

  if(variant==='twin20'){
    // 前 20 呎櫃（動態海運塗裝）＋ 後 20 呎櫃（磚紅海運撞色），中間保留 28 cm 鎖扣間隙
    containerBox(.14,Z-.04,paint,false,true,false,false);
    containerBox(-Z+.04,-.14,rust,true,false,true,false);
    // 中央鎖扣橫樑與前櫃後門鎖桿（間隙中隱約可見）
    box(gun,0,1.25,0,cw+.04,.12,.24);
    if(!far)for(const s of sides)for(const lx of [.26,.78])box(alloy,s*lx,mid,.12,.03,ch-.28,.03);
    return;
  }

  if(variant==='reefer'){
    // 平滑保溫冷凍貨櫃＋前端大型冷機組＋側邊冷鏈識別帶
    const cL=2*Z-.08;
    box(paint,0,mid,0,cw,ch,cL);
    for(const s of sides){
      for(const y of [deck+.07,Y-.07])box(alloy,s*(cw/2+.008),y,0,.04,.13,cL+.02);
      for(const a of sides){
        box(alloy,s*(cw/2-.02),mid,a*(cL/2-.03),.11,ch,.11);
        for(const y of [deck+.08,Y-.08])box(gun,s*(cw/2-.01),y,a*(cL/2-.02),.16,.16,.16);
      }
      // 藍色冷鏈上腰線＋平滑鋁板接縫
      box(blue,s*(cw/2+.012),Y-.38,0,.018,.18,cL-.32);
      box(jade,s*(cw/2+.014),Y-.52,0,.018,.06,cL-.32);
      if(!far){
        for(let i=0;i<=8;i++)box(silver,s*(cw/2+.008),mid,-cL/2+.45+i*(cL-.90)/8,.012,ch-.26,.022);
        for(let i=0;i<14;i++)box(i%2?white:red,s*(cw/2+.018),deck+.06,-cL/2+.42+i*(cL-.84)/13,.012,.055,.30);
      }
      box(turn,s*(cw/2-.10),Y-.07,cL/2+.01,.10,.045,.03);
      box(tail,s*(cw/2-.10),Y-.07,-cL/2-.01,.10,.045,.03);
    }
    // 前端大型冷凍機組（風扇格柵、壓縮機維修門與控制箱）
    const fz=cL/2;
    box(clad,0,mid+.04,fz+.04,cw-.36,ch-.34,.10);
    box(black,0,Y-.56,fz+.08,cw-.56,.72,.05);
    for(const s of sides){
      oval(gun,s*.46,Y-.56,fz+.10,.30,.30,.04);
      oval(black,s*.46,Y-.56,fz+.12,.23,.23,.03);
      if(!far)for(let i=-2;i<=2;i++)box(silver,s*.46,Y-.56+i*.09,fz+.135,.46,.016,.014);
    }
    box(alloy,0,deck+.66,fz+.08,cw-.52,.92,.06);
    if(!far){
      box(black,.72,deck+.72,fz+.11,.26,.34,.04);
      box(jade,.72,deck+.78,fz+.135,.06,.04,.01);
      for(let i=0;i<5;i++)box(gun,-.18,deck+.46+i*.11,fz+.115,1.05,.035,.02);
    }
    // 加厚保溫後門與 4 支不鏽鋼門鎖桿
    box(black,0,mid,-cL/2-.012,.038,ch-.16,.024);
    for(const s of sides){
      for(const lx of [.26,.78]){
        box(alloy,s*lx,mid,-cL/2-.036,.032,ch-.24,.032);
        if(!far){
          for(const ly of [deck+.14,Y-.14])box(gun,s*lx,ly,-cL/2-.042,.068,.075,.042);
          box(clad,s*(lx+.09),deck+.78,-cL/2-.054,.22,.038,.032);
        }
      }
      if(!far){
        for(const t of [.14,.38,.62,.86])box(gun,s*(cw/2-.05),mix(deck,Y,t),-cL/2-.026,.16,.065,.04);
        for(let i=0;i<4;i++)box(i%2?white:red,s*(.22+i*.28),deck+.06,-cL/2-.022,.22,.055,.018);
      }
    }
    return;
  }

  if(variant==='wing'){
    // 鷗翼物流半掛廂體：潔白高頂平滑鋁翼門＋雙色物流條紋＋中線鉸鏈與鎖扣
    const cL=2*Z-.06;
    box(white,0,mid,0,cw,ch,cL);
    for(const s of sides){
      // 物流公司雙色橫向塗裝帶（動態顏色）
      box(paint,s*(cw/2+.010),deck+.52,0,.022,.62,cL-.12);
      box(paint,s*(cw/2+.010),Y-.24,0,.022,.16,cL-.12);
      // 鷗翼中線鋁合頁軌與上下鋁邊框
      box(alloy,s*(cw/2+.016),deck+.92,0,.032,.07,cL+.02);
      for(const y of [deck+.06,Y-.06])box(alloy,s*(cw/2+.012),y,0,.035,.12,cL+.02);
      for(const a of sides)box(alloy,s*(cw/2-.01),mid,a*(cL/2-.02),.10,ch,.10);
      if(!far){
        // 鷗翼下擺門鎖把與垂直鋁板接縫
        for(const z of [-3.6,-1.2,1.2,3.6]){
          box(clad,s*(cw/2+.024),deck+.72,z,.024,.18,.08);
          box(alloy,s*(cw/2+.032),deck+.72,z,.018,.12,.04);
        }
        for(let i=0;i<=12;i++)box(silver,s*(cw/2+.006),mid+.35,-cL/2+.35+i*(cL-.70)/12,.010,ch-.95,.018);
        for(let i=0;i<14;i++)box(i%2?white:red,s*(cw/2+.024),deck+.06,-cL/2+.42+i*(cL-.84)/13,.012,.052,.30);
      }
      box(turn,s*(cw/2-.09),Y-.07,cL/2+.01,.10,.045,.03);
      box(tail,s*(cw/2-.09),Y-.07,-cL/2-.01,.10,.045,.03);
    }
    // 尾門不鏽鋼框與對開物流門
    box(black,0,mid,-cL/2-.012,.035,ch-.16,.024);
    for(const s of sides){
      box(paint,s*(cw/4),deck+.52,-cL/2-.010,cw/2-.14,.62,.018);
      for(const lx of [.26,.78]){
        box(alloy,s*lx,mid,-cL/2-.034,.030,ch-.24,.030);
        if(!far)box(clad,s*(lx+.09),deck+.78,-cL/2-.050,.20,.036,.028);
      }
      if(!far)for(let i=0;i<4;i++)box(i%2?white:red,s*(.22+i*.28),deck+.06,-cL/2-.020,.22,.052,.018);
    }
    return;
  }

  if(variant==='flat'){
    // 平板半掛車：重型鋼構前擋板、木鋼複合貨台、3 顆大型鋼捲＋帆布綑綁貨物
    const cL=2*Z-.06;
    box(wood,0,deck+.03,0,2*X-.12,.08,cL);
    for(const s of sides){
      box(clad,s*(X-.04),deck+.02,0,.09,.15,cL+.04);
      if(!far){
        for(let i=0;i<15;i++){
          const z=-cL/2+.35+i*(cL-.70)/14;
          box(i%2?white:red,s*(X+.006),deck+.02,z,.012,.052,.28);
          if(i%2===0)box(gun,s*(X+.004),deck+.03,z,.04,.12,.09);
        }
      }
      // 尾端小角柱與示廓燈
      box(clad,s*(X-.07),deck+.26,-cL/2+.04,.09,.44,.09);
      box(tail,s*(X-.07),deck+.44,-cL/2-.01,.09,.05,.03);
    }
    // 前擋板（重型鋼構前護欄，高至 3.38 m）
    const hbH=2.08,hbY=deck+hbH/2;
    box(clad,0,hbY,cL/2-.05,2*X-.08,hbH,.10);
    for(const s of sides){
      box(gun,s*(X-.08),hbY,cL/2-.02,.10,hbH+.04,.14);
      box(turn,s*(X-.10),deck+hbH-.06,cL/2+.03,.10,.045,.03);
    }
    if(!far)for(let i=0;i<4;i++)box(gun,0,deck+.35+i*.50,cL/2+.01,2*X-.20,.07,.06);

    // 前半段貨物：木棧板＋動態烤漆色防水帆布綑綁貨堆（z = +1.45..+4.85）
    const tz0=1.50,tz1=4.85,tcz=(tz0+tz1)/2,tL=tz1-tz0;
    box(pallet,0,deck+.14,tcz,2.18,.14,tL-.12);
    box(paint,0,deck+1.06,tcz,2.24,1.72,tL);
    if(!far){
      // 帆布皺摺頂冠與 4 條黃橘色棘輪綑綁帶
      box(paint,0,deck+1.94,tcz,2.08,.08,tL-.18);
      for(const z of [1.85,2.75,3.65,4.50]){
        line(gold,.026,[[-X+.04,deck+.04,z],[-1.14,deck+1.92,z],[1.14,deck+1.92,z],[X-.04,deck+.04,z]]);
      }
    }

    // 後半段貨物：3 顆大型工業鋼捲（橫置／縱置於鋼座搖籃中＋交叉綑綁帶）
    const coilR=.70,coilW=1.22;
    for(const cz of [.25,-1.55,-3.35]){
      // 鋼捲托座搖籃
      for(const a of sides)box(clad,0,deck+.20,cz+a*.46,coilW+.16,.24,.18);
      box(wood,0,deck+.13,cz,coilW+.20,.10,1.15);
      // 鋼捲圓筒（軸向沿 X；u=0.5 位於底部 a=PI，外法線為 [0,-1,0]）與中心空心孔
      const cy=deck+.20+coilR;
      patch(alloy,nCyl,1,(u,v)=>{
        const a=u*2*PI;
        return [(v-.5)*coilW,cy+coilR*cos(a),cz+coilR*sin(a)];
      },[0,-1,0]);
      for(const s of sides){
        patch(silver,nCyl,1,(u,v)=>{
          const a=u*2*PI,r=mix(coilR*.38,coilR,v);
          return [s*coilW/2,cy+r*cos(a),cz+r*sin(a)];
        },[s,0,0]);
        patch(black,nCyl,1,(u,v)=>{
          const a=u*2*PI,r=coilR*.38*v;
          return [s*(coilW/2-.01),cy+r*cos(a),cz+r*sin(a)];
        },[s,0,0]);
      }
      if(!far){
        // 鋼捲外圈束帶＋兩條橘黃色固定拉帶
        for(const sx of [-.38,0,.38])line(gun,.014,seq(nCyl,t=>[sx,cy+(coilR+.012)*cos(t*2*PI),cz+(coilR+.012)*sin(t*2*PI)]));
        for(const s of sides)line(gold,.025,[[s*(X-.05),deck+.04,cz-.55],[s*.58,cy+coilR*.55,cz-.45],[s*.58,cy+coilR*.96,cz],[s*.58,cy+coilR*.55,cz+.45],[s*(X-.05),deck+.04,cz+.55]]);
      }
    }
    return;
  }

  // variant === 'tank'：圓筒槽車半掛車（亮銀／烤漆罐體、球冠封頭、加強環、頂部走道護欄、3 人孔蓋、後爬梯）
  const rx=1.08,ry=1.00,cy=2.40,tz0=-4.75,tz1=4.75,dome=.52;
  // 圓筒主罐體與前後橢球封頭（u=0.5 位於底部 a=PI，外法線為 [0,-1,0]）
  patch(paint,nCyl,far?2:6,(u,v)=>{
    const a=u*2*PI;
    return [rx*sin(a),cy+ry*cos(a),mix(tz0,tz1,v)];
  },[0,-1,0]);
  for(const end of [1,-1]){
    const zBase=end>0?tz1:tz0;
    patch(paint,nCyl,far?4:8,(u,v)=>{
      const a=u*2*PI,phi=v*PI/2,r=cos(phi);
      return [rx*r*sin(a),cy+ry*r*cos(a),zBase+end*dome*sin(phi)];
    },[0,-1,end]);
  }
  // 4 道加強環與 4 組罐體鞍座
  for(const z of [-3.6,-1.2,1.2,3.6]){
    patch(alloy,nCyl,1,(u,v)=>{
      const a=u*2*PI;
      return [(rx+.025)*sin(a),cy+(ry+.025)*cos(a),z+(v-.5)*.11];
    },[0,-1,0]);
    box(clad,0,1.42,z,1.58,.46,.22);
  }
  // 罐體腰部安全色帶與危險標示牌
  for(const s of sides){
    patch(blue,far?4:8,1,(u,v)=>{
      const a=s*(PI/2+(v-.5)*.22);
      return [(rx+.016)*sin(a),cy+(ry+.016)*cos(a),mix(tz0+.2,tz1-.2,u)];
    },[s,0,0]);
    // 兩側卸料軟管收納圓筒
    patch(alloy,far?6:10,1,(u,v)=>{
      const a=u*2*PI;
      return [s*(1.02+.09*cos(a)),1.38+.09*sin(a),mix(-3.2,2.8,v)];
    },[-s,0,0]);
    if(!far){
      box(gold,s*(rx+.03),cy-.08,0,.02,.32,.32);
      for(let i=0;i<12;i++)box(i%2?white:red,s*(.62+.01),1.22,-4.4+i*.80,.015,.055,.32);
    }
    box(turn,s*.46,cy+ry+.04,tz1-.06,.10,.045,.04);
    box(tail,s*.46,cy+ry+.04,tz0+.06,.10,.045,.04);
  }
  // 頂部鋁製防滑走道、3 個加壓人孔蓋與側邊安全護欄（總高 3.78 m）
  const topY=cy+ry+.04;
  box(alloy,0,topY,0,.78,.045,8.80);
  for(const mz of [-2.4,0,2.4]){
    patch(gun,far?8:14,1,(u,v)=>{
      const a=u*2*PI;
      return [.26*sin(a),topY+.02+v*.16,mz+.26*cos(a)];
    },[0,0,-1]);
    patch(alloy,far?8:14,1,(u,v)=>{
      const a=u*2*PI,r=.28*v;
      return [r*sin(a),topY+.18,mz+r*cos(a)];
    },[0,1,0]);
  }
  if(!far){
    // 頂部右側護欄（直立支柱＋雙層扶手）
    for(const y of [topY+.18,topY+.34])line(alloy,.014,[[-.40,y,-4.3],[-.40,y,4.3]]);
    for(const z of [-4.3,-2.2,0,2.2,4.3])line(alloy,.014,[[-.40,topY,z],[-.40,topY+.34,z]]);
    // 車尾不鏽鋼爬梯（由後平台升至罐頂走道）
    const lz=-Z+.16;
    for(const s of sides)line(alloy,.018,[[s*.21,1.16,lz],[s*.21,cy-.1,lz-.04],[s*.21,topY+.06,tz0-.12]]);
    for(let i=0;i<7;i++){
      const t=i/6,y=mix(1.36,topY-.06,t),z=mix(lz-.02,tz0-.12,t*t);
      line(alloy,.013,[[-.21,y,z],[.21,y,z]]);
    }
    // 中段卸料閥門箱
    box(clad,0,1.02,-.25,1.24,.36,.72);
    // 車尾安全菱形警示牌
    box(gold,0,cy-.05,tz0-dome-.02,.34,.34,.02);
  }
}
