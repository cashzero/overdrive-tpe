# 行人模型：BLENDER_USER_RESOURCES=<mpfb 設定目錄> blender -b --python tools/people_bl.py -- <資料目錄> <輸出目錄> <角色編號>
#  MPFB（MakeHuman 社群外掛）建出穿衣人體 → 去除被衣物遮住的身體 → 兩級減面 → npz（位置、法線、UV、骨骼權重、材質分段）
import bpy,sys,os,json,importlib,numpy as np
D,OUT,CI=sys.argv[sys.argv.index('--')+1:][:3];CI=int(CI)
M='bl_ext.user_default.mpfb.services.'
HS=importlib.import_module(M+'humanservice').HumanService
def race(a=1.):return {"asian":a,"caucasian":1-a,"african":0.}
def mac(g,age,mu,we,h,cup=.45):return {"gender":g,"age":age,"muscle":mu,"weight":we,"proportions":.62,"height":h,"cupsize":cup,"firmness":.55,"race":race()}
C=json.load(open(os.path.join(OUT,'chars.json')))[CI]
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
body=HS.create_human(mask_helpers=True,detailed_helpers=True,extra_vertex_groups=True,feet_on_ground=True,scale=.1,macro_detail_dict=mac(*C['mac']))
rig=HS.add_builtin_rig(body,'game_engine')
parts=[('skin',body,C['skin'])]
for kind,path in C['parts']:
    typ={'hair':'Hair','eyes':'Eyes','brow':'Eyebrows'}.get(kind,'Clothes')
    o=HS.add_mhclo_asset(os.path.join(D,path),body,asset_type=typ,subdiv_levels=0,material_type='NONE' if False else 'MAKESKIN')
    parts.append((kind,o,path))
def mat_of(path):  # 由 mhclo/mhmat 找貼圖與底色
    f=os.path.join(D,path)
    if f.endswith('.mhclo'):
        m=[l.split(None,1)[1].strip() for l in open(f,errors='ignore') if l.lower().startswith('material ')];f=os.path.join(os.path.dirname(f),m[0]) if m else ''
    r={'tex':'','col':[1,1,1]}
    if f and os.path.exists(f):
        for l in open(f,errors='ignore'):
            q=l.split()
            if len(q)>1 and q[0]=='diffuseTexture':r['tex']=os.path.normpath(os.path.join(os.path.dirname(f),' '.join(q[1:])))
            if len(q)>3 and q[0]=='diffuseColor':r['col']=[float(v) for v in q[1:4]]
    return r
def grab(o,ratio):
    for m in o.modifiers:
        if m.type in('ARMATURE','SUBSURF'):m.show_viewport=m.show_render=False
    dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg)
    n=bpy.data.objects.new('t',me);bpy.context.collection.objects.link(n);n.matrix_world=o.matrix_world
    for g in o.vertex_groups:n.vertex_groups.new(name=g.name)
    t=sum(len(p.vertices)-2 for p in me.polygons)
    if ratio is not None and t>ratio:
        d=n.modifiers.new('d','DECIMATE');d.ratio=ratio/t;d.use_collapse_triangulate=True
        dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(n.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg)
    me.shade_smooth() if hasattr(me,'shade_smooth') else None
    me.calc_loop_triangles();W=np.array(n.matrix_world)
    V=np.array([v.co for v in me.vertices]);V=V@W[:3,:3].T+W[:3,3];CN=np.array([c.vector for c in me.corner_normals])@W[:3,:3].T
    UV=np.array([u.uv for u in me.uv_layers[0].data]) if me.uv_layers else np.zeros((len(me.loops),2))
    T=np.array([t.loops for t in me.loop_triangles]);LV=np.array([l.vertex_index for l in me.loops])
    nm=[g.name for g in o.vertex_groups];G=[[(nm[g.group],g.weight) for g in v.groups if g.group<len(nm)] for v in me.vertices]
    bpy.data.objects.remove(n);return V,CN,UV,T,LV,G
bones=[b.name for b in rig.data.bones if not any(b.name.startswith(p) for p in('index','middle','ring','pinky','thumb'))]
RW=np.array(rig.matrix_world);H={b:(RW[:3,:3]@np.array(rig.data.bones[b].head_local)+RW[:3,3]) for b in bones};PA={b:(rig.data.bones[b].parent.name if rig.data.bones[b].parent else '') for b in bones}
def bone(n):
    for p in('index','middle','ring','pinky','thumb'):
        if n.startswith(p):return 'hand_'+n[-1]
    return n
TG=C.get('tris',{});DEF={'skin':1900,'hair':1000,'eyes':80,'brow':40,'top':1300,'bottom':1000,'suit':2300,'shoes':640,'hat':300}
out={'bones':bones,'heads':[H[b].tolist() for b in bones],'par':[PA[b] for b in bones],'parts':[]};arr={}
for lod,k in((0,1.),(1,.20)):
    for i,(kind,o,path) in enumerate(parts):
        if lod and kind in('eyes','brow'):continue
        V,N,UV,T,LV,G=grab(o,max(16,int(TG.get(kind,DEF[kind])*k)))
        B=np.zeros((len(V),3),np.uint8);WT=np.zeros((len(V),3),np.float32)
        for j,g in enumerate(G):
            d={}
            for n,w in g:
                b=bone(n)
                if b in H and w>0:d[b]=d.get(b,0)+w
            q=sorted(d.items(),key=lambda e:-e[1])[:3];s=sum(w for _,w in q)
            if not s:q=[('head' if kind in('hair','eyes','brow','hat') else 'pelvis',1.)];s=1
            for a,(b,w) in enumerate(q):B[j,a]=bones.index(b);WT[j,a]=w/s
        key=f'{lod}_{i}';arr.update({key+'_v':V,key+'_n':N,key+'_uv':UV,key+'_t':T,key+'_lv':LV,key+'_b':B,key+'_w':WT});out['parts'].append({'lod':lod,'i':i,'kind':kind,**mat_of(path)});print('PART',C['id'],lod,kind,len(T),V.min(0).round(2).tolist(),V.max(0).round(2).tolist())
np.savez_compressed(os.path.join(OUT,C['id']+'.npz'),**arr);json.dump(out,open(os.path.join(OUT,C['id']+'.json'),'w'));print('OK',C['id'])
