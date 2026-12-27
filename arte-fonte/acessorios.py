"""Chapéus e coisas de rosto: cada um é renderizado sozinho (a cabeça só tapa o que fica atrás) em 4 ângulos.
O jogo cola na cabeça de qualquer gato, em qualquer quadro."""
import sys; sys.path.insert(0,'.')
from gatos_render import *
from herois import HR,hp,sobre
import json,time
from casas import shade
BH=[-34,-46,68,62]; VIS=[-20,-8,8,24]; PXA=3
anel=lambda rx,ry,z,n=12: [(math.cos(t*2*math.pi/n)*rx,math.sin(t*2*math.pi/n)*ry,z) for t in range(n)]
OURO='#f2c14e'
def domo(c,rx=1.06,ry=.94,rz=.62,z=.3,I=41,g=None):
    d=ball((0,0,z),(rx,ry,rz),c,I,g,seg=36)
    for v in d.data.vertices: v.co.z=max(v.co.z,0)
    return d
def aba(rx,z,c,g,I=42,h=.09,ry=None,b=.03): e=cone((0,0,z),rx,h,c,I,g,b=b,v=40); e.scale=(1,(ry or rx*.9)/rx,1); return e
def estrela(r,c,I,g,loc,rot=(0,0,0),e=.06): return prisma([(math.cos(math.pi/2+i*.6283)*(r if i%2==0 else r*.45),math.sin(math.pi/2+i*.6283)*(r if i%2==0 else r*.45)) for i in range(10)],e,c,I,g,loc,rot,b=.01)
def florzinha(loc,r,c,g,I,m=OURO):
    for q in range(5): ball((loc[0]+math.cos(q*1.2566)*r*.75,loc[1],loc[2]+math.sin(q*1.2566)*r*.75),(r*.6,r*.35,r*.6),c,I,g)
    ball((loc[0],loc[1]-r*.35,loc[2]),(r*.42,r*.25,r*.42),m,I+1,g)
def H(z=.5,rx=-8,g=None,y=.04,ry=0,x=0): return grp((x,y,z),(rx,ry,0),1,g)
def palha(g): h=H(.5,-8,g); aba(1.5,.02,'#efd08a',h); domo('#e8c27a',.86,.78,.62,.02,41,h); tube(anel(.87,.79,.16),.08,'#e3798a',43,h,fecha=True); florzinha((.62,-.62,.2),.17,'#fffaf0',h,44)
def pescador(g): h=H(.45,-8,g); e=cone((0,0,.02),1.38,.34,'#6f9a58',42,h,r2=1.0,v=36); e.scale=(1,.9,1); domo('#7ba862',.98,.88,.6,.12,41,h); tube(anel(.99,.89,.2),.05,'#56793f',43,h,fecha=True)
def gorro(g): h=H(.42,-10,g); domo('#86afcf',1.08,.97,.78,.05,41,h); tube(anel(1.08,.97,.08),.16,'#fbf3e3',42,h,fecha=True); ball((0,0,.92),.24,'#fbf3e3',43,h)
def boina(g): h=H(.78,-8,g,.04,12,.05); ball((.06,0,.1),(1.02,.9,.3),'#c25a6c',41,h); ball((.05,0,.4),.09,'#c25a6c',41,h)
def obra(g): h=H(.45,-6,g); aba(1.2,.03,'#e9b24f',h,41,.08,1.15); domo('#f2c14e',1.04,.94,.72,.04,41,h); tube([(0,-.95,.14),(0,-.62,.6),(0,0,.78),(0,.6,.6)],.1,'#e9b24f',42,h)
def coroa(g):
    h=H(.72,-6,g,-.02); cone((0,0,.1),.58,.26,OURO,41,h,r2=.62)
    for t in range(6): a=t*1.0472+.52; cone((math.cos(a)*.55,math.sin(a)*.52,.4),.24,.5,OURO,41,h,r2=.05,b=0,v=12); ball((math.cos(a)*.55,math.sin(a)*.52,.68),.08,'#fffaf0',43,h)
    ball((0,-.6,.12),.1,'#e3606e',42,h)
