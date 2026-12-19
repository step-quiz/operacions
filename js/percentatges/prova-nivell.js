/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/percentatges/prova-nivell.js
 * ROL: La «prova de nivell» de percentatges (percentatges.html?prova=nivell): el capítol 0 de la temporada
 *      «Percentatges» de la Maryam (repositori guia, docs/percentatges/). Pur: sense DOM ni rellotge.
 *
 *      Un problema per pas de l'escala de la Maryam, del més fàcil al més difícil, i prou (decisió B1 del David:
 *      «la prova de nivell NO pot tenir 12 problemes, perquè llavors bloquegem i perdem l'alumne que té inseguretat
 *      i que està fart de les matemàtiques»):
 *        pas 1 calcular un percentatge    pas 3 augments (+21 % IVA)
 *        pas 4 rebaixes                   pas 6 percentatges encadenats
 *      (l'escala de 7 passos del David, revisió «Coherència», 18/12/2026: 1 calcular, 2 quin % és, 3 augments,
 *      4 rebaixes, 5 preu d'abans, 6 encadenats, 7 problemes). Els passos 2, 5 i 7 no es proven: un pas no provat
 *      es dona per superat quan se supera el pas provat següent (la regla de la Maryam).
 *      La prova s'atura a la segona pregunta que no surt «bé» (també amb «Aquest no el sé»): la primera té una
 *      pregunta de reserva del mateix pas (segona ocasió, David, 19/12/2026, js/prova-reserva.js). «Bé» = la regla de la Maryam (guia, js/io/retorn.js, INTENTS_BONA = 2): resolta
 *      al 1r o al 2n intent i sense «Mira com es resol» (la prova no el mostra).
 *      La pregunta següent és de la posició posicio(preguntes) (les ben fetes fins ara): depèn només de les
 *      respostes d'abans, es pot reprendre i refer sense estat.
 * ============================================================================
 */
import * as Reserva from '../prova-reserva.js';

export const PASSOS = Object.freeze([1, 3, 4, 6]);
export const TIPUS = Object.freeze(['calcul', 'variacio', 'variacio', 'encadenats']);
/** El signe de les variacions de cada pas: 1 augments, −1 rebaixes (0: no és una variació). */
export const SIGNES = Object.freeze([0, 1, -1, 0]);
/** Problemes de cada pas: dos als dos primers, on es col·loca la majoria; un sol problema de sort o de mala sort ja
 *  no col·loca l'alumne. La guia ho llegeix a content/temes.json, provaEscala.perPas. */
export const PER_PAS = Object.freeze([2, 2, 1, 1]);
/** El pas (índex de PASSOS) de cada pregunta, en ordre: 0, 0, 1, 1, 2, 3. */
const ORDRE = Object.freeze(PER_PAS.flatMap((n, k) => Array.from({ length: n }, () => k)));
/** Les posicions de l'escala (6) i les preguntes com a màxim, amb la de reserva (7, el totaloperations de la Maryam). */
export const POSICIONS = ORDRE.length;
export const MAX_PREGUNTES = Reserva.maxim(POSICIONS);
/** La posició de l'escala de la pregunta següent: les ben fetes fins ara (js/prova-reserva.js). */
export const posicio = Reserva.posicio;
/** El nivell de math-engine.js dels problemes de la prova (el de les tandes de la Maryam, decisió C3). */
export const NIVELL = 2;

const fita = i => ORDRE[Math.min(Math.max(0, i), POSICIONS - 1)];
/** El pas de l'escala de la Maryam de la posició i (0, 1, 2, 3, 4, 5 → 1, 1, 3, 3, 4, 6). */
export const pasDe = i => PASSOS[fita(i)];
/** El tipus de problema (math-engine.js) de la pregunta i. */
export const tipusDe = i => TIPUS[fita(i)];
/** El signe de la variació de la pregunta i (0 si no és una variació). */
export const signeDe = i => SIGNES[fita(i)];

/** Una pregunta «ben feta»: { encert, intents, ajuda }. */
export const bona = p => !!(p && p.encert && p.intents <= 2 && !p.ajuda);

/** Si la prova continua després d'aquestes preguntes (en ordre): fins a la segona que no és ben feta. */
export const continua = preguntes => Reserva.continua(preguntes, POSICIONS);

/** El pas provat més alt superat (0: cap): el que omplen els problemes ben fets, en ordre (la reserva hi compta). */
export function assolit(preguntes) {
    const b = Reserva.bones(preguntes);
    let n = 0;
    for (let k = 0, fins = 0; k < PASSOS.length; k++) {
        fins += PER_PAS[k];
        if (b < fins) break;
        n = PASSOS[k];
    }
    return n;
}
