from toon import *
from herois import cabeca_heroi
from cabeca_nova import cabeca_todos
ULT={}
HR=(1.04,.86,.84)
_CAB=None
def hp(x,z,off=0):
    q=max(0,1-(x/HR[0])**2-(z/HR[2])**2); return (x,-(HR[1]*math.sqrt(q)+off),z)
def malha_cabeca():
    global _CAB
    if _CAB and _CAB in bpy.data.meshes: return bpy.data.meshes[_CAB]
    ps=[ball((0,0,0),HR,'cor',1)]
    for s in(-1,1):
        ps.append(cone((s*.63,.04,.74),.42,.78,'cor',1,rot=(0,s*20,0),r2=.05,b=0)); ps[-1].scale=(1,.55,1)
        for z,l in((-.18,.2),(-.36,.16)): ps.append(cone((s*(.96-.06*(z<-.3)),-.06,z),.15,l+.16,'cor',1,rot=(0,s*(100+(18 if z<-.3 else 0)),0),r2=.02,b=0))
    bpy.context.view_layer.update(); f=fundir(ps,.04,'cor',1); dg=bpy.context.evaluated_depsgraph_get(); m=bpy.data.meshes.new_from_object(f.evaluated_get(dg)); m.name='cabeca'; m['fica']=1; m.use_fake_user=True; _CAB=m.name; bpy.data.objects.remove(f,do_unlink=True); return m
def cabeca(g,o,olho='abre',boca='w',olhar=(0,0)):
    ULT['h']=g
    if o.get('heroi'): return cabeca_heroi(g,o,olho,boca,olhar)
    if o.get('novo',1): return cabeca_todos(g,o,olho,boca,olhar)
    I=2; f=link(bpy.data.objects.new('cab',malha_cabeca())); fin(f,None,I,g)
    for s in(-1,1):
        e=cone((s*.635,-.17,.76),.24,.46,'rosa',I,g,rot=(-5,s*20,0),r2=.03,b=0); e.scale=(1,.35,1)
        ex,ez=s*.42,-.1
        if olho=='abre':
            ball(hp(ex,ez,-.05),(.155,.09,.2),'olho',I,g,(0,0,s*20)); ball(hp(ex+olhar[0]*.05-.045,ez+.075,.045),(.058,.03,.066),'#ffffff',I,g); ball(hp(ex+.055,ez-.08,.035),(.028,.018,.03),'#ffffff',I,g)
        elif olho=='feliz': tube([hp(ex-.15,ez-.05,.01),hp(ex-.07,ez+.09,.02),hp(ex+.07,ez+.09,.02),hp(ex+.15,ez-.05,.01)],.032,'tinta',I,g)
        else: tube([hp(ex-.15,ez+.03,.01),hp(ex-.07,ez-.08,.02),hp(ex+.07,ez-.08,.02),hp(ex+.15,ez+.03,.01)],.032,'tinta',I,g)
        ball(hp(s*.67,-.32,-.035),(.14,.05,.085),'bochecha',I,g,(0,0,s*42))
        for k in(0,1): tube([hp(s*.74,-.17-.12*k,.012),hp(s*.86,-.15-.13*k,.012),hp(s*.94,-.13-.13*k,.012)],.013,'tinta',I,g)
    ball(hp(0,-.34,-.13),(.31,.2,.2),'claro',I,g); ball(hp(0,-.25,.07),(.06,.05,.042),'nariz',I,g)
    if boca=='o': ball((0,-.86,-.44),(.085,.05,.1),'#a8485a',I,g)
    else:
        for s in(-1,1): tube([(0,-.9,-.31),(s*.03,-.925,-.375),(s*.1,-.915,-.38),(s*.145,-.89,-.33)],.02,'tinta',I,g)
    if o.get('listras',1):
        for x,a,b in((0,.36,.78),(-.2,.42,.72),(.2,.42,.72)): tube([hp(x,a,-.0),hp(x*1.02,(a+b)/2,.012),hp(x*1.02,b*.97,0)],.055,'det',I,g,rs=[.35,1,.6])
        for s in(-1,1): 
            for z in(.12,): tube([hp(s*1.0,z,.02),hp(s*.9,z-.02,.02),hp(s*.78,z,-.01)],.045,'det',I,g,rs=[.7,1,.2])
    acess(g,o)