def tiara(g):
    h=H(.62,-4,g,-.3); tube([(-.72,.3,-.08),(-.4,-.18,.06),(0,-.34,.12),(.4,-.18,.06),(.72,.3,-.08)],.06,'#f6d98a',41,h)
    for x,q in((-.36,.2),(0,.34),(.36,.2)): cone((x,-.3+abs(x)*.35,.14+q*.5),.12,q,'#f6d98a',41,h,r2=.03,b=0)
    ball((0,-.4,.22),.09,'#f7a9bd',42,h)
def laco(g):
    h=grp((.55,-.42,.72),(0,28,0),1,g)
    for s in(-1,1): ball((s*.27,0,0),(.27,.13,.2),'#e3798a',41,h,(0,s*18,0))
    ball((0,-.06,0),(.12,.12,.13),'#c25a6c',42,h)
def noel(g): h=H(.5,-8,g); tube(anel(1.0,.9,0),.16,'#fffaf3',42,h,fecha=True); domo('#d9485a',.98,.88,.5,0,41,h); tube([(0,0,.25),(.05,0,.72),(.45,-.05,1.05),(1.0,-.1,.7)],.5,'#d9485a',41,h,rs=[1.35,1,.6,.25]); ball((1.05,-.12,.6),.22,'#fffaf3',43,h)
def chef(g):
    h=H(.62,-6,g); cone((0,0,.18),.8,.42,'#fffdf8',41,h,r2=.82)
    for a in range(7): ball((math.cos(a*.8976)*.5,math.sin(a*.8976)*.45,.62),(.44,.42,.38),'#fffdf8',42,h)
    ball((0,0,.8),(.6,.55,.34),'#fffdf8',42,h)
def policia(g): h=H(.5,-8,g); e=cone((0,0,.3),.92,.36,'#3f5f8f',41,h,r2=1.18,v=36); e.scale=(1,.9,1); ball((0,0,.48),(1.17,1.05,.2),'#4a6da3',41,h); tube(anel(.94,.85,.12),.09,'#2b3d5c',42,h,fecha=True); e=ball((0,-.86,.02),(.7,.42,.07),'#2b3340',43,h,(14,0,0)); estrela(.2,OURO,44,h,(0,-1.0,.38),(-14,0,0))
def bombeiro(g): h=H(.45,-6,g); e=aba(1.25,.03,'#c9414f',h,42,.08,1.3); domo('#d9485a',1.0,.92,.74,.04,41,h); tube([(0,-.92,.14),(0,-.6,.6),(0,0,.8),(0,.6,.6)],.09,'#c9414f',42,h); prisma([(-.24,-.22),(.24,-.22),(.28,.14),(0,.32),(-.28,.14)],.1,OURO,43,h,(0,-.92,.38),(-16,0,0)); ball((0,-1.0,.4),(.09,.05,.12),'#e3606e',44,h)
def enfermeiro(g): h=H(.74,-10,g,-.1); prisma([(-.62,0),(.62,0),(.74,.42),(-.74,.42)],.5,'#fffdf8',41,h,(0,-.1,0),b=.06); [box((0,-.38,.22),s,'#e3606e',42,h,b=0) for s in((.28,.04,.09),(.09,.04,.28))]
def mago(g): h=H(.5,-8,g); aba(1.45,.02,'#6a5aa8',h,42); tube([(0,0,0),(0,0,.55),(.08,.02,1.05),(.38,.0,1.5)],.86,'#7d6cc0',41,h,rs=[1.02,.72,.38,.08]); tube(anel(.84,.76,.14),.08,OURO,43,h,fecha=True); estrela(.17,OURO,44,h,(-.25,-.66,.52),(-22,0,0)); estrela(.12,OURO,45,h,(.28,-.52,.8),(-22,0,0))
def pirata(g):
    h=H(.52,-8,g); domo('#3f3a44',.95,.85,.55,.02,41,h); prisma([(-1.35,.0),(-.7,-.12),(0,-.16),(.7,-.12),(1.35,0),(1.0,.5),(.45,.72),(0,.8),(-.45,.72),(-1.0,.5)],.16,'#4a4450',42,h,(0,-.72,.08),(-6,0,0),b=.05)
    ball((0,-.86,.42),(.2,.06,.19),'#fffaf0',43,h); [ball((s*.07,-.92,.43),(.045,.03,.055),'#3f3a44',44,h) for s in(-1,1)]; [tube([(-.26*s,-.86,.14),(.26*s,-.88,.28)],.035,'#fffaf0',43,h) for s in(-1,1)]
