/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/identitats-notables/identitats-notables.js
 * ROL: Controlador d'«Identitats notables» (identitats-notables.html): diu al joc
 *      de passos comú (js/passos/joc-passos.js) quina pregunta toca i com es
 *      diagnostiquen els errors. Les preguntes són a math-engine.js; el
 *      diagnòstic, a errors.js; els textos, a strings.js.
 * PARÀMETRES: ?tipus= (buit: primer desenvolupar i després factoritzar ·
 *      desenvolupar · factoritzar), ?lletres=2 (b amb y), ?fraccions=1
 *      (coeficients fraccionaris) i ?nivell=1-3 (0 o absent: progressiu).
 * ENLLAÇ: «Mira com es resol» (pregunta.enllac) porta a resolucio.html?activitat=identitats-notables amb el
 *      nivell de la pissarra (1–3 desenvolupar, 4–6 factoritzar) i, si n'hi ha, &lletres=2 i &fraccions=1.
 * DEPENDÈNCIES: Mòdul ES (<script type="module">). KaTeX (global, vendor/).
 * ============================================================================
 */

import { urlParams } from '../config.js';
import { iniciaJocPassos } from '../passos/joc-passos.js';
import { diagnosticaIN } from './errors.js';
import { TIPUS_IN, generaPreguntaIN, textRespostaIN, tipusIN } from './math-engine.js';
import { TEXTOS_IN } from './strings.js';

const tipusUrl = urlParams.get('tipus') || '';
const OPCIO = Object.prototype.hasOwnProperty.call(TIPUS_IN, tipusUrl) ? tipusUrl : '';
const OPCIONS = { dues: urlParams.get('lletres') === '2', fraccions: urlParams.get('fraccions') === '1' };

iniciaJocPassos({
    element: TEXTOS_IN.element,
    generaPregunta({ nivell, index, total }) {
        const tipus = tipusIN(OPCIO, index, total);
        const pregunta = generaPreguntaIN(tipus, nivell, OPCIONS);
        // «Mira com es resol»: la pissarra del mateix tipus i nivell (1–3 desenvolupar, 4–6 factoritzar; decisió 32)
        const n = Math.min(3, Math.max(1, Number(nivell) || 1)) + (tipus === 'factoritzar' ? 3 : 0);
        const extra = (OPCIONS.dues ? '&lletres=2' : '') + (OPCIONS.fraccions ? '&fraccions=1' : '');
        pregunta.enllac = {
            href: `resolucio.html?activitat=identitats-notables&nivell=${n}${extra}`,
            text: TEXTOS_IN.enllac,
        };
        return pregunta;
    },
    diagnostica: diagnosticaIN,
    textResposta: textRespostaIN,
});
