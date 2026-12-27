// 平頭貨車專用配件。車窗、門縫、鏡座與踏階共用駕駛室的側面座標。
const {PI,cos,sin}=Math,sides=[-1,1],mix=(a,b,t)=>a+(b-a)*t;
const seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const black=[.005,.007,.009,3],clad=[.026,.031,.036,3],steel=[.2,.223,.235,3];
const paint=0,chrome=2,turn=8,alloy=9,gun=10,drl=18;

export function truckCab({d,far,canter,semi,side,front,face,W,Z,top,roof,back,sill,door,glass,patch,line,box,oval,fitting}){
  const axle=d.wh[0][2],R=d.r;
  if(canter)fitting('canopy',paint,0,top,back);
  if(semi){
    fitting('sleeper',paint,0,top,back);
    // 遮陽板上下曲面與前唇跟隨風擋，避開上方的兩顆高位燈。
    const brim=(u,v,drop)=>{
      const t=2*u-1,y=roof+.078-.09*v-.035*t**4;
      return [t*(W-.048),y-drop,front(roof,t)+.192*v-.013];
    };
    for(const s of sides)patch(clad,16,1,(u,v)=>brim(u,v,s*.021),[0,-s,0]);
    patch(black,16,1,(u,v)=>brim(u,1,.021*(2*v-1)),[0,0,1]);
    for(const s of sides){
      // 高頂外殼前坡沿前後軸向上收，燈座也跟隨斜度。
      for(const [k,p] of [[clad,0],[steel,.022],[drl,.05]]){
        patch(k,3,2,(u,v)=>{
          const h=mix(.15+p,.333-p,v);
          return [s*mix(.681+.111*v+p,1.014-p,u),top+h,back+2.335-.335*h+p*.25];
        },[0,.3,1]);
      }
      box(paint,s*(W-.031),2.468,back-.072,.069,2.129,.19);
      if(!far){
        line(clad,.009,[[s*1.15,3.165,back+.035],[s*1.15,3.47,back+.393],[s*1.15,3.53,back+1.81]]);
        box(black,s*1.14,2.47,back-.18,.032,2.112,.032);
      }
    }
  }
  for(const s of sides){
    const dir=[s,0,0];
    const up=roof-(semi?.085:.06),a=door+.052;
    // 堅達的側窗在把手上方上揚，日野的窗台朝前方下探。
    const lo=u=>canter?1.348+.231*(1-u)**2:semi?1.843+.104*(1-u):1.594+.26*(1-u)**1.45;
    for(const [k,p] of [[black,0],[glass,.044]]){
      patch(k,far?4:10,far?4:8,(u,v)=>{
        const y=mix(lo(u)+p,up-p,v),r=(canter?.087:.064)*(2*v-1)**8;
        return side(s,mix(a+p+r,front(y,1)-.054-p-r,u),y,.011+p*.18);
      },dir);
    }
    const lip=R+.067;
    // 外擴輪眉分成擋泥內襯、烤漆面與折邊，輪胎外肩留在輪拱下。
    const arc=(u,v)=>{
      const t=PI*u,r=lip+v*(canter?.052:.096);
      return side(s,axle+r*cos(t),R+r*sin(t),.018+(canter?.049:.034)*(1-v*v));
    };
    patch(canter||d.body==='mixer'||d.body==='garbage'?clad:paint,far?12:24,2,arc,dir);
    patch(black,far?12:24,1,(u,v)=>{
      const [x,y,z]=arc(u,0);return [x-s*v*.071,y,z];
    },[0,-1,0]);
    if(far)continue;
    const gap=(z,y)=>side(s,z,y,.015);
    if(d.body==='mixer'){
      const recess=(u,v)=>side(s,back+.304+(.187-.034*(2*v-1)**8)*(2*u-1),1.869+.899*v,.008);
      for(const t of [0,1]){
        line(steel,.008,seq(8,v=>recess(t,v)));
        line(steel,.008,[recess(0,t),recess(1,t)]);
      }
      patch(clad,1,1,(u,v)=>side(s,mix(back+.004,axle-lip-.015,u),.37+.79*v,.016),dir);
      line(clad,.008,seq(6,t=>gap(mix(back,door,t),1.287+.096*t)));
    }
    const handle=door+(canter?.162:.185),hy=canter?1.148:semi?1.431:1.389;
    line(clad,.007,seq(8,t=>gap(door,mix(R+lip*.64,up+.032,t))));
    line(clad,.007,seq(8,t=>gap(mix(door,front(up,1)-.053,t),up+.032)));
    line(clad,.007,seq(8,t=>{const y=mix(up+.032,lo(1)-.038,t);return gap(front(y,1)-.044,y)}));
    line(gun,.009,seq(9,t=>gap(mix(a,front(sill,1)-.083,t),lo(t)-.044)));
    box(clad,s*(W+.007),hy,handle,.027,semi?.157:.095,semi?.152:.207);
    box(gun,s*(W+.023),hy+.012,handle,.02,semi?.125:.031,semi?.034:.158);
    box(turn,s*(W+.012),R+lip+.156,axle+.408,.022,.052,.119);
    // 上車踏階位於前輪前方，將外緣對齊輪眉。
    const stepZ=axle+lip+.186;
    const levels=canter?[.42]:semi?[.435,.666,.897]:[.425,.682];
    patch(clad,1,4,(u,v)=>{
      const y=mix(.375,levels.at(-1)+.107,v);
      const edge=axle+Math.sqrt(lip**2-Math.max(0,y-R)**2);
      return side(s,mix(edge,front(y,1)-.016,u),y,.012);
    },dir);
    for(const y of levels)fitting('step',alloy,s*(W+.017),y,stepZ,s);
    // 堅達為下支架，日野與 Scania 使用上下固定的主鏡和廣角鏡。
    const mx=s*(W+(canter?.216:.194)),mz=front(sill,1)-(semi?.114:.033);
    const my=canter?1.679:semi?2.265:2.137;
    const mount=(h)=>side(s,front(h,1)-.081,h,.005);
    const arm=(r,pts)=>{
      for(let i=1;i<pts.length;i++)line(black,r,[pts[i-1],pts[i]]);
      for(const [x,y,z] of pts.slice(1,-1))box(black,x,y,z,2*r,2*r,2*r);
    };
    for(const y of canter?[1.317,1.579]:[semi?my-.288:my-.493,up-.063]){
      const [x,,z]=mount(y);
      box(clad,x,y,z,.044,.091,.092);
    }
    if(canter){
      fitting('smallCap',clad,mx,my,mz);
      fitting('smallGlass',chrome,mx,my,mz);
      arm(.018,[mount(1.317),[mx-s*.029,1.317,mz],[mx,1.377,mz],[mx,my,mz],mount(1.579)]);
      if(s<0){
        arm(.014,[face(-.88,1.478,.016),[-.96,1.635,Z-.044]]);
        oval(black,-.96,1.636,Z-.044,.085,.063,.032);
      }
    }else{
      for(const [name,h] of [['main',my],['wide',my+(semi?.35:-.35)]]){
        fitting(name+'Cap',clad,mx,h,mz);
        fitting(name+'Glass',chrome,mx,h,mz);
      }
      const bottom=semi?my-.247:my-.452;
      arm(.027,[mount(bottom-.041),[mx,bottom,mz],[mx,up-.102,mz],mount(up-.063)]);
      if(s<0){
        arm(.018,[mount(up-.071),[mx,up-.032,mz+.173]]);
        oval(clad,mx,up-.032,mz+.173,.113,.052,.068);
      }
    }
    if(!semi)box(turn,s*.783,roof-.038,front(roof-.038,.783/(W-.033))+.011,.102,.031,.035);
  }
}

