/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/equacions-segon-grau/primera.js
 * ROL: El que hi posa Equacions de 2n grau a «la primera activitat» (equacions-segon-grau.html?guia=<testimoni>&primera=1):
 *      el nom de l'exercici a les frases (js/primera/textos.js), les equacions (primera-families.js) i la pissarra
 *      (resolucio.js). La pantalla és la comuna (js/primera/pantalla.js), i l'equació es fa al joc de passos de sempre
 *      (js/passos/joc-passos.js, config.primera).
 * DEPENDÈNCIES: js/primera/pantalla.js, js/primera/textos.js, primera-families.js.
 * ============================================================================
 */
import * as Pantalla from '../primera/pantalla.js';
import { diferents, femeni } from '../primera/textos.js';
import * as Families from './primera-families.js';

export { acabada, compte, demanada, esPregunta } from '../primera/pantalla.js';

/** El joc de passos hi deixa: posa(equació, { fets, meus }), amaga() i enfoca(). */
export const comenca = ({ posa, amaga, enfoca }) =>
    Pantalla.comenca({
        act: 'equacions-segon-grau',
        ...femeni('equació', 'Resol-la', { complexa: diferents('equació') }),
        families: Families.FAMILIES.length,
        passos: Families.PASSOS,
        mitgesDes: 1,
        nous: Families.nous,
        panell: document.getElementById('jp-joc'),
        posa: (familia, pas, opcions) => posa(Families.equacio(familia, pas), opcions),
        amaga,
        enfoca,
        carrega: async () => {
            const { ResolucioSG } = await import('./resolucio.js');
            return (familia, pas, oberts) =>
                ResolucioSG.passos(
                    { ...Families.equacio(familia, pas), nivell: pas, lletra: 'x' },
                    { oberts, maryam: true }
                );
        },
    });
