// ───────── 音效與電台 ─────────
const AUD={x:null,st:store.get('radio',0),
  wake(){
    if(this.x){if(this.x.state==='suspended')this.x.resume();return}
    const X=window.AudioContext||window.webkitAudioContext;
    if(X)this.init(new X({latencyHint:'interactive'}));
  },
  init(x){
    this.x=x;
    const c=x.createDynamicsCompressor();c.threshold.value=-12;c.ratio.value=5;c.attack.value=.004;c.release.value=.18;c.connect(x.destination);this.out=c;
    const G=(v,to)=>{const g=x.createGain();g.gain.value=v;g.connect(to);return g};
    this.G=G;this.sfx=G(SET.vol,c);this.mus=G(SET.mus*.55,c);this.dk=G(1,this.sfx);
    // 殘響
    const L=x.sampleRate*1.9|0,ir=x.createBuffer(2,L,x.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,3.2)}const cv=this.rv=x.createConvolver();cv.buffer=ir;const rg=G(.9,this.mus);cv.connect(rg);
    const nb=this.nb=x.createBuffer(1,x.sampleRate*3,x.sampleRate);{const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
    this.wind=[-.75,.75].map(side=>{
      const p=x.createStereoPanner();p.pan.value=side;p.connect(this.dk);
      return this.noise('lowpass',500,.3,p);
    });
    this.road=this.noise('lowpass',160,.5);this.grav=this.noise('bandpass',700,.6);
    this.rain=this.noise('highpass',2600,.2);this.spray=this.noise('highpass',1500,.4);
    this.skn=this.noise('bandpass',1150,5);this.skn2=this.noise('bandpass',2100,7);
    this.turbo=this.noise('bandpass',1800,6);
    {const o=x.createOscillator(),o2=x.createOscillator(),lf=x.createOscillator(),lg=G(38,o.frequency);o.type='sawtooth';o.frequency.value=930;o2.type='triangle';o2.frequency.value=1260;lf.frequency.value=23;lf.connect(lg);lg.connect(o2.frequency);const b=x.createBiquadFilter();b.type='bandpass';b.frequency.value=1300;b.Q.value=2.2;this.sq=G(0,this.dk);o.connect(b);o2.connect(b);b.connect(this.sq);o.start();o2.start();lf.start();this.sqo=o}
    this.hornWave=x.createPeriodicWave(new Float32Array(7),new Float32Array([0,1,.48,.6,.25,.19,.08]));
    if(this.car)this.setCar(this.car);
  },
  horn(pressed,bike){
    const x=this.x,t=x.currentTime;
    if(!pressed&&this.hg){
      this.hg.gain.setTargetAtTime(0,t,.019);
      for(const o of this.horns)o.stop(t+.12);
      this.hg=null;
    }else if(pressed&&!this.hg){
      this.hg=this.G(0,this.dk);
      this.hg.gain.setTargetAtTime(bike?.18:.14,t,.01);
      this.horns=(bike?[510]:[402,504]).map(f=>{
        const o=x.createOscillator();o.setPeriodicWave(this.hornWave);
        o.frequency.setValueAtTime(f*.95,t);o.frequency.setTargetAtTime(f,t,.014);
        o.connect(this.hg);o.start();return o;
      });
    }
  },
  vol(){if(!this.x)return;this.sfx.gain.setTargetAtTime(SET.vol,this.x.currentTime,.05);this.mus.gain.setTargetAtTime(SET.mus*.55,this.x.currentTime,.05)},
  duck(v){this.dv=v;if(this.x)this.dk.gain.setTargetAtTime(v?.12:1,this.x.currentTime,.08)},
  noise(type,f,q,to=this.dk){
    const x=this.x,s=x.createBufferSource(),b=x.createBiquadFilter(),g=this.G(0,to);
    s.buffer=this.nb;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;
    s.connect(b);b.connect(g);s.start(0,Math.random()*2);return {g,b,s};
  },
  // 依缸數排列四行程點火，三個共鳴峰分別塑造排氣低頻、管壁與進氣聲。
  ENG:{
    single:{n:1,r:[154,430,1220],j:.21,ns:.56,v:.86},
    i3t:{n:3,r:[93,264,766],j:.16,ns:.49,turbo:1,v:1},
    i4:{n:4,r:[102,306,865],j:.09,ns:.46,v:.91},
    i4t:{n:4,r:[95,290,820],j:.10,ns:.5,turbo:1,v:1},
    i6t:{n:6,r:[90,278,845],j:.07,ns:.36,turbo:1,v:1},
    v6t:{n:6,r:[83,237,708],j:.17,ns:.42,turbo:1,v:1},
    b6t:{n:6,r:[105,362,1080],j:.14,ns:.38,turbo:1,v:1},
    v8t:{n:8,r:[62,185,560],j:.28,ns:.4,turbo:1,v:1.05},
    diesel:{n:6,r:[68,146,490],j:.25,ns:.6,v:1.1}
  },
  // 每組聲浪、轉速只合成一次。整數個點火循環首尾相接，所有轉速共用汽缸強弱與相位。
  loopBuf(e,rpm){
    const bank=e.buffers??=new Map();
    if(bank.has(rpm))return bank.get(rpm);
    const sr=this.x.sampleRate,N=Math.round(.8*rpm/120),L=Math.round(N*120*sr/rpm);
    const b=this.x.createBuffer(1,L,sr),d=b.getChannelData(0),R=RNG(73*e.n),bri=clamp(rpm/7500);
    const pulse=new Float32Array(sr*.085),noise=new Float32Array(pulse.length);
    for(let i=0;i<pulse.length;i++){
      const t=i/sr,u=TAU*t,a=1-Math.exp(-t*2600);
      pulse[i]=a*(Math.sin(e.r[0]*u)*Math.exp(-t*48)+.62*Math.sin(e.r[1]*u+.4)*Math.exp(-t*85)
        +(.22+.42*bri)*Math.sin(e.r[2]*u+1)*Math.exp(-t*170));
      noise[i]=a*e.ns*(.55+bri)*Math.exp(-t*210);
    }
    const cylinders=Array.from({length:e.n},()=>[1+R.r(-e.j,e.j),R.r(-.15,.15)*e.j]);
    for(let c=0;c<N;c++)for(let k=0;k<e.n;k++){
      const [gain,offset]=cylinders[k],a=gain*R.r(.89,1.11);
      const start=Math.round((c+(k+offset+R.r(-.013,.013))/e.n)*L/N);
      for(let i=0;i<pulse.length;i++)d[(L+start+i)%L]+=a*(pulse[i]+noise[i]*(R()-.5));
    }
    let mean=0,sum=0;
    for(let i=0;i<L;i++)mean+=d[i]/L;
    for(let i=0;i<L;i++){d[i]=Math.tanh((d[i]-mean)*1.2);sum+=d[i]*d[i]}
    const gain=Math.min(1.6,.31/Math.sqrt(sum/L));
    for(let i=0;i<L;i++)d[i]*=gain;
    bank.set(rpm,b);return b;
  },
  setCar(def){
    this.car=def;
    const x=this.x;if(!x)return;
    const t=x.currentTime;
    if(this.eo){
      this.eo.gain.setTargetAtTime(0,t,.012);
      for(const s of this.sources)s.stop(t+.08);
    }
    this.horn(false);
    this.sources=[];this.bo=0;this.lt=0;this.ec=this.ENG[def.snd]||this.ENG.i4;
    this.eo=this.G(0,this.dk);
    if(def.ev){
      this.motor=[1,2.01,4.02].map(k=>{
        const o=x.createOscillator(),g=this.G(0,this.eo);
        o.connect(g);o.start();this.sources.push(o);return {o,g,k};
      });
      return;
    }
    const e=this.ec,f=this.ef=x.createBiquadFilter();
    f.type='lowpass';f.frequency.value=650;f.Q.value=.3;
    const pk=this.intake=x.createBiquadFilter();
    pk.type='peaking';pk.frequency.value=e.r[1];pk.Q.value=1.25;
    f.connect(pk);pk.connect(this.eo);
    this.es=[1200,3200,6000].map(r=>{
      const s=x.createBufferSource(),g=this.G(0,f);
      s.buffer=this.loopBuf(e,r);s.loop=true;s.playbackRate.value=def.rpm*.14/r;
      s.connect(g);this.sources.push(s);return {s,g,r};
    });
    const start=x.currentTime;
    for(const l of this.es)l.s.start(start);
  },
  engine(dt,c,on,S){
    const sp=c.spd,th=c.thr;
    if(c.d.ev){
      const f=52+sp*(c.d.bike?18:10.8),regen=c.brk*sstep(0,6,sp);
      const levels=[.48+.28*th,.22+.26*regen,.06+.12*th];
      this.motor.forEach(({o,g,k},i)=>{S(o.frequency,f*k,.035);S(g.gain,levels[i])});
      S(this.eo.gain,on*sstep(0,1.5,sp)*(.036+.092*th+.054*regen));
      S(this.turbo.g.gain,0);return;
    }
    const e=this.ec,t=this.x.currentTime,idle=sstep(1700,900,c.rpm);
    const r=c.rpm*(1+idle*(.009*Math.sin(t*12)+.006*Math.sin(t*21)));
    const rev=clamp(r/c.d.rpm),load=th*(1-.85*sstep(0,.055,c.shT));
    const low=sstep(3100,1450,r),hi=sstep(3500,6100,r),mid=1-low-hi;
    // 等功率淡化，避免跨過取樣轉速時音量下陷。
    const weights=[low,mid,hi];
    this.es.forEach(({s,g,r:base},i)=>{
      S(s.playbackRate,r/base,.019);S(g.gain,Math.sqrt(weights[i]),.025);
    });
    const hood=CAM.mode===2;
    S(this.ef.frequency,460+rev*1450+load*(hood?4200:3000),.034);
    S(this.intake.frequency,e.r[1]*(1+rev*.9));
    S(this.intake.gain,1+load*(hood?5:3.6));
    S(this.eo.gain,on*e.v*(.125+.18*load+.059*rev)*(CAM.mode===1?.84:1),.025);
    const shift=c.up>0&&th>.5,lift=this.lt>=.42&&th<.42;
    if(on&&e.turbo&&(shift||lift)&&this.bo>.32){this.psh(this.bo);this.bo*=.38}
    if(on&&c.d.pw>=190&&rev>.55&&(shift||lift))this.pop(shift?.46:.28);
    if(on&&c.up&&!c.d.trans?.includes('CVT'))this.tone(c.up>0?100:132,.085,.05+.05*th,'triangle',54);
    c.up=0;this.lt=on*th;
    this.bo=damp(this.bo,on*load*sstep(1550,4400,r),load>.5?2.8:5,dt);
    S(this.turbo.b.frequency,1250+this.bo*2600,.08);
    S(this.turbo.g.gain,on&&e.turbo?this.bo*this.bo*.11:0,.065);
  },
  // 車流沒有模擬變速箱，按車種與車速估轉速。對手直接讀取物理引擎。
  passVoice(def){
    const x=this.x,pan=x.createStereoPanner(),lp=x.createBiquadFilter();
    lp.type='lowpass';lp.connect(pan);pan.connect(this.dk);
    const gain=this.G(0,lp),motor=def.ev?x.createOscillator():x.createBufferSource();
    const base=def.heavy?1200:3200;
    if(!def.ev){motor.buffer=this.loopBuf(this.ENG[def.snd],base);motor.loop=true}
    motor.connect(gain);if(def.ev)motor.start();else motor.start(0,Math.random()*.4);
    const tire=this.noise('bandpass',700,.75,lp);
    return {pan,lp,gain,motor,tire,base};
  },
  traffic(c,on,S){
    const active=this.voices??=new Map(),near=[];
    const consider=(a,rival)=>{
      const p=rival?a.p:a,dx=p.x-c.p.x,dz=p.z-c.p.z,dy=p.y-c.p.y;
      const d2=dx*dx+dz*dz+dy*dy*5,range=rival?70:46;
      if(d2>=range*range||a.down)return;
      const dist=Math.sqrt(d2),priority=dist/(rival?1.5:1)*(active.has(a)?.83:1);
      near.push({a,rival,dx,dz,dist,range,priority});
    };
    if(on){
      for(const r of GAME.riv)consider(r.car,true);
      for(const a of TRF.a)consider(a,false);
    }
    // 保留仍在附近的音源，避免車陣中距離排序輕微變動就重啟聲音。
    near.sort((a,b)=>a.priority-b.priority);
    if(near.length>4)near.length=4;
    for(const [a,v] of active)if(!near.some(n=>n.a===a)){
      S(v.gain.gain,0,.02);S(v.tire.g.gain,0,.02);
      const end=this.x.currentTime+.12;
      v.motor.stop(end);v.tire.s.stop(end);active.delete(a);
    }
    for(const {a,rival,dx,dz,dist,range} of near){
      const def=rival?a.d:a.D;
      if(!active.has(a))active.set(a,this.passVoice(def));
      const v=active.get(a),vx=rival?a.v.x:a.vx||0,vz=rival?a.v.z:a.vz||0;
      const rx=vx-c.v.x,rz=vz-c.v.z,sp=Math.hypot(vx,vz),rel=Math.hypot(rx,rz);
      const closing=-(dx*rx+dz*rz)/Math.max(1,dist),doppler=343/(343-clamp(closing,-85,85));
      const m=GL.cam.matrixWorld.elements;
      S(v.pan.pan,clamp((dx*m[0]+dz*m[2])/Math.max(4,dist),-.95,.95),.028);
      const level=(1-dist/range)**2*(def.heavy?1.22:def.bike?.82:1);
      S(v.lp.frequency,480+3000*level,.04);
      if(def.ev){
        S(v.motor.frequency,(72+sp*13)*doppler,.04);
        S(v.gain.gain,level*.042*sstep(0,6,sp));
      }else{
        const rpm=rival?a.rpm:def.heavy?680+sp*41:def.bike?1550+sp*208:900+sp*91;
        S(v.motor.playbackRate,clamp(rpm/v.base,.22,2.6)*doppler,.035);
        S(v.gain.gain,level*(rival?.10+.085*a.thr:.049+.051*clamp(sp/18)),.04);
      }
      S(v.tire.b.frequency,(450+Math.min(1300,sp*21+rel*12))*doppler);
      S(v.tire.g.gain,level*(.12*clamp(sp/22)+.32*clamp(rel/47)),.028);
    }
  },
  step(dt,c,run){
    const x=this.x;if(!x)return;
    const t=x.currentTime,S=(p,v,k=.05)=>p.setTargetAtTime(v,t,k);
    const on=run&&GAME.state==='play'&&!GAME.rw?1:0,sp=c.spd,wet=U.uWet.value;
    if(this.eo)this.engine(dt,c,on,S);
    const air=on*clamp(sp/78)**1.6*(CAM.mode>=2?1.22:1);
    for(const w of this.wind){
      S(w.g.gain,air*.37,.10);S(w.b.frequency,260+sp*17,.1);
    }
    const rolling=on*(c.gr>0?1:0),dirt=clamp((GAME.gvl||0)/(c.d.bike?2:4));
    S(this.road.g.gain,rolling*clamp(sp/40)*.36*(1-.55*dirt),.08);
    S(this.road.b.frequency,125+sp*3.3,.08);
    S(this.grav.g.gain,rolling*dirt*clamp(sp/16)*.32);
    S(this.spray.g.gain,rolling*wet*clamp(sp/40)*.10,.1);
    S(this.rain.g.gain,on*U.uRain.value*(CAM.mode>=2?.14:.085),.2);
    const slip=Math.max(c.slipF||0,c.slipR||0),sk=on*(GAME.sk||0)*(1-wet*.6);
    const scrub=rolling*(1-dirt)*sstep(.65,1.55,slip)*sstep(3,12,sp);
    S(this.skn.g.gain,sk*.39+scrub*.09,.03);S(this.skn2.g.gain,sk*.17,.03);
    S(this.skn.b.frequency,620+sp*6+sk*380,.06);
    S(this.sq.gain,sk*sk*.039*clamp(sp/12),.04);
    S(this.sqo.frequency,780+sp*4+Math.min(6,slip)*40,.06);
    this.horn(on&&INP.horn,c.d.bike);
    this.traffic(c,on,S);RAD.step();
  },
  burst(f,q,d,v,type='bandpass',f2){const x=this.x;if(!x)return;const t=x.currentTime,s=x.createBufferSource();s.buffer=this.nb;const b=x.createBiquadFilter();b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);const g=x.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.002);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b);b.connect(g);g.connect(this.sfx);s.loop=true;s.start(t,Math.random()*2);s.stop(t+d+.05)},
  tone(f,d,v,type='sine',f2,dl=0){const x=this.x;if(!x)return;const t=x.currentTime+dl,o=x.createOscillator(),g=x.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(this.sfx);o.start(t);o.stop(t+d+.05)},
  pop(k){this.burst(260+Math.random()*200,1.2,.09,.35*k);this.tone(95,.08,.3*k,'triangle',55)},psh(boost){this.burst(3800,1.2,.18+boost*.15,.16*boost,'bandpass',1200)},
  hit(k,kind){
    k=clamp(k,.08,1);
    const vehicle=kind===3||kind===4,light=kind===2;
    this.burst(light?1900:vehicle?1050:590,.8,.11+.28*k,.08+.56*k,'bandpass',light?610:190);
    this.tone(light?185:115,.12+.15*k,(light?.16:.46)*k,'triangle',light?92:41);
    if(vehicle){
      // 板金凹陷後的短促共鳴，重撞再疊上碎裂聲。
      this.tone(318,.16,.105*k,'triangle',174,.022);
      this.tone(570,.12,.062*k,'sine',375,.047);
    }
    if(k>.38&&(vehicle||kind===1)){
      this.burst(3250,1.6,.32*k,.23*k);
      for(let i=0;i<3;i++)this.tone(1250+Math.random()*1900,.11,.021*k,'sine',null,i*.035+Math.random()*.04);
    }
  },
  joint(v,a){v*=CAM.mode>=2?1.2:1;this.burst(240,.9,.085,.42*v,'lowpass',70);this.tone(a?62:70,.075,.34*v,'sine',40);this.burst(1250,1.4,.022,.07*v)}, // 伸縮縫：a 0 前軸 1 後軸
  rumble(v,a,sp=15){v*=CAM.mode>=2?1.22:1;const k=clamp(sp/24);this.burst(220+k*140,1.1,.048,.34*v,'bandpass',95);this.tone((a?76:88)+k*26,.042,.26*v,'sine',48)}, // 減速帶：連續胎噪低頻敲擊
  thunder(){const x=this.x;if(!x)return;setTimeout(()=>{this.burst(180,.4,3.6,.75,'lowpass',45);setTimeout(()=>this.burst(120,.4,2.6,.5,'lowpass',40),420)},300+Math.random()*1200)},
  rew(){this.burst(700,3,1.0,.12,'bandpass',3200);this.tone(220,1.0,.05,'sawtooth',880)},
  ui(n){const T=(...a)=>this.tone(...a);switch(n){case'mv':T(1250,.035,.025,'square');break;case'ok':T(660,.07,.06,'triangle');T(990,.1,.06,'triangle',null,.05);break;case'bk':T(520,.08,.05,'triangle',330);break;case'cp':T(880,.09,.10,'triangle');T(1320,.18,.09,'triangle',null,.07);break;case'cd':T(440,.18,.16,'square');break;case'go':T(880,.5,.18,'square');break;case'near':T(1500,.10,.05,'sine',2300);break;case'cam':this.burst(5200,1,.05,.3);T(2400,.06,.08,'square');T(2400,.06,.08,'square',null,.11);break;case'lan':[523,659,784,1047,1319].forEach((f,i)=>T(f,.7,.07,'sine',null,i*.09));break;case'disc':[587,880].forEach((f,i)=>T(f,.35,.08,'triangle',null,i*.12));break;case'lv':case'win':[523,659,784,1047].forEach((f,i)=>{T(f,.5,.09,'triangle',null,i*.10);T(f*1.5,.5,.04,'sine',null,i*.10)});break;case'fin':[523,494,523].forEach((f,i)=>T(f,.35,.08,'triangle',null,i*.13));break}},
  start(){RAD.tune(this.st)},next(d){const n=RAD.S.length+1;this.st=((this.st+d)%n+n)%n;store.set('radio',this.st);RAD.tune(this.st)}};
