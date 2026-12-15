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
 *        pas 2 calcular un percentatge    pas 3 augments i rebaixes
 *        pas 5 el preu d'abans            pas 6 percentatges encadenats
 *      Els passos 1 i 4 no es proven: la Maryam els dona per superats si se supera el pas provat següent.
 *      La prova s'atura a la primera pregunta que no surt «bé» (també amb «Aquest no el sé»): un sol problema per
 *      pas, una errada és el final. «Bé» = la regla de la Maryam (guia, js/io/retorn.js, INTENTS_BONA = 2): resolta
 *      al 1r o al 2n intent i sense «Mira com es resol» (la prova no el mostra).
 *      La pregunta i (des de 0) és sempre del pas PASSOS[i]: es pot reprendre i refer sense estat.
 * ============================================================================
 */
export const PASSOS = Object.freeze([2, 3, 5, 6]);
export const TIPUS = Object.freeze(['calcul', 'variacio', 'inversPreu', 'encadenats']);
export const MAX_PREGUNTES = PASSOS.length;
/** El nivell de math-engine.js dels problemes de la prova (el de les tandes de la Maryam, decisió C3). */
export const NIVELL = 2;

const fita = i => Math.min(Math.max(0, i), MAX_PREGUNTES - 1);
/** El pas de l'escala de la Maryam de la pregunta i (0, 1, 2, 3 → 2, 3, 5, 6). */
export const pasDe = i => PASSOS[fita(i)];
/** El tipus de problema (math-engine.js) de la pregunta i. */
export const tipusDe = i => TIPUS[fita(i)];

/** Una pregunta «ben feta»: { encert, intents, ajuda }. */
export const bona = p => !!(p && p.encert && p.intents <= 2 && !p.ajuda);

/** Si la prova continua després d'aquestes preguntes (en ordre): s'atura a la primera que no és ben feta. */
export function continua(preguntes) {
    const n = preguntes.length;
    if (n >= MAX_PREGUNTES) return false;
    return n === 0 || bona(preguntes[n - 1]);
}

/** El pas provat més alt superat (0: cap), si tots els d'abans també ho són. */
export function assolit(preguntes) {
    let n = 0;
    for (let i = 0; i < MAX_PREGUNTES && bona(preguntes[i]); i++) n = PASSOS[i];
    return n;
}
