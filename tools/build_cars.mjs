// 將 CC 授權車模轉成遊戲格式：拆輪、分類材質、移除標誌、LOD、meshopt 壓縮
import {createRequire} from 'module';import {pathToFileURL} from 'url';import fs from 'fs';
const S=process.argv[2],req=createRequire(S+'/npm/x.js');const imp=async m=>import(pathToFileURL(req.resolve(m)));
const {NodeIO,Document}=await imp('@gltf-transform/core');const {ALL_EXTENSIONS}=await imp('@gltf-transform/extensions');
const {weld,simplifyPrimitive,meshopt,quantize,dedup,prune,textureCompress}=await imp('@gltf-transform/functions');
const {MeshoptSimplifier,MeshoptEncoder}=await imp('meshoptimizer');const sharp=(await imp('sharp')).default;
await MeshoptSimplifier.ready;await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder});
// 本工具只保留既有機車的轉檔。汽車和商用車請用 build_fleet.mjs。
const V={
 scooter:{topo:[9000,1500],f:'glb/c1cd90e4.glb',len:1.78,tri:15e3,fwd:'+z',drop:/\.008|\.010|\.011|\.009|\.007/,m:[[/\.001$/,0],[/^Material$/,6],[/\.012/,2],[/\.002|mirror|\.004/,2],[/\.006/,5],[/\.005/,8],[/\.003/,2],[/./,3]],comp:1,lod:[.06]},
};
const only=process.argv[4]?.split(',');
function read(doc,c){const P=[];for(const n of doc.getRoot().listNodes()){const m=n.getMesh();if(!m)continue;const M=n.getWorldMatrix();
  const det=M[0]*(M[5]*M[10]-M[6]*M[9])-M[4]*(M[1]*M[10]-M[2]*M[9])+M[8]*(M[1]*M[6]-M[2]*M[5]);
  for(const p of m.listPrimitives()){const mt=p.getMaterial(),name=mt?.getName()||'';if(c.drop?.test(name)||c.dropN?.test(n.getName()))continue;if(p.getMode()!==4)continue;const a=p.getAttribute('POSITION'),b=p.getAttribute('NORMAL'),u=p.getAttribute('TEXCOORD_0'),N=a.getCount();const pos=new Float32Array(N*3),nor=new Float32Array(N*3),uv=new Float32Array(N*2),v=[];
   for(let i=0;i<N;i++){a.getElement(i,v);for(let k=0;k<3;k++)pos[i*3+k]=M[k]*v[0]+M[4+k]*v[1]+M[8+k]*v[2]+M[12+k];
    if(b){b.getElement(i,v);let x=[0,1,2].map(k=>M[k]*v[0]+M[4+k]*v[1]+M[8+k]*v[2]);const l=Math.hypot(...x)||1;for(let k=0;k<3;k++)nor[i*3+k]=x[k]/l}
    if(u){u.getElement(i,v);uv[i*2]=v[0];uv[i*2+1]=v[1]}}
   let ix=p.getIndices()?Uint32Array.from(p.getIndices().getArray()):Uint32Array.from({length:N},(_,i)=>i);if(det<0)for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}
   P.push({name,mt,pos,nor,uv,ix})}}return P}
const cls=(c,n)=>{for(const[r,k]of c.m)if(r.test(n))return k;return c.m.at(-1)[1]};
function orient(P,c,isH){const cen=k=>{let s=[0,0,0],n=0;for(const p of P)if(cls(c,p.name)===k)for(let i=0;i<p.pos.length;i+=3){s[0]+=p.pos[i];s[1]+=p.pos[i+1];s[2]+=p.pos[i+2];n++}return n?s.map(x=>x/n):null};
  let f=c.fwd;if(!f){const h=cen('head'),t=cen('tail');const d=[0,2].map(k=>(h?h[k]:0)-(t?t[k]:0));f=Math.abs(d[0])>Math.abs(d[1])?(d[0]>0?'+x':'-x'):(d[1]>0?'+z':'-z');console.log('  fwd',f)}
  const R={'+z':(x,z)=>[x,z],'-z':(x,z)=>[-x,-z],'+x':(x,z)=>[-z,x],'-x':(x,z)=>[z,-x]}[f];
  let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(const p of P){for(const A of[p.pos,p.nor])for(let i=0;i<A.length;i+=3){[A[i],A[i+2]]=R(A[i],A[i+2])}for(let i=0;i<p.pos.length;i++){mn[i%3]=Math.min(mn[i%3],p.pos[i]);mx[i%3]=Math.max(mx[i%3],p.pos[i])}}
  const s=c.len/(mx[2]-mn[2]),o=[(mn[0]+mx[0])/2,mn[1],(mn[2]+mx[2])/2];for(const p of P)for(let i=0;i<p.pos.length;i++)p.pos[i]=(p.pos[i]-o[i%3])*s;return mx.map((v,i)=>+((v-mn[i])*s).toFixed(2))}
