"""Gera a arte de todos os gatos: folhas g_*, trabalho t_*, mapas de roupa m_* e posição da cabeça.
uso: python3 todos.py gatos|herois|trab|prova"""
import sys; sys.path.insert(0,'.')
import gato as GT
from gatos_render import *
from pelos import *
import json,time
INKN=(74,58,46); PXG=3; PXHR=4; PXT=3.5
VERDE='#b9dc4c'
def R(cor,det,pel='liso',tipo='normal',**k): return dict(cor=cor,det=det,pel=pel,tipo=tipo,claro=k.pop('claro','#fffaf3'),**k)
AZUL,AMB,VD='#6fb7e8','#e8a93c','#8cc06a'
TRAB=dict(sopa=R('#fffaf3','#ecd6c2'),padaria=R('#f1d6ae','#c9a072','listras'),horta=R('#bccbdc','#8ea3bd','listras'),lenha=R('#f3dcb8','#d3a878','listras'),pesca=R('#f4a35c','#d9793a','listras'),
 fogueira=R('#57514f','#3a3535',claro='#8a827e',iris=AMB),violao=R('#cfcfcf','#9a9a9a','tigrado'),soneca=R('#f2dcc0','#d8b48c','listras'),cafe=R('#f7dfe3','#e8a9b6',ponta_rabo=1),cinema=R('#ddd5ec','#a99cc9','listras'),
 balao=R('#e8c9a4','#8a6a4e','siames',iris=AZUL),observatorio=R('#5f6691','#33374f','listras',claro='#c9cde6',iris=AMB),biblioteca=R('#d9c8a9','#a8916b','tigrado'),pomar=R('#f6c9b8','#e0957e',ponta_rabo=1),casinha=R('#fbe9d0','#e8bf8f','listras'),
 sorvete=R('#fdf0e4','#e7b7c4','listras'),flor=R('#cdb79c','#8f7355','tigrado',iris=VD),carta=R('#7d7875','#57524f','fraja'),arte=R('#fffaf3','#e6a15c','calico',det2='#6b5a50'),termas=R('#e9b98d','#b9804f','tigrado'),obra=R('#f2c78f','#c9a072','listras'))
RAINHA=R('#fffdf8','#efe2d4',iris=AZUL)
# a0..a7 são as cores antigas (os saves usam esses números); as raças novas vêm depois
ADOT=[R('#f4a35c','#d9793a','listras'),R('#fffaf3','#e2cdb9'),R('#57514f','#3a3535',claro='#8a827e',iris=AMB),R('#cfcfcf','#9a9a9a','listras'),R('#f1d6ae','#c9a072','listras'),R('#bccbdc','#8ea3bd','listras'),R('#e8c9a4','#8a6a4e',ponta_rabo=1),R('#fdf3e4','#e3a568','calico',det2='#6b5a50'),
 R('#f3e6d3','#6b5348','siames',iris=AZUL),R('#f7ead6','#e9cfa8','liso','peludo',iris=AMB),R('#b98a5e','#6f4b32','tigrado','peludo',claro='#f0dcc0',iris=VD),R('#a9b0ba','#868e9a','liso','dobrada',claro='#d9dee6',iris=AMB),
 R('#f0c4b4','#dba794','liso','pelado',claro='#f7d9cd',iris=AZUL,meias=0,barriga=0),R('#4a4544','#2f2b2b','fraja',iris=VD),R('#e9b56b','#7a4d2c','pintas',iris=VD),R('#8794ab','#6c7890','liso',claro='#a4b0c4',meias=0,iris=VD),
 R('#f6efe6','#a98a72','siames','peludo',iris=AZUL),R('#ffffff','#e8edf3','liso','peludo',iris=AZUL),R('#f3cfa2','#d99c5c','tigrado','dobrada',iris=AMB),R('#f4a35c','#4f4745','duo',iris=AMB),
 R('#fbf6ee','#d9c3a6','liso','coelho'),R('#c9a27c','#8f6d4e','liso','coelho',claro='#f5e6d2'),R('#9da3ad','#777d88','liso','coelho',claro='#eceff3'),R('#ffffff','#5c5250','calico','coelho',det2='#5c5250',focinho=1)]
TODOS={**TRAB,'rainha':RAINHA,**{f'a{i}':r for i,r in enumerate(ADOT)}}
HER={'g':dict(cor=VERDE,det='#9cc63a',claro=VERDE,heroi='g'),'n':dict(cor=VERDE,det='#9cc63a',claro=VERDE,heroi='n'),'gd':dict(cor='#a7896b',det='#836a51',claro='#e9dcc8',heroi='g',disf=1,semchapeu=1,pel='listras'),'nd':dict(cor='#e6d2b8',det='#c9ad8c',claro='#fffaf3',heroi='n',disf=1,semchapeu=1,ponta_rabo=1)}
def inv(m): return np.array(m.inverted(),'f4')
def quadro_info():
    bpy.context.view_layer.update(); U=GT.ULT; mg,mh=U['g'].matrix_world.copy(),U['h'].matrix_world.copy()
    c=proj(mh@Vector((0,0,0))); u=proj(mh@Vector((0,0,1))); fr=(mh.to_3x3()@Vector((0,-1,0))).normalized()
    yaw=math.degrees(math.atan2(fr[0],-fr[1])); ang=math.atan2(u[0]-c[0],c[1]-u[1])
    return dict(ig=inv(mg),ih=inv(mh),pose=U['pose'],rabo=U.get('rabo'),maos=U.get('maos'),cab=[round(c[0],1),round(c[1],1),round(ang,3),int(round(yaw))])
