import sys; sys.path.insert(0,'.')
from casas import *; import casas,time,json
from jobs import *
OUT='/home/claude/site-namorada-/arte'
def castelo(st):
    P1,P2,P3='#f1e9dc','#ded2c0','#cbbda8'; T1='#e3798a'; G=novo_idx
    cone((0,.3,-.12),6.9,.5,'#cdb58c',b=.1).scale=(1,1.03,1); cone((0,.3,.1),6.75,.16,'#bfd69a',b=.05).scale=(1,1.03,1)
    r=random.Random(3)
    def tijolos(x0,x1,z0,z1,y,n=14,sem=()):
        I=1200; [box((r.uniform(x0+.2,x1-.2),y,r.uniform(z0+.2,z1-.2)),(.34,.03,.14),P2,I,b=0) for _ in range(n)]
    def ameias(x0,x1,y,z,I=None):
        n=max(2,round((x1-x0)/.62)); w=(x1-x0)/n; [box((x0+(i+.5)*w,y,z+.18),(w*.58,.3,.4),P1,b=.04) for i in range(n)]
    def torre(x,y,rr,h,alto=2.0,cor=T1,jan=2):
        cone((x,y,h/2),rr*1.06,h,P1,r2=rr); cone((x,y,h),rr*1.22,.3,P2); cone((x,y,.2),rr*1.2,.4,P3)
        for i in range(12): a=r.uniform(-2.8,-.35); z=r.uniform(.6,h-.4); ball((x+math.cos(a)*rr*1.02,y+math.sin(a)*rr*1.02,z),(.17,.05,.08),P2,1300,rot=(0,0,math.degrees(a)+90))
        G2=grupo(); n=5
        for k in range(n):
            z=h+.2+alto*k/n; r0=rr*1.42*(1-k/n)+.05; cone((x,y,z+alto/n*.5),r0+.03,alto/n*1.08,cor if k%2 else shade(cor,.12),G2+k,r2=max(.03,r0-rr*1.42/n*.95),b=0)
        ball((x,y,h+.25+alto),.14,OURO); 
        for i in range(jan): a=-1.5708; janela(x,y-rr*1.03,h-1.0-1.6*i,.42,.7,arco=0)
    # caminho e canteiros
    [box((x,-1.35-i*.62,.2),(.62,.5,.06),PED if (i+k)%2 else P2,b=.04) for i in range(9) for k,x in enumerate((-.7,0,.7))]
    if st<2:
        box((-1.7,.6,1.1),(1.5,.8,2.0),P2); box((1.6,.6,.8),(1.7,.8,1.4),P2); box((0,1.0,1.7),(1.9,.7,3.2),P2); prisma([(-.95,0),(.95,0),(.6,.55),(.2,.2),(-.15,.75),(-.55,.35)],.7,P2,loc=(0,1.0,3.3)); prisma([(-.75,0),(.75,0),(.4,.5),(0,.15),(-.5,.45)],.8,P2,loc=(-1.7,.6,2.1),b=0); cone((-4.4,.6,.95),.95,1.7,P2); prisma([(-.9,0),(.9,0),(.3,.7),(-.2,.2),(-.6,.5)],1.0,P2,loc=(-4.4,.6,1.75),b=0); cone((4.4,.6,.6),.95,1.0,P2); porta(0,.62,1.0,1.7,'#6b5a48')
        tijolos(-.9,.9,.4,3,.62,9); [ball((x,y,.25),(s,s*.8,s*.7),P3) for x,y,s in((-2.7,-1.2,.4),(-3.2,-.8,.28),(2.9,-1.4,.45),(1.6,-1.9,.25),(5.2,-.6,.3))]; K=novo_idx(); [ball((x,y,z),(.35,.12,.25),VERDE2,K) for x,y,z in((-1.9,.15,.8),(-1.6,.15,1.3),(-1.95,.15,1.7),(.6,.6,2.4),(.75,.6,1.9),(1.7,.15,.9))]
        if st>=1: [moita(x,-2.2,.45,3,seed=int(x*7+90)) for x in(-3.6,3.6)]; lanterna(-1.3,-2.6,1.4); lanterna(1.0,-2.6,1.4)
        return
    # corpo central
    if st>=5:
        box((0,2.2,3.3),(4.6,2.0,6.2),P1); tijolos(-2.1,2.1,3.2,6.2,1.17,16); ameias(-2.4,2.4,1.25,6.4); box((0,2.4,7.1),(2.5,1.5,1.8),P1); g=grp((0,1.6,7.35)); cone((0,0,0),.62,.12,OURO,None,g,(90,0,0)); cone((0,-.05,0),.5,.08,VID,None,g,(90,0,0)); I=novo_idx(); [box((0,-.11,0),(.05,.03,1.0),MAD2,I,g,(0,a,0),0) for a in(0,45,90,135)]
        cone((0,2.4,8.0),1.75,.3,P2,b=.08); G2=grupo()
        for k in range(6): r0=2.0*(1-k/6.2); cone((0,2.4,8.35+k*.48),r0,.56,T1 if k%2 else shade(T1,.12),G2+k,r2=max(.04,r0-.34),b=0)
        [cone((s*2.05,1.5,6.9),.45,1.3,P1) or cone((s*2.05,1.5,8.1),.66,1.3,T1,r2=.04) or ball((s*2.05,1.5,8.8),.1,OURO) for s in(-1,1)]
        [janela(x,1.17,4.6,.55,1.0) for x in(-1.4,0,1.4)]; tube([(0,2.4,10.9),(0,2.4,11.5)],.05,MAD2)
        [ (box((s*2.0,1.1,3.0),(.55,.05,1.7),T1,b=0),prisma([(-.27,0),(.27,0),(0,-.4)],.05,T1,loc=(s*2.0,1.1,2.16),b=0)) for s in(-1,1)]
    else: box((0,2.0,2.4),(4.4,1.8,4.4),P2); tijolos(-2,2,2.6,4.3,1.07,10); prisma([(-2.2,0),(2.2,0),(1.5,.7),(.7,.2),(0,.9),(-.9,.3),(-1.5,.8)],1.6,P2,loc=(0,2.0,4.55),b=0); [janela(x,1.07,3.3,.5,.8) for x in(-1.2,1.2)]
    # muralha e portão
    for s in(-1,1): box((s*3.0,.4,1.35),(3.0,.9,2.5),P1); tijolos(min(s*1.6,s*4.4),max(s*1.6,s*4.4),.5,2.5,-.07,9); ameias(min(s*1.55,s*4.5),max(s*1.55,s*4.5),0,2.6)
    box((0,.1,1.75),(2.9,1.4,3.3),P1); tijolos(-1.35,1.35,2.5,3.3,-.62,5); ameias(-1.45,1.45,-.5,3.4); [cone((s*1.55,-.35,1.95),.5,3.8,P1) for s in(-1,1)]; [cone((s*1.55,-.35,4.4),.68,1.2,T1,r2=.04) for s in(-1,1)]; [ball((s*1.55,-.35,5.02),.1,OURO) for s in(-1,1)]; porta(0,-.65,1.5,2.2,'#a3764f'); prisma([(0,-.34),(-.34,.05),(-.23,.27),(0,.12),(.23,.27),(.34,.05)],.08,T1,loc=(0,-.68,2.85),b=0)
    if st>=4: torre(-4.9,.7,1.0,5.6); torre(4.9,.7,1.0,5.6)
    else: [ (cone((s*4.9,.7,1.6),1.05,3.0,P2,r2=1.0),prisma([(-1,0),(1,0),(.5,.6),(.1,.2),(-.5,.7)],1.2,P2,loc=(s*4.9,.7,3.05),b=0)) for s in(-1,1)]
    if st>=3:
        for s in(-1,1):
            moita(s*3.0,-1.3,.5,7,seed=70+s); moita(s*4.3,-1.0,.55,6,seed=80+s); moita(s*2.0,-3.0,.42,6,seed=90+s); lanterna(s*1.35-.15,-2.1,1.5)
            K=novo_idx(); [ball((s*(2.2+i*.55),-2.35-.1*i,.28),(.34,.25,.24),VERDE2,K) for i in range(5)]; [ball((s*(2.2+i*.55),-2.62-.1*i,.45),.1,['#f7a9bd','#fff6df','#c9a7e0','#e3606e'][i%4]) for i in range(5)]
        f=grp((-3.9,-3.4,.15)); cone((0,0,.2),1.15,.45,P1,None,f); cone((0,0,.42),.95,.05,'#a7d5e8',None,f,b=0); cone((0,0,.8),.2,.9,P2,None,f); cone((0,0,1.2),.55,.18,P1,None,f,r2=.62); cone((0,0,1.3),.5,.04,'#a7d5e8',None,f,b=0); ball((0,0,1.5),.18,OURO,None,f)
        b=grp((3.9,-3.3,.15),(0,0,-10)); box((0,0,.42),(1.7,.55,.12),MAD,None,b); box((0,.27,.75),(1.7,.1,.45),MAD,None,b); [box((s*.65,0,.2),(.12,.45,.4),MAD2,None,b) for s in(-1,1)]