// 連通元件
function comps(p){const N=p.pos.length/3,key=new Map(),id=new Uint32Array(N);for(let i=0;i<N;i++){const k=[0,1,2].map(j=>Math.round(p.pos[i*3+j]*2000)).join();if(!key.has(k))key.set(k,key.size);id[i]=key.get(k)}
  const par=Uint32Array.from({length:key.size},(_,i)=>i),fd=x=>{while(par[x]!==x)x=par[x]=par[par[x]];return x};for(let i=0;i<p.ix.length;i+=3){const a=fd(id[p.ix[i]]);par[fd(id[p.ix[i+1]])]=a;par[fd(id[p.ix[i+2]])]=a}
  const C=new Map();for(let i=0;i<p.ix.length;i+=3){const r=fd(id[p.ix[i]]);let c=C.get(r);if(!c)C.set(r,c={mn:[9,9,9],mx:[-9,-9,-9],t:[]});c.t.push(i);for(let k=0;k<3;k++)for(let j=0;j<3;j++){const v=p.pos[p.ix[i+k]*3+j];if(v<c.mn[j])c.mn[j]=v;if(v>c.mx[j])c.mx[j]=v}}return[...C.values()]}
function wheels(P,c){let W=[];const quad=(x,z,zm)=>(z>zm?0:2)+(x>0?0:1);
  if(c.w){const T=P.filter(p=>c.w.test(p.name));let z0=9,z1=-9;for(const p of T)for(let i=2;i<p.pos.length;i+=3){z0=Math.min(z0,p.pos[i]);z1=Math.max(z1,p.pos[i])}const zm=(z0+z1)/2;const B=[0,1,2,3].map(()=>({mn:[9,9,9],mx:[-9,-9,-9]}));
   for(const p of T)for(let i=0;i<p.ix.length;i++){const v=p.ix[i]*3,x=p.pos[v],y=p.pos[v+1],z=p.pos[v+2],b=B[quad(x,z,zm)];[x,y,z].forEach((q,j)=>{b.mn[j]=Math.min(b.mn[j],q);b.mx[j]=Math.max(b.mx[j],q)})}
   W=B.map(b=>({c:b.mn.map((v,j)=>(v+b.mx[j])/2),r:Math.max(b.mx[1]-b.mn[1],b.mx[2]-b.mn[2])/2,w:b.mx[0]-b.mn[0]}))}
  else{const L=[];for(const p of P)for(const k of comps(p)){const s=k.mx.map((v,j)=>v-k.mn[j]);if(s[1]>c.len*.1&&s[1]<c.len*.36&&Math.abs(s[1]/s[2]-1)<.12&&s[0]<s[1]*.75&&k.mn[1]<c.len*.03)L.push({c:k.mn.map((v,j)=>(v+k.mx[j])/2),r:Math.max(s[1],s[2])/2,w:s[0]})}
   for(const l of L.sort((a,b)=>b.r-a.r))if(!W.some(w=>Math.hypot(w.c[0]-l.c[0],w.c[2]-l.c[2])<l.r))W.push(l);W.sort((a,b)=>(b.c[2]-a.c[2])||0);if(W.length===4)W=[...W.slice(0,2).sort((a,b)=>b.c[0]-a.c[0]),...W.slice(2).sort((a,b)=>b.c[0]-a.c[0])]}
  return W}
