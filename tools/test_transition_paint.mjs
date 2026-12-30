// 在工作副本或暫存檢視器使用實際繪圖緩衝區，驗證裁切結果與屬性插值。
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const src=path.resolve(process.argv[2]||'src');
const read=file=>fs.readFileSync(path.join(src,file+'.js'),'utf8');
const world=read('world'),road=read('road');
const start=world.indexOf('class IxBuf'),stop=world.indexOf('\n',world.indexOf('build(){const g=new T.BufferGeometry()',start));
const clip=road.indexOf('function clipLanePaint'),end=road.indexOf('\n}',clip);
assert.ok(start>=0 && stop>start && clip>=0 && end>clip);
const {GB,clipLanePaint}=vm.runInNewContext(world.slice(start,stop)+'\n'+road.slice(clip,end+2)+
  '\n;({GB,clipLanePaint})',{lerp:(a,b,t)=>a+(b-a)*t});
function check(masks,expected){
  const g=new GB({position:3,attr:1});
  for(const [x,z] of [[0,0],[10,0],[10,10],[0,10]])g.v({position:[x,0,z],attr:[x+z]});
  g.ix.push(0,1,2);
  g.quad(0,1,2,3);
  clipLanePaint(g,3,masks);
  assert.deepEqual(Array.from(g.ix.a.slice(0,3)),[0,1,2]);
  let area=0;
  for(let i=3;i<g.ix.length;i+=3){
    const [a,b,c]=Array.from(g.ix.a.slice(i,i+3),j=>{
      const [x,,z]=g.d.position.slice(j*3,j*3+3);
      assert.ok(Math.abs(g.d.attr[j]-x-z)<1e-4);
      return [x,z];
    });
    const s=((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2;
    assert.ok(s>=-1e-5);
    area+=s;
  }
  assert.ok(Math.abs(area-expected)<1e-4);
}
const half=[5,-1,11,-1,11,11,5,11];
check([],100);
check([half],50);
check([half,half],50);
check([half,[-1,5,11,5,11,11,-1,11]],25);
check([[0,0,10,0,0,10]],50);
check([[-1,-1,11,-1,11,11,-1,11]],0);
console.log('標線裁切 6 組通過');
