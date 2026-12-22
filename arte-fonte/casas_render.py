import sys; sys.path.insert(0,'.')
from casas import *; import time, casas, json
OUT='/home/claude/site-namorada-/arte'; BC=[-104,-130,208,180]; BA=[-104,-190,208,232]
AZ=dict(sopa=-20,padaria=16,horta=-14,lenha=20,pesca=-16,cafe=-20,biblioteca=20,sorvete=14,flor=-18,carta=20,arte=20,termas=-14,casinha=14,pomar=-10,observatorio=-12,soneca=12,balao=0)
META={}
def vai(id,fs,px=2.4,dbl=2,am=10):
    B=BA if id in('balao','casinha') else BC
    for f in fs:
        limpar(); iniciar(); camera(B,px*dbl,elev=24,u=20,amostras=am,az=AZ.get(id,0)); casas._g[0]=1000; casas.CHAM.clear(); TODAS[id](f); META.setdefault(id,{})[f]=[[round(v) for v in proj(q)] for q in casas.CHAM]; P=passes(); L=linhas(P,1.05,.62)
        salvar(reduzir(neve(P,L,px,dbl),dbl),f'{OUT}/s_{id}{f}.webp',72); im=compor(P,{'jan':'#fff0bd'},L); im=sombra(im,px*dbl,B,[(6,4,62 if id!='balao' else 34,17)],op=.17); im=reduzir(im,dbl) if dbl>1 else im; salvar(im,f'{OUT}/b_{id}{f}.webp',86)
        j=((P['m']==MATS.index('jan')) if 'jan' in MATS else P['m']<0).astype('f4')*(1-L); px_=px*dbl; h=cv2.GaussianBlur(j,(0,0),px_*3.2)*.75; a=np.clip(j*.95+h,0,1); n=np.dstack([np.full_like(a,255),np.full_like(a,206),np.full_like(a,110),a*255]).astype('u1'); salvar(reduzir(n,dbl*2),f'{OUT}/n_{id}{f}.webp',70)
if __name__=='__main__':
    t=time.time()
    for id in (sys.argv[1].split(',') if sys.argv[1]!='todas' else TODAS): 
        for q in sys.argv[2]:
            try: vai(id,[int(q)]); print(id+q,time.time()-t,flush=True)
            except Exception as e: print('ERRO',id,q,repr(e),flush=True)
    json.dump(META,open('casas_meta_%s.json'%sys.argv[2],'w'))