// 貨廂雙開門、平斗邊板的鎖具和底盤附件。
export function truckBed({canter,d,deck,end,cz,len,far,box,line,fitting}){
  const X=d.hx,Z=d.hz,Y=d.hy;
  for(const s of sides){
    if(canter){
      const mid=(deck+Y)/2;
      box(clad,s*.54,mid,-Z-.021,1.032,Y-deck-.078,.035);
      box([.69,.715,.735,3],s*.535,mid,-Z-.042,.994,Y-deck-.125,.019);
      if(!far){
        fitting('rod',alloy,s*.397,mid,-Z-.079);
        for(const y of [deck+.122,mid-.409,mid+.457,Y-.129]){
          box(gun,s*.397,y,-Z-.081,.094,.055,.055);
          box(alloy,s*.397,y,-Z-.111,.058,.041,.019);
        }
        for(const t of [.17,.5,.82]){
          const y=mix(deck,Y,t);
          box(alloy,s*.919,y,-Z-.072,.219,.067,.047);
          box(gun,s*1.009,y,-Z-.093,.042,.161,.039);
        }
        box(clad,s*.516,deck+.524,-Z-.081,.118,.145,.038);
        box(chrome,s*.532,deck+.515,-Z-.114,.297,.042,.032);
        for(let i=0;i<3;i++)box([.4,.009,.006,3],s*(.216+i*.305),deck+.155,-Z-.056,.178,.048,.008);
        for(const y of [deck+.132,Y-.126])box(turn,s*(X-.101),y,-Z-.061,.109,.04,.021);
        // 貨箱下側檢修蓋與拉扣
        for(const z of [end-.521,end-1.32]){
          box(gun,s*(X+.014),deck+.237,z,.022,.263,.72);
          box([.61,.65,.675,3],s*(X+.026),deck+.237,z,.012,.235,.692);
          box(clad,s*(X+.038),deck+.274,z,.018,.068,.101);
        }
      }
    }else if(!far){
      for(const z of [-Z+.083,end-.086,cz-len/6,cz+len/6]){
        box(gun,s*(X+.019),deck+.336,z,.036,.612,.082);
        box(alloy,s*(X+.041),deck+.543,z,.022,.116,.041);
        box(steel,s*(X+.035),deck+.107,z,.034,.064,.152);
      }
      for(let i=0;i<9;i++){
        const z=mix(-Z+.275,end-.275,i/8);
        box(clad,s*(X-.018),deck-.047,z,.068,.119,.046);
        box(alloy,s*(X+.008),deck-.086,z,.095,.031,.075);
      }
      for(let i=-3;i<=3;i++)box(steel,s*.574,deck+.051,cz+i*.813,1.134,.016,.023);
      for(const x of [.339,.895])fitting('hinge',alloy,s*x,deck+.027,-Z-.066);
      box(clad,s*1.094,deck+.36,-Z-.032,.071,.525,.048);
      box(alloy,s*1.04,deck+.549,-Z-.071,.172,.046,.036);
      line(clad,.012,[[s*1.078,deck+.51,-Z-.071],[s*1.078,deck+.345,-Z-.071]]);
    }
    if(!far){
      const z=end-(canter?.847:1.17),tankX=X-.366;
      if(s===1){
        fitting('fuel',alloy,tankX,deck-.326,z);
        for(const dz of [-.376,.376])fitting('strap',clad,tankX,deck-.326,z+dz);
      }else fitting('toolbox',gun,-tankX,deck-.304,z);
      for(const dz of [-.653,.653])box(steel,s*(X-.103),deck-.267,z+dz,.056,.51,.057);
      for(const t of [.07,.457,.905])box(turn,s*(X+.019),deck+.057,mix(-Z,end,t),.03,.046,.106);
    }
  }
}
