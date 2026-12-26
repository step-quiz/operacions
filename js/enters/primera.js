/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/enters/primera.js
 * ROL: El que hi posa Nombres enters a «la primera activitat» (enters.html?guia=<testimoni>&primera=1): el nom de l'exercici a
 *      les frases (js/primera/textos.js), les operacions (primera-families.js) i la pissarra (resolucio.js). La pantalla és la
 *      comuna (js/primera/pantalla.js), i l'operació es fa com sempre, a enters.js.
 * DEPENDÈNCIES: js/primera/pantalla.js, js/primera/textos.js, primera-families.js.
 * ============================================================================
 */
import * as Pantalla from '../primera/pantalla.js';
import { femeni } from '../primera/textos.js';
import * as Families from './primera-families.js';

export { acabada, compte, demanada, esPregunta } from '../primera/pantalla.js';

/** enters.js hi deixa: posaExpressio(tokens, { fets, meus }) i amagaExpressio(). */
export const comenca = ({ posaExpressio, amagaExpressio }) =>
    Pantalla.comenca({
        act: 'enters',
        ...femeni('operació', 'Fes-la'),
        families: Families.FAMILIES.length,
        passos: Families.PASSOS,
        mitgesDes: 1,
        nous: Families.nous,
        panell: document.getElementById('resolution-panel'),
        posa: (familia, pas, opcions) => posaExpressio(Families.operacio(familia, pas), opcions),
        amaga: amagaExpressio,
        enfoca: () => {
            const casella = document.getElementById('value-input');
            if (casella.offsetParent) casella.focus({ preventScroll: true });
        },
        carrega: async () => {
            const { ResolucioEN } = await import('./resolucio.js');
            return (familia, pas) =>
                ResolucioEN.passos({ nivell: pas, tokens: Families.operacio(familia, pas) }, { maryam: true });
        },
    });
