/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/sistemes-equacions/math-engine.js
 * ROL: Els generadors de «Sistemes d'equacions» (sistemes-equacions.html), mòdul pur: abans eren dins del
 *      controlador de la pàgina (sistemes-equacions.js), i s'hi han mogut tal qual perquè la resolució pas a pas
 *      (js/sistemes-equacions/resolucio.js, decisió 41) els pugui fer servir. L'activitat no canvia.
 * ARQUITECTURA: cap DOM; l'atzar, a través de utils.js (les sessions fixes el poden sembrar).
 *   genRepte1(opIdx)  substitució: una lletra amb coeficient ±1 (isoEq, isoVar, isoCoef)
 *   genRepte2(opIdx, opcions?)  reducció: 'direct' (coeficients oposats) o 'multiply' (una equació per factor);
 *                     opcions.tipus el fixa
 *   genRepte3(opIdx)  igualació: la mateixa lletra amb coeficient ±1 a les dues equacions
 *   Cada sistema: a1x + b1y = c1, a2x + b2y = c2, compatible determinat, solució entera (x0, y0).
 * DEPENDÈNCIES: utils.js.
 * ============================================================================
 */

import { pick, randIntNonZero } from '../utils.js';

// ── Repte 1: Substitució ────────────────────────────────
export function genRepte1(opIdx) {
    var x0 = randIntNonZero(-5, 5);
    var y0 = randIntNonZero(-5, 5);
    var isoEq = pick([1, 2]);
    var isoVar = pick(['x', 'y']);
    var isoCoef = pick([1, -1]);
    var otherCoef = randIntNonZero(-4, 4);

    var a1, b1, c1, a2, b2, c2;
    if (isoEq === 1 && isoVar === 'x') {
        a1 = isoCoef;
        b1 = otherCoef;
        c1 = a1 * x0 + b1 * y0;
        a2 = randIntNonZero(-4, 4);
        b2 = randIntNonZero(-4, 4);
        c2 = a2 * x0 + b2 * y0;
    } else if (isoEq === 1 && isoVar === 'y') {
        b1 = isoCoef;
        a1 = otherCoef;
        c1 = a1 * x0 + b1 * y0;
        a2 = randIntNonZero(-4, 4);
        b2 = randIntNonZero(-4, 4);
        c2 = a2 * x0 + b2 * y0;
    } else if (isoEq === 2 && isoVar === 'x') {
        a2 = isoCoef;
        b2 = otherCoef;
        c2 = a2 * x0 + b2 * y0;
        a1 = randIntNonZero(-4, 4);
        b1 = randIntNonZero(-4, 4);
        c1 = a1 * x0 + b1 * y0;
    } else {
        b2 = isoCoef;
        a2 = otherCoef;
        c2 = a2 * x0 + b2 * y0;
        a1 = randIntNonZero(-4, 4);
        b1 = randIntNonZero(-4, 4);
        c1 = a1 * x0 + b1 * y0;
    }

    // Garantim que el sistema és compatible determinat: det = a1·b2 − a2·b1 ≠ 0
    var det = a1 * b2 - a2 * b1;
    if (det === 0) return genRepte1(opIdx);

    return {
        type: 'subst',
        a1: a1,
        b1: b1,
        c1: c1,
        a2: a2,
        b2: b2,
        c2: c2,
        x0: x0,
        y0: y0,
        isoEq: isoEq,
        isoVar: isoVar,
        isoCoef: isoCoef,
        otherCoef: otherCoef,
    };
}