def arvore(tipo):
    r=random.Random(tipo+3); I=novo_idx(); J=novo_idx()
    if tipo in(1,4): # pinheiro
        cone((0,0,.4),.17,.9,MAD2,I); n=4
        for k in range(n):
            z=.75+k*.66; q=1.05*(1-k/(n+.6)); cone((0,0,z+.36),q,.95,'folha' if k%2 else 'folha2',J,r2=.05,b=.05,v=9 if tipo==4 else 11)
    elif tipo==2:
        for x,y,z,q in((-.45,0,.35,.5),(.45,-.05,.38,.52),(0,-.15,.55,.6),(.0,.2,.7,.5)): ball((x,y,z),q,'folha',J)
        for i in range(8): a=r.uniform(-2.8,-.3); b=r.uniform(.2,1.2); ball((math.cos(a)*math.cos(b)*.85,-.1+math.sin(a)*math.cos(b)*.7,.45+math.sin(b)*.68),.1,['#f7c6d0','#fffaf0'][i%2])
    else:
        alt=tipo==3; tube([(0,0,0),(.03,0,.6),(-.02,0,1.4)],.2,MAD2,I,rs=[1.3,.9,.9]); tube([(0,0,.9),(.35,-.05,1.4)],.1,MAD2,I)
        pts=[(-.7,.1,1.75,.62),(.72,.05,1.8,.66),(0,-.25,1.7,.72),(-.35,.1,2.45,.68),(.42,.1,2.5,.66),(.02,.05,2.95,.6)] if not alt else [(-.55,.1,1.6,.6),(.6,.0,1.55,.62),(0,-.2,1.9,.78),(-.2,.1,2.6,.72),(.25,.1,3.1,.6)]
        for k,(x,y,z,q) in enumerate(pts): ball((x,y,z),q,'folha2' if z<1.78 else 'folha',J)
        for i in range(5): a=r.uniform(-2.6,-.5); ball((math.cos(a)*.75,-.62+.1*i*.2,1.75+.27*i),.075,'fruta')
