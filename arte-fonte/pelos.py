"""Pelagem pintada por posição (sem geometria): cada raça é uma receita. E coordenadas do corpo pra vestir roupas."""
import numpy as np
from toon import hx
st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def bola(P,c,r,q=.05): d=np.linalg.norm((P-np.array(c,'f4'))/np.array(r,'f4'),axis=-1); return 1-st(1-q,1+q,d)
def manchas(P,cs): 
    m=np.zeros(P.shape[:-1],'f4')
    for c,r in cs: m=np.maximum(m,bola(P,c,r,.06))
    return m
EM_PE=('senta','lambe','pula','pe','banho')
def corpo_rt(pose,P):
    """(h, ang): h 0=pescoço..1=barra da roupa; ang -1..1, 0=frente/barriga, ±1=costas"""
    x,y,z=P[...,0],P[...,1],P[...,2]
    if pose in EM_PE: return (1.5-z)/1.0, np.arctan2(x,-(y-.1))/np.pi
    if pose=='dorme': return (x+.5)/1.15, np.arctan2(y-.15,-(z-.35))/np.pi
    return (y+.78)/1.5, np.arctan2(x,.92-z)/np.pi
def perna(pose,P,k=0):
    """1 onde é perna; devolve (frente, tras) com altura z"""
    y,z=P[...,1],P[...,2]
    if pose in('senta','lambe'): return (y<-.53)&(z<.98), z<.42
    if pose in EM_PE: return np.zeros_like(z,bool), z<.42
    if pose=='dorme': return (P[...,0]<-.28)&(y<-.5)&(z<.4), np.zeros_like(z,bool)
    lim=.66 if pose=='anda' else .52
    return (z<lim)&(y<.2), (z<lim)&(y>=.2)
def pinta(o,parte,P,pose,rabo):
    """devolve cor (n,3)"""
    n=P.shape[0]; C=lambda k,d='cor': np.array(hx(o.get(k) or o.get(d) or '#ffffff'),'f4'); cor,det,claro=C('cor'),C('det'),C('claro')
    out=np.tile(cor,(n,1)); pel=o.get('pel','liso'); mistura=lambda m,c: out.__iadd__((c-out)*m[:,None])
    x,y,z=P[:,0],P[:,1],P[:,2]
    foc=o.get('focinho',1)
    if parte=='cabeca':
        f=y<.35
        if pel=='siames': mistura(bola(P,(0,-.75,-.22),(.62,.6,.62),.3),det)
        if pel=='calico': mistura(manchas(P,[((.62,-.3,.5),(.62,.8,.55)),((-.9,.4,.1),(.5,.7,.6))]),det); mistura(manchas(P,[((-.55,-.2,.72),(.48,.7,.42)),((.9,.5,-.3),(.4,.6,.5))]),C('det2'))
        if pel=='fraja': mistura((1-st(.0,.05,np.abs(x)-(.12+np.clip(-(z-.25),0,2)*.55)))*(z<.55)*(y<.2),claro)
        if pel in('listras','tigrado'):
            for a,b0,b1,w in((0,.42,.9,.06),(-.23,.46,.84,.055),(.23,.46,.84,.055)): mistura((1-st(w*.7,w*1.15,np.abs(x-a*(1+.2*(z-.6)))))*st(b0-.05,b0+.08,z)*(1-st(b1-.02,b1+.06,z))*f,det)
            for z0 in(.12,-.1): mistura((1-st(.03,.055,np.abs(z-z0-.12*(np.abs(x)-.9))))*st(.84,.93,np.abs(x))*(y<.3),det)
        if pel=='pintas': mistura(manchas(P,[((s*a,-.5,b),(r,.6,r)) for s in(-1,1) for a,b,r in((.12,.62,.07),(.34,.58,.075),(.24,.74,.06),(.93,.12,.07),(.86,.3,.06))]),det)
        if pel=='duo': mistura(st(-.02,.02,x),det)
        if foc and pel not in('siames','fraja','duo'): mistura(bola(P,(0,-.9,-.46),(.36,.4,.24),.1),claro)
    elif parte=='orelha':
        if pel in('siames','fraja'): out[:]=det if pel=='siames' else cor
        elif pel=='calico': out[:]=np.where((x>0)[:,None],det,C('det2'))
        elif pel=='duo': out[:]=np.where((x>0)[:,None],det,cor)
        elif o.get('orelha'): out[:]=C('orelha')
    elif parte in('corpo','braco'):
        h,a=corpo_rt(pose,P); costas=np.abs(a)
        f,t=perna(pose,P)
        if pel in('listras','tigrado') and parte=='corpo':
            q=np.sin(h*(17 if pel=='tigrado' else 13)+costas*1.6); mistura(st(.45,.62,q)*st(.42,.52,costas)*(h>.08)*(~f),det)
        if pel=='pintas': mistura(((np.sin(h*19)*np.sin(a*21+np.floor(h*3.02)*1.57))>.42).astype('f4')*(costas>.25),det)
        if pel=='calico': mistura(manchas(np.stack([h,a,a*0],-1),[((.35,.7,0),(.3,.3,9)),((1.0,-.9,0),(.35,.4,9)),((.9,.35,0),(.22,.18,9))]),det); mistura(manchas(np.stack([h,a,a*0],-1),[((.5,-.62,0),(.32,.24,9)),((.95,.85,0),(.3,.2,9))]),C('det2'))
        if pel=='siames': mistura(np.where(f|t,1.,0.).astype('f4') if parte=='corpo' else np.ones(n,'f4')*.0,det)
        if pel=='duo': mistura((a>0).astype('f4'),det)
    elif parte=='barriga':
        if o.get('barriga',1) and pel!='siames': out[:]=claro
    elif parte=='pata':
        out[:]=det if pel=='siames' else claro if o.get('meias',1) else cor
    elif parte=='rabo':
        if pel in('siames',): out[:]=det
        elif pel=='calico': out[:]=C('det2')
        elif rabo:
            tip=np.array(rabo[-1],'f4'); d=np.linalg.norm(P-tip,axis=1)
            if pel in('listras','tigrado','pintas'): mistura(np.maximum(1-st(.2,.27,d),(1-st(.06,.1,np.abs((d%.42)-.02)))*(d>.3)),det)
            elif pel=='fraja' or o.get('ponta_rabo'): mistura(1-st(.26,.32,d),claro if pel=='fraja' else det)
    return out
