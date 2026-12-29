/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/triangle-rectangle/primera.js
 * ROL: El que hi posa el teorema de Pitàgores a «la primera activitat» (triangle-rectangle.html?guia=<testimoni>&primera=1): les
 *      frases (js/primera/textos.js), els triangles (primera-families.js) i la pissarra (resolucio.js). L'exercici es fa com
 *      sempre, a triangle-rectangle.js: quatre opcions i un sol intent.
 * DEPENDÈNCIES: js/primera/pantalla.js, js/primera/textos.js, primera-families.js.
 * ============================================================================
 */
import * as Pantalla from '../primera/pantalla.js';
import { diferentsMasculi, masculi } from '../primera/textos.js';
import * as Families from './primera-families.js';

export { acabada, compte, demanada, esPregunta } from '../primera/pantalla.js';
export { fets } from './primera-families.js';

/** triangle-rectangle.js hi deixa: posaProblema(problema, { fets, meus }) i amagaProblema(). */
export const comenca = ({ posaProblema, amagaProblema }) =>
    Pantalla.comenca({
        act: 'triangle-rectangle',
        ...masculi('exercici', 'Fes-lo', { complexa: diferentsMasculi('exercici') }),
        families: Families.FAMILIES.length,
        passos: Families.PASSOS,
        mitgesDes: 1,
        nous: Families.nous,
        panell: document.getElementById('resolution-panel'),
        posa: (familia, pas, opcions) => posaProblema(Families.problema(familia, pas), opcions),
        amaga: amagaProblema,
        enfoca: () => {},
        carrega: async () => {
            const { ResolucioTR } = await import('./resolucio.js');
            return (familia, pas) => ResolucioTR.passos(Families.pissarra(familia, pas));
        },
    });
