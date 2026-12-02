# «Resolució pas a pas» (pissarra animada): living state

Agent-facing memory between sessions. English. Update it in the same commit as any change to the feature.
How the engine works: [`MOTOR.md`](MOTOR.md). Where they disagree, this file wins (it records later decisions).

## Status (2026-11-28: two scenarios; B for `equacions`, `fraccions`, `prioritat`, `formules-steam`, `inequacions`, `cilindres`, `factoritzar` (X1), `mcd-mcm` (P8), `enters` (P2) and `potencies` (P1, built, waiting for David; stage 4 complete) published or delivered; a portal at `resolucio.html` opened from the index)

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

**Since 14/11/2026 the plan goes by the stages of the engine review** (David answered 42 points in the review
artifact; decisions below). David asked to go **step by step and human-in-the-loop**: before each stage the agent
says what it will do, after it shows how it turned out, and David tries it before the next one.

| Stage | Points | Status |
|---|---|---|
| 1 | Robustness and visual fidelity: R1 queue with recovery, R2 faithful ghosts, R3 warning boxes per run, R4 nothing changes size, R5 reduced motion and announcement | DONE (2026-11-14) |
| — | C4 keyed SVG elements (David: «implementa-la ja»), with the Pythagoras demo | DONE (2026-11-14) |
| 2 | Common base: A2 pure transition plan (`planifica`), A1 `historial()` for HTML and TeX together with D1 the step tree (detail on demand), A3 common test battery, C1 `reparteix` | DONE (2026-11-14) |
| 3 | «Vull més detall»: D6 pilot `equacions`, then `fraccions` and `prioritat`; D2 accordion, D3, D4 | REFRAMED 2026-11-15 (decisions 14–16): scenario B for `equacions` with the player's «Vull més detall» DONE and published (PR #20). Scenario B for `fraccions` DONE on the branch (decision 18). B for `fraccions` published (PR #21). Scenario B for `prioritat` DONE on the branch (decision 19): stage 3 complete |
| 4 | 1r–2n ESO: P8 `mcd-mcm`, X1 factor tree, P2 `enters`, P1 `potencies` | X1 DONE 2026-11-28 (decision 24, `factoritzar`); P8 DONE 2026-11-28 (decision 25, `mcd-mcm`); P2 DONE 2026-11-28 (decision 26, `enters`); P1 DONE 2026-11-28 (decision 27, `potencies`); **stage 4 complete**, waiting for David to try the boards |
| 5 | Class use: U1 tap to finish + ↺ replay, U3 teacher mode (projector) | DONE 2026-11-16 on the branch (decision 20) |
| 6 | 3r–4t ESO and Batxillerat, **redefined by decision 28** (the old codes N1, N2, N4, N5, P3, P6, X3 were lost): E1 `equacions-segon-grau`, E2 `sistemes-equacions` (reduction and substitution), E3 `radicals`, E4 `raons-trigonometria`, B1 `ruffini`, B4 `complexos`; after the decision-23 queue | PENDING |

## Decisions approved by the user

2026-10-27:
1. The plan above (waves 0–7) and the activity ranking (high fit: mechanical, symbolic, few reasoning;
   not for activities about reading graphs/figures, translating word problems, or choosing options;
   `gots-fitxes` is already manipulative and is not duplicated).
2. **Index button «Activar la resolució pas a pas»**: off by default and then everything works exactly as
   before. When on, the ESO and Batxillerat menus offer only the activities with the animated resolution
   (`pissarra: true` in `index.html` = `SUPORTA_PISSARRA`), and the link carries `pissarra=1`.
   Implementation details (agent): the button stays hidden while no activity has `pissarra: true`; a menu
   with no such activity says «Encara no n'hi ha cap» and disables «Copia»/«Obre»; the state is not
   remembered between visits (off on every load).
3. When the animation appears in an activity: (a) worked examples of the fading mode, (b) a correct step of
   the student; (c) «Mira com es fa» after an error comes later. The student sets the pace; nothing changes
   in questions, scores or codes.
4. The agent creates the PRs and merges them (permission given on 2026-10-27). No proposal for the
   department: David works on this alone.

2026-10-27 (after seeing wave 1 published):
5. **Index with the button on: lilac, no options.** Every blue becomes the equivalent lilac (the palette of
   `prioritat`: `#7c3aed`, hover `#6d28d9`, light `#f5f3ff`; the bluish greys become lilac greys; the shoe
   icon is hue-rotated), and **all configuration options disappear** (sessions, questions, errors, criterion,
   fixed session, fading, difficulty, modality…). The link is only `activity.html?pissarra=1`; the activity
   uses its `APP_CONFIG` defaults. Implemented with `body.resolucio-pas-a-pas` in `index.html`.
6. **All intermediate steps stay written** («vull que tots els passos intermitjos quedin escrits»): every
   step writes a NEW line below and the previous lines stay, as on the classroom board. An existing line may
   only get a mark or the trailing «=» when the next line is written; never transform a line in place.
   This is a general rule for every procedure of this repository (the demo was rewritten; `prioritat`'s
   table already worked this way). Tool: `formules.js` `historial()` (formerly `linies()`, still an alias).

2026-11-14 (engine review artifact, 42 points; letters = groups R robustness, A architecture, U use in class,
C new capabilities, P planned activities, X existing activities, N new activities, D detail on demand):
7. **Approved**: R1–R5, A1–A4, U1, U3, C1–C3, P1–P9, X1–X3, N1–N6, D1–D4, D6. **Rejected**: U2 adaptive speed
   (fixed speed), U4 generic «Mira com es fa» after an error (this cancels plan item (c) of 27/10), C5 dragging
   symbols, D5 automatic opening of the detail (**detail only on demand**). P9 (derivatives and integrals,
   «Mira com es fa») stays approved and will use the teacher-mode player and scripts (U3), not U4.
8. **No resizing** (R4): «no m'agrada que la taula o cap subfinestra s'eixampli i canviï la mida, perquè per a un
   humà és un mareig». General rule for every activity.
9. **Colour with restraint** (C3): colours only where they mean something, few marks at a time, no «festa de
   colors» that makes students think they are watching cartoons.
10. **Detail on demand** («Vull més detall», David's proposal of 14/11): a step can open into sub-steps
    (1, 2, 3, 4 → 1, 2a, 2b, 2c, 3, 4) with the same start and end; the accordion sits on a grey background with
    a small 3D effect (D2; mock-up in the review artifact); in the activities the student watches the detailed
    step and then answers (D3 option (a)); asking is free and marked in the session history, the verification
    code does not change (D4); pilot `equacions`.
11. Activity notes: P4 reduction first, always the same algorithm (equation 1 times the coefficient of
    equation 2, equation 2 times the opposite of the coefficient of equation 1, add; always x is
    eliminated, confirmed by David on 14/11); P5 one column per step by default, two times (multiply, add) with more
    detail; P7 the new matrix to the right with «~», algorithm from `js/esglaonar-matriu/esglaonar-matriu.js`;
    X2 both methods (reduction to the unit and a/b = c/x → a·x = b·c); N3 for incomplete equations the student
    chooses the short path or the formula; N4 a separate activity; N6 when a limit ends as k/0, decide the sign
    of each one-sided limit; A4 David will give access to `step-quiz/pau`.

2026-11-15 (start of stage 3):
12. **D3, how far the detail goes in an activity: up to just before the answer.** The sub-steps are written
    but not the line with the answer: the student still does the last computation (e.g. 2·3 = 6), answers,
    and then the step's line is written from the last line of the detail.
13. The player's «Vull més detall» button comes **after** `equacions` (the demo keeps its provisional
    checkbox until then).

