/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/sistemes-equacions/primera-families.js
 * ROL: Els sistemes de «la primera activitat» (js/sistemes-equacions/primera.js), un per a cada pas de l'escala de la Maryam:
 *      1, substitució (una lletra amb coeficient 1 o −1); 2, reducció multiplicant una equació.
 *      No se sortegen: són una llista, i cada alumne els veu en un ordre diferent (js/primera/torns.js). Pur: sense DOM ni atzar.
 *
 *   PASSOS                → quants en té, de passos, l'escala de la Maryam
 *   sistema(familia, pas) → el sistema, com els de math-engine.js, amb el nivell de la pissarra (resolucio.js)
 *   nous(pas)             → quants passos, els primers, surten fets quan l'alumne diu que encara no ho veu clar
 * DEPENDÈNCIES: Cap.
 * ============================================================================
 */

/** substitucio: [a1, b1, a2, b2, x, y, equació, lletra que s'aïlla] · reduccio: [a1, b1, a2, b2, x, y, equació, factor, lletra] */
export const FAMILIES = Object.freeze([
    { substitucio: [1, 2, 3, -1, 3, 2, 1, 'x'], reduccio: [2, 3, -1, 2, 4, 1, 2, 2, 'x'] },
    { substitucio: [2, 1, 3, 2, 1, 4, 1, 'y'], reduccio: [3, -1, 2, 3, 2, 5, 1, 3, 'y'] },
    { substitucio: [3, 2, 1, -3, 4, 1, 2, 'x'], reduccio: [-1, 3, 3, 2, 5, -2, 1, 3, 'x'] },
    { substitucio: [2, -3, 4, 1, 2, -1, 2, 'y'], reduccio: [2, 4, 3, -2, -1, 3, 2, 2, 'y'] },
    { substitucio: [1, -3, 2, 1, -2, 1, 1, 'x'], reduccio: [3, 1, -1, 2, 3, -4, 2, 3, 'x'] },
    { substitucio: [3, 1, 2, 3, 2, -3, 1, 'y'], reduccio: [1, -2, 3, 4, 4, 2, 1, 2, 'y'] },
    { substitucio: [2, 3, 1, 4, -1, 3, 2, 'x'], reduccio: [-2, 1, 4, 3, -3, 2, 1, 2, 'x'] },
    { substitucio: [4, 3, 3, 1, 3, -2, 2, 'y'], reduccio: [3, 3, 2, -1, 1, 3, 2, 3, 'y'] },
    { substitucio: [1, 4, 2, 3, 5, -1, 1, 'x'], reduccio: [4, -1, -2, 3, 2, 3, 2, 2, 'x'] },
    { substitucio: [-2, 1, 3, 2, 1, 5, 1, 'y'], reduccio: [2, -1, 1, 3, 3, -1, 1, 3, 'y'] },
]);
export const PASSOS = 2;

/** De substitució, triar què s'aïlla i aïllar-ho; de reducció, per quant es multiplica. */
export const nous = pas => (pas === 1 ? 3 : 1);

export function sistema(familia, pas) {
    const f = FAMILIES[familia];
    const [a1, b1, a2, b2, x0, y0, eq, ...mes] = pas === 1 ? f.substitucio : f.reduccio;
    const base = { a1, b1, c1: a1 * x0 + b1 * y0, a2, b2, c2: a2 * x0 + b2 * y0, x0, y0 };
    if (pas === 2) {
        const [factor, elimVar] = mes;
        return { nivell: 3, type: 'reduc', ...base, elimVar, tipus: 'multiply', factor, elimEq: eq };
    }
    const [isoVar] = mes;
    const [a, b] = eq === 1 ? [a1, b1] : [a2, b2];
    const [isoCoef, otherCoef] = isoVar === 'x' ? [a, b] : [b, a];
    return { nivell: 1, type: 'subst', ...base, isoEq: eq, isoVar, isoCoef, otherCoef };
}
