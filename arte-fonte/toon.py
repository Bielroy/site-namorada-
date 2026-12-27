"""Linha de produção: Blender (geometria+luz) -> cor chapada da paleta + sombra em degraus + contorno marrom."""
import bpy, math, os, numpy as np, cv2, OpenEXR
from mathutils import Vector, Matrix
INK=(107,84,64)
def hx(h):
    h=h.lstrip('#'); h=h if len(h)==6 else ''.join(c*2 for c in h)
    return tuple(int(h[i:i+2],16) for i in(0,2,4))
MATS=['']  # índice -> cor/nome
_m={}
def mat(c):
    if c in _m: return _m[c]
    m=bpy.data.materials.new(c); MATS.append(c) if c not in MATS else 0; m.pass_index=MATS.index(c)
    if m.node_tree is None: m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.8,.8,.8,1); b.inputs['Roughness'].default_value=.9; b.inputs['Specular IOR Level'].default_value=.1
    _m[c]=m; return m
_idx=[0]
def novo_idx(): _idx[0]+=1; return _idx[0]
def limpar():
    for o in list(bpy.data.objects):
        if o.type not in('CAMERA','LIGHT'): bpy.data.objects.remove(o,do_unlink=True)
    for col in(bpy.data.meshes,bpy.data.curves):
        for d in list(col):
            if d.users==0 and not d.get('fica'): col.remove(d)
    _idx[0]=0
def iniciar():
    bpy.ops.wm.read_factory_settings(use_empty=True); _m.clear()
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.max_bounces=3; s.cycles.diffuse_bounces=2
    s.cycles.use_denoising=True; s.cycles.denoiser='OPENIMAGEDENOISE'; s.render.film_transparent=True; s.render.use_persistent_data=False
    w=bpy.data.worlds.new('w'); s.world=w
    if w.node_tree is None: w.use_nodes=True
    w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
    l=bpy.data.lights.new('sol','SUN'); l.energy=2.6; l.angle=.12; o=bpy.data.objects.new('sol',l); s.collection.objects.link(o); o.rotation_euler=(Vector((0,0,0))-Vector((-4,-5,8))).to_track_quat('-Z','Y').to_euler()
    c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); s.collection.objects.link(co); s.camera=co; c.type='ORTHO'
    v=s.view_layers[0]; v.use_pass_z=True; v.use_pass_object_index=True; v.use_pass_material_index=True; v.use_pass_normal=True; v.use_pass_position=True
    im=s.render.image_settings; im.media_type='MULTI_LAYER_IMAGE'; im.file_format='OPEN_EXR_MULTILAYER'; im.color_depth='16'; im.exr_codec='ZIP'
    return s
def camera(box,px,elev=24,u=20,amostras=12,az=0):
    s=bpy.context.scene; x,y,w,h=box; s.render.resolution_x=int(w*px); s.render.resolution_y=int(h*px); s.cycles.samples=amostras
    c=s.camera; c.data.ortho_scale=max(w,h)/u; e=math.radians(elev); Z=Matrix.Rotation(math.radians(az),3,'Z'); up=Z@Vector((0,math.sin(e),math.cos(e))); d=Z@Vector((0,-math.cos(e),math.sin(e)))
    c.location=Z@Vector(((x+w/2)/u,0,0))+up*(-(y+h/2)/u)+d*40; c.rotation_euler=(math.pi/2-e,0,math.radians(az)); bpy.data.objects['sol'].rotation_euler=(Z@(Vector((0,0,0))-Vector((-4,-5,8)))).to_track_quat('-Z','Y').to_euler(); s['az']=az; c.data.clip_end=200
    s['px']=px; s['u']=u; s['elev']=elev; s['bx']=x; s['by']=y
def proj(p): # mundo -> unidades do jogo (âncora 0,0)
    s=bpy.context.scene; e=math.radians(s['elev']); p=Matrix.Rotation(-math.radians(s.get('az',0)),3,'Z')@Vector(p); return (p[0]*s['u'],-(p[1]*math.sin(e)+p[2]*math.cos(e))*s['u'])