2026-11-15 (after seeing «Vull més detall» inside the activity: «no ens hem entès»):
14. **Two independent scenarios.** **A**: the student does the exercise — the activity as always, with **no
    board** (also with an old `?pissarra=1` link). **B**: the student watches an exercise being solved, step by
    step («com si fos graspable-math però sense interactuar»): `resolucio.html?activitat=…`. The index button
    «Activar la resolució pas a pas» leads to B. Links between them: A → B «Mira com es resol» (a new tab, same
    level, a similar exercise) and B → A «Ara fes-ho tu». This **supersedes** decision 3 (the animation inside
    the activity: worked examples, the student's correct steps) and decisions 12–13 (detail inside the
    activity; the player's button after `equacions`): the work of stage 3 part 1 was reused for B.
15. **Detail in B, after seeing the step** (D2 as approved): «Vull més detall» next to the caption; the step's
    line goes down in grey as the target and the sub-steps are written above it in the drawer, one per «Pas
    següent»; «Menys detall» folds it.
16. `prioritat` and `fraccions` lose the board now; until they have their B, the index offers only `equacions`
    (since decision 18, also `fraccions`).
18. **Scenario B for `fraccions`** (2026-11-15, dialog): `fraccions` before `prioritat`; the board in TeX like
    `equacions` (not the activity's HTML); «Vull més detall» on the common denominator, simplifying and dividing
    (not on operating); the lcm is found by **trying the multiples of the larger denominator** (6 and 9: 9, 18).
17. The name «Resolució pas a pas» belongs to B only (2026-11-15). In A, the `equacions.html` subtitle is
    «Resol-la pas a pas» (it was «Resolució pas a pas» since 2026-10-18 and read as if A had the board) and
    the `prioritat.html` steps box is labelled «Passos de l'operació» for screen readers. On 2026-11-16 (David)
    the same for agent A's `equacions-segon-grau.html`: its subtitle is «Resol-la pas a pas».
19. **Scenario B for `prioritat`** (2026-11-15, dialog; built 2026-11-16): the board is the activity's
    **centred table** (`js/prioritat/renderer.js` with `claus`, `fusioUltimaLinia`, `copiesUltimaLinia`: an
    HTML row via `historial({ pinta, envolta })`), **one operation per step** with a caption that says why it
    goes first («Primer el parèntesi: 3 + 4 = 7.»); «Vull més detall» = **«per què aquesta operació»**: one
    sub-step that marks the operation due (class `dest`/a mark) and states the rule (parentheses → powers →
    · : → + −, left to right), then `D.acaba` computes it (no detail for powers); **5 levels**: products and
    sums (generator levels 0–2), left to right (3), powers (4–5), parentheses (6–8), everything (9). Same
    pattern as `fraccions`: `js/prioritat/resolucio.js`, registry, `SUPORTA_PISSARRA`, `pissarra: true`,
    «Mira com es resol» in `prioritat.html` (roadmap item 14, E2, may extend `prioritat`: see `docs/activitats/STATE.md`).
20. **Stage 5, class use** (2026-11-16, dialog): U1 = tapping the board (or Space) while a step animates
    **finishes it at once** (`pissarra.afanya()`: pending waits resolve, running animations `finish()`, the rest
    of the phases last 1 ms); a small **↺ next to «Pas 3 de 5»** replays the current step (`repeteix()`).
    U3 = **«Mode professor» button** in `resolucio.html` (also `?professor=1`): big board (`--pis-escala: 1.8`
    read by `ajusta()`), no header, levels or captions; fullscreen when entered with the button (a URL entry
    shows «Pantalla completa»); arrows, Space and a presenter remote (PageUp/PageDown; while a step animates,
    «next» finishes it first). Not chosen: the teacher typing the exercise.
21. **Scenario B for `formules-steam`** (roadmap delivery 16, review artifact and dialog of 2026-11-17): David
    wants the board **now, gradually** («a poc a poc»). Stage 1 (DONE on the branch 2026-11-17): the same order as
    the activity — always a context (the first caption is the problem), numbers first, then the same operations
    with letters; flipping the equality is a step of its own; the unit computed with the units as letters. No
    detail on demand yet (a later stage: e.g. the operation written on both members before simplifying).

22. **Detail on demand in `formules-steam`, and the inequalities board** (review artifact «Pissarres pendents»,
    2026-11-22): first the detail of Fórmules STEAM, then the board of first-degree inequalities, **one delivery
    at a time, step by step, human in the loop** (David tries each before the next). FS detail (B1–B4): on every
    isolating operation, also with letters; two sub-steps (the operation on both members; what cancels, struck
    with `\cancel`) and the step line; the root: √(v²) = √(…); the value: one operation per sub-step when there are
    two or more. Inequalities (C1–C7, next delivery): first degree only, the 4 levels; same captions and order as
    the `equacions` board (reuse its engine, DRY); dividing by a negative: the caption says «el signe de
    desigualtat canvia» (never «es gira»: David finds it childish), highlighted in another colour; 4 > x → x < 4 as
    a step of its own (students write it wrong); two final steps, the number line (SVG) and the interval; the
    `equacions` detail plus dividing by a negative; «Mira com es resol» / «Ara fes-ho tu» and the index icon.
    **Both done**: FS detail 2026-11-22 (agent A), inequalities board 2026-11-23 (section «Scenario B for
    `inequacions`» below).

23. **New board ideas** (review artifact «Idees per a Resolució pas a pas», https://claude.ai/artifact/EZr2YnUFQPL1AFz6vDHS2T,
    2026-11-25, all 20 points answered). **Order (D1): stage 4 first, as planned** (P8 `mcd-mcm`, X1 factor tree,
    P2 `enters`, P1 `potencies`); then the approved ideas in this order, which David may change: C1, B1, A2, A1, A4,
    A5, A7, A8, A9, B4. Each one still gets its own design questions (levels, steps, errors, UI) before it is built.
    **Approved:**
    - A1 `identitats-notables`: expand (a ± b)² and (a + b)(a − b) one term per step (square of the first, double
      product, square of the second), and factorise back; detail on demand on the double product (the usual error
      is forgetting it).
    - A2 `expressions-algebraiques`: the distributive property with one arrow per term (also a minus sign before the
      bracket), then collect like terms marked with the same colour (C3 restraint). A preparation for `equacions`.
    - A4 `percentatges`: increases and discounts with the multiplier (−20 % → 0,80); **the inverse problem (dividing
      by the multiplier) is a level of its own** (David).
    - A5 `triangle-rectangle` (Pythagoras): build on the engine's Pythagoras demo (keyed SVG elements, C4): the
      triangle's sides fly into the formula, then isolate the hypotenuse or a leg.
    - A7 `mitjana`: the frequency table fills column by column (x·f), sum, divide; no resizing (R4). **The context is
      always a student's term mark** (David): «Calcular la nota mitjana del trimestre», or for the weighted mean
      «… on cada examen o treball té un pes diferent en %».
    - A8 `recta` and `parabola`: **two independent boards** (David), two portal cards: the line through two points
      (slope m = Δy/Δx with the slope triangle drawn, then n) and the vertex of the parabola (x_v = −b/2a, then
      the table of values around it).
    - A9 `logaritmes` (Batxillerat, no code): the properties applied one per step, and exponential equations by
      writing both members with the same base.
    - B1 «Comprovem-ho»: a final step in `equacions`, `inequacions` and (when built) `sistemes-equacions` that
      substitutes the solution into the original equation; whether fixed or a «Vull més detall», ask when built.
    - B4 «Troba l'error»: the board solves an exercise with wrong step(s) taken from the activity's error taxonomy.
      **David's conditions:** the student must know beforehand that there is an error, or two, or three, and that he
      has to find them; **the student marks physically where he thinks the error is** (touch on tablets and touch
      Chromebooks; a mouse click otherwise; the agent adds keyboard access). Pilot: `equacions`. Not U4 (rejected).
      Design to be reviewed with David before building.
    - C1 a seed in the link (`&exercici=…`) and a «Copia l'enllaç d'aquest exercici» button on every board, so the
      teacher projects one exercise and the students open exactly the same one. (Not the rejected «the teacher types
      the exercise».)
    **Later:** C3 a course filter (1r–2n, 3r–4t, Batxillerat) on the portal, when it has more cards.
    **Rejected:** A3 `canvi-unitats` scale board, A6 composite figures of `arees-volums`, A10 sine and cosine
    rules, B2 printable worksheet, B3 «Què toca ara?» prediction mode (B stays passive, decision 14), B5 two methods
    side by side, B6 reading captions aloud, C2 a «Mira com es resol» suggestion at the end of an activity session.

24. **X1, the factor-tree board** (review artifact «Pissarra: arbre de factors», https://claude.ai/artifact/JBb6DFKtWVa5F7HnrvhXa2,
    2026-11-28, all 10 points answered; David chose to start stage 4 with X1 instead of P8). A1 it belongs to
    `factoritzar.html` («Descompondre en factors primers», block «Nombres i operacions»; `arbre.html` stays out). A2
    levels 1 «Primers 2, 3 i 5», 2 «També el 7», 3 «També l'11», numbers up to 150 as the activity. B1 the
    «natural» split. **B2 (David: «No», with a comment): the divisibility explanation appears only with «Vull més
    detall»**; the step caption only states the split. B3 primes circled in one colour, in the step that writes them.
    B4 one whole branch before the next, left to right. **B5 also the division in a column, as a level of its own
    that the student chooses** (level 4). **C1 (David: «En parlem», comment «directament en potències»): the leaves
    go straight to the powers** (60 = 2² · 3 · 5) in one step, no 2 · 2 · 3 · 5 line; the agent read this as decided
    and told David in the artifact. **C2 another tree with the same leaves, always on demand** (detail of the last
    step). C3 the `mcd-mcm` board (P8) will start from these trees. Section «Scenario B for `factoritzar`» below.

25. **P8, the MCD and mcm board with David's Venn method** (review artifact «Pissarra: MCD i mcm»,
    https://claude.ai/artifact/Lgg7LrmrGBNXJBEKxynarq, 2026-11-28, all 15 points answered, plus a two-question dialog).
    David's method: with the prime factorisations of n and m, two Venn diagrams that always intersect; in A∩B each
    common prime factor, one by one (no powers); in A\A∩B what is left of n, in B\A∩B what is left of m; if they are
    coprime, a 1 in A∩B. MCD = product of A∩B, mcm = product of A∪B. Answers: **A1 levels N1 primes 2, 3, 5; N2 also 7;
    N3 also 11 and 13; a 20 % of coprime pairs at every level (no level of its own)**; and (dialog) **the activity
    changes the same way** (its question 3 has 11 and 13, 20 % coprime). A2 one step per tree, the tree split by split
    as detail on demand. A3 trees side by side on top, Venn below, sizes reserved from step 1. B1 one step per common
    factor. **B2 used leaves grey and dimmed to 30 %.** B3 one step for what is left of each number. **B4 (David):
    the 1 is a common divisor; caption (dialog: second person) «Escriu un 1 a la intersecció: és l'únic divisor comú
    de l'8 i del 15».** **B5 only two labels on the drawing, «Factors del 60» and «Factors del 90».** **B6 no colour
    (it distracts).** **C1/C2 forced line break: «MCD(60, 90) = 2 · 3 · 5 =» and below «= 30»; results ALWAYS in power
    form** (mcm(60, 90) = 2² · 3² · 5 = 180); the Venn diagram itself has no powers. **C3 «MCD» and «mcm» everywhere in
    the activity** (done: texts, title, banners, theme comment in CONTRIBUTING). C4 no MCD · mcm check. D1 link and a
    shared generator. D2 only two numbers. Section «Scenario B for `mcd-mcm`» below.

26. **P2, the integer operations board** (review artifact «Pissarra: operacions amb enters»,
    https://claude.ai/artifact/ERA4xc2h7xVneuL5BsMfLx, 2026-11-28, all 12 points answered, plus a four-question dialog).
    **A1 (David: «també has de fer potències»)**; dialog: **two new levels, 6 «Potències» (a power alone) and 7
    «Expressions amb potències» (power first); both (−3)² = 9 and −3² = −9; exponent 2 or 3, base −5 to 5; the activity
    `enters.html` does NOT get powers for now.** Levels 1–5 = the activity's question types. **B1 the operation is marked
    on the line above, but the caption does not say why.** B2 one step per operation; sign and value as two sub-steps on
    demand. **B3 (David: «a i b són la mateixa»): removing a parenthesis is its own line** (−12 − (−4) = −12 + 4).
    **B4 captions say only the computation; the rule (same sign / different signs, the larger wins) only in «Vull més
    detall».** B5 a number line in the level-1 detail. B6 exact divisions with the sign rule. C1 new lines start with «=».
    C2 a negative that is not first in parentheses. C3 last line highlighted. D1 link and shared generator. D2
    `enters-ordenar` stays out. Section «Scenario B for `enters`» below. Note: the `prioritat` board already has integer
    levels (6–8, `?nombres=enters`) with a different style (centred table, captions that say why); both stay.

27. **P1, the powers board** (review artifact «Pissarra: potències», https://claude.ai/artifact/Ue2qw4AhpchKGRb454tz8w,
    2026-11-28, all 12 points answered). A1 seven levels, one per exercise type of the five challenges: 1 product,
    2 quotient, 3 power of a power, 4 negative base, 5 scientific notation, 6 zero and negative exponent, 7 operations
    in scientific notation. **A2 (David): all at once**, not in two deliveries. B1 lines 2³ · 2⁴ / = 2^(3+4) / = 2⁷; B2
    detail = the factors written (product), the fraction with cancelled factors (quotient, B3 «:» in the main line),
    the power repeated (power of a power). **B4 (David): it ends at the power (2⁷), never the value 128, because the
    point is the properties.** **C1 (David): highlight which is the base and which the exponent, and whether there is
    an opposite; include −3⁵ (base 3) and −(−3)⁵ (base −3)** — done with marks (base cami0 blue, exponent cami1 pink,
    the outer minus menys red) and the opposite as its own step; −(−t)ⁿ is board-only. **D1 (David): what matters is
    that the comma moves through the decimal system as many places as the exponent; a «zoom» on the digits while it
    moves, then back to natural size** — done with a big digits row (one jump per step, jumps counted) that shrinks at
    the final step. D2 mantissas, powers of 10, adjust (three steps). E1 7⁰ = 1 (detail 7³ : 7³), 2⁻³ = 1/2³ = 1/8,
    (2/3)⁻² = (3/2)² = 9/4, properties with negative exponents. F1 captions only the computation, the rule in the
    detail. F2 link per challenge and shared generators. Section «Scenario B for `potencies`» below.

## Technical decisions (agent)

- **ES modules, not the `pau` IIFEs.** This repository forbids shared globals (`tests/check-repo.js` §7) and
  Prettier formats `js/`, so the files cannot be byte-identical to `pau` anyway. Origin commit noted in
  `MOTOR.md` §7 for future syncs.
- **Board as a component.** `Motor.inicia` (page builder, editor, address) is not ported; activities embed
  `creaPissarra` in their own panel. The player (`creaReproductor`) is optional (the demo uses it; an
  activity may drive `seguent()` itself).
- **Width-only font fit**; the activity decides the board's height (CSS `max-height` → own scroll bar).
- **KaTeX lazily** (`carregaKatex()`), so a page without `?pissarra=1` loads nothing new; `css/pissarra.css`
  is linked always (all classes are `pis-` scoped: no visual change).
- **URL parameter `pissarra=1`** (not `modalitat`, which already means «Pas a pas» in `prioritat`; not
  `esvaiment`). The code (`EE`, results) does not record the mode: it is only visual.
- **Tests without dependencies in CI.** The Node test loads the vendored KaTeX to check every formula
  renders; the Playwright test runs locally / in the cloud sandbox and exits 0 when Playwright is missing
  (GitHub Actions only has Node).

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

## Accumulating lines (2026-10-27, after decision 6)

- `linies(g, primeraFila)` (since stage 2 an alias of `historial(g, {fila})`) writes line r in row
  `primeraFila + r`. Pieces `P(id, tex, marca)`,
  `grup(peces, marca)`, `fraccio(num, den)`. A new line declares what comes from the previous one:
  `mou` (travels, may change, e.g. «+3» → «−3»), `fusiona` (several fly into one). Keys:
  `L<r>k<id>`; once a piece has gone down, its copy in line r is `Lc<r>k<id>`.
- Engine support: `pas.copia = {new: old}` (the copy is shown in place the whole time while the original
  flies; a copy pairs with its original without using it up); rows whose HTML is equal except for the keys
  stay still (no cross-fade, no flicker of fraction bars); other rows cross-fade without the mid-way dip
  (the new one appears before the old one leaves). `prioritat` uses `copia` too
  (`Renderer.copiesUltimaLinia`).
- Rows have a little more vertical padding (`.pis-fila` 0.3em) so stacked fractions do not touch.
- The board reserves the height of all the lines of a script from the first step (rows used later keep
  their height, as in `pau`): nothing jumps while lines are added.

## Stage 1 and C4: how they were done (2026-11-14)

- **R1** `encua(pas, {anima, velocitat})` + `enAcabar()` in `pissarra.js`; the controllers of `prioritat`,
  `equacions` and `fraccions` lost their own `cuaPissarra`. Before, one rejected promise blocked the chain for
  good (verified: one injected exception left `equacions` with the work line hidden forever).
- **R2** `fantasma()` copies `ESTILS_CAIXA` from the computed style; a box that is not `inline` and whose size
  comes from its place gets the original's width and height (inline boxes are left alone: making them
  inline-block would move them off the baseline).
- **R3** `trossosDeFusio()`: the sources of a fusion go into one box only if the union (with its 4 px margin)
  covers no other keyed symbol.
- **R4** `prioritat`: every operator and power sits in a box the size of a button (`span.tok-lloc` vs
  `button.tok-btn`, same min-width/padding/border; note `font: inherit` resets `line-height`, so it is set again
  after it) and the last line has an invisible «=» cell (`td.igual.reserva`), so the table width never changes
  (it went 155 → 114 → 167 px in one step). `equacions` and `fraccions` keep the work panel's height while the
  line animates (`min-height`, released when the next step shows).
- **R5** reduced motion → `fonAlLloc()` (no ghosts; changed rows fade in over the old ones); `pas.anunci` →
  `.pis-anunci` (aria-live, visually hidden); the three controllers send «Línia nova: …» (`Strings.toText`,
  `Renderer.textLinia`).
- **C4** an element of an SVG row with `data-k` gets a ghost that carries its own `<svg>` (viewBox = its bbox,
  same size as its screen rect, no `katex` class); sizes compare by `midaVisual()` (font size × screen CTM scale).
  `linies()` gained `extra` and `L.clau(r, id)` for symbols from outside the lines; demo `pitagores`.

## Stage 2: how it was done (2026-11-14)

- **A2** `js/pissarra/pla.js` `planifica(keysA, keysB, pas)` (pure): the pairing that used to live inside
  `transicio()`. `transicio()` only measures and draws the plan; no visible change. Unit tests in Node
  (`pissarra.test.js` §4b).
- **C1** `pas.reparteix = {old: [news]}`: each new key pairs with the old one, so `transicio()` makes one
  ghost per destination with no other change (the loop over `parelles` already cloned the old element per
  pair). The old symbol is used up (it cannot also merge or be renamed) but a copy of it (`copia`) can stay.
  Rules in `comprovaGuio`. A destination may also be a fusion target (in the demo the 2 flies to the 6 while
  the 3 merges into it).
- **A1** `formules.js` `historial(g, {fila, prefix, pinta, envolta, oberts})`: one engine for the lines that stay
  written. `pintaTex` is the default painter (what `linies()` did); an activity passes its own HTML painter
  `(line, clauDe, classe) → html` and `envolta` (all lines in one row). Line classes belong to the history
  (`classe`, `classeAnterior`, `final`). `escriu` returns the step, so the controllers of `equacions` and
  `fraccions` only queue it (`pintaPas`). Their renderers lost `baixades`, `historiaHtml` and
  `animacioUltimaLinia` (≈60 lines each); `moviments` now returns `{mou, fusiona}`. Without keys the HTML is
  byte-identical (tested on 2,000 equations and 6,000 operations). Keys changed from `e<r>L0x`/`f<r>…` to
  `e<r>kL0x`/`ec<r>k…` (nothing outside the renderers depends on them).
- **D1** detail on demand in `historial()` (MOTOR.md §3b): `detall: D => {…}` on a step, `D.acaba()` writes the
  closed line (so the invariant holds by construction), ids numbered as in the closed view, metadata `id`,
  `pare`, `pares`, `tanca`, `teDetall`, `estat`. `comprovaDetall` (comprova.js) opens each step (nested ones
  inside their parent) and all at once and compares the boards level by level. Demo `parentesis`
  (2(x + 3) = 14): 6 steps closed, 10 with details on steps 2 (distributive, the 2 spread to both terms),
  3 (subtract 6 from both sides, 6 − 6 = 0, adding 0 changes nothing) and 5 (divide both sides by 2, simplify);
  provisional checkbox «Mostra'l amb tot el detall» (`?detall=1`) on the demo page until stage 3.
- **A3** `tests/pissarra-activitat.js` `provaActivitat`: the common battery (script check, at least one and at
  most `maxPeces` moved pieces per step, truth of every line of every step, classic HTML without keys, every
  detail view). `equacions.test.js` §2 and `fraccions.test.js` use it; `pissarra.test.js` §4c runs it on the
  demo with detail.
- Lesson: the first nested-detail test failed because a sub-step both merged and moved the same piece —
  `comprovaGuio` caught the script error, as intended; and «a detail adds a step» has to count all
  descendants (`pares`), not only direct children, when nested details are open.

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

## Two scenarios: how B was built (2026-11-15)

- **A, the activities**: `prioritat.js`, `equacions.js` and `fraccions.js` no longer import `js/pissarra/`
  (check-repo §9 forbids it); `?pissarra=1` is ignored (prioritat no longer forces «Pas a pas» with it). The pages
  no longer link `css/pissarra.css`. `equacions.html` has «Mira com es resol una equació com aquesta ↗»
  (`#mira-com`, `target="_blank"`): level = `?nivell=` if 1–3, otherwise the one that fits the session progress
  (1 + ⌊3 · operation / total⌋). Kept, unused, for the future B of those activities: `js/prioritat/renderer.js`
  keyed table (`claus`, `fusioUltimaLinia`, `copiesUltimaLinia`) and `js/fraccions/renderer.js` (HTML history),
  with their tests. `js/equacions/renderer.js` is back to `renderOneToken`/`renderTerms`. (The fractions HTML
  renderer was deleted when B for `fraccions` chose TeX, decision 18.)
- **B, `resolucio.html?activitat=equacions&nivell=n`** (`js/resolucio/resolucio.js`): lilac page (the index's
  palette with the button on), level buttons (the URL keeps the level), «Un altre exercici», «Ara fes-ho tu»
  (`equacions.html?nivell=n`), board `files: 40` with its own scroll bar (`max-height: min(64vh, 620px)`), player
  with keyboard. Without an activity: the list. Registry `js/resolucio/activitats.js` = `SUPORTA_PISSARRA` =
  `pissarra: true` in the index (only `equacions`); index links `resolucio.html?activitat=<page>`.
- **The procedure** `js/equacions/resolucio.js` (pure): `exercici(nivell)` = `MathEngine.generateEquation(0,
  { nivell })`; `passos(eq, { oberts })` = `historial(g, { prefix: 'E', pinta: pintaTex, oberts, objectiu: true })`
  with one TeX line per row; captions «Resol l'equació …», the activity's instructions for distributive and
  simplify steps, «Passa els termes amb x a l'esquerra», «Passa els nombres a la dreta», «Aïlla la x: divideix b
  entre a», and «La solució és x = …» on the last step; the closing sub-step of a detail says the computation
  («Fes la multiplicació: (−2) · 3 = −6», «Fes la suma…», «Fes el càlcul…», «Fes la divisió…»). `files(eq)` = all
  lines with every step opened (at most 22 seen).
- **Engine**: permanent line keys `<prefix><ID>k<piece>` (no more copy keys `…c<r>k…`); `planifica` treats a
  source that stays as a copy flight and gives merge ghosts (`volades`) for fusions from sources that stay and for
  moves into a key that was already there; `transicio` animates `volades` (and includes them in the warning
  boxes); `comprovaGuio` rules relaxed accordingly (sources in A, targets in B; a disappearing source used once);
  `historial({ objectiu })`: the grey target; `pissarra.canviaGuio(nous, i, { senseVols })`; the player's
  `detall` option and `carrega()`; CSS `.pis-fila.objectiu`, `.pis-detall-boto`, smaller dots for sub-steps,
  TeX drawer rows with square inner corners (`.pis-fila` has a 10 px radius).
- **Tests**: `equacions.test.js` §2 = scenario B (1,800 equations, ≈200,000 true rows with every detail view,
  KaTeX, second person, `final`); `pissarra.test.js` (permanent keys, copies of sources that stay, merge ghosts,
  the grey target, registry); browser suites rewritten (6 A, 7 B, 8 queue failure on the demo, 9 faithful ghosts
  in B and when a detail opens, 10 prioritat table, 11 reduced motion in B).

## Scenario B for `fraccions`: how it was built (2026-11-15, decision 18)

- `js/fraccions/resolucio.js` (pure): its own generator copying the activity's levels (irreducible fractions
  a/b, 1 ≤ a ≤ 9, 2 ≤ b ≤ 9; level 2 re-checks irreducibility after multiplying a denominator; a subtraction
  with equal fractions becomes a sum, so the result is never 0). `etapes(ex)` = the compact steps
  (`comu`, `opera`, `divideix`, `simplifica`) with their moves and detail; `passos(ex, { oberts })` writes them
  with `historial(g, { prefix: 'F', pinta: pintaTex, oberts, objectiu: true })`.
- Lines are lists of `{ id, t }` and `{ fr: [num, den] }`; chain ids `an ad o bn bd` (operation), `rn rd`
  (operated), `sn sd` (simplified), `q` (the leading «=»). The activity's `fraccions.js` is untouched apart
  from the «Mira com es resol» link (level = the add/sub level 1–3, or 4 for product/division).
- Detail lines that are side computations (`mcm(6, 9) = 18`, `5/6 = (5·3)/(6·3) = 15/18`, `mcd(24, 36) = 12`)
  take numbers from the statement 2–3 lines above: engine extension `'id@k'` in `historial()` (only the
  mapping of old ids changed; `comprovaGuio` already accepted any visible source).
- The inverse in the division detail is always a fraction (1/5 → 5/1), so its denominator has a key to fly to.
- Captions use `\frac` (a `\dfrac` made the caption line too tall); the board uses `\dfrac`. «mcm»/«mcd» are
  `\text{…}` (`textPla` reads them; `\operatorname` is not in its list).
- Tests: `tests/fraccions.test.js` rewritten (levels; 2,400 exercises with every detail view; an exact-rational
  model checks every visible row; a hand-made 5/6 + 7/9 example). Browser: suite 6 checks the link levels,
  suite 7 runs B for both activities on laptop and phone, suite 9 checks faithful ghosts for `id@k` flights.

## Scenario B for `prioritat`: how it was built (2026-11-16, decision 19)

- `js/prioritat/resolucio.js` (pure): `etapes(ex)` from `MathEngine.solve(startLine(toks))`, one per operation;
  `passos()` uses `historial(g, { prefix: 'P', pinta, envolta, calaix, oberts, objectiu: true })` with one board
  row (`files() = 1`): `pinta` draws a `<tr>` (keys `c<c0>x<c1>` per cell, `e` for «=»), `envolta` the
  `<table class="centrat">`. Each step writes the next row and, with `anterior`, gives the previous row its «=»
  and highlights (`dest`) the operation done. The tokens of the operation (and dropped parentheses) fuse into
  the result; the rest of the row appears.
- Detail: `D.canvia(anterior, perQue(...))` (no new row; the grey target row appears below) then `D.acaba` with
  the same fusion. The last operation («Només queda una operació») has no detail. `tests/pissarra-activitat.js`
  exempts such mark-only steps (same `estat` length as the previous step) from «every step moves a piece».
- The old keyed-table helpers of `renderer.js` were deleted (B uses `historial` keys); the activity's
  `tableHtml` is unchanged apart from that. Table CSS for the board: `css/pissarra.css` (`.pis-fila
  table.centrat`, `tr.final`, `tr.pis-objectiu`). Browser: suites 6 (link), 7 (B, laptop and phone, `provaDetall`
  counts the marked operation above the grey row as the detail), 9 (faithful ghosts in the table).
- Fixed 2026-11-16: the ghost of a power (3²) started 1.9 px too high, because the board rule for `<sup>` was
  scoped to `.pis-fila table.centrat` and the ghost flies outside the table; `.pis-fantasma sup` now shares it.
  Suite 9 picks an exercise whose first step is a power, so the check no longer depends on chance.

## Scenario B for `formules-steam`: how stage 1 was built (2026-11-17, decision 21)

- `js/formules-steam/resolucio.js` (pure): `etapes(ex)` → one line per step, except step 1: **step 1 is only the
  problem statement** (`tipus: 'enunciat'`, `linia: null`, caption = the activity's context, no «Aïlla x…», empty
  board; `passos()` emits it with `g.afegeix(text, { id: '1', estat: [] })` and `files()` does not count it;
  David, 2026-11-25), the formula with the data (caption names the formula; nothing flies, the board was empty), one line per
  `aillaPassos` step (caption says what is on the letter's member and what is done to both), `gira` as its own
  step, the value (the numbers fuse into `r`), the unit line (`\text{unitat de } x:` + the last numeric expression
  with each data number turned into its unit, flying from two lines up, `= u`), the result with the unit (class
  `final`), the formula with letters (the data numbers share their letter's id, so each one flies back from the data line, line 0, with `id@k`, and turns into its letter) and the letters steps (last line `final`).
  `exercici(nivell, cas)` reuses `generaPreguntaFS` (same cases, values and levels as the activity).
- Piece ids: every expression node gets a permanent number in a `WeakMap`; `aillaPassos` reuses nodes from one
  step to the next, so the same piece keeps its id on every line; data numbers and units are given their letter's
  number. `a<n>` leaf (letter, number, unit), `s<n>` sign of a term, `p<n>` «·» before a factor, `h<n>` the «·» of
  «½ ·», `e<n>` the exponent, `l<n>`/`r<n>` parentheses (`\Bigl(` when a fraction is inside), `q` «=», `r` result,
  `u` unit. Only the pieces that make the change fly: the leaves (and term signs) that pass to the other member,
  the letter that loses its square, all leaves when flipping, the numbers fused into the value. Max 7 per step.
- No unit line when the expression has a sum with a bare formula number (T = t + 273) or a data value has no
  units (η): the result caption then names the magnitude («La temperatura … es mesura en °C»).
- Algebra changes for this (they also change the activity): `substitueix` marks data numbers with `dada: true`;
  `multiplica` only puts **formula** numbers first, so numbers and letters keep the same order (80000 · 0,02 like
  p · S, 2 · 6 like a · t); `esMeitat` (now exported) ignores a data value 2 (W / 2 is no longer drawn «½ · W»).
- `textPla` learned `\Delta`, `\Omega`, `\eta`, `\circ` (also as a bare exponent, `{}^\circ`), `\Bigl`, `\Bigr`.
  `tests/check-repo.js` §9 reads quoted registry keys (`'formules-steam'`).
- `tests/pissarra-activitat.js` rule 2 («every step moves a piece») skips the step written on an empty board (the one
  after a statement-only step 1).
- Tests: `tests/formules-steam.test.js` suite 3 (30 exercises per case, the shared battery with an own float
  evaluator of both sides with the problem's values, KaTeX, second person, context, `final` rows, same operations
  with numbers and letters, which cases skip the unit line, a hand-made v = Δx / Δt example). Browser: suite 6
  (the link carries the question's level), suite 7 (B at level 4, laptop and phone; `provaDetall` skipped).

## Scenario B for `formules-steam`: stage 2, detail on demand (2026-11-22, decision 22)

- `js/formules-steam/resolucio.js`: every `etapes()` entry may carry `detall: { titol, subpassos, textAcaba, acaba }`
  (same shape as `equacions`); `passos()` writes it with `H.escriu(…, { detall: D => … })`; `files()` counts the
  rows with every step opened. Lines learnt `{ cancel: elements }` (`\cancel{…}`, `textPla` already read it).
- `detallOperacio(p, x, L, R)`: copies of the operated expression get the piece ids with a prefix, `D` on the
  letter's member and `E` on the other one (where it stays): sub-step 1 `reparteix` each leaf to both copies;
  sub-step 2 rewrites the line with the cancelling pieces struck (`mou` id → id); `D.acaba` moves the `E` copies
  to the real ids of the step line. `multiplica` (S = n/d; not for ½ ·), `divideix` (the factors without the letter
  struck in the numerator), `resta`/`suma` (the term and its opposite struck), `arrel` (one sub-step). No detail if
  the operation would move more than 7 pieces (3 leaves), e.g. x₀ with three terms or R of a parallel circuit.
- `detallValor`: `unaOperacio(e)` does the first operation with only numbers (calculator order); every partial
  result must be a short decimal (≤ 4 decimals, ≥ 0), otherwise no detail; one sub-step per operation, the last
  one is `D.acaba` (fuses into `r`).
- **Engine** (`js/pissarra/formules.js`): a reference `id@k` with k ≥ 2 now counts only lines of the same level or
  outside, plus the lines of the detail being closed — not the lines of another opened detail in between (the
  unit line takes its units from `@2`, which must be the same line whether the value step is open or not).
- `tests/pissarra-activitat.js` rule 2 («every step moves a piece») skips the step written on an empty board (the one
  after a statement-only step 1).
- Tests: `tests/formules-steam.test.js` suite 3 gives the battery a `vista` (every view, every row true), a
  hand-made opened example (80 · Δt = (240/Δt) · Δt, struck, 80 · Δt = 240; the division likewise), which step types
  have detail, and detail in the letters part. Browser: suite 7 now runs `provaDetall` for `formules-steam` too.

## Scenario B for `inequacions` (first degree, 2026-11-23, decision 22 C1–C7)

- `js/inequacions/resolucio.js`, exported as **`ResolucioIQ`** (the registry loads `m.ResolucioIQ`): in the test
  harness every module shares one global scope and `Resolucio` is already the `equacions` one, which this module
  imports and reuses (DRY, C2).
- `planteja(ex)` turns the activity's question (`generaPreguntaIQ`, its `dades`) into an `equacions` equation
  (canonical `lA·x + lB = rC·x + rD`, display terms) plus the canonical sign: levels 1–2 `a·x + b ⊙ c` (or
  `b − a·x` when `davant`, now recorded in `dades`), level 3 `p(x + q) ⊙ r·x + t`, level 4 after removing the
  denominators `k1(x + a) ± k2·x ⊙ c·L`. Steps = `MathEngine.determineSteps`; lines = `Resolucio.pecesDe`; moves =
  `moviments`; detail = `detallPas`. Only changes: piece `q` shows the sign; «la igualtat es manté» → «la
  desigualtat es manté»; the solve detail says why the sign keeps or changes; `textAcaba` of the division gives
  the fraction.
- Dividing by a negative (C3): caption «Com que divideixes per un nombre negatiu, el signe de desigualtat canvia»
  (never «es gira»), `mou.q = 'q'` (the sign flies down and changes) and mark `tria` on it; also in the first
  detail sub-step.
- x on the right (levels 1–2, `dreta`): the lines are drawn mirrored (members swapped, sign flipped), so x stays on
  the right as in the activity; captions say «Passa els nombres a l'esquerra»; then «4 > x → x < 4» is a step of
  its own (C4) with the sign marked.
- Level 4: own first step «Treu els denominadors» (numerators and x fly, c → c·L) with a detail (L · each member,
  then `D.acaba` fuses L and the denominator into k1, k2). `maxPeces` 12 because of that `acaba` (11 pieces).
- Fractional solutions (levels 3–4): the number piece of the last line is drawn `\dfrac` (`frac`). A member equal to
  0 (solution 0 at levels 1–2) is piece `R0z` in `equacions`: `ambZero` renames the moves that land on `R0n`.
- Final rows (C5): the number line (`svgRecta` from the activity's `recta` step data, new option `clau` → the
  solution label carries `data-k`, the number flies in) and the interval (the activity's pieces; x and the number
  come from the «x ⊙ s» line with `@2`), `final`. Board number-line styles: `css/pissarra.css` (`.pis-escenari
  .jp-r-*`, `svg.jp-recta-svg` wider).
- Registry entry `inequacions` (levels «Coeficient positiu», «Coeficient negatiu», «Parèntesis», «Denominadors»),
  `SUPORTA_PISSARRA`, `pissarra: true`; the activity links «Mira com es resol una inequació com aquesta» only for
  first degree (not `?tipus=` 2nd degree / rational). `textPla` reads `\in` and `\infty`.
- Tests: `tests/inequacions.test.js` suite 4: the shared battery over 1,600 inequalities with every view; `veritat`
  evaluates both members exactly (BigInt fractions) at s − 1, s, s + 1 against the final `x ⊙ s`, and checks the
  interval; captions, sign mark, mirrored flip, number line, final row, level-4 first step, the activity link.
  Browser: suite 6 (link with level) and suite 7 (level 4 laptop, level 2 phone, every detail).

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

## Audit of 2026-11-24 (David approved all 19 points of the review artifact) — SUPERSEDES the layout section above where they disagree

- **Index (P1):** the toggle «Activar la resolució pas a pas» is gone (it tinted the index lilac, hid the options,
  filtered the menus and left Batxillerat empty). Instead, a lilac link button «Resolució pas a pas»
  (`#btn-resolucio`, `target="_blank"`: David chose a new tab) opens the portal. No `pissarra: true` flags.
- **Portal (P2, P3):** `resolucio.html` without parameters. One card per activity, grouped by block (`TEMES` in
  `js/resolucio/activitats.js`; each section carries `tema-…` so the card uses the block colour): example formula
  (KaTeX, `exemple`), a sentence (`frase`), level chips linking straight to `&nivell=n`, and «Copia l'enllaç»
  (activity link; on failure the button shows the URL). Lilac header (`--rpp` in `css/resolucio.css`).
- **Back arrow (P4):** on a resolution page, «← Resolucions» goes to the portal; the portal's goes to the index.
- **Single list (C1):** `js/resolucio/activitats.js` is the only list; `js/pissarra/mode.js` deleted.
- **Footer (U1):** `css/peu.css`, a floating pill always in view, shared by `index.html` and `resolucio.html`
  (`--peu-reserva` = the space pages leave free at the bottom). Hidden while projecting (David's choice).
- **Level (U2, U3):** a dropdown (listbox) as in the index menus, number badge + name; equations levels got names
  (la x en un costat / als dos costats / amb parèntesis). «Un altre exercici» is a filled action button next to it.
- **Header on phones (U4):** one line: back icon, activity name, «Ara fes-ho tu»; «Projectar» hidden below 700 px.
- **One accent (U5):** the whole resolution page uses the block colour (the lilac `--primary` override in `<main>`
  was removed). **Speed (U6):** three joined buttons 0,6× · 1× · 1,6× (radiogroup) in `reproductor.js`.
  **Hover (U7):** one state everywhere on light surfaces: soft theme background + theme border (+ inset ring).
- **Layout (C4, B1, B2):** CSS only (`css/resolucio.css`, C3): a `100dvh` shell where only the board shrinks, so the
  player never moves between steps (B2: on a tablet the «next» button used to drop 66 px per step); no
  `ajustaAlcada`, no sticky player, no IntersectionObserver. Projecting fills width and height (B1: at ≥ 1000 px
  the board used to shrink to its content, 218 px for a sum of fractions, because the grid's `align-items: start`
  stayed active). Very low windows (≤ 520 px high, < 1000 px wide) scroll with a fixed-height board.
- **Code (C2, C6):** equations export `ajudants` (`pc`, `IGUAL`, `tex`, `ambSigne`, `factor`) used by inequacions;
  `gcd` from `js/utils.js` replaces three local `mcd`. Activity figures/tables moved to `css/pissarra-figures.css`.
- **Not done (C5):** unifying the export names (`Resolucio`, `ResolucioIQ`, `ResolucioCF`) would make two
  `Resolucio` clash in the test loader (`tests/harness.js` runs every module in one scope, and inequacions loads
  equations next to it). Kept as is; documented in `activitats.js`.

## `formules-steam`: subjects instead of difficulty (David, 2026-11-24, after the audit)

- **Reverses the 17/11 decision** «never say which subject a formula belongs to». Every formula in
  `js/formules-steam/cataleg.js` has `materia` (`MATERIES`: `fisica`, `quimica`, `tecnologia`); electricity and
  machines are technology. Four new chemistry formulas (there was none): `concentracio` (c = m/V, g/L), `mols`
  (n = m/M, with a substance per molar mass), `molaritat` (M = n/V, mol/L), `boyle` (p₁·V₁ = p₂·V₂, atm, L).
- **Activity:** `?materia=` filters the cases (`casosFS` in `math-engine.js`); a subject without cases of the level
  falls back to the nearest level. Index: row «Matèria» (`OPCIONS_ACTIVITAT`). «Mira com es resol» opens the same
  formula (`&nivell=<formula id>`).
- **Board page:** the registry entry has `grups` (the subjects) instead of `nivells`; the procedure's `NIVELLS` are
  `[id, nom, materia]` tuples ordered by subject; `exercici(id)` gives that formula with any isolatable letter
  (numbers 1–4 still give a difficulty level, for the tests). `resolucio.js` shows three subject buttons (`.grup`,
  a radiogroup) before the dropdown, which only lists that subject's formulas («Fórmula» label, no number badge);
  URL `&nivell=<id>` or `&grup=<subject>` (portal chips). «Ara fes-ho tu» → `formules-steam.html?materia=…`.
- **Cache (`_headers`):** `Cache-Control: no-cache` for every file (revalidate with ETag; 304 when unchanged) and
  `immutable` for `vendor/` — David's browser kept a mix of old and new files after the deploy.

## Scenario B for `cilindres` (2026-11-24, PENDING §2b)

- `js/cilindres/resolucio.js`, exported as **`ResolucioCF`** (registry loads `m.ResolucioCF`). Levels: 1 the A4
  sheet (21 × 29,7 since 2026-11-24; it was 21 × 30), 2 other sheets, as the activity (`generaPreguntaCF`).
- Row 0: the activity's figure (`svgCilindres(a, b, cil, claus)`: new `claus` option puts `data-k` on the «a cm» and
  «b cm» labels). First caption: the problem (context + question). Per cylinder k: folding line «Cilindre k: 2πr_k
  = c cm   h_k = h cm» (c and h fly from the sheet labels, `@1` for cylinder 1, `@5` for cylinder 2: David's «the
  side flies to the base circumference», like the Pythagoras demo); radius «r_k = c / 2π ≈ r cm» with the only
  detail (decided: «Vull més detall» on the radius): divide both members by 2π (`reparteix` 2 and π to both
  denominators), 2π/2π simplifies, `D.acaba` «Fes la divisió amb la calculadora»; area «A_k = π · r² ≈ A cm²» (r
  flies); volume «V_k = A · h ≈ V cm³» (A flies, h from `hv@3`). Values: the activity's 2-decimal chain.
- Then «V_big cm³ > V_small cm³» (the volumes fly; caption: the one rolled along the longer side holds more) and
  one capacity line per cylinder in mL (David: volume in cm³, capacity in mL), the last `final`.
- **David's corrections (2026-11-24)**, which supersede the two items above where they differ: the figure no longer
  writes «2πr = 21 · h = 30» under each cylinder (also in the activity: it gave the folding answer away); the
  folding line is only «Cilindre k: 2πr_k = c» (no units, no h); «h_k = h» is a line of its own just before the
  volume (h flies from the sheet label); before A₁ and V₁ the general formulas A_base = πr² and V = A_base · h (not
  for cylinder 2); capacities in **litres** (V/1000, all decimals: 1,04098 L and 1,47609 L for the real A4) and a final line
  «L_big / L_small ≈ 1,43» with the percentage (the caption says «gairebé la meitat més» only between 40 % and
  60 %; for A4 it is 42 %, David had guessed «pràcticament un 50 %»); at level 1 the first caption says it is a
  DIN A4. Then (same day) level 1 became the **real DIN A4, 21 × 29,7** (activity and board): with 21 × 30 the
  results had too many 5s (1,0515 L vs 1,50108 L) and could be confused; sizes with a decimal are written with a
  comma (`textCm`, `texCm` in `strings.js`). David chose not to mention √2 (the ratio of the capacities equals the
  ratio of the sides, 29,7/21 ≈ √2). 21 rows with both details open. The activity still asks capacity in mL.
- 16 rows with both details open; `maxPeces` 8. Board styles: `css/pissarra.css` `.pis-escenari .jp-cf-*`;
  cylinder 1 blue (#0369a1) on the board because the board page's theme colour is the purple of cylinder 2.
- Tests: `tests/cilindres.test.js` suite 3 (shared battery over 305 sheets, every view; a float model with r exact,
  A = π·round(r)², V = round(A)·h checks every «=», «≈» (≤ 0.0051) and «>»; verified to catch a wrong area or
  height); browser suites 6 and 7.

## Scenario B for `factoritzar` (X1, 2026-11-28, decision 24)

- `js/factoritzar/resolucio.js`, exported as **`ResolucioFA`**. The activity's maths moved to a pure module,
  `js/factoritzar/math-engine.js` (`isPrime`, `primeFactorization`, `generateNumber`), imported by the game and the
  board (same numbers). `exercici(nivell)`: `generateNumber(nivell − 1)`, retried until level 2 has a 7 and level 3
  an 11; level 4 (column) any of the three pools.
- **One HTML row** (`historial` with `pinta` + `envolta`, like `prioritat`). Tree levels: each line is a piece of
  the tree (the root, or one split into two children); `envolta` draws every `<g>` piece inside one `<svg>` whose
  viewBox is the **whole final tree from step 1** (R4), width in `em` (`w/20 em`, so teacher mode scales it);
  drawers and the result line go below the SVG. Numbers are `<text data-k>`: the parent's number spreads
  (`reparteix`) to both children; primes are circled (`.jp-fa-cercle`) in the split that writes them, and the
  caption says so. While a split is detailed, its piece of the tree is the grey target (`pis-objectiu`).
- **Natural split** (`parteix`): a times-table product with both factors ≤ 10 (the most equal pair: 60 = 6 · 10,
  56 = 7 · 8), the 11 table up to 11 · 12, ends in 0 (n/10 · 10), ends in 5 (5 · n/5), else the smallest prime.
  Children ordered small to large. Order: depth-first, left branch first.
- **Detail** (B2): per split, the reason and the computation in the drawer: «El 60 és a la taula del 6: 6 · 10 =
  60», «acaba en 0 / en 5 / en xifra parella … 98 : 2 = 49», for 3 two sub-steps (the number spreads into its digits
  and their sum, then the division), for 7 and 11 «Prova de dividir … la divisió és exacta»; `D.acaba` flies the
  two factors from the sub-line into the tree. Last step (C2, only if n has another first split): a small second
  tree in the drawer (`unAltre`), and the result's powers are fused from its leaves.
- **Drawer titles and sub-step captions are plain text** (Unicode «·», no `$…$`): the drawer of an HTML row is
  escaped, not rendered by KaTeX (the side caption of a top-level step still uses `$…$`). Titles: «Per què es pot
  partir el 60», «Per què es pot dividir el 60 entre 2», «Un altre arbre del 60».
- **Result** (C1): `n = 2² · 3 · 5`, pieces `p<prime>` fused directly from the leaves with that prime
  (`maxPeces` 8: 128 has 7 leaves), class `final`.
- **Column** (level 4, B5): CSS grid rows `n | p` with fixed column widths (rows above and below a drawer stay
  aligned); each step writes the quotient below and adds the divisor to the row above with `anterior` (always the
  smallest prime; a prime divides by itself down to 1); detail as above; the result is fused from the divisors.
- Moves between lines that are not consecutive use **absolute keys** through `extra` (`L<step id>k<piece>`), because
  `id@k` inside a sub-step counts the lines of other open details too.
- Every line carries `data-eq` (the equality it states, plain text) and the tree pieces `data-primers`, the column
  rows `data-menor`: `tests/factoritzar.test.js` checks them with its own model (sieve, divisions) over 1 328
  exercises (300 per level plus every activity number ≤ 150 as tree and column), closed and with every detail open;
  verified to catch a wrong factor and a wrong circled prime. Styles: `css/pissarra-figures.css` `.jp-fa-*`.
- Browser test fix (2026-11-28): `resolucio.html` has `<main id="resolucio">`, so `window.resolucio` is that element
  before the module sets the controller; the browser tests now wait for `window.resolucio && window.resolucio.pissarra`
  (on a slow machine suite 7 read `pissarra` of the element and stopped).
  The checks of suite 7 for HTML rows were generalised: the final result is any `.pis-fila .final` and the grey target
  any `.pis-capa .pis-objectiu` (they only knew table rows); the portal has 7 cards, and a card may show an SVG
  scheme instead of KaTeX (cylinders, 25/11: that check had failed since then).
- Activity link: `factoritzar.html` «Mira com es descompon un nombre com aquest ↗» (`#mira-com`), level =
  min(question index, 2) + 1 (the same pool as `generateNumber`). «Ara fes-ho tu» → `factoritzar.html` (no levels).

## Scenario B for `mcd-mcm` (P8, 2026-11-28, decision 25)

- `js/mcd-mcm/resolucio.js`, exported as **`ResolucioMM`**. The activity's maths moved to a pure module,
  `js/mcd-mcm/math-engine.js` (`computeMCD`, `computeMCM`, `generatePair(opIndex, { coprimers })`, `POOLS`,
  `PROB_COPRIMERS` 0.2), imported by the game and the board; factorisation comes from `js/factoritzar/math-engine.js`.
  `exercici(nivell)`: `generatePair(nivell − 1)`, retried until level 2 has a 7 and level 3 an 11 or a 13.
- Trees: built with **`ResolucioFA.eines`** (the factor board's natural split, tree and layout), drawn side by side.
- **Three HTML rows** (trees and drawers; the Venn diagram; the results). `historial` writes one row, so `envolta`
  joins the three with U+E004 and `passos` splits every step's row (`tresFiles`): with one tall row the board stayed
  scrolled at the top and the new Venn factors and results fell below the fold (seen on a 375 × 740 phone).
- Every history line is a piece of a drawing or a result. Drawing pieces are wrapped in private-use sentinels
  (U+E001 kind U+E002 svg U+E003, `marca`), so `envolta` finds them anywhere — also inside a drawer, where `ambNota`
  wraps sub-lines — and moves them into their `<svg>`: `arbres` (roots, a whole tree, or in the detail one split) and
  `venn` (a common factor, the 1, or what is left of a number). A whole tree hides its detail's split pieces (same
  place), except while it is the grey target of the open detail. Both SVGs have their final viewBox from step 1 (R4);
  the circles and labels appear with the first Venn step.
- B2: the Venn pieces carry `data-usa` (keys of the leaves they used); `envolta` adds `jp-mm-usat` (opacity 0.3, grey)
  to `<g data-fulla="key">`. Venn slots (`casella`): intersection 2 columns × 4 rows, outside 3 × 4, rows centred.
- Results: `MCD(n, m) = 2 · 3 · 5 =` / `= 30` as a 2-column inline grid (the second «=» under the trailing one); one
  line when the product is a single prime (`MCD(10, 15) = 5`) or 1. The powers are fused from the Venn pieces; the mcm
  line is `final`. Font 0.72em of the row (0.58em under 600 px).
- Tests: `tests/mcd-mcm.test.js` (912 exercises, closed and every detail open; own model: Euclid, the common factors
  one by one and the remainders; verified to catch a wrong remainder and a wrong MCD value); browser suites 6–7.

## Scenario B for `enters` (P2, 2026-11-28, decision 26)

- `js/enters/resolucio.js`, exported as **`ResolucioEN`**. The activity's generator moved to a pure module,
  `js/enters/math-engine.js` (`generateExpression`, `getTerm`, `getNum`, `calculate`), imported by the game and the
  board; the powers (`generatePowerExpression`, `getPower`, `valorPotencia`; token `{ type: 'pow', base, exp, fora }`,
  `fora` = −3²) are board-only for now. Level → activity question: 1→0, 2→1, 3→2, 4→5, 5→8.
- **One TeX line per row** (historial without envolta, default `pintaTex`); `files(ex)` = the rows of the view with
  every detail open (a dry run with 200 rows, cached per exercise). Order: powers, then · and : (leftmost), then + and −
  (leftmost); before a + or − whose right operand is a negative in parentheses, a «Treu el parèntesi» step flips the
  operator and the number (`mou`). Each step marks the operation on the line above (`anterior`, one `grup` with marca
  `actual`) and fuses its pieces into the result.
- **Detail** (`detallOperacio`, `detallPotencia`): sign line (`(−) · (+) → −`, `(−)(−) → −`, `12 > 4 → −`,
  `(−)^{3} → −`, `−(+)^{2} → −`) and value line (`3 · 4 = 12`, `12 − 4 = 8`, `2^{3} = 2 · 2 · 2 = 8`); zeros and
  opposites in one sub-step; level 1 starts with the number line (an SVG line in a TeX row, fixed 360-unit width,
  `data-eq`). `D.acaba` fuses the sign and the value into the result.
- Tests: `tests/enters.test.js` (1 762 exercises; an own TeX parser checks every expression line equals the
  statement's value, every detail equality and sign rule, and that sign captions match their sign line; verified to
  catch a wrong result and swapped parity captions); browser suites 6–7.

28. **Stage 6 redefined** (review artifact «Pissarra: etapa 6, la llista», https://claude.ai/artifact/GrKK9L6bVTDMp3nrvi7NaR,
    2026-11-28). The meaning of the old stage-6 codes (N1, N2, N4, N5, P3, P6, X3, from a lost review artifact of
    2026-11-14) could not be recovered, so the list was rebuilt from the activities without a board. **Approved, in
    this order:** E1 `equacions-segon-grau` (incomplete ones by the short path, complete ones by the formula with the
    discriminant apart); **E2 `sistemes-equacions`, reduction and substitution** (David); E3 `radicals` (factor the
    radicand, reuse the factor tree); E4 `raons-trigonometria` (exact values from the 30°–60° and 45° triangles, the
    quadrant for the sign); B1 `ruffini` (one column per step); B4 `complexos` (binomial operations, conjugate,
    polar form). **Rejected:** E5 `probabilitat`, B2 `esglaonar-matriu`, B3 `inversa-matriu`, B5 `derivades`,
    B6 `integrals`, B7 `asimptotes`, B8 `estudi-funcio`, B9 `rectes-plans`, B10 `binomial`. **David: much of this
    Batxillerat procedural work is already done in the `step-quiz/pau` repository**
    (https://step-quiz.github.io/pau/procediments/…); do not duplicate it here. **O1: the decision-23 queue goes first**
    (C1, B1, A2, A1, A4, A5, A7, A8, A9, B4), then stage 6 in the order above. Each board still gets its own design
    review before it is built.

29. **C1 done: the exercise number** (2026-11-28, the first item of the decision-23 queue, built as approved there).
    Every new exercise on `resolucio.html` gets a number (`js/resolucio/llavor.js`, 1000–99999) that seeds
    `Math.random` (Mulberry32) while the procedure generates the exercise and its steps; the number goes to the address
    (`&exercici=48213`), and the button «Copia l'enllaç d'aquest exercici» (next to «Un altre exercici») copies that
    address without the teacher mode. Same number → same exercise and same steps, on any device. No board changed,
    except `potencies` level 4: `genRepte2(0)` instead of `genRepte2(rand(0, 3))` (with opIdx > 0 it reused the case order
    stored by an earlier call). **Rule for every future procedure: `exercici()` and `passos()` must not keep state
    between exercises** — `tests/llavor.test.js` checks every board in the registry, every level, closed and fully open,
    after generating other exercises. Next in the queue: B1 «Comprovem-ho».

30. **B1 done: «Vull comprovar la solució»** (2026-11-28, the second item of the decision-23 queue). David: **always
    an optional request of the student**, never a fixed step. Engine contract: a procedure that supports it marks its
    last step `comprova: true` when `oberts` lacks `'comprova'`; the player (`reproductor.js`) then shows the button
    «Vull comprovar la solució» (same style as «Vull més detall», next to it) on that step only; a click adds
    `'comprova'` to `oberts`, rebuilds the script (`canviaGuio`) and goes to the first check step. With `'comprova'`
    open the procedure appends **two steps** after the result (`files()` reserves 2 more rows): (1) the statement with
    every x replaced by the value — the x of the last line flies (`reparteix`) to each substituted value; caption
    «Comprova-ho: substitueix $x = 5$ a l'equació de l'enunciat.»; (2) both members computed — each member's pieces
    `fusiona` into its value; caption «Calcula els dos membres: tots dos valen $-18$. La solució és correcta.» Values
    are written with parentheses when negative (`3·(−2)`), but not inside an existing bracket (`2·(−3 − 5)`). It
    stays open while the student opens or folds detail; a new exercise closes it. Shared helper:
    `Resolucio.ajudants.escriuComprovacio(H, eq, v, { gira, rel, xId, textos })` and `ambComprova(passos, oberts)` in
    `js/equacions/resolucio.js`. **`inequacions`**: the value is the integer nearest to the endpoint *strictly inside*
    the solution set (x ≥ 6 → 7; x < 7/3 → 2); the substituted line keeps the statement's orientation and sign (x on
    the right stays on the right); **at level 4 it substitutes into the inequality without denominators** (the caption
    says so); caption (2) «Calcula els dos membres: $7 \ge 5$ és cert. El $7$ compleix la inequació, com havia de
    passar.» (a single value cannot prove the whole set, so no «correcta»). **`sistemes-equacions`** (stage 6, E2)
    must offer the same button when built. Tests: `tests/equacions.test.js` and `tests/inequacions.test.js` (480
    exercises each: only the last step is marked; with the check open, both views pass `comprovaGuio`/`comprovaDetall`;
    the substituted line equals the statement at the value, the computed line equals it and is true; no x left);
    browser suite 9 (the button is absent on step 1, present on the last step, adds two steps and goes there).
    Next in the queue: A2 `expressions-algebraiques`.

31. **A2 done: «Resolució pas a pas» for `expressions-algebraiques`** (2026-11-28; review artifact «Pissarra:
    expressions algebraiques», https://claude.ai/artifact/1SC8teqd3X7Kf37qhr2hU4, 14 points, plus a dialog after
    David asked to compare with how he does it in `step-quiz/pau` (`procediments/matrius.js` Sarrus,
    `creixement.js`, `geometria.js`). `js/expressions-algebraiques/resolucio.js`, exported as **`ResolucioEA`**.
    - **Levels (A1):** 1 reduce like terms, 2 product of monomials, 3 a number before the bracket, 4 a minus or a
      monomial before it, 5 brackets and more terms (`distributiva` 1–3), 6 product of binomials (`binomis` 1–2),
      7 binomials with more terms (`binomis` 3); exercises from `generaPreguntaEA`. «Mira com es resol» maps the
      question's type and level (`math-engine.js nivellResolucioEA`); «Ara fes-ho tu» → `?tipus=…`.
    - **Letters (A2 + dialog):** `&lletres=2` → x and y (new registry field `opcions`, passed to
      `exercici(nivell, opcions)`, kept in the address and the copy link); with one letter, half x and half k or m
      (a quarter each; PAU parameters), drawn with the exercise number.
    - **Brackets (B1, B2, B5, D2, dialog: keep one arrow per step for ESO, unlike PAU's single «Treu els
      parèntesis» step):** one arrow and one product per step. **New engine feature: arrows** (`pas.fletxes`, see
      MOTOR.md): from the outside factor (or the «−» before the bracket) to each inner term; they stay until that
      bracket is done. Binomials: arrows from the first term above, from the second term below (David). The new
      line starts with «=» and is **written term by term** (first step `escriu`, then `canvia` with moves — also new
      in `historial`); while unfinished it has class `parcial`. Plain terms come down with the next product.
    - **Notation (dialog):** like the activity, `2(x − 1)` (not PAU's `2 · (x − 1)`); captions use PAU's wording:
      «Treu el parèntesi: el $-$ del davant canvia el signe de cada terme de dins», «Agrupa els termes semblants».
    - **Minus (B4, D3):** `−(x − 3)`: arrows from the «−»; «Vull més detall» writes `−1 · (x − 3)` (only when it is
      the first step of a line). `k − (…)(…)`: the product first, in brackets, then reduce inside, then remove the
      bracket with the minus (one arrow per term).
    - **Reduce (C1, C2):** a marking step colours each kind of like terms (`cami0`–`cami2`, sign and body as one
      group); then one step per kind, written in the activity's answer order (x², xy, y², x, y, 1); a kind that
      appears once comes down with the next step; a kind that cancels says «(s’anul·len)».
    - **No detail** on products (B3: «no vull mai arribar a aquest nivell de detall») nor on reducing (C3). **Product
      of monomials (D1):** the result directly, in one animation; «Vull més detall»: order (numbers, then each
      letter's powers), multiply the numbers and add the exponents (`x^{2+3}`), result.
    - Tests: `tests/expressions-algebraiques-pissarra.test.js` (1 680 exercises, own BigInt parser at 7 points;
      finished lines equal the statement, unfinished ones are a prefix of a finished one; last line reduced, ordered,
      highlighted; arrows, marks, detail, letters, levels, link; two mutations caught), `tests/pissarra.test.js`
      (arrows, `canvia` with moves), browser suites 6, 7 and 9 (arrows drawn one per step, from piece to piece,
      second binomial term below; `&lletres=2` in the address). Next in the queue: A1 `identitats-notables` (it
      will reuse the arrows).

32. **A1 done: «Resolució pas a pas» for `identitats-notables`** (2026-11-29; review artifact «Pissarra: identitats
    notables», https://claude.ai/artifact/3qBcXBkawbtFXKcyUr4rGj, 12 points, all approved as proposed except B3,
    settled in a dialog). `js/identitats-notables/resolucio.js`, exported as **`ResolucioIN`**.
    - **Levels (A1):** 1–3 expand (activity levels 1–3), 4–6 factorise (same three grades; as in the activity, 1 in
      7 is a look-alike that is not an identity). «Mira com es resol» → level by type and level; «Ara fes-ho tu» →
      `?tipus=…&nivell=…`. **Options (A2):** `&lletres=2` (b with y) and `&fraccions=1`, registry `opcions`.
      **Letters (A3):** like `expressions-algebraiques` (half x, half k or m).
    - **Expand (B3, dialog: «Sempre les quatre fletxes», always, not on demand):** a square is first rewritten as a
      product, (2x − 5)(2x − 5) (the pieces are distributed with `reparteix`); then the four arrows of the binomial
      product, one per step (first term above, second below), write the line term by term; the middle terms are
      grouped (for a sum by difference they cancel). **Then the formula as a shortcut (B1, B2, B4):** a row with the
      general formula (a and b in `cami0`/`cami1` via `marca`) and the values `a = 2x, b = 5` (they fly from the
      statement); a line substituting term by term (`(2x)^2`, `− 2 · 2x · 5`, `+ 5^2`; a sum by difference in one
      step); a line computing it: the same result («El mateix resultat que multiplicant»). **Reversed order (B5):**
      (3 − 2x)²: a and b as written, and a last step orders by degree. Powers are a new local piece kind
      `{pot: [pieces], exp}` painted as `{…}^{exp}`.
    - **Factorise (C1, C2, C3):** a side row with the two squares (`4x^2 = (2x)^2, 25 = 5^2`, coloured), a row with
      the double product (`2 · 2x · 5 = 20x`), and the result row `4x^2 − 20x + 25 = (2x − 5)^2` (the statement and
      a, b fly in). Not an identity: as far as it fails (negative last term in red; `2 · 2x · 5 = 20x ≠ 30x`; a sum
      of squares) and «…: no és cap identitat notable». No «Vull més detall».
    - Tests: `tests/identitats-notables-pissarra.test.js` (1 920 exercises with and without options; own parser
      with BigInt rationals; every «=» row equals the statement or is the prefix of one that does; side rows true
      equality by equality, «≠» rows false; four arrows per expansion; the shortcut row; factorisation of the right
      kind or «no és cap identitat notable»; one mutation caught), browser suites 6, 7 (12 cards). Next in the
      queue: A4 `percentatges`.

33. **A4 done: «Resolució pas a pas» for `percentatges`** (2026-11-29; review artifact «Pissarra: percentatges»,
    https://claude.ai/artifact/Y3wJyTjU4f5DcE2UG5uoZW, 12 points; D2 (a check button for the previous price)
    rejected; B1 and C1 changed in two dialogs). `js/percentatges/resolucio.js`, exported as **`ResolucioPE`**.
    - **Levels (A1):** 1 compute a percentage, 2 increases and discounts, 3 the previous price, 4 what percentage it
      is, 5 chained percentages; numbers from `generaPreguntaPE` (activity level 2; level 1 also activity level 1,
      level 5 level 3); the generators now also return `dades`. «Mira com es resol» → level by type.
    - **Statement (A2):** an HTML row with the problem, the percentage (`cami0`) and the quantity (`cami1`) as keyed
      spans that fly. **Bar (A3):** an SVG row: the whole bar is 100 %, the coloured part the percentage looked for or
      kept; an increase extends it (lighter extra part); keyed labels (`45 €`, `x`, `80 %`).
    - **Proportion (B1 + dialogs, David: «els denominadors sempre expressen els percentatges», e.g. x/121 = 50/100
      with VAT):** each quantity over its percentage — `x/20 = 45/100`, `x/80 = 45/100`, `x/100 = 36/80`,
      `12/x = 40/100` — solved with **cross products** (`100 · x = 20 · 45`), isolating x and computing.
    - **Then the shortcut (C1 changed: the proportion is the long way, no «9 € and 45 − 9»):** percentage as decimal
      (`20 % = 0,20`, with «Vull més detall»: `20/100`, the comma jumps two places, B2) or as a fraction at activity
      level 1, then the product; or the variation index (`−20 % ⇒ × 0,80`, «queda el 80 %», C2) and
      `45 · 0,80 = 36 €`; the previous price `x · 0,80 = 36`, `x = 36 : 0,80` (D1); the part `12 : 40 = 0,3`,
      `0,3 = 30 %` (D3). «El mateix resultat». **Chained (E1, dialog: only indexes):** two indexes, their product,
      the total variation, and a warning when adding the percentages would give another result.
    - Engine: `textPla` (`comprova.js`) now reads `\Rightarrow` and `\times`. CSS: `.pis-enunciat-pe`,
      `.pis-barra-*`.
    - Tests: `tests/percentatges-pissarra.test.js` (1 500 problems; the unknown computed independently with BigInt
      rationals; every «=» row true with that x; «±p % ⇒ × i» and «× t ⇒ puja/baixa un v %» rows checked; marked
      data, bar and proportion with x; one mutation caught), browser suites 6, 7 (13 cards). Next in the queue: A5 `triangle-rectangle`.
34. **A5 done: «Resolució pas a pas» for `triangle-rectangle` (Pythagoras)** (2026-11-30; review artifact «Pissarra A5 ·
    Teorema de Pitàgores», https://claude.ai/artifact/4tyLYdVGABLx29tf3rBQQU, 17 points; P6 (check button) rejected;
    N3, N4/F1 and A3 settled in one dialog). `js/triangle-rectangle/resolucio.js`, exported as **`ResolucioTR`**.
    - **Levels (N1):** 1 find the hypotenuse, 2 find a leg (Pythagorean triples 3-4-5, 5-12-13, 8-15-17, 7-24-25,
      20-21-29, 12-35-37, 9-40-41 and multiples: exact roots), 3 the root is not exact, 4 problems with context.
      **Own seeded generator (N2)**: the activity's 20 fixed problems are too few for the exercise number; the
      activity is unchanged in that respect.
    - **Level 3 (N3 + dialog):** David: «directament √8 ≈ 2,83», no simplification of radicals; to keep the board
      coherent with the activity (which answers 2√2), the generator only picks **square-free radicands** (√5, √13,
      √29…) and ends with `a = √29 ≈ 5,39` (2 decimals, calculator). Data with a root (a hypotenuse √m given) only at
      level 3 (P7), with «Vull més detall» on the squares step: `(√5)² = √5 · √5`, then `= 5`. A3 (a «3r-4t ESO»
      tag) dropped in the dialog: every level is 2n ESO now.
    - **Side names (N4/F1 + dialog):** first the triangle with the words «hipotenusa», «catet», «catet» (the
      hypotenuse is the side opposite the right angle), then the letters (`H.canvia`, words renamed into letters).
      Letters configurable from `index.html` (own option `hipotenusa`, `OPCIONS_ACTIVITAT`): default `a` hypotenuse,
      `b` vertical leg, `c` horizontal leg; `?hipotenusa=c` → `c` hypotenuse, `a` vertical, `b` horizontal. **The
      same parameter drives the activity** (`triangle-rectangle.js`: the question, the hint formulas, the history
      line and the vertex names, each vertex the capital of the opposite side) and the board (registry `opcions:
      ['hipotenusa']`; «Ara fes-ho tu» and «Mira com es resol» carry it).
    - **Steps (P1–P5):** always the theorem first (`a² = b² + c²`, the letters fly from the triangle), substitute (the
      numbers fly from the triangle), both squares in one step (no detail), then the sum or, for a leg, isolate as an
      equation (`169 = b² + 144 → b² = 169 − 144 → b² = 25`), the square root without ± («una longitud sempre és
      positiva»), and a last step where the result flies to the place of the «?» in the triangle (the side turns
      solid). Level 4: the statement (HTML, keyed data in `cami1`), the data fly to the triangle, the answer as a
      sentence with units.
    - **Figure (F2, F3):** to scale with minimum leg sizes (80/110 px) so the labels fit; the hypotenuse, its letter
      and number in blue, and its pieces in the formula marked `cami0`; the unknown side dashed with «?».
    - Engine: the triangle is a **mutable history line** (the last step changes its state and repaints it through
      `H.canvia` of the last line with `extra.copia`); `pintaTex` now treats `\approx` as a relation (`RELACIONS`).
      CSS: `.pis-tr*` in `css/pissarra-figures.css`.
    - Activity (A2): contradictory code comments fixed; the distractors `√625` and `√576` (equal to the answer,
      already filtered) replaced; new «Mira com es resol» link (`#mira-com`, level 1/2/3 from the problem).
    - Tests: `tests/triangle-rectangle-pissarra.test.js` (2 000 exercises, both letter options; h² = v² + o² exact;
      every TeX row evaluated with the letters replaced by the side lengths, «=» exact, «≈» within 0,005; level-3
      radicands; detail only with a root datum; the triangle's words → letters → result), browser suites (14 cards,
      the activity link with `&hipotenusa=c`). Next in the queue: A7 `mitjana`.
35. **A7 done: «Resolució pas a pas» for `mitjana`** (2026-11-30; review artifact «Pissarra A7 · Mitjana aritmètica»,
    https://claude.ai/artifact/BWKSQtkBndo3GuUeduMATN, 16 points; N2 (a level 3 «quina nota necessito?»), P5 (x̄ and a
    words formula) and P7 (detail) rejected; P5 and P6 settled in one dialog). `js/mitjana/resolucio.js`, exported as
    **`ResolucioMI`**.
    - **Levels (N1):** 1 the term's mean mark (arithmetic mean of the subjects), 2 the final mark of a subject (each
      exam or work has a weight in %). Questions from the activity's generators. **Contexts (N3):** the simple one is
      always a term («Aquestes són les notes del primer/segon/tercer trimestre d'un alumne», «Calcula la nota mitjana
      del trimestre»); the weighted one «Calcula la nota final, on cada examen o treball té un pes diferent en %».
    - **Weights (N4):** 33-33-34 removed (board and activity); David: «pot haver-hi perfectament 30, 30, 30, 10», so
      40-40-20, 50-30-20, 30-30-30-10 and 40-20-20-20 added. **Rounding (N5):** exact if ≤ 2 decimals, else ≈ with 2.
    - **Table (P1–P3, F1):** the activity's table is the first history line; every cell exists from step 1 (R4: no
      resizing) and is filled by `H.canvia` with `extra.fusiona` (sources in the same line, so `mou` cannot be used):
      weighted, one product per step (`7,25 · 30 = 217,5`), then the sum of the products and the sum of the weights in
      a «Suma» row; simple, the sum of the notes and, in its own step, the count. Notes `cami0`, weights `cami1`,
      products `cami2`.
    - **Division (P4, P5 + dialog):** no x̄, words: `Mitjana = 645/100` (the numbers fly from the table; the formula is
      said in the caption), then `Mitjana = 6,45` («divideix entre 100: la coma salta dues xifres a l'esquerra»).
    - **Comparison (P6 + dialog: «ha de quedar MOLT clara»):** weighted only, two steps after the result: «Sense
      pesos = (7 + 5,5 + 8)/3 ≈ 6,83» (the notes fly from the table, row class `destacat`) and `6,45 < 6,83` (marks
      `solucio` and `tria`, `final`), with the sentence «Amb els pesos, la nota baixa de 6,83 a 6,45: les notes que
      pesen més tiren la mitjana cap a elles», plus the heaviest item when it alone explains the direction; equal
      results say why (all weights equal, or they balance).
    - Activity (A2, A3): `?tipus=simple|ponderada` (`index.html`, «Tipus»; «Ara fes-ho tu» uses it), «Mira com es
      resol» (`#mira-com`, level by type), `generateChallenge(tipus)`.
    - Arithmetic in integer hundredths (grades are quarters). CSS: `.pis-mi*` in `css/pissarra-figures.css`.
    - Tests: `tests/mitjana-pissarra.test.js` (2 000 exercises; both means computed independently; table cells,
      every TeX row, the comparison; the table never changes its number of cells), browser suites (15 cards, the
      activity link). Next in the queue: A8 `recta` and `parabola` (two boards).
36. **A8, first board done: «Resolució pas a pas» for `recta`** (2026-12-01; review artifact «Pissarra A8 · La recta i
    la paràbola», https://claude.ai/artifact/LcGGo2JbRgw3PfefmRViyn, 14 points for both boards; R5 (detail) rejected;
    C1/R2 settled in one dialog). `js/recta/resolucio.js`, exported as **`ResolucioRC`**. C3: the line first, the
    parabola in its own PR (decision 37).
    - **Levels (R1):** 1 the line through two points (integer slope), 2 the same with a fractional slope, 3 read the
      line from the grid, 4 draw y = mx + n; «classificar» has no board (no computation). Lines from the activity's
      generators; at levels 1–2, A is left of B and |Δx| ≥ 2 (the arrows and labels must not overlap).
    - **Words (C1 + dialog, David):** «no fem servir cap propietat de triangles: tenim un quocient entre l'increment
      de les imatges i l'increment de la variable independent». So **never «triangle del pendent»**: on the grid,
      two keyed arrows from A, Δx (horizontal) and Δy (vertical), whose values fly into `m = Δy/Δx = 6/3`; the
      caption «El pendent és el quocient entre l'increment de y i l'increment de x». Then (R2) the coordinate formula,
      the same quotient (`m = (5 − (−1))/(2 − (−1)) = 6/3`), and simplifying. The portal card says «el pendent com a
      quocient d'increments».
    - **n (R3):** `y = 2x + n`, substitute A, multiply, isolate n as an equation, the equation (`final`). Then the
      line on the grid and the point **Q(0, n)**, with David's sentence: on the y-axis x = 0, so y = m · 0 + n = n.
      Level 3 starts from Q (n read there), then the increments from Q to the next integer point. Level 4: two rows
      `x = 0 ⇒ y = …`, `x = a ⇒ y = …`, the points fly to the grid, the line (the grid row is `final`).
    - **Grid:** a mutable history line (as the Pythagoras triangle): `svgQuadricula` got an `extra` parameter (SVG on
      top of everything, for keyed arrows and labels) and `escalaQuadricula(limit, u)` (coordinates → pixels);
      `resolucio.html` now loads `css/quadricula.css`. CSS: `.pis-rc-*`.
    - Activity (C2): «Mira com es resol» under every question with a board (two points → level 1 or 2 by the activity
      level; read → 3; draw → 4).
    - Tests: `tests/recta-pissarra.test.js` (2 000 exercises; every TeX row evaluated with m, n, Δx, Δy and a point of
      the line; no «triangle» in the captions; arrows, line and Q on the grid), browser suites (16 cards, the activity
      link). Next: the parabola board (decision 37).
37. **A8, second board done: «Resolució pas a pas» for `parabola`** (2026-12-01; same review artifact as decision 36;
    P6 (a separate y-intercept row) rejected; P4 settled in the dialog). `js/parabola/resolucio.js`, exported as
    **`ResolucioPA`**.
    - **Levels (P2):** the activity's three «dibuixar» levels (1: a = ±1 and two cuts; 2: also a = ±2 and a double
      root; 3: also no cut); «llegir» has no board. The five table points must fit in the grid.
    - **Path (P1, decision 23):** opening (`a = −1 < 0 ⇒ ∩`), x_v (`x_v = −b/(2a) = −(−6)/(2 · (−1))`, then the
      value), y_v (the expression with x = x_v, then the value; P3 detail: powers and products first, «el menys de
      davant del quadrat es queda»), the table of values, the grid. No quadratic formula (E1 will have its own board).
    - **Table (P4 + dialog, David: «calcular-ho tot i llavors destacar que haguéssim pogut estalviar la part de
      càlculs que per simetria ja sabíem»):** x_v − 2 … x_v + 2; the vertex y flies from y_v, then the other four,
      one per step, each with its computation in the caption; then a step colouring each symmetric pair (`cami1`,
      `cami0`, vertex `solucio`) with the sentence «amb la simetria, la meitat dels càlculs ens els haguéssim pogut
      estalviar».
    - **Grid (P5):** the five y values fly to keyed points, then the curve and V (accent), **without the axis of
      symmetry** (David). Negative numbers in the table with a typographic minus.
    - Engine: `textPla` reads `\cup`, `\cap`. CSS: `.pis-pa-*`. Activity (C2): «Mira com es resol» for «dibuixar».
    - Tests: `tests/parabola-pissarra.test.js` (1 800 exercises, with detail; vertex and table computed
      independently; the opening row; the whole table, then the symmetric colours; points, curve and V), browser
      suites (17 cards, the activity link). Next in the queue: A9 `logaritmes`.
38. **A9 done: «Resolució pas a pas» for `logaritmes`** (Batxillerat; 2026-12-01; review artifact «Pissarra A9 ·
    Logaritmes», https://claude.ai/artifact/LQKXYG2Jc5GwWu88o8CaUF, 12 points; P1–P3 (the properties: expand,
    group, compute) postponed («Més endavant»), P6 (check button) rejected; N1, N3 and P6 settled in one dialog).
    `js/logaritmes/resolucio.js`, exported as **`ResolucioLG`**.
    - **Scope (dialog):** this board is the definition and the equations; the properties (compute log₂ 24 − log₂ 3,
      expand, group) get a later board. **Levels:** 1 the definition (N2: log₂ 8, log₃ 1/9, log₄ 8, ln e²…), 2
      exponential equations with the same base, 3 simple logarithmic equations, 4 logarithmic equations with
      properties (N3, David: «m'interessen molt»: log₂(x + u) + log₂(x − d) = m, with the false solution). The
      activity's canvi de variable, prendre logaritmes and irrational equations are not on this board.
    - **Definition:** `log_b x`, then `x = b^k` (detail P5: `8 = 2 · 2 · 2`, or `1/9 = 1/3²` then `3⁻²`, or for a
      base c^m both as powers of c and then `x = b^{j/m}`), then `log_b x = log_b b^k = k` (`final`).
    - **Exponentials (P4):** `4^{x+1} = 8` → `(2²)^{x+1} = 2³` (detail P5: each number as a power of 2, «un exponent
      negatiu vol dir l'invers») → `2^{2(x+1)} = 2³` (power of a power) → `2^{2x+2} = 2³` → `2x + 2 = 3` («les dues
      potències són iguals i tenen la mateixa base: els exponents també ho són») → `2x = 1` → `x = 1/2`. No check.
    - **Logarithmic (P6 + dialog: «pas fix a les logarítmiques»):** simple: definition, power, isolate, a check row
      (`x = 3: 3x − 1 = 8 > 0 ✓`) and a final «Solució: x = …» row; with properties: one logarithm (the property in
      the caption), definition, power, the quadratic, `x₁ = 7, x₂ = −3`, two check rows (the false one: an argument
      ≤ 0, «no hi ha logaritme d'un nombre negatiu ni de zero»), «Solució».
    - Batxillerat format (P7): more pieces per step, one property per step. **Portal (A1):** registry field
      `batxillerat: true` → a «Batxillerat» chip next to the card's name (`.targeta-batx` in `css/resolucio.css`).
    - Engine: `textPla` reads `\\log`, `\\ln`, `\\checkmark`, `\\big`, `\\Big`. Activity (A2): «Mira com es resol» for
      the definition (1), same base (2), simple logarithmic (3) and with properties (4).
    - Tests: `tests/logaritmes-pissarra.test.js` (2 000 exercises, with detail; an own evaluator with Math.log; the
      solution computed independently; check rows and the two roots), browser suites (18 cards, the «Batxillerat»
      chip, the activity link). Next in the queue: B4 «Troba l'error» (pilot `equacions`).
39. **The portal redesign** (2026-12-01; review artifact «Portal de resolucions»,
    https://claude.ai/artifact/SWzNw1TuS1v4inimPsNNh5, 15 points: David said yes to P1, P4, P5, C1–C4, O1, O3, O4;
    no to P2; later P3; P6 dropped; C5 = filters on top; O2 = always alphabetical). Diagnosis: the card grid had
    127 clickable elements (76 level chips), ~970 words, 3.1 laptop screens and 8.4 phone screens, while all 17
    activities already link to their board («Mira com es resol», with the level).
    - **Index (P1):** one block per `TEMES` entry (name + colour), one row per activity, **alphabetical** within
      the block (O2): the name (link to level 1, the only link: C3), «N nivells», and a ▶ that expands the levels.
      `frase` is the row tooltip. The example formulas, the cylinder schema (`exemple`, `esquema`), the level
      chips and «Mira com es resol →» are gone. Fits one laptop screen (≈ 900 px); ≈ 1.5 phone screens.
    - **Search (P4):** `js/resolucio/cerca.js`, PAU's typo-tolerant search over name, sentence, block, level names
      and the new registry field **`mots`** (synonyms). Results carry the matching levels as direct links.
    - **Filters (C5):** Totes + the short block names (`TEMES[i][2]`), applied to index, table and results.
    - **Samples (C2):** `js/resolucio/mostra.js`, a sample exercise per level with a fixed seed (2026 + level),
      under the level name in the ▶ list and in the resolution's «Nivell» dropdown (not for Fórmules STEAM).
      Registry `mostra(exercici)` for percentatges, recta, paràbola, mitjana and Pitàgores.
    - **Teacher mode (C4 + P5):** header button «Mode professor» (remembered in `localStorage`
      `resolucio-mode-professor`, or `?professor=1`): the activity × level table instead of the index (each number
      a link, the level name below on hover/focus) with «Copia l'enllaç» per row; students no longer see copy
      buttons.
    - **Recents (O3):** «Continua on ho vas deixar», the last 3 boards opened in this browser (`localStorage`
      `resolucio-recents`, written by each resolution page; no personal data).
    - **Resolution (C1):** «Nivell següent →» (or «Fórmula següent →») next to «Un altre exercici», hidden at the
      last level.
    - **Footer (O1):** static at the end of the portal; still floating on resolution pages.
    - O4 (slimming the card grid) became moot with P1.
    - Tests: `tests/pissarra.test.js` §6 (registry fields, a KaTeX-renderable deterministic sample per level, the
      search), browser suite 7 (portal index, samples, search, filters, recents, teacher mode; next level and
      dropdown samples). The logarithms board of decision 38 (merged in parallel) keeps its «Batxillerat» chip,
      now `.marca-batx` next to the name in the index row; its registry entry gets `mots` instead of `exemple`.
40. **E1 done: «Resolució pas a pas» for `equacions-segon-grau`** (stage 6; 2026-12-01; review artifact «Pissarra E1 ·
    Equacions de 2n grau», https://claude.ai/artifact/Ha1TWyFm1WVCsLzD1YtHt9, 14 points; C2 (Δ apart) and D2 (check
    button) rejected; C2 and N1 settled in one dialog). `js/equacions-segon-grau/resolucio.js`, exported as
    **`ResolucioSG`**. David asked to do E1, E2 and E3 before B4 (the decision-23 queue item B4 waits).
    - **Levels (N1):** 1 without b, 2 without c, 3 complete, 4 to order, 5 biquadratic; numbers from activity levels 1
      and 2 mixed (N2). **The unknown (David):** x in 80 % of the exercises, k in 10 %, m in 10 %.
    - **Complete (C1, C3, C4 + dialog C2: «tot dins la fórmula»):** coefficients `a = 1, b = −5, c = −6` (each flies
      from its term, colours cami0/cami1/cami2 kept on every later row), the formula with letters, the substitution
      with **the discriminant inside the root** (no Δ row, no «Δ > 0: dues solucions» row), the computation
      (`(5 ± √49)/2`; detail D1: −b, b², 4ac, then the subtraction), the root, x₁ and x₂ in two rows (both `final`).
      Negative inside the root: «No té solució real» (David's wording); zero: one double solution.
    - **Incomplete (N1 + dialog: «camí curt i després fórmula»; I1, I2):** without b: `ax² = −c`, `x² = k`, then
      directly `x₁ = 3, x₂ = −3` (David: no `x = ±√9` row); without c: common factor, «un producte és zero si algun
      factor és zero» (no warning about dividing by x), `x₁ = 0, x₂ = 4`; then the same equation with the formula (b = 0
      or c = 0, coefficients flying from the statement): the same result.
    - **To order (I3):** expand (distributive, square of a sum or product of two brackets: one row), move everything
      left and group, then the formula. **Biquadratic (I4):** `t = x² ⇒ t² + bt + c = 0`, the formula in t, then each
      t undone (`x² = 9 ⇒ x₁ = 3, x₂ = −3`; a negative t gives no real solution).
    - Engine: `textPla` reads `\\pm`. Activity (A2): «Mira com es resol» by type.
    - Tests: `tests/equacions-segon-grau-pissarra.test.js` (2 250 exercises, with detail; solutions computed
      independently; ± rows give both solutions; no Δ row; the incomplete ones do the short path first; letters
      80/10/10), browser suites (19 cards, the activity link). Next: E2 `sistemes-equacions` and E3 `radicals`.
41. **E2 done: «Resolució pas a pas» for `sistemes-equacions`** (stage 6; 2026-12-01; review artifact «Pissarra E2 ·
    Sistemes d'equacions», https://claude.ai/artifact/6N8iFeSgrmXfRFFVrSXswF, 11 points; P6 rejected). `js/sistemes-equacions/resolucio.js`,
    exported as **`ResolucioSE`**.
    - **Levels (N1):** 1 substitution, 2 reduction (opposite coefficients), 3 reduction multiplying one equation; no
      igualació. **Generators (N2):** moved unchanged from the page controller to `js/sistemes-equacions/math-engine.js`
      (pure; `genRepte1/2/3`), shared by the activity and the board.
    - **Writing (P1):** the system with a brace, equations numbered (1), (2) on the right (a TeX array; each equation
      one key). **Substitution (P2):** isolate the variable with coefficient ±1 (the caption says why), the expression
      flies in brackets into the other equation, expand (detail P7: each product), group, isolate, back into the
      isolated expression, the solution. **Reduction (P3, P4):** if needed, multiply one equation (detail P7: every
      term, also the right-hand side), both equations in columns with a rule line and the sum (the eliminated variable
      shows as 0x), then the other variable by substituting into an original equation — the caption says that either
      would do and the simplest is chosen (David).
    - **Graph (P5, David: «cal justificar com hem aconseguit representar les dues rectes»):** after the solution, y
      isolated from each equation, a table of three values per line (the middle one is x₀), the points to the grid,
      both lines and the intersection; the grid grows to fit the points (up to ±20).
    - **No check button (P6):** this overrides what decision 30 said for systems.
    - Activity (A2): «Mira com es resol» (`#mira-com`; hidden for igualació, which has no board).
    - Engine: long-range moves with absolute keys (`lluny()`), since `id@k` counts only lines of the same level and a
      detail opened in between would shorten it.
    - Tests: `tests/sistemes-equacions-pissarra.test.js` (2 100 exercises, with detail).
42. **E3 done: «Resolució pas a pas» for `radicals`** (stage 6; 2026-12-01; review artifact «Pissarra E3 · Radicals»,
    https://claude.ai/artifact/M79kmX7deGLSeWg8Rpzc1K, 11 points, all approved). `js/radicals/resolucio.js`, exported as **`ResolucioRA`**.
    - **Levels (N1):** 1 extract factors, 2 product, 3 quotient, 4 with coefficients (product or quotient). An own
      generator with the activity's ranges (the activity keeps them inside its DOM controller, with state).
      **`?repte=extreure|producte` (N2)** added to `radicals.html` and `index.html` («Repte»).
    - **Extracting (E1, E2, E3, decision 28):** the prime factorisation of the radicand (`72 = 2³ · 3²`), squares apart
      (`2³ = 2² · 2`, only for odd exponents ≥ 3), each square out of the root without the exponent, then multiply
      (outside and inside). Factors that come out in `cami0`, the rest in `cami1`. **The factor tree (E4, David: «com a
      detall, sempre que l'alumne demani d'on surt la factorització»):** «Vull més detall» on every factorisation
      step, drawn with `ResolucioFA.eines` (the «Descompondre en factors primers» board).
    - **Product, quotient (P1, P2):** the property in the caption (√a · √b = √(a · b), √a / √b = √(a/b)), compute,
      extract. **Coefficients (P3):** coefficients and radicands apart, then extract.
    - Activity (A2): «Mira com es resol» (`#mira-com`).
    - Tests: `tests/radicals-pissarra.test.js` (2 000 exercises, with detail; the tree's leaves are prime and multiply to
      the radicand; the last row is c√b with b square-free). Next in stage 6: E4 `raons-trigonometria` (decision 53).
43. **The PAU procedures in the portal** (2026-12-01; David: «has d'enllaçar-les també des de l'índex»; dialog:
    a separate section, links only, a course filter, new tab). `js/resolucio/pau.js` lists the 36 procedures of
    `step-quiz/pau/procediments` (a copy of `DEMOS` in `pau/index.html`, with `mots` for the search) in their four
    PAU blocks; the portal adds a «Batxillerat · PAU» section under the ESO index (one row per procedure,
    alphabetical, «PAU ↗», `target="_blank"` to `https://pau.step-quiz.net/procediments/<file>`), a course filter
    «Tots els cursos · ESO · Batxillerat» (Batxillerat = the PAU + `batxillerat: true` boards, i.e. Logaritmes),
    PAU results in the search and PAU rows (copy button, no level cells) in the teacher table. The PAU colours (red,
    brown) are status hues the repo reserves for `css/tokens.css`, so the blocks use the Step Quiz `tema-…`
    colours of the matching filter (Àlgebra → algebra, Geometria → geometria, Anàlisi → funcions, Probabilitat →
    estadistica). Tests: `tests/pissarra.test.js` §6 (registry), browser suite 7 (36 rows, links, filters, search,
    teacher table).
44. **Portal: no search, no «N nivells», one bubble per block** (2026-12-01; David, looking at the published
    portal: «Elimina la finestra per buscar i qualsevol text de "N nivells"»; «cada categoria visqui en una mena de
    bubble»). `js/resolucio/cerca.js` and the registry's `mots` (they only fed the search) are gone; the index
    rows keep the name and the ▶ (PAU rows: the name and «↗»); every `.bloc` (ESO and PAU) is a white card with a
    border, the block colour as a 4 px top border and a rounded corner. Tests: §6 without the search, browser
    suite 7 (no `#cerca`, no «N nivells», bubbles).
45. **Portal polish** (2026-12-01; David, six points on the published portal). (1) The title gets an inline SVG
    staircase: three steps light up in turn and a dot climbs them (`.titol-escala`, CSS keyframes, static with reduced
    motion, hidden under 700 px). (2) The block filters are gone (the bubbles already separate the blocks). (3) ESO
    and Batxillerat are two tags on the left rail (fixed from 1400 px, a sticky row otherwise) that scroll to
    `#seccio-eso` / `#seccio-batx` (in teacher mode, to the first ESO / PAU `tbody`) and mark the visible one
    (`aria-current`); they no longer filter. (4) The sections lay their bubbles out in 1–3 flex columns, each block
    going to the shortest column (`reparteixColumnes`, re-run on resize), so the PAU blocks no longer leave holes.
    (5) No underline on hover. (6) Teacher table: the level name in a dark, large tooltip above the number
    (`data-nom` + `::after`; the table wrapper is `overflow: visible` from 700 px so the first row is not clipped);
    the line under the table is gone.
46. **Title animation and Logaritmes in ESO** (2026-12-01; David). The staircase now goes down (step 1 highest): a
    black ball falls from an invisible level 0 onto step 1 and bounces to 2 and 3 (ease-in falls, ease-out rises, two
    small bounces at the end), **once** (2.4 s, `forwards`); each step lights up exactly when the ball lands
    (`encen` with delays 0.43 s, 1.01 s, 1.58 s; literal purple, since `var()` inside the keyframes painted the steps
    green in Chrome). Reduced motion: ball already on step 3, all steps lit. `logaritmes` loses `batxillerat: true`:
    it lives in ESO, without the badge (the field stays supported).
47. **The ball was clipped at the top** (2026-12-01; David, with a screen recording). `.cap h1` has `overflow: hidden`
    (ellipsis for long titles), which cut the ball above the staircase. On the portal the `h1` is `overflow: visible`
    and the ellipsis moves to its text `span`.
48. **A real parabola** (2026-12-01; David: «la pilota no segueix la típica trajectòria parabòlica»). Moving x and y
    with one timing curve did not give a parabola. The ball is now `<g class="pas-x"><circle class="pas">`: the group
    moves x at constant speed during each jump (`pilota-x`, linear), the circle moves y under gravity (`pilota-y`:
    rises with the exact quadratic ease-out `cubic-bezier(0.333, 0.667, 0.667, 1)`, falls with the quadratic ease-in
    `cubic-bezier(0.333, 0, 0.667, 0.333)`); segment times ∝ √(height): a 24-unit initial fall, jumps 8 above the step
    (8 up, 18 down), final bounces of 5 and 2. Landings at 18.6 %, 45.4 % and 72.3 % of 2.4 s, so the steps light at
    0.446 s, 1.09 s and 1.735 s. Checked by sampling the ball's centre every 25 ms.
49. **No «Copia l'enllaç d'aquest exercici»; a nicer «Nivell següent» arrow** (2026-12-01; David). The button and its
    handler are removed everywhere (the exercise number stays in the address, `&exercici=…`, so copying the address
    is enough; decision 29 otherwise unchanged). «Nivell següent» / «Fórmula següent» now has an SVG arrow (shaft and
    head, stroke 2.4, round caps) that moves 3 px right on hover/focus.
50. **A simpler resolution page** (2026-12-01; David). «Un altre exercici» moves out of the level bar into `.final`
    under the player and only shows at the last step (`pissarra.escolta`); «Nivell següent» is commented out in
    `resolucio.html` (the JS is kept, guarded by `if (botoSeguent)`); the speed label «Velocitat» becomes a ▶▶ SVG
    (`.pis-velocitat-icona`, the radiogroup gets `aria-label`; engine change in `reproductor.js`, so the demo page
    too); the level bar goes above the step box (desktop: DOM order, the old `order: 5` rule replaced); «Vull més
    detall» / «Vull comprovar la solució» move onto the board, top right (`.detall-pissarra`, absolute in
    `#pissarra`, the same buttons and listeners). A new exercise scrolls the board to the top and, if the page was
    scrolled past the board (phones), brings the level bar back into view, so the first line of the calculation is
    always visible. Checked on Chromebook 1366 × 768, Lenovo 1536 × 864, Android tablet 800 × 1280 / 1280 × 800,
    iPad 810 × 1080 / 1080 × 810 and Pixel 5: no horizontal overflow, the level on top, the button only at the last
    step, the board back at the top after a new exercise.
51. **«Continua:» in one line** (2026-12-01; David). The recents become «Continua: A | B | C»: only the activity names
    (the level stays in the link and the `title`), 40 px tall, each link with a 40 px tap target, «|» separators; on
    phones the line scrolls sideways instead of wrapping.
52. **No footer blink; «Continua:» like a button** (2026-12-01; David, with a screen recording). On the portal the
    footer is static at the end of the page, so for the first ~200 ms (before the module draws the index) it sat right
    under the header and then jumped down. It stays `visibility: hidden` until `portal()` adds `body.llest`. The
    «Continua:» label gets the look of the «Mode professor» button (white, border, rounded).
53. **E4 done: «Resolució pas a pas» for `raons-trigonometria`** (stage 6; 2026-12-01; review artifact «Pissarra E4 ·
    Trigonometria: valors exactes», 11 points, plus a dialog). `js/raons-trigonometria/resolucio.js`, exported as
    **`ResolucioRT`**; portal row «Trigonometria: valors exactes» (tema geometria).
    - **Levels (N1, David: 3 levels, always comparing with the 1st quadrant):** 1 the first quadrant (30°, 45°, 60°),
      2 the axes (0°, 90°, 180°, 270°), 3 the other quadrants (120° … 330°, 2nd, 3rd and 4th together). sin, cos,
      tan; **tan always as sin / cos (N2)**. An own generator (the activity keeps its angles inside the controller).
    - **First quadrant (T1–T3, dialog «El valor directament»):** the closed step gives the value directly
      (`sin 30° = 1/2`). «Vull més detall» draws the triangle (the equilateral triangle of side 2 split by its
      height for 30°/60°; the unit square split by its diagonal for 45°), writes `sin = catet oposat / hipotenusa`
      (or `cos = catet contigu / hipotenusa`) with the numbers flying from the figure, with **David's remark (D1): a
      leg is shorter than the hypotenuse, so sin and cos never exceed 1**, and, for 45°, rationalises
      (`1/√2 = √2/2`). Inside it, **Pitàgores as a nested detail** (`h² = 2² − 1² = 3 ⇒ h = √3`,
      `d² = 1² + 1² = 2 ⇒ d = √2`), and the result flies back onto the triangle. tan: the sin and cos values in the
      caption, the quotient, then divide/rationalise (no triangle).
    - **Axes (C1):** the unit circle with P = (cos α, sin α) on an axis; the value read from P.
      **tan 90° and tan 270°: «no existeix»** (1/0, C4).
    - **Other quadrants (C2, C3, dialog «Al detall i al cercle»):** the unit circle with the angle, the dashed
      reference arc and the sign scheme of the four quadrants; the reference angle (`180° − 120° = 60°`,
      `α − 180°`, `360° − α`); the first-quadrant value (its own detail, as in level 1); the sign from the quadrant
      (sin = y, cos = x), with **«amb el signe, sin i cos sempre estan entre −1 i 1» (D1) once per exercise**; tan as
      the quotient of the signed values.
    - Activity: **∞ replaced by «no existeix» (C4)** in `raons-trigonometria.js` (`VAL_HTML`/`VAL_TEXT.undef`);
      «Mira com es resol» (`#mira-com`, A2) at the level of the question's angle.
    - `comprova.js` `textPla` reads `\sin`, `\cos`, `\tan`. CSS: `.pis-rt-*` in `css/pissarra-figures.css`.
    - Tests: `tests/raons-trigonometria-pissarra.test.js` (1 200 exercises, with every detail open; Math.sin/cos in
      degrees, tan = sin/cos with ±Infinity; Pitàgores and reference-angle rows checked apart; the 48 final values;
      the triangle only in the level-1 detail, the circle on the closed steps of levels 2–3). Next in stage 6:
      B1 `ruffini`.
54. **B1 `ruffini`: the board lives in `step-quiz/pau`** (2026-12-02; review artifact «Pissarra B1 · Regla de Ruffini»,
    https://claude.ai/artifact/WtfF2xNkd86m67M3Zao2Yb, 12 points, plus a dialog). David: «aquesta DEMO vull que visqui
    al repo pau i que llavors s'enllaci des de l'index». So the board is a PAU procedure
    (`pau/procediments/ruffini.html`), listed in `js/resolucio/pau.js` under **Àlgebra** once it is published, and
    `ruffini.html` links to it («Mira com es resol», new tab). Design (approved): 3 levels (1 degree 3 monic, 2 degree
    4 monic, 3 non-monic ±2) with the activity's generators; incomplete polynomials with a plain 0 in the table (not
    highlighted); candidates = divisors of the independent term, no detail (Batxillerat); candidates tried in order
    1, −1, 2, −2…, one failed attempt shown in full and the rest in one line each; the table as in `ruffini.html`,
    one column per step, no detail per column; remainder 0 → «x = a és arrel i (x − a) és un factor», the quotient
    written as a polynomial; stacked divisions, failed candidates not retried; Ruffini to the end (degree 1 too), but
    as soon as the quotient has degree 2 the caption says it could also be finished with the quadratic formula; the
    roots (with «doble») and then the factorisation. Here: `ruffini.html` reads **`?grau=3|4` and `?monic=0|1`**
    (`js/ruffini/ruffini.js`, before `initApp()`).
    **Built (2026-12-02):** `step-quiz/pau` `procediments/ruffini.js` + `ruffini.html` (the PAU engine: an editor of the
    five coefficients, `?p=x^3-7x+6`, ten example chips covering the three approved levels; checker section «regla de
    Ruffini», `muta-ruffini.py`, DEMOS of `pau/index.html`, Àlgebra). Here: `js/resolucio/pau.js` lists `ruffini`
    (Àlgebra; the portal's PAU section now has 37 rows) and `ruffini.html` has «Mira com es resol» (`#mira-com`, new tab)
    to the PAU page with a fixed example of the same type (`EXEMPLE_PAU`: degree 3/4 × monic/non-monic), never the
    student's own polynomial (that would be its solution).

## Scenario B for `potencies` (P1, 2026-11-28, decision 27)

- `js/potencies/resolucio.js`, exported as **`ResolucioPT`**. Challenges 1–3 generators moved from the game to
  `js/potencies/math-engine.js` (`genRepte1(opIdx, tipus?)`, `genRepte2`, `genRepte3`, `maxExpForBase`, `rand`, `pick`,
  `intPow`); challenges 4–5 come from `reptes-nous.js` (`generaRepte4`, `generaRepte5`, their `dades`).
- **Own TeX painter** (one TeX line per row, historial): a line is a list of pieces `{ id, tex, op, rel, marca }`,
  `{ pot: [base, exponent] }` (so base and exponent are separate keyed pieces, `{B}^{E}`), `{ frac: [num, den] }`,
  `{ grup }`; uses `clau` and `marca` from formules.js. Every new line starts with «=». `files(ex)`: dry run with every
  detail open (like `enters`).
- Levels 1–3 and the properties of level 6 share `propietat()`: statement, `= a^{m ∘ n}` (bases fused, exponents
  moved), `= a^{r}` (exponents fused), final. Level 4: statement, a marking step (`H.canvia`, base/exponent/minus
  marks), the power (detail: sign line, value line), and the opposite step. Level 5: statement, a big digits row
  (`{ xifres, ds, coma, inici, gran }`, SVG with keyed digits and comma), one `H.canvia` per jump (the comma keeps its
  key and slides; jumps drawn as arcs and numbered), then the final line with the row shrunk (`anterior`, `gran:
  false`). Level 6: zero (detail 7³ : 7³), negative exponent (two lines), fraction base (flip, then raise). Level 7:
  mantissas, exponents, adjust.
- Tests: `tests/potencies-pissarra.test.js` (1 543 exercises; an own TeX → number translator checks that every
  expression line and detail expansion equals the statement, every equality chain, every sign line, and that the
  digits row keeps the number's value; verified to catch a wrong property exponent and a wrong power value); browser
  suites 6–7.

## Known limits

- An SVG element that travels must not be rotated or skewed (its ghost maps the bbox with a uniform scale).
- A keyed phrase in a text row that wraps over two lines cross-fades in place (no ghost).
- `fraccions`' steps have different heights: the work panel keeps its height during an animation, but it
  still changes from one kind of step to another.

- **2026-11-22 (agent A, with David's go-ahead):** `tests/navegador/prova-pissarra.js` failed now and then inside the full
  `run-all` (machine under load), never alone. Fixed in the test only: §12 waits for the step to start after
  PageDown before Space and for step 1 after PageUp; `provaPasCongelat` waits for `document.fonts.ready` before
  freezing the ghosts. No engine change.
