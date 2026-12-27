# 掃描植物（Poly Haven CC0）→ 透明植栽卡：GPU=1 blender -b --python plants_ph.py -- <phv_dir> <out_dir> [ids]
import bpy,sys,os,math,numpy as np
from mathutils import Vector,Euler
A=sys.argv[sys.argv.index('--')+1:];SRC,OUT=A[:2];os.makedirs(OUT,exist_ok=True)
# 名稱、排列、寬 W、高寬比 AR、俯角、是否以亮度去背（貼圖黑底）
S={0:('fern_02',[('b',0,.12,1.05,0),('c',.26,.05,1.0,40),('a',-.30,.10,1.2,200),('d',.10,-.28,1.05,90),('b',-.18,-.12,.75,150),('c',-.02,.30,1.1,250)],1.42,.50,24,0),
 1:('anthurium_botany_01',[('01_a',-.18,.05,1.15,0),('01_b',.22,.10,1.2,70),('01_c',.02,-.18,1.0,200),('04_d',.30,-.20,1.0,20),('05_e',-.34,-.20,1.1,20)],1.40,.62,18,0),
 2:('shrub_02',[('a',0,0,1,0),('d',.35,.2,.8,120)],2.55,1,14,0),
 3:('shrub_03',None,.58,.78,14,0),4:('shrub_04',None,.70,.52,14,0),5:('nettle_plant',None,.30,.80,14,1),6:('periwinkle_plant',None,.60,.74,16,0),7:('wild_rooibos_bush',None,1.02,.55,12,1)}
IDS=[int(x) for x in A[2].split(',')] if len(A)>2 else list(S)
for ci in IDS:
    nm,lay,W,AR,ELV,KEY=S[ci];bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';cy=sc.cycles
    p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='CUDA';p.get_devices();ds=[d for d in p.devices if d.type=='CUDA']
    for i,d in enumerate(ds): d.use=(i==int(os.environ.get('GPU','0'))%max(1,len(ds)))
    for d in p.devices:
        if d.type=='CPU': d.use=False
    cy.device='GPU';cy.samples=96;cy.use_denoising=False;cy.max_bounces=5;cy.transparent_max_bounces=12;sc.view_settings.view_transform='Raw';sc.display_settings.display_device='sRGB'
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(1,1,1,1);b.inputs[1].default_value=.95
    bpy.ops.import_scene.gltf(filepath=f'{SRC}/{nm}/{nm}.gltf');src=[o for o in bpy.data.objects if o.type=='MESH'];R=np.random.default_rng(5+ci)
    for m in bpy.data.materials:  # 換成漫射＋透光，保留底色與透明
        if not m.use_nodes:continue
        nt=m.node_tree;pb=next((n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'),None);ou=next((n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'),None)
        if not pb:continue
        col=pb.inputs['Base Color'];al=pb.inputs['Alpha'];d=nt.nodes.new('ShaderNodeBsdfDiffuse');t=nt.nodes.new('ShaderNodeBsdfTranslucent');mx=nt.nodes.new('ShaderNodeMixShader');mx.inputs[0].default_value=.28;tr=nt.nodes.new('ShaderNodeBsdfTransparent');m2=nt.nodes.new('ShaderNodeMixShader')
        for q in(d,t):
            if col.is_linked:nt.links.new(col.links[0].from_socket,q.inputs[0])
            else:q.inputs[0].default_value=col.default_value
        nt.links.new(d.outputs[0],mx.inputs[1]);nt.links.new(t.outputs[0],mx.inputs[2]);nt.links.new(tr.outputs[0],m2.inputs[1]);nt.links.new(mx.outputs[0],m2.inputs[2])
        if al.is_linked:nt.links.new(al.links[0].from_socket,m2.inputs[0])
        else:m2.inputs[0].default_value=al.default_value
        if KEY and col.is_linked:
            bw=nt.nodes.new('ShaderNodeRGBToBW');gt=nt.nodes.new('ShaderNodeMath');gt.operation='GREATER_THAN';gt.inputs[1].default_value=.012;nt.links.new(col.links[0].from_socket,bw.inputs[0]);nt.links.new(bw.outputs[0],gt.inputs[0]);nt.links.new(gt.outputs[0],m2.inputs[0])
        nt.links.new(m2.outputs[0],ou.inputs[0])
    def cen(o):
        bb=[o.matrix_world@Vector(c) for c in o.bound_box];return Vector(((min(v.x for v in bb)+max(v.x for v in bb))/2,(min(v.y for v in bb)+max(v.y for v in bb))/2,0))
    pl=[]
    if lay:
        for k,x,y,s,a in lay:o=next(o for o in src if o.name.replace('_LOD0','').endswith(k));pl.append((o,x,y,s,a))
    else:
        n={3:30,4:12,5:34,6:22,7:6}[ci]
        for i in range(n):
            o=src[int(R.integers(len(src)))] if ci!=7 else src[i%len(src)];r=math.sqrt((i+.5)/n)*(.30 if ci==4 else .41)*W;a=i*2.39996;pl.append((o,r*math.cos(a),r*math.sin(a)*.55,(.8+R.random()*.4)*(1-.25*(r/W/.4)),R.random()*360))
    for o,x,y,s,a in pl:
        q=o.copy();c=cen(o);sc.collection.objects.link(q);from mathutils import Matrix
        q.parent=None;q.matrix_world=Matrix.Translation((x,y,0))@Matrix.Rotation(math.radians(a),4,'Z')@Matrix.Scale(s,4)@Matrix.Translation(-c)@o.matrix_world
    for o in src:o.hide_render=True
    cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=W;cam=bpy.data.objects.new('c',cd);sc.collection.objects.link(cam);sc.camera=cam;e=math.radians(ELV);h=W*AR*.47;cam.location=(0,-10*math.cos(e),h+10*math.sin(e)*1.0);cam.rotation_euler=Euler((math.pi/2-e,0,0));cam.location.z=h*1.0+10*math.sin(e)
    r=sc.render;r.resolution_x=1024;r.resolution_y=int(1024*AR);r.film_transparent=True;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';r.image_settings.color_depth='16';r.filepath=f'{OUT}/q{ci}.png';bpy.ops.render.render(write_still=True);print('#',ci,nm,len(pl))