_t='/tmp/_r%d.exr'%os.getpid()
def passes():
    s=bpy.context.scene; s.render.filepath=_t; bpy.ops.render.render(write_still=True)
    with OpenEXR.File(_t) as f:
        out={}
        for p in f.parts:
            for n,c in p.channels.items():
                a=c.pixels; k=n.lower()
                if 'position' in k:
                    if a.ndim==3: out['p']=a[...,:3]
                    else: out['p'+k[-1]]=a
                elif 'combined' in k: out['rgba']=a
                elif 'normal' in k:
                    if a.ndim==3: out['n']=a[...,2]
                    elif k.endswith('z'): out['n']=a
                elif 'depth' in k or k.endswith('.z') and 'normal' not in k: out['z']=a
                elif 'object' in k: out['o']=a
                elif 'material' in k: out['m']=a
    r=out['rgba']; al=np.clip(r[...,3],0,1); sh=r[...,:3].mean(-1)/np.maximum(al,.05)/.8
    f=lambda a:(a[...,0] if a.ndim==3 else a)
    pos=out['p'] if 'p' in out else np.dstack([out['px'],out['py'],out['pz']])
    return dict(pos=pos.astype('f4'),sh=sh.astype('f4'),al=al.astype('f4'),z=f(out['z']).astype('f4'),o=np.rint(f(out['o'])).astype('i4'),m=np.rint(f(out['m'])).astype('i4'),n=out['n'].astype('f4'),px=s['px'],u=s['u'])
