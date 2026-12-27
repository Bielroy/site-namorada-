"""Gabrix e Natalix: cabeça própria, fiel ao desenho 2D do jogo (vila-herois.js)."""
from toon import *
import math, bpy
HR=(1.1,.9,.9)                       # cabeça lisa e arredondada, sem tufos de gato
def hp(x,z,off=0):
    q=max(0,1-(x/HR[0])**2-(z/HR[2])**2); return (x,-(HR[1]*math.sqrt(q)+off),z)
def sobre(pts,off): return [hp(x,z,off) for x,z in pts]

def _massa(nome,pecas,g,i,voxel=.035,suave=5):
    """funde as mechas numa peça só (guardada pra não refazer a cada quadro)"""
    m=bpy.data.meshes.get(nome)
    if m is None:
        ps=pecas(); bpy.context.view_layer.update(); f=fundir(ps,voxel,'cabelo',i,suave=suave)
        dg=bpy.context.evaluated_depsgraph_get(); m=bpy.data.meshes.new_from_object(f.evaluated_get(dg)); m.name=nome; m['fica']=1; m.use_fake_user=True; bpy.data.objects.remove(f,do_unlink=True)
    o=link(bpy.data.objects.new(nome,m)); return fin(o,None,i,g)
def mecha(pts,r,rs=None): return tube(pts,r,'cabelo',1,rs=rs)

def cabelo_gab(g):
    def pecas():
        p=[ball((0,.24,.42),(1.12,.84,.72),'cabelo',1)]
        # ondas do topo
        for x,y,z,r in((-.78,-.12,.64,.36),(-.42,-.22,.94,.42),(.1,-.2,1.04,.44),(.6,-.12,.88,.4),(.9,.02,.56,.32),(-.2,.3,.98,.44),(.42,.32,.9,.42),(-.96,.1,.3,.24)):
            p.append(ball((x,y,z),r,'cabelo',1))
        # franja em três ondas, jogada pro lado
        for a,b,c in(((-.82,.5),(-.6,.43),(-.35,.55)),((-.35,.6),(-.08,.45),(.2,.56)),((.2,.6),(.52,.44),(.84,.46))):
            p.append(mecha([hp(a[0],a[1]+.2,.0),hp(b[0],b[1]+.08,.12),hp(c[0],c[1]+.18,.0)],.2,[.5,1.05,.4]))
        # mecha rebelde do lado
        p.append(mecha([(.8,-.2,.8),(1.24,-.26,.86),(1.44,-.28,.5),(1.3,-.3,.2)],.15,[1,1,.8,.3]))
        return p
    _massa('cab_gab',pecas,g,45)
    for pts in([(-.62,-.74,.93),(-.44,-.79,1.08),(-.22,-.74,1.04)],[(.06,-.76,1.14),(.26,-.78,1.25),(.46,-.7,1.16)]):
        tube(pts,.036,'cabelo_luz',45,g,rs=[.3,1,.3])

def cabelo_nat(g,curto=1):
    def mecha(pts,r,rs=None): return tube([(x,y,z*curto if z<0 else z) for x,y,z in pts],r,'cabelo',1,rs=rs)
    def pecas():
        p=[ball((0,.18,.22),(1.19,.9,.86),'cabelo',1)]
        for s in(-1,1):
            # cortina lisa emoldurando o rosto
            p.append(mecha([(s*.72,-.42,.66),(s*1.07,-.44,.12),(s*1.13,-.36,-.55),(s*1.1,-.3,-1.08),(s*.96,-.3,-1.34)],.23,[.8,1,1.05,.95,.5]))
            p.append(mecha([(s*.78,.2,.5),(s*1.08,.14,-.3),(s*1.04,.16,-1.2)],.34,[1,1,.7]))
            p.append(mecha([(s*.4,.6,.3),(s*.56,.66,-.5),(s*.48,.56,-1.24)],.46,[1,1,.6]))
            # franja repartida em duas ondas de cada lado
            p.append(mecha([hp(0,.74,.0),hp(s*.14,.54,.11),hp(s*.25,.43,.07)],.17,[.8,1,.45]))
            p.append(mecha([hp(s*.16,.76,.0),hp(s*.44,.56,.11),hp(s*.6,.43,.07)],.19,[.8,1,.45]))
            p.append(mecha([hp(s*.4,.73,.0),hp(s*.74,.52,.1),hp(s*.93,.2,.07)],.19,[.8,1,.5]))
        return p
    _massa('cab_nat%d'%int(curto*100),pecas,g,45)
    tube([(-.64,-.62,.86),(-.3,-.73,.97),(.1,-.74,.98),(.48,-.66,.9)],.034,'cabelo_luz',45,g,rs=[.2,1,1,.2])

