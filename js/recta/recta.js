/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/recta/recta.js
 * ROL: Controlador de «La recta» (recta.html): diu al joc de passos comú
 *      (js/passos/joc-passos.js) quina pregunta toca i com es diagnostiquen els errors.
 * PARÀMETRES: ?tipus= (buit: tots, un rere l'altre · llegir · dibuixar ·
 *      dos-punts · classificar) i ?nivell=1-3 (0 o absent: progressiu).
 *      ?prova=nivell&escala=1,2,3,4: la prova de nivell (js/passos/prova-passos.js). Els seus nivells són els graons
 *      del tema de la Maryam: 1 llegir, 2 dibuixar, 3 dos punts amb pendent enter, 4 dos punts amb pendent fraccionari.
 *      Amb la Maryam (?guia=), llegir i dibuixar no passen dels pendents de denominador 2, i «dos-punts» de nivell 2 o
 *      3 té sempre el pendent fraccionari. Sense ?guia=, res no canvia.
 * DEPENDÈNCIES: Mòdul ES (<script type="module">). KaTeX (global, vendor/).
 * ============================================================================
 */

import { urlParams } from '../config.js';
import { MODE_GUIA } from '../guia.js';
import { iniciaJocPassos } from '../passos/joc-passos.js';
import { ambProva } from '../passos/prova-passos.js';
import { diagnosticaRC } from './errors.js';
import { TIPUS_RC, generaPreguntaRC, tipusRC } from './math-engine.js';
import { TEXTOS_RC } from './strings.js';

const tipusUrl = urlParams.get('tipus') || '';
const OPCIO = Object.prototype.hasOwnProperty.call(TIPUS_RC, tipusUrl) ? tipusUrl : '';

/** La pregunta tal com la vol la Maryam: els pendents de cada graó (vegeu PARÀMETRES). */
function preguntaMaryam(tipus, nivell) {
    if (tipus === 'dosPunts') return generaPreguntaRC(tipus, nivell, { fraccionari: nivell > 1 });
    return generaPreguntaRC(tipus, Math.min(nivell, 2));
}
const GRAONS = { 1: 'llegir', 2: 'dibuixar', 3: 'dosPunts', 4: 'dosPunts' };

const config = {
    element: TEXTOS_RC.element,
    generaPregunta({ nivell, index, total }) {
        const tipus = tipusRC(OPCIO, index, total);
        const pregunta = MODE_GUIA ? preguntaMaryam(tipus, nivell) : generaPreguntaRC(tipus, nivell);
        // «Mira com es resol»: la pissarra del mateix tipus (decisió 36; «classificar» no en té)
        const n = { dosPunts: nivell === 1 ? 1 : 2, llegir: 3, dibuixar: 4 }[pregunta.tipus];
        if (n) pregunta.enllac = { href: `resolucio.html?activitat=recta&nivell=${n}`, text: TEXTOS_RC.enllac };
        return pregunta;
    },
    diagnostica: diagnosticaRC,
};

// A la prova, la segona pregunta de cada graó ja porta mitjos (el pendent del graó 3, sempre enter; el del 4, mai)
iniciaJocPassos(
    ambProva(config, [1, 2, 3, 4], (grao, k) =>
        preguntaMaryam(GRAONS[grao], grao === 3 ? 1 : grao === 4 ? 2 + k : 1 + k)
    )
);
