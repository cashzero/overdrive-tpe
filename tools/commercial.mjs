import {doorGap,doorPull} from './door.mjs';
import {crest} from './crest.mjs';
import {optic,indicator} from './optics.mjs';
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

export function commercial({id,d,hi,far,patch,line,box,oval,label,plate}){
  const {hx:X,hz:Z,hy:Y,r:R,wh,heavy}=d;
  const bus=id==='bus',van=id==='jspace',town=id==='townace',hino=id==='hino500',canter=id==='canter';
  const long=bus||van,lod=(a,b,c)=>hi?a:far?c:b;
  const top=bus?Y-.235:canter?2.37:Y,base=bus?.295:heavy?.365:.193;
  const sill=bus?1.276:hino?1.545:canter?1.276:van?1.038:1.012;
  const back=long?-Z:Z-(town?1.711:hino?2.244:1.936);
  const W=X-(canter?.103:hino?.044:.012),deck=R*2+.079;
  const glass=far?1:[W-.054,sill,Z-(bus?1.23:heavy?1.149:1.18),1];
  const roof=top-(heavy?.142:.121),n=lod(30,20,12);
  // Front surfaces use absolute metres; the roof arches down toward each gutter.
  const rake=bus?.123:hino?.147:canter?.185:van?.413:.446;
  const nose=heavy?.043:van?.241:.205,hood=heavy?.135:.105;
  const width=y=>W-(heavy?.036:.077)*clamp((y-sill)/(roof-sill))**1.38-.025*clamp((base+.13-y)/.13);
  const front=(y,t)=>Z-.022-nose*clamp((y-sill+hood)/hood)
    -rake*clamp((y-sill)/(roof-sill))-.037*clamp((base+.115-y)/.115)
    -(heavy?.172:.187)*(.27*t*t+.73*t**8);
  const face=(x,y,o=0)=>[x,y,front(y,x/width(y))+o];
  const side=(s,z,y,o=0)=>[s*(width(y)+o),y,z];
  const band=(k,x0,x1,y0,y1,h0,h1,o=.009)=>{
    patch(k,abs(x1-x0)>W?n:lod(9,6,3),2,(u,v)=>face(mix(x0,x1,u),mix(y0,y1,u)+mix(h0,h1,u)*(v-.5),o),[0,0,1]);
  };
  const wide=(k,w,y,h,o)=>band(k,-w,w,y,y,h,h,o);
  const rows=[base,base+.115,deck,sill-hood,...seq(lod(8,6,3),t=>mix(sill,roof,t))];
  const height=v=>{const p=v*(rows.length-1),i=min(rows.length-2,Math.floor(p));return mix(rows[i],rows[i+1],p-i)};
  patch(paint,n,rows.length-1,(u,v)=>{const y=height(v);return face((2*u-1)*width(y),y)},[0,0,1]);
  patch(paint,2,rows.length-1,(u,v)=>{const y=height(v);return [(2*u-1)*width(y),y,back]},[0,0,-1]);
  const roofEdge=(t,v)=>[t*width(roof),roof+(top-roof)*(1-.51*t**6)*(1-(2*v-1)**10),mix(back,front(roof,t),v)];
  patch(paint,n,lod(22,16,8),(u,v)=>roofEdge(2*u-1,v),[0,1,0]);
  box(black,0,base+.088,(back+Z)/2,W*1.45,.161,Z-back-.33);
  for(const s of sides){
    const dir=[s,0,0],lip=R+(heavy?.067:.047);
    patch(paint,lod(22,16,8),1,(u,v)=>{const [x,y,z]=roofEdge(s,u);return [x,mix(roof,y,v),z]},dir);
    patch(paint,2,rows.length-3,(u,v)=>{
      const y=height((2+v*(rows.length-3))/(rows.length-1));
      return side(s,mix(back,front(y,1),u),y);
    },dir);
    // Flat sections below the belt end at a real arch instead of covering a tyre.
    let start=back;
    const skirt=(a,b)=>patch(paint,1,2,(u,v)=>{
      const y=height(2*v/(rows.length-1));
      return side(s,mix(a,b??front(y,1),u),y);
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
  const windshield=(k,pad,o)=>patch(k,n,lod(10,7,4),(u,v)=>{
    const y=mix(sill+.008+pad,roof-.029-pad,v);
    return face((u*2-1)*(width(y)-.057-pad-.019*(2*v-1)**8),y,o);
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
      const y=mix(sill,roof-.086,t);return side(s,front(y,1)-.179,y,.034);
    }));
  }
  if(!far)for(const s of sides){
    const z=front(sill,1)-.112,x=W+(heavy?.213:.115),y=sill+(heavy?.274:.117);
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
  function logo(y,w,h){
    const z=front(y,0)+.047;
    if(hi&&town){crest({patch,label,d},y,z);return}
    box(gun,0,y,z-.007,w,.92*h,.024);
    label(6,0,y,z+.007,w,h,1);
  }
  function lamps(s,x0,x1,y,h,rise){
    const b=(k,a,b,t,r,o)=>band(k,s*mix(x0,x1,a),s*mix(x0,x1,b),y+h*t+rise*a,y+h*t+rise*b,h*r,h*r,o);
    b(black,0,1,0,1,.022);
    b(alloy,.029,.967,0,.865,.028);
    if(hi){
      const eye=(u,v,o)=>face(s*mix(x0,x1,u),y+rise*u+h*(v-.5),o);
      b(gun,.046,.766,0,.637,.032);
      for(const t of [.226,.562])optic(patch,eye,[s*.4,0,1],t,.495,.14,.226,.039,van?'lens':'bulb');
    }else b(head,.069,.745,-.016,.49,.035);
    b(hi?indicator:turn,.783,.962,.016,.536,.037);
    if(van||hino||bus)b(drl,.032,.967,.331,.093,.041);
    if(!hi&&!far)for(const t of [.243,.535]){
      const [x,q,z]=face(s*mix(x0,x1,t),y+rise*t,.041);
      oval(chrome,x,q,z,.048,.047,.016);oval(head,x,q,z+.012,.034,.033,.01);
    }
  }
  if(van){
    const dir=[0,0,1];
    const mask=(x,v,o)=>face(x*(.419+.064*v-.026*(1-v)**10),.655+.273*v+.007*x*x,o);
    patch(clad,n,9,(u,v)=>mask(2*u-1,v,.012),dir);
    patch(black,n,9,(u,v)=>mask((2*u-1)*.979,.032+.936*v,.018),dir);
    // Staggered facets share edges and surround the raised chrome CMC mark.
    if(!far)for(let j=0;j<7;j++)for(let i=-4;i<=4;i++){
      const t=(i+(j%2)*.5)*.212;
      if(abs(t)>.877)continue;
      patch((i+j)%3?clad:gun,4,2,(u,v)=>{
        const x=2*u-1,r=2*v-1;
        return mask(t+x*.106,.124+j*.125+r*.118*(1-abs(x)),.021+.008*(1-abs(x))*(1-abs(r)));
      },dir);
    }
    for(const s of sides){
      const normal=[s*.43,0,1];
      const lens=(u,v,o)=>face(s*(.608+.178*u-.037*v*(1-u)),.712+.192*v+.022*u,o);
      const part=(mat,a,b,c,e,o)=>patch(mat,lod(12,6,3),3,
        (u,v)=>lens(mix(a,b,u),mix(c,e,v),o),normal);
      part(black,0,1,0,1,.017);
      part(alloy,.039,.946,.043,.971,.022);
      part(gun,.062,.745,.071,.794,.026);
      if(hi){
        for(const h of [.243,.574])optic(patch,lens,normal,.402,h,.224,.146,.033,'matrix');
      }else part(head,.154,.665,.144,.678,.03);
      part(hi?indicator:turn,.782,.936,.377,.712,.029);
      band(black,s*.467,s*.785,.892,.916,.062,.061,.03);
      band(drl,s*.478,s*.777,.891,.914,.038,.037,.035);
      for(const h of [-1,1]){
        // The inner edge of each arrow is stepped back from the centre bar.
        patch(hi?27:chrome,8,4,(u,v)=>face(s*(.003+.104*u-.018*v),.836+h*(.044*(1-u)-.013*v),.042+.005*sin(PI*v)),dir);
      }
      band(hi?27:chrome,0,s*.009,.836,.836,.079,.062,.046);
      patch(paint,22,4,(u,v)=>face(s*.814*u,.601+.046*v+.007*u,.009+.009*sin(PI*v)),dir);
    }
    const apron=(x,v,o)=>{
      const a=abs(x),edge=clamp((a-.51)*5);
      const lo=.293-.047*edge+.019*a**8;
      const top=.423+.078*clamp((a-.473)*12);
      return face(x*(.761-.026*v-.023*(2*v-1)**8),mix(lo,top,v),o);
    };
    patch(black,n,10,(u,v)=>{
      const x=2*u-1;
      return face(x*(.791-.037*v-.023*(2*v-1)**10),.216+.055*x**4+(.357-.06*x**6)*v,.011);
    },dir);
    for(const y of [.269,.467,.502,.537])wide(clad,.416,y,.011,.019);
    if(hi)for(let i=-5;i<=5;i++)band(gun,i*.072,i*.072+.007,.49,.49,.136,.136,.022);
    patch(paint,hi?68:24,10,(u,v)=>apron(2*u-1,v,.024+.013*sin(PI*v)),dir);
    for(const s of sides){
      patch(paint,32,5,(u,v)=>apron(s*.908*u,.582+.195*v-.24*clamp((u-.557)*6),.039+.008*sin(PI*v)),dir);
      for(const [mat,a,b,o] of [[paint,.083,.067,.041],[gun,.067,.056,.047],[black,.056,0,.045],[1,.043,0,.049]]){
        patch(mat,lod(24,12,6),4,(u,v)=>{
          const t=2*PI*u,r=mix(a,b,v);
          return face(s*(.613+r*cos(t)),.377+r*sin(t),o+.006*sin(PI*v));
        },[s*.3,0,1]);
      }
    }
  }else if(town){
    wide(clad,W*.987,.391,.377,.011);
    wide(black,.438,.719,.147,.012);
    for(const y of [.67,.713,.756])wide(gun,.429,y,.014,.021);
    wide(black,.504,.396,.157,.024);
    for(const s of sides){
      lamps(s,.415,.777,.712,.234,.057);
      band(black,.534*s,.711*s,.392,.405,.136,.17,.022);
      band(drl,.561*s,.696*s,.416,.432,.023,.023,.03);
    }
    logo(.718,.153,.104);
  }else if(hino){
    wide(clad,.994,.598,.387,.014);
    for(let i=0;i<4;i++){
      const w=.557+.094*i,y=.722+.168*i;
      for(const s of sides){
        band(black,0,w*s,y,y+.089,.186,.181,.021);
        band(alloy,0,w*s,y+.048,y+.136,.068,.073,.036);
        if(!far)band(chrome,0,w*s,y+.076,y+.164,.012,.012,.04);
      }
    }
    for(const s of sides)lamps(s,.624,1.096,.623,.26,.044);
    logo(1.099,.323,.151);
  }else if(canter){
    wide(clad,.912,.535,.301,.015);
    wide(black,.534,.878,.371,.012);
    for(const y of [.767,.852,.937,1.022])wide(alloy,.524,y,.024,.022);
    for(const s of sides){
      lamps(s,.582,.923,.861,.361,.038);
      band(chrome,0,s*.567,1.049,1.108,.048,.05,.028);
    }
    wide(black,.582,.516,.139,.024);logo(1.105,.313,.088);
  }
  if(!bus)plate(1,van?.381:hino?.554:canter?.53:.419,Z+(van?.024:.013));
  if(!far&&heavy&&!bus)for(const s of sides){
    for(const k of [0,1])box(alloy,s*(W-.048),base+.017+k*.113,back+.212,.208,.035,.382);
    box(turn,s*.834,roof-.07,front(roof-.07,.78)+.019,.117,.039,.034);
  }
  if(van){
    for(const s of sides){
      const split=-.662;
      windowPanel(s,split,door-.028,1.011,roof-.055);
      windowPanel(s,back+.082,split-.008,1.011,roof-.055);
      if(!far){
        line(black,.006,seq(10,t=>side(s,split,mix(roof-.036,.356,t),.008)));
        line(black,.006,[side(s,split,.356,.008),side(s,door,.356,.008)]);
        box(gun,s*(W+.008),.936,back+.766,.025,.045,1.413);
        if(hi)doorPull(patch,s,side,door-.213,.889,gun,{utility:true});
        else box(black,s*(W+.024),.889,door-.213,.022,.047,.189);
        box(clad,s*(W+.006),.282,(wh[0][2]+wh[1][2])/2,.026,.069,d.wb-2*(R+.062));
        line(gun,.006,seq(10,u=>side(s,mix(back+.036,front(.972,1),u),.972,.006)));
      }
      box(black,s*.737,1.126,-Z-.022,.136,1.106,.051);
      box(red,s*.737,1.117,-Z-.051,.115,1.063,.026);
      if(hi){
        // Fluted vertical lenses and a stack of individual brake emitters.
        const light=(u,v,o)=>[s*(.737+.055*(2*u-1)),.608+1.032*v,-Z-o-.006*sin(u*PI)];
        patch((u,v)=>ruby(v,u),8,32,(u,v)=>light(u,v,.068),[0,0,-1]);
        for(let j=0;j<12;j++)patch(tail,8,2,(u,v)=>light(.22+.56*u,.326+j*.053+.037*v,.08),[0,0,-1]);
      }
      if(!hi)box(tail,s*.737,1.286,-Z-.068,.075,.706,.014);
      box(red,s*.639,1.621,-Z-.065,.195,.057,.018);
      box(tail,s*.644,1.625,-Z-.076,.184,.027,.01);
      box(hi?22:turn,s*.737,.856,-Z-(hi?.082:.073),.088,.109,.013);
      box(white,s*.737,.721,-Z-(hi?.082:.071),.085,.069,.017);
    }
    for(const [k,w,h,z] of [[black,.687,.414,.017],[glass,.648,.379,.032]]){
      patch(k,2,lod(24,16,8),(u,v)=>{
        const y=h*(2*v-1),r=.098,dy=max(0,abs(y)-h+r);
        return [(2*u-1)*(w-r+sqrt(max(0,r*r-dy*dy))),1.387+y,-Z-z];
      },[0,0,-1]);
    }
    box(paint,0,roof-.029,-Z-.034,1.459,.066,.167);
    box(19,0,roof-.049,-Z-.122,.368,.022,.013);
    box(gun,0,.829,-Z-.031,1.334,.076,.042);
    box(clad,0,.312,-Z-.018,1.574,.129,.056);
    label(6,0,.865,-Z-.057,.206,.086,-1);
    if(hi){
      // Rolled stamping around the door handle and plate surround.
      for(const s of sides){
        patch(paint,12,16,(u,v)=>[s*(.212+.076*v+.326*u),.477+.237*v,-Z-.027*sin(PI*v)*sin(PI*u)],[0,0,-1]);
        box(alloy,s*.123,.736,-Z-.041,.062,.014,.018);
        box(gun,s*.499,.299,-Z-.056,.152,.017,.05);
      }
      oval(black,.036,1.061,-Z-.069,.042,.041,.027);
      line(clad,.017,[[.25,1.095,-Z-.091],[.546,1.136,-Z-.085]]);
    }
    plate(-1,.605,-Z-.016);
    if(!far){
      box(black,0,.764,-Z-.027,.228,.037,.048);
      for(const s of sides){
        box(red,s*.616,.366,-Z-.052,.127,.033,.023);
        box(gun,s*.394,roof-.037,-Z-.094,.069,.024,.024);
      }
      line(black,.014,[[.036,1.061,-Z-.07],[.451,1.123,-Z-.075]]);
      for(const s of sides)line(clad,.007,[[s*.668,.973,-Z-.012],[s*.668,.419,-Z-.012],[0,.419,-Z-.012]]);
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
        const z=back+.083+i*1.229;
        windowPanel(s,z,z+1.218,sill+.048,hiGlass,.017);
        if(!far){
          box(clad,s*(width(2.23)+.025),2.23,z+.617,.027,.033,1.207);
          line(gun,.012,[side(s,z,1.27,.038),side(s,z,hiGlass,.038)]);
        }
      }
      const stripe=(k,y,h,o)=>patch(k,far?58:112,1,(u,v)=>{
        const z=mix(-Z,front(.87,1),u),q=clamp((-z-1)/4.37);
        const clear=max(...wh.map(w=>R+sqrt(max(0,(R+.08)**2-(z-w[2])**2))));
        return side(s,z,max(clear,y+h*v+.36*q*q*(3-2*q)),o);
      },dir);
      stripe(jade,.719,.354,.011);stripe(gold,1.072,.046,.018);stripe(navy,.652,.069,.016);
      for(const [,,center] of wh)patch(clad,n,1,(u,v)=>{
        const r=R+.059+v*.044;
        return side(s,center+r*cos(u*PI),R+r*sin(u*PI),.03);
      },dir);
      if(!far){
        for(const z of [-5.18,-4,-1.94,-.98,.85,1.92]){
          line(clad,.006,[side(s,z,.324,.022),side(s,z,1.124,.022)]);
          box(turn,s*(W+.027),.604,z+.177,.018,.051,.143);
        }
        for(let i=0;i<7;i++)box(gun,s*(W+.028),.428+.064*i,-Z+1.01,.025,.034,1.592);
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
      box(black,s*(W-.017),2.766,2.938,.041,.267,1.981);
      label(5,s*(W+.012),2.766,2.938,1.96,.257,s,true,true);
    }
    wide(jade,1.192,.873,.378,.017);wide(gold,1.166,1.08,.043,.022);
    wide(navy,.706,.573,.194,.02);
    for(const y of [.533,.58,.627])wide(gun,.647,y,.019,.028);
    wide(black,1.109,top-.377,.424,.019);
    label(5,0,top-.371,front(top-.371,0)+.033,1.963,.331,1,false,true);
    line(black,.019,seq(14,t=>face(0,mix(sill,roof-.596,t),.032)));
    logo(.91,.238,.117);
    plate(1,.47,Z+.013);
    box(black,0,2.065,-Z-.021,2.317,1.546,.044);
    box(glass,0,2.064,-Z-.047,2.233,1.407,.022);
    box(black,0,2.613,-Z-.064,1.694,.318,.024);
    label(5,0,2.613,-Z-.082,1.62,.296,-1,false,true);
    box(jade,0,1.071,-Z-.021,2.404,.387,.038);
    box(gold,0,1.281,-Z-.022,2.386,.043,.034);
    box(navy,0,.839,-Z-.016,2.41,.082,.034);
    for(const s of sides){
      lamps(s,.763,1.182,.646,.196,.049);
      box(turn,s*.984,top-.203,front(top-.203,.812)+.023,.161,.051,.041);
      box(black,s*1.096,1.094,-Z-.052,.178,.889,.051);
      for(let j=0;j<4;j++)oval([white,turn,tail,tail][j],s*1.096,.813+.182*j,-Z-.083,.069,.066,.021);
    }
    for(let j=0;j<5;j++)box(gun,0,.477+j*.058,-Z-.027,1.777,.027,.025);
    plate(-1,1.044,-Z-.056);
    if(!far){
      for(const s of sides){
        box(gun,s*.943,.623,-Z-.032,.044,.201,.037);
        box(red,s*.887,.421,-Z-.037,.145,.043,.026);
      }
      box(19,0,2.886,-Z-.026,.451,.043,.028);
      for(let j=0;j<9;j++)box(clad,(j-4)*.184,.612,-Z-.014,.017,.31,.025);
    }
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