def arv_natal():
    cone((0,0,.4),.35,.9,MAD2); J=novo_idx(); r=random.Random(5); K=0
    for k in range(6):
        q=2.05*(1-k/6.7); z=1.0+k*.92; cone((0,0,z+.45),q,1.35,'#7ba862' if k%2 else '#6b9a58',J,r2=q*.28,b=.08,v=14)
        n=int(4+q*4)
        for i in range(n): a=-2.95+2.75*(i+.5*(k%2))/n; ball((math.cos(a)*q*.93,math.sin(a)*q*.93,z-.02),.14,['#e3606e',OURO,'#86afcf','#fffaf0','#f7a9bd'][(i+k)%5])
        tube([(math.cos(a)*q*.8,math.sin(a)*q*.8,z+.32-.14*math.sin((a+2.9)*3)) for a in[-3.1+i*.3 for i in range(11)]],.05,OURO)
    g=grp((0,0,7.0)); prisma([(math.cos(math.pi/2+i*.6283)*(.6 if i%2==0 else .26),math.sin(math.pi/2+i*.6283)*(.6 if i%2==0 else .26)) for i in range(10)],.2,'jan',None,g)
    for x,y,s,c,l in((-1.5,-1.5,.75,'#e3606e','#fff6df'),(-.6,-1.9,.6,'#86afcf',OURO),(.5,-1.8,.8,'#86a86b','#e3606e'),(1.5,-1.4,.65,OURO,'#c2304a'),(2.2,-.7,.55,'#c9a7e0','#fff6df')):
        box((x,y,s/2),(s,s,s),c); box((x,y-s*.5,s/2),(s*.2,.05,s*1.02),l,b=0); box((x,y,s),(s*.22,s*1.03,.05),l,b=0); [ball((x+q*s*.18,y-.05,s+.12),(s*.2,.1,s*.13),l,None,None,(0,q*25,0)) for q in(-1,1)]
