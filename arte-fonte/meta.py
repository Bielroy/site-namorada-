import sys; sys.path.insert(0,'.')
import casas_render as CR, casas
from gatos_render import *
def cab(): 
    for o in bpy.data.objects:
        if o.name.startswith('cab'): return o.parent.matrix_world
def q():
    bpy.context.view_layer.update(); m=cab(); a=proj(m@Vector((0,0,.72))); b=proj(m@Vector((0,0,0))); return [round(a[0],1),round(a[1],1),round(a[0]-b[0],1),round(b[1]-a[1],1)]
iniciar(); camera(BX,2,elev=18,u=17); t0=time.time(); G={};TT={}
o=dict(RES['padaria']); L=[]
for p,t,ol in POS: limpar(); gato(o,p,t,olho=ol); L.append(q())
for id in RES: G[id]=0
for id,o in RES.items():
    TT[id]=[]
    for i in range(10): limpar(); job(JOB[id],o,i/10); TT[id].append(q())
F={}
for id,fn in casas.TODAS.items():
    for f in(0,1,2):
        limpar(); B=CR.BA if id in('balao','casinha') else CR.BC; camera(B,2,elev=24,u=20,az=CR.AZ.get(id,0)); casas.CHAM.clear(); fn(f); bpy.context.view_layer.update(); F.setdefault(id,[]).append([[round(v) for v in proj(c)] for c in casas.CHAM])
js="/* posição da cabeça em cada quadro (gorrinho de Natal) e das chaminés (fumaça). gerado junto com a arte */\nwindow.ARTE_CABECAS=(()=>{ const g=%s; return {g:new Proxy({},{get:()=>g}),t:%s,fum:%s}; })();\n"%(json.dumps(L,separators=(',',':')),json.dumps(TT,separators=(',',':')),json.dumps(F,separators=(',',':')))
open(OUT+'/cabecas.js','w').write(js); print('meta ok',len(js),time.time()-t0)
