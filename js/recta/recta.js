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
 *      ?primera=1 (només amb la Maryam): «la primera activitat» d'un tema (primera.js).
 *      Amb la Maryam (?guia=), els pendents de cada graó i unes quantes frases són a maryam.js. Sense ?guia=, res no
 *      canvia.
 * DEPENDÈNCIES: Mòdul ES (<script type="module">). KaTeX (global, vendor/).
 * ============================================================================
 */

import { urlParams } from '../config.js';
import { MODE_GUIA, TESTIMONI } from '../guia.js';
import { iniciaJocPassos } from '../passos/joc-passos.js';
import { ambProva } from '../passos/prova-passos.js';
import { diagnosticaRC } from './errors.js';
import { diagnosticaMaryamRC, frasesMaryamRC, preguntaGraoRC } from './maryam.js';
import { TIPUS_RC, generaPreguntaRC, tipusRC } from './math-engine.js';
import * as Primera from './primera.js';
import { TEXTOS_RC } from './strings.js';

const tipusUrl = urlParams.get('tipus') || '';
const OPCIO = Object.prototype.hasOwnProperty.call(TIPUS_RC, tipusUrl) ? tipusUrl : '';

const frases = MODE_GUIA ? frasesMaryamRC : q => q;
const GRAONS = { 1: 'llegir', 2: 'dibuixar', 3: 'dosPunts', 4: 'dosPunts' };

const config = {
    element: TEXTOS_RC.element,
    generaPregunta({ nivell, index, total }) {
        const tipus = tipusRC(OPCIO, index, total);
        const pregunta = MODE_GUIA ? frases(preguntaGraoRC(tipus, nivell)) : generaPreguntaRC(tipus, nivell);
        // «Mira com es resol»: la pissarra del mateix tipus (decisió 36; «classificar» no en té)
        const n = { dosPunts: nivell === 1 ? 1 : 2, llegir: 3, dibuixar: 4 }[pregunta.tipus];
        if (n) pregunta.enllac = { href: `resolucio.html?activitat=recta&nivell=${n}`, text: TEXTOS_RC.enllac };
        return pregunta;
    },
    diagnostica: MODE_GUIA ? diagnosticaMaryamRC : diagnosticaRC,
};

// A la prova, la segona pregunta de cada graó ja porta mitjos (el pendent del graó 3, sempre enter; el del 4, mai)
const PRIMERA = MODE_GUIA && !!TESTIMONI && Primera.demanada(window.location.search);
iniciaJocPassos(
    PRIMERA
        ? { ...config, element: 'Exercici', compte: Primera.compte, primera: Primera }
        : ambProva(config, [1, 2, 3, 4], (grao, k) =>
              frases(preguntaGraoRC(GRAONS[grao], grao === 3 ? 1 : grao === 4 ? 2 + k : 1 + k))
          )
);
