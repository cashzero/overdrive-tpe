// ───────── 程序材質：立面、店面、招牌 ─────────
const TX={};
const F_D='"WD XL Lubrifont TC","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif',F_B='"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
const mkC=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const rgb=(r,g,b)=>`rgb(${r|0},${g|0},${b|0})`;
function shade(c,k){const n=parseInt(c.slice(1),16);return rgb(clamp((n>>16)*k,0,255),clamp((n>>8&255)*k,0,255),clamp((n&255)*k,0,255))}
// 立面圖層由 tools/facade_bl.py（Cycles）烘焙；招牌由 tools/signs.py 排版
const FL=16;
async function buildTextures(prog){
  const bmp=async(k,o)=>createImageBitmap(new Blob([await asset('tex/'+k+'.webp')],{type:'image/webp'}),{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none',...o});
  const tx=(im,srgb,mip=1)=>{const x=new T.Texture(im);x.flipY=false;x.wrapS=x.wrapT=T.RepeatWrapping;x.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;if(mip)x.anisotropy=GL.aniso;else{x.generateMipmaps=false;x.minFilter=T.LinearFilter}x.needsUpdate=true;return x};
  const ld=async(k,srgb,o)=>tx(await bmp(k,o),srgb);
  const mk=(w,h,l)=>{const rt=new T.WebGLArrayRenderTarget(w,h,l,{type:T.UnsignedByteType,format:T.RGBAFormat,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping});rt.texture.anisotropy=GL.aniso;return rt};
  const put=(m,rt,l)=>{rt.texture.generateMipmaps=l===rt.depth-1; /* 陣列貼圖填完最後一層才產生 mipmap */FS.m.material=m;GL.r.setRenderTarget(rt,l);GL.r.render(FS.s,FS.c)};
  const U1=()=>({tX:{value:null},tY:{value:null},uR:{value:new T.Vector4(0,0,1,1)}}),HD='uniform sampler2D tX,tY;uniform vec4 uR;void main(){vec2 u=uR.xy+uv0*uR.zw;';
  const mA=fsm(HD+'o=vec4(texture(tX,u).rgb,texture(tY,u).r);}',U1()),mB=fsm(HD+'vec4 n=texture(tX,u);o=vec4(n.rg,texture(tY,u).g,n.b);}',U1()),mC=fsm(HD+'o=vec4(texture(tX,u).rgb,1.);}',U1());
  const S=Q.fac,A=mk(S,S,FL),B=mk(S,S,FL),C=mk(512,512,FL),D=mk(512,512,FL);const set=(m,x,y,r)=>{m.uniforms.tX.value=x;m.uniforms.tY.value=y;r?m.uniforms.uR.value.set(...r):m.uniforms.uR.value.set(0,0,1,1);return m};
  for(let i=0;i<FL;i+=2){const im=await Promise.all([i,i+1].map(k=>Promise.all(['a','n','m'].map(q=>bmp(q+k)))));for(let k=0;k<2;k++){const t=im[k].map(b=>tx(b,0,0));put(set(mA,t[0],t[2]),A,i+k);put(set(mB,t[1],t[2]),B,i+k);t.forEach(x=>{x.dispose();x.image.close?.()})}prog?.(i/FL*.6);await nextFrame()}
  {const t=(await Promise.all(['fa','fn','fm'].map(q=>bmp(q)))).map(b=>tx(b,0,0));for(let i=0;i<FL;i++){const r=[(i%4)/4,(3-(i>>2))/4,.25,.25];put(set(mA,t[0],t[2],r),C,i);put(set(mB,t[1],t[2],r),D,i)}t.forEach(x=>{x.dispose();x.image.close?.()});await nextFrame()}
  const E=mk(1024,656,20);{const t=tx(await bmp('shop'),0,0);for(let i=0;i<20;i++)put(set(mC,t,t,[(i%4)/4,(4-(i>>2))/5,.25,.2]),E,i);t.dispose();t.image.close?.()}
  TX.facA=A.texture;TX.facB=B.texture;TX.facC=C.texture;TX.facD=D.texture;TX.shop=E.texture;GL.r.setRenderTarget(null);prog?.(.75);
  // 招牌：順便取平均色供光場使用
  const avg=(im,w,h)=>{const c=mkC(w,h),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(im,0,0,w,h);const d=g.getImageData(0,0,w,h).data,o=[];for(let i=0;i<w*h;i++){const y=h-1-(i/w|0),k=(y*w+i%w)*4;o.push(new T.Color().setRGB(d[k]/255,d[k+1]/255,d[k+2]/255,T.SRGBColorSpace))}return o};
  await Promise.all([['signH','signh',4,16],['signV','signv',16,4],['post','poster',4,4]].map(async([k,f,w,h])=>{const im=await bmp(f,SET.q==='low'?{resizeWidth:2048,resizeHeight:f==='poster'?1280:f==='signh'?1792:2048}:{});TX[k]=tx(im,1);TX[k+'A']=avg(im,w,h)}));prog?.(.9);
  await Promise.all(['asphalt','grass','conc'].flatMap(k=>[ld(k+'_d',1).then(x=>TX[k+'D']=x),ld(k+'_n',0).then(x=>TX[k+'N']=x)]).concat([ld('leaf2',1).then(x=>TX.leaf=x),ld('bark',1).then(x=>TX.bark=x),ld('walk_d',1).then(x=>TX.walkD=x)]));
  // 道路：瀝青＋遮罩、標字距離場、鑄鐵蓋、鋪面、綠籬
  {const mG=fsm('uniform sampler2D tX;void main(){vec2 u=uv0*.5;o=vec4(texture(tX,u+vec2(0.,.5)).r,texture(tX,u+vec2(.5,.5)).r,texture(tX,u).r,1.);}',U1()),mN=fsm('uniform sampler2D tX,tY;void main(){o=vec4(texture(tX,uv0).rgb,texture(tY,uv0*.5+vec2(.5,0.)).r);}',U1());
   const fr=x=>{x.dispose();x.image.close?.()};const T0=async(...k)=>(await Promise.all(k.map(q=>bmp(q)))).map(b=>tx(b,0,0));
   {const[g,n]=await T0('rd_g','rd_n'),rt=mk(1024,1024,2);put(set(mN,n,g),rt,0);put(set(mG,g,g),rt,1);TX.rd=rt.texture;fr(g);fr(n)}
   {const[a,b,c]=await T0('rd_i','rd_j','rd_k'),x=mk(512,512,16),y=mk(512,512,16);for(let i=0;i<16;i++){const r=[(i%4)/4,(3-(i>>2))/4,.25,.25];put(set(mA,a,c,r),x,i);put(set(mC,b,b,r),y,i)}TX.irA=x.texture;TX.irB=y.texture;for(const t of[x.texture,y.texture])t.wrapS=t.wrapT=T.ClampToEdgeWrapping;[a,b,c].forEach(fr)}
   {const[a,b,c,d]=await T0('rd_w','rd_x','hg_a','hg_n');const q=(t,n)=>{const x=mk(n,n,4);for(let i=0;i<4;i++)put(set(mC,t,t,[(i%2)/2,(1-(i>>1))/2,.5,.5]),x,i);fr(t);return x.texture};TX.wkA=q(a,1024);TX.wkB=q(b,1024);TX.hgA=q(c,1024);TX.hgB=q(d,512)}
   {const[a,b]=await T0('mt_a','mt_n');const q=t=>{const x=mk(1024,1024,4);for(let i=0;i<4;i++)put(set(mC,t,t,[(i%2)/2,(1-(i>>1))/2,.5,.5]),x,i);fr(t);return x.texture};TX.mtA=q(a);TX.mtB=q(b)}TX.rdm=await ld('rd_m',0);TX.pl=await ld('pl',1);TX.pl.wrapS=TX.pl.wrapT=T.ClampToEdgeWrapping;GL.r.setRenderTarget(null)}
  prog?.(1)}
