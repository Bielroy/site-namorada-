from toon import *
import random
PAR,PAR2='#f5ead8','#e4d5bd'; MAD,MAD2,MADC='#b98a5e','#8a6a4e','#d9b48a'; PED,PED2='#ddd3c4','#c6b9a6'; VID='jan'; VERDE,VERDE2='#8fb874','#75a05c'; OURO='#f2c14e'
_g=[1000]
def grupo(): _g[0]+=100; return _g[0]
def telhado(cx,y0,y1,z0,z1,w,cor,cor2=None,passo=.5,beiral=.18,par=None,linhas_=None,emp=PAR):
    """água da frente com telhinhas arredondadas + água de trás. cumeeira ao longo de x"""
    prisma([(y0+.3,-.02),(y1-.3,-.02),((y0+y1)/2,(z1-z0)-.18)],w*.9,emp,None,par,(cx,0,z0),(0,0,90),b=0)
    G=grupo(); ym=(y0+y1)/2; dy=ym-y0; dz=z1-z0; L=math.hypot(dy,dz); a=math.degrees(math.atan2(dz,dy)); n=linhas_ or max(3,round(L/.42)); cols=max(3,round(w/passo)); pw=w/cols
    box((cx,ym+dy/2+.05,(z0+z1)/2-.02),(w,L*1.04,.14),cor2 or shade(cor,-.12),G+99,par,(-a,0,0),b=.03)
    box((cx,ym-dy/2,(z0+z1)/2-.06),(w,L,.1),cor2 or shade(cor,-.12),G,par,(a,0,0),b=.02)
    for r in range(n):
        k=(r+.5)/n; y=y0+dy*k; z=z0+dz*k; off=(r%2)*.5
        for c in range(cols+(1 if off else 0)):
            x=cx-w/2+(c+.5-off)*pw; x=max(cx-w/2+pw*.26,min(cx+w/2-pw*.26,x)); lw=pw*(.5 if off and c in(0,cols) else 1)
            box((x,y-.03,z+.05),(lw*.98,L/n*1.35,.1),cor if (r*7+c*3)%5 else shade(cor,.12),G+1+(r*13+c)%97,par,(a+4,0,0),b=.05)
    tube([(cx-w/2-.02,ym,z1+.07),(cx+w/2+.02,ym,z1+.07)],.12,cor2 or shade(cor,-.12),G+98,par)
def shade(h,a):
    if not h.startswith('#'): return 'm2'
    r=hx(h); return '#%02x%02x%02x'%tuple(int(max(0,min(255,(v+(255-v)*a) if a>0 else v*(1+a)))) for v in r)
def duas_aguas(cx,y0,y1,z0,z1,w,cor,par=None): telhado(cx,y0,y1,z0,z1,w,cor,par=par)
def empena(cx,y,z0,z1,w,prof,cor,cor_par=PAR,par=None):
    """telhado com a ponta virada pra frente (triângulo na fachada)"""
    prisma([(-w/2,0),(w/2,0),(0,z1-z0)],prof*.96,cor_par,novo_idx(),par,(cx,y+prof/2,z0),b=0); h=z1-z0; L=math.hypot(w/2,h); a=math.degrees(math.atan2(h,w/2)); G=grupo(); n=max(3,round((L+.3)/.45))
    for s in(-1,1):
        for r in range(n):
            k=(r+.5)/n; x=cx+s*(w/2+.2)*(1-k); z=z0-.2*h/(w/2)+(h+.2*h/(w/2))*k; box((x,y+prof/2-.02,z+.07),((L+.3)/n*1.3,prof+.35,.12),cor if r%2 else shade(cor,.07),G+(r+(50 if s>0 else 0)),par,(0,s*(a+4),0),b=.05)
    tube([(cx,y-.22,z1+.12),(cx,y+prof+.1,z1+.12)],.11,shade(cor,-.12),G+99,par)
def janela(x,y,z,w=.6,h=.62,cor=MAD2,arco=False,flor=False,par=None,rz=0):
    g=grp((x,y,z),(0,0,rz),1,par)
    if arco: cone((0,0,0),w*.62,.12,cor,None,g,(90,0,0)); cone((0,-.05,0),w*.48,.06,VID,None,g,(90,0,0),b=0); I=novo_idx(); box((0,-.1,0),(.06,.04,w*.95),cor,I,g,b=0); box((0,-.1,0),(w*.95,.04,.06),cor,I,g,b=0)
    else: box((0,0,0),(w+.2,.12,h+.2),cor,None,g,b=.04); box((0,-.05,0),(w,.06,h),VID,None,g,b=.02); I=novo_idx(); box((0,-.1,0),(.06,.04,h),cor,I,g,b=0); box((0,-.1,.03),(w,.04,.06),cor,I,g,b=0)
    if flor:
        box((0,-.16,-h/2-.16),(w+.24,.26,.2),MAD,None,g); r=random.Random(int(x*100)+7); I=novo_idx()
        for i in range(5): ball((-w/2+i*w/4,-.2,-h/2-.02),.14,VERDE2,I,g); ball((-w/2+i*w/4+.03,-.33,-h/2+.05),.075,r.choice(['#e3798a','#fff6df','#f2c14e']),None,g)
def porta(x,y,w=.72,h=1.2,cor='#a37a55',par=None,arco=True,z=0,vidro=False):
    g=grp((x,y,z),(0,0,0),1,par); f=lambda e,p:[(-w/2-e,0),(w/2+e,0),(w/2+e,h-w/2)]+[(math.cos(a*.3927)*(w/2+e),h-w/2+math.sin(a*.3927)*(w/2+e)) for a in range(1,8)]+[(-w/2-e,h-w/2)] if arco else [(-w/2-e,0),(w/2+e,0),(w/2+e,h+e),(-w/2-e,h+e)]
    prisma(f(.1,0),.12,MAD2,None,g,b=0); I=novo_idx(); prisma(f(0,0),.12,cor,I,g,(0,-.05,0),b=0)
    for q in(-.17,.17): box((q*w/.72,-.115,h*.42),(.03,.02,h*.7),shade(cor,-.2),I,g,b=0)
    if vidro: cone((0,-.12,h*.68),w*.22,.04,VID,None,g,(90,0,0),b=0)
    ball((w*.3,-.15,h*.45),.055,OURO,None,g); box((0,-.28,.06),(w+.5,.5,.12),PED2,None,g)
CHAM=[]
def chamine(x,y,z,h=1.0,cor=PED,par=None):
    CHAM.append((x+(par.location[0] if par else 0),y+(par.location[1] if par else 0),z+h)); box((x,y,z+h/2),(.42,.42,h),cor,None,par,b=.05); box((x,y,z+h),(.56,.56,.14),shade(cor,-.12),None,par,b=.05)
def pedras(pts,y,cor=PED2,par=None,s=1):
    I=novo_idx(); [ball((x,y,z),(.2*s*q,.05,.12*s*q),cor,I,par) for x,z,q in pts]
def moita(x,y,r=.4,flores=0,cor=VERDE,par=None,seed=1):
    I=novo_idx(); ball((x,y,r*.6),(r,r*.9,r*.85),cor,I,par); ball((x-r*.65,y-.05,r*.4),r*.6,cor,I,par); ball((x+r*.65,y-.03,r*.42),r*.62,shade(cor,-.06),I,par); q=random.Random(seed)
    for i in range(flores): a=q.uniform(-2.7,-.45); b=q.uniform(.15,1.1); ball((x+math.cos(a)*math.cos(b)*r*1.0,y+math.sin(a)*math.cos(b)*r,r*.55+math.sin(b)*r*.85),.085,q.choice(['#fff6df','#f7a9bd','#f2d06b','#c9a7e0']),None,par)
