/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/fraccions/primera-families-producte.js
 * ROL: Les operacions de «la primera activitat» de multiplicar i dividir fraccions (js/fraccions/primera.js): 1, un producte;
 *      2, una divisió. A l'escala de la Maryam són el mateix nivell, l'1 (NIVELLS; js/primera/regles.js, agrupa).
 *      No se sortegen: són una llista, i cada alumne els veu en un ordre diferent (js/primera/torns.js). Pur: sense DOM ni atzar.
 *      PASSOS, operacio(familia, pas) i nous(pas), com a primera-families.js.
 * DEPENDÈNCIES: primera-families.js.
 * ============================================================================
 */
import { llegeix } from './primera-families.js';

export const FAMILIES = Object.freeze([
    ['2/3 · 5/7', '3/4 : 2/5'],
    ['3/5 · 1/4', '2/7 : 3/5'],
    ['4/7 · 2/3', '5/6 : 3/7'],
    ['1/2 · 5/8', '1/4 : 2/3'],
    ['3/4 · 3/5', '4/9 : 3/2'],
    ['5/6 · 1/2', '3/8 : 2/3'],
    ['2/9 · 4/5', '1/5 : 3/4'],
    ['3/7 · 2/5', '5/9 : 2/3'],
    ['1/6 · 5/3', '4/5 : 3/7'],
    ['7/8 · 1/3', '2/5 : 5/6'],
]);
export const PASSOS = 2;
/** El nivell de l'escala de la Maryam de cada pas. */
export const NIVELLS = Object.freeze([1, 1]);

/** (el nivell 4 és el dels productes i les divisions, a la pissarra: resolucio.js) */
export const operacio = (familia, pas) => llegeix(FAMILIES[familia][pas - 1], 4);

/** A una divisió, el que hi ha de nou és girar la segona fracció; l'alumne multiplica. */
export const nous = pas => (pas === 1 ? 0 : 1);
