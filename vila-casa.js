/* =====================================================================
   CASA DOS GATINHOS: vários cômodos, com piso, papel de parede, móveis,
   quadros e janelas escolhidos por quem joga, e os gatinhos que moram lá.
   Salvo em vila.casa = {at, comodos:[{id,nome,tam,piso,parede,itens:[{t,c,x,y,v}],gatos:[chave]}]}
   ===================================================================== */
(function(){
'use strict';
const A=window.Arte3, INK='#4a3a2e', S=()=>window.VilaApi;
const $=id=>document.getElementById(id), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PAR=196, CHAO=214, TAM=[300,380,470];
/* nome, preço-base, categoria · g:1 = só na máquina de brindes */
const M={
  sofa:['sofá',4,'sala'],poltrona:['poltrona',3,'sala'],puff:['puff',1.5,'sala'],mesa_centro:['mesinha de centro',2,'sala'],tv:['televisão',5,'sala'],lareira:['lareira',7,'sala'],estante:['estante de livros',4,'sala'],abajur:['luminária de pé',2,'sala'],vitrola:['vitrola',4,'sala'],piano:['piano',9,'sala'],violao_m:['violão',2.5,'sala'],relogio_pe:['relógio de pé',4,'sala'],aquario:['aquário',5,'sala'],planta:['plantinha',1,'sala'],cacto:['cacto com flor',1.2,'sala'],girassol:['girassol',1.2,'sala'],arvorezinha:['arvorezinha de Natal',3,'sala'],
  cama:['cama de solteiro',3,'quarto'],cama_casal:['cama de casal',5,'quarto'],beliche:['beliche',6,'quarto'],berco:['bercinho',3,'quarto'],roupeiro:['guarda-roupa',4,'quarto'],comoda:['cômoda',3,'quarto'],criado:['criado-mudo',1.5,'quarto'],escrivaninha:['escrivaninha',3.5,'quarto'],espelho:['espelho',2,'quarto'],
  geladeira:['geladeira',5,'cozinha'],fogao:['fogão',4,'cozinha'],pia:['pia',3,'cozinha'],armario:['balcão',3,'cozinha'],mesa_jantar:['mesa de jantar',4,'cozinha'],cadeira:['cadeira',1,'cozinha'],pote:['potinho de ração',.6,'cozinha'],lavadora:['máquina de lavar',4,'cozinha'],
  banheira:['banheira de espuma',6,'pets'],areia:['caixinha de areia',1.5,'pets'],arranhador:['arranhador',3,'pets'],caixa:['caixa de papelão',.5,'pets'],cabana:['cabaninha',4,'pets'],novelos:['cesta de novelos',1.5,'pets'],bolinhas:['piscina de bolinhas',0,'pets',1],
  ursinho:['ursinho',0,'pelúcia',1],ursao:['ursão gigante',0,'pelúcia',1],coelhinho:['coelhinho',0,'pelúcia',1],gatinho_pel:['gatinho de pelúcia',0,'pelúcia',1],sapinho_pel:['sapinho',0,'pelúcia',1],baleia:['baleia',0,'pelúcia',1],foguete:['foguete',0,'pelúcia',1],
  janela_q:['janela com cortina',2,'parede'],janela_r:['janela redonda',2,'parede'],porta_m:['porta',2,'parede'],quadro_amor:['quadro de coração',1,'parede'],quadro_paisagem:['quadro de paisagem',1.5,'parede'],quadro_peixe:['quadro de peixe',1,'parede'],quadro_casal:['retrato dos dois',6,'parede'],relogio:['relógio de gatinho',1.5,'parede'],prateleira:['prateleira',2,'parede'],prateleira_gato:['prateleira de escalar',2,'parede'],bandeirinhas:['bandeirinhas',1.5,'parede'],luzinhas:['luzinhas',0,'parede',1],trofeu:['troféu',0,'parede',1],
  tapete_redondo:['tapete redondo',1.5,'tapete'],tapete:['tapete grande',2,'tapete'],tapete_coracao:['tapete de coração',2.5,'tapete'],tapete_pata:['tapete de patinha',2.5,'tapete']};
const CATS=[['sala','sala'],['quarto','quarto'],['cozinha','cozinha'],['pets','bichinhos'],['parede','parede'],['tapete','tapetes'],['pelúcia','brindes'],['@piso','piso'],['@papel','papel de parede']];
/* o que o gatinho faz em cada móvel: [animação, altura, dx, dy] */
const USO={cama:['dorme',17,6,-6],cama_casal:['dorme',17,8,-6],beliche:['dorme',15,6,2],berco:['dorme',9,4,1],sofa:['senta',15,-13,2],poltrona:['senta',15,0,2],puff:['dorme',15,2,1],caixa:['senta',9,0,2],arranhador:['senta',26,10,1],tapete:['dorme',0,0,2],tapete_redondo:['senta',0,0,2],tapete_coracao:['lambe',0,0,2],tapete_pata:['estica',0,0,2],
  pote:['lambe',0,-22,3],geladeira:['pula',0,20,8],fogao:['pula',0,0,12],pia:['lambe',0,0,12],tv:['senta',0,8,34],lareira:['dorme',0,0,20],piano:['pula',0,0,18],vitrola:['pula',0,24,8],bolinhas:['pula',9,0,2],banheira:['fecha',11,-6,3],espelho:['lambe',0,-18,10],aquario:['senta',0,0,16],novelos:['pula',0,-24,4],cadeira:['senta',11,0,2],escrivaninha:['senta',0,-8,16]};
/* ---- pisos e papéis de parede: desenhados com código ---- */
const tile=(w,h,f)=>{ let p=null; return c=>{ if(!p){ const k=3, cv=document.createElement('canvas'); cv.width=w*k; cv.height=h*k; const x=cv.getContext('2d'); x.scale(k,k); f(x,w,h); p=c.createPattern(cv,'repeat'); p.setTransform(new DOMMatrix().scale(1/k)); } return p; }; };
const cheio=(x,w,h,c)=>{ x.fillStyle=c; x.fillRect(0,0,w,h); };
const tabuas=(a,b,l)=>tile(96,44,(x,w,h)=>{ cheio(x,w,h,a); x.fillStyle=b; x.fillRect(0,11,48,11); x.fillRect(30,33,66,11); x.strokeStyle=l; x.lineWidth=1; for(let i=0;i<4;i++){ x.beginPath(); x.moveTo(0,i*11+.5); x.lineTo(w,i*11+.5); x.stroke(); } [[48,11],[20,0],[74,22],[30,33]].forEach(q=>{ x.beginPath(); x.moveTo(q[0],q[1]); x.lineTo(q[0],q[1]+11); x.stroke(); }); });
const xad=(a,b,l)=>tile(48,28,(x,w,h)=>{ cheio(x,w,h,a); x.fillStyle=b; x.fillRect(0,0,24,14); x.fillRect(24,14,24,14); x.strokeStyle=l; x.lineWidth=.8; x.strokeRect(0,0,24,14); x.strokeRect(24,14,24,14); });
const PISO={madeira:['madeira clara',tabuas('#e6c497','#deb886','rgba(130,90,50,.35)')],escura:['madeira escura',tabuas('#b98a62','#ad7d55','rgba(80,50,30,.4)')],mel:['madeira mel',tabuas('#efc37c','#e6b569','rgba(150,95,40,.35)')],xadrez:['azulejo xadrez',xad('#fffaf0','#a9cfd8','rgba(90,120,130,.3)')],rosa:['azulejo rosa',xad('#fff6f3','#f6c3cf','rgba(170,100,120,.25)')],pb:['preto e branco',xad('#fbf7ef','#5c5550','rgba(60,50,40,.3)')],
  carpete:['carpete rosa',tile(16,10,(x,w,h)=>{ cheio(x,w,h,'#efb0be'); x.fillStyle='#e8a0b0'; x.fillRect(2,2,3,1); x.fillRect(10,7,3,1); })],carpazul:['carpete azul',tile(16,10,(x,w,h)=>{ cheio(x,w,h,'#a9c4de'); x.fillStyle='#98b5d2'; x.fillRect(2,2,3,1); x.fillRect(10,7,3,1); })],
  grama:['graminha',tile(40,24,(x,w,h)=>{ cheio(x,w,h,'#b7d492'); x.strokeStyle='#97bb72'; x.lineWidth=1.3; [[6,8],[26,5],[16,18],[34,20]].forEach(q=>{ x.beginPath(); x.moveTo(q[0]-3,q[1]-4); x.lineTo(q[0],q[1]); x.lineTo(q[0]+2,q[1]-5); x.stroke(); }); })],pedra:['pedrinhas',tile(44,26,(x,w,h)=>{ cheio(x,w,h,'#c9bba6'); [[10,7,9,5],[32,6,10,5],[21,19,10,5],[43,19,9,5],[0,19,9,5]].forEach(q=>{ x.fillStyle='#e2d7c5'; x.beginPath(); x.ellipse(q[0],q[1],q[2],q[3],0,0,6.283); x.fill(); }); })],tatame:['tatame',tile(80,40,(x,w,h)=>{ cheio(x,w,h,'#dcd9a4'); x.strokeStyle='rgba(140,140,80,.25)'; x.lineWidth=.6; for(let i=2;i<h;i+=3){ x.beginPath(); x.moveTo(0,i); x.lineTo(w,i); x.stroke(); } x.fillStyle='#7f9a63'; x.fillRect(0,0,w,3); x.fillRect(0,0,3,h); })],nuvem:['chão de nuvem',tile(70,36,(x,w,h)=>{ cheio(x,w,h,'#dcecf7'); x.fillStyle='#ffffff'; [[14,12,12,5],[24,10,9,5],[50,28,13,5],[60,26,8,4]].forEach(q=>{ x.beginPath(); x.ellipse(q[0],q[1],q[2],q[3],0,0,6.283); x.fill(); }); })]};
const cor=(x,a,b,r)=>{ x.beginPath(); x.moveTo(a,b+r); x.bezierCurveTo(a-r*1.5,b-r*.1,a-r*.8,b-r*1.2,a,b-r*.35); x.bezierCurveTo(a+r*.8,b-r*1.2,a+r*1.5,b-r*.1,a,b+r); x.fill(); };
const PAPEL={creme:['creme',tile(8,8,(x,w,h)=>cheio(x,w,h,'#fbeed9'))],listrado:['listrado rosa',tile(28,8,(x,w,h)=>{ cheio(x,w,h,'#fdf0ec'); x.fillStyle='#f8d6da'; x.fillRect(0,0,14,h); })],azul:['listrado azul',tile(28,8,(x,w,h)=>{ cheio(x,w,h,'#eef5f8'); x.fillStyle='#cfe2ee'; x.fillRect(0,0,14,h); })],bolinhas:['bolinhas',tile(30,30,(x,w,h)=>{ cheio(x,w,h,'#fbe6b8'); x.fillStyle='#fffaf0'; [[8,8],[23,23]].forEach(q=>{ x.beginPath(); x.arc(q[0],q[1],3.6,0,6.283); x.fill(); }); })],coracoes:['corações',tile(36,36,(x,w,h)=>{ cheio(x,w,h,'#fde8ea'); x.fillStyle='#f2a9b6'; cor(x,9,10,4); cor(x,27,28,4); })],patinhas:['patinhas',tile(44,44,(x,w,h)=>{ cheio(x,w,h,'#e6efd8'); x.fillStyle='#bfd6a0'; [[11,13],[33,35]].forEach(q=>{ x.beginPath(); x.ellipse(q[0],q[1]+3,4.6,3.8,0,0,6.283); x.fill(); [[-5,-2],[-1.9,-5],[1.9,-5],[5,-2]].forEach(d=>{ x.beginPath(); x.arc(q[0]+d[0],q[1]+d[1],1.8,0,6.283); x.fill(); }); }); })],
  nuvens:['céu com nuvens',tile(90,60,(x,w,h)=>{ cheio(x,w,h,'#c6e2f1'); x.fillStyle='#ffffff'; [[20,18,14,6],[30,14,9,7],[64,44,14,6],[74,40,9,7]].forEach(q=>{ x.beginPath(); x.ellipse(q[0],q[1],q[2],q[3],0,0,6.283); x.fill(); }); })],estrelas:['noite estrelada',tile(70,70,(x,w,h)=>{ cheio(x,w,h,'#4b4a7d'); x.fillStyle='#ffe9a8'; [[12,14,1.8],[40,30,2.6],[60,10,1.4],[22,52,2],[55,58,1.6]].forEach(q=>{ x.beginPath(); for(let i=0;i<10;i++){ const r=i%2?q[2]*.5:q[2]*1.5, a=i*.6283-1.57; x.lineTo(q[0]+Math.cos(a)*r,q[1]+Math.sin(a)*r); } x.fill(); }); })],floral:['floral',tile(52,52,(x,w,h)=>{ cheio(x,w,h,'#f6f0e2'); [[13,14,'#f2a9b6'],[39,40,'#c9a7e0']].forEach(q=>{ x.strokeStyle='#9cbc7c'; x.lineWidth=1.6; x.beginPath(); x.moveTo(q[0],q[1]); x.quadraticCurveTo(q[0]+5,q[1]+8,q[0]-1,q[1]+14); x.stroke(); x.fillStyle=q[2]; for(let i=0;i<5;i++){ x.beginPath(); x.arc(q[0]+Math.cos(i*1.2566)*3.4,q[1]+Math.sin(i*1.2566)*3.4,2.5,0,6.283); x.fill(); } x.fillStyle='#f2c14e'; x.beginPath(); x.arc(q[0],q[1],2,0,6.283); x.fill(); }); })],
  tijolo:['tijolinho',tile(40,24,(x,w,h)=>{ cheio(x,w,h,'#e0a58c'); x.strokeStyle='#f3d6c6'; x.lineWidth=2; x.strokeRect(0,0,40,12); x.beginPath(); x.moveTo(20,12); x.lineTo(20,24); x.moveTo(0,24); x.lineTo(40,24); x.stroke(); })],azulejo:['azulejo de banheiro',tile(26,26,(x,w,h)=>{ cheio(x,w,h,'#d8edf0'); x.strokeStyle='#ffffff'; x.lineWidth=2; x.strokeRect(0,0,26,26); })],bosque:['bosque',tile(80,70,(x,w,h)=>{ cheio(x,w,h,'#dbe8c8'); [[16,60,'#a9c98a'],[46,62,'#bcd69c'],[70,58,'#9cbf7d']].forEach(q=>{ x.fillStyle='#b98a5e'; x.fillRect(q[0]-1.5,q[1]-14,3,14); x.fillStyle=q[2]; x.beginPath(); x.moveTo(q[0]-11,q[1]-9); x.lineTo(q[0],q[1]-40); x.lineTo(q[0]+11,q[1]-9); x.fill(); }); })],malva:['lilás',tile(8,8,(x,w,h)=>cheio(x,w,h,'#e6dbf0'))],menta:['menta',tile(8,8,(x,w,h)=>cheio(x,w,h,'#d3ebe0'))]};
const MODELOS={sala:{nome:'sala',piso:'madeira',parede:'creme',itens:[['tapete_redondo',0,0,120],['sofa',0,0,66],['planta',0,-104,40],['janela_q',0,0,72],['pote',0,92,150]]},quarto:{nome:'quarto',piso:'mel',parede:'estrelas',itens:[['cama',1,-90,86],['criado',1,-34,34],['janela_r',1,66,76]]},cozinha:{nome:'cozinha',piso:'xadrez',parede:'bolinhas',itens:[['fogao',3,-100,34],['mesa_jantar',3,30,130],['janela_q',3,30,72]]},banheiro:{nome:'banheiro',piso:'rosa',parede:'azulejo',itens:[['banheira',1,0,70],['areia',1,96,120]]},jardim:{nome:'jardinzinho',piso:'grama',parede:'nuvens',itens:[['girassol',3,-90,50],['cacto',2,90,60],['cabana',0,0,90]]},livre:{nome:'cômodo vazio',piso:'madeira',parede:'creme',itens:[]}};
const novoComodo=k=>{ const m=MODELOS[k]; return {id:Math.random().toString(36).slice(2,8),nome:m.nome,tam:0,piso:m.piso,parede:m.parede,itens:m.itens.map(i=>({t:i[0],c:i[1],x:i[2],y:i[3],v:0})),gatos:[]}; };
const MAXC=10, MAXG=8, MAXI=60;
let ov=null, cv=null, c=null, W=0, H=0, D=1, esca=1, px=0, py=0, pan=0, raf=0, ult=0, T=0, on=false, dec=false, cat='sala', sel=null, gs=[], anima=0, painel='';
const casa=()=>{ const v=S().vila; if(!v.casa){ if(S().visitando) return {at:0,comodos:[novoComodo('sala')]}; const s=novoComodo('sala'); s.gatos=['eu']; v.casa={at:0,comodos:[s]}; } if(!v.casa.comodos.length) v.casa.comodos.push(novoComodo('sala')); return v.casa; };
let casaV=null; const cs=()=>S().visitando?(casaV||(casaV=casa())):casa();
const com=()=>{ const k=cs(); k.at=Math.max(0,Math.min(k.comodos.length-1,k.at||0)); return k.comodos[k.at]; };
const larg=()=>TAM[com().tam||0]||TAM[0];
/* os móveis foram modelados pequenos: aqui crescem pra ficar na proporção dos gatinhos */
const F=1.55, MT={}; const meta=t=>{ if(MT[t]) return MT[t]; const m=(window.ARTE_MOVEIS||{})[t]; return m?MT[t]={b:m.b.map(v=>v*F),t:m.t,v:m.v}:null; };
const preco=b=>Math.ceil(b*Math.max(40,S().rate()*45)), precoCom=()=>Math.ceil(Math.max(800,S().rate()*400)*Math.pow(1.7,cs().comodos.length-1)), precoTam=t=>Math.ceil(Math.max(600,S().rate()*300)*(t+1)*1.5);
/* aconchego: móveis diferentes, cômodos e moradores deixam a vila toda mais feliz */
function bonus(k){ if(!k||!k.comodos) return 0; const ti=new Set(); let g=0; k.comodos.forEach(q=>{ (q.itens||[]).forEach(i=>ti.add(i.t)); g+=(q.gatos||[]).length; }); return Math.min(.6,ti.size*.006+(k.comodos.length-1)*.02+g*.004); }
function montar(raiz){
  if(ov) return; ov=document.createElement('div'); ov.id='vl-casa';
  ov.innerHTML=`<canvas></canvas><div class="ch"><button class="vl-round" data-a="sair" aria-label="sair da casa">${S().ic('close')}</button><div class="ct"><b></b><small></small></div><button class="vl-round" data-a="gatos" aria-label="moradores">${S().ic('paw')}</button><button class="vl-round" data-a="ajustes" aria-label="ajustes do cômodo">${S().ic('engrenagem')}</button></div>
   <div class="cq"></div><div class="cs"></div><div class="cb"></div><div class="cp"></div>`;
  raiz.appendChild(ov); cv=ov.querySelector('canvas'); c=cv.getContext('2d');
  ov.addEventListener('click',e=>{ const b=e.target.closest('[data-a]'); if(b){ e.stopPropagation(); acao(b.dataset.a,b.dataset.v); } });
  toques(); window.addEventListener('resize',()=>{ if(on) medir(); });
}
function medir(){ W=ov.clientWidth; H=ov.clientHeight; D=Math.min(2,window.devicePixelRatio||1); cv.width=Math.round(W*D); cv.height=Math.round(H*D); cv.style.width=W+'px'; cv.style.height=H+'px';
  const topo=118, base=dec?250:104, h=Math.max(200,H-topo-base); esca=Math.max(W/(larg()+30),Math.min(h/(PAR+CHAO+16),W/250)); if((PAR+CHAO+16)*esca>h) esca=Math.max(.62,h/(PAR+CHAO+16)); py=topo+Math.max(0,(h-(PAR+CHAO+10)*esca)/2)+4; prender(); }
function prender(){ const l=larg()*esca, m=Math.max(0,(l+28-W)/2); pan=Math.max(-m,Math.min(m,pan)); px=W/2+pan; }
function gatosDoComodo(){ const q=com(); gs=(q.gatos||[]).map((k,i)=>{ const g=S().gatinho(k); if(!g) return null; const o={...g.o,v:g.look}; return {k,g,o,id:A.idDe(o),x:(Math.random()-.5)*larg()*.6,y:70+Math.random()*(CHAO-100),dir:Math.random()<.5?1:-1,an:'senta',t:Math.random()*5,esp:1+Math.random()*3,alvo:null,alt:0,uso:null,emo:null}; }).filter(g=>g&&g.id); }
function abrir(raiz){ montar(raiz); casaV=null; on=true; dec=false; sel=null; painel=''; ov.classList.add('on'); ov.classList.toggle('vis',S().visitando); pan=0; medir(); gatosDoComodo(); ui(); ult=0; cancelAnimationFrame(raf); raf=requestAnimationFrame(loop); if(!S().visitando) S().salvar(); }
function fechar(q){ if(!on) return; on=false; cancelAnimationFrame(raf); ov.classList.remove('on'); if(!S().visitando){ S().salvar(); S().hud(); } }
/* ---- interface ---- */
function ui(){
  const q=com(), k=cs(), vis=S().visitando; ov.classList.toggle('dec',dec);
  ov.querySelector('.ct b').textContent=q.nome; ov.querySelector('.ct small').textContent=vis?`casa de ${S().dono()}`:`aconchego: +${(bonus(k)*100).toFixed(1).replace('.',',')}% em tudo`;
  ov.querySelector('.cq').innerHTML=k.comodos.map((x,i)=>`<button class="${i===k.at?'on':''}" data-a="ir" data-v="${i}">${esc(x.nome)}</button>`).join('')+(vis||k.comodos.length>=MAXC?'':`<button class="mais" data-a="novo">+ cômodo</button>`);
  const cb=ov.querySelector('.cb');
  if(vis) cb.innerHTML='';
  else if(!dec) cb.innerHTML=`<button class="vl-btn rose" data-a="decorar">decorar</button>`;
  else {
    const it=S().vila.itens; let l='';
    if(cat==='@piso') l=Object.keys(PISO).map(p=>`<button class="${q.piso===p?'on':''}" data-a="piso" data-v="${p}"><canvas data-am="piso:${p}" width="120" height="84"></canvas><small>${PISO[p][0]}</small></button>`).join('');
    else if(cat==='@papel') l=Object.keys(PAPEL).map(p=>`<button class="${q.parede===p?'on':''}" data-a="papel" data-v="${p}"><canvas data-am="papel:${p}" width="120" height="84"></canvas><small>${PAPEL[p][0]}</small></button>`).join('');
    else l=Object.keys(M).filter(t=>M[t][2]===cat).map(t=>{ const n=it['mv:'+t]||0, g=M[t][3]; return `<button class="${g&&!n?'falta':''}" data-a="por" data-v="${t}"><span class="mi">${A.mini('mv',t,62,0)}</span><small>${M[t][0]}</small><em>${n?`guardado: ${n}`:g?`${S().ic('garra')} brinde`:`${S().ic('coin')} ${S().fmt(preco(M[t][1]))}`}</em></button>`; }).join('');
    cb.innerHTML=`<div class="cc">${CATS.map(x=>`<button class="${cat===x[0]?'on':''}" data-a="cat" data-v="${x[0]}">${x[1]}</button>`).join('')}</div><div class="cl">${l}</div><div class="cf"><span>${S().ic('coin')} ${S().fmt(S().vila.moedas)}</span><button class="vl-btn" data-a="pronto">pronto</button></div>`;
    cb.querySelectorAll('canvas[data-am]').forEach(e=>{ const [t,p]=e.dataset.am.split(':'), x=e.getContext('2d'); x.scale(2,2); x.fillStyle=(t==='piso'?PISO:PAPEL)[p][1](x); x.fillRect(0,0,60,42); });
  }
  const s=ov.querySelector('.cs'); s.innerHTML=dec&&sel?`${meta(sel.t)&&meta(sel.t).v>1?`<button data-a="cor">cor</button>`:''}<button data-a="virar">virar</button><button data-a="copiar">mais um</button><button data-a="guardar">guardar</button>`:''; s.classList.toggle('on',!!(dec&&sel));
  const p=ov.querySelector('.cp'); p.classList.toggle('on',!!painel); p.innerHTML=painel?`<div class="cx">${painel}</div>`:'';
}
const avisa=t=>window.toast?window.toast(t):0;
function acao(a,v){
  const q=com(), k=cs(), vila=S().vila, vis=S().visitando;
  if(a==='sair'){ fechar(); return; }
  if(a==='ir'){ k.at=Number(v); sel=null; pan=0; medir(); gatosDoComodo(); S().Som.blip(1.2); ui(); return; }
  if(a==='fecha'){ painel=''; ui(); return; }
  if(vis){ avisa('você está de visita: só dá pra olhar'); return; }
  if(a==='decorar'){ dec=true; sel=null; medir(); ui(); }
  else if(a==='pronto'){ dec=false; sel=null; medir(); S().salvar(); S().Som.chime(); ui(); }
  else if(a==='cat'){ cat=v; const l=ov.querySelector('.cc').scrollLeft; ui(); ov.querySelector('.cc').scrollLeft=l; }
  else if(a==='piso'){ q.piso=v; salvarL(); }
  else if(a==='papel'){ q.parede=v; salvarL(); }
  else if(a==='por') colocar(v,0);
  else if(a==='cor'&&sel){ sel.c=((sel.c||0)+1)%meta(sel.t).v; S().Som.blip(1.4); salvarL(); }
  else if(a==='virar'&&sel){ sel.v=sel.v?0:1; S().Som.blip(1.3); }
  else if(a==='copiar'&&sel) colocar(sel.t,sel.c);
  else if(a==='guardar'&&sel){ q.itens=q.itens.filter(i=>i!==sel); vila.itens['mv:'+sel.t]=(vila.itens['mv:'+sel.t]||0)+1; sel=null; S().Som.blip(.8); salvarL(); }
  else if(a==='novo'){ const p=precoCom(); painel=`<h2>novo cômodo</h2><p class="vl-small">cada um já vem com umas coisinhas · ${S().ic('coin')} ${S().fmt(p)}</p><div class="cg">${Object.keys(MODELOS).map(m=>`<button data-a="criar" data-v="${m}">${MODELOS[m].nome}</button>`).join('')}</div><button class="linkish" data-a="fecha">agora não</button>`; ui(); }
  else if(a==='criar'){ const p=precoCom(); if(k.comodos.length>=MAXC) return; if(vila.moedas<p){ avisa('faltam moedinhas'); return; } vila.moedas-=p; k.comodos.push(novoComodo(v)); k.at=k.comodos.length-1; painel=''; pan=0; medir(); gatosDoComodo(); S().Som.fanfarra(); avisa(`${com().nome} pronto pra decorar!`); S().salvar(); S().hud(); ui(); }
  else if(a==='ajustes'){ const t=q.tam||0; painel=`<h2>ajustes do cômodo</h2><label class="vl-campo">nome<input id="vc-nome" maxlength="18" autocomplete="off" value="${esc(q.nome)}"></label><button class="vl-btn" data-a="nomear">salvar nome</button>${t<2?`<div style="height:12px"></div><button class="vl-btn honey" data-a="ampliar">ampliar · ${S().ic('coin')} ${S().fmt(precoTam(t))}</button>`:'<p class="vl-small">já está no maior tamanho</p>'}${k.comodos.length>1?`<div style="height:12px"></div><button class="linkish" data-a="desfazer">desmontar este cômodo (os móveis ficam guardados)</button>`:''}<div style="height:8px"></div><button class="linkish" data-a="fecha">fechar</button>`; ui(); }
  else if(a==='nomear'){ const n=($('vc-nome').value||'').trim().slice(0,18); if(n) q.nome=n; painel=''; salvarL(); }
  else if(a==='ampliar'){ const p=precoTam(q.tam||0); if(vila.moedas<p){ avisa('faltam moedinhas'); return; } vila.moedas-=p; q.tam=(q.tam||0)+1; painel=''; medir(); S().Som.fanfarra(); S().hud(); salvarL(); }
  else if(a==='desfazer'){ painel=`<h2>desmontar ${esc(q.nome)}?</h2><p class="vl-small">os móveis vão pra "guardados" e os gatinhos ficam sem este quarto</p><button class="vl-btn rose" data-a="desfazerok">desmontar</button><div style="height:8px"></div><button class="vl-btn" data-a="fecha">deixar como está</button>`; ui(); }
  else if(a==='desfazerok'){ if(k.comodos.length<2) return; q.itens.forEach(i=>{ vila.itens['mv:'+i.t]=(vila.itens['mv:'+i.t]||0)+1; }); k.comodos=k.comodos.filter(x=>x!==q); k.at=0; sel=null; painel=''; medir(); gatosDoComodo(); salvarL(); }
  else if(a==='gatos') moradores();
  else if(a==='gato'){ q.gatos=q.gatos||[]; const i=q.gatos.indexOf(v); if(i>=0) q.gatos.splice(i,1); else { if(q.gatos.length>=MAXG){ avisa(`cabem ${MAXG} gatinhos em cada cômodo`); return; } k.comodos.forEach(x=>{ if(x.gatos) x.gatos=x.gatos.filter(z=>z!==v); }); q.gatos.push(v); S().Som.blip(1.5); } gatosDoComodo(); S().salvar(); const z=ov.querySelector('.cx'), s=z?z.scrollTop:0; moradores(); ov.querySelector('.cx').scrollTop=s; }
}
function moradores(){ const q=com(), k=cs(), l=S().moradores(); painel=`<h2>quem mora aqui?</h2><p class="vl-small">${(q.gatos||[]).length}/${MAXG} em ${esc(q.nome)} · toque pra colocar ou tirar</p><div class="vl-album">${l.map(id=>{ const g=S().gatinho(id); if(!g) return ''; const on=(q.gatos||[]).includes(id), ot=!on&&k.comodos.find(x=>(x.gatos||[]).includes(id)); return `<button class="${on?'mora':''}" data-a="gato" data-v="${id}">${A.html(g.o,78,'',g.look)}<b>${esc(g.nome)}</b><small>${on?'mora aqui':ot?'em '+esc(ot.nome):'—'}</small></button>`; }).join('')}</div><button class="vl-btn" data-a="fecha">pronto</button>`; ui(); }
function salvarL(){ S().salvar(); ui(); }
function colocar(t,cor){
  const q=com(), v=S().vila, n=v.itens['mv:'+t]||0, d=M[t]; if(q.itens.length>=MAXI){ avisa('esse cômodo já está cheinho'); return; }
  if(n>0){ if(n>1) v.itens['mv:'+t]=n-1; else delete v.itens['mv:'+t]; }
  else { if(d[3]){ avisa('esse só sai na máquina de brindes'); return; } const p=preco(d[1]); if(v.moedas<p){ avisa('faltam moedinhas'); return; } v.moedas-=p; S().prog('casa',1); }
  const parede=d[2]==='parede', i={t,c:cor||0,x:Math.round((Math.random()-.5)*60-pan/esca),y:parede?84:Math.round(CHAO*.55+(Math.random()-.5)*30),v:0}; limitar(i); q.itens.push(i); sel=i; S().Som.chime(); S().hud(); salvarL();
}
function limitar(i){ const m=meta(i.t); if(!m) return; const b=m.b, l=larg()/2; i.x=Math.max(-l-b[0]*.8,Math.min(l-(b[0]+b[2])*.8,i.x)); if(m.t==='p') i.y=Math.max(8-b[1],Math.min(PAR-6-(b[1]+b[3]),i.y)); else i.y=Math.max(m.t==='t'?18:14,Math.min(CHAO-6,i.y)); if(i.t==='porta_m') i.y=PAR-1; i.x=Math.round(i.x); i.y=Math.round(i.y); }
/* ---- toques ---- */
function toques(){
  let p0=null, mov=0, arr=null;
  const xy=e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left-px)/esca,(e.clientY-r.top-py)/esca]; };
  const acha=(x,y)=>{ const l=com().itens.slice().sort((a,b)=>ordem(b)-ordem(a)); return l.find(i=>{ const m=meta(i.t); if(!m) return false; const b=m.b, X=i.v?-(b[0]+b[2]):b[0], Y=m.t==='p'?i.y:PAR+i.y; return x>=i.x+X&&x<=i.x+X+b[2]&&y>=Y+b[1]&&y<=Y+b[1]+b[3]; }); };
  cv.addEventListener('pointerdown',e=>{ e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(_){} p0={x:e.clientX,y:e.clientY,pan}; mov=0; arr=null; if(dec){ const [x,y]=xy(e), i=acha(x,y); if(i){ arr={i,dx:i.x-x,dy:i.y-y}; if(sel!==i){ sel=i; S().Som.blip(1.4); ui(); } } } });
  cv.addEventListener('pointermove',e=>{ if(!p0) return; mov=Math.max(mov,Math.hypot(e.clientX-p0.x,e.clientY-p0.y)); if(mov<6) return; if(arr){ const [x,y]=xy(e); arr.i.x=x+arr.dx; arr.i.y=y+arr.dy; limitar(arr.i); } else { pan=p0.pan+e.clientX-p0.x; prender(); } });
  const fim=e=>{ if(!p0) return; if(arr){ if(mov>=6) S().salvar(); } else if(mov<6){ if(dec){ if(sel){ sel=null; ui(); } } else { const [x,y]=xy(e), g=gs.slice().sort((a,b)=>b.y-a.y).find(g=>Math.abs(x-g.x)<20&&y<PAR+g.y-g.alt+6&&y>PAR+g.y-g.alt-52); if(g) carinho(g); } } p0=null; arr=null; };
  cv.addEventListener('pointerup',fim); cv.addEventListener('pointercancel',()=>{ p0=null; arr=null; });
}
function carinho(g){ g.pulo=1; g.emo={t:1.6,tipo:'coracao'}; S().Som.blip(1.6); const v=S().vila; if(!S().visitando){ v.stats.taps++; S().prog('taps',1); if(v.stats.taps%10===0){ v.coracoes++; avisa('+1 coração'); } const F=g.o.falas||(g.g.o&&g.g.o.falas); g.fala={t:2.8,txt:(F&&F.length&&Math.random()<.5)?F[Math.floor(Math.random()*F.length)]:['que casa gostosa!','esse canto é meu','prrrr...','posso ficar aqui pra sempre?','tá quentinho','*amassa pãozinho*'][Math.floor(Math.random()*6)]}; } }
/* ---- vida dentro da casa ---- */
function viver(dt){
  for(const g of gs){ g.t+=dt; if(g.pulo>0) g.pulo=Math.max(0,g.pulo-dt*2); if(g.emo&&(g.emo.t-=dt)<=0) g.emo=null; if(g.fala&&(g.fala.t-=dt)<=0) g.fala=null;
    if(g.alvo){ const dx=g.alvo.x-g.x, dy=g.alvo.y-g.y, d=Math.hypot(dx,dy), v=34*dt; g.an='anda'; if(Math.abs(dx)>1) g.dir=dx<0?-1:1; if(d<=v){ g.x=g.alvo.x; g.y=g.alvo.y; const u=g.alvo.uso; g.alvo=null; if(u&&com().itens.includes(u.i)){ g.uso=u.i; g.alt=u.d[1]*F*.92; g.an=u.d[0]; g.x=u.i.x+u.d[2]*F*(u.i.v?-1:1); g.y=u.i.y+u.d[3]; g.esp=9+Math.random()*12; if(Math.random()<.5) g.emo={t:1.5,tipo:u.d[0]==='dorme'?'zz':['coracao','nota','estrela'][Math.floor(Math.random()*3)]}; } else { g.an=['senta','senta','lambe','estica'][Math.floor(Math.random()*4)]; g.esp=2+Math.random()*5; } } else { g.x+=dx/d*v; g.y+=dy/d*v; } continue; }
    if(g.uso&&(!com().itens.includes(g.uso)||dec)){ g.uso=null; g.alt=0; g.esp=.5; }
    g.esp-=dt; if(g.esp<=0){ g.uso=null; g.alt=0; const us=com().itens.filter(i=>USO[i.t]&&!gs.some(z=>z.uso===i||(z.alvo&&z.alvo.uso&&z.alvo.uso.i===i)));
      if(!dec&&us.length&&Math.random()<.6){ const i=us[Math.floor(Math.random()*us.length)], d=USO[i.t]; g.alvo={x:i.x+d[2]*F*(i.v?-1:1),y:Math.min(CHAO-6,i.y+Math.max(4,d[3])),uso:{i,d}}; }
      else g.alvo={x:(Math.random()-.5)*(larg()-60),y:46+Math.random()*(CHAO-60)}; }
    if(!g.emo&&Math.random()<dt*.03){ const p=gs.find(z=>z!==g&&!z.alvo&&!g.alvo&&Math.hypot(z.x-g.x,z.y-g.y)<70); if(p){ g.emo={t:1.6,tipo:'coracao'}; p.emo={t:1.9,tipo:'risada'}; if(!g.uso) g.dir=p.x>g.x?1:-1; if(!p.uso) p.dir=g.x>p.x?1:-1; } }
  }
}
const ordem=i=>{ const m=meta(i.t); return !m?0:m.t==='p'?-2000+i.y:m.t==='t'?-1000+i.y:i.y; };
function loop(ts){ if(!on) return; raf=requestAnimationFrame(loop); if(ts-ult<24) return; const dt=ult?Math.min(.08,(ts-ult)/1000):0; ult=ts; T+=dt; viver(dt); desenhar(); }
function desenhar(){
  const q=com(), L=larg(), l=L/2, noite=S().noite>.5; c.setTransform(D,0,0,D,0,0);
  const g=c.createLinearGradient(0,0,0,H); g.addColorStop(0,noite?'#2d2f5c':'#bfe0ee'); g.addColorStop(.62,noite?'#54507f':'#e8f2dc'); g.addColorStop(.63,noite?'#4a6350':'#b9d694'); g.addColorStop(1,noite?'#3c5243':'#9dc079'); c.fillStyle=g; c.fillRect(0,0,W,H);
  c.setTransform(D*esca,0,0,D*esca,D*px,D*py);
  c.fillStyle='rgba(60,45,30,.2)'; c.beginPath(); c.ellipse(0,PAR+CHAO+6,l+12,12,0,0,6.283); c.fill();
  // telhadinho e moldura
  c.fillStyle='#e8909f'; c.strokeStyle=INK; c.lineWidth=2.6; c.lineJoin='round'; c.beginPath(); c.moveTo(-l-16,-4); c.lineTo(-l+6,-24); c.lineTo(l-6,-24); c.lineTo(l+16,-4); c.closePath(); c.fill(); c.stroke();
  c.save(); c.beginPath(); c.rect(-l+6,-24,L-12,20); c.clip(); c.strokeStyle='rgba(120,50,65,.3)'; c.lineWidth=1.4; for(let x=-l;x<l;x+=15){ c.beginPath(); c.moveTo(x,-24); c.lineTo(x+(x/l)*10,-4); c.stroke(); } c.restore();
  c.fillStyle='#c99a6b'; c.strokeStyle=INK; c.lineWidth=2.6; c.fillRect(-l-8,-4,L+16,PAR+CHAO+12); c.strokeRect(-l-8,-4,L+16,PAR+CHAO+12);
  c.save(); c.beginPath(); c.rect(-l,0,L,PAR+CHAO); c.clip(); c.translate(-l,0);
  c.fillStyle=(PAPEL[q.parede]||PAPEL.creme)[1](c); c.fillRect(0,0,L,PAR); const s=c.createLinearGradient(0,0,0,PAR); s.addColorStop(0,'rgba(80,50,40,.14)'); s.addColorStop(.3,'rgba(80,50,40,0)'); s.addColorStop(1,'rgba(80,50,40,.06)'); c.fillStyle=s; c.fillRect(0,0,L,PAR);
  c.translate(0,PAR); c.fillStyle=(PISO[q.piso]||PISO.madeira)[1](c); c.fillRect(0,0,L,CHAO); const f=c.createLinearGradient(0,0,0,CHAO); f.addColorStop(0,'rgba(70,45,30,.2)'); f.addColorStop(.18,'rgba(70,45,30,0)'); c.fillStyle=f; c.fillRect(0,0,L,CHAO); c.restore();
  c.fillStyle='#fffaf0'; c.fillRect(-l,PAR-9,L,9); c.strokeStyle='rgba(74,58,46,.55)'; c.lineWidth=1.4; c.beginPath(); c.moveTo(-l,PAR-9); c.lineTo(l,PAR-9); c.moveTo(-l,PAR); c.lineTo(l,PAR); c.stroke();
  c.save(); c.beginPath(); c.rect(-l,-40,L,PAR+CHAO+40); c.clip();
  const lista=q.itens.map(i=>({y:ordem(i),i})).concat(gs.map(g=>({y:g.y+(g.uso?1.5:0),g}))); lista.sort((a,b)=>a.y-b.y);
  for(const o of lista){ if(o.i){ const i=o.i, m=meta(i.t); if(!m) continue; const Y=m.t==='p'?i.y:PAR+i.y; if(i===sel&&dec){ const b=m.b, X=i.v?-(b[0]+b[2]):b[0]; c.fillStyle='rgba(242,193,78,.28)'; c.strokeStyle='#d29a35'; c.lineWidth=2; c.setLineDash([6,4]); c.beginPath(); c.roundRect?c.roundRect(i.x+X-3,Y+b[1]-3,b[2]+6,b[3]+6,8):c.rect(i.x+X-3,Y+b[1]-3,b[2]+6,b[3]+6); c.fill(); c.stroke(); c.setLineDash([]); } A.movel(c,i.t,i.c,i.x,Y,{vira:i.v,esc:F}); }
    else { const g=o.g, an=g.pulo>0?'pula':g.an; A.gato(c,g.id,A.quadro(an,g.t),g.x,PAR+g.y-g.alt-Math.sin((g.pulo||0)*3.14)*12,{dir:g.dir,o:g.o,gorro:S().natal}); } }
  for(const g of gs) if(g.emo&&!g.fala) S().emo(c,g.x+g.dir*8,PAR+g.y-g.alt-(g.an==='dorme'?34:62),g.emo.tipo,Math.min(1,g.emo.t*3));
  c.restore();
  for(const g of gs) if(g.fala){ c.font='800 11px Nunito, sans-serif'; const li=S().quebrar(c,g.fala.txt,130), w=Math.max(...li.map(x=>c.measureText(x).width))+16, h=li.length*14+10, x=Math.max(-l+w/2,Math.min(l-w/2,g.x)), y=PAR+g.y-g.alt-58-h; c.globalAlpha=Math.min(1,g.fala.t*3); c.fillStyle='#fffdf8'; c.strokeStyle=INK; c.lineWidth=1.8; c.beginPath(); c.roundRect?c.roundRect(x-w/2,y,w,h,9):c.rect(x-w/2,y,w,h); c.fill(); c.stroke(); c.fillStyle=INK; c.textAlign='center'; li.forEach((t,i)=>c.fillText(t,x,y+15+i*14)); c.globalAlpha=1; }
  if(noite){ c.fillStyle='rgba(50,46,110,.2)'; c.fillRect(-l,0,L,PAR+CHAO); c.save(); c.globalCompositeOperation='lighter'; for(const i of q.itens){ const z={abajur:-48,criado:-26,lareira:-14,luzinhas:8,arvorezinha:-30}[i.t]; if(z==null) continue; const Y=(meta(i.t).t==='p'?i.y:PAR+i.y)+z*F, r=i.t==='lareira'?74+Math.sin(T*9)*3:58, gr=c.createRadialGradient(i.x,Y,2,i.x,Y,r); gr.addColorStop(0,'rgba(255,205,110,.5)'); gr.addColorStop(1,'rgba(255,205,110,0)'); c.fillStyle=gr; c.fillRect(i.x-r,Y-r,r*2,r*2); } c.restore(); }
}
window.VilaCasa={abrir,fechar,aberta:()=>on,bonus,MOVEIS:M,_:{get gs(){ return gs; },acao}};
})();