def barril(x,y,par=None,s=1,agua=False): g=grp((x,y,0),(0,0,0),s,par); ball((0,0,.42),(.36,.36,.55),MAD,(I:=novo_idx()),g); cone((0,0,.42),.35,.72,MAD,I,g); [tube([(math.cos(q*.5236)*.37,math.sin(q*.5236)*.37,z) for q in range(12)],.03,MAD2,I+500,g,fecha=True) for z in(.22,.62)]; cone((0,0,.8),.3,.04,'#9fd0e6' if agua else MADC,None,g,b=0)
def caixote(x,y,itens,par=None,s=1,rz=0):
    g=grp((x,y,0),(0,0,rz),s,par); box((0,0,.24),(.8,.55,.46),MAD,(I:=novo_idx()),g,b=.03); [box((0,-.285,z),(.8,.02,.025),MAD2,I,g,b=0) for z in(.16,.32)]; r=random.Random(3)
    for i in range(8): ball((-.28+.19*(i%4),-.12+.22*(i//4),.5),.14,itens[i%len(itens)],None,g)
def lanterna(x,y,h=1.4,par=None): tube([(x,y,0),(x,y,h),(x+.12,y-.02,h+.18),(x+.3,y-.02,h+.1)],.045,'#5c5550',None,par); box((x+.3,y-.02,h-.1),(.2,.2,.28),VID,None,par,b=.04); cone((x+.3,y-.02,h+.09),.18,.1,'#5c5550',None,par,r2=.05)
def placa(x,y,z,cor,fig,par=None,s=1):
    g=grp((x,y,z),(0,0,0),s,par); cone((0,0,0),.42,.12,'#fffaf0',None,g,(90,0,0)); I=novo_idx(); fig(lambda o:o,g,I); return g
def bandeirolas(a,b,n=7,par=None,queda=.35):
    P=lambda k:(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k-queda*4*k*(1-k)); tube([P(i/8) for i in range(9)],.018,'#6b5440',None,par)
    for i in range(n): p=P((i+.5)/n); prisma([(-.13,0),(.13,0),(0,-.28)],.03,['#e3798a','#f2c14e','#86afcf','#86a86b','#c9a7e0'][i%5],None,par,(p[0],p[1]-.02,p[2]),b=0)
def toldo(x0,x1,y,z,cor,prof=.7,q=.35,par=None,n=None,branco='#fffaf0'):
    n=n or max(5,round((x1-x0)/.42)); w=(x1-x0)/n; a=math.degrees(math.atan2(q,prof)); G=grupo()
    for i in range(n): c=branco if i%2 else cor; x=x0+(i+.5)*w; box((x,y-prof/2,z-q/2),(w*1.0,math.hypot(prof,q),.07),c,G+i*2,par,(a,0,0),b=.015); ball((x,y-prof-.0,z-q-.03),(w*.5,.05,.13),c,G+i*2+1,par)
def casa(x,y0,y1,w,h,cor=PAR,par=None,z=0,base=True):
    box((x,(y0+y1)/2,z+h/2),(w,y1-y0,h),cor,None,par,b=.06)
    if base: box((x,(y0+y1)/2,z+.12),(w+.16,y1-y0+.16,.26),PED,None,par,b=.07)
def vigas(x,y,w,h,par=None,z=0,cor=MAD2): I=novo_idx(); [box((x+q*(w/2-.07),y-.02,z+h/2),(.15,.1,h),cor,I,par,b=.02) for q in(-1,1)]; box((x,y-.02,z+h-.07),(w,.1,.15),cor,I,par,b=.02)
# ------------------------------ construções ------------------------------
def sopa(f):
    if f>=2: casa(2.3,-.4,1.3,1.9,1.5); janela(2.45,-.42,.9,.5,.5,flor=1); telhado(2.35,-.75,1.6,1.45,2.55,2.3,'#e8c27a',passo=.6)
    casa(0,-1,1.4,3.6,1.95,'#efe3cf'); pedras([(-1.4,1.5,1.1),(-1.5,.7,.9),(1.45,1.55,1),(.75,.5,1),(-.65,1.62,.8),(1.5,.6,.9),(.72,1.62,.7)],-1.02)
    porta(-.05,-1.05,.8,1.35); janela(-1.1,-1.03,1.12,.62,arco=1); janela(1.15,-1.03,1.12,.62,.6,flor=f>=1)
    telhado(0,-1.5,1.9,1.85,3.55,4.3,'#ecc67c',passo=.62); chamine(.95,.5,2.8,1.35); I=novo_idx()
    empena(-.05,-1.75,1.75,2.4,1.3,.6,'#e0b565',cor_par='#efe3cf')
    if f>=1: moita(-2.15,-1.1,.4,6,seed=2); caixote(1.95,-1.65,['#f4a35c','#86a86b','#e3606e'],s=.85); lanterna(-2.6,-.9)
    if f>=2: barril(-1.75,-1.7,s=.8); bandeirolas((-2.1,-1.55,2.0),(2.1,-1.55,2.0),9)
def padaria(f):
    if f>=2: casa(0,.2,1.8,3.7,2.7,'#f7e6c8'); vigas(0,.18,3.7,2.7); [janela(x,.17,2.05,.55,.55,flor=1) for x in(-1.1,1.1)]; telhado(0,-.2,2.2,2.6,4.0,4.3,'#c9606f'); chamine(1.2,1.2,3.3,1.0,'#d9a184')
    else: [cone((x,.5,1.35),.09,2.7,MAD2) for x in(-1.8,1.8)]; box((0,.55,1.0),(3.6,.1,2.0),MADC); [box((0,.42,z),(3.3,.4,.08),MAD) for z in(1.15,1.75)]; [ball((-1.3+i*.52,.35,z+.17),(.22,.16,.13),['#dba05c','#e8b877','#c98546'][i%3]) for z in(1.15,1.75) for i in range(6)]
    [cone((x,-1.0,1.3),.08,2.6,MAD2) for x in(-1.8,1.8)]; toldo(-2.05,2.05,.2 if f<2 else .1,2.75 if f<2 else 2.6,'#e9b24f',1.35,.55,n=9)
    box((0,-.9,.5),(3.8,.75,1.0),MAD); [box((x,-1.3,.5),(.03,.03,.9),MAD2,900,b=0) for x in(-1.4,-.7,0,.7,1.4)]; box((0,-.92,1.04),(4.0,.95,.12),MADC)
    for i in range(3): ball((-1.45+.33*i,-1.05,1.2),(.2,.15,.14),'#dba05c'); cone((-1.35+i*.3,-.78,1.35),.1,.55,'#f4a35c',rot=(0,-14+14*i,0),r2=.04)
    caixote_=grp((1.25,-.95,1.08),(0,0,0),.75); box((0,0,.14),(1.1,.6,.26),MAD2,None,caixote_); [ball((-.36+.24*(i%4),-.13+.26*(i//4),.34),.15,['#e3606e','#86a86b'][i%2],None,caixote_) for i in range(8)]
    if f>=1: caixote(-2.5,-1.2,['#f4a35c','#f6b26b']); barril(2.5,-1.1,s=.85); g=placa(2.55,-.3,2.1,'',lambda k,g,I:[ball((0,-.1,0),(.24,.05,.15),'#dba05c',I,g),*[tube([(x-.05,-.16,.1),(x+.05,-.16,-.08)],.015,'#a8662e',I,g) for x in(-.1,0,.1)]]); tube([(2.55,-.25,0),(2.55,-.25,1.7)],.06,MAD2)
    if f>=2: bandeirolas((-2.0,-1.2,2.05),(2.0,-1.2,2.05),9,queda=.15)
def horta(f):
    w=2.3 if f<2 else 2.75; box((0,.1,.2),(w*2,2.3,.4),'#d8a489'); G=grupo(); I=novo_idx(); V='#cfe8ef'
    box((0,.25,1.05),(w*2-.15,1.9,1.4),V,I,b=.02); n=9
    a=[(math.cos(math.pi*i/n)*(w-.05),1.7+math.sin(math.pi*i/n)*1.35) for i in range(n+1)]; prisma([(x,z) for x,z in a],1.9,V,I,loc=(0,.25,0),b=0)
    for x in([-w+.08+i*(2*w-.16)/6 for i in range(7)]): h=1.7+1.35*math.sqrt(max(0,1-(x/(w-.05))**2)); box((x,-.73,.4+(h-.4)/2),(.1,.1,h-.4),'#ffffff',3100,b=0)
    [box((0,-.74,z),(2*w-.1,.1,.09),'#ffffff',3100,b=0) for z in(.45,1.7)]; tube([(x,-.74,z) for x,z in a],.08,'#ffffff',3100)
    q=random.Random(4)
    for i in range(9): x=-w+.5+i*(2*w-1)/8; 
    for i in range(9):
        x=-w+.45+i*(2*w-.9)/8
        if abs(x)<.55: continue
        hh=q.uniform(.5,1.15); ball((x,-.72,.45+hh*.45),(.2,.06,hh*.5),q.choice([VERDE,VERDE2,'#a9cc8a'])); ball((x+.05,-.8,.5+hh),.13,q.choice(['#e3798a','#f2c14e','#e3606e','#c9a7e0']))
    porta(0,-.85,.8,1.45,'#a37a55',z=.02); ball((0,-.2,3.2),.14,'#ffffff')
    for x,s in((-w-.55,1),(-w-1.05,.65)): cone((x,-.7,.3*s),.16*s,.6*s,'#fbf3e3'); ball((x,-.7,.55*s),(.45*s,.45*s,.33*s),'#e3606e'); [ball((x+a*s,-.7-.36*s,(.62+b)*s),.08*s,'#fff') for a,b in((-.18,.02),(.14,.1),(.0,-.08))]
    if f>=1: barril(w+.5,-.6,agua=1); [ball((x,-1.35,.12),(.3,.22,.16),'#a37a55',800) for x in(-2.0,-1.5,-1.0,1.0,1.5,2.0)]; [ball((x,-1.42,.32),(.2,.17,.2),c) for x,c in((-2.0,'#a9cc8a'),(-1.5,'#f4a35c'),(-1.0,'#a9cc8a'),(1.0,'#e3606e'),(1.5,'#a9cc8a'),(2.0,'#c9a7e0'))]
    if f>=2: tube([(w+.55,.3,0),(w+.55,.3,1.9)],.06,MAD2); tube([(w+.1,.3,1.35),(w+1.0,.3,1.35)],.06,MAD2); ball((w+.55,.2,1.95),.27,'#e8c27a'); cone((w+.55,.2,2.13),.42,.07,'#c9a053',r2=.3); cone((w+.55,.2,2.28),.2,.26,'#c9a053',r2=.15); box((w+.55,.2,1.25),(.6,.2,.6),'#86afcf')
def lenha(f):
    G=grupo()
    for r in range(6):
        z=.2+r*.33; cone((0,-.95,z),.175,3.7,MADC if r%2 else '#cda06f',G+r,rot=(0,90,0),b=0); [cone((s*1.87,-.95,z),.18,.08,'#f0d9ae',G+20+r+(10 if s>0 else 0),rot=(0,90,0),b=0) for s in(-1,1)]
        [cone((s*1.7,.1,z+.1),.17,2.2,'#cda06f',G+50+r+(10 if s>0 else 0),rot=(90,0,0),b=0) for s in(-1,1)]
    porta(0,-1.12,.85,1.35,'#8a6a4e'); janela(-1.15,-1.13,1.25,.55,.55); janela(1.15,-1.13,1.25,.55,.55)
    telhado(0,-1.55,1.5,1.98,3.7,4.3,'#a85564'); chamine(1.15,.3,2.8,1.35,PED2); I=novo_idx()
    cone((-2.6,-1.5,.2),.42,.42,MAD2,r2=.36); cone((-2.6,-1.5,.42),.35,.03,'#ecd3a6',b=0)
    if f>=1:
        for i,(x,z) in enumerate(((2.3,.2),(2.72,.2),(3.14,.2),(2.5,.55),(2.94,.55),(2.72,.9))): cone((x,-1.0,z),.21,1.1,MAD,None,rot=(90,0,0)); cone((x,-1.57,z),.16,.03,'#ecd3a6',rot=(90,0,0),b=0)
        lanterna(-2.4,-.7)
    if f>=2:
        g=grp((-3.5,-1.2,0)); [tube([(s*.6,q,0),(-s*.2,q,.85)],.07,MAD2,None,g) for s in(-1,1) for q in(-.25,.25)]; cone((0,0,.75),.2,1.6,MADC,None,g,rot=(0,90,0)); cone((.25,0,1.05),.42,.04,'#c3cad2',None,g,rot=(90,0,0),v=14,b=0); tube([(-1.7,-.02,3.75),(-1.7,-.02,4.35)],.04,MAD2); prisma([(0,0),(.6,.16),(0,.32)],.03,VERDE,None,None,(-1.7,-.02,4.0),b=0); moita(1.55,-1.5,.33,4)
def pesca(f):
    # laguinho na frente
    I=novo_idx(); g=grp((-1.6,-2.35,0)); cone((0,0,.03),3.05,.1,'#cbb692',None,g,b=.04).scale=(1,.78,1); cone((0,0,.07),2.8,.08,'#8cc4de',None,g,b=.02).scale=(1,.76,1); cone((-.1,.05,.09),2.1,.06,'#a7d5e8',None,g,b=.0).scale=(1,.7,1)
    q=random.Random(8)
    for i in range(13): a=i*.483+.1; ball((math.cos(a)*2.95,math.sin(a)*2.28,.1),(q.uniform(.17,.28),.18,.14),q.choice([PED,PED2,'#e8dfd0']),None,g)
    for x,y in((-1.7,.6),(-1.2,-1.1),(1.7,-.7)): cone((x,y,.14),.28,.05,VERDE2,None,g,b=0); ball((x+.05,y,.23),.1,'#f7a9bd',None,g)
    for x in(-2.5,-2.3,2.55): tube([(x,1.0,.1),(x+.05,1.0,1.0)],.03,VERDE2,None,g); cone((x+.05,1.0,1.05),.07,.35,MAD2,None,g)
    # cabana
    b=grp((.9,.3,0)); [cone((x,y,.45),.1,.9,MAD2,None,b) for x in(-1.4,0,1.4) for y in(-.9,.9)]; box((0,-.15,.92),(3.3,2.5,.16),MAD,None,b); casa(0,-.75,1.0,2.6,1.6,'#e4eef2',b,1.0,False); G=grupo(); [box((0,-.77,1.15+i*.27),(2.6,.03,.03),'#c3d4dc',G,b,b=0) for i in range(6)]
    porta(-.45,-.8,.7,1.2,'#7fa6c4',b,z=1.0); janela(.7,-.78,1.85,.5,arco=1,par=b); telhado(0,-1.2,1.4,2.5,3.95,3.2,'#86afcf',par=b); chamine(.75,.3,3.3,1.0,PED,b)
    box((-2.6,-1.3,.62),(2.4,.95,.12),MADC); [box((-3.6+i*.4,-1.3,.69),(.03,.95,.02),MAD2,901,b=0) for i in range(6)]; [cone((x,y,.3),.08,.62,MAD2) for x in(-3.65,-2.6) for y in(-1.7,-.95)]
    if f>=1: barril(2.8,-.9,s=.8); tube([(2.35,-.6,2.2),(2.6,-.7,1.3),(2.5,-.7,.95)],.03,'#c9b18a'); tube([(math.cos(a*.5236)*.35+2.75,-1.55,.5+math.sin(a*.5236)*.35) for a in range(12)],.09,'#e3606e',fecha=True); [ball((-.4+i*.35,-1.02,2.55+.07*abs(i-2)),.09,['#e3606e','#fff','#f2c14e'][i%3]) for i in range(6)]
    if f>=2: k=grp((-1.2,-3.0,.18),(0,0,-12)); ball((0,0,.12),(.62,.3,.24),'#c25a6c',None,k); box((0,0,.28),(1.05,.4,.05),MADC,None,k); tube([(0,0,.25),(0,0,1.2)],.035,MAD2,None,k); prisma([(0,.35),(.5,.42),(0,1.15)],.03,'#fffaf0',None,k,b=0)
def violao(f):
    s=[1.75,1.95,2.15][f]; cone((0,0,.16),s+.35,.32,'#e8d8bb',v=8); cone((0,0,.36),s+.1,.12,'#f4e8d0',v=8); box((0,-s-.35,.1),(1.1,.5,.2),'#e8d8bb'); n=8
    for i in range(n):
        a=math.radians(22.5+i*45); x,y=math.cos(a)*s*.92,math.sin(a)*s*.92; cone((x,y,1.45),.085,2.2,'#fffaf0'); cone((x,y,2.5),.14,.12,OURO)
        if y>-.9 : a2=math.radians(67.5+i*45); x2,y2=math.cos(a2)*s*.92,math.sin(a2)*s*.92; (tube([(x,y,.95),(x2,y2,.95)],.045,'#fffaf0') if min(y,y2)>-s*.8 else None)
    cone((0,0,2.62),s+.3,.16,'#8f70a8',v=8); G=grupo(); 
    for i in range(8):
        a0,a1=math.radians(22.5+i*45),math.radians(67.5+i*45); r=s+.4; m=bpy.data.meshes.new('t'); z0,z1=2.68,4.1; m.from_pydata([(math.cos(a0)*r,math.sin(a0)*r,z0),(math.cos(a1)*r,math.sin(a1)*r,z0),(0,0,z1)],[],[(0,1,2)]); fin(link(bpy.data.objects.new('t',m)),'#b08cc9' if i%2 else '#c6a7da',G+i,liso=False)
    ball((0,0,4.15),.17,OURO)
    if f>=1: 
        for i in range(8): a=math.radians(i*45); ball((math.cos(a)*(s+.25),math.sin(a)*(s+.25),2.5),.1,[OURO,'#e3798a','#86afcf'][i%3])
        moita(-s-.55,-1.0,.36,5,seed=5); moita(s+.55,-1.0,.36,5,seed=6)
    if f>=2: bandeirolas((-s-.3,-.9,2.5),(s+.3,-.9,2.5),11,queda=.18); lanterna(-s-1.0,-.4)
def soneca(f):
    I=novo_idx(); cone((0,0,.95),1.45,1.9,'#fdf3e0',I,r2=1.15,b=.15); ball((0,0,2.1),(2.45,2.3,1.75),'#e5636f',J:=novo_idx()); cone((0,0,1.96),2.35,.22,'#fbe3d0',novo_idx(),r2=2.2,b=.05)
    for a,b,r in((-100,38,.4),(-62,20,.3),(-138,22,.32),(-78,62,.32),(-32,42,.34),(-150,55,.3)): a_,b_=math.radians(a),math.radians(b); ball((math.cos(a_)*math.cos(b_)*2.43,math.sin(a_)*math.cos(b_)*2.28,2.1+math.sin(b_)*1.73),(r,r,r*.75),'#fff6ea',J)
    porta(0,-1.42,.8,1.3); janela(-.85,-1.1,1.15,.5,arco=1,rz=-36); janela(.85,-1.1,1.15,.5,arco=1,rz=36); chamine(-.75,.2,3.3,.85,'#d9a184'); ball((0,-2.0,1.98),.12,OURO)
    for x,y,s in((2.15,-.6,.62),): cone((x,y,.42*s),.2*s*1.3,.8*s,'#fbf3e3'); ball((x,y,.85*s),(.7*s,.7*s,.5*s),'#f2b04e'); [ball((x+a*s,y-.55*s,(.98+c)*s),.1*s,'#fff') for a,c in((-.25,0),(.2,.08))]
    if f>=1: moita(-1.9,-1.1,.36,5,seed=9); lanterna(1.35,-1.35,1.1); [ball((x,-1.9-.35*i,.05),(.3,.18,.05),PED) for i,x in enumerate((.0,.12))]
    if f>=2: ball((-2.6,.1,1.15),(1.15,1.05,.85),'#f2b04e'); cone((-2.6,.1,.5),.68,1.0,'#fdf3e0'); janela(-2.6,-.6,.55,.42,arco=1); cone((-2.6,.1,1.08),1.08,.14,'#fbe3d0'); [ball((-2.6+a,-.78,1.35+b),.15,'#fff6ea') for a,b in((-.4,.05),(.15,.2),(.6,-.05))]; tube([(1.4,-.9,2.15),(1.5,-.95,1.7)],.02,'#6b5440'); prisma([(0,-.25),(-.25,.05),(-.15,.2),(0,.1),(.15,.2),(.25,.05)],.05,'#fff2b8',None,None,(1.5,-.98,1.5),b=0)
def cafe(f):
    if f>=2: casa(-2.45,-.5,1.2,1.9,1.45,'#f7e1e1'); janela(-2.5,-.52,.85,.6,.55,flor=1); telhado(-2.5,-.85,1.5,1.4,2.45,2.3,'#c9606f')
    casa(0,-1,1.4,3.7,2.1,'#fbe9e6'); porta(-.85,-1.05,.8,1.4,'#a8714a',vidro=1); box((.75,-1.03,1.05),(1.5,.12,1.05),MAD2,b=.04); box((.75,-1.08,1.05),(1.3,.08,.85),VID,b=.02); I=novo_idx(); [box((x,-1.13,1.05),(.05,.03,.85),MAD2,I,b=0) for x in(.33,.75,1.17)]
    toldo(-1.9,1.9,-1.0,2.15,'#e3798a',.75,.38,n=11); telhado(0,-1.35,1.75,2.15,3.75,4.3,'#c9606f'); chamine(1.25,.4,3.0,1.25,'#d9a184')
    g=placa(0,-1.35,2.95,'',lambda k,g,I:[cone((-.03,-.12,-.03),.13,.26,'#c98f55',I,g,r2=.17,b=0),tube([(.14,-.14,.05),(.28,-.14,.0),(.13,-.14,-.1)],.03,'#c98f55',I,g),*[tube([(x,-.14,.15),(x+.03,-.14,.22),(x,-.14,.28)],.016,'#8a6a4e',I,g) for x in(-.09,.03)]],s=1.25)
    if f>=1:
        for x in(1.75,):
            cone((x,-1.95,.6),.48,.07,'#fffaf0'); cone((x,-1.95,.3),.05,.6,MAD2); cone((x+.12,-2.05,.74),.08,.2,'#f2c14e',r2=.1); cone((x-.15,-1.95,.74),.08,.2,'#ee7f95',r2=.1); tube([(x,-1.95,.6),(x,-1.95,1.75)],.035,MAD2); [prisma([(math.cos(a)*.0,0),(.9,0),(0,.38)],.02,'#e3798a',None,None,(9,9,9),b=0) for a in()]; cone((x,-1.95,1.85),.95,.42,'#f7a9bd',r2=.05,v=10,b=0); [cone((x+q,-1.75,.2),.2,.4,'#c9606f') for q in(-.65,.65)]
        moita(-1.95,-1.35,.34,5,seed=4)
    if f>=2: lanterna(-1.75,-1.75,1.3); bandeirolas((-1.95,-1.8,1.95),(1.95,-1.8,1.95),0)
def cinema(f):
    [cone((x,.6,2.1),.12,4.2,MAD2) for x in(-2.35,2.35)]; box((0,.55,3.1),(5.2,.2,3.0),'#fff6e2',b=.06); box((0,.42,3.1),(4.6,.06,2.4),'#352b52',b=0); G=grupo(); 
    box((0,.35,4.72),(3.0,.3,.55),'#c9606f'); [ball((-1.3+i*.29,.16,4.95 if i%2 else 4.5),.07,OURO) for i in range(10)]; prisma([(0,-.18),(-.18,.03),(-.12,.14),(0,.06),(.12,.14),(.18,.03)],.06,'#fff6e2',None,None,(0,.17,4.73),b=0)
    for y,z in((-.55,0),(-1.35,0)): box((0,y,.42),(3.9,.5,.14),'#c9606f'); box((0,y+.26,.72),(3.9,.1,.45),'#d97684'); [box((x,y,.18),(.14,.4,.36),MAD2) for x in(-1.7,0,1.7)]
    for s in(-1,1): tube([(s*2.35,.45,4.3),(s*2.6,.2,3.2),(s*2.5,.2,1.6)],.16,'#c9606f',rs=[1,1.5,.8])
    if f>=1: bandeirolas((-2.4,.3,4.35),(-4.3,-.8,2.4),5,queda=.3); tube([(-4.3,-.8,0),(-4.3,-.8,2.45)],.06,MAD2); g=grp((-3.3,-1.2,0)); box((0,0,.5),(1.0,.6,.7),'#fff6e2',None,g); [box((-.35+i*.35,-.31,.5),(.16,.02,.7),'#e3606e',None,g,b=0) for i in range(3)]; box((0,0,1.35),(.8,.45,.7),VID,None,g); [ball((-.25+.17*(i%4),-.2+.1*(i//4),1.12+.1*(i//4)),.12,'#fff0c4',None,g) for i in range(8)]; toldo(-.6,.6,.3,1.95,'#e3606e',.75,.2,par=g,n=5); [cone((x,-.1,.12),.16,.08,MAD2,None,g,(90,0,0)) for x in(-.32,.32)]
    if f>=2: casa(3.5,-.6,.7,1.4,1.7,'#efe2f5'); cone((3.5,-.64,1.25),.25,.1,VID,rot=(90,0,0)); porta(3.75,-.65,.5,.95,'#8f70a8'); empena(3.5,-.65,1.65,2.6,1.4,1.4,'#a07bb7',cor_par='#efe2f5')
def balao(f):
    C1,C2='#b9dc4c','#f7a9bd'; z=6.0; G=grupo(); n=10
    import bmesh
    prof=[(0,2.3),(.9,2.18),(1.6,1.75),(2.02,1.05),(2.12,.25),(1.95,-.55),(1.5,-1.35),(.95,-2.05),(.55,-2.45)]
    for i in range(n):
        v=[];fc=[];S_=5
        for r,h in prof:
            for k in range(S_+1): a=2*math.pi*(i+k/S_)/n+.314; q=1+.05*math.sin(math.pi*k/S_); v.append((math.cos(a)*r*q,math.sin(a)*r*q,h))
        for a in range(len(prof)-1):
            for k in range(S_): p=a*(S_+1)+k; fc.append((p,p+S_+1,p+S_+2,p+1))
        m=bpy.data.meshes.new('b'); m.from_pydata(v,[],fc); m.update(); o=link(bpy.data.objects.new('b',m)); o.location=(0,0,z); fin(o,C1 if i%2 else C2,G+i)
    cone((0,0,z-2.5),.58,.16,OURO); [tube([(math.cos(a)*.5,math.sin(a)*.5,z-2.5),(math.cos(a)*.7,math.sin(a)*.7,1.95)],.025,'#6b5440') for a in(-2.6,-1.9,-1.2,-.5)]
    ball((0,0,1.5),(1.2,1.1,.4),'#cfd5dd'); [ball((math.cos(a)*1.12,math.sin(a)*1.02,1.5),.1,VID) for a in(-2.9,-2.4,-1.9,-1.4,-.9,-.35)]; ball((0,0,1.72),(.75,.7,.5),'#d4ebf5'); cone((0,0,1.02),.5,.25,'#b3bac4',r2=.75)
    prisma([(0,-.45),(-.45,.08),(-.3,.36),(0,.16),(.3,.36),(.45,.08)],.1,'#fffaf0',None,None,(0,-2.13,z+.15),b=0)
    [tube([(s*.6,-.2,1.2),(s*1.5,-.7,.08)],.025,'#6b5440') for s in(-1,1)]; [box((s*1.52,-.72,.12),(.12,.12,.3),MAD2) for s in(-1,1)]
    if f>=1: [box((x,-.9,.3+k),(.75-k*.3,.45,.5),c) for x,k,c in((2.2,0,'#a8714a'),)]; box((2.25,-.9,.72),(.55,.4,.34),'#86afcf'); bandeirolas((-1.95,-.6,z-.6),(1.95,-.6,z-.6),0); [cone((s*1.05,-.6,1.2),.17,.42,MADC) for s in(-1,1)]
    if f>=2: cone((0,.2,.06),2.9,.14,'#e8d8bb'); moita(-2.3,-.8,.33,5,seed=7); tube([(3.1,-.2,0),(3.1,-.2,2.0)],.06,MAD2); [box((3.1+s*.2,-.28,h),(.95,.08,.26),c) for s,h,c in((1,1.8,'#f7a9bd'),(-1,1.45,'#b9dc4c'),(1,1.1,'#f2c14e'))]
def observatorio(f):
    cone((0,0,.1),2.1,.22,PED2,b=.06); cone((0,0,1.4),1.6,2.6,'#f1e8da',I:=novo_idx(),r2=1.45); r=random.Random(2)
    for i in range(22): a=math.radians(r.uniform(-172,-8)); z=r.uniform(.4,2.5); q=1.6-.15*z/2.7; (ball((math.cos(a)*q,math.sin(a)*q,z),(.19,.06,.1),PED,I,rot=(0,0,math.degrees(a)+90)) if abs(math.cos(a)*q)>.55 or z>1.9 else None)
    cone((0,0,2.8),1.75,.22,'#fffaf0',b=.07); ball((0,0,2.85),(1.65,1.65,1.6),'#7486bb',J:=novo_idx()); 
    for a in(-160,-130,-50,-20): a_=math.radians(a); tube([(math.cos(a_)*1.66*math.cos(b),math.sin(a_)*1.66*math.cos(b),2.85+1.61*math.sin(b)) for b in(.1,.4,.7,1.0,1.3)],.035,'#93a3d1',J)
    tube([(0,-1.62,3.0),(0,-1.38,3.8),(0,-.8,4.3),(0,-.1,4.47)],.26,'#3d4468'); t=grp((0,-.65,3.9),(38,26,0)); cone((0,0,.7),.26,1.6,'#d9ae5c',None,t); cone((0,0,1.55),.36,.32,OURO,None,t); cone((0,0,.35),.31,.14,OURO,None,t)
    porta(0,-1.62,.82,1.35,'#6b5d8a'); [janela(s*.98,-1.22,1.65,.5,arco=1,rz=s*36) for s in(-1,1)]; moita(-1.95,-.85,.38,5,seed=1); moita(1.95,-.8,.34,4,seed=3)
    if f>=1: g=grp((-3.0,-.7,0)); [tube([(0,0,.95),(math.cos(a)*.5,math.sin(a)*.5,.02)],.06,MAD2,None,g) for a in(-1.6,.5,2.6)]; ball((0,0,1.35),.42,OURO,None,g); tube([(math.cos(a*.5236)*.66,math.sin(a*.5236)*.5,1.35+math.sin(a*.5236)*.22) for a in range(12)],.05,'#fff0c4',None,g,fecha=True); ball((.62,-.2,1.5),.12,'#86afcf',None,g)
    if f>=2: casa(2.75,-.2,1.2,1.5,1.35,'#f1e8da'); janela(2.75,-.22,.8,.55,.5,flor=1); telhado(2.75,-.5,1.5,1.3,2.2,1.9,'#7486bb'); lanterna(1.3,-1.6,1.15)
def biblioteca(f):
    if f>=2: cone((2.75,.3,1.6),1.0,3.2,'#d99a82'); cone((2.75,.3,3.95),1.25,1.6,'#6f9a58',r2=.04,v=12); [janela(2.75,-.7,z,.42,.6) for z in(1.1,2.3)]; ball((2.75,.3,4.8),.12,OURO)
    casa(0,-1,1.5,4.0,2.6,'#e2a78f'); G=grupo(); r=random.Random(5)
    for i in range(34): x,z=r.uniform(-1.85,1.85),r.uniform(.35,2.45); (box((x,-1.01,z),(.26,.03,.11),'#cf8f77',G,b=0) if not(-1.6<x<-.55 and .7<z<2.1 or .55<x<1.6 and .7<z<2.1 or abs(x)<.6 and z<1.8) else None)
    for s in(-1,1):
        box((s*1.08,-1.03,1.4),(1.0,.12,1.25),'#fffaf0',b=.04); box((s*1.08,-1.08,1.4),(.84,.08,1.08),VID,b=0); I=novo_idx(); [box((s*1.08,-1.13,z),(.84,.05,.05),MAD2,I,b=0) for z in(1.05,1.5)]
        for z in(1.2,1.65): [box((s*1.08-.32+i*.13,-1.14,z-.0),(.1,.05,.24+.04*(i%2)),['#e3798a','#86afcf','#f2c14e','#86a86b','#a07bb7'][(i*3+int(z*5))%5],None,b=0) for i in range(6)]
    [cone((s*.62,-1.35,.95),.1,1.75,'#fffaf0') for s in(-1,1)]; empena(0,-1.6,1.85,2.45,1.7,.7,'#6f9a58',cor_par='#fffaf0'); porta(0,-1.05,.85,1.5,'#8a6a4e'); telhado(0,-1.35,1.85,2.6,4.2,4.6,'#7ba862'); chamine(1.3,.5,3.6,1.1,'#d9a184')
    g=placa(0,-1.0,3.45,'',lambda k,g,I:[box((s*.13,-.1,0),(.24,.05,.32),'#c25a6c',I,g,(0,0,s*10),b=0) for s in(-1,1)],s=1.2); moita(-2.2,-1.3,.36,4,seed=11)
    if f>=1: g=grp((-3.0,-.9,0)); box((0,0,.75),(1.1,.45,1.5),MAD,None,g); [box((0,-.2,z),(.94,.1,.55),'#6b4a34',None,g,b=0) for z in(.42,1.07)]; [box((-.36+i*.145,-.27,z),(.11,.08,.42+.05*(i%2)),['#e3798a','#86afcf','#f2c14e','#86a86b','#a07bb7','#fff6df'][(i+int(z*3))%6],None,g,b=0) for z in(.38,1.03) for i in range(6)]
    if f>=1: moita(2.15,-1.35,.33,4,seed=12)
def pomar(f):
    cone((0,-.5,.08),2.6,.2,'#b98866').scale=(1,.5,1); [cone((x,.3,1.5),.09,3.0,MAD2) for x in(-2.3,-.77,.77,2.3)]; [cone((0,.3,z),.06,4.8,MAD,rot=(0,90,0)) for z in(1.0,1.9,2.8)]; I=novo_idx(); r=random.Random(6)
    for i in range(26): x=-2.4+i*.19; ball((x,.15+.1*math.sin(i*2),2.75+.28*math.sin(i*1.7)),r.uniform(.3,.46),VERDE if i%3 else '#a3c988',I)
    for i in range(12): x=-2.2+i*.4; ball((x,.1,1.95+.2*math.sin(i*2.1)),r.uniform(.2,.32),VERDE2,I+500)
    for x,z in((-1.9,2.35),(-1.1,2.7),(-.4,2.3),(.35,2.65),(1.05,2.3),(1.8,2.6),(-1.5,1.7),(1.45,1.65),(.0,1.75))[:6+f*2]: ball((x,-.28,z),.24,'#9a72b5'); ball((x-.07,-.48,z+.08),.05,'#e6d5f0')
    for x,z in((-1.45,3.05),(.7,3.1),(2.15,2.95)): [ball((x+math.cos(q*1.0472)*.13,-.2,z+math.sin(q*1.0472)*.13),.09,'#fffaf0',(K:=700+int(x*9))) for q in range(6)]; ball((x,-.3,z),.09,'#a07bb7')
    for i in range(11): x=-2.1+.42*i; y=-.75-.35*(i%2); ball((x,y,.28),(.24,.2,.18),VERDE2); ball((x+.1,y-.2,.22),(.12,.1,.15),'#e3606e'); (ball((x-.13,y-.18,.2),(.1,.09,.13),'#e3606e') if i%2 else None)
    if f>=1: caixote(3.0,-.9,['#9a72b5','#e3606e','#f2c14e']); barril(-3.05,-.7,s=.8,agua=1)
    if f>=2: casa(-3.3,.3,1.5,1.5,1.4,'#f7ead2'); porta(-3.3,.25,.55,1.0,'#a37a55'); empena(-3.3,.2,1.35,2.3,1.5,1.3,'#e3606e',cor_par='#f7ead2'); lanterna(2.7,-.3)
def casinha(f):
    I=novo_idx(); tube([(0,.2,0),(-.08,.2,1.2),(.05,.2,2.4),(0,.2,3.4)],.72,'#a8805a',I,rs=[1.25,.9,.85,1.0]); [tube([(s*.5,.1,.6),(s*1.0,-.1,.18),(s*1.6,-.25,.04)],.24,'#a8805a',I,rs=[1,.8,.3]) for s in(-1,1)]; tube([(0,-.3,.6),(.1,-.9,.12),(.2,-1.2,.02)],.25,'#a8805a',I,rs=[1,.8,.3]); [tube([(0,.2,2.5),(s*.9,.2,3.2),(s*2.0,.3,4.0)],.26,'#a8805a',I) for s in(-1,1)]
    J=novo_idx(); [ball(p,r,c,J) for p,r,c in(((-2.3,.9,4.4),1.15,VERDE),((2.35,.9,4.5),1.2,VERDE),((-1.3,1.3,5.8),1.3,'#a3c988'),((1.3,1.3,5.9),1.35,'#a3c988'),((0,1.5,6.6),1.2,'#a9d08e'),((-2.9,.6,3.6),.75,VERDE2),((2.95,.6,3.7),.75,VERDE2))]
    box((0,-.1,3.0),(4.2,2.3,.18),MAD); [box((-1.9+i*.42,-1.26,3.0),(.03,.03,.18),MAD2,902,b=0) for i in range(10)]; I2=novo_idx(); [cone((x,-1.15,3.35),.05,.6,MADC,I2) for x in(-2.0,-1.5,-1.0,1.7,2.0)]; [tube([(a,-1.15,3.6),(b,-1.15,3.6)],.05,MADC,I2) for a,b in((-2.05,-.9),(1.65,2.05))]
    casa(0,-.7,.9,2.7,1.6,'#fdf3e0',z=3.1,base=False); vigas(0,-.72,2.7,1.6,z=3.1); porta(.6,-.76,.65,1.15,'#a37a55',z=3.1); janela(-.6,-.74,4.0,.62,.55,flor=1); telhado(0,-1.1,1.3,4.6,6.05,3.3,'#d2687a'); chamine(.95,.2,5.3,.95,'#d9a184')
    prisma([(0,-.24),(-.24,.04),(-.16,.19),(0,.08),(.16,.19),(.24,.04)],.08,'#fff6ea',None,None,(0,-.95,5.35),b=0)
    K=novo_idx(); a,b=(1.25,-1.3,3.05),(1.75,-1.9,.02); [tube([(a[0]+o,a[1],a[2]),(b[0]+o,b[1],b[2])],.05,MADC,K) for o in(0,.55)]; [tube([(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k-.03,a[2]*(1-k)),(a[0]+(b[0]-a[0])*k+.55,a[1]+(b[1]-a[1])*k-.03,a[2]*(1-k))],.045,MADC,K) for k in(.12,.27,.42,.57,.72,.87)]
    if f>=1: [tube([(x,-.7,3.0),(x,-.7,.95)],.02,'#6b5440') for x in(-1.65,-.95)]; box((-1.3,-.7,.92),(.85,.32,.09),'#e3798a'); moita(-2.6,-.7,.38,5,seed=13)
    if f>=2: bandeirolas((-2.05,-1.2,3.0),(1.2,-1.2,3.0),8,queda=.25); [ball((x,-.35,z),.13,VID) for x,z in((-2.5,3.9),(-1.9,4.7),(2.0,4.8),(2.6,4.1),(-1.6,5.7),(1.7,5.8))]; lanterna(2.7,-.9)
def sorvete(f):
    if f>=2: casa(2.5,-.3,1.3,1.7,1.5,'#fdeaf0'); janela(2.55,-.32,.9,.6,.55,flor=1); telhado(2.5,-.65,1.6,1.45,2.4,2.1,'#a9dcc4')
    casa(0,-.9,1.4,3.5,2.0,'#fff6ea'); G=grupo(); [box((-1.6+i*.4,-.92,.5),(.2,.03,.9),'#f7c6d3',G,b=0) for i in range(9)]; box((0,-1.05,1.3),(2.5,.14,.95),'#f7a9bd',b=.05); box((0,-1.1,1.3),(2.25,.1,.75),VID,b=0); box((0,-1.3,.85),(2.8,.55,.12),'#fffaf0')
    [ball((-.9+i*.45,-1.25,1.02),.17,c) for i,c in enumerate(('#f7a9bd','#fff1cf','#a9dcc4','#c9a7e0','#b98866'))]; toldo(-1.85,1.85,-.85,2.25,'#a9dcc4',.95,.4,n=9); box((0,.25,2.12),(3.8,2.6,.2),'#fffaf0'); 
    cone((0,.1,2.95),.5,1.4,'#e6b36a',r2=1.0); [tube([(-.9+i*.36,-.0-math.sqrt(max(0,.9-(-.9+i*.36)**2*.9)),3.55),(-.5+i*.2,-.45,2.4)],.02,'#c98f4a',903) for i in range(6)]; ball((-.42,.05,4.0),.72,'#f7a9bd'); ball((.48,.1,4.0),.72,'#fff1cf'); ball((.02,-.1,4.65),.7,'#a9dcc4'); ball((.05,-.2,5.42),.2,'#d9485a'); tube([(.05,-.2,5.5),(.2,-.2,5.8)],.03,VERDE2); cone((.7,.2,5.0),.1,1.1,'#c98f4a',rot=(0,28,0))
    if f>=1: moita(-2.1,-1.0,.36,5,seed=21); [cone((x,-1.9,.32),.22,.1,c) for x,c in((-1.0,'#f7a9bd'),(1.0,'#a9dcc4'))]; [cone((x,-1.9,.15),.05,.3,MAD2) for x in(-1.0,1.0)]
    if f>=2: bandeirolas((-1.85,-1.8,1.95),(1.85,-1.8,1.95),0); lanterna(-2.7,-.6)
def flor(f):
    if f>=2: horta_=grp((2.7,.2,0),(0,0,0),.62); box((0,0,.9),(2.6,1.7,1.4),'#cfe8ef',None,horta_); [box((x,-.88,.95),(.09,.06,1.5),'#ffffff',905,horta_,b=0) for x in(-1.25,-.42,.42,1.25)]; empena(0,-.85,1.6,2.6,2.6,1.7,'#dff0f5',cor_par='#cfe8ef',par=horta_)
    casa(0,-.9,1.4,3.4,2.2,'#eaf3dc'); vigas(0,-.92,3.4,2.2,cor='#7ba05f'); porta(-.75,-.95,.8,1.4,'#7ba05f',vidro=1); janela(.75,-.94,1.25,1.0,.85,'#7ba05f',flor=1); toldo(-1.75,1.75,-.9,2.3,'#c9a7e0',.7,.35,n=9); telhado(0,-1.25,1.75,2.3,3.8,4.0,'#e59ab0'); I=novo_idx(); r=random.Random(31)
    for i in range(12): a=i/11; ball((-1.95+3.9*a,-1.28,2.35+.12*math.sin(i*2)),r.uniform(.17,.27),VERDE,I); ball((-1.95+3.9*a+.05,-1.5,2.4+.1*math.sin(i*3)),.1,r.choice(['#fff6df','#f7a9bd','#c9a7e0','#f2c14e']))
    for i,(x,y) in enumerate(((.2,-1.7),(.75,-1.75),(1.3,-1.7),(1.85,-1.5))[:3+(f>0)]):
        cone((x,y,.22),.2,.42,['#e3a08a','#86afcf','#fffaf0','#f2c14e'][i],r2=.26); ball((x,y,.55),(.27,.24,.2),VERDE2); [ball((x+math.cos(q*1.2566)*.17,y-.14,.62+math.sin(q*1.2566)*.13),.09,['#f7a9bd','#c9a7e0','#e3606e','#fff6df'][i]) for q in range(5)]
    if f>=1: g=grp((-2.6,-1.1,0)); box((0,0,.55),(1.0,.55,.35),MAD,None,g); [cone((x,-.3,.25),.24,.07,MAD2,None,g,(90,0,0)) for x in(-.3,.3)]; [ball((-.35+.23*i,-.1,.85+.1*(i%2)),.19,c,None,g) for i,c in enumerate(('#f7a9bd','#fff6df','#c9a7e0','#f2c14e'))]
    if f>=2: tube([(-1.9,-2.2,0),(-1.9,-2.1,2.1),(-.75,-2.15,2.75),(.4,-2.1,2.1),(.4,-2.2,0)],.09,'#fffaf0'); K=novo_idx(); [ball((-.75+1.15*math.cos(a),-2.2,1.75+1.0*math.sin(a)),.17,[VERDE,'#f7a9bd','#fff6df'][i%3],K+i) for i,a in enumerate([j*.349 for j in range(10)])]
def carta(f):
    if f>=2: cone((-2.45,.3,1.7),.85,3.4,'#dbe8f2'); cone((-2.45,.3,4.1),1.12,1.4,'#5c7fa8',r2=.04,v=12); cone((-2.45,-.58,2.6),.45,.1,'#fffaf0',rot=(90,0,0)); tube([(-2.45,-.66,2.6),(-2.45,-.66,2.92)],.03,'#4a3a2e'); tube([(-2.45,-.66,2.6),(-2.25,-.66,2.5)],.03,'#4a3a2e')
    casa(0,-.9,1.4,3.6,2.1,'#e6eff6'); vigas(0,-.92,3.6,2.1,cor='#5c7fa8'); porta(-.8,-.95,.8,1.4,'#d9485a'); janela(.75,-.94,1.2,.95,.75,'#5c7fa8',flor=f>=1); telhado(0,-1.3,1.8,2.1,3.7,4.2,'#6d92bd'); chamine(-1.1,.4,3.1,1.0)
    g=grp((0,-1.38,2.98)); box((0,0,0),(1.3,.14,.85),'#fffaf0',None,g); prisma([(-.6,.38),(.6,.38),(0,-.1)],.06,'#f0e2c6',None,g,(0,-.09,0),b=0); prisma([(0,-.15),(-.15,.02),(-.1,.12),(0,.05),(.1,.12),(.15,.02)],.06,'#d9485a',None,g,(0,-.15,-.02),b=0)
    c=grp((2.25,-1.35,0)); box((0,0,.62),(.72,.55,1.05),'#d9485a',None,c); cone((0,0,1.15),.36,.55,'#d9485a',None,c,(90,0,0)); box((0,-.29,1.08),(.45,.04,.09),'#4a3a2e',None,c,b=0); box((0,-.29,.68),(.4,.04,.3),'#fffaf0',None,c,b=0); box((0,0,.08),(.85,.68,.16),PED2,None,c)
    if f>=1: moita(-2.05,-1.4,.34,5,seed=41); [box((3.0+.05*i,-.9,.18+.32*i),(.7-.1*i,.5,.3),c) for i,c in enumerate(('#c99a6b','#d9b48a','#b98a5e'))]
    if f>=2: tube([(1.75,.2,3.7),(1.75,.2,4.7)],.045,MAD2); prisma([(0,0),(.75,0),(.6,.2),(.75,.4),(0,.4)],.04,'#f2c14e',None,None,(1.78,.2,4.2),b=0); lanterna(-1.65,-1.6,1.2)
def arte(f):
    if f>=2: casa(-2.45,-.3,1.3,1.8,1.6,'#fff3dc'); janela(-2.45,-.32,.95,.9,.6,flor=1); telhado(-2.45,-.65,1.6,1.55,2.5,2.2,'#86afcf')
    casa(0,-.9,1.5,3.6,2.4,'#fffaf0'); vigas(0,-.92,3.6,2.4); porta(-.95,-.95,.8,1.4,'#86afcf'); box((.65,-.94,1.35),(1.7,.12,1.35),MAD2,b=.04); box((.65,-.99,1.35),(1.5,.08,1.15),VID,b=0); I=novo_idx(); [box((x,-1.04,1.35),(.05,.03,1.15),MAD2,I,b=0) for x in(.15,.65,1.15)]
    telhado(0,-1.3,1.9,2.4,4.05,4.2,'#f0a35e'); g=grp((0,-1.0,3.45),(35,0,0)); box((0,0,.12),(1.5,1.0,.12),MAD2,None,g); box((0,0,.17),(1.3,.82,.12),VID,None,g,b=0); [ball((x,-.93,z),(r,.04,r*.9),c) for x,z,r,c in((-1.5,1.9,.17,'#e3606e'),(-1.35,1.6,.1,'#f2c14e'),(1.62,.55,.15,'#86a86b'),(-.4,2.0,.12,'#c9a7e0'))]
    p=grp((0,-1.62,2.35)); ball((0,0,0),(.62,.08,.42),'#e0b98a',None,p); [ball((x,-.09,z),.1,c,None,p) for x,z,c in((-.33,.05,'#e3606e'),(-.1,.2,'#f2c14e'),(.17,.18,'#86a86b'),(.36,0,'#86afcf'),(-.1,-.17,'#c9a7e0'))]
    if f>=1: e=grp((2.5,-1.1,0)); [tube([(x*.2,0,2.0),(x*.5,(.4 if x==0 else 0),0)],.05,MAD2,None,e) for x in(-1,0,1)]; box((0,-.1,1.35),(1.0,.08,.85),'#fffdf6',None,e,b=.02); box((0,-.15,1.2),(.88,.02,.4),'#a7d5e8',None,e,b=0); ball((.2,-.15,1.55),(.12,.02,.12),'#f2c14e',None,e); moita(-2.0,-1.35,.34,5,seed=51)
    if f>=2: bandeirolas((-1.8,-1.65,2.3),(1.8,-1.65,2.3),9,queda=.2); [cone((3.1+.35*i,-1.5,.2),.15,.36,c) for i,c in enumerate(('#e3606e','#f2c14e'))]
def termas(f):
    g=grp((0,-1.75,0)); cone((0,0,.05),2.6,.12,PED2,None,g).scale=(1,.62,1); cone((0,0,.1),2.3,.1,'#a5dbe4',None,g,b=0).scale=(1,.6,1); cone((-.1,.05,.13),1.7,.07,'#c3ebee',None,g,b=0).scale=(1,.55,1); r=random.Random(9)
    for i in range(14): a=i*.449; ball((math.cos(a)*2.45,math.sin(a)*1.5,.16),(r.uniform(.24,.36),.24,.2),r.choice([PED,PED2,'#e8dfd0','#b9ac9a']),None,g)
    casa(0,.3,1.9,3.8,1.8,'#fbf1dd',z=.1); vigas(0,.28,3.8,1.8,z=.1); G=grupo(); [box((x,.26,.95),(.62,.06,1.5),VID,b=0) for x in(-1.35,-.65,.65,1.35)]; I=novo_idx(); [box((x,.21,z),(.62,.03,.04),MAD2,I,b=0) for x in(-1.35,-.65,.65,1.35) for z in(.5,.95,1.4)]
    [prisma([(-.3,0),(.3,0),(.27,-.75),(-.27,-.75)],.05,c,None,None,(x,.16,1.75),b=0) for x,c in((-.16,'#c9606f'),(.16,'#c9606f'))]; telhado(0,-.15,2.3,1.85,3.05,4.6,'#6f9a8a',passo=.55); telhado(0,.55,1.7,3.0,3.75,2.6,'#6f9a8a',passo=.55)
    [tube([(s*2.35,0,1.92),(s*2.65,-.1,2.2)],.09,'#557d6e') for s in(-1,1)]
    if f>=1: 
        for x in(2.9,3.2,3.05): tube([(x,-.4,0),(x+.05,-.4,1.3),(x+.15,-.4,2.6)],.06,'#8fb874'); 
        K=novo_idx(); [ball((3.1+a,-.5,z),(.35,.08,.1),'#75a05c',K,rot=(0,q,0)) for a,z,q in((-.3,2.3,20),(.35,2.0,-25),(.4,2.6,-15),(-.3,1.7,25))]; s=grp((-2.85,-.9,0)); box((0,0,.15),(.6,.5,.3),PED,None,s); cone((0,0,.55),.14,.5,PED,None,s); box((0,0,.95),(.5,.45,.35),VID,None,s); cone((0,0,1.25),.5,.3,PED2,None,s,r2=.1,v=4)
    if f>=2: moita(-3.2,.2,.42,6,seed=61,cor='#a3c988'); [ball((x,-1.9,.24),(.17,.15,.12),'#f7d774') for x in(.9,)]; ball((.98,-1.95,.4),.1,'#f7d774'); lanterna(2.35,-1.0,1.1)
def camp(f):
    """f: 0 apagada, 1..3 acesa"""
    for i in range(10): a=i*.628; ball((math.cos(a)*1.2,math.sin(a)*1.2,.12),(.33,.27,.24),PED if i%2 else PED2)
    cone((0,0,.03),1.1,.06,'#8f8378',b=0); [cone((math.cos(a)*.35,math.sin(a)*.35,.24),.13,1.3,MAD2 if f else '#8c7f73',rot=(0,68,math.degrees(a))) for a in(.3,2.4,4.5)]
    if f>=1:
        def tenda(x,y,c,s):
            g=grp((x,y,0),(0,0,-8 if x>0 else 8),s); prisma([(-1.2,0),(1.2,0),(0,1.95)],2.0,c,None,g,(0,1,0),b=.03); prisma([(-.42,0),(.42,0),(0,1.55)],.06,shade(c,-.3),None,g,(0,-.02,0),b=0); tube([(0,0,1.95),(0,0,2.3)],.04,MAD2,None,g); prisma([(0,0),(.35,.1),(0,.2)],.03,OURO,None,g,(0,0,2.1),b=0)
        tenda(-3.3,.9,'#86afcf',.95)
        if f>=2: tenda(3.3,.9,'#e3798a',.95)
        if f>=3: tenda(-1.55,2.6,'#e9b24f',.8); lanterna(1.7,1.5,1.3)
        [cone((x,y,.24),.24,1.5,MAD,rot=(0,90,r)) for x,y,r in((2.2,-1.1,24),)]; [cone((2.2+.68,-1.1+.3,.24),.19,.05,'#ecd3a6',rot=(0,90,24),b=0)]
TODAS=dict(sopa=sopa,padaria=padaria,horta=horta,lenha=lenha,pesca=pesca,violao=violao,soneca=soneca,cafe=cafe,cinema=cinema,balao=balao,observatorio=observatorio,biblioteca=biblioteca,pomar=pomar,casinha=casinha,sorvete=sorvete,flor=flor,carta=carta,arte=arte,termas=termas)