def cartola(g): h=H(.62,-8,g,.04,8,.05); aba(1.08,.0,'#3f3a44',h,41); cone((0,0,.5),.68,1.0,'#4a4450',41,h,r2=.76,b=.05); cone((0,0,.2),.715,.24,'#c25a6c',42,h,r2=.73,b=.02)
def detetive(g):
    h=H(.46,-8,g); domo('#b08d62',1.05,.94,.72,.04,41,h); ball((0,-.9,.04),(.62,.4,.08),'#94734b',42,h,(16,0,0)); ball((0,.9,.04),(.62,.4,.08),'#94734b',42,h,(-16,0,0))
    [ball((s*.98,0,.2),(.13,.36,.34),'#94734b',43,h) for s in(-1,1)]; ball((0,0,.8),.1,'#94734b',44,h); [tube([(x,-.92+abs(x)*.25,.2),(x*.8,-.62,.56),(x*.3,0,.76)],.03,'#94734b',1245,h) for x in(-.5,0,.5)]
def formatura(g): h=H(.5,-6,g); domo('#3a4260',1.0,.9,.42,.02,41,h); box((0,0,.52),(1.75,1.55,.1),'#46507a',42,h,(0,0,38),.02); ball((0,0,.6),.08,OURO,43,h); tube([(0,0,.6),(.6,-.62,.6),(.86,-.86,.4),(.88,-.88,.1)],.035,OURO,43,h); cone((.88,-.88,.0),.08,.24,OURO,43,h,r2=.03)
def bone(g): h=H(.46,-8,g); domo('#e3606e',1.05,.94,.7,.04,41,h); ball((0,-1.02,.05),(.72,.5,.08),'#c9414f',42,h,(10,0,0)); ball((0,0,.76),.09,'#fffaf0',43,h); ball((0,-.86,.36),(.24,.08,.22),'#fffaf0',44,h)
def flores(g):
    h=H(.62,-8,g); tube(anel(.92,.8,0),.08,'#86a86b',41,h,fecha=True)
    for i in range(9): a=-math.pi+ i*math.pi/8; florzinha((math.cos(a)*.96,math.sin(a)*.86,.05),.2,['#f7a9bd','#fffaf0','#c9a7e0','#f2d06b'][i%4],h,42+i*2,'#f2c14e' if i%4!=3 else '#e3798a')
def coelho(g):
    tube([(-1.02,.0,.3),(-.75,0,.72),(0,0,.96),(.75,0,.72),(1.02,0,.3)],.07,'#fffaf0',41,g)
    for s in(-1,1): tube([(s*.4,0,.85),(s*.46,0,1.3),(s*.56,-.04,1.75)],.22,'#fffdf8',42,g,rs=[.8,1.05,.5]); tube([(s*.4,-.18,.98),(s*.46,-.2,1.3),(s*.54,-.2,1.6)],.11,'#f7b6c4',1246,g,rs=[.6,1,.5])