def acess(g,o):
    a=o.get('ac',())
    if 'oculos' in a:
        for s in(-1,1):
            c=hp(s*.42,-.1,.11); tube([(c[0]+math.cos(t*.7854)*.27,c[1]+s*math.cos(t*.7854)*.06,c[2]+math.sin(t*.7854)*.27) for t in range(8)],.034,'armacao',2,g,fecha=True)
        c=hp(.42,-.1,.11); tube([(-.17,c[1]-.05,c[2]+.03),(0,c[1]-.08,c[2]+.07),(.17,c[1]-.05,c[2]+.03)],.03,'armacao',2,g)
    if 'quadrado' in a:
        for s in(-1,1):
            c=hp(s*.42,-.1,.055); q=[(-.29,.2),(0,.23),(.29,.2),(.3,0),(.27,-.21),(0,-.23),(-.27,-.21),(-.3,0)]; tube([(c[0]+x,c[1]+s*x*.25,c[2]+z) for x,z in q],.038,'tinta',2,g,fecha=True)
        c=hp(.42,-.1,.055); tube([(-.15,c[1]-.09,c[2]+.04),(0,c[1]-.12,c[2]+.07),(.15,c[1]-.09,c[2]+.04)],.034,'tinta',2,g)
    if 'palha' in a or 'pescador' in a:
        p='palha' in a; c1,c2=('#e8c27a','#e3798a') if p else ('#6f9a58','#5f824b'); h=grp((0,.05,.66),(-6,0,0),1,g)
        cone((0,0,0),1.12 if p else 1.0,.09,c1,41,h,r2=(1.0 if p else .72),b=.03); ball((0,0,.06),(.66,.62,.5),c1,41,h); cone((0,0,.14),.675,.13,c2,42,h,r2=.655,b=.02)
    if 'gorro' in a:
        h=grp((0,.06,.42),(-8,0,0),1,g); ball((0,0,.08),(.95,.82,.72),'gorro',41,h); tube([(math.cos(t*.5236)*.93,math.sin(t*.5236)*.81,.06) for t in range(12)],.15,'gorro2',42,h,fecha=True); ball((0,0,.86),.2,'gorro2',43,h)
    if 'boina' in a:
        h=grp((.08,.02,.72),(-10,14,0),1,g); ball((.08,0,.06),(.86,.76,.24),'#8c2f3c',41,h); ball((.08,0,.3),.07,'#8c2f3c',41,h)
    if 'noel' in a:
        h=grp((0,.05,.62),(-8,0,0),1,g); tube([(math.cos(t*.5236)*.66,math.sin(t*.5236)*.58,0) for t in range(12)],.15,'#fffaf3',42,h,fecha=True); tube([(0,0,.02),(0,0,.45),(.22,0,.86),(.66,-.05,.84)],.6,'#d9485a',41,h,rs=[1,.72,.42,.14]); ball((.74,-.06,.76),.18,'#fffaf3',43,h)
    if 'coroa' in a:
        h=grp((0,-.02,.8),(-6,0,0),1,g); cone((0,0,.06),.44,.24,'#f2c14e',41,h,r2=.5); ball((0,-.47,.08),.09,'#e3798a',41,h)
        for t in range(6): a_=t*1.0472+.52; cone((math.cos(a_)*.42,math.sin(a_)*.42,.3),.22,.46,'#f2c14e',41,h,r2=.05,b=0,v=12)
    if 'capacete' in a:
        h=grp((0,.02,.5),(-6,0,0),1,g); ball((0,0,.02),(.86,.78,.56),'#f2c14e',41,h); cone((0,-.12,.05),1.0,.08,'#f2c14e',41,h,r2=.9); tube([(0,-.8,.12),(0,-.45,.52),(0,.1,.62),(0,.6,.4)],.08,'#e9b24f',41,h)
    if 'antenas' in a:
        for s in(-1,1): tube([(s*.24,-.05,.7),(s*.3,-.1,1.15),(s*.5,-.14,1.52)],.1,'cor',44,g); ball((s*.53,-.14,1.62),.225,'ponta',44,g)
    if 'cabelo_g' in a: # cachos bagunçados
        for x,y,z,r in((-.54,-.48,.54,.21),(-.36,-.6,.62,.27),(-.05,-.64,.7,.28),(.28,-.6,.64,.27),(.52,-.48,.54,.21),(-.42,-.2,.8,.27),(-.12,-.2,.92,.34),(.28,-.18,.88,.32),(.46,-.2,.8,.25),(-.2,.25,.86,.34),(.3,.25,.82,.32),(-.3,-.35,.86,.3),(.1,-.4,.84,.3)): ball((x,y,z),r,'cabelo',45,g)
        for p in([(-.1,-.7,.8),(-.24,-.86,.62),(-.12,-.95,.46)],[(.3,-.65,.75),(.4,-.82,.6),(.3,-.88,.44)],[(.05,-.3,1.1),(.2,-.36,1.32),(.36,-.36,1.26)]): tube(p,.09,'cabelo',45,g,rs=[1,.9,.3])
        for s in(-1,1): tube([(0,-.93,-.285),(s*.12,-.92,-.265),(s*.24,-.87,-.32)],.05,'cabelo',2,g,rs=[1,1,.3])
        ball((0,-.72,-.5),(.1,.1,.11),'cabelo',2,g)
    if 'cabelo_n' in a: # liso comprido com franja
        ball((0,.12,.14),(1.1,.86,.82),'cabelo',45,g)
        for s in(-1,1): tube([(s*.86,-.2,.35),(s*1.08,-.2,-.2),(s*1.02,-.16,-.8),(s*.92,-.14,-1.35)],.3,'cabelo',45,g,rs=[.9,1,.95,.35]); tube([(s*.5,.55,.3),(s*.62,.7,-.5),(s*.55,.6,-1.3)],.42,'cabelo',45,g,rs=[1,1,.5])
        for x in(-.6,-.42,-.24,-.06,.12,.3,.48,.62): tube([(x*.8,-.5,.72),hp(x,.5,.06),hp(x*1.02,.2,.05)],.115,'cabelo',45,g,rs=[1,1,.45])
    if 'laco' in a: 
        for s in(-1,1): ball((.62+s*.14,-.35,.72),(.16,.08,.12),'#e3798a',46,g,(0,s*25,0))
        ball((.62,-.4,.72),.07,'#c25a6c',46,g)