function assign(P,c,W){ // 回傳 {part:-1..3, name, tris}
  const out=[];for(const p of P){const w=new Int8Array(p.ix.length/3).fill(-1);const inside=(i,k)=>{const q=W[k];for(let j=0;j<3;j++){const v=p.ix[i+j]*3;if(Math.hypot(p.pos[v+1]-q.c[1],p.pos[v+2]-q.c[2])>q.r*1.03||Math.abs(p.pos[v]-q.c[0])>q.w/2+.02)return false}return true};
   if(c.w&&c.w.test(p.name)){for(let i=0;i<p.ix.length;i+=3)for(let k=0;k<W.length;k++)if(inside(i,k)){w[i/3]=k;break}}
   else if(c.comp||c.wr?.test(p.name))for(const q of comps(p)){for(let k=0;k<W.length;k++){const g=W[k];if(q.mn[1]>g.c[1]-g.r*1.05&&q.mx[1]<g.c[1]+g.r*1.05&&q.mn[2]>g.c[2]-g.r*1.05&&q.mx[2]<g.c[2]+g.r*1.05&&Math.abs((q.mn[0]+q.mx[0])/2-g.c[0])<g.w*.8+.03){for(const t of q.t)w[t/3]=k;break}}}
   for(let k=-1;k<W.length;k++){const t=[];for(let i=0;i<w.length;i++)if(w[i]===k)t.push(p.ix[i*3],p.ix[i*3+1],p.ix[i*3+2]);if(t.length)out.push({part:k,name:p.name,mt:p.mt,p,ix:t})}}return out}
function geo(doc,buf,items,ext){ // 合併成一個 primitive
  const pos=[],nor=[],uv=[],ix=[];const ex={};for(const it of items){const m=new Map(),p=it.p;for(const i of it.ix){let j=m.get(i);if(j===undefined){j=pos.length/3;m.set(i,j);const o=it.off||[0,0,0];pos.push(p.pos[i*3]-o[0],p.pos[i*3+1]-o[1],p.pos[i*3+2]-o[2]);nor.push(p.nor[i*3],p.nor[i*3+1],p.nor[i*3+2]);const[a,b]=it.uvf?it.uvf(p.uv[i*2],p.uv[i*2+1]):[p.uv[i*2],p.uv[i*2+1]];uv.push(a,b);for(const k in it.at||{})(ex[k]??=[]).push(...it.at[k])}ix.push(j)}}
  const acc=(a,t)=>doc.createAccessor().setType(t).setArray(a).setBuffer(buf);const pr=doc.createPrimitive().setAttribute('POSITION',acc(new Float32Array(pos),'VEC3')).setAttribute('NORMAL',acc(new Float32Array(nor),'VEC3')).setIndices(acc(new Uint32Array(ix),'SCALAR'));
  if(ext?.uv!==false)pr.setAttribute('TEXCOORD_0',acc(new Float32Array(uv),'VEC2'));for(const k in ex)pr.setAttribute(k,acc(new Float32Array(ex[k]),{3:'VEC3',4:'VEC4',1:'SCALAR'}[items[0].at[k].length]));return pr}
const report=[];
async function finish(doc,id){await doc.transform(dedup({propertyTypes:['Accessor','Texture']}),prune({keepAttributes:true}),meshopt({encoder:MeshoptEncoder,level:'high',quantizePosition:14,quantizeNormal:10}));const b=await io.writeBinary(doc);fs.writeFileSync(process.argv[3]+'/'+id+'.glb',b);let t=0;for(const m of doc.getRoot().listMeshes())for(const p of m.listPrimitives())t+=p.getIndices().getCount()/3;console.log(id,'tris',t,'KB',b.length>>10)}
// 左右鏡射：以 +x 半邊重建（用來關上車門）
function mirror(P){for(const p of P){const n=p.pos.length/3,K=[],E=.004;const pos=new Float32Array(n*6),nor=new Float32Array(n*6),uv=new Float32Array(n*4);pos.set(p.pos);nor.set(p.nor);uv.set(p.uv);uv.set(p.uv,n*2);for(let i=0;i<n;i++){pos.set([-p.pos[i*3],p.pos[i*3+1],p.pos[i*3+2]],(n+i)*3);nor.set([-p.nor[i*3],p.nor[i*3+1],p.nor[i*3+2]],(n+i)*3)}
  for(let i=0;i<p.ix.length;i+=3){const[a,b,c]=[p.ix[i],p.ix[i+1],p.ix[i+2]];const x=[a,b,c].map(k=>p.pos[k*3]);const mn=Math.min(...x),mx=Math.max(...x);if(mx<=E&&mn<-E)continue;K.push(a,b,c);if(mn>=-E)K.push(n+a,n+c,n+b)}Object.assign(p,{pos,nor,uv,ix:Uint32Array.from(K)})}}
