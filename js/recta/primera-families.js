/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/recta/primera-families.js
 * ROL: Les rectes de «la primera activitat» de La recta (js/recta/primera.js), una per a cada pas de l'escala de la Maryam:
 *        1  llegir l'equació d'una recta dibuixada      3  la recta que passa per dos punts (pendent enter)
 *        2  dibuixar y = mx + n                         4  el mateix, amb el pendent fraccionari
 *      No se sortegen: són una llista, i cada alumne els veu en un ordre diferent (js/primera/torns.js). Pur: sense DOM ni atzar.
 *
 *   PASSOS                 → quants en té, de passos, l'escala de la Maryam
 *   recta(familia, pas)    → { nivell, tipus, m, n, a, y1, A, B }: les dades, com les vol la pissarra (resolucio.js)
 *   pregunta(familia, pas) → la pregunta, en el format de math-engine.js, amb la solució en text (solucio)
 *   nous(pas)              → quants passos, els primers, surten fets quan l'alumne diu que encara no ho veu clar
 * DEPENDÈNCIES: math-engine.js, algebra/racionals.js.
 * ============================================================================
 */
import { coeficient } from '../algebra/racionals.js';
import { equacioRC, preguntaDibuixarRC, preguntaDosPuntsRC, preguntaLlegirRC } from './math-engine.js';

/** llegir: [m, n] · dibuixar: [m, n, x del segon punt] · enter i fraccio: [A, B] */
export const FAMILIES = Object.freeze([
    {
        llegir: [2, 1],
        dibuixar: [2, -3, 2],
        enter: [
            [1, 1],
            [3, 5],
        ],
        fraccio: [
            [-2, 1],
            [2, 3],
        ],
    },
    {
        llegir: [-1, 3],
        dibuixar: [-2, 1, 1],
        enter: [
            [-1, 4],
            [2, -2],
        ],
        fraccio: [
            [-2, -1],
            [2, 5],
        ],
    },
    {
        llegir: [3, -2],
        dibuixar: [3, -1, 1],
        enter: [
            [-1, -4],
            [1, 2],
        ],
        fraccio: [
            [-4, 3],
            [2, 0],
        ],
    },
    {
        llegir: [-2, 2],
        dibuixar: [-1, 4, 3],
        enter: [
            [-2, 3],
            [1, 0],
        ],
        fraccio: [
            [-2, 4],
            [4, 1],
        ],
    },
    {
        llegir: [1, -3],
        dibuixar: [2, 2, -2],
        enter: [
            [-3, -4],
            [-1, 0],
        ],
        fraccio: [
            [2, -2],
            [4, 1],
        ],
    },
    {
        llegir: [-3, 1],
        dibuixar: [-3, 2, 1],
        enter: [
            [-2, 5],
            [1, -4],
        ],
        fraccio: [
            [-4, -3],
            [2, 0],
        ],
    },
    {
        llegir: [2, -4],
        dibuixar: [1, 3, -4],
        enter: [
            [1, -3],
            [4, 0],
        ],
        fraccio: [
            [-2, 5],
            [2, -1],
        ],
    },
    {
        llegir: [-1, -2],
        dibuixar: [-2, -1, -2],
        enter: [
            [-1, 1],
            [2, 4],
        ],
        fraccio: [
            [2, 3],
            [4, 4],
        ],
    },
    {
        llegir: [1, 4],
        dibuixar: [2, -1, -1],
        enter: [
            [-1, -2],
            [1, 4],
        ],
        fraccio: [
            [-2, -4],
            [4, 5],
        ],
    },
    {
        llegir: [-2, -1],
        dibuixar: [-1, -3, 2],
        enter: [
            [-1, 5],
            [2, -1],
        ],
        fraccio: [
            [-4, 0],
            [4, -4],
        ],
    },
]);
export const PASSOS = 4;
export const nous = () => 1;

const perPunts = (nivell, [A, B]) => {
    const m = coeficient(B[1] - A[1], B[0] - A[0]);
    const [p, q] = Array.isArray(m) ? m : [m, 1];
    return { nivell, tipus: 'dosPunts', m, n: (A[1] * q - p * A[0]) / q, A, B };
};

/** (nivell: el de la pissarra) */
export function recta(familia, pas) {
    const f = FAMILIES[familia];
    if (pas === 1) return { nivell: 3, tipus: 'llegir', m: f.llegir[0], n: f.llegir[1] };
    if (pas === 2) {
        const [m, n, a] = f.dibuixar;
        return { nivell: 4, tipus: 'dibuixar', m, n, a, y1: m * a + n };
    }
    return pas === 3 ? perPunts(1, f.enter) : perPunts(2, f.fraccio);
}

const PREGUNTES = { llegir: preguntaLlegirRC, dibuixar: preguntaDibuixarRC, dosPunts: preguntaDosPuntsRC };

export function pregunta(familia, pas) {
    const r = recta(familia, pas);
    const q = PREGUNTES[r.tipus](pas === 4 ? 2 : 1, r);
    const solucio = equacioRC(r.m, r.n, false);
    return { tipus: r.tipus, ...q, tex: q.tex || '', text: q.enunciat, solucio };
}