def perna(a,b,c,r): return [tube([a,b,c],r,'cor',1),ball(a,r,'cor',1),ball(c,r*1.05,'cor',1)]
def corpo(pecas,g): 
    bpy.context.view_layer.update(); f=fundir(pecas,.05,'cor',1,suave=6); f.parent=g; return f
def pata(p,g,r=.2): ball(p,(r,r*1.18,r*.9),'pata',1,g)
def rabo(pts,g,o): 
    ULT['rabo']=[tuple(p) for p in pts]
    if o.get('tipo')=='coelho':
        a,b=Vector(pts[0]),Vector(pts[1]); p=a+(b-a)*.35; ball(tuple(p),(.27,.25,.25),'rabo',3,g); return
    k=1.65 if o.get('tipo')=='peludo' else .72 if o.get('tipo')=='pelado' else 1
    t=tube(pts,.17,'rabo',3,g,rs=[k*q for q in ([1,1,1,.95,.8] if k<1.2 else [.75,1,1.1,1.05,.75])][:len(pts)]); ball(pts[-1],.14*k,'rabo',3,g); return t
def roupa(g,o,k):
    if o.get('avental'): # avental na frente
        ball((0,-.12,.8),(.62,.6,.72),'avental',30,g) ; tube([(-.52,-.35,1.25),(0,-.62,1.12),(.52,-.35,1.25)],.05,'avental',30,g)
    if o.get('camisa'):
        ball((0,.02,.98),(.78,.7,.66),'camisa',30,g)
        for x in(-.36,0,.36): tube([(x,-math.sqrt(max(0,.72**2-(x*.92)**2))*.99,.6+.0),(x*.95,-.7*math.sqrt(1-min(.99,(x/.8)**2))-.02,1.0),(x*.8,-.5*math.sqrt(1-(x/.8)**2)-.05,1.42)],.04,'camisa2',30,g)
    if o.get('moletom'):
        ball((0,.02,.92),(.77,.7,.64),'moletom',30,g); tube([(math.cos(t*.5236)*.5,math.sin(t*.5236)*.42-.02,1.4-.06*math.sin(-t*.5236)) for t in range(12)],.14,'moletom',31,g,fecha=True)
    if o.get('capa'):
        tube([(math.cos(t*.5236)*.52,math.sin(t*.5236)*.44,1.42) for t in range(12)],.15,'#fffaf3',32,g,fecha=True); ball((0,-.48,1.4),.1,'#f2c14e',33,g)
        ball((0,.3,.78),(1.0,.6,.92),'capa',31,g)
