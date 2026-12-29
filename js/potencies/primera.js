/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/potencies/primera.js
 * ROL: El que hi posa Potències a «la primera activitat» (potencies.html?guia=<testimoni>&primera=1): les frases
 *      (js/primera/textos.js), els exercicis (primera-families.js) i la pissarra (resolucio.js). L'exercici es fa com sempre, a
 *      potencies.js.
 * DEPENDÈNCIES: js/primera/pantalla.js, js/primera/textos.js, primera-families.js.
 * ============================================================================
 */
import * as Pantalla from '../primera/pantalla.js';
import { diferentsMasculi, masculi } from '../primera/textos.js';
import * as Families from './primera-families.js';

export { acabada, compte, demanada, esPregunta } from '../primera/pantalla.js';

/** potencies.js hi deixa: posaExercici({ repte, p, solucio }, { fets, meus }), amagaExercici() i enfoca(). */
export const comenca = ({ posaExercici, amagaExercici, enfoca }) =>
    Pantalla.comenca({
        act: 'potencies',
        ...masculi('exercici', 'Fes-lo', { complexa: diferentsMasculi('exercici') }),
        families: Families.FAMILIES.length,
        passos: Families.PASSOS,
        mitgesDes: 1,
        nous: Families.nous,
        panell: document.getElementById('resolution-panel'),
        posa: (familia, pas, opcions) =>
            posaExercici({ ...Families.exercici(familia, pas), solucio: Families.solucio(familia, pas) }, opcions),
        amaga: amagaExercici,
        enfoca,
        carrega: async () => {
            const { ResolucioPT } = await import('./resolucio.js');
            return (familia, pas) =>
                ResolucioPT.passos(Families.pissarra(familia, pas), { oberts: new Set(), maryam: true });
        },
    });