def olhos(g,o,olho,olhar,I):
    k=1 if o['heroi']=='n' else .86
    disf=o.get('disf')
    for s in(-1,1):
        ex,ez=s*.47,-.03
        if olho=='abre':
            if disf: ball(hp(ex,ez,-.04),(.15,.09,.19),'olho',I,g); br=.055
            else: ball(hp(ex,ez,-.045),(.335*k,.11,.27*k),'olho',I,g,(0,-s*15,s*22)); br=.1
            ball(hp(ex+olhar[0]*.05-.07,ez+.075,.07),(br,.03,br*.82),'#ffffff',I,g); d=.045 if disf else .09; ball(hp(ex+d,ez-.09,.062),(.035,.02,.035),'#ffffff',I,g)
        elif olho=='feliz': tube(sobre([(ex-.2,ez-.06),(ex-.09,ez+.1),(ex+.09,ez+.1),(ex+.2,ez-.06)],.03),.042,'tinta',I,g)
        else: tube(sobre([(ex-.2,ez+.05),(ex-.09,ez-.08),(ex+.09,ez-.08),(ex+.2,ez+.05)],.03),.042,'tinta',I,g)

def rosto(g,o,boca,I):
    nat=o['heroi']=='n'; disf=o.get('disf')
    for s in(-1,1): ball(hp(s*.66,-.37,-.03),(.19 if nat else .14,.05,.1 if nat else .065),'bochecha',1240,g,(0,0,s*40))
    if disf: ball(hp(0,-.31,.04),(.06,.05,.04),'nariz_disf',I,g)
    else:  # triangulozinho escuro do quadro
        ball(hp(0,-.37,.02),(.1,.06,.045),'nariz_alien',I,g); ball(hp(0,-.415,.0),(.05,.055,.055),'nariz_alien',I,g)
    if boca=='o': ball(hp(0,-.57,.02),(.085,.05,.1),'#a8485a',I,g)
    else:  # boquinha séria em "^"
        yb=-.6 if nat else -.66
        tube(sobre([(-.13,yb-.07),(0,yb+.02),(.13,yb-.07)],.02),.024,'tinta',I,g)

def barba(g):
    # bigode com pontas viradas + cavanhaque (sem barba)
    for s in(-1,1): tube(sobre([(s*.015,-.525),(s*.1,-.47),(s*.22,-.545),(s*.33,-.5)],.04),.068,'cabelo',1230,g,rs=[.45,1.05,.8,.15])
    ball(hp(0,-.82,.0),(.14,.08,.085),'cabelo',1230,g); ball(hp(0,-.86,-.02),(.07,.06,.07),'cabelo',1230,g)

def oculos(g):
    for s in(-1,1):
        cx,cz=s*.49,-.03
        q=[(-.38,.31),(0,.33),(.38,.31),(.4,.02),(.37,-.25),(0,-.27),(-.37,-.25),(-.4,0)]
        tube([(cx+x,hp(cx+x*.8,cz+z*.8)[1]-.15,cz+z) for x,z in q],.032,'tinta',1210,g,fecha=True)
        tube([(s*.76,hp(s*.76,-.05)[1]-.12,-.02),(s*1.04,-.42,.02),(s*1.1,0,.04)],.034,'tinta',1210,g)
    y=hp(.14,.01)[1]-.14
    tube([(-.14,y,.03),(0,y-.03,.09),(.14,y,.03)],.036,'tinta',1210,g)

def antenas(g):
    for s in(-1,1):
        tube([(s*.36,-.86,.66),(s*.5,-.84,1.14),(s*.8,-.56,1.46)],.115,'cor',44,g)
        ball((s*.84,-.46,1.56),.25,'cor',44,g); ball((s*.84-.07,-.69,1.63),(.065,.03,.065),'#ffffff',44,g)

def chapeu(g,nat):
    if nat:   # boina vinho, de lado, com a pontinha verde escapando
        h=grp((.04,.06,.84),(-8,12,0),1,g); ball((.08,0,.08),(.98,.86,.3),'#8c2f3c',41,h); ball((.06,0,.38),.09,'#8c2f3c',41,h); ball((1.0,-.25,.16),.14,'verde',42,h)
    else:     # gorro azul-marinho, deixando a franja aparecer
        h=grp((0,.08,.84),(-10,0,0),1,g); d=ball((0,0,.14),(1.1,1.0,.6),'gorro_g',41,h)
        for v in d.data.vertices: v.co.z=max(v.co.z,0)
        tube([(math.cos(t*.5236)*1.1,math.sin(t*.5236)*1.0,.12) for t in range(12)],.13,'gorro_g2',42,h,fecha=True); ball((-.72,-.3,.72),.14,'verde',43,h)

def cabeca_heroi(g,o,olho='abre',boca='w',olhar=(0,0)):
    I=1200; nat=o['heroi']=='n'; disf=o.get('disf')
    ball((0,0,0),HR,'cor',1,g,seg=64)
    if disf:  # orelhinhas só no disfarce, como gato comum
        for s in(-1,1): cone((s*.86,.02,.6),.34,.6,'cor',1,g,rot=(0,s*44,0),r2=.05,b=0).scale=(1,.5,1)
    olhos(g,o,olho,olhar,I); rosto(g,o,boca,I)
    if disf and not nat:
        for x,a,b in((0,.42,.74),(-.2,.46,.7),(.2,.46,.7)): tube([hp(x,a),hp(x*1.02,(a+b)/2,.012),hp(x*1.02,b)],.05,'det',I,g,rs=[.35,1,.6])
    cabelo_nat(g,o.get('curto',1)) if nat else cabelo_gab(g)
    if not nat: oculos(g); barba(g)
    if disf:
        if not o.get('semchapeu'): chapeu(g,nat)
    else: antenas(g)
