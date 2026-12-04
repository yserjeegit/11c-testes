// Inline SVG diagrams for the learning cards. Each card may set "viz": "name" or "name:arg".
const C = {
  navy: "#2b4f96", red: "#c94a47", yellow: "#f4dd9c", yellowS: "#d9b75a", green: "#cfe5d5", greenS: "#8fbf9d",
  blue: "#dde6f6", white: "#ffffff", line: "#8a8f9c", grey: "#eceeeb", greyS: "#c9cec9", ink: "#1c2238", ink2: "#4a5168",
  okT: "#2f6b40", koT: "#a33a37", brand: "#db6b2a",
};
const K = {
  navy: { f: C.navy, s: C.navy, t: "#fff" },
  red: { f: C.red, s: C.red, t: "#fff" },
  yellow: { f: C.yellow, s: C.yellowS, t: C.ink },
  green: { f: C.green, s: C.greenS, t: C.ink },
  blue: { f: C.blue, s: "#a9bce3", t: C.navy },
  white: { f: C.white, s: C.greyS, t: C.ink },
  grey: { f: C.grey, s: C.greyS, t: C.ink2 },
  brand: { f: "#fbe3d4", s: C.brand, t: "#8a3d10" },
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function T(x, y, str, o = {}) {
  const fs = o.fs || 15, lh = fs * 1.25, lines = String(str).split("\n");
  const y0 = o.top ? y + fs : y - ((lines.length - 1) * lh) / 2 + fs * 0.35;
  return `<text x="${x}" y="${y0}" font-size="${fs}" font-weight="${o.fw || 500}" fill="${o.fill || C.ink}" text-anchor="${o.a || "middle"}"${o.it ? ' font-style="italic"' : ""}>${lines
    .map((l, i) => `<tspan x="${x}" dy="${i ? lh : 0}">${esc(l)}</tspan>`).join("")}</text>`;
}
function B(x, y, w, h, label, kind = "white", o = {}) {
  const k = K[kind];
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 12}" fill="${k.f}" stroke="${k.s}" stroke-width="1.5"${o.dash ? ' stroke-dasharray="6 4"' : ""}/>` +
    (label ? T(x + w / 2, y + h / 2, label, { fs: o.fs || 15, fw: o.fw || (kind === "navy" || kind === "red" ? 700 : 600), fill: k.t }) : "");
}
const L = (x1, y1, x2, y2, o = {}) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.c || C.line}" stroke-width="${o.w || 2}"${o.dash ? ' stroke-dasharray="6 5"' : ""}${o.arrow ? ' marker-end="url(#ah)"' : ""}/>`;
const P = (d, o = {}) => `<path d="${d}" fill="none" stroke="${o.c || C.line}" stroke-width="${o.w || 2}"${o.arrow ? ' marker-end="url(#ah)"' : ""}${o.dash ? ' stroke-dasharray="6 5"' : ""}/>`;
const tick = (x, y, ok) => T(x, y, ok ? "✓" : "✗", { fs: 20, fw: 800, fill: ok ? C.okT : C.koT });

function svg(w, h, body, label) {
  return `<svg class="viz" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" font-family="Inter, system-ui, sans-serif">
  <defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${C.line}"/></marker></defs>${body}</svg>`;
}

/* ------------------------------------------------------------------ 1.1 */
const D = {};

D.epistemologia = () => svg(640, 210,
  B(16, 80, 170, 50, "Epistemologia", "red", { fs: 18 }) +
  P("M186 105 H240") + P("M240 45 V165") +
  ["O que é o conhecimento?", "Qual é a principal fonte de\njustificação das crenças?", "Será o conhecimento possível?"]
    .map((q, i) => P(`M240 ${45 + i * 60} H290`, { arrow: true }) + B(292, 20 + i * 60, 330, 50, q, "white", { fs: 14.5 })).join(""),
  "Epistemologia e as suas três perguntas");

D.tipos = () => svg(640, 236,
  [["Por contacto", "Objeto: pessoa\nou lugar", "«A Maria conhece\no Luís.»", "blue"],
   ["Prático (saber-fazer)", "Objeto: uma\natividade", "«Sei nadar.»\n«Sei cozinhar.»", "blue"],
   ["Proposicional (saber-que)", "Objeto: proposição\nverdadeira", "«Sei que Lisboa é a\ncapital de Portugal.»", "navy"]]
    .map(([t, o, ex, k], i) => { const x = 12 + i * 210; return B(x, 12, 196, 44, t, k, { fs: 13.5 }) + B(x, 64, 196, 60, o, "white", { fs: 14 }) + B(x, 132, 196, 60, ex, "grey", { fs: 13.5, fw: 500 }); }).join("") +
    T(530, 214, "← é este que estudamos", { fs: 14, fw: 700, fill: C.navy }),
  "Três tipos de conhecimento");

D.gemeo = () => svg(640, 220,
  B(10, 20, 190, 80, "Dia 1\nVês um estranho com\num coelho no porta-chaves", "white", { fs: 13.5 }) + L(200, 60, 222, 60, { arrow: true }) +
  B(224, 20, 190, 80, "Dia 2\nAcidente. Contas à\npolícia o que viste", "white", { fs: 13.5 }) + L(414, 60, 436, 60, { arrow: true }) +
  B(438, 20, 190, 80, "Dias depois\nO «mesmo» homem…\né o irmão gémeo!", "yellow", { fs: 13.5 }) +
  T(320, 128, "Afinal, o que viste no café? O estranho ou o irmão?", { fs: 15, fw: 600, fill: C.ink2, it: true }) +
  B(90, 152, 460, 52, "Crença justificada + convicção ≠ conhecimento garantido", "red", { fs: 15 }),
  "Experiência mental do irmão gémeo");

D.platao = () => svg(640, 200,
  B(10, 30, 180, 70, "Saber =\nopinião verdadeira", "grey", { fs: 14.5 }) + tick(176, 40, false) +
  T(100, 128, "✗ um juiz persuadido\npode acertar sem saber", { fs: 13, fill: C.koT }) + L(190, 65, 222, 65, { arrow: true }) +
  B(224, 30, 200, 70, "Saber = opinião verdadeira\n+ explicação", "yellow", { fs: 14.5 }) +
  T(324, 128, "= crença verdadeira\njustificada", { fs: 13, fill: C.ink2 }) + L(424, 65, 456, 65, { arrow: true }) +
  B(458, 30, 170, 70, "Aporia\n(impasse)", "white", { fs: 15 }) +
  T(543, 128, "Platão discute,\nmas não defende", { fs: 13, fill: C.ink2 }) +
  T(320, 182, "Diálogo «Teeteto» — Sócrates e Teeteto", { fs: 13, fw: 600, fill: C.navy }),
  "O percurso do diálogo Teeteto");

D.triangulo = () => svg(640, 250,
  T(16, 22, "S sabe que P se e somente se:", { fs: 15, fw: 700, a: "start", top: true }) +
  [["1", "S acredita que P"], ["2", "P é verdadeira"], ["3", "S tem uma justificação\npara acreditar em P"]]
    .map(([n, t], i) => `<circle cx="34" cy="${86 + i * 56}" r="16" fill="${C.red}"/>` + T(34, 86 + i * 56, n, { fs: 15, fw: 800, fill: "#fff" }) + T(60, 86 + i * 56, t, { fs: 14.5, a: "start" })).join("") +
  L(470, 58, 400, 120) + L(470, 58, 540, 120) + L(400, 160, 340, 200) + L(540, 160, 600, 200) + L(390, 210, 550, 210) +
  B(410, 22, 120, 40, "Verdade", "yellow") + B(310, 192, 120, 40, "Crença", "yellow") + B(510, 192, 120, 40, "Justificação", "yellow", { fs: 14 }) +
  B(385, 118, 170, 44, "Conhecimento", "red", { fs: 16 }),
  "Definição tradicional: crença, verdade e justificação");

D.necsuf = () => svg(640, 230,
  B(10, 10, 300, 38, "NECESSÁRIA", "navy") + B(330, 10, 300, 38, "SUFICIENTE", "navy") +
  B(10, 58, 300, 54, "Sem ela → não há conhecimento", "white", { fs: 14.5 }) +
  B(330, 58, 300, 54, "Só com ela → já há conhecimento", "white", { fs: 14.5 }) +
  B(10, 122, 300, 92, "Sem bilhete, não entras\nno concerto.\n→ o bilhete é necessário", "grey", { fs: 14, fw: 500 }) +
  B(330, 122, 300, 92, "Com bilhete, mas atrasado…\nnão entras.\n→ o bilhete não é suficiente", "grey", { fs: 14, fw: 500 }),
  "Condição necessária e condição suficiente");

D.cond = (which) => {
  const names = ["Crença", "Verdade", "Justificação"]; const i = names.findIndex((n) => n.toLowerCase().startsWith(which));
  const ex = {
    0: "Na Antiguidade acreditava-se que a Terra era o centro do Universo — crença falsa.",
    1: "Acertar «tens dois animais» por sorte — verdadeira, mas sem razões.",
    2: "Céu escuro + previsão de chuva… e não chove — justificada, mas falsa.",
  }[i];
  return svg(640, 190,
    names.map((n, j) => B(20 + j * 205, 14, 190, 48, n, j === i ? "navy" : "grey", { fs: 16 })).join("") +
    B(20 + i * 205, 74, 190, 62, "", "white") +
    T(20 + i * 205 + 95, 92, "necessária", { fs: 14.5, fw: 600 }) + T(20 + i * 205 + 95, 118, "suficiente", { fs: 14.5, fw: 600 }) +
    tick(20 + i * 205 + 165, 92, true) + tick(20 + i * 205 + 165, 118, false) +
    T(320, 166, ex, { fs: 13.5, fill: C.ink2, it: true }),
    `Condição: ${names[i]}`);
};

D.arvore = () => svg(640, 300,
  B(220, 8, 200, 42, "Conhecimento", "navy", { fs: 17 }) + L(320, 50, 320, 66) +
  B(200, 66, 240, 52, "crença verdadeira\njustificada", "green") +
  P("M320 118 V136") + P("M110 136 H530") +
  ["crença", "verdade", "justificação"].map((n, i) => { const x = 30 + i * 210; return P(`M${x + 80} 136 V150`) + B(x, 150, 160, 36, n, "yellow") + B(x, 186, 160, 42, "condição\nnecessária", "white", { fs: 13.5, r: 8 }) + P(`M${x + 80} 228 V252`); }).join("") +
  P("M110 252 H530") + B(170, 244, 300, 46, "Condições, conjuntamente, suficientes", "green", { fs: 14.5 }),
  "Árvore da definição tradicional");

D.gettier = () => svg(640, 300,
  B(10, 8, 300, 36, "O que Smith pensa", "blue") + B(330, 8, 300, 36, "O que realmente acontece", "yellow") +
  B(10, 54, 300, 40, "Jones fica com o emprego", "white", { fs: 14 }) + B(10, 100, 300, 40, "Jones tem 10 moedas no bolso", "white", { fs: 14 }) +
  B(330, 54, 300, 40, "Smith fica com o emprego", "white", { fs: 14 }) + B(330, 100, 300, 40, "Smith também tem 10 moedas", "white", { fs: 14 }) +
  L(160, 140, 280, 172, { arrow: true }) + L(480, 140, 360, 172, { arrow: true }) +
  B(150, 174, 340, 54, "«O homem que fica com o emprego\ntem 10 moedas no bolso»", "green", { fs: 14.5 }) +
  T(320, 248, "verdadeira ✓    justificada ✓    acreditada ✓", { fs: 14, fw: 700, fill: C.okT }) +
  B(120, 262, 400, 32, "…mas acertou por sorte → não é conhecimento", "red", { fs: 14 }),
  "O contraexemplo de Gettier: Smith e Jones");

D.venn = () => svg(640, 240,
  `<ellipse cx="250" cy="120" rx="230" ry="106" fill="${C.yellow}" stroke="${C.yellowS}" stroke-width="1.5"/>` +
  T(250, 36, "Crenças verdadeiras justificadas", { fs: 15, fw: 700 }) +
  `<circle cx="180" cy="132" r="72" fill="${C.green}" stroke="${C.greenS}" stroke-width="1.5"/>` + T(180, 132, "Conhecimento", { fs: 15, fw: 700 }) +
  T(360, 130, "casos de\nGettier", { fs: 15, fw: 700, fill: C.koT }) + L(420, 130, 490, 130, { arrow: false }) +
  B(492, 76, 140, 108, "CVJ sem\nconhecimento\n(acertar por\nsorte)", "white", { fs: 13.5 }),
  "Para Gettier, há crenças verdadeiras justificadas que não são conhecimento");

D.relogio = () => {
  const cx = 120, cy = 110, r = 86;
  const ticks = Array.from({ length: 12 }, (_, i) => { const a = (i * 30 * Math.PI) / 180; return L(cx + Math.sin(a) * (r - 12), cy - Math.cos(a) * (r - 12), cx + Math.sin(a) * (r - 3), cy - Math.cos(a) * (r - 3), { c: C.ink, w: 3 }); }).join("");
  const hand = (deg, len, w) => { const a = (deg * Math.PI) / 180; return L(cx, cy, cx + Math.sin(a) * len, cy - Math.cos(a) * len, { c: C.ink, w }); };
  return svg(640, 230,
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="${C.navy}" stroke-width="5"/>` + ticks + hand(297.5, 46, 6) + hand(330, 68, 4) + `<circle cx="${cx}" cy="${cy}" r="6" fill="${C.ink}"/>` +
    `<g transform="rotate(-12 120 196)">${B(48, 180, 144, 32, "PAROU há 24 h", "red", { fs: 14, r: 6 })}</g>` +
    B(250, 16, 376, 54, "Sempre foi fiável → tens justificação", "white", { fs: 14.5 }) + tick(606, 43, true) +
    B(250, 80, 376, 54, "São mesmo 9:55 → a crença é verdadeira", "white", { fs: 14.5 }) + tick(606, 107, true) +
    B(250, 144, 376, 64, "Mas o relógio parou: acertaste por\ncoincidência → não sabes a hora", "red", { fs: 14.5 }),
    "O relógio parado de Russell");
};

D.pato = () => svg(640, 200,
  B(10, 10, 280, 36, "O que a Joana viu", "blue") + B(350, 10, 280, 36, "O que torna a crença verdadeira", "yellow", { fs: 14 }) +
  B(10, 56, 280, 70, "Piscina com um pato\ninsuflável", "white") + B(350, 56, 280, 70, "Um lago com patos\nnoutro sítio do hotel", "white") +
  P("M290 91 H350", { dash: true, c: C.koT }) + T(320, 76, "✗", { fs: 18, fw: 800, fill: C.koT }) +
  B(90, 146, 460, 44, "Sem ligação entre a razão e o facto → caso de Gettier", "red", { fs: 14.5 }),
  "A Joana e o lago com patos");

D.goldman = () => svg(640, 270,
  T(16, 14, "S sabe que P se e somente se:", { fs: 15, fw: 700, a: "start", top: true }) +
  [["1", "P é verdadeira"], ["2", "S acredita que P"], ["3", "S tem justificação"], ["4", "a crença vem de um\nprocesso fiável"]]
    .map(([n, t], i) => `<circle cx="32" cy="${70 + i * 52}" r="15" fill="${n === "4" ? C.brand : C.red}"/>` + T(32, 70 + i * 52, n, { fs: 14, fw: 800, fill: "#fff" }) + T(56, 70 + i * 52, t, { fs: 14.5, a: "start", fw: n === "4" ? 700 : 500 })).join("") +
  L(370, 60, 500, 60) + L(370, 220, 500, 220) + L(310, 80, 310, 200) + L(560, 80, 560, 200) +
  L(370, 80, 400, 118) + L(500, 80, 470, 118) + L(370, 200, 400, 162) + L(500, 200, 470, 162) +
  B(250, 40, 120, 40, "Crença", "yellow") + B(500, 40, 120, 40, "Verdade", "yellow") +
  B(250, 200, 120, 40, "Justificação", "yellow", { fs: 14 }) + B(500, 200, 120, 40, "Fiabilidade", "brand", { fs: 14 }) +
  B(355, 118, 160, 44, "Conhecimento", "red", { fs: 16 }) + T(560, 256, "4.ª condição (nova)", { fs: 12.5, fw: 700, fill: "#8a3d10" }),
  "Definição quadripartida de Goldman");

D.mente = () => svg(640, 200,
  B(20, 30, 200, 80, "Mente\n(o meu pensamento:\n«o café está quente»)", "blue", { fs: 14 }) +
  B(420, 30, 200, 80, "Mundo\n(o café está mesmo\nquente)", "yellow", { fs: 14 }) +
  L(222, 70, 418, 70, { arrow: true }) + L(418, 80, 222, 80, { arrow: true }) + T(320, 56, "representa corretamente", { fs: 13.5, fw: 600, fill: C.navy }) +
  B(120, 134, 400, 52, "Conhecimento = estado inteiramente mental\n(que também depende do mundo exterior)", "navy", { fs: 14.5 }),
  "Williamson: o conhecimento como estado mental");

D.williamson = () => svg(640, 230,
  B(10, 8, 300, 36, "Definição tradicional", "yellow") + B(330, 8, 300, 36, "Williamson", "navy") +
  B(14, 60, 84, 44, "crença", "white", { fs: 14 }) + T(108, 82, "+", { fs: 22, fw: 800 }) + B(118, 60, 84, 44, "verdade", "white", { fs: 14 }) + T(212, 82, "+", { fs: 22, fw: 800 }) +
  B(222, 60, 84, 44, "justif.", "white", { fs: 14 }) + L(160, 108, 160, 128, { arrow: true }) + B(70, 130, 180, 44, "Conhecimento", "green") +
  T(160, 196, "analisável · híbrido\n(mental + não mental)", { fs: 13, fill: C.ink2 }) +
  B(380, 60, 200, 114, "Conhecimento", "navy", { fs: 18 }) +
  T(480, 196, "o mais básico · inanalisável · indefinível\ninteiramente mental", { fs: 13, fill: C.ink2 }),
  "Definição tradicional versus Williamson");

D.fakenews = () => svg(640, 220,
  L(30, 90, 610, 90, { arrow: true, w: 3 }) +
  [[90, "Ações já\nestavam a descer\n(mercado)", "yellow"], [320, "14 jun 2021:\nRonaldo afasta\nas Coca-Colas", "white"], [540, "Notícia viral:\n«perdeu 4 mil\nmilhões!»", "red"]]
    .map(([x, t, k]) => `<circle cx="${x}" cy="90" r="8" fill="${C.navy}"/>` + B(x - 82, 110, 164, 72, t, k, { fs: 13.5 })).join("") +
  T(320, 40, "A crença parece verdadeira e justificada…\nmas a causa real não foi o gesto.", { fs: 14, fw: 600, fill: C.ink2 }) +
  T(320, 206, "Parece um contraexemplo de Gettier", { fs: 14, fw: 700, fill: C.koT }),
  "Linha do tempo da notícia falsa sobre Ronaldo e a Coca-Cola");

/* ------------------------------------------------------------------ 1.2 */
D.livro = () => svg(640, 240,
  `<rect x="275" y="70" width="90" height="120" rx="6" fill="${C.navy}"/><rect x="283" y="78" width="74" height="104" rx="3" fill="none" stroke="#fff" stroke-opacity=".5"/>` + T(320, 130, "LIVRO", { fs: 14, fw: 800, fill: "#fff" }) +
  B(20, 20, 200, 40, "Qual é a cor da capa?", "white", { fs: 14 }) + L(120, 60, 120, 84, { arrow: true }) +
  B(20, 86, 200, 44, "Tenho de olhar\n(experiência)", "yellow", { fs: 14 }) + L(120, 130, 120, 154, { arrow: true }) +
  B(20, 156, 200, 40, "a posteriori", "navy") +
  B(420, 20, 200, 40, "Quantos lados tem?", "white", { fs: 14 }) + L(520, 60, 520, 84, { arrow: true }) +
  B(420, 86, 200, 44, "Basta pensar no que\né um retângulo (razão)", "green", { fs: 13.5 }) + L(520, 130, 520, 154, { arrow: true }) +
  B(420, 156, 200, 40, "a priori", "navy") +
  P("M275 110 H222", { dash: true }) + P("M365 110 H418", { dash: true }) +
  T(320, 222, "O mesmo objeto, duas fontes de justificação", { fs: 13.5, fw: 600, fill: C.ink2 }),
  "Exemplo do livro: a priori e a posteriori");

D.apriori = () => svg(640, 150,
  B(16, 40, 150, 60, "Pensamento\n(razão)", "green") + L(166, 70, 214, 70, { arrow: true }) +
  B(216, 40, 150, 60, "Conhecimento\na priori", "navy") + L(366, 70, 414, 70, { arrow: true }) +
  B(416, 14, 208, 34, "2 + 2 = 4", "white", { fs: 14 }) + B(416, 54, 208, 34, "O triângulo tem 3 lados", "white", { fs: 13.5 }) + B(416, 94, 208, 34, "Os solteiros não são casados", "white", { fs: 13 }) +
  T(91, 124, "sem os sentidos", { fs: 13, fw: 600, fill: C.ink2 }),
  "Conhecimento a priori");

D.fontes = () => svg(640, 270,
  B(10, 110, 140, 56, "Fontes de\njustificação", "green", { fs: 14.5 }) +
  P("M150 138 H172") + P("M172 60 V216") + P("M172 60 H196", { arrow: true }) + P("M172 216 H196", { arrow: true }) +
  B(198, 40, 110, 40, "Razão", "green") + B(198, 196, 110, 40, "Experiência", "green", { fs: 14 }) +
  L(308, 60, 330, 60, { arrow: true }) + L(308, 216, 330, 216, { arrow: true }) +
  B(332, 34, 120, 52, "Conhecimento\na priori", "yellow", { fs: 14 }) + B(332, 190, 120, 52, "Conhecimento\na posteriori", "yellow", { fs: 14 }) +
  L(452, 60, 474, 60, { arrow: true }) + L(452, 216, 474, 216, { arrow: true }) +
  B(476, 8, 156, 104, "Exemplos:\n2 + 2 = 4\nO triângulo tem\ntrês lados.", "white", { fs: 13.5 }) +
  B(476, 164, 156, 104, "Exemplos:\nA neve é branca.\nO Pedro é solteiro.\nO metal dilata.", "white", { fs: 13.5 }),
  "Fontes de justificação do conhecimento");

D.conceito = () => svg(640, 210,
  B(10, 14, 200, 52, "Aprender o conceito\n«azul», «cor»", "white", { fs: 14 }) + L(210, 40, 250, 40, { arrow: true }) +
  B(252, 14, 170, 52, "experiência", "yellow") + T(530, 40, "não decide o tipo\nde conhecimento", { fs: 14, fill: C.ink2, it: true }) +
  B(10, 90, 200, 62, "Justificar a frase\n«Um objeto azul\né colorido»", "white", { fs: 14 }) + L(210, 121, 250, 121, { arrow: true }) +
  B(252, 95, 170, 52, "razão (só pensar)", "green", { fs: 14 }) + L(422, 121, 462, 121, { arrow: true }) +
  B(464, 95, 160, 52, "A PRIORI ✓", "navy", { fs: 16 }) +
  T(320, 188, "Conta a justificação da proposição, não a origem dos conceitos.", { fs: 14, fw: 700, fill: C.navy }),
  "Conceitos versus justificação");

D.historia = () => svg(640, 230,
  B(10, 10, 300, 38, "RACIONALISMO — a razão", "navy", { fs: 14.5 }) +
  B(10, 56, 300, 40, "Descartes · Leibniz · Espinosa · Malebranche", "blue", { fs: 13 }) +
  B(330, 10, 300, 38, "EMPIRISMO inglês — os sentidos", "red", { fs: 14.5 }) +
  [["Locke", 0], ["Berkeley", 1], ["Hume", 2]].map(([n, i]) => B(336 + i * 100, 58, 86, 36, n, "yellow", { fs: 13.5 }) + (i < 2 ? L(422 + i * 100, 76, 434 + i * 100, 76, { arrow: true }) : "")).join("") +
  L(20, 140, 620, 140, { arrow: true, w: 3 }) + L(320, 128, 320, 152, { w: 2 }) +
  `<circle cx="160" cy="140" r="7" fill="${C.navy}"/><circle cx="480" cy="140" r="7" fill="${C.red}"/>` +
  T(160, 166, "século XVII", { fs: 14, fw: 700, fill: C.ink2 }) + T(480, 166, "século XVIII", { fs: 14, fw: 700, fill: C.ink2 }) +
  P("M160 104 Q320 126 470 104", { arrow: true, dash: true }) + T(320, 108, "resposta", { fs: 12.5, fw: 600, fill: C.ink2 }) +
  T(480, 200, "Locke inaugura · Berkeley e Hume radicalizam", { fs: 13, fill: C.ink2 }) +
  T(160, 200, "a razão é a fonte principal", { fs: 13, fill: C.ink2 }),
  "Racionalismo (séc. XVII) e empirismo (séc. XVIII)");

D.balanca = (side) => {
  const rac = side === "racionalismo";
  const tilt = rac ? 1 : -1; const ly = 70 + 24 * tilt, ry = 70 - 24 * tilt;
  return svg(640, 240,
    `<polygon points="320,90 296,190 344,190" fill="${C.greyS}"/>` + L(140, ly, 500, ry, { c: C.ink, w: 5 }) + `<circle cx="320" cy="70" r="7" fill="${C.ink}"/>` +
    L(140, ly, 140, ly + 28) + L(500, ry, 500, ry + 28) +
    B(60, ly + 28, 160, 50, "Razão\n(a priori)", rac ? "navy" : "white", { fs: 15 }) +
    B(420, ry + 28, 160, 50, "Experiência\n(sentidos)", rac ? "white" : "red", { fs: 15 }) +
    T(320, 222, rac ? "Racionalismo: o peso está na razão; os sentidos são desvalorizados." : "Empirismo: o peso está na experiência; o a priori «nada diz sobre o mundo».", { fs: 14, fw: 600, fill: C.ink2 }),
    rac ? "Racionalismo: a razão pesa mais" : "Empirismo: a experiência pesa mais");
};

D.piramide = () => svg(640, 270,
  `<polygon points="320,14 520,196 120,196" fill="${C.blue}" stroke="#a9bce3" stroke-width="1.5"/>` +
  L(232, 94, 408, 94, { c: "#a9bce3" }) + L(186, 136, 454, 136, { c: "#a9bce3" }) +
  T(320, 66, "crenças\nderivadas", { fs: 13.5, fw: 600, fill: C.navy }) + T(320, 116, "crenças derivadas", { fs: 13.5, fw: 600, fill: C.navy }) + T(320, 166, "crenças derivadas", { fs: 13.5, fw: 600, fill: C.navy }) +
  B(100, 196, 440, 40, "CRENÇAS BÁSICAS (autojustificadas)", "yellow", { fs: 15, fw: 800, r: 6 }) +
  T(190, 256, "na razão → racionalismo", { fs: 13.5, fw: 700, fill: C.navy }) + T(450, 256, "na experiência → empirismo", { fs: 13.5, fw: 700, fill: C.koT }) +
  T(570, 120, "↑\njustificação\nsobe da\nbase", { fs: 12.5, fill: C.ink2 }),
  "Fundacionalismo: a pirâmide do conhecimento");

D.fundcoer = () => {
  const nodes = [[440, 60], [530, 50], [590, 110], [540, 170], [450, 170], [410, 115], [500, 110]];
  const edges = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [6, 0], [6, 1], [6, 2], [6, 3], [6, 4], [6, 5]];
  return svg(640, 250,
    `<polygon points="160,30 270,190 50,190" fill="${C.blue}" stroke="#a9bce3" stroke-width="1.5"/>` + B(40, 190, 240, 30, "crenças básicas", "yellow", { fs: 14, fw: 700, r: 6 }) +
    T(160, 130, "derivadas", { fs: 13.5, fw: 600, fill: C.navy }) + T(160, 238, "Fundacionalismo", { fs: 15, fw: 800, fill: C.navy }) +
    edges.map(([a, b]) => L(nodes[a][0], nodes[a][1], nodes[b][0], nodes[b][1], { c: "#a9bce3" })).join("") +
    nodes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="${C.green}" stroke="${C.greenS}" stroke-width="1.5"/>`).join("") +
    T(500, 210, "sem base: apoiam-se umas nas outras", { fs: 13, fill: C.ink2 }) + T(500, 238, "Coerentismo", { fs: 15, fw: 800, fill: C.okT }),
    "Fundacionalismo versus coerentismo");
};

export function renderViz(spec) {
  if (!spec) return "";
  const [name, arg] = spec.split(":");
  const f = D[name];
  if (!f) return "";
  try { return `<figure class="viz-wrap"><div class="viz-scroll">${f(arg)}</div><figcaption class="viz-hint">↔ desliza para ver o esquema todo</figcaption></figure>`; } catch (e) { console.warn("viz", spec, e); return ""; }
}
