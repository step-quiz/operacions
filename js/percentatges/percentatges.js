/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/percentatges/percentatges.js
 * ROL: Controlador de «Percentatges» (percentatges.html): diu al joc de passos comú
 *      (js/passos/joc-passos.js) quin problema toca i com es diagnostiquen els errors.
 * PARÀMETRES: ?tipus= (buit: segons el nivell · calcul · variacio · preu · part ·
 *      invers, els dos inversos · encadenats) i ?nivell=1-3 (0 o absent: progressiu).
 * DEPENDÈNCIES: Mòdul ES (<script type="module">). KaTeX (global, vendor/).
 * ============================================================================
 */

import { urlParams } from '../config.js';
import { iniciaJocPassos } from '../passos/joc-passos.js';
import { diagnosticaPE } from './errors.js';
import { TIPUS_PE, generaPreguntaPE, textRespostaPE, tipusPE } from './math-engine.js';
import { TEXTOS_PE } from './strings.js';

const tipusUrl = urlParams.get('tipus') || '';
const OPCIO = Object.prototype.hasOwnProperty.call(TIPUS_PE, tipusUrl) ? tipusUrl : '';

iniciaJocPassos({
    element: TEXTOS_PE.element,
    generaPregunta({ nivell }) {
        const tipus = tipusPE(OPCIO, nivell);
        const pregunta = generaPreguntaPE(tipus, nivell);
        // «Mira com es resol»: la pissarra del mateix tipus (decisió 33)
        const n = { calcul: 1, variacio: 2, inversPreu: 3, inversPart: 4, encadenats: 5 }[tipus] || 1;
        pregunta.enllac = { href: `resolucio.html?activitat=percentatges&nivell=${n}`, text: TEXTOS_PE.enllac };
        return pregunta;
    },
    diagnostica: diagnosticaPE,
    textResposta: textRespostaPE,
    // Decimals: el teclat numèric porta la coma (i no el signe menys)
    teclat: { decimalComma: true },
});
