/* =====================================================================
   VILA DOS GATINHOS — motor em Canvas 2D
   ---------------------------------------------------------------------
   Desempenho:
   • tudo é desenhado num único <canvas> do tamanho da tela
   • cada desenho vetorial vira um sprite (bitmap) UMA vez e fica em cache
   • o chão da ilha é pré-renderizado e só é refeito quando a ilha cresce
   • só desenha o que está visível (culling) e ordena por profundidade
     numa lista simples (sem mexer no DOM → nada pisca)
   • sem filtros caros; brilhos usam um sprite de gradiente pronto
   • resolução adaptativa: se o aparelho sofrer, baixa a densidade
   Depende de: $, esc, LS, toast, burstHearts, fb, cozyRef, DB, HEART_PATH
   ===================================================================== */
(function(){
'use strict';

/* ------------------------------------------------------------------
   ÍCONES (HTML)
------------------------------------------------------------------ */
const INK='#6b5440';
const S=`stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"`;
const ICON={
  coin:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12.6" r="9.6" fill="#c9902f"/><circle cx="12" cy="11.4" r="9.6" fill="#f2c14e" stroke="#8a6224" stroke-width="1.8"/><circle cx="12" cy="11.4" r="5.8" fill="none" stroke="#d29a35" stroke-width="1.6"/><path d="M12 8v6.8" stroke="#8a6224" stroke-width="2" stroke-linecap="round"/></svg>',
  heart:`<svg viewBox="0 0 24 24"><path d="${HEART_PATH}" fill="#e3798a" stroke="#a8485a" stroke-width="1.6"/><ellipse cx="8" cy="8" rx="2" ry="1.3" fill="#fff" opacity=".6"/></svg>`,
  crown:'<svg viewBox="0 0 32 32"><path d="M5 23 L4 10 L11 16 L16 7 L21 16 L28 10 L27 23 Z" fill="#f2c14e" stroke="#8a6224" stroke-width="2" stroke-linejoin="round"/><rect x="5" y="23" width="22" height="4" rx="1.5" fill="#e9b24f" stroke="#8a6224" stroke-width="2"/><circle cx="16" cy="18" r="2.2" fill="#e3798a"/></svg>',
  paw:'<svg viewBox="0 0 32 32"><ellipse cx="16" cy="21" rx="7" ry="6" fill="#e3798a" stroke="#a8485a" stroke-width="1.8"/><circle cx="8" cy="13" r="3" fill="#e3798a" stroke="#a8485a" stroke-width="1.6"/><circle cx="13" cy="8.5" r="3" fill="#e3798a" stroke="#a8485a" stroke-width="1.6"/><circle cx="19" cy="8.5" r="3" fill="#e3798a" stroke="#a8485a" stroke-width="1.6"/><circle cx="24" cy="13" r="3" fill="#e3798a" stroke="#a8485a" stroke-width="1.6"/></svg>',
  gift:'<svg viewBox="0 0 32 32"><rect x="5" y="13" width="22" height="15" rx="2" fill="#86afcf" stroke="#4e6f8c" stroke-width="2"/><rect x="3" y="9" width="26" height="6" rx="2" fill="#a9c7de" stroke="#4e6f8c" stroke-width="2"/><rect x="14" y="9" width="4" height="19" fill="#e3798a"/><path d="M16 9 C12 3 7 6 11 9 M16 9 C20 3 25 6 21 9" stroke="#c25a6c" stroke-width="2" fill="none"/></svg>',
  music:'<svg viewBox="0 0 24 24"><path d="M9 18V6l11-2v12" fill="none" stroke="#6b5440" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="6.5" cy="18" rx="3" ry="2.4" fill="#e3798a" stroke="#6b5440" stroke-width="1.8"/><ellipse cx="17.5" cy="16" rx="3" ry="2.4" fill="#e3798a" stroke="#6b5440" stroke-width="1.8"/></svg>',
  close:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="#6b5440" stroke-width="2.6" stroke-linecap="round"/></svg>',
  home:'<svg viewBox="0 0 24 24"><path d="M4 11 L12 4 L20 11" fill="none" stroke="#6b5440" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.5 10v9h11v-9" fill="#f5efe3" stroke="#6b5440" stroke-width="2.2" stroke-linejoin="round"/><rect x="10" y="13.5" width="4" height="5.5" rx="2" fill="#e9b24f"/></svg>',
  letter:'<svg viewBox="0 0 32 32"><rect x="3" y="7" width="26" height="18" rx="3" fill="#fffaf0" stroke="#6b5440" stroke-width="2"/><path d="M4 9 L16 18 L28 9" fill="none" stroke="#6b5440" stroke-width="2"/><circle cx="16" cy="18" r="4" fill="#e3798a" stroke="#a8485a" stroke-width="1.5"/></svg>',
  sparkle:'<svg viewBox="0 0 24 24"><path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="#f2c14e" stroke="#c38a2b" stroke-width="1.2"/></svg>',
  book:'<svg viewBox="0 0 32 32"><path d="M4 7 C9 5 13 6 16 9 C19 6 23 5 28 7 V26 C23 24 19 25 16 27 C13 25 9 24 4 26 Z" fill="#fffaf0" stroke="#6b5440" stroke-width="2" stroke-linejoin="round"/><path d="M16 9 V27" stroke="#6b5440" stroke-width="2"/><path d="M7 11 h6 M7 15 h6 M19 11 h6 M19 15 h6" stroke="#c2ac88" stroke-width="1.6" stroke-linecap="round"/><circle cx="22" cy="20" r="2.4" fill="#b9dc4c" stroke="#6b5440" stroke-width="1.2"/></svg>',
  sofa:'<svg viewBox="0 0 32 32"><path d="M7 15 V10 C7 7 9 6 12 6 H20 C23 6 25 7 25 10 V15" fill="#f2a7b8" stroke="#6b5440" stroke-width="2"/><path d="M3 15 C3 12 8 12 8 16 V19 H24 V16 C24 12 29 12 29 15 V25 H3 Z" fill="#e3798a" stroke="#6b5440" stroke-width="2" stroke-linejoin="round"/><path d="M6 25 v3 M26 25 v3" stroke="#6b5440" stroke-width="2.4" stroke-linecap="round"/></svg>',
  mover:'<svg viewBox="0 0 24 24"><path d="M12 2 L15.5 6 H13.2 V10.8 H18 V8.5 L22 12 L18 15.5 V13.2 H13.2 V18 H15.5 L12 22 L8.5 18 H10.8 V13.2 H6 V15.5 L2 12 L6 8.5 V10.8 H10.8 V6 H8.5 Z" fill="#f2c14e" stroke="#6b5440" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  ficha:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#e3798a" stroke="#8a3a4a" stroke-width="1.8"/><circle cx="12" cy="12" r="6.6" fill="#fbd9e0" stroke="#a8485a" stroke-width="1.2"/><ellipse cx="12" cy="14" rx="2.8" ry="2.3" fill="#a8485a"/><circle cx="8.6" cy="11" r="1.2" fill="#a8485a"/><circle cx="10.9" cy="9.2" r="1.2" fill="#a8485a"/><circle cx="13.3" cy="9.2" r="1.2" fill="#a8485a"/><circle cx="15.5" cy="11" r="1.2" fill="#a8485a"/></svg>',
  garra:'<svg viewBox="0 0 32 32"><rect x="5" y="3" width="22" height="26" rx="3" fill="#e8909f" stroke="#6b5440" stroke-width="2"/><rect x="8" y="7" width="16" height="12" fill="#cfeaf3" stroke="#6b5440" stroke-width="1.6"/><path d="M16 7 v4 M12 15 c0-3 2-4 4-4 s4 1 4 4" fill="none" stroke="#6b5440" stroke-width="1.8" stroke-linecap="round"/><rect x="8" y="22" width="8" height="5" rx="1" fill="#5c4640"/><circle cx="21" cy="24" r="2" fill="#f2c14e" stroke="#6b5440" stroke-width="1.2"/></svg>',
  cabide:'<svg viewBox="0 0 32 32"><path d="M16 12 C16 9 20 9 20 6 C20 3 14 2 13 6" fill="none" stroke="#6b5440" stroke-width="2.2" stroke-linecap="round"/><path d="M16 12 L4 21 C2 23 4 25 6 25 H26 C28 25 30 23 28 21 Z" fill="#86afcf" stroke="#6b5440" stroke-width="2" stroke-linejoin="round"/></svg>',
  hammer:'<svg viewBox="0 0 32 32"><rect x="14" y="10" width="4" height="19" rx="2" fill="#b98a5e" stroke="#6b5440" stroke-width="1.8"/><rect x="7" y="5" width="18" height="8" rx="2" fill="#9aa3ad" stroke="#5a6068" stroke-width="1.8"/></svg>',
  trophy:'<svg viewBox="0 0 32 32"><path d="M9 5 H23 V12 C23 18 19 21 16 21 C13 21 9 18 9 12 Z" fill="#f2c14e" stroke="#8a6224" stroke-width="2" stroke-linejoin="round"/><path d="M9 8 H5 C5 13 7 15 10 15 M23 8 H27 C27 13 25 15 22 15" fill="none" stroke="#8a6224" stroke-width="2"/><rect x="14" y="21" width="4" height="4" fill="#e9b24f" stroke="#8a6224" stroke-width="1.6"/><rect x="9" y="25" width="14" height="4" rx="1.5" fill="#c99a6b" stroke="#6b5440" stroke-width="1.8"/><path d="M13 9 v5" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/></svg>',
  mail:'<svg viewBox="0 0 32 32"><path d="M6 14 V27 H26 V14" fill="#e3798a" stroke="#a8485a" stroke-width="2"/><path d="M5 15 C5 7 27 7 27 15 Z" fill="#f2a7b8" stroke="#a8485a" stroke-width="2"/><rect x="10" y="17" width="12" height="5" rx="1" fill="#fffaf0" stroke="#a8485a" stroke-width="1.4"/><path d="M27 15 V9 h4 v3 h-4" fill="#f2c14e" stroke="#8a6224" stroke-width="1.6"/></svg>',
  seta:'<svg viewBox="0 0 24 24"><path d="M5 12 H17 M12 6 L18 12 L12 18" fill="none" stroke="#6b5440" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sol:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="#f2c14e" stroke="#c38a2b" stroke-width="1.6"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" stroke="#e9b24f" stroke-width="2" stroke-linecap="round"/></svg>',
  lua:'<svg viewBox="0 0 24 24"><path d="M15 3 A9 9 0 1 0 21 15 A7 7 0 0 1 15 3 Z" fill="#f7e9b0" stroke="#c9a53a" stroke-width="1.6"/></svg>',
  nuvem:'<svg viewBox="0 0 24 24"><path d="M6 18 H18 A4 4 0 0 0 18 10 A6 6 0 0 0 7 9 A4.5 4.5 0 0 0 6 18 Z" fill="#eef1f4" stroke="#8b97a3" stroke-width="1.6"/></svg>',
  chuva:'<svg viewBox="0 0 24 24"><path d="M6 14 H18 A4 4 0 0 0 18 6 A6 6 0 0 0 7 5 A4.5 4.5 0 0 0 6 14 Z" fill="#dfe6ec" stroke="#7d8b98" stroke-width="1.6"/><path d="M8 17 l-1 3 M12 17 l-1 3 M16 17 l-1 3" stroke="#5f8db1" stroke-width="2" stroke-linecap="round"/></svg>',
  nevoa:'<svg viewBox="0 0 24 24"><path d="M3 8 H17 M6 12 H21 M3 16 H15 M8 20 H20" stroke="#a9b4be" stroke-width="2.2" stroke-linecap="round"/></svg>',
  festa:'<svg viewBox="0 0 24 24"><path d="M3 4 Q12 10 21 4" stroke="#6b5440" stroke-width="1.4" fill="none"/><path d="M5 5 l2 5 l2-4 Z" fill="#e3798a"/><path d="M10 6.5 l2 5 l2-5 Z" fill="#f2c14e"/><path d="M15 6 l2 4 l2-5 Z" fill="#86afcf"/><path d="M12 14 C9 11 5 13 8 17 L12 21 L16 17 C19 13 15 11 12 14 Z" fill="#e3798a" stroke="#a8485a" stroke-width="1.2"/></svg>',
  engrenagem:`<svg viewBox="0 0 24 24"><path d="M12 2.5l1.7 2.4 2.9-.7.9 2.8 2.8.9-.7 2.9L21.5 12l-2.4 1.7.7 2.9-2.8.9-.9 2.8-2.9-.7L12 21.5l-1.7-2.4-2.9.7-.9-2.8-2.8-.9.7-2.9L2.5 12l2.4-1.7-.7-2.9 2.8-.9.9-2.8 2.9.7z" fill="#f3d9a4" ${S}/><circle cx="12" cy="12" r="3.2" fill="#fbf7ef" ${S}/></svg>`,
  olho:'<svg viewBox="0 0 24 24"><path d="M2 12 C6 5 18 5 22 12 C18 19 6 19 2 12 Z" fill="#fffaf0" stroke="#6b5440" stroke-width="1.8"/><circle cx="12" cy="12" r="3.6" fill="#86a86b" stroke="#6b5440" stroke-width="1.4"/></svg>',
  play:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#e3798a" stroke="#a8485a" stroke-width="1.6"/><path d="M10 8 L16 12 L10 16 Z" fill="#fff"/></svg>'
};
const inner=svg=>svg.replace(/<\/?svg[^>]*>/g,'');
const ic=k=>`<span class="vl-ic">${ICON[k]}</span>`;
const PROD={
  sopa:'<svg viewBox="0 0 32 32"><path d="M8 9c0-3 3-3 3-6M14 9c0-3 3-3 3-6M20 9c0-3 3-3 3-6" stroke="#c2ac88" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M4 14 H28 C28 22 23 27 16 27 C9 27 4 22 4 14Z" fill="#f2c14e" stroke="#6b5440" stroke-width="2"/><ellipse cx="16" cy="14" rx="12" ry="2.5" fill="#f4a35c"/><circle cx="12" cy="14" r="1.6" fill="#86a86b"/><circle cx="19" cy="14.5" r="1.4" fill="#e3798a"/></svg>',
  padaria:'<svg viewBox="0 0 32 32"><path d="M6 25 L22 9 C25 8 27 10 25 13 L9 28 C7 29 5 27 6 25Z" fill="#f4a35c" stroke="#6b5440" stroke-width="2"/><path d="M11 20l2 2M15 16l2 2M19 12l2 2" stroke="#d9793a" stroke-width="1.6" stroke-linecap="round"/><path d="M23 9 C22 5 25 3 27 4 M24 10 C27 8 30 10 29 12 M23 9 C21 6 18 6 18 8" fill="none" stroke="#5f824b" stroke-width="2.2" stroke-linecap="round"/></svg>',
  horta:'<svg viewBox="0 0 32 32"><rect x="13" y="16" width="6" height="11" rx="3" fill="#fbf3e3" stroke="#6b5440" stroke-width="2"/><path d="M4 17 C4 8 28 8 28 17 Z" fill="#e3606e" stroke="#6b5440" stroke-width="2"/><circle cx="11" cy="12" r="2" fill="#fff"/><circle cx="19" cy="11" r="1.6" fill="#fff"/><circle cx="23" cy="15" r="1.3" fill="#fff"/></svg>',
  lenha:'<svg viewBox="0 0 32 32"><rect x="4" y="17" width="22" height="9" rx="4.5" fill="#b98a5e" stroke="#6b5440" stroke-width="2"/><ellipse cx="26" cy="21.5" rx="3.5" ry="4.5" fill="#e8d3a8" stroke="#6b5440" stroke-width="2"/><rect x="7" y="7" width="20" height="9" rx="4.5" fill="#c99a6b" stroke="#6b5440" stroke-width="2"/><ellipse cx="27" cy="11.5" rx="3.5" ry="4.5" fill="#e8d3a8" stroke="#6b5440" stroke-width="2"/></svg>',
  pesca:'<svg viewBox="0 0 32 32"><path d="M4 16 C9 8 20 8 25 16 C20 24 9 24 4 16Z" fill="#86afcf" stroke="#4e6f8c" stroke-width="2"/><path d="M25 16 L30 11 L30 21 Z" fill="#86afcf" stroke="#4e6f8c" stroke-width="2" stroke-linejoin="round"/><circle cx="10" cy="14.5" r="1.6" fill="#4e6f8c"/></svg>',
  fogueira:'<svg viewBox="0 0 32 32"><path d="M4 28 L28 6" stroke="#b98a5e" stroke-width="2.4" stroke-linecap="round"/><rect x="17" y="6" width="8" height="8" rx="3.5" fill="#fffaf2" stroke="#6b5440" stroke-width="1.8" transform="rotate(-42 21 10)"/><rect x="10" y="13" width="8" height="8" rx="3.5" fill="#f9e3cf" stroke="#6b5440" stroke-width="1.8" transform="rotate(-42 14 17)"/></svg>',
  violao:'<svg viewBox="0 0 32 32"><path d="M12 25V8l14-3v15" fill="none" stroke="#6b5440" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="9" cy="25" rx="4" ry="3.2" fill="#a07bb7" stroke="#6b5440" stroke-width="2"/><ellipse cx="23" cy="21" rx="4" ry="3.2" fill="#a07bb7" stroke="#6b5440" stroke-width="2"/></svg>',
  cafe:'<svg viewBox="0 0 32 32"><path d="M8 10 H20 L18 28 H10 Z" fill="#f2c14e" stroke="#6b5440" stroke-width="2"/><path d="M15 10 L19 2" stroke="#e3798a" stroke-width="2.4" stroke-linecap="round"/><path d="M18 14 H26 L24.5 28 H19 Z" fill="#f2a7b8" stroke="#6b5440" stroke-width="2"/><path d="M22 14 L25 7" stroke="#86a86b" stroke-width="2.2" stroke-linecap="round"/></svg>',
  cinema:'<svg viewBox="0 0 32 32"><path d="M7 12 H25 L22 29 H10 Z" fill="#fbf3e3" stroke="#6b5440" stroke-width="2"/><path d="M10 12 L12 29 M16 12 V29 M22 12 L20 29" stroke="#e3606e" stroke-width="2.2"/><circle cx="10" cy="10" r="3.4" fill="#fff8e0" stroke="#6b5440" stroke-width="1.6"/><circle cx="16" cy="8" r="3.6" fill="#fff8e0" stroke="#6b5440" stroke-width="1.6"/><circle cx="22" cy="10" r="3.4" fill="#fff8e0" stroke="#6b5440" stroke-width="1.6"/></svg>',
  balao:'<svg viewBox="0 0 32 32"><rect x="4" y="7" width="24" height="18" rx="2" fill="#fffaf0" stroke="#6b5440" stroke-width="2"/><rect x="19" y="10" width="6" height="7" fill="#f2a7b8" stroke="#6b5440" stroke-width="1.4"/><path d="M8 13 h8 M8 17 h8 M8 21 h12" stroke="#c2ac88" stroke-width="1.6" stroke-linecap="round"/></svg>',
  soneca:'<svg viewBox="0 0 32 32"><path d="M11 8c0-2 2-2 2-4M16 8c0-2 2-2 2-4" stroke="#c2ac88" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M5 12 H23 V20 C23 25 19 27 14 27 C9 27 5 25 5 20Z" fill="#fbf3e3" stroke="#6b5440" stroke-width="2"/><path d="M23 14 C29 14 29 21 23 21" fill="none" stroke="#6b5440" stroke-width="2"/><ellipse cx="14" cy="12.5" rx="9" ry="1.8" fill="#c99a6b"/></svg>',
  observatorio:'<svg viewBox="0 0 32 32"><path d="M5 22 L22 8 L26 12 L9 26 Z" fill="#86afcf" stroke="#4e6f8c" stroke-width="2" stroke-linejoin="round"/><path d="M14 22 L11 30 M15 22 L19 30" stroke="#6b5440" stroke-width="2" stroke-linecap="round"/><path d="M26 2 l1 3 3 1 -3 1 -1 3 -1 -3 -3 -1 3 -1 Z" fill="#f2c14e"/></svg>',
  biblioteca:'<svg viewBox="0 0 32 32"><rect x="5" y="6" width="6" height="21" rx="1" fill="#e3798a" stroke="#6b5440" stroke-width="1.8"/><rect x="11" y="9" width="6" height="18" rx="1" fill="#86afcf" stroke="#6b5440" stroke-width="1.8"/><rect x="18" y="7" width="6" height="20" rx="1" fill="#f2c14e" stroke="#6b5440" stroke-width="1.8" transform="rotate(10 21 17)"/><path d="M4 28 H28" stroke="#6b5440" stroke-width="2"/></svg>',
  pomar:'<svg viewBox="0 0 32 32"><circle cx="11" cy="18" r="7" fill="#c9a2d6" stroke="#6b5440" stroke-width="2"/><circle cx="9" cy="16" r="1.3" fill="#fff" opacity=".7"/><path d="M22 12 C28 12 28 22 22 27 C16 22 16 12 22 12 Z" fill="#e3606e" stroke="#6b5440" stroke-width="2"/><path d="M19 12 l3 -3 l3 3" fill="#86a86b" stroke="#5f824b" stroke-width="1.4"/><circle cx="21" cy="17" r=".9" fill="#fff4b0"/><circle cx="23.5" cy="20" r=".9" fill="#fff4b0"/></svg>',
  sorvete:'<svg viewBox="0 0 32 32"><path d="M9 15 L16 30 L23 15 Z" fill="#e6b36a" stroke="#6b5440" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="12" r="5.5" fill="#f7a9bd" stroke="#6b5440" stroke-width="2"/><circle cx="20" cy="12" r="5.5" fill="#fff1cf" stroke="#6b5440" stroke-width="2"/><circle cx="16" cy="7" r="5" fill="#a9dcc4" stroke="#6b5440" stroke-width="2"/></svg>',
  flor:'<svg viewBox="0 0 32 32"><path d="M16 30 V16" stroke="#5f824b" stroke-width="3"/><path d="M16 24 C10 24 8 20 8 18 C13 18 16 20 16 24Z" fill="#86a86b" stroke="#5f824b" stroke-width="1.6"/><g fill="#c9a7e0" stroke="#6b5440" stroke-width="1.6"><circle cx="16" cy="5.5" r="4"/><circle cx="21.5" cy="9.5" r="4"/><circle cx="19.5" cy="15.5" r="4"/><circle cx="12.5" cy="15.5" r="4"/><circle cx="10.5" cy="9.5" r="4"/></g><circle cx="16" cy="11" r="3.2" fill="#f2c14e" stroke="#6b5440" stroke-width="1.4"/></svg>',
  carta:'<svg viewBox="0 0 32 32"><rect x="3" y="7" width="26" height="19" rx="3" fill="#fffaf0" stroke="#6b5440" stroke-width="2"/><path d="M4 9 L16 19 L28 9" fill="none" stroke="#6b5440" stroke-width="2"/><circle cx="16" cy="19" r="3.4" fill="#d9485a" stroke="#6b5440" stroke-width="1.4"/></svg>',
  arte:'<svg viewBox="0 0 32 32"><path d="M16 5 C25 5 29 11 28 17 C27 22 22 19 20 22 C18 26 17 28 13 27 C6 26 3 20 4 14 C5 9 10 5 16 5Z" fill="#e0b98a" stroke="#6b5440" stroke-width="2"/><circle cx="11" cy="12" r="2.4" fill="#e3606e"/><circle cx="18" cy="10" r="2.4" fill="#f2c14e"/><circle cx="23" cy="14" r="2.4" fill="#86afcf"/><circle cx="9.5" cy="18.5" r="2.4" fill="#86a86b"/></svg>',
  termas:'<svg viewBox="0 0 32 32"><path d="M10 14c0-4 4-4 4-9M17 14c0-4 4-4 4-9M4 20 H28 C28 26 23 29 16 29 C9 29 4 26 4 20Z" fill="#a5dbe4" stroke="#6b5440" stroke-width="2" stroke-linecap="round"/></svg>',
  casinha:'<svg viewBox="0 0 32 32"><path d="M5 15 L16 5 L27 15" fill="#c25a6c" stroke="#6b5440" stroke-width="2" stroke-linejoin="round"/><path d="M8 14 V27 H24 V14" fill="#fbf3e3" stroke="#6b5440" stroke-width="2"/><path d="M16 23 C13 20 11 18 13.5 16.5 C15 15.8 16 17 16 17 C16 17 17 15.8 18.5 16.5 C21 18 19 20 16 23 Z" fill="#e3798a"/></svg>'
};
/* cardápio dos pedidos (ícones) */
const MENU=[
  {id:'sopa',nome:'sopinha',est:'sopa',svg:PROD.sopa},
  {id:'pao',nome:'pão de cenoura',est:'padaria',svg:'<svg viewBox="0 0 32 32"><path d="M4 20 C4 11 28 11 28 20 C28 25 4 25 4 20 Z" fill="#e8b46a" stroke="#6b5440" stroke-width="2"/><path d="M10 15 l2 4 M16 14 l1 4 M22 15 l-1 4" stroke="#c98a3a" stroke-width="1.8" stroke-linecap="round"/></svg>'},
  {id:'pizza',nome:'pizza vegetariana',est:'padaria',svg:'<svg viewBox="0 0 32 32"><path d="M16 4 L28 26 C20 29 12 29 4 26 Z" fill="#f2c14e" stroke="#6b5440" stroke-width="2" stroke-linejoin="round"/><path d="M4 26 C12 29 20 29 28 26" stroke="#c99a6b" stroke-width="4" fill="none"/><circle cx="14" cy="16" r="2.4" fill="#e3606e"/><circle cx="19" cy="21" r="2.4" fill="#e3606e"/><circle cx="12" cy="22" r="1.8" fill="#86a86b"/></svg>'},
  {id:'salada',nome:'saladinha da estufa',est:'horta',svg:'<svg viewBox="0 0 32 32"><path d="M4 16 H28 C28 24 22 28 16 28 C10 28 4 24 4 16 Z" fill="#fbf3e3" stroke="#6b5440" stroke-width="2"/><circle cx="11" cy="14" r="4" fill="#86a86b" stroke="#5f824b" stroke-width="1.4"/><circle cx="18" cy="13" r="4" fill="#9cc27c" stroke="#5f824b" stroke-width="1.4"/><circle cx="22" cy="15" r="2.6" fill="#e3606e"/></svg>'},
  {id:'marsh',nome:'marshmallow tostado',est:'fogueira',svg:PROD.fogueira},
  {id:'cafezinho',nome:'cafezinho',est:'cafe',svg:'<svg viewBox="0 0 32 32"><path d="M10 8c0-2 2-2 2-4M15 8c0-2 2-2 2-4" stroke="#c2ac88" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M6 11 H22 V19 C22 25 18 27 14 27 C10 27 6 25 6 19Z" fill="#fbf3e3" stroke="#6b5440" stroke-width="2"/><ellipse cx="14" cy="11.5" rx="8" ry="1.8" fill="#7a4e2e"/><path d="M22 13 C28 13 28 20 22 20" fill="none" stroke="#6b5440" stroke-width="2"/></svg>'},
  {id:'maracuja',nome:'suco de maracujá',est:'cafe',svg:'<svg viewBox="0 0 32 32"><path d="M9 9 H23 L21 28 H11 Z" fill="#f2c14e" stroke="#6b5440" stroke-width="2"/><circle cx="14" cy="18" r="1" fill="#3a2a20"/><circle cx="17.5" cy="21" r="1" fill="#3a2a20"/><circle cx="15" cy="24" r="1" fill="#3a2a20"/><path d="M17 9 L21 2" stroke="#86a86b" stroke-width="2.4" stroke-linecap="round"/></svg>'},
  {id:'morango',nome:'suco de morango',est:'cafe',svg:'<svg viewBox="0 0 32 32"><path d="M9 9 H23 L21 28 H11 Z" fill="#f2a7b8" stroke="#6b5440" stroke-width="2"/><path d="M17 9 L21 2" stroke="#e3798a" stroke-width="2.4" stroke-linecap="round"/><path d="M20 6 C24 6 24 12 20 14 C16 12 16 6 20 6 Z" fill="#e3606e" stroke="#6b5440" stroke-width="1.4"/></svg>'},
  {id:'cheesecake',nome:'cheesecake de cereja',est:'cafe',svg:'<svg viewBox="0 0 32 32"><path d="M4 20 L26 12 L28 22 L6 28 Z" fill="#fff4dc" stroke="#6b5440" stroke-width="2" stroke-linejoin="round"/><path d="M4 20 L26 12 L27 15 L5 23 Z" fill="#e3606e" stroke="#6b5440" stroke-width="1.6"/><circle cx="16" cy="12" r="3" fill="#c2185b" stroke="#6b5440" stroke-width="1.2"/><path d="M16 9 q2 -4 5 -4" stroke="#5f824b" stroke-width="1.6" fill="none"/></svg>'},
  {id:'pipoca',nome:'pipoca',est:'cinema',svg:PROD.cinema},
  {id:'sorvete',nome:'sorvete de duas bolas',est:'sorvete',svg:PROD.sorvete},
  {id:'flor',nome:'um buquezinho',est:'flor',svg:PROD.flor}
];
const menuDef=id=>MENU.find(m=>m.id===id);

/* ------------------------------------------------------------------
   DADOS
------------------------------------------------------------------ */
const K=0.6, CX=500, CY=520;
const dEl=(x,y)=>Math.hypot(x-CX,(y-CY)/K);
/* trabalho: onde o gatinho fica (dx,dy em relação à construção) e o que ele faz */
const ESTACOES=[
  {id:'sopa',    nome:'cozinha da vovó',    ciclo:3, val:1, abrir:0, up:8,     x:405,y:568, work:{dx:-50,dy:26,acao:'mexer'},  fumaca:[[14,-92],[-52,-14]],
   gato:{nome:'Nuvem',cor:'#fffaf3',det:'#ecd6c2'}, pers:'gulosa e carinhosa',
   falas:['essa sopa tá quase... *prova* ...só mais uma provadinha','se o dia tá difícil, toma uma sopinha','não fui eu que comi o pão. juro.','o segredo é mexer com amor (e muito queijo)']},
  {id:'padaria', nome:'barraquinha da feira',ciclo:5, val:2, abrir:100, up:50,     x:610,y:582, work:{dx:-4,dy:38,acao:'cortar'},   fumaca:[],
   gato:{nome:'Paçoca',cor:'#f1d6ae',det:'#c9a072',listras:1}, pers:'perfeccionista',
   falas:['cenoura cortada torta é crime','47 rodelinhas. todas iguais. perfeito.','não encosta na minha faca!','organizei as caixas por cor. de nada.']},
  {id:'horta',   nome:'estufa',             ciclo:7, val:3, abrir:220, up:110,    x:372,y:472, work:{dx:62,dy:20,acao:'regar'},    fumaca:[],
   gato:{nome:'Azulzinho',cor:'#bccbdc',det:'#8ea3bd',listras:1,chapeu:1}, pers:'tímido e sonhador',
   falas:['oi... as plantas gostam quando a gente conversa com elas','esse cogumelo se chama Gérson','*ficou vermelhinho*','um dia quero plantar um jardim que dê pra ver do céu']},
  {id:'lenha',   nome:'serraria',           ciclo:9, val:5, abrir:480, up:240,   x:650,y:466, work:{dx:-58,dy:20,acao:'machado'},  fumaca:[[22,-96]],
   gato:{nome:'Toco',cor:'#f3dcb8',det:'#d3a878',xadrez:1}, pers:'forte e brincalhão',
   falas:['olha esse muque!','madeiraaaa!','lenha cortada, coração quentinho','aposto que levanto esse tronco com uma pata só']},
  {id:'pesca',   nome:'cabana do lago',     ciclo:12, val:8, abrir:1100, up:530,  x:318,y:612, work:{dx:-52,dy:16,acao:'pescar'},  fumaca:[[16,-104]],
   gato:{nome:'Laranjinha',cor:'#f4a35c',det:'#d9793a',listras:1,chapeuVerde:1}, pers:'paciente contador de histórias',
   falas:['uma vez pesquei um peixe deste tamanho... ou era uma bota','pescar é 10% isca e 90% esperar','shhh, os peixes estão ouvindo','o lago brilhou verde ontem à noite. estranho, né?']},
  {id:'fogueira',nome:'acampamento',        ciclo:15, val:12, abrir:2300, up:1200, x:500,y:524, work:{dx:-30,dy:20,acao:'tostar'},  fumaca:[],
   gato:{nome:'Carvão',cor:'#57514f',det:'#3a3535'}, pers:'misterioso e noturno',
   falas:['à noite a floresta conta segredos...','vocês viram aquela luz verde no céu?','marshmallow bom é dourado, nem cru nem queimado','tem gente aqui que não é bem o que parece']},
  {id:'violao',  nome:'coreto da música',   ciclo:18, val:17, abrir:5200, up:2600, x:528,y:656, work:{dx:2,dy:4,acao:'tocar'},     fumaca:[],
   gato:{nome:'Melodia',cor:'#cfcfcf',det:'#9a9a9a',listras:1}, pers:'artista dramática',
   falas:['essa se chama "saudade de um lugar que eu nunca fui"','lá-lá-láá~','um dia vou tocar num palco de verdade','aplausos são opcionais. mas bem-vindos.'], extra:'a música anima todo mundo: +3% em tudo por nível'},
  {id:'soneca',  nome:'casa-cogumelo',      ciclo:22, val:24, abrir:11000, up:5700,  x:702,y:610, work:{dx:-58,dy:26,acao:'dormir'},   fumaca:[[-6,-92]],
   gato:{nome:'Soninho',cor:'#f2dcc0',det:'#d8b48c',listras:1}, pers:'preguiçoso e filósofo',
   falas:['zzz... cinco minutinhos...','descansar também é trabalhar','sonhei que eu era uma nuvem. ou a nuvem sonhou comigo?','por que correr se a rede tá logo ali?'], extra:'gatinhos descansados: +30 min de ganho com o jogo fechado por nível'},
  {id:'cafe',    nome:'cafeteria da chuva', ciclo:26, val:34, abrir:25000, up:12000, x:272,y:452, work:{dx:54,dy:24,acao:'servir'},  fumaca:[[24,-100]], hist:'chuva',
   gato:{nome:'Cereja',cor:'#f7dfe3',det:'#e8a9b6',avental:'#c25a6c'}, pers:'doceira apaixonada por cheesecake',
   falas:['cheesecake de cereja saindo!','aqui tudo é vegetariano, viu?','um de maracujá e um de morango, como sempre?','dizem que a chuva daqui revela segredos...']},
  {id:'cinema',  nome:'cine cultura',       ciclo:30, val:48, abrir:55000, up:27000, x:744,y:452, work:{dx:-62,dy:20,acao:'projetar'}, fumaca:[], hist:'chuva',
   gato:{nome:'Lumi',cor:'#ddd5ec',det:'#a99cc9',listras:1,oculos:1}, pers:'projecionista cinéfila',
   falas:['hoje tem sessão de Amores Expressos','silêncio, o filme vai começar','já fechei o cinema pra uma ocasião especial, sabia?','pipoca vegetariana, claro']},
  {id:'balao',   nome:'balão dos viajantes',ciclo:40, val:80, abrir:120000, up:60000,   x:420,y:714, work:{dx:58,dy:16,acao:'mapa'},    fumaca:[], hist:'pedido',
   gato:{nome:'Bússola',cor:'#e8c9a4',det:'#8a6a4e',chapeuVerde:1}, pers:'navegador sonhador',
   falas:['próxima parada: China!','já pensou o Japão na primavera?','no Peru tem montanhas que tocam as nuvens','na Itália tem pizza vegetariana de verdade']},
  {id:'observatorio',nome:'observatório das estrelas',ciclo:45, val:115, abrir:270000, up:130000,   x:290,y:370, work:{dx:56,dy:20,acao:'olhar'}, fumaca:[], hist:'mundo',
   gato:{nome:'Cometa',cor:'#4a4f6e',det:'#33374f',listras:1}, pers:'astrônoma que nunca dorme',
   falas:['achei uma estrela nova! vou chamar de Natalix','aquela luz verde de novo... vem de Veluma?','as estrelas piscam em código, sabia?','shh, a Ursa Menor tá dormindo'], extra:'à noite as estrelas rendem o dobro aqui'},
  {id:'biblioteca',nome:'biblioteca do bosque',ciclo:50, val:170, abrir:580000, up:290000, x:710,y:370, work:{dx:-54,dy:28,acao:'ler'}, fumaca:[[22,-106]], hist:'baile',
   gato:{nome:'Traça',cor:'#d9c8a9',det:'#a8916b',listras:1,oculos:1}, pers:'leitor que sabe de tudo',
   falas:['tem um livro aqui sobre gatos que caíram do céu...','silêncio é o barulho preferido dos livros','já li esse 14 vezes. o final ainda me pega','a Rainha guarda um diário trancado na última estante']},
  {id:'pomar',   nome:'pomar de maracujá e morango',ciclo:55, val:250, abrir:1300000, up:640000, x:160,y:540, work:{dx:50,dy:26,acao:'colher'}, fumaca:[], hist:'rainha',
   gato:{nome:'Moranguinho',cor:'#f6c9b8',det:'#e0957e'}, pers:'jardineira animada',
   falas:['um maracujá pra ele, um morango pra ela!','plantei de propósito um do lado do outro','esse aqui tá docinho, prova!','o segredo é cantar pros morangos'], extra:'deixa os sucos da cafeteria 25% mais valiosos'},
  {id:'casinha', nome:'casa da árvore dos dois',ciclo:60, val:360, abrir:2800000, up:1400000, x:840,y:540, work:{dx:-52,dy:24,acao:'varrer'}, fumaca:[[10,-122]], hist:'medo',
   gato:{nome:'Dengo',cor:'#fbe9d0',det:'#e8bf8f',listras:1}, pers:'filhotinho adotado pelos dois',
   falas:['papai Gabrix! mamãe Natalix!','eu varri tudo sozinho, olha!','por que vocês têm antenas e eu não?','posso dormir no meio de vocês hoje?']},
  {id:'sorvete', nome:'sorveteria da Casquinha',ciclo:62, val:540, abrir:12000000, up:5500000, x:606,y:752, work:{dx:-56,dy:22,acao:'sorvete'}, fumaca:[], hist:'convite',
   gato:{nome:'Casquinha',cor:'#fdf0e4',det:'#e7b7c4',listras:1}, pers:'animada e geladinha',
   falas:['uma bola? duas? dezessete?','o segredo é não respirar perto do sorvete','misturei maracujá com morango. chamei de "vocês dois"','derreteu? toma outro, corre!'], extra:'em dia de sol rende +50%'},
  {id:'flor',    nome:'floricultura da Violeta',ciclo:64, val:800, abrir:40000000, up:17000000, x:214,y:690, work:{dx:56,dy:22,acao:'buque'}, fumaca:[], hist:'calor',
   gato:{nome:'Violeta',cor:'#cdb79c',det:'#8f7355',listras:1}, pers:'paciente e cheirosa',
   falas:['planta e espera. e não cava!','essa aqui abre só quando alguém ri perto','flor também gosta de silêncio junto','separei um buquê. você sabe pra quem.'], extra:'cada nível dá +1% em toda a vila'},
  {id:'carta',   nome:'correio do bosque',  ciclo:66, val:1200, abrir:130000000, up:50000000, x:800,y:668, work:{dx:-58,dy:20,acao:'carta'}, fumaca:[], hist:'semente',
   gato:{nome:'Selo',cor:'#a9a4a0',det:'#6f6a68',listras:1}, pers:'pontual e curioso',
   falas:['tem carta pra você! ...não, é minha','eu não leio as cartas. eu só cheiro','vagalume-correio não trabalha com chuva','a mais bonita não tinha selo nenhum'], extra:'toque aqui pra deixar um recado de verdade no site'},
  {id:'arte',    nome:'ateliê da Aquarela', ciclo:68, val:1800, abrir:400000000, up:150000000, x:880,y:440, work:{dx:-56,dy:22,acao:'pintar'}, fumaca:[], hist:'cartas',
   gato:{nome:'Aquarela',cor:'#fffaf3',det:'#e6a15c',listras:1}, pers:'distraída e genial',
   falas:['ficou torto. ficou perfeito.','não é mancha, é o Dengo correndo','fica parado! ...não, assim tava melhor','hoje só tenho verde. adivinha quem eu vou pintar'], extra:'a galeria mostra as fotos do álbum de vocês'},
  {id:'termas',  nome:'termas do Vapor',    ciclo:70, val:2700, abrir:1200000000, up:420000000, x:120,y:436, work:{dx:22,dy:34,acao:'banho'}, fumaca:[], hist:'retrato',
   gato:{nome:'Vapor',cor:'#e9b98d',det:'#b9804f',listras:1}, pers:'calmo, calmo, calmo',
   falas:['dez minutos sem ser útil. consegue?','a água tá no ponto','pressa não entra aqui. fica no cabide','*suspira em gatês*'], extra:'cada nível: +15 min de ganho com o jogo fechado'}
];
/* a arte nova é maior: tudo fica um pouco mais longe do centro */
const ESP=1.2, longe=o=>{ o.x=CX+(o.x-CX)*ESP; o.y=CY+(o.y-CY)*ESP; return o; };
ESTACOES.forEach(e=>{ longe(e); e.d=dEl(e.x,e.y); });
const MARCOS_NIVEL=[10,25,50,75,100,150,200,300];
const FASES=['simples','caprichada','dos sonhos'];
const faseDe=l=>l>=25?2:l>=10?1:0;
const CASTELO_POS={x:500,y:272};
const CASTELO=[
  {nome:'ponte do bosque', art:'a', req:3, custo:500,    desc:'liga a vila ao castelo e espanta um pouco da névoa'},
  {nome:'portão real', art:'o', req:5, custo:2500,   desc:'reconstrói as muralhas e o grande portão'},
  {nome:'jardim da rainha', art:'o', req:7, custo:12000,  desc:'flores, cercas vivas, fonte e um banquinho pra rainha'},
  {nome:'torres de vigia', art:'as', req:9, custo:60000,  desc:'duas torres com telhadinhos cor de rosa'},
  {nome:'salão do trono', art:'o', req:11, custo:300000, desc:'acende o castelo inteiro (e a última carta)'}
];
/* cartas da Rainha Mimosa: uma por parte do castelo restaurada (índice = parte-1) */
const CARTAS=[
  {t:'a ponte do bosque', premio:4, txt:`querido viajante,

a ponte voltou! pela primeira vez em muitas luas desci do castelo e pisei na grama.

vi um gatinho novo na clareira, de gorro. e outra, do outro lado do bosque, de boina. curioso... no meu tempo eu também usava chapéu pra esconder umas coisinhas.

um reino não é feito de pedras. é feito de quem cuida.

— Mimosa`},
  {t:'o portão real', premio:5, txt:`o portão está de pé, e eu deixei ele aberto de propósito.

portão fechado protege, mas portão aberto convida. esta floresta agora é de quem chega com carinho, venha de onde vier. até de muito, muito longe.

coisas bonitas são assim: devagar, mas de verdade.

— Mimosa`},
  {t:'o jardim da rainha', premio:6, txt:`plantaram o meu jardim!

amor é parecido com jardim. precisa de sol, de água, de paciência... e de alguém que lembre de regar quando o outro esquece.

hoje sentei no banquinho e uma flor brilhou verde no escuro. faz tempo que eu não via isso. desde que eu cheguei aqui.

— Mimosa`},
  {t:'as torres de vigia', premio:8, txt:`do alto das torres dá pra ver a floresta inteira.

e vi uma coisa que eu já tinha visto uma vez, há muitos e muitos invernos: duas luzes verdes caindo do céu, em lugares diferentes do bosque.

não contei pra ninguém. rainha também guarda segredo.

— Mimosa`},
  {t:'o salão do trono', premio:12, txt:`o castelo inteiro brilha de novo. o reino dos aconchegos acordou, e foram vocês que acordaram.

dentro do salão tem uma estante trancada. a chave está comigo, e um dia vai ser de vocês. quando a biblioteca do bosque abrir, eu conto a minha história inteira.

até lá: cuidem um do outro. é a única magia que eu conheço que nunca falha.

— Mimosa`}
];
const CARTA_FINAL_PADRAO='você é a minha pessoa favorita no mundo inteiro.\n\nobrigado por cada dia, cada risada e cada vez que você escolheu ficar.\n\nte amo hoje, amanhã e sempre.';
const PERKS=[
  {id:'receita',    ic:'sopa',  nome:'receita secreta',    desc:l=>`+4% moedas em tudo por nível (agora +${l*4}%)`, custo:l=>5*(l+1), max:60},
  {id:'despertador',ic:'soneca',nome:'despertador fofinho',desc:l=>`construções 5% mais rápidas por nível (agora ${l*5}%)`, custo:l=>8*(l+1), max:10},
  {id:'sorte',      ic:'horta', nome:'trevo da sorte',     desc:l=>`2% de chance de produção em dobro por nível (agora ${l*2}%)`, custo:l=>6*(l+1), max:15},
  {id:'encomenda',  ic:'gift',  nome:'clientes generosos', desc:l=>`visitantes deixam +50% por nível (agora +${l*50}%)`, custo:l=>4*(l+1), max:40}
];
const DECORS=[
  {id:'lampiao',  nome:'lampião',            x:455,y:500},
  {id:'banco',    nome:'banquinho',          x:552,y:498},
  {id:'flores',   nome:'canteiro de flores', x:455,y:606},
  {id:'correio',  nome:'caixinha de correio',x:578,y:528},
  {id:'poco',     nome:'poço dos desejos',   x:442,y:440},
  {id:'varal',    nome:'varal de bandeirinhas',x:562,y:444},
  {id:'cerejeira',nome:'cerejeira',          x:282,y:522},
  {id:'balanco',  nome:'balanço',            x:738,y:532},
  {id:'cogumelos',nome:'cogumelos gigantes', x:402,y:654},
  {id:'fonte',    nome:'fontezinha',         x:716,y:688},
  {id:'cerca',    nome:'cerca florida',      x:250,y:604},
  {id:'placa',    nome:'placa da vila',      x:500,y:722},
  {id:'piquenique',nome:'toalha de piquenique',x:500,y:766},
  {id:'arco',     nome:'arco de flores',     x:322,y:748},
  {id:'estatua',  nome:'estátua dos dois',   x:150,y:634},
  {id:'carrossel',nome:'carrossel',          x:716,y:760},
  {id:'lagoa',    nome:'lagoa dos patinhos', x:898,y:640},
  {id:'moinho',   nome:'moinho de vento',    x:70,y:566}
];
DECORS.forEach(d=>{ longe(d); d.d=dEl(d.x,d.y); });
/* lugar de cada coisa: o de fábrica, ou onde a pessoa colocou no modo organizar (vila.pos) */
const EXTRAS={lar:{x:650,y:694},garra:{x:698,y:540},mural:{x:560,y:606},natal:{x:584,y:478}};
const BASE_POS={}; ESTACOES.forEach(e=>{ BASE_POS[e.id]=[e.x,e.y]; }); DECORS.forEach(d=>{ BASE_POS['d:'+d.id]=[d.x,d.y]; }); Object.keys(EXTRAS).forEach(k=>{ BASE_POS[k]=[EXTRAS[k].x,EXTRAS[k].y]; });
const donoPos=k=>k.startsWith('d:')?DECORS.find(d=>'d:'+d.id===k):EXTRAS[k]||ESTACOES.find(e=>e.id===k);
function aplicarPos(){ for(const k in BASE_POS){ const p=(vila.pos&&vila.pos[k])||BASE_POS[k], o=donoPos(k); o.x=p[0]; o.y=p[1]; } }
const NOMES_GATOS=['Bolinha','Mel','Pipoca','Fubá','Nina','Tico','Amora','Pudim','Chico','Luna','Algodão','Canela','Jujuba','Biscoito','Mingau','Pitoco','Café','Bombom','Tapioca','Brigadeiro','Pamonha','Pequi','Cocada','Paçoquinha','Quindim','Cuscuz','Cajuzinho','Farofa','Pinga','Jabuticaba','Beiju','Mandioca','Goiabada','Rapadura','Sagu','Baunilha','Panqueca','Sushi','Nhoque','Pretzel','Taco','Waffle'];
const CORES_GATOS=[['#f4a35c','#d9793a',1],['#fffaf3','#e2cdb9',0],['#57514f','#3a3535',0],['#cfcfcf','#9a9a9a',1],['#f1d6ae','#c9a072',1],['#bccbdc','#8ea3bd',1],['#e8c9a4','#8a6a4e',0],['#f6e7d6','#e3a568',1]];
const VR=window.VilaRoupas, RACA=VR.RACA;
const JEITOS=[
  {p:'curioso',falas:['o que tem atrás daquela árvore?','posso ver? posso? posso?']},
  {p:'comilão',falas:['alguém falou em sopa?','meu estômago fez um barulho estranho']},
  {p:'brincalhão',falas:['pega-pega! tá com você!','olha eu rolando!']},
  {p:'tímido',falas:['...oi','*se esconde atrás do rabo*']},
  {p:'dramático',falas:['ninguém me entende!!','esse é o pior melhor dia da minha vida']},
  {p:'aventureiro',falas:['um dia vou ver o mar','ouvi dizer que existe uma feira de viajantes...']},
  {p:'romântico',falas:['viu como o Gabrix olha pra Natalix?','escrevi um poema pra lua. ela não respondeu']},
  {p:'fofoqueiro',falas:['dizem que a Rainha tem antenas embaixo da coroa...','eu vi! eu vi os dois de mãozinha dada!']},
  {p:'cinéfilo',falas:['meu filme favorito? todos da Lumi','pipoca é 50% do filme']},
  {p:'dorminhoco',falas:['zzz... hã? já é de manhã?','acordei só pra comer']},
  {p:'atrasado',falas:['tô atrasado! tô atrasado!','cinco minutinhos e eu chego!']},
  {p:'cozinheiro',falas:['hoje tem sopa de abóbora sem nada de carne','a Nuvem me ensinou o segredo: queijo']}
];
const VILA_MARCOS=[
  {n:10,txt:'a clareira começou a crescer!'},{n:30,txt:'já virou um bairro fofo de gatinhos!'},
  {n:70,txt:'uma vila charmosa e cheia de vida!'},{n:150,txt:'a maior vila de gatinhos apaixonados!'},
  {n:300,txt:'lenda: a vila mais amada do bosque'},{n:600,txt:'infinito: amor que não cabe no mapa'}
];
const MISSOES_POOL=[
  {tipo:'taps',txt:n=>`fazer ${n} carinhos nos gatinhos`,meta:()=>[20,35,50][Math.floor(rng()*3)]},
  {tipo:'ups',txt:n=>`melhorar construções ${n} vezes`,meta:()=>[5,10,15][Math.floor(rng()*3)]},
  {tipo:'encomendas',txt:n=>`receber ${n} visitantes`,meta:()=>[2,3,4][Math.floor(rng()*3)]},
  {tipo:'ganhos',txt:n=>`juntar ${fmt(n)} moedas jogando`,meta:()=>Math.max(200,Math.round(vilaRate()*[300,600,900][Math.floor(rng()*3)]))},
  {tipo:'producoes',txt:n=>`produzir ${n} itens`,meta:()=>[60,120,200][Math.floor(rng()*3)]},
  {tipo:'pedidos',txt:n=>`atender ${n} pedidos do cardápio`,meta:()=>[3,5,7][Math.floor(rng()*3)]},
  {tipo:'mini',txt:n=>`jogar ${n} ${n>1?'joguinhos':'joguinho'}`,meta:()=>1+Math.floor(rng()*3),so:()=>Object.keys(MINIS).some(miniLiberado),fi:1,ir:'jogos'},
  {tipo:'estrelas',txt:n=>`ganhar ${n} estrelas nos joguinhos`,meta:()=>[3,4,6][Math.floor(rng()*3)],so:()=>Object.keys(MINIS).some(miniLiberado),fi:1,ir:'jogos'},
  {tipo:'garra',txt:n=>`usar a máquina de brindes ${n} vezes`,meta:()=>[2,3][Math.floor(rng()*2)],ir:'garra'},
  {tipo:'eventos',txt:n=>`completar ${n} eventos da vila`,meta:()=>[2,3,4][Math.floor(rng()*3)],fi:1},
  {tipo:'vestir',txt:n=>`trocar a roupa de ${n} gatinhos`,meta:()=>[1,2,3][Math.floor(rng()*3)],ir:'gatos'},
  {tipo:'casa',txt:n=>`arrumar ${n} móveis na casa`,meta:()=>[2,3,5][Math.floor(rng()*3)],ir:'casa'},
  {tipo:'conversas',txt:n=>`escutar ${n} conversas dos gatinhos`,meta:()=>[2,3,4][Math.floor(rng()*3)]}
];
const CLIENT_ID=Math.random().toString(36).slice(2,10);
let _seed=1; function rng(){ _seed=(_seed*16807)%2147483647; return (_seed-1)/2147483646; }
function seeded(s){ let x=s%2147483647||1; return ()=>{ x=(x*16807)%2147483647; return (x-1)/2147483646; }; }

/* ------------------------------------------------------------------
   ESTADO + ECONOMIA
------------------------------------------------------------------ */
function novaVila(ts){ return {v:6,mini:{},moedas:0,coracoes:0,lastTs:ts===undefined?Date.now():ts,est:{sopa:{lvl:1}},decor:0,perks:{},missoes:null,
  stats:{taps:0,ups:0,encomendas:0,ganhos:0,producoes:0,pedidos:0,erros:0,presentes:0,recebidos:0,visitas:0,cenas:0,chuva:0,noite:0,festa:0,mini:0,castelo:0},castelo:0,ala:0,natal:{dias:[],lido:false},cartas:[],adotados:[],cap:[],postais:[],conq:[],tut:0,itens:{},looks:{},pos:{},fichas:3,garra:{dia:'',n:0,seg:0},casa:null}; }
let vila=novaVila(0);
/* especial de Natal: 1º de dezembro a 6 de janeiro (dá pra desligar a neve nas configurações) */
const epocaNatal=()=>{ const d=new Date(), m=d.getMonth()+1; return m===12||(m===1&&d.getDate()<=6); };
let NATAL=epocaNatal()&&LS.get('vilaNeve',true);
const NATAL_POS=EXTRAS.natal;
let CLIMA={tipo:'sol',nome:'sol'}, FESTA=null, ESTACAO='primavera';
let visitando=false, minhaVila=null;
let csDirty=false, csAberto=false, csBoas=false, buyMode=1;
const prog={};
let R=0, Ralvo=0;
let obras={};

function fmt(n){ n=Math.floor(n); const u=[[1e15,'Q'],[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'k']]; for(const [v,s] of u){ if(n>=v) return (n/v).toFixed(n/v<10?2:1).replace('.',',')+s; } return String(n); }
const estDef=id=>ESTACOES.find(e=>e.id===id);
const estLvl=id=>(vila.est[id]&&vila.est[id].lvl)||0;
const estAberta=id=>estLvl(id)>0;
const nAbertas=()=>ESTACOES.filter(e=>estAberta(e.id)).length;
const perkLvl=id=>(vila.perks&&vila.perks[id])||0;
function marcoMult(l){ const n=MARCOS_NIVEL.filter(x=>l>=x).length; return n<=3?1+.5*n:2.5*Math.pow(1.6,n-3); }
/* teto de nível: cada parte do castelo restaurada libera +5 níveis em todas as construções */
const nivelMax=()=>10+5*vila.castelo+10*(vila.ala||0);
/* depois do castelo pronto dá pra construir alas novas, sem limite: +10 níveis em tudo e +5% de produção cada */
const custoAla=()=>Math.round(1500000*Math.pow(2.8,vila.ala||0));
const proxMarco=l=>MARCOS_NIVEL.find(x=>l<x);
function multGlobal(){ return (1+0.03*vila.decor)*(1+0.04*perkLvl('receita'))*(1+0.03*estLvl('violao'))*(1+0.05*(vila.ala||0))*(1+0.01*estLvl('flor'))*(1+0.05*vila.adotados.length)*(1+0.05*vila.castelo)*(1+0.03*vila.adotados.filter(a=>a.pr).length)*(1+(window.VilaCasa?VilaCasa.bonus(vila.casa):0)); }
/* bônus do momento: clima, noite, festa e o pomar (mostrados na folha da estação) */
function bonusEst(id){ return bonusBase(id)*(id==='sorvete'&&CLIMA.tipo==='sol'?1.5:1); }
function bonusBase(id){
  let b=1;
  if(CLIMA.tipo==='chuva'&&(id==='cafe'||id==='pesca')) b*=1.5;
  if(id==='cafe'&&estAberta('pomar')) b*=1.25;
  if(id==='observatorio'&&NOITE>.5) b*=2;
  if(FESTA) b*=2;
  if(typeof evRush==='function'&&evRush(id)) b*=3;
  return b;
}
function estValor(id){ const l=estLvl(id); return l?estDef(id).val*l*marcoMult(l)*multGlobal()*bonusEst(id):0; }
function estCiclo(id){ return estDef(id).ciclo/(1+0.05*perkLvl('despertador')); }
function estRate(id){ return estAberta(id)?estValor(id)/estCiclo(id)*(1+0.02*perkLvl('sorte')):0; }
function vilaRate(){ return ESTACOES.reduce((s,e)=>s+estRate(e.id),0); }
const capHoras=()=>Math.min(24,8+.5*Math.min(16,estLvl('soneca'))+.25*estLvl('termas'));
const OFFLINE=.5; // longe da vila os gatinhos trabalham mais devagar
function vilaNivel(){ return ESTACOES.reduce((s,e)=>s+estLvl(e.id),0)+vila.decor+vila.adotados.length+vila.castelo*5+(vila.ala||0)*10; }
const custoUp=(id,l)=>Math.round(estDef(id).up*Math.pow(1.15,l-1));
function custoUpN(id,n){
  const l=estLvl(id); let tot=0,k=0; const lim=Math.min(n==='max'?500:n,Math.max(0,nivelMax()-l));
  if(lim<=0) return {n:0,custo:Infinity,teto:true};
  while(k<lim){ const c=custoUp(id,l+k); if(n==='max'&&tot+c>vila.moedas) break; tot+=c; k++; }
  if(n==='max'&&k===0) return {n:1,custo:custoUp(id,l)};
  return {n:k,custo:tot,parcial:k<(n==='max'?k:n)};
}
const custoDecor=()=>Math.round(80*Math.pow(2.05,vila.decor));
const custoAdocao=()=>{ const n=vila.adotados.length; return Math.round(150*Math.pow(2.1,Math.min(14,n))*Math.pow(1.6,Math.max(0,n-14))); };
function raioAlvo(){ let r=150; ESTACOES.forEach(e=>{ if(estAberta(e.id)||obras[e.id]) r=Math.max(r,e.d+72); }); return r; }
const liberada=e=>!e.hist||vila.cap.includes(HIST.findIndex(h=>h.id===e.hist));
const proximaEstacao=()=>ESTACOES.find(e=>!estAberta(e.id)&&liberada(e));

function salvarLocal(){ if(perfil&&!visitando) LS.set(chaveLocal(),vila); }
function limparLook(l){ const o={}; if(!l||typeof l!=='object') return o; if(l.ch&&(VR.CH[l.ch]||l.ch==='gorro_g'||l.ch==='boina_n')) o.ch=l.ch; if(VR.RO[l.ro]) o.ro=l.ro; if(VR.RP[l.rp]) o.rp=l.rp; o.co=Math.max(0,Math.min(VR.CORES.length-1,Number(l.co)||0)); return o; }
function normalizar(d){
  const v=novaVila();
  v.moedas=Math.max(0,Number(d.moedas)||0); v.coracoes=Math.max(0,Number(d.coracoes)||0);
  v.lastTs=Number(d.lastTs)||Date.now(); v.decor=Math.max(0,Math.min(DECORS.length,Number(d.decor)||0));
  v.est={}; ESTACOES.forEach(e=>{ const l=d.est&&d.est[e.id]?Number(d.est[e.id].lvl)||0:0; if(l>0) v.est[e.id]={lvl:l}; });
  if(!v.est.sopa) v.est.sopa={lvl:1};
  v.perks={}; PERKS.forEach(p=>{ const l=d.perks?Number(d.perks[p.id])||0:0; if(l>0) v.perks[p.id]=l; });
  v.missoes=d.missoes||null; v.stats=Object.assign(v.stats,d.stats||{});
  v.castelo=Math.max(0,Math.min(CASTELO.length,Number(d.castelo)||0));
  v.cartas=Array.isArray(d.cartas)?d.cartas.filter(n=>Number.isInteger(n)):[];
  v.cap=capDeVersao(d.cap,d.v).filter(n=>n>=0&&n<HIST.length);
  v.postais=Array.isArray(d.postais)?d.postais.filter(x=>POSTAIS.some(p=>p.id===x)):[];
  v.adotados=Array.isArray(d.adotados)?d.adotados.slice(0,60).filter(a=>a&&typeof a==='object').map(a=>{ const nome=String(a.nome||'Gatinho').slice(0,20), o={nome,c:Math.max(0,Math.min(RACA.length-1,Number(a.c)||0)),j:Math.max(0,Math.min(JEITOS.length-1,Number(a.j)||0)),s:a.s==='f'||a.s==='m'?a.s:/a$/i.test(nome)?'f':'m'}; if(a.v) o.v=limparLook(a.v); if(VR.PROF[a.pr]) o.pr=a.pr; return o; }):[];
  v.itens={}; if(d.itens&&typeof d.itens==='object') for(const k in d.itens) if(d.itens[k]) v.itens[String(k).slice(0,40)]=Math.max(1,Number(d.itens[k])||1);
  v.looks={}; if(d.looks&&typeof d.looks==='object') for(const k in d.looks) if(k==='eu'||ESTACOES.some(e=>e.id===k)) v.looks[k]=limparLook(d.looks[k]);
  v.pos={}; if(d.pos&&typeof d.pos==='object') for(const k in d.pos){ const q=d.pos[k]; if(BASE_POS[k]&&Array.isArray(q)&&isFinite(q[0])&&isFinite(q[1])) v.pos[k]=[Number(q[0]),Number(q[1])]; else if(BASE_POS[k]&&q&&isFinite(q.x)) v.pos[k]=[Number(q.x),Number(q.y)]; }
  v.fichas=d.fichas==null?3:Math.max(0,Math.min(999,Number(d.fichas)||0));
  v.garra=d.garra&&typeof d.garra==='object'?{dia:String(d.garra.dia||''),n:Math.max(0,Number(d.garra.n)||0),seg:Math.max(0,Number(d.garra.seg)||0)}:{dia:'',n:0,seg:0};
  v.casa=d.casa&&typeof d.casa==='object'&&Array.isArray(d.casa.comodos)?JSON.parse(JSON.stringify(d.casa)):null;
  v.conq=Array.isArray(d.conq)?d.conq.filter(x=>typeof x==='string').slice(0,200):[];
  v.tut=Math.max(0,Number(d.tut)||0);
  v.cartas=(Number(d.v)||0)<5?[]:v.cartas.filter(n=>n>=0&&n<CARTAS.length);  // cartas da Rainha foram reescritas na v5
  Object.keys(v.stats).forEach(k=>{ v.stats[k]=Math.max(0,Number(v.stats[k])||0); });
  v.mini={}; if(d.mini&&typeof d.mini==='object') for(const k of Object.keys(MINIS)) if(d.mini[k]) v.mini[k]={dia:String(d.mini[k].dia||''),n:Math.max(0,Number(d.mini[k].n)||0),rec:Math.max(0,Number(d.mini[k].rec)||0)};
  v.ala=Math.max(0,Math.min(200,Number(d.ala)||0));
  v.natal=d.natal&&typeof d.natal==='object'?{dias:Array.isArray(d.natal.dias)?d.natal.dias.slice(-60).map(String):[],lido:!!d.natal.lido}:{dias:[],lido:false};
  v.castAtiv=d.castAtiv&&typeof d.castAtiv==='object'?{...d.castAtiv}:{};
  if((Number(d.v)||0)<6){
    // economia nova (números menores): mantém a história e as construções, ajusta níveis ao teto e zera as moedas antigas
    const teto=10+5*v.castelo; for(const id in v.est) v.est[id].lvl=Math.min(v.est[id].lvl,teto);
    v.moedas=0; v.stats.mini=0;
    // capítulos novos entraram no meio: quem já tinha lido o seguinte ganha o novo também
    ['fornada','saudade','baile','medo'].forEach(id=>{ const i=capIdx(id); if(v.cap.includes(i+1)&&!v.cap.includes(i)) v.cap.push(i); });
  }
  return v;
}
function escrever(){
  if(visitando) return;
  vila.lastTs=Date.now(); salvarLocal();
  if(!fb||!refEu||!perfil) return;
  refEu.set(JSON.parse(JSON.stringify({...vila,by:CLIENT_ID,perfil})),{merge:false}).catch(e=>console.error(e));
}
window.carregarVilaLocal=function(){ if(perfil) conectarPerfil(); };
window.catOnRemote=function(data){ legado=data; };  // save antigo do casal (só pra migração)
window.atualizarTagCozy=function(){ const t=$('cozy-tag'); if(t) t.textContent=!perfil?'escolham: Gabrix ou Natalix?':`${HEROIS[perfil].nome} · nível ${vilaNivel()} · ${fmt(vila.moedas)} moedas · +${fmt(vilaRate())}/s`; };

/* ------------------------------------------------------------------
   DESENHOS VETORIAIS (viram sprites; também usados no HTML)
------------------------------------------------------------------ */
function shade(hex,amt){ const n=parseInt(hex.slice(1),16); let r=n>>16,g=(n>>8)&255,b=n&255; const f=v=>Math.max(0,Math.min(255,Math.round(amt<0?v*(1+amt):v+(255-v)*amt))); return '#'+((1<<24)+(f(r)<<16)+(f(g)<<8)+f(b)).toString(16).slice(1); }
const sombra=(rx,ry)=>`<ellipse cx="0" cy="3" rx="${rx}" ry="${ry}" fill="rgba(70,55,35,.18)"/>`;

/* paleta das árvores por estação do ano (hemisfério sul, Goiânia: chuva no verão, seca e ipês no inverno) */
const PAL_ARV={
  verao:   {c:['#8fb874','#9cc27c','#a8c98a','#86ad6b','#b2cf8f'],d:['#6f9a58','#7aa35f','#86ad6b','#668f51','#8db86c']},
  outono:  {c:['#8fb874','#e0a85a','#a8c98a','#d98c4a','#c9b46a'],d:['#6f9a58','#b9783a','#86ad6b','#a8652f','#9c8a48']},
  inverno: {c:['#9fae74','#f2c94c','#aab67f','#e89ab8','#b5b98a'],d:['#7d8c58','#c9a032','#88955f','#c4728f','#929668']},
  primavera:{c:['#8fb874','#9cc27c','#f6c3cf','#86ad6b','#b2cf8f'],d:['#6f9a58','#7aa35f','#e3909f','#668f51','#8db86c']}
};
function arvoreSVG(tipo,cor,est){
  const P=PAL_ARV[est||ESTACAO]||PAL_ARV.verao;
  const c=P.c[cor%5], d=P.d[cor%5];
  if(tipo===1) return `<ellipse cx="0" cy="2" rx="18" ry="6" fill="rgba(60,80,40,.25)"/><rect x="-3" y="-14" width="6" height="16" rx="2" fill="#a07a55" ${S}/><path d="M0 -70 L18 -38 L9 -38 L22 -14 L-22 -14 L-9 -38 L-18 -38 Z" fill="${d}" ${S}/><path d="M-5 -55 L-10 -45" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
  if(tipo===2) return `<ellipse cx="0" cy="2" rx="20" ry="6" fill="rgba(60,80,40,.25)"/><path d="M-20 0 C-26 -14 -12 -26 0 -20 C10 -30 26 -16 20 0 Z" fill="${c}" ${S}/><circle cx="-8" cy="-12" r="2.2" fill="#f7c6d0"/><circle cx="6" cy="-16" r="2.2" fill="#fff"/><circle cx="11" cy="-7" r="2.2" fill="#f7c6d0"/>`;
  return `<ellipse cx="0" cy="2" rx="22" ry="7" fill="rgba(60,80,40,.25)"/><rect x="-4" y="-22" width="8" height="24" rx="3" fill="#a07a55" ${S}/><path d="M-24 -26 C-34 -42 -20 -62 -6 -56 C-2 -72 22 -70 22 -54 C36 -50 34 -26 20 -22 C12 -14 -16 -14 -24 -26 Z" fill="${c}" ${S}/><path d="M-12 -46 C-8 -52 0 -52 4 -48" stroke="${d}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="12" cy="-34" r="2.3" fill="${d}"/>`;
}
function gatoSVG(o,escala,olhosFechados,semRabo){
  const s=escala||1, c=o.cor, d=o.det;
  const listras=o.listras?`<path d="M-4 -37 l1 4 M0 -38 v4 M4 -37 l-1 4" stroke="${d}" stroke-width="1.8" stroke-linecap="round"/><path d="M-11 -10 q3 1 4 4 M11 -10 q-3 1 -4 4" stroke="${d}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`:'';
  const capa=o.capa?`<path d="M-13 -22 C-20 -8 -18 2 -12 2 L12 2 C18 2 20 -8 13 -22 Z" fill="#f2a7b8" stroke="${INK}" stroke-width="2"/>`:'';
  const chapeu=o.chapeu?`<ellipse cx="0" cy="-41" rx="15" ry="4" fill="#e8c27a" stroke="${INK}" stroke-width="1.8"/><path d="M-8 -42 C-8 -52 8 -52 8 -42 Z" fill="#e8c27a" stroke="${INK}" stroke-width="1.8"/><path d="M-8 -44 h16" stroke="#e3798a" stroke-width="2.4"/>`
    :o.chapeuVerde?`<ellipse cx="0" cy="-41" rx="14" ry="3.6" fill="#5f824b" stroke="${INK}" stroke-width="1.8"/><path d="M-8 -42 C-8 -52 8 -52 8 -42 Z" fill="#6f9a58" stroke="${INK}" stroke-width="1.8"/>`
    :o.capacete?`<path d="M-11 -38 C-11 -52 11 -52 11 -38 Z" fill="#f2c14e" stroke="${INK}" stroke-width="1.8"/><path d="M-13 -38 h26" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`:'';
  const boina=o.boina?`<g transform="translate(2,-8) rotate(-10)"><path d="M-15 -42 C-18 -52 4 -56 16 -48 C19 -45 15 -41 10 -41 C2 -43 -8 -42 -15 -42 Z" fill="#8c2f3c" stroke="${INK}" stroke-width="1.8"/><circle cx="2" cy="-53" r="1.8" fill="#8c2f3c" stroke="${INK}" stroke-width="1.2"/></g>`:'';
  const coroa=o.coroa?`<path d="M-8 -43 L-9 -53 L-4 -48 L0 -56 L4 -48 L9 -53 L8 -43 Z" fill="#f2c14e" stroke="#8a6224" stroke-width="1.6" stroke-linejoin="round"/><circle cx="0" cy="-47" r="1.6" fill="#e3798a"/>`:'';
  const bufao=o.bufao?`<path d="M-12 -38 C-16 -50 -24 -52 -26 -46 C-20 -46 -16 -42 -14 -36 Z M12 -38 C16 -50 24 -52 26 -46 C20 -46 16 -42 14 -36 Z" fill="#e3606e" stroke="${INK}" stroke-width="1.6"/><path d="M-12 -38 C-6 -54 6 -54 12 -38 Z" fill="#86afcf" stroke="${INK}" stroke-width="1.6"/><circle cx="-26" cy="-46" r="2.6" fill="#f2c14e" stroke="${INK}" stroke-width="1"/><circle cx="26" cy="-46" r="2.6" fill="#f2c14e" stroke="${INK}" stroke-width="1"/><circle cx="0" cy="-52" r="2.6" fill="#f2c14e" stroke="${INK}" stroke-width="1"/>`:'';
  const cachecol=o.cachecol?`<path d="M-11 -19 Q0 -13 11 -19 L11 -14 Q0 -8 -11 -14 Z" fill="${o.cachecol}" stroke="${INK}" stroke-width="1.4"/><path d="M6 -14 l3 9 l4 -1 l-2 -9" fill="${o.cachecol}" stroke="${INK}" stroke-width="1.2"/>`:'';
  const oculos=o.oculos?`<circle cx="-4.6" cy="-29.5" r="3.6" fill="none" stroke="${INK}" stroke-width="1.3"/><circle cx="4.6" cy="-29.5" r="3.6" fill="none" stroke="${INK}" stroke-width="1.3"/><path d="M-1 -29.5 h2" stroke="${INK}" stroke-width="1.2"/>`:'';
  const antenas=o.antenas?`<path d="M-6 -38 C-8 -46 -10 -50 -12 -53 M6 -38 C8 -46 10 -50 12 -53" stroke="${INK}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M-6 -38 C-8 -46 -10 -50 -12 -53 M6 -38 C8 -46 10 -50 12 -53" stroke="#f4f1ea" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="-12.5" cy="-54" r="3" fill="#f4f1ea" stroke="${INK}" stroke-width="1.6"/><circle cx="12.5" cy="-54" r="3" fill="#f4f1ea" stroke="${INK}" stroke-width="1.6"/>`:'';
  const avental=o.avental?`<path d="M-8 -16 H8 L9 0 H-9 Z" fill="${o.avental}" stroke="${INK}" stroke-width="1.4"/>`:'';
  const xadrez=o.xadrez?`<path d="M-11 -16 Q0 -10 11 -16 L10 -11 Q0 -6 -10 -11 Z" fill="#c25a6c" stroke="${INK}" stroke-width="1.6"/>`:'';
  const olhos=olhosFechados?`<path d="M-7 -29.5 q2.4 2 4.8 0 M2.2 -29.5 q2.4 2 4.8 0" stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
    :`<ellipse cx="-4.6" cy="-29.5" rx="1.7" ry="2.1" fill="${INK}"/><ellipse cx="4.6" cy="-29.5" rx="1.7" ry="2.1" fill="${INK}"/><circle cx="-4" cy="-30.3" r=".6" fill="#fff"/><circle cx="5.2" cy="-30.3" r=".6" fill="#fff"/>`;
  return `<g transform="scale(${s})"><ellipse cx="0" cy="1" rx="13" ry="4" fill="rgba(60,50,30,.22)"/>
    ${semRabo?'':`<path d="M9 -4 C20 -4 22 -14 17 -20" stroke="${INK}" stroke-width="7.5" fill="none" stroke-linecap="round"/>
    <path d="M9 -4 C20 -4 22 -14 17 -20" stroke="${c}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`}
    ${capa}
    <ellipse cx="0" cy="-10" rx="12" ry="11" fill="${c}" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="-5" cy="-1" rx="4" ry="2.6" fill="${c}" stroke="${INK}" stroke-width="1.6"/><ellipse cx="5" cy="-1" rx="4" ry="2.6" fill="${c}" stroke="${INK}" stroke-width="1.6"/>
    ${xadrez}${avental}${cachecol}
    <path d="M-11 -33 L-10 -46 L-2 -38 Z M11 -33 L10 -46 L2 -38 Z" fill="${c}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M-9 -36 L-9 -42 L-5 -38 Z M9 -36 L9 -42 L5 -38 Z" fill="#f4b6b6"/>
    <ellipse cx="0" cy="-29" rx="13" ry="11" fill="${c}" stroke="${INK}" stroke-width="2"/>
    ${listras}${olhos}${oculos}
    <ellipse cx="-8" cy="-25" rx="2.6" ry="1.5" fill="#f4a6a6" opacity=".85"/><ellipse cx="8" cy="-25" rx="2.6" ry="1.5" fill="#f4a6a6" opacity=".85"/>
    <path d="M-2 -25.5 q1 1.4 2 0 q1 1.4 2 0" stroke="${INK}" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    ${chapeu}${coroa}${boina}${bufao}${antenas}</g>`;
}
function gatoDeitadoSVG(o){
  const c=o.cor, d=o.det;
  return `<ellipse cx="0" cy="1" rx="22" ry="5" fill="rgba(60,50,30,.2)"/>
   <path d="M14 -6 C26 -6 28 2 18 2" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M14 -6 C26 -6 28 2 18 2" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>
   <ellipse cx="2" cy="-8" rx="17" ry="10" fill="${c}" stroke="${INK}" stroke-width="2"/>
   <path d="M-2 -16 q2 4 0 8 M6 -17 q2 4 0 8" stroke="${d}" stroke-width="1.8" fill="none"/>
   <path d="M-22 -18 L-21 -29 L-14 -22 Z M-6 -20 L-6 -30 L-12 -23 Z" fill="${c}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
   <ellipse cx="-14" cy="-12" rx="11" ry="9" fill="${c}" stroke="${INK}" stroke-width="2"/>
   <path d="M-20 -13 q2 1.6 4 0 M-12 -13 q2 1.6 4 0" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
   <ellipse cx="-21" cy="-9" rx="2.2" ry="1.3" fill="#f4a6a6"/><ellipse cx="-7" cy="-9" rx="2.2" ry="1.3" fill="#f4a6a6"/>`;
}
function rainhaSVG(escala){ return gatoSVG({cor:'#fffdf8',det:'#efe2d4',coroa:1,capa:1},escala); }

/* ---- construções únicas (âncora = chão, centro). n = noite (janelas acesas) ---- */
const jan=n=>n?'#ffd36b':'#fff4d0';
function bSopa(f,n){ // casinha de pedra com telhado de palha e caldeirão
  const pedras=[[-26,-30],[-14,-12],[-22,-6],[20,-26],[26,-10],[8,-34],[-6,-22]].map(p=>`<ellipse cx="${p[0]}" cy="${p[1]}" rx="5" ry="3" fill="#d8c8b4"/>`).join('');
  return `${sombra(58,13)}
   ${f>=2?`<g transform="translate(44,-2)"><path d="M-12 0 V-26 H22 V0 Z" fill="#efe4d4" ${S}/><path d="M-18 -24 Q5 -52 28 -24 Z" fill="#e8c27a" ${S}/><rect x="0" y="-18" width="9" height="9" rx="2" fill="${jan(n)}" ${S}/></g>`:''}
   <path d="M-36 0 V-40 Q0 -46 36 -40 V0 Z" fill="#ebe0cf" ${S}/>${pedras}
   <path d="M-8 0 V-18 A8 8 0 0 1 8 -18 V0 Z" fill="#a37a55" ${S}/>
   <circle cx="-20" cy="-22" r="7" fill="${jan(n)}" ${S}/><path d="M-20 -29 v14 M-27 -22 h14" stroke="${INK}" stroke-width="1.2"/>
   <rect x="16" y="-28" width="12" height="11" rx="2" fill="${jan(n)}" ${S}/>
   <rect x="8" y="-92" width="13" height="34" rx="2" fill="#d4c6b2" ${S}/>
   <path d="M-46 -34 C-40 -80 40 -84 46 -34 C30 -40 -30 -40 -46 -34 Z" fill="#e8c27a" ${S}/>
   <path d="M-34 -46 C-24 -66 20 -70 32 -48 M-22 -60 C-8 -74 12 -74 22 -62" stroke="#c9a053" stroke-width="2" fill="none"/>
   ${f>=1?`<g transform="translate(-30,2)"><rect x="-6" y="-8" width="12" height="8" rx="2" fill="#c99a6b" ${S}/><circle cx="-2" cy="-11" r="3" fill="#e3798a"/><circle cx="3" cy="-12" r="3" fill="#f2c14e"/></g><g transform="translate(30,2)"><rect x="-6" y="-8" width="12" height="8" rx="2" fill="#c99a6b" ${S}/><circle cx="-2" cy="-11" r="3" fill="#fff"/><circle cx="3" cy="-12" r="3" fill="#e3798a"/></g>`:''}
   <g transform="translate(-58,10)"><path d="M-14 -14 C-15 -2 -10 2 0 2 C10 2 15 -2 14 -14 Z" fill="#4a4545" ${S}/><ellipse cx="0" cy="-14" rx="14" ry="4" fill="#f4a35c" ${S}/><path d="M-8 2 l-3 4 M8 2 l3 4" stroke="${INK}" stroke-width="2.4"/></g>`;
}
function bFeira(f,n){ // barraca de feira com toldo listrado
  let toldo=''; for(let i=0;i<7;i++) toldo+=`<path d="M${-42+i*12} -54 L${-30+i*12} -54 L${-28+i*12} -36 L${-44+i*12} -36 Z" fill="${i%2?'#fbf3e3':'#e9b24f'}"/>`;
  let fest=''; for(let i=0;i<7;i++) fest+=`<path d="M${-42+i*12} -36 q6 7 12 0" fill="${i%2?'#fbf3e3':'#e9b24f'}" ${S}/>`;
  return `${sombra(58,13)}
   ${f>=2?`<g transform="translate(0,-30)"><path d="M-30 0 V-36 H30 V0" fill="#f0e2c6" ${S}/><path d="M-38 -34 L0 -62 L38 -34 Z" fill="#c25a6c" ${S}/><rect x="-6" y="-26" width="12" height="12" rx="2" fill="${jan(n)}" ${S}/><rect x="14" y="-74" width="9" height="20" fill="#d9b48a" ${S}/></g>`:''}
   <path d="M-40 -36 V2 M40 -36 V2" stroke="#a07a55" stroke-width="4"/>
   <rect x="-40" y="-22" width="80" height="22" rx="3" fill="#c99a6b" ${S}/><path d="M-40 -12 H40" stroke="#a37a55" stroke-width="2"/>
   <path d="M-44 -54 H40 L44 -36 H-46 Z" fill="#e9b24f" ${S}/>${toldo}${fest}
   <path d="M-44 -54 H40 L44 -36 H-46 Z" fill="none" ${S}/>
   <g transform="translate(-24,-24)"><rect x="-10" y="-8" width="20" height="9" rx="2" fill="#a37a55" ${S}/><path d="M-6 -8 l3 -9 M0 -8 l1 -10 M6 -8 l-1 -9" stroke="#f4a35c" stroke-width="4.4" stroke-linecap="round"/></g>
   <g transform="translate(24,-24)"><rect x="-10" y="-8" width="20" height="9" rx="2" fill="#a37a55" ${S}/><circle cx="-5" cy="-11" r="4" fill="#e3606e" ${S}/><circle cx="4" cy="-11" r="4" fill="#86a86b" ${S}/></g>
   ${f>=1?`<g transform="translate(-54,2)"><rect x="-10" y="-14" width="20" height="14" rx="2" fill="#c99a6b" ${S}/><path d="M-6 -14 l2 -8 M2 -14 l1 -9" stroke="#f4a35c" stroke-width="4" stroke-linecap="round"/></g><g transform="translate(54,0)"><path d="M0 0 V-34" stroke="#a07a55" stroke-width="3"/><rect x="-14" y="-46" width="28" height="14" rx="3" fill="#fbf3e3" ${S}/><circle cx="0" cy="-39" r="4" fill="#f4a35c"/></g>`:''}`;
}
function bEstufa(f,n){ // estufa de vidro
  const w=f>=2?44:36;
  let vidros=''; for(let i=-w+10;i<w;i+=12) vidros+=`<path d="M${i} 0 V-34" stroke="#fff" stroke-width="2.4"/>`;
  return `${sombra(w+16,13)}
   <rect x="${-w}" y="-34" width="${w*2}" height="34" fill="#cfe6ef" fill-opacity=".85" ${S}/>
   <g opacity=".9">${[[-w+12,-8],[-6,-12],[w-14,-9],[8,-6]].map(p=>`<path d="M${p[0]} 0 c-6 -10 -2 -16 0 -18 c2 2 6 8 0 18" fill="#86a86b" ${S}/>`).join('')}</g>
   ${vidros}<path d="M${-w} -17 H${w}" stroke="#fff" stroke-width="2"/>
   <path d="M${-w} -34 C${-w} -70 ${w} -70 ${w} -34 Z" fill="#dff0f5" fill-opacity=".9" ${S}/>
   <path d="M${-w+14} -36 C${-w+16} -58 -4 -64 -4 -64 M${w-14} -36 C${w-16} -58 4 -64 4 -64 M0 -66 V-34" stroke="#fff" stroke-width="2.4" fill="none"/>
   <path d="M${-w} -34 C${-w} -70 ${w} -70 ${w} -34" fill="none" ${S}/>
   <path d="M-7 0 V-22 H7 V0" fill="#a37a55" ${S}/>
   <g transform="translate(${-w-14},4)"><rect x="-4" y="-14" width="8" height="14" rx="4" fill="#fbf3e3" ${S}/><path d="M-14 -12 C-14 -28 14 -28 14 -12 Z" fill="#e3606e" ${S}/><circle cx="-5" cy="-19" r="2.2" fill="#fff"/><circle cx="5" cy="-21" r="1.8" fill="#fff"/></g>
   ${f>=1?`<g transform="translate(${w+14},2)"><path d="M-9 0 V-16 H9 V0 Z" fill="#86afcf" ${S}/><ellipse cx="0" cy="-16" rx="9" ry="3" fill="#a9c7de" ${S}/></g>`:''}
   ${f>=2?`<g transform="translate(${w+10},-30)"><path d="M0 30 V-4 M-12 6 H12" stroke="#a07a55" stroke-width="3"/><circle cx="0" cy="-8" r="6" fill="#e8c27a" ${S}/><path d="M-10 -12 h20" stroke="#c9a053" stroke-width="3"/></g>`:''}`;
}
function bSerraria(f,n){ // cabana de toras
  let toras=''; for(let y=-6;y>-46;y-=8) toras+=`<rect x="-36" y="${y-7}" width="72" height="8" rx="4" fill="#c99a6b" ${S}/><circle cx="-36" cy="${y-3}" r="4" fill="#e8d3a8" ${S}/><circle cx="36" cy="${y-3}" r="4" fill="#e8d3a8" ${S}/>`;
  return `${sombra(60,13)}
   ${toras}
   <path d="M-8 0 V-26 H8 V0 Z" fill="#8a6a4e" ${S}/>
   <rect x="-28" y="-34" width="12" height="11" rx="2" fill="${jan(n)}" ${S}/><rect x="16" y="-34" width="12" height="11" rx="2" fill="${jan(n)}" ${S}/>
   <rect x="16" y="-98" width="12" height="36" rx="2" fill="#bdb3a6" ${S}/>
   <path d="M-46 -46 L0 -84 L46 -46 Z" fill="#9b4a58" ${S}/><path d="M-30 -52 L0 -76 M-14 -50 L4 -64" stroke="#b9606f" stroke-width="2.6" stroke-linecap="round"/>
   ${f>=1?`<g transform="translate(54,4)"><rect x="-14" y="-8" width="28" height="8" rx="4" fill="#b98a5e" ${S}/><rect x="-11" y="-16" width="24" height="8" rx="4" fill="#c99a6b" ${S}/><rect x="-6" y="-24" width="16" height="8" rx="4" fill="#b98a5e" ${S}/></g>`:''}
   ${f>=2?`<g transform="translate(-2,-84)"><path d="M0 0 V-16" stroke="${INK}" stroke-width="2"/><path d="M0 -16 L14 -12 L0 -8 Z" fill="#86a86b" ${S}/></g><g transform="translate(-60,2)"><path d="M-12 0 L-4 -16 M12 0 L4 -16 M-10 -14 H10" stroke="#a07a55" stroke-width="3"/></g>`:''}
   <g transform="translate(-50,12)"><ellipse cx="0" cy="-4" rx="12" ry="6" fill="#d9b48a" ${S}/><path d="M-12 -4 V3 A12 6 0 0 0 12 3 V-4" fill="#a37a55" ${S}/><ellipse cx="0" cy="-4" rx="6" ry="3" fill="none" stroke="#b98a5e" stroke-width="1.4"/></g>`;
}
function bLago(f,n){ // cabana sobre palafitas na beira do lago
  return `<g transform="translate(-34,18)"><ellipse cx="0" cy="0" rx="62" ry="26" fill="#c7dfe9" ${S}/><ellipse cx="-4" cy="-2" rx="50" ry="19" fill="#9fc6dc"/><path d="M-30 -2 q6 -3 12 0 M4 6 q6 -3 12 0 M-10 -10 q5 -3 10 0" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>
     <circle cx="-34" cy="6" r="5" fill="#86a86b" ${S}/><circle cx="-32" cy="5" r="1.8" fill="#f7c6d0"/><circle cx="22" cy="12" r="4" fill="#86a86b" ${S}/>
     ${f>=2?`<g transform="translate(-12,-4)"><path d="M-14 0 Q0 9 14 0 Z" fill="#c25a6c" ${S}/><path d="M0 0 V-14" stroke="${INK}" stroke-width="1.6"/><path d="M0 -14 L9 -4 H0 Z" fill="#fbf3e3" ${S}/></g>`:''}</g>
   ${sombra(30,8)}
   <path d="M-18 2 V-18 M18 2 V-18 M0 4 V-18" stroke="#8a6a4e" stroke-width="4"/>
   <rect x="-30" y="-24" width="60" height="7" rx="2" fill="#c99a6b" ${S}/>
   <path d="M-24 -24 V-60 H24 V-24 Z" fill="#e7eff2" ${S}/><path d="M-24 -48 H24 M-24 -36 H24" stroke="#c7d6dc" stroke-width="2"/>
   <path d="M-6 -24 V-42 H6 V-24 Z" fill="#86afcf" ${S}/><circle cx="14" cy="-48" r="5" fill="${jan(n)}" ${S}/>
   <path d="M-34 -58 L0 -86 L34 -58 Z" fill="#86afcf" ${S}/><path d="M-20 -62 L0 -78" stroke="#a9c7de" stroke-width="2.6" stroke-linecap="round"/>
   <rect x="10" y="-108" width="10" height="30" rx="2" fill="#bdb3a6" ${S}/>
   <g transform="translate(-44,-18)"><rect x="-24" y="-4" width="30" height="7" fill="#c99a6b" ${S}/><path d="M-18 -4 v7 M-10 -4 v7 M-2 -4 v7" stroke="${INK}" stroke-width="1.2"/><path d="M-22 3 V14 M4 3 V14" stroke="#8a6a4e" stroke-width="3"/></g>
   ${f>=1?`<path d="M24 -56 q8 10 0 20" fill="none" stroke="#c9b18a" stroke-width="1.6" stroke-dasharray="3 2"/><circle cx="30" cy="-30" r="4" fill="#e3606e" ${S}/>`:''}`;
}
function bAcampamento(acesa,f){ // fogueira + barracas
  const pedras=[...Array(9)].map((_,i)=>{ const a=i/9*Math.PI*2; return `<ellipse cx="${(Math.cos(a)*24).toFixed(1)}" cy="${(Math.sin(a)*11).toFixed(1)}" rx="6.5" ry="4.5" fill="#bdb3a6" ${S}/>`; }).join('');
  const tenda=(x,y,c,s)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-22 0 L0 -36 L22 0 Z" fill="${c}" ${S}/><path d="M0 -36 L-6 0 H6 Z" fill="${shade(c,-.25)}" ${S}/><path d="M0 -36 V-44" stroke="${INK}" stroke-width="2"/><path d="M0 -44 l8 3 l-8 3" fill="#f2c14e" ${S}/></g>`;
  return `<ellipse cx="0" cy="2" rx="74" ry="30" fill="rgba(70,55,35,.1)"/>
   ${acesa?tenda(-66,-14,'#86afcf',.9)+(f>=1?tenda(64,-12,'#e3798a',.85):'')+(f>=2?tenda(-40,-34,'#e9b24f',.7):''):''}
   ${acesa||f?`<g transform="translate(-36,22)"><rect x="-14" y="-6" width="28" height="9" rx="4.5" fill="#b98a5e" ${S}/></g><g transform="translate(40,20)"><rect x="-14" y="-6" width="28" height="9" rx="4.5" fill="#b98a5e" ${S}/></g>`:''}
   <ellipse cx="0" cy="0" rx="28" ry="13" fill="#8f8378" opacity=".45"/>${pedras}
   <path d="M-13 4 L13 -5 M-13 -5 L13 4" stroke="${acesa?'#8a6a4e':'#7a6d62'}" stroke-width="6" stroke-linecap="round"/>`;
}
function bCoreto(f,n){
  const s=[.9,1,1.1][f];
  return `<g transform="scale(${s})">${sombra(48,14)}<ellipse cx="0" cy="0" rx="40" ry="12" fill="#e8d3a8" ${S}/>
   <path d="M-34 -2 V-44 M34 -2 V-44 M-14 6 V-40 M14 6 V-40" stroke="#fbf3e3" stroke-width="5"/><path d="M-34 -2 V-44 M34 -2 V-44 M-14 6 V-40 M14 6 V-40" stroke="${INK}" stroke-width="1.2" opacity=".6"/>
   ${f>=1?`<path d="M-40 -40 Q-20 -30 0 -38 Q20 -30 40 -40" stroke="${INK}" stroke-width="1" fill="none"/>${[-30,-15,0,15,30].map((x,i)=>`<circle cx="${x}" cy="${-35+Math.abs(x)/8}" r="2.6" fill="${n?'#ffd36b':['#e3798a','#f2c14e','#86afcf','#86a86b','#a07bb7'][i]}"/>`).join('')}`:''}
   <path d="M-46 -42 C-30 -60 30 -60 46 -42 C30 -36 -30 -36 -46 -42 Z" fill="#a07bb7" ${S}/><path d="M-46 -42 L0 -78 L46 -42" fill="#b391c6" ${S}/>
   <circle cx="0" cy="-80" r="4" fill="#f2c14e" ${S}/>
   ${f>=2?`<g transform="translate(-58,4)"><rect x="-8" y="-18" width="16" height="18" rx="3" fill="#6b5440"/><circle cx="0" cy="-12" r="4" fill="#bdb3a6"/><circle cx="0" cy="-4" r="2.4" fill="#bdb3a6"/></g>`:''}</g>`;
}
function bCogumelo(f,n){ // casa-cogumelo + rede
  return `${sombra(64,13)}
   <g transform="translate(-58,6)"><path d="M-22 0 V-30 M22 0 V-30" stroke="#a07a55" stroke-width="4"/><path d="M-22 -26 Q0 -6 22 -26" stroke="#e8c27a" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-22 -26 Q0 -6 22 -26" stroke="${INK}" stroke-width="1.4" fill="none" stroke-dasharray="4 3"/></g>
   ${f>=2?`<g transform="translate(46,4) scale(.6)"><path d="M-14 0 V-30 Q0 -34 14 -30 V0 Z" fill="#fbf3e3" ${S}/><path d="M-34 -26 C-34 -62 34 -62 34 -26 Q0 -18 -34 -26 Z" fill="#e9b24f" ${S}/><circle cx="-12" cy="-42" r="4" fill="#fff"/></g>`:''}
   <path d="M-20 0 V-40 Q0 -46 20 -40 V0 Z" fill="#fbf3e3" ${S}/>
   <path d="M-7 0 V-16 A7 7 0 0 1 7 -16 V0 Z" fill="#a37a55" ${S}/>
   <circle cx="10" cy="-28" r="5" fill="${jan(n)}" ${S}/>
   <path d="M-48 -36 C-48 -96 48 -96 48 -36 Q0 -24 -48 -36 Z" fill="#e3606e" ${S}/>
   ${[[-26,-58,7],[4,-74,6],[26,-50,6],[-6,-48,4],[30,-68,4]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="#fff"/>`).join('')}
   <rect x="-12" y="-98" width="9" height="16" rx="2" fill="#d9b48a" ${S}/>
   ${f>=1?`<g transform="translate(32,4)"><rect x="-7" y="-12" width="14" height="4" rx="2" fill="#b98a5e" ${S}/><path d="M-4 -8 v8 M4 -8 v8" stroke="${INK}" stroke-width="2"/><rect x="-4" y="-19" width="8" height="7" rx="2" fill="#fbf3e3" ${S}/></g>`:''}`;
}
function bCafe(f,n){ // cafeteria com toldo rosa, mesinha com maracujá e morango e um cheesecake
  let toldo=''; for(let i=0;i<6;i++) toldo+=`<path d="M${-36+i*12} -50 h12 l1 12 h-14 Z" fill="${i%2?'#fff5f5':'#e3798a'}"/>`;
  return `${sombra(60,13)}
   ${f>=2?`<g transform="translate(-42,-4)"><path d="M-14 0 V-28 H14 V0 Z" fill="#f7e6e0" ${S}/><path d="M-20 -26 L0 -46 L20 -26 Z" fill="#c25a6c" ${S}/><rect x="-5" y="-20" width="10" height="10" rx="2" fill="${jan(n)}" ${S}/></g>`:''}
   <path d="M-34 0 V-48 H34 V0 Z" fill="#f7e6e0" ${S}/>
   <path d="M-8 0 V-26 H8 V0 Z" fill="#b98a5e" ${S}/><circle cx="4" cy="-13" r="1.3" fill="${INK}"/>
   <circle cx="-20" cy="-24" r="9" fill="${jan(n)}" ${S}/><path d="M-20 -33 v18 M-29 -24 h18" stroke="${INK}" stroke-width="1.2"/>
   <rect x="13" y="-34" width="14" height="16" rx="2" fill="${jan(n)}" ${S}/>
   <path d="M-40 -48 L0 -82 L40 -48 Z" fill="#c25a6c" ${S}/><rect x="20" y="-94" width="10" height="24" rx="2" fill="#d9b48a" ${S}/>
   ${toldo}<path d="M-36 -50 H36 L37 -38 H-37 Z" fill="none" ${S}/>
   <g transform="translate(0,-62)"><circle r="10" fill="#fbf3e3" ${S}/><path d="M-5 -3 H5 L4 5 H-4 Z" fill="#c99a6b" stroke="${INK}" stroke-width="1.4"/><path d="M5 -1 q4 0 3 3" stroke="${INK}" stroke-width="1.4" fill="none"/></g>
   <g transform="translate(44,8)"><ellipse cx="0" cy="-12" rx="16" ry="5" fill="#fbf3e3" ${S}/><path d="M0 -8 V2 M-8 2 H8" stroke="${INK}" stroke-width="2"/>
     <path d="M-10 -26 h6 l-1 10 h-4 Z" fill="#f2c14e" stroke="${INK}" stroke-width="1.4"/><path d="M-7 -26 l2 -6" stroke="#e3798a" stroke-width="1.6"/>
     <path d="M4 -26 h6 l-1 10 h-4 Z" fill="#f2a7b8" stroke="${INK}" stroke-width="1.4"/><path d="M7 -26 l2 -6" stroke="#86a86b" stroke-width="1.6"/>
     ${f>=1?`<path d="M-3 -15 l6 0 l-3 -5 Z" fill="#fff4dc" stroke="${INK}" stroke-width="1"/><circle cx="0" cy="-21" r="1.8" fill="#c2185b"/>`:''}</g>`;
}
function bCinema(f,n){ // cinema ao ar livre: telão, bancos e cabine do projetor
  const luzes=f>=1?[...Array(9)].map((_,i)=>`<circle cx="${-46+i*11.5}" cy="-104" r="2.6" fill="${n?'#ffd36b':['#e3798a','#f2c14e','#86afcf'][i%3]}" stroke="${INK}" stroke-width=".8"/>`).join(''):'';
  return `${sombra(66,14)}
   <path d="M-48 -40 V-104 M48 -40 V-104" stroke="#8a6a4e" stroke-width="5"/>
   <rect x="-52" y="-102" width="104" height="58" rx="3" fill="#f3f1ea" ${S}/>
   <rect x="-46" y="-96" width="92" height="46" fill="#2b2440" />
   ${luzes}
   <g transform="translate(0,-18)"><rect x="-40" y="-6" width="80" height="8" rx="3" fill="#c25a6c" ${S}/><path d="M-36 2 v6 M36 2 v6" stroke="${INK}" stroke-width="2"/></g>
   <g transform="translate(0,0)"><rect x="-44" y="-6" width="88" height="8" rx="3" fill="#c25a6c" ${S}/><path d="M-40 2 v6 M40 2 v6" stroke="${INK}" stroke-width="2"/></g>
   ${f>=2?`<g transform="translate(62,-2)"><path d="M-12 0 V-26 H12 V0 Z" fill="#efe2c8" ${S}/><path d="M-16 -24 L0 -38 L16 -24 Z" fill="#a07bb7" ${S}/><circle cx="0" cy="-14" r="4" fill="${jan(n)}" ${S}/></g>`:''}`;
}
function bBalao(f,n){ // balão de viagem feito com a nave
  const listras=['#b9dc4c','#f2a7b8','#b9dc4c','#f2a7b8','#b9dc4c'];
  return `${sombra(30,8)}
   <g transform="translate(0,-10)">
    <path d="M-40 -96 C-44 -150 44 -150 40 -96 C38 -78 18 -62 10 -54 H-10 C-18 -62 -38 -78 -40 -96 Z" fill="#b9dc4c" ${S}/>
    ${listras.map((c,i)=>`<path d="M${-30+i*15} -138 C${-34+i*15} -110 ${-22+i*11} -78 ${-8+i*4} -56" stroke="${c==='#b9dc4c'?'#9cc63a':'#f2a7b8'}" stroke-width="7" fill="none" opacity=".8"/>`).join('')}
    <path d="M-40 -96 C-44 -150 44 -150 40 -96 C38 -78 18 -62 10 -54 H-10 C-18 -62 -38 -78 -40 -96 Z" fill="none" ${S}/>
    <path d="M-10 -54 L-16 -30 M10 -54 L16 -30" stroke="${INK}" stroke-width="1.4"/>
    <ellipse cx="0" cy="-26" rx="22" ry="7" fill="#c8ccd2" ${S}/><path d="M-14 -28 C-14 -40 14 -40 14 -28 Z" fill="#dfe8f0" ${S}/>
    ${[-12,-4,4,12].map(x=>`<circle cx="${x}" cy="-24" r="1.6" fill="${n?'#ffd36b':'#f2c14e'}"/>`).join('')}
    ${f>=1?`<path d="M-30 -84 L-50 -60 M30 -84 L50 -60" stroke="${INK}" stroke-width="1"/><path d="M-50 -60 l6 6 l-8 2 Z M50 -60 l-6 6 l8 2 Z" fill="#e3798a"/>`:''}
   </g>
   <path d="M-6 2 L0 -10 L6 2" stroke="#a07a55" stroke-width="3" fill="none"/>`;
}
function bObservatorio(f,n){ // torre redonda com cúpula e telescópio
  const est=[[-60,-110],[52,-118],[70,-80],[-74,-70],[-30,-122]].map((p,i)=>`<path d="M${p[0]} ${p[1]-4} l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2 Z" fill="${n?'#fff4b0':'#f2d98c'}" opacity="${f>=1||i<2?1:0}"/>`).join('');
  return `${sombra(54,13)}${est}
   <path d="M-30 0 V-56 H30 V0 Z" fill="#e4dccf" ${S}/>
   <path d="M-30 -20 H30 M-30 -40 H30" stroke="#cfc4b4" stroke-width="2"/>
   <path d="M-8 0 V-24 A8 8 0 0 1 8 -24 V0 Z" fill="#6b6f8f" ${S}/>
   <rect x="14" y="-36" width="10" height="10" rx="5" fill="${jan(n)}" ${S}/>
   <path d="M-36 -56 C-36 -98 36 -98 36 -56 Z" fill="#6b7aa6" ${S}/>
   <path d="M-6 -94 L6 -94 L6 -58 L-6 -58 Z" fill="#3d4466" opacity=".55"/>
   <path d="M-20 -62 C-18 -80 -8 -88 0 -90" stroke="#8e9cc6" stroke-width="3" fill="none" stroke-linecap="round"/>
   <g transform="translate(4,-84) rotate(-34)"><rect x="-4" y="-34" width="10" height="36" rx="3" fill="#c9a053" ${S}/><rect x="-6" y="-38" width="14" height="7" rx="2" fill="#e9b24f" ${S}/></g>
   ${f>=1?`<g transform="translate(-48,4)"><path d="M-10 0 L0 -26 L10 0" fill="none" stroke="#8a6a4e" stroke-width="3"/><circle cx="0" cy="-30" r="7" fill="#f2c14e" ${S}/><path d="M-3 -32 q3 -3 6 0" stroke="#fff" stroke-width="1.4" fill="none"/></g>`:''}
   ${f>=2?`<g transform="translate(46,2)"><rect x="-12" y="-20" width="24" height="20" rx="3" fill="#f5efe3" ${S}/><path d="M-8 -14 h16 M-8 -8 h12" stroke="#86afcf" stroke-width="2"/><circle cx="6" cy="-30" r="5" fill="#b9dc4c" ${S}/></g>`:''}`;
}
function bBiblioteca(f,n){ // casarão de tijolinho com estante na janela
  const livros=['#e3798a','#86afcf','#f2c14e','#86a86b','#a07bb7','#e3798a'];
  return `${sombra(60,13)}
   ${f>=2?`<g transform="translate(50,0)"><path d="M-14 0 V-40 H14 V0 Z" fill="#c9806a" ${S}/><path d="M-18 -38 L0 -58 L18 -38 Z" fill="#5f824b" ${S}/><rect x="-5" y="-28" width="10" height="12" rx="2" fill="${jan(n)}" ${S}/></g>`:''}
   <path d="M-40 0 V-58 H40 V0 Z" fill="#d8977e" ${S}/>
   ${[...Array(5)].map((_,i)=>`<path d="M-40 ${-10-i*10} H40" stroke="#c9806a" stroke-width="1.4"/>`).join('')}
   <path d="M-10 0 V-30 A10 10 0 0 1 10 -30 V0 Z" fill="#8a6a4e" ${S}/>
   <rect x="-34" y="-46" width="18" height="20" rx="2" fill="${jan(n)}" ${S}/>${livros.slice(0,4).map((c,i)=>`<rect x="${-33+i*4.2}" y="-38" width="3.6" height="11" fill="${c}"/>`).join('')}
   <rect x="16" y="-46" width="18" height="20" rx="2" fill="${jan(n)}" ${S}/>${livros.slice(2).map((c,i)=>`<rect x="${17+i*4.2}" y="-36" width="3.6" height="9" fill="${c}"/>`).join('')}
   <path d="M-48 -56 L0 -96 L48 -56 Z" fill="#5f824b" ${S}/><path d="M-30 -62 L0 -86" stroke="#86a86b" stroke-width="3" stroke-linecap="round"/>
   <rect x="22" y="-108" width="10" height="28" rx="2" fill="#c9806a" ${S}/>
   <g transform="translate(0,-72)"><circle r="9" fill="#fbf3e3" ${S}/><path d="M-5 -2 C-2 -4 0 -3 0 -1 C0 -3 2 -4 5 -2 V4 C2 2 0 3 0 4 C0 3 -2 2 -5 4 Z" fill="#c25a6c"/></g>
   ${f>=1?`<g transform="translate(-54,4)"><rect x="-10" y="-18" width="20" height="18" rx="2" fill="#c99a6b" ${S}/>${livros.slice(0,3).map((c,i)=>`<rect x="${-8+i*5.4}" y="-15" width="4.6" height="12" fill="${c}"/>`).join('')}</g>`:''}`;
}
function bPomar(f,n){ // pomar: treliça de maracujá, canteiro de morango e uma casinha de ferramentas
  const morangos=[[-30,6],[-18,10],[-6,6],[6,10],[18,6],[30,10]].map(p=>`<path d="M${p[0]} ${p[1]} c-5 -1 -6 -8 0 -9 c6 1 5 8 0 9 Z" fill="#e3606e" stroke="${INK}" stroke-width="1"/><path d="M${p[0]-3} ${p[1]-9} l3 -2 l3 2" stroke="#5f824b" stroke-width="1.4" fill="none"/>`).join('');
  const frutas=[[-28,-48],[-10,-56],[8,-50],[26,-56],[-18,-34],[16,-36]].slice(0,f>=1?6:4).map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#a07bb7" stroke="${INK}" stroke-width="1.2"/><circle cx="${p[0]-1.5}" cy="${p[1]-1.5}" r="1.2" fill="#fff" opacity=".6"/>`).join('');
  return `${sombra(62,14)}
   <ellipse cx="0" cy="6" rx="46" ry="12" fill="#a37a55" ${S}/>${morangos}
   <path d="M-40 -6 V-70 M40 -6 V-70 M-40 -70 H40 M-40 -48 H40 M-40 -26 H40 M-20 -6 V-70 M0 -6 V-70 M20 -6 V-70" stroke="#c99a6b" stroke-width="3"/>
   <path d="M-44 -66 C-30 -80 -10 -62 0 -72 C12 -82 30 -64 44 -70 C38 -50 20 -60 6 -46 C-8 -34 -26 -52 -44 -40 Z" fill="#86a86b" ${S}/>
   <path d="M-36 -30 C-28 -40 -18 -26 -10 -34 M10 -32 C18 -40 28 -28 36 -34" stroke="#5f824b" stroke-width="3" fill="none" stroke-linecap="round"/>
   ${frutas}
   ${[[-32,-60],[14,-64]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#fbf3e3" stroke="${INK}" stroke-width="1"/><circle cx="${p[0]}" cy="${p[1]}" r="1.6" fill="#a07bb7"/>`).join('')}
   ${f>=2?`<g transform="translate(-60,2)"><path d="M-14 0 V-26 H14 V0 Z" fill="#efe2c8" ${S}/><path d="M-18 -24 L0 -40 L18 -24 Z" fill="#e3606e" ${S}/><path d="M-4 0 V-14 H4 V0" fill="#a37a55" ${S}/></g>`:''}
   ${f>=1?`<g transform="translate(56,4)"><path d="M-10 0 L-8 -14 H8 L10 0 Z" fill="#c99a6b" ${S}/><circle cx="-3" cy="-17" r="4" fill="#f2c14e" ${S}/><circle cx="4" cy="-17" r="4" fill="#e3606e" ${S}/></g>`:''}`;
}
function bCasinha(f,n){ // casa na árvore: tronco grosso, casinha no alto, escada e varal
  return `${sombra(62,14)}
   <path d="M-16 0 C-14 -20 -14 -40 -10 -56 H10 C14 -40 14 -20 16 0 Z" fill="#a07a55" ${S}/>
   <path d="M-16 0 C-24 2 -30 4 -34 2 M16 0 C24 2 30 4 34 2" stroke="#a07a55" stroke-width="6" stroke-linecap="round"/>
   <path d="M-4 -10 q4 -6 8 0" stroke="#8a6a4e" stroke-width="2" fill="none"/>
   <path d="M-60 -60 C-74 -96 -40 -128 -6 -118 C20 -138 66 -116 62 -82 C76 -66 60 -44 36 -50 C10 -40 -36 -40 -60 -60 Z" fill="#9cc27c" ${S}/>
   <path d="M-34 -50 H34 V-56 H-34 Z" fill="#c99a6b" ${S}/>
   <path d="M-26 -56 V-88 H26 V-56 Z" fill="#fbf3e3" ${S}/>
   <path d="M-32 -86 L0 -110 L32 -86 Z" fill="#c25a6c" ${S}/>
   <rect x="-18" y="-80" width="12" height="11" rx="2" fill="${jan(n)}" ${S}/>
   <path d="M4 -56 V-74 A6 6 0 0 1 16 -74 V-56 Z" fill="#a37a55" ${S}/>
   <path d="M2 -98 C-1 -101 -4 -98 0 -94 L2 -92 L4 -94 C8 -98 5 -101 2 -98 Z" fill="#e3798a"/>
   <rect x="16" y="-124" width="9" height="22" rx="2" fill="#d9b48a" ${S}/>
   <path d="M30 -50 L40 0 M42 -50 L52 0 M32 -40 H44 M34 -30 H46 M36 -20 H48 M38 -10 H50" stroke="#c99a6b" stroke-width="2.6" stroke-linecap="round"/>
   ${f>=1?`<g transform="translate(-50,0)"><path d="M-14 0 V-34 M14 0 V-34" stroke="#a07a55" stroke-width="3"/><path d="M-14 -32 Q0 -24 14 -32" stroke="${INK}" stroke-width="1.2" fill="none"/><path d="M-10 -30 v8 h6 v-7 Z" fill="#b9dc4c" stroke="${INK}" stroke-width="1"/><path d="M2 -28 v9 h7 v-8 Z" fill="#f2a7b8" stroke="${INK}" stroke-width="1"/></g>`:''}
   ${f>=2?`<g transform="translate(-24,-56)"><path d="M0 0 V20 M-8 0 V18 M8 0 V18" stroke="${INK}" stroke-width="1"/><rect x="-10" y="18" width="20" height="4" rx="2" fill="#e3798a" stroke="${INK}" stroke-width="1.2"/></g>`:''}`;
}
const CONSTRUCAO={sopa:bSopa,padaria:bFeira,horta:bEstufa,lenha:bSerraria,pesca:bLago,violao:bCoreto,soneca:bCogumelo,cafe:bCafe,cinema:bCinema,balao:bBalao,observatorio:bObservatorio,biblioteca:bBiblioteca,pomar:bPomar,casinha:bCasinha};

function placaSVG(){
  return `<ellipse cx="0" cy="3" rx="16" ry="5" fill="rgba(60,50,30,.25)"/><rect x="-3" y="-30" width="6" height="32" rx="2" fill="#a07a55" ${S}/>
   <rect x="-24" y="-48" width="48" height="24" rx="5" fill="#f5efe3" ${S}/><g transform="translate(-18,-46) scale(.7)">${inner(ICON.hammer)}</g><path d="M6 -42 q0 -4 4 -4 q4 0 4 4 q0 3 -4 4 v3 M10 -31 v1" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
}
function andaimeSVG(){
  return `<ellipse cx="0" cy="3" rx="44" ry="11" fill="rgba(70,55,35,.18)"/>
   <rect x="-32" y="-30" width="64" height="30" rx="3" fill="#efe2c8" ${S} stroke-dasharray="5 4"/>
   <path d="M-36 0 V-64 M36 0 V-64 M-36 -32 H36 M-36 -60 H36 M-36 -32 L36 -60" stroke="#b98a5e" stroke-width="4" stroke-linecap="round"/>
   <path d="M-26 -8 h16 M-28 -16 h18" stroke="#c99a6b" stroke-width="5" stroke-linecap="round"/>`;
}
function decorSVG(id,n){
  switch(id){
    case 'lampiao': return `<ellipse cx="0" cy="2" rx="8" ry="3" fill="rgba(60,50,30,.25)"/><path d="M0 0 V-40" stroke="#5c5550" stroke-width="3"/><path d="M-7 -40 h14 l-3 -12 h-8 Z" fill="${n?'#ffd36b':'#f2e6bf'}" ${S}/><path d="M-8 -52 h16 l-8 -6 Z" fill="#5c5550"/>`;
    case 'banco': return `<rect x="-18" y="-14" width="36" height="5" rx="2" fill="#b98a5e" ${S}/><rect x="-18" y="-8" width="36" height="5" rx="2" fill="#c99a6b" ${S}/><path d="M-14 -3 v5 M14 -3 v5" stroke="${INK}" stroke-width="2.4"/>`;
    case 'flores': return `<ellipse cx="0" cy="0" rx="20" ry="8" fill="#a37a55" ${S}/>${[[-10,-4,'#e3798a'],[0,-6,'#f2c14e'],[10,-3,'#fff'],[-4,0,'#a07bb7'],[6,1,'#e3798a']].map(f=>`<path d="M${f[0]} ${f[1]} v-6" stroke="#5f824b" stroke-width="1.6"/><circle cx="${f[0]}" cy="${f[1]-7}" r="3.2" fill="${f[2]}" stroke="${INK}" stroke-width="1.2"/>`).join('')}`;
    case 'correio': return `<path d="M0 0 V-22" stroke="#a07a55" stroke-width="4"/><path d="M-10 -22 V-34 A10 8 0 0 1 10 -34 V-22 Z" fill="#e3798a" ${S}/><path d="M10 -34 v-8 h7 v4 h-7" fill="#f2c14e" ${S}/>`;
    case 'poco': return `<ellipse cx="0" cy="-4" rx="16" ry="7" fill="#bdb3a6" ${S}/><path d="M-16 -4 V6 A16 7 0 0 0 16 6 V-4" fill="#d4cabd" ${S}/><ellipse cx="0" cy="-4" rx="11" ry="4" fill="#86afcf"/><path d="M-14 -4 V-30 M14 -4 V-30" stroke="#a07a55" stroke-width="3"/><path d="M-20 -28 L0 -40 L20 -28 Z" fill="#c25a6c" ${S}/>`;
    case 'varal': return `<path d="M-30 0 V-34 M30 0 V-34" stroke="#a07a55" stroke-width="3"/><path d="M-30 -32 Q0 -22 30 -32" stroke="${INK}" stroke-width="1.4" fill="none"/>${[-22,-12,-2,8,18].map((x,i)=>`<path d="M${x} ${-29+Math.abs(x)/6} l4 8 l4 -8 Z" fill="${['#e3798a','#f2c14e','#86afcf','#86a86b','#a07bb7'][i]}" stroke="${INK}" stroke-width="1"/>`).join('')}`;
    case 'cerejeira': return arvoreSVG(0,0,'verao').replace('fill="#8fb874"','fill="#f6c3cf"').replace('stroke="#6f9a58"','stroke="#e3909f"').replace('fill="#6f9a58"','fill="#e3909f"');
    case 'balanco': return `<path d="M-18 0 L-12 -44 L12 -44 L18 0" fill="none" stroke="#a07a55" stroke-width="3.5" stroke-linejoin="round"/><path d="M-6 -44 V-14 M6 -44 V-14" stroke="${INK}" stroke-width="1.4"/><rect x="-9" y="-15" width="18" height="4" rx="2" fill="#e3798a" stroke="${INK}" stroke-width="1.4"/>`;
    case 'cogumelos': return `<g transform="translate(-8,0)"><rect x="-4" y="-16" width="8" height="16" rx="4" fill="#fbf3e3" ${S}/><path d="M-16 -14 C-16 -32 16 -32 16 -14 Z" fill="#e3606e" ${S}/><circle cx="-6" cy="-22" r="2.4" fill="#fff"/><circle cx="5" cy="-24" r="2" fill="#fff"/></g><g transform="translate(14,2) scale(.6)"><rect x="-4" y="-16" width="8" height="16" rx="4" fill="#fbf3e3" ${S}/><path d="M-16 -14 C-16 -32 16 -32 16 -14 Z" fill="#e9b24f" ${S}/></g>`;
    case 'fonte': return `<ellipse cx="0" cy="0" rx="24" ry="10" fill="#d4cabd" ${S}/><ellipse cx="0" cy="-1" rx="19" ry="7" fill="#9fc6dc"/><path d="M0 -2 V-20" stroke="#bdb3a6" stroke-width="5"/><ellipse cx="0" cy="-20" rx="8" ry="3" fill="#d4cabd" stroke="${INK}" stroke-width="1.6"/><path d="M0 -22 C-6 -32 -10 -24 -12 -14 M0 -22 C6 -32 10 -24 12 -14" stroke="#9fc6dc" stroke-width="2.2" fill="none"/>`;
    case 'cerca': return `<path d="M-30 -2 H30 M-30 -12 H30" stroke="#d9b48a" stroke-width="3.5"/>${[-28,-14,0,14,28].map(x=>`<path d="M${x} 2 V-18 l-3 -3 l3 -3 l3 3 l-3 3" fill="#fbf3e3" stroke="${INK}" stroke-width="1.6"/>`).join('')}${[-21,7,21].map(x=>`<circle cx="${x}" cy="-14" r="3" fill="#e3798a" stroke="${INK}" stroke-width="1"/>`).join('')}`;
    case 'placa': return `<path d="M0 0 V-30" stroke="#a07a55" stroke-width="4"/><rect x="-30" y="-46" width="60" height="20" rx="5" fill="#f5efe3" ${S}/><path d="M-18 -36 h36" stroke="#e3798a" stroke-width="3" stroke-linecap="round" stroke-dasharray="5 4"/>`;
  }
  return '';
}
function casteloSVG(st,n,html){
  const pedra='#e9e1d3', pedraEsc='#d3c7b5', pedraMed='#ddd2c1', telha='#e3798a', telhaEsc='#c25a6c', ouro='#f2c14e';
  const w=jan(n&&st>=2), vitral=n&&st>=5;
  const tijolos=(x,y,wd,h,dens)=>{ let g=''; for(let yy=y+7;yy<y+h-2;yy+=8){ const off=((yy-y)/8%2)*7; for(let xx=x+3+off;xx<x+wd-6;xx+=dens||14) g+=`<path d="M${xx} ${yy} h7" stroke="${pedraEsc}" stroke-width="1.2" stroke-linecap="round"/>`; } return g; };
  const ameias=(x,y,wd,cor)=>{ let g=''; for(let xx=x;xx<x+wd-4;xx+=12) g+=`<rect x="${xx}" y="${y-8}" width="8" height="9" fill="${cor||pedra}" ${S}/>`; return g; };
  const janela=(x,y,wd,h)=>`<path d="M${x} ${y+h} V${y+wd/2} A${wd/2} ${wd/2} 0 0 1 ${x+wd} ${y+wd/2} V${y+h} Z" fill="${w}" ${S}/><path d="M${x+wd/2} ${y+2} V${y+h}" stroke="${INK}" stroke-width="1.2"/>`;
  const torre=(x,y,wd,h,alta)=>{ let g=`<rect x="${x-wd/2}" y="${y-h}" width="${wd}" height="${h}" rx="3" fill="${pedra}" ${S}/>${tijolos(x-wd/2,y-h,wd,h,13)}`;
    g+=janela(x-5,y-h+18,10,15); if(h>90) g+=janela(x-5,y-h+50,10,15);
    g+=`<path d="M${x-wd/2-6} ${y-h+2} L${x} ${y-h-(alta?52:40)} L${x+wd/2+6} ${y-h+2} Z" fill="${telha}" ${S}/><path d="M${x-wd/2+2} ${y-h-4} L${x} ${y-h-(alta?50:38)}" stroke="${telhaEsc}" stroke-width="2"/>`;
    g+=`<path d="M${x-wd/2-6} ${y-h+2} H${x+wd/2+6}" stroke="${INK}" stroke-width="2.4"/>${[...Array(5)].map((_,i)=>`<circle cx="${x-wd/2-3+i*(wd+6)/4}" cy="${y-h+5}" r="2" fill="${telhaEsc}"/>`).join('')}`;
    g+=`<path d="M${x} ${y-h-(alta?52:40)} V${y-h-(alta?66:54)}" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="${y-h-(alta?66:54)}" r="2.6" fill="${ouro}" ${S}/>`;
    return g; };
  let g=`<ellipse cx="0" cy="10" rx="136" ry="60" fill="#c9b18a" ${S}/><ellipse cx="0" cy="2" rx="136" ry="57" fill="#b7cf93" stroke="#6b8f52" stroke-width="2.4"/>`;
  if(st<2){
    g+=`<path d="M-80 0 V-26 L-70 -32 L-62 -22 L-56 -30 V0 Z" fill="${pedraMed}" ${S}/>
     <path d="M-36 -10 V-64 L-24 -74 L-14 -60 L-4 -70 L6 -52 L14 -66 L30 -58 V-10 Z" fill="${pedraMed}" ${S}/>${tijolos(-34,-60,62,48,15)}
     <path d="M-10 -10 V-34 A10 10 0 0 1 10 -34 V-10" fill="#8f8378" ${S}/>
     <path d="M56 0 V-20 L64 -28 L74 -18 V0 Z" fill="${pedraMed}" ${S}/>
     <ellipse cx="-20" cy="10" rx="8" ry="4" fill="${pedraEsc}" ${S}/><ellipse cx="40" cy="14" rx="6" ry="3" fill="${pedraEsc}" ${S}/><ellipse cx="90" cy="20" rx="7" ry="3.4" fill="${pedraEsc}" ${S}/>
     <path d="M-30 -40 q6 -2 8 4 M16 -48 q5 0 6 5 M-72 -20 q4 -1 5 3" stroke="#86a86b" stroke-width="3" fill="none" stroke-linecap="round"/>
     <path d="M-50 4 q10 -8 20 0 M60 6 q8 -6 16 0" stroke="#7fa863" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    if(st===1) g+=`<path d="M-8 58 L-8 20 M8 58 L8 20" stroke="#b98a5e" stroke-width="3"/>`;
  } else {
    // caminho de pedras até o portão
    g+=`<path d="M-16 56 Q-12 30 -14 2 L14 2 Q12 30 16 56 Z" fill="#e4d6bd" stroke="#c9b18a" stroke-width="2"/>${[[0,12],[-6,24],[6,34],[-4,46]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="6" ry="3" fill="#d8c8aa"/>`).join('')}`;
    // torres de vigia (atrás das muralhas)
    if(st>=4){ g+=torre(-92,-8,34,118,false); g+=torre(92,-8,34,118,false);
      g+=`<path d="M-75 -100 L-58 -96 L-75 -90 Z" fill="${ouro}" ${S}/>`; }
    // torre central / salão do trono
    if(st>=5){
      g+=`<rect x="-24" y="-150" width="48" height="60" fill="${pedra}" ${S}/>${tijolos(-24,-150,48,60,13)}
        <circle cx="0" cy="-124" r="13" fill="${vitral?'#ffd36b':'#cfe0f0'}" ${S}/>${[0,1,2,3,4,5].map(i=>{ const a=i*Math.PI/3; return `<path d="M0 -124 L${(Math.cos(a)*13).toFixed(1)} ${(-124+Math.sin(a)*13).toFixed(1)}" stroke="${INK}" stroke-width="1.2"/>`; }).join('')}
        <circle cx="0" cy="-124" r="4" fill="${vitral?'#f6a6b4':telha}" stroke="${INK}" stroke-width="1.2"/>${[0,1,2,3,4,5].map(i=>{ const a=i*Math.PI/3+.5; return `<circle cx="${(Math.cos(a)*8.6).toFixed(1)}" cy="${(-124+Math.sin(a)*8.6).toFixed(1)}" r="2.2" fill="${['#86afcf','#b9dc4c','#f2c14e'][i%3]}" opacity="${vitral?1:.8}"/>`; }).join('')}
        <path d="M-32 -148 L0 -196 L32 -148 Z" fill="${telha}" ${S}/><path d="M-20 -156 L0 -190" stroke="${telhaEsc}" stroke-width="2.4"/>
        <path d="M-32 -148 H32" stroke="${INK}" stroke-width="2.4"/><path d="M0 -196 V-212" stroke="${INK}" stroke-width="2"/>
        <path d="M-7 -210 C-7 -216 0 -216 0 -211 C0 -216 7 -216 7 -210 C7 -205 0 -201 0 -200 C0 -201 -7 -205 -7 -210 Z" fill="${telha}" ${S}/>`;
    }
    // castelo principal (torre de menagem)
    g+=`<rect x="-40" y="-104" width="80" height="62" fill="${pedra}" ${S}/>${tijolos(-40,-104,80,62,14)}${ameias(-40,-104,84)}
      ${janela(-30,-94,13,20)}${janela(17,-94,13,20)}
      <path d="M-10 -70 h20 v8 h-20 Z" fill="${pedraMed}" ${S}/><path d="M-12 -62 h24" stroke="${INK}" stroke-width="2"/>${janela(-6,-90,12,18)}`;
    if(st>=5) g+=`<path d="M-36 -42 v-30 l7 5 l7 -5 v30 M22 -42 v-30 l7 5 l7 -5 v30" fill="${telha}" stroke="${INK}" stroke-width="1.6"/><circle cx="-29" cy="-56" r="3.4" fill="${ouro}" ${S}/><circle cx="29" cy="-56" r="3.4" fill="${ouro}" ${S}/>`;
    // muralha da frente com portão
    g+=`<rect x="-72" y="-46" width="144" height="46" fill="${pedraMed}" ${S}/>${tijolos(-72,-46,144,46,15)}${ameias(-72,-46,148,pedraMed)}
      <rect x="-80" y="-60" width="22" height="60" rx="10" fill="${pedra}" ${S}/>${ameias(-82,-60,26)}<rect x="58" y="-60" width="22" height="60" rx="10" fill="${pedra}" ${S}/>${ameias(56,-60,26)}
      ${janela(-74,-48,10,13)}${janela(64,-48,10,13)}
      <path d="M-20 0 V-26 A20 20 0 0 1 20 -26 V0 Z" fill="#8a5f3e" ${S}/><path d="M0 -46 V0 M-20 -16 H20 M-20 -30 H20" stroke="#6b4a2e" stroke-width="1.6"/>
      ${[-12,-6,6,12].map(x=>`<circle cx="${x}" cy="-8" r="1.4" fill="#4a3a2e"/>`).join('')}<path d="M-24 -26 A24 24 0 0 1 24 -26" fill="none" stroke="${pedraEsc}" stroke-width="5"/><path d="M-24 -26 A24 24 0 0 1 24 -26" fill="none" stroke="${INK}" stroke-width="1.6"/>
      <path d="M-48 -42 v22 l6 -4 l6 4 v-22 Z M36 -42 v22 l6 -4 l6 4 v-22 Z" fill="${telha}" stroke="${INK}" stroke-width="1.4"/><path d="M-45 -34 l3 -3 l3 3 l-3 3 Z M39 -34 l3 -3 l3 3 l-3 3 Z" fill="${ouro}"/>`;
    // hera (some quando o castelo fica todo restaurado)
    if(st<5) g+=`<path d="M-72 -10 q6 -10 2 -22 q-4 -8 4 -14 M70 -6 q-6 -8 -2 -18" stroke="#6f9a58" stroke-width="4" fill="none" stroke-linecap="round"/>${[[-70,-18],[-66,-30],[68,-14],[66,-22]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.4" fill="#86a86b"/>`).join('')}`;
    // jardim da rainha
    if(st>=3){
      g+=`${[[-118,8,18],[-104,24,14],[118,8,18],[104,24,14],[-56,22,12],[56,22,12]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.72}" fill="#7fa863" ${S}/><ellipse cx="${x-r*.3}" cy="${y-r*.3}" rx="${r*.4}" ry="${r*.25}" fill="#9cc27c"/>`).join('')}`;
      [[-110,2,'#e3798a'],[-100,18,'#fff'],[-60,16,'#f2c14e'],[60,16,'#e3798a'],[108,2,'#f2c14e'],[100,18,'#a07bb7'],[-122,14,'#f2a7b8'],[122,14,'#fff'],[-50,28,'#a07bb7'],[50,28,'#f2a7b8']].forEach(f=>g+=`<circle cx="${f[0]}" cy="${f[1]}" r="3.6" fill="${f[2]}" stroke="${INK}" stroke-width="1.2"/>`);
      // fonte e banquinho
      g+=`<ellipse cx="-82" cy="38" rx="20" ry="8" fill="${pedraEsc}" ${S}/><ellipse cx="-82" cy="37" rx="15" ry="5.4" fill="#9fc6dc"/><path d="M-82 36 V20" stroke="${pedraEsc}" stroke-width="4"/><ellipse cx="-82" cy="20" rx="6" ry="2.4" fill="${pedraEsc}" stroke="${INK}" stroke-width="1.4"/><path d="M-82 18 C-86 10 -90 16 -92 26 M-82 18 C-78 10 -74 16 -72 26" stroke="#9fc6dc" stroke-width="2" fill="none"/>
        <rect x="68" y="30" width="30" height="5" rx="2" fill="#b98a5e" ${S}/><rect x="68" y="24" width="30" height="4" rx="2" fill="#c99a6b" ${S}/><path d="M72 35 v5 M94 35 v5" stroke="${INK}" stroke-width="2"/>`;
    }
  }
  if(html && st<3){ const op=[.85,.55,.3][st]; g+=`<g opacity="${op}">${[[-90,-30,70,26],[40,-60,80,28],[-20,-10,110,30],[90,10,60,22],[-60,20,70,20]].map(f=>`<ellipse cx="${f[0]}" cy="${f[1]}" rx="${f[2]}" ry="${f[3]}" fill="#fbf7ef" opacity=".7"/>`).join('')}</g>`; }
  return g;
}
/* detalhes vivos do castelo (bandeirinhas tremulando, brilho na fonte, pássaros) */
function desenharCasteloVivo(c){
  const st=vila.castelo, X=CASTELO_POS.x, Y=CASTELO_POS.y;
  const bandeira=(x,y,cor,tam)=>{ c.fillStyle=cor; c.strokeStyle=INK; c.lineWidth=1.4; c.beginPath(); c.moveTo(x,y); for(let i=0;i<=6;i++){ const k=i/6; c.lineTo(x+k*tam,y+Math.sin(tempo*5+k*4+x)*2.2*k); } for(let i=6;i>=0;i--){ const k=i/6; c.lineTo(x+k*tam,y+tam*.55+Math.sin(tempo*5+k*4+x+.6)*2.2*k-k*tam*.12); } c.closePath(); c.fill(); c.stroke(); };
  if(st>=4){ bandeira(X-92,Y-8-118-54,'#f2c14e',16); bandeira(X+92,Y-8-118-54,'#86afcf',16); }
  if(st>=5){ bandeira(X,Y-212,'#e3798a',18); }
  if(st>=2&&st<4){ bandeira(X,Y-112,'#e3798a',12); }
  if(st>=3){ // gotinhas da fonte
    c.fillStyle='rgba(159,198,220,.9)'; for(let i=0;i<4;i++){ const k=((tempo*.9+i*.25)%1), lado=i%2?1:-1; c.beginPath(); c.arc(X-82+lado*k*10,Y+18-Math.sin(k*Math.PI)*8+k*8,1.4,0,6.283); c.fill(); } }
  if(castDot&&!visitando){ const y=Y-6+Math.sin(tempo*4)*3; c.fillStyle='#fbf7ef'; c.strokeStyle=INK; c.lineWidth=2; c.beginPath(); c.arc(X-46,y-40,12,0,6.283); c.fill(); c.stroke(); c.fillStyle="#e3798a"; c.beginPath(); c.moveTo(X-46,y-35); c.bezierCurveTo(X-53,y-40,X-50,y-47,X-46,y-43); c.bezierCurveTo(X-42,y-47,X-39,y-40,X-46,y-35); c.fill(); }
  if(st>=1&&NOITE<.5){ for(let i=0;i<2;i++){ const k=((tempo*.05+i*.5)%1), x=X-160+k*320, y=Y-150-Math.sin(k*Math.PI)*30-i*12, a=Math.sin(tempo*9+i)*3; c.strokeStyle=INK; c.lineWidth=1.4; c.beginPath(); c.moveTo(x-5,y+a); c.quadraticCurveTo(x-2,y-2,x,y); c.quadraticCurveTo(x+2,y-2,x+5,y+a); c.stroke(); } }
}

/* ------------------------------------------------------------------
   CACHE DE SPRITES (SVG → bitmap, uma vez só)
------------------------------------------------------------------ */
let RES=2;                      // pixels por unidade do mundo no sprite
const SPR=new Map();
function sprite(key,box,build){
  let s=SPR.get(key); if(s) return s.ok?s:null;
  const [x,y,w,h]=box;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${Math.ceil(w*RES)}" height="${Math.ceil(h*RES)}">${build()}</svg>`;
  const img=new Image();
  s={img,x,y,w,h,ok:false}; SPR.set(key,s);
  img.onload=()=>{ s.ok=true; precisaDesenhar=true; };
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  return null;
}
function desenharSprite(ctx,s,x,y,sx,sy){
  if(!s) return;
  if(sx==null){ dS(ctx,s,x+s.x,y+s.y); return; }
  ctx.save(); ctx.translate(x,y); ctx.scale(sx,sy); dS(ctx,s,s.x,s.y); ctx.restore();
}
const BOX={tree:[-40,-84,80,94],bal:[-104,-170,200,190],cat:[-28,-62,56,68],catLie:[-34,-34,66,40],bld:[-104,-126,200,160],camp:[-96,-60,192,100],castle:[-150,-222,300,292],decor:[-40,-70,80,80],sign:[-30,-54,60,62],scaf:[-50,-72,100,82]};
const ATL=new Map();
function sprArvAtlas(est,tipo,cor){
  const k=est+tipo+cor; let a=ATL.get(k); if(a) return a;
  const s=A3.img('arv_'+est); if(!s.ok) return s.erro?undefined:null;
  const w=s.img.naturalWidth/5, h=s.img.naturalHeight/5; a={img:s.img,sx:cor*w,sy:tipo*h,sw:w,sh:h,x:CXT[0],y:CXT[1],w:CXT[2],h:CXT[3]}; ATL.set(k,a); return a;
}
/* arw_<estação>: ipê, palmeira, salgueiro, araucária, jabuticabeira, bambu, bananeira e pé de fruta */
const CXW=[-34,-84,68,94];
function sprArvNova(est,k,cor){ const q='w'+est+k+cor; let a=ATL.get(q); if(a) return a; const s=A3.img('arw_'+est); if(!s.ok) return s.erro?undefined:null;
  const w=s.img.naturalWidth/5, h=s.img.naturalHeight/8; a={img:s.img,sx:cor*w,sy:k*h,sw:w,sh:h,x:CXW[0],y:CXW[1],w:CXW[2],h:CXW[3]}; ATL.set(q,a); return a; }
const tipoArv=t=>t.tipo===1?(t.fase>3?4:1):t.tipo===2?2:(t.fase>4.2?3:0);
/* desenha um sprite inteiro ou um pedaço de atlas */
function dS(c,s,x,y){ if(s.sw) c.drawImage(s.img,s.sx,s.sy,s.sw,s.sh,x,y,s.w,s.h); else c.drawImage(s.img,x,y,s.w,s.h); }
function sprArvore(t){ if(t.nova!=null) return ou(sprArvNova(NATAL?'natal':ESTACAO,t.nova,t.cor),()=>sprArvoreV(t)); return ou(sprArvAtlas(NATAL?'natal':ESTACAO,tipoArv(t),t.cor),()=>sprArvoreV(t)); }
function sprArvoreV(t){ return sprite('t'+t.tipo+t.cor+ESTACAO,BOX.tree,()=>arvoreSVG(t.tipo,t.cor)); }
function sprGato(o,fech){ const k='c'+o.cor+o.det+(o.listras?1:0)+(o.chapeu?1:0)+(o.chapeuVerde?1:0)+(o.xadrez?1:0)+(o.coroa?1:0)+(o.capacete?1:0)+(o.bufao?1:0)+(o.antenas?1:0)+(o.cachecol||'')+(o.oculos?1:0)+(o.avental||'')+(o.capa?1:0)+(o.boina?1:0)+(fech?'z':'')+'r'; return sprite(k,BOX.cat,()=>gatoSVG(o,1,fech,true)); }
function sprDeitado(o){ return sprite('L'+o.cor,BOX.catLie,()=>gatoDeitadoSVG(o)); }
const boxDe=id=>(id==='balao'||id==='casinha')?BOX.bal:BOX.bld;
const A3=window.Arte3;
/* arte nova: null enquanto baixa, desenho antigo só se a imagem falhar */
const CX3=[-104,-130,208,180], CX3A=[-104,-190,208,232], CXC=[-150,-236,300,306], CXD=[-48,-84,96,102], CXF=[-104,-80,208,130], CXT=[-30,-76,60,86];
function a3(n,b){ const s=A3.img(n); if(s.ok){ if(!s.x3){ s.x3={img:s.img,x:b[0],y:b[1],w:b[2],h:b[3]}; } return s.x3; } return s.erro?undefined:null; }
function ou(r,velho){ return r===undefined?velho():r; }
function sprConstrucao(id,f,n){ return ou(a3('b_'+id+f,(id==='balao'||id==='casinha')?CX3A:CX3),()=>sprConstrucaoV(CONSTRUCAO[id]?id:'biblioteca',f,n)); }
function sprConstrucaoV(id,f,n){ return sprite(`b${id}${f}${n?'n':''}`,boxDe(id),()=>CONSTRUCAO[id](f,n)); }
function sprHeroi(q,disf,fech){ return sprite(`h${q}${disf?1:0}${fech?'z':''}r`,ALIEN_BOX,()=>alienSVG(q,disf,fech,true)); }
function sprMural(){ return ou(a3('d_mural',CXD),sprMuralV); }
function sprMuralV(){ return sprite('mural',BOX.decor,()=>`<ellipse cx="0" cy="2" rx="26" ry="6" fill="rgba(60,50,30,.22)"/><path d="M-24 0 V-44 M24 0 V-44" stroke="#a07a55" stroke-width="4"/><rect x="-28" y="-50" width="56" height="34" rx="3" fill="#c99a6b" ${S}/><rect x="-23" y="-46" width="16" height="11" fill="#d3ecf2" stroke="${INK}" stroke-width="1" transform="rotate(-6 -15 -40)"/><rect x="-4" y="-46" width="14" height="12" fill="#fbe3ea" stroke="${INK}" stroke-width="1"/><rect x="12" y="-44" width="12" height="10" fill="#fffaf0" stroke="${INK}" stroke-width="1" transform="rotate(8 18 -39)"/><rect x="-14" y="-31" width="16" height="11" fill="#f8e6c4" stroke="${INK}" stroke-width="1" transform="rotate(4 -6 -26)"/><path d="M-30 -50 L0 -60 L30 -50" fill="#9b4a58" ${S}/>`); }
function sprAcamp(acesa,f){ return ou(a3('camp'+(acesa?f+1:0),CXF),()=>sprAcampV(acesa,f)); }
function sprAcampV(acesa,f){ return sprite(`camp${acesa?1:0}${f}`,BOX.camp,()=>bAcampamento(acesa,f)); }
function sprCastelo(st,n){ return ou(a3('cas'+st,CXC),()=>sprCasteloV(st,n)); }
function sprCasteloV(st,n){ return sprite(`cas${st}${n?'n':''}`,BOX.castle,()=>casteloSVG(st,n)); }
function sprDecor(id,n){ return id==='cerejeira'?ou(sprArvAtlas('primavera',0,2),()=>sprDecorV(id,n)):ou(a3('d_'+id,CXD),()=>sprDecorV(id,n)); }
function sprDecorV(id,n){ return sprite(`d${id}${n&&id==='lampiao'?'n':''}`,BOX.decor,()=>decorSVG(id,n)); }

/* sprites feitos direto no canvas (brilho, névoa) */
function blob(cor,r){ const c=document.createElement('canvas'); c.width=c.height=r*2; const x=c.getContext('2d'); const g=x.createRadialGradient(r,r,0,r,r,r); g.addColorStop(0,cor); g.addColorStop(1,cor.replace(/[\d.]+\)$/,'0)')); x.fillStyle=g; x.fillRect(0,0,r*2,r*2); return c; }
let GLOW=null, NEVOA=null;

/* ------------------------------------------------------------------
   MUNDO
------------------------------------------------------------------ */
let root=null, cv=null, ctx=null, DPR=1, W=0, H=0, precisaDesenhar=true;
const trees=[]; let ents=[]; const cats=[]; let visitante=null;
const view={s:1,tx:0,ty:0};
let chao=null, chaoR=-1, chaoChave='';

function montarDOM(){
  if(root) return;
  root=$('cozy-wrap');
  root.innerHTML=`
   <div id="vl-view"><canvas id="vl-cv"></canvas><div class="vl-fx" id="vl-fx"></div></div>
   <div class="vl-hud">
     <span class="vl-pill" id="vl-coin-pill">${ic('coin')}<span id="cat-coin">0</span></span>
     <span class="vl-pill">${ic('heart')}<span id="cat-hearts">0</span></span>
     <span class="vl-pill rate">+<span id="cat-rate">0</span>/s</span>
     <span class="vl-sp"></span>
     <button class="vl-round" id="vl-clima" title="clima" onclick="vlClima()">${ic('sol')}</button>
     <button class="vl-round" id="vl-som" title="música" onclick="vlSom()">${ic('music')}</button>
     <button class="vl-round" title="configurações" onclick="vlConfig()">${ic('engrenagem')}</button>
     <button class="vl-round" title="fechar" onclick="fecharJogo()">${ic('close')}</button>
   </div>
   <button class="vl-passo" id="vl-passo" onclick="vlPasso()"></button>
   <div class="vl-hint" id="vl-hint">arraste pra passear · toque nas casinhas e nos gatinhos</div>
   <div class="vl-nav">
     <button onclick="vlPainel('rainha')">${ic('book')}história<span class="vl-dot" id="vl-dot-rainha"></span></button>
     <button onclick="vlPainel('gatos')">${ic('paw')}gatinhos</button>
     <button onclick="vlCasa()">${ic('sofa')}casa</button>
     <button onclick="vlJogos()">${ic('play')}jogos</button>
     <button onclick="vlPainel('mimos')">${ic('heart')}mimos</button>
     <button onclick="vlConquistas()">${ic('trophy')}troféus<span class="vl-dot" id="vl-dot-conq"></span></button>
   </div>
   <div class="vl-lado"><button class="vl-round" title="voltar pro centro" onclick="vlCentro()">${ic('home')}</button><button class="vl-round" title="máquina de brindes" onclick="vlGarra()">${ic('garra')}<span class="n" id="vl-fichas"></span></button><button class="vl-round" title="organizar a vila" onclick="vlOrganizar()">${ic('mover')}</button></div>
   <div class="vl-evs" id="vl-evs"></div>
   <div class="vl-org" id="vl-org"><span>arraste as construções e enfeites pra onde quiser</span><div><button class="vl-btn honey" onclick="vlOrgPadrao()">lugar original</button><button class="vl-btn" onclick="vlOrgOk()">pronto</button></div></div>
   <div class="vl-sheet-bg" id="vl-sheet-bg" onclick="vlFundo()"></div>
   <div class="vl-sheet" id="vl-sheet"></div>
   <div class="vl-modal" id="vl-modal"><div class="box" id="vl-modal-box"></div></div>`;
  cv=$('vl-cv'); ctx=cv.getContext('2d',{alpha:false});
  GLOW=blob('rgba(255,214,120,.85)',64); NEVOA=blob('rgba(251,247,239,.9)',64);
  gerarArvores();
  ligarPanZoom();
  window.addEventListener('resize',()=>{ if(csAberto){ redimensionar(); } });
}
function redimensionar(){
  const v=$('vl-view'); W=v.clientWidth; H=v.clientHeight;
  DPR=Math.min(window.devicePixelRatio||1, qualidade<1?1.25:2);
  cv.width=Math.round(W*DPR); cv.height=Math.round(H*DPR); cv.style.width=W+'px'; cv.style.height=H+'px';
  const novoRES=Math.min(3,Math.max(1.5,DPR*1.25));
  if(Math.abs(novoRES-RES)>.2){ RES=novoRES; SPR.clear(); }
  chaoChave=''; aplicarView(); precisaDesenhar=true;
}
function gerarArvores(){
  const r=seeded(20251102);
  for(let gy=-160;gy<=1160;gy+=44){
    for(let gx=-200;gx<=1200;gx+=46){
      const x=gx+(r()-.5)*34+(Math.floor(gy/44)%2?23:0), y=gy+(r()-.5)*26;
      const d=dEl(x,y); if(d<165) continue;
      trees.push({x,y,d,tipo:r()<.28?1:r()<.12?2:0,cor:Math.floor(r()*5),s:.85+r()*.45,fase:r()*6.28,a:1,h:false,arvore:1});
    }
  }
  // bosques misturados: cada região tem suas espécies favoritas
  const q=seeded(4242), ESPECIE=[[0,7],[3,0],[4,7],[2,5],[1,6],[0,4],[5,3],[7,0]];
  trees.forEach(t=>{ if(t.tipo===2) return; const z=Math.floor((Math.atan2(t.y-CY,t.x-CX)+Math.PI)/6.2832*7.99), u=q(); if(u<.5) t.nova=ESPECIE[z][q()<.65?0:1]; else if(u<.6) t.nova=Math.floor(q()*8); });
}
/* o castelo é alto: árvores atrás dele ficam na camada de trás, e nenhuma nasce na frente */
const pertoCastelo=t=>Math.abs(t.x-CASTELO_POS.x)<158&&t.y>CASTELO_POS.y-64&&t.y<CASTELO_POS.y+84;
function ocultaPorOutros(t){
  if(Math.abs(t.x-CASTELO_POS.x)<190&&t.y<=CASTELO_POS.y-64) return true;
  if(Math.hypot(t.x-CASTELO_POS.x,(t.y-CASTELO_POS.y)/K*.95)<150) return true;
  if(vila.castelo>=1 && Math.abs(t.x-CX)<40 && t.y>CASTELO_POS.y && t.y<CY) return true;
  const p=proximaEstacao(); if(p && Math.hypot(t.x-p.x,(t.y-p.y)/K)<58) return true;
  return false;
}
function arvoreEscondida(t){
  if(pertoCastelo(t)) return true;
  if(t.d<R+20) return true;
  if(Math.hypot(t.x-CASTELO_POS.x,(t.y-CASTELO_POS.y)/K*.95)<150) return true;
  if(vila.castelo>=1 && Math.abs(t.x-CX)<40 && t.y>CASTELO_POS.y && t.y<CY) return true;
  const p=proximaEstacao(); if(p && Math.hypot(t.x-p.x,(t.y-p.y)/K)<58) return true;
  return false;
}
function atualizarArvores(){ const lim=Math.max(R,Ralvo)+55; trees.forEach(t=>{ t.h=arvoreEscondida(t); t.dyn=t.d<lim && !ocultaPorOutros(t); }); }

/* floresta pré-desenhada em duas camadas (atrás e na frente da vila) */
let camT=null, camF=null, camKey='', camFaltou=false, camT0=-9;
const CAM={x0:-230,x1:1230,tY0:-190,tY1:CY+12,fY0:CY-112,fY1:1185};
function refazerCamadas(){
  const k=[Math.round(Math.max(R,Ralvo)),vila.castelo,NOITE>.5?1:0,(proximaEstacao()||{}).id,RES,ESTACAO,NATAL?1:0].join('|');
  if(k===camKey) return; if(camFaltou&&camT&&tempo-camT0<.35) return; camT0=tempo;
  const FR=Math.min(1.5,RES);
  const mk=(cv,y0,y1)=>{ cv=cv||document.createElement('canvas'); cv.width=Math.ceil((CAM.x1-CAM.x0)*FR); cv.height=Math.ceil((y1-y0)*FR); cv.y0=y0; cv.hh=y1-y0; const c=cv.getContext('2d'); c.setTransform(FR,0,0,FR,-CAM.x0*FR,-y0*FR); c.clearRect(CAM.x0,y0,CAM.x1-CAM.x0,y1-y0); cv.c=c; return cv; };
  camT=mk(camT,CAM.tY0,CAM.tY1); camF=mk(camF,CAM.fY0,CAM.fY1);
  let faltou=false;
  const itens=trees.filter(t=>!t.dyn&&!t.h).map(t=>({t,y:t.y}));
  itens.push({castelo:1,y:CASTELO_POS.y-60});
  itens.sort((a,b)=>a.y-b.y);
  for(const it of itens){
    if(it.castelo){ const sp=sprCastelo(vila.castelo,NOITE>.5); if(!sp){ faltou=true; continue; } dS(camT.c,sp,CASTELO_POS.x+sp.x,CASTELO_POS.y+sp.y); const nv=NATAL&&a3('s_cas'+vila.castelo,CXC); if(nv) dS(camT.c,nv,CASTELO_POS.x+nv.x,CASTELO_POS.y+nv.y); continue; }
    const t=it.t, sp=sprArvore(t); if(!sp){ faltou=true; continue; }
    const c=t.y<CY?camT.c:camF.c;
    c.save(); c.translate(t.x,t.y); c.scale(t.s*1.12,t.s*1.12); dS(c,sp,sp.x,sp.y); c.restore();
  }
  camKey=faltou?'':k; camFaltou=faltou;
}

/* chão da ilha: pré-renderizado num canvas próprio (refeito só quando muda) */
function chaveChao(){ return Math.round(R)+'|'+ESTACOES.map(e=>estAberta(e.id)?Math.round(e.x)+','+Math.round(e.y):0).join('')+'|'+vila.castelo+(NATAL?'n':'')+ESTACAO; }
/* chão pintado: barranco, manchas de grama, trilhas de pedrinhas, praça de paralelepípedo e florzinhas */
function refazerChao(){
  const ch=chaveChao(); if(ch===chaoChave&&chao) return; chaoChave=ch;
  const pad=34, rx=R+pad, ry=R*K+pad+24, GR=Math.min(2,RES,1700/(rx*2));
  if(!chao) chao=document.createElement('canvas');
  chao.width=Math.ceil(rx*2*GR); chao.height=Math.ceil(ry*2*GR); chao.ox=CX-rx; chao.oy=CY-ry; chao.ww=rx*2; chao.hh=ry*2;
  const c=chao.getContext('2d'); c.setTransform(GR,0,0,GR,-chao.ox*GR,-chao.oy*GR);
  c.clearRect(chao.ox,chao.oy,chao.ww,chao.hh);
  const P=NATAL?{g:['#f7fafb','#eaf2f1','#dbe8e6'],b:'#c5d6d4',m:['#ffffff','#e3eeee','#d3e2e0'],t:'#a9bdb4',tr:['#d9ccb4','#efe6d3','#cdbd9f'],bar:['#c7a57c','#a98660']}
    :ESTACAO==='inverno'?{g:['#d9dda4','#cbd092','#b7be7f'],b:'#8f9a5c',m:['#e3e6b4','#c2c987','#b3ba78'],t:'#a3ab6c',tr:['#cfae7a','#ead3a5','#c39f6a'],bar:['#d6b48a','#b8936a']}
    :{g:['#d6e8b0','#c3da9b','#aacb86'],b:'#6b8f52',m:['#dcedb9','#b7d18f','#a5c67f'],t:'#93b56f',tr:['#cfae7a','#ecd8ae','#d0b283'],bar:['#d6b48a','#b8936a']};
  const r=seeded(77);
  // borda ondulada da ilha
  const borda=(dy,k)=>{ c.beginPath(); for(let i=0;i<=96;i++){ const a=i/96*6.2832, w=1+.012*Math.sin(a*9)+.009*Math.sin(a*17+1), x=CX+Math.cos(a)*(R*w+k), y=CY+dy+Math.sin(a)*(R*K*w+k*.7); i?c.lineTo(x,y):c.moveTo(x,y); } c.closePath(); };
  c.fillStyle='rgba(50,70,40,.22)'; borda(26,6); c.fill();
  borda(16,0); c.fillStyle=P.bar[1]; c.fill(); c.lineWidth=2.6; c.strokeStyle=INK; c.stroke(); borda(9,0); c.fillStyle=P.bar[0]; c.fill();
  c.save(); borda(16,0); c.clip(); c.strokeStyle='rgba(107,84,64,.28)'; c.lineWidth=1.6; for(let i=0;i<R/5;i++){ const a=.12+r()*2.9, x=CX+Math.cos(a)*R, y=CY+Math.sin(a)*R*K; c.beginPath(); c.moveTo(x,y+4); c.lineTo(x+(r()-.5)*3,y+9+r()*7); c.stroke(); } c.restore();
  const g=c.createRadialGradient(CX,CY-R*K*.2,10,CX,CY,R); g.addColorStop(0,P.g[0]); g.addColorStop(.7,P.g[1]); g.addColorStop(1,P.g[2]);
  borda(0,0); c.fillStyle=g; c.fill(); c.save(); c.clip();
  for(let i=0;i<R*.34;i++){ const a=r()*6.283, d=Math.sqrt(r())*R, x=CX+Math.cos(a)*d, y=CY+Math.sin(a)*d*K, w=14+r()*34; c.globalAlpha=.32+r()*.2; c.fillStyle=P.m[Math.floor(r()*3)]; c.beginPath(); c.ellipse(x,y,w,w*.42,0,0,6.283); c.fill(); } c.globalAlpha=1;
  // trilhas
  const trilhas=ESTACOES.filter(e=>estAberta(e.id)&&e.id!=='fogueira').map(e=>[(CX+e.x)/2+(e.y-CY)*.25,(CY+e.y)/2-(e.x-CX)*.12,e.x,e.y+14]);
  if(vila.castelo>=1) trilhas.push([CX,(CY+CASTELO_POS.y)/2,CX,CASTELO_POS.y+60]);
  c.lineCap='round'; [[P.tr[0],25],[P.tr[1],19]].forEach(([cor,lw])=>{ c.strokeStyle=cor; c.lineWidth=lw; trilhas.forEach(t=>{ c.beginPath(); c.moveTo(CX,CY+4); c.quadraticCurveTo(t[0],t[1],t[2],t[3]); c.stroke(); }); });
  trilhas.forEach(t=>{ const n=Math.floor(Math.hypot(t[2]-CX,t[3]-CY)/9); for(let k=2;k<n;k++){ const u=k/n, px=(1-u)*(1-u)*CX+2*(1-u)*u*t[0]+u*u*t[2]+(r()-.5)*13, py=(1-u)*(1-u)*(CY+4)+2*(1-u)*u*t[1]+u*u*t[3]+(r()-.5)*7; c.fillStyle=r()<.5?P.tr[2]:'rgba(255,250,236,.75)'; c.beginPath(); c.ellipse(px,py,2+r()*2.6,1.4+r()*1.5,0,0,6.283); c.fill(); } });
  // praça de paralelepípedos
  c.beginPath(); c.ellipse(CX,CY+4,78,44,0,0,6.283); c.fillStyle=P.tr[1]; c.fill(); c.strokeStyle=P.tr[0]; c.lineWidth=4; c.stroke();
  [[66,36,30],[52,28,24],[38,20,17]].forEach(([a,b,n],j)=>{ for(let i=0;i<n;i++){ const q=(i+(j%2)*.5)/n*6.283; c.fillStyle=['#e2cb9c','#f3e4c3','#dcc08d'][(i+j)%3]; c.strokeStyle='rgba(150,118,78,.45)'; c.lineWidth=1; c.beginPath(); c.ellipse(CX+Math.cos(q)*a,CY+4+Math.sin(q)*b,6.2,3.8,0,0,6.283); c.fill(); c.stroke(); } });
  // capim, flores e pedrinhas (fora das trilhas)
  const naTrilha=(x,y)=>Math.hypot(x-CX,(y-CY)/.56)<86||trilhas.some(t=>{ for(let u=.1;u<=1;u+=.09){ const px=(1-u)*(1-u)*CX+2*(1-u)*u*t[0]+u*u*t[2], py=(1-u)*(1-u)*CY+2*(1-u)*u*t[1]+u*u*t[3]; if(Math.hypot(px-x,(py-y)*1.4)<19) return true; } return false; });
  for(let i=0;i<Math.round(R*2.1);i++){
    const a=r()*6.283, d=Math.sqrt(r())*(R-10), x=CX+Math.cos(a)*d, y=CY+Math.sin(a)*d*K, z=r(); if(naTrilha(x,y)) continue;
    if(z<.62){ c.strokeStyle=P.t; c.lineWidth=1.5; c.beginPath(); c.moveTo(x-3,y-4); c.quadraticCurveTo(x-1.4,y-2,x,y); c.quadraticCurveTo(x+.2,y-4,x+.4,y-7); c.moveTo(x,y); c.quadraticCurveTo(x+2,y-2,x+3.4,y-4.4); c.stroke(); }
    else if(z<.92&&!NATAL){ const cor=['#fffaf0','#f7b3c4','#f5d774','#cdb0e4','#f7b3c4'][Math.floor(r()*5)]; for(let j=0;j<1+Math.floor(r()*3);j++){ const fx=x+(r()-.5)*12, fy=y+(r()-.5)*7; c.strokeStyle=P.t; c.lineWidth=1.1; c.beginPath(); c.moveTo(fx,fy); c.lineTo(fx,fy-4); c.stroke(); c.fillStyle=cor; for(let q=0;q<5;q++){ c.beginPath(); c.arc(fx+Math.cos(q*1.2566)*1.7,fy-5+Math.sin(q*1.2566)*1.5,1.25,0,6.283); c.fill(); } c.fillStyle='#e9a83f'; c.beginPath(); c.arc(fx,fy-5,.9,0,6.283); c.fill(); } }
    else { c.fillStyle=NATAL?'#fff':'#d8d0c2'; c.strokeStyle=NATAL?'rgba(150,175,175,.5)':'rgba(107,84,64,.45)'; c.lineWidth=1; c.beginPath(); c.ellipse(x,y,3+r()*3,2+r()*1.6,0,0,6.283); c.fill(); c.stroke(); }
  }
  c.restore(); borda(0,0); c.strokeStyle=P.b; c.lineWidth=3; c.stroke();
  // capim caindo na beirada
  c.lineWidth=2; for(let i=0;i<R*.5;i++){ const a=r()*3.1416, x=CX+Math.cos(a)*(R-1), y=CY+Math.sin(a)*(R*K-1); c.strokeStyle=NATAL?'#fff':P.b; c.beginPath(); c.moveTo(x,y); c.lineTo(x+(r()-.5)*4,y+3+r()*5); c.stroke(); }
}

/* entidades fixas (construções, enfeites, castelo) — refeitas quando o estado muda */
function montarMundo(){
  if(!cv) return;
  aplicarPos(); aplicarLooks();
  Ralvo=raioAlvo(); if(!R) R=Ralvo;
  ents=[];
  ents.push({tipo:'castelo',x:CASTELO_POS.x,y:CASTELO_POS.y-60,ax:CASTELO_POS.x,ay:CASTELO_POS.y,act:'castelo',box:[-130,-170,260,220]});
  if(obras.castelo) ents.push({tipo:'obra',x:CASTELO_POS.x,y:CASTELO_POS.y+40,ax:CASTELO_POS.x,ay:CASTELO_POS.y+40,box:BOX.scaf});
  const prox=proximaEstacao();
  ESTACOES.forEach(e=>{
    const aberta=estAberta(e.id);
    if(e.id==='fogueira'){
      ents.push({tipo:'camp',id:e.id,mk:null,x:e.x,y:e.y,ax:e.x,ay:e.y,act:aberta?'est:fogueira':(e===prox?'abrir:fogueira':'praca'),box:[-80,-50,160,80]});
      if(!aberta && e===prox && !obras.fogueira) ents.push({tipo:'placa',x:e.x+44,y:e.y-4,ax:e.x+44,ay:e.y-4,act:'abrir:fogueira',box:BOX.sign,hit:[-46,-74,92,96]});
      if(obras.fogueira) ents.push({tipo:'obra',x:e.x,y:e.y,ax:e.x,ay:e.y,act:'abrir:'+e.id,box:BOX.scaf});
    } else if(!aberta){
      if(e!==prox) return;
      if(obras[e.id]) ents.push({tipo:'obra',x:e.x,y:e.y,ax:e.x,ay:e.y,act:'abrir:'+e.id,box:BOX.scaf});
      else ents.push({tipo:'placa',x:e.x,y:e.y,ax:e.x,ay:e.y,act:'abrir:'+e.id,box:BOX.sign,hit:[-46,-74,92,96]});
    } else ents.push({tipo:'bld',id:e.id,mk:e.id,x:e.x,y:e.y,ax:e.x,ay:e.y,act:'est:'+e.id,box:[-70,-110,140,130],pop:0});
  });
  DECORS.forEach((d,i)=>{ if(i<vila.decor && d.d<R-10) ents.push({tipo:'decor',id:d.id,mk:'d:'+d.id,x:d.x,y:d.y,ax:d.x,ay:d.y,box:BOX.decor}); });
  { const L=EXTRAS.lar, Q=EXTRAS.garra; if(perfil&&(vila.pos.lar||dEl(L.x,L.y)<Ralvo-46)) ents.push({tipo:'lar',mk:'lar',x:L.x,y:L.y,ax:L.x,ay:L.y,act:'lar',box:[-64,-108,128,122]}); if(perfil&&(vila.pos.garra||dEl(Q.x,Q.y)<Ralvo-14)) ents.push({tipo:'garra',mk:'garra',x:Q.x,y:Q.y,ax:Q.x,ay:Q.y,act:'garra',box:[-28,-92,56,100]}); }
  if(perfil && (vila.cap.includes(1)||capDisponivel(2))) ents.push({tipo:'mural',mk:'mural',x:EXTRAS.mural.x,y:EXTRAS.mural.y,ax:EXTRAS.mural.x,ay:EXTRAS.mural.y,act:'mural',box:[-30,-62,60,66]});
  if(NATAL&&!visitando) ents.push({tipo:'natal',mk:'natal',x:EXTRAS.natal.x,y:EXTRAS.natal.y,ax:EXTRAS.natal.x,ay:EXTRAS.natal.y,act:'natal',box:[-46,-140,92,150]});
  if(NATAL) [['boneco',424,512],['boneco',800,590],['presentes',622,500]].forEach(([id,x,y])=>{ if(dEl(x,y)<Ralvo-20) ents.push({tipo:'decor',id,x,y,ax:x,ay:y,box:BOX.decor}); });
  // gatinhos: mantém posições dos que já existem
  const antigos=new Map(cats.map(c=>[c.chave,c]));
  cats.length=0;
  ESTACOES.forEach(e=>{ if(estAberta(e.id)){ const k='e'+e.id; const casa={x:e.x+e.work.dx,y:e.y+e.work.dy}; const o={...e.gato,estacao:e.id,casa,falas:e.falas,acao:e.work.acao,pers:e.pers}, g=antigos.get(k); if(g){ g.o=o; if(g.estado==='work'&&!g.alvo){ g.x=casa.x; g.y=casa.y; } cats.push(g); } else cats.push(novoGato(k,o)); } });
  vila.adotados.forEach((a,i)=>{ const k='a'+i, o=objAdotado(a,i), g=antigos.get(k); if(g){ g.o=o; cats.push(g); } else cats.push(novoGato(k,o)); });
  const re=(k,o,pos)=>{ const c=antigos.get(k); if(c){ c.o=o; return c; } const g=novoGato(k,o); if(pos){ g.x=pos.x; g.y=pos.y; } return g; };
  if(vila.castelo>=1){ const semCoroa=leu('rainha'); cats.push(re('rainha',{nome:'Rainha Mimosa',cor:'#fffdf8',det:'#efe2d4',coroa:semCoroa?0:1,antenas:semCoroa?1:0,capa:1,parado:1,falas:falasRainha(),escala:1.15},{x:CASTELO_POS.x+34,y:CASTELO_POS.y+28})); }
  if(perfil){
    const dono=visitando?outroDe(perfil):perfil, hosp=outroDe(dono);
    cats.push(re('eu',{nome:HEROIS[dono].nome,heroi:dono,disf:!revelado(),falas:visitando?falasParceiro():falasEu(),vel:30},{x:CX-40,y:CY+30}));
    if(visitando || (leu('feira') && parceiro)) cats.push(re('par',{nome:HEROIS[hosp].nome,heroi:hosp,disf:!revelado(),falas:visitando?falasEu():falasParceiro(),parceiro:visitando?0:1},{x:CX+50,y:CY+26}));
  }
  if(visitante) cats.push(visitante);
  evGatos.forEach(g=>cats.push(g));
  atualizarArvores();
  precisaDesenhar=true;
}
function objAdotado(a,i){ const J=JEITOS[a.j||0], P=a.pr&&VR.PROF[a.pr]; return {nome:a.nome,raca:a.c,sexo:a.s,adot:i,prof:a.pr||null,v:a.v||(P?{ch:P.ch,ro:P.ro,rp:P.rp,co:P.co}:{}),falas:P?P.falas.concat(J.falas):J.falas,pers:J.p}; }
/* roupas escolhidas (as minhas e as do outro jogador) entram na arte */
function aplicarLooks(){ const T=A3.VESTE; for(const k in T) delete T[k]; for(const k in vila.looks) if(k!=='eu') T[k]=vila.looks[k];
  if(!perfil) return; const dono=visitando?outroDe(perfil):perfil, hosp=outroDe(dono), L=vila.looks.eu, O=visitando?(minhaVila&&minhaVila.looks.eu):(parceiroDados&&parceiroDados.looks&&parceiroDados.looks.eu);
  if(L){ T[dono]=T[dono+'d']=L; } if(O){ T[hosp]=T[hosp+'d']=limparLook(O); } }
function novoGato(chave,o){
  const p=o.casa?{...o.casa}:pontoLivre();
  return {chave,o,x:p.x,y:p.y,alvo:null,espera:o.casa?8+Math.random()*20:1+Math.random()*4,dir:1,estado:o.casa?'work':'idle',fase:Math.random()*6.28,pulo:0,blink:3+Math.random()*4,fala:null,
    anim:null,emo:null,squash:0,alegria:0,corre:false,poeira:0,rabo:Math.random()*6};
}
function pontoLivre(){
  for(let i=0;i<30;i++){ const a=Math.random()*6.283, r=Math.sqrt(Math.random())*(R-40); const x=CX+Math.cos(a)*r, y=CY+Math.sin(a)*r*K; if(dEl(x,y)<R-34) return {x,y}; }
  return {x:CX,y:CY+30};
}
/* pequenas ações de quem está à toa: sentar, espreguiçar, lamber a pata, olhar em volta, pular de alegria, rolar */
const ANIMS_IDLE=[['sentar',5],['espreguicar',1.6],['lamber',2.4],['olhar',2.2],['pulinho',1],['rolar',1.3],['sentar',2.6]];
const EMOS=['coracao','nota','peixe','estrela','pontos','risada','flor'];
function emo(c,tipo,t){ c.emo={tipo,t:t||1.8}; }
function iniciarAnim(c){
  const pers=c.o.pers||'';
  let pool=ANIMS_IDLE;
  if(/dorminhoco|preguiçoso/.test(pers)) pool=[['sentar',4],['espreguicar',2],['bocejo',2]];
  if(/brincalhão|animad|filhot/.test(pers)) pool=[['pulinho',1],['rolar',1.3],['pulinho',1],['olhar',1.6],['correr',0]];
  if(/tímido/.test(pers)) pool=[['sentar',3],['olhar',2.4],['lamber',2.4]];
  if(NOITE>.5&&!c.o.heroi&&Math.random()<.5){ c.anim={tipo:'dormir',t:0,d:9+Math.random()*14}; return; }
  const [tipo,d]=pool[Math.floor(Math.random()*pool.length)];
  if(tipo==='correr'){ c.corre=true; c.alvo=pontoLivre(); c.estado='walk'; return; }
  c.anim={tipo,t:0,d};
  if(tipo==='pulinho'){ c.pulo=1; if(Math.random()<.5) emo(c,'nota',1.2); }
  if(tipo==='bocejo') emo(c,'zz',2);
}
/* dois gatinhos à toa e pertinho: param, se olham e "conversam" com balõezinhos */
function puxarPapo(c){
  if(c.o.parado||c.o.visit||c.alvo||c.papo) return false;
  for(const d of cats){
    if(d===c||d.alvo||d.papo||d.o.parado||d.o.visit||d.estado==='work') continue;
    const dist=Math.hypot(d.x-c.x,(d.y-c.y)/K); if(dist>70||dist<14) continue;
    if(c.ev||d.ev) continue;
    const casal=(c.o.heroi&&d.o.heroi);
    const falando=cats.filter(x=>x.papo&&x.papo.rot).length, rot=falando<4&&Math.random()<.75?escolherRoteiro(c,d,casal):null;
    c.papo={com:d,t:0,d:rot?rot.length*2.3+.4:casal?6:4.5,vez:0,rot}; d.papo={com:c,t:0,d:c.papo.d,vez:1,rot};
    c.dir=d.x>c.x?1:-1; d.dir=-c.dir; c.anim=d.anim=null;
    return true;
  }
  return false;
}
function moverGatos(dt){
  cats.forEach(c=>{
    c.fase+=dt; c.rabo+=dt*(c.alvo?(c.corre?3:1.8):c.alegria>0?3.2:1);
    if(c.pulo>0){ c.pulo=Math.max(0,c.pulo-dt*2.2); if(c.pulo===0) c.squash=1; }
    if(c.squash>0) c.squash=Math.max(0,c.squash-dt*5);
    if(c.alegria>0) c.alegria=Math.max(0,c.alegria-dt);
    c.blink-=dt; if(c.blink<-.14) c.blink=2.5+Math.random()*4;
    if(c.fala){ c.fala.t-=dt; if(c.fala.t<=0) c.fala=null; }
    if(c.emo){ c.emo.t-=dt; if(c.emo.t<=0) c.emo=null; }
    if(c.anim){ c.anim.t+=dt; if(c.anim.t>=c.anim.d) c.anim=null; }
    if(c.papo){
      const P=c.papo; P.t+=dt;
      if(P.rot){ const n=Math.floor(P.t/2.3); if(n!==P.ult&&n<P.rot.length){ P.ult=n; if(n%2===P.vez){ c.fala={txt:P.rot[n],t:2.25}; if(Math.random()<.35) c.pulo=.6; } } }
      const passo=P.rot?P.ult:Math.floor(P.t/1.1);
      if(passo!==P.ult){ P.ult=passo; if(passo%2===P.vez && P.t<P.d-.6){ const casal=c.o.heroi&&P.com.o&&P.com.o.heroi; emo(c,casal?(Math.random()<.6?'coracao':'risada'):EMOS[Math.floor(Math.random()*EMOS.length)],1); if(Math.random()<.3) c.pulo=.7; } }
      if(P.t>=P.d){ c.papo=null; c.espera=1+Math.random()*3; if(c.o.heroi&&P.com.o.heroi&&Math.random()<.5) emo(c,'coracao',1.4); }
      return;
    }
    if(c.o.parado){ if(!c.anim&&Math.random()<dt*.12) c.anim={tipo:Math.random()<.5?'olhar':'aceno',t:0,d:2}; return; }
    if(c.alvo){
      const dx=c.alvo.x-c.x, dy=c.alvo.y-c.y, dist=Math.hypot(dx,dy), v=(c.vel||c.o.vel||24)*(c.corre?2.4:1)*dt;
      if(dist<=v){ c.x=c.alvo.x; c.y=c.alvo.y; c.alvo=null; if(c.corre){ c.corre=false; c.squash=1; }
        if(c.o.casa && Math.hypot(c.x-c.o.casa.x,c.y-c.o.casa.y)<2){ c.estado='work'; c.espera=15+Math.random()*25; c.dir=1; }
        else { c.estado='idle'; c.espera=c.o.visit?999:2+Math.random()*5; if(!c.o.visit&&Math.random()<.55) iniciarAnim(c); }
      } else { c.x+=dx/dist*v; c.y+=dy/dist*v; c.dir=dx<0?-1:1;
        c.poeira-=dt; if(c.poeira<=0){ c.poeira=c.corre?.12:.42; if(NOITE<.6&&fumacas.length<60) fumacas.push({x:c.x-c.dir*6,y:c.y,r:c.corre?2.4:1.6,vida:.6,t:0,vx:-c.dir*.6,poeira:1}); } }
    } else if(!c.o.visit){
      c.espera-=dt;
      if(c.estado==='idle' && !c.anim && Math.random()<dt*.5 && puxarPapo(c)) return;
      if(c.estado==='idle' && !c.anim && Math.random()<dt*.35) iniciarAnim(c);
      if(c.espera<=0 && !c.anim){
        c.alvo=c.o.casa?(c.estado==='work'?(Math.random()<.5?{x:CX+(Math.random()-.5)*100,y:CY+18+(Math.random()-.5)*34}:pontoLivre()):{...c.o.casa}):pontoLivre();
        c.estado='walk'; c.corre=!c.o.casa&&Math.random()<.12;
      }
    }
  });
}
/* rabo desenhado à parte, balançando (coordenadas do sprite, âncora nos pés) */
function rabo(c,cor,ang,alien){
  const bx=alien?10:9, by=-4, P=alien?[[21,-4],[23,-14],[18,-21]]:[[20,-4],[22,-14],[17,-20]];
  const r=(p,k)=>{ const x=p[0]-bx, y=p[1]-by, a=ang*k, ca=Math.cos(a), sa=Math.sin(a); return [bx+x*ca-y*sa, by+x*sa+y*ca]; };
  const p1=r(P[0],.35), p2=r(P[1],.75), p3=r(P[2],1);
  c.lineCap='round'; c.beginPath(); c.moveTo(bx,by); c.bezierCurveTo(p1[0],p1[1],p2[0],p2[1],p3[0],p3[1]);
  c.strokeStyle=INK; c.lineWidth=7.5; c.stroke(); c.strokeStyle=cor; c.lineWidth=4.5; c.stroke();
}
function corDe(o){ return o.heroi?window.peloAlien(o.heroi,o.disf):o.cor; }
/* desenha um gatinho parado em qualquer lugar (com rabo balançando) */
function gatoEm(c,o,x,y,esc,t){
  if(o.capacete&&A3.trabalho(c,'obra',t/3,x-6,y+8,{esc:1})) return;
  if(A3.gato(c,A3.idDe(o),A3.quadro('senta',t),x,y,{esc:esc*1.08})) return;
  const sp=o.heroi?sprHeroi(o.heroi,o.disf,false):sprGato(o,false); if(!sp) return;
  c.save(); c.translate(x,y); c.scale(esc,esc); rabo(c,corDe(o),Math.sin(t)*.22,!!o.heroi); c.drawImage(sp.img,sp.x,sp.y,sp.w,sp.h); c.restore();
}
function desenharEmo(c,x,y,tipo,a){
  c.globalAlpha=a; c.fillStyle='#fffdf8'; c.strokeStyle=INK; c.lineWidth=1.6;
  c.beginPath(); c.arc(x,y,10,0,6.283); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x-3,y+9); c.lineTo(x-5,y+14); c.lineTo(x+2,y+9.6); c.fill(); c.stroke(); c.fillRect(x-3.6,y+7,6,3);
  c.fillStyle=INK; c.strokeStyle=INK; c.lineWidth=1.6; c.lineCap='round';
  if(tipo==='coracao'){ c.fillStyle='#e3798a'; c.beginPath(); c.moveTo(x,y+4); c.bezierCurveTo(x-7,y-1,x-4,y-7,x,y-3); c.bezierCurveTo(x+4,y-7,x+7,y-1,x,y+4); c.fill(); }
  else if(tipo==='nota'){ c.beginPath(); c.arc(x-2,y+3,2.6,0,6.283); c.fill(); c.fillRect(x,y-6,1.6,9); c.fillRect(x,y-6,5,1.8); }
  else if(tipo==='peixe'){ c.fillStyle='#86afcf'; c.beginPath(); c.ellipse(x-1,y,5,3,0,0,6.283); c.fill(); c.beginPath(); c.moveTo(x+3,y); c.lineTo(x+7,y-3); c.lineTo(x+7,y+3); c.fill(); }
  else if(tipo==='estrela'){ c.fillStyle='#f2c14e'; c.beginPath(); for(let i=0;i<10;i++){ const r=i%2?2.6:6, a=-Math.PI/2+i*Math.PI/5; c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r); } c.fill(); }
  else if(tipo==='pontos'){ [-4,0,4].forEach(d=>{ c.beginPath(); c.arc(x+d,y,1.4,0,6.283); c.fill(); }); }
  else if(tipo==='risada'){ c.beginPath(); c.arc(x,y-1,5,.15*Math.PI,.85*Math.PI); c.stroke(); c.beginPath(); c.moveTo(x-4,y-4); c.lineTo(x-2,y-3); c.moveTo(x+4,y-4); c.lineTo(x+2,y-3); c.stroke(); }
  else if(tipo==='flor'){ c.fillStyle='#f2a7b8'; for(let i=0;i<5;i++){ const a=i*1.2566; c.beginPath(); c.arc(x+Math.cos(a)*3.4,y+Math.sin(a)*3.4,2.4,0,6.283); c.fill(); } c.fillStyle='#f2c14e'; c.beginPath(); c.arc(x,y,1.8,0,6.283); c.fill(); }
  else if(tipo==='zz'){ c.font='800 9px Fredoka, sans-serif'; c.textAlign='center'; c.fillText('zZ',x,y+3); }
  else if(tipo==='exclama'){ c.fillRect(x-1,y-6,2.2,8); c.fillRect(x-1,y+3.4,2.2,2.2); }
  c.globalAlpha=1;
}

/* ------------------------------------------------------------------
   DESENHO DO QUADRO
------------------------------------------------------------------ */
let tempo=0;
const flutuantes=[]; const fumacas=[]; const parts=[];
function ftxt(x,y,txt,cls){ flutuantes.push({x,y,txt,cor:cls==='h'?'#c25a6c':'#a0711f',t:0}); }
function noite(){ if(window.__noite!=null) return window.__noite; const d=new Date(), h=d.getHours()+d.getMinutes()/60; return h<6||h>=19?1:h<7?1-(h-6):h>=18?h-18:0; }
let NOITE=0;

function desenhar(){
  const c=ctx, s=view.s;
  const n=NOITE>.5;
  c.setTransform(DPR,0,0,DPR,0,0);
  c.fillStyle=NATAL?'#c3d3cf':'#7c9a63'; c.fillRect(0,0,W,H);
  c.setTransform(DPR*s,0,0,DPR*s,DPR*view.tx,DPR*view.ty);
  // área visível no mundo (pra culling)
  const vx0=-view.tx/s-90, vy0=-view.ty/s-120, vx1=vx0+W/s+180, vy1=vy0+H/s+240;
  // chão
  refazerChao();
  c.drawImage(chao,chao.ox,chao.oy,chao.ww,chao.hh);
  refazerCamadas();
  c.drawImage(camT,CAM.x0,camT.y0,CAM.x1-CAM.x0,camT.hh);
  if(!A3.img('cas'+vila.castelo).ok) desenharCasteloVivo(c);
  // ponte
  if(vila.castelo>=1){ const y0=CASTELO_POS.y+44, y1=CY-R*K+8; if(y1>y0){ c.fillStyle='rgba(163,122,85,.35)'; c.fillRect(CX-26,y0,52,y1-y0); for(let y=y0;y<y1;y+=9){ c.fillStyle='#c99a6b'; c.fillRect(CX-22,y,44,7); c.strokeStyle=INK; c.lineWidth=1.2; c.strokeRect(CX-22,y,44,7); } } }
  if(ORG.on) desenharOrg(c);
  // lista ordenada por profundidade
  const lista=[];
  for(const t of trees){
    if(!t.dyn) continue;
    const alvo=t.h?0:1; if(t.a!==alvo){ t.a+= (alvo-t.a)*.12; if(Math.abs(t.a-alvo)<.02) t.a=alvo; }
    if(t.a<=0.01) continue;
    if(t.x<vx0||t.x>vx1||t.y<vy0||t.y>vy1+60) continue;
    lista.push(t);
  }
  for(const e of ents){ if(e.ax+e.box[0]>vx1||e.ax+e.box[0]+e.box[2]<vx0||e.ay+e.box[1]>vy1||e.ay+e.box[1]+e.box[3]<vy0) continue; lista.push(e); }
  if(!ORG.on) for(const g of cats) lista.push(g);
  if(!ORG.on) for(const q of evItens) if(!q.pego) lista.push(q);
  lista.sort((a,b)=>a.y-b.y);
  for(const o of lista){
    if(o.arvore){
      const sp=sprArvore(o); if(!sp) continue;
      c.globalAlpha=o.a;
      const ang=Math.sin(tempo*1.1+o.fase)*.018;
      c.save(); c.translate(o.x,o.y); c.rotate(ang); c.scale(o.s*1.12*(2-o.a),o.s*1.12*(2-o.a)); dS(c,sp,sp.x,sp.y); c.restore();
      c.globalAlpha=1; continue;
    }
    if(o.item){ desenharItem(c,o); continue; }
    if(o.chave){ desenharGato(c,o); continue; }
    desenharEnt(c,o,n);
  }
  c.drawImage(camF,CAM.x0,camF.y0,CAM.x1-CAM.x0,camF.hh);
  // fumaça
  for(const f of fumacas){ c.globalAlpha=Math.max(0,(f.poeira?.45:.65)*(1-f.t/f.vida)); c.fillStyle=f.poeira?'#e9dcc0':'#fff'; c.beginPath(); c.arc(f.x,f.y,f.r,0,6.283); c.fill(); }
  c.globalAlpha=1;
  // névoa do castelo
  if(vila.castelo<3){ const op=[.9,.6,.32][vila.castelo]; c.globalAlpha=op; [[-90,-30,1.3],[40,-60,1.5],[-20,-10,1.9],[90,10,1.1],[-60,20,1.2]].forEach((f,i)=>{ const dx=Math.sin(tempo*.25+i)*14; const sz=f[2]*110; c.drawImage(NEVOA,CASTELO_POS.x+f[0]+dx-sz/2,CASTELO_POS.y+f[1]-sz*.3,sz,sz*.6); }); c.globalAlpha=1; }
  // noite: tinta + brilhos
  c.setTransform(DPR,0,0,DPR,0,0);
  if(NOITE>0){ c.fillStyle=`rgba(40,46,110,${(NOITE*.36).toFixed(3)})`; c.fillRect(0,0,W,H); }
  c.setTransform(DPR*s,0,0,DPR*s,DPR*view.tx,DPR*view.ty);
  if(NOITE>.3){
    c.globalCompositeOperation='lighter'; c.globalAlpha=Math.min(1,NOITE);
    const brilho=(x,y,r)=>c.drawImage(GLOW,x-r,y-r,r*2,r*2);
    if(estAberta('fogueira')){ c.globalAlpha=.75*Math.min(1,NOITE); brilho(CX,CY-10,62+Math.sin(tempo*9)*4); c.globalAlpha=Math.min(1,NOITE); }
    c.globalAlpha=.42*Math.min(1,NOITE); ents.forEach(e=>{ if(e.tipo==='bld'){ const l=a3('n_'+e.id+faseDe(estLvl(e.id)),(e.id==='balao'||e.id==='casinha')?CX3A:CX3); if(l){ c.globalAlpha=Math.min(1,NOITE)*(.86+.06*Math.sin(tempo*2+e.x)); dS(c,l,e.x+l.x,e.y+l.y); c.globalAlpha=.42*Math.min(1,NOITE); } } if(e.tipo==='decor'&&e.id==='lampiao') brilho(e.x,e.y-52,30); if(e.tipo==='natal'){ c.globalAlpha=.55*NOITE; brilho(e.x,e.y-60,74); c.globalAlpha=.42*NOITE; } }); c.globalAlpha=Math.min(1,NOITE);
    if(vila.castelo>=3){ const l=a3('cas'+vila.castelo+'_n',CXC); if(l) dS(c,l,CASTELO_POS.x+l.x,CASTELO_POS.y+l.y); }
    for(const p of parts) if(p.tipo==='vaga'){ const a=.5+.5*Math.sin(tempo*3+p.f); c.globalAlpha=a*NOITE; brilho(p.x,p.y,6); }
    c.globalCompositeOperation='source-over'; c.globalAlpha=1;
  }
  // borboletas (dia)
  if(NOITE<.5) for(const p of parts) if(p.tipo==='borb'){ const fl=Math.abs(Math.sin(tempo*14+p.f)); c.fillStyle=p.cor; c.strokeStyle=INK; c.lineWidth=1; c.beginPath(); c.ellipse(p.x-3*fl,p.y,3.5*fl+.5,4,0,0,6.283); c.ellipse(p.x+3*fl,p.y,3.5*fl+.5,4,0,0,6.283); c.fill(); c.stroke(); }
  // textos flutuando e balões de fala
  c.textAlign='center'; c.lineJoin='round';
  for(const f of flutuantes){ const k=f.t/1.3; c.globalAlpha=k<.15?k/.15:1-Math.max(0,(k-.5)/.5); c.font='700 15px Fredoka, Nunito, sans-serif'; c.lineWidth=4; c.strokeStyle='#fbf7ef'; c.strokeText(f.txt,f.x,f.y-k*34); c.fillStyle=f.cor; c.fillText(f.txt,f.x,f.y-k*34); }
  c.globalAlpha=1;
  if(!ORG.on){ for(const g of cats) if(g.pedido&&!g.fala) desenharPedido(c,g);
  for(const g of cats) if(g.ev&&!g.fala) marcaEv(c,g);
  desenharSeta(c);
  for(const g of cats) if(g.fala) desenharFala(c,g); }
  c.setTransform(DPR,0,0,DPR,0,0); desenharClima(c);
}
function desenharEnt(c,e,n){
  switch(e.tipo){
    case 'castelo': break; // já está na camada da floresta
    case 'rainha': { const sp=null; if(sp){ c.save(); c.translate(e.ax,e.ay); const b=1+Math.sin(tempo*2)*.02; c.scale(1.15,1.15*b); c.drawImage(sp.img,sp.x,sp.y,sp.w,sp.h); c.restore(); }
      if(cartasNovas().length){ const y=e.ay-80+Math.sin(tempo*4)*3; c.fillStyle='#fbf7ef'; c.strokeStyle=INK; c.lineWidth=2; c.beginPath(); c.arc(e.ax,y,14,0,6.283); c.fill(); c.stroke(); c.fillStyle='#fffaf0'; c.fillRect(e.ax-8,y-5,16,11); c.strokeRect(e.ax-8,y-5,16,11); c.fillStyle='#e3798a'; c.beginPath(); c.arc(e.ax,y+1,3,0,6.283); c.fill(); } break; }
    case 'bld': {
      const f=faseDe(estLvl(e.id)); const sp=sprConstrucao(e.id,f,n);
      if(e.pop>0){ e.pop=Math.max(0,e.pop-.03); const k=1-e.pop; const sc=k<1?.3+.7*k+Math.sin(k*3.14)*.15:1; desenharSprite(c,sp,e.ax,e.ay,sc,sc); }
      else if(e.squish>0){ e.squish=Math.max(0,e.squish-.06); const q=Math.sin(e.squish*3.14)*.06; desenharSprite(c,sp,e.ax,e.ay,1+q,1-q); }
      else desenharSprite(c,sp,e.ax,e.id==='balao'?e.ay+Math.sin(tempo*1.2)*3:e.ay);
      if(NATAL){ const nv=a3('s_'+e.id+f,(e.id==='balao'||e.id==='casinha')?CX3A:CX3); if(nv&&!(e.pop>0)) dS(c,nv,e.ax+nv.x,(e.id==='balao'?e.ay+Math.sin(tempo*1.2)*3:e.ay)+nv.y); }
      desenharExtras(c,e); break; }
    case 'camp': {
      const ac=estAberta('fogueira'), f=faseDe(estLvl('fogueira'));
      desenharSprite(c,sprAcamp(ac,ac?f:0),e.ax,e.ay);
      if(ac) chama(c,e.ax,e.ay-2); break; }
    case 'placa': { const b=Math.sin(tempo*3)*2.5; desenharSprite(c,ou(a3('d_sinal',CXD),()=>sprite('placa',BOX.sign,placaSVG)),e.ax,e.ay+b-2); break; }
    case 'obra': { desenharSprite(c,ou(a3('d_obra',CXD),()=>sprite('andaime',BOX.scaf,andaimeSVG)),e.ax,e.ay,1.15,1.15);
      gatoEm(c,{cor:'#f2c78f',det:'#c9a072',listras:1,capacete:1},e.ax+22,e.ay+12,.8,tempo*3);
      if(Math.random()<.05) ftxt(e.ax+30,e.ay-40,'toc!',''); break; }
    case 'decor': desenharSprite(c,sprDecor(e.id,n),e.ax,e.ay); break;
    case 'natal': { const sp=a3('natal_arv',[-60,-160,120,186]); if(sp) desenharSprite(c,sp,e.ax,e.ay,.92,.92); for(let i=0;i<9;i++){ const k=.5+.5*Math.sin(tempo*3+i*1.7); if(k>.55){ const h=20+i*12, w=(1-h/150)*34; c.globalAlpha=(k-.5)*1.7; c.fillStyle='#fff6c8'; const px=e.ax+Math.sin(i*2.4)*w, py=e.ay-h; c.beginPath(); c.moveTo(px,py-4); c.lineTo(px+1.2,py-1.2); c.lineTo(px+4,py); c.lineTo(px+1.2,py+1.2); c.lineTo(px,py+4); c.lineTo(px-1.2,py+1.2); c.lineTo(px-4,py); c.lineTo(px-1.2,py-1.2); c.fill(); c.globalAlpha=1; } } break; }
    case 'mural': desenharSprite(c,sprMural(),e.ax,e.ay); break;
    case 'lar': { const sp=a3('d_lar',[-74,-118,148,136]); if(sp){ desenharSprite(c,sp,e.ax,e.ay,.94,.94); const nv=NATAL&&a3('s_lar',[-74,-118,148,136]); if(nv) desenharSprite(c,nv,e.ax,e.ay,.94,.94); } if(Math.random()<.02&&!ORG.on) fumacas.push({x:e.x+24,y:e.y-104,r:3,vida:2.4,t:0,vx:.4}); break; }
    case 'garra': { const sp=a3('d_garra',[-36,-100,72,112]); if(sp){ desenharSprite(c,sp,e.ax,e.ay,.86,.86); const nv=NATAL&&a3('s_garra',[-36,-100,72,112]); if(nv) desenharSprite(c,nv,e.ax,e.ay,.86,.86); } if(vila.fichas>0&&!visitando&&!ORG.on){ const y=e.ay-98+Math.sin(tempo*3)*2.5, si=sprite('icf',[0,0,24,24],()=>inner(ICON.ficha)); if(si) c.drawImage(si.img,e.ax-10,y-10,20,20); } break; }
  }
}
function chama(c,x,y){
  const t=tempo*9;
  c.fillStyle='#f4a35c'; c.strokeStyle='#c25a3c'; c.lineWidth=2;
  c.beginPath(); c.moveTo(x-12,y); c.bezierCurveTo(x-16,y-16+Math.sin(t)*2,x-6,y-22,x-3+Math.sin(t*1.3)*2,y-34+Math.sin(t)*3); c.bezierCurveTo(x+2,y-26,x+6,y-30,x+6+Math.sin(t*.8)*2,y-40+Math.cos(t)*3); c.bezierCurveTo(x+14,y-28,x+18,y-16,x+12,y); c.closePath(); c.fill(); c.stroke();
  c.fillStyle='#f2c14e'; c.beginPath(); c.moveTo(x-6,y); c.bezierCurveTo(x-8,y-10,x-2,y-14,x+Math.sin(t*1.7)*2,y-22); c.bezierCurveTo(x+4,y-14,x+8,y-12,x+6,y); c.closePath(); c.fill();
}
/* detalhes animados de cada construção */
function desenharExtras(c,e){
  const d=estDef(e.id);
  if(e.id==='pesca'){ // brilho na água
    c.strokeStyle='rgba(255,255,255,.8)'; c.lineWidth=1.6; const o=Math.sin(tempo*1.5)*4;
    c.beginPath(); c.moveTo(e.x-70+o,e.y+14); c.quadraticCurveTo(e.x-64+o,e.y+11,e.x-58+o,e.y+14); c.stroke();
  }
  if(e.id==='cinema'){ // filminho no telão: os dois olhando a lua, correndo na chuva e a valsa
    const x=e.x-45, y=e.y-81, w=90, h=42; c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip();
    const q=Math.floor(tempo/6)%3, k=(tempo%6)/6, g=c.createLinearGradient(0,y,0,y+h);
    [['#3e3068','#f296a8'],['#1f3b57','#4d7f9a'],['#6b3150','#f2b56b']][q].forEach((cor,i)=>g.addColorStop(i,cor)); c.fillStyle=g; c.fillRect(x,y,w,h);
    if(q===0){ c.fillStyle='#ffeec4'; c.beginPath(); c.arc(e.x,y+15,11,0,6.283); c.fill(); c.fillStyle='#3a2a54'; c.beginPath(); c.ellipse(e.x,y+h+8,60,18,0,0,6.283); c.fill(); }
    if(q===1){ c.fillStyle='#ff6fa8'; c.fillRect(x+8,y+6,16,5); c.fillStyle='#6fd6ff'; c.fillRect(x+62,y+10,5,16); c.fillStyle='#22303f'; c.fillRect(x,y+h-7,w,7); }
    if(q===2){ c.fillStyle='rgba(255,236,170,.35)'; [18,45,72].forEach(d=>{ c.beginPath(); c.arc(x+d,y+6,7,0,6.283); c.fill(); }); c.fillStyle='#8a3f58'; c.fillRect(x,y+h-7,w,7); }
    const dx=q===1?-30+k*60:0, an=q===1?'anda':q===2?'pula':'senta', gi=q===2?Math.cos(tempo*2)*10:9;
    A3.gato(c,'g',A3.quadro(an,tempo),e.x-gi+dx,y+h-3,{esc:.5,dir:q===2&&gi<0?-1:1}); A3.gato(c,'n',A3.quadro(an,tempo+.3),e.x+gi+dx+(q===1?10:0),y+h-3,{esc:.5,dir:q===1?1:gi<0?1:-1});
    if(q===1){ c.strokeStyle='rgba(220,235,255,.6)'; c.lineWidth=.8; c.beginPath(); for(let i=0;i<14;i++){ const rx=x+((i*23+tempo*30)%w), ry=y+((i*17+tempo*90)%h); c.moveTo(rx,ry); c.lineTo(rx-1.4,ry+5); } c.stroke(); }
    c.fillStyle='#fff'; c.globalAlpha=.04+Math.random()*.05; c.fillRect(x,y,w,h); c.restore(); c.globalAlpha=1; }
  if(e.id==='observatorio'&&NOITE>.3){ c.globalAlpha=.25+.2*Math.sin(tempo*2); c.fillStyle='#fff6c8'; c.beginPath(); c.moveTo(e.x+6,e.y-90); c.lineTo(e.x+90,e.y-210); c.lineTo(e.x+120,e.y-190); c.closePath(); c.fill(); c.globalAlpha=1; }
  if(e.id==='casinha'){ const k=((tempo*.3)%1); c.globalAlpha=k<.2?k*5:1-k; c.fillStyle='#e3798a'; const hx=e.x+20+k*14, hy=e.y-120-k*30; c.beginPath(); c.moveTo(hx,hy+3); c.bezierCurveTo(hx-6,hy-2,hx-3,hy-7,hx,hy-3); c.bezierCurveTo(hx+3,hy-7,hx+6,hy-2,hx,hy+3); c.fill(); c.globalAlpha=1; }
  if(e.id==='violao'){ for(let i=0;i<2;i++){ const k=((tempo*.4+i*.5)%1); c.globalAlpha=k<.2?k*5:1-k; c.fillStyle=INK; const nx=e.x-26+i*50+k*10, ny=e.y-60-k*30; c.beginPath(); c.arc(nx,ny,2.4,0,6.283); c.fill(); c.fillRect(nx+1.4,ny-9,1.4,9); c.fillRect(nx+1.4,ny-9,5,1.6); } c.globalAlpha=1; }
}
/* gatinho novo: escolhe a animação pelo que ele está fazendo */
function desenharGato(c,g){
  const o=g.o, id=A3.idDe(o); if(!id||A3.img('g_'+id).erro){ desenharGatoV(c,g); return; }
  const andando=!!g.alvo, trab=g.estado==='work'&&!andando&&!g.papo, an=g.anim, esc=(o.escala||(o.visit?.86:o.heroi?1:.94));
  const op={esc,dir:g.dir,gorro:NATAL,o};
  let ok=false, y=g.y;
  if(trab&&g.pulo<=0&&g.alegria<.8){ op.trab=1; op.dir=1; ok=A3.trabalho(c,id,g.fase,g.x,y,op); op.trab=0;
    if(ok&&o.acao==='dormir'){ const k=(g.fase*.5)%1; c.globalAlpha=1-k; c.fillStyle=INK; c.font='700 11px Fredoka, sans-serif'; c.textAlign='center'; c.fillText('z',g.x-14+k*10,g.y-40-k*18); c.fillText('z',g.x-8+k*12,g.y-48-k*22); c.globalAlpha=1; }
    if(ok&&o.acao==='mexer'&&Math.random()<.05) fumacas.push({x:g.x-2,y:g.y-14,r:3,vida:2,t:0,vx:Math.random()-.5});
    if(ok&&o.acao==='banho'&&Math.random()<.05) fumacas.push({x:g.x+(Math.random()-.5)*26,y:g.y-26,r:3,vida:2,t:0,vx:Math.random()-.5});
  }
  if(!ok){
    let q, rot=0, sx=1, sy=1;
    if(g.pulo>0){ const k=1-g.pulo; q=27+Math.min(4,Math.floor(k*5)); y-=Math.sin(k*Math.PI)*16; }
    else if(andando){ const v=(g.vel||o.vel||24)*(g.corre?2.4:1); q=A3.quadro('anda',g.fase,v/27/1.125); }
    else if(an&&an.tipo==='lamber') q=A3.quadro('lambe',an.t);
    else if(an&&an.tipo==='espreguicar') q=22+Math.min(4,Math.floor(an.t/an.d*5));
    else if(an&&an.tipo==='dormir'){ q=A3.quadro('dorme',an.t); const k=(g.fase*.5)%1; c.globalAlpha=1-k; c.fillStyle=INK; c.font='700 10px Fredoka, sans-serif'; c.textAlign='center'; c.fillText('z',g.x-12*g.dir+k*8,g.y-28-k*16); c.globalAlpha=1; }
    else if(an&&an.tipo==='rolar'){ q=27; rot=an.t/an.d*6.283*g.dir; y-=14+Math.sin(an.t/an.d*Math.PI)*8; }
    else if(an&&an.tipo==='aceno') q=A3.quadro('pula',an.t,.5);
    else if(g.alegria>.2) q=A3.quadro('pula',g.fase,.7);
    else if(g.blink<0||(an&&an.tipo==='bocejo')) q=A3.quadro('fecha',g.fase);
    else q=A3.quadro('senta',g.fase);
    if(an&&an.tipo==='olhar'&&an.t/an.d>.5&&!an.virou){ an.virou=1; g.dir*=-1; }
    if(g.papo&&Math.floor(g.papo.t/1.1)%2===g.papo.vez){ y-=Math.abs(Math.sin(g.papo.t*9))*1.6; rot=Math.sin(g.papo.t*3)*.04; }
    if(g.squash>0){ sy=1-.12*g.squash; sx=1+.1*g.squash; }
    if(rot&&an&&an.tipo==='rolar'){ op.rot=rot; }
    else op.rot=rot;
    op.sx=sx; op.sy=sy; ok=A3.gato(c,id,q,g.x,y,op); if(!ok) return;
  }
  if(g.emo){ const e=g.emo; desenharEmo(c,g.x+g.dir*8,g.y-64-(1-Math.min(1,e.t))*4,e.tipo,Math.min(1,e.t*3)); }
  if(o.parceiro && parceiroOnline()){ c.fillStyle='#86a86b'; c.beginPath(); c.arc(g.x+16,g.y-54,4,0,6.283); c.fill(); c.strokeStyle='#fbf7ef'; c.lineWidth=1.6; c.stroke(); }
  if(o.visit){ const yy=g.y-64+Math.sin(tempo*4)*3; c.fillStyle='#fbf7ef'; c.strokeStyle=INK; c.lineWidth=2; c.beginPath(); c.arc(g.x,yy,13,0,6.283); c.fill(); c.stroke(); c.fillStyle='#86afcf'; c.fillRect(g.x-7,yy-3,14,10); c.strokeRect(g.x-7,yy-3,14,10); c.fillStyle='#e3798a'; c.fillRect(g.x-1.5,yy-3,3,10); }
}

function desenharGatoV(c,g){
  const o=g.o;
  // gatinho dormindo na rede
  if(g.estado==='work' && o.acao==='dormir' && !g.alvo && sprDeitado(o)){
    const sp=sprDeitado(o); if(sp){ c.save(); c.translate(g.x,g.y-14); const b=1+Math.sin(g.fase*1.6)*.03; c.scale(.82,.82*b); c.drawImage(sp.img,sp.x,sp.y,sp.w,sp.h); c.restore(); }
    const k=(g.fase*.5)%1; c.globalAlpha=1-k; c.fillStyle=INK; c.font='700 11px Fredoka, sans-serif'; c.fillText('z',g.x-10+k*10,g.y-40-k*18); c.fillText('z',g.x-4+k*12,g.y-48-k*22); c.globalAlpha=1;
    return;
  }
  const andando=!!g.alvo, trab=g.estado==='work'&&!andando;
  const spA=o.heroi?sprHeroi(o.heroi,o.disf,false):sprGato(o,false), spF=o.heroi?sprHeroi(o.heroi,o.disf,true):sprGato(o,true);
  const an=g.anim, ak=an?an.t/an.d:0, env=an?Math.sin(Math.min(1,ak)*Math.PI):0;
  const olhoFechado=g.blink<0||(an&&(an.tipo==='lamber'||an.tipo==='bocejo'||an.tipo==='espreguicar')&&env>.4)||(g.alegria>0&&g.alegria<.8);
  const sp=(olhoFechado&&spF)?spF:spA; if(!sp) return; // olho fechado só quando já carregou (senão o gato sumia ao piscar)
  let bob=0, rot=0, sx=1, sy=1, dx=0, raboA=Math.sin(g.rabo*1.6)*.18;
  if(andando){ const f=g.corre?16:10; bob=-Math.abs(Math.sin(g.fase*f))*(g.corre?4.5:3); rot=Math.sin(g.fase*f)*(g.corre?.09:.05)+(g.corre?.08:0); sy=1+Math.abs(Math.cos(g.fase*f))*.04; raboA=Math.sin(g.rabo*4)*.3-.15; }
  else if(trab){ bob=-Math.abs(Math.sin(g.fase*5))*1.6; sy=1+Math.sin(g.fase*5)*.02; }
  else sy=1+Math.sin(g.fase*2.6)*.025;
  if(an){
    if(an.tipo==='sentar'){ sy*=1-.1*env; sx*=1+.06*env; raboA=Math.sin(g.rabo*1.2)*.12+.3*env; }
    else if(an.tipo==='espreguicar'){ sx*=1+.16*env; sy*=1-.13*env; rot=.06*env; }
    else if(an.tipo==='lamber'){ rot=Math.sin(an.t*9)*.05; bob=-Math.abs(Math.sin(an.t*9))*1.2; }
    else if(an.tipo==='olhar'){ rot=Math.sin(an.t*2.2)*.13; if(ak>.5&&!an.virou){ an.virou=1; g.dir*=-1; } }
    else if(an.tipo==='rolar'){ rot=ak*Math.PI*2*(g.dir); bob=-Math.sin(ak*Math.PI)*8; }
    else if(an.tipo==='bocejo'){ sy*=1+.05*env; rot=-.05*env; }
    else if(an.tipo==='aceno'){ rot=Math.sin(an.t*6)*.06*env; bob=-Math.abs(Math.sin(an.t*6))*2*env; }
  }
  if(g.papo){ const fala=Math.floor(g.papo.t/1.1)%2===g.papo.vez; bob-=fala?Math.abs(Math.sin(g.papo.t*10))*1.6:0; rot=fala?Math.sin(g.papo.t*3)*.05:0; raboA=Math.sin(g.rabo*2.4)*.28; }
  if(g.alegria>0){ raboA=Math.sin(g.rabo*7)*.38; }
  if(g.pulo>0){ const k=g.pulo; bob-=Math.sin(k*Math.PI)*14; sy*=k>.85?.9:1+Math.sin(k*Math.PI)*.08; sx*=k>.85?1.08:1-Math.sin(k*Math.PI)*.05; }
  if(g.squash>0){ sy*=1-.14*g.squash; sx*=1+.12*g.squash; }
  const esc=o.escala||(o.visit?.78:o.heroi?.86:.82);
  const piv=an&&an.tipo==='rolar'?-16*esc:0;
  c.save(); c.translate(g.x+dx,g.y+bob+piv); c.rotate(rot); c.translate(0,-piv); c.scale(esc*g.dir*sx,esc*sy);
  rabo(c,corDe(o),raboA,!!o.heroi);
  c.drawImage(sp.img,sp.x,sp.y,sp.w,sp.h);
  if(an&&an.tipo==='lamber'&&env>.2){ c.fillStyle=corDe(o); c.strokeStyle=INK; c.lineWidth=1.6; c.beginPath(); c.ellipse(-4,-20-Math.abs(Math.sin(an.t*9))*3,4,3,0,0,6.283); c.fill(); c.stroke(); }
  if(an&&an.tipo==='aceno'&&env>.2){ c.fillStyle=corDe(o); c.strokeStyle=INK; c.lineWidth=1.6; c.beginPath(); c.ellipse(13,-34+Math.sin(an.t*12)*2,3.6,3.2,0,0,6.283); c.fill(); c.stroke(); }
  c.restore();
  if(trab) ferramenta(c,g);
  if(g.emo){ const e=g.emo; desenharEmo(c,g.x+g.dir*8,g.y-62-(1-Math.min(1,e.t))*4,e.tipo,Math.min(1,e.t*3)); }
  if(o.parceiro && parceiroOnline()){ c.fillStyle='#86a86b'; c.beginPath(); c.arc(g.x+14,g.y-50,4,0,6.283); c.fill(); c.strokeStyle='#fbf7ef'; c.lineWidth=1.6; c.stroke(); }
  if(o.visit){ const y=g.y-58+Math.sin(tempo*4)*3; c.fillStyle='#fbf7ef'; c.strokeStyle=INK; c.lineWidth=2; c.beginPath(); c.arc(g.x,y,13,0,6.283); c.fill(); c.stroke(); c.fillStyle='#86afcf'; c.fillRect(g.x-7,y-3,14,10); c.strokeRect(g.x-7,y-3,14,10); c.fillStyle='#e3798a'; c.fillRect(g.x-1.5,y-3,3,10); }
}
/* ferramentas dos gatinhos trabalhando (vistos de cima, como nos vídeos) */
function ferramenta(c,g){
  const x=g.x, y=g.y, t=g.fase, a=g.o.acao;
  c.lineCap='round'; c.strokeStyle=INK; c.lineWidth=2;
  if(a==='mexer'){ // colher girando no caldeirão
    const ang=t*3; c.strokeStyle='#b98a5e'; c.lineWidth=3.4; c.beginPath(); c.moveTo(x-14+Math.cos(ang)*5,y-12+Math.sin(ang)*2); c.lineTo(x-6,y-28); c.stroke();
    if(Math.random()<.04) fumacas.push({x:x-16,y:y-16,r:3,vida:2,t:0,vx:Math.random()-.5});
  } else if(a==='cortar'){ // faca subindo e descendo
    const k=Math.abs(Math.sin(t*6)); c.save(); c.translate(x+10,y-22-k*8); c.rotate(-.5); c.fillStyle='#d8dde3'; c.fillRect(-1,-12,4,12); c.strokeRect(-1,-12,4,12); c.fillStyle='#8a6a4e'; c.fillRect(-1,0,4,7); c.restore();
    if(k<.08 && Math.random()<.5){ c.fillStyle='#f4a35c'; c.beginPath(); c.arc(x+14+Math.random()*6,y-18,2.2,0,6.283); c.fill(); }
  } else if(a==='regar'){ // regador inclinando + gotinhas
    const k=(Math.sin(t*2)+1)/2; c.save(); c.translate(x-14,y-20); c.rotate(-.3-k*.4); c.fillStyle='#e8c27a'; c.fillRect(-6,-6,12,10); c.strokeRect(-6,-6,12,10); c.beginPath(); c.moveTo(-6,-2); c.lineTo(-14,-8); c.stroke(); c.restore();
    if(k>.6){ c.fillStyle='#86afcf'; for(let i=0;i<3;i++){ const dy=((t*40+i*7)%16); c.beginPath(); c.arc(x-28-i*2,y-22+dy,1.6,0,6.283); c.fill(); } }
  } else if(a==='machado'){ // machado batendo no toco
    const k=Math.sin(t*5); c.save(); c.translate(x-8,y-24); c.rotate(-1.1+k*.9); c.strokeStyle='#8a6a4e'; c.lineWidth=3.2; c.beginPath(); c.moveTo(0,0); c.lineTo(0,-18); c.stroke(); c.fillStyle='#9aa3ad'; c.strokeStyle=INK; c.lineWidth=1.4; c.fillRect(-1,-22,9,7); c.strokeRect(-1,-22,9,7); c.restore();
    if(k>.95 && Math.random()<.6){ c.fillStyle='#d9b48a'; c.fillRect(x-22+Math.random()*8,y-14-Math.random()*8,3,2); }
  } else if(a==='pescar'){ // vara + boia balançando
    const bx=x-34, by=y+18+Math.sin(t*2)*1.8; c.strokeStyle='#8a6a4e'; c.lineWidth=2.4; c.beginPath(); c.moveTo(x-6,y-18); c.lineTo(x-30,y-40); c.stroke();
    c.strokeStyle='rgba(107,84,64,.6)'; c.lineWidth=1; c.beginPath(); c.moveTo(x-30,y-40); c.lineTo(bx,by); c.stroke();
    c.fillStyle='#e3606e'; c.beginPath(); c.arc(bx,by,3,0,6.283); c.fill(); c.fillStyle='#fff'; c.beginPath(); c.arc(bx,by-1.4,1.6,0,6.283); c.fill();
    c.strokeStyle='rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(bx,by+3,6+Math.sin(t*2)*2,2,0,0,6.283); c.stroke();
  } else if(a==='tostar'){ // marshmallow no fogo
    c.strokeStyle='#b98a5e'; c.lineWidth=2; c.beginPath(); c.moveTo(x+6,y-14); c.lineTo(x+22+Math.sin(t*2)*2,y-26); c.stroke();
    c.fillStyle=Math.sin(t*.5)>.6?'#f2d9a8':'#fffaf2'; c.strokeStyle=INK; c.lineWidth=1.2; c.beginPath(); c.ellipse(x+24+Math.sin(t*2)*2,y-27,4,3,0,0,6.283); c.fill(); c.stroke();
  } else if(a==='servir'){ const b=Math.sin(t*3)*1.5; c.fillStyle='#d8dde3'; c.strokeStyle=INK; c.lineWidth=1.2; c.beginPath(); c.ellipse(x+12,y-26+b,10,3,0,0,6.283); c.fill(); c.stroke();
    c.fillStyle='#f2c14e'; c.fillRect(x+5,y-36+b,5,9); c.strokeRect(x+5,y-36+b,5,9); c.fillStyle='#f2a7b8'; c.fillRect(x+13,y-36+b,5,9); c.strokeRect(x+13,y-36+b,5,9);
  } else if(a==='projetar'){ c.globalAlpha=.18+Math.random()*.06; c.fillStyle='#fff6c8'; c.beginPath(); c.moveTo(x+6,y-22); c.lineTo(x+60,y-84); c.lineTo(x+86,y-60); c.closePath(); c.fill(); c.globalAlpha=1;
    c.fillStyle='#5c5550'; c.fillRect(x+2,y-28,12,9); c.beginPath(); c.arc(x+5,y-31,4,0,6.283); c.arc(x+12,y-31,4,0,6.283); c.fill();
  } else if(a==='mapa'){ const k=(Math.sin(t*1.5)+1)/2; c.fillStyle='#fffaf0'; c.strokeStyle=INK; c.lineWidth=1.2; c.fillRect(x-14,y-30,18+k*6,13); c.strokeRect(x-14,y-30,18+k*6,13); c.strokeStyle='#e3798a'; c.beginPath(); c.moveTo(x-11,y-21); c.lineTo(x-4,y-26); c.lineTo(x+4+k*4,y-22); c.stroke();
  } else if(a==='olhar'){ // lunetinha pro céu
    c.save(); c.translate(x+8,y-24); c.rotate(-.9+Math.sin(t*.8)*.12); c.fillStyle='#c9a053'; c.strokeStyle=INK; c.lineWidth=1.4; c.fillRect(-2,-16,5,16); c.strokeRect(-2,-16,5,16); c.fillStyle='#e9b24f'; c.fillRect(-3,-19,7,4); c.strokeRect(-3,-19,7,4); c.restore();
    if(Math.sin(t*2.2)>.95){ c.fillStyle='#fff4b0'; c.beginPath(); c.arc(x+30,y-70,2.4,0,6.283); c.fill(); }
  } else if(a==='ler'){ // livrinho aberto, virando página
    const k=(Math.sin(t*1.4)+1)/2; c.fillStyle='#fffaf0'; c.strokeStyle=INK; c.lineWidth=1.2;
    c.beginPath(); c.moveTo(x-10,y-20); c.lineTo(x,y-17); c.lineTo(x,y-27); c.lineTo(x-10,y-30); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x+10,y-20); c.lineTo(x,y-17); c.lineTo(x,y-27); c.lineTo(x+10,y-30); c.closePath(); c.fill(); c.stroke();
    c.fillStyle='#c25a6c'; c.fillRect(x-1,y-28,2,11);
    if(k>.9){ c.beginPath(); c.moveTo(x,y-27); c.lineTo(x+6-12*((k-.9)*10),y-31); c.lineTo(x,y-17); c.closePath(); c.fillStyle='#fffaf0'; c.fill(); c.stroke(); }
  } else if(a==='colher'){ // cestinha + fruta subindo
    c.fillStyle='#c99a6b'; c.strokeStyle=INK; c.lineWidth=1.4; c.beginPath(); c.ellipse(x-14,y-8,8,4,0,0,6.283); c.fill(); c.stroke(); c.fillRect(x-22,y-8,16,7); c.strokeRect(x-22,y-8,16,7);
    const k=(t*.9)%1; c.fillStyle=Math.floor(t*.9)%2?'#a07bb7':'#e3606e'; c.beginPath(); c.arc(x-14,y-30+k*20,3.4,0,6.283); c.fill(); c.stroke();
  } else if(a==='varrer'){ // vassourinha
    c.save(); c.translate(x+10,y-14); c.rotate(Math.sin(t*4)*.45); c.strokeStyle='#a07a55'; c.lineWidth=2.4; c.beginPath(); c.moveTo(0,-14); c.lineTo(0,10); c.stroke(); c.fillStyle='#e8c27a'; c.strokeStyle=INK; c.lineWidth=1.2; c.beginPath(); c.moveTo(-5,8); c.lineTo(5,8); c.lineTo(7,18); c.lineTo(-7,18); c.closePath(); c.fill(); c.stroke(); c.restore();
    if(Math.random()<.04) fumacas.push({x:x+12,y:y+2,r:2,vida:1,t:0,vx:1});
  } else if(a==='tocar'){ // violãozinho no colo
    c.save(); c.translate(x+4,y-12); c.rotate(-.6+Math.sin(t*4)*.06); c.fillStyle='#c99a6b'; c.strokeStyle=INK; c.lineWidth=1.4; c.beginPath(); c.ellipse(0,0,7,5.5,0,0,6.283); c.fill(); c.stroke(); c.fillStyle='#6b5440'; c.beginPath(); c.arc(0,0,1.8,0,6.283); c.fill(); c.fillStyle='#8a6a4e'; c.fillRect(5,-1.2,14,2.4); c.restore();
  }
}
function desenharFala(c,g){
  const txt=g.fala.txt, k=g.fala.t, z=Math.min(1,1.25/view.s); c.save(); c.translate(g.x,g.y-54*(g.o.escala||1)); c.scale(z,z); c.translate(-g.x,-g.y+54); c.globalAlpha=Math.min(1,k*3); // de perto o balão não cresce junto
  c.font='800 12px Nunito, sans-serif';
  const linhas=quebrar(c,txt,150), lh=15, w=Math.min(160,Math.max(...linhas.map(l=>c.measureText(l).width))+18), h=linhas.length*lh+12;
  const x=g.x, y=g.y-56-h;
  c.fillStyle='#fffdf8'; c.strokeStyle=INK; c.lineWidth=2;
  c.beginPath(); c.roundRect?c.roundRect(x-w/2,y,w,h,10):c.rect(x-w/2,y,w,h); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(x-6,y+h); c.lineTo(x,y+h+8); c.lineTo(x+6,y+h); c.fill(); c.stroke();
  c.fillStyle='#fffdf8'; c.fillRect(x-5,y+h-2,10,3);
  c.fillStyle=INK; c.textAlign='center'; linhas.forEach((l,i)=>c.fillText(l,x,y+18+i*lh));
  c.globalAlpha=1; c.restore();
}
function quebrar(c,t,max){ const p=t.split(' '), out=[]; let l=''; p.forEach(w=>{ const tt=l?l+' '+w:w; if(c.measureText(tt).width>max&&l){ out.push(l); l=w; } else l=tt; }); if(l) out.push(l); return out; }

/* ------------------------------------------------------------------
   PAN / ZOOM
------------------------------------------------------------------ */
function aplicarView(){
  const minS=Math.max(W/1300,H/1150);
  view.s=Math.max(minS,Math.min(2.4,view.s));
  view.tx=Math.min(150*view.s,Math.max(W-1150*view.s,view.tx));
  view.ty=Math.min(80*view.s,Math.max(H-1080*view.s,view.ty));
  precisaDesenhar=true;
}
function focar(x,y,s){ view.s=s||view.s; view.tx=W/2-x*view.s; view.ty=H/2-y*view.s; aplicarView(); }
function zoomInicial(){ return Math.max(.7,Math.min(1.6,W/(2.15*R),H/(2.3*R*K+260))); }
window.vlCentro=function(){ animarFoco(CX,CY-30,zoomInicial()); };
function animarFoco(x,y,s){
  const a={...view}, b={s}; b.tx=W/2-x*s; b.ty=H/2-y*s; const t0=performance.now();
  const step=t=>{ const k=Math.min(1,(t-t0)/450), e=1-Math.pow(1-k,3); view.s=a.s+(b.s-a.s)*e; view.tx=a.tx+(b.tx-a.tx)*e; view.ty=a.ty+(b.ty-a.ty)*e; aplicarView(); if(k<1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function ligarPanZoom(){
  const v=$('vl-view'); const pts=new Map(); let moved=0, folga=16, pinch=null, last=null, downPos=null;
  v.addEventListener('pointerdown',e=>{
    if(e.isPrimary) pts.clear(); // dedo "fantasma" que o Android esqueceu de soltar
    try{ v.setPointerCapture(e.pointerId); }catch(_){}
    pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===1){ moved=0; folga=e.pointerType==='mouse'?6:16; last={x:e.clientX,y:e.clientY}; downPos={x:e.clientX,y:e.clientY}; }
    if(pts.size===2){ const [a,b]=[...pts.values()]; pinch={d:Math.hypot(a.x-b.x,a.y-b.y),s:view.s}; }
    esconderDica();
    if(ORG.on&&pts.size===1) orgPegar(e.clientX,e.clientY); else if(ORG.on&&pts.size===2) orgCancelar();
  });
  v.addEventListener('pointermove',e=>{
    if(!pts.has(e.pointerId)) return;
    pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===2&&pinch){ const [a,b]=[...pts.values()], d=Math.hypot(a.x-b.x,a.y-b.y); zoomEm((a.x+b.x)/2,(a.y+b.y)/2,pinch.s*d/pinch.d); moved=99; return; }
    if(ORG.on&&ORG.ent){ orgMover(e.clientX,e.clientY); return; }
    if(pts.size===1&&last){ const dx=e.clientX-last.x, dy=e.clientY-last.y; if(downPos) moved=Math.max(moved,Math.hypot(e.clientX-downPos.x,e.clientY-downPos.y)); if(moved>folga){ v.classList.add('drag'); view.tx+=dx; view.ty+=dy; aplicarView(); } last={x:e.clientX,y:e.clientY}; }
  });
  const up=e=>{
    if(!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId); if(pts.size<2) pinch=null;
    if(pts.size===0){ v.classList.remove('drag'); if(ORG.on&&ORG.ent) orgSoltar(); else if(moved<=folga&&downPos&&!ORG.on) tocar(downPos.x,downPos.y); downPos=null; last=null; }
    else { const p=[...pts.values()][0]; last={x:p.x,y:p.y}; }
  };
  v.addEventListener('pointerup',up);
  // Android: depois do toque o Chrome ainda manda um "clique", que caía no fundo do painel recém-aberto e fechava ele na hora
  v.addEventListener('touchend',e=>{ if(e.cancelable) e.preventDefault(); },{passive:false});
  v.addEventListener('pointercancel',e=>{ orgCancelar(); pts.delete(e.pointerId); pinch=null; if(!pts.size){ downPos=null; last=null; } v.classList.remove('drag'); });
  v.addEventListener('wheel',e=>{ e.preventDefault(); zoomEm(e.clientX,e.clientY,view.s*Math.exp(-e.deltaY*.0015)); },{passive:false});
}
function zoomEm(cx,cy,ns){
  const r=$('vl-view').getBoundingClientRect(), px=cx-r.left, py=cy-r.top, wx=(px-view.tx)/view.s, wy=(py-view.ty)/view.s;
  view.s=ns; aplicarView(); view.tx=px-wx*view.s; view.ty=py-wy*view.s; aplicarView();
}
function esconderDica(){ const h=$('vl-hint'); if(h) h.style.opacity='0'; }

/* ------------------------------------------------------------------
   TOQUES (hit-test no mundo)
------------------------------------------------------------------ */
function tocar(sx,sy){
  const r=$('vl-view').getBoundingClientRect(), wx=(sx-r.left-view.tx)/view.s, wy=(sy-r.top-view.ty)/view.s;
  Som.init();
  const pad=Math.max(4,14/view.s); // folga pro dedo (em unidades do mundo)
  const dentro=(e,p)=>{ const [bx,by,bw,bh]=e.hit||e.box; return wx>=e.ax+bx-p&&wx<=e.ax+bx+bw+p&&wy>=e.ay+by-p&&wy<=e.ay+by+bh+p; };
  // placas e obras primeiro: um gatinho passando na frente não pode roubar o toque
  const obra=ents.filter(e=>e.act&&(e.tipo==='placa'||e.tipo==='obra')).find(e=>dentro(e,pad));
  if(obra){ Som.blip(); acao(obra); return; }
  if(tocarItem(wx,wy,pad)) return;
  // gatinhos (são pequenos), do mais à frente pro mais atrás
  const gs=cats.slice().sort((a,b)=>b.y-a.y), gp=pad*.6;
  for(const g of gs){ if(Math.abs(wx-g.x)<17+gp && wy<g.y+6+gp && wy>g.y-46-gp){ Som.blip(); if(g.o.visit) pegarVisitante(); else if(g.ev&&!visitando) tocarGatoEv(g); else if(g.papo&&g.papo.rot&&!visitando) escutar(g); else if(g.pedido&&!visitando) abrirPedido(g); else carinhoGato(g); return; } }
  const es=ents.filter(e=>e.act).sort((a,b)=>b.y-a.y);
  const e=es.find(e=>dentro(e,0))||es.find(e=>dentro(e,pad));
  if(e){ Som.blip(); acao(e); }
}
function acao(e){
  const [tipo,arg]=e.act.split(':');
  if(visitando&&tipo==='lar'){ vlCasa(); return; }
  if(visitando&&tipo!=='est'){ toast(`isso é da vila de ${HEROIS[outroDe(perfil)].nome}: só dá pra olhar`); return; }
  if(tipo==='est'){ e.squish=1; abrirEstacaoSheet(arg); }
  else if(tipo==='abrir') sheetConstruir(arg);
  else if(tipo==='castelo') sheetCastelo();
  else if(tipo==='rainha') vlPainel('rainha');
  else if(tipo==='mural') sheetMural();
  else if(tipo==='lar') vlCasa();
  else if(tipo==='garra') vlGarra();
  else if(tipo==='natal') sheetNatal();
  else if(tipo==='praca') toast('a fogueira da praça ainda está apagada... abram mais construções');
}
function carinhoGato(g){
  g.pulo=1; g.alegria=1.6; g.anim=null; if(g.papo){ g.papo.com.papo=null; g.papo=null; } if(Math.random()<.5) emo(g,'coracao',1.4);
  if(visitando){ if(g.o.falas&&!g.fala) g.fala={txt:g.o.falas[Math.floor(Math.random()*g.o.falas.length)],t:3}; else ftxt(g.x,g.y-50,'♥','h'); return; }
  avancarTut(2);
  vila.stats.taps++; csDirty=true; progMissao('taps',1);
  if(g.o.estacao) prog[g.o.estacao]=Math.min(.999,(prog[g.o.estacao]||0)+.2);
  if(vila.stats.taps%10===0){ vila.coracoes++; ftxt(g.x,g.y-50,'+1 coração','h'); atualizarHud(); Som.chime(); }
  if(g.o.falas && (!g.fala) && (g.o.heroi||g.o.parado||Math.random()<.7)){ g.fala={txt:g.o.falas[Math.floor(Math.random()*g.o.falas.length)],t:3.2}; }
  else ftxt(g.x,g.y-50,['miau!','prr...','mrrp!','♥'][Math.floor(Math.random()*4)],'h');
}
function popBld(id){ const e=ents.find(x=>x.tipo==='bld'&&x.id===id); if(e) e.pop=1; }

/* ------------------------------------------------------------------
   LOOP
------------------------------------------------------------------ */
let raf=null, last=0, syncT=null, ceuT=null, visitT=null, qualidade=(navigator.hardwareConcurrency||4)<=4?.5:1, lentos=0;
window.abrirCozy=function(){
  montarDOM();
  if(!perfil){ $('game-overlay').classList.add('active'); $('arcade-wrap').style.display='none'; root.classList.add('on'); document.body.style.overflow='hidden'; redimensionar(); R=0; montarMundo(); focar(CX,CY-30,zoomInicial()); NOITE=noite(); desenhar(); setTimeout(()=>{ if(!perfil&&root.classList.contains('on')) desenhar(); },400); escolherPerfil(); return; }
  if(!refEu && fb) conectarPerfil();
  $('game-overlay').classList.add('active'); $('arcade-wrap').style.display='none'; root.classList.add('on');
  document.body.style.overflow='hidden'; csAberto=true;
  redimensionar();
  garantirMissoes(); fichasDoDia(); iniciarEventos();
  const elp=vila.lastTs?Math.min((Date.now()-vila.lastTs)/1000,capHoras()*3600):0;
  const ganho=elp>5?vilaRate()*elp*OFFLINE:0;
  vila.lastTs=Date.now();
  NOITE=noite(); atualizarClima();
  if(CLIMA.tipo==='chuva') vila.stats.chuva++; if(NOITE>.5) vila.stats.noite++; if(FESTA) vila.stats.festa++;
  R=0; montarMundo(); R=Ralvo*.9; atualizarArvores(); trees.forEach(t=>{ t.a=t.h?0:1; }); atualizarHud();
  focar(CX,CY-30,zoomInicial());
  if(FESTA) setTimeout(()=>{ toast(`${FESTA.nome} a vila está em festa: produção ×2`); burstHearts(innerWidth/2,innerHeight/3,20); },1200);
  atualizarPasso(true);
  $('vl-som').classList.toggle('off',!Som.on);
  Som.start();
  if(ganho>=1) mostrarOffline(ganho,elp);
  else if(!vila.cap.includes(0)) setTimeout(()=>abrirCarta(0),700);
  last=0; raf=requestAnimationFrame(loop);
  syncT=setInterval(()=>{ if(csDirty){ escrever(); csDirty=false; } },5000);
  ceuT=setInterval(()=>{ NOITE=noite(); atualizarClima(); atualizarDots(); },5000);
  agendarVisitante();
  setTimeout(esconderDica,7000);
  atualizarDots();
};
window.pararCatLoop=function(){
  if(!csAberto) return;
  if(visitando) vlVoltarVisita();
  if(window.VilaCena) VilaCena.parar();
  sairOrg(true); if(window.VilaCasa) VilaCasa.fechar(true); if(window.VilaGarra) VilaGarra.fechar(true);
  csAberto=false; cancelAnimationFrame(raf); clearInterval(syncT); clearInterval(ceuT); clearTimeout(visitT);
  escrever(); csDirty=false; Som.stop();
  if(root){ root.classList.remove('on'); fecharSheet(); fecharModal(); }
  window.atualizarTagCozy();
};
document.addEventListener('visibilitychange',()=>{
  if(!csAberto) return;
  if(document.hidden){ escrever(); csDirty=false; Som.stop(); }
  else { if(!visitando){ const elp=Math.min((Date.now()-vila.lastTs)/1000,capHoras()*3600); if(elp>20){ const g=vilaRate()*elp*OFFLINE; vila.moedas+=g; vila.stats.ganhos+=g; vila.lastTs=Date.now(); toast(`+${fmt(g)} moedas enquanto você estava fora`); } } atualizarClima(); last=0; Som.start(); }
});
window.addEventListener('pagehide',()=>{ if(csAberto) escrever(); });

let hudN=0, acc=0, conqN=0;
function loop(ts){
  if(!csAberto) return;
  raf=requestAnimationFrame(loop);
  if(!last){ last=ts; return; }
  const dtReal=(ts-last)/1000;
  // modo econômico: em aparelho lento, desenha a ~30fps
  if(qualidade<1){ acc+=dtReal; if(acc<1/31){ last=ts; return; } }
  const dt=Math.min(.1,qualidade<1?acc:dtReal); acc=0; last=ts; tempo+=dt;
  const t0=performance.now();
  if(Math.abs(R-Ralvo)>.3){ R+=(Ralvo-R)*Math.min(1,dt*2.4); if(Math.abs(R-Ralvo)<.4) R=Ralvo; atualizarArvores(); }
  let mudou=false;
  for(const e of ESTACOES){
    if(visitando||!estAberta(e.id)) continue;
    prog[e.id]=(prog[e.id]||0)+dt/estCiclo(e.id);
    while(prog[e.id]>=1){ prog[e.id]-=1; produzir(e); mudou=true; }
  }
  const sb=$('vl-sheet-bar'); if(sb&&sb.dataset.id) sb.style.width=((prog[sb.dataset.id]||0)*100).toFixed(1)+'%';
  const agora=Date.now(); if(!visitando) for(const id in obras){ if(agora>=obras[id]) concluirObra(id); }
  moverGatos(dt);
  const fora=(window.VilaMini&&VilaMini.ativo())||(window.VilaCena&&VilaCena.ativa())||(window.VilaCasa&&VilaCasa.aberta())||(window.VilaGarra&&VilaGarra.aberta());
  if(!visitando&&!ORG.on){ atualizarPedidos(dt); if(!fora) atualizarEventos(dt); }
  atualizarChuva(dt);
  if(++conqN%120===0&&!visitando) checarConquistas();
  if(hudN%20===0) atualizarPasso();
  // partículas
  if(Math.random()<dt*1.6) ents.forEach(e=>{ if(e.tipo!=='bld') return; const d=estDef(e.id); ((window.ARTE_CABECAS&&ARTE_CABECAS.fum[e.id]||[])[faseDe(estLvl(e.id))]||[]).forEach(([fx,fy])=>{ if(Math.random()<.5) fumacas.push({x:e.x+fx,y:e.y+fy-4,r:3,vida:2.6,t:0,vx:.4}); }); });
  for(let i=fumacas.length-1;i>=0;i--){ const f=fumacas[i]; f.t+=dt; f.y-=dt*(f.poeira?5:14); f.x+=f.vx*dt*8; f.r+=dt*3; if(f.t>=f.vida) fumacas.splice(i,1); }
  for(let i=flutuantes.length-1;i>=0;i--){ flutuantes[i].t+=dt; if(flutuantes[i].t>1.3) flutuantes.splice(i,1); }
  atualizarParticulas(dt);
  if(mudou||(++hudN%15===0)) atualizarHud();
  if((window.VilaMini&&VilaMini.ativo())||(window.VilaCena&&VilaCena.ativa())||(window.VilaCasa&&VilaCasa.aberta())||(window.VilaGarra&&VilaGarra.aberta())) return; // a vila fica parada embaixo
  desenhar();
  // medidor de desempenho: se o quadro demora, baixa a qualidade
  const custo=performance.now()-t0;
  if(custo>14){ if(++lentos>45&&qualidade===1){ qualidade=.5; redimensionar(); } } else lentos=Math.max(0,lentos-1);
}
function atualizarParticulas(dt){
  const n=NOITE>.5;
  const alvoVaga=n?18:0, alvoBorb=n?0:4;
  const conta=t=>parts.filter(p=>p.tipo===t).length;
  if(conta('vaga')<alvoVaga) parts.push({tipo:'vaga',x:CX+(Math.random()-.5)*R*2,y:CY+(Math.random()-.5)*R*K*2-20,vx:0,vy:0,f:Math.random()*6});
  if(conta('borb')<alvoBorb) parts.push({tipo:'borb',x:CX+(Math.random()-.5)*R*1.6,y:CY+(Math.random()-.5)*R*K*1.6-30,f:Math.random()*6,cor:['#f6c3cf','#f2d98c','#c3d8ec'][Math.floor(Math.random()*3)]});
  for(let i=parts.length-1;i>=0;i--){
    const p=parts[i]; p.f+=dt;
    if((p.tipo==='vaga'&&!n)||(p.tipo==='borb'&&n)){ parts.splice(i,1); continue; }
    p.x+=Math.cos(p.f*.7)*dt*(p.tipo==='borb'?22:10); p.y+=Math.sin(p.f*.9)*dt*(p.tipo==='borb'?14:8);
  }
  // folhinhas caindo (camada HTML leve, poucas)
  const taxa=ESTACAO==='outono'?.7:ESTACAO==='inverno'?.5:.35;
  if(!n && !NATAL && CLIMA.tipo!=='chuva' && Math.random()<dt*taxa){ const fx=$('vl-fx'); if(fx && fx.childElementCount<8){ const l=document.createElement('div'); l.className='vl-leaf'; l.style.left=(Math.random()*110)+'%'; l.style.animationDuration=(7+Math.random()*6)+'s';
    const cores={verao:['#b2cf8f','#9cc27c'],outono:['#e0a85a','#d98c4a','#c9b46a'],inverno:['#f2c94c','#e89ab8','#f2c94c'],primavera:['#f6c3cf','#f6c3cf','#b2cf8f']}[ESTACAO];
    const cor=cores[Math.floor(Math.random()*cores.length)];
    l.innerHTML=ESTACAO==='inverno'||ESTACAO==='primavera'?`<svg viewBox="0 0 20 20"><path d="M10 2 C14 6 14 10 10 18 C6 10 6 6 10 2 Z" fill="${cor}" stroke="${shade(cor,-.25)}" stroke-width="1.2"/></svg>`:`<svg viewBox="0 0 20 20"><path d="M2 18 C2 6 10 2 18 2 C18 10 14 18 2 18Z" fill="${cor}" stroke="${shade(cor,-.3)}" stroke-width="1.2"/></svg>`;
    fx.appendChild(l); setTimeout(()=>l.remove(),13500); } }
}
function produzir(e){
  let v=estValor(e.id), dobro=false;
  if(Math.random()<.02*perkLvl('sorte')){ v*=2; dobro=true; }
  vila.moedas+=v; vila.stats.ganhos+=v; vila.stats.producoes++; csDirty=true;
  progMissao('ganhos',v); progMissao('producoes',1);
  if(e.ciclo>=5||Math.random()<.5) ftxt(e.x,e.y-(e.id==='fogueira'?50:100),(dobro?'sorte! ':'')+'+'+fmt(v),'');
  if(e.id==='balao' && Math.random()<.3){ const falta=POSTAIS.filter(p=>!vila.postais.includes(p.id)); if(falta.length){ const p=falta[Math.floor(Math.random()*falta.length)]; vila.postais.push(p.id); csDirty=true; toast(`o balão voltou com um postal: ${p.nome}!`); Som.chime(); } }
  const p=$('vl-coin-pill'); p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop');
}
function atualizarHud(){
  if(!root) return;
  $('cat-coin').textContent=fmt(vila.moedas);
  $('cat-hearts').textContent=fmt(vila.coracoes);
  { const f=$('vl-fichas'); if(f) f.textContent=vila.fichas||''; }
  const r=vilaRate(); $('cat-rate').textContent=r<10?r.toFixed(1).replace('.',','):fmt(r);
  atualizarBotoesSheet();
}

let sheetAtual=null;
function abrirSheet(html,tipo){
  const s=$('vl-sheet'); s.innerHTML='<div class="vl-grab"></div>'+html; if(!s.classList.contains('on')) abriuEm=performance.now(); s.classList.add('on'); $('vl-sheet-bg').classList.add('on'); sheetAtual=tipo||null; s.scrollTop=0;
  const v=s.querySelector('video'); if(v) v.play().catch(()=>{});
  atualizarBotoesSheet();
}
let abriuEm=0;
window.vlFundo=function(){ if(performance.now()-abriuEm>350) fecharSheet(); };
function fecharSheet(){ const s=$('vl-sheet'); if(!s) return; s.classList.remove('on'); $('vl-sheet-bg').classList.remove('on'); const v=s.querySelector('video'); if(v) v.pause(); sheetAtual=null; }
window.vlFecharSheet=fecharSheet;
function modal(html){ $('vl-modal-box').innerHTML=html; $('vl-modal').classList.add('on'); }
function fecharModal(){ const m=$('vl-modal'); if(m) m.classList.remove('on'); }
window.fecharModal=fecharModal;

/* vídeo do gatinho (as 8 primeiras) ou desenho da construção + gatinho (as novas, até chegar arte do Gemini) */
const COM_VIDEO=['sopa','padaria','horta','lenha','pesca','fogueira','violao','soneca','cafe'];
function midia(id,anim){
  if(A3.img('t_'+id).erro&&COM_VIDEO.includes(id)) return anim?`<video src="gatos/${id}.mp4" poster="gatos/${id}.webp" muted loop playsinline autoplay></video>`:`<img src="gatos/${id}.webp" alt="" style="filter:saturate(.85)">`;
  const e=estDef(id), f=faseDe(Math.max(1,estLvl(id))), b=boxDe(id);
  if(!A3.img('t_'+id).erro) return `<div class="cena3 c-${id}">${id==='fogueira'?A3.fig('camp'+(f+1),''):A3.fig('b_'+id+f,'')}${A3.cenaTrabalho(id)}</div>`;
  return `<svg viewBox="${b[0]-10} ${b[1]} ${b[2]+20} ${b[3]+6}" style="width:100%;height:100%;background:radial-gradient(ellipse at 50% 85%,#dfeac4 0,#f5efe3 70%)">${CONSTRUCAO[id](f,false)}<g transform="translate(${e.work.dx},${e.work.dy})">${gatoSVG(e.gato,1)}</g></svg>`;
}
/* --- estação --- */
function abrirEstacaoSheet(id){
  if(visitando){ sheetVisita(id); return; }
  if(id==='sopa') avancarTut(0);
  const e=estDef(id), l=estLvl(id), pm=proxMarco(l), fase=faseDe(l);
  abrirSheet(`
    <div class="vl-video">${midia(id,true)}<span class="tag"><span class="vl-ic">${PROD[id]}</span>${e.gato.nome} trabalhando</span></div>
    <h2>${e.nome}</h2><div class="vl-sub">${e.gato.nome}, ${e.pers} · construção ${FASES[fase]} · nível <b id="vl-s-lvl">${l}</b>${marcoMult(l)>1?` · produção +${Math.round((marcoMult(l)-1)*100)}%`:''}${bonusEst(id)>1?` · <b style="color:var(--rose-dark)">bônus agora ×${String(+bonusEst(id).toFixed(2)).replace('.',',')}</b>`:''}</div>
    ${extraSite(id)}
    <div class="vl-row"><div class="vl-stat"><b>${ic('coin')}<span id="vl-s-val">${fmt(estValor(id))}</span></b>por item</div><div class="vl-stat"><b>${estCiclo(id).toFixed(1).replace('.',',')}s</b>por item</div><div class="vl-stat"><b>${l}/${nivelMax()}</b>${l>=nivelMax()?'teto do castelo':pm?`nível ${pm}: +50%`:'nível'}</div></div>
    <div class="vl-bar"><i id="vl-sheet-bar" data-id="${id}"></i></div>
    ${e.extra?`<p class="vl-small" style="margin-top:0">${e.extra}</p>`:''}
    <div class="vl-buyx">${[1,10,'max'].map(x=>`<button class="${String(buyMode)===String(x)?'on':''}" onclick="vlBuyX('${x}','${id}')">${x==='max'?'máx':'x'+x}</button>`).join('')}</div>
    <button class="vl-btn" id="vl-up" data-up="${id}" onclick="vlMelhorar('${id}')"></button>${blocoJogo(id)}
    <p class="vl-small">${fase<2?`no nível ${fase===0?10:25} a construção fica ${FASES[fase+1]}`:'construção completa'} · toque no gatinho na vila pra fazer carinho</p>`,'est:'+id);
}
window.vlBuyX=function(x,id){ buyMode=x==='max'?'max':Number(x); abrirEstacaoSheet(id); };
function atualizarBotoesSheet(){
  const b=$('vl-up');
  if(b){ const c=custoUpN(b.dataset.up,buyMode);
    // só troca o conteúdo quando muda: recriar o botão com o dedo em cima fazia o Android perder o toque
    const txt=c.teto?(vila.castelo<CASTELO.length?`nível máximo · restaure o castelo pra passar de ${nivelMax()}`:`nível máximo · construa uma ala nova no castelo`):`melhorar ${c.n>1?'+'+c.n+' ':''}· ${ic('coin')} ${fmt(c.custo)}`;
    if(b._t!==txt){ b.innerHTML=txt; b._t=txt; }
    if(c.teto) b.classList.add('no');
    else { b.classList.toggle('no',vila.moedas<c.custo); } }
  document.querySelectorAll('#vl-sheet [data-cost]').forEach(x=>x.classList.toggle('no',vila.moedas<Number(x.dataset.cost)));
  document.querySelectorAll('#vl-sheet [data-hcost]').forEach(x=>x.classList.toggle('no',vila.coracoes<Number(x.dataset.hcost)));
}
window.vlMelhorar=function(id){
  const c=custoUpN(id,buyMode);
  if(c.teto){ toast(vila.castelo<CASTELO.length?`teto de nível ${nivelMax()}: restaure o castelo pra liberar mais`:'nível máximo!'); return; }
  if(vila.moedas<c.custo){ toast('faltam moedinhas'); return; }
  const antes=estLvl(id), faseA=faseDe(antes), nA=vilaNivel();
  vila.moedas-=c.custo; vila.est[id].lvl+=c.n; vila.stats.ups+=c.n; csDirty=true; progMissao('ups',c.n); avancarTut(1);
  const depois=estLvl(id), e=estDef(id);
  Som.blip(1.5);
  const m=MARCOS_NIVEL.find(x=>antes<x&&depois>=x);
  if(faseDe(depois)>faseA){ toast(`${e.nome} virou ${FASES[faseDe(depois)]}!`); Som.chime(); montarMundo(); popBld(id); }
  else if(m){ toast(`${e.nome} nível ${m}: +50% de produção!`); Som.chime(); }
  const vm=VILA_MARCOS.find(x=>nA<x.n&&vilaNivel()>=x.n); if(vm) setTimeout(()=>toast(vm.txt),1200);
  ftxt(e.x,e.y-110,'nível '+depois,'');
  abrirEstacaoSheet(id); atualizarHud();
};
/* o ateliê mostra o álbum de vocês e o correio manda recado de verdade (os mesmos do site) */
function extraSite(id){
  if(id==='arte'){ const f=((typeof DB!=='undefined'&&DB.album)||[]).filter(x=>safeUrl(x.url)).slice(-6).reverse();
    return f.length?`<div class="vl-galeria">${f.map(x=>`<figure><img src="${safeUrl(x.url)}" alt="" loading="lazy">${x.label?`<figcaption>${esc(x.label)}</figcaption>`:''}</figure>`).join('')}</div>`:'<p class="vl-small">quando vocês colocarem fotos no álbum do site, elas aparecem penduradas aqui</p>'; }
  if(id==='carta') return `<div class="vl-item" style="align-items:stretch;flex-direction:column"><textarea id="vl-recado" class="vl-txt" maxlength="600" placeholder="um recado pra aparecer no site..."></textarea><button class="vl-btn rose" onclick="vlRecado()">deixar no mural de recados</button></div>`;
  return '';
}
window.vlRecado=async function(){
  const t=($('vl-recado').value||'').trim(); if(!t){ toast('escreve alguma coisinha antes'); return; }
  const q=$('recadoQuem'), x=$('recadoTexto'); if(!q||!x||typeof enviarRecado!=='function') return;
  if(!q.value.trim()) q.value=HEROIS[perfil].real; x.value=t; await enviarRecado(); if(!x.value) $('vl-recado').value='';
};
/* --- construir nova estação --- */
function sheetConstruir(id){
  const e=estDef(id);
  if(obras[id]){ toast('os gatinhos pedreiros estão trabalhando!'); return; }
  abrirSheet(`<div class="vl-video">${midia(id,false)}<span class="tag">quem vai morar aqui?</span></div>
    <h2>${e.nome}</h2><div class="vl-sub">${e.gato.nome} quer voltar pra floresta</div>
    <div class="vl-row"><div class="vl-stat"><b>${ic('coin')}${fmt(e.val*multGlobal())}</b>por item</div><div class="vl-stat"><b>${e.ciclo}s</b>por item</div></div>
    ${e.extra?`<p class="vl-small">${e.extra}</p>`:''}
    <div style="height:12px"></div>
    <button class="vl-btn rose" data-cost="${e.abrir}" onclick="vlConstruir('${id}')">construir · ${ic('coin')} ${fmt(e.abrir)}</button>
    <p class="vl-small">a vila cresce e a floresta abre espaço quando a obra termina</p>`,'abrir');
}
window.vlConstruir=function(id){
  const e=estDef(id);
  if(vila.moedas<e.abrir){ toast('faltam moedinhas'); return; }
  vila.moedas-=e.abrir; csDirty=true; obras[id]=Date.now()+5000; if(id==='padaria') avancarTut(3);
  fecharSheet(); montarMundo(); animarFoco(e.x,e.y-30,Math.max(view.s,1.1)); Som.blip(1.2);
  toast('obra começou! 5 segundinhos...');
};
function concluirObra(id){
  delete obras[id];
  if(id==='castelo'){
    vila.castelo++; csDirty=true; escrever(); csDirty=false;
    montarMundo(); Som.fanfarra();
    const c=CASTELO[vila.castelo-1];
    burstHearts(innerWidth/2,innerHeight/2,26);
    modal(`${A3.fig('cas'+vila.castelo,'width:250px')}<h2>${c.nome} restaurado!</h2><p class="vl-small" style="font-size:14px">a Rainha Mimosa mandou uma carta</p><button class="vl-btn rose" onclick="fecharModal();abrirCartaRainha(${vila.castelo-1})">ler carta</button>`);
    atualizarPasso(true);
    return;
  }
  vila.est[id]={lvl:1}; prog[id]=0; csDirty=true; escrever(); csDirty=false; avisarProgresso();
  Ralvo=raioAlvo(); montarMundo(); Som.fanfarra(); popBld(id);
  const e=estDef(id);
  burstHearts(innerWidth/2,innerHeight/2,22);
  modal(`<div class="vl-video" style="margin-bottom:8px">${midia(id,true)}</div><h2>${e.nome} abriu!</h2><p class="vl-small" style="font-size:14px">${e.gato.nome} voltou pra floresta e já está trabalhando${e.extra?'<br><b>'+e.extra+'</b>':''}</p><button class="vl-btn" onclick="fecharModal()">eba!</button>`);
  atualizarHud();
}
/* --- castelo --- */
/* coisas pra fazer no castelo (uma vez por dia cada, menos o baile) */
const LORE=[
  'em Veluma o céu tem três luas. a menor é verde e todo mundo faz pedido pra ela. eu pedi um lugar pra ficar. demorou, mas chegou.',
  'quando eu caí, o bosque inteiro era névoa. o primeiro gato que eu conheci foi a avó da Nuvem. ela me deu sopa e não perguntou nada.',
  'a coroa? foi um presente dos gatos da vila, no meu primeiro inverno. eles achavam que eu era da realeza por causa da capa. eu deixei eles acharem.',
  'sabe por que o castelo ficou em ruínas? eu fiquei triste por muito tempo, e as pedras sentem. foram vocês que trouxeram a alegria de volta.',
  'na academia de Veluma ensinavam a nunca se apegar a um planeta. que bom que vocês dois foram péssimos alunos.',
  'o Felco, o bufão, já foi meu guarda real. ele derrubava a lança toda vez que ria. acabou virando bufão, que é um cargo muito mais importante.',
  'o lago brilha verde em algumas noites. é o pó da minha nave, que afundou lá há muitos invernos. às vezes um peixe come e fica brilhando também.',
  'a Lumi aprendeu a projetar filmes com uma lanterna que eu trouxe da nave. o primeiro filme do cinema foi uma gravação de Veluma.',
  'amor de verdade é parecido com castelo: ninguém constrói num dia, e todo dia alguém tem que trocar uma pedrinha.',
  'eu escrevi um diário a vida inteira. a última página está em branco. acho que estou guardando pra contar a história de vocês dois.',
  'a Melodia compôs a valsa do baile numa noite de chuva. disse que se inspirou em dois gatinhos verdes dividindo um suco.',
  'quando vocês brigam, a vila inteira fica quietinha esperando. quando vocês fazem as pazes, até a fonte espirra mais alto.'
];
const ATIV=[
  {id:'cha',nome:'chá com a Rainha',ic:'crown',req:()=>vila.castelo>=2,trava:'restaure o portão real',desc:'+1 coração e uma história'},
  {id:'jardim',nome:'colher flores',ic:'horta',req:()=>vila.castelo>=3,trava:'restaure o jardim',desc:'+3 corações'},
  {id:'torre',nome:'olhar da torre',ic:'sparkle',req:()=>vila.castelo>=4,trava:'restaure as torres',desc:'acha moedinhas perdidas'},
  {id:'baile',nome:'baile no salão',ic:'violao',req:()=>miniLiberado('baile'),trava:'libera no capítulo do baile',desc:'joguinho de ritmo',jogo:1}
];
const ativFeita=id=>vila.castAtiv&&vila.castAtiv[id]===hojeStr();
function ativProntas(){ if(visitando) return 0; return ATIV.filter(a=>!a.jogo&&a.req()&&!ativFeita(a.id)).length; }
window.vlAtiv=function(id){
  const a=ATIV.find(x=>x.id===id); if(!a||visitando) return;
  if(!a.req()){ toast(a.trava); return; }
  if(a.jogo){ vlJogar('baile'); return; }
  if(ativFeita(id)){ toast('já fez hoje! volta amanhã'); return; }
  vila.castAtiv=vila.castAtiv||{}; vila.castAtiv[id]=hojeStr(); vila.stats.castelo=(vila.stats.castelo||0)+1; csDirty=true;
  if(id==='cha'){ const i=(vila.castAtiv.chaN||0)%LORE.length; vila.castAtiv.chaN=i+1; vila.coracoes+=1;
    modal(`${A3.html({cor:'#fffdf8',det:'#efe2d4',coroa:leu('rainha')?0:1,antenas:leu('rainha')?1:0,capa:1},130)}<h2>chá com a Rainha</h2><div class="vl-letter"><p>${esc(LORE[i])}</p><div class="sig">— Mimosa</div></div><p class="vl-small">${ic('heart')} +1 coração · história ${i+1} de ${LORE.length}</p><button class="vl-btn" onclick="fecharModal()">obrigado, Rainha</button>`); }
  else if(id==='jardim'){ vila.coracoes+=3; burstHearts(innerWidth/2,innerHeight/2,16); toast('um buquê do jardim da Rainha: +3 corações'); Som.chime(); sheetCastelo(); }
  else if(id==='torre'){ const v=Math.round(Math.max(40,vilaRate()*240)); vila.moedas+=v; vila.stats.ganhos+=v; toast(`lá de cima deu pra ver um saquinho de moedas: +${fmt(v)}`); Som.chime(); if(!visitante) spawnVisitante(); sheetCastelo(); }
  escrever(); csDirty=false; atualizarHud(); atualizarDots();
};
function sheetCastelo(){
  const st=vila.castelo, prox=CASTELO[st];
  const lista=CASTELO.map((c,i)=>`<div class="vl-item ${i<st?'done':''}"><div class="ic">${i<st?ICON.sparkle:ICON.hammer}</div><div class="tx"><b>${c.nome}</b><small>${c.desc}${i>=st?` · precisa de ${c.req} construções abertas`:''} · teto de nível ${15+5*i}</small></div></div>`).join('');
  let botao='';
  if(obras.castelo) botao='<button class="vl-btn" disabled>restaurando...</button>';
  else if(prox){
    const ok=nAbertas()>=prox.req;
    botao=ok?`<button class="vl-btn rose" data-cost="${prox.custo}" onclick="vlRestaurar()">restaurar ${prox.nome} · ${ic('coin')} ${fmt(prox.custo)}</button>`
      :`<button class="vl-btn" disabled>abra ${prox.req-nAbertas()} construção(ões) a mais</button>`;
  } else botao=`<div class="vl-item" style="border-color:var(--honey)"><div class="ic">${ICON.crown}</div><div class="tx"><b>ala nova do castelo · nº ${(vila.ala||0)+1}</b><small>+10 no teto de nível de tudo e +5% de produção, pra sempre</small></div><button class="bt honey" data-cost="${custoAla()}" onclick="vlAla()">${ic('coin')} ${fmt(custoAla())}</button></div>`;
  const ativ=`<div class="vl-ativ">${ATIV.map(a=>{ const ok=a.req(), feito=!a.jogo&&ativFeita(a.id);
    return `<button class="${ok?(feito?'':'pronto'):'lock'}" onclick="vlAtiv('${a.id}')"><span class="vl-ic">${a.ic==='crown'?ICON.crown:a.ic==='sparkle'?ICON.sparkle:PROD[a.ic]||ICON.sparkle}</span>${a.nome}<small>${!ok?a.trava:feito?'feito hoje':a.desc}</small></button>`; }).join('')}</div>`;
  abrirSheet(`<div class="castelo3">${A3.fig('cas'+st,'height:250px')}</div>
    <h2>castelo da Rainha Mimosa</h2><div class="vl-sub">${st===0?'em ruínas, coberto de névoa':st<5?`${st} de 5 partes restauradas · +${st*5}% em tudo · nível máximo ${nivelMax()}`:`todo aceso! +25% em tudo · ${vila.ala||0} ala${vila.ala===1?'':'s'} nova${vila.ala===1?'':'s'} · nível máximo ${nivelMax()}`}</div>
    ${botao}${ativ}<div style="height:4px"></div>${lista}`,'castelo');
}
window.vlAla=function(){
  if(vila.castelo<CASTELO.length||visitando) return; const c=custoAla(); if(vila.moedas<c){ toast('faltam moedinhas'); return; }
  vila.moedas-=c; vila.ala=(vila.ala||0)+1; csDirty=true; escrever(); csDirty=false; Som.fanfarra(); burstHearts(innerWidth/2,innerHeight/2,20); toast(`ala ${vila.ala} pronta! agora tudo vai até o nível ${nivelMax()}`); atualizarHud(); atualizarPasso(true); sheetCastelo();
};
window.vlRestaurar=function(){
  const p=CASTELO[vila.castelo]; if(!p||obras.castelo) return;
  if(nAbertas()<p.req){ toast('abram mais estações primeiro'); return; }
  if(vila.moedas<p.custo){ toast('faltam moedinhas'); return; }
  vila.moedas-=p.custo; csDirty=true; obras.castelo=Date.now()+7000;
  fecharSheet(); montarMundo(); animarFoco(CASTELO_POS.x,CASTELO_POS.y-30,Math.max(view.s,1)); Som.blip(1.2);
  toast('os gatinhos pedreiros foram pro castelo!');
};

/* --- painéis da barra --- */
/* =====================================================================
   HISTÓRIA: GABRIX E NATALIX — dois gatos alienígenas disfarçados
   Cada um joga o seu save; alguns capítulos só acontecem quando os
   DOIS chegam lá (a feira e a chuva).
   ===================================================================== */
const HEROIS={g:{nome:'Gabrix',real:'Gabriel',pron:'ele'},n:{nome:'Natalix',real:'Natália',pron:'ela'}};
const outroDe=p=>p==='g'?'n':'g';
const HIST=[
 {id:'queda', t:'prólogo: a queda', premio:3, meta:{}, txt:{
  g:`a última coisa que eu lembro é o alarme da nave gritando e um monte de luz verde. depois, silêncio. acordei numa floresta cheia de árvores fofas e um cheiro de sopa no ar.

sou o Gabrix, da Academia Estelar de Veluma. e pelo jeito, o único que sobrou.

os gatos daqui não podem saber o que eu sou. passei pó de disfarce no pelo, escondi as antenas num gorro e... os óculos ficaram. ninguém desconfia de um gato de óculos, né?

pode não?`,
  n:`minha nave caiu bem no meio da noite. quando abri a escotilha, só tinha estrelas, árvores e um silêncio enorme.

sou a Natalix, da Academia Estelar de Veluma. procurei sinal de outra nave por horas. nada. sou a única.

passei o pó de disfarce, prendi as antenas embaixo da boina e deixei o cabelo solto pra cobrir o resto. de longe pareço uma gata normal. de perto... melhor ninguém chegar perto.`}},
 {id:'disfarce', t:'1. ninguém me vê', premio:3, meta:{ab:2}, txt:{
  g:`os gatos daqui são gentis. a Nuvem me dá sopa, o Toco me ensina a cortar lenha. eu faço todo mundo rir.

mas tem uma coisa estranha: quanto mais eu faço os outros rirem, mais eu sinto que ninguém me conhece de verdade. eles riem do gato engraçado de óculos. o Gabrix de verdade continua escondido embaixo do gorro.

às vezes olho pro céu e dá vontade de ir embora. só não sei pra onde.`,
  n:`hoje a Paçoca elogiou meu jeito de organizar as caixas. eu sorri, mas por dentro pensei: se ela soubesse...

é cansativo fingir o tempo todo. ninguém aqui sabe o que me faz rir de verdade, nem que eu fico brava quando me atraso, nem que eu choro vendo filme.

à noite eu subo na colina e fico olhando as estrelas. dá vontade de fugir. mas fugir pra onde, se eu nem sei mais de onde eu sou?`}},
 {id:'mural', t:'2. o mural de postais', premio:5, meta:{ab:3}, txt:{
  g:`na praça tem um mural onde os viajantes penduram cartões-postais. hoje apareceu um novo: um desenho do mar, com a legenda "lembrança do Rio das Estrelas".

quem desenhou assinou só com uma boina.

não resisti e escrevi embaixo uma piada sobre o tamanho das ondas. no dia seguinte tinha uma resposta: "hahahaha besta".

não sei quem é. mas faz tempo que eu não fico tão curioso.`,
  n:`pendurei um desenho do mar do Rio das Estrelas no mural da praça. ninguém nunca comenta nada lá.

hoje tinha uma piada escrita embaixo. uma piada boba... e eu ri sozinha no meio da praça, igual uma doida.

respondi "hahahaha besta". a letra dele é toda torta. e isso me lembrou alguém da academia: um menino engraçado que vivia num grupo diferente do meu.`}},
 {id:'feira', t:'3. a feira dos viajantes', premio:8, meta:{ab:4,junto:4}, txt:{
  g:`a Rainha anunciou a Feira dos Viajantes, com o show do Felco, o bufão mais engraçado do bosque. chamei os amigos e, num impulso, deixei um convite no mural pra dona da boina.

nunca que ela ia aceitar.

ela aceitou.

quando a vi, quase derrubei a pipoca: era a Natalix. da academia. desde a sexta órbita a gente estudava junto e nunca tinha conversado direito. ela ria das minhas piadas de longe. hoje riu de perto.`,
  n:`eu nunca aceito convite de desconhecido. mas a letra torta do mural me chamou pro show do Felco e eu... fui.

era o Gabrix. o menino engraçado da academia, com o mesmo cabelo bagunçado de sempre (mesmo disfarçado dá pra ver).

passei a noite pensando: se ele é da academia, será que ele também caiu aqui? será que ele também se esconde? não tive coragem de perguntar. mas rir do lado dele foi bom demais.`}},
 {id:'fornada', t:'4. a primeira fornada', premio:6, meta:{ab:5}, mini:'fornada', txt:{
  g:`a Paçoca me pegou pelo gorro na saída da feira: "quem quer ver a Natalix de novo precisa de um motivo. pão é um ótimo motivo."

passei a madrugada inteira na barraquinha sovando massa. a Paçoca corrigia cada dobra ("torto. de novo. torto. de novo."). no fim eu fiz um pão em formato de coração.

ficou parecendo uma batata.

levei mesmo assim. a Natalix virou o pão de um lado, do outro, e perguntou:

"é uma batata?"
"é um coração."
"...é o coração mais feio que eu já vi."

e comeu inteiro, sem deixar uma migalha.`,
  n:`alguém deixou um pão torto na minha porta, embrulhado num guardanapo com um desenho de óculos.

eu sabia quem era. ninguém mais desenha óculos daquele jeito, com as perninhas tortas.

o pão tava meio queimado de um lado e cru do outro. foi o melhor pão que eu comi desde que caí aqui.

fiquei com vergonha de contar que guardei o guardanapo.

guardei. tá na minha gaveta até hoje.`}},
 {id:'lua', t:'5. uma lua cheia por mês', premio:5, meta:{ab:5,mini:1}, txt:{
  g:`tive que me mudar pra uma clareira do outro lado do bosque, pra estudar com os sábios do castelo. agora eu e a Natalix só nos vemos uma vez por mês, na lua cheia, na feira.

como amigos, claro.

mas reparei que ela guarda o lugar do meu lado. e que ela sempre pergunta "pode não?" quando quer alguma coisa e já sabe que eu vou dizer sim.`,
  n:`o Gabrix foi estudar longe. agora é uma lua cheia por mês.

eu conto os dias. não conto pra ninguém que conto os dias.

na última feira ele chegou com o cabelo uma bagunça e eu falei que parecia um ninho de passarinho. ele riu. eu também. e quando ele foi embora, o bosque ficou grande demais de novo.`}},
 {id:'saudade', t:'6. saudade tem cheiro de lago', premio:6, meta:{ab:6}, mini:'pesca', txt:{
  g:`um mês é tempo demais.

estudar com os sábios do castelo é bom, mas toda noite eu descia pro lago e ficava jogando a linha na água só pra ter o que fazer com as patas. o Laranjinha sentava do meu lado e não perguntava nada.

uma noite ele falou, sem tirar o olho da boia:

"saudade é igual pescaria. a gente não manda na hora que o peixe vem. só fica ali, esperando, porque sabe que vale a pena."

eu ri. depois chorei um pouquinho.

o Laranjinha fingiu que estava muito concentrado na boia.`,
  n:`comecei a escrever cartas que eu não mandava.

numa eu contava do filme que tinha visto. noutra, que a sopa da Nuvem tava sem sal. noutra eu só escrevi "volta logo, besta" e mais nada.

dezessete cartas.

quando a lua cheia chegou, levei todas. ele leu uma por uma, sentado no píer do lago, sem falar nada. eu fiquei olhando pra água pra não ter que olhar pra cara dele.

na última ele riu tanto que caiu na água.

(é verdade. tenho testemunha: o Laranjinha.)`}},
 {id:'pegou', t:'7. "você me pegou"', premio:5, meta:{cas:2,mini:4}, txt:{
  g:`mandei uma carta por vagalume-correio, meio brincando: "Natalix, acho que você gosta de mim".

a resposta veio rapidinho, com a letra tremida: "você me pegou. que vergonha."

fiquei olhando pra carta um tempão. aí percebi uma coisa ainda mais estranha: eu também gosto dela. já faz tempo.`,
  n:`eu não acredito que ele perguntou assim, do nada, por carta!

escrevi "você me pegou, que vergonha" e escondi a cara na almofada a noite toda.

depois chegou outro vagalume: "então vamos ver uma história juntos. só nós dois. pode não?"

pode sim.`}},
 {id:'sombras', t:'8. o teatro de sombras', premio:8, meta:{ab:7}, txt:{
  g:`fomos no teatro de sombras do castelo. era uma história de terror, com um monstro de papel que aparecia do nada. ela se assustou e segurou minha pata. não soltou mais.

na saída ela estava tão linda que eu tentei dar um beijo. ela desviou e disse, sorrindo:

"no próximo."

voltei pra minha clareira flutuando. nem precisava de nave.`,
  n:`ele escolheu uma história de terror. eu sabia que ia me assustar e fui mesmo assim, porque era com ele.

segurei a pata dele no primeiro susto e fingi que foi sem querer. não foi.

quando ele tentou me beijar eu fiquei nervosa e disse "no próximo". e cumpri essa promessa na minha cabeça a semana inteira.`}},
 {id:'chuva', t:'9. amores expressos', premio:10, meta:{ab:8,cas:3,junto:8}, txt:{
  g:`dois meses depois, o cinema da Rainha passou um filme antigo de outro mundo: "Amores Expressos". luzes de neon e uma música que gruda na cabeça.

quando acabou, ela me beijou. o próximo tinha chegado.

corremos da chuva pra uma cafeteria. pedi maracujá, ela pediu morango, e em dois minutos ela já tava bebendo o meu.

foi aí que a chuva lavou o pó de disfarce. o pelo dela ficou verde. igual ao meu.

a gente ficou se olhando, pingando, verde... e começou a rir.`,
  n:`"Amores Expressos". eu amo filmes, e esse virou o meu favorito no mesmo instante, porque foi nele que eu dei o beijo que tinha prometido.

na cafeteria eu pedi morango e ele maracujá. o dele, como sempre, era melhor. roubei.

aí a chuva levou o disfarce embora. as antenas dele apareceram. as minhas também.

nunca fui a única. ele também nunca foi o único. a gente só estava se procurando no lugar errado.`}},
 {id:'pedido', t:'10. o cinema fechado', premio:15, meta:{est:'cinema'}, final:true, txt:{
  g:`construí um cinema ao ar livre e pedi pra fecharem só pra nós dois. ela, cinéfila, achou que era só mais uma sessão.

no fim do filme, a lanterna mágica me projetou na tela, falando tudo o que eu sinto. depois tocou a música do nosso primeiro beijo.

a Lumi, do projetor, apareceu com um buquê. eu ajoelhei.

"Natalix, quer namorar comigo?"`,
  n:`ele fechou o cinema inteiro. pra mim.

no final do filme, ele apareceu na tela, falando coisas que eu guardo até hoje. aí começou a música do nosso primeiro beijo e eu já tava chorando antes do buquê chegar.

ele ajoelhou com o cabelo bagunçado de sempre.

claro que eu disse sim.`}},
 {id:'mundo', t:'11. o mundo inteiro', premio:20, meta:{est:'balao'}, txt:{
  g:`a gente consertou uma das naves, mas não pra voltar pra Veluma. transformamos ela num balão de viagem.

primeiro destino? ela quer a China. eu quero o Peru. vamos pros dois. e pro Japão, Chile, Canadá, Itália (pizza!), França e Rússia.

passei a vida querendo ir embora sem saber pra onde. agora eu sei: pra qualquer lugar, desde que seja com ela.

casa não é um planeta. é uma pessoa.`,
  n:`transformamos a nave dele num balão. eu fico com a janela e reclamo do cabelo dele voando.

China primeiro, depois Japão, Peru, Chile, Canadá, Itália, França, Rússia... e cada cafeteria pelo caminho. ele pede maracujá, eu peço morango, e eu sempre fico com o dele.

eu vivia querendo fugir. agora eu só quero ir. é diferente.

casa não é um planeta. é uma pessoa. e a minha tem cabelo bagunçado.`}},
 {id:'veluma', t:'12. o sinal de Veluma', premio:12, meta:{est:'observatorio'}, txt:{
  g:`a Cometa me chamou no observatório no meio da noite. tinha um sinal piscando no céu, verde, no código da academia:

"cadetes perdidos, respondam. a nave de resgate passa na próxima lua nova."

era o caminho de volta pra casa. aquele que eu procurei a vida inteira.

olhei pra Natalix, que tinha ido junto e dormido no segundo minuto, encostada no telescópio.

respondi o sinal com uma frase só: "obrigado, mas eu já cheguei."`,
  n:`acordei no observatório com o Gabrix olhando o telescópio, sério de um jeito que ele quase nunca fica.

"é Veluma", ele disse. "eles podem levar a gente de volta."

pensei na academia, no meu quarto, nas estrelas de lá. depois pensei na cafeteria, no cinema da Lumi, nas feiras de lua cheia. e no cabelo bagunçado dele.

"a gente fica. pode não?", eu falei.

ele riu. "pode não."`}},
 {id:'baile', t:'13. o baile do castelo', premio:12, meta:{cas:4,mini:10}, mini:'baile', txt:{
  g:`a Rainha reabriu o salão e anunciou o primeiro baile em cem invernos.

eu não sei dançar. ensaiei a semana toda com o Toco na serraria (ele conduz, e conduz bem).

na hora H, pisei no pé dela três vezes.

na quarta, ela me segurou pelas orelhas e falou baixinho: "para de contar os passos. olha pra mim."

aí a Melodia começou a valsa, a música ficou devagar, o salão ficou pequeno... e eu esqueci que não sabia dançar.`,
  n:`ele pisou no meu pé. três vezes. eu contei.

mas quando a Melodia tocou a valsa, ele finalmente parou de olhar pro chão e olhou pra mim. e a gente girou tanto que a minha boina voou longe e caiu bem na cabeça da Rainha.

ela usou a boina o resto da noite. disse que combinava com a coroa.

no fim do baile, os vagalumes entraram pelas janelas do salão. o Gabrix falou que tinha combinado com eles. é mentira. mas foi lindo do mesmo jeito.`}},
 {id:'rainha', t:'14. o segredo da Rainha', premio:12, meta:{est:'biblioteca',cas:5}, txt:{
  g:`a Rainha Mimosa chamou a gente na biblioteca e abriu a estante trancada. lá dentro tinha um diário velhinho e um potinho de pó de disfarce, igualzinho ao nosso.

aí ela tirou a coroa, devagar. embaixo tinha duas antenas, branquinhas de tão antigas.

"eu caí aqui há muitos invernos", ela contou. "tive medo de ninguém gostar de mim do jeito que eu era. demorei pra entender que quem gosta de verdade gosta do jeito que a gente é."

a Natalix chorou. eu fingi que não chorei. (chorei.)`,
  n:`a Rainha também caiu do céu. a vida inteira, embaixo da coroa, ela escondeu as antenas.

ela olhou pra mim e disse: "você vivia querendo fugir, né? eu também. aí eu achei um lugar pra ficar. vocês dois acharam um ao outro, que é melhor ainda."

o Gabrix fingiu que não chorou. chorou sim. eu vi.

na saída a Rainha deixou a coroa no trono e foi passear pela vila de antena de fora. os gatinhos acharam lindo.`}},
 {id:'cozinha', t:'15. a receita sem carne', premio:12, meta:{est:'pomar'}, txt:{
  g:`a Natalix é vegetariana e eu... nem tanto. mas hoje eu quis fazer o jantar pra ela. pedi ajuda pra Nuvem, peguei maracujá e morango no pomar e inventei uma sopa de abóbora com queijo.

queimei o pão. salguei a sopa. a cozinha ficou parecendo que caiu outra nave.

ela provou, fez cara séria e falou: "tá horrível. faz de novo amanhã? pode não?"

fiz. e no outro dia. e no outro.`,
  n:`o Gabrix tentou cozinhar pra mim. sozinho, sem carne nenhuma, só pra eu poder comer de tudo.

tava horrível. e era a coisa mais linda que alguém já fez pra mim.

a sobremesa foi um cheesecake de cereja que a Cereja trouxe escondido, porque ela já sabia que a sopa ia dar errado.

dei um beijinho na orelha dele e ele ficou vermelho até a ponta das antenas.`}},
 {id:'atraso', t:'16. cinco minutinhos', premio:12, meta:{ped:15}, txt:{
  g:`a gente marcou de ver o nascer do sol do balão. a Natalix odeia se atrasar e... a gente se atrasou. muito. culpa minha: fiquei arrumando o cabelo (não adiantou nada).

ela ficou brava. brava de verdade, de bico e tudo.

aí eu fiz uma piada muito besta sobre o sol também estar atrasado. ela segurou o riso por três segundos... e explodiu de rir.

o sol nasceu do mesmo jeito, com ela no meu ombro reclamando do meu cabelo. melhor nascer do sol da vida.`,
  n:`eu odeio me atrasar. odeio. e ele sabe.

mas ele fez uma piada tão besta que eu não consegui ficar brava nem cinco minutinhos.

às vezes eu acho que ele se atrasa de propósito só pra me fazer rir depois.

(não conta pra ele que eu acho isso fofo.)`}},
 {id:'medo', t:'17. o medo de perder', premio:15, meta:{mini:20}, txt:{
  g:`fazia semanas que eu sumia toda tarde.

era segredo: eu estava construindo uma casa em cima da árvore mais alta da vila. o Dengo, um filhotinho que apareceu na chuva, ajudava carregando os pregos na boca (e engolindo alguns, acho).

um dia a Natalix me seguiu. me achou no meio das tábuas, todo sujo de serragem... e começou a chorar.

achei que ela tinha odiado.

"eu achei que você tava consertando a nave", ela disse. "que você ia embora."

desci da árvore, abracei ela com serragem e tudo, e falei a coisa mais verdadeira que eu sei:

"eu não sei voltar pra um lugar onde você não está."`,
  n:`o sinal de Veluma voltou a piscar no céu. e o Gabrix começou a sumir toda tarde.

eu juntei as duas coisas e fiz a conta errada.

passei três noites sem dormir, fingindo que tava tudo bem. no quarto dia, segui ele pela floresta.

ele estava construindo uma casa. pra nós.

chorei de alívio, de vergonha, de amor, tudo junto. ele me abraçou todo sujo de serragem e disse: "eu não sei voltar pra um lugar onde você não está."

eu também não.

depois a Rainha me disse: "medo de perder é só o amor olhando pro escuro." acho que ela tem razão.`}},
 {id:'casa', t:'epílogo: a nossa casa', premio:30, meta:{est:'casinha',juntoCap:'medo'}, txt:{
  g:`a gente construiu uma casa em cima da árvore mais alta da vila. tem uma janela pra cada um, uma rede no meio e um cantinho pro Dengo, o filhote que apareceu na nossa porta numa noite de chuva e nunca mais foi embora.

a nave virou balão. a academia virou história pra contar. o disfarce a gente não usa mais: os gatos da vila conhecem a gente de verdade agora. verdinhos, de antena, de óculos e de cabelo bagunçado.

passei a vida achando que tinha caído no lugar errado.

eu caí exatamente onde você estava.`,
  n:`a nossa casa tem cheiro de café (dele) e de morango (meu).

tem filme toda sexta, briga pelo cobertor, "mozi, cadê minha boina?" e "meu bem, viu meus óculos?" toda manhã.

eu não quero mais fugir pra lugar nenhum. todo lugar que eu quero ir, eu quero ir com você.

e de cada viagem a gente volta pra cá. pra casa. pra gente.`}},
 /* ==================== PARTE 2: depois da casa ==================== */
 {id:'convite', t:'parte 2 · 1. a ala vazia', premio:15, meta:{ala:1}, parte:2, txt:{
  g:`a Rainha chamou a gente pra ver a ala nova do castelo. era um corredor enorme, com cinco portas e nenhuma placa.

"o que vai ter aqui?", eu perguntei.

"não sei", ela disse. "por isso chamei vocês. eu passei a vida guardando coisas. vocês dois passam a vida começando."

a Natalix já estava medindo a parede com o rabo.

achei que a nossa história tinha terminado quando a casa ficou pronta. mas casa pronta é só o lugar de onde a gente sai de manhã.`,
  n:`cinco portas vazias. eu fiquei com aquela coceirinha de querer arrumar tudo de uma vez.

o Gabrix queria uma sala só de cochilo. eu queria uma lista. a Rainha queria chá.

no fim a gente combinou: uma porta de cada vez, um negócio de cada vez, e quem reclamar do cabelo do outro perde a vez.

ele perdeu a vez em quatro minutos.`}},
 {id:'calor', t:'parte 2 · 2. o dia mais quente do ano', premio:12, meta:{est:'sorvete'}, mini:'sorvete', parte:2, txt:{
  g:`fez tanto calor que a fogueira do Carvão pediu folga.

a Casquinha abriu a sorveteria e a fila deu a volta no lago. eu pedi maracujá. a Natalix pediu morango, provou o meu, e pediu maracujá também.

"então agora a gente tem dois iguais", eu falei.

"não. agora eu tenho dois", ela respondeu, com as duas casquinhas na pata.

eu fiquei com o guardanapo.`,
  n:`eu nunca peço o sabor certo de primeira. é um dom.

o Gabrix sabe disso, então ele sempre pede o que eu vou querer roubar. descobri hoje. perguntei há quanto tempo ele faz isso.

"desde a cafeteria", ele disse, como se não fosse nada.

desde a cafeteria!

dividi o meu com ele. a última mordida, inclusive. ele sabe o que isso significa.`}},
 {id:'semente', t:'parte 2 · 3. a semente que não nascia', premio:12, meta:{est:'flor'}, parte:2, txt:{
  g:`a Violeta me deu uma semente sem nome. "planta e espera", ela disse.

eu plantei. esperei um dia. cavei pra ver se tava tudo bem. plantei de novo. esperei meio dia. cavei.

"você tá desenterrando a coitada", a Natalix falou.

ela sentou do lado do vaso comigo e proibiu minhas patas de encostarem na terra. ficamos uma semana assim, conversando com um vaso vazio.

nasceu uma florzinha verde. da cor da gente.`,
  n:`o Gabrix não sabe esperar. ele acha que, se não está vendo, é porque deu errado.

eu também sou assim, só que por dentro. eu não cavo o vaso. eu fico acordada pensando no vaso.

então a gente fez um trato: ele não cava, eu durmo. e de manhã a gente olha junto.

teve dia que não tinha nada. a gente olhou junto do mesmo jeito.`}},
 {id:'cartas', t:'parte 2 · 4. dezessete cartas', premio:14, meta:{est:'carta'}, mini:'memoria', parte:2, txt:{
  g:`o Selo reabriu o correio e achou um saco perdido atrás do balcão. dentro tinha um envelope com a minha letra torta.

era de antes da feira. eu tinha escrito "pra quem assina com uma boina" e nunca soube se tinha chegado.

não chegou.

entreguei hoje, com muito atraso e muita vergonha. ela leu em voz alta na frente da vila inteira. dizia só: "sua piada também foi boa. aparece de novo?"

ela apareceu. nem precisou da carta.`,
  n:`lembra das minhas dezessete cartas? o Selo organizou todas num álbum. com data, selo e um laço.

a que diz "volta logo, besta" ficou na capa.

hoje eu escrevi a de número dezoito. é curtinha. deixei embaixo do travesseiro dele, porque o correio é ótimo, mas tem coisa que eu prefiro entregar com a pata.`}},
 {id:'retrato', t:'parte 2 · 5. o retrato torto', premio:12, meta:{est:'arte'}, parte:2, txt:{
  g:`a Aquarela quis pintar um retrato nosso. "fiquem parados", ela pediu.

a gente durou onze segundos.

no quadro eu saí de olho fechado, a Natalix saiu rindo de alguma coisa que eu falei, e tem uma mancha no canto que é o Dengo passando correndo.

a Aquarela pediu desculpa e se ofereceu pra refazer.

"nem pensar", a gente disse junto. está pendurado em cima da lareira. torto também, porque fui eu que preguei.`,
  n:`eu tinha arrumado o cabelo uma hora inteira pra esse retrato.

no segundo onze o Gabrix cochichou "a sua antena tá com sono" e acabou.

quando eu vi o quadro, pensei em quantas fotos bonitas a gente faz com cara de foto. nessa não. nessa eu estou com a cara que eu faço quando estou feliz e ninguém avisou.

eu não sabia que eu tinha essa cara. ele disse que sabia.`}},
 {id:'cansaco', t:'parte 2 · 6. água quente', premio:14, meta:{est:'termas'}, parte:2, txt:{
  g:`tinha dias que eu não parava. pedido, obra, pedido, obra. eu dizia "já vou" e não ia.

a Natalix não brigou. ela pegou minha pata, me levou nas termas do Vapor e colocou uma toalha na minha cabeça.

"dez minutos sem ser útil", ela falou. "você consegue?"

no terceiro minuto eu quase levantei. no quinto eu contei que estava cansado. no oitavo eu dormi.

ela ficou segurando meu óculos pra não molhar.`,
  n:`eu conheço o "já vou" dele. tem o que quer dizer "já vou" e tem o que quer dizer "não sei parar".

não adianta falar "descansa" pra quem está cansado. tem que ir junto.

ele dormiu com a boca aberta. eu fiquei na água olhando o vapor subir, sem fazer nada também. acho que eu precisava disso mais do que ele.

não conta. ele vai ficar se achando.`}},
 {id:'queda2', t:'parte 2 · 7. outra luz verde', premio:18, meta:{ala:2,ped:35}, parte:2, txt:{
  g:`de madrugada a Cometa bateu na nossa porta: "caiu mais um."

era uma nave pequenininha, no mesmo lugar onde a minha caiu. dentro tinha um filhote de Veluma tremendo, com as antenas enroladas num pano.

"eu sou normal", ele falou, antes de qualquer pergunta. "eu sou um gato normal."

eu conhecia aquela frase. eu ensaiei aquela frase na frente do espelho.

tirei o meu gorro velho do baú, mostrei pra ele e disse: "eu também tentei. coça muito, né?"

ele riu. o nome dele é Bip.`,
  n:`o Bip não deixou ninguém ver as antenas. comeu a sopa da Nuvem olhando pra porta, contando os passos até a saída.

eu sentei do lado dele, no chão mesmo, e não falei nada por um tempão. depois desenrolei a minha boina e deixei as minhas antenas aparecerem.

ele olhou, olhou, e perguntou bem baixinho: "e eles gostam de você assim?"

olhei pro Gabrix, que estava tentando equilibrar uma colher no nariz pra fazer o menino rir.

"gostam", eu disse. "principalmente assim."`}},
 {id:'festival', t:'parte 2 · 8. o festival das três luas', premio:18, meta:{ped:50,juntoCap:'queda2'}, parte:2, txt:{
  g:`o Bip contou que sentia falta das três luas de Veluma. aqui só tem uma.

então a vila inteira fez as outras duas. o Toco cortou a madeira, a Aquarela pintou, a Lumi acendeu por dentro. penduramos uma no balão e uma na torre do castelo.

às oito da noite tinha três luas no céu. a menor era verde.

"em Veluma a gente faz um pedido pra ela", o Bip explicou.

eu olhei em volta e não consegui pensar em nada pra pedir.`,
  n:`o Bip tirou o pano das antenas sozinho, no meio da festa, e ninguém fez cena. a Paçoca só disse "tá torto, deixa eu arrumar" e ajeitou uma delas.

eu chorei atrás da barraquinha. o Gabrix me achou, claro. ele sempre me acha.

"pediu o quê pra lua?", ele perguntou.

"não pedi nada", eu falei. "agradeci."`}},
 {id:'pagina', t:'parte 2 · 9. a página em branco', premio:30, meta:{ala:3,mini:30,juntoCap:'festival'}, parte:2, diario:1, txt:{
  g:`lembra do diário da Rainha, aquele com a última página em branco? ela me deu hoje.

"achei que essa página era pra eu contar o fim de vocês", ela disse. "mas vocês não param de acontecer."

sentei com a Natalix na varanda da casa da árvore. a gente tentou escrever. ela corrigiu minha letra. eu desenhei um óculos no canto. o Dengo e o Bip deixaram duas patinhas de tinta sem querer.

no fim, a página ficou uma bagunça e não cabia mais nada.

a gente virou a folha. tinha outra.`,
  n:`a gente ficou com a caneta na mão um tempão, pensando numa frase bonita pra terminar.

aí o Gabrix falou: "e se a gente não terminar?"

então eu escrevi só a data de hoje. e embaixo: "fomos tomar sorvete. ele pediu o que eu queria. choveu na volta. foi um dia bom."

é isso. é essa a história.

amanhã eu escrevo a de amanhã.`}}
];
/* capítulo especial de Natal (fora da ordem: aparece em dezembro) */
const CAP_NATAL={t:'especial · o primeiro Natal',premio:15,txt:{
  g:`em Veluma não tem Natal. quando a Nuvem me explicou, eu entendi assim: "é o dia em que todo mundo finge que não sabe o que tem dentro da caixa".

passei a semana inteira procurando um presente pra Natalix. pensei em estrela, em nave, em castelo. aí perguntei pra ela, como quem não quer nada, o que ela mais queria.

"acordar tarde, comer rabanada e você sem pressa", ela disse.

embrulhei um relógio parado.

ela abriu, olhou os ponteiros, olhou pra mim, e guardou no lugar mais bonito da casa.`,
  n:`nevou na vila. a Rainha jurou que não foi ela. (foi ela.)

eu fiz um cachecol pro Gabrix. ficou comprido demais, tão comprido que dava duas voltas nele e ainda sobrava.

"acho que errei a conta", eu falei.

ele enrolou a ponta que sobrava em mim e ficamos os dois amarrados, tentando andar até a árvore, caindo na neve a cada três passos.

"não errou não", ele disse.`}};
const capIdx=id=>HIST.findIndex(h=>h.id===id);
/* joguinhos: cada um é liberado por um capítulo */
const MINIS={
  fornada:{nome:'fornada da Paçoca',onde:'na barraquinha da feira',est:'padaria',cap:'fornada',ic:'padaria'},
  pesca:{nome:'pescaria do Laranjinha',onde:'na cabana do lago',est:'pesca',cap:'saudade',ic:'pesca'},
  baile:{nome:'baile da Rainha',onde:'no castelo',cap:'baile',ic:'violao'},
  voo:{nome:'voo do balão',onde:'no balão dos viajantes',est:'balao',cap:'mundo',ic:'balao'},
  sorvete:{nome:'torre de sorvete',onde:'na sorveteria',est:'sorvete',cap:'calor',ic:'sorvete'},
  memoria:{nome:'cartas perdidas',onde:'no correio',est:'carta',cap:'cartas',ic:'carta'},
  natal:{nome:'trenó de Natal',onde:'na árvore de Natal',cap:'queda',ic:'pomar',so:()=>NATAL}
};
const MINI_CHEIAS=12; // partidas por dia que valem a recompensa cheia
const miniLiberado=id=>{ const m=MINIS[id]; return !!m && (!m.so||m.so()) && leu(m.cap) && (!m.est||estAberta(m.est)); };
function miniHoje(id){ const x=vila.mini[id]; return x&&x.dia===hojeStr()?x.n:0; }
window.vlJogar=function(id){
  if(visitando){ toast('joguinho só na sua vila'); return; }
  if(!window.VilaMini){ toast('o joguinho ainda está carregando'); return; }
  if(!miniLiberado(id)){ const m=MINIS[id]; toast(`libera no capítulo "${HIST[capIdx(m.cap)].t}"`); return; }
  fecharSheet(); fecharModal(); Som.init();
  const n=miniHoje(id), rec=(vila.mini[id]&&vila.mini[id].rec)||0;
  const info=(n<MINI_CHEIAS?`hoje: ${MINI_CHEIAS-n} de ${MINI_CHEIAS} partidas com prêmio cheio`:'os gatinhos estão cansados: hoje o prêmio é menor')+(rec?` · recorde ${rec}`:'');
  VilaMini.jogar(id,{perfil,info,fim:res=>resultadoMini(id,res)});
};
function resultadoMini(id,res){
  if(!res||(res.saiu&&res.pontos<=0)){ atualizarHud(); return; }
  const n=miniHoje(id), cheio=n<MINI_CHEIAS;
  const base=Math.max(15,vilaRate()*80), m=Math.round(base*(.3+1.3*res.nota)*(cheio?1:.25));
  const h=id==='baile'?res.estrelas+(cheio?1:0):(res.estrelas>=3&&cheio?1:0);
  const reg=vila.mini[id]&&vila.mini[id].dia===hojeStr()?vila.mini[id]:{dia:hojeStr(),n:0,rec:(vila.mini[id]&&vila.mini[id].rec)||0};
  reg.n++; const recorde=res.pontos>reg.rec; if(recorde) reg.rec=res.pontos; vila.mini[id]=reg;
  vila.moedas+=m; vila.coracoes+=h; vila.stats.ganhos+=m; vila.stats.mini=(vila.stats.mini||0)+1; csDirty=true; if(!res.saiu){ progMissao('mini',1); evMini(); } if(res.estrelas) progMissao('estrelas',res.estrelas);
  if(id==='pesca'&&res.extra.peixes.includes('verde')) vila.stats.peixeVerde=(vila.stats.peixeVerde||0)+1;
  if(res.estrelas>=3) vila.stats['tres_'+id]=(vila.stats['tres_'+id]||0)+1;
  progMissao('ganhos',m);
  escrever(); csDirty=false; atualizarHud(); atualizarPasso(true); atualizarDots();
  const est=[0,1,2].map(i=>`<svg viewBox="0 0 24 24"><path d="M12 2 L14.9 8.6 L22 9.3 L16.6 14 L18.2 21 L12 17.3 L5.8 21 L7.4 14 L2 9.3 L9.1 8.6 Z" fill="${i<res.estrelas?'#f2c14e':'#e9dfcf'}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/></svg>`).join('');
  const frase=res.saiu?'saiu no meio, mas valeu!':res.estrelas>=3?'perfeito!':res.estrelas===2?'muito bem!':res.estrelas===1?'tá pegando o jeito!':'na próxima vai!';
  if(id==='natal') vila.stats.treno=(vila.stats.treno||0)+1;
  modal(`<h2>${MINIS[id].nome}</h2><div class="vl-estrelas">${est}</div><p class="vl-small" style="font-size:15px;margin:0">${frase}${recorde?' <b>novo recorde!</b>':''}</p>
    <div class="big">${res.pontos} pontos</div>
    <p class="vl-small" style="font-size:14px">${ic('coin')} +${fmt(m)}${h?` · ${ic('heart')} +${h}`:''}${cheio?'':' (prêmio menor: já jogou bastante hoje)'}</p>
    <button class="vl-btn rose" onclick="vlJogar('${id}')">jogar de novo</button><div style="height:8px"></div><button class="vl-btn" onclick="fecharModal()">voltar pra vila</button>`);
  if(res.estrelas>=2){ Som.chime(); burstHearts(innerWidth/2,innerHeight/2,res.estrelas*8); }
  if(vila.stats.mini===1) setTimeout(()=>toast('primeiro joguinho! eles também ajudam a história a andar'),900);
}
function blocoJogo(estId){
  const id=Object.keys(MINIS).find(k=>MINIS[k].est===estId); if(!id) return '';
  const m=MINIS[id];
  if(!leu(m.cap)) return `<div class="vl-jogo" style="opacity:.6"><span class="vl-ic" style="width:36px;height:36px">${ICON.crown}</span><div class="tx"><b>${m.nome}</b><small>libera no capítulo "${HIST[capIdx(m.cap)].t}"</small></div></div>`;
  const n=miniHoje(id);
  return `<div class="vl-jogo"><span class="vl-ic" style="width:36px;height:36px">${PROD[m.ic]||ICON.sparkle}</span><div class="tx"><b>${m.nome}</b><small>${n<MINI_CHEIAS?`${MINI_CHEIAS-n} partidas com prêmio cheio hoje`:'prêmio menor até amanhã'}${vila.mini[id]&&vila.mini[id].rec?` · recorde ${vila.mini[id].rec}`:''}</small></div><button class="vl-btn rose" onclick="vlJogar('${id}')">${ic('play')} jogar</button></div>`;
}
window.vlJogos=function(){
  if(visitando){ toast('joguinho só na sua vila'); return; }
  const l=Object.keys(MINIS).filter(k=>!MINIS[k].so||MINIS[k].so()).map(k=>{ const m=MINIS[k], ok=miniLiberado(k), n=miniHoje(k), rec=vila.mini[k]&&vila.mini[k].rec;
    return `<div class="vl-item ${ok?'':'lock'}"><div class="ic">${k==='natal'?A3.fig('d_presentes','width:46px'):PROD[m.ic]||ICON.sparkle}</div><div class="tx"><b>${m.nome}</b><small>${ok?`${n<MINI_CHEIAS?`${MINI_CHEIAS-n} partidas com prêmio cheio hoje`:'prêmio menor até amanhã'}${rec?` · recorde ${rec}`:''}`:!leu(m.cap)?`libera no capítulo "${HIST[capIdx(m.cap)].t}"`:`construa: ${estDef(m.est).nome}`}</small></div>${ok?`<button class="bt" onclick="vlJogar('${k}')">jogar</button>`:'<span class="bt no">trancado</span>'}</div>`; }).join('');
  const g=`<div class="vl-item"><div class="ic">${ICON.garra}</div><div class="tx"><b>máquina de brindes</b><small>chapéus, móveis e pelúcias que não vendem em lugar nenhum · ${vila.fichas} ${vila.fichas===1?'ficha':'fichas'}</small></div><button class="bt" onclick="vlGarra()">jogar</button></div>`;
  abrirSheet(`<h2>joguinhos</h2><div class="vl-sub">dão moedas, corações e ajudam a história a andar</div>${g}${l}`,'jogos');
};
/* ordem antiga (até a v5): os índices salvos em cap mudaram quando entraram capítulos novos */
const HIST_V5=['queda','disfarce','mural','feira','lua','pegou','sombras','chuva','pedido','mundo','veluma','rainha','cozinha','atraso','casa'];
function capDeVersao(cap,v){ if(!Array.isArray(cap)) return []; if((Number(v)||0)>=6) return cap.filter(n=>Number.isInteger(n)); return cap.map(n=>capIdx(HIST_V5[n])).filter(n=>n>=0); }
const leu=id=>vila.cap.includes(capIdx(id));
const revelado=()=>leu('chuva');

/* postais trazidos pelo balão */
const POSTAIS=[
  {id:'china',nome:'China',desc:'a Grande Muralha',bg:'#f6d6c8'},
  {id:'japao',nome:'Japão',desc:'cerejeiras e um portal vermelho',bg:'#fbe3ea'},
  {id:'peru',nome:'Peru',desc:'montanhas que tocam as nuvens',bg:'#dbe9cf'},
  {id:'chile',nome:'Chile',desc:'as estrelas do deserto',bg:'#2f3a63'},
  {id:'canada',nome:'Canadá',desc:'lagos e folhas de bordo',bg:'#d7e8f0'},
  {id:'italia',nome:'Itália',desc:'pizza vegetariana de verdade',bg:'#f8e6c4'},
  {id:'franca',nome:'França',desc:'a torre de ferro de Paris',bg:'#e3e3f3'},
  {id:'russia',nome:'Rússia',desc:'cúpulas coloridas',bg:'#f3dcdc'},
  {id:'hongkong',nome:'Hong Kong',desc:'o neon de Amores Expressos',bg:'#2b2440'},
  {id:'rio',nome:'Rio das Estrelas',desc:'o mar do primeiro postal',bg:'#d3ecf2'}
];
function postalSVG(p,ok){
  const I='#4a3a2e';
  const arte={
    china:`<path d="M6 62 L28 46 L48 54 L70 38 L92 48 L114 36" stroke="#b5654a" stroke-width="6" fill="none" stroke-linejoin="round"/><path d="M26 44 v-5 M46 52 v-5 M68 36 v-5 M90 46 v-5" stroke="#b5654a" stroke-width="4"/><path d="M0 70 Q40 52 80 64 T120 60 V80 H0Z" fill="#9cc27c"/>`,
    japao:`<path d="M36 70 V36 M84 70 V36" stroke="#d1453b" stroke-width="5"/><path d="M28 34 Q60 26 92 34" stroke="#d1453b" stroke-width="6" fill="none"/><path d="M34 44 H86" stroke="#d1453b" stroke-width="4"/>${[[18,20],[100,18],[108,30],[12,34]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="6" fill="#f6b6c8"/>`).join('')}`,
    peru:`<path d="M0 72 L30 30 L52 52 L74 20 L120 72 Z" fill="#86a86b" stroke="${I}" stroke-width="1.6"/><path d="M58 50 h30 M54 58 h40 M50 66 h50" stroke="#c9b18a" stroke-width="2.4"/><ellipse cx="96" cy="22" rx="14" ry="5" fill="#fff"/>`,
    chile:`${[[14,14],[34,26],[60,10],[84,22],[104,12],[50,34],[94,40]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="1.8" fill="#fff4b0"/>`).join('')}<path d="M0 66 Q30 50 60 62 T120 58 V80 H0Z" fill="#d9a46b"/>`,
    canada:`<rect x="0" y="54" width="120" height="26" fill="#86afcf"/><path d="M60 14 L64 26 L74 22 L70 34 L80 36 L68 44 L70 52 L60 48 L50 52 L52 44 L40 36 L50 34 L46 22 L56 26 Z" fill="#d1453b" stroke="${I}" stroke-width="1.4"/><path d="M60 48 V60" stroke="${I}" stroke-width="2"/>`,
    italia:`<path d="M30 20 L96 34 L40 70 Z" fill="#f2c14e" stroke="${I}" stroke-width="2"/><path d="M30 20 L96 34" stroke="#c99a6b" stroke-width="6"/>${[[50,36],[66,40],[48,52],[62,30]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="4" fill="#d1453b"/>`).join('')}<circle cx="56" cy="46" r="3" fill="#86a86b"/>`,
    franca:`<path d="M60 10 L48 70 M60 10 L72 70 M52 50 H68 M55 32 H65 M44 70 Q60 52 76 70" stroke="#6b5440" stroke-width="3" fill="none"/>`,
    russia:`${[[34,'#e3798a'],[60,'#86afcf'],[86,'#86a86b']].map((q,i)=>`<rect x="${q[0]-9}" y="${44-i%2*6}" width="18" height="${30+i%2*6}" fill="#f5efe3" stroke="${I}" stroke-width="1.4"/><path d="M${q[0]-12} ${44-i%2*6} C${q[0]-12} ${30-i%2*6} ${q[0]} ${26-i%2*6} ${q[0]} ${18-i%2*6} C${q[0]} ${26-i%2*6} ${q[0]+12} ${30-i%2*6} ${q[0]+12} ${44-i%2*6} Z" fill="${q[1]}" stroke="${I}" stroke-width="1.4"/>`).join('')}`,
    hongkong:`${[[14,30,14,40,'#ff6fa8'],[34,18,16,52,'#6fd6ff'],[56,26,14,44,'#ffd36b'],[76,14,18,56,'#ff6fa8'],[98,28,14,42,'#6fd6ff']].map(q=>`<rect x="${q[0]}" y="${q[1]}" width="${q[2]}" height="${q[3]}" fill="none" stroke="${q[4]}" stroke-width="2.4"/>`).join('')}`,
    rio:`<path d="M0 56 Q20 50 40 56 T80 56 T120 56 V80 H0Z" fill="#86afcf"/><path d="M70 56 C74 30 84 24 92 26 C98 30 100 44 104 56 Z" fill="#86a86b" stroke="${I}" stroke-width="1.4"/><circle cx="24" cy="22" r="9" fill="#f2c14e"/>`
  }[p.id];
  return `<svg viewBox="0 0 120 80"><rect x="1" y="1" width="118" height="78" rx="6" fill="${p.bg}" stroke="${I}" stroke-width="2"/>${ok?arte:'<text x="60" y="48" text-anchor="middle" font-size="26" fill="#c2ac88">?</text>'}<rect x="94" y="6" width="18" height="20" rx="2" fill="#fbf7ef" stroke="#c2ac88" stroke-width="1.4" stroke-dasharray="2 2"/></svg>`;
}

/* falas dos heróis conforme a história avança */
function falasEu(){
  const g=perfil==='g';
  if(revelado()) return g?['maracujá, sempre.','ela roubou meu suco de novo. vale a pena.','casa não é um planeta.','pode não?']:['morango... mas o maracujá dele é melhor','mozi, arruma esse cabelo!','queria um cheesecake de cereja agora','pode não?'];
  if(leu('feira')) return g?['a Natalix riu da minha piada. de novo.','falta quanto pra lua cheia?','será que ela também esconde alguma coisa?','pode não?']:['a letra torta dele é horrível. eu adoro.','o cabelo dele tava uma bagunça de novo','será que ele também é... não, né?','pode não?'];
  return g?['será que tem mais alguém como eu por aqui?','esse gorro coça as antenas...','fiz a Nuvem rir. ponto pro Gabrix.','às vezes dá vontade de ir embora... mas pra onde?']:['ninguém aqui sabe quem eu sou de verdade','essa boina esconde duas antenas, shh','quero fugir... mas pra onde?','já tô atrasada pra alguma coisa, com certeza'];
}
function falasParceiro(){
  const parG=perfil==='n';
  if(revelado()) return parG?['meu bem! trouxe maracujá pra gente','pode não? *faz careta*','*conta uma piada péssima*','meu cabelo tá ótimo, obrigado']:['mozi, seu cabelo tá uma bagunça','me dá um gole do seu? o seu é sempre melhor','*beijinho na orelha*','a gente vai se atrasar!!','pode não?'];
  return parG?['oi, Natalix! viu o show do Felco?','*faz uma piada sobre as ondas do Rio das Estrelas*','guarda um lugar pra mim na próxima lua cheia?']:['hahahaha besta','guardei um lugar pra você','sua letra é horrível, sabia?'];
}
const FALAS_RAINHA=['bem-vindos à minha floresta, viajantes','que gorro curioso... nunca vi um gato de antenas. digo, de gorro.','vocês dois me lembram uma história muito antiga','a feira dos viajantes é a minha festa favorita'];
function falasRainha(){
  if(leu('rainha')) return ['a coroa pesava. as antenas, não','obrigada por me deixarem ser eu mesma','Veluma é longe. aqui é perto do coração','cuidem um do outro: é a única magia que nunca falha'];
  if(revelado()) return ['verdinhos! eu sabia. rainha sabe das coisas','a chuva daqui revela segredos, já disseram?','vocês ficam lindos sem disfarce','um dia eu conto o meu segredo também'];
  return FALAS_RAINHA;
}

/* ---------------- perfis e saves separados ---------------- */
let perfil=LS.get('vilaPerfil',null); if(perfil!=='g'&&perfil!=='n') perfil=null;
let parceiro=null, parceiroDados=null, legado=null, refEu=null, refOutro=null, unsubEu=null, unsubOutro=null;
let refCorreioEu=null, refCorreioOutro=null, unsubCorreio=null, correio=[];
const chaveLocal=()=>'vilaCats_'+perfil;
function deLegado(d){
  if(!d) return null;
  if(d.v===3||d.v===4||d.v===5){ const v=normalizar(d); v.cap=[]; v.postais=[]; return v; }
  if(d.v===2||'catsOwned' in d||'banked' in d){
    const v=novaVila(); v.moedas=Number(d.moedas||d.banked)||0;
    const ol=d.est&&d.est.padaria?Number(d.est.padaria.lvl)||1:Number(d.potLevel)||1;
    v.est.sopa={lvl:Math.max(1,ol)}; v.coracoes=Math.max(0,(Number(d.gatos||d.catsOwned)||1)-1)*2;
    v.decor=Math.min(DECORS.length,Number(d.decorLvl||d.toppingLevel)||0); v.lastTs=Number(d.lastTs)||Date.now(); return v;
  }
  return null;
}
function conectarPerfil(){
  const loc=LS.get(chaveLocal(),null);
  if(loc) vila=normalizar(loc);
  else { vila=deLegado(LS.get('vilaCats',null))||deLegado(legado)||novaVila(0); }
  salvarLocal();
  parceiro=null; parceiroDados=null; correio=[];
  if(unsubEu){ unsubEu(); unsubEu=null; } if(unsubOutro){ unsubOutro(); unsubOutro=null; } if(unsubCorreio){ unsubCorreio(); unsubCorreio=null; }
  if(!fb||typeof mainRef==='undefined'||!mainRef) return;
  refEu=mainRef.collection('extras').doc('vila_'+perfil);
  refOutro=mainRef.collection('extras').doc('vila_'+outroDe(perfil));
  refCorreioEu=mainRef.collection('extras').doc('correio_'+perfil);
  refCorreioOutro=mainRef.collection('extras').doc('correio_'+outroDe(perfil));
  unsubEu=refEu.onSnapshot(s=>remotoEu(s.exists?s.data():null),()=>{});
  unsubOutro=refOutro.onSnapshot(s=>{
    const d=s.exists?s.data():null;
    const antes=parceiro;
    parceiroDados=d;
    parceiro=d?{abertas:ESTACOES.filter(e=>d.est&&d.est[e.id]&&Number(d.est[e.id].lvl)>0).length,cap:capDeVersao(d.cap,d.v),lastTs:Number(d.lastTs)||0,nivel:0}:null;
    if(antes&&parceiro&&csAberto){ // novidades do outro
      const o=HEROIS[outroDe(perfil)].nome;
      if(parceiro.cap.length>antes.cap.length){ const h=HIST[parceiro.cap[parceiro.cap.length-1]]; if(h) toast(`${o} leu "${h.t}"`); }
      else if(parceiro.abertas>antes.abertas) toast(`${o} abriu uma construção nova`);
    }
    if(visitando&&d){ vila=normalizar(d); montarMundo(); }
    if(csAberto){ if(!visitando) montarMundo(); atualizarDots(); atualizarPasso(true); }
  },()=>{});
  unsubCorreio=refCorreioEu.onSnapshot(s=>{
    const d=s.exists?s.data():null; const antes=correio.length;
    correio=(d&&Array.isArray(d.itens)?d.itens:[]).filter(x=>x&&typeof x==='object'&&PRESENTES[x.tipo]);
    if(csAberto&&correio.length>antes){ toast(`chegou presente de ${HEROIS[outroDe(perfil)].nome}!`); Som.chime(); }
    atualizarDots(); atualizarPasso(true);
  },()=>{});
}
function remotoEu(d){
  if(visitando){ if(d&&!(d.by===CLIENT_ID)) minhaVila=normalizar(d); return; }
  if(!d){ // primeira vez deste jogador na nuvem: herda o save antigo do casal
    if(!LS.get(chaveLocal(),null)){ const v=deLegado(legado); if(v) vila=v; }
    escrever(); if(csAberto){ montarMundo(); atualizarHud(); } return;
  }
  if(d.by===CLIENT_ID && Number(d.lastTs)<=vila.lastTs) return;
  if(Number(d.lastTs)<vila.lastTs-1500){ escrever(); return; }
  vila=normalizar(d); salvarLocal();
  if(csAberto){ montarMundo(); atualizarHud(); }
  window.atualizarTagCozy();
}
function parceiroOk(n){ if(!fb) return true; return !!parceiro && parceiro.abertas>=n; }
const parceiroOnline=()=>parceiro&&Date.now()-parceiro.lastTs<3*60*1000;

/* ---------------- avisos no celular (ntfy, o mesmo dos recados) ---------------- */
function avisar(titulo,texto,chave){
  try{
    if(chave){ const k='vilaAviso_'+perfil+'_'+chave; if(LS.get(k,false)) return; LS.set(k,true); }
    const topic=(typeof DB!=='undefined'&&DB.ntfyTopic)||'';
    if(!topic||!navigator.onLine) return;
    fetch(`https://ntfy.sh/${encodeURIComponent(topic)}`,{method:'POST',body:texto,headers:{'Title':titulo.normalize('NFD').replace(/[^\x20-\x7E]/g,''),'Tags':'cat'}}).catch(()=>{});
  }catch(e){}
}
function avisarProgresso(){
  if(!perfil||!fb) return;
  const eu=HEROIS[perfil].nome, o=HEROIS[outroDe(perfil)].nome;
  HIST.forEach(h=>{ if(h.meta.junto&&nAbertas()>=h.meta.junto) avisar(`${eu} chegou em: ${h.t}`,`se você estava esperando, ${o}, a história de vocês continua na vila!`,'junto_'+h.id); });
}

/* ---------------- presentes (correio entre as duas vilas) ---------------- */
const PRESENTES={
  carta:{nome:'cartinha',desc:'um recadinho seu',ic:ICON.letter,custo:()=>({}),ganho:'+2 corações'},
  buque:{nome:'buquê de flores',desc:'custa 5 corações seus, ela/ele ganha 8',ic:'<svg viewBox="0 0 32 32"><path d="M16 30 L11 17 M16 30 L16 15 M16 30 L21 17" stroke="#5f824b" stroke-width="2"/><path d="M9 20 L16 30 L23 20 Z" fill="#f5efe3" stroke="#6b5440" stroke-width="1.8"/><circle cx="11" cy="13" r="5" fill="#e3798a" stroke="#6b5440" stroke-width="1.6"/><circle cx="21" cy="13" r="5" fill="#f2c14e" stroke="#6b5440" stroke-width="1.6"/><circle cx="16" cy="8" r="5" fill="#f2a7b8" stroke="#6b5440" stroke-width="1.6"/></svg>',custo:()=>({h:5}),ganho:'+8 corações'},
  moedas:{nome:'saquinho de moedas',desc:'manda 25% das suas moedas',ic:ICON.coin,custo:()=>({m:Math.floor(vila.moedas*.25)}),ganho:'moedas'},
  doce:{nome:'cheesecake de cereja',desc:'da cafeteria: custa 3 corações, vale 6',ic:MENU.find(m=>m.id==='cheesecake').svg,req:'cafe',custo:()=>({h:3}),ganho:'+6 corações'}
};
function aplicarPresente(x){
  if(x.tipo==='carta') vila.coracoes+=2;
  else if(x.tipo==='buque') vila.coracoes+=8;
  else if(x.tipo==='doce') vila.coracoes+=6;
  else if(x.tipo==='moedas'){ const v=Math.max(0,Number(x.valor)||0); vila.moedas+=v; vila.stats.ganhos+=v; }
  vila.stats.recebidos++; csDirty=true;
}
let abaCorreio='rec';
window.abrirCorreio=function(aba){
  if(visitando) vlVoltarVisita();
  if(aba) abaCorreio=aba==='enviar'?'env':aba;
  const o=HEROIS[outroDe(perfil)].nome;
  const tabs=`<div class="vl-tabs"><button class="${abaCorreio==='rec'?'on':''}" onclick="abrirCorreio('rec')">recebidos${correio.length?' ('+correio.length+')':''}</button><button class="${abaCorreio==='env'?'on':''}" onclick="abrirCorreio('env')">mandar pra ${o}</button></div>`;
  let corpo='';
  if(!fb) corpo='<p class="vl-small" style="font-size:14px">o correio precisa de internet pra levar os presentes entre as duas vilas.</p>';
  else if(abaCorreio==='rec'){
    corpo=correio.length?correio.slice().sort((a,b)=>a.ts-b.ts).map(x=>{ const P=PRESENTES[x.tipo];
      return `<div class="vl-item"><div class="ic">${P.ic}</div><div class="tx"><b>${P.nome}</b><small>de ${esc(HEROIS[x.de]?HEROIS[x.de].nome:o)}${x.msg?' · "'+esc(String(x.msg).slice(0,40))+(String(x.msg).length>40?'…':'')+'"':''}</small></div><button class="bt leaf" onclick="vlAbrirPresente('${esc(x.id)}')">abrir</button></div>`; }).join('')
      :`<p class="vl-small" style="font-size:14px">nada no correio ainda... que tal mandar algo pra ${o}?</p>`;
  } else {
    const ops=Object.entries(PRESENTES).map(([k,P])=>{ const bloq=P.req&&!estAberta(P.req), c=P.custo(), falta=(c.h&&vila.coracoes<c.h)||(k==='moedas'&&c.m<1);
      return `<div class="vl-item"><div class="ic">${P.ic}</div><div class="tx"><b>${P.nome}</b><small>${bloq?'precisa da cafeteria':P.desc}${k==='moedas'?` (${fmt(c.m)})`:''}</small></div>${bloq?'<span class="bt no">trancado</span>':`<button class="bt ${falta?'no':''}" onclick="vlEnviarPresente('${k}')">mandar</button>`}</div>`; }).join('');
    corpo=`<textarea id="vl-msg" class="vl-txt" maxlength="200" placeholder="escreve um recadinho pra ${o} (opcional)"></textarea>${ops}<p class="vl-small">${o} recebe um aviso no celular (o mesmo dos recados)</p>`;
  }
  abrirSheet(`<span class="vl-ic" style="width:54px;height:54px;display:block;margin:0 auto">${ICON.mail}</span><h2>correio da vila</h2><div class="vl-sub">presentes entre a vila de vocês dois</div>${tabs}${corpo}`,'correio');
};
window.vlEnviarPresente=function(tipo){
  const P=PRESENTES[tipo]; if(!P||!fb||!refCorreioOutro) return;
  if(P.req&&!estAberta(P.req)) return;
  const c=P.custo();
  if(c.h&&vila.coracoes<c.h){ toast('faltam corações'); return; }
  if(tipo==='moedas'&&c.m<1){ toast('você ainda não tem moedas pra mandar'); return; }
  const msg=String(($('vl-msg')||{}).value||'').trim().slice(0,200);
  if(tipo==='carta'&&!msg){ toast('escreve o recadinho primeiro'); return; }
  const item={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),de:perfil,tipo,msg,valor:c.m||0,ts:Date.now()};
  if(c.h) vila.coracoes-=c.h; if(c.m) vila.moedas-=c.m;
  vila.stats.presentes++; csDirty=true; escrever(); csDirty=false; atualizarHud();
  refCorreioOutro.set({itens:firebase.firestore.FieldValue.arrayUnion(item)},{merge:true}).then(()=>{
    toast(`${P.nome} enviado pra ${HEROIS[outroDe(perfil)].nome}!`); Som.chime(); burstHearts(innerWidth/2,innerHeight/2,14);
    avisar(`${HEROIS[perfil].nome} te mandou um presente`,`${P.nome} na vila${msg?': "'+msg+'"':''}`);
  }).catch(()=>{ if(c.h) vila.coracoes+=c.h; if(c.m) vila.moedas+=c.m; vila.stats.presentes--; csDirty=true; atualizarHud(); toast('não consegui mandar... tenta de novo'); });
  abrirCorreio('env');
};
window.vlAbrirPresente=function(id){
  const x=correio.find(i=>i.id===id); if(!x) return;
  correio=correio.filter(i=>i!==x);
  aplicarPresente(x); escrever(); csDirty=false; atualizarHud(); atualizarDots(); atualizarPasso(true);
  if(refCorreioEu) refCorreioEu.update({itens:firebase.firestore.FieldValue.arrayRemove(x)}).catch(()=>{});
  const P=PRESENTES[x.tipo], de=HEROIS[x.de]?HEROIS[x.de].nome:'';
  Som.fanfarra(); burstHearts(innerWidth/2,innerHeight/2,24);
  modal(`<span class="vl-ic" style="width:70px;height:70px">${P.ic}</span><h2>${P.nome}</h2><p class="vl-small" style="font-size:14px">de ${esc(de)} · ${x.tipo==='moedas'?fmt(x.valor)+' moedas':P.ganho}</p>${x.msg?`<div class="vl-letter" style="text-align:left"><p>${esc(x.msg)}</p><div class="sig">— ${esc(de)}</div></div>`:''}<button class="vl-btn rose" onclick="fecharModal();abrirCorreio('rec')">${x.de==='g'?'obrigada, mozi':'obrigado, meu bem'}</button>`);
};

/* ---------------- visitar a vila do outro (só olhar) ---------------- */
let obrasBak=null;
window.vlVisitar=function(){
  if(visitando) return;
  if(!parceiroDados){ toast(fb?`${HEROIS[outroDe(perfil)].nome} ainda não tem vila salva`:'visitar precisa de internet'); return; }
  escrever(); csDirty=false;
  vila.stats.visitas++; minhaVila=vila; vila=normalizar(parceiroDados); visitando=true;
  obrasBak=obras; obras={};
  cats.forEach(c=>{ c.pedido=null; }); if(visitante) removerVisitante();
  fecharSheet(); fecharModal(); root.classList.add('visita');
  sairOrg(true); limparEventos();
  Ralvo=raioAlvo(); montarMundo(); atualizarHud(); atualizarPasso(true); atualizarDots();
  animarFoco(CX,CY-30,zoomInicial());
  toast(`bem-vindo à vila de ${HEROIS[outroDe(perfil)].nome}!`);
};
window.vlVoltarVisita=function(){
  if(!visitando) return;
  visitando=false; vila=minhaVila; minhaVila=null; obras=obrasBak||{}; obrasBak=null;
  root.classList.remove('visita'); csDirty=true;
  Ralvo=raioAlvo(); montarMundo(); atualizarHud(); atualizarPasso(true); atualizarDots();
  animarFoco(CX,CY-30,zoomInicial());
};
function sheetVisita(id){
  const e=estDef(id), l=estLvl(id), o=HEROIS[outroDe(perfil)].nome;
  abrirSheet(`<div class="vl-video">${midia(id,true)}<span class="tag"><span class="vl-ic">${PROD[id]}</span>${e.gato.nome} trabalhando</span></div>
    <h2>${e.nome}</h2><div class="vl-sub">na vila de ${o} · nível ${l} · construção ${FASES[faseDe(l)]}</div>
    <button class="vl-btn rose" onclick="abrirCorreio('env')">mandar um presente pra ${o}</button><div style="height:10px"></div>
    <button class="vl-btn" onclick="vlVoltarVisita();vlFecharSheet()">voltar pra minha vila</button>`,'visita');
}

/* capítulos disponíveis: em ordem, cumprindo os requisitos (meta) */
function metaOk(m){
  if(m.ab && nAbertas()<m.ab) return false;
  if(m.cas && vila.castelo<m.cas) return false;
  if(m.ala && (vila.ala||0)<m.ala) return false;
  if(m.est && !estAberta(m.est)) return false;
  if(m.ped && (vila.stats.pedidos||0)<m.ped) return false;
  if(m.mini && (vila.stats.mini||0)<m.mini) return false;
  return true;
}
function parceiroLeu(id){ if(!fb) return true; return !!parceiro && parceiro.cap.includes(capIdx(id)); }
function juntoOk(m){ if(m.junto && !parceiroOk(m.junto)) return false; if(m.juntoCap && !parceiroLeu(m.juntoCap)) return false; return true; }
function capDisponivel(i){
  const h=HIST[i]; if(!h) return false;
  if(i>0 && !vila.cap.includes(i-1)) return false;
  return metaOk(h.meta) && juntoOk(h.meta);
}
function cartasNovas(){ if(visitando) return []; return HIST.map((h,i)=>i).filter(i=>!vila.cap.includes(i)&&capDisponivel(i)); }
function textoMeta(m){
  const p=[];
  if(m.ab && nAbertas()<m.ab) p.push(`abra ${m.ab} construções (${nAbertas()}/${m.ab})`);
  if(m.cas && vila.castelo<m.cas) p.push(`restaure ${CASTELO[m.cas-1].art} ${CASTELO[m.cas-1].nome} do castelo`);
  if(m.ala && (vila.ala||0)<m.ala) p.push(`construa ${m.ala===1?'uma ala nova':m.ala+' alas novas'} no castelo (${vila.ala||0}/${m.ala})`);
  if(m.est && !estAberta(m.est)) p.push(`construa: ${estDef(m.est).nome}`);
  if(m.ped && (vila.stats.pedidos||0)<m.ped) p.push(`atenda ${m.ped} pedidos do cardápio (${vila.stats.pedidos||0}/${m.ped})`);
  if(m.mini && (vila.stats.mini||0)<m.mini) p.push(`jogue ${m.mini} partidas dos joguinhos (${vila.stats.mini||0}/${m.mini})`);
  return p.join(' e ');
}
function motivoTrava(i){
  const h=HIST[i];
  if(i>0&&!vila.cap.includes(i-1)) return 'leia o capítulo anterior';
  if(!metaOk(h.meta)) return textoMeta(h.meta);
  if(!juntoOk(h.meta)){ const o=HEROIS[outroDe(perfil)].nome;
    if(!parceiro) return `esperando ${o} começar a jogar`;
    if(h.meta.junto) return `esperando ${o} chegar aqui (${parceiro.abertas}/${h.meta.junto} construções)`;
    return `esperando ${o} ler "${HIST[capIdx(h.meta.juntoCap)].t}"`; }
  return '';
}

/* ---------------- painel da história ---------------- */
let abaRainha='cap', abaGatos='album';
window.vlPainel=function(p,aba){
  if(visitando){ toast('volte pra sua vila pra abrir isso'); return; }
  if(p==='rainha'){ if(aba) abaRainha=aba; painelRainha(); }
  else if(p==='gatos'){ if(aba) abaGatos=aba; painelGatos(); }
  else painelMimos();
};
function retrato(q,disf,w){ if(!A3.img('g_'+q).erro) return A3.html({heroi:q,disf},Math.round((w||70)*1.25)); return `<svg viewBox="${ALIEN_BOX.join(' ')}" style="width:${w||70}px;height:${(w||70)*1.2}px">${alienSVG(q,disf,false)}</svg>`; }
function painelRainha(){
  garantirMissoes();
  const eu=HEROIS[perfil], ot=HEROIS[outroDe(perfil)];
  const tabs=`<div class="vl-tabs"><button class="${abaRainha==='cap'?'on':''}" onclick="vlPainel('rainha','cap')">capítulos${cartasNovas().length?' •':''}</button><button class="${abaRainha==='pedidos'?'on':''}" onclick="vlPainel('rainha','pedidos')">pedidos</button><button class="${abaRainha==='rainha'?'on':''}" onclick="vlPainel('rainha','rainha')">Rainha${cartasRainhaNovas().length?' •':''}</button><button class="${abaRainha==='postais'?'on':''}" onclick="vlPainel('rainha','postais')">postais</button></div>`;
  let corpo='';
  if(abaRainha==='cap'){
    corpo=HIST.map((h,i)=>{ const lido=vila.cap.includes(i), ok=lido||capDisponivel(i), nova=ok&&!lido;
      return `<button class="vl-chap ${ok?'':'lock'}" ${ok?`onclick="abrirCarta(${i})"`:''}><span class="vl-ic" style="width:30px;height:30px">${ok?ICON.letter:ICON.crown}</span><span><b>${ok?h.t:'capítulo trancado'}</b><small>${lido?'lido':ok?'novo! +'+h.premio+' corações':esc(motivoTrava(i))}</small></span>${nova?'<span class="new">novo</span>':''}</button>`; }).join('');
  } else if(abaRainha==='pedidos'){
    const m=vila.missoes;
    corpo=`<p class="vl-small" style="margin:0 0 10px">pedidos da Rainha Mimosa pra hoje</p>`+m.lista.map((x,i)=>{
      const def=MISSOES_POOL.find(p=>p.tipo===x.tipo); if(!def) return ''; const pct=Math.min(100,x.prog/x.meta*100);
      return `<div class="vl-item ${x.ok?'done':''}"><div class="tx"><b style="font-size:15px">${def.txt(x.meta)}</b><div class="vl-mbar"><i style="width:${pct}%"></i></div><small>${fmt(x.prog)} / ${fmt(x.meta)}</small></div>
        ${x.ok?'<span class="bt leaf" style="background:none;box-shadow:none;color:var(--leaf-dark)">feito</span>':x.prog>=x.meta?`<button class="bt leaf" onclick="vlResgatar(${i})">+3 ${ic('heart')}${def.fi?' '+ic('ficha'):''}</button>`:def.ir?`<button class="bt honey" onclick="vlIr('${def.ir}')">ir</button>`:`<span class="bt no">+3 ${ic('heart')}${def.fi?' '+ic('ficha'):''}</span>`}</div>`; }).join('')
      +`<div class="vl-item" style="justify-content:center;flex-direction:column;text-align:center;border-style:dashed;border-color:var(--honey)"><span class="vl-ic" style="width:44px;height:44px">${ICON.gift}</span>${m.bau?'<b>presente de hoje aberto! volta amanhã</b>':m.lista.every(x=>x.ok)?'<button class="vl-btn honey" onclick="vlBau()">abrir presente da rainha</button>':'<small style="font-weight:800;color:var(--ink-soft)">cumpra todos os pedidos pra ganhar o presente do dia</small>'}</div>`;
  } else if(abaRainha==='rainha'){
    corpo=`<div style="text-align:center"><div style='text-align:center'>${A3.html(leu('rainha')?'rainha2':'rainha',130)}</div></div><p class="vl-small" style="margin:0 0 10px">a cada parte do castelo restaurada, a Rainha Mimosa manda uma carta</p>`+CARTAS.map((c,i)=>{ const ok=i<vila.castelo, lido=vila.cartas.includes(i);
      return `<button class="vl-chap ${ok?'':'lock'}" ${ok?`onclick="abrirCartaRainha(${i})"`:''}><span class="vl-ic" style="width:30px;height:30px">${ok?ICON.crown:ICON.hammer}</span><span><b>${ok?c.t:'carta selada'}</b><small>${lido?'lida':ok?'nova! +'+c.premio+' corações':'restaure '+CASTELO[i].nome}</small></span>${ok&&!lido?'<span class="new">nova</span>':''}</button>`; }).join('');
  } else {
    const n=vila.postais.length;
    corpo=`<p class="vl-small" style="margin:0 0 10px">${estAberta('balao')?`${n}/${POSTAIS.length} postais · o balão traz um novo de vez em quando`:'o balão dos viajantes ainda não existe... a história vai chegar lá'}</p>
      <div class="vl-postais">${POSTAIS.map(p=>{ const ok=vila.postais.includes(p.id); return `<div class="${ok?'':'lock'}">${postalSVG(p,ok)}<b>${ok?p.nome:'???'}</b><small>${ok?p.desc:'ainda não visitado'}</small></div>`; }).join('')}</div>`;
  }
  const online=parceiro&&parceiroOnline()?` · <b style="color:var(--leaf-dark)">${ot.nome} está jogando agora</b>`:'';
  abrirSheet(`<div class="vl-herois">${retrato(perfil,!revelado(),74)}<div><h2 style="text-align:left">${eu.nome}</h2><div class="vl-sub" style="text-align:left;margin:0">${revelado()?'sem disfarce':'disfarçad'+(perfil==='g'?'o':'a')+' de gato comum'}${online}</div><button class="linkish" style="font-size:13px" onclick="vlTrocarPerfil()">não é você? trocar jogador</button></div></div>
    <div class="vl-duo"><button onclick="vlVisitar()">${ic('olho')}visitar a vila de ${ot.nome}</button><button onclick="abrirCorreio()">${ic('mail')}correio${correio.length?` <span class="n">${correio.length}</span>`:''}</button></div>${tabs}${corpo}`,'rainha');
}
window.abrirCarta=function(i,semCena){
  const h=HIST[i]; if(!h||!(vila.cap.includes(i)||capDisponivel(i))) return;
  // primeiro a cena animada (na primeira vez, ou quando pedir pra ver de novo)
  if(!semCena && window.VilaCena && VilaCena.tem(h.id) && !vila.cap.includes(i)){
    fecharSheet(); vila.stats.cenas++; csDirty=true;
    VilaCena.tocar(h.id,perfil,()=>abrirCarta(i,true)); return;
  }
  let txt=h.txt[perfil];
  if(h.final){
    if(perfil==='n'){ const f=(typeof DB!=='undefined'&&DB.cartaFinal)||''; txt+=`\n\n— o que ele disse na tela —\n\n${f||CARTA_FINAL_PADRAO}`; }
    else { const f=(typeof DB!=='undefined'&&DB.cartaFinalDela)||''; if(f) txt+=`\n\n— o que ela respondeu —\n\n${f}`; }
  }
  const nova=!vila.cap.includes(i);
  if(nova){ vila.cap.push(i); vila.coracoes+=h.premio; csDirty=true; escrever(); csDirty=false; atualizarHud(); setTimeout(()=>{ toast(`+${h.premio} corações`); Som.chime(); },400); if(h.id==='chuva'||h.final) burstHearts(innerWidth/2,innerHeight/2,40); }
  const disf=!revelado();
  const cena=(h.id==='queda'||h.id==='disfarce')?retrato(perfil,true,90)
    :`${retrato('g',disf&&h.id!=='chuva',84)}${retrato('n',disf&&h.id!=='chuva',84)}`;
  abrirSheet(`<div class="vl-cena">${cena}</div><h2>${h.t}</h2><div class="vl-sub">diário de ${HEROIS[perfil].nome}</div>
    <div class="vl-letter"><span class="seal">${ICON.letter}</span><p>${esc(txt)}</p><div class="sig">— ${HEROIS[perfil].nome}</div></div>
    ${liberaTxt(h)}
    ${window.VilaCena&&VilaCena.tem(h.id)?`<button class="vl-btn honey" onclick="vlVerCena(${i})">${ic('play')} ver a cena de novo</button><div style="height:10px"></div>`:''}
    <button class="vl-btn rose" onclick="vlPainel('rainha','cap')">voltar aos capítulos</button>
    ${h.id==='casa'?`<p class="vl-small">a parte 2 começa quando o castelo ganhar uma ala nova</p>`:''}
    ${h.diario?`<div style="height:12px"></div><button class="vl-btn honey" onclick="fecharJogo();setTimeout(()=>document.getElementById('sec-timeline').scrollIntoView({behavior:'smooth'}),300)">escrever a próxima página na nossa linha do tempo</button>`:''}
    ${h.id==='pagina'?`<div style="height:14px"></div><div class="vl-fim"><b>fim da parte 2</b><small>dá pra continuar cuidando da vila, ou começar tudo de novo desde a queda</small><button class="vl-btn" onclick="vlReiniciar()">recomeçar do zero</button></div>`:''}`,'carta');
  atualizarDots(); atualizarPasso(true); if(nova) montarMundo();
  if(nova&&h.meta.juntoCap===undefined&&HIST.some(x=>x.meta.juntoCap===h.id)) avisar(`${HEROIS[perfil].nome} leu: ${h.t}`,`agora falta pouco pro epílogo de vocês dois na vila!`,'cap_'+h.id);
};
function liberaTxt(h){
  const est=ESTACOES.filter(e=>e.hist===h.id).map(e=>e.nome), mini=h.mini?MINIS[h.mini]:null, p=[];
  if(est.length) p.push(`agora dá pra construir: <b>${est.join(' e ')}</b>`);
  if(mini) p.push(`novo joguinho: <b>${mini.nome}</b> (${mini.onde})`);
  return p.length?`<p class="vl-small" style="font-size:13.5px">${p.join('<br>')}</p>`:'';
}
window.vlVerCena=function(i){ const h=HIST[i]; if(!h||!window.VilaCena) return; fecharSheet(); vila.stats.cenas++; csDirty=true; VilaCena.tocar(h.id,perfil,()=>abrirCarta(i,true)); };
/* configurações do jogo: música, trocar jogador e recomeçar (só o jogo, nada do resto do site) */
window.vlConfig=function(){
  if(visitando){ toast('volte pra sua vila pra abrir isso'); return; }
  const eu=HEROIS[perfil];
  abrirSheet(`<h2>configurações</h2><div class="vl-sub">só do jogo da vila · o resto do site não é afetado</div>
    <div class="vl-config">
      <button onclick="vlSom();vlConfig()"><b>${ic('music')}música</b><small>${Som.on?'ligada · toque pra desligar':'desligada · toque pra ligar'}</small></button>
      ${epocaNatal()?`<button onclick="vlNeve()"><b>${ic('festa')}neve e Natal</b><small>${NATAL?'ligados · toque pra desligar':'desligados · toque pra ligar'}</small></button>`:''}
      <button onclick="vlFecharSheet();vlTrocarPerfil()"><b>${ic('paw')}trocar jogador</b><small>você está jogando como ${eu.nome}</small></button>
      <button class="perigo" onclick="vlReiniciar()"><b>${ic('close')}recomeçar o jogo do zero</b><small>apaga só a vila de ${eu.nome} · a de ${HEROIS[outroDe(perfil)].nome} não muda</small></button>
    </div>`,'config');
};
window.vlNeve=function(){ LS.set('vilaNeve',!NATAL); atualizarClima(); vlConfig(); };
/* recomeçar: zera só a vila de quem está jogando (a do outro continua igual) */
window.vlReiniciar=function(){
  if(visitando) return;
  modal(`<h2>recomeçar do zero?</h2><p class="vl-small" style="font-size:14px">a vila de ${HEROIS[perfil].nome} volta pro começo: moedas, construções, castelo, capítulos e conquistas. a vila de ${HEROIS[outroDe(perfil)].nome} não muda.</p>
    <button class="vl-btn rose" onclick="vlReiniciarOk()">sim, recomeçar desde a queda</button><div style="height:8px"></div><button class="vl-btn" onclick="fecharModal()">não, deixa assim</button>`);
};
window.vlReiniciarOk=function(){
  vila=novaVila(); obras={}; Object.keys(prog).forEach(k=>delete prog[k]); passoAtual=null;
  cats.length=0; R=0; Ralvo=0; csDirty=false; escrever();
  try{ Object.keys(localStorage).filter(k=>k.indexOf('vilaAviso_'+perfil+'_')>=0).forEach(k=>localStorage.removeItem(k)); }catch(e){}
  fecharModal(); fecharSheet(); garantirMissoes(); montarMundo(); focar(CX,CY-30,zoomInicial()); atualizarHud(); atualizarDots(); atualizarPasso(true);
  toast('a vila voltou pro começo'); setTimeout(()=>abrirCarta(0),600);
};
window.vlTrocarPerfil=function(){ pararCatLoop(); perfil=null; LS.set('vilaPerfil',null); abrirCozy(); };
function escolherPerfil(){
  modal(`<h2>quem está jogando?</h2><p class="vl-small" style="font-size:14px">cada um tem a sua própria vila. a história junta vocês dois no caminho.</p>
   <div class="vl-escolha">
     <button onclick="vlEscolher('g')">${retrato('g',false,92)}<b>Gabrix</b><small>Gabriel</small></button>
     <button onclick="vlEscolher('n')">${retrato('n',false,92)}<b>Natalix</b><small>Natália</small></button>
   </div>`);
}
window.vlEscolher=function(p){ perfil=p; LS.set('vilaPerfil',p); conectarPerfil(); fecharModal(); abrirCozy(); };

/* =====================================================================
   GATINHOS: álbum, ficha (nome, sexo, profissão), guarda-roupa e abrigo
   ===================================================================== */
const GRATIS={'ch:laco':1,'ch:festa':1,'rp:camiseta':1,'rp:coleira':1,'rp:cachecol':1,'rp:lenco':1};
const temItem=(t,id)=>!!(GRATIS[t+':'+id]||vila.itens[t+':'+id]);
const CUSTO_PROF=8;
/* quem é o gatinho de uma chave: 'e:sopa' (morador), 'a:3' (adotado), 'eu' (o herói de quem joga) */
function gatinho(k){
  if(k==='eu'||k==='par'){ const q=(k==='par')!==visitando?outroDe(perfil):perfil, id=q+(revelado()?'':'d'); return {k,id,nome:HEROIS[q].nome,o:{heroi:q,disf:!revelado()},look:A3.VESTE[id]||VR.PADRAO[id]||{},padrao:VR.PADRAO[id]||{},sub:revelado()?'sem disfarce':'disfarçad'+(q==='g'?'o':'a'),fem:q==='n'}; }
  const [t,id]=k.split(':');
  if(t==='e'){ const e=estDef(id); return {k,id,nome:e.gato.nome,o:{...e.gato,estacao:id},look:vila.looks[id]||VR.PADRAO[id]||{},padrao:VR.PADRAO[id]||{},sub:e.pers+' · '+e.nome,fem:!!VR.FEM[id]}; }
  const a=vila.adotados[Number(id)]; if(!a) return null; const o=objAdotado(a,Number(id)), P=a.pr&&VR.PROF[a.pr];
  return {k,id:'a'+a.c,a,nome:a.nome,o,look:o.v,padrao:P?{ch:P.ch,ro:P.ro,rp:P.rp,co:P.co}:{},sub:`${RACA[a.c].n} · ${JEITOS[a.j||0].p}`,fem:a.s==='f'};
}
const SEXO=f=>`<span class="vl-sx ${f?'f':'m'}">${f?'♀':'♂'}</span>`;
function painelGatos(){
  const tabs=`<div class="vl-tabs"><button class="${abaGatos==='album'?'on':''}" onclick="vlPainel('gatos','album')">álbum</button><button class="${abaGatos==='adotar'?'on':''}" onclick="vlPainel('gatos','adotar')">abrigo</button></div>`;
  let corpo='';
  if(abaGatos==='album'){
    const l=[{k:'eu'}].concat(ESTACOES.map(e=>({k:'e:'+e.id,ok:estAberta(e.id)})),vila.adotados.map((a,i)=>({k:'a:'+i}))).map(x=>({...gatinho(x.k),ok:x.ok!==false}));
    const mim=`<div class="${vila.castelo>=1?'':'lock'}">${A3.html(leu('rainha')?'rainha2':'rainha',86)}<b>${vila.castelo>=1?'Mimosa':'???'}</b>${vila.castelo>=1?'rainha':'escondida'}</div>`;
    corpo=`<p class="vl-small" style="margin:0 0 10px">toque num gatinho pra trocar a roupa, o chapéu${vila.adotados.length?', o nome':''} e a profissão</p><div class="vl-album">${l.map(t=>t.ok?`<button onclick="vlFicha('${t.k}')">${A3.html(t.o,86,'',t.look)}<b>${esc(t.nome)} ${SEXO(t.fem)}</b><small>${esc(t.a&&t.a.pr?VR.PROF[t.a.pr][t.a.s]:t.sub.split(' · ')[0])}</small></button>`:`<div class="lock">${A3.html(t.o,86,'',{})}<b>???</b>escondido</div>`).join('')}${mim}</div>`;
  } else {
    const cheio=vila.adotados.length>=60;
    corpo=`<p class="vl-small" style="margin:0 0 10px">${vila.adotados.length}/60 adotados · cada um passeia pela vila e dá +5% em tudo. escolha a raça:</p>${cheio?'<p class="vl-small">a vila está cheia de amor (e de gatinhos)!</p>':`<div class="vl-album">${RACA.map((r,i)=>`<button onclick="vlAdotar(${i})">${A3.html({raca:i,sexo:'m',v:{}},82)}<b style="font-size:13px">${r.n}</b><small data-cost="${custoRaca(i)}">${ic('coin')} ${fmt(custoRaca(i))}${r.r>1?` · ${r.r===3?'especial':'rara'}`:''}</small></button>`).join('')}</div>`}`;
  }
  abrirSheet(`<h2>gatinhos</h2>${tabs}${corpo}`,'gatos');
}
const custoRaca=i=>Math.round(custoAdocao()*[1,1,1.6,2.5][RACA[i].r]);
let adota=null;
window.vlAdotar=function(i,mant){
  if(vila.adotados.length>=60) return; const r=RACA[i]; if(!r) return;
  if(!mant){ const us=new Set(vila.adotados.map(a=>a.nome)), l=NOMES_GATOS.filter(n=>!us.has(n)); adota={c:i,s:Math.random()<.5?'f':'m',j:Math.floor(Math.random()*JEITOS.length),nome:l[Math.floor(Math.random()*l.length)]||'Gatinho'}; }
  const J=JEITOS[adota.j], c=custoRaca(i);
  abrirSheet(`<div style="text-align:center">${A3.html({raca:i,sexo:adota.s,v:{}},170)}</div><h2>${r.n}</h2><div class="vl-sub">jeitinho: ${J.p}</div>
    <label class="vl-campo">nome<input id="vl-nome" maxlength="20" autocomplete="off" value="${esc(adota.nome)}" oninput="vlAdotaNome(this.value)"></label>
    <div class="vl-tabs"><button class="${adota.s==='f'?'on':''}" onclick="vlAdotaSexo('f')">♀ fêmea</button><button class="${adota.s==='m'?'on':''}" onclick="vlAdotaSexo('m')">♂ macho</button></div>
    <button class="vl-btn rose" data-cost="${c}" onclick="vlAdotarOk()">adotar · ${ic('coin')} ${fmt(c)}</button><div style="height:10px"></div><button class="linkish" onclick="vlPainel('gatos','adotar')">ver outras raças</button>`,'adotar');
};
window.vlAdotaNome=v=>{ if(adota) adota.nome=v; };
window.vlAdotaSexo=s=>{ if(adota){ adota.s=s; vlAdotar(adota.c,true); } };
window.vlAdotarOk=function(){
  if(!adota) return; const c=custoRaca(adota.c); if(vila.moedas<c){ toast('faltam moedinhas'); return; }
  const nome=(adota.nome||'').trim().slice(0,20)||'Gatinho';
  vila.moedas-=c; vila.adotados.push({nome,c:adota.c,j:adota.j,s:adota.s}); adota=null; salvarJa();
  montarMundo(); Som.fanfarra(); burstHearts(innerWidth/2,innerHeight/3,14); toast(`${nome} chegou na vila!`); atualizarHud(); vlFicha('a:'+(vila.adotados.length-1));
};
function salvarJa(){ csDirty=true; escrever(); csDirty=false; }
let ficha={k:'eu',aba:'ch',prova:null};
window.vlFicha=function(k,aba){
  if(visitando){ toast('volte pra sua vila pra trocar a roupa'); return; }
  if(k&&k!==ficha.k) ficha={k,aba:'ch',prova:null}; if(aba){ ficha.aba=aba; ficha.prova=null; }
  const g=gatinho(ficha.k); if(!g) return; const V={...g.look,...(ficha.prova||{})}, ab=ficha.aba, pos=$('vl-sheet').scrollTop, mesma=sheetAtual==='ficha';
  const abas=[['ch','chapéu'],['ro','rosto'],['rp','roupa']].concat(g.a?[['pr','profissão'],['nm','nome']]:[]);
  let corpo='';
  if(ab==='ch'||ab==='ro'){
    const T=ab==='ch'?VR.CH:VR.RO, l=Object.keys(T).sort((a,b)=>(temItem(ab,b)-temItem(ab,a)));
    const nada=`<button class="${V[ab]?'':'on'}" onclick="vlProvar('${ab}','')"><i>nada</i><small>sem ${ab==='ch'?'chapéu':'nada no rosto'}</small></button>`;
    const extra=g.padrao[ab]&&!T[g.padrao[ab]]?`<button class="${V[ab]===g.padrao[ab]?'on':''}" onclick="vlProvar('${ab}','${g.padrao[ab]}')">${A3.mini('ch',g.padrao[ab],70)}<small>do disfarce</small></button>`:'';
    corpo=`<div class="vl-roupas">${nada}${extra}${l.map(id=>{ const tem=temItem(ab,id)||g.padrao[ab]===id, [n,p,so]=T[id]; return `<button class="${V[ab]===id?'on':''} ${tem?'':'falta'}" onclick="vlProvar('${ab}','${id}')">${A3.mini('ch',id,70)}<small>${n}</small>${tem?'':so?`<em>${ic('garra')}</em>`:`<em>${ic('heart')} ${p}</em>`}</button>`; }).join('')}</div>`;
  } else if(ab==='rp'){
    const l=Object.keys(VR.RP).sort((a,b)=>(temItem('rp',b)-temItem('rp',a)));
    corpo=`${V.rp?`<div class="vl-cores">${VR.CORES.map((c,i)=>`<button class="${(V.co||0)===i?'on':''}" style="background:${c}" aria-label="cor ${i+1}" onclick="vlProvar('co',${i})"></button>`).join('')}</div>`:''}<div class="vl-roupas"><button class="${V.rp?'':'on'}" onclick="vlProvar('rp','')"><i>nada</i><small>sem roupa</small></button>${l.map(id=>{ const R=VR.RP[id], tem=temItem('rp',id)||g.padrao.rp===id; return `<button class="${V.rp===id?'on':''} ${tem?'':'falta'}" onclick="vlProvar('rp','${id}')">${A3.html(g.o,74,'',{rp:id,co:V.rp===id&&V.co!=null?V.co:R.cor})}<small>${R.nome}</small>${tem?'':`<em>${ic('heart')} ${R.p}</em>`}</button>`; }).join('')}</div>`;
  } else if(ab==='pr'){
    corpo=`<p class="vl-small" style="margin:0 0 8px">cada gatinho com profissão dá +3% em tudo e trabalha sozinho pela vila. o uniforme vem junto.</p><div class="vl-roupas"><button class="${g.a.pr?'':'on'}" onclick="vlContratar('')"><i>nada</i><small>só passear</small></button>${Object.keys(VR.PROF).map(id=>{ const P=VR.PROF[id]; return `<button class="${g.a.pr===id?'on':''} ${g.a.pr===id?'':'falta'}" onclick="vlContratar('${id}')">${A3.html(g.o,74,'',{ch:P.ch,ro:P.ro,rp:P.rp,co:P.co})}<small>${P[g.a.s]}</small>${g.a.pr===id?'':`<em>${ic('heart')} ${CUSTO_PROF}</em>`}</button>`; }).join('')}</div>`;
  } else corpo=`<label class="vl-campo">nome<input id="vl-nome" maxlength="20" autocomplete="off" value="${esc(g.nome)}"></label><div class="vl-tabs"><button class="${g.a.s==='f'?'on':''}" onclick="vlSexo('f')">♀ fêmea</button><button class="${g.a.s==='m'?'on':''}" onclick="vlSexo('m')">♂ macho</button></div><button class="vl-btn" onclick="vlRenomear()">salvar nome</button>`;
  const falta=ficha.prova?custoProva(g,V):null;
  abrirSheet(`<div class="vl-ficha"><div class="pal">${A3.html(g.o,176,'',V,ficha.prova?'pula':'senta')}</div><div><h2>${esc(g.nome)} ${SEXO(g.fem)}</h2><div class="vl-sub" style="margin:0">${esc(g.a&&g.a.pr?VR.PROF[g.a.pr][g.a.s]+' · '+g.sub:g.sub)}</div><p class="vl-small" style="margin:6px 0 0">${ic('heart')} ${fmt(vila.coracoes)} corações</p></div></div>
    <div class="vl-tabs">${abas.map(a=>`<button class="${ab===a[0]?'on':''}" onclick="vlFicha('${ficha.k}','${a[0]}')">${a[1]}</button>`).join('')}</div>${corpo}
    ${ficha.prova?`<div class="vl-provar"><button class="vl-btn honey" onclick="vlDesprovar()">cancelar</button>${falta.maq?`<button class="vl-btn no" onclick="vlGarra()">só na máquina de brindes</button>`:`<button class="vl-btn rose" ${falta.p?`data-hcost="${falta.p}"`:''} onclick="vlVestir()">${falta.p?`comprar e vestir · ${ic('heart')} ${falta.p}`:'vestir'}</button>`}</div>`:''}`,'ficha');
  if(mesma) $('vl-sheet').scrollTop=pos;
};
function custoProva(g,V){ let p=0, maq=false; for(const t of ['ch','ro']) if(V[t]&&V[t]!==g.padrao[t]&&!temItem(t,V[t])){ const T=(t==='ch'?VR.CH:VR.RO)[V[t]]; if(!T) continue; if(T[2]) maq=true; else p+=T[1]; } if(V.rp&&V.rp!==g.padrao.rp&&!temItem('rp',V.rp)) p+=VR.RP[V.rp].p; return {p,maq}; }
window.vlProvar=function(t,id){ const g=gatinho(ficha.k); ficha.prova={...g.look,...(ficha.prova||{})}; if(t==='co') ficha.prova.co=Number(id); else { ficha.prova[t]=id||undefined; if(t==='rp'&&id) ficha.prova.co=g.look.rp===id?g.look.co:VR.RP[id].cor; } Som.blip(1.2); vlFicha(); };
window.vlDesprovar=function(){ ficha.prova=null; vlFicha(); };
window.vlVestir=function(){
  const g=gatinho(ficha.k), V={...g.look,...ficha.prova}, f=custoProva(g,V); if(f.maq) return;
  if(vila.coracoes<f.p){ toast('faltam corações — faça carinho nos gatinhos!'); return; }
  vila.coracoes-=f.p; for(const t of ['ch','ro','rp']) if(V[t]&&V[t]!==g.padrao[t]) vila.itens[t+':'+V[t]]=1;
  const L=limparLook(V); if(ficha.k==='eu') vila.looks.eu=L; else if(g.a) g.a.v=L; else vila.looks[g.id]=L;
  ficha.prova=null; vila.stats.vestir=(vila.stats.vestir||0)+1; progMissao('vestir',1); salvarJa(); montarMundo(); atualizarHud(); Som.chime(); burstHearts(innerWidth/2,innerHeight/3,8);
  const c=cats.find(x=>x.chave===(ficha.k==='eu'?'eu':ficha.k.replace(':',''))); if(c){ c.pulo=1; emo(c,'estrela',2); } toast(`${g.nome} adorou o visual!`); vlFicha();
};
window.vlContratar=function(id){
  const g=gatinho(ficha.k); if(!g||!g.a||(g.a.pr||'')===id) return;
  if(!id){ delete g.a.pr; delete g.a.v; salvarJa(); montarMundo(); vlFicha(); return; }
  if(vila.coracoes<CUSTO_PROF){ toast('faltam corações — faça carinho nos gatinhos!'); return; }
  vila.coracoes-=CUSTO_PROF; g.a.pr=id; delete g.a.v; vila.stats.vestir=(vila.stats.vestir||0)+1; progMissao('vestir',1); salvarJa(); montarMundo(); atualizarHud(); Som.fanfarra(); toast(`${g.nome} agora é ${VR.PROF[id][g.a.s]}!`); vlFicha();
};
window.vlSexo=function(s){ const g=gatinho(ficha.k); if(g&&g.a){ g.a.s=s; salvarJa(); montarMundo(); vlFicha(); } };
window.vlRenomear=function(){ const g=gatinho(ficha.k), n=($('vl-nome').value||'').trim().slice(0,20); if(!g||!g.a||!n) return; g.a.nome=n; salvarJa(); montarMundo(); Som.chime(); toast(`prazer, ${n}!`); vlFicha(); };
window.vlIr=function(d){ if(d==='jogos') vlJogos(); else if(d==='garra') vlGarra(); else if(d==='gatos') vlPainel('gatos','album'); else if(d==='casa') vlCasa(); };

/* ponte pros módulos da casa e da máquina de brindes */
window.VilaApi={get vila(){ return vila; },get visitando(){ return visitando; },get perfil(){ return perfil; },get natal(){ return NATAL; },get noite(){ return NOITE; },get Som(){ return Som; },ic,ICON,fmt,VR,RACA,rate:()=>vilaRate(),prog:progMissao,salvar:salvarJa,hud:()=>atualizarHud(),refazer:()=>montarMundo(),emo:(c,x,y,t,a)=>desenharEmo(c,x,y,t,a),
  gatinho,moradores:()=>['eu'].concat(leu('feira')&&parceiro?['par']:[],ESTACOES.filter(e=>estAberta(e.id)).map(e=>'e:'+e.id),vila.adotados.map((a,i)=>'a:'+i)),dono:()=>HEROIS[visitando?outroDe(perfil):perfil].nome,fecharSheet:()=>fecharSheet(),dots:()=>atualizarDots(),quebrar:(c,t,m)=>quebrar(c,t,m)};
window.vlCasa=function(){ if(!perfil) return; if(!window.VilaCasa){ toast('a casa ainda está carregando'); return; } sairOrg(true); fecharSheet(); fecharModal(); Som.init(); VilaCasa.abrir(root); };
window.vlGarra=function(){ if(visitando){ toast('a máquina é só na sua vila'); return; } if(!window.VilaGarra){ toast('a máquina ainda está carregando'); return; } sairOrg(true); fecharSheet(); fecharModal(); Som.init(); fichasDoDia(); VilaGarra.abrir(root); };

/* =====================================================================
   ORGANIZAR: arrastar construções e enfeites pra outro lugar
   ===================================================================== */
const ORG={on:false,ent:null,dx:0,dy:0,ok:true,bak:null};
const orgTam=e=>e.tipo==='bld'?46:e.tipo==='lar'?58:e.tipo==='natal'?26:e.tipo==='garra'?26:18;
const mundoXY=(cx,cy)=>{ const r=$('vl-view').getBoundingClientRect(); return [(cx-r.left-view.tx)/view.s,(cy-r.top-view.ty)/view.s]; };
window.vlOrganizar=function(){
  if(visitando||!perfil){ return; } if(ORG.on){ vlOrgOk(); return; }
  fecharSheet(); ORG.on=true; ORG.ent=null; root.classList.add('org'); Som.blip(1.3); animarFoco(CX,CY-10,Math.max(zoomInicial(),.8));
};
window.vlOrgOk=()=>sairOrg();
function sairOrg(quieto){ if(!ORG.on) return; orgCancelar(); ORG.on=false; if(root) root.classList.remove('org'); salvarJa(); montarMundo(); if(!quieto){ Som.chime(); toast('a vila ficou do seu jeitinho'); } }
window.vlOrgPadrao=function(){ orgCancelar(); vila.pos={}; salvarJa(); montarMundo(); Som.blip(.8); toast('tudo de volta ao lugar original'); };
function orgValido(e){
  const d=dEl(e.x,e.y), t=orgTam(e); if(d>R-(t>40?t:14)) return false; if(d<(t>40?104:t>20?84:52)) return false;
  if(e.y<CASTELO_POS.y+92&&Math.abs(e.x-CASTELO_POS.x)<190) return false;
  return !ents.some(o=>o!==e&&(o.mk||o.tipo==='placa'||o.tipo==='obra')&&Math.hypot(o.x-e.x,(o.y-e.y)/.68)<(orgTam(o)+t)*.92);
}
function orgPegar(cx,cy){
  const [x,y]=mundoXY(cx,cy); let m=null, md=1e9;
  for(const e of ents){ if(!e.mk) continue; const b=e.box, l=6; if(x<e.x+b[0]-l||x>e.x+b[0]+b[2]+l||y<e.y+b[1]-l||y>e.y+b[1]+b[3]+l) continue; const d=Math.hypot(x-e.x,y-(e.y-orgTam(e)*.6)); if(d<md){ md=d; m=e; } }
  if(!m) return; ORG.ent=m; ORG.dx=m.x-x; ORG.dy=m.y-y; ORG.bak=[m.x,m.y]; ORG.ok=true; m.squish=1; Som.blip(1.4);
}
function orgMover(cx,cy){ const e=ORG.ent, [x,y]=mundoXY(cx,cy); e.x=e.ax=x+ORG.dx; e.y=e.ay=y+ORG.dy; ORG.ok=orgValido(e); }
function orgCancelar(){ const e=ORG.ent; if(e&&ORG.bak){ e.x=e.ax=ORG.bak[0]; e.y=e.ay=ORG.bak[1]; } ORG.ent=null; }
function orgSoltar(){ const e=ORG.ent; if(!e) return; if(Math.hypot(e.x-ORG.bak[0],e.y-ORG.bak[1])<3){ orgCancelar(); return; }
  if(!ORG.ok){ orgCancelar(); Som.blip(.5); toast('aqui não cabe. tenta um espacinho livre'); return; }
  vila.pos[e.mk]=[Math.round(e.x),Math.round(e.y)]; ORG.ent=null; csDirty=true; montarMundo(); Som.blip(1.7); }
function desenharOrg(c){ for(const e of ents){ if(!e.mk) continue; const t=orgTam(e), s=e===ORG.ent; c.fillStyle=s?(ORG.ok?'rgba(134,168,107,.55)':'rgba(217,72,90,.5)'):'rgba(255,250,240,.3)'; c.strokeStyle=s?(ORG.ok?'#5f824b':'#b03a4a'):'rgba(107,84,64,.45)'; c.lineWidth=s?2.6:1.4; c.setLineDash(s?[]:[5,4]); c.beginPath(); c.ellipse(e.x,e.y,t*1.15,t*.62,0,0,6.283); c.fill(); c.stroke(); } c.setLineDash([]); }

/* =====================================================================
   CONVERSAS: dois gatinhos se encontram e trocam uma ideia. toque pra escutar
   {a} e {b} são os nomes
   ===================================================================== */
const ROTEIROS=[
  ['você viu quem comeu meu peixe?','que peixe?','eu ainda não disse que era de comer...','...preciso ir'],
  ['{b}, tô bonitx hoje?','tá sempre','eu sei. mas gosto de ouvir'],
  ['aposto corrida até o poço','não vale voar','ninguém aqui voa!','é o que você pensa'],
  ['sonhei que eu era grande','e aí?','não cabia na caixa. acordei chorando'],
  ['a sopa hoje tá com cheiro de abraço','abraço tem cheiro?','de abóbora com queijo'],
  ['me empresta seu chapéu?','devolve quando?','quando você esquecer que é seu'],
  ['por que a lua segue a gente?','deve estar com fome','então vou deixar um biscoito na janela'],
  ['{a} falou que você ronca','eu ronrono alto. é diferente','o vizinho mandou uma carta sobre isso'],
  ['qual sua cor favorita?','quentinho','isso não é cor','pra mim é'],
  ['tem uma borboleta no seu nariz','não se mexe. não se mexe.','...voou. foi lindo'],
  ['você acredita em gato de outro planeta?','claro. olha o tamanho do olho do {a}','EI'],
  ['cansei de trabalhar','você trabalhou?','pensei em trabalhar. cansa igual'],
  ['guarda segredo?','guardo','eu gosto de banho','...isso eu não consigo guardar'],
  ['vamos fundar um clube?','de quê?','de quem dorme de tarde','já sou presidente'],
  ['esse sapato é novo?','eu não uso sapato','então que patas bonitas'],
  ['choveu e eu fiquei debaixo da folha','cabia mais um?','cabia. fiquei te esperando'],
  ['qual a senha?','que senha?','isso! pode passar'],
  ['ouvi um barulho no mato','era o vento','o vento espirrou?','...corre'],
  ['meu bigode tá torto?','um pouquinho pra esquerda','é charme'],
  ['se eu virar sorvete você me come?','que sabor?','{a}','aí não. aí eu guardo']
];
const ROT_CASAL=[['pode não?','pode não o quê?','ainda não pensei. mas pode não?'],['me dá um gole?','você pediu morango','por isso mesmo. me dá um gole?'],['no que você tá pensando?','em nada','eu também. que coincidência boa'],['sua antena tá torta','é que eu tava pensando em você','essa foi péssima','você riu'],['quanto falta pra casa?','a gente tá em casa','eu sei. eu gosto de ouvir']];
const ROT_COELHO=[['é verdade que você come cenoura?','é verdade que você come tudo?','...touché'],['suas orelhas são enormes','são pra ouvir fofoca de longe','me conta uma!']];
const ROT_PROF=[['{b}, isso é grave?','é só fome','doutor, eu sabia'],['tá trabalhando muito?','o suficiente pra merecer uma soneca','duas, então'],['bonito uniforme','tem bolso pra petisco','agora eu quero um']];
const ROT_NOITE=[['olha, uma estrela cadente','pediu o quê?','outra estrela cadente'],['tá com medo do escuro?','não. o escuro que tem medo de mim','fica perto mesmo assim?','fico']];
function escolherRoteiro(c,d,casal){
  let p=ROTEIROS; const r=Math.random();
  if(casal) p=revelado()?ROT_CASAL:ROTEIROS; else if((c.o.raca>=20||d.o.raca>=20)&&r<.5) p=ROT_COELHO; else if(d.o.prof&&r<.4) p=ROT_PROF; else if(NOITE>.5&&r<.4) p=ROT_NOITE;
  const f=c.o.sexo?c.o.sexo==='f':!!VR.FEM[c.o.estacao]||c.o.heroi==='n', fa=c.o.sexo?c.o.sexo:VR.FEM[c.o.estacao]?'f':'m';
  return p[Math.floor(Math.random()*p.length)].map(t=>t.replace('do {a}',(fa==='f'?'da ':'do ')+c.o.nome).replace(/\{a\}/g,c.o.nome).replace(/\{b\}/g,d.o.nome).replace('bonitx',f?'bonita':'bonito').replace('doutor,',d.o.sexo==='f'?'doutora,':'doutor,'));
}
function escutar(g){
  const P=g.papo, rot=P.rot; if(rot.ouvida){ ftxt(g.x,g.y-50,'shhh!','h'); return; }
  rot.ouvida=true; vila.coracoes++; vila.stats.conversas=(vila.stats.conversas||0)+1; csDirty=true; progMissao('conversas',1); Som.chime(); ftxt((g.x+P.com.x)/2,g.y-92,'escutou! +1 ♥','h'); emo(P.com,'risada',1.5); atualizarHud();
  const e=evs.find(e=>e.id==='fofoca'); if(e) avancarEv(e,1);
}

/* =====================================================================
   EVENTOS: até três acontecendo ao mesmo tempo na vila
   ===================================================================== */
let evs=[], evItens=[], evGatos=[], evT=10, evUi=0, profT=25;
const EV={
  peixes:{nome:'chuva de peixinhos',ic:'🐟',dur:70,meta:10,como:'toque nos peixinhos que caíram',h:2,f:0,ini:e=>itensEv(e,'peixe',10)},
  estrelas:{nome:'estrelas caídas',ic:'⭐',dur:80,meta:7,como:'junte as estrelinhas no chão',h:3,f:1,ok:()=>NOITE>.5,ini:e=>itensEv(e,'estrela',7)},
  flores:{nome:'florada surpresa',ic:'🌸',dur:75,meta:8,como:'colha as flores que brotaram',h:3,f:0,ok:()=>NOITE<.5,ini:e=>itensEv(e,'flor',8)},
  novelos:{nome:'novelos fujões',ic:'🧶',dur:60,meta:6,como:'pegue os novelos rolando',h:2,f:1,ini:e=>itensEv(e,'novelo',6)},
  coelhos:{nome:'coelhinhos no mato',ic:'🐰',dur:80,meta:5,como:'toque nos 5 coelhinhos visitantes',h:3,f:1,ini:e=>{ for(let i=0;i<5;i++) gatoEv(e,{nome:'coelhinho',raca:20+Math.floor(Math.random()*4),sexo:Math.random()<.5?'f':'m',v:{},escala:.72,falas:['*mexe o nariz*'],pers:'animado',vel:44}); }},
  perdido:{nome:'filhote perdido',ic:'🔍',dur:75,meta:1,como:'ache o filhotinho escondido na beira da vila',h:4,f:1,ini:e=>{ const g=gatoEv(e,{nome:'filhotinho',raca:Math.floor(Math.random()*20),sexo:'m',v:{},escala:.55,parado:1,falas:['mamãe?']}); const a=Math.random()*6.283; g.x=CX+Math.cos(a)*(R-26); g.y=CY+Math.sin(a)*(R-26)*K; }},
  desfile:{nome:'desfile de moda',ic:'👒',dur:70,meta:3,como:'toque nos 3 gatinhos na passarela',h:3,f:0,ok:()=>cats.filter(g=>evLivre(g)).length>=4,ini:e=>{ const l=cats.filter(evLivre).sort(()=>Math.random()-.5).slice(0,3); l.forEach((g,i)=>{ g.ev=e; g.papo=null; g.anim=null; g.pedido=null; g.alvo={x:CX-46+i*46,y:CY+34}; g.estado='walk'; }); }},
  fofoca:{nome:'dia da fofoca',ic:'💬',dur:120,meta:2,como:'toque em gatinhos conversando pra escutar',h:3,f:0,ok:()=>cats.length>=4,ini:()=>{}},
  rush:{nome:'hora do movimento',ic:'⚡',dur:90,meta:0,como:'',h:0,f:0,ini:e=>{ const l=ESTACOES.filter(x=>estAberta(x.id)); e.est=l[Math.floor(Math.random()*l.length)].id; e.nome=estDef(e.est).nome; e.como=`${estDef(e.est).nome} rendendo o triplo!`; }},
  jogos:{nome:'desafio dos joguinhos',ic:'🎮',dur:600,meta:2,como:'jogue 2 joguinhos antes do tempo acabar',h:5,f:3,ok:()=>Object.keys(MINIS).some(miniLiberado),ini:()=>{}}
};
const evLivre=g=>!g.ev&&!g.o.visit&&!g.o.parado&&!g.alvo&&(g.estado==='idle'||g.o.adot!=null||g.o.heroi);
const evRush=id=>evs.some(e=>e.id==='rush'&&e.est===id);
function pontoEv(){ for(let i=0;i<40;i++){ const p=pontoLivre(); if(!ents.some(e=>(e.tipo==='bld'||e.tipo==='lar'||e.tipo==='camp')&&Math.abs(e.x-p.x)<54&&p.y<e.y+10&&p.y>e.y-90)&&!evItens.some(q=>!q.pego&&Math.hypot(q.x-p.x,q.y-p.y)<26)) return p; } return pontoLivre(); }
function itensEv(e,tipo,n){ for(let i=0;i<n;i++){ const p=pontoEv(); evItens.push({item:1,ev:e,tipo,x:p.x,y:p.y,alt:160+Math.random()*160+i*26,f:Math.random()*6,pego:false}); } }
function gatoEv(e,o){ const g=novoGato('ev'+Math.random().toString(36).slice(2,7),o); g.ev=e; evGatos.push(g); cats.push(g); return g; }
function iniciarEventos(){ limparEventos(); evT=8; evUi=0; }
function limparEventos(){ evs.slice().forEach(e=>fimEv(e)); evs=[]; evItens=[]; evGatos=[]; const b=$('vl-evs'); if(b) b.innerHTML=''; }
function iniciarEv(id){ const D=EV[id]; if(!D||evs.some(e=>e.id===id)) return null; const e={id,t:D.dur,dur:D.dur,prog:0,meta:D.meta,nome:D.nome,como:D.como}; evs.push(e); D.ini(e); toast(`${D.ic} ${D.nome}${e.como?': '+e.como:''}`); Som.chime(); pintarEvs(); return e; }
function fimEv(e){ evItens=evItens.filter(q=>q.ev!==e); evGatos=evGatos.filter(g=>g.ev!==e); for(let i=cats.length-1;i>=0;i--) if(cats[i].ev===e){ if(cats[i].chave.startsWith('ev')) cats.splice(i,1); else cats[i].ev=null; } evs=evs.filter(x=>x!==e); }
function avancarEv(e,n){ if(!evs.includes(e)) return; e.prog=Math.min(e.meta,e.prog+n); if(e.prog>=e.meta) ganharEv(e); pintarEvs(); }
function ganharEv(e){ const D=EV[e.id], m=Math.max(30,vilaRate()*60); fimEv(e); vila.moedas+=m; vila.coracoes+=D.h; vila.fichas+=D.f; vila.stats.ganhos+=m; vila.stats.eventos=(vila.stats.eventos||0)+1; csDirty=true; progMissao('eventos',1); progMissao('ganhos',m);
  Som.fanfarra(); burstHearts(innerWidth/2,innerHeight/3,16); toast(`${D.nome}: completo! +${fmt(m)} moedas, +${D.h} corações${D.f?`, +${D.f} ficha${D.f>1?'s':''}`:''}`); atualizarHud(); atualizarDots(); }
function evMini(){ const e=evs.find(e=>e.id==='jogos'); if(e) avancarEv(e,1); }
function atualizarEventos(dt){
  evT-=dt; if(evT<=0){ evT=(evs.length<2?14:26)+Math.random()*22; if(evs.length<3&&vila.tut>=TUT.length){ const l=Object.keys(EV).filter(k=>!evs.some(e=>e.id===k)&&(!EV[k].ok||EV[k].ok())); if(l.length) iniciarEv(l[Math.floor(Math.random()*l.length)]); } }
  for(const e of evs.slice()){ e.t-=dt; if(e.t<=0){ fimEv(e); if(e.meta) toast(`${e.nome}: o tempo acabou. daqui a pouco tem outro!`); pintarEvs(); } }
  for(const q of evItens){ if(q.alt>0) q.alt=Math.max(0,q.alt-dt*150); if(q.tipo==='novelo'&&q.alt<=0){ q.f+=dt*.5; const nx=q.x+Math.cos(q.f*2.2)*dt*22, ny=q.y+Math.sin(q.f*1.7)*dt*12; if(dEl(nx,ny)<R-26){ q.x=nx; q.y=ny; } } }
  evUi-=dt; if(evUi<=0){ evUi=1; pintarEvs(); }
  // quem tem profissão trabalha sozinho de vez em quando
  profT-=dt; if(profT<=0){ profT=26+Math.random()*26; const l=cats.filter(g=>g.o.prof&&!g.papo&&!g.ev&&!g.pedido); if(l.length){ const g=l[Math.floor(Math.random()*l.length)], m=Math.max(5,vilaRate()*10); vila.moedas+=m; vila.stats.ganhos+=m; csDirty=true; g.fala={txt:`*${VR.PROF[g.o.prof].feito}*`,t:3}; g.pulo=1; emo(g,'estrela',1.6); ftxt(g.x+20,g.y-30,'+'+fmt(m),''); } }
}
function pintarEvs(){ const b=$('vl-evs'); if(!b) return; if(b._n!==evs.length+'|'+evs.map(e=>e.id).join()){ b._n=evs.length+'|'+evs.map(e=>e.id).join(); b.innerHTML=evs.map(e=>`<button onclick="vlEv('${e.id}')" data-ev="${e.id}"><i>${EV[e.id].ic}</i><span><b></b><u><s></s></u></span></button>`).join(''); }
  evs.forEach(e=>{ const x=b.querySelector(`[data-ev="${e.id}"]`); if(!x) return; const s=Math.ceil(e.t); x.querySelector('b').textContent=e.meta?`${e.prog}/${e.meta}`:'×3'; x.querySelector('s').style.width=Math.max(0,e.t/e.dur*100)+'%'; x.title=`${e.nome} · ${s}s`; }); }
window.vlEv=function(id){ const e=evs.find(e=>e.id===id); if(!e) return; toast(`${e.nome}: ${e.como} · faltam ${e.t>90?Math.ceil(e.t/60)+' min':Math.ceil(e.t)+'s'}`); if(id==='jogos'){ vlJogos(); return; } const q=evItens.find(q=>q.ev===e&&!q.pego)||cats.find(g=>g.ev===e)||(id==='fofoca'&&cats.find(g=>g.papo&&g.papo.rot))||(e.est&&estDef(e.est)); if(q&&id!=='perdido') animarFoco(q.x,q.y-20,Math.max(view.s,1)); };
function tocarItem(wx,wy,pad){ const l=evItens.filter(q=>!q.pego&&q.alt<60).sort((a,b)=>Math.hypot(a.x-wx,a.y-8-q0(a)-wy)-Math.hypot(b.x-wx,b.y-8-q0(b)-wy)); const q=l[0]; if(!q||visitando||Math.hypot(q.x-wx,q.y-8-q0(q)-wy)>13+pad*.7) return false;
  q.pego=true; const m=Math.max(4,vilaRate()*5); vila.moedas+=m; vila.stats.ganhos+=m; csDirty=true; ftxt(q.x,q.y-22,'+'+fmt(m),''); Som.blip(1.3+q.ev.prog*.07); avancarEv(q.ev,1); return true; }
const q0=q=>q.alt||0;
function tocarGatoEv(g){ const e=g.ev; g.pulo=1; emo(g,'coracao',1.2); Som.blip(1.5); ftxt(g.x,g.y-46,e.id==='perdido'?'te achei!':e.id==='desfile'?'arrasou!':'peguei!','h'); if(g.chave.startsWith('ev')){ evGatos=evGatos.filter(x=>x!==g); const i=cats.indexOf(g); if(i>=0) cats.splice(i,1); for(let k=0;k<5;k++) fumacas.push({x:g.x+(Math.random()-.5)*14,y:g.y-10,r:3,vida:.8,t:0,vx:(Math.random()-.5)*3}); } else g.ev=null; avancarEv(e,1); }
function desenharItem(c,q){ const y=q.y-q.alt-(q.alt?0:Math.abs(Math.sin(tempo*2.4+q.f))*3); c.globalAlpha=.22; c.fillStyle='#3a2c20'; c.beginPath(); c.ellipse(q.x,q.y+2,9*(1-Math.min(.7,q.alt/300)),3.6,0,0,6.283); c.fill(); c.globalAlpha=1; if(!q.alt){ c.globalAlpha=.3+.2*Math.sin(tempo*4+q.f); c.fillStyle='#fff6c8'; c.beginPath(); c.arc(q.x,y-9,15,0,6.283); c.fill(); c.globalAlpha=1; }
  const S2=`stroke="#4a3a2e" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"`, D={peixe:`<path d="M4 16 C9 8 19 8 23 16 C19 24 9 24 4 16Z" fill="#7fb6dc" ${S2}/><path d="M22 16 L29 10 V22 Z" fill="#7fb6dc" ${S2}/><circle cx="9.5" cy="14.6" r="1.7" fill="#2e2320"/><path d="M13 12 q3 4 0 8" fill="none" ${S2}/>`,
    estrela:`<path d="M16 3 L20 12 L29.5 13 L22.4 19.4 L24.5 29 L16 24 L7.5 29 L9.6 19.4 L2.5 13 L12 12 Z" fill="#f8d55c" ${S2}/><circle cx="13" cy="17" r="1.4" fill="#4a3a2e"/><circle cx="19" cy="17" r="1.4" fill="#4a3a2e"/>`,
    flor:`<path d="M16 30 V18" stroke="#5f824b" stroke-width="3"/><g fill="#f7a9bd" ${S2}><circle cx="16" cy="6.5" r="4.6"/><circle cx="22.4" cy="11" r="4.6"/><circle cx="20" cy="18" r="4.6"/><circle cx="12" cy="18" r="4.6"/><circle cx="9.6" cy="11" r="4.6"/></g><circle cx="16" cy="13" r="3.8" fill="#f2c14e" ${S2}/>`,
    novelo:`<circle cx="16" cy="16" r="11.5" fill="#c9a7e0" ${S2}/><path d="M7 11 C13 9 21 12 25 19 M5.5 17 C12 14 19 17 22 25 M14 5 C20 8 25 12 27 15" fill="none" stroke="#9a76b5" stroke-width="1.8"/>`};
  const sp=sprite('it'+q.tipo,[0,0,32,32],()=>D[q.tipo]); if(sp){ c.save(); c.translate(q.x,y-10); if(q.tipo==='novelo'||q.alt) c.rotate(q.f*2+q.alt*.02); c.drawImage(sp.img,-11,-11,22,22); c.restore(); } }
function marcaEv(c,g){ if(g.ev.id==='perdido') return; const y=g.y-62*(g.o.escala||1)-6+Math.sin(tempo*5+g.fase)*2.5; c.fillStyle='#f2c14e'; c.strokeStyle=INK; c.lineWidth=2; c.beginPath(); c.arc(g.x,y,9,0,6.283); c.fill(); c.stroke(); c.fillStyle=INK; c.font='700 14px Fredoka, sans-serif'; c.textAlign='center'; c.fillText('!',g.x,y+5); }
function painelMimos(){
  const perks=PERKS.map(p=>{ const l=perkLvl(p.id), max=l>=p.max, c=p.custo(l);
    return `<div class="vl-item"><div class="ic">${PROD[p.ic]||ICON[p.ic]}</div><div class="tx"><b>${p.nome} <span style="font-size:12px;color:var(--ink-soft)">nv ${l}</span></b><small>${p.desc(l)}</small></div>
    ${max?'<span class="bt no">máx</span>':`<button class="bt" data-hcost="${c}" onclick="vlPerk('${p.id}')">${ic('heart')} ${c}</button>`}</div>`; }).join('');
  const prox=DECORS[vila.decor], cd=custoDecor();
  const cabe=prox&&prox.d<R-10;
  const dec=prox?`<div class="vl-item"><div class="ic">${prox.id==='cerejeira'?`<svg viewBox="-34 -60 68 68">${decorSVG(prox.id)}</svg>`:A3.fig('d_'+prox.id,'width:48px')}</div><div class="tx"><b>${prox.nome}</b><small>enfeite ${vila.decor+1}/${DECORS.length} · +3% em tudo cada${cabe?'':' · a vila precisa crescer mais pra caber'}</small></div>
    ${cabe?`<button class="bt honey" data-cost="${cd}" onclick="vlEnfeitar()">${ic('coin')} ${fmt(cd)}</button>`:'<span class="bt no">em breve</span>'}</div>`:'<p class="vl-small">a vila está toda enfeitada!</p>';
  abrirSheet(`<h2>mimos e enfeites</h2><div class="vl-sub">corações vêm dos carinhos, visitantes, pedidos e cartas</div>${perks}<div style="height:6px"></div>${dec}`,'mimos');
}
window.vlPerk=function(id){
  const p=PERKS.find(x=>x.id===id), l=perkLvl(id), c=p.custo(l);
  if(vila.coracoes<c){ toast('faltam corações — faça carinho nos gatinhos!'); return; }
  vila.coracoes-=c; vila.perks[id]=l+1; csDirty=true; escrever(); csDirty=false; Som.chime(); painelMimos(); atualizarHud();
};
window.vlEnfeitar=function(){
  const prox=DECORS[vila.decor], c=custoDecor(); if(!prox) return;
  if(vila.moedas<c){ toast('faltam moedinhas'); return; }
  vila.moedas-=c; vila.decor++; csDirty=true; escrever(); csDirty=false;
  montarMundo(); Som.chime(); animarFoco(prox.x,prox.y-20,Math.max(view.s,1.2)); toast(`${prox.nome} na vila!`); painelMimos(); atualizarHud();
};

/* --- missões (pedidos da rainha) --- */
function hojeStr(){ const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
const QTD_MISSOES=6;
function garantirMissoes(){
  const h=hojeStr(), mesmo=!!(vila.missoes&&vila.missoes.dia===h&&Array.isArray(vila.missoes.lista)); if(mesmo&&(vila.missoes.lista.length>=QTD_MISSOES||vila.missoes.bau)) return;
  _seed=[...h].reduce((s,c)=>s*31+c.charCodeAt(0),7)%2147483647||1;
  const lista=mesmo?vila.missoes.lista:[], pool=MISSOES_POOL.filter(m=>(!m.so||m.so())&&!lista.some(x=>x.tipo===m.tipo));
  while(lista.length<QTD_MISSOES&&pool.length){ const m=pool.splice(Math.floor(rng()*pool.length),1)[0]; lista.push({tipo:m.tipo,meta:m.meta(),prog:0,ok:false}); }
  if(!mesmo) vila.missoes={dia:h,lista,bau:false}; csDirty=true;
}
/* três fichas de presente por dia pra máquina de brindes */
function fichasDoDia(){ const h=hojeStr(); if(vila.garra.dia!==h){ vila.garra.dia=h; vila.fichas=Math.min(99,vila.fichas+3); csDirty=true; } }
function progMissao(tipo,n){
  if(!vila.missoes) return;
  vila.missoes.lista.forEach(m=>{ if(m.tipo===tipo&&m.prog<m.meta){ m.prog=Math.min(m.meta,m.prog+n); if(m.prog>=m.meta){ toast('pedido da rainha cumprido!'); atualizarDots(); } } });
}
window.vlResgatar=function(i){ const x=vila.missoes.lista[i]; if(!x||x.ok||x.prog<x.meta) return; x.ok=true; vila.coracoes+=3; { const d=MISSOES_POOL.find(p=>p.tipo===x.tipo); if(d&&d.fi) vila.fichas+=d.fi; } csDirty=true; escrever(); csDirty=false; Som.chime(); painelRainha(); atualizarHud(); atualizarDots(); };
window.vlBau=function(){
  const m=vila.missoes; if(m.bau||!m.lista.every(x=>x.ok)) return;
  const g=Math.max(100,vilaRate()*300); m.bau=true; vila.coracoes+=5; vila.moedas+=g; vila.fichas+=2; csDirty=true; escrever(); csDirty=false;
  Som.fanfarra(); burstHearts(innerWidth/2,innerHeight/2,26);
  modal(`<span class="vl-ic" style="width:70px;height:70px">${ICON.gift}</span><h2>presente da rainha!</h2><div class="big">${ic('coin')} ${fmt(g)} + 5 ${ic('heart')}</div><p class="vl-small" style="font-size:14px">e mais 2 fichas ${ic('ficha')} pra máquina de brindes</p><button class="vl-btn rose" onclick="fecharModal()">obrigado, majestade</button>`);
  painelRainha(); atualizarHud(); atualizarDots();
};
let castDot=false;
function atualizarDots(){
  if(!root) return;
  const m=vila.missoes;
  const pode=!visitando&&(cartasNovas().length>0||cartasRainhaNovas().length>0||correio.length>0||(m&&(m.lista.some(x=>x.prog>=x.meta&&!x.ok)||(!m.bau&&m.lista.every(x=>x.ok)))));
  $('vl-dot-rainha').classList.toggle('on',!!pode);
  if(ents.length&&csAberto&&!visitando) castDot=ativProntas()>0;
  const dc=$('vl-dot-conq'); if(dc) dc.classList.toggle('on',!visitando&&conqProntas().length>0);
}

/* =====================================================================
   GUIA: "próximo passo" (pílula no topo + setinha no mundo)
   ===================================================================== */
const TUT=[
  {txt:'toque na cozinha da vovó',alvo:()=>estDef('sopa'),acao:()=>abrirEstacaoSheet('sopa')},
  {txt:'melhore a cozinha pra ganhar mais moedas',alvo:()=>estDef('sopa'),acao:()=>abrirEstacaoSheet('sopa')},
  {txt:'faça carinho na Nuvem (toque no gatinho)',alvo:()=>{ const g=cats.find(c=>c.chave==='esopa'); return g?{x:g.x,y:g.y+60}:estDef('sopa'); },acao:null},
  {txt:'toque na plaquinha pra construir a barraquinha',alvo:()=>estDef('padaria'),acao:()=>sheetConstruir('padaria')}
];
function avancarTut(n){ if(vila.tut===n){ vila.tut=n+1; csDirty=true; atualizarPasso(true); } }
function passoConstruir(prefixo){
  const e=proximaEstacao();
  if(!e) return null;
  if(obras[e.id]) return {txt:`obra da ${e.nome} quase pronta...`,ic:'hammer',alvo:e};
  const pode=vila.moedas>=e.abrir;
  return {txt:(prefixo||'')+(pode?`construa: ${e.nome}`:`junte ${fmt(e.abrir)} moedas pra construir ${e.nome}`),sub:pode?'':'melhore as construções pra juntar mais rápido',
    ic:'hammer',prog:pode?null:vila.moedas/e.abrir,alvo:e,pode,acao:()=>{ animarFoco(e.x,e.y-40,Math.max(view.s,1)); sheetConstruir(e.id); }};
}
function passoCastelo(){
  const p=CASTELO[vila.castelo]; if(!p) return null;
  if(obras.castelo) return {txt:'os pedreiros estão no castelo...',ic:'hammer',alvo:{x:CASTELO_POS.x,y:CASTELO_POS.y+40}};
  if(nAbertas()<p.req) return passoConstruir(`castelo pede ${p.req} construções · `);
  const pode=vila.moedas>=p.custo;
  return {txt:pode?`restaure ${p.art} ${p.nome} do castelo`:`junte ${fmt(p.custo)} moedas pra restaurar ${p.art} ${p.nome}`,ic:'crown',prog:pode?null:vila.moedas/p.custo,pode,
    alvo:{x:CASTELO_POS.x,y:CASTELO_POS.y+40},acao:()=>{ animarFoco(CASTELO_POS.x,CASTELO_POS.y-20,Math.max(view.s,1)); sheetCastelo(); }};
}
function proximoPasso(){
  if(visitando) return {txt:`você está visitando a vila de ${HEROIS[outroDe(perfil)].nome}`,ic:'olho',acao:()=>vlVoltarVisita(),sub:'toque pra voltar pra sua vila'};
  const nv=cartasNovas();
  if(nv.length&&nv[0]===0) return {txt:'leia o começo da história',ic:'letter',pode:true,acao:()=>abrirCarta(0)};
  if(vila.tut<TUT.length && vila.cap.includes(0) && nAbertas()<3){ const t=TUT[vila.tut]; if(!(vila.tut===3&&estAberta('padaria'))) return {txt:t.txt,ic:'sparkle',alvo:t.alvo(),pode:true,acao:t.acao,tut:1}; vila.tut=TUT.length; }
  if(nv.length) return {txt:`capítulo novo: ${HIST[nv[0]].t}`,ic:'letter',pode:true,acao:()=>abrirCarta(nv[0])};
  if(correio.length) return {txt:`${correio.length===1?'chegou um presente':'chegaram '+correio.length+' presentes'} de ${HEROIS[outroDe(perfil)].nome}!`,ic:'mail',pode:true,acao:()=>abrirCorreio()};
  const cr=cartasRainhaNovas(); if(cr.length) return {txt:`carta da Rainha: ${CARTAS[cr[0]].t}`,ic:'crown',pode:true,acao:()=>abrirCartaRainha(cr[0])};
  if(NATAL&&vila.tut>=TUT.length&&presenteHoje()) return {txt:'tem presente pra você na árvore de Natal!',ic:'gift',pode:true,alvo:NATAL_POS,acao:()=>{ animarFoco(NATAL_POS.x,NATAL_POS.y-50,Math.max(view.s,1.1)); sheetNatal(); }};
  const m=vila.missoes; if(m&&m.lista.some(x=>x.prog>=x.meta&&!x.ok)) return {txt:'pedido da Rainha cumprido! resgate os corações',ic:'gift',pode:true,acao:()=>vlPainel('rainha','pedidos')};
  if(conqProntas().length) return {txt:`conquista nova: ${conqProntas()[0].nome}`,ic:'trophy',pode:true,acao:()=>painelConquistas()};
  const i=HIST.findIndex((h,k)=>!vila.cap.includes(k));
  if(i>=0){
    const h=HIST[i], mm=h.meta;
    if(mm.ab && nAbertas()<mm.ab) return passoConstruir(`pra continuar a história · `);
    if(mm.cas && vila.castelo<mm.cas) return passoCastelo();
    if(mm.ala && (vila.ala||0)<mm.ala){ if(vila.castelo<CASTELO.length) return passoCastelo(); const c=custoAla(), pode=vila.moedas>=c; return {txt:pode?'construa uma ala nova no castelo':`junte ${fmt(c)} moedas pra ala nova do castelo`,sub:'continua a história e libera +10 níveis em tudo',ic:'crown',prog:pode?null:vila.moedas/c,pode,alvo:{x:CASTELO_POS.x,y:CASTELO_POS.y+40},acao:()=>{ animarFoco(CASTELO_POS.x,CASTELO_POS.y-20,Math.max(view.s,1)); sheetCastelo(); }}; }
    if(mm.est && !estAberta(mm.est)) return passoConstruir(`pra continuar a história · `);
    if(mm.ped && (vila.stats.pedidos||0)<mm.ped) return {txt:`atenda pedidos do cardápio (${vila.stats.pedidos||0}/${mm.ped})`,sub:'toque nos gatinhos com balãozinho de comida',ic:'gift',prog:(vila.stats.pedidos||0)/mm.ped,alvo:(cats.find(c=>c.pedido)||null),pode:!!cats.find(c=>c.pedido)};
    if(mm.mini && (vila.stats.mini||0)<mm.mini){ const ids=Object.keys(MINIS).filter(miniLiberado), id=ids[(vila.stats.mini||0)%Math.max(1,ids.length)];
      if(id){ const M=MINIS[id], e=M.est?estDef(M.est):null; return {txt:`jogue ${M.nome} (${vila.stats.mini||0}/${mm.mini} partidas)`,sub:`os joguinhos ficam ${ids.map(k=>MINIS[k].onde).join(' e ')}`,ic:'play',prog:(vila.stats.mini||0)/mm.mini,pode:true,alvo:e||{x:CASTELO_POS.x,y:CASTELO_POS.y},acao:()=>vlJogar(id)}; } }
    if(!juntoOk(mm)){ const o=HEROIS[outroDe(perfil)].nome;
      return {txt:motivoTrava(i),sub:fb?`mande um presente pra ajudar ${o}`:'',ic:'heart',acao:fb?()=>abrirCorreio('enviar'):null,prog:mm.junto&&parceiro?Math.min(1,parceiro.abertas/mm.junto):null}; }
  }
  const pc=passoConstruir(); if(pc) return pc;
  const ca=passoCastelo(); if(ca) return ca;
  if(ativProntas()) return {txt:'tem coisa pra fazer no castelo hoje',sub:'chá com a Rainha, flores e a torre',ic:'crown',pode:true,alvo:{x:CASTELO_POS.x,y:CASTELO_POS.y},acao:()=>{ animarFoco(CASTELO_POS.x,CASTELO_POS.y-40,Math.max(view.s,1)); sheetCastelo(); }};
  return {txt:'a história toda foi vivida! melhore, enfeite e adote gatinhos',ic:'heart',acao:()=>painelMimos()};
}
let passoAtual=null, passoT=0;
function atualizarPasso(forca){
  const el=$('vl-passo'); if(!el) return;
  const now=performance.now(); if(!forca&&now-passoT<700) return; passoT=now;
  const p=proximoPasso(); passoAtual=p;
  if(!p){ el.style.display='none'; return; }
  el.style.display='';
  el.classList.toggle('pode',!!p.pode); el.classList.toggle('tut',!!p.tut);
  const ico=PROD[p.ic]||ICON[p.ic]||ICON.sparkle;
  const html=`<span class="vl-ic">${ico}</span><span class="tx"><b>${esc(p.txt)}</b>${p.sub?`<small>${esc(p.sub)}</small>`:''}${p.prog!=null?`<i class="bar"><i style="width:${Math.min(100,p.prog*100).toFixed(1)}%"></i></i>`:''}</span>${p.acao?`<span class="vl-ic go">${ICON.seta}</span>`:''}`;
  if(el._h!==html){ el.innerHTML=html; el._h=html; }
}
window.vlPasso=function(){ Som.init(); const p=passoAtual||proximoPasso(); if(!p) return; if(p.acao) p.acao(); else if(p.alvo) animarFoco(p.alvo.x,p.alvo.y-40,Math.max(view.s,1.1)); };
function desenharSeta(c){
  const p=passoAtual; if(!p||!p.alvo||!p.pode||sheetAtual) return;
  const a=p.alvo, b=Math.abs(Math.sin(tempo*3.4))*10, x=a.x, y=(a.y||0)-128-b;
  c.save(); c.translate(x,y); c.fillStyle=p.tut?'#e3798a':'#e9b24f'; c.strokeStyle='#fbf7ef'; c.lineWidth=4; c.lineJoin='round';
  c.beginPath(); c.moveTo(-9,-22); c.lineTo(9,-22); c.lineTo(9,-6); c.lineTo(17,-6); c.lineTo(0,10); c.lineTo(-17,-6); c.lineTo(-9,-6); c.closePath(); c.stroke(); c.fill();
  c.strokeStyle=INK; c.lineWidth=1.6; c.stroke(); c.restore();
}

/* =====================================================================
   ESTAÇÕES DO ANO, CLIMA E DATAS ESPECIAIS
   ===================================================================== */
const NOME_EST={verao:'verão',outono:'outono',inverno:'inverno',primavera:'primavera'};
function estacaoDoAno(d){ const m=d.getMonth()+1; return (m===12||m<=2)?'verao':m<=5?'outono':m<=8?'inverno':'primavera'; }
let climaForcado=null, estForcada=null, festaForcada=null;
function calcClima(){
  const d=new Date(), est=estacaoDoAno(d);
  const bloco=Math.floor(d.getHours()/3), dia=hojeStr();
  const r=seeded([...(dia+'|'+bloco)].reduce((s,c)=>(s*31+c.charCodeAt(0))%2147483647,11))();
  const pChuva={verao:.42,primavera:.32,outono:.2,inverno:.04}[est];
  let tipo='sol';
  if(r<pChuva) tipo='chuva'; else if(r<pChuva+.18) tipo='nublado';
  else if(est==='inverno'&&d.getHours()<9&&r<.8) tipo='nevoa';
  if(NATAL&&tipo==='chuva'&&!climaForcado) tipo='sol'; // no Natal, em vez de chuva, neva
  if(climaForcado) tipo=climaForcado;
  return {tipo,est};
}
function calcFesta(){
  const d=new Date();
  try{
    const ini=new Date((typeof DB!=='undefined'&&DB.dataInicio)||'2026-03-15T00:00:00');
    if(d.getDate()===ini.getDate()&&d>ini){
      const meses=(d.getFullYear()-ini.getFullYear())*12+d.getMonth()-ini.getMonth();
      if(meses>0) return meses%12===0?{nome:`${meses/12} ano${meses>12?'s':''} de namoro!`,tipo:'aniv'}:{nome:`mêsversário: ${meses} ${meses===1?'mês':'meses'}!`,tipo:'mes'};
    }
  }catch(e){}
  const m=d.getMonth()+1, dd=d.getDate();
  if(m===6&&dd===12) return {nome:'dia dos namorados!',tipo:'nam'};
  if(m===12&&(dd===24||dd===25)) return {nome:'feliz natal!',tipo:'natal'};
  return null;
}
function atualizarClima(){
  const nat=epocaNatal()&&LS.get('vilaNeve',true); if(nat!==NATAL){ NATAL=nat; camKey=''; chaoChave=''; if(csAberto) montarMundo(); }
  const c=calcClima(), antes=CLIMA.tipo, estAntes=ESTACAO;
  CLIMA={tipo:c.tipo}; ESTACAO=estForcada||c.est; FESTA=festaForcada||calcFesta();
  if(estAntes!==ESTACAO){ camKey=''; }
  const b=$('vl-clima'); if(b){ b.innerHTML=ic(FESTA?'festa':CLIMA.tipo==='sol'?(NOITE>.5?'lua':'sol'):CLIMA.tipo); }
  if(csAberto&&antes!==CLIMA.tipo&&antes){ if(CLIMA.tipo==='chuva') toast('começou a chover na vila... a cafeteria vai lotar'); }
}
window.vlClima=function(){
  const t=CLIMA.tipo, n=NOITE>.5;
  const txt={sol:n?'noite estrelada':'dia de sol',nublado:'dia nublado',chuva:'chuva! cafeteria e cabana do lago rendem +50%',nevoa:'névoa da manhã de inverno'}[t];
  toast(`${NOME_EST[ESTACAO]} · ${txt}${n&&estAberta('observatorio')?' · observatório ×2':''}${FESTA?' · '+FESTA.nome+' produção ×2':''}`);
};
window.vilaClima=function(t,est){ climaForcado=t||null; atualizarClima(); if(est!==undefined){ estForcada=est||null; atualizarClima(); camKey=''; montarMundo(); } precisaDesenhar=true; };   // pra testar
const gotas=[], flocos=[];
function atualizarChuva(dt){
  const alvo=CLIMA.tipo==='chuva'?Math.round(70*(qualidade<1?.6:1)):0;
  while(gotas.length<alvo) gotas.push({x:Math.random()*(W+80)-40,y:Math.random()*H,v:520+Math.random()*260,l:10+Math.random()*10});
  if(gotas.length>alvo) gotas.length=alvo;
  for(const g of gotas){ g.y+=g.v*dt; g.x-=g.v*dt*.18; if(g.y>H+20){ g.y=-20-Math.random()*40; g.x=Math.random()*(W+80)-40; } }
}
function desenharClima(c){
  // chamado em coordenadas de tela
  if(CLIMA.tipo==='chuva'||CLIMA.tipo==='nublado'){ c.fillStyle=CLIMA.tipo==='chuva'?'rgba(70,84,110,.2)':'rgba(120,128,140,.12)'; c.fillRect(0,0,W,H); }
  if(NATAL){ if(!flocos.length) for(let i=0;i<(qualidade<1?38:70);i++) flocos.push({x:Math.random(),y:Math.random(),r:1.1+Math.random()*2.3,v:.03+Math.random()*.05,f:Math.random()*6});
    c.fillStyle='rgba(255,255,255,.9)'; c.beginPath(); for(const q of flocos){ const x=((q.x+Math.sin(tempo*.6+q.f)*.02-view.tx*.0002)%1+1)%1*W, y=((q.y+tempo*q.v)%1)*H; c.moveTo(x+q.r,y); c.arc(x,y,q.r,0,6.283); } c.fill(); }
  if(CLIMA.tipo==='nevoa'){ c.globalAlpha=.45; for(let i=0;i<5;i++){ const x=((tempo*12+i*W/4)%(W+300))-150, y=H*(.2+i*.15); c.drawImage(NEVOA,x-160,y-60,320,120); } c.globalAlpha=1; }
  if(gotas.length){ c.strokeStyle='rgba(220,232,245,.65)'; c.lineWidth=1.4; c.beginPath(); for(const g of gotas){ c.moveTo(g.x,g.y); c.lineTo(g.x-g.l*.18,g.y+g.l); } c.stroke(); }
  if(FESTA){ // bandeirinhas no topo
    const Y=128, n=Math.ceil(W/26); c.strokeStyle='rgba(107,84,64,.6)'; c.lineWidth=1.2; c.beginPath(); c.moveTo(0,Y); for(let i=0;i<=n;i++) c.lineTo(i*26,Y+Math.sin(i*1.3)*3+(i%2?4:0)); c.stroke();
    const cores=['#e3798a','#f2c14e','#86afcf','#86a86b','#a07bb7'];
    for(let i=0;i<n;i++){ const x=i*26+4, y=Y+2+(i%2?4:0)+Math.sin(tempo*2+i)*1.5; c.fillStyle=cores[i%5]; c.beginPath(); c.moveTo(x,y); c.lineTo(x+16,y); c.lineTo(x+8,y+14); c.closePath(); c.fill(); }
  }
}

/* =====================================================================
   PEDIDOS DO CARDÁPIO: gatinhos pedem comida e bebida
   ===================================================================== */
let pedidoT=20;
const FAV={g:['maracuja','cafezinho','pizza','cafezinho','pipoca'],n:['morango','cheesecake','pipoca','salada','morango','pizza']};
const FRASE_PEDIDO={sopa:'uma sopinha bem quentinha, por favor',pao:'tem pão de cenoura saindo?',pizza:'uma fatia de pizza vegetariana!',salada:'uma saladinha fresquinha da estufa',marsh:'um marshmallow dourado, nem cru nem queimado',
  cafezinho:'um cafezinho, por favor. café é vida',maracuja:'um suco de maracujá bem geladinho',morango:'suco de morango! (e depois eu roubo um gole do maracujá)',cheesecake:'um pedaço de cheesecake de cereja...',pipoca:'pipoca pro filme, por favor',sorvete:'duas bolas! uma de cada, senão eu não decido',flor:'preciso de um buquê. é segredo pra quem é'};
const menuDisp=()=>MENU.filter(m=>estAberta(m.est));
function spawnPedido(){
  if(visitando||!csAberto) return;
  const disp=menuDisp(); if(!disp.length) return;
  if(cats.filter(c=>c.pedido).length>=2) return;
  const cand=cats.filter(c=>!c.pedido&&!c.o.visit&&!c.o.parado&&!(c.estado==='work'&&c.o.acao==='dormir'));
  if(!cand.length) return;
  const g=cand[Math.floor(Math.random()*cand.length)];
  let ids=disp.map(m=>m.id);
  if(g.o.heroi){ const f=FAV[g.o.heroi].filter(x=>ids.includes(x)); if(f.length) ids=f; }
  g.pedido={id:ids[Math.floor(Math.random()*ids.length)],t:50,ini:tempo};
  precisaDesenhar=true;
}
function atualizarPedidos(dt){
  pedidoT-=dt; if(pedidoT<=0){ pedidoT=28+Math.random()*34; spawnPedido(); }
  for(const g of cats) if(g.pedido){ g.pedido.t-=dt; if(g.pedido.t<=0){ g.pedido=null; if(sheetAtual==='pedido') fecharSheet(); } }
}
function desenharPedido(c,g){
  const m=menuDef(g.pedido.id); if(!m) return;
  const sp=sprite('mn'+m.id,[0,0,32,32],()=>inner(m.svg)); const y=g.y-68+Math.sin(tempo*4+g.fase)*2.5;
  c.fillStyle='#fffdf8'; c.strokeStyle=INK; c.lineWidth=2; c.beginPath(); c.arc(g.x,y,15,0,6.283); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(g.x-5,y+13); c.lineTo(g.x,y+21); c.lineTo(g.x+5,y+13); c.fill(); c.stroke(); c.fillStyle='#fffdf8'; c.fillRect(g.x-4,y+11,8,4);
  const k=Math.max(0,g.pedido.t/50); c.strokeStyle=k<.25?'#e3606e':'#86a86b'; c.lineWidth=2.6; c.beginPath(); c.arc(g.x,y,18,-1.5708,-1.5708+6.283*k); c.stroke();
  if(sp) c.drawImage(sp.img,g.x-11,y-11,22,22);
}
let pedidoGato=null;
function abrirPedido(g){
  pedidoGato=g; const m=menuDef(g.pedido.id), nome=esc(g.o.nome);
  const port=A3.html(g.o,100);
  abrirSheet(`<div class="vl-herois">${port}<div class="vl-letter" style="margin:0;flex:1;padding:12px 14px"><p style="font-size:15px;line-height:22px">${esc(FRASE_PEDIDO[m.id])}</p><div class="sig" style="font-size:13px">— ${nome}</div></div></div>
    <h2 style="font-size:18px;margin-top:8px">o que ${nome} pediu?</h2>
    <div class="vl-menu">${menuDisp().map(x=>`<button onclick="vlServir('${x.id}')"><span class="vl-ic">${x.svg}</span><small>${x.nome}</small></button>`).join('')}</div>
    <p class="vl-small">mais itens aparecem no cardápio conforme a vila cresce</p>`,'pedido');
}
window.vlServir=function(id){
  const g=pedidoGato; if(!g||!g.pedido) { fecharSheet(); return; }
  if(g.pedido.id!==id){ vila.stats.erros++; csDirty=true; Som.blip(.5); g.fala={txt:['hmm... não era bem isso','isso não é o que eu pedi, né?','quase! tenta de novo','*olha confuso*'][Math.floor(Math.random()*4)],t:2.6}; toast('não era esse...'); return; }
  const rapido=tempo-g.pedido.ini<12;
  const v=Math.max(8,vilaRate()*30)*(rapido?1.5:1), h=g.o.heroi?2:1;
  vila.moedas+=v; vila.coracoes+=h; vila.stats.pedidos++; vila.stats.ganhos+=v; csDirty=true;
  progMissao('pedidos',1); progMissao('ganhos',v);
  const m=menuDef(id); g.pedido=null; g.pulo=1;
  let fala=['obrigadinho!','que delícia!','*ronrona*','tava com saudade disso'][Math.floor(Math.random()*4)];
  if(g.o.heroi==='n'&&id==='morango') fala='hmm... agora me dá um gole do seu maracujá? pode não?';
  if(g.o.heroi==='g'&&id==='cafezinho') fala='café é vida. obrigado, meu bem';
  if(g.o.heroi==='g'&&id==='maracuja') fala='maracujá, sempre. (ela vai roubar, eu sei)';
  if(g.o.heroi==='n'&&id==='cheesecake') fala='cheesecake de cereja!! você me conhece';
  g.fala={txt:fala,t:3.2};
  ftxt(g.x,g.y-60,`+${fmt(v)}${rapido?' rapidinho!':''} +${h} ♥`,'');
  Som.chime(); fecharSheet(); atualizarHud(); atualizarPasso(true);
};

/* =====================================================================
   CONQUISTAS
   ===================================================================== */
const CONQ=[
  {id:'carinho1',nome:'primeiro carinho',desc:'fazer carinho num gatinho',ok:v=>v.stats.taps>=1,p:1},
  {id:'carinho100',nome:'mão de veludo',desc:'100 carinhos',ok:v=>v.stats.taps>=100,p:3},
  {id:'carinho1000',nome:'ronronômetro',desc:'1.000 carinhos',ok:v=>v.stats.taps>=1000,p:8},
  {id:'est5',nome:'vilarejo',desc:'5 construções abertas',ok:()=>nAbertas()>=5,p:3},
  {id:'est10',nome:'cidadezinha',desc:'10 construções abertas',ok:()=>nAbertas()>=10,p:6},
  {id:'esttodas',nome:'a floresta inteira',desc:'todas as construções',ok:()=>nAbertas()>=ESTACOES.length,p:15},
  {id:'castelo',nome:'castelo aceso',desc:'restaurar o castelo inteiro',ok:v=>v.castelo>=CASTELO.length,p:8},
  {id:'mini1',nome:'hora do recreio',desc:'jogar um joguinho',ok:v=>(v.stats.mini||0)>=1,p:2},
  {id:'mini30',nome:'viciados em joguinho',desc:'30 partidas de joguinho',ok:v=>(v.stats.mini||0)>=30,p:6},
  {id:'fornada3',nome:'mestre padeiro',desc:'3 estrelas na fornada',ok:v=>(v.stats.tres_fornada||0)>=1,p:4},
  {id:'pesca3',nome:'paciência de pescador',desc:'3 estrelas na pescaria',ok:v=>(v.stats.tres_pesca||0)>=1,p:4},
  {id:'peixeverde',nome:'brilho de Veluma',desc:'pescar o peixe verde que brilha',ok:v=>(v.stats.peixeVerde||0)>=1,p:6},
  {id:'valsa3',nome:'pé de valsa',desc:'3 estrelas no baile',ok:v=>(v.stats.tres_baile||0)>=1,p:5},
  {id:'cha',nome:'hora do chá',desc:'tomar chá com a Rainha 5 vezes',ok:v=>(v.castAtiv&&v.castAtiv.chaN||0)>=5,p:4},
  {id:'rainha',nome:'confidente da Rainha',desc:'ler todas as cartas da Rainha',ok:v=>CARTAS.every((_,i)=>v.cartas.includes(i)),p:5},
  {id:'feira',nome:'encontro na feira',desc:'viver a feira dos viajantes',ok:()=>leu('feira'),p:4},
  {id:'chuva',nome:'a chuva revela',desc:'tirar o disfarce na chuva',ok:()=>leu('chuva'),p:6},
  {id:'pedido',nome:'disse sim',desc:'viver o pedido no cinema',ok:()=>leu('pedido'),p:8},
  {id:'historia',nome:'felizes pra sempre',desc:'ler todos os capítulos',ok:v=>v.cap.length>=HIST.length,p:15},
  {id:'postal5',nome:'turistas',desc:'5 postais do balão',ok:v=>v.postais.length>=5,p:4},
  {id:'postais',nome:'volta ao mundo',desc:'todos os postais',ok:v=>v.postais.length>=POSTAIS.length,p:10},
  {id:'ped10',nome:'garçom fofinho',desc:'atender 10 pedidos',ok:v=>v.stats.pedidos>=10,p:3},
  {id:'ped50',nome:'chef da vila',desc:'atender 50 pedidos',ok:v=>v.stats.pedidos>=50,p:6},
  {id:'visit20',nome:'anfitriões',desc:'receber 20 visitantes',ok:v=>v.stats.encomendas>=20,p:4},
  {id:'adota5',nome:'família grande',desc:'adotar 5 gatinhos',ok:v=>v.adotados.length>=5,p:4},
  {id:'enfeites',nome:'decoradores',desc:'colocar todos os enfeites',ok:v=>v.decor>=DECORS.length,p:6},
  {id:'nivel100',nome:'vila querida',desc:'vila nível 100',ok:()=>vilaNivel()>=100,p:5},
  {id:'nivel500',nome:'lenda do bosque',desc:'vila nível 500',ok:()=>vilaNivel()>=500,p:10},
  {id:'mi',nome:'cofrinho cheio',desc:'juntar 1 milhão de moedas no total',ok:v=>v.stats.ganhos>=1e6,p:3},
  {id:'bi',nome:'tio patinhas',desc:'juntar 1 bilhão de moedas no total',ok:v=>v.stats.ganhos>=1e9,p:6},
  {id:'chuvoso',nome:'dia de chuva',desc:'jogar enquanto chove na vila',ok:v=>v.stats.chuva>=1,p:2},
  {id:'coruja',nome:'corujinhas',desc:'jogar de noite',ok:v=>v.stats.noite>=1,p:2},
  {id:'festa',nome:'festa na vila',desc:'jogar num mêsversário',ok:v=>v.stats.festa>=1,p:5},
  {id:'presente',nome:'presente surpresa',desc:'mandar um presente pro outro',ok:v=>v.stats.presentes>=1,p:3},
  {id:'visita',nome:'visita de surpresa',desc:'visitar a vila do outro',ok:v=>v.stats.visitas>=1,p:3},
  {id:'natal',nome:'espírito natalino',desc:'abrir 3 presentes da árvore de Natal',ok:v=>v.natal.dias.length>=3,p:8},
  {id:'treno',nome:'entrega expressa',desc:'5 corridas de trenó',ok:v=>(v.stats.treno||0)>=5,p:6},
  {id:'ala3',nome:'arquitetos',desc:'3 alas novas no castelo',ok:v=>(v.ala||0)>=3,p:10},
  {id:'torre3',nome:'sem derrubar',desc:'3 estrelas na torre de sorvete',ok:v=>(v.stats.tres_sorvete||0)>=1,p:5},
  {id:'voo3',nome:'nas nuvens',desc:'3 estrelas no voo do balão',ok:v=>(v.stats.tres_voo||0)>=1,p:5},
  {id:'mem3',nome:'boa memória',desc:'3 estrelas nas cartas perdidas',ok:v=>(v.stats.tres_memoria||0)>=1,p:5},
  {id:'moda1',nome:'primeiro look',desc:'trocar a roupa de um gatinho',ok:v=>(v.stats.vestir||0)>=1,p:2},
  {id:'moda20',nome:'semana de moda',desc:'20 trocas de roupa',ok:v=>(v.stats.vestir||0)>=20,p:6},
  {id:'prof5',nome:'carteira assinada',desc:'5 gatinhos com profissão',ok:v=>v.adotados.filter(a=>a.pr).length>=5,p:6},
  {id:'raca8',nome:'arca dos gatinhos',desc:'8 raças diferentes na vila',ok:v=>new Set(v.adotados.map(a=>a.c)).size>=8,p:8},
  {id:'coelho',nome:'orelhudo',desc:'adotar um coelhinho',ok:v=>v.adotados.some(a=>RACA[a.c]&&RACA[a.c].coelho),p:3},
  {id:'casa1',nome:'lar doce lar',desc:'colocar 10 móveis na casa',ok:v=>!!v.casa&&v.casa.comodos.reduce((n,c)=>n+c.itens.length,0)>=10,p:4},
  {id:'casa3',nome:'puxadinho',desc:'casa com 3 cômodos',ok:v=>!!v.casa&&v.casa.comodos.length>=3,p:6},
  {id:'garra1',nome:'peguei!',desc:'ganhar um brinde na máquina',ok:v=>(v.stats.brindes||0)>=1,p:2},
  {id:'garra25',nome:'mão de garra',desc:'25 brindes na máquina',ok:v=>(v.stats.brindes||0)>=25,p:8},
  {id:'ev10',nome:'vila animada',desc:'completar 10 eventos',ok:v=>(v.stats.eventos||0)>=10,p:5},
  {id:'fofoca',nome:'orelha em pé',desc:'escutar 15 conversas',ok:v=>(v.stats.conversas||0)>=15,p:4},
  {id:'arquiteto',nome:'do meu jeito',desc:'mudar 3 coisas de lugar na vila',ok:v=>Object.keys(v.pos||{}).length>=3,p:3},
  {id:'cenas',nome:'cinéfilos',desc:'assistir 5 cenas da história',ok:v=>v.stats.cenas>=5,p:3}
];
function conqProntas(){ if(!perfil||visitando) return []; return CONQ.filter(c=>!vila.conq.includes(c.id)&&c.ok(vila)); }
const conqAvisadas=new Set();
function checarConquistas(){
  const pr=conqProntas(); let nova=null;
  pr.forEach(c=>{ if(!conqAvisadas.has(c.id)){ conqAvisadas.add(c.id); nova=c; } });
  if(nova&&csAberto){ toast(`conquista: ${nova.nome}! (resgate no troféu)`); Som.chime(); }
  atualizarDots();
}
function painelConquistas(){
  const feitas=vila.conq.length;
  abrirSheet(`<h2>conquistas</h2><div class="vl-sub">${feitas}/${CONQ.length} conquistadas</div><div class="vl-conq">${CONQ.map(c=>{ const tem=vila.conq.includes(c.id), pronta=!tem&&c.ok(vila);
    return `<div class="${tem?'ok':pronta?'pronta':''}"><span class="vl-ic">${ICON.trophy}</span><b>${c.nome}</b><small>${c.desc}</small>${pronta?`<button onclick="vlConq('${c.id}')">+${c.p} ${ic('heart')}</button>`:tem?'<em>feito</em>':`<em>+${c.p} ♥</em>`}</div>`; }).join('')}</div>`,'conq');
}
window.vlConq=function(id){ const c=CONQ.find(x=>x.id===id); if(!c||vila.conq.includes(id)||!c.ok(vila)) return; vila.conq.push(id); vila.coracoes+=c.p; csDirty=true; escrever(); csDirty=false; Som.fanfarra(); painelConquistas(); atualizarHud(); atualizarDots(); };
window.vlConquistas=function(){ painelConquistas(); };

/* =====================================================================
   CARTAS DA RAINHA (uma por parte do castelo)
   ===================================================================== */
function cartasRainhaNovas(){ if(visitando) return []; return CARTAS.map((_,i)=>i).filter(i=>i<vila.castelo&&!vila.cartas.includes(i)); }
window.abrirCartaRainha=function(i){
  const c=CARTAS[i]; if(!c||i>=vila.castelo) return;
  const nova=!vila.cartas.includes(i);
  if(nova){ vila.cartas.push(i); vila.coracoes+=c.premio; csDirty=true; escrever(); csDirty=false; atualizarHud(); setTimeout(()=>{ toast(`+${c.premio} corações`); Som.chime(); },400); }
  abrirSheet(`<div style='text-align:center'>${A3.html(leu('rainha')?'rainha2':'rainha',130)}</div><h2>${c.t}</h2><div class="vl-sub">carta da Rainha Mimosa</div>
    <div class="vl-letter"><span class="seal">${ICON.crown}</span><p>${esc(c.txt)}</p></div>
    <button class="vl-btn rose" onclick="vlPainel('rainha','rainha')">voltar às cartas</button>`,'carta');
  atualizarDots(); atualizarPasso(true);
};

/* --- mural de postais da praça --- */
function sheetMural(){
  const g=perfil==='g';
  abrirSheet(`<h2>mural de postais</h2><div class="vl-sub">os viajantes deixam recados aqui</div>
    <div class="vl-postais" style="grid-template-columns:1fr">
      <div>${postalSVG(POSTAIS.find(p=>p.id==='rio'),true)}<b>lembrança do Rio das Estrelas</b><small>assinado: uma boina</small></div>
    </div>
    <div class="vl-letter" style="margin-top:12px"><p>${vila.cap.includes(2)?(g?'"essas ondas aí são do tamanho da minha vontade de ir embora... ou do meu cabelo de manhã" — escrito numa letra toda torta\n\n"hahahaha besta" — respondeu a boina':'"essas ondas aí são do tamanho da minha vontade de ir embora... ou do meu cabelo de manhã" — escrito numa letra toda torta\n\n"hahahaha besta" — você respondeu'):'tem um postal novo aqui... quem será que desenhou?'}</p></div>
    <button class="vl-btn rose" onclick="vlPainel('rainha','cap')">abrir a história</button>`,'mural');
}

/* --- árvore de Natal: presente do dia, capítulo especial, trenó e presente pro outro --- */
function presenteHoje(){ return !vila.natal.dias.includes(hojeStr()); }
function sheetNatal(){
  const d=new Date(), dias=d.getMonth()===11&&d.getDate()<25?25-d.getDate():0, n=vila.natal.dias.length;
  abrirSheet(`<div style="text-align:center">${A3.fig('natal_arv','height:210px')}</div><h2>árvore da vila</h2><div class="vl-sub">${dias>1?`faltam ${dias} dias pro Natal`:dias===1?'é amanhã!':d.getMonth()===11&&d.getDate()===25?'feliz Natal, vocês dois!':'a árvore fica até o dia de Reis'} · ${n} presente${n===1?'':'s'} aberto${n===1?'':'s'}</div>
    <button class="vl-btn ${presenteHoje()?'rose':''}" ${presenteHoje()?'':'disabled'} onclick="vlPresenteNatal()">${presenteHoje()?'abrir o presente de hoje':'presente de hoje já aberto · volta amanhã'}</button><div style="height:10px"></div>
    <div class="vl-item"><div class="ic">${ICON.letter}</div><div class="tx"><b>${CAP_NATAL.t}</b><small>${vila.natal.lido?'lido':'capítulo novo · +'+CAP_NATAL.premio+' corações'}</small></div><button class="bt" onclick="vlCapNatal()">${vila.natal.lido?'reler':'ler'}</button></div>
    <div class="vl-item"><div class="ic">${A3.fig('d_presentes','width:46px')}</div><div class="tx"><b>trenó de Natal</b><small>joguinho: acerte as chaminés</small></div><button class="bt honey" onclick="vlJogar('natal')">jogar</button></div>
    <div class="vl-item"><div class="ic">${ICON.gift}</div><div class="tx"><b>presente pra ${HEROIS[outroDe(perfil)].nome}</b><small>vai pela caixinha de correio da vila</small></div><button class="bt leaf" onclick="abrirCorreio('enviar')">mandar</button></div>`,'natal');
}
window.vlPresenteNatal=function(){
  if(!presenteHoje()||!NATAL) return; const dia=new Date().getDate(), grande=new Date().getMonth()===11&&(dia===24||dia===25);
  vila.natal.dias.push(hojeStr()); const m=Math.max(200,Math.round(vilaRate()*(grande?3600:900))), h=grande?25:6; vila.moedas+=m; vila.stats.ganhos+=m; vila.coracoes+=h; csDirty=true; escrever(); csDirty=false;
  const B=['um cachecol que dá pra dois','um relógio parado, pra ninguém ter pressa','rabanada ainda quentinha','uma meia só. a outra tá com o outro','um vagalume que pisca no ritmo da música','um desenho torto de vocês dois','um guizo do trenó da Rainha','chocolate quente com marshmallow'];
  Som.fanfarra(); burstHearts(innerWidth/2,innerHeight/2,grande?40:22);
  modal(`${A3.fig('d_presentes','width:130px')}<h2>${grande?'presente grandão de Natal!':'tinha isto na caixa:'}</h2><p class="vl-small" style="font-size:15px">${B[(vila.natal.dias.length-1)%B.length]}</p><div class="big">${ic('coin')} ${fmt(m)} + ${h} ${ic('heart')}</div><button class="vl-btn rose" onclick="fecharModal()">que fofo!</button>`);
  sheetNatal(); atualizarHud(); atualizarPasso(true);
};
window.vlCapNatal=function(sem){
  if(!sem&&window.VilaCena&&VilaCena.tem('natal')&&!vila.natal.lido){ fecharSheet(); vila.stats.cenas++; VilaCena.tocar('natal',perfil,()=>vlCapNatal(1)); return; }
  if(!vila.natal.lido){ vila.natal.lido=true; vila.coracoes+=CAP_NATAL.premio; csDirty=true; escrever(); csDirty=false; atualizarHud(); toast(`+${CAP_NATAL.premio} corações`); Som.chime(); }
  abrirSheet(`<div class="vl-cena">${retrato('g',false,84)}${retrato('n',false,84)}</div><h2>${CAP_NATAL.t}</h2><div class="vl-sub">diário de ${HEROIS[perfil].nome}</div><div class="vl-letter"><span class="seal">${ICON.letter}</span><p>${esc(CAP_NATAL.txt[perfil])}</p><div class="sig">— ${HEROIS[perfil].nome}</div></div><button class="vl-btn rose" onclick="vlNatal()">voltar pra árvore</button>`,'carta');
};
window.vlNatal=()=>sheetNatal();
/* --- visitantes --- */
function agendarVisitante(){ clearTimeout(visitT); visitT=setTimeout(spawnVisitante,(30+Math.random()*45)*1000); }
function spawnVisitante(){
  if(!csAberto||visitante||visitando){ agendarVisitante(); return; }
  const a=Math.random()*Math.PI*2, ks=Object.keys(VR.PROF), P=VR.PROF[ks[Math.floor(Math.random()*ks.length)]];
  const g=novoGato('visit',{nome:'visitante',raca:Math.floor(Math.random()*RACA.length),sexo:Math.random()<.5?'f':'m',v:Math.random()<.7?{ch:P.ch,ro:P.ro,rp:P.rp,co:P.co}:{},visit:1});
  g.x=CX+Math.cos(a)*(R+30); g.y=CY+Math.sin(a)*(R+30)*K; g.vel=34; g.alvo={x:CX+(Math.random()-.5)*80,y:CY+28}; g.estado='walk';
  visitante=g; cats.push(g);
  setTimeout(()=>{ if(visitante===g){ removerVisitante(); agendarVisitante(); } },25000);
}
function removerVisitante(){ const i=cats.indexOf(visitante); if(i>=0) cats.splice(i,1); visitante=null; }
function pegarVisitante(){
  const g=visitante; if(!g) return;
  const v=Math.max(10,vilaRate()*45)*(1+.5*perkLvl('encomenda'));
  vila.moedas+=v; vila.coracoes+=2; vila.stats.encomendas++; vila.stats.ganhos+=v; csDirty=true;
  progMissao('encomendas',1); progMissao('ganhos',v);
  ftxt(g.x,g.y-60,'+'+fmt(v)+' e +2 corações','');
  Som.chime(); removerVisitante(); atualizarHud(); agendarVisitante();
}

/* --- offline --- */
let _off=0;
function mostrarOffline(g,seg){
  _off=g; const h=Math.floor(seg/3600), m=Math.floor((seg%3600)/60);
  const tempo=h?`${h}h${m?` ${m}min`:''}`:`${Math.max(1,m)}min`;
  modal(`${A3.html('soneca',140)}<h2>bem-vindos de volta!</h2>
    <p class="vl-small" style="font-size:14px">em ${tempo} os gatinhos trabalharam devagarzinho (sem vocês por perto rende menos) e juntaram:</p><div class="big">${ic('coin')} ${fmt(g)}</div>
    <button class="vl-btn" onclick="vlColetar(1)">coletar</button><button class="vl-btn rose" ${vila.coracoes<3?'disabled':''} onclick="vlColetar(2)">coletar ×2 (3 corações)</button>`);
}
window.vlColetar=function(x){
  if(x===2){ if(vila.coracoes<3) return; vila.coracoes-=3; }
  const g=_off*x; vila.moedas+=g; vila.stats.ganhos+=g; _off=0; csDirty=true; escrever(); csDirty=false;
  fecharModal(); atualizarHud(); Som.chime();
  if(!vila.cap.includes(0)) setTimeout(()=>abrirCarta(0),500);
};

/* ------------------------------------------------------------------
   MÚSICA E SONS (gerados no navegador, sem arquivos)
------------------------------------------------------------------ */
const Som={
  ctx:null,on:LS.get('vilaSom',true),master:null,fx:null,timer:null,step:0,next:0,noise:null,ambT:null,
  init(){
    if(this.ctx) return;
    const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return;
    try{ if(navigator.audioSession) navigator.audioSession.type='playback'; }catch(e){} // iPhone: toca mesmo com a chavinha no mudo
    const c=this.ctx=new AC();
    this.master=c.createGain(); this.master.gain.value=0;
    const lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=3400;
    this.master.connect(lp); lp.connect(c.destination);
    this.fx=c.createDelay(); this.fx.delayTime.value=.36;
    const fbk=c.createGain(); fbk.gain.value=.3; const wet=c.createGain(); wet.gain.value=.3;
    this.fx.connect(fbk); fbk.connect(this.fx); this.fx.connect(wet); wet.connect(this.master);
    const len=c.sampleRate*2, buf=c.createBuffer(1,len,c.sampleRate), d=buf.getChannelData(0);
    for(let i=0;i<len;i++) d[i]=Math.random()*2-1;
    this.noise=buf;
    // chiadinho de vinil
    const vb=c.createBuffer(1,len,c.sampleRate), vd=vb.getChannelData(0);
    for(let i=0;i<len;i++) vd[i]=Math.random()<.0007?(Math.random()*2-1)*.5:(Math.random()*2-1)*.008;
    const vs=c.createBufferSource(); vs.buffer=vb; vs.loop=true; const vg=c.createGain(); vg.gain.value=.5; vs.connect(vg); vg.connect(this.master); vs.start();
    // cama de chuva (ruído filtrado) — volume controlado pelo clima
    const rs=c.createBufferSource(); rs.buffer=buf; rs.loop=true; const rf=c.createBiquadFilter(); rf.type='lowpass'; rf.frequency.value=1500; const rg=c.createGain(); rg.gain.value=0; rs.connect(rf); rf.connect(rg); rg.connect(this.master); rs.start(); this.chuvaG=rg;
  },
  start(){
    if(!this.on) return; this.init(); if(!this.ctx) return;
    this.acordar();
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.setTargetAtTime(.55,this.ctx.currentTime,1.2);
    if(!this.timer){ this.atual=this.escolher(); this.step=0; this.next=this.ctx.currentTime+.15; this.timer=setInterval(()=>this.sched(),110); }
    if(!this.ambT) this.amb();
  },
  /* iPhone: o som só liga dentro de um toque e "dorme" depois de ligação, bloqueio ou troca de app */
  mudo:null,
  acordar(){
    const c=this.ctx; if(!c||!this.on) return;
    if(c.state!=='running'){ try{ const p=c.resume(); if(p&&p.catch) p.catch(()=>{}); const s=c.createBufferSource(); s.buffer=c.createBuffer(1,1,22050); s.connect(c.destination); s.start(0); }catch(e){} }
    if(!navigator.audioSession&&/iP(hone|ad|od)|Mac/.test(navigator.userAgent)&&'ontouchend' in document){ // iPhones antigos: um áudio mudo em loop libera o canal
      if(!this.mudo){ const n=2205, b=new Uint8Array(44+n), d=new DataView(b.buffer), w=(o,t)=>{ for(let i=0;i<t.length;i++) b[o+i]=t.charCodeAt(i); }; w(0,'RIFF'); d.setUint32(4,36+n,true); w(8,'WAVEfmt '); d.setUint32(16,16,true); d.setUint16(20,1,true); d.setUint16(22,1,true); d.setUint32(24,22050,true); d.setUint32(28,22050,true); d.setUint16(32,1,true); d.setUint16(34,8,true); w(36,'data'); d.setUint32(40,n,true); b.fill(128,44);
        const a=document.createElement('audio'); a.loop=true; a.setAttribute('playsinline',''); a.setAttribute('x-webkit-airplay','deny'); a.src=URL.createObjectURL(new Blob([b],{type:'audio/wav'})); this.mudo=a; }
      if(this.mudo.paused){ const p=this.mudo.play(); if(p&&p.catch) p.catch(()=>{}); }
    }
  },
  stop(){ if(this.mudo) this.mudo.pause(); if(!this.ctx) return; this.master.gain.setTargetAtTime(0,this.ctx.currentTime,.35); clearInterval(this.timer); this.timer=null; clearTimeout(this.ambT); this.ambT=null; },
  toggle(){ this.on=!this.on; LS.set('vilaSom',this.on); if(this.on) this.start(); else this.stop(); const b=$('vl-som'); if(b) b.classList.toggle('off',!this.on); },
  hz:m=>440*Math.pow(2,(m-69)/12),
  /* trilhas: cada uma com tempo, acordes, escala e instrumentação próprios */
  TR:{
    dia:  {bpm:72, passos:16, CH:[[53,57,60,64],[50,53,57,60],[46,50,53,57],[48,52,55,58]], ESC:[65,67,69,72,74,77,79,81], kick:[0,10], hat:[2,6,10,14], baixo:[0,8], mel:.32, voz:'sino'},
    noite:{bpm:56, passos:16, CH:[[57,60,64,67],[53,57,60,64],[48,52,55,59],[55,59,62,65]], ESC:[69,72,74,76,79,81,84], kick:[], hat:[], baixo:[0], mel:.22, voz:'caixinha'},
    chuva:{bpm:64, passos:16, CH:[[50,53,57,60,64],[55,59,62,65],[48,52,55,59,62],[57,60,64,67]], ESC:[62,64,65,67,69,72,74,76], kick:[0,7,10], hat:[4,12], escova:1, baixo:[0,6,8], mel:.26, voz:'rhodes'},
    festa:{bpm:100,passos:16, CH:[[48,52,55,60],[55,59,62,67],[57,60,64,69],[53,57,60,65]], ESC:[72,74,76,79,81,84], kick:[0,4,8,12], hat:[2,6,10,14], palma:[4,12], baixo:[0,3,8,11], mel:.5, voz:'pluck'},
    cena: {bpm:78, passos:12, CH:[[53,57,60,64],[52,55,59,64],[50,53,57,62],[55,59,62,65]], ESC:[65,67,69,72,74,76,77,79], kick:[], hat:[], baixo:[0], harpa:1, mel:.3, voz:'sino'},
    triste:{bpm:50, passos:16, CH:[[57,60,64,67],[53,57,60,64],[48,52,55,59],[52,55,59,62]], ESC:[64,67,69,71,72,76], kick:[], hat:[], baixo:[0], mel:.18, voz:'rhodes'},
    romance:{bpm:80, passos:12, CH:[[53,57,60,64],[50,53,57,62],[46,50,53,57],[48,52,55,60]], ESC:[65,67,69,72,74,77,79,81], kick:[], hat:[], baixo:[0,6], harpa:1, mel:.34, voz:'sino'},
    tensa:{bpm:58, passos:16, CH:[[45,52,57],[44,51,56],[45,52,57],[41,48,53]], ESC:[69,71,72,76], kick:[0], hat:[], baixo:[0,8], mel:.1, voz:'caixinha'},
    alegre:{bpm:96, passos:16, CH:[[48,52,55,60],[53,57,60,65],[55,59,62,67],[48,52,55,60]], ESC:[72,74,76,79,81,84], kick:[0,8], hat:[4,12], baixo:[0,8,11], mel:.42, voz:'pluck'},
    natal:{bpm:92, passos:12, CH:[[53,57,60,65],[58,62,65,70],[55,58,62,67],[48,52,55,60]], ESC:[72,74,77,79,81,84,86], kick:[], hat:[0,2,4,6,8,10], baixo:[0,6], harpa:1, mel:.44, voz:'caixinha'},
    valsa:{bpm:96, passos:12, CH:[[53,57,60,65],[48,52,55,60],[50,53,57,62],[46,50,53,58]], ESC:[69,72,74,77,79,81], kick:[], hat:[], baixo:[0,6], harpa:1, mel:.4, voz:'caixinha'}
  },
  forcada:null, atual:'dia',
  escolher(){ if(this.forcada) return this.forcada; if(FESTA&&FESTA.tipo!=='natal') return 'festa'; if(NATAL) return 'natal'; if(CLIMA.tipo==='chuva') return 'chuva'; if(NOITE>.5) return 'noite'; return 'dia'; },
  forcar(t){ this.forcada=t||null; },
  sched(){
    const c=this.ctx;
    while(this.next<c.currentTime+.6){
      const T=this.TR[this.atual]||this.TR.dia, e=60/T.bpm/2;
      this.tocarPasso(this.step,this.next,e,T); this.next+=e; this.step++;
      if(this.step%T.passos===0){ const n=this.escolher(); if(n!==this.atual){ this.atual=n; this.step=0; } }
    }
  },
  tocarPasso(s,t,e,T){
    const P=T.passos, pos=s%P, ci=Math.floor(s/P)%T.CH.length, ch=T.CH[ci];
    if(pos===0) ch.forEach((m,i)=>this.pad(m,t+i*.03,e*P,T===this.TR.festa?.022:.035));
    if(T.baixo.includes(pos)) this.nota(ch[0]-12,t,e*(T===this.TR.festa?1.6:6),'sine',T===this.TR.noite?.1:.15,false,.02);
    if(T.hat.includes(pos)) T.escova?this.escova(t):this.hat(t);
    if(T.kick.includes(pos)) this.kick(t);
    if(T.palma&&T.palma.includes(pos)) this.palma(t);
    if(T.harpa){ const m=ch[pos%ch.length]+(pos>=ch.length?12:0); this.nota(m+12,t,1.2,'triangle',.035,true,.004); }
    if(pos%2===0 && Math.random()<T.mel){
      const tons=T.ESC.filter(m=>ch.some(x=>(m-x)%12===0)||Math.random()<.4);
      const m=tons[Math.floor(Math.random()*tons.length)], tt=t+(Math.random()<.3?e*.5:0);
      this.voz(T.voz,m,tt);
    }
  },
  voz(v,m,t){
    if(v==='caixinha'){ this.nota(m+12,t,.7,'triangle',.05,true,.002); this.nota(m+24,t,.25,'sine',.012,true,.002); }
    else if(v==='rhodes'){ this.nota(m,t,1.8,'sine',.06,true,.01); this.nota(m+12,t,.9,'sine',.018,false,.01); this.nota(m+19,t,.4,'triangle',.006,false,.01); }
    else if(v==='pluck'){ this.nota(m,t,.32,'triangle',.06,true,.003); this.nota(m+12,t,.18,'square',.008,false,.003); }
    else { this.nota(m,t,1.5,'sine',.07,true,.005); this.nota(m+12,t,0.6,'triangle',.015,true,.005); }
  },
  escova(t){ const c=this.ctx,s=c.createBufferSource(); s.buffer=this.noise; const f=c.createBiquadFilter(); f.type='bandpass'; f.frequency.value=3500; f.Q.value=.6; const v=c.createGain(); v.gain.setValueAtTime(0,t); v.gain.linearRampToValueAtTime(.03,t+.04); v.gain.exponentialRampToValueAtTime(.0001,t+.25); s.connect(f); f.connect(v); v.connect(this.master); s.start(t,Math.random()); s.stop(t+.3); },
  palma(t){ const c=this.ctx; for(let i=0;i<3;i++){ const s=c.createBufferSource(); s.buffer=this.noise; const f=c.createBiquadFilter(); f.type='bandpass'; f.frequency.value=1400; const v=c.createGain(), ti=t+i*.012; v.gain.setValueAtTime(.05,ti); v.gain.exponentialRampToValueAtTime(.0001,ti+.08); s.connect(f); f.connect(v); v.connect(this.master); s.start(ti,Math.random()); s.stop(ti+.1); } },
  nota(m,t,dur,tipo,g,fx,atk){
    const c=this.ctx,o=c.createOscillator(),v=c.createGain(); o.type=tipo; o.frequency.value=this.hz(m);
    v.gain.setValueAtTime(0,t); v.gain.linearRampToValueAtTime(g,t+(atk||.01)); v.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(v); v.connect(this.master); if(fx) v.connect(this.fx); o.start(t); o.stop(t+dur+.05);
  },
  pad(m,t,dur,g){
    g=g||.035; const c=this.ctx, f=c.createBiquadFilter(); f.type='lowpass'; f.frequency.value=900; f.Q.value=.3;
    const at=Math.min(1.4,dur*.3);
    const v=c.createGain(); v.gain.setValueAtTime(0,t); v.gain.linearRampToValueAtTime(g,t+at); v.gain.setValueAtTime(g,t+Math.max(at,dur-1.2)); v.gain.linearRampToValueAtTime(0,t+dur+.4);
    [-6,6].forEach(dt=>{ const o=c.createOscillator(); o.type='triangle'; o.frequency.value=this.hz(m); o.detune.value=dt; o.connect(f); o.start(t); o.stop(t+dur+.5); });
    f.connect(v); v.connect(this.master); v.connect(this.fx);
  },
  hat(t){ const c=this.ctx,s=c.createBufferSource(); s.buffer=this.noise; const f=c.createBiquadFilter(); f.type='highpass'; f.frequency.value=7000; const v=c.createGain(); v.gain.setValueAtTime(.025,t); v.gain.exponentialRampToValueAtTime(.0001,t+.05); s.connect(f); f.connect(v); v.connect(this.master); s.start(t,Math.random()); s.stop(t+.06); },
  kick(t){ const c=this.ctx,o=c.createOscillator(),v=c.createGain(); o.frequency.setValueAtTime(110,t); o.frequency.exponentialRampToValueAtTime(45,t+.18); v.gain.setValueAtTime(.12,t); v.gain.exponentialRampToValueAtTime(.0001,t+.3); o.connect(v); v.connect(this.master); o.start(t); o.stop(t+.32); },
  amb(){
    if(!this.ctx||!this.on){ this.ambT=null; return; }
    const c=this.ctx, t=c.currentTime+.05;
    if(this.chuvaG) this.chuvaG.gain.setTargetAtTime(CLIMA.tipo==='chuva'?.09:0,c.currentTime,1.5);
    if(CLIMA.tipo==='chuva'){ /* só a chuva */ }
    else if(noite()>.5){ // grilos
      for(let i=0;i<3;i++){ const o=c.createOscillator(),v=c.createGain(); o.frequency.value=4300+Math.random()*200; v.gain.setValueAtTime(0,t+i*.09); v.gain.linearRampToValueAtTime(.012,t+i*.09+.01); v.gain.linearRampToValueAtTime(0,t+i*.09+.05); o.connect(v); v.connect(this.master); o.start(t+i*.09); o.stop(t+i*.09+.07); }
    } else { // passarinho
      const n=2+Math.floor(Math.random()*3), base=2300+Math.random()*900;
      for(let i=0;i<n;i++){ const o=c.createOscillator(),v=c.createGain(), ti=t+i*.13; o.type='sine'; o.frequency.setValueAtTime(base,ti); o.frequency.exponentialRampToValueAtTime(base*1.5,ti+.07); v.gain.setValueAtTime(0,ti); v.gain.linearRampToValueAtTime(.018,ti+.015); v.gain.exponentialRampToValueAtTime(.0001,ti+.1); o.connect(v); v.connect(this.master); v.connect(this.fx); o.start(ti); o.stop(ti+.12); }
    }
    if(estAberta('fogueira')){ for(let i=0;i<4;i++){ const ti=t+Math.random()*1.5, s=c.createBufferSource(); s.buffer=this.noise; const f=c.createBiquadFilter(); f.type='bandpass'; f.frequency.value=1800+Math.random()*2000; const v=c.createGain(); v.gain.setValueAtTime(.05,ti); v.gain.exponentialRampToValueAtTime(.0001,ti+.03); s.connect(f); f.connect(v); v.connect(this.master); s.start(ti,Math.random()); s.stop(ti+.04); } }
    this.ambT=setTimeout(()=>this.amb(),(noite()>.5?1200:3500)+Math.random()*5000);
  },
  blip(k){ if(!this.ctx||!this.on) return; const t=this.ctx.currentTime; this.nota(84*(k?1:1)+(k?5:0),t,.15,'sine',.06,false,.005); this.nota(91+(k?5:0),t+.05,.18,'sine',.05,false,.005); },
  chime(){ if(!this.ctx||!this.on) return; const t=this.ctx.currentTime; [77,81,84,89].forEach((m,i)=>this.nota(m,t+i*.07,.9,'sine',.06,true,.005)); },
  fanfarra(){ if(!this.ctx||!this.on) return; const t=this.ctx.currentTime; [65,69,72,77,81,84].forEach((m,i)=>this.nota(m,t+i*.09,1.4,'triangle',.05,true,.005)); }
};
['touchend','pointerup','click','keydown'].forEach(ev=>document.addEventListener(ev,()=>{ if(csAberto&&Som.on){ if(!Som.ctx||!Som.timer) { if(!(window.VilaMini&&VilaMini.ativo())) Som.start(); } else if(Som.ctx.state!=='running') Som.acordar(); } },{capture:true,passive:true}));
window.vlSom=()=>{ Som.init(); Som.toggle(); };
/* ganchos pra testes automáticos (não mudam o jogo) */
window.__vilaDebug={get vila(){ return vila; },get ents(){ return ents; },sheetCastelo:()=>sheetCastelo(),estSheet:id=>abrirEstacaoSheet(id),get cats(){ return cats; },get obras(){ return obras; },proximoPasso:()=>proximoPasso(),spawnPedido:()=>spawnPedido(),
  sheetNatal:()=>sheetNatal(),noiteTeste:v=>{ window.__noite=v; },HIST,ESTACOES,festa:f=>{ festaForcada=f||null; atualizarClima(); },get correio(){ return correio; },get parceiro(){ return parceiro; },get visitando(){ return visitando; },get evs(){ return evs; },get evItens(){ return evItens; },iniciarEv:id=>iniciarEv(id),ORG,montarMundo:()=>montarMundo(),parceiroTeste:d=>{ parceiroDados=d; parceiro={abertas:6,cap:d.cap||[],lastTs:Date.now(),nivel:0}; montarMundo(); },abrirFicha:k=>vlFicha(k),get view(){ return view; },focar:(x,y,s)=>focar(x,y,s)};
/* arte e som pra quem desenha as cenas (vila-cenas.js) */
window.VilaArte={porNome:Object.fromEntries(ESTACOES.map(e=>[e.gato.nome,e.id])),porCor:Object.fromEntries(ESTACOES.map(e=>[e.gato.cor+e.gato.det,e.id])),rabo,desenharEmo,corDe,gatoSVG,rainhaSVG,arvoreSVG,casteloSVG,decorSVG,postalSVG,CONSTRUCAO,INK,POSTAIS,
  som:{pausar:()=>{ clearInterval(Som.timer); Som.timer=null; },retomar:()=>Som.start(),ctx:()=>Som.ctx,ligado2:()=>Som.on&&!!Som.ctx,nota:(m,t,d,tp,g,fx)=>{ if(Som.ctx&&Som.on) Som.nota(m,t,d,tp,g,fx,.006); },kick:t=>{ if(Som.ctx&&Som.on) Som.kick(t); },hat:t=>{ if(Som.ctx&&Som.on) Som.hat(t); },palma:t=>{ if(Som.ctx&&Som.on) Som.palma(t); },
    init:()=>Som.init(),forcar:t=>{ Som.forcar(t); if(Som.ctx&&Som.on){ Som.atual=Som.escolher(); Som.step=0; } },chime:()=>Som.chime(),fanfarra:()=>Som.fanfarra(),blip:k=>Som.blip(k),ligado:()=>Som.on}};


})();