def linhas(P,ext=.95,inter=.62,zlim=.16,fino=.34):
    """máscaras de contorno: silhueta/partes (índice) e dobras (profundidade)"""
    o,z,px=P['o'],P['z'].copy(),P['px']; fora=P['al']<.5; o=np.where(fora,0,o); z[fora]=1e3
    H,W=o.shape; sil=np.zeros((H,W),'u1'); den=np.zeros((H,W),'u1'); det=np.zeros((H,W),'u1')
    k=max(1,int(px*.22))
    for dy,dx in((0,k),(k,0),(k,k),(k,-k)):
        a=o[:H-dy, max(0,-dx):W-max(0,dx)]; b=o[dy:, max(0,dx):W-max(0,-dx) if dx<0 else W]
        za=z[:H-dy, max(0,-dx):W-max(0,dx)]; zb=z[dy:, max(0,dx):W-max(0,-dx) if dx<0 else W]
        s1=((a==0)!=(b==0)); s2=(a!=b)&~s1; s3=(a==b)&(a>0)&(np.abs(za-zb)>zlim)
        sf=s2&(((a>=1000)&(a//100==b//100))|((a>=1200)&(a<1600))|((b>=1200)&(b<1600))); s2=s2&~sf; t=det[:H-dy, max(0,-dx):W-max(0,dx)]; t|=sf.astype('u1'); t=sil[:H-dy, max(0,-dx):W-max(0,dx)]; t|=s1.astype('u1'); t=den[:H-dy, max(0,-dx):W-max(0,dx)]; t|=(s2|s3).astype('u1')
    def grosso(m,r):
        r=max(.6,r*px); d=cv2.distanceTransform(1-m,cv2.DIST_L2,5); g=np.clip(r-d+.5,0,1).astype('f4'); g=cv2.GaussianBlur(g,(0,0),px*.13); return np.clip((g-.5)*2.4+.5,0,1)
    return np.maximum(np.maximum(grosso(sil,ext),grosso(den,inter)*.92),grosso(det,fino)*.5)
def compor(P,pal=None,L=None,ink=INK,pesos=None,luz=1.0,semlinha=False):
    """devolve RGBA uint8 no tamanho dobrado"""
    lut=np.zeros((max(len(MATS),int(P['m'].max())+1),3),'f4')
    for i,c in enumerate(MATS):
        c=(pal or {}).get(c,c)
        if c and c.startswith('#'): lut[i]=hx(c)
        elif c=='jan': lut[i]=(255,240,189)
    cor=lut[P['m']]; s=cv2.GaussianBlur(P['sh'],(0,0),P['px']*.18)
    st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
    k1=st(.50,.62,s)[...,None]; k2=st(1.12,1.24,s)[...,None]; k0=st(.22,.36,s)[...,None]
    som=np.array([.80,.76,.80],'f4'); prof=np.array([.64,.58,.64],'f4')
    base=cor*(prof+(som-prof)*k0); base=base+(cor-base)*k1; base=base+(np.minimum(255,cor*1.06+10)-base)*k2*.8
    if L is None: L=linhas(P)
    if semlinha: L=L*0
    L=L[...,None]; al=P['al'][...,None]; rgb=base*(1-L)+np.array(ink,'f4')*L; a=np.maximum(al,L)
    return np.dstack([rgb,a*255]).clip(0,255).astype('u1')
def reduzir(im,f=2):
    a=im[...,3:].astype('f4')/255; p=np.dstack([im[...,:3]*a,a]).astype('f4'); h,w=im.shape[:2]; q=cv2.resize(p,(w//f,h//f),interpolation=cv2.INTER_AREA)
    al=q[...,3:]; return np.dstack([q[...,:3]/np.maximum(al,1e-4),al*255]).clip(0,255).astype('u1')
def sombra(im,px,box,elipses,cor=(70,55,35),op=.2):
    """sombra no chão por baixo do desenho (unidades do jogo)"""
    H,W=im.shape[:2]; m=np.zeros((H,W),'f4')
    for cx,cy,rx,ry in elipses: cv2.ellipse(m,(int((cx-box[0])*px),int((cy-box[1])*px)),(int(rx*px),int(ry*px)),0,0,360,1,-1,cv2.LINE_AA)
    m=cv2.GaussianBlur(m,(0,0),px*1.2)*op; a=im[...,3].astype('f4')/255; o=a+m*(1-a)
    rgb=(im[...,:3]*a[...,None]+np.array(cor,'f4')*(m*(1-a))[...,None])/np.maximum(o,1e-4)[...,None]
    return np.dstack([rgb,o*255]).clip(0,255).astype('u1')
def salvar(im,p,q=88): cv2.imwrite(p,cv2.cvtColor(im,cv2.COLOR_RGBA2BGRA),[cv2.IMWRITE_WEBP_QUALITY,q] if p.endswith('webp') else [])
# ---------- peças ----------
def fin(o,c,i,par=None,liso=True):
    if c: o.data.materials.clear(); o.data.materials.append(mat(c))
    if i is not None: o.pass_index=i
    if liso and o.type=='MESH': o.data.shade_smooth()
    if par is not None: o.parent=par
    return o
R=lambda r:[math.radians(a) for a in r]
def link(o): bpy.context.scene.collection.objects.link(o); return o
def grp(loc=(0,0,0),rot=(0,0,0),s=1,par=None):
    e=link(bpy.data.objects.new('g',None)); e.location=loc; e.rotation_euler=R(rot); e.scale=(s,)*3 if isinstance(s,(int,float)) else s; e.parent=par; return e
def _base(nome,f):
    m=bpy.data.meshes.get(nome)
    if m is None:
        import bmesh; b=bmesh.new(); f(bmesh,b); m=bpy.data.meshes.new(nome); b.to_mesh(m); b.free(); m['fica']=1; m.use_fake_user=True
    return m
def ball(loc,s,c,i=None,par=None,rot=(0,0,0),seg=28):
    m=_base('esf%d'%seg,lambda bm,b:bm.ops.create_uvsphere(b,u_segments=seg,v_segments=seg*2//3,radius=1)).copy(); o=link(bpy.data.objects.new('b',m)); o.location=loc; o.rotation_euler=R(rot); o.scale=(s,)*3 if isinstance(s,(int,float)) else s; return fin(o,c,novo_idx() if i is None else i,par)
def _bev(o,w,seg=3):
    b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=.6; return o
def box(loc,s,c,i=None,par=None,rot=(0,0,0),b=.05):
    m=_base('cubo',lambda bm,b:bm.ops.create_cube(b,size=1)).copy(); m.transform(Matrix.Diagonal((*s,1))); o=link(bpy.data.objects.new('c',m)); o.location=loc; o.rotation_euler=R(rot)
    if b: _bev(o,min(b,min(s)*.45))
    return fin(o,c,novo_idx() if i is None else i,par)
def cone(loc,r,h,c,i=None,par=None,rot=(0,0,0),r2=None,b=.03,v=32):
    import bmesh; bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=v,radius1=r,radius2=r if r2 is None else r2,depth=h); m=bpy.data.meshes.new('k'); bm.to_mesh(m); bm.free(); o=link(bpy.data.objects.new('k',m)); o.location=loc; o.rotation_euler=R(rot)
    if b: _bev(o,min(b,h*.4,max(r,r2 or 0)*.4))
    return fin(o,c,novo_idx() if i is None else i,par)
def tube(pts,r,c,i=None,par=None,rs=None,fecha=False):
    k=bpy.data.curves.new('t','CURVE'); k.dimensions='3D'; k.bevel_depth=r; k.bevel_resolution=5; k.use_fill_caps=True; k.resolution_u=8
    s=k.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u=not fecha; s.use_cyclic_u=fecha; s.order_u=min(4,len(pts))
    for j,p in enumerate(pts): s.points[j].co=(*p,1); s.points[j].radius=rs[j] if rs else 1
    return fin(link(bpy.data.objects.new('t',k)),c,novo_idx() if i is None else i,par)
def prisma(pts,esp,c,i=None,par=None,loc=(0,0,0),rot=(0,0,0),b=.03):
    """contorno 2D (x,z) com espessura em y"""
    n=len(pts); v=[(x,-esp/2,z) for x,z in pts]+[(x,esp/2,z) for x,z in pts]; f=[list(range(n)),list(range(2*n-1,n-1,-1))]+[[j,j+n,(j+1)%n+n,(j+1)%n] for j in range(n)]
    m=bpy.data.meshes.new('p'); m.from_pydata(v,[],f); m.update(); import bmesh; bm=bmesh.new(); bm.from_mesh(m); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(m); bm.free()
    o=link(bpy.data.objects.new('p',m)); o.location=loc; o.rotation_euler=R(rot)
    if b: _bev(o,b)
    return fin(o,c,novo_idx() if i is None else i,par,liso=True)
def fundir(objs,voxel,c,i,par=None,suave=8):
    """junta peças num corpo só, com as emendas arredondadas"""
    for o in objs: o.select_set(False)
    dg=bpy.context.evaluated_depsgraph_get(); import bmesh; bm=bmesh.new()
    for o in objs:
        e=o.evaluated_get(dg); m=bpy.data.meshes.new_from_object(e); m.transform(o.matrix_world); bm.from_mesh(m); bpy.data.meshes.remove(m)
    m=bpy.data.meshes.new('f'); bm.to_mesh(m); bm.free(); f=link(bpy.data.objects.new('f',m))
    for o in objs: bpy.data.objects.remove(o,do_unlink=True)
    r=f.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=voxel; r.use_smooth_shade=True
    if suave: s=f.modifiers.new('s','SMOOTH'); s.factor=.5; s.iterations=suave
    return fin(f,c,i,par)

def neve(P,L,px,dbl,forca=1.0):
    """camada só com a neve acumulada em cima das coisas"""
    n=cv2.GaussianBlur(P['n'],(0,0),px*dbl*.55); al=P['al']; m=np.clip((n-.58)*7,0,1)*(al>.5)*(1-L*.9)
    z=P['z']; H,W=n.shape; yy=np.arange(H)[:,None]/(px*dbl); 
    if forca<1: m=m*forca
    chao=P.get('chao'); 
    if chao is not None: m=m*(1-chao)
    m=cv2.GaussianBlur(m.astype('f4'),(0,0),px*dbl*.25); sh=np.clip(P['sh'],.35,1.05)[...,None]
    c=np.array([206,220,238],'f4')+(np.array([252,253,255],'f4')-np.array([206,220,238],'f4'))*np.clip((sh-.45)/.4,0,1)
    return np.dstack([c,m*255]).clip(0,255).astype('u1')