ND='cabeca orelha cor braco barriga pata rabo'.split()
def loc(P,M): return P@M[:3,:3].T+M[:3,3]
def compor2(P,F,o,lin=None,ink=INKN):
    q=pal(o); q.update({'olho':q['olho'] if o.get('heroi') else '#2e2320','iris':o.get('iris') or '#2e2320','rosa':'#f4b6b6','nariz':'#d9707f','bochecha':q['bochecha'] if o.get('heroi') else '#f6aab0','ruga':o['det'],'cabeca':o['cor']})
    lut=np.zeros((max(len(MATS),int(P['m'].max())+1),3),'f4')
    for i,c in enumerate(MATS):
        c=q.get(c,c); 
        if c.startswith('#'): lut[i]=hx(c)
    m=P['m']; cor=lut[m]; pos=P['pos']
    for nome in ND:
        if nome not in MATS: continue
        k=m==MATS.index(nome)
        if not k.any(): continue
        cabm=nome in('cabeca','orelha') ; W=pos[k]
        # na cabeça dos heróis a bola usa 'cor' (igual ao corpo): separa pela distância à cabeça
        if o.get('heroi') and nome=='cor':
            Lh=loc(W,F['ih']); eh=(np.linalg.norm(Lh/np.array([1.1,.9,.9],'f4'),axis=1)<1.06); res=np.empty((len(W),3),'f4')
            if eh.any(): res[eh]=pinta(o,'cabeca',Lh[eh],F['pose'],None) if o.get('disf') else np.array(hx(o['cor']))
            if (~eh).any(): res[~eh]=pinta(o,'corpo',loc(W[~eh],F['ig']),F['pose'],None)
            cor[k]=res; continue
        cor[k]=pinta(o,'corpo' if nome=='cor' else nome,loc(W,F['ih'] if cabm else F['ig']),F['pose'],F['rabo'])
    s=cv2.GaussianBlur(P['sh'],(0,0),P['px']*.18); k1=st(.50,.62,s)[...,None]; k2=st(1.12,1.24,s)[...,None]; k0=st(.22,.36,s)[...,None]
    som=np.array([.82,.78,.82],'f4'); prof=np.array([.68,.62,.68],'f4'); fac=prof+(som-prof)*k0; fac=fac+(1-fac)*k1
    base=cor*fac; base=base+(np.minimum(255,cor*1.05+9)-base)*k2*.8
    L=lin if lin is not None else linhas(P,ext=.72,inter=.4,fino=.22); al=P['al'][...,None]; rgb=base*(1-L[...,None])+np.array(ink,'f4')*L[...,None]; a=np.maximum(al,L[...,None])
    return np.dstack([rgb,a*255]).clip(0,255).astype('u1'),L,fac.mean(-1)+.1*k2[...,0]
def mapa(P,F,L,sh):
    """R=altura (0..200) ou 255=manga; G=ângulo; B=linha(4 bits)|sombra(4 bits)"""
    m=P['m']; H,W=m.shape; out=np.zeros((H,W,4),'u1'); pose=F['pose']
    idx=lambda n: MATS.index(n) if n in MATS else -9
    k=(m==idx('cor'))|(m==idx('barriga')); X=loc(P['pos'].reshape(-1,3),F['ig']).reshape(H,W,3)
    Lh=loc(P['pos'].reshape(-1,3),F['ih']).reshape(H,W,3); k&=np.linalg.norm(Lh/np.array([1.1,.9,.9],'f4'),axis=2)>1.05
    h,a=corpo_rt(pose,X); f,t=perna(pose,X)
    ok=k&~f&~t&(h>-.12)&(h<1.22); R_=np.clip((h+.12)/1.34*200,0,200)
    if pose!='dorme': man=k&f&(X[...,2]>{'anda':.4,'estica':.34}.get(pose,.52))
    else: man=np.zeros_like(k)
    if F['maos'] is not None and idx('braco')>0:
        b=m==idx('braco')
        d=np.minimum(*[np.linalg.norm(X-np.array(q,'f4'),axis=2) for q in F['maos']]); man|=b&(d>.24)
    tudo=ok|man
    # as linhas internas caem em pixels do próprio corpo; nada a fazer
    lin=np.clip(np.rint(L*15),0,15).astype('u1'); sb=np.clip(np.rint((sh-.55)/.6*15),0,15).astype('u1')
    out[...,0]=np.where(man,255,R_); out[...,1]=np.clip((a+1)*127.5,0,255); out[...,2]=(lin<<4)|sb; out[...,3]=255; out[~tudo]=0
    return out