def fone(g): tube([(-1.12,0,-.02),(-.95,0,.62),(-.4,0,1.0),(.4,0,1.0),(.95,0,.62),(1.12,0,-.02)],.09,'#5c5f73',41,g); [ball((s*1.1,-.04,-.05),(.2,.36,.36),'#e3798a',42,g) for s in(-1,1)]
def viking(g): h=H(.45,-6,g); domo('#aab2bd',1.05,.94,.74,.04,41,h); tube(anel(1.06,.95,.08),.1,'#b98a5e',42,h,fecha=True); tube([(0,-.95,.1),(0,-.62,.58),(0,0,.78)],.08,'#b98a5e',42,h); [tube([(s*.98,-.05,.32),(s*1.32,-.08,.42),(s*1.45,-.1,.85)],.2,'#fbf3e3',43,h,rs=[1,.8,.15]) for s in(-1,1)]
def sapo(g): h=H(.42,-8,g); domo('#97c46a',1.1,.98,.76,.02,41,h); [(ball((s*.52,-.36,.78),.28,'#97c46a',42,h),ball((s*.54,-.56,.82),(.18,.12,.19),'#fffdf8',43,h),ball((s*.55,-.66,.82),(.09,.06,.11),'#3a2c26',44,h)) for s in(-1,1)]; tube([(-.34,-.98,.24),(0,-1.04,.16),(.34,-.98,.24)],.03,'#5f824b',1247,h); [ball((s*.62,-.84,.24),(.12,.05,.07),'#f4a6a6',1248,h) for s in(-1,1)]
def cogumelo(g): h=H(.5,-8,g); domo('#e5636f',1.42,1.26,.85,.02,41,h); cone((0,0,.0),1.3,.1,'#fbf3e3',42,h,b=.03).scale=(1,.89,1); [ball((x,y,z),r,'#fffaf0',43,h) for x,y,z,r in((-.55,-.88,.45,.2),(.35,-1.0,.36,.16),(.05,-.72,.72,.2),(.85,-.55,.5,.17),(-.95,-.35,.5,.15),(-.2,-.2,.88,.15))]
def melancia(g): h=H(.44,-8,g); domo('#7ab068',1.12,1.0,.8,.02,41,h); [tube([(math.cos(a)*1.12,math.sin(a)*1.0,.06),(math.cos(a)*.86,math.sin(a)*.77,.56),(0,0,.83)],.07,'#4f7f45',1249,h,rs=[1.2,1,.3]) for a in[-3.14+i*.52 for i in range(7)]]; tube(anel(1.12,1.0,.03),.07,'#eef4d8',43,h,fecha=True)
def festa(g): h=H(.74,-8,g,.0,-10,-.1); cone((0,0,.5),.52,1.05,'#86afcf',41,h,r2=.03,b=0); [tube([(math.cos(a)*r,math.sin(a)*r-.02,z) for a in[-2.9,-2.2,-1.57,-.9,-.24]],.05,OURO,42,h) for r,z in((.46,.14),(.3,.46),(.15,.78))]; ball((0,0,1.06),.17,'#e3798a',43,h)
def antenas(g): tube([(-1.02,.0,.3),(-.75,0,.72),(0,0,.95),(.75,0,.72),(1.02,0,.3)],.05,'#5c5f73',41,g); [tube([(s*.4,-.05,.86),(s*.52,-.1,1.2),(s*.72,-.12,1.45)],.07,'#b9dc4c',42,g) for s in(-1,1)]; [ball((s*.76,-.12,1.55),.22,'#b9dc4c',42,g) for s in(-1,1)]
def cowboy(g):
    h=H(.52,-8,g); e=aba(1.5,.02,'#a8714a',h,42,.09)
    for v in e.data.vertices: v.co.z+=abs(v.co.x)**2*.16
    domo('#b98a5e',.82,.74,.74,.05,41,h); tube(anel(.84,.75,.16),.08,'#6b4a34',43,h,fecha=True); estrela(.15,OURO,44,h,(0,-.84,.26),(-10,0,0))
