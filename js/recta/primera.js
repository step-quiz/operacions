/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/recta/primera.js
 * ROL: El que hi posa La recta a «la primera activitat» (recta.html?guia=<testimoni>&primera=1): les frases (js/primera/textos.js),
 *      les rectes (primera-families.js) i la pissarra (resolucio.js). L'exercici es fa com sempre, al joc de passos.
 * DEPENDÈNCIES: js/primera/pantalla.js, js/primera/textos.js, primera-families.js, maryam.js.
 * ============================================================================
 */
import * as Pantalla from '../primera/pantalla.js';
import { diferentsMasculi, masculi } from '../primera/textos.js';
import { frasesMaryamRC } from './maryam.js';
import * as Families from './primera-families.js';

export { acabada, compte, demanada, esPregunta } from '../primera/pantalla.js';

/** El joc de passos hi deixa: posa(pregunta, { fets, meus }), amaga() i enfoca(). */
export const comenca = ({ posa, amaga, enfoca }) =>
    Pantalla.comenca({
        act: 'recta',
        ...masculi('exercici', 'Fes-lo', { complexa: diferentsMasculi('exercici') }),
        families: Families.FAMILIES.length,
        passos: Families.PASSOS,
        mitgesDes: 1,
        nous: Families.nous,
        panell: document.getElementById('jp-joc'),
        posa: (familia, pas, opcions) => posa(frasesMaryamRC(Families.pregunta(familia, pas)), opcions),
        amaga,
        enfoca,
        carrega: async () => {
            const { ResolucioRC } = await import('./resolucio.js');
            return (familia, pas) => ResolucioRC.passos(Families.recta(familia, pas));
        },
    });
