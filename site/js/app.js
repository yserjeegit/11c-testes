// 11C Testes — static single-page app (no build step).
// Routes (hash): #/  ·  #/s/:subject  ·  #/s/:subject/u/:unit  ·  #/s/:subject/t/:test
import { report, flush } from "./report.js?v=5";
import { renderViz } from "./viz.js?v=5";

const SUBJECTS = [
  {
    id: "filosofia",
    name: "Filosofia",
    cover: "img/filosofia.webp",
    book: "Ágora 11 · Porto Editora",
    available: true,
    units: [
      { id: "1.1", file: "data/filosofia/unit-1-1.json" },
      { id: "1.2", file: "data/filosofia/unit-1-2.json" },
    ],
    tests: "data/filosofia/tests.json",
  },
  {
    id: "economia",
    name: "Economia A",
    cover: "img/economia.webp",
    book: "Tudo é Economia 11 · Porto Editora",
    available: true,
    units: [
      { id: "9.1", file: "data/economia/unit-9-1.json" },
      { id: "9.2", file: "data/economia/unit-9-2.json" },
      { id: "9.3", file: "data/economia/unit-9-3.json" },
      { id: "9.4", file: "data/economia/unit-9-4.json" },
    ],
    tests: "data/economia/tests.json",
  },
];

const LANGS = { uk: "Українська", en: "English" };
const DIFF = {
  1: { label: "Fácil", cls: "easy", pts: 2, dots: 3 },
  2: { label: "Média", cls: "medium", pts: 3, dots: 6 },
  3: { label: "Difícil", cls: "hard", pts: 5, dots: 9 },
};

const app = document.getElementById("app");

/* ---------------- storage ---------------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem("11c:" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("11c:" + k, JSON.stringify(v)); } catch {} },
};
const getLang = () => store.get("lang", "uk");
const learned = () => store.get("learned", {});
const results = () => store.get("results", {});

/* ---------------- helpers ---------------- */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*(?!\s)(.+?)\*/g, "$1<em>$2</em>");
function md(text) {
  const out = []; let list = null;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("- ")) { if (!list) { list = []; } list.push(`<li>${inline(line.slice(2))}</li>`); continue; }
    if (list) { out.push(`<ul>${list.join("")}</ul>`); list = null; }
    if (line) out.push(`<p>${inline(line)}</p>`);
  }
  if (list) out.push(`<ul>${list.join("")}</ul>`);
  return out.join("");
}
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
const cache = {};
async function load(url) { if (!cache[url]) cache[url] = fetch(url).then((r) => { if (!r.ok) throw new Error(url); return r.json(); }); return cache[url]; }
const subjectById = (id) => SUBJECTS.find((s) => s.id === id);
const unitsLabel = (ids) => (ids.length > 1 ? `Unidades ${ids[0]}–${ids[ids.length - 1]}` : `Unidade ${ids[0]}`);
const testUnits = (t) => [...new Set(t.questions.map((q) => q.u))].sort();
const unitsText = (ids) => (ids.length === 1 ? `Unidade ${ids[0]}` : ids.length === 2 ? `Unidades ${ids[0]} e ${ids[1]}` : `Unidades ${ids[0]}–${ids[ids.length - 1]}`);

function topbar(crumbs = []) {
  const c = crumbs.length
    ? `<nav class="crumbs"><a href="#/">Início</a>${crumbs.map((x) => ` <span>›</span> ${x.href ? `<a href="${x.href}">${esc(x.label)}</a>` : `<span>${esc(x.label)}</span>`}`).join("")}</nav>`
    : "";
  return `<header class="topbar"><div class="wrap">
    <a class="brand" href="#/"><img src="img/fortaleza.png" alt=""><div><div class="b-name">11C TESTES</div><div class="b-slogan">Podemos fazer melhor!</div></div></a>
    ${c}</div></header>`;
}
const footer = () => `<footer>Material de estudo baseado nos manuais escolares do 11.º ano · Feito para a turma 11C</footer>`;

/* ---------------- views ---------------- */
let stopTimer = null;
function clearTimer() { if (stopTimer) { stopTimer(); stopTimer = null; } }

