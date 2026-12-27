import sys; sys.path.insert(0,'.')
from jobs import *; import json,time
OUT='/home/claude/site-namorada-/arte'; os.makedirs(OUT,exist_ok=True)
def G(id,cor,det,listras=0,**k): return id,dict(cor=cor,det=det,listras=listras,**k)
RES=dict([G('sopa','#fffaf3','#ecd6c2'),G('padaria','#f1d6ae','#c9a072',1),G('horta','#bccbdc','#8ea3bd',1,ac=('palha',)),G('lenha','#f3dcb8','#d3a878',1,camisa=1,lenco='#c25a6c'),G('pesca','#f4a35c','#d9793a',1,ac=('pescador',)),
 G('fogueira','#57514f','#3a3535',0,claro='#8a827e'),G('violao','#cfcfcf','#9a9a9a',1),G('soneca','#f2dcc0','#d8b48c',1),G('cafe','#f7dfe3','#e8a9b6',0,avental='#c25a6c',lenco='#c25a6c'),G('cinema','#ddd5ec','#a99cc9',1,ac=('oculos',),armacao='#5c4a6e'),
 G('balao','#e8c9a4','#8a6a4e',0,ac=('pescador',),lenco='#e3798a'),G('observatorio','#5f6691','#33374f',1,claro='#c9cde6',lenco='#f2c14e'),G('biblioteca','#d9c8a9','#a8916b',1,ac=('oculos',)),G('pomar','#f6c9b8','#e0957e',0,lenco='#86a86b'),G('casinha','#fbe9d0','#e8bf8f',1,lenco='#86afcf'),
 G('sorvete','#fdf0e4','#e7b7c4',1,lenco='#a9dcc4'),G('flor','#cdb79c','#8f7355',1,ac=('laco',)),G('carta','#a9a4a0','#6f6a68',1,claro='#fffaf3',lenco='#5c7fa8'),G('arte','#fffaf3','#e6a15c',1,ac=('boina',)),G('termas','#e9b98d','#b9804f',1),
 G('obra','#f2c78f','#c9a072',1,ac=('capacete',))])
JOB=dict(sopa='mexer',padaria='cortar',horta='regar',lenha='machado',pesca='pescar',fogueira='tostar',violao='tocar',soneca='dormir',cafe='servir',cinema='projetar',balao='mapa',observatorio='olhar',biblioteca='ler',pomar='colher',casinha='varrer',sorvete='sorvete',flor='buque',carta='carta',arte='pintar',termas='banho',obra='martelar')
ADO=[['#f4a35c','#d9793a',1],['#fffaf3','#e2cdb9',0],['#57514f','#3a3535',0],['#cfcfcf','#9a9a9a',1],['#f1d6ae','#c9a072',1],['#bccbdc','#8ea3bd',1],['#e8c9a4','#8a6a4e',0],['#f6e7d6','#e3a568',1]]
V='#b9dc4c'; VC='#e4f2b0'
ESP={'rainha':dict(cor='#fffdf8',det='#efe2d4',listras=0,ac=('coroa',),capa=1),'rainha2':dict(cor='#fffdf8',det='#efe2d4',listras=0,ac=('antenas',),capa=1,ponta='#fff2b8'),
 'g':dict(cor=V,det='#9cc63a',claro=V,listras=0,heroi='g'),'n':dict(cor=V,det='#9cc63a',claro=V,listras=0,heroi='n'),
 'gd':dict(cor='#a7896b',det='#836a51',claro='#e9dcc8',listras=1,heroi='g',disf=1,moletom='#5c7fa8',lenco='#5c7fa8'),'nd':dict(cor='#e6d2b8',det='#c9ad8c',listras=1,heroi='n',disf=1,lenco='#e3798a')}
BX=[-40,-62,80,70]; BJ=[-54,-68,108,86]; PX=2.4
POS=[('senta',i/8,None) for i in range(8)]+[('senta',0,'fecha'),('senta',.5,'fecha')]+[('anda',i/8,None) for i in range(8)]+[('lambe',i/4,None) for i in range(4)]+[('estica',i/4,None) for i in range(5)]+[('pula',i/5,'feliz') for i in range(5)]+[('dorme',i/4,None) for i in range(4)]
def P1(o): 
    p=pal(o); 
    if not o.get('listras'): p['det']=p['cor'] 
    return p
