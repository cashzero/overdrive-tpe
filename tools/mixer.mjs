// HINO 700 的上裝。以駕駛室後方的減速機中心為原點，t 沿筒軸向車尾量。
const {cos,sin,PI,hypot}=Math;
const white=[.77,.794,.79,3],dark=[.022,.03,.038,3],black=[.006,.008,.009,3];
const amber=[.95,.32,.02,3],red=[.55,.014,.006,3],steel=[.33,.373,.392,3];
const sides=[-1,1],mix=(a,b,t)=>a+(b-a)*t;

function drum({d,far,patch,line}){
  const {y,z,slope}=d.drum,c=1/hypot(1,slope),s=slope*c;
  const point=(t,r,a)=>[r*cos(a),y+s*t+c*r*sin(a),z-c*t+s*r*sin(a)];
  const radial=a=>[cos(a),c*sin(a),s*sin(a)];
  const shell=[.805,.825,.816,33],rim=[.52,.569,.58,33],blue=[.008,.114,.32,33],aqua=[.006,.472,.48,33];
  const n=far?16:36;
  // 滾筒前封頭、直筒、收錐與出料口。以同一組剖面給外殼和導向環定位。
  const profile=[[0,.207],[.054,.459],[.182,.735],[.386,.929],[.697,1.063],[1.046,1.128],[2.483,1.128],[2.695,1.1],[4.141,.658],[4.47,.504],[4.785,.504]];
  function band(k,a,b,r0,r1){
    const normal=u=>{
      const [x,h,w]=radial(u*2*PI),dt=b-a,dr=r1-r0,l=hypot(dt,dr);
      return [x*dt/l,(h*dt-s*dr)/l,(w*dt+c*dr)/l];
    };
    patch(k,n,1,(u,v)=>point(mix(a,b,v),mix(r0,r1,v),2*PI*u),normal(.5),normal);
  }
  for(let i=1;i<profile.length;i++){
    const [a,r0]=profile[i-1],[b,r1]=profile[i];band(shell,a,b,r0,r1);
  }
  band(rim,4.785,4.785,.504,.456);
  band([.043,.049,.053,33],4.785,4.63,.456,0);
  for(const [t,r,w] of [[1.046,1.128,.022],[2.483,1.128,.022],[4.067,.681,.141]]){
    if(far&&t<4)continue;
    const slope=t<4?0:-.306;
    band(rim,t-w/2,t-w/2,r-slope*w/2-.002,r+.024);
    band(rim,t-w/2,t+w/2,r+.024,r+.024);
    band(rim,t+w/2,t+w/2,r+.024,r+slope*w/2-.002);
  }
  // 三條螺旋彩帶隨筒殼旋轉，與底盤車輪的轉速無關。
  for(let j=0;j<3;j++)for(const [k,a,b] of [[blue,0,.496],[aqua,.55,.737]]){
    const theta=(u,v)=>j*2*PI/3+u*1.144+mix(a,b,v);
    patch(k,far?9:16,far?3:4,(u,v)=>point(1.062+1.405*u,1.14,theta(u,v)),
      radial(theta(.5,.5)),(u,v)=>radial(theta(u,v)));
  }
  if(far)return;
  // 檢修孔與環狀螺栓。
  const hatch=(a,r,h)=>point(1.79+r*cos(a),1.128+h,1.543+r*sin(a)/1.128);
  patch(rim,24,3,(u,v)=>hatch(2*PI*u,.205*v,.019),radial(1.543));
  patch(shell,24,3,(u,v)=>hatch(2*PI*u,.191*v,.024),radial(1.543));
  for(let j=0;j<10;j++){
    const a=j*PI/5;
    line([.113,.125,.127,33],.012,[hatch(a,.17,.02),hatch(a,.17,.04)]);
  }
}