def gato(o,pose,t=0,yaw=None,loc=(0,0,0),s=1,par=None,maos=None,olho=None,cab=None,boca='w',olhar=(0,0)):
    """t em 0..1 (ciclo). devolve (grupo, grupo da cabeça)"""
    w=t*2*math.pi; S,C=math.sin(w),math.cos(w); Z=None
    dy={'senta':22,'anda':66,'pe':14,'dorme':-20,'lambe':22,'estica':62,'pula':16}.get(pose,20)
    g=grp((0,0,0),(0,0,0),1,None)
    if pose in('senta','lambe'):
        b=.02*S; ps=[ball((0,.12,.8+b*.5),(.68,.6,.82+b),'cor',1),ball((0,-.18,1.22+b),(.46,.42,.5),'cor',1)]
        for q in(-1,1):
            ps+=[ball((q*.44,.0,.4),(.36,.52,.4),'cor',1),ball((q*.5,-.42,.14),(.2,.3,.15),'cor',1)]
            if pose=='lambe' and q>0: ps+=perna((q*.3,-.42,1.15),(.5,-.78,1.0),(.3,-.98,1.42+.09*S),.15)
            else: ps+=perna((q*.26,-.4,1.1),(q*.27,-.56,.6),(q*.24,-.66,.14),.16)
        corpo(ps,g); ball((0,-.46,1.02+b),(.3,.2,.42),'barriga',1,g)
        for q in(-1,1):
            pata((.3,-1.0,1.44+.09*S) if pose=='lambe' and q>0 else (q*.24,-.7,.13),g,.19)
            if o.get('listras',1):
                for z in(.42,.62): tube([(q*.72,-.12,z),(q*.8,.1,z+.03),(q*.74,.35,z)],.05,'det',1,g,rs=[.3,1,.3])
        rabo([(0,.55,.25),(.55,.85,.2),(1.02,.6+.1*S,.28+.05*S),(1.2+.1*S,.3,.6+.06*C),(1.05+.16*S,.2,.95)],g,o)
        H=((0,-.2,2.0+b*1.6),(6*(pose=='lambe')+0,3*S*(pose=='senta'),0)) if pose=='senta' else ((.1,-.34,1.92),(16+7*S,8,10))
        if olho is None and pose=='lambe': olho='fecha'
    elif pose=='anda':
        bob=.05*math.sin(2*w); ps=[ball((0,.3,.92+bob),(.5,1.0,.5),'cor',1),ball((0,-.42,1.0+bob),(.48,.5,.52),'cor',1),ball((0,1.0,.94+bob),(.5,.48,.5),'cor',1),ball((0,-.72,1.26+bob),.36,'cor',1)]
        pp=[]
        for q,y,f in((-1,-.5,0),(1,-.5,math.pi),(-1,1.0,math.pi*1.15),(1,1.0,.15*math.pi)):
            sw=-.36*math.cos(w+f); li=max(0,math.sin(w+f))*.24; p=(q*.26,y+sw,.15+li); pp.append(p); ps+=perna((q*.27,y,.82+bob),(q*.28,y+sw*.35+(.06 if y>0 else -.03),.48+li*.4),p,.17)
        corpo(ps,g)
        for p in pp: pata((p[0],p[1]-.05,p[2]-.01),g,.19)
        ball((0,-.72,.92+bob),(.32,.25,.34),'barriga',1,g)
        if o.get('listras',1):
            for y in(.05,.45,.85): tube([(-.34,y,1.24+bob),(0,y,1.44+bob),(.36,y,1.22+bob),(.5,y+.02,.95+bob)],.055,'det',1,g,rs=[.3,1,1,.3])
        rabo([(0,1.35,1.05+bob),(0,1.72,1.2),(.06*S,1.92,1.6),(.14*S,1.86,2.02),(.26*S,1.62,2.3)],g,o); H=((0,-1.0,1.78+bob*1.2),(2,2*S,-28))
    elif pose=='estica':
        k=math.sin(t*math.pi); ps=[ball((0,.95,.95+.1*k),(.5,.55,.52),'cor',1),ball((0,.3,.86-.12*k),(.46,.8,.42),'cor',1),ball((0,-.4,.72-.3*k),(.46,.5,.4),'cor',1)]
        for q in(-1,1): ps+=perna((q*.27,1.0,.8),(q*.28,1.1,.45),(q*.27,1.05,.15),.18)+perna((q*.27,-.5,.6-.2*k),(q*.3,-.95,.3),(q*.27,-1.15-.35*k,.15),.16)
        corpo(ps,g)
        for q in(-1,1): pata((q*.27,-1.2-.35*k,.14),g,.19); pata((q*.27,1.0,.14),g,.19)
        rabo([(0,1.4,1.1),(0,1.75,1.4),(0,1.85,1.85+.1*k),(.1,1.7,2.25+.1*k),(.2,1.5,2.45)],g,o); H=((0,-.95,1.42-.42*k),(-4*k,0,-26)); olho=olho or('fecha' if k>.4 else None)
    elif pose=='dorme':
        b=.03*S; corpo([ball((.25,.15,.5),(1.05,.8,.5+b),'cor',1),ball((.85,.05,.46),(.55,.62,.44+b),'cor',1)]+perna((-.3,-.35,.3),(-.5,-.66,.2),(-.85,-.78,.16),.16),g)
        pata((-.9,-.8,.16),g,.18)
        if o.get('listras',1):
            for x in(.1,.45,.8): tube([(x,-.62,.45),(x+.02,-.4,.84+b),(x+.04,.1,1.03+b)],.055,'det',1,g,rs=[.3,1,.6])
        rabo([(1.3,.2,.3),(1.55,-.3,.2),(1.1,-.78,.2),(.4,-.88,.2),(-.05,-.86,.22)],g,o); H=((-.8,-.12,.86+b*.6),(0,-9,4)); olho='fecha'
    else: # em pé (trabalho) ou pulando
        z=0
        
        ps=[ball((0,.04,.82+z),(.62,.56,.72),'cor',1),ball((0,0,1.25+z),(.46,.42,.42),'cor',1)]
        ma=maos or(((-.95,-.3,1.95+.2*S),(.95,-.3,1.95+.2*S)) if pose=='pula' else ((-.5,-.62,1.0+.05*S),(.5,-.62,1.0-.05*S)))
        for q in(-1,1): ps+=[ball((q*.32,-.1,.3+z),(.28,.32,.3),'cor',1),ball((q*.34,-.3,.13+z*.8),(.2,.3,.14),'cor',1)]
        corpo(ps,g); ball((0,-.2,.78+z),(.44,.42,.56),'barriga',1,g)
        ULT['maos']=ma
        for q,m in zip((-1,1),ma):
            mg='braco'; a=(q*.42,-.14,1.32+z); e=(q*(abs(a[0]+m[0]*q)/2+.12) if m[0]*q>0 else q*.5,(a[1]+m[1])/2-.02,(a[2]+m[2])/2-.12)
            j=4+q; tube([a,e,m],.15,mg,j,g); ball(a,.15,mg,j,g); ball((m[0],m[1]-.03,m[2]),.185,'pata',j,g)
            ball((q*.34,-.36,.13+z*.8),(.19,.27,.14),'pata',1,g)
        rabo([(0,.5,.35+z),(.5,.8,.3+z),(.95,.62,.45+z),(1.12+.1*S,.4,.85+z),(.95+.18*S,.35,1.2+z)],g,o); H=((0,-.06,2.02+z+.02*S),(4,3*S,0))
    if o.get('heroi'): o={**o,'curto':{'dorme':.42,'estica':.55,'anda':.85}.get(pose,1)}
    loc_,rot_=cab or H; h=grp(loc_,rot_,.93,g); cabeca(h,o,olho or 'abre',boca,olhar)
    trab=maos is not None or cab is not None or yaw is not None
    h.scale=(1.0 if trab else 1.08,)*3; h.location.z+=.08 if trab else .12
    dy={'senta':8,'anda':52,'pe':4,'dorme':-12,'lambe':10,'estica':50,'pula':4}.get(pose,dy)
    if not trab: s=s*.93
    ULT.update(g=g,pose=pose,t=t,trab=trab)
    g.location=loc; g.rotation_euler=(0,0,math.radians(dy if yaw is None else yaw)); g.scale=(s,)*3; g.parent=par; return g,h
def pal(o):
    return {'cor':o['cor'],'det':o['det'],'claro':o.get('claro','#fffaf3'),'rosa':'#f4b6b6','bochecha':'#f4a6a6','olho':'#3a2c26','tinta':'#4a3a2e','nariz':'#e3798a','armacao':o.get('armacao','#6b5440'),
     'avental':o.get('avental') or '#ffffff','camisa':'#c25a6c','camisa2':'#7c3440','moletom':o.get('moletom') or '#ffffff','capa':'#f2a7b8','lenco':o.get('lenco') or '#ffffff','gorro':'#86afcf','gorro2':'#fbf3e3','cabelo':'#2f2826','ponta':o.get('ponta',o['cor']),
     **({'cabelo':'#2b2524','cabelo_luz':'#6a605e','olho':'#171316','nariz_alien':'#2b2326','nariz_disf':'#4a3a2e','verde':'#b9dc4c','gorro_g':'#3a475c','gorro_g2':'#4d5d78',
         'bochecha':'#f49aae' if o['heroi']=='n' else '#d9bd7a'} if o.get('heroi') else {})}
