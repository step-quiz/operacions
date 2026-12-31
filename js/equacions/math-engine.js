/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/equacions/math-engine.js
 * ROL: Motor matemàtic pur d'«Equacions de 1r grau» (sense DOM): genera les
 *      equacions de cada nivell i en determina els passos de resolució.
 * ARQUITECTURA:
 * - Una equació és { leftA, leftB, rightC, rightD, xSol, dispLeft, dispRight,
 *   swapInitial }: la forma canònica lA·x + lB = rC·x + rD (x a l'esquerra) i
 *   els termes que es veuen. Termes: {k:'x', c} (c·x), {k:'n', v} (v),
 *   {k:'p', c, n} (c·(x + n)) i {k:'f', s, a, b, d} (s·(a·x + b)/d, s = ±1: una fracció amb la x al
 *   numerador, nivells 4 i 5). Amb fraccions, la forma canònica és la de després de treure el denominador.
 * - determineSteps(eq): els passos, en ordre (treure el denominador, un pas per terme que s'ha de
 *   multiplicar; distributiva, sumar termes de cada
 *   costat, passar les x a l'esquerra, passar els nombres a la dreta, aïllar la
 *   x). Cada pas té el tipus, la pregunta, la resposta i els termes de cada
 *   costat abans i després.
 * - Fa servir Math.random (randIntNonZero, pickOne), que amb ?fixed=A/B/C està
 *   sembrat per a cada pregunta (js/fixed-sessions.js). Si canvia l'ordre en què
 *   es demanen nombres a l'atzar, canvien les preguntes de les sessions fixes:
 *   tests/equacions.test.js en guarda una empremta (el codi es va moure aquí des
 *   del controlador el 27/10/2026 sense canviar-ne cap pregunta).
 * DEPENDÈNCIES: utils.js (randInt, randIntNonZero).
 * ============================================================================
 */
import { randInt, randIntNonZero } from '../utils.js';

// Errors de signe que es reconeixen als passos d'agrupar i de resoldre: [valor equivocat, missatge, etiqueta].
// Amb etiqueta, el missatge només es veu en mode guia (?guia=, js/guia.js), i l'etiqueta es porta a la Maryam.
const ERROR_SIGNE_PASSAR = "Atenció, recorda: quan un terme passa a l'altre costat, canvia de signe.";
const ERROR_SIGNE_DIVIDIR = 'Recorda: quan divideixis, aplica la regla dels signes.';

/**
 * Les errades conegudes en treure un parèntesi i en reduir termes semblants (decisió A4 del David, 15/12/2026), en el
 * format de `errors`: [valor que dona l'errada, missatge, etiqueta]. Com que porten etiqueta, el missatge només surt
 * en mode guia (com AILLAR_SIGNE); sense `guia`, res no canvia. Cap no és la resposta bona, i un valor que dues errades
 * donarien surt un sol cop, amb la primera. Purs.
 *   c · (… + n): la resposta és c · n
 */
function errorsParentesi(c, n) {
    const bo = c * n;
    const f = x => (x < 0 ? `(−${-x})` : `${x}`);
    const e = [];
    if (c === -1) e.push([n, 'El signe "−" que veus canvia el signe de cada terme de dins.', 'PARENTESI_MENYS']);
    else
        e.push([
            n,
            `El ${String(c).replace('-', '−')} multiplica tots els termes del parèntesi, també aquest.`,
            'PARENTESI_UN_TERME',
        ]);
    // When adding and flipping the sign give the same value (−2·(… − 2) → −4), the sign slip is the likelier
    // cause (David's decision); a bare minus has no number to add.
    const coincideix = bo !== 0 && c + n === -bo;
    if (coincideix)
        e.push([-bo, `Sembla ser que t'has equivocat quan has multiplicat ${f(c)}·${f(n)}.`, 'PARENTESI_SIGNE']);
    else {
        if (c !== -1)
            e.push([
                c + n,
                'No has de sumar, perquè el número de fora multiplica cada terme de dins.',
                'PARENTESI_SUMA',
            ]);
        if (bo !== 0) e.push([-bo, "Compte amb el signe: has d'aplicar la regla dels signes.", 'PARENTESI_SIGNE']);
    }
    return e.filter(([x], k, arr) => x !== bo && arr.findIndex(([y]) => y === x) === k);
}
/** Reduir: sumar els valors sense els signes. */
function errorsReduir(valors) {
    const bo = valors.reduce((s, v) => s + v, 0);
    const sense = valors.reduce((s, v) => s + Math.abs(v), 0);
    return sense !== bo
        ? [[sense, 'Repassa els signes, perquè cada terme porta el seu signe positiu o negatiu.', 'REDUIR_SIGNES']]
        : [];
}

export const MathEngine = (() => {
    // Constructors curts per termes
    const xT = c => ({ k: 'x', c });
    const nT = v => ({ k: 'n', v });
    const pT = (outer, inner) => ({ k: 'p', c: outer, n: inner });
    const fT = (s, a, b, d) => ({ k: 'f', s, a, b, d });

    // ---- GENERACIÓ ALEATÒRIA D'EQUACIONS ----
    //
    // L'estat canònic és sempre lA·x + lB = rC·x + rD (x al costat esquerre).
    // dispLeft / dispRight són els termes que es veuen a pantalla.
    // Per formes B (b=ax) i D (c=ax+b) el canònic té x a l'esquerra però
    // dispLeft/dispRight es generen també en canònic; buildLevel s'encarrega
    // d'invertir-los visualment quan swapInitial:true.

    function pickOne(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    /**
     * Una equació nova. opcions: { nivell (0 = sense ?nivell=, progressió per opIndex; 1, 2, 3; 4 amb un
     * denominador, 5 amb un menys davant de la fracció: decisió 54, A1),
     * leftToRight (?lefttoright=1: al nivell 1 no surten formes amb la x només a la dreta),
     * totalOperations (el nombre d'equacions de la sessió: l'última del mode sense nivell és diferent),
     * pur (la resolució pas a pas: només equacions del nivell, sense les dels nivells d'abans que l'activitat
     * barreja per repassar; el David, 25/11/2026),
     * formes (només al nivell 1, mode guia: «un-pas» = ax = b, b = ax; «dos-passos» = ax + b = c, c = ax + b, amb
     * una de cada quatre d'un pas, de repàs: els nivells 1 i 2 de l'escala de la Maryam, el David, 12/12/2026),
     * graduada (una tanda que obre la Maryam: les dues primeres són senzilles, com les de la primera activitat, i les
     * altres, com sempre; el David, 23 i 24/12/2026: genSenzilla) }
     */
    function generateEquation(
        opIndex,
        {
            nivell = 0,
            leftToRight = false,
            totalOperations = 10,
            pur = false,
            prova = false,
            formes = null,
            graduada = false,
            curtes = false,
        } = {}
    ) {
        // La prova de nivell (prova-nivell.js): la pregunta opIndex és del nivell floor(opIndex / 3) + 1 de l'escala
        // (3 = PER_NIVELL de prova-nivell.js; tests/prova-nivell.test.js comprova que coincideixen)
        if (prova) {
            const l = Math.floor(opIndex / 3) + 1;
            if (l === 1) return genN1(false, ['A', 'B']); // un pas: ax = b, b = ax
            if (l === 2) return genN1(false, ['C', 'D']); // dos passos: ax + b = c, c = ax + b
            if (l === 3) return Math.random() < 0.5 ? genBothSidesX() : genMultiTermX();
            if (l === 4) return genParens();
            return genDenominador();
        }
        if (graduada && totalOperations >= 5) {
            // curtes (?curtes=1): fins que una tanda li surti bé, totes com les dues primeres (el David, 31/12/2026)
            if (nivell && (curtes || opIndex < 2)) return genSenzilla(nivell, formes, opIndex % 2);
            // de tant en tant, un menys sol davant del parèntesi: als altres generadors no surt mai (el David, 23/12/2026)
            if (nivell === 3 && opIndex === 3 && Math.random() < 0.35) return genMenysParentesi();
        }
        if (nivell === 1 && formes === 'un-pas') return genN1(false, leftToRight ? ['A'] : ['A', 'B']);
        // pur (el mode guia, una de cada dues equacions de la tanda): només les de dos passos, sense la d'un pas de repàs
        if (nivell === 1 && formes === 'dos-passos')
            return !pur && Math.random() < 0.25
                ? genN1(false, leftToRight ? ['A'] : ['A', 'B'])
                : genN1(false, leftToRight ? ['C'] : ['C', 'D']);
        if (nivell === 1) return genN1(leftToRight);
        if (pur && nivell === 2) return Math.random() < 0.4 ? genBothSidesX() : genMultiTermX();
        if (pur && nivell === 3) return genParens();
        if (pur && nivell === 4) return genDenominador();
        if (pur && nivell === 5) return genMenysFraccio();
        // Nivells 4 i 5: com als nivells 2 i 3, una part de les equacions repassa les dels nivells d'abans
        if (nivell === 4) {
            const r = Math.random();
            if (r < 0.15) return genBothSidesX();
            if (r < 0.3) return genParens();
            return genDenominador();
        }
        if (nivell === 5) {
            const r = Math.random();
            if (r < 0.15) return genParens();
            if (r < 0.4) return genDenominador();
            return genMenysFraccio();
        }
        if (nivell === 2) {
            const r = Math.random();
            if (r < 0.25) return genN1(leftToRight);
            if (r < 0.55) return genBothSidesX();
            return genMultiTermX();
        }
        if (nivell === 3) {
            const r = Math.random();
            if (r < 0.2) return genN1(leftToRight);
            if (r < 0.45) return genBothSidesX();
            if (r < 0.6) return genMultiTermX();
            return genParens();
        }
        // Sense ?nivell= → comportament legacy per opIndex
        return genLegacy(opIndex, totalOperations);
    }

    /**
     * Les dues primeres equacions d'una tanda de la Maryam (i = 0 i 1), i la primera pissarra de cada pas (&neta=1 de
     * resolucio.html, amb i = 1): una sola cosa de cada i tots els nombres positius, també la solució.
     *   ax = b · x + b = c, ax + b = c · ax + b = cx + d · a(x + b) = c, a(x + b) = cx + d · (x + b)/d = f, (x + b)/d + e = f
     *   · e − (x + b)/d = f
     */
    function genSenzilla(nivell, formes, i) {
        const canonic = (leftA, leftB, rightC, rightD, xSol, dispLeft, dispRight, denominador) => ({
            leftA,
            leftB,
            rightC,
            rightD,
            xSol,
            dispLeft,
            dispRight,
            swapInitial: false,
            ...(denominador ? { denominador } : {}),
        });
        const b = randInt(1, 9);
        if (nivell >= 4) {
            for (;;) {
                const d = randInt(2, 5);
                const k = randInt(nivell === 4 ? 2 : 1, nivell === 4 ? 8 : 5); // el que val la fracció
                const x = d * k - b;
                const e = nivell === 5 ? k + randInt(1, 6) : i ? randInt(1, 9) : 0;
                if (x < 1 || e * d === b) continue;
                if (nivell === 5)
                    return canonic(-1, e * d - b, 0, (e - k) * d, x, [nT(e), fT(-1, 1, b, d)], [nT(e - k)], d);
                const dispLeft = [fT(1, 1, b, d), ...(e ? [nT(e)] : [])];
                return canonic(1, b + e * d, 0, (k + e) * d, x, dispLeft, [nT(k + e)], d);
            }
        }
        const x = randInt(2, 9);
        if (nivell === 1) {
            if (formes === 'un-pas' || (!formes && i === 0)) {
                const a = randInt(2, 9);
                return canonic(a, 0, 0, a * x, x, [xT(a)], [nT(a * x)]);
            }
            const a = i === 0 ? 1 : randInt(2, 6);
            return canonic(a, b, 0, a * x + b, x, [xT(a), nT(b)], [nT(a * x + b)]);
        }
        const a = randInt(3, 6);
        const c = randInt(1, a - 2);
        if (nivell === 2) {
            const f = (a - c) * x + b;
            return canonic(a, b, c, f, x, [xT(a), nT(b)], [xT(c), nT(f)]);
        }
        const n = randInt(1, 6); // al parèntesi
        const f = (a - (i ? c : 0)) * x + a * n;
        return canonic(a, a * n, i ? c : 0, f, x, [pT(a, n)], i ? [xT(c), nT(f)] : [nT(f)]);
    }

    /** d − (x + b) = gx + h. */
    function genMenysParentesi() {
        for (;;) {
            const b = randIntNonZero(-6, 6);
            const xSol = randIntNonZero(-7, 7);
            const d = randIntNonZero(-9, 9);
            const g = randIntNonZero(-5, 5);
            const h = d - b - (1 + g) * xSol;
            if (g === -1 || d === b || h === 0 || Math.abs(h) > 40) continue;
            return {
                leftA: -1,
                leftB: d - b,
                rightC: g,
                rightD: h,
                xSol,
                dispLeft: [nT(d), pT(-1, b)],
                dispRight: [xT(g), nT(h)],
                swapInitial: false,
            };
        }
    }

    // -------- Nivells 4 i 5: un denominador (decisió 54, A1) --------
    // Un sol denominador d (2 a 6), sempre al primer membre; la x només al numerador; la solució, entera.

    /** Nivell 4: a·x/d + e = f, (x + b)/d + e = f o (x + b)/d = f (e pot anar davant: e + a·x/d = f). */
    function genDenominador() {
        const forma = pickOne(['A', 'B', 'C']);
        for (let safety = 0; safety < 200; safety++) {
            const d = pickOne([2, 3, 4, 5, 6]);
            const xSol = randIntNonZero(-12, 12);
            const a = forma === 'A' ? pickOne([1, 2, 3]) : 1;
            const b = forma === 'A' ? 0 : randIntNonZero(-9, 9);
            const num = a * xSol + b;
            if (num % d !== 0 || num === 0) continue;
            if (forma === 'A' && a !== 1 && d % a === 0) continue; // 2x/4: es podria simplificar
            const e = forma === 'C' ? 0 : randIntNonZero(-9, 9);
            const f = num / d + e;
            if (f === 0) continue;
            if (b !== 0 && e !== 0 && b + e * d === 0) continue; // x − 6 + 6: la suma dels nombres seria 0
            const frac = fT(1, a, b, d);
            const davant = forma !== 'C' && Math.random() < 0.3; // e + a·x/d = f
            const dispLeft = e === 0 ? [frac] : davant ? [nT(e), frac] : [frac, nT(e)];
            return {
                leftA: a,
                leftB: b + e * d,
                rightC: 0,
                rightD: f * d,
                xSol,
                dispLeft,
                dispRight: [nT(f)],
                swapInitial: false,
                denominador: d,
            };
        }
        return genN1(false);
    }

    /** Nivell 5: e − (x + b)/d = f o −(x + b)/d + e = f: el menys canvia els dos signes del numerador. */
    function genMenysFraccio() {
        for (let safety = 0; safety < 200; safety++) {
            const d = pickOne([2, 3, 4, 5, 6]);
            const xSol = randIntNonZero(-12, 12);
            const b = randIntNonZero(-9, 9);
            const num = xSol + b;
            if (num % d !== 0 || num === 0) continue;
            const e = randIntNonZero(-9, 9);
            const f = e - num / d;
            if (f === 0) continue;
            if (e * d - b === 0) continue; // 6 − x − 6: la suma dels nombres seria 0
            const frac = fT(-1, 1, b, d);
            const dispLeft = Math.random() < 0.7 ? [nT(e), frac] : [frac, nT(e)];
            return {
                leftA: -1,
                leftB: e * d - b,
                rightC: 0,
                rightD: f * d,
                xSol,
                dispLeft,
                dispRight: [nT(f)],
                swapInitial: false,
                denominador: d,
            };
        }
        return genN1(false);
    }

    // -------- Generadors per nivell --------

    function genN1(leftToRightOnly, nomes = null) {
        // Si està actiu ?lefttoright=1, només permetem les formes A (ax=b)
        // i C (ax+b=c) — bloquegem B (b=ax) i D (c=ax+b). `nomes`: les formes permeses (la prova de nivell).
        const forms = nomes || (leftToRightOnly ? ['A', 'C'] : ['A', 'B', 'C', 'D']);
        const form = pickOne(forms);
        let lA, lB, rD, xSol;
        for (let safety = 0; safety < 60; safety++) {
            xSol = randIntNonZero(-9, 9);
            lA = randIntNonZero(-6, 6);
            if (Math.abs(lA) < 2) continue;
            if (form === 'A' || form === 'B') {
                lB = 0;
                rD = lA * xSol;
            } else {
                lB = randIntNonZero(-9, 9);
                rD = lA * xSol + lB;
                if (rD === 0) continue;
            }
            break;
        }
        const dispLeft = [xT(lA)];
        if (lB !== 0) dispLeft.push(nT(lB));
        const dispRight = [nT(rD)];
        const swapInitial = form === 'B' || form === 'D';
        return {
            leftA: lA,
            leftB: lB,
            rightC: 0,
            rightD: rD,
            xSol,
            dispLeft,
            dispRight,
            swapInitial,
        };
    }

    function genBothSidesX() {
        let lA, lB, rC, rD, xSol;
        for (let safety = 0; safety < 80; safety++) {
            xSol = randIntNonZero(-7, 7);
            lA = randIntNonZero(-5, 5);
            rC = randIntNonZero(-5, 5);
            if (Math.abs(lA - rC) < 2) continue;
            lB = randIntNonZero(-9, 9);
            rD = (lA - rC) * xSol + lB;
            if (rD === 0) continue;
            break;
        }
        return {
            leftA: lA,
            leftB: lB,
            rightC: rC,
            rightD: rD,
            xSol,
            dispLeft: [xT(lA), nT(lB)],
            dispRight: [xT(rC), nT(rD)],
            swapInitial: false,
        };
    }

    function genMultiTermX() {
        let lA, lB, rC, rD, xSol, a1, a2, c1, c2;
        let tries = 0;
        while (tries++ < 80) {
            xSol = randIntNonZero(-7, 7);
            lA = randIntNonZero(-8, 8);
            rC = randIntNonZero(-6, 6);
            if (Math.abs(lA - rC) < 2) continue;
            lB = randIntNonZero(-9, 9);
            rD = (lA - rC) * xSol + lB;
            if (rD === 0) continue;

            // Partim lA = a1 + a2 amb a1, a2 ≠ 0 i |·| ≤ 6
            let okA = false;
            for (let t = 0; t < 30; t++) {
                a1 = randIntNonZero(-6, 6);
                a2 = lA - a1;
                if (a2 !== 0 && Math.abs(a2) <= 6) {
                    okA = true;
                    break;
                }
            }
            if (!okA) continue;

            // Partim rC = c1 + c2 amb c1, c2 ≠ 0 i |·| ≤ 6
            let okC = false;
            for (let t = 0; t < 30; t++) {
                c1 = randIntNonZero(-6, 6);
                c2 = rC - c1;
                if (c2 !== 0 && Math.abs(c2) <= 6) {
                    okC = true;
                    break;
                }
            }
            if (!okC) continue;
            break;
        }
        if (tries >= 80) return genBothSidesX();

        return {
            leftA: lA,
            leftB: lB,
            rightC: rC,
            rightD: rD,
            xSol,
            dispLeft: [xT(a1), nT(lB), xT(a2)],
            dispRight: [xT(c1), nT(rD), xT(c2)],
            swapInitial: false,
        };
    }

    function genParens() {
        // Forma: a(x+b) + c·x + d  =  e(x+f) + g·x + h
        // Després de distribuir:  (a+c)·x + (a·b+d)  =  (e+g)·x + (e·f+h)
        let a, b, c, d, e, f, g, h, lA, lB, rC, rD, xSol;
        let tries = 0;
        while (tries++ < 120) {
            xSol = randIntNonZero(-7, 7);
            a = randIntNonZero(-5, 5);
            if (Math.abs(a) < 2) continue; // a=±1 fa la distribució trivial
            b = randIntNonZero(-6, 6);
            c = randIntNonZero(-5, 5);
            d = randIntNonZero(-9, 9);
            e = randIntNonZero(-5, 5);
            if (Math.abs(e) < 2) continue;
            f = randIntNonZero(-6, 6);
            g = randIntNonZero(-5, 5);

            lA = a + c;
            rC = e + g;
            if (lA === 0 || rC === 0) continue;
            if (Math.abs(lA - rC) < 2) continue;

            lB = a * b + d;
            if (lB === 0) continue;
            if (Math.abs(lB) > 30) continue;

            // rD = e·f + h, i alhora xSol = (rD - lB) / (lA - rC)
            //  ⇒ h = (lA - rC)·xSol + lB - e·f
            h = (lA - rC) * xSol + lB - e * f;
            if (h === 0) continue; // evitem "+0" amagat al display
            if (Math.abs(h) > 30) continue;

            rD = e * f + h;
            if (rD === 0) continue;
            if (Math.abs(rD) > 50) continue;
            break;
        }
        if (tries >= 120) return genBothSidesX();

        return {
            leftA: lA,
            leftB: lB,
            rightC: rC,
            rightD: rD,
            xSol,
            dispLeft: [pT(a, b), xT(c), nT(d)],
            dispRight: [pT(e, f), xT(g), nT(h)],
            swapInitial: false,
        };
    }

    function genLegacy(opIndex, TOTAL_OPERATIONS) {
        // Preserva exactament la lògica legacy original per opIndex.
        const xSol = randIntNonZero(-10, 10);
        let leftA, leftB, rightC, rightD;

        if (opIndex <= 1) {
            leftA = randIntNonZero(-6, 6);
            while (Math.abs(leftA) === 1) leftA = randIntNonZero(-6, 6);
            leftB = 0;
            rightC = 0;
            rightD = leftA * xSol;
        } else if (opIndex <= 3) {
            leftA = randIntNonZero(-5, 5);
            leftB = randIntNonZero(-10, 10);
            rightC = 0;
            rightD = leftA * xSol + leftB;
        } else if (opIndex <= 5 && opIndex !== TOTAL_OPERATIONS - 1) {
            leftA = randIntNonZero(-4, 4);
            rightC = randIntNonZero(-3, 3);
            while (rightC === leftA) rightC = randIntNonZero(-3, 3);
            leftB = randIntNonZero(-8, 8);
            rightD = (leftA - rightC) * xSol + leftB;
        } else {
            leftA = randIntNonZero(-6, 6);
            rightC = randIntNonZero(-5, 5);
            // rC ≠ lA (si no, «3x + 4 = 3x + 4»: no té una solució) i |lA − rC| ≠ 1. Abans el segon bucle
            // podia acabar amb rC = lA (corregit el 27/10/2026); les equacions bones no han canviat.
            while (rightC === leftA || Math.abs(leftA - rightC) === 1) rightC = randIntNonZero(-5, 5);
            leftB = randIntNonZero(-10, 10);
            rightD = (leftA - rightC) * xSol + leftB;
        }

        const dispLeft = [];
        if (leftA !== 0) dispLeft.push(xT(leftA));
        if (leftB !== 0) dispLeft.push(nT(leftB));
        if (dispLeft.length === 0) dispLeft.push(nT(0));

        const dispRight = [];
        if (rightC !== 0) dispRight.push(xT(rightC));
        if (rightD !== 0) dispRight.push(nT(rightD));
        if (dispRight.length === 0) dispRight.push(nT(0));

        return {
            leftA,
            leftB,
            rightC,
            rightD,
            xSol,
            dispLeft,
            dispRight,
            swapInitial: false,
        };
    }

    // ---- DETERMINACIÓ DELS PASSOS DE RESOLUCIÓ ----
    //
    // Ordre dels passos:
    //   1. distribute_left  (un per cada parèntesi a l'esquerra)
    //   2. distribute_right (un per cada parèntesi a la dreta)
    //   3. simplify_left_x  (si hi ha > 1 terme x a l'esquerra)
    //   4. simplify_left_n  (si hi ha > 1 terme independent a l'esquerra)
    //   5. simplify_right_x (si hi ha > 1 terme x a la dreta)
    //   6. simplify_right_n (si hi ha > 1 terme independent a la dreta)
    //   7. group_x          (si rC ≠ 0)
    //   8. group_num        (si lB ≠ 0)
    //   9. solve            (si lA ≠ 1)

    /** La fracció s·(a·x + b)/d multiplicada per d: el numerador (amb un parèntesi si hi ha un menys davant). */
    function sensaDenominador(t) {
        if (t.s > 0) return t.b === 0 ? [xT(t.a)] : [xT(t.a), nT(t.b)];
        return t.b === 0 ? [xT(-t.a)] : [pT(-1, t.b)];
    }

    /**
     * Treure el denominador (decisió 54, A1): es multiplica per d cada terme dels dos membres. La fracció
     * es queda amb el numerador (sense comptar: no és cap càlcul), i cada altre terme és un pas, d'esquerra a
     * dreta, amb una casella per al producte. step.hintLeft / hintRight: la línia que es veu, amb {k:'_in'} on
     * va la casella; els termes que encara no s'han multiplicat, «d · v» ({k:'_prod'}). errors: les respostes
     * equivocades que corresponen a un error típic i el missatge que l'orienta.
     */
    function passosDenominador(dispL, dispR) {
        const d = dispL.find(t => t.k === 'f').d;
        const result = [];
        const nou = t => (t.k === 'f' ? sensaDenominador(t) : t.k === 'n' ? [nT(t.v * d)] : [xT(t.c * d)]);
        const pendents = [];
        dispL.forEach((t, i) => t.k !== 'f' && pendents.push(['L', i]));
        dispR.forEach((t, i) => pendents.push(['R', i]));
        // estat: a cada costat, quins termes ja s'han multiplicat
        const fet = { L: new Set(dispL.map((t, i) => (t.k === 'f' ? i : -1)).filter(i => i >= 0)), R: new Set() };
        const linia = (costat, arr, actiu) =>
            arr.flatMap((t, i) => {
                if (costat === actiu[0] && i === actiu[1]) return [{ k: '_in' }];
                if (fet[costat].has(i)) return nou(t);
                return [{ k: '_prod', d, v: t.k === 'n' ? t.v : t.c, x: t.k === 'x' }];
            });
        const despres = arr => arr.flatMap(nou);
        let anteriorL = dispL.slice();
        let anteriorR = dispR.slice();
        pendents.forEach(([costat, i], n) => {
            const t = (costat === 'L' ? dispL : dispR)[i];
            const v = t.k === 'n' ? t.v : t.c;
            const primer = n === 0;
            const ultim = n === pendents.length - 1;
            const hintLeft = linia('L', dispL, [costat, i]);
            const hintRight = linia('R', dispR, [costat, i]);
            fet[costat].add(i);
            const parcial = (c, arr) =>
                arr.flatMap((u, j) =>
                    fet[c].has(j) ? nou(u) : [{ k: '_prod', d, v: u.k === 'n' ? u.v : u.c, x: u.k === 'x' }]
                );
            const afterL = ultim ? despres(dispL) : parcial('L', dispL);
            const afterR = ultim ? despres(dispR) : parcial('R', dispR);
            const vs = `${v < 0 ? '(' + v + ')' : v}`.replace('-', '−');
            const errors = [
                [v, `Has de multiplicar per ${d} tots els termes, també aquest.`],
                [v + d, `No sumis el ${d}: multiplica-hi el terme.`],
            ];
            if (v % d === 0) errors.push([v / d, `No divideixis: multiplica per ${d}.`]);
            if (v !== 0) errors.push([-v * d, 'Compte amb el signe: multiplica el terme amb el seu signe.']);
            result.push({
                type: 'clear_den',
                instruction: primer
                    ? `Treu el denominador: multiplica per ${d} tots els termes dels dos membres. Quant val ${vs} · ${d}?`
                    : `Multiplica també aquest terme per ${d}: quant val ${vs} · ${d}?`,
                answer: v * d,
                label: 'Terme multiplicat',
                denominador: d,
                hintLeft,
                hintRight,
                errors: errors.filter(([x], k, arr) => x !== v * d && arr.findIndex(([y]) => y === x) === k),
                dispLeftBefore: anteriorL,
                dispRightBefore: anteriorR,
                dispLeftAfter: afterL,
                dispRightAfter: afterR,
            });
            anteriorL = afterL;
            anteriorR = afterR;
        });
        return { result, dispL: despres(dispL), dispR: despres(dispR) };
    }

    function determineSteps(eq) {
        const result = [];
        let dispL = eq.dispLeft.slice();
        let dispR = eq.dispRight.slice();
        if (dispL.some(t => t.k === 'f')) {
            const den = passosDenominador(dispL, dispR);
            result.push(...den.result);
            dispL = den.dispL;
            dispR = den.dispR;
        }
        let lA = eq.leftA,
            lB = eq.leftB,
            rC = eq.rightC,
            rD = eq.rightD;

        // 1. distribute_left
        while (true) {
            const idx = dispL.findIndex(t => t.k === 'p');
            if (idx === -1) break;
            const paren = dispL[idx];
            const newConst = paren.c * paren.n;
            const newDispL = dispL.slice();
            newDispL.splice(idx, 1, xT(paren.c), nT(newConst));
            result.push({
                type: 'distribute_left',
                instruction:
                    paren.c === -1
                        ? 'Treu el parèntesi: el menys de davant canvia el signe de cada terme de dins. Quin terme independent queda?'
                        : `Aplica la propietat distributiva al parèntesi de l'esquerra`,
                answer: newConst,
                label: 'Terme independent',
                distIdx: idx,
                distOuter: paren.c,
                distInner: paren.n,
                errors: errorsParentesi(paren.c, paren.n),
                dispLeftBefore: dispL,
                dispRightBefore: dispR.slice(),
                dispLeftAfter: newDispL,
                dispRightAfter: dispR.slice(),
            });
            dispL = newDispL;
        }

        // 2. distribute_right
        while (true) {
            const idx = dispR.findIndex(t => t.k === 'p');
            if (idx === -1) break;
            const paren = dispR[idx];
            const newConst = paren.c * paren.n;
            const newDispR = dispR.slice();
            newDispR.splice(idx, 1, xT(paren.c), nT(newConst));
            result.push({
                type: 'distribute_right',
                instruction: `Aplica la propietat distributiva al parèntesi de la dreta`,
                answer: newConst,
                label: 'Terme independent',
                distIdx: idx,
                distOuter: paren.c,
                distInner: paren.n,
                errors: errorsParentesi(paren.c, paren.n),
                dispLeftBefore: dispL.slice(),
                dispRightBefore: dispR,
                dispLeftAfter: dispL.slice(),
                dispRightAfter: newDispR,
            });
            dispR = newDispR;
        }

        // 3. simplify_left_x
        {
            const xs = dispL.filter(t => t.k === 'x');
            if (xs.length > 1) {
                const sum = xs.reduce((s, t) => s + t.c, 0);
                const newDispL = [];
                let placed = false;
                for (const t of dispL) {
                    if (t.k === 'x') {
                        if (!placed) {
                            newDispL.push(xT(sum));
                            placed = true;
                        }
                    } else {
                        newDispL.push(t);
                    }
                }
                result.push({
                    type: 'simplify_left_x',
                    instruction: `Suma els termes amb x del costat esquerre`,
                    answer: sum,
                    label: 'Coeficient de x',
                    errors: errorsReduir(xs.map(t => t.c)),
                    dispLeftBefore: dispL,
                    dispRightBefore: dispR.slice(),
                    dispLeftAfter: newDispL,
                    dispRightAfter: dispR.slice(),
                });
                dispL = newDispL;
            }
        }

        // 4. simplify_left_n
        {
            const ns = dispL.filter(t => t.k === 'n');
            if (ns.length > 1) {
                const sum = ns.reduce((s, t) => s + t.v, 0);
                const newDispL = [];
                let placed = false;
                for (const t of dispL) {
                    if (t.k === 'n') {
                        if (!placed) {
                            newDispL.push(nT(sum));
                            placed = true;
                        }
                    } else {
                        newDispL.push(t);
                    }
                }
                result.push({
                    type: 'simplify_left_n',
                    instruction: `Suma els termes independents del costat esquerre`,
                    answer: sum,
                    label: 'Terme independent',
                    errors: errorsReduir(ns.map(t => t.v)),
                    dispLeftBefore: dispL,
                    dispRightBefore: dispR.slice(),
                    dispLeftAfter: newDispL,
                    dispRightAfter: dispR.slice(),
                });
                dispL = newDispL;
            }
        }

        // 5. simplify_right_x
        {
            const xs = dispR.filter(t => t.k === 'x');
            if (xs.length > 1) {
                const sum = xs.reduce((s, t) => s + t.c, 0);
                const newDispR = [];
                let placed = false;
                for (const t of dispR) {
                    if (t.k === 'x') {
                        if (!placed) {
                            newDispR.push(xT(sum));
                            placed = true;
                        }
                    } else {
                        newDispR.push(t);
                    }
                }
                result.push({
                    type: 'simplify_right_x',
                    instruction: `Suma els termes amb x del costat dret`,
                    answer: sum,
                    label: 'Coeficient de x',
                    errors: errorsReduir(xs.map(t => t.c)),
                    dispLeftBefore: dispL.slice(),
                    dispRightBefore: dispR,
                    dispLeftAfter: dispL.slice(),
                    dispRightAfter: newDispR,
                });
                dispR = newDispR;
            }
        }

        // 6. simplify_right_n
        {
            const ns = dispR.filter(t => t.k === 'n');
            if (ns.length > 1) {
                const sum = ns.reduce((s, t) => s + t.v, 0);
                const newDispR = [];
                let placed = false;
                for (const t of dispR) {
                    if (t.k === 'n') {
                        if (!placed) {
                            newDispR.push(nT(sum));
                            placed = true;
                        }
                    } else {
                        newDispR.push(t);
                    }
                }
                result.push({
                    type: 'simplify_right_n',
                    instruction: `Suma els termes independents del costat dret`,
                    answer: sum,
                    label: 'Terme independent',
                    errors: errorsReduir(ns.map(t => t.v)),
                    dispLeftBefore: dispL.slice(),
                    dispRightBefore: dispR,
                    dispLeftAfter: dispL.slice(),
                    dispRightAfter: newDispR,
                });
                dispR = newDispR;
            }
        }

        // 7. group_x — passem x al costat esquerre
        if (rC !== 0) {
            const newLA = lA - rC;
            const newDispL = [];
            if (newLA !== 0) newDispL.push(xT(newLA));
            if (lB !== 0) newDispL.push(nT(lB));
            if (newDispL.length === 0) newDispL.push(nT(0));
            const newDispR = [];
            if (rD !== 0) newDispR.push(nT(rD));
            if (newDispR.length === 0) newDispR.push(nT(0));
            result.push({
                type: 'group_x',
                instruction: `Quant val el coeficient de la x?`,
                answer: newLA,
                // el terme de la x de la dreta passat sense canviar-li el signe (mode guia: js/guia.js)
                errors: [[lA + rC, ERROR_SIGNE_PASSAR, 'AILLAR_SIGNE']],
                label: 'Coeficient de x',
                dispLeftBefore: dispL,
                dispRightBefore: dispR,
                dispLeftAfter: newDispL,
                dispRightAfter: newDispR,
            });
            dispL = newDispL;
            dispR = newDispR;
            lA = newLA;
        }

        // 8. group_num — passem el terme independent a la dreta
        if (lB !== 0) {
            const newRD = rD - lB;
            const newDispL = [];
            if (lA !== 0) newDispL.push(xT(lA));
            if (newDispL.length === 0) newDispL.push(nT(0));
            const newDispR = [nT(newRD)];
            result.push({
                type: 'group_num',
                instruction: `Quant val el terme independent?`,
                answer: newRD,
                errors: [[rD + lB, ERROR_SIGNE_PASSAR, 'AILLAR_SIGNE']],
                label: 'Terme independent',
                dispLeftBefore: dispL,
                dispRightBefore: dispR,
                dispLeftAfter: newDispL,
                dispRightAfter: newDispR,
            });
            dispL = newDispL;
            dispR = newDispR;
        }

        // 9. solve — dividim pel coeficient de la x
        if (lA !== 1) {
            const newDispL = [xT(1)];
            const newDispR = [nT(eq.xSol)];
            result.push({
                type: 'solve',
                instruction: `Quina és la solució de l'equació?`,
                answer: eq.xSol,
                // el signe perdut en dividir pel coeficient (−3x = 12 → x = 4)
                errors: eq.xSol !== 0 ? [[-eq.xSol, ERROR_SIGNE_DIVIDIR, 'DIVIDIR_SIGNE']] : [],
                label: 'Valor de x',
                dispLeftBefore: dispL,
                dispRightBefore: dispR,
                dispLeftAfter: newDispL,
                dispRightAfter: newDispR,
            });
        }

        return result;
    }

    /**
     * El nivell de l'escala de la Maryam d'una equació generada (el mode guia: va amb cada pregunta, perquè una tanda
     * barreja equacions de nivells d'abans): 6 amb un menys davant de la fracció, 5 amb un denominador, 4 amb parèntesis, 3 amb la x als dos costats o en
     * més d'un terme, 2 amb un nombre al costat de la x (ax + b = c), 1 la resta (ax = b). Pur: no sorteja res.
     */
    function nivellEscala(eq) {
        const tots = [...(eq.dispLeft || []), ...(eq.dispRight || [])];
        if (tots.some(t => t.k === 'f')) return tots.some(t => t.k === 'f' && t.s < 0) ? 6 : 5;
        if (tots.some(t => t.k === 'p')) return 4;
        const xs = c => (c || []).filter(t => t.k === 'x').length;
        const xL = xs(eq.dispLeft);
        const xR = xs(eq.dispRight);
        if ((xL && xR) || xL > 1 || xR > 1) return 3;
        const costatX = xL ? eq.dispLeft : eq.dispRight;
        return (costatX || []).some(t => t.k === 'n') ? 2 : 1;
    }

    /** L'etiqueta de cada tipus de pas (el mode guia: quin pas falla). */
    const PAS = {
        clear_den: 'PAS_DENOMINADOR',
        distribute_left: 'PAS_PARENTESI',
        distribute_right: 'PAS_PARENTESI',
        simplify_left_x: 'PAS_REDUIR',
        simplify_left_n: 'PAS_REDUIR',
        simplify_right_x: 'PAS_REDUIR',
        simplify_right_n: 'PAS_REDUIR',
        group_x: 'PAS_TRANSPOSAR',
        group_num: 'PAS_TRANSPOSAR',
        solve: 'PAS_AILLAR',
    };

    /**
     * Les etiquetes d'una resposta equivocada a un pas (el mode guia; la Maryam les guarda tal com arriben): el tipus
     * de pas i, a treure denominadors, quin dels errors coneguts és (els mateixos valors, i en el mateix ordre, que els
     * missatges de clear_den). Pur.
     */
    function etiquetesError(step, valor) {
        const t = [];
        if (!step || valor === step.answer) return t;
        if (PAS[step.type]) t.push(PAS[step.type]);
        if (step.type === 'clear_den' && step.denominador) {
            const d = step.denominador;
            const v = step.answer / d;
            if (valor === v) t.push('DEN_UN_TERME');
            else if (valor === v + d) t.push('DEN_SUMA');
            else if (v % d === 0 && valor === v / d) t.push('DEN_DIVIDEIX');
            else if (v !== 0 && valor === -v * d) t.push('DEN_SIGNE');
        }
        return t;
    }

    return {
        xT,
        nT,
        pT,
        fT,
        generateEquation,
        determineSteps,
        nivellEscala,
        etiquetesError,
        errorsParentesi,
        errorsReduir,
    };
})();
