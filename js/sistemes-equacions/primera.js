/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/sistemes-equacions/primera.js
 * ROL: El que hi posa Sistemes d'equacions a «la primera activitat» (sistemes-equacions.html?guia=<testimoni>&primera=1): les
 *      frases (js/primera/textos.js), els sistemes (primera-families.js) i la pissarra (resolucio.js). El sistema es resol com
 *      sempre, a sistemes-equacions.js.
 * DEPENDÈNCIES: js/primera/pantalla.js, js/primera/textos.js, primera-families.js.
 * ============================================================================
 */
import * as Pantalla from '../primera/pantalla.js';
import { diferentsMasculi, masculi } from '../primera/textos.js';
import * as Families from './primera-families.js';

export { acabada, compte, demanada, esPregunta } from '../primera/pantalla.js';

/** sistemes-equacions.js hi deixa: posaSistema(sistema, { fets, meus }), amagaSistema() i enfoca(). */
export const comenca = ({ posaSistema, amagaSistema, enfoca }) =>
    Pantalla.comenca({
        act: 'sistemes-equacions',
        ...masculi('sistema', 'Resol-lo', { complexa: diferentsMasculi('sistema') }),
        families: Families.FAMILIES.length,
        passos: Families.PASSOS,
        mitgesDes: 1,
        nous: Families.nous,
        panell: document.getElementById('resolution-panel'),
        posa: (familia, pas, opcions) => posaSistema(Families.sistema(familia, pas), opcions),
        amaga: amagaSistema,
        enfoca,
        carrega: async () => {
            const { ResolucioSE } = await import('./resolucio.js');
            return (familia, pas, oberts) => ResolucioSE.passos(Families.sistema(familia, pas), { oberts });
        },
    });