def boneco(q=0):
    ball((0,0,.6),(.75,.7,.65),'#fbfcff',I:=novo_idx()); ball((0,0,1.5),(.62,.58,.56),'#fbfcff',J:=novo_idx()); [prisma([(-.2,-.2),(.2,-.2),(.02,.32)],.18,'#fbfcff',J,loc=(s*.38,0,2.0),rot=(0,s*15,0)) for s in(-1,1)]; [ball((s*.22,-.52,1.58),(.07,.05,.09),'#3a2c26',J) for s in(-1,1)]; cone((0,-.7,1.42),.07,.35,'#f4a35c',rot=(90,0,0),r2=.02); [ball((s*.38,-.46,1.38),(.1,.04,.06),'#f7a9b4',J) for s in(-1,1)]
    tube([(math.cos(a*.5236)*.52,math.sin(a*.5236)*.5,1.1) for a in range(12)],.14,'#d9485a',fecha=True); box((.3,-.55,.8),(.22,.1,.5),'#d9485a',rot=(0,10,0)); [ball((0,-.7,z),.07,'#6b5440') for z in(.5,.75)]; [tube([(s*.6,-.1,.85),(s*1.05,-.15,1.15),(s*1.25,-.2,1.4)],.045,MAD2) for s in(-1,1)]
