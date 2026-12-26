/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/equacions-segon-grau/primera-families.js
 * ROL: Les equacions de «la primera activitat» d'equacions de 2n grau (js/equacions-segon-grau/primera.js): una per a cada
 *      pas de l'escala de la Maryam, i cada una és l'anterior amb una cosa més. Pur: sense DOM ni atzar.
 *
 *        1  x² − 9 = 0  (o 2x² − 18 = 0)       3  x² − 5x + 6 = 0
 *        2  x² − 5x = 0                        4  x² = 5x − 4  (o x² + 6x = −5, o x(x + 5) = 14)
 *
 *      Es resolen pas a pas, amb els passos de sempre (math-engine.js). Tenen dues solucions enteres, que no són mai les
 *      de l'equació d'abans. No se sortegen: són una llista, i cada alumne les veu en un ordre diferent (js/primera/torns.js).
 *
 *   PASSOS                      → quants en té, de passos, l'escala de la Maryam
 *   equacio(familia, pas)       → la pregunta del joc de passos (js/passos/joc-passos.js), amb la solució en text (solucio)
 *   nous(pas)                   → quants passos, els primers, surten fets quan l'alumne diu que encara no ho veu clar
 * DEPENDÈNCIES: math-engine.js.
 * ============================================================================
 */
import { equacioOrdenarSG, equacioSG, passosEquacioSG } from './math-engine.js';

export const PASSOS = 4;

/** quadrat: [a, k], ax² − ak² = 0 · b: el coeficient de la x, dels passos 2 a 4 · c: el terme independent del 3 · ordenar:
 *  [forma (math-engine.js), terme independent], el 4. */
export const FAMILIES = Object.freeze([
    { quadrat: [1, 3], b: -5, c: 6, ordenar: ['x2=px+q', 4] },
    { quadrat: [2, 3], b: 6, c: 8, ordenar: ['x2+bx=q', 5] },
    { quadrat: [1, 5], b: -3, c: -10, ordenar: ['x2=px+q', -4] },
    { quadrat: [3, 2], b: 5, c: -6, ordenar: ['x(x+p)=q', -14] },
    { quadrat: [1, 7], b: -8, c: 12, ordenar: ['x2=px+q', 15] },
    { quadrat: [4, 5], b: -2, c: -8, ordenar: ['x(x+p)=q', -15] },
    { quadrat: [1, 6], b: 7, c: 10, ordenar: ['x2+bx=q', 12] },
    { quadrat: [2, 5], b: -4, c: -12, ordenar: ['x2=px+q', -5] },
    { quadrat: [1, 8], b: 3, c: -4, ordenar: ['x(x+p)=q', -10] },
    { quadrat: [3, 4], b: -9, c: 14, ordenar: ['x2=px+q', 8] },
]);

/** Tot menys escriure les solucions · el factor comú · els coeficients, el discriminant i quantes solucions hi ha ·
 *  ordenar-la: el que queda ja és una de completa. */
const NOUS = Object.freeze([3, 1, 3, 1]);
export const nous = pas => NOUS[pas - 1];

function equacioDe({ quadrat: [a, k], b, c, ordenar: [forma, c4] }, pas) {
    if (pas === 1) return equacioSG('senseB', a, 0, -a * k * k);
    if (pas === 2) return equacioSG('senseC', 1, b, 0);
    return pas === 3 ? equacioSG('completa', 1, b, c) : equacioOrdenarSG(forma, 1, b, c4);
}

/** En un mòbil, la línia de les solucions no cap en una fila: que no en parteixi cap pel mig. */
const senseTalls = linia => linia.replace(/x_\d = -?\d+/g, '{$&}');

export function equacio(familia, pas) {
    const eq = equacioDe(FAMILIES[familia], pas);
    const passos = passosEquacioSG(eq).map(p => ({ ...p, linia: senseTalls(p.linia) }));
    const { x1, x2 } = passos[passos.length - 1].solucio;
    return {
        ...eq,
        passos,
        llarga: pas !== 2, // dos intents a cada pas; a les de dos passos, dos en total (equacions-segon-grau.js)
        solucio: `x₁ = ${x1}, x₂ = ${x2}`,
    };
}
