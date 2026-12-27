"""Cabeça nova, redonda, usada por todos os gatos e coelhos da vila (mesmas medidas do Gabrix e da Natalix).
tipo: normal | peludo | dobrada (orelhinha caída) | pelado (sphynx) | coelho"""
from toon import *
from herois import HR,hp,sobre
import math
def cabeca_todos(g,o,olho='abre',boca='w',olhar=(0,0)):
    I=1200; tipo=o.get('tipo','normal'); coe=tipo=='coelho'
    ball((0,0,0),HR,'cabeca',1,g,seg=64)
    for s in(-1,1):
        if coe:
            q=1 if s<0 else .0
            tube([(s*.36,.02,.7),(s*.44,.02,1.25),(s*.54,-.02,1.5),(s*.6,-.05,1.72)],.23,'orelha',1,g,rs=[.8,1.05,1,.5]); tube([(s*.37,-.2,.86),(s*.45,-.22,1.2),(s*.54,-.24,1.52)],.12,'rosa',1210,g,rs=[.6,1,.5])
        elif tipo=='dobrada':
            ball((s*.66,-.2,.68),(.36,.2,.2),'orelha',4,g,(-24,s*38,0)); ball((s*.71,-.36,.6),(.22,.12,.15),'orelha',4,g,(-30,s*42,0))
        else:
            k=1.4 if tipo=='pelado' else 1.0
            e=cone((s*(.72+.08*(k-1)),.02,.7+.16*(k-1)),.4*k,.72*k,'orelha',1,g,rot=(0,s*30,0),r2=.06,b=0); e.scale=(1,.55,1)
            e=cone((s*(.725+.08*(k-1)),-.17,.7+.16*(k-1)),.24*k,.46*k,'rosa',1210,g,rot=(-4,s*30,0),r2=.04,b=0); e.scale=(1,.35,1)
            if tipo=='peludo': tube([(s*.86,-.05,.98),(s*.95,-.07,1.12),(s*.98,-.08,1.24)],.05,'orelha',1,g,rs=[1,.7,.2])
    if tipo=='peludo':
        for s in(-1,1):
            for z,l,r in((-.22,.5,20),(-.45,.46,36),(-.02,.36,6)): cone((s*(1.02-.1*(z<-.3)),.0,z),.2,l,'cabeca',1,g,rot=(0,s*(96+r),0),r2=.02,b=0)
        for x in(-.16,0,.16): tube([hp(x*.8,.8,-.02),(x*1.3,-.4,1.02),(x*2.2,-.42,1.12)],.09,'cabeca',1,g,rs=[1,.8,.2])
    if tipo=='pelado':
        for z in(.42,.54): tube(sobre([(-.3,z),(-.1,z-.05),(.1,z-.05),(.3,z)],.004),.022,'ruga',I,g,rs=[.2,1,1,.2])
    for s in(-1,1):
        ex,ez=s*.45,-.05
        if olho=='abre':
            ball(hp(ex,ez,-.045),(.215,.1,.255),'iris',I,g,(0,-s*8,s*22)); ball(hp(ex+olhar[0]*.05,ez+min(0,olhar[1]*.03),-.012),(.165,.085,.215),'olho',I,g,(0,-s*8,s*22))
            ball(hp(ex+olhar[0]*.05-.06,ez+.085,.062),(.075,.03,.068),'#ffffff',I,g); ball(hp(ex+.07,ez-.1,.055),(.034,.02,.034),'#ffffff',I,g)
        elif olho=='feliz': tube(sobre([(ex-.19,ez-.06),(ex-.08,ez+.1),(ex+.08,ez+.1),(ex+.19,ez-.06)],.03),.04,'tinta',I,g)
        else: tube(sobre([(ex-.19,ez+.05),(ex-.08,ez-.08),(ex+.08,ez-.08),(ex+.19,ez+.05)],.03),.04,'tinta',I,g)
        ball(hp(s*.68,-.36,-.03),(.17,.05,.09),'bochecha',1240,g,(0,0,s*40))
        if tipo!='pelado':
            for k in(0,1): tube([hp(s*.8,-.17-.12*k,.008),hp(s*.91,-.16-.14*k,.012),hp(s*1.0,-.14-.17*k,.012)],.013,'tinta',1210,g,rs=[1,1,.5])
    ball(hp(0,-.33,.02),(.085,.06,.055),'nariz',I,g)
    if boca=='o': ball(hp(0,-.54,.02),(.085,.05,.1),'#a8485a',I,g)
    else:
        for s in(-1,1): tube([hp(0,-.4,.02),hp(s*.03,-.485,.02),hp(s*.11,-.5,.02),hp(s*.17,-.44,.02)],.022,'tinta',I,g)
    if coe:
        for s in(-1,1): ball(hp(s*.045,-.58,.0),(.045,.03,.075),'#ffffff',1250,g)
