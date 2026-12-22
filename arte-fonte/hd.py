from gatos_render import *
iniciar(); PXH=5.2; camera(BJ,PXH*2,elev=18,u=17,amostras=8); t=time.time()
for id in 'cinema balao observatorio biblioteca pomar casinha sorvete flor carta arte termas'.split():
    fr=[]; o=RES[id]
    for i in range(10): limpar(); job(JOB[id],o,i/10); P=passes(); im=sombra(compor(P,P1(o)),PXH*2,BJ,[(-4,2,26,7)]); fr.append(reduzir(im))
    salvar(folha(fr,5),f'{OUT}/h_{id}.webp',84); print(id,time.time()-t,flush=True)
