/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/recta/maryam.js
 * ROL: La recta tal com la vol la Maryam: els pendents de cada graó i les frases que canvien (les frases, només amb
 *      ?guia=: ho decideix recta.js).
 * ARQUITECTURA:
 * - preguntaGraoRC(tipus, nivell): llegir i dibuixar no passen dels pendents de denominador 2, i «dos-punts» de nivell
 *   2 o 3 té sempre el pendent fraccionari.
 * - frasesMaryamRC(pregunta): hi posa les frases de la Maryam. La primera vegada de cada tanda que es demana el pendent
 *   d'una recta dibuixada, sota la pregunta hi ha la frase que el relaciona amb el de la pissarra: el quocient dels
 *   increments (notaUnCop, js/passos/joc-passos.js; decisió D4 del David).
 * - diagnosticaMaryamRC(pas, valors): el diagnòstic d'errors.js, amb la frase de la Maryam si l'error en té una.
 *   Els textos són del David (revisió del 22/12/2026): no es canvien sense dir-ho.
 * DEPENDÈNCIES: math-engine.js i errors.js. Pur: sense DOM (tests/temes-guia.test.js).
 * ============================================================================
 */
import { diagnosticaRC } from './errors.js';
import { generaPreguntaRC } from './math-engine.js';

export const TEXTOS_MARYAM_RC = {
    // Per la mena del pas (math-engine.js)
    enunciat: {
        ordenada: "On talla la recta l'eix d'ordenades? Talla al punt (0,n). 'n' s'anomena l'ordenada a l'origen.",
    },
    notaUnCop: {
        pendent: "Si avances més d'una unitat, divideix l'increment de y entre l'increment de x.",
    },
    // Pel codi de l'error (errors.js)
    errors: {
        N_TALL_X:
            "Atenció, la recta talla l'eix d'ordenades en el punt (0,n). Per tant, no ens referim a l'eix d'abscisses.",
        M_N: "'y = mx + n': m és el coeficient que multiplica la x (el pendent) i n és el terme independent.",
    },
};

export function preguntaGraoRC(tipus, nivell) {
    if (tipus === 'dosPunts') return generaPreguntaRC(tipus, nivell, { fraccionari: nivell > 1 });
    return generaPreguntaRC(tipus, Math.min(nivell, 2));
}

export function frasesMaryamRC(pregunta) {
    const { enunciat, notaUnCop } = TEXTOS_MARYAM_RC;
    for (const pas of pregunta.passos) {
        if (enunciat[pas.mena]) pas.enunciat = enunciat[pas.mena];
        if (notaUnCop[pas.mena]) pas.notaUnCop = notaUnCop[pas.mena];
    }
    return pregunta;
}

export function diagnosticaMaryamRC(pas, valors) {
    const d = diagnosticaRC(pas, valors);
    const missatge = d && TEXTOS_MARYAM_RC.errors[d.errorType];
    return missatge ? { ...d, missatge } : d;
}
