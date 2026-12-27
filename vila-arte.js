/* =====================================================================
   ARTE DA VILA (pasta arte/): modelos 3D renderizados com o traço do jogo.
   g_<id>.webp  gatinho: 36 quadros (9×4) — sentar 0-7, olhos fechados 8-9,
                andar 10-17, lamber 18-21, espreguiçar 22-26, pular 27-31, dormir 32-35
   t_<id>.webp  gatinho trabalhando: 10 quadros (5×2)
   b_<id><fase>.webp construção · n_… janelas acesas · s_… neve no telhado
   Cada imagem só é baixada quando aparece; se faltar, o jogo usa o desenho antigo.
   ===================================================================== */
(function(){
'use strict';
const V='11', C=new Map(), ouvintes=[];
function img(n){
  let s=C.get(n); if(s) return s;
  s={ok:false,erro:false,img:new Image(),n:0}; C.set(n,s);
  const url='arte/'+n+'.webp?v='+V;
  s.img.decoding='async';
  s.img.onload=()=>{ s.ok=true; ouvintes.forEach(f=>f(n)); };
  s.img.onerror=()=>{ if(++s.n<3) setTimeout(()=>{ s.img.src=url+'&r='+s.n; },900*s.n); else { s.erro=true; ouvintes.forEach(f=>f(n)); } };
  s.img.src=url; return s;
}
const BG=[-40,-62,80,70], BT=[-54,-68,108,86];
const BH=[-34,-46,68,62], VIS=[-20,-8,8,24];
const AN={senta:[0,8,4],fecha:[8,2,1],anda:[10,8,9],lambe:[18,4,6],estica:[22,5,4],pula:[27,5,8],dorme:[32,4,1.4]};
const ADO=['#f4a35c','#fffaf3','#57514f','#cfcfcf','#f1d6ae','#bccbdc','#e8c9a4','#f6e7d6'];
const VR=window.VilaRoupas;
function idDe(o){
  if(!o) return null;
  if(o.heroi) return o.heroi+(o.disf?'d':'');
  if(o.raca!=null) return 'a'+o.raca;
  if(o.estacao) return o.estacao;
  if(o.capacete) return 'obra';
  if(o.capa) return o.antenas?'rainha2':'rainha';
  const nomes=window.VilaArte&&window.VilaArte.porNome; if(nomes&&o.nome&&nomes[o.nome]) return nomes[o.nome];
  const porCor=window.VilaArte&&window.VilaArte.porCor; if(porCor&&porCor[o.cor+o.det]) return porCor[o.cor+o.det];
  const i=ADO.indexOf(o.cor); return i>=0?'a'+i:null;
}
/* o que este gatinho está vestindo: o escolhido no guarda-roupa ou o de fábrica */
const VESTE={}; // preenchido pelo jogo: id do morador → {ch,ro,rp,co}
function visual(id,o){ if(o&&o.v) return o.v; return VESTE[id]||VR.PADRAO[id]||NADA; }
const NADA={};
const femea=(id,o)=>o&&o.sexo?o.sexo==='f':!!VR.FEM[id];
/* quadro de uma animação no tempo t (s) */
function quadro(an,t,vel){ const a=AN[an]||AN.senta; let i=Math.floor(t*a[2]*(vel||1))%a[1]; if(i<0) i+=a[1]; return a[0]+i; }
/* ---- roupa: pinta um quadro usando o mapa do corpo; guarda os últimos usados ---- */
const CAMADAS=new Map(), LIM=260;
const rgb=h=>{ const n=parseInt(h.slice(1),16); return [n>>16,(n>>8)&255,n&255]; };
function camada(mapa,cols,lin,f,rp,co){
  const k=mapa+'|'+f+'|'+rp+'|'+co; let q=CAMADAS.get(k); if(q){ CAMADAS.delete(k); CAMADAS.set(k,q); return q; }
  const D=VR.RP[rp], s=img(mapa); if(!D||!s.ok) return null;
  const w=Math.round(s.img.naturalWidth/cols), h=Math.round(s.img.naturalHeight/lin), cv=document.createElement('canvas'); cv.width=w; cv.height=h;
  const x=cv.getContext('2d',{willReadFrequently:true}); x.drawImage(s.img,(f%cols)*w,Math.floor(f/cols)*h,w,h,0,0,w,h);
  const I=x.getImageData(0,0,w,h), d=I.data, N=w*h, idx=new Uint8Array(N), P=D.c(VR.CORES[co]||VR.CORES[D.cor]).map(rgb), T=[74,58,46];
  for(let i=0;i<N;i++){ const j=i*4; if(d[j+3]<200) continue; const R=d[j]; idx[i]=R>=250?100+D.f(.3,.5,true):100+D.f((R/200*1.34-.32)/.8,d[j+1]/127.5-1,false); }
  for(let y=0;y<h;y++) for(let xx=0;xx<w;xx++){
    const i=y*w+xx, j=i*4, v=idx[i]; if(v<=100){ d[j+3]=0; continue; }
    const c=P[v-101]||P[0]; let borda=0;
    // contorno onde a roupa encontra o pelo; risquinho mais leve entre duas cores
    for(let e=1;e<=2;e++){ const n=[xx>=e?idx[i-e]:0,xx<w-e?idx[i+e]:0,y>=e?idx[i-w*e]:0,y<h-e?idx[i+w*e]:0]; for(const m of n){ if(m===100) borda=Math.max(borda,e===1?.95:.55); else if(m>100&&m!==v&&e===1) borda=Math.max(borda,.16); } }
    const B=d[j+2], L=Math.max((B>>4)/15,borda), sb=.55+(B&15)/15*.6;
    for(let q=0;q<3;q++){ let z=c[q]*Math.min(1,sb)+(sb>1?(255-c[q])*(sb-1)*.8:0); d[j+q]=z*(1-L)+T[q]*L; } d[j+3]=255;
  }
  x.putImageData(I,0,0); CAMADAS.set(k,cv); if(CAMADAS.size>LIM) CAMADAS.delete(CAMADAS.keys().next().value); return cv;
}
/* ---- chapéu / rosto colado na cabeça ---- */
function adereco(c,item,q,sobe){
  const M=window.ARTE_CHAPEUS; if(!M||!q) return; const i=M.ids.indexOf(item); if(i<0) return; const s=img('chapeus'); if(!s.ok) return;
  let v=0, m=99; VIS.forEach((a,k)=>{ const d=Math.abs(a-q[3]); if(d<m){ m=d; v=k; } });
  const w=s.img.naturalWidth/4, h=s.img.naturalHeight/M.ids.length;
  c.save(); c.translate(q[0],q[1]); if(q[2]) c.rotate(q[2]); c.drawImage(s.img,v*w,i*h,w,h,BH[0],BH[1],BH[2],BH[3]); c.restore();
}
function vestir(c,mapa,cols,lin,f,box,V,q,fem,natal,id){
  if(V.rp){ const r=camada(mapa,cols,lin,f,V.rp,V.co); if(r) c.drawImage(r,box[0],box[1],box[2],box[3]); }
  if(!q) return;
  if(fem&&!q[4]&&V.ro!=='escuros'&&V.ro!=='coracao'&&!/^(g|n|gd|nd)$/.test(id)) adereco(c,'cilios',q);
  if(V.ro&&!(q[4]&&V.ro==='x')) adereco(c,V.ro,q);
  const ch=V.ch||(natal&&!/^(g|n|rainha|rainha2)$/.test(id)?'noel':null); if(ch) adereco(c,ch,q);
}
function folha(c,s,cols,box,f,x,y,dir,esc,rot,sx,sy,depois){
  const w=s.img.naturalWidth/cols, h=w*box[3]/box[2];
  c.save(); c.translate(x,y); if(rot) c.rotate(rot); c.scale(esc*dir*(sx||1),esc*(sy||1));
  c.drawImage(s.img,(f%cols)*w,Math.floor(f/cols)*h,w,h,box[0],box[1],box[2],box[3]); if(depois) depois(); c.restore();
}
/* desenha um gatinho; devolve false se a arte dele ainda não chegou. op.o = o próprio gatinho (roupa, sexo) */
function gato(c,id,f,x,y,op){
  if(!id) return false; const base=id==='rainha2'?'rainha':id; const s=img('g_'+base); if(!s.ok) return false; op=op||{};
  const tp=VR.TIPO[id]||'normal', V=visual(id,op.o), M=window.ARTE_CABECAS, q=M&&(M.g[tp]||M.g.normal)[f];
  folha(c,s,9,BG,f,x,y,op.dir||1,op.esc||1,op.rot,op.sx,op.sy,()=>vestir(c,'m_'+tp,9,4,f,BG,V,q,femea(id,op.o),op.gorro,id)); return true;
}
function trabalho(c,id,t,x,y,op){
  const s=img('t_'+id); if(!s.ok) return false; op=op||{}; const f=Math.floor(t*(id==='soneca'?3:8))%10, V=visual(id,op.o), M=window.ARTE_CABECAS, q=M&&M.t[id]&&M.t[id][f];
  const W=id==='termas'?{ro:V.ro}:V; // no banho ninguém usa roupa
  folha(c,s,5,BT,f,x,y,op.dir||1,op.esc||1,0,1,1,()=>vestir(c,'mt_'+id,5,2,f,BT,W,q,femea(id,op.o),op.gorro&&id!=='termas',id)); return true;
}
/* pra usar nos painéis (HTML): um canvas pequeno que se desenha sozinho */
const VIVOS=new Map(); let nv=0;
function html(o,w,extra,V,an){ const id=typeof o==='string'?o:idDe(o); if(!id) return ''; const k='g'+(++nv); VIVOS.set(k,{id,o:{...(typeof o==='object'?o:{}),...(V?{v:V}:{})},an:an||'senta'}); if(VIVOS.size>400) VIVOS.delete(VIVOS.keys().next().value);
  const h=Math.round(w*.875); return `<canvas class="g3 ${extra||''}" data-g3="${k}" width="${Math.round(w*2)}" height="${h*2}" style="width:${w}px;height:${h}px"></canvas>`; }
function cenaTrabalho(id){ const k='g'+(++nv); VIVOS.set(k,{id,trab:1,o:{}}); return `<canvas class="g3 t3" data-g3="${k}" width="756" height="602"></canvas>`; }
const ALTO=/^(mago|cartola|coelho|noel|chef|coquinho|festa|antenas|coroa|astronauta|sapo)$/;
let relogio=0;
setInterval(()=>{ relogio+=.125; const l=document.querySelectorAll('canvas.g3'); let n=0; l.forEach(e=>{ const v=VIVOS.get(e.dataset.g3); if(!v||(v.feito&&(v.parado||l.length>30)&&v.feito>3)) return; const r=e.getBoundingClientRect(); if(!r.width||r.bottom<0||r.top>innerHeight) return; if(++n>40) return;
  const c=e.getContext('2d'), B=v.trab?BT:BG, z=!v.trab&&ALTO.test(visual(v.id,v.o).ch||'')?.8:1, k=e.width/B[2]*z; c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,e.width,e.height); c.setTransform(k,0,0,k,e.width/2-(B[0]+B[2]/2)*k,e.height-(B[1]+B[3])*k);
  if(v.trab?trabalho(c,v.id,relogio,0,0,{o:v.o}):gato(c,v.id,quadro(v.an,relogio),0,0,{o:v.o})) v.feito=(v.feito||0)+1; }); },125);
const _mv=(n,cor)=>{ const M=(window.ARTE_MOVEIS||{})[n]; if(!M) return null; const s=img('mv_'+n); return s.ok?{s,M,i:Math.min(cor||0,M.v-1)}:null; };
function movel(c,n,cor,x,y,op){ const q=_mv(n,cor); if(!q) return false; op=op||{}; const b=q.M.b, w=q.s.img.naturalWidth/q.M.v; c.save(); c.translate(x,y); c.scale((op.vira?-1:1)*(op.esc||1),op.esc||1); c.drawImage(q.s.img,q.i*w,0,w,q.s.img.naturalHeight,b[0],b[1],b[2],b[3]); c.restore(); return true; }
/* miniatura de um chapéu ou _mv (HTML) */
function mini(tipo,n,w,cor){ if(tipo==='mv'){ const M=(window.ARTE_MOVEIS||{})[n]; if(!M) return ''; const k=Math.min(w/M.b[2],w/M.b[3]), a=M.b[2]*k, h=M.b[3]*k; return `<span style="display:inline-block;width:${a}px;height:${h}px;background:url(arte/mv_${n}.webp?v=${V}) ${-Math.min(cor||0,M.v-1)*a}px 0/${a*M.v}px ${h}px no-repeat"></span>`; }
  const M=window.ARTE_CHAPEUS, i=M?M.ids.indexOf(n):-1; if(i<0) return ''; const e=w/BH[2], h=BH[3]*e; return `<span style="display:inline-block;width:${w}px;height:${Math.round(h*.82)}px;background:url(arte/chapeus.webp?v=${V}) ${-2*w}px ${-i*h-(M.ids.indexOf('oculos')<=i&&i<M.ids.indexOf('gorro_g')?h*.18:0)}px/${w*4}px ${h*M.ids.length}px no-repeat"></span>`; }
const fig=(n,est)=>`<img class="fig3" src="arte/${n}.webp?v=${V}" alt="" style="${est||''}">`;
window.Arte3={img,gato,trabalho,quadro,idDe,html,fig,AN,movel,mini,VESTE,visual,cenaTrabalho,adereco,aoCarregar:f=>ouvintes.push(f),V};
})();
