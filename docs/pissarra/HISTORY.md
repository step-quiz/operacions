# «Resolució pas a pas»: history (superseded)

History only, for an agent who needs to know why something is the way it is. **Nothing here describes the current
code**: the current state is [`STATE.md`](STATE.md). Moved out of `STATE.md` on 2026-12-01 (decision 53, O4), verbatim.

## The wave plan of 2026-10-27 (superseded by the stages of 2026-11-14 and by decisions 14, 28 and 53)

| Wave | Part | Status |
|---|---|---|
| 0 | Engine ported (`js/pissarra/`, `css/pissarra.css`), demo page `pissarra-demo.html`, tests (`tests/pissarra.test.js`, `tests/navegador/prova-pissarra.js`, `check-repo.js` §9), index button | DONE |
| 1 | Pilot `prioritat` (1r–2n ESO), with the fading mode that is already there | DONE (2026-10-27) as a board inside the activity; REMOVED 2026-11-15 (decision 14); its scenario B DONE 2026-11-16 (decision 19) |
| 2 | `equacions` (1r grau) | DONE (2026-10-27) inside the activity; since 2026-11-15 scenario B (`resolucio.html`) instead. Its fading mode is still pending (see «Wave 2») |
| 3 | `fraccions`: addition/subtraction and product/division | DONE (2026-10-27) inside the activity; REMOVED 2026-11-15 (decision 14); its scenario B DONE 2026-11-15 (decision 18) |
| 4 | `potencies` and `enters` (reuse the pilot) | PENDING |
| 5 | `sistemes-equacions` and `radicals` (3r–4t ESO) | PENDING |
| 6 | Batxillerat: `esglaonar-matriu` → `ruffini` → `complexos` (port `pau`'s `matrius.js` as needed) | PENDING |
| 7 | Optional: `mcd-mcm`, `inversa-matriu`, `derivades`/`integrals` («Mira com es fa») | PENDING |

After wave 1, David tests it with a 1r ESO group before the next waves. Waves 2 and 3 done at his request
(27/10/2026).

## Wave 1: how `prioritat` uses the board (2026-10-27)

- `?pissarra=1` forces «Pas a pas» (like `?esvaiment=1`); the index hides the «Modalitat» row when the
  button is on. The student's interaction is unchanged (tap the operation, choose the result).
- The board has `marc: false` and **one HTML row**: the same «centrat» table as always
  (`Renderer.tableHtml(rows, { claus: true })`), so the student sees exactly the notation they know. Keys:
  token of line r = `r<r>c<c0>x<c1>`; once merged into line r + 1, its copy in line r becomes `s<r>…`; «=» of
  line r = `e<r>`, note = `n<r>`. `Renderer.fusioUltimaLinia(rows)` gives the fusion of the new line
  (the operation's tokens, plus the parentheses that fall, fly into the result; a power is one token).
  Every visible symbol is keyed, so the rows above stay still (no flicker).
- The controller (`pintaPissarra`) animates when the table has exactly one line more than the last one sent to
  the board (a correct step, a worked-example step, the correct step after an error); otherwise it shows the
  table at once (op chosen, red/green marks, the automatic completion after the last attempt). Renders are
  queued so an animation always finishes before the next one; taps on the operations are ignored while the
  board is animating. Speed: 1.6 (≈1.5 s) for the student's own step, 1 for worked/help steps.
- With the keys off (no `?pissarra=1`) the table HTML is byte-identical to before (tested on 2,400 tables).

## Wave 2: how `equacions` uses the board (2026-10-27)

- Refactor first, with a characterisation test: the generators and `determineSteps` moved from the controller
  to the pure `js/equacions/math-engine.js` (`generateEquation(opIndex, {nivell, leftToRight,
  totalOperations})`), the term HTML to `js/equacions/renderer.js`. The fingerprint of 7,200 seeded equations
  (steps and HTML included) was identical to the old code (`e12f22f1`).
- **Bug fixed in the old generator** (no `?nivell=`, the last equation of a session and those from the 7th on):
  the second retry loop of `genLegacy` could end with rC = lA, i.e. «3x + 4 = 3x + 4» (no single solution; the
  activity then asked for «the solution» after «4 = 4» and «0 = 0»). It happened in 0.56 % of the questions;
  comparing 60,000 questions seeded one by one (as fixed sessions do), only those 335 changed. New fingerprint
  `98bae53`; `tests/equacions.test.js` also checks that no equation lacks a single integer solution.
- The history is one HTML row of a frameless board, written since stage 2 with `formules.js` `historial()`
  (`Renderer.historiaNova(eq)`, `Renderer.escriuPas(H, pas, final)`, painter `Renderer.liniaHtml`): every
  correct step appends a line and animates (speed 1.6); the work line (with the input) hides during the
  animation and the next step appears when it ends. Piece ids: `<side><i><piece>` (canonical side even when the
  first line of «b = ax» is shown swapped; pieces s c x n a t m b z), «=» `q`; keys `e<r>k<id>`, copies
  `ec<r>k<id>`. What moves (`Renderer.moviments`, in the `historial()` format):
  distributive → the outer coefficient and the x travel to the x term, the inner number merges into the new
  constant; simplify / group → the joined terms merge into the new one (the first x travels when the new term
  has a coefficient); solve → the x travels, the coefficient and the right number merge into the solution.
  At most 6 pieces per step (≤ 3 terms).
- The fading mode for `equacions` (planned in `docs/esvaiment/STATE.md`) is NOT done: with the index button
  on there are no options (decision 5), so it is a separate feature for the normal links. The pure
  `math-engine.js` it needed now exists.

## Wave 3: how `fraccions` uses the board (2026-10-27)

- No refactor of the generator: the lines depend on the student's answers (the common denominator they chose,
  a simplification in several goes), so the controller builds each line from the values it has just checked
  and the pure `js/fraccions/renderer.js` turns the lines into HTML with keys and says what moves. Without
  `?pissarra=1` the controller writes the lines exactly as before (old code path untouched); fixed sessions
  cannot change (no new `Math.random`, generator untouched).
- The expression is one HTML row of a frameless board, written since stage 2 with `formules.js` `historial()`
  (`Renderer.historiaNova(termes)`, `Renderer.escriuPas(H, termes, pas)`), speed 1.6; while a line
  animates the step panel hides (`quanAcabi`) and the next step (or the «Correcte!» overlay) appears when it
  ends; the first step of an operation also waits until its expression is drawn. Browser-test lesson: the
  activity focuses the first input 50 ms after a step appears, so a test that types at once can put a digit
  in the wrong box (`prova-pissarra.js` §8 waits 100 ms). A line is `{ termes, pas }`: fractions `{n, d}` (`fr: true` writes «n/1» as a fraction, as the old
  inverse did) and signs; the first line ends with «=», the others start with it. Piece ids `<i><piece>`
  (pieces n, d, o), «=» `q`; keys `e<r>k<id>`, copies `ec<r>k<id>`. What moves (`Renderer.moviments`, in the
  `historial()` format: one old piece → `mou`, several → `fusiona`): `amplia` → each fraction
  travels and changes into its equivalent; `inverteix` → the first fraction travels, «:» becomes «·», the
  numerator and denominator of the second cross; `opera` (sum, difference or product) → numerators and sign
  merge into the new numerator, denominators into the new denominator; `simplifica` → the fraction travels and
  changes. When the result is an integer, everything merges into it. At most 5 pieces per step.
- `tests/fraccions.test.js`: 6,000 operations solved along random paths (equal or different denominators, any
  common multiple, product, division, simplification in one or two goes, integer results, the irreducible
  result at once): about 14,800 animations pass the script check, every line shown has the value of the
  operation, without keys the HTML of each line is the old one (since stage 2 with the common battery
  `tests/pissarra-activitat.js`).
- The fading mode for `fraccions` (planned in `docs/esvaiment/STATE.md`) is NOT done, for the same reason as
  `equacions` (decision 5).

## Stage 3, part 1: «Vull més detall» in `equacions` (2026-11-15) — SUPERSEDED the same day

Kept for the record: it was never published (commit `3a56563` on the branch). Decision 14 removed the board from
the activity; the engine pieces (`obre()`, the drawer) and the detail generators moved to scenario B (next section).


- Engine: `H.obre(line, op)` opens a step now and returns `{ escriu, canvia, obre, acaba }` (`acaba` when the
  student answers; the step numbering is settled there); the drawer of an opened step (D2: grey, sunken,
  activity colour on the left edge, 3D tilt on `::before` when it first appears and the layer becomes
  visible, class `pis-vista`); the caption of each sub-step under its line. TeX rows: class `detall`.
- `js/equacions/renderer.js` `detallPas(pas)` (pure): distributive → `c·x + c·n` with negative factors in
  parentheses, `(−2)·x + (−2)·3` (the outer number is spread to both products, its «−» goes with the first);
  joining x terms → `(3 + 2)x`; moving the x terms → «Resta 2x als dos membres» (the 2x spread to its place
  and both new terms), `2x − 2x = 0`, «Sumar 0 no canvia res» (only if something else is on that side);
  moving the numbers → the same with the left number; isolating x → `3x : 3 = 6 : 3` (the divisor spread from
  the coefficient; with −x, from the «−»), `3x : 3 = x`. Joining numbers has no detail. Each generator also
  gives the closing moves (from the last sub-line to the step's line). As in the closed steps, only the
  symbols that do the change fly; the rest of the new line appears. Titles «Detall: …» (the step
  instructions of `group_x`, `group_num`, `solve` are questions, so the drawer gets its own title).
- `escriuPas` carries the detail (`teDetall`; opened when the id is in `oberts`, which only the tests use),
  `obreDetall(H, pas, final)` is what the controller calls when the student asks: all sub-steps are written
  to the history at once and the controller shows them one per click (speed 1); if the student answers
  before seeing them all, the last sub-step is shown without animation and the closing line animates from it.
- Controller: the button «Vull més detall» (then «Continua el detall», hidden when none are left) under the
  step instruction, only with `?pissarra=1` and when the step has detail. With the board on, the button
  always keeps its place (`visibility: hidden` when not available), so the step panel never changes size
  (the first browser run caught it shrinking 37 px during the line animation); free (no attempt or point lost);
  the session history records «Pas k de l'equació (amb detall)»; the verification code is unchanged.
  `.eq-linies > .pis-calaix:last-child` lines read like the work line; once the step is answered, the drawer
  lines turn grey like the rest of the history.
- Tests: `equacions.test.js` §2 gives the common battery a `vista` (`historiaNova(eq, { oberts })`), so it
  checks every detail view with `comprovaDetall` and the all-opened view's lines (2,000 equations, ≈181,000
  true lines, at most 7 moved pieces per step); the evaluator reads `·` and `:`. `pissarra.test.js` §4c tests
  `obre()` and the drawer. Browser §7: «Vull més detall» on every step of two level-3 equations at mobile size
  (one sub-line per click inside the drawer, the button hides, the answer adds one top-level line, full points).

## `resolucio.html` layout (David, 2026-11-24; revised the same day after the UI review)

- Header in the colour of the activity's content block (`tema` in `js/resolucio/activitats.js` → class `tema-…` on
  `<html>`, `css/temes.css`; the lilac `--primary` is now scoped to `<main>`). Buttons: «Ara fes-ho tu»
  highlighted (white background), «← Step Quiz», and «Projectar» last and smaller («Deixa de projectar» while
  active; «Pantalla completa» next to it when needed).
- ≥ 1000 px: two columns as in `pau`'s DEMO pages. Left (sticky): the step caption (↺ / «Pas n de m» · caption /
  «Vull més detall», always 3 lines tall), the player (smaller buttons, speed on the same line, dots full width),
  then the levels and «Un altre exercici». Right: the board with the full window height (`ajustaAlcada` in
  `resolucio.js`). Below 1000 px: levels, caption, board, player (sticky at the bottom, shadow when stuck).
- The board no longer reserves the height of the whole script (trailing empty rows collapse, MOTOR.md §3b), so
  there is no scrollbar until what is written does not fit; `scrollbar-gutter: stable` above 520 px; font ×0.8 in
  windows lower than 750 px.
- Every open detail drawer has «▴ Plega» (fold it from any step; it stays folded). No «fold all» button (David
  said no).
- Footer: the same content as `index.html`, at the end of the page, **not fixed** (as in `pau`).
- Level hover: thick black border drawn as an inset shadow, grey #b3b3b3 background. «Vull més detall» not bold,
  hover = filled purple with a black ring. Projecting: one column, no title, levels, caption or footer; big board.
  `pissarra-demo.html` keeps the old layout (no `dalt`).