// ── Repte 2: Reducció ───────────────────────────────────
// opcions.tipus ('direct' | 'multiply') fixa el tipus: la Maryam vol només sistemes on cal multiplicar una equació
// (?tipus=multiplica en mode guia, i la prova de nivell). Sense opcions, el de sempre (el 1r directe, després 1 de 3
// multiplicant) i la mateixa seqüència d'atzar.
export function genRepte2(opIdx, opcions) {
    var fixat = opcions && (opcions.tipus === 'direct' || opcions.tipus === 'multiply') ? opcions.tipus : null;
    var x0 = randIntNonZero(-5, 5);
    var y0 = randIntNonZero(-5, 5);
    var elimVar = pick(['x', 'y']);
    var tipus = fixat || (opIdx === 0 ? 'direct' : pick(['direct', 'direct', 'multiply']));

    var a1,
        b1,
        c1,
        a2,
        b2,
        c2,
        factor = 1,
        elimEq = null;

    if (tipus === 'direct') {
        var coefElim = randIntNonZero(1, 4);
        if (elimVar === 'x') {
            a1 = coefElim;
            a2 = -coefElim;
            b1 = randIntNonZero(-4, 4);
            b2 = randIntNonZero(-4, 4);
        } else {
            b1 = coefElim;
            b2 = -coefElim;
            a1 = randIntNonZero(-4, 4);
            a2 = randIntNonZero(-4, 4);
        }
        c1 = a1 * x0 + b1 * y0;
        c2 = a2 * x0 + b2 * y0;
    } else {
        factor = pick([2, 3]);
        elimEq = pick([1, 2]);
        var coefBase = randIntNonZero(1, 3);
        if (elimVar === 'x') {
            if (elimEq === 1) {
                a2 = coefBase * factor;
                a1 = -coefBase;
            } else {
                a1 = coefBase * factor;
                a2 = -coefBase;
            }
            b1 = randIntNonZero(-3, 3);
            b2 = randIntNonZero(-3, 3);
        } else {
            if (elimEq === 1) {
                b2 = coefBase * factor;
                b1 = -coefBase;
            } else {
                b1 = coefBase * factor;
                b2 = -coefBase;
            }
            a1 = randIntNonZero(-3, 3);
            a2 = randIntNonZero(-3, 3);
        }
        c1 = a1 * x0 + b1 * y0;
        c2 = a2 * x0 + b2 * y0;
    }

    var det = a1 * b2 - a2 * b1;
    if (det === 0) return genRepte2(opIdx, opcions);

    return {
        type: 'reduc',
        a1: a1,
        b1: b1,
        c1: c1,
        a2: a2,
        b2: b2,
        c2: c2,
        x0: x0,
        y0: y0,
        elimVar: elimVar,
        tipus: tipus,
        factor: factor,
        elimEq: elimEq,
    };
}

// ── Repte 3: Igualació ──────────────────────────────────
export function genRepte3(opIdx) {
    var coefResult,
        tries = 0;
    var a1, b1, c1, a2, b2, c2, isoVar, isoCoef1, isoCoef2, altCoef1, altCoef2;
    do {
        var x0_ = randIntNonZero(-5, 5);
        var y0_ = randIntNonZero(-5, 5);
        isoVar = pick(['x', 'y']);
        isoCoef1 = pick([1, -1]);
        isoCoef2 = pick([1, -1]);
        altCoef1 = randIntNonZero(-4, 4);
        altCoef2 = randIntNonZero(-4, 4);

        if (isoVar === 'x') {
            a1 = isoCoef1;
            b1 = altCoef1;
            a2 = isoCoef2;
            b2 = altCoef2;
        } else {
            a1 = altCoef1;
            b1 = isoCoef1;
            a2 = altCoef2;
            b2 = isoCoef2;
        }
        c1 = a1 * x0_ + b1 * y0_;
        c2 = a2 * x0_ + b2 * y0_;

        // coefResult: coeficient de varAlt en l'equació resultant d'igualar les
        // dues expressions aïllades. Es calcula com (-isoC1·altC1) - (-isoC2·altC2).
        coefResult = -isoCoef1 * altCoef1 - -isoCoef2 * altCoef2;

        if (coefResult !== 0) {
            // Garantim sistema compatible determinat
            var det = a1 * b2 - a2 * b1;
            if (det === 0) {
                tries++;
                continue;
            }
            return {
                type: 'igual',
                a1: a1,
                b1: b1,
                c1: c1,
                a2: a2,
                b2: b2,
                c2: c2,
                x0: x0_,
                y0: y0_,
                isoVar: isoVar,
                isoCoef1: isoCoef1,
                isoCoef2: isoCoef2,
                altCoef1: altCoef1,
                altCoef2: altCoef2,
            };
        }
        tries++;
    } while (tries < 50);
    return genRepte3(opIdx);
}