export function mixerBody(ctx){
  const {d,far,box,patch,line,oval,plate,fitting}=ctx;
  const {wh,r:R}=d;
  drum(ctx);
  // 雙縱梁與前端液壓驅動座。
  for(const s of sides){
    box(dark,s*.425,.9,-1.035,.154,.283,5.94);
    box(white,s*.444,1.108,-1.064,.169,.132,5.952);
    line(white,.089,[[s*.43,1.138,1.22],[s*.19,2.087,1.45]]);
    line(steel,.071,[[s*.423,1.134,.922],[s*.24,1.988,1.447]]);
  }
  // 駕駛室後方的液壓管路與進氣管。
  if(!far){
    line(black,.088,[[.878,1.167,1.686],[.878,2.51,1.686]]);
    box(dark,.878,2.566,1.693,.321,.187,.225);
    for(let i=0;i<5;i++)box(steel,.878,2.504+.032*i,1.572,.272,.01,.015);
    for(const s of sides){
      line(dark,.033,[[s*.18,2.171,1.46],[s*.484,2.044,1.512],[s*.672,1.738,1.525],[s*.556,1.224,1.552],[s*.352,.953,1.424]]);
      box(steel,s*.438,1.22,1.206,.284,.134,.669);
    }
  }
  box(dark,0,2.054,1.482,.499,.457,.405);
  oval(steel,0,2.075,1.31,.347,.346,.136);
  for(const [,,z] of wh.slice(1)){
    box(black,0,R,z,1.922,.184,.174);
    if(!far)oval(dark,0,R,z,.286,.229,.246);
  }
  for(const s of sides){
    // 共用後雙軸平頂擋泥板，兩端向下折，保留輪胎行程。
    const x=s*.959;
    box(white,x,1.169,-1.993,.548,.072,2.176);
    for(const t of sides){
      const z=-1.993+t*1.087;
      patch(white,1,1,(u,v)=>[x+.273*(2*u-1),1.206-.364*v,z+t*.203*v],[0,1,t]);
      patch(white,1,1,(u,v)=>[s*1.232,1.206-.363*v-.086*u,z+t*(.204*v-.063*u)],[s,0,0]);
    }
    box(11,x,.581,-3.287,.514,.607,.044);
    box(steel,s*.838,.793,.506,.55,.592,1.416);
    box(dark,s*.862,.866,1.487,.531,.603,.419);
    if(!far){
      for(const z of [-.013,1.017])box(dark,s*.842,.797,z,.567,.61,.054);
      for(let i=0;i<4;i++)box(steel,s*1.131,.72+i*.064,1.484,.024,.021,.283);
      for(const z of [-.527,.72,1.455])box(dark,s*1.122,.733,z,.058,.737,.059);
    }
    for(const y of [.442,.76]){
      box(9,s*1.182,y,.536,.071,.074,2.332);
      if(!far)for(const z of [-.48,.545,1.539])box(amber,s*1.222,y,z,.014,.046,.114);
    }
    if(!far)for(const z of [-2.98,-2.03,-1])box(amber,s*1.237,1.165,z,.015,.05,.127);
    // 後支座與兩個托輪，抵住錐筒的鋼圈。
    line(white,.115,[[s*.435,1.133,-2.225],[s*.536,2.368,-2.809]]);
    line(white,.105,[[s*.445,1.129,-3.511],[s*.536,2.368,-2.809]]);
    oval(dark,s*.538,2.359,-2.819,.147,.153,.122);
    line(white,.064,[[s*.542,1.133,-3.44],[s*.623,2.387,-3.63],[s*.536,3.618,-3.574]]);
    box(white,s*.746,2.351,-3.629,.824,.089,.701);
  }
  box(white,0,2.135,-2.834,1.203,.16,.266);
  box(white,0,1.141,-3.515,2.156,.184,.276);
  // 頂部裝料斗，保留實際深度的開口與翻邊。
  const hopper=(u,v,off)=>[cos(2*PI*u)*(.228+.596*v+off),3.112+.696*v,-3.639+sin(2*PI*u)*(.159+.32*v+off)];
  for(const [k,o,dir] of [[white,0,-1],[dark,-.03,1]])
    patch(k,far?10:24,1,(u,v)=>hopper(u,v,o),[dir,-dir,0]);
  patch(steel,far?10:24,1,(u,v)=>hopper(u,1,-.03*v),[0,1,0]);
  if(!far)line(steel,.029,Array.from({length:31},(_,i)=>hopper(i/30,1,0)));
  box(dark,0,3.109,-3.641,.456,.031,.327);
  // 集料斗與收折的半圓卸料槽。
  const funnel=(u,v)=>[(.347+v*.245)*cos(2*PI*u),1.876+v*.736,-3.927+.256*v+(.221+.135*v)*sin(2*PI*u)];
  patch(white,far?12:24,1,funnel,[-1,-.4,0]);
  patch(dark,far?12:24,1,(u,v)=>[.569*v*cos(u*2*PI),2.609,-3.671+.345*v*sin(u*2*PI)],[0,1,0]);
  function chute(dx,dy,dz,len,dyEnd,width){
    const at=(u,v,r)=>[dx+len*v,dy+dyEnd*v-r*sin(PI*u),dz+r*cos(PI*u)];
    for(const [k,r,dir] of [[white,width,-1],[steel,width-.031,1]])
      patch(k,far?6:12,1,(u,v)=>at(u,v,r),[0,dir,0]);
    for(const u of [0,1])line(steel,.023,[at(u,0,width),at(u,1,width)]);
    if(!far)for(const v of [0,1])line(steel,.023,Array.from({length:13},(_,i)=>at(i/12,v,width)));
  }
  chute(-.241,1.917,-4.02,1.286,-.477,.243);
  chute(1.044,1.44,-4.02,-.204,.972,.203);
  box(dark,0,1.617,-3.979,.266,.204,.32);
  line(steel,.068,[[0,1.197,-3.522],[0,1.592,-3.972],[.901,1.248,-4.026]]);
  // 車尾工作梯及平台護欄。最低兩級之間讓出尾燈的視線。
  const rail=(x,path)=>{
    for(let i=1;i<path.length;i++)line(steel,.031,[[x,...path[i-1]],[x,...path[i]]]);
  };
  for(const x of [-1.083,-.609]){
    rail(x,[[.65,-4.181],[2.382,-3.996],[3.254,-3.996],[3.254,-3.39],[2.368,-3.39]]);
    if(!far)line(steel,.028,[[x,.714,-4.159],[x,.714,-3.813]]);
  }
  for(const y of [.675,1.04,1.373,1.703,2.035])box(9,-.846,y,-4.181+(y-.65)*.107,.49,.046,.123);
  if(!far){
    rail(1.109,[[2.36,-3.947],[3.253,-3.947],[3.253,-3.34],[2.36,-3.34]]);
    line(steel,.021,[[1.109,2.83,-3.947],[1.109,2.83,-3.34]]);
    line(dark,.032,[[.74,2.371,-3.52],[.753,1.657,-3.666],[.548,1.301,-3.715],[.54,.96,-3.75]]);
  }
  // 防撞梁、商用號牌與左右獨立的尾燈組。
  box(dark,0,.869,-3.816,2.335,.249,.223);
  box(9,0,.482,-3.898,2.283,.128,.132);
  plate(-1,.851,-3.945);
  for(const s of sides){
    box(dark,s*.51,.652,-3.877,.094,.381,.095);
    box(red,s*.788,.487,-3.969,.592,.065,.015);
    fitting('tailFrame',black,s*.875,.871,-3.949);
    box(5,s*.87,.872,-3.994,.183,.113,.027);
    box(8,s*1.02,.872,-3.994,.093,.113,.027);
    box(white,s*.724,.872,-3.994,.071,.113,.027);
  }
}