def bandana(g): h=H(.36,-10,g); domo('#e3606e',1.11,.95,.66,.0,41,h); [ball((x,y,z),.075,'#fffaf0',1251,h) for x,y,z in((-.6,-.74,.22),(-.2,-.86,.3),(.25,-.84,.32),(.65,-.68,.26),(0,-.55,.52),(-.45,-.42,.52),(.45,-.42,.52))]; [ball((1.12,.1,z),(.16,.1,.14),'#c9414f',42,h) for z in(.06,-.12)]
def astronauta(g): h=H(.42,-6,g); domo('#f4f6fa',1.2,1.06,.84,.0,41,h); tube(anel(1.2,1.06,.05),.1,'#c9d2de',42,h,fecha=True); e=ball((0,-.62,.32),(.72,.5,.26),'#7cb7de',43,h,(-20,0,0)); [ball((s*1.2,0,.12),(.14,.26,.26),'#e3606e',44,h) for s in(-1,1)]; tube([(.62,.2,.7),(.72,.2,1.1)],.04,'#8b97a3',45,h); ball((.72,.2,1.16),.1,'#e3606e',45,h)
def aviador(g): h=H(.36,-8,g); domo('#8a5a3a',1.12,1.0,.72,.0,41,h); [ball((s*1.08,.02,-.22),(.18,.38,.44),'#8a5a3a',41,h) for s in(-1,1)]; tube(anel(1.13,1.01,.28),.05,'#5c4030',42,h,fecha=True); [cone((s*.36,-1.0,.42),.29,.14,OURO,43,h,(68,0,s*16)) and cone((s*.375,-1.08,.45),.22,.1,'#a7d5e8',44,h,(68,0,s*16),b=0) for s in(-1,1)]
def coquinho(g): h=H(.76,-4,g); ball((0,0,.12),(.5,.46,.3),'#8a6a4e',41,h); [tube([(0,0,.3),(math.cos(a)*.45,math.sin(a)*.4,.62),(math.cos(a)*.95,math.sin(a)*.8,.36)],.13,'#86b868',42+i,h,rs=[.6,1.1,.15]) for i,a in enumerate((-2.7,-1.9,-1.2,-.4,.6,2.4))]
def pena(g): h=H(.5,-6,g); tube(anel(1.0,.88,.0),.09,'#c25a6c',41,h,fecha=True); [ball((x*.9,.45,.62+q),(.13,.05,.5),c,42+i,h,(0,x*36,0)) for i,(x,q,c) in enumerate(((-.7,0,'#86afcf'),(-.35,.12,'#f2c14e'),(0,.17,'#e3798a'),(.35,.12,'#86a86b'),(.7,0,'#c9a7e0')))]
def gorro_g(g): import herois; herois.chapeu(g,False)
def boina_n(g): import herois; herois.chapeu(g,True)
# --- rosto ---
def arm(g,pts,r,c,I=1210,off=.13):
    for s in(-1,1):
        cx,cz=s*.45,-.05; tube([(cx+x,hp(cx+x*.8,cz+z*.8)[1]-off,cz+z) for x,z in pts],r,c,I,g,fecha=True); tube([(s*.74,hp(s*.74,0)[1]-off+.02,.02),(s*1.04,-.42,.05),(s*1.1,0,.07)],r*.85,c,I,g)
    y=hp(.13,0)[1]-off; tube([(-.13,y,.04),(0,y-.03,.09),(.13,y,.04)],r*.9,c,I,g)
redondo=[(math.cos(t*.7854)*.33,math.sin(t*.7854)*.33) for t in range(8)]
quad=[(-.35,.28),(0,.3),(.35,.28),(.37,.02),(.34,-.24),(0,-.26),(-.34,-.24),(-.37,.02)]
def lente(g,pts,c,I=1220):
    for s in(-1,1):
        cx,cz=s*.45,-.05; y=hp(cx,cz)[1]-.09; p=ball((cx,y,cz),(.33,.05,.29) if pts is redondo else (.35,.05,.27),c,I,g,(0,0,s*24))
def oculos(g): arm(g,redondo,.036,'#6b5440')
def quadrado(g): arm(g,quad,.036,'#4a3a2e')
def escuros(g): lente(g,quad,'#3a3540'); arm(g,quad,.05,'#2c2831'); [ball(hp(s*.45-.1,.07,.17),(.09,.02,.035),'#8b8796',1230,g,(0,-28,0)) for s in(-1,1)]
def coracao(g):
    for s in(-1,1):
        cx=s*.45; y=hp(cx,-.05)[1]-.13; prisma([(0,-.34),(-.36,.02),(-.33,.24),(-.17,.31),(0,.18),(.17,.31),(.33,.24),(.36,.02)],.07,'#e3606e',1220,g,(cx,y,-.05),(0,0,s*22),b=.02); ball((cx-.13,y-.06,.1),(.07,.03,.05),'#fbd3da',1230,g); tube([(s*.78,y+.06,.05),(s*1.04,-.42,.06),(s*1.1,0,.07)],.032,'#c9414f',1210,g)
    tube([(-.12,-1.02,.05),(.12,-1.02,.05)],.034,'#c9414f',1210,g)
