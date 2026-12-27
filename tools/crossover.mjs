import {exhaust,ruby,joint,jointOffset} from './rear.mjs';
// Tailgate pressings, rocker return, bumper and backlight for the SUVs.
// All dimensions are local metres. Camera faces the rear from negative Z.
const {abs,min,max,cos,sin,PI}=Math;
const sat=t=>min(1,max(0,t)),smooth=t=>sat(t)**2*(3-2*sat(t)),mix=(a,b,t)=>a+(b-a)*t;
const black=[.004,.006,.009,3],clad=[.026,.032,.038,3],red=[.382,.006,.009,3];
const chrome=2,tail=5,alloy=9,gun=10;
const sides=[-1,1];
// Lower and upper hatch widths, sill, plate centre and pressing widths,
// bumper height, corner rise, rear glass width, roof overhang, glass rake.
const liftgates={
  cayenne:   [.605,.717,.577,.444,.257,.346,.498,.058,.90,.247,.818],
  x1:        [.574,.663,.588,.939,.265,.376,.536,.054,.904,.204,.615],
  x3:        [.612,.693,.607,.965,.278,.397,.568,.058,.911,.226,.687],
  macan:     [.557,.689,.540,.414,.259,.319,.482,.072,.911,.214,.877],
  rav4xa30:  [.547,.582,.518,.37,.239,.298,.508,.021,.902,.176,.312],
  rav4xa40:  [.548,.656,.559,.72,.288,.417,.483,.058,.894,.239,.618],
  crv4:      [.612,.654,.493,.747,.246,.329,.43,.047,.887,.191,.685],
  crv5:      [.579,.682,.547,.728,.318,.423,.469,.078,.931,.241,.53],
  rav4:      [.571,.665,.563,.753,.297,.497,.484,.076,.935,.231,.454],
  crv:       [.607,.684,.521,.721,.311,.385,.413,.068,.91,.214,.392],
  cross:     [.536,.621,.627,.782,.262,.318,.531,.046,.86,.206,.551],
  yarisCross:[.486,.614,.568,.719,.283,.457,.448,.113,.926,.253,.494],
  hrv:       [.563,.611,.583,.724,.327,.462,.417,.014,.977,.267,.648],
  kicks:     [.457,.601,.573,.693,.268,.353,.476,.074,.924,.206,.544],
  glc:       [.613,.714,.518,.709,.267,.373,.389,.089,.896,.245,.557],
  nx:        [.531,.673,.51,.681,.252,.369,.423,.13,.841,.299,.616]
};

export function liftgate(id,d){
  const [lo,hi,sill,plateY,bottom,top,bumper,rise,glass,spoiler,rake]=liftgates[id];
  const {hx:X}=d,cap=d.profile[5],angular=['nx','rav4','yarisCross'].includes(id);
  const hatch=y=>mix(lo,hi,smooth((y-sill)/.282));
  const well=v=>mix(bottom,top,angular?v:smooth(v));
  const rim=x=>bumper+rise*(abs(x)/(X-.09))**(angular?5:2);
  const inset=(x,y)=>{
    const v=(y-plateY+.123)/.244;
    const lip=smooth((cap-y)/.097)*smooth((y-sill)/.124);
    const mask=smooth((hatch(y)-x)/.083);
    const recess=smooth(v*5)*smooth((1-v)*4)*smooth((well(sat(v))-x)/.084);
    const fold=smooth((y-sill+.021)/.065)*(1.-smooth((y-sill-.044)/.149));
    return lip*mask*(id==='glc'?.024:.012)+recess*.043+fold*.026*mask
      +.022*smooth((y-rim(x)+.047)/.07)*(1-smooth((y-rim(x)-.025)/.129));
  };
  return {lo,hi,sill,plateY,hatch,well,rim,inset,glass,spoiler,rake};
}

