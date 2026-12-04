# 11C Testes — Podemos fazer melhor!

Site estático para aprender e testar Filosofia (e, em breve, Economia A) do 11.º ano.

- `site/` — o site (HTML/CSS/JS sem build).
- `site/data/filosofia/unit-*.json` — cartões de aprendizagem (PT + tradução EN/UK).
- `site/data/filosofia/tests.json` — 3 testes de 30 perguntas.
- Deploy automático para GitHub Pages em cada push para `main`.

Testar localmente: `cd site && python3 -m http.server 8000` e abrir http://localhost:8000