async function viewHome() {
  const lang = getLang();
  const L = learned();
  const prog = {};
  await Promise.all(SUBJECTS.filter((s) => s.available).map(async (s) => {
    const units = await Promise.all(s.units.map((u) => load(u.file)));
    const total = units.reduce((n, u) => n + u.cards.length, 0);
    const done = units.reduce((n, u) => n + u.cards.filter((c) => L[c.id]).length, 0);
    const tests = (await load(s.tests)).tests.length;
    prog[s.id] = { total, done, tests, pct: total ? Math.round((done / total) * 100) : 0 };
  }));

  app.innerHTML = `${topbar()}
  <main class="wrap">
    <section class="hero">
      <img src="img/fortaleza.png" alt="Fortaleza">
      <div><h1>Podemos fazer <span>melhor!</span></h1>
      <p>Aprende a matéria do 11.º ano com cartões simples e testa-te com testes de 30 perguntas.</p></div>
    </section>

    <div class="section-title">Tradução nos cartões</div>
    <div class="lang">
      <div class="l-text">Toca no <strong>(i)</strong> de um cartão para ver a tradução. Escolhe a língua:</div>
      <div class="seg" role="group" aria-label="Língua da tradução">
        ${Object.entries(LANGS).map(([k, v]) => `<button data-lang="${k}" aria-pressed="${k === lang}">${v}</button>`).join("")}
      </div>
    </div>

    <div class="section-title">Disciplinas</div>
    <div class="subjects">
      ${SUBJECTS.map((s) => s.available
        ? `<a class="subject" href="#/s/${s.id}"><img src="${s.cover}" alt="Capa do manual de ${esc(s.name)}">
            <div><h3>${esc(s.name)}</h3><p>${esc(s.book)}<br>${unitsText(s.units.map((u) => u.id))} · ${prog[s.id].tests} testes</p>
            <div class="bar"><i style="width:${prog[s.id].pct}%"></i></div><div class="mini">${prog[s.id].done}/${prog[s.id].total} cartões aprendidos</div>
            <p style="margin-top:12px"><span class="go">Começar →</span></p></div></a>`
        : `<div class="subject soon" aria-disabled="true"><img src="${s.cover}" alt="Capa do manual de ${esc(s.name)}">
            <div><h3>${esc(s.name)}</h3><p>${esc(s.book)}</p><span class="badge soon">Em breve</span></div></div>`).join("")}
    </div>
  </main>${footer()}`;

  app.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => {
    store.set("lang", b.dataset.lang);
    app.querySelectorAll("[data-lang]").forEach((x) => x.setAttribute("aria-pressed", x === b));
  }));
}

async function viewSubject(sid) {
  const s = subjectById(sid);
  if (!s || !s.available) return viewHome();
  const units = await Promise.all(s.units.map((u) => load(u.file)));
  const tdata = await load(s.tests);
  const L = learned(); const R = results();
  const unitTests = tdata.tests.filter((t) => testUnits(t).length === 1);
  const globalTests = tdata.tests.filter((t) => testUnits(t).length > 1);
  const testTile = (t) => {
    const best = Object.entries(R).filter(([k]) => k.startsWith(`${sid}/${t.id}|`)).map(([, v]) => v).sort((a, b) => b.pct - a.pct)[0];
    return `<a class="tile" href="#/s/${sid}/t/${t.id}"><span class="k">${esc(t.title.toUpperCase())}</span><h3>${unitsText(testUnits(t))}</h3>
      <p>${t.questions.length} perguntas mistas: fáceis, médias e difíceis.</p>
      <div class="row"><span class="mini">${best ? `Melhor: ${best.pct}% · ${best.score}/${best.max} pts` : "Ainda não feito"}</span><span class="go" style="color:var(--navy);font-weight:700">Fazer →</span></div></a>`;
  };

  app.innerHTML = `${topbar([{ label: s.name }])}
  <main class="wrap">
    <div class="page-head"><img src="${s.cover}" alt=""><div><h1>${esc(s.name)}</h1><p>${esc(s.book)}</p></div></div>

    <div class="section-title">Aprender</div>
    <div class="grid2">
      ${units.map((u) => {
        const d = u.cards.filter((c) => L[c.id]).length; const p = Math.round((d / u.cards.length) * 100);
        return `<a class="tile" href="#/s/${sid}/u/${u.id}"><span class="k">UNIDADE ${u.id}</span><h3>${esc(u.title)}</h3><p>${esc(u.subtitle)}</p>
          <div><div class="bar"><i style="width:${p}%"></i></div><div class="mini">${d}/${u.cards.length} cartões</div></div></a>`;
      }).join("")}
    </div>

    ${unitTests.length ? `<div class="section-title">Testes por unidade</div><div class="grid2">${unitTests.map(testTile).join("")}</div>` : ""}
    <div class="section-title">${unitTests.length ? "Testes globais" : "Testes"} · 30 perguntas cada</div>
    <div class="grid2">${globalTests.map(testTile).join("")}</div>
  </main>${footer()}`;
}

