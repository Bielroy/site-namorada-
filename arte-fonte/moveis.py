"""Móveis e enfeites dos cômodos (4 cores cada), árvores novas, casa dos gatinhos e máquina de brindes."""
import sys; sys.path.insert(0,'.')
from casas import *
from gatos_render import OUT,folha
from acessorios import anel,estrela,florzinha
import json,time
CORES=[('#e8909f','#c96f80'),('#8fb4d4','#6c93b5'),('#97bd7f','#78a062'),('#efc465','#d2a243')]
A,B='m1','m2'; BR='#fffaf0'; CIN='#cfd6de'; ESC='#5c5550'
def pes(xs,ys,h,c=MAD2,r=.07): [cone((x,y,h/2),r,h,c,None) for x in xs for y in ys]
def cama(w=2.0):
    box((0,0,.42),(w,3.0,.42),MAD,b=.08); box((0,1.45,.95),(w+.16,.18,1.5),MAD,b=.1); box((0,-1.45,.55),(w+.1,.16,.6),MAD,b=.08); box((0,.0,.72),(w-.12,2.8,.3),BR,b=.12); box((0,-.42,.84),(w-.02,1.95,.28),A,b=.12); box((0,.5,.96),(w,.34,.12),B,b=.05)
    n=1 if w<2.5 else 2; [ball((x,1.0,1.02),(.62,.34,.2),BR) for x in((0,) if n==1 else(-.72,.72))]; pes((-w*.42,w*.42),(-1.3,1.3),.25)
def cama_casal(): cama(3.1); prisma([(0,-.2),(-.2,.03),(-.14,.16),(0,.07),(.14,.16),(.2,.03)],.05,'#e3606e',None,None,(0,1.33,1.35),b=0)
def beliche():
    for z in(.45,2.0): box((0,0,z),(2.0,2.8,.24),MAD,b=.05); box((0,0,z+.2),(1.86,2.66,.2),BR,b=.08); box((0,-.4,z+.28),(1.92,1.8,.18),A if z<1 else B,b=.08); ball((0,.95,z+.36),(.55,.3,.16),BR)
    [box((x,y,1.45),(.16,.16,2.9),MAD2) for x in(-1.0,1.0) for y in(-1.4,1.4)]; box((0,-1.4,2.4),(2.0,.08,.12),MAD2); [box((.62,-1.52,z),(.6,.08,.1),MAD2) for z in(.7,1.15,1.6)]; [box((x,-1.52,1.2),(.09,.09,1.7),MAD2) for x in(.32,.92)]
def berco(): box((0,0,.45),(1.7,1.2,.16),MAD); ball((0,0,.6),(.75,.5,.16),A); ball((-.45,.1,.75),(.3,.25,.14),BR); [box((x,y,.7),(.07,.07,.7),BR) for x in(-.8,-.4,0,.4,.8) for y in(-.58,.58)]; [box((0,y,1.05),(1.75,.1,.1),MAD) for y in(-.58,.58)]; [tube([(x,-.7,.12),(x,0,.02),(x,.7,.12)],.07,MAD2) for x in(-.75,.75)]
def sofa(w=3.4):
    box((0,.1,.45),(w,1.4,.55),A,b=.16); box((0,.72,1.05),(w,.42,1.25),A,b=.2); [box((s*(w/2-.02),.05,.75),(.42,1.5,.85),B,b=.19) for s in(-1,1)]; n=2 if w>2.4 else 1
    [box(((i-(n-1)/2)*(w-.5)/n,-.02,.82),((w-.55)/n,1.15,.24),A,b=.1) for i in range(n)]; pes((-w*.42,w*.42),(-.5,.6),.2)
    if n==2: box((-w*.27,.3,1.2),(.6,.22,.55),BR,rot=(-12,14,0),b=.1); box((w*.27,.3,1.2),(.6,.22,.55),B,rot=(-12,-14,0),b=.1)
def poltrona(): sofa(1.9)
def puff(): ball((0,0,.45),(.85,.8,.5),A); ball((0,-.05,.82),(.5,.46,.18),B); ball((0,0,1.0),.08,A)
def mesa_centro(): cone((0,0,.62),1.15,.14,MAD,b=.05).scale=(1,.72,1); pes((-.7,.7),(-.35,.35),.6); cone((.3,-.1,.78),.13,.18,A,r2=.16); ball((-.35,.05,.76),(.3,.22,.07),BR); [ball((-.35+x,.02,.86),.09,c) for x,c in((-.12,'#d9a35e'),(.05,'#f7a9bd'),(.16,'#d9a35e'))]
def mesa_jantar():
    cone((0,0,1.05),1.5,.14,MAD,b=.05).scale=(1,.75,1); cone((0,0,.5),.16,1.0,MAD2); cone((0,0,.08),.6,.12,MAD2); cone((0,0,1.14),1.05,.04,A,b=0).scale=(1,.7,1)
    [cone((x,y,1.2),.28,.05,BR,r2=.32) for x,y in((-.7,-.1),(.7,-.1),(0,.35))]; cone((0,-.25,1.3),.1,.28,'#a9d3c4',r2=.13); florzinha((0,-.3,1.6),.16,'#f7a9bd',None,700)
def cadeira(): box((0,0,.62),(.85,.8,.13),MAD); box((0,.0,.72),(.78,.74,.12),A,b=.06); [box((x,y,.3),(.1,.1,.6),MAD2) for x in(-.35,.35) for y in(-.32,.32)]; [box((x,.36,1.1),(.1,.1,.95),MAD2) for x in(-.35,.35)]; box((0,.36,1.35),(.75,.08,.36),MAD)
def estante():
    box((0,.18,1.6),(2.1,.12,3.2),MAD2); [box((s*1.02,0,1.6),(.12,.6,3.2),MAD) for s in(-1,1)]; [box((0,0,z),(2.1,.6,.12),MAD) for z in(.1,.85,1.6,2.35,3.14)]; r=random.Random(3)
    for z in(.16,.91,1.66,2.41):
        x=-.88
        while x<.7:
            if r.random()<.14: ball((x+.18,-.05,z+.22),.2,r.choice(['#86a86b','#f7a9bd',OURO])); x+=.5; continue
            w=r.uniform(.12,.2); hh=r.uniform(.4,.56); box((x+w/2,-.02,z+hh/2),(w,.4,hh),r.choice([A,B,'#fff0c4','#c9a7e0','#a7d5e8','#e3798a']),b=.02); x+=w+.015
