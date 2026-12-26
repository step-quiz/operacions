/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/percentatges/primera.js
 * ROL: El que hi posa Percentatges a «la primera activitat» (percentatges.html?guia=<testimoni>&primera=1): el nom de l'exercici
 *      a les frases (js/primera/textos.js), els problemes (primera-families.js) i la pissarra (resolucio.js). La pantalla és
 *      la comuna (js/primera/pantalla.js), i el problema es fa al joc de passos de sempre (js/passos/joc-passos.js,
 *      config.primera).
 * DEPENDÈNCIES: js/primera/pantalla.js, js/primera/textos.js, primera-families.js.
 * ============================================================================
 */
import * as Pantalla from '../primera/pantalla.js';
import { masculi } from '../primera/textos.js';
import * as Families from './primera-families.js';

export { acabada, compte, demanada, esPregunta } from '../primera/pantalla.js';

/** El joc de passos hi deixa: posa(problema, { fets, meus }), amaga() i enfoca(). */
export const comenca = ({ posa, amaga, enfoca }) =>
    Pantalla.comenca({
        act: 'percentatges',
        ...masculi('problema', 'Resol-lo'),
        families: Families.FAMILIES.length,
        passos: Families.PASSOS,
        mitgesDes: 1,
        nous: Families.nous,
        panell: document.getElementById('jp-joc'),
        posa: (familia, pas, opcions) =>
            posa(Families.problema(familia, pas, { aMitges: 'fets' in opcions || 'meus' in opcions }), opcions),
        amaga,
        enfoca,
        carrega: async () => {
            const { ResolucioPE } = await import('./resolucio.js');
            return (familia, pas, oberts) => {
                const { tipus, enunciat, dades } = Families.problema(familia, pas);
                return ResolucioPE.passos(
                    { nivell: ResolucioPE.nivellDe(tipus), tipus, enunciat, dades, maryam: true },
                    { oberts }
                );
            };
        },
    });