async function viewUnit(sid, uid) {
  const s = subjectById(sid);
  const ref = s && s.units.find((u) => u.id === uid);
  if (!ref) return viewSubject(sid);
  const u = await load(ref.file);
  const lang = getLang();
  const L = learned();
  const idx = s.units.indexOf(ref);
  const next = s.units[idx + 1];

  const progress = () => { const d = u.cards.filter((c) => learned()[c.id]).length; return { d, p: Math.round((d / u.cards.length) * 100) }; };
  const { d, p } = progress();

  app.innerHTML = `${topbar([{ label: s.name, href: `#/s/${sid}` }, { label: `Unidade ${u.id}` }])}
  <div class="learn-head"><div class="wrap"><span class="t">Unidade ${u.id} · ${esc(u.title)}</span>
    <div><div class="bar"><i id="lp" style="width:${p}%"></i></div><div class="mini" id="lpt">${d}/${u.cards.length} aprendidos</div></div></div></div>
  <main class="wrap"><div class="cards">
    ${u.cards.map((c, i) => {
      const t = c.tr[lang] || c.tr.en;
      return `<article class="card ${L[c.id] ? "done" : ""}" data-id="${c.id}">
        <div class="num">${u.id} · ${String(i + 1).padStart(2, "0")}/${u.cards.length}</div>
        <h2>${esc(c.title)}</h2>
        <button class="info-btn" aria-expanded="false" aria-label="Mostrar tradução" title="Tradução">i</button>
        ${renderViz(c.viz)}
        <div class="body">${md(c.body)}</div>
        <div class="tr" hidden><div class="tr-lang">${LANGS[lang]}</div><h3>${esc(t.title)}</h3><div class="body">${md(t.body)}</div></div>
        <div class="foot"><button class="check" aria-pressed="${!!L[c.id]}">${L[c.id] ? "✓ Aprendido" : "Marcar como aprendido"}</button></div>
      </article>`;
    }).join("")}
  </div>
  <div class="learn-end">
    ${next ? `<a class="btn" href="#/s/${sid}/u/${next.id}">Unidade ${next.id} →</a>` : ""}
    <a class="btn ${next ? "ghost" : ""}" href="#/s/${sid}">Ir para os testes</a>
  </div></main>${footer()}`;

  app.querySelectorAll(".card").forEach((card) => {
    const info = card.querySelector(".info-btn"); const tr = card.querySelector(".tr");
    info.addEventListener("click", () => { const open = tr.hidden; tr.hidden = !open; info.setAttribute("aria-expanded", open); });
    const chk = card.querySelector(".check");
    chk.addEventListener("click", () => {
      const all = learned(); const id = card.dataset.id;
      if (all[id]) delete all[id]; else all[id] = 1;
      store.set("learned", all);
      const on = !!all[id];
      chk.setAttribute("aria-pressed", on); chk.textContent = on ? "✓ Aprendido" : "Marcar como aprendido";
      card.classList.toggle("done", on);
      const pr = progress(); document.getElementById("lp").style.width = pr.p + "%"; document.getElementById("lpt").textContent = `${pr.d}/${u.cards.length} aprendidos`;
    });
  });
}

/* ---------------- tests ---------------- */
async function viewTestIntro(sid, tid) {
  clearTimer();
  const s = subjectById(sid);
  if (!s || !s.available) return viewHome();
  const tdata = await load(s.tests);
  const t = tdata.tests.find((x) => x.id === tid);
  if (!t) return viewSubject(sid);
  const allUnits = testUnits(t);
  let sel = new Set(allUnits);

  const render = () => {
    const qs = t.questions.filter((q) => sel.has(q.u));
    const max = qs.reduce((n, q) => n + DIFF[q.d].pts, 0);
    const cnt = (d) => qs.filter((q) => q.d === d).length;
    app.innerHTML = `${topbar([{ label: s.name, href: `#/s/${sid}` }, { label: t.title }])}
    <main class="wrap"><section class="panel">
      <h1>${esc(s.name)} · ${esc(t.title)}</h1>
      <p class="lead">${allUnits.length > 1 ? "Escolhe as unidades. " : ""}O tempo é contado, mas não há limite. Depois de cada resposta, vês a resposta correta e uma explicação.</p>
      <div class="section-title" style="margin-top:0">Unidades</div>
      <div class="chips">${allUnits.map((u) => `<button class="chip" data-u="${u}" aria-pressed="${sel.has(u)}">${u} · ${esc(tdata.units[u])}</button>`).join("")}</div>
      <div class="facts">
        <div class="fact"><div class="v">${qs.length}</div><div class="k">perguntas</div></div>
        <div class="fact"><div class="v">${max}</div><div class="k">pontos possíveis</div></div>
        <div class="fact"><div class="v">${cnt(1)}·${cnt(2)}·${cnt(3)}</div><div class="k">fácil · média · difícil</div></div>
        <div class="fact"><div class="v">2·3·5</div><div class="k">pontos por nível</div></div>
      </div>
      <button class="btn" id="start" ${qs.length ? "" : "disabled"}>Começar o teste →</button>
    </section></main>${footer()}`;
    app.querySelectorAll(".chip").forEach((c) => c.addEventListener("click", () => {
      const u = c.dataset.u; if (sel.has(u)) { if (sel.size > 1) sel.delete(u); } else sel.add(u); render();
    }));
    document.getElementById("start").addEventListener("click", () => runTest(s, t, tdata, [...sel].sort(), qs));
  };
  render();
}

function runTest(s, t, tdata, unitIds, pool) {
  const qs = shuffle(pool).map((q) => {
    const opts = q.o.map((text, i) => ({ text, correct: i === q.a }));
    return { ...q, opts: q.tf ? opts : shuffle(opts) };
  });
  const st = { i: 0, score: 0, max: qs.reduce((n, q) => n + DIFF[q.d].pts, 0), res: [], answered: false, t0: Date.now(), elapsed: 0 };
  const header = `${esc(s.name)} · ${esc(t.title)} · ${unitsLabel(unitIds)}`;

  const tick = () => { st.elapsed = Math.floor((Date.now() - st.t0) / 1000); const el = document.getElementById("clock"); if (el) el.textContent = fmtTime(st.elapsed); };
  const iv = setInterval(tick, 1000);
  const onKey = (e) => {
    if (e.target.closest && e.target.closest("input,textarea")) return;
    if (!st.answered) {
      const k = e.key.toLowerCase(); const n = "1234".indexOf(k) >= 0 ? "1234".indexOf(k) : "abcd".indexOf(k);
      if (n >= 0 && n < qs[st.i].opts.length) { e.preventDefault(); answer(n); }
    } else if (e.key === "Enter") { e.preventDefault(); next(); }
  };
  document.addEventListener("keydown", onKey);
  clearTimer();
  stopTimer = () => { clearInterval(iv); document.removeEventListener("keydown", onKey); };

  function render() {
    const q = qs[st.i]; const D = DIFF[q.d];
    app.innerHTML = `<div class="qhead"><div class="wrap">
      <div class="top"><div class="title"><img src="img/fortaleza.png" alt="">${header}</div>
        <div class="stats"><span>P <b>${st.i + 1}/${qs.length}</b></span><span><b>${qs.length - st.i - 1}</b> restantes</span>
        <span>⏱ <b id="clock">${fmtTime(st.elapsed)}</b></span><span class="score">Pontuação <b id="sc">${st.score}</b> / ${st.max}</span>
        <button class="quit" id="quit">Sair</button></div></div>
      <div class="segs">${qs.map((_, j) => `<i class="${st.res[j] === true ? "ok" : st.res[j] === false ? "ko" : ""} ${j === st.i ? "cur" : ""}"></i>`).join("")}</div>
    </div></div>
    <main class="wrap">
      <div class="qunit">Unidade ${q.u} · ${esc(tdata.units[q.u])}</div>
      <section class="qcard">
        <div class="qtop"><div><div class="qn">Pergunta ${st.i + 1} de ${qs.length}</div>
          <div class="instr">${q.tf ? "Verdadeiro ou falso?" : "Escolhe a resposta correta."}</div></div>
          <div class="pts"><b>${D.pts}</b><span>PTS</span></div></div>
        <div class="qtext">${inline(q.q)}</div>
        <div class="diff"><span>Dificuldade <span class="dots">${Array.from({ length: 10 }, (_, k) => `<i class="${k < D.dots ? "on" : ""}"></i>`).join("")}</span>${D.label}</span>
          <span class="badge ${D.cls}">${D.label}</span></div>
        <div class="opts ${q.tf ? "tfopts" : ""}">${q.opts.map((o, k) => `<button class="opt" data-k="${k}">${q.tf ? "" : `<span class="L">${"ABCD"[k]}</span>`}<span>${inline(o.text)}</span></button>`).join("")}</div>
        <div id="fb"></div>
      </section>
    </main>`;
    app.querySelectorAll(".opt").forEach((b) => b.addEventListener("click", () => answer(+b.dataset.k)));
    document.getElementById("quit").addEventListener("click", () => { if (confirm("Sair do teste? O progresso deste teste perde-se.")) { clearTimer(); location.hash = `#/s/${s.id}`; } });
    window.scrollTo({ top: 0 });
  }

  function answer(k) {
    if (st.answered) return;
    st.answered = true;
    const q = qs[st.i]; const D = DIFF[q.d]; const ok = q.opts[k].correct;
    st.res[st.i] = ok; q.chosen = k;
    if (ok) st.score += D.pts;
    app.querySelectorAll(".opt").forEach((b, j) => {
      b.disabled = true;
      if (q.opts[j].correct) b.classList.add("right");
      else if (j === k) b.classList.add("wrong");
      else b.classList.add("dim");
    });
    document.getElementById("sc").textContent = st.score;
    const seg = app.querySelectorAll(".segs i")[st.i]; seg.classList.add(ok ? "ok" : "ko");
    const right = q.opts.find((o) => o.correct).text;
    const last = st.i === qs.length - 1;
    document.getElementById("fb").innerHTML = `
      <div class="fb ${ok ? "ok" : "ko"}">
        <h4>${ok ? `Correto! +${D.pts} pts` : "Não é bem assim. 0 pts"}</h4>
        ${ok ? "" : `<p>Resposta correta: <strong>${inline(right)}</strong></p>`}
        <p>${inline(q.e)}</p>
      </div>
      <div class="qfoot"><span class="hint">Carrega em Enter para continuar</span>
        <button class="btn" id="next">${last ? "Ver resultados →" : "Próxima pergunta →"}</button></div>`;
    const nb = document.getElementById("next"); nb.addEventListener("click", next); nb.focus({ preventScroll: true });
    document.getElementById("fb").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function next() {
    if (!st.answered) return;
    if (st.i < qs.length - 1) { st.i++; st.answered = false; render(); } else finish();
  }

  function finish() {
    tick(); clearTimer();
    const correct = st.res.filter(Boolean).length;
    const pct = Math.round((st.score / st.max) * 100);
    const key = `${s.id}/${t.id}|${unitIds.join(",")}`;
    const R = results(); const prev = R[key];
    const isBest = !prev || pct > prev.pct || (pct === prev.pct && st.elapsed < prev.time);
    if (isBest) { R[key] = { pct, score: st.score, max: st.max, time: st.elapsed, date: new Date().toISOString().slice(0, 10) }; store.set("results", R); }
    try {
      const d = new Date(); const pad = (n) => String(n).padStart(2, "0");
      report({
        date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`,
        subject: s.name, test: t.title, units: unitIds.join(", "),
        score: st.score, max: st.max, pct, correct, total: qs.length,
        time: fmtTime(st.elapsed), seconds: st.elapsed,
        wrong: qs.filter((_, j) => st.res[j] === false).map((q) => `[${q.u}] ${q.q}`),
      });
    } catch (e) { console.warn("report failed", e); }
    const msg = pct >= 90 ? "Excelente! Dominas esta matéria." : pct >= 70 ? "Muito bem! Revê só os erros abaixo." : pct >= 50 ? "Bom começo. Revê os cartões e tenta outra vez." : "Podemos fazer melhor! Volta aos cartões e repete o teste.";
    const wrong = qs.filter((_, j) => st.res[j] === false);

    app.innerHTML = `${topbar([{ label: s.name, href: `#/s/${s.id}` }, { label: t.title }])}
    <main class="wrap"><section class="panel">
      <div class="mini" style="margin:0 0 10px">${header.toUpperCase()}</div>
      <div class="big-score">${st.score}<small> / ${st.max} pts</small></div>
      <h1 style="margin-top:14px">${msg}</h1>
      <div class="facts">
        <div class="fact"><div class="v">${pct}%</div><div class="k">resultado</div></div>
        <div class="fact"><div class="v">${correct}/${qs.length}</div><div class="k">respostas certas</div></div>
        <div class="fact"><div class="v">${fmtTime(st.elapsed)}</div><div class="k">tempo</div></div>
        <div class="fact"><div class="v">${isBest ? "🏆" : (prev ? prev.pct + "%" : "—")}</div><div class="k">${isBest ? "novo recorde" : "melhor resultado"}</div></div>
      </div>
      <div class="segs" style="margin-bottom:10px">${qs.map((_, j) => `<i class="${st.res[j] ? "ok" : "ko"}"></i>`).join("")}</div>
      ${wrong.length ? `<div class="section-title">Rever os erros (${wrong.length})</div><div class="review">${wrong.map((q) => `
        <div class="item"><div class="q">${inline(q.q)}</div>
        <p>A tua resposta: ${inline(q.opts[q.chosen].text)}</p>
        <p>Resposta correta: <strong>${inline(q.opts.find((o) => o.correct).text)}</strong></p>
        <p>${inline(q.e)}</p></div>`).join("")}</div>` : `<p class="lead">Sem erros. Perfeito!</p>`}
      <div class="actions"><button class="btn" id="again">Repetir o teste</button>
        <a class="btn ghost" href="#/s/${s.id}">Voltar a ${esc(s.name)}</a></div>
    </section></main>${footer()}`;
    document.getElementById("again").addEventListener("click", () => runTest(s, t, tdata, unitIds, pool));
    window.scrollTo({ top: 0 });
  }

  render();
}

/* ---------------- router ---------------- */
async function route() {
  clearTimer();
  const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  try {
    if (parts[0] === "s" && parts[1]) {
      if (parts[2] === "u" && parts[3]) await viewUnit(parts[1], parts[3]);
      else if (parts[2] === "t" && parts[3]) await viewTestIntro(parts[1], parts[3]);
      else await viewSubject(parts[1]);
    } else await viewHome();
  } catch (err) {
    console.error(err);
    app.innerHTML = `${topbar()}<main class="wrap"><section class="panel"><h1>Ups! Algo correu mal.</h1><p class="lead">Não foi possível carregar o conteúdo. Tenta recarregar a página.</p><a class="btn" href="#/">Voltar ao início</a></section></main>`;
  }
  window.scrollTo({ top: 0 });
}
window.addEventListener("hashchange", route);
route();
flush().catch(() => {});
