// Testes do app Cotação. Rodam no GitHub antes de gerar o app.
// Se algum falhar, o app NÃO é gerado e a versão anterior continua no link.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const codigo = fs.readFileSync(path.join(__dirname, '..', 'app/src/main/assets/cotador.js'), 'utf8');

let falhas = 0;
function ok(cond, nome) { if (cond) console.log('  ok   ' + nome); else { console.log('  FALHOU ' + nome); falhas++; } }

const CATALOGO = { em: new Date().toISOString(), itens: [
  { cod: '5145', img: 'https://nobredo.agilecdn.com.br/5145_thumb_1.jpg', desc: 'FILE FGO IND. S/SASSAMI LEVO CX/20KG', opts: ['CX/20 - R$ 299,80 - Unidade: R$ 14,99'], tiers: ['2cx 14,89', '4cx 14,79'], promo: true, esg: false },
  { cod: '3879', desc: 'CREME DE LEITE 17%CARTONADO ITAMBE 1,01KG', opts: ['UN/1 - R$ 17,89', 'CX/12 - R$ 214,68 - Unidade: R$ 17,89'], tiers: [], promo: false, esg: false },
  { cod: '3668', desc: 'CREME CULINARIO LECO 1LT', opts: ['LT/1 - R$ 16,29'], tiers: [], promo: false, esg: false },
  { cod: '272401', desc: 'MARGARINA PRIMOR 75% BD15KG', opts: ['BD/15 - R$ 149,85 - Unidade: R$ 9,99'], tiers: [], promo: true, esg: false },
  { cod: '273975', desc: 'CARNE MOIDA BOV ALFAMA CX9X1KG', opts: ['CX/9 - R$ 278,91 - Unidade: R$ 30,99'], tiers: [], promo: false, esg: false },
  { cod: '41', desc: 'FILE DE PANGA CONG CX10KG', opts: ['CX/10 - R$ 150,00 - Unidade: R$ 15,00'], tiers: [], promo: false, esg: false },
  { cod: '42', desc: 'FILE DE TILAPIA CONG CX5KG', opts: ['CX/5 - R$ 200,00 - Unidade: R$ 40,00'], tiers: [], promo: false, esg: false },
  { cod: '3156', desc: 'BACALHAU SALGADO SAITHE 13/15 SCAN MAR CX25KG', opts: ['CX/25 - R$ 1.922,50 - Unidade: R$ 76,90'], tiers: [], promo: false, esg: false },
  { cod: '3869', desc: 'LOMBO SAITHE R.ALVES GRANEL CX6 KG', opts: ['CX/6 - R$ 558,00 - Unidade: R$ 93,00'], tiers: [], promo: false, esg: false },
  { cod: '271401', desc: 'QUEIJO COALHO MEDIO SERTANORTE 2KG', opts: ['PC/2 - R$ 94,58 - Unidade: R$ 47,29'], tiers: [], promo: false, esg: false },
  { cod: '272154', desc: 'BATATA CORTE FINO MCCAIN CX5X2,5KG', opts: ['CX/12,5 - R$ 181,13 - Unidade: R$ 14,49'], tiers: [], promo: false, esg: false },
  { cod: '3578', desc: 'MUZZARELA LORENZO PC/*4KG', opts: ['PC/4 - R$ 125,96 - Unidade: R$ 31,49'], tiers: [], promo: false, esg: false },
  { cod: '274141', desc: 'MUZZARELA MUTUMILK PC3,5KG', opts: ['PC/3,5 - R$ 101,46 - Unidade: R$ 28,99'], tiers: [], promo: true, esg: false },
  { cod: '4330', desc: 'QUEIJO PARMESÃO FORMA PRESIDENT PC7KG', opts: ['PC/7 - R$ 538,93 - Unidade: R$ 76,99'], tiers: [], promo: false, esg: false },
  { cod: '5151', desc: 'CHEDDAR CATUPIRY BIS 1,01KG', opts: ['UN/1 - R$ 42,99'], tiers: [], promo: true, esg: false },
  { cod: '5150', desc: 'REQUEIJAO CREM TRAD CATUPIRY BIS 1,5KG', opts: ['UN/1 - R$ 54,79'], tiers: [], promo: true, esg: false },
  { cod: '272000', desc: 'CREAM CHEESE CATUPIRY CX12X150G', opts: ['CX/12 - R$ 81,48 - Unidade: R$ 6,79'], tiers: [], promo: true, esg: false },
  { cod: '272012', desc: 'REQUEIJAO TRAD CATUPIRY CX24X200GR', opts: ['CX/24 - R$ 174,96 - Unidade: R$ 7,29'], tiers: [], promo: true, esg: false },
  { cod: '273593', desc: 'ARROZ PARBOILIZADO PRIMO FD6X5G', opts: ['PT/1 - R$ 24,92'], tiers: [], promo: false, esg: false },
  { cod: '271870', desc: 'MILHO VERDE QUERO LT1,700KG', opts: ['UN/1 - R$ 22,89'], tiers: [], promo: false, esg: false },
  { cod: '5275', desc: 'MASSA LASANHA MASSA LEVE CX18X500G', opts: ['CX/1 - R$ 176,75'], tiers: [], promo: false, esg: false },
  { cod: '271354', desc: 'LASANHA FRANGO REZENDE 10X600GR', opts: ['CX/6 - R$ 106,71 - Unidade: R$ 17,78'], tiers: [], promo: false, esg: false },
  { cod: '26255', desc: 'CALABRESA REZENDE CX\\6X2,5KG', opts: ['PC/2,5 - R$ 39,98 - Unidade: R$ 15,99 ~ CX/15 - R$ 239,85 - Unidade: R$ 15,99'], tiers: [], promo: true, esg: false },
  { cod: '272509', desc: 'ALCATRA C/MAMINHA RESF RAMAX', opts: ['PC/5 - R$ 227,45 - Unidade: R$ 45,49'], tiers: [], promo: false, esg: false },
  { cod: '90001', desc: 'MIOLO ALCATRA RESFRIADO MASTERBOI CX 25KG', opts: ['CX/22 - R$ 1.099,78 - Unidade: R$ 49,99'], tiers: [], promo: false, esg: false },
  { cod: '90002', desc: 'CONTRA FILE GRILL CONG MINERVA CX13KG', opts: ['PC/5 - R$ 280,00 - Unidade: R$ 56,00'], tiers: [], promo: false, esg: false },
  { cod: '90003', desc: 'CONTRA FILE RESF DO MESTRE MINERVA PUL', opts: ['PC/5 - R$ 281,82 - Unidade: R$ 56,36'], tiers: [], promo: false, esg: false },
  { cod: '90004', desc: 'CONTRA FILE RESF FRIBEV CX25KG', opts: ['CX/22 - R$ 1.077,78 - Unidade: R$ 48,99'], tiers: [], promo: false, esg: false },
  { cod: '90005', desc: 'DRUMET FRANGO PCT DIPLOMATA LEVO CX 18KG', opts: ['CX/18 - R$ 300,00 - Unidade: R$ 16,67'], tiers: [], promo: false, esg: false },
  { cod: '272978', desc: 'MEIO DA ASA FRANGO TEMPERADO LAR CX26X700GR', opts: ['CX/18,2 - R$ 691,42 - Unidade: R$ 37,99'], tiers: [], promo: false, esg: false },
  { cod: '273605', desc: 'MEIO DA ASA FGO LAR CX18KG', opts: ['CX/18 - R$ 467,82 - Unidade: R$ 25,99'], tiers: [], promo: false, esg: false },
  { cod: '273868', desc: 'ANCHO BOV CONG ULTRA BLACK 888 CX21KG', opts: ['CX/21 - R$ 1.469,79 - Unidade: R$ 69,99'], tiers: [], promo: false, esg: false, mx: [40] },
  { cod: '271203', desc: 'FILE DE COSTELA CONG ESTANCIA 92 CX 15KG', opts: ['CX/15 - R$ 899,85 - Unidade: R$ 59,99'], tiers: [], promo: false, esg: false, mx: [30] },
  { cod: '23965', desc: 'FRALDINHA BOV. GRILL MINERVA CF15KG', opts: ['CX/15 - R$ 698,10 - Unidade: R$ 46,54'], tiers: [], promo: false, esg: false, mx: [50] },
  { cod: '4929', desc: 'FRALDA BOV. RESF FRIBEV CX25KG', opts: ['CX/25 - R$ 1.124,75 - Unidade: R$ 44,99'], tiers: [], promo: false, esg: false, mx: [20] },
  { cod: '273878', desc: 'FRALDÃO RED CONG ULTRA BLACK 888 CX16KG', opts: ['CX/16 - R$ 799,84 - Unidade: R$ 49,99'], tiers: [], promo: false, esg: false, mx: [12] },
  { cod: '90020', desc: 'PICANHA BOV CONG BARATA CX20KG', opts: ['CX/20 - R$ 1.000,00 - Unidade: R$ 50,00'], tiers: [], promo: false, esg: false, mx: [2] },
  { cod: '90024', desc: 'PICANHA BOV CONG ZERADA CX20KG', opts: ['CX/20 - R$ 900,00 - Unidade: R$ 45,00'], tiers: [], promo: false, esg: false, mx: [0] },
  { cod: '90025', desc: 'PICANHA BOV CONG ESGOTADA CX20KG', opts: ['CX/20 - R$ 800,00 - Unidade: R$ 40,00'], tiers: [], promo: false, esg: true },
  { cod: '91001', desc: 'COXA SOBRE COXA COM DORSO ENVELOPADA FRANGO LAR', opts: ['CX/18 - R$ 200,00 - Unidade: R$ 11,11'], tiers: [], promo: false, esg: false },
  { cod: '91002', desc: 'SOBRECOXA FRANGO ENVELOPADO LAR CX/20KG', opts: ['CX/20 - R$ 240,00 - Unidade: R$ 12,00'], tiers: [], promo: false, esg: false },
  { cod: '91003', desc: 'COSTELA SUINA TIRA LAR CX15KG', opts: ['CX/15 - R$ 300,00 - Unidade: R$ 20,00'], tiers: [], promo: false, esg: false },
  { cod: '91004', desc: 'MARGARINA DELICATA 50% CX12X500G', opts: ['CX/12 - R$ 60,00 - Unidade: R$ 5,00'], tiers: [], promo: false, esg: false },
  { cod: '90021', desc: 'PICANHA BOV CONG CARA CX20KG', opts: ['CX/20 - R$ 1.200,00 - Unidade: R$ 60,00'], tiers: [], promo: false, esg: false, mx: [10] },
  { cod: '90022', desc: 'ERVILHA FRESCA POUCO 12X300G', opts: ['CX/12 - R$ 120,00 - Unidade: R$ 10,00'], tiers: [], promo: false, esg: false, mx: [1] },
  { cod: '90023', desc: 'ERVILHA FRESCA MUITO 12X300G', opts: ['CX/12 - R$ 144,00 - Unidade: R$ 12,00'], tiers: [], promo: false, esg: false, mx: [5] },
  { cod: '90006', desc: 'CUPIM BOV (A) CONG. FRIBEV CX20KG', opts: ['CX/20 - R$ 700,00 - Unidade: R$ 35,00'], tiers: [], promo: false, esg: false },
  { cod: '90007', desc: 'Q. COALHO ESPETO QUATA CX 20X300GR', opts: ['CX/20 - R$ 120,00 - Unidade: R$ 6,00'], tiers: [], promo: false, esg: false },
  { cod: '90008', desc: 'Q. COALHO ESP.C/OREG QUATA 20X300GR', opts: ['CX/20 - R$ 118,00 - Unidade: R$ 5,90'], tiers: [], promo: false, esg: false },
  { cod: '90009', desc: 'BATATA BEM BRASIL FAST FOOD7MM ESPC. 6X2', opts: ['CX/12 - R$ 158,16 - Unidade: R$ 13,18'], tiers: [], promo: false, esg: false },
  { cod: '90010', desc: 'BATATA BEM BRASIL FAST FOOD CRISPY 6X2KG', opts: ['CX/12 - R$ 150,00 - Unidade: R$ 12,50'], tiers: [], promo: false, esg: false },
  { cod: '90011', desc: 'F. PANGA S/GORD HOANG LONG INT 10KG', opts: ['CX/10 - R$ 269,90 - Unidade: R$ 26,99'], tiers: [], promo: false, esg: false }
]};