def cilios(g): [tube([hp(s*(.45+a),-.05+b,.035),hp(s*(.45+a*1.36),-.05+b*1.26,.05)],.017,'#2e2320',1210,g,rs=[1,.5]) for s in(-1,1) for a,b in((.1,.27),(.2,.2),(.26,.1))]
def tapaolho(g): ball(hp(.45,-.05,.03),(.3,.07,.29),'#3a3540',1220,g,(0,0,22)); tube(sobre([(-.98,.3),(-.5,.42),(0,.36),(.35,.12)],.1),.03,'#3a3540',1210,g); tube(sobre([(.68,.05),(.9,.12),(1.05,.16)],.03),.03,'#3a3540',1210,g)
def monoculo(g): cx=.45; tube([(cx+x,hp(cx+x*.8,-.05+z*.8)[1]-.12,-.05+z) for x,z in redondo],.045,OURO,1210,g,fecha=True); tube([(.76,-.78,-.1),(.95,-.72,-.4),(.86,-.72,-.72)],.018,OURO,1210,g)
def bigode(g): [tube(sobre([(s*.02,-.43),(s*.16,-.39),(s*.34,-.47),(s*.5,-.34)],.05),.075,'#4a3a2e',1220,g,rs=[.6,1.1,.8,.2]) for s in(-1,1)]
def palhaco(g): ball(hp(0,-.31,.08),.15,'#e3606e',1220,g); ball(hp(-.04,-.27,.22),(.04,.03,.03),'#fbd3da',1230,g)
EXTRA=[gorro_g,boina_n]
CHAP=[palha,pescador,gorro,boina,obra,coroa,laco,noel,chef,policia,bombeiro,enfermeiro,mago,pirata,cartola,detetive,formatura,bone,flores,tiara,coelho,fone,viking,sapo,cogumelo,melancia,festa,antenas,cowboy,bandana,astronauta,aviador,coquinho,pena]
ROST=[oculos,quadrado,escuros,coracao,cilios,tapaolho,monoculo,bigode,palhaco]
def main():
    t0=time.time(); iniciar(); camera(BH,PXA*2,elev=18,u=17,amostras=8); L=CHAP+ROST+EXTRA; so=sys.argv[1].split(',') if len(sys.argv)>1 else None
    cel=[]; W,Hh=BH[2]*PXA,BH[3]*PXA
    for f in L:
        if so and f.__name__ not in so: continue
        for v in VIS:
            limpar(); G=grp((0,0,0),(4,0,v)); cb=ball((0,0,0),HR,'cabeca',999,G,seg=48); f(G); P=passes(); hat=(P['o']!=999)&(P['o']>0)&(P['al']>.5)
            Q=dict(P); Q['o']=np.where(hat,np.where(P['o']<1000,P['o'],P['o']),0); Q['al']=hat.astype('f4'); im=compor(Q,{'cabeca':'#4a3a2e','verde':'#b9dc4c','gorro_g':'#3a475c','gorro_g2':'#4d5d78'},linhas(Q,ext=.34 if f in ROST else .72,inter=.4,fino=.26),(74,58,46))
            cel.append(reduzir(im))
    s=folha(cel,4); 
    if so: salvar(s,'/tmp/ref/chap.png'); 
    else: salvar(s,f'{OUT}/chapeus.webp',90); json.dump(dict(box=BH,vis=VIS,ids=[f.__name__ for f in L],n=len(CHAP)),open('/tmp/ref/meta_chap.json','w'))
    print('chapeus',len(cel),time.time()-t0)
if __name__=='__main__': main()