def deco(id):
    r=random.Random(4)
    if id=='lampiao': cone((0,0,.12),.28,.25,'#5c5550'); cone((0,0,1.2),.07,2.2,'#5c5550'); box((0,0,2.5),(.42,.42,.55),VID); cone((0,0,2.92),.42,.34,'#5c5550',r2=.05); ball((0,0,3.12),.07,'#5c5550')
    elif id=='banco': box((0,0,.55),(1.9,.6,.13),MAD); [box((0,.3,z),(1.9,.09,.2),MAD) for z in(.85,1.12)]; [box((s*.72,0,.27),(.13,.5,.54),MAD2) for s in(-1,1)]; ball((.55,-.02,.75),(.26,.2,.2),'#f7a9bd')
    elif id=='flores': cone((0,0,.14),1.15,.3,PED).scale=(1,.62,1); cone((0,0,.28),1.0,.08,'#a37a55',b=0).scale=(1,.6,1); [ (tube([(x,y,.3),(x,y,.62)],.035,VERDE2),[ball((x+math.cos(q*1.2566)*.12,y-.03,.72+math.sin(q*1.2566)*.12),.09,c,500+i) for q in range(5)],ball((x,y-.1,.72),.07,OURO)) for i,(x,y,c) in enumerate(((-.7,.05,'#e3798a'),(-.35,-.25,'#fffaf0'),(0,.12,'#c9a7e0'),(.35,-.22,'#f2c14e'),(.7,.06,'#e3606e'),(0,-.38,'#f7a9bd')))]
    elif id=='correio': cone((0,0,.65),.08,1.3,MAD2); box((0,0,1.55),(.75,.6,.55),'#e3798a'); cone((0,0,1.82),.375,.6,'#e3798a',rot=(90,0,0)); box((0,-.32,1.65),(.42,.04,.08),'#4a3a2e',b=0); box((.42,-.05,1.95),(.06,.1,.5),OURO); box((.42,-.2,2.12),(.06,.3,.18),OURO); moita(-.35,-.1,.22,3)
    elif id=='poco': cone((0,0,.4),.85,.8,PED); [ball((math.cos(a)*.86,math.sin(a)*.86,z),(.17,.06,.11),PED2,1400,rot=(0,0,math.degrees(a)+90)) for a,z in((-2.4,.3),(-1.9,.55),(-1.4,.25),(-.9,.5),(-.5,.28))]; cone((0,0,.8),.7,.05,'#86bcd8',b=0); [cone((s*.72,0,1.35),.07,1.4,MAD2) for s in(-1,1)]; telhado(0,-.75,.75,1.95,2.6,2.0,'#c9606f',passo=.4,linhas_=3,emp=MADC); cone((0,-.05,1.45),.17,.3,MAD,r2=.2); tube([(0,0,1.6),(0,0,2.2)],.02,'#c9b18a')
    elif id=='varal': [cone((s*1.5,0,.95),.07,1.9,MAD2) for s in(-1,1)]; bandeirolas((-1.5,0,1.85),(1.5,0,1.85),8); [ball((s*1.5,0,1.95),.1,OURO) for s in(-1,1)]
    elif id=='balanco': [tube([(s*1.0,q*.45,0),(s*.85,0,2.3)],.07,MAD2) for s in(-1,1) for q in(-1,1)]; cone((0,0,2.3),.08,2.0,MAD,rot=(0,90,0)); [tube([(s*.4,0,2.3),(s*.4,-.1,.7)],.02,'#6b5440') for s in(-1,1)]; box((0,-.1,.68),(1.0,.4,.1),'#e3798a'); ball((-.9,0,2.35),.14,'#f7a9bd'); ball((.9,0,2.35),.14,'#f7a9bd')
    elif id=='cogumelos': [(cone((x,y,.4*s),.22*s,.85*s,'#fbf3e3'),ball((x,y,.85*s),(.75*s,.72*s,.52*s),c),[ball((x+a*s,y-.55*s,(1.02+b)*s),.1*s,'#fff') for a,b in((-.3,-.03),(.2,.08),(.45,-.12))]) for x,y,s,c in((-.5,.2,1.1,'#e5636f'),(.6,.0,.75,'#f2b04e'),(-.05,-.4,.42,'#c9a7e0'))]
    elif id=='fonte': cone((0,0,.2),1.3,.42,PED); cone((0,0,.41),1.1,.06,'#a7d5e8',b=0); cone((0,0,.8),.2,.9,PED2); cone((0,0,1.25),.4,.2,PED,r2=.62); cone((0,0,1.36),.52,.05,'#a7d5e8',b=0); prisma([(0,-.24),(-.24,.04),(-.16,.19),(0,.08),(.16,.19),(.24,.04)],.14,'#e3798a',loc=(0,0,1.7)); 
    elif id=='cerca': [box((x,0,.5),(.2,.09,1.0),'#fffaf0') for x in(-1.5,-1.0,-.5,0,.5,1.0,1.5)]; [box((0,.08,z),(3.3,.07,.12),'#fffaf0') for z in(.35,.72)]; K=novo_idx(); [ball((-1.5+i*.38,-.12,.25+.14*math.sin(i*2)),r.uniform(.17,.26),VERDE2,K) for i in range(9)]; [ball((-1.4+i*.4,-.34,.42+.16*math.sin(i*2)),.1,['#f7a9bd','#fff6df','#c9a7e0'][i%3]) for i in range(8)]
    elif id=='placa': [cone((s*1.0,0,.75),.09,1.5,MAD2) for s in(-1,1)]; box((0,-.05,1.5),(2.7,.16,.95),MADC); box((0,-.12,1.5),(2.4,.06,.68),'#fffaf0'); prisma([(0,-.24),(-.24,.04),(-.16,.19),(0,.08),(.16,.19),(.24,.04)],.05,'#e3798a',loc=(0,-.17,1.5),b=0); [box((s*.72,-.16,z),(.55,.03,.05),MAD2,b=0) for s in(-1,1) for z in(1.6,1.42)]; moita(-1.35,-.2,.28,4); moita(1.35,-.2,.28,4,seed=3)
    elif id=='mural': [cone((s*1.15,0,1.1),.09,2.2,MAD2) for s in(-1,1)]; box((0,0,1.55),(2.6,.12,1.45),MADC); [box((x,-.08,z),(w,.03,.42),c,rot=(0,a,0),b=0) for x,z,w,c,a in((-.8,1.85,.62,'#a7d5e8',-6),(0,1.9,.55,'#f7a9bd',3),(.8,1.8,.6,'#fffaf0',7),(-.75,1.25,.55,'#fff0c4',5),(.1,1.28,.62,'#c4dfa8',-4),(.85,1.22,.5,'#d9c8ec',2))]; telhado(0,-.4,.4,2.25,2.6,3.0,'#c9606f',passo=.45,linhas_=2)
    elif id=='moinho':
        cone((0,0,1.5),1.15,3.0,'#fff6ea',r2=.85); cone((0,0,3.5),1.1,1.1,'#d2687a',r2=.05); porta(0,-1.1,.6,1.1); janela(0,-.98,2.0,.4,arco=1); g=grp((0,-1.05,2.95),(0,20,0)); ball((0,0,0),.17,OURO,None,g)
        for i in range(4): h=grp((0,0,0),(0,i*90,0),1,g); box((0,0,.95),(.09,.08,1.8),MAD2,None,h); box((.25,-.02,1.15),(.45,.05,1.25),'#fffaf0',None,h); [box((.25,-.06,z),(.45,.03,.05),MAD2,None,h,b=0) for z in(.8,1.15,1.5)]
    elif id=='lagoa': cone((0,0,.05),1.75,.14,PED2).scale=(1,.62,1); cone((0,0,.1),1.55,.1,'#9fd0e6',b=0).scale=(1,.6,1); [ball((math.cos(a)*1.65,math.sin(a)*1.02,.13),.2,PED) for a in(0,.7,1.6,2.6,3.6,4.5,5.4)]; [(ball((x,y,.3),(.32,.23,.2),c),ball((x-.24*s,y-.02,.55),.17,c),cone((x-.44*s,y-.05,.53),.07,.18,'#f4a35c',rot=(0,-90*s,0),r2=.02),ball((x-.3*s,y-.16,.6),.03,'#3a2c26')) for x,y,c,s in((-.35,-.1,'#fffaf0',1),(.6,-.3,'#f7d774',-1))]; [cone((x,y,.16),.2,.05,VERDE2,b=0) for x,y in((.1,.45),(-1.0,.2))]
    elif id=='arco': K=novo_idx(); tube([(-1.2,0,0),(-1.25,0,1.5),(-.8,0,2.5),(0,0,2.85),(.8,0,2.5),(1.25,0,1.5),(1.2,0,0)],.09,'#fffaf0'); [ball((math.cos(a)*1.25,-.05+.05*(i%2),1.4+math.sin(a)*1.4),r.uniform(.2,.32),VERDE,K) for i,a in enumerate([j*.196-.05 for j in range(17)])]; [ball((math.cos(a)*1.25,-.32,1.42+math.sin(a)*1.4),.12,['#f7a9bd','#fff6df','#e3606e','#c9a7e0'][i%4]) for i,a in enumerate([j*.224 for j in range(15)])]; [ball((s*1.23,-.1,.3+.45*i),.22,VERDE2,K) for s in(-1,1) for i in range(3)]
    elif id=='carrossel':
        cone((0,0,.15),1.7,.3,'#f7a9bd'); cone((0,0,.35),1.6,.1,'#fff6ea'); cone((0,0,1.5),.22,2.4,OURO); 
        for i in range(5): a=-2.7+i*.72 ; x,y=math.cos(a)*1.2,math.sin(a)*1.2; cone((x,y,1.5),.04,2.2,OURO); ball((x,y,1.15),(.34,.2,.22),['#fffaf0','#f4a35c','#bccbdc','#c9a7e0','#a9dcc4'][i]); ball((x+.28,y-.02,1.42),.19,['#fffaf0','#f4a35c','#bccbdc','#c9a7e0','#a9dcc4'][i]); [cone((x+.28+q*.1,y,1.62),.06,.13,['#fffaf0','#f4a35c','#bccbdc','#c9a7e0','#a9dcc4'][i],r2=.01,b=0) for q in(-1,1)]
        G2=grupo()
        for i in range(12):
            a0,a1=i*.5236,(i+1)*.5236; m=bpy.data.meshes.new('t'); m.from_pydata([(math.cos(a0)*1.85,math.sin(a0)*1.85,2.6),(math.cos(a1)*1.85,math.sin(a1)*1.85,2.6),(0,0,3.6)],[],[(0,1,2)]); fin(link(bpy.data.objects.new('t',m)),'#e3798a' if i%2 else '#fffaf0',G2+i,liso=False); ball((math.cos(a0+.26)*1.78,math.sin(a0+.26)*1.78,2.58),(.4,.4,.16),'#fffaf0' if i%2 else '#e3798a')
        ball((0,0,3.68),.15,OURO)
    elif id=='estatua': box((0,0,.3),(1.5,1.1,.6),PED); box((0,0,.68),(1.2,.9,.18),P:='#e8dfd0'); [(ball((s*.32,0,1.1),(.3,.26,.38),PED,20+s),ball((s*.28,-.02,1.62),(.32,.28,.27),PED,20+s),[cone((s*.28+q*.17,0,1.9),.1,.22,PED,20+s,r2=.01,b=0) for q in(-1,1)],[tube([(s*.28+q*.1,0,1.85),(s*.28+q*.17,-.02,2.2)],.03,PED,20+s) for q in(-1,1)],[ball((s*.28+q*.18,-.02,2.24),.06,PED,20+s) for q in(-1,1)]) for s in(-1,1)]; prisma([(0,-.24),(-.24,.04),(-.16,.19),(0,.08),(.16,.19),(.24,.04)],.12,'#e3798a',loc=(0,-.58,.32),b=0); moita(-1.0,-.3,.28,4); moita(1.0,-.3,.28,4,seed=8)
    elif id=='piquenique': box((0,0,.05),(2.8,1.9,.08),'#fffaf0',rot=(0,0,8)); [box((x,y,.1),(.45,.38,.02),'#e3798a',1500,rot=(0,0,8),b=0) for i,x in enumerate((-.95,-.32,.32,.95)) for j,y in enumerate((-.58,0,.58)) if (i+j)%2]; box((-.7,.25,.4),(.8,.55,.5),MAD); tube([(-1.05,.25,.6),(-.7,.25,1.1),(-.35,.25,.6)],.05,MAD2); cone((.5,-.1,.3),.13,.36,'#f2c14e',r2=.16); cone((.95,.15,.3),.13,.36,'#ee7f95',r2=.16); cone((.15,-.6,.16),.32,.06,'#fff'); box((.15,-.6,.3),(.35,.3,.2),'#fff0c9'); ball((.15,-.6,.44),.08,'#d9485a')
    elif id=='balde': pass
    elif id=='presentes':
        for x,y,s,c,l in((-.7,0,.85,'#e3606e','#fff6df'),(.35,.1,.95,'#86a86b','#e3606e'),(-.1,-.6,.55,'#f2c14e','#c2304a')): box((x,y,s/2),(s,s,s),c); box((x,y-s*.5,s/2),(s*.2,.05,s*1.02),l,b=0); [ball((x+q*s*.18,y-.05,s+.1),(s*.2,.1,s*.13),l,None,None,(0,q*25,0)) for q in(-1,1)]
    elif id=='sinal': cone((0,0,.75),.09,1.5,MAD2); box((0,-.05,1.55),(1.7,.16,.95),MADC); box((0,-.13,1.55),(1.45,.05,.72),'#fffaf0'); g=grp((-.25,-.2,1.5),(0,35,0)); tube([(0,0,-.3),(0,0,.25)],.05,MAD2,None,g); box((0,0,.28),(.36,.12,.18),'#9aa3ad',None,g); [box((.38,-.18,z),(.09,.04,h),'#e3798a',b=0) for z,h in((1.62,.34),(1.3,.09))]
    elif id=='obra': [cone((x,y,1.4),.07,2.8,MAD2) for x in(-1.5,1.5) for y in(-.6,.6)]; [box((0,0,z),(3.4,1.4,.1),MADC) for z in(1.1,2.2)]; [tube([(-1.5,-.65,.2),(1.5,-.65,2.1)],.05,MAD)]; box((.1,.2,.5),(2.2,.8,.9),'#efe2c8'); [box((-.7+.3*i,-1.1,.12+.1*i*0),(.24,.9,.2),MAD) for i in range(3)]; barril(1.9,-1.0,s=.7); cone((-1.95,-.9,.3),.25,.6,'#f4a35c',r2=.05)
