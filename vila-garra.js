/* =====================================================================
   MÁQUINA DE BRINDES: garra que pega chapéus, móveis e pelúcias.
   Segure ◀ ▶ pra mover e aperte PEGAR. Cada jogada custa 1 ficha.
   ===================================================================== */
(function(){
'use strict';
const A=window.Arte3, INK='#4a3a2e', S=()=>window.VilaApi, SW=360, SH=470, X0=44, X1=316, TOPO=74, PISO=352, CALHA=74;
let ov=null, cv=null, c=null, on=false, raf=0, ult=0, T=0, D=1, k=1, ox=0, oy=0, P=[], G=null, dir=0, res=null, faisc=[];
/* sorteio do que entra na máquina: [tipo, id, raridade] — t: ch chapéu, ro rosto, mv móvel, m moedas, h corações */
function novoBrinde(){
  const VR=S().VR, v=S().vila, r=Math.random(), pega=l=>l[Math.floor(Math.random()*l.length)];
  const ex=t=>{ const Q=t==='ch'?VR.CH:VR.RO; return Object.keys(Q).filter(i=>!v.itens[t+':'+i]&&!(t==='ch'&&(i==='laco'||i==='festa'))); };
  if(r<.34){ const M=window.VilaCasa?VilaCasa.MOVEIS:{}, l=Object.keys(M).filter(i=>M[i][3]&&i!=='ursao'); if(Math.random()<.08) return {t:'mv',id:'ursao'}; return {t:'mv',id:pega(l)}; }
  if(r<.68){ const l=ex('ch'), so=l.filter(i=>VR.CH[i][2]); if(l.length) return {t:'ch',id:pega(so.length&&Math.random()<.55?so:l)}; }
  if(r<.8){ const l=ex('ro'); if(l.length) return {t:'ro',id:pega(l)}; }
  return Math.random()<.6?{t:'m',id:'saco'}:{t:'h',id:'coracao'};
}
const nome=b=>b.t==='ch'?S().VR.CH[b.id][0]:b.t==='ro'?S().VR.RO[b.id][0]:b.t==='mv'?VilaCasa.MOVEIS[b.id][0]:b.t==='m'?'saquinho de moedas':'pote de corações';
function encher(){ while(P.length<13){ const b=novoBrinde(), n=P.length; P.push({...b,x:0,y:0,rot:(Math.random()-.5)*.5,cor:Math.floor(Math.random()*4),cai:1}); } arrumar(); }
function arrumar(){ // três fileirinhas empilhadas, a de trás mais alta
  const f=[[5,PISO-46],[4,PISO-24],[4,PISO-4]]; let i=0; f.forEach(([n,y],j)=>{ for(let q=0;q<n&&i<P.length;q++,i++){ const b=P[i]; b.fx=CALHA+50+(q+.5+(j%2?.12:-.05))*((X1-CALHA-62)/n)+((b.rot*31)%6); b.fy=y; if(b.cai===1){ b.x=b.fx; b.y=y; b.cai=0; } } }); }
const TAMB=b=>b.t==='mv'?(b.id==='ursao'?.6:b.id==='bolinhas'||b.id==='luzinhas'?.5:.92):1;
function brinde(b,x,y,rot,e){
  c.save(); c.translate(x,y); c.rotate(rot||0); c.scale(e||1,e||1);
  if(b.t==='mv'){ const m=(window.ARTE_MOVEIS||{})[b.id], s=TAMB(b); if(m) A.movel(c,b.id,b.cor,0,m.t==='p'?-(m.b[1]+m.b[3])*s:0,{esc:s}); }
  else if(b.t==='ch'||b.t==='ro'){ c.fillStyle='rgba(255,250,240,.96)'; c.strokeStyle=INK; c.lineWidth=2; c.beginPath(); c.arc(0,-19,19,0,6.283); c.fillStyle=['#fbd9e0','#d5e8f3','#dcebc8','#fbe9b8'][b.cor]; c.fill(); c.stroke(); c.save(); c.beginPath(); c.arc(0,-19,18,0,6.283); c.clip(); c.translate(0,b.t==='ch'?-6:-20); c.scale(.62,.62); A.adereco(c,b.id,[0,0,0,8,0]); c.restore(); c.fillStyle='rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-8,-29,5,3,-.6,0,6.283); c.fill(); }
  else if(b.t==='m'){ c.fillStyle='#d9b48a'; c.strokeStyle=INK; c.lineWidth=2; c.beginPath(); c.moveTo(-7,-28); c.bezierCurveTo(-26,-16,-20,0,0,0); c.bezierCurveTo(20,0,26,-16,7,-28); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-9,-35); c.lineTo(-6,-28); c.lineTo(6,-28); c.lineTo(9,-35); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#f2c14e'; c.beginPath(); c.arc(0,-13,7,0,6.283); c.fill(); c.stroke(); }
  else { c.fillStyle='#d5e8f3'; c.strokeStyle=INK; c.lineWidth=2; c.beginPath(); c.roundRect?c.roundRect(-15,-28,30,28,7):c.rect(-15,-28,30,28); c.fill(); c.stroke(); c.fillStyle='#e8909f'; c.fillRect(-13,-34,26,7); c.strokeRect(-13,-34,26,7); [[-6,-9],[5,-8],[0,-18]].forEach(q=>{ c.fillStyle='#e3606e'; const x=q[0],y=q[1],r=5; c.beginPath(); c.moveTo(x,y+r); c.bezierCurveTo(x-r*1.6,y-r*.2,x-r*.8,y-r*1.3,x,y-r*.35); c.bezierCurveTo(x+r*.8,y-r*1.3,x+r*1.6,y-r*.2,x,y+r); c.fill(); }); }
  c.restore();
}
function montar(raiz){
  if(ov) return; ov=document.createElement('div'); ov.id='vl-garra';
  ov.innerHTML=`<canvas></canvas><div class="ch"><button class="vl-round" data-a="sair" aria-label="sair">${S().ic('close')}</button><div class="ct"><b>máquina de brindes</b><small></small></div><span class="vl-pill"></span></div><div class="gb"><button class="dir" data-d="-1" aria-label="esquerda">◀</button><button class="pega" data-a="pegar">pegar!</button><button class="dir" data-d="1" aria-label="direita">▶</button></div><div class="cp"></div>`;
  raiz.appendChild(ov); cv=ov.querySelector('canvas'); c=cv.getContext('2d');
  ov.querySelectorAll('.dir').forEach(b=>{ const d=Number(b.dataset.d), s=e=>{ e.preventDefault(); dir=d; try{ b.setPointerCapture(e.pointerId); }catch(_){} if(G.e==='espera') jogar(); }, f=()=>{ if(dir===d) dir=0; }; b.addEventListener('pointerdown',s); b.addEventListener('pointerup',f); b.addEventListener('pointercancel',f); b.addEventListener('lostpointercapture',f); b.addEventListener('contextmenu',e=>e.preventDefault()); });
  ov.addEventListener('click',e=>{ const b=e.target.closest('[data-a]'); if(!b) return; e.stopPropagation(); const a=b.dataset.a;
    if(a==='sair'){ if(G.e==='espera'||G.e==='mira') fechar(); } else if(a==='pegar'){ if(G.e==='espera') jogar(); else if(G.e==='mira') descer(); } else if(a==='ok'){ res=null; ui(); } else if(a==='trocar') trocar(); });
  window.addEventListener('resize',()=>{ if(on) medir(); });
}
function medir(){ const W=ov.clientWidth, H=ov.clientHeight; D=Math.min(2,window.devicePixelRatio||1); cv.width=Math.round(W*D); cv.height=Math.round(H*D); cv.style.width=W+'px'; cv.style.height=H+'px'; const h=H-76-128; k=Math.min(W/SW,h/SH); ox=(W-SW*k)/2; oy=70+Math.max(0,(h-SH*k)/2); }
function abrir(raiz){ montar(raiz); on=true; ov.classList.add('on'); medir(); G={e:'espera',x:200,y:TOPO+26,ab:1,b:null,t:0}; res=null; faisc=[]; dir=0; encher(); ui(); ult=0; cancelAnimationFrame(raf); raf=requestAnimationFrame(loop); }
function fechar(){ if(!on) return; if(G&&G.b){ entregar(true); } on=false; res=null; cancelAnimationFrame(raf); ov.classList.remove('on'); S().hud(); S().dots(); }
function ui(){ const f=S().vila.fichas; ov.querySelector('.vl-pill').innerHTML=`${S().ic('ficha')} ${f}`; ov.querySelector('.ct small').textContent=G.e==='mira'?'solte quando estiver em cima!':f?'cada jogada usa 1 ficha':'acabaram as fichas'; ov.querySelector('.pega').textContent=G.e==='espera'?(f?'jogar':'sem fichas'):'pegar!'; ov.querySelector('.pega').classList.toggle('no',G.e==='espera'?!f:G.e!=='mira');
  const p=ov.querySelector('.cp'); p.classList.toggle('on',!!res); if(res) p.innerHTML=`<div class="cx"><canvas width="320" height="260"></canvas>${res}</div>`; }
function jogar(){ const v=S().vila; if(res) return; if(v.fichas<=0){ res=`<h2>acabaram as fichas</h2><p class="vl-small" style="font-size:14px">você ganha 3 por dia, e mais nas missões e nos eventos da vila. ou troque corações:</p><button class="vl-btn ${v.coracoes<5?'no':'rose'}" data-a="trocar">1 ficha por ${S().ic('heart')} 5</button><div style="height:8px"></div><button class="vl-btn" data-a="ok">voltar</button>`; dir=0; ui(); const x=ov.querySelector('.cx canvas'); if(x) x.remove(); return; }
  v.fichas--; v.garra.n++; S().prog('garra',1); S().salvar(); G.e='mira'; G.t=20; S().Som.blip(1.2); ui(); }
function trocar(){ const v=S().vila; if(v.coracoes<5){ toast('faltam corações — faça carinho nos gatinhos!'); return; } v.coracoes-=5; v.fichas++; S().salvar(); S().Som.chime(); S().hud(); res=null; ui(); }
function descer(){ G.e='desce'; dir=0; S().Som.blip(.7); ui(); }
function altura(x){ let y=PISO-6; P.forEach(b=>{ if(Math.abs(b.fx-x)<20) y=Math.min(y,b.fy-34); }); return y; }
function passo(dt){
  T+=dt; faisc=faisc.filter(f=>(f.t+=dt)<1);
  P.forEach(b=>{ b.x+=(b.fx-b.x)*Math.min(1,dt*7); b.y+=(b.fy-b.y)*Math.min(1,dt*9); });
  const g=G; if(!g||res) return;
  if(g.e==='mira'){ g.v=(g.v||0)+(dir*108-(g.v||0))*Math.min(1,dt*7); g.x=Math.max(X0+18,Math.min(X1-20,g.x+g.v*dt)); g.t-=dt; if(g.t<=0) descer(); }
  else if(g.e==='desce'){ g.y+=dt*170; const al=altura(g.x)-12; if(g.y>=al){ g.y=al; g.e='fecha'; g.t=.45; } }
  else if(g.e==='fecha'){ g.ab=Math.max(0,g.ab-dt*3); g.t-=dt; if(g.t<=0){
      let m=null, md=99; P.forEach(b=>{ const d=Math.abs(b.fx-g.x)+(b.fy<PISO-40?0:b.fy<PISO-20?-1:-2); if(d<md){ md=d; m=b; } });
      const v=S().vila, dd=m?Math.abs(m.fx-g.x):99; if(m&&dd<24){ const ajuda=v.garra.seg>=3; g.b=m; P=P.filter(b=>b!==m); g.cai=ajuda||Math.random()<.9-dd/24*.62-(m.id==='ursao'?.15:0)?null:TOPO+60+Math.random()*(g.y-TOPO-90); S().Som.blip(1.4); } g.e='sobe'; } }
  else if(g.e==='sobe'){ g.y-=dt*120; if(g.b&&g.cai&&g.y<=g.cai){ soltar(); } if(g.y<=TOPO+26){ g.y=TOPO+26; g.e='volta'; } }
  else if(g.e==='volta'){ g.x-=dt*130; if(g.x<=X0+20){ g.x=X0+20; if(g.b){ g.e='solta'; g.q=g.y+40; g.t=0; } else { g.e='abre'; S().vila.garra.seg++; toast(S().vila.garra.seg>=3?'quase! a próxima vai ser mais fácil':'escapou... tenta de novo!'); S().salvar(); } } }
  else if(g.e==='solta'){ g.ab=Math.min(1,g.ab+dt*4); g.t+=dt; g.q+=g.t*620*dt; if(g.q>PISO+54) entregar(); }
  else if(g.e==='abre'){ g.ab=Math.min(1,g.ab+dt*3); g.x+=dt*120; if(g.x>=150&&g.ab>=1){ g.e='espera'; encher(); ui(); } }
}
function soltar(){ const b=G.b; G.b=null; G.cai=null; b.x=G.x; b.y=G.y+44; P.push(b); arrumar(); S().Som.blip(.5); }
function entregar(quieto){
  const b=G.b, v=S().vila; G.b=null; G.e='abre'; if(!b) return; v.garra.seg=0; v.stats.brindes=(v.stats.brindes||0)+1; let extra='';
  if(b.t==='m'){ const m=Math.max(150,S().rate()*240); v.moedas+=m; v.stats.ganhos+=m; extra=`${S().ic('coin')} +${S().fmt(m)}`; }
  else if(b.t==='h'){ v.coracoes+=8; extra=`${S().ic('heart')} +8`; }
  else if(b.t==='mv'){ v.itens['mv:'+b.id]=(v.itens['mv:'+b.id]||0)+1; extra='já está guardado na casa, é só decorar'; }
  else { const q=b.t+':'+b.id; if(v.itens[q]){ v.coracoes+=4; extra='você já tinha: virou 4 corações'; } else { v.itens[q]=1; extra='já está no guarda-roupa dos gatinhos'; } }
  S().salvar(); if(quieto) return; S().Som.fanfarra(); for(let i=0;i<26;i++) faisc.push({x:SW/2,y:200,a:Math.random()*6.283,v:60+Math.random()*150,t:0,c:['#f2c14e','#e3798a','#86afcf','#86a86b'][i%4]});
  res=`<h2>${nome(b)}!</h2><p class="vl-small" style="font-size:14px">${extra}</p><button class="vl-btn rose" data-a="ok">oba!</button>`; ui();
  const x=ov.querySelector('.cx canvas'), cc=c, m=(window.ARTE_MOVEIS||{})[b.id]; if(x){ c=x.getContext('2d'); c.translate(160,240); const e=b.t==='mv'&&m?Math.min(290/(m.b[2]*TAMB(b)),220/(m.b[3]*TAMB(b)),4.4):4.6; brinde(b,0,0,0,e); c=cc; }
}
function rr(x,y,w,h,r){ c.beginPath(); c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h); }
function garra(g){
  c.strokeStyle='#8b97a3'; c.lineWidth=3; c.beginPath(); c.moveTo(g.x,TOPO); c.lineTo(g.x,g.y-6); c.stroke(); c.fillStyle='#cfd6de'; c.strokeStyle=INK; c.lineWidth=2.2; rr(g.x-15,TOPO-7,30,12,4); c.fill(); c.stroke();
  if(g.b&&g.e!=='solta') brinde(g.b,g.x+Math.sin(T*6)*1.4,g.y+42,Math.sin(T*5)*.06);
  c.fillStyle='#e8909f'; c.strokeStyle=INK; c.lineWidth=2.2; rr(g.x-11,g.y-10,22,15,6); c.fill(); c.stroke(); [-1,1].forEach(s=>{ c.beginPath(); c.moveTo(g.x+s*10,g.y-10); c.lineTo(g.x+s*8,g.y-19); c.lineTo(g.x+s*1,g.y-10); c.closePath(); c.fill(); c.stroke(); });
  const a=9+g.ab*11; [-1,0,1].forEach(s=>{ c.strokeStyle=INK; c.lineWidth=5.4; c.lineCap='round'; const p=()=>{ c.beginPath(); c.moveTo(g.x+s*7,g.y+4); c.quadraticCurveTo(g.x+s*(a+5),g.y+14,g.x+s*(a+(s?0:0)),g.y+26); if(s) c.lineTo(g.x+s*(a-6),g.y+30); c.stroke(); }; p(); c.strokeStyle='#cfd6de'; c.lineWidth=2.4; p(); }); c.lineCap='butt';
}
function desenhar(){
  const W=ov.clientWidth, H=ov.clientHeight; c.setTransform(D,0,0,D,0,0); const f=c.createLinearGradient(0,0,0,H); f.addColorStop(0,'#c9a7e0'); f.addColorStop(1,'#f7c6d0'); c.fillStyle=f; c.fillRect(0,0,W,H); c.fillStyle='rgba(255,255,255,.22)'; for(let i=0;i<26;i++){ const x=(i*89)%W, y=((i*137+T*12)%(H+40))-20; c.beginPath(); c.arc(x,y,3+i%4*2,0,6.283); c.fill(); }
  c.setTransform(D*k,0,0,D*k,D*ox,D*oy); c.lineJoin='round';
  c.fillStyle='rgba(60,40,60,.2)'; c.beginPath(); c.ellipse(SW/2,SH-4,160,12,0,0,6.283); c.fill();
  // orelhinhas e corpo
  [-1,1].forEach(s=>{ c.fillStyle='#e8909f'; c.strokeStyle=INK; c.lineWidth=3; c.beginPath(); c.moveTo(SW/2+s*140,34); c.lineTo(SW/2+s*122,-6); c.lineTo(SW/2+s*78,26); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#f7c6d0'; c.beginPath(); c.moveTo(SW/2+s*130,28); c.lineTo(SW/2+s*119,6); c.lineTo(SW/2+s*94,25); c.closePath(); c.fill(); });
  c.fillStyle='#e8909f'; c.strokeStyle=INK; c.lineWidth=3; rr(20,20,320,SH-30,24); c.fill(); c.stroke(); c.fillStyle='#f7b3c0'; rr(30,28,300,30,12); c.fill();
  for(let i=0;i<13;i++){ c.fillStyle=(Math.floor(T*3)+i)%3?'#fbe9b8':'#f2c14e'; c.beginPath(); c.arc(44+i*22.7,43,4.6,0,6.283); c.fill(); c.strokeStyle='rgba(74,58,46,.5)'; c.lineWidth=1; c.stroke(); }
  // vitrine
  c.save(); rr(X0-10,64,X1-X0+20,PISO-58,14); c.fillStyle='#d9eef6'; c.fill(); c.clip(); const g=c.createLinearGradient(0,64,0,PISO); g.addColorStop(0,'#c5e2ef'); g.addColorStop(1,'#eef7f4'); c.fillStyle=g; c.fillRect(0,60,SW,PISO); c.fillStyle='rgba(255,255,255,.6)'; for(let i=0;i<9;i++){ const x=60+i*31, y=110+((i*47)%150); c.beginPath(); c.arc(x,y,2,0,6.283); c.fill(); }
  c.fillStyle='#f4d9b8'; c.fillRect(CALHA+16,PISO-34,X1,60); c.fillStyle='#5c4640'; c.fillRect(X0-10,PISO-46,CALHA-X0+18,60); c.strokeStyle='#8b97a3'; c.lineWidth=4; c.beginPath(); c.moveTo(X0,TOPO); c.lineTo(X1,TOPO); c.stroke();
  P.slice().sort((a,b)=>a.fy-b.fy).forEach(b=>brinde(b,b.x,b.y,b.rot));
  if(G.b&&G.e==='solta') brinde(G.b,G.x,G.q,G.t*1.4);
  c.fillStyle='#cfeaf3'; c.globalAlpha=.75; c.fillRect(CALHA+8,PISO-96,5,100); c.globalAlpha=1; c.strokeStyle=INK; c.lineWidth=1.6; c.strokeRect(CALHA+8,PISO-96,5,100);
  garra(G);
  if(G.e==='mira'){ c.strokeStyle='rgba(194,48,74,.5)'; c.lineWidth=2; c.setLineDash([5,6]); c.beginPath(); c.moveTo(G.x,G.y+36); c.lineTo(G.x,altura(G.x)); c.stroke(); c.setLineDash([]); }
  c.fillStyle='rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(250,60); c.lineTo(286,60); c.lineTo(206,PISO+10); c.lineTo(170,PISO+10); c.fill(); c.restore(); c.strokeStyle=INK; c.lineWidth=3; rr(X0-10,64,X1-X0+20,PISO-58,14); c.stroke();
  // painel
  c.fillStyle='#d6798a'; rr(34,372,292,70,14); c.fill(); c.strokeStyle=INK; c.lineWidth=2.4; c.stroke(); c.fillStyle='#4a3a36'; rr(48,384,74,46,8); c.fill(); c.stroke(); c.fillStyle='#fbf3e3'; rr(142,388,168,38,10); c.fill(); c.stroke(); c.fillStyle=INK; c.font='700 15px Fredoka, sans-serif'; c.textAlign='center'; c.fillText(G.e==='mira'?`tempo: ${Math.ceil(G.t)}`:G.e==='espera'?'miau! vamos jogar?':G.b?'segura, segura...':'...',226,412);
  const per=S().perfil||'g', gh=S().gatinho('eu'); A.gato(c,gh.id,A.quadro(G.b||res?'pula':'senta',T),334,SH+2,{dir:-1,esc:1.15,o:{...gh.o,v:gh.look}});
  faisc.forEach(q=>{ c.globalAlpha=1-q.t; c.fillStyle=q.c; c.fillRect(q.x+Math.cos(q.a)*q.v*q.t-3,q.y+Math.sin(q.a)*q.v*q.t+120*q.t*q.t-3,6,6); }); c.globalAlpha=1;
}
function loop(ts){ if(!on) return; raf=requestAnimationFrame(loop); const dt=ult?Math.min(.05,(ts-ult)/1000):0; ult=ts; passo(dt); desenhar(); }
window.VilaGarra={abrir,fechar,aberta:()=>on,_:{get G(){ return G; },get P(){ return P; },descer,jogar,passo,entregar}};
})();