def roupeiro(): box((0,0,1.7),(2.2,1.0,3.2),MAD,b=.08); [box((s*.52,-.52,1.75),(.96,.08,2.8),A,b=.05) for s in(-1,1)]; [box((s*.52,-.57,1.75),(.66,.04,2.4),B,b=.03) for s in(-1,1)]; [ball((s*.12,-.6,1.7),.08,OURO) for s in(-1,1)]; box((0,0,3.36),(2.4,1.15,.16),MAD2); pes((-.95,.95),(-.35,.35),.16)
def comoda(): box((0,0,.85),(2.0,.95,1.4),MAD,b=.08); [box((0,-.48,z),(1.76,.08,.36),A,b=.04) for z in(.45,.88,1.3)]; [ball((x,-.55,z),.065,OURO) for x in(-.4,.4) for z in(.45,.88,1.3)]; pes((-.85,.85),(-.35,.35),.15); cone((-.55,0,1.7),.14,.28,'#a9d3c4',r2=.18); florzinha((-.55,-.05,2.05),.18,'#f7a9bd',None,710); box((.45,.1,1.8),(.5,.07,.5),OURO,rot=(-10,0,0)); box((.45,.05,1.8),(.38,.05,.38),BR,rot=(-10,0,0),b=0)
def escrivaninha(): box((0,0,1.12),(2.3,1.0,.12),MAD); box((.75,0,.58),(.7,.9,1.05),MADC); [box((.75,-.47,z),(.56,.05,.4),A) for z in(.35,.8)]; pes((-1.0,),(-.4,.4),1.1); box((-.2,.2,1.55),(.95,.08,.62),ESC); box((-.2,.14,1.55),(.82,.04,.5),'#a7d5e8',b=0); box((-.2,-.2,1.2),(.7,.24,.04),CIN); cone((.75,.1,1.3),.13,.26,B,r2=.15); [tube([(.75,.1,1.3),(.75+x,.08,1.66)],.025,c) for x,c in((-.06,'#f2c14e'),(.02,'#e3606e'),(.1,'#86a86b'))]
def geladeira(): box((0,0,1.65),(1.45,1.15,3.1),A,b=.16); box((0,-.56,2.55),(1.32,.08,1.1),A,b=.08); box((0,-.56,1.1),(1.32,.08,1.65),A,b=.08); [box((-.5,-.66,z),(.09,.08,h),BR,b=.03) for z,h in((2.4,.5),(1.5,.7))]; prisma([(0,-.14),(-.14,.02),(-.1,.11),(0,.05),(.1,.11),(.14,.02)],.05,'#e3606e',None,None,(.3,-.63,2.7),b=0); box((.25,-.63,1.6),(.36,.03,.42),BR,rot=(0,6,0),b=0); ball((.25,-.65,1.62),(.09,.02,.09),'#f4a35c'); pes((-.55,.55),(-.4,.4),.14,ESC)
def fogao(): box((0,0,.85),(1.6,1.15,1.55),BR,b=.08); box((0,-.58,.72),(1.2,.06,.8),B,b=.05); box((0,-.62,.74),(.9,.04,.5),'#5c5a66',b=.03); tube([(-.5,-.68,1.2),(.5,-.68,1.2)],.045,CIN); [ball((x,-.6,1.45),.08,A) for x in(-.55,-.2,.2,.55)]; box((0,.5,1.85),(1.6,.12,.5),BR); [cone((x,-.05,1.65),.28,.05,ESC) for x in(-.4,.4)]; cone((.4,-.05,1.86),.32,.38,A,r2=.35); ball((.4,-.05,2.07),(.33,.33,.07),B); ball((.4,-.05,2.17),.07,OURO)
def pia(): box((0,0,.75),(2.0,1.05,1.4),MADC,b=.06); [box((s*.48,-.54,.72),(.86,.06,1.05),A,b=.04) for s in(-1,1)]; [ball((s*.12,-.6,.85),.06,OURO) for s in(-1,1)]; box((0,0,1.5),(2.12,1.15,.14),BR,b=.04); ball((0,-.05,1.55),(.55,.34,.06),'#a7d5e8'); tube([(0,.38,1.55),(0,.38,2.05),(0,.1,2.12),(0,.02,1.95)],.06,CIN); cone((.72,.15,1.75),.11,.34,B,r2=.08)
def armario(): box((0,0,.75),(2.2,1.05,1.4),MADC,b=.06); [box((x,-.54,.72),(.64,.06,1.05),A,b=.04) for x in(-.72,0,.72)]; [ball((x+.2,-.6,.9),.055,OURO) for x in(-.72,0,.72)]; box((0,0,1.5),(2.32,1.15,.14),MAD,b=.04); cone((-.65,0,1.8),.2,.5,'#f2d9a8',r2=.2); cone((-.65,0,2.08),.22,.1,B); cone((-.15,.05,1.74),.16,.38,'#f7c6b0'); cone((-.15,.05,1.96),.18,.09,B); ball((.55,-.05,1.72),(.4,.32,.2),'#d9a35e')
def tv(): box((0,.05,.5),(2.6,.8,.8),MAD,b=.06); [box((s*.62,-.37,.5),(1.1,.06,.55),MADC) for s in(-1,1)]; [ball((s*.62,-.43,.5),.055,OURO) for s in(-1,1)]; box((0,.1,1.72),(2.1,.3,1.35),A,b=.12); box((0,-.07,1.76),(1.72,.06,1.02),'#a7d5e8',b=.05); ball((-.35,-.12,1.62),(.3,.03,.26),'#fffaf0'); ball((.4,-.12,1.95),(.17,.03,.17),OURO); [tube([(0,.1,2.4),(s*.5,.1,2.95)],.03,ESC) for s in(-1,1)]; pes((-1.1,1.1),(-.2,.3),.14)
def abajur(): cone((0,0,.06),.5,.12,MAD2); cone((0,0,1.3),.06,2.5,MAD2); cone((0,0,2.7),.72,.85,A,r2=.42,b=.03); cone((0,0,2.3),.735,.1,B); ball((0,0,2.24),(.4,.38,.1),'jan')
def criado(): box((0,0,.55),(.95,.8,.9),MAD,b=.06); box((0,-.41,.6),(.78,.05,.36),A,b=.03); ball((0,-.46,.6),.06,OURO); cone((0,0,1.08),.2,.1,MAD2); cone((0,0,1.22),.05,.25,MAD2); cone((0,0,1.55),.42,.48,B,r2=.26); ball((0,0,1.32),(.24,.22,.06),'jan')
def planta(): cone((0,0,.35),.42,.65,A,r2=.55); cone((0,0,.66),.58,.12,B); I=novo_idx(); [tube([(0,0,.6),(math.cos(a)*.45,math.sin(a)*.35,1.3+z),(math.cos(a)*.95,math.sin(a)*.7,1.15+z)],.17,'#86b06b' if i%2 else '#75a05c',I+i,rs=[.5,1.2,.15]) for i,(a,z) in enumerate(((-2.7,.1),(-2.1,.45),(-1.5,.2),(-.9,.5),(-.3,.05),(.7,.6),(2.3,.6),(1.5,.9)))]
def cacto(): cone((0,0,.3),.4,.55,A,r2=.5); ball((0,0,1.15),(.42,.4,.8),'#86b06b',I:=novo_idx()); [tube([(s*.3,0,.95+q),(s*.72,0,1.0+q),(s*.74,0,1.45+q)],.17,'#86b06b',I) for s,q in((-1,.1),(1,-.1))]; florzinha((.05,-.12,2.0),.2,'#f7a9bd',None,720); [tube([(x,-.36,.7),(x*1.05,-.4,1.2),(x,-.3,1.7)],.018,'#5f824b',1300) for x in(-.2,0,.2)]
def girassol(): cone((0,0,.32),.4,.6,A,r2=.48); tube([(0,0,.6),(.05,0,1.4),(0,-.05,2.1)],.07,'#75a05c'); [ball((s*.3,-.05,1.2+.2*s),(.3,.1,.14),'#86b06b',None,None,(0,s*-25,0)) for s in(-1,1)]; [ball((math.cos(q*.5236)*.42,-.12,2.2+math.sin(q*.5236)*.42),(.2,.08,.2),OURO,801) for q in range(12)]; ball((0,-.2,2.2),(.3,.14,.3),'#8a5a3a')
def arranhador():
    box((0,0,.1),(2.0,1.5,.2),A,b=.06); [cone((x,y,h/2),.17,h,'#e0c49a') for x,y,h in((-.6,.2,2.6),(.6,.1,1.5))]; [tube(anel(.175,.175,z),.02,'#b98a5e',1310,None,fecha=True).__setattr__('location',(x,y,0)) for x,y,h in((-.6,.2,2.6),(.6,.1,1.5)) for z in[.35+i*.22 for i in range(int((h-.4)/.22))]]
    cone((-.6,.2,2.7),.75,.2,B,b=.08); tube([(p[0]-.6,p[1]+.2,p[2]) for p in anel(.7,.68,2.86)],.12,A,None,None,fecha=True); cone((.6,.1,1.58),.65,.18,A,b=.07); tube([(-1.1,-.1,2.6),(-1.15,-.15,2.1)],.015,ESC); ball((-1.15,-.15,1.98),.15,'#e3606e')
