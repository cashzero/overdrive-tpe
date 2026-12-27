// 造型控制量，單位為毫米。依各車的車頂弧度、輪拱與車側折線調整，非原廠量測值。
// 欄位依序為頂面落差、頂角收寬、輪拱淨距、門板內凹深度、內凹中心高度、肩線過渡高度。
import {mix,sat,smooth,track} from './surface.mjs';
import {shoulderInset} from './body_profiles.mjs';
const profiles={
  altis: [47,48,38,18,467,98], altis10:[51,53,42,14,438,117], altis11:[45,46,39,21,459,75],
  camry: [49,58,34,22,456,104], camry7:[44,46,43,14,453,114], camry8:[50,57,36,21,468,98],
  rs6:[35,42,26,28,444,80], m2:[39,41,25,36,413,90],
  cayenne:[50,66,57,27,536,117], livina:[41,49,52,18,452,84],
  x1:[41,52,56,20,526,88], x3:[44,55,59,27,536,107],
  macan:[54,73,49,32,508,134],
  c300: [53,62,32,22,443,110], m3:[37,43,22,32,434,87], mazda3:[58,69,32,44,464,132],
  golf: [39,43,29,20,442,79], gr:[52,53,30,25,414,87], carrera:[49,62,26,23,410,148],
  yaris90:[61,68,42,13,463,142], yaris150:[49,52,39,19,451,104],
  fit: [54,61,39,15,474,126], fit2:[57,64,42,16,477,126], fit3:[45,48,37,24,457,78],
  focus: [48,55,33,23,461,81], focus3:[50,53,36,22,455,76],
  tiida: [52,56,40,17,467,116], tiida1:[55,60,44,13,476,135],
  sienta:[39,45,44,15,489,116], wish:[45,50,41,16,463,111],
  cross: [46,53,53,17,502,102], yarisCross:[43,47,52,21,494,81],
  kicks: [43,49,49,22,492,80], hrv:[52,59,46,19,493,112],
  rav4: [36,40,57,24,521,79], rav4xa30:[46,51,55,16,514,118], rav4xa40:[42,47,53,21,506,82],
  crv: [40,46,55,22,508,84], crv4:[49,54,52,16,508,114], crv5:[45,48,54,21,501,80],
  nx: [49,56,48,24,507,94], glc:[37,52,65,21,534,106],
  model3:[60,70,30,17,439,138], modelY:[58,68,44,16,489,134], modelYJuniper:[56,66,43,18,486,129]
};

export function bodySections({style,d,shape,spec,low,incline,flare,belt,sharp}){
  const {hx:X,hz:Z,wh}=d,suv=d.body==='suv';
  const [fall,roll,gap,depth,height,shoulder]=profiles[style].map(x=>x/1000);
  const bell=t=>Math.exp(-t*t);
  const creases=(shape?.creases??[]).map(o=>{
    const rows=[...o.l].sort((a,b)=>a[0]-b[0]);
    return {y:track(rows),d:track(rows.map(([z,,v])=>[z,v??o.d??.008])),up:o.up??.05,dn:o.dn??.09};
  });
  // 肩部收窄量沿車長插值，往下淡出到輪拱。座艙與鈑金共用同一條腰線。
  const rows=shape?.shoulderInset??shoulderInset(style,wh);
  const inset=rows&&track(rows);
  const width0=(z,y)=>{
    const t=belt(z)-y,arch=Math.max(...wh.map(w=>bell((z-w[2])/(suv?.562:.507))));
    // 在輪軸外漸變回車端的斷面，保留既有燈座和保桿的接縫。
    const k=smooth(1-Math.max(0,z-wh[0][2],wh[1][2]-z)/.38);
    const crease=style==='fit3'||style==='focus3'?-.031*bell((t-.209-.091*z)/.073)*bell(z/1.46):0;
    let press=0;
    for(const o of creases){
      // 折線中心留 6 mm 圓弧，讓上下的斜率都連續趨近零。
      const a=y-o.y(z),r=.006*k;
      press+=o.d(z)*Math.exp(-(Math.hypot(a,r)-r)/(a>0?o.up:o.dn));
    }
    const waist=mix(style==='mazda3'?.048:sharp?.023:.019,depth,k);
    return X-(inset?inset(z)*bell(t/.185):0)+crease+press-.004-flare*(1-arch)-(.028+incline*.023)*bell(t/mix(sharp?.074:.121,shoulder,k))
      +.007*bell((t-.101)/.047)-waist*bell((y-mix(.447,height,k)+.058*z)/.164)
      -.056*sat((low+.207-y)/.207)**1.4-(spec?0:(sharp?.045:.063)*sat((Math.abs(z)-Z+.478)/.478)**2)-(spec?.taper(z,y)??0);
  };
  const width=!spec?width0:(z,y)=>{
    const e=z<0?spec.rear:spec.front,t=(Math.abs(z)-e.start)/(e.depth(y)-e.start),n=e.power(y);
    return width0(z,y)*(t<=0?1:Math.max(0,1-Math.min(1,t)**n)**(1/n));
  };
  return {width,width0,creases:creases.map(o=>o.y),lip:d.r+gap,fall,roll};
}

// 輪圈與胎寬採用預設等級。保留輪胎外緣與物理樞軸，寬胎向輪室內延伸。
export function wheelSizes(key,base){
  const widths=[...base.tireSize.matchAll(/(\d+)\/\d+\s*R/g)].map(m=>+m[1]);
  if(!widths.length)throw Error(key+' 缺少輪胎尺寸');
  return [base.rimF,base.rimR].map((inch,i)=>{
    const half=(widths[i]??widths[0])/2000;
    const center=base.wh[i][0]+(base.ww/2-half);
    return {rim:inch*.0127,half,center,liner:center-half-.02};
  });
}
