/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/passos/prova-passos.js
 * ROL: La prova de nivell genèrica (?prova=nivell&escala=…&per=…, js/prova-nivell.js) per a qualsevol activitat del
 *      joc de passos: ambProva(config, permesos, genera) torna la configuració d'iniciaJocPassos() tal com és si
 *      l'adreça no demana cap prova, i amb la prova posada si en demana una (decisió del David, 21/12/2026).
 *        permesos  els nivells que ?escala= pot demanar (p. ex. [1, 2, 3, 4])
 *        genera(nivell, k)  la pregunta k (0, 1…) d'aquell nivell de l'escala, sense «Mira com es resol»
 *      La fan servir La recta i Equacions de 2n grau. Percentatges té la seva escala pròpia (percentatges/prova-nivell.js).
 * ARQUITECTURA: mòdul ES del navegador (llegeix l'adreça i posa la classe prova-maryam a la pàgina).
 * DEPENDÈNCIES: config.js, game-core.js, guia.js, prova-nivell.js, textos.js.
 * ============================================================================
 */

import { urlParams } from '../config.js';
import { fixaResumFinal } from '../game-core.js';
import { MODE_GUIA, TESTIMONI, dadesRetorn, marcaPregunta } from '../guia.js';
import * as Prova from '../prova-nivell.js';
import { TEXTOS_PASSOS } from './textos.js';

export function ambProva(config, permesos, genera) {
    const escala = urlParams.get('prova') === 'nivell' ? Prova.escalaDe(urlParams, permesos) : null;
    if (!escala) return config;

    // La prova oberta per la Maryam: sense punts (css/shared.css, .prova-maryam)
    const maryam = MODE_GUIA && !!TESTIMONI;
    if (maryam) document.body.classList.add('prova-maryam');
    const local = []; // sense mode guia, les preguntes fetes: { encert, intents, ajuda }
    const fetes = () => (MODE_GUIA ? dadesRetorn().preguntes : local);
    const { feta, torna, gracies } = TEXTOS_PASSOS.prova;
    fixaResumFinal(() => `<p class="prova-feta">${feta} ${MODE_GUIA ? torna : gracies}</p>`);

    return {
        ...config,
        generaPregunta() {
            const i = Prova.posicio(fetes());
            marcaPregunta({ nivell: Prova.passDe(escala, i) }); // el graó de la Maryam va amb la pregunta
            return genera(Prova.nivellDe(escala, i), Prova.dinsDelNivell(escala, i));
        },
        // S'acaba a la segona pregunta que no surt bé, o quan totes les posicions de l'escala estan ben fetes
        darrera(codi) {
            if (!MODE_GUIA) local.push({ encert: codi <= 3, intents: codi, ajuda: false });
            return !Prova.continua(escala, fetes());
        },
        ambPunts: !maryam,
        capcalera: i => `${config.element} ${i + 1}`,
    };
}