def caixa(): box((0,0,.55),(1.6,1.2,1.0),'#d9b48a',b=.03); box((0,0,1.02),(1.4,1.0,.12),'#8a6a4e',b=0); [box((0,s*.78,1.0),(1.55,.5,.06),'#e6c8a0',rot=(s*-28,0,0),b=.01) for s in(-1,1)]; [box((s*.98,0,1.0),(.5,1.15,.06),'#e6c8a0',rot=(0,s*28,0),b=.01) for s in(-1,1)]; prisma([(0,-.2),(-.2,.03),(-.14,.16),(0,.07),(.14,.16),(.2,.03)],.03,A,None,None,(0,-.62,.5),b=0)
def aquario(): box((0,0,.55),(1.9,.9,1.0),MAD,b=.05); [box((s*.46,-.46,.55),(.82,.05,.75),A) for s in(-1,1)]; box((0,0,1.6),(1.75,.8,1.05),'#bfe3ef',b=.05); box((0,0,1.16),(1.77,.82,.16),'#efd9a8',b=.02); box((0,0,2.16),(1.85,.9,.12),B); [ball((x,-.42,z),(.2,.05,.13),c) for x,z,c in((-.4,1.6,'#f4a35c'),(.35,1.8,'#e3798a'),(.1,1.42,OURO))]; [prisma([(0,0),(.16,.12),(.16,-.12)],.05,c,None,None,(x,-.42,z),b=0) for x,z,c in((-.22,1.6,'#f4a35c'),(.53,1.8,'#e3798a'),(.28,1.42,OURO))]; [tube([(.7+x,-.4,1.2),(.66+x,-.4,1.5),(.74+x,-.4,1.8)],.04,'#75a05c') for x in(0,-.12)]
def lareira(): box((0,.1,1.0),(2.6,.9,2.0),PED,b=.08); [box((x,-.37,z),(.45,.04,.2),PED2,1320,b=.02) for x,z in((-1.0,.4),(-1.05,1.0),(-.95,1.6),(1.0,.55),(1.05,1.2),(.4,1.75),(-.3,1.75))]; prisma([(-.7,0),(.7,0),(.7,.8),(.45,1.2),(-.45,1.2),(-.7,.8)],.1,'#4a3a36',None,None,(0,-.4,.12),b=0); box((0,0,2.1),(2.9,1.15,.2),MAD); [cone((0,-.5,.25+.0*s),.11,.9,MAD2,rot=(0,90+s*10,0)) for s in(-1,1)]; [cone((x,-.5,.55+h/3),.2*h+.06,h,c,r2=.01,b=0) for x,h,c in((-.22,.6,'#f4a35c'),(.2,.65,'#f4a35c'),(0,.85,'#e3606e'))]; cone((0,-.58,.5),.15,.45,'jan',r2=.01,b=0); cone((-.95,0,2.4),.13,.4,A); ball((.0,0,2.38),(.22,.16,.22),B); cone((.95,0,2.4),.13,.4,A)
def banheira(): box((0,0,.6),(2.7,1.35,.85),BR,b=.32); box((0,0,.98),(2.85,1.5,.14),A,b=.06); ball((0,0,1.02),(1.15,.55,.1),'#a7d5e8'); r=random.Random(4); [ball((r.uniform(-.95,.95),r.uniform(-.4,.35),1.12),r.uniform(.13,.25),'#ffffff',J) for J in [novo_idx()] for _ in range(12)]; [ball((x,y,.16),.16,OURO) for x in(-1.0,1.0) for y in(-.5,.5)]; tube([(1.2,.3,1.0),(1.2,.3,1.45),(.95,.2,1.45)],.055,OURO); ball((-.4,-.2,1.32),(.17,.14,.14),OURO); ball((-.5,-.24,1.46),.1,OURO)
def areia(): box((0,0,.3),(1.6,1.2,.5),A,b=.1); box((0,0,.52),(1.4,1.0,.1),'#efd9a8',b=.02); tube([(-.8,-.6,.56),(.8,-.6,.56),(.8,.6,.56),(-.8,.6,.56)],.08,B,None,None,fecha=True) if False else None; box((0,.62,.9),(1.6,.12,.9),B,b=.08); tube([(.5,-.2,.6),(.7,-.3,1.1)],.05,BR)
def piano(): box((0,.2,1.15),(2.7,.75,2.1),A,b=.08); box((0,-.35,1.0),(2.7,.6,.18),B); box((0,-.4,1.12),(2.4,.42,.08),BR,b=.01); K=novo_idx(); [box((-1.05+i*.21,-.32,1.18),(.1,.26,.07),'#3a3540',K,b=0) for i in range(11) if i%7 not in(2,6)]; [box((s*1.22,-.45,.48),(.16,.16,.95),B) for s in(-1,1)]; box((0,-.2,1.75),(1.1,.05,.5),BR,rot=(-14,0,0),b=0); cone((0,-1.15,.55),.45,.14,MAD); cone((0,-1.15,.28),.08,.5,MAD2)
def vitrola(): box((0,0,.55),(1.4,1.0,.95),MAD,b=.06); box((0,0,1.12),(1.2,.9,.25),A,b=.05); cone((-.1,-.05,1.27),.42,.05,'#3a3540'); cone((-.1,-.05,1.3),.14,.03,'#e3606e',b=0); tube([(.42,.2,1.25),(.5,.25,1.7),(.25,.1,1.95)],.05,OURO); cone((-.02,-.12,2.1),.12,.75,OURO,r2=.58,rot=(52,-22,0),b=0); 
def pote(): cone((0,0,.16),.62,.32,A,r2=.5); ball((0,0,.32),(.45,.42,.14),'#b98a5e'); [ball((x,y,.42),.09,'#a37a55') for x,y in((-.2,-.1),(.1,.1),(.2,-.15),(-.05,-.2),(-.12,.15))]; prisma([(-.2,0),(0,.1),(.2,0),(.32,.1),(.32,-.1),(.2,0),(0,-.1)],.03,BR,None,None,(0,-.6,.16),b=0)
def novelos(): cone((0,0,.32),.6,.6,'#d9b48a',r2=.75); tube(anel(.75,.75,.62),.07,MAD,None,None,fecha=True); [ball((x,y,.72),.32,c) for x,y,c in((-.32,.05,A),(.32,.08,B),(0,-.28,OURO),(0,.35,'#c9a7e0'))]; tube([(.1,-.55,.7),(.5,-.8,.05),(.95,-.75,.04),(1.2,-.95,.04)],.03,OURO)
def bolinhas(): cone((0,0,.4),1.5,.75,A,b=.1).scale=(1,.72,1); r=random.Random(8); [ball((r.uniform(-1.05,1.05)*.95,r.uniform(-.6,.6),.8+r.uniform(0,.12)),.2,r.choice(['#e3798a',OURO,'#86afcf','#86a86b','#c9a7e0'])) for _ in range(34)]
def cabana(): [tube([(s*1.0,-.55,0),(0,.0,2.6)],.06,MAD2) for s in(-1,1)]; [tube([(s*1.0,.7,0),(0,.0,2.6)],.06,MAD2) for s in(-1,1)]; cone((0,.08,1.2),1.35,2.4,A,r2=.04,v=6,b=0).scale=(1,.75,1); prisma([(-.5,0),(.5,0),(0,1.55)],.08,'#5c4640',None,None,(0,-.98,.0),(-19,0,0),b=0); [prisma([(0,0),(s*.52,0),(0,1.6)][::s],.06,B,None,None,(s*.2,-1.04,.0),(-19,0,0),b=0) for s in(-1,1)]; bandeirolas((-.7,-.75,1.45),(.7,-.75,1.45),5,None,.18); ball((0,.02,2.66),.13,OURO)
def espelho(): ball((0,0,1.75),(.85,.1,1.35),A); ball((0,-.08,1.75),(.7,.06,1.18),'#cfe8f2'); tube([(-.35,-.15,1.5),(.1,-.15,2.3)],.04,'#ffffff',1330); [tube([(s*.4,-.2,0),(s*.55,.2,1.0)],.06,B) for s in(-1,1)]
def relogio_pe(): box((0,0,1.5),(.95,.65,2.9),A,b=.07); box((0,0,.15),(1.15,.8,.3),B); box((0,0,3.0),(1.15,.8,.2),B); cone((0,-.36,2.35),.38,.07,BR,rot=(90,0,0)); tube([(0,-.42,2.35),(0,-.42,2.6)],.03,ESC); tube([(0,-.42,2.35),(.15,-.42,2.25)],.03,ESC); box((0,-.33,1.2),(.6,.05,1.3),'#5c4640',b=0); tube([(0,-.38,1.75),(0,-.38,.95)],.025,OURO); ball((0,-.4,.85),(.15,.05,.15),OURO)
def lavadora(): box((0,0,.9),(1.5,1.2,1.7),BR,b=.1); cone((0,-.62,.82),.52,.1,A,rot=(90,0,0)); cone((0,-.67,.82),.38,.08,'#a7d5e8',rot=(90,0,0)); box((0,-.6,1.55),(1.35,.06,.22),B); [ball((x,-.65,1.55),.06,BR) for x in(-.5,-.3)]; ball((.35,0,1.9),(.42,.3,.2),A)
def urso(c='#c99a6b',tipo='urso',s=1.0):
    g=grp((0,0,0),(0,0,0),s); I=novo_idx(); cl=shade(c,.45); ball((0,0,.6),(.52,.46,.58),c,I,g); ball((0,-.3,.58),(.32,.22,.38),cl,I+1200,g); ball((0,-.02,1.42),(.58,.5,.5),c,J:=novo_idx(),g)
    if tipo=='urso': [ball((q*.42,0,1.82),.2,c,J,g) for q in(-1,1)]
    elif tipo=='coelho': [tube([(q*.22,0,1.75),(q*.28,0,2.2),(q*.36,-.04,2.5)],.15,c,J,g,rs=[.9,1.1,.6]) for q in(-1,1)]
    elif tipo=='gato': [cone((q*.36,0,1.86),.2,.4,c,J,g,rot=(0,q*22,0),r2=.03,b=0) for q in(-1,1)]
    elif tipo=='sapo': [ball((q*.3,-.12,1.86),.2,c,J,g) for q in(-1,1)]
    ball((0,-.44,1.3),(.22,.14,.16),cl,1310,g); ball((0,-.58,1.36),(.08,.05,.06),'#4a3a2e',1311,g); [ball((q*(.22 if tipo!='sapo' else .3),-.45 if tipo!='sapo' else -.28,1.52 if tipo!='sapo' else 1.9),(.06,.04,.08),'#3a2c26',1312,g) for q in(-1,1)]
    [ball((q*.36,-.36,.18),(.22,.3,.2),c,novo_idx(),g) for q in(-1,1)]; [ball((q*.5,-.12,.75),(.16,.2,.32),c,novo_idx(),g,(0,q*-28,0)) for q in(-1,1)]; tube([(math.cos(a*.5236)*.36,math.sin(a*.5236)*.32,1.0) for a in range(12)],.09,A,None,g,fecha=True); [ball((q*.14,-.38,.98),(.14,.07,.1),A,None,g) for q in(-1,1)]
