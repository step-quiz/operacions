/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/fraccions/prova-nivell.js
 * ROL: Les «proves de nivell» de fraccions (fraccions.html?prova=nivell): el capítol 0 de dues temporades de la
 *      Maryam, una per tema (repositori guia, docs/temes/TOPIC-FRACCIONS.md, opció B del David: dos temes del tot
 *      independents). Pur: sense DOM ni rellotge.
 *
 *      ?tipus=suma: «Sumar i restar fraccions», una escala de 3 nivells, PER_NIVELL operacions per nivell:
 *        1 el mateix denominador      2 un denominador múltiple de l'altre      3 denominadors qualssevol (m.c.m.)
 *      ?tipus=producte: «Multiplicar i dividir fraccions», un sol nivell (productes i divisions barrejats).
 *      La prova puja mentre l'alumne fa «bé» les operacions i s'atura a la segona que no fa bé (la primera té una
 *      pregunta de reserva del mateix nivell: segona ocasió, David, 19/12/2026, js/prova-reserva.js): un nivell se
 *      supera amb PER_NIVELL ben fetes. «Bé» = la regla de la Maryam (guia, js/io/retorn.js, INTENTS_BONA = 2): al 1r o
 *      al 2n intent i sense «Mira com es resol» (la prova no el mostra).
 *      La pregunta següent és del nivell nivellDe(tipus, posicio(preguntes)): depèn només de les respostes d'abans.
 * ============================================================================
 */
import * as Reserva from '../prova-reserva.js';

export const PER_NIVELL = 3;
/** Els nivells de cada prova, del més fàcil al més difícil (els ?nivell= de la suma; el producte en té un). */
export const ESCALES = Object.freeze({ suma: Object.freeze([1, 2, 3]), producte: Object.freeze([1]) });

/** El tipus de la prova: el de l'adreça si n'és un, si no la suma. */
export const tipusDe = t => (Object.prototype.hasOwnProperty.call(ESCALES, t) ? t : 'suma');

/** Les posicions de l'escala d'aquest tipus, i quantes preguntes té la prova com a màxim, amb la de reserva (el
 *  totaloperations amb què l'obre la Maryam: 10 la suma, 4 el producte). */
export const posicions = tipus => ESCALES[tipusDe(tipus)].length * PER_NIVELL;
export const maxPreguntes = tipus => Reserva.maxim(posicions(tipus));

/** La posició de l'escala de la pregunta següent: les ben fetes fins ara (js/prova-reserva.js). */
export const posicio = Reserva.posicio;

/** El nivell de la pregunta i (0, 1, 2 → 1; 3, 4, 5 → 2…); més enllà de l'última, el nivell més alt. */
export function nivellDe(tipus, i) {
    const e = ESCALES[tipusDe(tipus)];
    return e[Math.min(Math.max(Math.floor(i / PER_NIVELL), 0), e.length - 1)];
}

/** Una pregunta «ben feta»: { encert, intents, ajuda }. */
export const bona = p => !!(p && p.encert && p.intents <= 2 && !p.ajuda);

/** Si la prova continua després d'aquestes preguntes (en ordre): fins a la segona que no és ben feta. */
export const continua = (tipus, preguntes) => Reserva.continua(preguntes, posicions(tipus));

/** El nivell assolit: el que omplen les preguntes ben fetes, PER_NIVELL cada nivell (0: cap). */
export function assolit(tipus, preguntes) {
    const e = ESCALES[tipusDe(tipus)];
    const k = Math.min(Math.floor(Reserva.bones(preguntes) / PER_NIVELL), e.length);
    return k ? e[k - 1] : 0;
}
