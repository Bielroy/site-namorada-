/* =====================================================================
   MAIS JOGUINHOS
   - torre de sorvete (sorveteria) · jogo da memória (correio)
   - voo do balão (balão dos viajantes) · trenó de Natal (só em dezembro)
   ===================================================================== */
(function(){
'use strict';
const M=window.VilaMini, A=window.Arte3; if(!M||!A) return;
const SW=360, SH=560, INK='#4a3a2e', F=M.fx;
const rr=F.rr, lerp=(a,b,k)=>a+(b-a)*k;
let T=0; const passo=(dt)=>{ T+=dt; };
const txt=(c,t,x,y,f,cor,al)=>{ c.font=f; c.fillStyle=cor; c.textAlign=al||'center'; c.fillText(t,x,y); };
const eu=()=>window.__vilaPerfil||'g', ela=()=>eu()==='g'?'n':'g';
function pic(c,n,box,x,y,e){ const s=A.img(n); if(!s.ok) return false; c.drawImage(s.img,x+box[0]*e,y+box[1]*e,box[2]*e,box[3]*e); return true; }
const BC=[-104,-130,208,180], BCA=[-104,-190,208,232], BD=[-48,-84,96,102];
function ceu(c,a,b){ const g=c.createLinearGradient(0,-60,0,SH); g.addColorStop(0,a); g.addColorStop(1,b); c.fillStyle=g; c.fillRect(-400,-300,SW+800,SH+600); }
function nuvem(c,x,y,s,cor){ c.fillStyle=cor||'#fff'; c.beginPath(); c.arc(x-18*s,y+4*s,13*s,0,6.283); c.arc(x,y-5*s,19*s,0,6.283); c.arc(x+20*s,y+3*s,14*s,0,6.283); c.rect(x-18*s,y+2*s,38*s,14*s); c.fill(); }

/* ---------------- torre de sorvete ---------------- */
const SAB=[['#f7a9bd','#e3798a'],['#fff1cf','#e3c98d'],['#a9dcc4','#6fb596'],['#c9a7e0','#a07bb7'],['#b98866','#8a5f43'],['#f2c14e','#cf9a2c']];
function bola(c,x,y,r,s){ c.fillStyle=SAB[s][0]; c.strokeStyle=INK; c.lineWidth=2.2; c.beginPath(); c.arc(x,y,r,Math.PI,0); const n=5; for(let i=0;i<n;i++){ const a=x+r-(i+.5)*2*r/n; c.quadraticCurveTo(x+r-(i+.1)*2*r/n,y+r*.42,a-r/n,y+(i%2?1:4)); } c.closePath(); c.fill(); c.stroke();
  c.strokeStyle='rgba(255,255,255,.75)'; c.lineWidth=3; c.lineCap='round'; c.beginPath(); c.arc(x,y,r*.68,3.6,4.4); c.stroke(); c.fillStyle=SAB[s][1]; [[.3,-.3],[-.1,-.55],[.45,-.6],[-.45,-.15]].forEach(p=>{ c.beginPath(); c.arc(x+p[0]*r,y+p[1]*r,1.7,0,6.283); c.fill(); }); }
const Sorvete={ nome:'torre de sorvete', dur:60, alvo:260, como:'a bola balança lá em cima. toque pra soltar <b>bem no meio</b> da casquinha. quanto mais certinho, mais alta fica a torre. três no chão e acabou!',
  iniciar(){ return {pts:0,torre:[],t:0,cai:null,vidas:3,combo:0,melhorCombo:0,cam:0,seq:0,perfeitos:0,sab:0,chao:[],oba:0}; },
  topo(E){ return 408-E.torre.length*27; },
  px(E){ const v=1.5+Math.min(1.7,E.torre.length*.075); return 180+Math.sin(E.t*v)*118; },
  toque(){ const E=M._J().e; if(E.cai) return; E.cai={x:this.px(E),y:this.topo(E)-150,v:0,s:E.sab}; E.sab=(E.sab+1+Math.floor(Math.random()*4))%6; F.blip(.7); },
  passo(dt){ passo(dt); const E=M._J().e; E.t+=dt; if(E.oba>0) E.oba-=dt; const alvo=Math.max(0,300-this.topo(E)); E.cam+=(alvo-E.cam)*dt*4;
    E.chao=E.chao.filter(b=>{ b.v+=900*dt; b.y+=b.v*dt; b.x+=b.vx*dt; return b.y+E.cam<SH+60; });
    const b=E.cai; if(!b) return; b.v+=1000*dt; b.y+=b.v*dt; const ty=this.topo(E)-(E.torre.length?0:4); if(b.y<ty) return;
    const bx=E.torre.length?E.torre[E.torre.length-1].x:180, d=Math.abs(b.x-bx);
    if(d<30){ const perf=d<7; const x=perf?bx:lerp(bx,b.x,.62); E.torre.push({x,s:b.s}); E.combo=perf?E.combo+1:0; E.melhorCombo=Math.max(E.melhorCombo,E.combo); if(perf) E.perfeitos++; const p=(perf?14:8)+Math.min(16,E.combo*3); E.pts+=p; E.oba=.8; F.pop(x,ty+E.cam-26,(perf?'perfeito! +':'+')+p,perf?'#c25a6c':'#a0711f',perf?1.15:.95); if(perf){ F.faisca(x,ty+E.cam,12); F.blip(1.4+E.combo*.1); } else F.blip(1); }
    else { E.vidas--; E.combo=0; E.chao.push({x:b.x,y:b.y,v:60,vx:(b.x>bx?1:-1)*60,s:b.s}); F.pop(b.x,ty+E.cam,'splat!','#5c5550'); F.blip(.3); }
    E.cai=null; },
  fimAntes(){ return M._J().e.vidas<=0; },
  desenhar(c){ const E=M._J().e; ceu(c,'#bfe6f2','#fdf0dc'); const cam=E.cam;
    [[60,120],[290,70],[170,-60],[40,-190],[310,-260],[150,-420]].forEach(([x,y],i)=>nuvem(c,(x+T*6*(1+i%3))%(SW+80)-40,y+cam*.55,1,'rgba(255,255,255,.85)'));
    c.save(); c.translate(0,cam); pic(c,'b_sorvete1',BC,292,486,1.15); c.fillStyle='#b7cf93'; c.fillRect(-400,486,SW+800,600); c.fillStyle='#a9c784'; c.fillRect(-400,486,SW+800,5);
    A.gato(c,'sorvete',A.quadro(E.oba>0?'pula':'senta',T),66,520,{esc:1.6}); A.gato(c,eu(),A.quadro(E.oba>0?'pula':'senta',T+.4),300,532,{esc:1.6,dir:-1});
    c.fillStyle='#e6b36a'; c.strokeStyle=INK; c.lineWidth=2.6; c.beginPath(); c.moveTo(148,414); c.lineTo(212,414); c.lineTo(180,516); c.closePath(); c.fill(); c.stroke(); c.save(); c.clip(); c.strokeStyle='#c98f4a'; c.lineWidth=2; for(let i=-6;i<8;i++){ c.beginPath(); c.moveTo(140+i*14,414); c.lineTo(180+i*14,520); c.moveTo(220-i*14,414); c.lineTo(180-i*14,520); c.stroke(); } c.restore();
    const n=E.torre.length; E.torre.forEach((b,i)=>{ const sw=Math.sin(T*1.6+i*.12)*Math.min(7,i*.45); bola(c,b.x+sw,412-i*27,31,b.s); }); if(n>=4){ const b=E.torre[n-1]; c.fillStyle='#d9485a'; c.strokeStyle=INK; c.lineWidth=2; c.beginPath(); c.arc(b.x+Math.sin(T*1.6+(n-1)*.12)*Math.min(7,(n-1)*.45),412-n*27-8,7,0,6.283); c.fill(); c.stroke(); }
    const ty=this.topo(E); if(E.cai) bola(c,E.cai.x,E.cai.y,31,E.cai.s); else { const x=this.px(E); c.strokeStyle='rgba(74,58,46,.25)'; c.setLineDash([5,7]); c.lineWidth=2; c.beginPath(); c.moveTo(x,ty-140); c.lineTo(x,ty-20); c.stroke(); c.setLineDash([]); bola(c,x,ty-150,31,E.sab); }
    E.chao.forEach(b=>bola(c,b.x,b.y,28,b.s)); c.restore();
    for(let i=0;i<3;i++){ c.globalAlpha=i<E.vidas?1:.25; bola(c,26+i*26,84,10,0); } c.globalAlpha=1; if(n) txt(c,n+(n>1?' bolas':' bola'),SW-14,90,'700 17px Fredoka, sans-serif',INK,'right'); } };

/* ---------------- memória ---------------- */
const CARTAS=['sopa','padaria','horta','lenha','pesca','fogueira','violao','cafe','cinema','observatorio','rainha','g','n','casinha','carta','arte'];
const Memoria={ nome:'cartas perdidas', dur:75, alvo:240, como:'o Selo misturou as cartas da vila! vire duas de cada vez e ache os <b>pares de gatinhos</b>. acertar em seguida dá combo, e cada mesa que acaba traz outra maior.',
  mesa(E){ const tam=[[3,4],[4,4],[4,5]][Math.min(2,E.nivel)], n=tam[0]*tam[1]/2, ids=CARTAS.slice().sort(()=>Math.random()-.5).slice(0,n); const l=ids.concat(ids).sort(()=>Math.random()-.5); const w=tam[0]===3?92:76, h=w*1.04, g=8, x0=(SW-tam[0]*w-(tam[0]-1)*g)/2, y0=96+(390-tam[1]*h-(tam[1]-1)*g)/2; E.c=l.map((id,i)=>({id,x:x0+(i%tam[0])*(w+g),y:y0+Math.floor(i/tam[0])*(h+g),w,h,v:0,alvo:0,ok:false,p:0})); E.ab=[]; },
  iniciar(){ const E={pts:0,nivel:0,combo:0,melhorCombo:0,espera:0,perfeitos:0,oba:0}; this.mesa(E); return E; },
  toque(x,y){ const E=M._J().e; if(E.espera>0||E.ab.length>=2) return; const k=E.c.find(q=>x>=q.x-3&&x<=q.x+q.w+3&&y>=q.y-3&&y<=q.y+q.h+3); if(!k||k.ok||E.ab.includes(k)) return; k.alvo=1; E.ab.push(k); F.blip(1);
    if(E.ab.length===2){ const [a,b]=E.ab; if(a.id===b.id){ a.ok=b.ok=true; E.combo++; E.melhorCombo=Math.max(E.melhorCombo,E.combo); const p=14+Math.min(24,(E.combo-1)*6); E.pts+=p; E.oba=1; setTimeout(()=>{ F.pop(b.x+b.w/2,b.y,'+'+p,'#c25a6c',1.1); F.faisca(b.x+b.w/2,b.y+b.h/2,12); F.faisca(a.x+a.w/2,a.y+a.h/2,12); F.chime(); },180); E.ab=[]; a.p=b.p=1; if(E.c.every(q=>q.ok)) E.espera=1.1; } else { E.combo=0; E.espera=.75; } } },
  passo(dt){ passo(dt); const E=M._J().e; if(E.oba>0) E.oba-=dt; E.c.forEach(k=>{ k.v+=(k.alvo-k.v)*Math.min(1,dt*13); if(k.p>0) k.p-=dt*2; }); if(E.espera>0){ E.espera-=dt; if(E.espera<=0){ if(E.c.every(q=>q.ok)){ E.nivel++; E.pts+=20; F.pop(180,260,'mesa limpa! +20','#86a86b',1.3); this.mesa(E); } else { E.ab.forEach(k=>k.alvo=0); E.ab=[]; } } } },
  desenhar(c){ const E=M._J().e; ceu(c,'#dce9f3','#f5e6cc'); c.fillStyle='#c99a6b'; c.fillRect(-400,500,SW+800,300); c.fillStyle='#b98a5e'; c.fillRect(-400,500,SW+800,6);
    A.gato(c,'carta',A.quadro(E.oba>0?'pula':'senta',T),48,554,{esc:1.35}); A.gato(c,eu(),A.quadro(E.oba>0?'pula':'senta',T+.5),312,554,{esc:1.35,dir:-1}); c.fillStyle='#fffdf8'; c.strokeStyle=INK; c.lineWidth=2; rr(c,102,514,156,32,12); c.fill(); c.stroke(); txt(c,E.combo>1?`${E.combo} pares seguidos!`:'cadê o par?',180,535,'800 13px Nunito, sans-serif',INK);
    E.c.forEach(k=>{ const cx=k.x+k.w/2, cy=k.y+k.h/2, f=Math.abs(k.v-.5)*2, frente=k.v>.5, e=1+Math.max(0,k.p)*.1; c.save(); c.translate(cx,cy); c.scale(Math.max(.04,f)*e,e); c.globalAlpha=k.ok&&k.p<=0?.55:1; c.fillStyle=frente?'#fffdf8':'#e3798a'; c.strokeStyle=INK; c.lineWidth=2.2; rr(c,-k.w/2,-k.h/2,k.w,k.h,12); c.fill(); c.stroke();
      if(frente){ c.fillStyle='#e6f0d2'; rr(c,-k.w/2+5,-k.h/2+5,k.w-10,k.h-10,8); c.fill(); A.gato(c,k.id,A.quadro(k.ok?'pula':'senta',T),-1,k.h/2-10,{esc:k.w/72}); }
      else { c.fillStyle='#f7c6d0'; rr(c,-k.w/2+6,-k.h/2+6,k.w-12,k.h-12,8); c.fill(); c.fillStyle='#fffdf8'; F.coracao(c,0,2,15); } c.restore(); }); } };

/* ---------------- voo do balão ---------------- */
const Voo={ nome:'voo do balão', dur:50, alvo:330, como:'<b>arraste o dedo</b> pros lados pra guiar o balão de vocês. pegue estrelas e corações, desvie das nuvens de chuva e dos passarinhos apressados.',
  iniciar(){ return {pts:0,x:180,ax:180,obj:[],prox:0,combo:0,melhorCombo:0,inv:0,dist:0,perfeitos:0,oba:0,lig:false}; },
  toque(x){ const E=M._J().e; E.lig=true; E.ax=x; }, move(x){ const E=M._J().e; if(E.lig) E.ax=x; }, solta(){ M._J().e.lig=false; },
  passo(dt){ passo(dt); const E=M._J().e, k=M._J().t/this.dur, v=120+k*120; E.dist+=v*dt; E.ax=Math.max(34,Math.min(326,E.ax)); E.x+=(E.ax-E.x)*Math.min(1,dt*7); if(E.inv>0) E.inv-=dt; if(E.oba>0) E.oba-=dt; E.prox-=dt;
    if(E.prox<=0){ E.prox=.62-.22*k; const q=Math.random(); if(q<.5){ const x=40+Math.random()*280, d=(Math.random()-.5)*26; for(let i=0;i<3;i++) E.obj.push({t:'estrela',x:Math.max(26,Math.min(334,x+d*i)),y:-30-i*34,vx:0}); } else if(q<.6) E.obj.push({t:'coracao',x:40+Math.random()*280,y:-30,vx:0}); else if(q<.85) E.obj.push({t:'nuvem',x:30+Math.random()*300,y:-40,vx:(Math.random()-.5)*26}); else { const l=Math.random()<.5; E.obj.push({t:'passaro',x:l?-20:380,y:60+Math.random()*160,vx:(l?1:-1)*(70+60*k)}); } }
    E.obj=E.obj.filter(o=>{ o.y+=v*dt*(o.t==='passaro'?.45:1); o.x+=o.vx*dt; const bom=o.t==='estrela'||o.t==='coracao', dx=o.x-E.x, dy=o.y-352, d=Math.hypot(dx,dy), cesto=Math.hypot(dx,o.y-446);
      if(bom&&(d<50||cesto<34)){ E.combo++; E.melhorCombo=Math.max(E.melhorCombo,E.combo); const p=(o.t==='coracao'?14:5)+Math.min(5,Math.floor(E.combo/6)); E.pts+=p; F.pop(o.x,o.y-10,'+'+p,o.t==='coracao'?'#c25a6c':'#a0711f',.9); F.faisca(o.x,o.y,5,o.t==='coracao'?'#e3798a':'#f2c14e'); F.blip(1+Math.min(1,E.combo*.03)); E.oba=.3; return false; }
      if(!bom&&E.inv<=0&&(d<42+(o.t==='nuvem'?8:0))){ E.inv=1.4; E.combo=0; E.pts=Math.max(0,E.pts-12); F.pop(E.x,300,o.t==='nuvem'?'brrr! −12':'ops! −12','#5c7fa8',1.1); F.blip(.3); }
      return o.y<SH+60&&o.x>-60&&o.x<420; }); },
  desenhar(c){ const E=M._J().e, k=Math.min(1,M._J().t/this.dur); const cor=(a,b)=>F.mix(a,b,k); ceu(c,cor('#8fcbe8','#3b3a72'),cor('#fdeccb','#f2a28c'));
    if(k>.5){ c.fillStyle='#fff6d8'; for(let i=0;i<34;i++){ c.globalAlpha=(k-.5)*2*(.4+.6*Math.abs(Math.sin(T*2+i))); c.fillRect((i*71)%SW,(i*47)%300,2,2); } c.globalAlpha=1; }
    for(let i=0;i<6;i++){ const y=((i*120+E.dist*.35)%720)-80; nuvem(c,(i*97)%SW,y,1.2+(i%3)*.4,'rgba(255,255,255,.4)'); }
    c.fillStyle=cor('#a9cc8a','#4d5a78'); c.beginPath(); c.moveTo(-60,SH+500); for(let x=-60;x<=SW+60;x+=30) c.lineTo(x,SH-24+Math.sin(x*.03+E.dist*.002)*14+E.dist*.012); c.lineTo(SW+60,SH+500); c.lineTo(-60,SH+500); c.fill();
    E.obj.forEach(o=>{ if(o.t==='estrela'){ c.save(); c.translate(o.x,o.y); c.rotate(Math.sin(T*3+o.x)*.3); c.fillStyle='#f2c14e'; c.strokeStyle=INK; c.lineWidth=2; c.beginPath(); for(let i=0;i<10;i++){ const r=i%2?5.4:12, a=-1.571+i*.6283; c.lineTo(Math.cos(a)*r,Math.sin(a)*r); } c.closePath(); c.fill(); c.stroke(); c.restore(); }
      else if(o.t==='coracao'){ c.fillStyle='#e3798a'; c.strokeStyle=INK; c.lineWidth=2; F.coracao(c,o.x,o.y,14+Math.sin(T*6)*1.5); c.stroke(); }
      else if(o.t==='nuvem'){ nuvem(c,o.x,o.y,1.35,'#8794ab'); nuvem(c,o.x,o.y-2,1.2,'#a3afc4'); c.fillStyle=INK; [-7,7].forEach(d=>{ c.beginPath(); c.arc(o.x+d,o.y+2,2,0,6.283); c.fill(); }); c.strokeStyle=INK; c.lineWidth=1.8; c.beginPath(); c.arc(o.x,o.y+12,4,3.5,5.9); c.stroke(); c.strokeStyle='#86c5e8'; [-14,0,14].forEach((d,i)=>{ const z=(T*50+i*9)%22; c.beginPath(); c.moveTo(o.x+d,o.y+22+z); c.lineTo(o.x+d-1.5,o.y+28+z); c.stroke(); }); }
      else { const d=o.vx>0?1:-1, w=Math.sin(T*16)*9; c.fillStyle='#5c7fa8'; c.strokeStyle=INK; c.lineWidth=2; c.beginPath(); c.ellipse(o.x,o.y,13,9,0,0,6.283); c.fill(); c.stroke(); c.beginPath(); c.moveTo(o.x-6,o.y-2); c.quadraticCurveTo(o.x-4*d,o.y-14-w,o.x-16*d,o.y-10-w); c.lineTo(o.x+4*d,o.y); c.fill(); c.stroke(); c.fillStyle='#f4a35c'; c.beginPath(); c.moveTo(o.x+12*d,o.y-3); c.lineTo(o.x+21*d,o.y); c.lineTo(o.x+12*d,o.y+3); c.fill(); c.stroke(); c.fillStyle=INK; c.beginPath(); c.arc(o.x+6*d,o.y-3,1.8,0,6.283); c.fill(); } });
    const bx=E.x, by=482+Math.sin(T*2)*3; if(E.inv>0&&Math.floor(E.inv*10)%2) c.globalAlpha=.45; c.save(); c.translate(bx,by); c.rotate((E.ax-E.x)*.0022); if(pic(c,'b_balao0',BCA,0,0,1.18)){ A.gato(c,eu(),A.quadro(E.oba>0?'pula':'senta',T),-9,-34,{esc:.62}); A.gato(c,ela(),A.quadro(E.oba>0?'pula':'senta',T+.3),11,-34,{esc:.62,dir:-1}); } c.restore(); c.globalAlpha=1;
    if(E.combo>=6) txt(c,`${E.combo} sem errar`,180,92,'700 15px Fredoka, sans-serif',k>.6?'#fff6d8':INK); } };

/* ---------------- trenó de Natal ---------------- */
const Treno={ nome:'trenó de Natal', dur:50, alvo:250, como:'vocês dois estão no trenó! toque pra <b>soltar um presente</b> e acerte as chaminés. chaminé piscando dourado vale o dobro.',
  iniciar(){ const E={pts:0,x:0,casas:[],pres:[],combo:0,melhorCombo:0,perfeitos:0,oba:0,rec:0,prox:120}; for(let i=0;i<4;i++) this.nova(E); return E; },
  nova(E){ const ids=['sopa','cafe','lenha','biblioteca','flor','carta','sorvete']; const id=ids[Math.floor(Math.random()*ids.length)], e=.72+Math.random()*.16; E.casas.push({x:E.prox,id,e,h:(46+Math.random()*16),ouro:Math.random()<.22,ok:0}); E.prox+=150+Math.random()*70; },
  toque(){ const E=M._J().e; if(E.rec>0) return; E.rec=.28; E.pres.push({x:E.x+128,y:150+Math.sin(T*2)*6,vx:62+60*(M._J().t/this.dur),vy:0,r:0,c:['#e3606e','#86a86b','#86afcf','#f2c14e'][Math.floor(Math.random()*4)]}); F.blip(.8); },
  passo(dt){ passo(dt); const E=M._J().e, v=100+70*(M._J().t/this.dur); E.x+=v*dt; if(E.rec>0) E.rec-=dt; if(E.oba>0) E.oba-=dt; while(E.prox<E.x+620) this.nova(E); E.casas=E.casas.filter(k=>k.x>E.x-160); E.casas.forEach(k=>{ if(k.ok>0) k.ok=Math.max(.01,k.ok-dt); });
    E.pres=E.pres.filter(p=>{ p.vy+=430*dt; p.y+=p.vy*dt; p.x+=p.vx*dt; p.r+=dt*4; const k=E.casas.find(k=>!k.ok&&Math.abs(p.x-k.x)<22&&Math.abs(p.y-(470-k.h-62))<16);
      if(k){ const perf=Math.abs(p.x-k.x)<8; k.ok=1; E.combo++; E.melhorCombo=Math.max(E.melhorCombo,E.combo); if(perf) E.perfeitos++; const q=((perf?16:11)+Math.min(10,E.combo*2))*(k.ouro?2:1); E.pts+=q; const sx=k.x-E.x; F.pop(sx,470-k.h-84,(perf?'na mosca! +':'+')+q,k.ouro?'#c9861f':'#c25a6c',1.05); F.faisca(sx,470-k.h-62,perf?16:9,k.ouro?'#f2c14e':null); F.chime(); E.oba=.7; return false; }
      if(p.y>474){ E.combo=0; F.pop(p.x-E.x,456,'puf','#8fa6b8',.8); return false; } return true; }); },
  desenhar(c){ const E=M._J().e; ceu(c,'#1f2350','#7a6fa6'); c.fillStyle='#fff6d8'; for(let i=0;i<46;i++){ c.globalAlpha=.35+.65*Math.abs(Math.sin(T*1.6+i)); c.fillRect((((i*83-E.x*.04)%SW)+SW)%SW,(i*37)%330,i%5?1.8:3,i%5?1.8:3); } c.globalAlpha=1; c.fillStyle='#fbeec2'; c.beginPath(); c.arc(292,96,30,0,6.283); c.fill(); c.fillStyle='#ecdca6'; c.beginPath(); c.arc(284,90,5,0,6.283); c.arc(300,104,7,0,6.283); c.fill();
    [['#4b4f86',.15,380,46],['#6a71a6',.35,430,30]].forEach(([cor,p,y,h])=>{ c.fillStyle=cor; c.beginPath(); c.moveTo(-60,SH+500); for(let x=-60;x<=SW+60;x+=12) c.lineTo(x,y+Math.sin((x+E.x*p)*.02)*h*.5+Math.sin((x+E.x*p)*.047)*h*.3); c.lineTo(SW+60,SH+500); c.lineTo(-60,SH+500); c.fill(); });
    c.fillStyle='#eef4fb'; c.fillRect(-400,468,SW+800,400); c.fillStyle='#d6e3f1'; for(let i=0;i<14;i++){ const x=(((i*61-E.x)%560)+560)%560-100; c.beginPath(); c.ellipse(x,486+(i%4)*18,26,4,0,0,6.283); c.fill(); }
    E.casas.forEach(k=>{ const x=k.x-E.x, y=470; const top=y-k.h; pic(c,'b_'+k.id+'0',BC,x,y+4,k.e); pic(c,'s_'+k.id+'0',BC,x,y+4,k.e); c.save(); c.globalCompositeOperation='lighter'; pic(c,'n_'+k.id+'0',BC,x,y+4,k.e); c.restore();
      c.fillStyle='#c9806a'; c.strokeStyle=INK; c.lineWidth=2.4; c.fillRect(x-14,top-52,28,56); c.strokeRect(x-14,top-52,28,56); c.fillStyle=k.ouro&&!k.ok?`rgba(242,193,78,${.7+.3*Math.sin(T*8)})`:'#a9624e'; c.fillRect(x-19,top-62,38,12); c.strokeRect(x-19,top-62,38,12); c.fillStyle='#fff'; rr(c,x-20,top-68,40,8,4); c.fill();
      if(k.ok){ c.fillStyle='#e3798a'; F.coracao(c,x,top-84-(1-k.ok)*14,8); } });
    E.pres.forEach(p=>{ c.save(); c.translate(p.x-E.x,p.y); c.rotate(p.r); c.fillStyle=p.c; c.strokeStyle=INK; c.lineWidth=2; c.fillRect(-9,-9,18,18); c.strokeRect(-9,-9,18,18); c.fillStyle='#fffaf0'; c.fillRect(-2,-9,4,18); c.fillRect(-9,-2,18,4); c.restore(); });
    const y=150+Math.sin(T*2)*6; c.save(); c.translate(100,y); c.rotate(Math.sin(T*2)*.03); // rena-gato puxando
    c.strokeStyle='#8a5a3a'; c.lineWidth=2; c.beginPath(); c.moveTo(42,-10); c.quadraticCurveTo(80,0,116,-14); c.stroke(); A.gato(c,'padaria',A.quadro('anda',T,1.6),130,6,{esc:1.05,gorro:true}); c.fillStyle='#e3403f'; c.beginPath(); c.arc(156,-31,3.4,0,6.283); c.fill();
    A.gato(c,ela(),A.quadro(E.oba>0?'pula':'senta',T+.3),-14,-4,{esc:1}); A.gato(c,eu(),A.quadro(E.oba>0?'pula':'senta',T),16,-3,{esc:1});
    c.fillStyle='#c9414f'; c.strokeStyle=INK; c.lineWidth=2.6; c.beginPath(); c.moveTo(-46,-26); c.quadraticCurveTo(-42,-8,-20,-8); c.lineTo(34,-8); c.quadraticCurveTo(50,-10,52,-24); c.quadraticCurveTo(58,8,34,12); c.lineTo(-30,12); c.quadraticCurveTo(-52,8,-46,-26); c.fill(); c.stroke(); c.strokeStyle='#f2c14e'; c.lineWidth=3; c.beginPath(); c.moveTo(-36,2); c.lineTo(38,2); c.stroke(); c.strokeStyle=INK; c.lineWidth=5; c.beginPath(); c.moveTo(-44,22); c.lineTo(46,22); c.quadraticCurveTo(62,20,58,8); c.moveTo(-24,12); c.lineTo(-24,22); c.moveTo(26,12); c.lineTo(26,22); c.stroke(); c.strokeStyle='#f2c14e'; c.lineWidth=2.4; c.stroke(); c.restore();
    c.fillStyle='rgba(255,255,255,.85)'; for(let i=0;i<40;i++){ const x=(((i*53+Math.sin(T+i)*12-E.x*.5)%(SW+20))+SW+20)%(SW+20)-10, yy=(i*41+T*(34+i%5*9))%SH; c.beginPath(); c.arc(x,yy,1.2+i%3*.7,0,6.283); c.fill(); }
    if(E.combo>=3) txt(c,`${E.combo} seguidos!`,180,232,'700 16px Fredoka, sans-serif','#fff6d8'); } };
Object.assign(M.JOGOS,{sorvete:Sorvete,memoria:Memoria,voo:Voo,natal:Treno});
})();
