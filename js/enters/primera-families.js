/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/enters/primera-families.js
 * ROL: Les operacions de «la primera activitat» de nombres enters (js/enters/primera.js): famílies d'operacions que creixen.
 *      Després de la suma, cada una és l'anterior amb una cosa més. Pur: sense DOM ni atzar.
 *
 *        1  −7 + 3                    4  5 · 2 + 3 · (−4)
 *        2  3 · (−4)                  5  5 · 2 + 3 · (−4) − 6
 *        3  5 + 3 · (−4)
 *
 *      Al pas 3, la suma és abans que el producte: calculada d'esquerra a dreta, l'operació dona un altre resultat. A totes hi
 *      ha algun nombre negatiu o el resultat ho és, i el resultat no és mai el de cap altra de la mateixa família. No se
 *      sortegen: són una llista, i cada alumne les veu en un ordre diferent (js/primera/torns.js).
 *
 *   PASSOS                      → quants en té, de passos, l'escala de la Maryam (els nivells de la pissarra)
 *   operacio(familia, pas)      → els tokens de l'operació, en el format de math-engine.js
 *   nous(pas)                   → quants passos, els primers, surten fets quan l'alumne diu que encara no ho veu clar
 *                                 (enters.js, posaExpressio: el signe, a les d'una sola operació; si no, les operacions)
 * DEPENDÈNCIES: Cap.
 * ============================================================================
 */
export const PASSOS = 5;

export const FAMILIES = Object.freeze([
    ['-7 + 3', '3 · (-4)', '5 + 3 · (-4)', '5 · 2 + 3 · (-4)', '5 · 2 + 3 · (-4) - 6'],
    ['4 - 9', '-2 · 6', '8 - 2 · 6', '8 · 3 - 2 · 6', '8 · 3 - 15 - 2 · 6'],
    ['-2 - 6', '-5 · (-3)', '4 - 5 · (-3)', '4 · (-2) - 5 · (-3)', '4 · (-2) - 5 · (-3) - 10'],
    ['3 - (-5)', '-12 : 4', '2 - 12 : 4', '2 · (-6) - 12 : 4', '7 + 2 · (-6) - 12 : 4'],
    ['-9 + 4', '6 · (-2)', '9 + 6 · (-2)', '9 · 2 + 6 · (-2)', '9 · 2 + 6 · (-2) - 10'],
    ['6 - 10', '-3 · 5', '7 - 3 · 5', '7 · 2 - 3 · 5', '7 · 2 - 3 · 5 + 8'],
    ['-4 - 5', '-20 : (-4)', '3 - 20 : (-4)', '3 · (-4) - 20 : (-4)', '3 · (-4) + 10 - 20 : (-4)'],
    ['2 + (-8)', '4 · (-5)', '6 + 4 · (-5)', '6 · 2 + 4 · (-5)', '6 · 2 + 4 · (-5) + 5'],
    ['5 - 12', '-18 : 3', '4 - 18 : 3', '4 · 3 - 18 : 3', '-9 + 4 · 3 - 18 : 3'],
    ['-6 - (-2)', '-7 · (-2)', '-5 - 7 · (-2)', '-5 · 4 - 7 · (-2)', '11 - 5 · 4 - 7 · (-2)'],
]);

/** El signe · el signe · la multiplicació · la primera multiplicació (en queda una com les del pas d'abans) · totes dues. */
const NOUS = Object.freeze([1, 1, 1, 1, 2]);
export const nous = pas => NOUS[pas - 1];

export const operacio = (familia, pas) =>
    FAMILIES[familia][pas - 1]
        .split(' ')
        .map(t => (/^[-+·:]$/.test(t) ? { type: 'op', val: t } : { type: 'num', val: Number(t.replace(/[()]/g, '')) }));
