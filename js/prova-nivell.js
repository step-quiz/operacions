/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/prova-nivell.js
 * ROL: La «prova de nivell» genèrica (decisió del David, revisió «Propostes de canvis» de la Maryam, T3, 18/12/2026:
 *      un sol mòdul, amb l'escala a l'adreça). La fan servir les activitats que no tenen una prova pròpia
 *      (potencies.html, triangle-rectangle.html); les d'equacions, percentatges, sistemes i fraccions tenen la seva.
 *      Pur: sense DOM ni rellotge.
 *
 *      ?prova=nivell&escala=1,2,4,3,5&per=2[&passos=1,2,3,4,5]
 *        escala  els nivells DE LA PÀGINA, en l'ordre de la prova (del més fàcil al més difícil): potencies.html, els
 *                reptes (?repte=); triangle-rectangle.html, els seus nivells (?nivell=)
 *        per     quantes preguntes de cada nivell (1–5; per defecte 3)
 *        passos  el nivell que la pregunta diu a la Maryam, un per a cada nivell de l'escala (per defecte 1, 2, 3…:
 *                la posició a l'escala, que és el graó de l'escala de la Maryam)
 *      En total, escala × per posicions (com a molt 15) i una pregunta de reserva (MAX_PREGUNTES_PROVA, 16, de config.js).
 *
 *      La prova puja mentre l'alumne fa «bé» les preguntes i s'atura a la segona que no fa bé (la primera té una
 *      pregunta de reserva del mateix nivell: segona ocasió, David, 19/12/2026, js/prova-reserva.js): un nivell se
 *      supera amb `per` preguntes ben fetes. «Bé» = la regla de la Maryam (guia, js/io/retorn.js): al 1r o al 2n intent i
 *      sense «Mira com es resol» (la prova no el mostra). La pregunta següent és de la posició posicio(preguntes) (les
 *      ben fetes fins ara): depèn només de les respostes d'abans, es pot reprendre i refer sense estat.
 * ============================================================================
 */
import * as Reserva from './prova-reserva.js';

export const PER_DEFECTE = 3;
export const MAX_NIVELLS = 8;
export const MAX_POSICIONS = 15;
export const MAX_PREGUNTES = Reserva.maxim(MAX_POSICIONS); // = config.js MAX_PREGUNTES_PROVA

const llista = s =>
    String(s || '')
        .split(',')
        .map(x => x.trim())
        .filter(Boolean)
        .map(Number);
const enters = (xs, min, max) => xs.every(x => Number.isInteger(x) && x >= min && x <= max);

/**
 * L'escala de l'adreça: { escala, per, passos } o null si no n'hi ha cap de bona (aleshores la pàgina fa la seva
 * prova de sempre, o cap). `permesos`: els nivells que la pàgina té (p. ex. [1, 2, 3, 4, 5]).
 */
export function escalaDe(params, permesos) {
    const escala = llista(params.get('escala'));
    if (!escala.length || escala.length > MAX_NIVELLS || new Set(escala).size !== escala.length) return null;
    if (!escala.every(n => permesos.includes(n))) return null;
    const p = params.get('per');
    const per = p === null ? PER_DEFECTE : Number(p);
    if (!enters([per], 1, 5) || escala.length * per > MAX_POSICIONS) return null;
    const ps = params.has('passos') ? llista(params.get('passos')) : escala.map((_, k) => k + 1);
    if (ps.length !== escala.length || !enters(ps, 1, 99) || new Set(ps).size !== ps.length) return null;
    return Object.freeze({ escala: Object.freeze(escala), per, passos: Object.freeze(ps) });
}

/** Les posicions de l'escala, i quantes preguntes té la prova com a màxim (amb la de reserva). */
export const posicions = e => e.escala.length * e.per;
export const maxPreguntes = e => Reserva.maxim(posicions(e));

/** La posició de l'escala de la pregunta següent: les ben fetes fins ara (js/prova-reserva.js). */
export const posicio = Reserva.posicio;

/** El nivell (0, 1… a l'escala) de la posició i; més enllà de l'última, el nivell més alt. */
const lloc = (e, i) => Math.min(Math.max(Math.floor(i / e.per), 0), e.escala.length - 1);

/** El nivell de la pàgina per a la posició i (el que ha de generar; la de la pregunta següent és posicio(preguntes)). */
export const nivellDe = (e, i) => e.escala[lloc(e, i)];

/** La pregunta i, comptada dins del seu nivell (0, 1…): el generador la fa com la primera, la segona… d'aquell nivell. */
export const dinsDelNivell = (e, i) => Math.max(0, i - lloc(e, i) * e.per);

/** El nivell que la pregunta i diu a la Maryam (marcaPregunta({ nivell })). */
export const passDe = (e, i) => e.passos[lloc(e, i)];

/** Una pregunta «ben feta»: { encert, intents, ajuda }. */
export const bona = p => !!(p && p.encert && p.intents <= 2 && !p.ajuda);

/** Si la prova continua després d'aquestes preguntes (en ordre): fins a la segona que no és ben feta. */
export const continua = (e, preguntes) => Reserva.continua(preguntes, posicions(e));

/** El nivell assolit (en passos de la Maryam): el que omplen les preguntes ben fetes, `per` cada nivell (0: cap). */
export function assolit(e, preguntes) {
    const k = Math.min(Math.floor(Reserva.bones(preguntes) / e.per), e.escala.length);
    return k ? e.passos[k - 1] : 0;
}
