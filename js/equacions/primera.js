/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/equacions/primera.js
 * ROL: El que hi posa Equacions a «la primera activitat» (equacions.html?guia=<testimoni>&primera=1): el nom de l'exercici a
 *      les frases (js/primera/textos.js), les famílies d'equacions que creixen (primera-families.js) i la pissarra
 *      (resolucio.js). La pantalla és la comuna (js/primera/pantalla.js), i l'equació es fa pas a pas, com sempre, a
 *      equacions.js.
 * DEPENDÈNCIES: js/primera/pantalla.js, js/primera/textos.js, primera-families.js.
 * ============================================================================
 */
import * as Pantalla from '../primera/pantalla.js';
import { femeni } from '../primera/textos.js';
import * as Families from './primera-families.js';

export { acabada, compte, demanada, esPregunta } from '../primera/pantalla.js';

/** equacions.js hi deixa: posaEquacio(equació, { fets, meus }) i amagaEquacio(). */
export const comenca = ({ posaEquacio, amagaEquacio }) =>
    Pantalla.comenca({
        act: 'equacions',
        ...femeni('equació', 'Resol-la'),
        families: Families.FAMILIES.length,
        passos: Families.PASSOS,
        mitgesDes: 2, // ax = b té un sol pas
        nous: Families.nous,
        panell: document.getElementById('resolution-panel'),
        posa: (familia, pas, opcions) => posaEquacio(Families.equacio(familia, pas), opcions),
        amaga: amagaEquacio,
        enfoca: () => {
            const casella = document.getElementById('value-input');
            if (casella) casella.focus({ preventScroll: true });
        },
        carrega: async () => {
            const { Resolucio } = await import('./resolucio.js');
            return (familia, pas, oberts) =>
                Resolucio.passos(Families.equacio(familia, pas), { oberts, intermedi: true, maryam: true });
        },
    });