async function traffic(id,c){const src=await io.read(S+'/'+c.f);const P=read(src,c);let size=orient(P,c);if(c.mir){const cx=c.mir(P);for(const p of P)for(let i=0;i<p.pos.length;i+=3)p.pos[i]-=cx;mirror(P);size=orient(P,{...c,fwd:'+z'})}const W=wheels(P,c);const A=assign(P,c,W);const tot=A.reduce((s,a)=>s+a.ix.length/3,0);
  const T=[...new Set(A.map(a=>a.mt).filter(m=>m&&cls(c,m.getName())>=6&&cls(c,m.getName())<8&&m.getBaseColorTexture()))];const g=Math.ceil(Math.sqrt(T.length))||1,cell=T.length>4?384:T.length>1?512:1024;
  const doc=new Document(),buf=doc.createBuffer(),sc=doc.createScene();const m=doc.createMaterial('t');
  if(T.length){const L=[];for(let i=0;i<T.length;i++)L.push({input:await sharp(Buffer.from(T[i].getBaseColorTexture().getImage())).resize(cell,cell,{fit:'fill'}).removeAlpha().png().toBuffer(),left:(i%g)*cell,top:Math.floor(i/g)*cell});m.setBaseColorTexture(doc.createTexture().setImage(await sharp({create:{width:g*cell,height:Math.ceil(T.length/g)*cell,channels:3,background:'#888'}}).composite(L).webp({quality:80}).toBuffer()).setMimeType('image/webp'))}
  const rows=Math.ceil(T.length/g)||1;let out=0;
  const items=A.map(a=>{const k=cls(c,a.name),mt=a.mt,i=T.indexOf(mt),bc=mt?mt.getBaseColorFactor():[1,1,1,1];const f=x=>x-Math.floor(x);
   let col=k===0?[1,1,1]:k===9?[1,.62,.05]:bc.slice(0,3);const w=a.part<0?[0,0,0]:[W[a.part].c[1],W[a.part].c[2],W[a.part].c[2]>0?2:1];
   return{...a,uvf:i<0?()=>[0,0]:(u,v)=>{if(u<-.01||u>1.01||v<-.01||v>1.01)out++;return[(i%g+.004+.992*f(Math.min(u,.9999)))/g,(Math.floor(i/g)+.004+.992*f(Math.min(v,.9999)))/rows]},at:{_MAT:[...col,k===9?0.5:(k===0?0:k)],_WHL:w}}});
  // 位置拓樸簡化：忽略 UV/法線接縫，面數才降得下去；法線重算（含折角分離）
  const topo=(pr,target)=>{const P=pr.getAttribute('POSITION').getArray(),N=pr.getAttribute('NORMAL').getArray(),U=pr.getAttribute('TEXCOORD_0').getArray(),A=pr.getAttribute('_MAT').getArray(),H=pr.getAttribute('_WHL').getArray(),I=pr.getIndices().getArray();const mp=new Map(),rep=[],id=new Uint32Array(P.length/3);
    for(let i=0;i<id.length;i++){const k=[Math.round(P[i*3]*1200),Math.round(P[i*3+1]*1200),Math.round(P[i*3+2]*1200),H[i*3+2],Math.round(A[i*4+3]*2)].join();let j=mp.get(k);if(j===undefined){j=rep.length;mp.set(k,j);rep.push(i)}id[i]=j}
    let ix=new Uint32Array(I.length);let n=0;for(let i=0;i<I.length;i+=3){const a=id[I[i]],b=id[I[i+1]],c=id[I[i+2]];if(a!==b&&b!==c&&a!==c){ix[n++]=a;ix[n++]=b;ix[n++]=c}}ix=ix.slice(0,n);const pos=new Float32Array(rep.length*3);rep.forEach((r,i)=>pos.set(P.subarray(r*3,r*3+3),i*3));
    let [o,e]=MeshoptSimplifier.simplify(ix,pos,3,Math.min(target*3,ix.length),.09,[]);if(o.length>target*3*1.35){[o,e]=MeshoptSimplifier.simplifySloppy(o,pos,3,null,target*3,.2)}
    // 依面法線折角重建頂點
    const nP=[],nN=[],nU=[],nA=[],nH=[],nI=[],vm=new Map();const fn=[],adj=new Map();for(let i=0;i<o.length;i+=3){const[a,b,c]=[o[i],o[i+1],o[i+2]].map(k=>pos.subarray(k*3,k*3+3));const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];const f=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];fn.push(f);for(let k=0;k<3;k++){const q=o[i+k];let l=adj.get(q);if(!l)adj.set(q,l=[]);l.push(i/3)}}
    const un=f=>{const l=Math.hypot(...f)||1;return f.map(x=>x/l)};for(let i=0;i<o.length;i++){const f=un(fn[i/3|0]),q=o[i];let s=[0,0,0];for(const j of adj.get(q)){const g=un(fn[j]);if(g[0]*f[0]+g[1]*f[1]+g[2]*f[2]>.55){s[0]+=fn[j][0];s[1]+=fn[j][1];s[2]+=fn[j][2]}}s=un(s);const k=q+'|'+s.map(x=>Math.round(x*24)).join();let j=vm.get(k);if(j===undefined){j=nP.length/3;vm.set(k,j);const r=rep[q];nP.push(P[r*3],P[r*3+1],P[r*3+2]);nN.push(...s);nU.push(U[r*2],U[r*2+1]);nA.push(A[r*4],A[r*4+1],A[r*4+2],A[r*4+3]);nH.push(H[r*3],H[r*3+1],H[r*3+2])}nI.push(j)}
    const acc=(a,t)=>doc.createAccessor().setType(t).setArray(a).setBuffer(buf);pr.setAttribute('POSITION',acc(new Float32Array(nP),'VEC3')).setAttribute('NORMAL',acc(new Float32Array(nN),'VEC3')).setAttribute('TEXCOORD_0',acc(new Float32Array(nU),'VEC2')).setAttribute('_MAT',acc(new Float32Array(nA),'VEC4')).setAttribute('_WHL',acc(new Float32Array(nH),'VEC3')).setIndices(acc(new Uint32Array(nI),'SCALAR'))};
  const mk=async(name,ratio,err)=>{const pr=geo(doc,buf,items.map(x=>x));const tt=c.topo?.[+name[1]];if(tt){topo(pr,tt);const mesh=doc.createMesh().addPrimitive(pr);pr.setMaterial(m);sc.addChild(doc.createNode(name).setMesh(mesh));return}const mesh=doc.createMesh().addPrimitive(pr);pr.setMaterial(m);await doc.transform(weld());simplifyPrimitive(pr,{simplifier:MeshoptSimplifier,ratio,error:err});sc.addChild(doc.createNode(name).setMesh(mesh))};
  await mk('m0',Math.min(1,c.tri/tot),.004);for(const[i,l]of(c.lod||[.18]).entries())await mk('m'+(i+1),Math.min(1,c.tri/tot)*l,.05);
  await finish(doc,id);report.push([id,size,'uvOut'+out+' tex'+T.length,W.map(w=>w.c.map(v=>+v.toFixed(2)).join('/')+' r'+w.r.toFixed(2)).join(' | ')])}
for(const k in V)if(!only||only.includes(k))await traffic(k,V[k]);
for(const r of report)console.log(JSON.stringify(r));