export function suvTail({id,d,lod,hi,far,patch,oval,body,face,width,floor,label},gate){
  const {hz:Z,hx:X,profile:[,,,,,J]}=d;
  const {plateY:ry,hatch,well,rim,sill}=gate;
  const rav=id==='rav4',nx=id==='nx',glc=id==='glc',crv=id==='crv',cross=id==='cross';
  const n=lod(44,28,14),rear=[0,0,-1];
  const band=(k,a,b,y0,y1,w,h,o)=>patch(k,lod(18,10,5),2,(u,v)=>
    face(-1,mix(a,b,u),mix(y0,y1,u)+mix(w,h,u)*(v-.5),o),rear);
  const base=floor(-Z);
  // Wrap the lower cladding around both corners and taper into the wheel openings.
  patch(clad,n,6,(u,v)=>{
    const x=2*u-1,y=mix(base,rim(x*(X-.09)),v);
    return face(-1,x*(width(-Z,y)+.008),y,.018);
  },rear);
  for(const s of sides){
    const start=d.wh[1][2]-d.r-.047;
    patch(clad,lod(14,9,5),3,(u,v)=>{
      const z=mix(-Z,start,u),y=mix(floor(z),mix(rim(X-.09),base+.091,smooth(u)),v);
      const p=body(s,z,y,.015);
      p[2]-=.021*(1-u);
      return p;
    },[s,0,-.25]);
  }
  const skid={rav4xa30:[.345,.421,.037],rav4xa40:[.379,.64,.084],
    crv4:[.441,.559,.043],crv5:[.497,.649,.097],rav4:[.409,.616,.125],crv:[.466,.592,.067],cross:[.431,.545,.091],
    yarisCross:[.359,.544,.134],hrv:[.534,.641,.033],kicks:[.297,.511,.111],glc:[.586,.706,.056],nx:[.378,.614,.073]}[id];
  const skidPoint=(u,v,o)=>{
    const a=u*2-1;
    const x=a*mix(skid[0],skid[1],v),y=base+.019+v*skid[2]+.049*abs(a)**(rav?6:3);
    return face(-1,x,y,o);
  };
  patch(nx||id==='hrv'?gun:alloy,n,4,(u,v)=>skidPoint(u,v,.029),rear);
  if(!far&&(rav||id==='kicks'||id==='yarisCross'))for(let i=-2;i<=2;i++){
    patch(gun,2,4,(u,v)=>skidPoint(.5+i*.125+.039*(u-.5),.185+.597*v,.035),rear);
  }
  if(glc||crv)for(const s of sides){
    const x=glc?.541:.469,y=base+.094;
    band(alloy,s*x,s*(x+.207),y,y+.031,.079,.091,.046);
    band(black,s*(x+.014),s*(x+.188),y,y+.031,.058,.068,.052);
    if(glc)band(chrome,s*(x+.022),s*(x+.18),y,y+.031,.009,.01,.057);
  }
  for(const s of sides){
    const vertical=nx||id==='yarisCross',x=X-(vertical?.201:.343),y=rim(x)-.051;
    const dx=vertical?.067:.186,dy=vertical?.115:.019;
    band(black,s*(x-.021),s*(x+dx+.02),y,y+dy,.058,.064,.032);
    band(hi?ruby:red,s*x,s*(x+dx),y,y+dy,.027,.041,.041);
    if(far)continue;
    // Follow the sheet metal, including both corners around the license recess.
    patch(hi?joint:black,hi?48:26,hi?4:1,(u,v)=>{
      const y=mix(sill,J-.015,u);
      return face(-1,s*(hatch(y)-.042*(1-u)**11+(hi?jointOffset(v):.008*v)),y,.008);
    },rear);
    if(hi)patch(joint,48,4,(u,v)=>face(-1,s*(gate.lo-.042)*u,sill+jointOffset(v),.008),rear);
    else band(black,0,s*(gate.lo-.035),sill,sill,.008,.008,.008);
    patch(clad,14,1,(u,v)=>face(-1,s*(well(u)+.007*v),ry-.117+.223*u,.014),rear);
    const lip=ry+.105;
    band(glc||rav||cross?chrome:gun,0,s*well(.946),lip+.009,lip,.025,.012,.023);
    if(rav){
      const [x,y,z]=face(-1,s*.637,.322);
      if(hi)exhaust(patch,x,y,z-.081,.079,.061);
      else{
        oval(chrome,x,y,z-.051,.079,.061,.054);
        oval(black,x,y,z-.084,.065,.048,.031);
      }
    }
    if(hi)for(const t of [.284,.661]){
      const [x,y,z]=face(-1,s*t,rim(t)-.096,.025);
      oval(gun,x,y,z,.014,.014,.006);
    }
  }
  if(id==='rav4xa30'){
    // Hard spare-wheel cover, rounded rim and an offset side-opening handle.
    const cover=(u,r,depth)=>[.038+r*cos(u*2*PI),.868+r*sin(u*2*PI),-Z-depth];
    const rows=[[.306,-.022],[.352,.017],[.355,.135],[.349,.177],[.326,.211],[.284,.227],[.143,.233],[0,.235]];
    for(let j=1;j<rows.length;j++){
      const [r0,z0]=rows[j-1],[r1,z1]=rows[j];
      patch(j===1?black:j===2?clad:0,n,1,(u,v)=>cover(u,mix(r0,r1,v),mix(z0,z1,v)),[-1,0,-1]);
    }
    if(!far){
      patch(gun,n,1,(u,v)=>cover(u,.356,.123+.014*v),[-1,0,0]);
      label(31,.038,.86,-Z-.239,.295,.058,-1);
      band(black,-.547,-.409,.764,.764,.067,.067,.029);
      band(chrome,-.544,-.41,.781,.781,.024,.024,.038);
    }
  }
  if(id==='crv5'||id==='rav4xa40')band(chrome,-.433,.433,J-.13,J-.13,.039,.039,.021);
  if(rav)band(alloy,-.273,.273,J-.115,J-.115,.05,.05,.025);
  if(id==='kicks')band(black,-.364,.364,J-.131,J-.131,.084,.084,.016);
  if(nx||id==='hrv'){
    const y=J-(nx?.088:.077);
    band(black,-.476,.476,y,y,.099,.099,.019);
    band(tail,-.465,.465,y+.011,y+.011,.022,.022,.029);
  }
  if(!far&&id!=='rav4xa30'){
    const [x,y,w,h]=nx?[0,J-.184,.476,.058]:[glc?.506:.475,sill+.067,.182,.027];
    patch((u,v)=>[u,v,31,16],10,2,(u,v)=>face(-1,x-(u-.5)*w,y+(v-.5)*h,.016),rear);
  }
}
