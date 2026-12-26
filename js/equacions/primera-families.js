/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/equacions/primera-families.js
 * ROL: Les equacions de «la primera activitat» (js/equacions/primera.js): famílies d'equacions que creixen. Cada
 *      equació és l'anterior amb una sola cosa més, i quan se'n treu queda una equació que l'alumne ja ha fet
 *      (decisions D i R1 del David, 24/12/2026). Pur: sense DOM.
 *
 *        1  3x = 12                 4  3(x + 5) = x + 29       (el parèntesi)
 *        2  3x + 5 = 20             5  (x + 5)/3 = x − 5       (la fracció)
 *        3  3x + 5 = x + 17         6  2 − (x + 5)/3 = x − 5   (el menys de davant)
 *
 *      Només nombres positius a l'esquerra, i solucions enteres, positives i diferents d'un pas al següent (no es pot
 *      respondre amb la d'abans). No se sortegen: són una llista, i cada alumne les veu en un ordre diferent (js/primera/torns.js).
 *
 *   PASSOS                      → quants en té, de passos, l'escala de la Maryam
 *   equacio(familia, pas)       → l'equació, en el format de math-engine.js
 *   nous(pas)                   → quants passos de la resolució, els primers, són el que té de nou: els que ja surten fets
 *                                 quan l'alumne diu que encara no ho veu clar i l'acaba ell
 * ============================================================================
 */
import { MathEngine } from './math-engine.js';

const { xT, nT, pT, fT } = MathEngine;

export const PASSOS = 6;

/**
 * Una família: a, el coeficient (i el denominador); b, el nombre que se suma; e, el coeficient de la x de la dreta;
 * n, el nombre de davant de la fracció (pas 6); x, la solució a cada pas. Els nombres de la dreta surten d'aquí.
 */
export const FAMILIES = Object.freeze([
    { a: 3, b: 5, e: 1, n: 2, x: [4, 5, 6, 7, 10, 4] },
    { a: 2, b: 3, e: 1, n: 4, x: [5, 6, 7, 2, 5, 3] },
    { a: 4, b: 1, e: 2, n: 6, x: [6, 5, 4, 3, 7, 3] },
    { a: 5, b: 2, e: 2, n: 3, x: [3, 6, 5, 4, 8, 3] },
    { a: 3, b: 4, e: 1, n: 5, x: [7, 5, 3, 6, 8, 5] },
    { a: 2, b: 7, e: 1, n: 8, x: [9, 5, 8, 6, 11, 1] },
    { a: 3, b: 2, e: 1, n: 6, x: [6, 4, 5, 8, 7, 1] },
    { a: 4, b: 3, e: 1, n: 4, x: [5, 7, 4, 2, 9, 5] },
    { a: 5, b: 1, e: 3, n: 7, x: [4, 7, 6, 2, 9, 4] },
    { a: 2, b: 5, e: 1, n: 9, x: [8, 3, 4, 6, 7, 3] },
]);

/** ax + b = c: passar el nombre · la x als dos costats: passar la x · el parèntesi · la fracció (dos termes) · i amb un
 *  menys al davant (tres termes, el parèntesi i ajuntar els nombres). */
const NOUS = Object.freeze([0, 1, 1, 1, 2, 5]);
export const nous = pas => NOUS[pas - 1];

/** Els termes de cada costat. */
function costats({ a, b, e, n, x }, pas) {
    const s = x[pas - 1];
    const fraccio = (s + b) / a;
    switch (pas) {
        case 1:
            return [[xT(a)], [nT(a * s)]];
        case 2:
            return [[xT(a), nT(b)], [nT(a * s + b)]];
        case 3:
            return [
                [xT(a), nT(b)],
                [xT(e), nT((a - e) * s + b)],
            ];
        case 4:
            return [[pT(a, b)], [xT(e), nT((a - e) * s + a * b)]];
        case 5:
            return [[fT(1, 1, b, a)], [xT(1), nT(fraccio - s)]];
        default:
            return [
                [nT(n), fT(-1, 1, b, a)],
                [xT(1), nT(n - fraccio - s)],
            ];
    }
}

/** [coeficient de la x, terme independent] d'un costat, multiplicat pel denominador. */
const canonic = (termes, d) =>
    termes.reduce(
        ([cx, ci], t) => {
            if (t.k === 'n') return [cx, ci + t.v * d];
            if (t.k === 'x') return [cx + t.c * d, ci];
            if (t.k === 'p') return [cx + t.c * d, ci + t.c * t.n * d];
            return [cx + (t.s * t.a * d) / t.d, ci + (t.s * t.b * d) / t.d];
        },
        [0, 0]
    );

export function equacio(familia, pas) {
    const f = FAMILIES[familia];
    const [dispLeft, dispRight] = costats(f, pas);
    const d = pas >= 5 ? f.a : 1;
    const [leftA, leftB] = canonic(dispLeft, d);
    const [rightC, rightD] = canonic(dispRight, d);
    return {
        leftA,
        leftB,
        rightC,
        rightD,
        xSol: f.x[pas - 1],
        dispLeft,
        dispRight,
        swapInitial: false,
        ...(d > 1 ? { denominador: d } : {}),
    };
}
