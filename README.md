# site-namorada-

Site do casal + jogo "vila dos gatinhos".

- `vila.js`: jogo (mundo, economia, história, som) · `vila-cenas.js`: cenas animadas · `vila-mini.js` e `vila-mini2.js`: joguinhos
- `vila-arte.js` + `arte/`: gatinhos e construções (modelos 3D renderizados com o traço do jogo)
- ao mudar arte ou código, suba o número de `V` no `sw.js` (e o de `vila-arte.js`, se mudou imagem) pra atualizar nos celulares
- `vila-roupas.js`: roupas, chapéus, profissões e raças · `vila-casa.js`: cômodos e móveis · `vila-garra.js`: máquina de brindes
- os gatos são renderizados sem roupa; a roupa é pintada na hora pelos mapas `arte/m_*` e `arte/mt_*`, e os chapéus vêm de `arte/chapeus.webp`
- pra refazer a arte (Python com `bpy`, dentro de `arte-fonte/`): `todos.py gatos|herois|trab`, `acessorios.py`, `moveis.py moveis|arvores|predios` e depois `meta_nova.py`
- os modelos e scripts do Blender ficam em `arte-fonte/`