def ursinho(): urso()
def ursao(): urso('#e8c9a4','urso',1.7)
def coelhinho(): urso('#fdf3ea','coelho')
def gatinho_pel(): urso('#cfcfcf','gato')
def sapinho_pel(): urso('#a3cc7c','sapo')
def baleia(): ball((0,0,.55),(.95,.7,.55),A); ball((0,-.12,.38),(.85,.62,.36),BR,1340) if False else None; tube([(.8,0,.5),(1.2,0,.75),(1.35,0,1.1)],.2,A,rs=[1.2,.8,.5]); [ball((1.35+q*.18,0,1.2),(.22,.12,.12),A,None,None,(0,q*-30,0)) for q in(-1,1)]; ball((-.5,-.6,.66),(.07,.05,.09),'#3a2c26',1341); ball((-.28,-.68,.5),(.11,.04,.07),'#f4a6a6',1342); [tube([(-.1,0,1.05),(-.1+q*.12,0,1.35),(-.1+q*.32,0,1.4)],.06,'#a7d5e8') for q in(-1,1)]
def foguete(): cone((0,0,1.1),.5,1.5,BR,r2=.42,b=.08); cone((0,0,2.15),.42,.7,A,r2=.03,b=0); cone((0,-.46,1.4),.2,.08,B,rot=(90,0,0)); cone((0,-.5,1.4),.14,.06,'#a7d5e8',rot=(90,0,0)); [prisma([(0,0),(q*.45,-.25),(q*.45,.1),(0,.6)][::q],.12,A,None,None,(q*.45,0,.35),b=.02) for q in(-1,1)]; cone((0,0,.2),.3,.3,OURO,r2=.2)
def arvorezinha():
    cone((0,0,.25),.32,.5,A,r2=.4); J=novo_idx(); r=random.Random(2)
    for k in range(4): q=1.05*(1-k/4.8); cone((0,0,.8+k*.5),q,.8,'#7ba862' if k%2 else '#6b9a58',J,r2=q*.25,b=.05,v=14); [ball((math.cos(a)*q*.92,math.sin(a)*q*.92,.5+k*.5),.1,r.choice(['#e3606e',OURO,'#86afcf','#fffaf0'])) for a in(-2.6,-1.9,-1.2,-.5)]
    estrela(.28,OURO,None,None,(0,0,2.9),e=.1)
