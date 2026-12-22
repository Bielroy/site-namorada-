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
const V='10', C=new Map(), ouvintes=[];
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
const AN={senta:[0,8,4],fecha:[8,2,1],anda:[10,8,9],lambe:[18,4,6],estica:[22,5,4],pula:[27,5,8],dorme:[32,4,1.4]};
const ADO=['#f4a35c','#fffaf3','#57514f','#cfcfcf','#f1d6ae','#bccbdc','#e8c9a4','#f6e7d6'];
function idDe(o){
  if(!o) return null;
  if(o.heroi) return o.heroi+(o.disf?'d':'');
  if(o.bufao) return null;
  if(o.estacao) return o.estacao;
  if(o.capa) return o.antenas?'rainha2':'rainha';
  const nomes=window.VilaArte&&window.VilaArte.porNome; if(nomes&&o.nome&&nomes[o.nome]) return nomes[o.nome];
  const porCor=window.VilaArte&&window.VilaArte.porCor; if(porCor&&porCor[o.cor+o.det]) return porCor[o.cor+o.det];
  const i=ADO.indexOf(o.cor); return i>=0?'a'+i:null;
}
/* quadro de uma animação no tempo t (s) */
function quadro(an,t,vel){ const a=AN[an]||AN.senta; let i=Math.floor(t*a[2]*(vel||1))%a[1]; if(i<0) i+=a[1]; return a[0]+i; }
function folha(c,s,cols,box,f,x,y,dir,esc,rot,sx,sy){
  const w=s.img.naturalWidth/cols, h=w*box[3]/box[2];
  c.save(); c.translate(x,y); if(rot) c.rotate(rot); c.scale(esc*dir*(sx||1),esc*(sy||1));
  c.drawImage(s.img,(f%cols)*w,Math.floor(f/cols)*h,w,h,box[0],box[1],box[2],box[3]); c.restore();
}
/* desenha um gatinho; devolve false se a arte dele ainda não chegou */
function gato(c,id,f,x,y,op){
  if(!id) return false; const s=img('g_'+id); if(!s.ok) return false; op=op||{};
  folha(c,s,9,BG,f,x,y,op.dir||1,op.esc||1,op.rot,op.sx,op.sy);
  if(op.gorro) gorro(c,id,f,x,y,op,CAB); return true;
}
function trabalho(c,id,t,x,y,op){
  const s=img('t_'+id); if(!s.ok) return false; op=op||{}; const f=Math.floor(t*(id==='soneca'?3:8))%10;
  folha(c,s,5,BT,f,x,y,op.dir||1,op.esc||1); if(op.gorro) gorro(c,id,f,x,y,op,CABT); return true;
}
/* gorrinho de Natal preso na cabeça (posição de cada quadro em arte/cabecas.js) */
const SEMGORRO=/^(horta|pesca|balao|arte|rainha|rainha2|g|n|gd|nd)$/;
let CAB=null, CABT=null; 
function gorro(c,id,f,x,y,op,T){
  if(SEMGORRO.test(id)) return; if(!T){ const M=window.ARTE_CABECAS; if(!M) return; CAB=M.g; CABT=M.t; T=op.trab?CABT:CAB; }
  const k=T&&T[/^a\d$/.test(id)?'padaria':id]; const q=k&&k[f]; if(!q) return; const s=img('d_noel'); if(!s.ok) return;
  const e=op.esc||1, d=op.dir||1; c.save(); c.translate(x,y); if(op.rot) c.rotate(op.rot); c.scale(e*d*(op.sx||1),e*(op.sy||1)); c.translate(q[0],q[1]); c.rotate(Math.atan2(q[2],q[3])); c.drawImage(s.img,-20,-22,40,32); c.restore();
}
/* pra usar nos painéis (HTML): gatinho sentado, respirando */
function html(o,w,extra){ const id=typeof o==='string'?o:idDe(o); if(!id) return ''; return `<span class="g3 ${extra||''}" style="width:${w}px;height:${Math.round(w*.875)}px;background-image:url(arte/g_${id}.webp?v=${V})"></span>`; }
const fig=(n,est)=>`<img class="fig3" src="arte/${n}.webp?v=${V}" alt="" style="${est||''}">`;
window.Arte3={img,gato,trabalho,quadro,idDe,html,fig,AN,aoCarregar:f=>ouvintes.push(f),V};
})();
