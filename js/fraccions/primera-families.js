/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/fraccions/primera-families.js
 * ROL: Les operacions de «la primera activitat» de sumar i restar fraccions (js/fraccions/primera.js), una per a cada pas de
 *      l'escala de la Maryam:
 *        1  el mateix denominador      2  un denominador múltiple de l'altre      3  denominadors qualssevol
 *      No se sortegen: són una llista, i cada alumne els veu en un ordre diferent (js/primera/torns.js). Pur: sense DOM ni atzar.
 *
 *   PASSOS                  → quants en té, de passos, l'escala de la Maryam
 *   operacio(familia, pas)  → { nivell, a: { n, d }, op, b: { n, d } }, com la pissarra (resolucio.js)
 *   nous(pas)               → quants passos, els primers, surten fets quan l'alumne diu que encara no ho veu clar
 *   llegeix(text)           → l'operació d'un text («1/2 + 3/8»)
 * DEPENDÈNCIES: Cap.
 * ============================================================================
 */

/** El resultat no és mai 0 ni negatiu, i les fraccions són irreductibles. */
export const FAMILIES = Object.freeze([
    ['2/7 + 3/7', '1/2 + 3/8', '1/4 + 5/6'],
    ['7/9 - 2/9', '5/6 - 1/3', '3/4 - 1/6'],
    ['4/9 + 1/9', '2/3 + 1/9', '2/3 + 1/5'],
    ['5/8 - 3/8', '7/8 - 1/4', '4/5 - 1/2'],
    ['1/5 + 3/5', '1/4 + 5/12', '3/8 + 1/6'],
    ['6/7 - 4/7', '9/10 - 2/5', '5/6 - 2/9'],
    ['3/8 + 1/8', '3/5 + 1/10', '1/2 + 3/7'],
    ['5/6 - 1/6', '3/4 - 1/2', '7/8 - 1/3'],
    ['5/9 + 2/9', '1/3 + 5/6', '1/6 + 4/9'],
    ['4/5 - 2/5', '8/9 - 2/3', '5/7 - 1/2'],
]);
export const PASSOS = 3;

export function llegeix(text, nivell) {
    const [a, op, b] = text.split(' ');
    const fraccio = t => {
        const [n, d] = t.split('/').map(Number);
        return { n, d };
    };
    return { nivell, a: fraccio(a), op, b: fraccio(b) };
}
export const operacio = (familia, pas) => llegeix(FAMILIES[familia][pas - 1], pas);

/** Amb denominadors diferents, el que hi ha de nou és escriure-les amb el mateix (dos passos); l'alumne suma o resta. */
export const nous = pas => (pas === 1 ? 0 : 2);