def violao_m(): g=grp((0,0,0),(-10,8,0)); ball((0,0,.62),(.6,.18,.52),A,I:=novo_idx(),g); ball((0,0,1.2),(.44,.17,.4),A,I,g); cone((0,-.17,1.0),.17,.05,'#4a3a2e',None,g,(90,0,0),b=0); box((0,-.05,2.0),(.16,.1,1.4),MAD2,None,g); box((0,-.05,2.8),(.3,.12,.35),B,None,g); box((0,-.2,.6),(.36,.05,.08),MAD2,None,g)
# parede (y=0, centro da peça em z=0)
def janela_q(): janela(0,0,0,1.7,1.7,MAD); [box((s*.95,-.18,.0),(.5,.12,2.2),A,b=.06) for s in(-1,1)]; tube([(-1.35,-.2,1.2),(1.35,-.2,1.2)],.06,MAD2); box((0,-.18,1.08),(2.3,.12,.35),B,b=.06); box((0,-.15,-1.02),(2.0,.3,.12),MAD)
def janela_r(): cone((0,0,0),1.05,.14,A,None,None,(90,0,0)); cone((0,-.06,0),.86,.08,VID,None,None,(90,0,0),b=0); [box((0,-.12,0),s,A,1350,b=0) for s in((.08,.05,1.72),(1.72,.05,.08))]
def quadro(w,h,fig): box((0,0,0),(w+.24,.12,h+.24),MAD,b=.05); box((0,-.06,0),(w,.05,h),BR,b=0); fig(-.1)
def quadro_amor(): quadro(1.1,1.1,lambda y: prisma([(0,-.36),(-.36,.05),(-.25,.28),(0,.13),(.25,.28),(.36,.05)],.04,A,None,None,(0,y,0),b=0))
def quadro_paisagem(): quadro(1.9,1.2,lambda y:[box((0,y,.0),(1.9,.02,1.2),'#a7d5e8',1360,b=0),ball((-.55,y-.01,.28),(.17,.02,.17),OURO,1361),prisma([(-.95,-.6),(.5,-.6),(.35,-.3),(0,-.1),(-.4,-.02),(-.95,-.16)],.02,'#97bd7f',1362,None,(0,y-.02,0),b=0),prisma([(-.2,-.6),(.95,-.6),(.95,.02),(.6,.04),(.2,-.16)],.02,A,1363,None,(0,y-.05,0),b=0)])
def quadro_casal():
    def f(y):
        box((0,y,0),(1.6,.02,1.4),'#3f3a66',1360,b=0); [ball((x,y-.02,z),(.03,.01,.03),'#fff6c8',1361) for x,z in((-.6,.5),(.1,.58),(.6,.4),(-.2,.35),(.35,.2))]
        for s,cb in((-1,0),(1,1)):
            x=s*.33
            if cb: ball((x,y-.03,-.12),(.32,.02,.42),'#24201f',1365)
            ball((x,y-.04,-.18),(.26,.02,.22),'#b9dc4c',1366); ball((x,y-.035,-.02),(.27,.02,.14),'#24201f',1367) ; ball((x,y-.05,-.6),(.24,.02,.25),'#b9dc4c',1368); [ball((x+q*.1,y-.06,-.18),(.065,.01,.055),'#151214',1369) for q in(-1,1)]; [(tube([(x+q*.1,y-.05,.05),(x+q*.17,y-.05,.24)],.022,'#b9dc4c',1370),ball((x+q*.18,y-.05,.27),(.05,.01,.05),'#b9dc4c',1370)) for q in(-1,1)]
    quadro(1.6,1.4,f)
