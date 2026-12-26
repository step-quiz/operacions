/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/equacions-segon-grau/equacions-segon-grau.js
 * ROL: Controlador d'«Equacions de 2n Grau» (equacions-segon-grau.html): diu al
 *      joc de passos comú (js/passos/joc-passos.js) quina equació toca i com es
 *      diagnostiquen els errors. Les equacions i els passos són a math-engine.js;
 *      el diagnòstic, a errors.js; els textos, a strings.js.
 * PARÀMETRES: ?tipus= (buit: completes, incompletes i per ordenar · incompletes ·
 *      completes · ordenar · biquadrades; amb ?guia=, també sense-b i sense-c) i ?nivell=1-3 (0 o absent: progressiu).
 *      ?prova=nivell&escala=1,2,3,4: la prova de nivell (js/passos/prova-passos.js). Els seus nivells són els graons
 *      del tema de la Maryam: 1 sense b, 2 sense c, 3 completes, 4 per ordenar.
 *      ?primera=1 (només si l'obre la Maryam): «la primera activitat», quan encara no sap què recorda l'alumne (primera.js).
 *      Amb la Maryam (?guia=), les equacions no passen del nivell 2, com les de la pissarra. Sense ?guia=, res no canvia.
 * DEPENDÈNCIES: Mòdul ES (<script type="module">). KaTeX (global, vendor/).
 * ============================================================================
 */

import { urlParams } from '../config.js';
import { MODE_GUIA, TESTIMONI } from '../guia.js';
import { pick } from '../utils.js';
import { iniciaJocPassos } from '../passos/joc-passos.js';
import { ambProva } from '../passos/prova-passos.js';
import { diagnosticaSG } from './errors.js';
import { TIPUS_MARYAM_SG, TIPUS_SG, calClassificarSG, generaEquacioSG, passosEquacioSG } from './math-engine.js';
import * as Primera from './primera.js';
import { TEXTOS_SG } from './strings.js';

// ?tipus= : quines equacions surten (una opció desconeguda val com «totes»)
const TIPUS = MODE_GUIA ? TIPUS_MARYAM_SG : TIPUS_SG;
const tipusUrl = urlParams.get('tipus') || '';
const OPCIO = Object.prototype.hasOwnProperty.call(TIPUS, tipusUrl) ? tipusUrl : '';
const CLASSIFICA = calClassificarSG(OPCIO);

// Amb la Maryam, dos intents a cada pas en totes, també si no té solució i es queda en 3 passos (joc-passos.js); les
// de sense c, de 2 passos, dos intents en total
const llarga = equacio => equacio.tipus !== 'senseC';
const GRAONS = { 1: 'senseB', 2: 'senseC', 3: 'completa', 4: 'ordenar' };

const config = {
    element: TEXTOS_SG.element,
    generaPregunta({ nivell }) {
        const equacio = generaEquacioSG(pick(TIPUS[OPCIO]), MODE_GUIA ? Math.min(nivell, 2) : nivell);
        // «Mira com es resol»: la pissarra del mateix tipus (decisió 40)
        const n = { senseB: 1, senseC: 2, completa: 3, ordenar: 4, biquadrada: 5 }[equacio.tipus];
        return {
            ...equacio,
            llarga: llarga(equacio),
            passos: passosEquacioSG(equacio, { classifica: CLASSIFICA }),
            enllac: { href: `resolucio.html?activitat=equacions-segon-grau&nivell=${n}`, text: TEXTOS_SG.enllac },
        };
    },
    diagnostica: diagnosticaSG,
    // En ordenar val qualsevol equació equivalent: la resta de passos es fan amb la de l'alumne
    enEncertar(equacio, pas, valors) {
        if (pas.mena !== 'ordena') return null;
        return passosEquacioSG(equacio, { classifica: CLASSIFICA, coefs: [valors.a, valors.b, valors.c] });
    },
};

// Quina equació toca, a la primera activitat, ho decideix js/primera/pantalla.js; aquí es fa com sempre
const PRIMERA = MODE_GUIA && !!TESTIMONI && Primera.demanada(window.location.search);

iniciaJocPassos(
    PRIMERA
        ? { ...config, compte: Primera.compte, primera: Primera }
        : ambProva(config, [1, 2, 3, 4], (grao, k) => {
              const equacio = generaEquacioSG(GRAONS[grao], Math.min(1 + k, 2));
              return { ...equacio, llarga: llarga(equacio), passos: passosEquacioSG(equacio) };
          })
);
