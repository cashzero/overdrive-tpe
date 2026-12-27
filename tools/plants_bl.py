# 綠籬貼圖與植栽葉卡：GPU=1 blender -b --python plants_bl.py -- <out_dir> <h|c> [ids]
#  h：綠籬可平鋪貼圖 1m×1m（0 金露花 1 樹蘭 2 仙丹花 3 杜鵑）  c：透明葉卡 0-3 同上枝條 4 蕨類 5 芒草 6 姑婆芋 7 草叢
import bpy,sys,os,math,numpy as np
A=sys.argv[sys.argv.index('--')+1:];OUT,MODE=A[:2];IDS=[int(x) for x in A[2].split(',')] if len(A)>2 else range(4 if MODE=='h' else 10);os.makedirs(OUT,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';cy=sc.cycles
p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='CUDA';p.get_devices();ds=[d for d in p.devices if d.type=='CUDA'];C=int(os.environ.get('GPU','0'))
for i,d in enumerate(ds): d.use=(i==C%max(1,len(ds)))
for d in p.devices:
    if d.type=='CPU': d.use=False
cy.device='GPU';cy.samples=48;cy.use_denoising=False;cy.max_bounces=5;cy.transparent_max_bounces=8;sc.view_settings.view_transform='Raw';sc.display_settings.display_device='sRGB'
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.92
R=np.random.default_rng(11)
def rot(yaw,pit,rol):
    cy_,sy=np.cos(yaw),np.sin(yaw);cp,sp=np.cos(pit),np.sin(pit);cr,sr=np.cos(rol),np.sin(rol);z=np.zeros_like(yaw);o=np.ones_like(yaw)
    Z=np.stack([np.stack([cy_,-sy,z],-1),np.stack([sy,cy_,z],-1),np.stack([z,z,o],-1)],-2);X=np.stack([np.stack([o,z,z],-1),np.stack([z,cp,-sp],-1),np.stack([z,sp,cp],-1)],-2);Y=np.stack([np.stack([cr,z,sr],-1),np.stack([z,o,z],-1),np.stack([-sr,z,cr],-1)],-2);return Z@X@Y
def leaves(P,yaw,pit,rol,L,W,col,nl=6,fold=.25,curl=.5,shape='o'):
    """每片葉 3×(nl+1) 頂點網格，沿 +Y 生長、葉脈下摺、尾端下彎"""
    n=len(P);t=np.linspace(0,1,nl+1);prof={'o':np.sin(np.pi*np.clip(t,0,1)**.8)**.75,'l':np.sin(np.pi*t**.6)**.9,'g':(1-t)**.45*np.minimum(1,t*8+.35),'h':np.where(t<.28,(t/.28)**.5*1.,(1-(t-.28)/.72)**.7)}[shape];V=np.zeros((nl+1,3,3))
    for i in range(nl+1):
        for j in(-1,0,1): V[i,j+1]=(j*prof[i]*.5,t[i],0)
    V=np.broadcast_to(V.reshape(1,-1,3),(n,(nl+1)*3,3)).copy();L=np.broadcast_to(L,(n,));W=np.broadcast_to(W,(n,));V[...,0]*=W[:,None];cu=np.broadcast_to(curl,(n,));y=V[...,1].copy();a=y*cu[:,None];V[...,1]=np.where(cu[:,None]>1e-3,np.sin(a)/np.maximum(cu[:,None],1e-3),y)*L[:,None];V[...,2]=-(1-np.cos(a))/np.maximum(cu[:,None],1e-3)*L[:,None]+np.abs(V[...,0])*fold
    M=rot(yaw,pit,rol);V=np.einsum('nij,nkj->nki',M,V)+P[:,None,:];k=(nl+1)*3;F=[]
    for i in range(nl):
        for j in(0,1): F.append((i*3+j,i*3+j+1,i*3+j+4,i*3+j+3))
    F=(np.array(F)[None]+np.arange(n)[:,None,None]*k).reshape(-1,4);c=np.repeat(np.asarray(col,np.float32)[:,None,:],k,1);c=c*(1+.22*(V[...,0:1]*0+np.tile(np.array([0,.0,0]*(nl+1)),(1,1)).reshape(1,-1,1)));return V.reshape(-1,3),F,c.reshape(-1,3)
MAT={}
def mat(rough=.45,trans=.25):
    k=(rough,trans)
    if k in MAT: return MAT[k]
    m=bpy.data.materials.new('l');m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF'];a=n.nodes.new('ShaderNodeVertexColor');a.layer_name='c';n.links.new(a.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough;b.inputs['Specular IOR Level'].default_value=.25
    t=n.nodes.new('ShaderNodeBsdfTranslucent');n.links.new(a.outputs[0],t.inputs[0]);x=n.nodes.new('ShaderNodeMixShader');x.inputs[0].default_value=trans;n.links.new(b.outputs[0],x.inputs[1]);n.links.new(t.outputs[0],x.inputs[2]);n.links.new(x.outputs[0],n.nodes['Material Output'].inputs[0]);MAT[k]=m;return m
def obj(parts,wrap=None,**k):
    if wrap:
        q=[]
        for V,F,c in parts:
            for dx in(-1,0,1):
                for dy in(-1,0,1): q.append((V+np.array([dx*wrap,dy*wrap,0]),F,c))
        parts=q
    o=0;VV,FF,CC=[],[],[]
    for V,F,c in parts: VV.append(V);FF.append(F+o);CC.append(c);o+=len(V)
    V=np.concatenate(VV);F=np.concatenate(FF);c=np.concatenate(CC);m=bpy.data.meshes.new('m');m.vertices.add(len(V));m.vertices.foreach_set('co',V.astype(np.float32).ravel());m.loops.add(F.size);m.loops.foreach_set('vertex_index',F.astype(np.int32).ravel());m.polygons.add(len(F));m.polygons.foreach_set('loop_start',np.arange(0,F.size,4,dtype=np.int32));m.polygons.foreach_set('loop_total',np.full(len(F),4,dtype=np.int32));m.update();m.polygons.foreach_set('use_smooth',np.ones(len(F),bool))
    a=m.color_attributes.new('c','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[c,np.ones(len(c))].astype(np.float32).ravel());m.materials.append(mat(**k));x=bpy.data.objects.new('o',m);sc.collection.objects.link(x);return x
def pal(cols,n,j=.18): P=np.array(cols);return P[R.integers(0,len(P),n)]*(1+j*(R.random((n,1))*2-1))*(1+.08*(R.random((n,3))*2-1))
G=[dict(c=[(.30,.42,.035),(.38,.48,.05),(.22,.36,.03),(.45,.50,.07)],L=.032,W=.017,n=9500),dict(c=[(.045,.13,.025),(.06,.17,.03),(.035,.10,.02),(.09,.21,.04)],L=.036,W=.018,n=8500),dict(c=[(.06,.16,.03),(.08,.20,.035),(.05,.13,.025)],L=.055,W=.026,n=4800,f=(.62,.045,.02),fn=95,fr=.034),dict(c=[(.075,.17,.035),(.10,.21,.04),(.06,.14,.03)],L=.040,W=.017,n=7000,f=(.72,.12,.34),fn=60,fr=.030)]
def flowers(C_,col,r,per,up=True):
    pr=[]
    n=len(C_);k=per;P=np.repeat(C_,k,0)+R.normal(0,1,(n*k,3))*np.array([r,r,r*.35]);ya=R.random(n*k)*math.tau;ti=R.normal(0,.35,n*k)
    for q in range(4):
        V=leaves(P,ya+q*math.tau/4,.15+ti*.3,ti,.011+R.random(n*k)*.004,.007,np.array(col)*(.75+.5*R.random((n*k,1))),3,.1,.8);pr.append(V)
    return pr
def hedge(i,n,sz,dep,wrap):
    g=G[i];z=-R.random(n)**1.4*dep;P=np.c_[R.random((n,2))*sz-sz/2,z+.02*np.sin(R.random(n)*9)];sh=(1+z/dep*.35)[:,None];pt=[leaves(P,R.random(n)*math.tau,R.normal(.35,.45,n),R.normal(0,.5,n),g['L']*(.7+.6*R.random(n)),g['W']*(.75+.5*R.random(n)),pal(g['c'],n)*sh,5,.22,.7)]
    if 'f' in g:
        m=max(1,int(g['fn']*sz*sz));C_=np.c_[R.random((m,2))*sz-sz/2,.012+R.random(m)*.012];pt+=flowers(C_,g['f'],g['fr']*.45,14 if i==2 else 5)
    return pt
def cam(sz,rx,ry,alpha,pers=None,z=3):
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=sz;o=bpy.data.objects.new('c',c);o.location=(0,0,z);sc.collection.objects.link(o);sc.camera=o;sc.render.resolution_x=rx;sc.render.resolution_y=ry;sc.render.film_transparent=alpha;return o
def clear():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    for m in list(bpy.data.meshes): bpy.data.meshes.remove(m)
vl=sc.view_layers[0];vl.use_pass_normal=True;vl.use_pass_z=True
sc.render.image_settings.file_format='OPEN_EXR_MULTILAYER' if False else 'PNG'
def shoot(f,alpha):
    s=sc.render.image_settings;s.media_type='IMAGE' if hasattr(s,'media_type') else None;s.file_format='PNG';s.color_mode='RGBA' if alpha else 'RGB';s.color_depth='16';sc.render.filepath=f'{OUT}/{f}.png';bpy.ops.render.render(write_still=True)
def nmat():
    m=bpy.data.materials.new('n');m.use_nodes=True;n=m.node_tree;n.nodes.clear();g=n.nodes.new('ShaderNodeNewGeometry');a=n.nodes.new('ShaderNodeVectorMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=(.5,.5,.5);a.inputs[2].default_value=(.5,.5,.5);e=n.nodes.new('ShaderNodeEmission');o=n.nodes.new('ShaderNodeOutputMaterial');n.links.new(g.outputs['Normal'],a.inputs[0]);n.links.new(a.outputs[0],e.inputs[0]);n.links.new(e.outputs[0],o.inputs[0]);return m
if MODE=='h':
    for i in IDS:
        clear();pt=hedge(i,G[i]['n'],1.,.16,1);obj(pt,wrap=1.);b=bpy.data.meshes.new('b');b.from_pydata([(-3,-3,-.17),(3,-3,-.17),(3,3,-.17),(-3,3,-.17)],[],[(0,1,2,3)]);d=bpy.data.materials.new('d');d.use_nodes=True;d.node_tree.nodes['Principled BSDF'].inputs[0].default_value=(.02,.025,.01,1);b.materials.append(d);x=bpy.data.objects.new('b',b);sc.collection.objects.link(x);cam(1.,1024,1024,False);cy.samples=64;shoot(f'h{i}_a',False)
        vl.material_override=nmat();cy.samples=16;shoot(f'h{i}_n',False);vl.material_override=None
else:
    for i in IDS:
        clear();pt=[]
        if i<4: # 枝條：由下往上長的一簇
            g=G[i]
            for k in range(26):
                a=R.normal(0,.55);r=R.random()**.6*.30+.06;n=int(16+R.random()*10);t=np.linspace(.15,1,n);x=np.sin(a)*r*t;y=-.24+np.cos(a*.9)*r*t*1.35;P=np.c_[x,y,R.normal(0,.03,n)+k*.004];sd=np.where(np.arange(n)%2,1,-1);yaw=-a+sd*(.9-.6*t)+R.normal(0,.25,n);pt.append(leaves(P,yaw,R.normal(0,.4,n),R.normal(0,.6,n),g['L']*(1.25-.35*t)*(.8+.4*R.random(n)),g['W']*1.15,pal(g['c'],n)*(.55+.5*t)[:,None],5,.2,.5))
            if 'f' in g: m=9 if i==2 else 7;C_=np.c_[R.normal(0,.13,m),R.random(m)*.24-.02,np.full(m,.12)];pt+=flowers(C_,g['f'],.017,22 if i==2 else 10)
            sz=.62
        elif i==4: # 蕨類
            for k in range(15):
                a=np.linspace(-1.35,1.35,15)[k]+R.normal(0,.08);Lf=.55+R.random()*.22;n=30;t=np.linspace(.06,1,n);bend=a*(1+.35*t);x=np.cumsum(np.sin(bend))*Lf/n;y=-.42+np.cumsum(np.cos(bend*1.05))*Lf/n
                for s in(-1,1): pt.append(leaves(np.c_[x,y,np.full(n,.02*k)+R.normal(0,.004,n)],-bend+s*1.15,R.normal(0,.2,n),R.normal(0,.25,n),.15*np.sin(np.pi*np.clip(t*.93+.05,0,1))**.7*Lf/.6,.021,pal([(.07,.20,.03),(.10,.26,.04),(.05,.15,.025)],n,.12)*(.6+.5*t)[:,None],6,.1,.6,'l'))
                pt.append(leaves(np.c_[x[:1],y[:1],[.02*k]],np.array([-a]),np.zeros(1),np.zeros(1),Lf*.98,.006,[(.10,.13,.03)],10,.1,abs(a)*.4,'g'))
            sz=1.05
        elif i==5: # 芒草＋花穗
            n=150;a=R.normal(0,.36,n);pt.append(leaves(np.c_[R.normal(0,.06,n),np.full(n,-.98),R.random(n)*.2],-a,np.full(n,0.),R.normal(0,.5,n),.9+R.random(n)*.75,.013,pal([(.16,.24,.05),(.21,.27,.07),(.30,.28,.11),(.12,.20,.04)],n),14,.2,.0,'g'));
            V,F,c=pt[0];yy=V[:,1]+.98;sx=np.sign(V[:,0]+1e-6);V[:,0]+=sx*np.clip(yy-.55,0,2)**2*.42;V[:,1]-=np.clip(yy-.75,0,2)**2*.40;pt[0]=(V,F,c)
            for k in range(11):
                a=R.normal(0,.20);H=1.45+R.random()*.38;x0=np.sin(a)*H*.8;pt.append(leaves(np.array([[0,-.98,.25]]),np.array([-a]),np.zeros(1),np.zeros(1),H,.006,[(.33,.29,.13)],10,.1,.05,'g'));m=210;t=R.random(m);dx=.10*np.sin(np.pi*t**.7)*R.normal(0,.55,m);px=np.sin(a)*(H*.74+t*.36)+dx+t*t*.07*np.sign(a+1e-3);py=-.98+np.cos(a)*(H*.74+t*.36);pt.append(leaves(np.c_[px,py,np.full(m,.27)+R.normal(0,.01,m)],-a-np.sign(dx)*(.35+.3*R.random(m)),R.normal(0,.3,m),R.normal(0,.5,m),.055,.0055,pal([(.62,.52,.36),(.72,.63,.47),(.52,.42,.28)],m),3,.1,.8,'g'))
            sz=2.0
        elif i==6: # 姑婆芋
            n=13;a=np.linspace(-1.25,1.25,n)+R.normal(0,.12,n);r=.30+.26*R.random(n);P=np.c_[np.sin(a)*r,-.55+np.cos(a)*r*1.35,R.random(n)*.3];pt.append(leaves(P,-a*1.25,-.15-.5*R.random(n),R.normal(0,.3,n),.40+.12*R.random(n),.30+.06*R.random(n),pal([(.06,.19,.03),(.085,.24,.04),(.12,.29,.055)],n),12,.12,.9,'h'))
            for k in range(n): pt.append(leaves(np.array([[0,-.60,0]]),np.array([-math.atan2(P[k,0],P[k,1]+.6)]),np.zeros(1),np.zeros(1),math.hypot(P[k,0],P[k,1]+.6)*1.06,.020,[(.13,.24,.06)],6,.1,.02,'g'))
            sz=1.35
        elif i in(8,9): # 行道樹枝葉：8 樟樹 9 榕樹（一張卡約 2m，葉長約 9cm）
            PA=[[(.10,.215,.035),(.14,.27,.045),(.075,.165,.030),(.19,.31,.06)],[(.055,.140,.028),(.075,.175,.032),(.042,.108,.022),(.11,.22,.045)]][i-8];tips=[]
            for k in range(9):
                a0=np.linspace(-1.05,1.05,9)[k]+R.normal(0,.10);Lb=(.92-.30*abs(a0))*(.82+.25*R.random());m=9;t=np.linspace(0,1,m);x=np.sin(a0*(.75+.35*t))*Lb*t;y=-.50+np.cos(a0*(.75+.35*t))*Lb*t;pt.append(leaves(np.array([[0,-.5,-.10]]),np.array([-a0*.9]),np.zeros(1),np.zeros(1),Lb*.93,.011,[(.085,.065,.045)],6,.05,.03,'g'))
                for j in range(2,m): tips.append((x[j],y[j],a0+R.normal(0,.15)));tips+=[(x[j]+R.normal(0,.02),y[j],a0+s_*(.55+.5*R.random())) for s_ in(-1,1) if R.random()<.8]
            for x0,y0,a1 in tips:
                Lt=.10+.10*R.random();n=int(7+R.random()*5);t=np.linspace(.1,1,n);x=x0+np.sin(a1)*Lt*t;y=y0+np.cos(a1)*Lt*t;sd=np.where(np.arange(n)%2,1,-1);sh=.62+.5*np.clip((y0+.5),0,1);pt.append(leaves(np.c_[x,y,R.normal(0,.06,n)],-a1+sd*(1.0-.5*t)+R.normal(0,.35,n),R.normal(-.1,.5,n),R.normal(0,.7,n),(.052 if i==8 else .047)*(.75+.5*R.random(n)),.024 if i==8 else .025,pal(PA,n,.2)*sh,5,.22,.6))
            sz=1.02
        else: # 草叢
            n=210;a=R.normal(0,.5,n);x=R.normal(0,.13,n);pt.append(leaves(np.c_[x,np.full(n,-.24),R.random(n)*.1],-a-x*1.5,np.zeros(n),R.normal(0,.6,n),.16+R.random(n)*.27,.0085,pal([(.11,.24,.035),(.16,.30,.05),(.08,.18,.03),(.26,.30,.09)],n),8,.2,.35,'g'));sz=.56
        obj(pt,trans=.35);cam(sz,512,512,True);cy.samples=96;shoot(f'c{i}',True)
print('PLANTS OK')