def quadro_peixe(): quadro(1.3,1.0,lambda y:[ball((-.08,y,0),(.38,.02,.2),A,1366),prisma([(.22,0),(.5,.2),(.5,-.2)],.03,A,1366,None,(0,y,0),b=0),ball((-.26,y-.02,.05),(.04,.01,.04),'#3a2c26',1367)])
def relogio(): cone((0,0,0),.7,.16,A,None,None,(90,0,0)); cone((0,-.08,0),.56,.06,BR,None,None,(90,0,0),b=0); [prisma([(0,0),(s*.4,.02),(s*.26,.4)][::s],.1,A,None,None,(s*.18,0,.5),b=.02) for s in(-1,1)]; tube([(0,-.14,0),(0,-.14,.34)],.035,ESC); tube([(0,-.14,0),(.24,-.14,-.1)],.035,ESC); ball((0,-.15,0),.06,'#e3606e')
def prateleira(): box((0,-.2,0),(2.4,.55,.12),MAD); [box((s*.9,-.12,-.16),(.1,.36,.22),MAD2) for s in(-1,1)]; cone((-.8,-.2,.24),.17,.36,A,r2=.22); [ball((-.8+x,-.22,.55+z),.17,'#86b06b',1380) for x,z in((-.13,0),(.13,.02),(0,.14))]; [box((-.2+i*.17,-.2,.32),(.14,.36,.52-.06*(i%2)),c) for i,c in enumerate((B,'#fff0c4','#c9a7e0'))]; ball((.75,-.2,.24),(.2,.17,.2),OURO)
def prateleira_gato(): box((0,-.35,0),(2.2,.8,.14),A,b=.06); [box((s*.8,-.15,-.24),(.12,.36,.4),MAD2) for s in(-1,1)]; [cone((s*.78,-.68,.12),.16,.28,A,r2=.03,b=0) for s in(-1,1)]
def bandeirinhas(): bandeirolas((-2.2,0,.4),(2.2,0,.4),11,None,.45)
def luzinhas(): tube([(-2.2+i*.55,-.02,.35-.4*math.sin(i*math.pi/8)) for i in range(9)],.025,'#5f824b'); [ball((-2.0+i*.4,-.05,.24-.4*math.sin((i*.4+.2)*math.pi/4.4)),(.1,.08,.14),['jan','#f7a9bd','#a7d5e8','#c4dfa8'][i%4]) for i in range(11)]
def porta_m(): porta(0,0,1.7,3.0,'m1',z=0); 
def trofeu(): box((0,-.1,-.45),(1.0,.3,.14),MAD); cone((0,-.15,0),.18,.5,OURO,r2=.42); [tube([(s*.36,-.15,.2),(s*.62,-.15,.1),(s*.25,-.15,-.1)],.045,OURO) for s in(-1,1)]; cone((0,-.15,-.3),.24,.12,A)
# tapetes (deitados)
def tapete_redondo(): cone((0,0,.02),1.9,.04,B,b=.01); cone((0,0,.04),1.6,.04,BR,b=0); cone((0,0,.06),1.3,.04,A,b=0); cone((0,0,.08),.6,.03,BR,b=0)
def tapete(): box((0,0,.02),(4.0,2.6,.05),B,b=.02); box((0,0,.04),(3.6,2.2,.05),A,b=.02); box((0,0,.06),(3.0,1.6,.05),BR,b=.02); box((0,0,.08),(2.6,1.2,.05),A,b=.02); [box((s*2.1,-1.2+i*.3,.02),(.22,.08,.03),BR,b=0) for s in(-1,1) for i in range(9)]
def _plano(pts,c,z,e=.04): prisma(pts,e,c,None,None,(0,0,z),(90,0,0),b=0) if False else prisma([(x,y) for x,y in pts],e,c,None,None,(0,0,z),(-90,0,0),b=0)
def tapete_coracao(): P=[(0,-1.5),(-.9,-.75),(-1.6,0),(-1.7,.65),(-1.3,1.15),(-.7,1.2),(0,.7),(.7,1.2),(1.3,1.15),(1.7,.65),(1.6,0),(.9,-.75)]; prisma(P,.05,B,None,None,(0,0,.03),(90,0,0),b=0); prisma([(x*.84,y*.84) for x,y in P],.05,A,None,None,(0,0,.07),(90,0,0),b=0)
def tapete_pata(): [cone((x,y,.03),r,.05,A,I,b=.01) for I in [novo_idx()] for x,y,r in((0,-.4,1.05),(-1.15,.45,.42),(-.45,1.05,.45),(.45,1.05,.45),(1.15,.45,.42))]
CHAO=[cama,cama_casal,beliche,berco,sofa,poltrona,puff,mesa_centro,mesa_jantar,cadeira,estante,roupeiro,comoda,escrivaninha,criado,geladeira,fogao,pia,armario,lavadora,tv,lareira,abajur,planta,cacto,girassol,arranhador,caixa,cabana,bolinhas,aquario,banheira,areia,piano,vitrola,violao_m,pote,novelos,espelho,relogio_pe,ursinho,ursao,coelhinho,gatinho_pel,sapinho_pel,baleia,foguete,arvorezinha]
PARE=[janela_q,janela_r,porta_m,quadro_amor,quadro_paisagem,quadro_casal,quadro_peixe,relogio,prateleira,prateleira_gato,bandeirinhas,luzinhas,trofeu]
TAP=[tapete_redondo,tapete,tapete_coracao,tapete_pata]
def limites():
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); X=[];Y=[]
    for o in bpy.data.objects:
        if o.type in('MESH','CURVE'):
            e=o.evaluated_get(dg)
            for q in e.bound_box: a=proj(e.matrix_world@Vector(q)); X.append(a[0]); Y.append(a[1])
    m=3; return [math.floor(min(X)-m),math.floor(min(Y)-m),math.ceil(max(X)-min(X)+2*m),math.ceil(max(Y)-min(Y)+2*m)]
