"""Junta as posições de cabeça, chapéus e móveis em arte/cabecas.js (o jogo usa pra vestir e mobiliar)."""
import json,re,sys
R=sys.argv[1] if len(sys.argv)>1 else '/tmp/ref'; F='../arte/cabecas.js'; L=lambda n: json.load(open(f'{R}/meta_{n}.json')); d=lambda o: json.dumps(o,separators=(',',':'),ensure_ascii=False)
s=open(F).read(); m=re.search(r'fum:(\{.*?\})\}; \}\)\(\);',s) or re.search(r'fum:(\{.*?\})\};\n',s); fum=m.group(1)
g={**L('gatos'),**L('herois')}; c=L('chap'); ids=c['ids']
T="/* gerado junto com a arte (arte-fonte/meta_nova.py): cabeça em cada quadro [x,y,giro,ângulo,olho fechado], fumaça das chaminés, chapéus e móveis */\nwindow.ARTE_CABECAS={g:%s,t:%s,fum:%s};\nwindow.ARTE_CHAPEUS=%s;\nwindow.ARTE_MOVEIS=%s;\n"%(d(g),d(L('trab')),fum,d({'ids':ids}),d(L('mov')))
open(F,'w').write(T)
print(len(ids),list(g),len(L('mov')))
