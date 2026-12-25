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
  O:[[[.14,1],[.86,1],[1,.86],[1,.14],[.86,0],[.14,0],[0,.14],[0,.86],[.14,1]]],H:[[[0,0],[0,1]],[[1,0],[1,1]],[[0,.5],[1,.5]]],I:[[[.5,0],[.5,1]]],N:[[[0,0],[0,1],[1,0],[1,1]]]
};strokes[5]=[[[1,1],[0,1],[0,.55],[.9,.55],[1,.44],[1,.1],[.9,0],[0,0]]];strokes[0]=strokes.O;
export function commercial({id,d,hi,far,mesh,busSign,patch,line,box,oval,label,plate}){
  const {hx:X,hz:Z,hy:Y,r:R,wh,heavy}=d;
  const bus=id==='bus',van=id==='jspace',town=id==='townace',hino=id==='hino500',canter=id==='canter';
  const long=bus||van,lod=(a,b,c)=>hi?a:far?c:b;
  const top=bus?Y-.235:canter?2.37:Y,base=bus?.295:heavy?.365:.193;
  const cab=cabs[id],{sill,corner,power,rake,wrap}=cab;
  const back=long?-Z:Z-(town?1.711:hino?2.244:1.936);
  const W=X-(canter?.103:hino?.044:.012),deck=R*2+.079;
  const glass=far?1:[W-.054,sill,Z-(bus?1.23:heavy?1.149:1.18),1];
  const roof=top-(heavy?.142:.121),n=lod(30,20,12);
  // Front surfaces use absolute metres; the roof arches down toward each gutter.
  const nose=track(cab.profile),low=nose(sill),tailEnd=long&&cab.rear,seat=tailEnd&&track(tailEnd.profile);
  const width=y=>W-(heavy?.036:.077)*clamp((y-sill)/(roof-sill))**1.38-.025*clamp((base+.13-y)/.13);
  // 轉角是超橢圓，t=1 時切線剛好接上車側。
  const bend=(t,n)=>1-(1-min(1,abs(t))**n)**(1/n);
  const front=(y,t)=>Z-.022-(y<sill?nose(y):low+rake*clamp((y-sill)/(roof-sill)))-corner*bend(t,power);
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
  patch(paint,cols,upper,(u,v)=>{const y=above(v);return face(spread(u)*width(y),y)},[0,0,1]);
  if(!tailEnd)patch(paint,2,rows.length-1,(u,v)=>{const y=height(v);return [(2*u-1)*width(y),y,back]},[0,0,-1]);
  cabEnd({hi,far,mesh,patch,label,line,oval,plate,d},cab.front,{end:1,corner,power,wide:width,zAt:y=>Z-.022-nose(y),ref:.75,wrap,low:base,high:sill});
  if(tailEnd)cabEnd({hi,far,mesh,patch,label,line,oval,plate,d},tailEnd,{end:-1,corner:tailEnd.corner,power:tailEnd.power,wide:width,zAt:y=>Z-.022-seat(y),ref:.9,wrap:.02,low:base,high:roof});
  // 接縫底下墊一條同色窄帶，細節層之間不會透光。
  patch(paint,cols,1,(u,v)=>{const y=sill+.02*(2*v-1);return face(spread(u)*width(y)*.998,y,-.004)},[0,0,1]);
  const roofEdge=(t,v)=>[t*width(roof),roof+(top-roof)*(1-.51*t**6)*(1-(2*v-1)**10),mix(tailAt(roof,t),front(roof,t),v)];
  patch(paint,cols,lod(22,16,8),(u,v)=>roofEdge(spread(u),v),[0,1,0]);
  box(black,0,base+.088,(back+Z)/2,W*1.45,.161,Z-back-.33);
  for(const s of sides){
    const dir=[s,0,0],lip=R+(heavy?.067:.047);
    patch(paint,lod(22,16,8),1,(u,v)=>{const [x,y,z]=roofEdge(s,u);return [x,mix(roof,y,v),z]},dir);
    const behind=y=>tailEnd?tailAt(y,1)+.02:back;
    for(const [a,b] of [[2,4],[4,rows.length-1]])patch(paint,2,b-a,(u,v)=>{
      const y=height((a+v*(b-a))/(rows.length-1));
      return side(s,mix(behind(y),front(y,1)-(b===4?wrap:0),u),y);
    },dir);
    for(const z of tailEnd?[1,-1]:[1])patch(paint,1,far?4:14,(u,v)=>{
      const y=mix(base,z>0?sill:roof,v);return side(s,z>0?front(y,1)-wrap+.02*(2*u-1):behind(y)+.02*(2*u-1),y,-.004);
    },dir);
    // Flat sections below the belt end at a real arch instead of covering a tyre.
    let start=null;
    const skirt=(a,b)=>patch(paint,1,2,(u,v)=>{
      const y=height(2*v/(rows.length-1));
      return side(s,mix(a??behind(y),b??front(y,1)-wrap,u),y);
    },dir);
    for(const [,,z] of [...wh].reverse()){
      if(z<back)continue;
      skirt(start,z-lip);start=z+lip;
      const arc=(u,r)=>[z-r*cos(PI*u),R+r*sin(PI*u)];
      patch(paint,n,1,(u,v)=>{const [q,y]=arc(u,lip);return side(s,q,mix(y,deck,v))},dir);
      patch(black,n,1,(u,v)=>side(s,...arc(u,lip),-.34*v),[0,-1,0]);
      patch(black,n,1,(u,v)=>{const [q,y]=arc(u,lip);return [s*(W-.321),mix(base,y,v),q]},dir);
      patch(heavy?clad:paint,n,2,(u,v)=>side(s,...arc(u,lip+v*(heavy?.055:.026)),.022-.016*v*v),dir);
      for(const a of sides)patch(clad,1,1,(u,v)=>side(s,z+a*(lip+.023*u),mix(base,R,v),.01),dir);
    }
    skirt(start,null);
    if(!far)line(gun,.009,seq(14,t=>side(s,mix(back+.024,front(roof,1)-.022,t),roof-.008,.005)));
  }
  // Window surrounds, tapered A pillars and windscreen wipers.
  const windshield=(k,pad,o)=>patch(k,cols,lod(10,7,4),(u,v)=>{
    const y=mix(sill+.008+pad,roof-.029-pad,v);
    return face(spread(u)*(width(y)*(heavy?.985:.965)-pad-.019*(2*v-1)**8),y,o);
  },[0,.3,1]);
  windshield(black,0,.009);windshield(glass,.032,.016);
  if(!far)for(const s of sides){
    const x=s*W*.418;
    line(black,.014,[face(x-.122,sill+.042,.037),face(x+.075,sill+.146,.037)]);
    line(black,.012,seq(10,t=>face(x+(t-.5)*W*.73,sill+.135+.041*t,.042)));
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
  const door=Z-(van?1.485:town?1.512:bus?1.61:1.621);
  for(const s of sides){
    if(bus&&s===-1)continue;
    windowPanel(s,door+.044,null,sill-.018,roof-(bus?.328:.043));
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
    if(!bus)line(gun,.011,seq(6,t=>{
      const y=mix(sill,roof-.086,t);return side(s,front(y,1)-.149,y,.034);
    }));
  }
  if(!far)for(const s of sides){
    const z=front(sill,1)-.080,x=W+(heavy?.213:.115),y=sill+(heavy?.274:.117);
    if(hi){
      wingMirror(patch,id,s,side(s,z,sill+.049),x,y,z-.081);
      continue;
    }
    line(black,heavy?.022:.017,[side(s,z,sill+.049),[s*x,y-.132,z+.062],[s*x,y+.014,z+.042]]);
    if(heavy)line(black,.018,[[s*x,y+.163,z+.044],[s*x,y+.376,z+.077],side(s,front(y+.423,1)-.064,y+.423)]);
    if(heavy){
      box(black,s*x,y,z+.057,.173,.356,.105);
      box(chrome,s*x,y,z+.001,.134,.31,.014);
    }else{
      oval(black,s*x,y,z+.049,.103,.116,.062);
      oval(chrome,s*x,y,z-.002,.081,.095,.016);
    }
    if(heavy)box(black,s*x,y-.207,z+.033,.162,.111,.081);
  }
  const badge=(y,w,h,end=1)=>{
    const z=end>0?front(y,0)+.010:tailAt(y,0)-.010;
    if(hi&&town&&end>0){crest({patch,label,d},y,z+.012);return}
    if(!hi||!van)box(gun,0,y,z,w,.92*h,.016);
    label(6,0,y,z+end*.011,w,h,end);
  };
  if(cab.logo)badge(...cab.logo);
  // 車頭字樣：以立體筆畫貼著面板排字，由觀看者左側往右。
  if(!far)for(const {t,x,y,w,h,gap,k} of cab.letters??[])[...t].forEach((ch,i)=>{
    for(const path of strokes[ch])line({chrome,gun,redtext:[.42,.006,.010,3]}[k],h*.17,path.map(([u,v])=>face(x+i*(w+gap)+u*w,y+v*h,.006)));
  });
  plate(1,cab.plate,front(cab.plate,0)+.012);
  if(tailEnd){if(tailEnd.logo)badge(...tailEnd.logo,-1);plate(-1,tailEnd.plate,tailAt(tailEnd.plate,0)-.012)}
  if(!far&&heavy&&!bus)for(const s of sides){
    for(const k of [0,1])box(alloy,s*(W-.048),base+.017+k*.113,back+.212,.208,.035,.382);
    box(turn,s*.834,roof-.07,front(roof-.07,.78)+.019,.117,.039,.034);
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
  if(bus){
    // Coachbuilder-style two-door city body; right kerb is local -X.
    const hiGlass=roof-.319;
    for(const s of sides){
      const dir=[s,0,0];
      for(let i=0;i<8;i++){
        const z=back+(i?.083:.20)+i*1.229;
        windowPanel(s,z,back+.083+i*1.229+1.218,sill+.048,hiGlass,.017);
        if(!far){
          box(clad,s*(width(2.23)+.025),2.23,z+.617,.027,.033,1.207);
          line(gun,.012,[side(s,z,1.27,.038),side(s,z,hiGlass,.038)]);
        }
      }
      // 綠色裙邊貫穿全車，後段往上揚起接到車尾色帶。
      const stripe=(k,z0,z1,y,h,o)=>patch(k,far?40:84,1,(u,v)=>{
        const z=mix(z0,z1,u),q=clamp((z1-z)/(z1-z0)),e=q*q*(3-2*q);
        const clear=max(...wh.map(w=>R+sqrt(max(0,(R+.08)**2-(z-w[2])**2))));
        return side(s,z,max(clear>R+.001&&e<.9?clear:0,y(e)+h(e)*v),o);
      },dir);
      const z0=tailAt(.8,1)-.02;
      stripe(jade,z0,front(.45,1)-wrap,()=>.30,()=>.20,.010);
      stripe(jade,z0,-.6,e=>.50+.68*e,e=>.02+.24*e,.012);stripe(gold,z0,-.6,e=>.52+.92*e,()=>.04,.014);
      for(const [,,center] of wh)patch(clad,n,1,(u,v)=>{
        const r=R+.059+v*.044;
        return side(s,center+r*cos(u*PI),R+r*sin(u*PI),.03);
      },dir);
      if(!far){
        for(const z of [-5.18,-4,-1.94,-.98,.85,1.92]){
          line(clad,.006,[side(s,z,.324,.022),side(s,z,1.124,.022)]);
          box(turn,s*(W+.027),.604,z+.177,.018,.051,.143);
        }
        for(let i=0;i<7;i++)box(gun,s*(W+.028),.428+.064*i,-Z+1.06,.025,.034,1.592);
      }
      if(s===-1){
        for(const z of [Z-.889,.192]){
          box(black,-W-.043,1.411,z,.054,2.247,1.291);
          for(const a of sides){
            box(glass,-W-.075,1.446,z+a*.311,.03,1.952,.544);
            box(jade,-W-.097,.429,z+a*.311,.017,.156,.548);
            if(!far){
              box(gold,-W-.096,1.054,z+a*.311,.022,.032,.501);
              box(gun,-W-.094,1.537,z+a*.311,.013,.051,.531);
              box(alloy,-W-.092,1.414,z+a*.075,.018,1.992,.028);
            }
          }
          box(alloy,-W-.053,.301,z,.139,.045,1.292);
        }
      }
      if(!far){
        // Black perimeter seals and separate opening panes along the bus.
        for(const y of [sill+.035,hiGlass+.011])line(black,.017,[side(s,back+.083,y,.028),side(s,door-.049,y,.028)]);
        for(const z of [-3.39,-.941,1.505,3.964])box(alloy,s*(width(2.304)+.045),2.304,z,.011,.018,.153);
        for(const z of [-4.606,-1.351,1.463])box(gun,s*(W+.043),.595,z,.015,.038,.194);
      }
      // 側面字幕機：車窗上緣的玻璃罩，燈板在後方。
      const [,sy,sz,sw,sh]=busSign.side;
      patch((u,v)=>[u,v,52,17],1,1,(u,v)=>side(s,sz-s*(u-.5)*2*(sw+.03),sy+(v-.5)*2*(sh+.022),.014),dir);
    }
    // 路線幕收在一片式前擋上緣。
    const F=busSign.front,B=busSign.rear;
    patch((u,v)=>[u,v,50,17],n,4,(u,v)=>{const x=(2*u-1)*(F[3]+.065),y=F[1]+(2*v-1)*(F[4]+.020);return face(x,y,.024)},[0,0,1]);
    patch((u,v)=>[u,v,51,17],n,4,(u,v)=>{const x=(2*u-1)*(B[3]+.055),y=B[1]+(2*v-1)*(B[4]+.018);return [x,y,tailAt(y,x/width(y))-.008]},[0,0,-1]);
    // Roof air conditioner and paired fan grilles.
    box(white,0,top+.072,-.617,1.816,.209,3.243);
    for(const s of sides){
      oval(gun,s*.424,top+.178,-.997,.367,.024,.367);
      if(!far)for(let i=-4;i<=4;i++)box(clad,s*.424,top+.203,-.997+i*.067,.709-.016*i*i,.016,.018);
      box(gun,s*.913,top+.072,-.629,.021,.096,2.89);
    }
    return;
  }

  // Separate frame rails, rear springs, mudguards and obstacle bars under
  // the cargo body. Preserve an open space between the tyres and the bed.
  const end=back-(town?.079:.116),len=end+Z,cz=(end-Z)/2,rear=wh[1][2];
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
      box(clad,s*(X-.368),deck-.275,end-length*.5-.085,.489,heavy?.366:.248,length*.674);
      for(const a of sides)box(alloy,s*(X-.112),deck-.275,end-length*(.5+.223*a)-.085,.021,heavy?.361:.246,.036);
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
      box(gun,s*.447,mid,-Z-.042,.033,Y-deck-.109,.039);
      if(!far){
        box(clad,s*.542,deck+.507,-Z-.067,.236,.041,.038);
        for(const t of [.14,.45,.83])box(alloy,s*.945,mix(deck,Y,t),-Z-.049,.217,.083,.043);
      }
    }
    box(black,0,mid,-Z-.018,.034,Y-deck,.031);
    if(!far){
      // Weather seals, lock shafts and red reflectors on the box doors.
      for(const s of sides){
        box(clad,s*(X-.037),mid,-Z-.046,.027,Y-deck-.082,.021);
        for(const y of [deck+.084,Y-.083]){
          box(gun,s*.522,y,-Z-.039,.984,.034,.026);
          box(black,s*.447,y,-Z-.071,.087,.092,.026);
        }
        for(let i=0;i<3;i++)box(red,s*(.234+i*.291),deck+.145,-Z-.039,.189,.044,.024);
        box(turn,s*(X-.116),Y-.057,-Z-.052,.091,.041,.022);
      }
    }
    // The curved fairing meets the upper edge of the box.
    for(const s of sides)patch(paint,10,2,(u,v)=>[s*.801*(1-.084*u),top-.028+.663*u*u*v,back+1.309*(1-u)],[s,0,0]);
    patch(paint,12,10,(u,v)=>[(u*2-1)*.801*(1-.084*v),top-.028+.663*v*v,back+1.309*(1-v)],[0,1,1]);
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
    box(black,s*X*.699,y,-Z-.029,.403,.185,.057);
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
  if(heavy)box(alloy,0,y-.233,-Z+.072,1.754*X,.099,.139);
  plate(-1,y,-Z-.023);
}