// ───────── 電台：全部即時生成 ─────────
const mtof=m=>440*Math.pow(2,(m-69)/12);
const RAD={on:0,S:[
  {n:'台北電波 98.7',g:'City Pop',bpm:112,sw:.06,t:['末班捷運之後','西門町回聲','雨刷節奏','敦化北路的風','十七度的夜']},
  {n:'霓虹硬波 104.3',g:'Synthwave',bpm:128,sw:0,t:['高架以上','紅色計程車黃','信義四百米','零點隧道','高架橋下的月亮']},
  {n:'茶行電台 90.1',g:'Lo-fi',bpm:82,sw:.16,t:['坪林早霧','包種','九彎之後','大稻埕午睡','箭竹與硫磺']}],
  tune(i){this.i=i;const x=AUD.x;if(!x)return;this.bus?.gain.setTargetAtTime(0,x.currentTime,.08);const st=this.S[i];const r=$('#rad');if(!st){this.on=0;r.innerHTML='<b>收音機關閉</b>'}else{this.bus=AUD.G(1,AUD.mus);this.wet=AUD.G(i===2?.22:.28,AUD.rv);this.on=1;AUD.burst(2400,.6,.35,.05);this.song()}r.classList.add('on');clearTimeout(this.rt);this.rt=setTimeout(()=>r.classList.remove('on'),4200)},
  song(){const s=this.S[this.i];const sd=Math.random()*1e6|0;const R=this.R=RNG(sd);this.key=[0,2,3,5,7,9,10][R()*7|0];this.k=0;this.nt=AUD.x.currentTime+.15;this.name=s.t[(this.tr=((this.tr??(R()*5|0))+1))%s.t.length];$('#rad').innerHTML=`<b>${s.n}</b><span>${this.name}</span>`;
    const PR=[[[5,'M9'],[4,'m9'],[9,'m9'],[7,'s9'],[5,'M9'],[7,'s9'],[0,'M9'],[9,'m9']],[[2,'m9'],[7,'s9'],[0,'M9'],[9,'m9'],[2,'m9'],[7,'s9'],[4,'m9'],[9,'m9']],[[9,'m9'],[5,'M9'],[0,'M9'],[7,'s9'],[9,'m9'],[5,'M9'],[7,'s9'],[7,'s9']]];const P1=[[[9,'m'],[5,'M'],[0,'M'],[7,'M']],[[9,'m'],[9,'m'],[5,'M'],[7,'M']],[[9,'m'],[0,'M'],[7,'M'],[5,'M']]];this.pr=this.i===1?R.p(P1):R.p(PR);
    // 主題動機：以五聲音階隨機走
    const pen=[0,2,4,7,9];const mot=()=>{const m=[];let p=5+(R()*4|0);for(let i=0;i<16;i++){if(R()<(this.i===2?.34:.46)){p=clamp(p+R.i(-2,2),2,12);m.push([i,12*(p/5|0)+pen[p%5],R()<.25?3:1+(R()*2|0)])}}return m};this.mA=[mot(),mot()];this.mB=[mot(),mot()]},
  CH:{M9:[0,4,7,11,14],m9:[0,3,7,10,14],s9:[0,5,7,10,14],M:[0,4,7,12],m:[0,3,7,12]},
  step(){if(!this.on||!AUD.x||AUD.x.state!=='running')return;const s=this.S[this.i];const x=AUD.x,st=60/s.bpm/4;if(this.nt<x.currentTime-.5)this.nt=x.currentTime+.05;while(this.nt<x.currentTime+.22){const k=this.k;this.tick(k,this.nt+(k%2?s.sw*st*2:0),st);this.nt+=st;this.k++;if(this.k>=16*72){this.song();break}}},
  v(t,f,d,v,o={}){const x=AUD.x;const os=x.createOscillator(),g=x.createGain();os.type=o.w||'sawtooth';os.frequency.setValueAtTime(f,t);if(o.f2)os.frequency.exponentialRampToValueAtTime(o.f2,t+(o.fd||d));if(o.det)os.detune.value=o.det;const a=o.a??.005;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);if(o.sus){g.gain.setValueAtTime(v,t+d*.75);g.gain.linearRampToValueAtTime(.0001,t+d)}else g.gain.exponentialRampToValueAtTime(.0006,t+d);let n=os;if(o.lp){const b=x.createBiquadFilter();b.type='lowpass';b.Q.value=o.q||.8;b.frequency.setValueAtTime(o.lp,t);if(o.lp2)b.frequency.exponentialRampToValueAtTime(o.lp2,t+d);n.connect(b);n=b}n.connect(g);g.connect(this.bus);if(o.rv)g.connect(this.wet);os.start(t);os.stop(t+d+.03)},
  nz(t,d,v,f,type='highpass',q=.7,rv){const x=AUD.x,s=x.createBufferSource();s.buffer=AUD.nb;const b=x.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=x.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0006,t+d);s.connect(b);b.connect(g);g.connect(this.bus);if(rv)g.connect(this.wet);s.start(t,Math.random()*2,d+.05)},
  tick(k,t,st){const b=k/16|0,p=k%16,R=this.R,i=this.i;const sec=b<4?0:b<20?1:b<28?2:b<44?1:b<52?3:b<68?2:4;const ch=this.pr[(i===1?b/1|0:b)%this.pr.length],rt=48+this.key+ch[0],T=this.CH[ch[1]];const rr=rt>=57?rt-12:rt;
    const kick=(v=.85)=>{this.v(t,150,.22,v,{w:'sine',f2:44,fd:.09,a:.001});this.nz(t,.012,.12*v,3000)};const sn=(v=.4)=>{this.nz(t,.16,v,1700,'highpass',.6,1);this.v(t,210,.09,v*.6,{w:'triangle',f2:150})};const hh=(v,d=.03)=>this.nz(t,d,v,7800);
    if(i===0){if(sec){if(p===0||p===7||p===10&&b%2)kick(.75);if(p===4||p===12)sn(.34);hh(p%4===2?.13:.06,p%8===6?.12:.03)}if(sec!==0||b>1){const bl=[0,,,0,,0,12,,0,,7,,10,,12,7][p];if(bl!==undefined&&sec)this.v(t,mtof(rr-12+bl),st*1.7,.30,{w:'sawtooth',lp:900,lp2:190,q:3})}
      if([0,3,6,10,14].includes(p)&&(sec!==3||p<8))T.slice(1).forEach((n,j)=>{const f=mtof(rr+12+n);this.v(t+j*.004,f,st*(p===0?5:2.2),.045,{w:'triangle',rv:1});this.v(t+j*.004,f*2,st*1.1,.014,{w:'sine',rv:1})});if(p===0)T.forEach((n,j)=>{for(const d of[-7,7])this.v(t,mtof(rr+n+12),st*15.6,.012,{lp:1500,det:d,a:.3,sus:1,rv:1})})}
    else if(i===1){if(sec&&sec!==3){if(p%4===0)kick(.95);if(p===4||p===12)sn(.42);if(p%4===2)hh(.15,.07);else hh(.05)}else if(sec===3&&b%8>5&&p%2===0)sn(.12+.02*p);{const n=[0,0,12,0,0,12,0,0,7,0,12,0,0,10,12,0][p];this.v(t,mtof(rr-12+n),st*.95,sec===0?.16:.26,{lp:sec===0?420:1500,lp2:180,q:5});this.v(t,mtof(rr-24),st*.95,.14,{w:'square',lp:260})}if(sec>=1&&p%2===0){const a=T[(k/2|0)%T.length]+12*((k/8|0)%2);this.v(t,mtof(rr+12+a),st*1.8,.045,{w:'square',lp:2600,lp2:500,rv:1})}if(p===0&&sec!==1)T.forEach(n=>{for(const d of[-11,0,11])this.v(t,mtof(rr+n+12),st*15.8,.016,{lp:sec===2?2600:1200,det:d,a:.12,sus:1,rv:1})})}
    else{if(sec){if(p===0||p===9)kick(.62);if(p===4||p===12)this.nz(t,.13,.22,1300,'bandpass',.8,1);if(p%2===0&&R()<.85)hh(.05+R()*.03)}if(p===0||p===10&&R()<.4)T.forEach((n,j)=>{this.v(t+j*.012,mtof(rr+n+(j>2?0:12)),st*9,.050,{w:'triangle',lp:1100,rv:1,a:.012});this.v(t+j*.012,mtof(rr+n+12)*2.001,st*3,.008,{w:'sine',rv:1})});if(sec&&(p===0||p===6||p===11&&b%2))this.v(t,mtof(rr-12+(p===11?7:0)),st*4,.26,{w:'sine',a:.012});if(p===0)this.nz(t,st*16,.008,4200,'bandpass',.3)}
    // 旋律
    if(sec===2||sec===3&&i!==1||sec===1&&i===2&&b%4<2){const m=(sec===2?this.mB:this.mA)[b%2];for(const[q,n,l]of m)if(q===p){const f=mtof(60+this.key+n);if(i===2){this.v(t,f,1.1,.12,{w:'triangle',lp:3600,lp2:700,a:.002,rv:1});this.v(t,f*2,.4,.03,{w:'sine',a:.001,rv:1});if(l>2)this.v(t+st*.5,f*1.122,.5,.05,{w:'triangle',rv:1})}else if(i===0){this.v(t,f,st*l*1.9,.055,{w:'square',lp:2400,lp2:900,a:.015,rv:1});this.v(t,f,st*l*1.9,.045,{det:6,lp:2000,a:.02,rv:1})}else for(const d of[-8,8])this.v(t,f*2,st*l*1.8,.045,{det:d,lp:4200,lp2:1400,a:.01,rv:1})}}}};