DEC='lampiao banco flores correio poco varal balanco cogumelos fonte cerca placa mural moinho lagoa arco carrossel estatua piquenique presentes sinal obra'.split()
BD=[-48,-84,96,102]
def main(q):
    t=time.time(); iniciar(); px=2.4
    def tira(B,nome,sb,dbl=2,luzes=True,pal_=None,q=86):
        P=passes(); L=linhas(P,1.0,.62); (salvar(reduzir(neve(P,L,px,dbl,.95),int(dbl)),f'{OUT}/s_{nome}.webp',72) if nome.startswith('cas') else None); im=compor(P,{'jan':'#fff0bd',**(pal_ or {})},L); im=sombra(im,px*dbl,B,sb); im=reduzir(im,dbl); salvar(im,f'{OUT}/{nome}.webp',q)
        if luzes and 'jan' in MATS and (P['m']==MATS.index('jan')).any():
            j=(P['m']==MATS.index('jan')).astype('f4')*(1-L); h=cv2.GaussianBlur(j,(0,0),px*dbl*3)*.75; a=np.clip(j*.95+h,0,1); salvar(reduzir(np.dstack([np.full_like(a,255),np.full_like(a,206),np.full_like(a,110),a*255]).astype('u1'),dbl*2),f'{OUT}/{nome}_n.webp',70)
    if q=='castelo':
        
        B=[-150,-236,300,306]
        for st in(0,1,2,3,4,5): limpar(); casas._g[0]=2000; camera(B,px*1.75,elev=24,u=20,amostras=10); castelo(st); tira(B,f'cas{st}',[(0,12,134,54)],1.75 if False else 1); print(st,time.time()-t,flush=True)
    if q=='castelo2': pass
    if q=='deco':
        camera(BD,px*2,elev=24,u=20,amostras=10,az=-12); S1={'lampiao':9,'correio':12,'sinal':12}
        for d in DEC: limpar(); casas._g[0]=2000; print('>',d,flush=True); deco(d); tira(BD,'d_'+d,[(2,2,S1.get(d,28),7 if d in S1 else 11)]); print(d,time.time()-t,flush=True)
        limpar(); g=grp((0,0,.62),(-8,0,20)); g.location=(0,0,0); acess(grp((0,0,-.67),(0,0,0),1,g),{'ac':('noel',)}); camera([-20,-22,40,32],px*2,elev=18,u=15.8,amostras=10); tira([-20,-22,40,32],'d_noel',[],2,False); camera(BD,px*2,elev=24,u=20,amostras=10,az=-12)
        for n,f in(('boneco',boneco),): limpar(); f(); tira(BD,'d_'+n,[(2,2,20,7)])
        B=[-60,-160,120,186]; limpar(); camera(B,px*2,elev=24,u=20,amostras=10); arv_natal(); tira(B,'natal_arv',[(3,3,46,15)])
        B=[-104,-80,208,130]; 
        for f in range(4): limpar(); camera(B,px*2,elev=24,u=20,amostras=10); camp(f); tira(B,f'camp{f}',[(0,3,34,15)])
    if q=='arv':
        B=[-30,-76,60,86]; camera(B,px*2,elev=20,u=20,amostras=10); Ps=[]
        for k in range(5): limpar(); arvore(k); P=passes(); P['L']=linhas(P,1.0,.55,zlim=.2); Ps.append(P)
        est=json.load(open('pal_arv.json'))
        for e,(c,d,com_neve) in est.items():
            fr=[]
            for k in range(5):
                for i in range(5):
                    P=dict(Ps[k]); fr_c=['#e3606e','#f7f0d8','#f7c6d0'][i%3] if e!='verao' else c[i]
                    im=compor(P,{'folha':c[i] if k not in(1,4) else d[i],'folha2':d[i] if k not in(1,4) else casas.shade(d[i],-.1),'fruta':fr_c},P['L'])
                    if com_neve:
                        ny=cv2.GaussianBlur(P['n'],(0,0),2.5); m=np.clip((ny-.52)*6,0,1)*(P['m']!=MATS.index(MAD2))*(1-P['L'])*P['al']; im=im.astype('f4'); im[...,:3]=im[...,:3]*(1-m[...,None])+np.array([248,250,255])*m[...,None]*(.86+.14*np.clip(P['sh'],0,1)[...,None]); im=im.clip(0,255).astype('u1')
                    fr.append(reduzir(sombra(im,px*2,B,[(1,1,19,6)],(50,70,35),.24)))
            from gatos_render_util import folha; salvar(folha(fr,5),f'{OUT}/arv_{e}.webp',86); print(e,time.time()-t,flush=True)
if __name__=='__main__': main(sys.argv[1])