function abrirApp(extra) {
  const dom = new JSDOM('<!DOCTYPE html><html><body><a href="/sair">Sair</a></body></html>', { url: 'https://www.distribuidordealimentos.com/', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem('cotador_catalogo_v1', JSON.stringify(CATALOGO));
  const estado = { compartilhado: '', enviado: '' };
  w.App = Object.assign({
    paste: () => '', copy: () => {}, share: (t) => { estado.enviado = t; }, shared: () => { const t = estado.compartilhado; estado.compartilhado = ''; return t; },
    ocrResult: () => '[]', awake: () => {}, versionCode: () => 999, prompt: () => {}, pickImage: () => {}, openUrl: () => {}
  }, extra || {});
  w.fetch = () => Promise.reject(new Error('sem rede no teste'));
  w.eval(codigo);
  const host = [...w.document.body.children].find(e => e.shadowRoot);
  return { w, root: host && host.shadowRoot, estado };
}

const MSG = `📋 LISTA DE ITENS PARA COTAÇÃO

Olá! Segue a lista de produtos para cotação.

🥫 MERCEARIA E CONSERVAS
• Creme de leite
• Margarina Primor 15 kg
• Palmito

🧀 FRIOS, CARNES E CONGELADOS
• Filé de frango
• Carne moída
• Peixe panga
• Peixe tilapia

Agradeço desde já!`;

console.log('1. Abre o app');
let { w, root, estado } = abrirApp();
ok(!!root, 'tela da cotação aparece');

console.log('2. Cotação a partir da mensagem do cliente');
estado.compartilhado = MSG; w.__cotadorShared();
let out = root.getElementById('out').value;
ok(/Creme de Leite.*17,89/i.test(out), 'creme de leite com 17,89');
ok(/Margarina Primor.*\*9,99\*/i.test(out), 'margarina Primor com 9,99');
ok(/Levo.*\*14,99\*/i.test(out), 'filé de frango Levo com 14,99');
ok(/2cx 14,89/.test(out), 'faixa por quantidade do filé');
ok(/Levo.*\*14,99\* kg/.test(out) && !/cx 20kg/.test(out) && !/c\/12/.test(out), 'por padrão a cotação sai só com o preço do kg/unidade (sem a caixa)');
root.getElementById('cxt').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
out = root.getElementById('out').value;
ok(/\*14,99\* kg · cx 20kg \*299,80\*/.test(out), 'com o botão, mostra o preço do kg e da caixa com o mesmo destaque');
root.getElementById('cxt').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
ok(!/cx 20kg/.test(root.getElementById('out').value), 'tocar de novo tira o preço da caixa');
ok(/• Palmito\n/.test(out), 'item que não existe fica sem preço');
ok(/Panga.*\*15,00\*/i.test(out), 'peixe panga acha o filé de panga');
ok(/Tilapia.*\*40,00\*/i.test(out), 'peixe tilápia acha o filé de tilápia');
ok(/^📋 LISTA DE ITENS/.test(out) && /Agradeço desde já!$/.test(out), 'mantém cabeçalho e fechamento');

console.log('3. Edição manual não é apagada');
const ta = root.getElementById('out'); ta.dataset.nid = 'teste1';
w.__nativeSet('teste1', 'TEXTO EDITADO');
const botao = root.querySelector('.op');
if (botao) botao.dispatchEvent(new w.MouseEvent('click', { bubbles: true, composed: true }));
ok(root.getElementById('out').value === 'TEXTO EDITADO', 'texto editado continua depois de tocar numa opção');
ok(root.getElementById('ednote').style.display === '', 'aviso de texto editado aparece');

console.log('4. Leitura de print de promoção');
const linhas = [
  { t: 'PROMOÇÃO DA SEMANA', x: 200, y: 10, h: 12 }, { t: '14/12 ate entrega 21/12', x: 200, y: 30, h: 12 },
  { t: '5145', x: 0, y: 60, h: 12 }, { t: 'FILE DE FRANGO SEM SASSAMI IND KG', x: 100, y: 60, h: 12 }, { t: 'LEVO', x: 400, y: 60, h: 12 }, { t: 'R$ 14,49', x: 500, y: 60, h: 12 }, { t: '3CX 14,39 5CX 14,19 10CX 13,99', x: 600, y: 60, h: 12 },
  { t: '1554/272509', x: 0, y: 80, h: 12 }, { t: 'ALCATRA COM MAMINHA RESF KG', x: 100, y: 80, h: 12 }, { t: 'RAMAX/PULL', x: 400, y: 80, h: 12 }, { t: 'R$ 45,49', x: 500, y: 80, h: 12 }, { t: '2CX 45,29 4CX 44,98', x: 600, y: 80, h: 12 }
];
w.__cotadorOCR(JSON.stringify(linhas));
const ocr = root.getElementById('ocr');
ok(/14,49/.test(ocr.innerHTML), 'lê o preço 14,49 do filé');
ok(/3cx 14,39/.test(ocr.innerHTML), 'lê as faixas 3cx/5cx/10cx');
const ate = root.getElementById('oate') && root.getElementById('oate').value;
ok(/^\d{4}-12-21$/.test(ate || ''), 'validade 21/12 (não confunde código 1554/272509 com data) — lido: ' + ate);
root.getElementById('osave').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
let promos = JSON.parse(w.localStorage.getItem('cotador_promos_v1') || '[]');
ok(promos.some(p => p.cod === '5145' && p.preco === '14,49'), 'promoção do filé salva');
w.__cotadorOCR(JSON.stringify(linhas));
root.getElementById('osave').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
promos = JSON.parse(w.localStorage.getItem('cotador_promos_v1') || '[]');
ok(promos.filter(p => p.cod === '5145').length === 1, 'ler o mesmo print duas vezes não duplica');

console.log('5. Promoção vale na cotação');
estado.compartilhado = MSG; w.__cotadorShared();
out = root.getElementById('out').value;
ok(/Levo.*\*14,49\*/i.test(out), 'filé sai com o preço da promoção 14,49');

console.log('6. Enviar promoções para o outro celular');
root.getElementById('penv').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
ok(/COTPROMO1:/.test(estado.enviado), 'gera a mensagem de promoções');
const outro = abrirApp();
outro.estado.compartilhado = estado.enviado; outro.w.__cotadorShared();
const promos2 = JSON.parse(outro.w.localStorage.getItem('cotador_promos_v1') || '[]');
ok(promos2.some(p => p.cod === '5145' && p.preco === '14,49'), 'o outro celular recebe as promoções');

console.log('7. Botão Site não reabre a tela ao navegar');
root.getElementById('ts').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
ok(w.sessionStorage.getItem('cot_site') === '1', 'lembra que está no modo site');


console.log('8. Mensagens copiadas do WhatsApp (com data e nome)');
const MSGWA = `[13/12, 15:42] Wanda Lucia: Tem bacalhau saith.
[13/12, 15:42] Wanda Lucia: Queijo coalho?
[13/12, 15:42] Wanda Lucia: Anel de cebola
[13/12, 15:42] Wanda Lucia: Batata cortada.
[13/12, 15:43] Wanda Lucia: Bom dia`;
const app8 = abrirApp();
app8.estado.compartilhado = MSGWA; app8.w.__cotadorShared();
const its8 = [...app8.root.querySelectorAll('.card .q')].map(e => e.textContent);
ok(its8.includes('Bacalhau saith') && its8.includes('Queijo coalho') && its8.includes('Batata cortada'), 'reconhece os itens sem a data e o nome: ' + its8.join(' / '));
const opc = (nome) => { const c = [...app8.root.querySelectorAll('.card')].find(c => c.querySelector('.q') && c.querySelector('.q').textContent === nome); return c ? [...c.querySelectorAll('.op')].map(b => b.textContent).join(' | ') : ''; };
ok(/Saithe/i.test(opc('Bacalhau saith')), 'bacalhau saith acha o saithe');
ok(/Coalho/i.test(opc('Queijo coalho')), 'queijo coalho acha o coalho');
ok(/Corte Fino/i.test(opc('Batata cortada')), 'batata cortada acha a batata corte fino');
ok(!its8.includes('Bom dia'), 'cumprimento não vira item');
const out8 = app8.root.getElementById('out').value;
ok(!/\[13\/12/.test(out8), 'cotação sai sem a data e o nome do WhatsApp');


console.log('9. Botão Zerar');
const z = abrirApp(); z.estado.compartilhado = MSG; z.w.__cotadorShared();
const bz = z.root.getElementById('zr');
bz.dispatchEvent(new z.w.MouseEvent('click', { bubbles: true }));
ok(z.root.getElementById('out').value !== '', 'primeiro toque só pede confirmação');
bz.dispatchEvent(new z.w.MouseEvent('click', { bubbles: true }));
ok(z.root.getElementById('out').value === '' && z.root.getElementById('msg').value === '' && z.root.querySelectorAll('.card .q').length === 0, 'segundo toque zera a cotação');


console.log('11. Fotos dos produtos');
let fotosEnviadas = null;
const fo = abrirApp({ sharePhotos: (j) => { fotosEnviadas = JSON.parse(j); } });
fo.estado.compartilhado = MSG; fo.w.__cotadorShared();
ok(!!fo.root.querySelector('img.th[src*="5145_thumb_1.jpg"]'), 'mostra a miniatura do produto na opção');
const bf = fo.root.getElementById('fotos');
ok(bf.style.display === '' && /\(1\)/.test(bf.textContent), 'botão Enviar fotos aparece com 1 foto marcada');
bf.dispatchEvent(new fo.w.MouseEvent('click', { bubbles: true }));
ok(fotosEnviadas && fotosEnviadas.length === 1 && /5145_1\.jpg$/.test(fotosEnviadas[0].u) && /5145_thumb_1\.jpg$/.test(fotosEnviadas[0].t), 'manda a foto grande do filé (e a pequena como reserva)');
const dc = new JSDOM('<div class="products-list__item"><img src="https://nobredo.agilecdn.com.br/imagemindisponivel.jpg"><div class="product-card"><div class="product-card__name">X</div>Código: 1</div></div><div class="products-list__item"><img loading="lazy" src="https://nobredo.agilecdn.com.br/2_thumb_1.jpg?v=3"><div class="product-card"><div class="product-card__name">Y</div>Código: 2</div></div>', { url: 'https://www.distribuidordealimentos.com/' });
const lidos = fo.w.__cotadorLerCards(dc.window.document);
ok(lidos[0].img === '' && lidos[1].img === 'https://nobredo.agilecdn.com.br/2_thumb_1.jpg?v=3', 'pega a foto do produto (fora do card) e ignora "imagem indisponível": ' + lidos.map(x => x.img).join(' | '));
ok(!fo.root.querySelector('img.th[src*="3879"]'), 'produto sem foto não mostra miniatura');

console.log('12. Cotação em imagem');
let cartao = null;
const ci = abrirApp({ shareCard: (j, tit) => { cartao = { itens: JSON.parse(j), tit: tit }; } });
ci.estado.compartilhado = MSG; ci.w.__cotadorShared();
const bci = ci.root.getElementById('cardimg');
ok(bci.style.display === '', 'botão Enviar cotação em imagem aparece');
bci.dispatchEvent(new ci.w.MouseEvent('click', { bubbles: true }));
ok(cartao && cartao.itens.some(x => /Levo/.test(x.n) && /^14,99/.test(x.p) && /5145_thumb_1/.test(x.t)), 'manda nome, preço e foto do filé para montar a imagem');
ok(cartao && cartao.itens.every(x => x.p && x.n), 'todos os itens marcados têm nome e preço');
ok(!!ci.root.querySelector('.op .tx') && /flex:none/.test(ci.root.querySelector('style').textContent), 'preço fica preso à direita (não vaza)');

console.log('13. Preço ajustado à mão vale no texto e na imagem');
let cartao2 = null;
const pm = abrirApp({ shareCard: (j) => { cartao2 = JSON.parse(j); } });
pm.estado.compartilhado = MSG; pm.w.__cotadorShared();
pm.root.getElementById('cxt').dispatchEvent(new pm.w.MouseEvent('click', { bubbles: true }));
const cardFile = [...pm.root.querySelectorAll('.card')].find(c => c.querySelector('.q') && /Filé de frango/.test(c.querySelector('.q').textContent));
const ci2 = cardFile.dataset.i;
pm.w.__nativeSet('pr:' + ci2 + ':0', '13,90');
ok(/Levo.*\*13,90\*/i.test(pm.root.getElementById('out').value), 'texto sai com o preço ajustado 13,90');
ok(/\*13,90\* kg · cx 20kg \*278,00\*/.test(pm.root.getElementById('out').value), 'preço da caixa acompanha o preço ajustado');
pm.root.getElementById('cardimg').dispatchEvent(new pm.w.MouseEvent('click', { bubbles: true }));
ok(cartao2 && cartao2.some(x => /Levo/.test(x.n) && /^13,90/.test(x.p) && /5145_1\.jpg/.test(x.g)), 'imagem sai com o preço ajustado e a foto grande');
ok(cartao2 && cartao2.some(x => /Levo/.test(x.n) && x.e && x.e.some(e => /278,00/.test(e))), 'imagem leva o preço da caixa junto');
pm.w.__nativeSet('pr:' + ci2 + ':0', '');
ok(/Levo.*\*14,99\*/i.test(pm.root.getElementById('out').value), 'apagar o preço ajustado volta ao normal');

console.log('14. Queijos e catupiry (lista real do irmão)');
const qj = abrirApp();
qj.estado.compartilhado = `• Muçarela\n• Muzzarela\n• Parmesão\n• Cheddar\n• Catupiry sem amido\n- Catupiry Com Amido\n• Creme cheese`; qj.w.__cotadorShared();
const oq = qj.root.getElementById('out').value;
ok(/• Muzzarela Mutumilk.*\*28,99\*/i.test(oq), 'muçarela já sai cotada (melhor opção marcada)');
ok((oq.match(/Muzzarela/gi) || []).length >= 2, 'muzzarela também');
ok(/Parmes.*\*76,99\*/i.test(oq), 'parmesão já sai cotado');
ok(/Cheddar Catupiry.*\*42,99\*/i.test(oq), 'cheddar já sai cotado');
ok((oq.match(/Requeijao Crem Trad Catupiry/gi) || []).length === 2, 'catupiry com e sem amido acham o requeijão Catupiry');
ok(/Cream Cheese Catupiry/i.test(oq), 'creme cheese acha o cream cheese');

console.log('15. Casos da lista real');
const lr = abrirApp();
lr.estado.compartilhado = `• Amido de milho\n• Arroz\n• Massa de lasanha\n• Calabresa lisa\n• Catupiry sem amido`; lr.w.__cotadorShared();
const olr = lr.root.getElementById('out').value;
ok(!/Milho Verde/i.test(olr), 'amido de milho não vira milho verde');
ok(!/4\.984/.test(olr) && /Arroz.*\*24,92\* pacote/i.test(olr), 'arroz sai com o preço do pacote');
ok(/Massa Lasanha Massa Leve/i.test(olr) && !/Lasanha Frango/i.test(olr), 'massa de lasanha marca a massa, não a lasanha pronta');
ok(/Calabresa Rezende.*\*15,99\*/i.test(olr), 'calabresa lisa já sai cotada');
ok(/Requeijao Crem Trad Catupiry Bis/i.test(olr), 'catupiry prefere a bisnaga');

console.log('16. Lista com marca, preços e caracteres invisíveis');
const mc = abrirApp();
mc.estado.compartilhado = 'Bom dia!\nFavor cotar com a marca\n- coração da alcatra\n- ⁠contra filé Grill pul 53,53\n- ⁠tulipa de frango\n- ⁠coxinha da asa\n- ⁠cupim Grill\n- ⁠filé de frango sem sassami levo pra 2cx 14,63\n- ⁠queijo coalho palito quata 19,55 pc\n- ⁠queijo coalho barra sertanorte 47,29 kg\n- ⁠batata fast food 7mm Bem Brasil 13,18 kg\n- ⁠Panga Premium 26,99 kg'; mc.w.__cotadorShared();
const qs = [...mc.root.querySelectorAll('#its .card')].map(c => ({ q: c.querySelector('.q').textContent, ops: [...c.querySelectorAll('.op')].map(o => (o.getAttribute('aria-pressed') === 'true' ? 'X ' : '') + o.querySelector('.tx').textContent) }));
const ach = re => qs.find(x => re.test(x.q)) || { ops: [] };
ok(!qs.some(x => /Favor/i.test(x.q)), '"Favor cotar com a marca" não vira item');
ok(qs.every(x => !/⁠/.test(x.q)), 'caractere invisível do WhatsApp some do nome');
ok(/^X .*Miolo Alcatra/i.test(ach(/alcatra/i).ops[0] || ''), 'coração da alcatra = miolo da alcatra');
ok(ach(/contra/i).ops.slice(0, 2).some(o => /Contra File Grill/i.test(o)), 'contra filé grill aparece no topo mesmo sem igual exato');
ok(/^X .*Meio da Asa Fgo Lar/i.test(ach(/tulipa/i).ops[0] || '') && ach(/tulipa/i).ops.some(o => /Temperado/i.test(o)) && !ach(/tulipa/i).ops.some(o => /Drumet/i.test(o)), 'tulipa = meio da asa (não drumete)');
ok(/^X .*Drumet/i.test(ach(/coxinha/i).ops[0] || ''), 'coxinha da asa = drumete');
ok(ach(/cupim/i).ops.length > 0 && !/^X /.test(ach(/cupim/i).ops[0]), 'cupim grill mostra cupins para escolher, sem marcar');
ok(/^X .*Sassami/i.test(ach(/sassami/i).ops[0] || ''), '"levo pra 2cx 14,63" não atrapalha');
ok(/^X .*Espeto Quata/i.test(ach(/palito/i).ops[0] || ''), 'coalho palito prefere o sem orégano');
ok(/^X .*Coalho Medio Sertanorte/i.test(ach(/barra/i).ops[0] || ''), 'coalho barra marca o Sertanorte');
ok(/^X .*Fast Food ?7mm/i.test(ach(/batata/i).ops[0] || ''), 'batata 7mm acha a 7mm');
ok(ach(/panga/i).ops.some(o => /Panga/i.test(o)), 'panga premium mostra os filés de panga');

console.log('17. Produtos parecidos e estoque baixo');
const sp = abrirApp();
sp.estado.compartilhado = '- ancho bov\n- fraldinha\n- picanha\n- ervilha fresca\n- frango assado'; sp.w.__cotadorShared();
const cs = [...sp.root.querySelectorAll('#its .card')].map(c => ({ q: c.querySelector('.q').textContent, ops: [...c.querySelectorAll('.op')].map(o => (o.getAttribute('aria-pressed') === 'true' ? 'X ' : '') + o.textContent) }));
const ac = re => cs.find(x => re.test(x.q)) || { ops: [] };
ok(ac(/ancho/i).ops.some(o => /Ancho Bov/i.test(o)) && ac(/ancho/i).ops.some(o => /File de Costela/i.test(o)), 'ancho mostra também o filé de costela');
ok(['Fraldinha Bov', 'Fralda Bov', 'Fraldão Red'].every(n => ac(/fraldinha/i).ops.some(o => o.toLowerCase().includes(n.toLowerCase()))), 'fraldinha mostra fralda e fraldão: ' + ac(/fraldinha/i).ops.map(o => o.slice(0, 30)).join(' | '));
ok(/^X .*Picanha Bov Cong Cara/i.test(ac(/picanha/i).ops[0] || ''), 'picanha com pouco estoque (40 kg) não é marcada; marca a que tem estoque');
ok(ac(/picanha/i).ops.some(o => /Cara.*estoque 200 kg \(10 cx\)/.test(o)), 'mostra o estoque do site em todos os produtos');
ok(ac(/picanha/i).ops.some(o => /Barata.*ESTOQUE BAIXO: 40 kg \(2 cx\)/i.test(o)), 'mostra o aviso de estoque baixo com a quantidade');
ok(/^X .*Muito/i.test(ac(/ervilha/i).ops[0] || '') && ac(/ervilha/i).ops.some(o => /Pouco.*ESTOQUE BAIXO: 12 un \(1 cx\)/i.test(o)), 'item por unidade: menos de 20 unidades é estoque baixo');
const sim = sp.root.getElementById('sim');
sim.value = 'frango assado = picanha'; sim.dispatchEvent(new sp.w.Event('change'));
sp.estado.compartilhado = '- frango assado'; sp.w.__cotadorShared();
ok([...sp.root.querySelectorAll('#its .op')].some(o => /Picanha/i.test(o.textContent)), 'lista "Produtos parecidos" que ele escreve no app vale na busca');
const de = new JSDOM('<div class="products-list__item"><div class="product-card"><div class="product-card__name">Z</div>Código: 77<select><option>CX/10 - R$ 10,00</option></select></div><input name="quantidade||77|999|77" max="3"></div>', { url: 'https://www.distribuidordealimentos.com/' });
ok(JSON.stringify(sp.w.__cotadorLerCards(de.window.document)[0].mx) === '[3]', 'lê o estoque (quantidade máxima) do site');

console.log('18. Preço da caixa por produto');
let cart3 = null;
const pc = abrirApp({ shareCard: (j) => { cart3 = JSON.parse(j); } });
pc.estado.compartilhado = MSG; pc.w.__cotadorShared();
const cxlinha = () => [...pc.root.querySelectorAll('.card')].find(c => c.querySelector('.q') && /Filé de frango/.test(c.querySelector('.q').textContent)).querySelector('.op .cxl');
ok(cxlinha() && cxlinha().classList.contains('off'), 'na tela, o preço da caixa aparece riscado (não vai)');
cxlinha().dispatchEvent(new pc.w.MouseEvent('click', { bubbles: true }));
let o18 = pc.root.getElementById('out').value;
ok(/Levo.*\*14,99\* kg · cx 20kg \*299,80\*/.test(o18), 'tocar no preço da caixa inclui só nesse produto');
ok(/Margarina Primor.*\*9,99\* kg(?! · balde)/.test(o18), 'os outros produtos continuam sem a caixa');
ok(!cxlinha().classList.contains('off'), 'na tela, deixa de ficar riscado');
pc.root.getElementById('cardimg').dispatchEvent(new pc.w.MouseEvent('click', { bubbles: true }));
ok(cart3 && cart3.some(x => /Levo/.test(x.n) && x.e.some(e => /299,80/.test(e))) && cart3.some(x => /Margarina/.test(x.n) && !x.e.some(e => /^balde/.test(e))), 'imagem segue a escolha de cada produto');
cxlinha().dispatchEvent(new pc.w.MouseEvent('click', { bubbles: true }));
ok(!/cx 20kg/.test(pc.root.getElementById('out').value), 'tocar de novo tira a caixa desse produto');

console.log('19. Atualização de preços rápida');
const chamadas = [];
const at = abrirApp({ semEspera: true });
at.w.fetch = (url) => { chamadas.push(url); const k = chamadas.length; const prox = chamadas.length === 1 ? '<a href="/x?page=2">2</a>' : '';
  const card = (c) => `<div class="products-list__item"><div class="product-card"><div class="product-card__name">PROD ${c}</div>Código: ${c}<select><option>CX/10 - R$ 10,00 - Unidade: R$ 1,00</option></select></div><input name="quantidade||${c}|1|${c}" max="9"></div>`;
  const html = '<html><body><a href="/sair">Sair</a>' + card('a' + k) + card('b' + k) + prox + '<!--' + 'x'.repeat(6000) + '--></body></html>';
  return Promise.resolve({ text: () => Promise.resolve(html) }); };
at.root.getElementById('up').dispatchEvent(new at.w.MouseEvent('click', { bubbles: true }));
const crawlPronto = new Promise(res => { const t0 = Date.now(); const ver = () => { if (!at.root.getElementById('up').disabled || Date.now() - t0 > 8000) return res(); setTimeout(ver, 50); }; setTimeout(ver, 50); }).then(() => {
  const ncats = JSON.parse(at.w.localStorage.getItem('cotador_catalogo_v1')).itens.length;
  ok(chamadas.length > 40 && chamadas.length < 60 && /page=2/.test(chamadas[1]) && !chamadas.some(u => /page=3/.test(u)), 'só abre a página seguinte quando o site tem link para ela (' + chamadas.length + ' páginas)');
  ok(ncats === chamadas.length * 2, 'guarda todos os produtos lidos (' + ncats + ')');
});

console.log('20. Lista com ponto no fim e produto sem estoque');
const pl = abrirApp();
pl.estado.compartilhado = 'Linguiça calabresa.\nFilé de frango.\nMargarina 15 kls.\nPalmito.\nCarne seca preço doas ( 3)\nObrigado pela atenção de sempre, aguardo o retorno com os preços.';
pl.w.__cotadorShared();
const qpl = [...pl.root.querySelectorAll('#its .card .q')].map(e => e.textContent);
ok(qpl.length === 5 && qpl[0] === 'Linguiça calabresa' && qpl.includes('Palmito'), 'lista com ponto no fim de cada linha vira itens: ' + qpl.join(' | '));
const pic = [...sp.root.querySelectorAll('.card')].find(c => /picanha/i.test((c.querySelector('.q') || {}).textContent || ''));
sp.estado.compartilhado = '- picanha'; sp.w.__cotadorShared();
const opsPic = [...sp.root.querySelectorAll('#its .op')].map(o => o.textContent);
ok(opsPic.length > 0 && !opsPic.some(o => /Zerada|Esgotada/i.test(o)), 'produto sem estoque ou esgotado não aparece');

console.log('21. Lista do Patrick (ponto no fim)');
const pk = abrirApp();
pk.estado.compartilhado = 'Linguiça calabresa.\nCoxa c/ dorso envelopada.\nCoxa s/ dorso envelopada.\nSobre coxa envelopada.\nCostelinha suína tirinhas.\nQueijo coalho peça.\nQueijo mussarela.\nMargarina 15 kls.';
pk.w.__cotadorShared();
const pkc = [...pk.root.querySelectorAll('#its .card')].map(c => ({ q: c.querySelector('.q').textContent, ops: [...c.querySelectorAll('.op')].map(o => (o.getAttribute('aria-pressed') === 'true' ? 'X ' : '') + o.querySelector('.tx').childNodes[0].textContent) }));
const pq = re => (pkc.find(x => re.test(x.q)) || { ops: [] }).ops;
ok(/^X Calabresa/i.test(pq(/calabresa/i)[0] || ''), 'linguiça calabresa acha a calabresa');
ok(/^X .*Com Dorso/i.test(pq(/c\/ dorso/i)[0] || ''), 'coxa c/ dorso marca a com dorso');
ok(!pq(/s\/ dorso/i).some(o => /^X /.test(o)), 'coxa s/ dorso não marca a com dorso');
ok(/^X Sobrecoxa/i.test(pq(/^Sobre coxa/i)[0] || ''), 'sobre coxa acha a sobrecoxa');
ok(/^X Costela Suina Tira/i.test(pq(/costelinha/i)[0] || ''), 'costelinha suína tirinhas acha a costela suína tira');
ok(/^X .*Sertanorte/i.test(pq(/coalho/i)[0] || ''), 'coalho peça prefere o vendido em peça');
ok(/^X Muzzarela/i.test(pq(/mussarela/i)[0] || ''), 'queijo mussarela acha a muçarela (não coalho)');
ok(/^X Margarina Primor/i.test(pq(/margarina/i)[0] || ''), 'margarina 15 kls marca a de 15 kg');

console.log('10. Botão de atualizar o app');
let chamouUpdate = false;
const u = abrirApp({ versionCode: () => 1, versionName: () => '1.0', updateApp: () => { chamouUpdate = true; } });
u.w.fetch = () => Promise.resolve({ json: () => Promise.resolve({ body: 'versionCode=99' }) });
ok(/1\.0/.test(u.root.getElementById('appv').textContent), 'mostra a versão instalada');
u.root.getElementById('appchk').dispatchEvent(new u.w.MouseEvent('click', { bubbles: true }));
setTimeout(async () => {
  await crawlPronto;
  ok(/Baixar e instalar/.test(u.root.getElementById('appchk').textContent), 'acha a versão nova');
  u.root.getElementById('appchk').dispatchEvent(new u.w.MouseEvent('click', { bubbles: true }));
  ok(chamouUpdate, 'segundo toque baixa e instala');
  console.log(falhas ? `\n${falhas} TESTE(S) FALHARAM` : '\nTodos os testes passaram');
  process.exit(falhas ? 1 : 0);
}, 300);
