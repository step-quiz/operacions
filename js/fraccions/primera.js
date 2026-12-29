/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/fraccions/primera.js
 * ROL: El que hi posa cada tema de fraccions a «la primera activitat» (fraccions.html?tipus=suma|producte&primera=1&guia=): les
 *      frases (js/primera/textos.js), les operacions i la pissarra (resolucio.js). L'operació es fa com sempre, a fraccions.js.
 * DEPENDÈNCIES: js/primera/pantalla.js, js/primera/textos.js, primera-families.js, primera-families-producte.js.
 * ============================================================================
 */
import * as Pantalla from '../primera/pantalla.js';
import { diferents, femeni } from '../primera/textos.js';
import * as Suma from './primera-families.js';
import * as Producte from './primera-families-producte.js';

export { acabada, compte, demanada, esPregunta } from '../primera/pantalla.js';

/** fraccions.js hi deixa: posaOperacio(operació, { fets, meus }) i amagaOperacio(). tipus: 'suma' o 'producte'. */
export function comenca({ tipus, posaOperacio, amagaOperacio, enfoca }) {
    const producte = tipus === 'producte';
    const F = producte ? Producte : Suma;
    Pantalla.comenca({
        act: `fraccions-${tipus}`,
        ...femeni('operació', 'Fes-la', producte ? { complexa: diferents('operació') } : {}),
        families: F.FAMILIES.length,
        passos: F.PASSOS,
        nivells: F.NIVELLS,
        mitgesDes: 2, // el primer pas de tots dos temes es fa d'un sol cop
        nous: F.nous,
        panell: document.getElementById('resolution-panel'),
        posa: (familia, pas, opcions) => posaOperacio(F.operacio(familia, pas), opcions),
        amaga: amagaOperacio,
        enfoca,
        carrega: async () => {
            const { Resolucio } = await import('./resolucio.js');
            // l'explicació hi és sencera, sense haver-la de demanar: el denominador comú i girar la fracció
            return (familia, pas) =>
                Resolucio.passos(F.operacio(familia, pas), { oberts: new Set(['2']), maryam: true });
        },
    });
}
