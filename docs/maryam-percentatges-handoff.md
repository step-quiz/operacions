# Handoff — Maryam's «Percentatges» topic: state of `operacions` (2026-12-14)

Audience: a cold-start Claude instance continuing this work. Read this, then `CLAUDE.md`, `README.md`
and `PROJECTS-TECHNICAL-REFERENCE.md` (changelog at the end).

## 1. Context

- `operacions` = Step Quiz activities, served at `https://step-quiz.net/` (activities) and
  `https://step-quiz.net/resolucio` (worked examples, «Mira com es resol»). Static HTML/CSS/JS, Cloudflare Pages on
  every commit to `main`.
- **Maryam** is the AI tutor in the sibling repo `step-quiz/guia` (guia.step-quiz.net). It opens `operacions`
  activities with `&guia=<token>` (see README «Mode guia»). Today only the topic «Equacions» is wired end to end
  (level test `equacions.html?prova=nivell`, chapter ladder with `formes=`, etc.).
- David (the user, maths teacher) supplied a review artifact, «Maryam · Estratègia de Percentatges», proposing a
  7-step ladder for a new Maryam topic «Percentatges» plus decision points A1–A3, B1–B2, C1–C5, D1–D5, E1.
  **None of those points had been answered when this session ended.** Do not treat them as approved.

## 2. The proposed ladder and where each step lives (verified in code)

| Step | Content | Implementation | Status |
|---|---|---|---|
| 1 | Fraction, decimal, percentage | `operacions/fraccio-decimal-percentatge.html` (`?modalitat=a\|b`, `?nivell=1-3`) | exists |
| 2 | p % of a quantity | `percentatges.html?tipus=calcul` (generator `calcul`) | exists |
| 3 | Increases and decreases (variation index) | `percentatges.html?tipus=variacio` | exists |
| 4 | What percentage a part represents | generator `inversPart`; **`?tipus=part` added this session** | exists |
| 5 | The price before a change | generator `inversPreu`; **`?tipus=preu` added this session** | exists |
| 6 | Chained changes | `percentatges.html?tipus=encadenats` | already existed (the artifact's «habilitat nova» refers to the guia skill graph, not to operacions) |
| 7 | Word problems: discounts, VAT, interest | `step-quiz/repas`, Full 6, block `aplicacions_percentatge` («Descomptes, IVA i interessos», `data/full6-aplicacions_percentatge.js`) | exists |

Each `percentatges.html` type already has its worked example: `resolucio.html?activitat=percentatges&nivell=N`
with N = 1 calcul, 2 variacio, 3 inversPreu, 4 inversPart, 5 encadenats (`js/percentatges/resolucio.js`).
The «Mira com es resol» link inside the activity is chosen per question by its type
(`js/percentatges/percentatges.js`).

`step-quiz/repas` was cloned read-only to `/home/user/step-quiz/repas` only to verify step 7; nothing changed there.

## 3. Change made in `operacions` (branch `claude/wizardly-ptolemy-bt2c7h`)

Problem: `?tipus=invers` picked `inversPreu` or `inversPart` at random, so steps 4 and 5 could not be requested
separately.

- `js/percentatges/math-engine.js` — `TIPUS_PE` gains `preu: ['inversPreu']` and `part: ['inversPart']`.
  `invers` is kept (both, mixed) so existing links keep working. Header comment updated.
- `js/percentatges/percentatges.js` — header comment (`?tipus=` values).
- `js/resolucio/activitats.js` — percentatges `enllac` («Ara fes-ho tu» from the worked example): level 3 → `tipus=preu`,
  level 4 → `tipus=part` (both were `invers`).
- `index.html` — `OPCIONS_ACTIVITAT['percentatges.html']` offers «El preu d'abans» (`preu`), «Quin percentatge
  representa» (`part`) and «Problemes inversos (tots dos)» (`invers`). A unit test requires these values to equal
  `Object.keys(TIPUS_PE)`.
- Decision taken without asking: the new values are **public** (not guia-only like `formes=`), because they are
  harmless and also fix «Ara fes-ho tu» for every user. If David wants them hidden outside guia mode, gate them in
  `percentatges.js` like `formes` in `equacions`.
- Docs: `README.md` (activity paragraph and URL-parameter table), `PROJECTS-TECHNICAL-REFERENCE.md` (changelog row
  2026-12-14).
- Tests: `tests/percentatges.test.js` (§3: `tipusPE('preu'|'part'|'invers', 3)` returns only the expected generators);
  `tests/navegador/prova-pissarra.js` (the activity's «Mira com es resol» link for `tipus=preu` → level 3, `part` → level 4;
  runs only with Playwright). Pitfall: `tests/percentatges.test.js` runs on a seeded RNG (`seed: 2026`) and the
  hand-written diagnosis cases of §3 (e.g. «preu − p») depend on the exact random sequence. The new `tipusPE` checks
  were first placed in §3 and consumed random numbers, which made two §3 cases fail; they now sit at the end of §4.
  Never add RNG-consuming checks before §3.

## 4. Still pending in `operacions` (not started, waits on David's answers)

- `percentatges.html?prova=nivell` — the level test for Maryam's chapter 0 (artifact point B1: 2 problems per step,
  steps 1–6, max 12, stop at the first failed step; step 7 asked to the student). Model it on
  `js/equacions/prova-nivell.js` (`PER_NIVELL`, `continua`, `assolit`), `acabaPregunta(…, { darrera })`,
  `marcaPregunta` in `js/guia.js`, `body.prova-maryam`, and `tests/prova-nivell.test.js` /
  `tests/navegador/prova-nivell.js`. Open issue: step 1 lives in a different page
  (`fraccio-decimal-percentatge.html`), so a single-page test needs a step-1 generator inside `percentatges` or a
  two-page test; ask David.
- Error codes for the teacher analyser (D4: map the 17 `ERRORS_PE` to ~10 Maryam codes) — mostly guia work, but
  `anotaError` tagging lives in `js/passos/joc-passos.js`.
- Everything else in the artifact's «Feina que vindrà després» is in `step-quiz/guia` (`temes.json`,
  `resources.json`, `skills.json`, `errors.json`, `primer-dia.json`, end of season, tests) and out of scope here.

## 5. How to verify

```
node tests/run-all.js
tools/lint/node_modules/.bin/eslint -c tools/lint/eslint.config.mjs .
tools/lint/node_modules/.bin/prettier --check .
```
