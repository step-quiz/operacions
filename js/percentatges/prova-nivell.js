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
 *      La prova s'atura a la primera pregunta que no surt «bé» (també amb «Aquest no el sé»): un sol problema per
 *      pas, una errada és el final. «Bé» = la regla de la Maryam (guia, js/io/retorn.js, INTENTS_BONA = 2): resolta
 *      al 1r o al 2n intent i sense «Mira com es resol» (la prova no el mostra).
 *      La pregunta i (des de 0) és sempre del pas PASSOS[i]: es pot reprendre i refer sense estat.
 * ============================================================================
 */
export const PASSOS = Object.freeze([1, 3, 4, 6]);
export const TIPUS = Object.freeze(['calcul', 'variacio', 'variacio', 'encadenats']);
/** El signe de les variacions de cada pas: 1 augments, −1 rebaixes (0: no és una variació). */
export const SIGNES = Object.freeze([0, 1, -1, 0]);
/** Problemes de cada pas: dos als dos primers, on es col·loca la majoria; un sol problema de sort o de mala sort ja
 *  no col·loca l'alumne. La guia ho llegeix a content/temes.json, provaEscala.perPas. */
export const PER_PAS = Object.freeze([2, 2, 1, 1]);
/** El pas (índex de PASSOS) de cada pregunta, en ordre: 0, 0, 1, 1, 2, 3. */
const ORDRE = Object.freeze(PER_PAS.flatMap((n, k) => Array.from({ length: n }, () => k)));
export const MAX_PREGUNTES = ORDRE.length;
/** El nivell de math-engine.js dels problemes de la prova (el de les tandes de la Maryam, decisió C3). */
export const NIVELL = 2;

const fita = i => ORDRE[Math.min(Math.max(0, i), MAX_PREGUNTES - 1)];
/** El pas de l'escala de la Maryam de la pregunta i (0, 1, 2, 3, 4, 5 → 1, 1, 3, 3, 4, 6). */
export const pasDe = i => PASSOS[fita(i)];
/** El tipus de problema (math-engine.js) de la pregunta i. */
export const tipusDe = i => TIPUS[fita(i)];
/** El signe de la variació de la pregunta i (0 si no és una variació). */
export const signeDe = i => SIGNES[fita(i)];

/** Una pregunta «ben feta»: { encert, intents, ajuda }. */
export const bona = p => !!(p && p.encert && p.intents <= 2 && !p.ajuda);

/** Si la prova continua després d'aquestes preguntes (en ordre): s'atura a la primera que no és ben feta. */
export function continua(preguntes) {
    const n = preguntes.length;
    if (n >= MAX_PREGUNTES) return false;
    return n === 0 || bona(preguntes[n - 1]);
}

/** El pas provat més alt superat (0: cap): tots els seus problemes ben fets, i els de tots els passos d'abans. */
export function assolit(preguntes) {
    let n = 0;
    for (let k = 0, i = 0; k < PASSOS.length; i += PER_PAS[k], k++) {
        const del = preguntes.slice(i, i + PER_PAS[k]);
        if (del.length < PER_PAS[k] || !del.every(bona)) break;
        n = PASSOS[k];
    }
    return n;
}
