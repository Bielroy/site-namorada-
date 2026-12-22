import numpy as np
def folha(fr,cols):
    h,w=fr[0].shape[:2]; L=-(-len(fr)//cols); s=np.zeros((h*L,w*cols,4),'u1')
    for i,f in enumerate(fr): s[(i//cols)*h:(i//cols+1)*h,(i%cols)*w:(i%cols+1)*w]=f
    return s