def folha(fr,cols): 
    h,w=fr[0].shape[:2]; L=-(-len(fr)//cols); s=np.zeros((h*L,w*cols,4),'u1')
    for i,f in enumerate(fr): s[(i//cols)*h:(i//cols+1)*h,(i%cols)*w:(i%cols+1)*w]=f
    return s
def chave(o): return json.dumps([o.get('heroi'),o.get('disf'),o.get('ac',()),bool(o.get('camisa')),bool(o.get('avental')),bool(o.get('moletom')),bool(o.get('capa')),bool(o.get('lenco'))])
def base(o,nome):
    out=[];cab=[]
    for p,t,ol in POS:
        limpar(); q=dict(o); q['listras']=1; g,h=gato(q,p,t,olho=ol); bpy.context.view_layer.update(); m=h.matrix_world
        a=proj(m@Vector((0,0,.72))); b=proj(m@Vector((0,0,0))); c=proj(m@Vector((0,-.5,0))); cab.append([round(v,1) for v in(a[0],a[1],a[0]-b[0],b[1]-a[1],c[0]-b[0])]); P=passes(); P['L']=linhas(P); out.append(P)
    return out,cab
def herois(px=4,amostras=12):
    camera(BX,px*2,elev=18,u=17,amostras=amostras)
    for id in('g','n','gd','nd'):
        o=ESP[id]; ims=[]
        for p,t,ol in POS:
            limpar(); q=dict(o); q['listras']=1; gato(q,p,t,olho=ol); P=passes()
            b=P['al']>.5
            if b[:2].any() or b[-2:].any() or b[:,:2].any() or b[:,-2:].any(): print('CORTADO',id,len(ims),p,flush=True)
            im=compor(P,P1(o),linhas(P,ext=.72,inter=.4,fino=.22),ink=(74,58,46))
            ims.append(reduzir(sombra(im,px*2,BX,[(2,1,18,5) if p!='anda' else (0,1,21,5)])))
        salvar(folha(ims,9),f'{OUT}/g_{id}.webp',88); print(id,flush=True)
def main(parte):
    t0=time.time(); iniciar(); meta={}
    if parte=='jobs':
        camera(BJ,PX*2,elev=18,u=17,amostras=10)
        for id,o in RES.items():
            fr=[]
            for i in range(10):
                limpar(); job(JOB[id],o,i/10); P=passes(); im=compor(P,P1(o)); im=sombra(im,PX*2,BJ,[(-4,2,26,7)] if id!='termas' else [(0,4,24,7)]); fr.append(reduzir(im))
            salvar(folha(fr,5),f'{OUT}/t_{id}.webp',86); print(id,time.time()-t0,flush=True)
        return
    camera(BX,PX*2,elev=18,u=17,amostras=10); grupos={}
    todos={**{k:v for k,v in RES.items()},**{f'a{i}':dict(cor=a,det=b,listras=c) for i,(a,b,c) in enumerate(ADO)},**ESP}; todos.pop('obra'); todos=ESP if parte=='esp' else todos
    if parte=='herois': return herois()
    for id,o in todos.items(): grupos.setdefault(chave(o),[]).append((id,o))
    for k,l in grupos.items():
        fr,cab=base(l[0][1],k)
        for id,o in l:
            q=P1(o); ims=[]
            for P,(p,t,_) in zip(fr,POS): ims.append(reduzir(sombra(compor(P,q,P['L']),PX*2,BX,[(2,1,18,5) if p!='anda' else (0,1,21,5)])))
            salvar(folha(ims,9),f'{OUT}/g_{id}.webp',86); meta[id]=cab
        print(k,[i for i,_ in l],time.time()-t0,flush=True)
    json.dump({'cab':meta},open(f'gatos_meta.json','w'))
if __name__=="__main__": main(sys.argv[1])
