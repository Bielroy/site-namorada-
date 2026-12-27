/* =====================================================================
   GUARDA-ROUPA DA VILA: roupas, chapéus, profissões e raças.
   As roupas não são imagens: cada uma é uma receita (altura no corpo, ângulo)
   pintada em cima do gatinho usando os mapas arte/m_*.webp.
     h: 0 = pescoço … 1 = barra      a: -1..1 (0 = barriga/frente, ±1 = costas)
     m: true quando o pedaço é manga
   devolve 0 (sem roupa) ou o número da cor em `cores`
   ===================================================================== */
(function(){
'use strict';
const ab=Math.abs, fl=Math.floor;
const CORES=['#e3798a','#86afcf','#86a86b','#f2c14e','#c9a7e0','#f4a35c','#5c7fa8','#fffaf3','#5c5550','#7cc3b8','#c25a6c','#b98a5e'];
const RP={
  camiseta:{nome:'camiseta',cor:0,p:3,c:c=>[c,'#fffaf3'],f:(h,a,m)=>m?1:h<.07?2:h<.86?1:0},
  listrada:{nome:'marinheiro',cor:6,p:4,c:c=>[c,'#fffaf3'],f:(h,a,m)=>m?1:h<.88?(fl(h*9)%2?2:1):0},
  xadrez:{nome:'xadrez de lenhador',cor:10,p:5,c:c=>[c,esc(c,-.28),esc(c,-.5)],f:(h,a,m)=>{ if(h>.9) return 0; if(m) return 1; const x=((h*6)%1+1)%1<.42, y=((a*9+20)%1)<.42; return x&&y?3:x||y?2:1; }},
  moletom:{nome:'moletom',cor:6,p:4,c:c=>[c,esc(c,-.16),'#fffaf3'],f:(h,a,m)=>m?1:h>.96?0:h>.86||h<.09?2:ab(a)<.2&&h>.52&&h<.76?2:ab(ab(a)-.06)<.012&&h<.34?3:1},
  sueter:{nome:'suéter de inverno',cor:10,p:6,c:c=>[c,'#fffaf3',esc(c,-.2)],f:(h,a,m)=>{ if(m) return 1; if(h>.95) return 0; if(h<.08||h>.87) return 3; const z=ab(((a*12+40)%1)-.5)*.14; return (h>.3+z&&h<.38+z)||(h>.56-z&&h<.63-z)?2:1; }},
  avental:{nome:'avental',cor:0,p:3,c:c=>[c,'#fffaf3'],f:(h,a,m)=>{ if(m) return 0; if(h>.5&&h<.58&&ab(a)>.3) return 2; if(ab(a)<.33&&h>.16&&h<1.16) return h>1.05?2:(ab(a)<.17&&h>.66&&h<.86)?2:1; return h<.18&&ab(ab(a)-.2)<.05?2:0; }},
  macacao:{nome:'macacão',cor:6,p:5,c:c=>[c,'#fff0c4','#f2c14e',esc(c,-.2)],f:(h,a,m)=>{ if(m) return 2; if(h>.46) return ab(a)<.14&&h>.6&&h<.78?4:1; if(ab(a)<.2&&h>.2) return h<.3&&ab(ab(a)-.15)<.035?3:1; if(ab(ab(a)-.19)<.045) return 1; return 2; }},
  jaleco:{nome:'jaleco',cor:7,p:6,c:c=>['#fdfdff',c==='#fffaf3'?'#a7d5e8':c,'#e3606e','#dfe6ee'],f:(h,a,m)=>{ if(m) return 1; if(h>1.14) return 0; if(ab(a)<.075-.02*h) return 2; if(h<.12&&ab(a)<.4) return 4; const x=ab(a-.2),y=ab(h-.34); if((x<.055&&y<.022)||(x<.018&&y<.066)) return 3; return ab(a)>.16&&ab(a)<.34&&h>.66&&h<.84?4:1; }},
  bombeiro:{nome:'uniforme de bombeiro',cor:10,p:6,c:c=>[c,'#f6df6a','#5c5550'],f:(h,a,m)=>m?1:h>1.02?0:(h>.44&&h<.54)||(h>.84&&h<.93)?2:ab(a)<.018?3:1},
  policia:{nome:'uniforme de guarda',cor:6,p:6,c:c=>[c,'#f2c14e','#2b3340',esc(c,-.2)],f:(h,a,m)=>{ if(m) return 1; if(h>1.0) return 0; if(h>.66&&h<.76) return ab(a)<.05?2:3; if(ab(a)<.03+.02*h&&h<.6) return 3; if(Math.hypot((a-.18)*1.4,h-.3)<.07) return 2; return h<.09?4:1; }},
  astronauta:{nome:'traje espacial',cor:1,p:9,c:c=>['#f4f6fa',c,'#e3606e','#f2c14e','#c9d2de'],f:(h,a,m)=>{ if(m) return 1; if(h<.1) return 5; if(h>1.15) return 0; if(ab(a)<.17&&h>.24&&h<.48) return h<.3?2:(ab(a+.07)<.03&&h<.4)?3:(ab(a-.05)<.03&&h<.4)?4:5; return h>.6&&h<.68?2:h>1.05?5:1; }},
  pirata:{nome:'roupa de pirata',cor:10,p:6,c:c=>[c,'#fffaf3','#e3606e','#3f3a44','#f2c14e'],f:(h,a,m)=>{ if(m) return 2; if(h>.98) return 0; if(h>.68&&h<.79) return ab(a)<.05?5:4; if(ab(a)<.2) return fl(h*10)%2?3:2; return 1; }},
  smoking:{nome:'smoking',cor:8,p:7,c:c=>[c,'#fffdf8','#e3606e',esc(c,-.25)],f:(h,a,m)=>{ if(m) return 1; if(h>1.0) return 0; if(h<.12&&ab(a)<.13&&ab(a)>.02+.0*h) return 3; if(h<.12&&ab(a)<=.02) return 3; const v=.17*(1-h/.72); if(ab(a)<v) return ab(a)<.012&&fl(h*14)%2?4:2; return ab(a)<v+.045&&h<.66?4:1; }},
  vestido:{nome:'vestidinho',cor:0,p:5,c:c=>[c,'#fffaf3',esc(c,-.22)],f:(h,a,m)=>{ if(m) return 0; if(h<.1) return 2; if(h>.4&&h<.47) return 3; const o=.05*Math.sin(a*40); if(h>1.1+o*.4) return h<1.19?2:0; return h>.5&&((h*7+fl(a*10)*.5)%1+1)%1<.3&&((a*10+30)%1)<.3?2:1; }},
  princesa:{nome:'vestido de baile',cor:4,p:9,c:c=>[c,esc(c,.4),'#f2c14e','#fffaf3'],f:(h,a,m)=>{ if(m) return h?2:2; if(h<.1) return 4; if(h>.42&&h<.5) return 3; if(h>.5) return h>1.21?0:h>1.1+.03*Math.sin(a*34)?4:((a*8+30)%1)<.5?1:2; return ab(a)<.12?2:1; }},
  capa:{nome:'capa de herói',cor:10,p:6,c:c=>[c,'#f2c14e',esc(c,-.2)],f:(h,a,m)=>{ if(m) return 0; if(h<.11) return ab(a)<.06?2:1; if(ab(a)>.34+.06*(1-h)) return h>1.18?0:h>1.1?3:1; return 0; }},
  real:{nome:'manto real',cor:0,p:12,c:c=>[c,'#fffaf3','#f2c14e','#5c5550'],f:(h,a,m)=>{ if(m) return 0; if(h<.2) return ab(a)<.05&&h>.08?3:((a*16+40)%1)<.16&&h>.08&&h<.14?4:2; if(ab(a)>.27) return h>1.2?0:h>1.06?2:1; return 0; }},
  colete:{nome:'colete de explorador',cor:11,p:5,c:c=>[c,esc(c,-.2),'#fff0c4'],f:(h,a,m)=>{ if(m) return 3; if(h>.92) return 0; if(ab(a)<.09) return 3; if(ab(a)>.15&&ab(a)<.32&&((h>.24&&h<.4)||(h>.58&&h<.78))) return 2; return h<.07?2:1; }},
  pijama:{nome:'pijama de nuvens',cor:1,p:4,c:c=>[esc(c,.35),'#fffaf3',c],f:(h,a,m)=>{ if(m) return 1; if(h>1.12) return 0; if(h<.09||h>1.04) return 3; if(ab(a)<.014) return 3; const r=fl(h*6), x=((a*6+r*.5+30)%1)-.5, y=((h*6)%1)-.5; return x*x*2+y*y*1.6<.07?2:1; }},
  quimono:{nome:'quimono',cor:4,p:7,c:c=>[c,'#fffaf3',esc(c,-.32),'#f7c6d6'],f:(h,a,m)=>{ if(m) return 1; if(h>1.18) return 0; if(h>.5&&h<.7) return h>.58&&h<.62?2:3; if(h<.5&&ab(ab(a)-(.02+.26*(1-h/.5)*.6))<.035) return 2; const x=((a*5+fl(h*5)*.5+30)%1)-.5,y=((h*5)%1)-.5; return x*x+y*y<.035?4:1; }},
  carteiro:{nome:'bolsa de carteiro',cor:11,p:5,c:c=>['#86afcf',c,esc(c,-.25),'#fffaf3'],f:(h,a,m)=>{ if(m) return 1; if(a>.16&&a<.5&&h>.6&&h<.92) return h<.72?3:2; if(ab(a*1.1-(h-.36)*.72)<.045&&h<.72) return 2; return h>.9?0:h<.08?4:1; }},
  futebol:{nome:'camisa de futebol',cor:3,p:4,c:c=>[c,'#5f9e5c','#5c7fa8'],f:(h,a,m)=>{ if(m) return 2; if(h<.08) return 2; if(h>.68) return h>1.02?0:3; return ab(a+.0)<.035&&h>.2&&h<.5||ab(a-.045)<.03&&h>.2&&h<.26?2:1; }},
  heroi:{nome:'camiseta de estrela',cor:3,p:4,c:c=>[c,'#fffaf3'],f:(h,a,m)=>{ if(m) return 1; if(h>.88) return 0; const x=a*2.1,y=h-.42,r=Math.hypot(x,y),t=Math.atan2(y,x)+1.5708; return r<.13+.06*Math.cos(t*5)?2:1; }},
  hortalica:{nome:'fantasia de abelhinha',cor:3,p:6,c:c=>[c,'#4a4040','#fffaf3'],f:(h,a,m)=>m?2:h<.12?3:h>1.1?0:fl(h*6.2)%2?2:1},
  cachecol:{nome:'cachecol',cor:10,p:3,c:c=>[c,esc(c,.45)],f:(h,a,m)=>{ if(m) return 0; if(h<.17) return ((a*11+40)%1)<.4?2:1; return a>.05&&a<.19&&h<.52?(h>.45?2:fl(h*13)%2?2:1):0; }},
  gravata:{nome:'gravata-borboleta',cor:0,p:2,c:c=>[c,esc(c,-.25)],f:(h,a,m)=>{ if(m) return 0; if(ab(a)<.03&&h>.02&&h<.15) return 2; return ab(a)<.17&&ab(h-.085)<.03+ab(a)*.42?1:0; }},
  coleira:{nome:'coleira com sininho',cor:10,p:2,c:c=>[c,'#f2c14e'],f:(h,a,m)=>{ if(m) return 0; if(Math.hypot(a*1.5,h-.14)<.062) return 2; return h<.085?1:0; }},
  lenco:{nome:'bandana no pescoço',cor:1,p:2,c:c=>[c,'#fffaf3'],f:(h,a,m)=>{ if(m) return 0; const v=.1+.34*Math.max(0,1-ab(a)/.27); if(h>v) return 0; const x=((a*13+40)%1)-.5,y=((h*11)%1)-.5; return x*x+y*y<.05?2:1; }}
};
function esc(h,k){ const n=parseInt(h.slice(1),16), f=v=>Math.max(0,Math.min(255,Math.round(k>0?v+(255-v)*k:v*(1+k)))); return '#'+((1<<24)|(f(n>>16)<<16)|(f((n>>8)&255)<<8)|f(n&255)).toString(16).slice(1); }
/* chapéus e coisas de rosto: preço em corações · g:1 = só na máquina de brindes */
const CH={palha:['chapéu de palha',4],pescador:['chapéu de pescador',4],gorro:['gorrinho de lã',4],boina:['boina',5],obra:['capacete de obra',4],coroa:['coroa',25],laco:['laço',3],noel:['gorro de Natal',5],chef:['chapéu de chef',5],policia:['quepe',6],bombeiro:['capacete de bombeiro',6],enfermeiro:['touca de enfermagem',5],
  mago:['chapéu de mago',9],pirata:['chapéu de pirata',8],cartola:['cartola',8],detetive:['boné de detetive',7],formatura:['capelo de formatura',7],bone:['boné',4],flores:['coroa de flores',6],tiara:['tiara',9],coelho:['orelhas de coelho',0,1],fone:['fone de ouvido',6],viking:['elmo viking',0,1],sapo:['gorro de sapinho',0,1],cogumelo:['chapéu de cogumelo',0,1],melancia:['casca de melancia',0,1],
  festa:['chapéu de festa',4],antenas:['anteninhas',0,1],cowboy:['chapéu de vaqueiro',7],bandana:['lenço na cabeça',4],astronauta:['capacete espacial',10],aviador:['touca de aviador',8],coquinho:['palmeirinha',0,1],pena:['cocar colorido',0,1]};
const RO={oculos:['óculos redondos',4],quadrado:['óculos quadrados',4],escuros:['óculos escuros',6],coracao:['óculos de coração',0,1],tapaolho:['tapa-olho',5],monoculo:['monóculo',7],bigode:['bigodão',5],palhaco:['nariz de palhaço',0,1]};
delete CH.pena; // não usamos cocar como fantasia
/* profissões: uniforme + falas; cada gatinho empregado dá +3% em tudo */
const PROF={
  medico:{f:'médica',m:'médico',ch:'enfermeiro',rp:'jaleco',co:1,falas:['diga miau. mais alto.','receito três sonecas por dia','coração batendo forte. é amor, não é doença'],feito:'curou um espirro'},
  professor:{f:'professora',m:'professor',ch:'formatura',ro:'oculos',rp:'smoking',co:6,falas:['quem sabe quanto é peixe mais peixe?','hoje a prova é de cochilo','nota dez em ronronar!'],feito:'deu uma aula'},
  bombeiro:{f:'bombeira',m:'bombeiro',ch:'bombeiro',rp:'bombeiro',co:10,falas:['alguém pediu pra descer da árvore?','fogo só na fogueira, tá?','mangueira pronta!'],feito:'salvou alguém da árvore'},
  policia:{f:'guarda da vila',m:'guarda da vila',ch:'policia',rp:'policia',co:6,falas:['circulando, circulando... pode dormir aqui sim','sumiu um peixe. ninguém se mexe.','multa por excesso de fofura'],feito:'achou um novelo perdido'},
  detetive:{f:'detetive',m:'detetive',ch:'detetive',ro:'monoculo',rp:'colete',co:11,falas:['elementar, meu caro bigode','essas pegadas são... minhas','o caso do biscoito desaparecido continua'],feito:'resolveu um mistério'},
  astronauta:{f:'astronauta',m:'astronauta',ch:'astronauta',rp:'astronauta',co:1,falas:['vi Veluma da janelinha!','no espaço ninguém ouve o seu ronrom','três, dois, um... soneca'],feito:'trouxe pó de estrela'},
  jardineiro:{f:'jardineira',m:'jardineiro',ch:'palha',rp:'macacao',co:2,falas:['conversei com a couve. ela concorda','plantei catnip. sumiu tudo.','cuidado com a mudinha!'],feito:'plantou uma flor'},
  chef:{f:'chef',m:'chef',ch:'chef',rp:'avental',co:7,falas:['o segredo é queijo','prova isso. prova. prova!','tudo vegetariano, com muito carinho'],feito:'fez um lanchinho'},
  carteiro:{f:'carteira',m:'carteiro',ch:'bone',rp:'carteiro',co:11,falas:['carta pra você! cheira a amor','entrego até embaixo de chuva','o cachorro da rua três é um fofo'],feito:'entregou uma carta'},
  pirata:{f:'pirata',m:'pirata',ch:'pirata',ro:'tapaolho',rp:'pirata',co:10,falas:['arrr... digo, miarrr','o X marca o potinho','esse lago é pequeno pra mim'],feito:'desenterrou um tesouro'},
  mago:{f:'feiticeira',m:'mago',ch:'mago',rp:'capa',co:4,falas:['abracadabigode!','transformei água em... água. quase!','esse feitiço só funciona na lua cheia'],feito:'fez uma magia'},
  artista:{f:'pintora',m:'pintor',ch:'boina',rp:'listrada',co:6,falas:['fiz um retrato seu. saiu um pão','a arte é uma pata suja de tinta','fica paradinho!'],feito:'pintou um quadro'},
  musico:{f:'DJ',m:'DJ',ch:'fone',ro:'escuros',rp:'moletom',co:4,falas:['solta o ronrom!','essa batida é meu coração','tum tss tum tss miau'],feito:'animou a praça'},
  piloto:{f:'aviadora',m:'aviador',ch:'aviador',rp:'cachecol',co:10,falas:['daqui de cima vocês parecem biscoitos','apertem os cintos. e os bigodes','próxima parada: nuvem'],feito:'voou em volta da vila'},
  vaqueiro:{f:'vaqueira',m:'vaqueiro',ch:'cowboy',rp:'xadrez',co:10,falas:['ôôôô boi! ...cadê o boi?','essa vila é grande demais pra nós dois. brincadeira, cabe todo mundo','sanfona e pequi, é disso que eu gosto'],feito:'tocou a boiada de besouros'},
  construtor:{f:'engenheira',m:'engenheiro',ch:'obra',rp:'colete',co:3,falas:['mede duas vezes, cochila uma','essa parede tá torta. ou sou eu?','capacete é amor'],feito:'consertou uma cerca'},
  bailarino:{f:'bailarina',m:'bailarino',ch:'tiara',rp:'princesa',co:0,falas:['e um, e dois, e pirueta!','pontinha de pata','o palco é qualquer lugar com sol'],feito:'fez uma pirueta'},
  jogador:{f:'craque do time',m:'craque do time',ch:'bandana',rp:'futebol',co:3,falas:['chutei. foi no novelo.','hexa! hexa!','goleiro bom é o que cabe na caixa'],feito:'fez um golaço'}
};
/* raças do abrigo. i = número salvo no jogo (0-7 são as cores antigas) · r: 1 comum, 2 rara, 3 especial */
const RACA=[
  {n:'laranjinha rajado',r:1},{n:'branquinho',r:1},{n:'pretinho',r:1},{n:'cinza rajado',r:1},{n:'caramelo',r:1},{n:'azulado rajado',r:1},{n:'bege de rabo escuro',r:1},{n:'tricolor',r:1},
  {n:'siamês',r:2},{n:'persa',r:2},{n:'maine coon',r:3},{n:'scottish fold',r:2},{n:'sphynx',r:3},{n:'frajola',r:1},{n:'bengal',r:3},{n:'azul russo',r:2},{n:'ragdoll',r:3},{n:'angorá',r:2},{n:'fold tigrado',r:2},{n:'duas caras',r:3},
  {n:'coelho branquinho',r:2,coelho:1},{n:'coelho caramelo',r:2,coelho:1},{n:'coelho cinza',r:2,coelho:1},{n:'coelho malhado',r:3,coelho:1}];
const TIPO={a9:'peludo',a10:'peludo',a16:'peludo',a17:'peludo',a11:'dobrada',a18:'dobrada',a12:'pelado',a20:'coelho',a21:'coelho',a22:'coelho',a23:'coelho',g:'g',n:'n',gd:'gd',nd:'nd'};
/* roupa de fábrica dos moradores (dá pra trocar no guarda-roupa) e quem é menina ou menino */
const PADRAO={sopa:{rp:'avental',co:0,ch:'chef'},padaria:{rp:'avental',co:3},horta:{ch:'palha',rp:'macacao',co:6},lenha:{rp:'xadrez',co:10},pesca:{ch:'pescador',rp:'colete',co:11},fogueira:{rp:'lenco',co:10},violao:{rp:'gravata',co:4},soneca:{rp:'pijama',co:1},cafe:{rp:'avental',co:10,ch:'laco'},
  cinema:{ro:'oculos',rp:'gravata',co:4},balao:{ch:'aviador',rp:'cachecol',co:0},observatorio:{rp:'capa',co:3},biblioteca:{ro:'oculos',rp:'sueter',co:11},pomar:{ch:'flores',rp:'macacao',co:2},casinha:{rp:'lenco',co:1},sorvete:{rp:'vestido',co:9},flor:{ch:'laco',rp:'vestido',co:4},carta:{rp:'carteiro',co:11,ch:'bone'},arte:{ch:'boina',rp:'listrada',co:6},termas:{},
  obra:{ch:'obra',rp:'colete',co:3},rainha:{ch:'coroa',rp:'real',co:0},rainha2:{ch:'antenas',rp:'real',co:0},gd:{ch:'gorro_g',rp:'smoking',co:8},nd:{ch:'boina_n',rp:'listrada',co:8},g:{},n:{}};
const FEM={sopa:1,padaria:1,violao:1,cafe:1,cinema:1,observatorio:1,pomar:1,sorvete:1,flor:1,arte:1,rainha:1,rainha2:1};
window.VilaRoupas={RP,CH,RO,PROF,RACA,TIPO,PADRAO,FEM,CORES,esc};
})();