def meio(a,f=2): return a[f//2::f,f//2::f]
def salvar_mapa(m,p):
    from PIL import Image; Image.fromarray(m,'RGBA').save(p,lossless=True,quality=100,method=6,exact=False)
def quadros(): 
    vist={}; 
    return [(i,p,t,ol) for i,(p,t,ol) in enumerate(POS)]
def grupo_gatos(geo,ids,px,sombra_=True):
    """uma renderização por quadro serve pra todas as cores com a mesma geometria"""
    camera(BX,px*2,elev=18,u=17,amostras=8); fr={i:[] for i in ids}; mp=[]; cab=[]
    for i,p,t,ol in quadros():
        limpar(); GT.ULT.clear(); gato(dict(geo),p,t,olho=ol); F=quadro_info(); P=passes(); b=P['al']>.5
        if b[:2].any() or b[-2:].any() or b[:,:2].any() or b[:,-2:].any(): print('CORTADO',ids[0],i,p,flush=True)
        L=None
        for id in ids:
            im,L,sh=compor2(P,F,{**TODOS,**HER}[id],L); fr[id].append(reduzir(sombra(im,px*2,BX,[(2,1,18,5) if p!='anda' else (0,1,21,5)])))
        mp.append(meio(mapa(P,F,L,sh))); cab.append(F['cab']+[1 if (ol=='fecha' or p in('lambe','dorme') or (p=='estica' and math.sin(t*math.pi)>.4) or ol=='feliz') else 0])
    for id in ids: salvar(folha(fr[id],9),f'{OUT}/g_{id}.webp',86)
    return folha(mp,9),cab
def main(q):
    t0=time.time(); iniciar(); 
    if q=='prova':
        camera(BX,10,elev=18,u=17,amostras=8); from PIL import Image
        L=[('sopa','senta',0),('padaria','senta',0),('a8','senta',0),('a9','senta',0),('a11','senta',0),('a12','senta',0),('a14','anda',.25),('a13','anda',.25),('a20','senta',0),('a21','anda',.25),('a19','senta',0),('arte','dorme',0),('a10','anda',0),('gd','senta',0),('a7','pula',.2),('a18','lambe',0)]
        L=[x for x in L if len(sys.argv)<3 or x[0] in sys.argv[2].split(',')]
        W=400; out=Image.new('RGBA',(W*8,350*2),(150,180,130,255)); mo=Image.new('RGBA',(W*8,700),(0,0,0,255))
        for k,(id,p,t) in enumerate(L):
            o={**TODOS,**HER}[id]; limpar(); GT.ULT.clear(); gato(dict(o),p,t); F=quadro_info(); P=passes(); im,L_,sh=compor2(P,F,o); im=sombra(im,10,BX,[(2,1,18,5)])
            out.alpha_composite(Image.fromarray(reduzir(im)),(k%8*W,k//8*350)); mo.alpha_composite(Image.fromarray(meio(mapa(P,F,L_,sh)),'RGBA'),(k%8*W,k//8*350))
        out.save('/tmp/ref/prova.png'); mo.save('/tmp/ref/prova_m.png'); print('prova',time.time()-t0); return
    if q in('gatos','herois'):
        meta={}
        if q=='gatos':
            tipos={}; [tipos.setdefault(o['tipo'],[]).append(i) for i,o in TODOS.items()]
            for tp,ids in tipos.items():
                m,cab=grupo_gatos({'tipo':tp,**{'cor':'#fff','det':'#fff'}},ids,PXG); salvar_mapa(m,f'{OUT}/m_{tp}.webp'); meta[tp]=cab; print(tp,ids,round(time.time()-t0),flush=True)
        else:
            for id in HER: m,cab=grupo_gatos(HER[id],[id],PXHR); salvar_mapa(m,f'{OUT}/m_{id}.webp'); meta[id]=cab; print(id,round(time.time()-t0),flush=True)
        json.dump(meta,open(f'/tmp/ref/meta_{q}.json','w'))
    if q=='trab':
        camera(BJ,PXT*2,elev=18,u=17,amostras=8); meta={}
        for id,o in TRAB.items():
            fr=[];mp=[];cab=[]
            for i in range(10):
                limpar(); GT.ULT.clear(); job(JOB[id],dict(o),i/10); F=quadro_info(); P=passes(); im,L,sh=compor2(P,F,o); fr.append(reduzir(sombra(im,PXT*2,BJ,[(-4,2,26,7)] if id!='termas' else [(0,4,24,7)]))); mp.append(meio(mapa(P,F,L,sh))); cab.append(F['cab']+[1 if JOB[id] in('dormir','tocar','banho') else 0])
            salvar(folha(fr,5),f'{OUT}/t_{id}.webp',86); salvar_mapa(folha(mp,5),f'{OUT}/mt_{id}.webp'); meta[id]=cab; print(id,round(time.time()-t0),flush=True)
        json.dump(meta,open('/tmp/ref/meta_trab.json','w'))
if __name__=='__main__': main(sys.argv[1])
