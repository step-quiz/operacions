# PENDING.md — open work and open decisions (operacions)

Single entry point for a cold-start agent: everything still to build and every decision still owed by David,
as of **2026-12-01** (after decision 54, the review «Resolució pas a pas: propostes»). Each item points to the document that holds the detail;
where this file and a state document disagree, the state document wins (it records later decisions).
Update this file in the same commit as any change that closes, adds or reorders an item.

Working rules that apply to every item (from `CLAUDE.md` and David's standing preferences): speak Catalan to
David; agent-facing MD in English; step by step, human in the loop; for ≥ 5 decision points use a review
artifact with autosave; ask (question dialog) before opening and before merging each PR; never put
«[skip ci]», «[ci skip]» or «[cf-pages-skip]» in a commit message; run the repo tests before delivering.
**After every PR merge (David, 2026-12-02), end the message with a separate «Tasques pendents» block: the ordered
list of what is still to do (from this file), the next item first. Never bury the next task inside a long answer.**
UX priority devices: touch Chromebook (1366×768), Lenovo laptop, Android tablet, iPad (1024×768, 820×1180);
the phone comes last.

## 1. Roadmap deliveries not started (`docs/activitats/STATE.md`, «Pending items»)

Order is David's; he may reorder («Item order: free to change»). Each new page follows «How an activity is
built» in `docs/activitats/STATE.md` (theme class, CSS chain, index entry, `js/exercise-codes.js`, sitemap,
`tests/run-all.js`, README/CONTRIBUTING/PROJECTS-TECHNICAL-REFERENCE/STATE). Batxillerat pages: no code.

| # | Item | David's words | What it is |
|---|---|---|---|
| ~~18~~ | ~~Integrals, wave 2~~ | — | **DONE 2026-11-21** (agent A): `integrals.html?tipus=quasi`, `js/integrals/quasi-bank.js`; see `docs/activitats/STATE.md`. Waves 1, 3, 4 only if David asks. |
| ~~19~~ | ~~Estudi d'una funció~~ | — | **DONE 2026-11-21** (agent A): `estudi-funcio.html` (`?funcions=polinomiques`, `racionals` or `pau`), shared widgets `js/passos/taula-signes.js` (sign table, field type `taula`) and `js/passos/esbos-funcio.js` (sketch, ported from `step-quiz/pau`); #22 can reuse the sign table. See `docs/activitats/STATE.md`. |
| ~~20~~ | ~~Binomial~~ | — | **DONE 2026-11-21** (agent A): `binomial.html` (`?tipus=exacte`, `directe` or `contrari`), `js/binomial/`; `pas.tolerancia` for decimal fields in `js/passos/correccio.js`. No mean/σ (David, 21/11). See `docs/activitats/STATE.md`. |
| ~~21~~ | ~~Complexos~~ | — | **DONE 2026-11-21** (agent A): the «Potència» tab became two tabs, «Forma polar» and «Potències i arrels» (`complexos.html?pestanya=polar` or `potencies`), `js/complexos/polar*.js`, `pla-complex.js`. See `docs/activitats/STATE.md`. |
| ~~22~~ | ~~Logaritmes i equacions no lineals~~ | — | **DONE 2026-11-21/22** (agent A): 22a `logaritmes.html` block 1 logarithms (Batx, no code, `LG` reserved); 22b block 2 equations (`?tipus=equacions|basiques|mitjanes|irracionals`); 22c quadratic and rational inequalities as new types of `inequacions.html` (`?tipus=no-lineals|segon-grau|racionals|especials`, code IQ; the code's D field tells the type and level, see `js/exercise-codes.js` `ETIQUETES_DIFICULTAT`). See `docs/activitats/STATE.md`. |

**Decisions owed before each of them:** levels, step design, errors, UI. Ask with a review artifact (as for
#16 and #17), not by guessing.

## 2. Leftovers of finished deliveries

| From | Item | Status / decision owed |
|---|---|---|
| ~~#16 Fórmules STEAM~~ | ~~Board stage 2: «Vull més detall»~~ | **DONE 2026-11-22** (decision 22, `docs/pissarra/STATE.md`). |
| #16 Fórmules STEAM | **P2**: the board's flying animation inside the activity (instead of only colouring what moves) | David: «més endavant». Needs an exception to decision 14 (activity and board are independent); ask first. |
| #16 Fórmules STEAM | **E1**: real student errors to add to the error taxonomy | Waiting for David to send cases from class. |
| ~~#17 Inequacions~~ | ~~**U2**: the «Resolució pas a pas» board for first-degree inequalities~~ | **DONE 2026-11-23** (`resolucio.html?activitat=inequacions`, `js/inequacions/resolucio.js`; `docs/pissarra/STATE.md` «Scenario B for `inequacions`»). Waiting for David to try it. |
| #17 Inequacions | U4 listed «llegir 5 > x com x > 5»: the flip is automatic (P4), so the student never types it | Nothing to do unless David wants that step back. |

## 2b. «Cilindres amb un full» (David, 2026-11-23) — ACTIVITY BUILT 2026-11-23; BOARD BUILT 2026-11-24

David's statement: take a 21 cm × 30 cm rectangle (an A4 sheet) and roll it into a cylinder in the two possible
ways; compare the volumes V₁ and V₂. **Decided 2026-11-23 (question dialog):**
- **Model: the side becomes the circumference of the base** (rolling the sheet), not the diameter:
  2πr = 21 → r = 21/(2π), V₁ = π r² h = 21²·30/(4π) ≈ 1 052,8 cm³; V₂ = 30²·21/(4π) ≈ 1 504,0 cm³
  (V₂/V₁ = 30/21: the wider cylinder always holds more). David first wrote «diàmetre»; the agent pointed out
  that rolling makes the side the circumference and he chose that model.
- **Both an activity (scenario A) and a «Resolució pas a pas» board (scenario B)**, like Fórmules STEAM.
- **Sizes:** the first exercise is the A4 sheet (since 2026-11-24 the real DIN A4, 21 × 29,7: with 21 × 30 the litres were 1,0515 and 1,50108, too many 5s, David); the following ones, other rectangles.
- **What is asked at the end:** which cylinder has more volume; both volumes with decimals; and the volumes as
  capacities in **mL**. David's words: «atenció, el Volum es mesura en cm³; la Capacitat es mesura en mL»
  (1 cm³ = 1 mL: the step must say «volum … cm³» and «capacitat … mL», never mix them).
- **Review artifact 2026-11-23** (https://claude.ai/artifact/9cJCDdLY4Xzm86tMfCFz5h, all 11 points answered): per
  cylinder the folding (4 options: circumference, diameter, radius, height; sometimes asked about the height
  side), radius, base area, volume, all written with 2 decimals; then which has more volume and the capacity of
  each in mL. Two levels only (A4; other rectangles). David's error: 2πr² for the circle area. 2n ESO, page
  «Cilindres amb un full», `cilindres.html`, code CF, ESO menu after Àrees i volums. Error propagation studied:
  rounding r and A to 2 decimals → volume off by ≤ 0.32 %, π ≈ 3.14 → ≤ 0.36 %, truncating → ≤ 1.04 %; so each
  step is checked against the student's previous answer (follow-through, `refaPassos`), never a % tolerance on
  the final volume.
- **Board DONE 2026-11-24** (`resolucio.html?activitat=cilindres`, `js/cilindres/resolucio.js`; `docs/pissarra/STATE.md`
  «Scenario B for `cilindres`»): the sheet's sides fly to 2πr and h; «Vull més detall» on the radius. Waiting for
  David to try it.

## 2c. Audit of the rule «hint first, solution on the last attempt» (David, 2026-12-21; opened by S8, found while doing S9)

The rule (`CLAUDE.md`, «Pista primer, solució al darrer intent») is permanent for every operacions activity, but only
Potències levels 4 and 5 implement it. **Existing activities are not changed without David's OK**: each item below is
a proposal to put to him (new wording → sentence-by-sentence review first), not work to start.

| Item | Where | Finding | State |
|---|---|---|---|
| ~~Repte 3 of Potències~~ | `js/potencies/potencies.js` `checkStep` | «Mantissa incorrecta.» / «Exponent incorrecte.» cost no attempt, so the step could be tried without limit | **DONE 2026-12-21** (`tests/potencies-repte3.test.js`) |
| ~~`decimals`~~ | `js/decimals/diners-feedback.js` | Three messages printed the correct cents (SWAP_DIGITS, SMALL_SWAP, EURO_FOR_CENTS) | **DONE 2026-12-22** (texts approved by David in the audit artifact, B6; `tests/decimals.test.js`) |
| ~~`gots-fitxes`~~ | `js/gots-fitxes/passos.js` | The hint for «how many counters to remove» stated the number (levels 2–4), and level 3 named the wrong side | **DONE 2026-12-22** (texts approved by David; `tests/gots-fitxes.test.js`) |
| ~~`percentatges`~~ | `js/percentatges/errors.js` | The fixed examples in ten hints could coincide with the exercise's own numbers and state its result | **DONE 2026-12-22** (David: keep the wording, never use the exercise's numbers: `EXEMPLES_PE` holds several examples per hint and `diagnosticaPE` picks one that shares no number with `dades.evita`) |
| ~~`sistemes-equacions`~~ | `js/sistemes-equacions/sistemes-equacions.js` | «Tria l'altra» gave the answer to the step | **DONE 2026-12-22** (texts approved by David) |
| ~~No solution at the end of the attempts~~ | equacions, enters, enters-ordenar, factoritzar, mcd-mcm, triangle-rectangle, raons-trigonometria, teorema-sin-cos, pla-cartesia | The banner only said «Intents esgotats» | **DONE 2026-12-22**: `acabaPregunta(…, { solucio })` → «Intents esgotats. Solució: …» (never in a level test nor on the last question with the Maryam) |
| A2 generic hint (guia audit v140) | `js/equacions/equacions.js` | A wrong answer that is no catalogued error showed an empty diagnosis | **DONE 2026-12-22 for equacions** (`PISTA_GENERICA`, `js/paraules-maryam.js`; only with `?guia=` and while an attempt remains). Also enters (`js/enters/pistes.js`: every wrong answer has a hint) and the step player (its generic notice, `avisos.generic`). The other controllers Maryam opens (fraccions, potencies, mcd-mcm, sistemes-equacions, triangle-rectangle, llenguatge-algebraic) are a proposal for David, one ZIP per family |
| ~~`enters`~~ | `js/enters/pistes.js` | One recognised error only, and nothing at the end of the attempts | **DONE 2026-12-22** (texts David's, review «Maryam · Textos dels temes nous»; `tests/temes-guia.test.js`) |

Also noted while doing S9 (guia side, not operacions): the Potències board level 4 includes −(−t)ⁿ, which no set asks
(`guia` `OBSERVACIONS.md` S9). Left as it is.

## 2d. Blind review (2026-12-23, artifact «Revisió a cegues: què en penso»): what was left for later

Everything else of that review is done (`PROJECTS-TECHNICAL-REFERENCE.md`, 2026-12-24). Two points wait, by David's answer:

| Item | What | When |
|---|---|---|
| M8 | Accessibility, one mechanical ZIP: `<main>` is missing on 62 of 63 pages; no `h1` in `esglaonar-matriu.html` and `inversa-matriu.html`; accessible names that do not contain the visible label; the link `#torna` of `resolucio.html` without a name; LaTeX inside `aria-label` in `estudi-funcio.html` | after the pilot |
| M4 | On a small phone (375 × 667) the options of `descripcio-grafica.html` and `grafica-i-funcio.html` sit in an inner scroller and only one or two of the four are in view. Tablets and laptops show all four | only if phones become a target |

## 3. «Resolució pas a pas» engine plan (`docs/pissarra/STATE.md`)

| Stage / wave | Content | Status |
|---|---|---|
| Stage 4 | 1r–2n ESO boards: P8 `mcd-mcm`, X1 factor tree, P2 `enters`, P1 `potencies` | **X1 DONE 2026-11-28** (decision 24: `resolucio.html?activitat=factoritzar`, levels 1–3 tree, 4 column), waiting for David to try it. **P8 DONE 2026-11-28** (decision 25: `resolucio.html?activitat=mcd-mcm`, David's Venn method; the activity now has 11 and 13 in question 3 and 20 % coprime pairs, and writes «mcm»), waiting for David to try it. **P2 DONE 2026-11-28** (decision 26: `resolucio.html?activitat=enters`, levels 1–5 the activity's questions, 6–7 powers only on the board), waiting for David to try it. **P1 DONE 2026-11-28** (decision 27: `resolucio.html?activitat=potencies`, seven levels). **Stage 4 complete**; next, stage 6 (needs the meaning of N1, N2, N4, N5, P3, P6, X3 from David) |
| Stage 6 | 3r–4t ESO and Batxillerat (decision 28): E1 `equacions-segon-grau`, E2 `sistemes-equacions`, E3 `radicals`, E4 `raons-trigonometria`, B1 `ruffini`, B4 `complexos` | E1–E3 DONE (decisions 40–42); **E4 DONE 2026-12-01 (decision 53)**. Decision 54: G4 adds right-triangle solving to the E4 «Trigonometria» board; B1 is replaced by A3 (ESO card); B4 `complexos` comes last |
| **Decision 54 queue** (2026-12-01, `docs/pissarra/STATE.md` decision 54) | In this order: ~~O1, O3, O4 cleanup~~ DONE; ~~P1 «Ara busca l'errada» (replaces B4 «Troba l'error»)~~ DONE; ~~A1 equations with denominators~~ DONE 2026-12-02 (levels 4 and 5, activity and board); G1 plane areas; G2 solids with the net; G4 right-triangle levels on the E4 «Trigonometria» board (decision 53); N1 proportionality (X2 + inverse + sharing); then G5 angles, G6 Pythagoras levels 5–6, A2 word problems with the reading phase, A3 polynomial division and Ruffini, A6 sequences, N2 generating fraction, E1 median and quartiles, E2 standard deviation, P2 visual proofs, P3 context level, P4 «Té sentit el resultat?». G7 (sine and cosine rules) to discuss. Each board gets its design review first | **Next: G1** |
| New ideas (decision 23, 2026-11-25) | After stage 4, in this order (David may change it): ~~C1 exercise seed in the link + «Copia l'enllaç»~~ **DONE 2026-11-28 (decision 29)**; ~~B1 «Comprovem-ho» step~~ **DONE 2026-11-28 (decision 30: «Vull comprovar la solució», optional, equacions + inequacions)**; ~~A2 `expressions-algebraiques`~~ **DONE 2026-11-28 (decision 31: one arrow per step, like terms by colour, engine arrows)**; ~~A1 `identitats-notables`~~ **DONE 2026-11-29 (decision 32: four arrows always, then the formula as a shortcut)**; ~~A4 `percentatges` (inverse problem as a level)~~ **DONE 2026-11-29 (decision 33: proportion with cross products, then the index of variation)**; ~~A5 `triangle-rectangle`~~ **DONE 2026-11-30 (decision 34: names then letters, configurable from index.html; level 3 with square-free radicands and ≈)**; ~~A7 `mitjana`~~ **DONE 2026-11-30 (decision 35: the table fills, then the division; weighted compared with the unweighted mean)**; A8 (two independent boards): ~~`recta`~~ **DONE 2026-12-01 (decision 36: increments Δx, Δy and the coordinate formula; n by isolating; Q(0, n))**, ~~`parabola`~~ **DONE 2026-12-01 (decision 37: vertex, the whole table, then the symmetry; points to the grid)**; ~~A9 `logaritmes`~~ **DONE 2026-12-01 (decision 38: the definition and the equations; the properties boards — compute, expand, group — postponed by David)**; ~~B4 «Troba l'error»~~ **REPLACED by P1 of decision 54** (a link to «Localitza l'errada»). Later: C3 portal course filter  Stage 6: ~~E1 `equacions-segon-grau`~~ **DONE 2026-12-01 (decision 39)**; ~~E2 `sistemes-equacions`~~ **DONE 2026-12-01 (decision 41)**; ~~E3 `radicals`~~ **DONE 2026-12-01 (decision 42)**; next in stage 6: E4 `raons-trigonometria`, B1 Ruffini, B4 complexos. | PENDING (design questions before each) |
| Known limits | rotated/skewed SVG travellers; wrapping keyed phrases cross-fade; `fraccions` step heights differ | Documented, no fix planned |

## 4. Fading mode («Esvaïment», `docs/esvaiment/STATE.md`)

| Item | Status |
|---|---|
| Pilot 2 `equacions`: adapter | PENDING (pure engine and characterisation test done) |
| Pilot 3 `fraccions` (addition/subtraction): adapter | PENDING |
| Line in `a/UPSTREAM.md` (another repository) | PENDING |

Decision 54 (P5, 2026-12-01): David does **not** want the fading pilots resumed for now.

## 5. Decisions owed by David (summary)

1. Roadmap 18–22: all done (2026-11-22); new deliveries only if David proposes them.
2. Try the Inequacions board (§2, built 2026-11-23), the «Cilindres amb un full» activity and board (§2b, 2026-11-23/24)
   the factor-tree board (§3, X1, 2026-11-28), the MCD and mcm board (§3, P8), the integers board (§3, P2) and the
   powers board (§3, P1, 2026-11-28).
   Open question from decision 26: add powers to the activity `enters.html` later?
3. Whether to make the exception for P2 (animation inside Fórmules STEAM).
4. Real student error cases for Fórmules STEAM (E1).
5. When to resume the «Resolució pas a pas» stages 4 and 6 and the fading pilots (§3, §4). Decision 23 (2026-11-25):
   stage 4 first, then the new ideas of §3.
6. Stage 6 was redefined on 2026-11-28 (decision 28); the old codes are no longer used. Batxillerat procedures
   already in `step-quiz/pau` are not duplicated here.
7. Decision 54 (2026-12-01): design questions for each board of its queue before building it (A1 done 2026-12-02;
   next: G1 plane areas); G7 (David wants the sine and cosine rules back) to be discussed; E2 level 3 of
   `mitjana` or a new card.