INKN=(74,58,46)
def moveis(so=None):
    t0=time.time(); iniciar(); meta={}; PXM=5; tabs=[]
    for tipo,L in(('c',CHAO),('p',PARE),('t',TAP)):
        for f in L:
            if so and f.__name__ not in so: continue
            limpar(); casas_reset(); camera([-60,-80,120,120],1,elev=22,u=17); f(); Bx=limites(); camera(Bx,PXM*2,elev=22,u=17,amostras=8); P=passes(); L_=linhas(P,.72,.42,fino=.24); vs=[]
            usa=('m1' in MATS and (P['m']==MATS.index('m1')).any()) or ('m2' in MATS and (P['m']==MATS.index('m2')).any())
            for a,b in (CORES if usa else CORES[:1]):
                im=compor(P,{'jan':'#fff0bd','m1':a,'m2':b},L_,INKN)
                if tipo=='c':
                    h_=im.shape[0]; px2=PXM*2; al=im[...,3]>90; fim=np.where(al.any(1))[0].max(); q=np.where(al[max(0,fim-int(16*px2)):fim+1].any(0))[0]; x0,x1=q.min()/px2+Bx[0],q.max()/px2+Bx[0]; yb=fim/px2+Bx[1]
                    im=sombra(im,px2,Bx,[((x0+x1)/2,yb-4,(x1-x0)/2+3,5.5)],op=.17)
                vs.append(im)
            A_=vs[0][...,3]>6; ys=np.where(A_.any(1))[0]; xs=np.where(A_.any(0))[0]; px2=int(PXM*2); q=lambda a,b,lim:(max(0,a//px2*px2),min(lim//px2*px2,-(-(b+1)//px2)*px2))
            (y0,y1),(x0,x1)=q(ys.min(),ys.max(),A_.shape[0]),q(xs.min(),xs.max(),A_.shape[1]); vs=[reduzir(v[y0:y1,x0:x1]) for v in vs]; Bx=[int(Bx[0]+x0//px2),int(Bx[1]+y0//px2),int((x1-x0)//px2),int((y1-y0)//px2)]
            n=f.__name__; meta[n]=dict(b=Bx,t=tipo,v=len(vs)); im=np.concatenate(vs,1); tabs.append((n,vs[0]))
            if not so: salvar(im,f'{OUT}/mv_{n}.webp',86)
    if not so: json.dump(meta,open('/tmp/ref/meta_mov.json','w'))
    from PIL import Image; x=y=hh=0; o=Image.new('RGBA',(2400,1900),(245,234,214,255))
    for n,im in tabs:
        i=Image.fromarray(im)
        if x+i.width>2400: x=0; y+=hh; hh=0
        o.alpha_composite(i,(x,y)) if y+i.height<1900 else None; x+=i.width; hh=max(hh,i.height)
    o.save('/tmp/ref/moveis.png'); print('moveis',len(tabs),time.time()-t0,flush=True)
def casas_reset(): import casas; casas._g[0]=1000
# ---------- árvores novas ----------
def arv2(k):
    r=random.Random(k+20); I=novo_idx(); J=novo_idx(); F,F2='folha','folha2'
    if k==0: # ipê
        tube([(0,0,0),(-.05,0,.8),(.05,0,1.7)],.15,MAD2,I,rs=[1.3,.9,.8]); [tube([(0,0,1.2),(s*.4,0,1.7),(s*.7,0,2.1)],.08,MAD2,I) for s in(-1,1)]
        [ball((x,y,z),q,'flor',J) for x,y,z,q in((-.75,.05,2.25,.55),(.75,0,2.3,.58),(0,-.2,2.35,.65),(-.35,.1,2.85,.55),(.4,.05,2.85,.55))]; [ball((r.uniform(-.95,.95),-.6,r.uniform(2.0,2.9)),.09,'flor2') for _ in range(9)]; [ball((r.uniform(-.8,.8),r.uniform(-.5,.2),.03),(.09,.09,.03),'flor') for _ in range(8)]
    elif k==1: # palmeira
        tube([(0,0,0),(.12,0,1.0),(.02,0,2.0),(-.12,0,2.8)],.16,'#a8815a',I,rs=[1.25,1,.85,.75]); [tube([(.17-abs(z-1)*.08,-.13,z),(.0,-.17,z-.04),(-.15,-.12,z)],.02,'#7d5c3e',1300) for z in()]
        for i,a in enumerate((-3.0,-2.35,-1.57,-.8,-.15,.8,2.3)): tube([(-.12,0,2.8),(-.12+math.cos(a)*.75,math.sin(a)*.6,3.15),(-.12+math.cos(a)*1.25,math.sin(a)*1.0,2.45)],.24,F if i%2 else F2,novo_idx(),rs=[.35,1.15,.12])
        [ball((-.12+x,-.25,2.65),.15,'#8a5a3a') for x in(-.16,.14)]
    elif k==2: # salgueiro chorão
        tube([(0,0,0),(.06,0,.8),(0,0,1.6)],.2,MAD2,I,rs=[1.3,.9,.9]); ball((0,0,2.35),(1.0,.85,.75),F,J)
        for i in range(11): a=-3.1+i*.31; x,y=math.cos(a)*.95,math.sin(a)*.75; tube([(x*.6,y*.6,2.75),(x*1.05,y*1.05,2.2),(x*1.12,y*1.1,1.5),(x*1.08,y*1.08,.75+.25*(i%3))],.2,F if i%2 else F2,novo_idx(),rs=[.9,1,.8,.2])
    elif k==3: # araucária
        tube([(0,0,0),(0,0,1.5),(0,0,3.0)],.15,MAD2,I,rs=[1.3,1,.7])
        for z,R_,n in((3.15,1.0,9),(2.65,1.3,9)):
            for i in range(n): a=i*2*math.pi/n+z; tube([(0,0,z-.25),(math.cos(a)*R_*.7,math.sin(a)*R_*.55,z-.2),(math.cos(a)*R_,math.sin(a)*R_*.8,z+.15)],.05,MAD2,I); ball((math.cos(a)*R_,math.sin(a)*R_*.8,z+.22),(.32,.3,.24),F if i%2 else F2,novo_idx())
        ball((0,0,3.35),(.4,.38,.26),F,J)
    elif k==4: # jabuticabeira (frutinha no tronco)
        [tube([(0,0,0),(s*.12,0,.6),(s*.45,0,1.5)],.14,'#a88a6a',I,rs=[1.3,1,.8]) for s in(-1,1)]; [ball((x,y,z),q,F if q>.6 else F2,J) for x,y,z,q in((-.65,0,1.8,.6),(.65,0,1.8,.62),(0,-.2,1.85,.68),(-.3,.1,2.4,.6),(.35,.05,2.4,.6),(0,0,2.75,.45))]; [ball((s*(.05+k_*.33),-.17,.35+k_*1.0),.1,'#4a3350') for s in(-1,1) for k_ in(0,.25,.5,.75,1.0)]
    elif k==5: # bambuzal
        for i,(x,h,b) in enumerate(((-.6,2.7,-.1),(-.12,3.4,.0),(.36,3.0,.1),(.72,2.3,.16))):
            tube([(x,0,0),(x+b*.4,0,h*.5),(x+b,0,h)],.155,F2 if i%2 else F,novo_idx(),rs=[1,.95,.75]); [ball((x+b*(z/h),-.14,z),(.13,.05,.035),F if i%2 else F2,1300+i) for z in(.6,1.25,1.9) if z<h-.4]
            [ball((x+b*(q/h)+s_*.34,-.12,q),(.38,.12,.15),F,novo_idx(),None,(0,s_*24,0)) for q,s_ in((h*.97,1),(h*.86,-1))]
    elif k==6: # bananeira
        tube([(0,0,0),(0,0,.8),(.03,0,1.5)],.2,'#b9c98a',I,rs=[1.2,1,.8])
        for i,a in enumerate((-2.9,-2.2,-1.3,-.5,.1,1.4)): tube([(0,0,1.4),(math.cos(a)*.55,math.sin(a)*.45,2.35),(math.cos(a)*1.15,math.sin(a)*.9,1.9)],.3,F if i%2 else F2,novo_idx(),rs=[.3,1.05,.15])
        [ball((.3+.05*(j%2),-.35,1.35-j*.14),(.2-.02*j,.13,.1),OURO,K) for K in [novo_idx()] for j in range(3)]
    elif k==7: # cerejeira redonda / árvore de lanterninhas de fruta
        tube([(0,0,0),(-.1,0,.7),(.1,0,1.4)],.17,MAD2,I,rs=[1.3,.9,.9]); ball((0,0,2.2),(1.05,.9,.95),F,J); [ball((x,y,z),.15,'fruta') for x,y,z in((-.55,-.72,2.2),(.1,-.9,1.9),(.55,-.72,2.35),(-.15,-.8,2.65),(.75,-.4,1.8),(-.8,-.4,1.85))]
NA2=8
def arvores2(so=False):
    iniciar(); BT=[-34,-84,68,94]; px=2.4; est=json.load(open('pal_arv.json')); t0=time.time(); Ps=[]; camera(BT,px*2,elev=24,u=20,amostras=8)
    for k in range(NA2): limpar(); arv2(k); P=passes(); P['L']=linhas(P,1.0,.55,zlim=.2,fino=.3); Ps.append(P); print('arv',k,time.time()-t0,flush=True)
    FL=[('#f2c94c','#fbe28a'),('#e89ab8','#f7c6d6'),('#b795d6','#d6bfec'),('#fbf6ee','#ffffff'),('#f4a07a','#fbc6a8')]; FR=['#e3606e','#f4a35c','#f2c14e','#c25a9c','#e3798a']
    for e,(c1,c2,nv) in est.items():
        fr=[]
        for P in Ps:
            for i in range(5):
                im=compor(P,{'folha':c1[i],'folha2':c2[i],'flor':FL[i][0],'flor2':FL[i][1],'fruta':FR[i]},P['L']); im=sombra(im,px*2,BT,[(2,2,19,6)]); im=reduzir(im)
                if nv: nn=reduzir(neve(P,P['L'],px,2)); a=nn[...,3:]/255.; im=np.dstack([im[...,:3]*(1-a)+nn[...,:3]*a,np.maximum(im[...,3:],nn[...,3:])]).astype('u1')
                fr.append(im)
        salvar(folha(fr,5),f'{OUT}/arw_{e}.webp',86)
def lar():
    casa(0,-.2,2.2,4.6,2.6,'#fbeede'); empena(0,-.35,2.6,4.6,5.2,2.8,'#e8909f','#fbeede'); [cone((s*1.7,.2,4.15),.55,1.0,'#e8909f',r2=.05,b=0,rot=(0,s*18,0)) for s in(-1,1)]; [cone((s*1.7,.0,4.05),.33,.62,'#f7c6d0',r2=.04,b=0,rot=(0,s*18,0)) for s in(-1,1)]
    porta(0,-.25,1.1,1.75,'#b98a5e',vidro=True); janela(-1.5,-.25,1.35,.8,.8,flor=True); janela(1.5,-.25,1.35,.8,.8,flor=True); janela(0,-.4,3.3,.7,arco=True); chamine(1.4,1.2,3.6,1.4)
    prisma([(-.62,0),(0,.0),(.62,0),(.62,.3),(-.62,.3)],.1,MAD,None,None,(0,-.36,2.15),b=.03); prisma([(0,-.11),(-.11,.02),(-.08,.09),(0,.04),(.08,.09),(.11,.02)],.05,'#e3606e',None,None,(0,-.44,2.3),b=0); moita(-2.7,-.5,.5,6); moita(2.7,-.5,.5,6,seed=4); lanterna(-1.0,-1.2,1.3); [box((0,-.9-i*.5,.05),(.9-.1*i,.36,.08),PED) for i in range(3)]
def maquina():
    box((0,0,.75),(2.3,1.7,1.5),'#e8909f',b=.12); box((0,0,2.5),(2.1,1.5,2.0),'#cfeaf3',b=.05); [box((s*1.05,y,2.5),(.14,.14,2.1),'#c96f80') for s in(-1,1) for y in(-.76,.76)]; box((0,0,3.65),(2.4,1.8,.45),'#e8909f',b=.14); [cone((s*.75,0,4.05),.36,.55,'#e8909f',r2=.04,b=0,rot=(0,s*16,0)) for s in(-1,1)]; [cone((s*.75,-.14,4.02),.2,.36,'#f7c6d0',r2=.03,b=0,rot=(0,s*16,0)) for s in(-1,1)]
    prisma([(0,-.16),(-.16,.02),(-.11,.13),(0,.06),(.11,.13),(.16,.02)],.06,'#fffaf0',None,None,(0,-.94,3.66),b=0); tube([(0,-.78,3.4),(0,-.78,2.85)],.04,CIN); [tube([(0,-.78,2.85),(s*.22,-.78,2.7),(s*.12,-.78,2.5)],.04,CIN) for s in(-1,0,1)]
    r=random.Random(6); [ball((x,-.78,1.62+.2*(i%2)),.24,c) for i,(x,c) in enumerate(((-.8,'#c99a6b'),(-.42,'#fdf3ea'),(0,'#f7a9bd'),(.4,'#a3cc7c'),(.78,OURO)))]; [ball((x+q*.13,-.86,1.82+.2*(i%2)),.08,c) for i,(x,c) in enumerate(((-.8,'#c99a6b'),(-.42,'#fdf3ea'),(0,'#f7a9bd'),(.4,'#a3cc7c'),(.78,OURO))) for q in(-1,1)]
    box((-.5,-.88,.7),(.85,.08,.65),'#5c4640',b=.04); box((.55,-1.0,1.15),(.95,.45,.16),'#c96f80',rot=(14,0,0)); tube([(.35,-1.05,1.2),(.35,-1.1,1.5)],.05,ESC); ball((.35,-1.1,1.55),.12,'#e3606e'); ball((.8,-1.08,1.28),(.12,.1,.07),OURO)
def predios():
    iniciar()
    for n,f,Bx in(('d_lar',lar,[-74,-118,148,136]),('d_garra',maquina,[-36,-100,72,112])):
        limpar(); casas_reset(); camera(Bx,6,elev=24,u=20,amostras=10); f(); P=passes(); L_=linhas(P,1.0,.6,fino=.3); im=reduzir(sombra(compor(P,{'jan':'#fff0bd'},L_),6,Bx,[(3,2,Bx[2]*.42,11)])); salvar(im,f'{OUT}/{n}.webp',88); nn=reduzir(neve(P,L_,3,2)); salvar(nn,f'{OUT}/s_{n[2:]}.webp',74)
if __name__=='__main__':
    q=sys.argv[1]
    if q=='moveis': moveis(sys.argv[2].split(',') if len(sys.argv)>2 else None)
    elif q=='arvores': arvores2()
    else: predios()
