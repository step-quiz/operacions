/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/paraules-maryam.js
 * ROL: Les paraules que la Maryam fa servir a tots els temes (revisió «Coherència de tots els temes», David,
 *   19/12/2026). Només en mode guia (?guia=): sense la Maryam, cada activitat i cada pissarra diu el de sempre.
 *   · T1: «costat esquerre» i «costat dret», mai «membre» («els dos membres» → «els dos costats», «l’altre membre»
 *     → «l’altre costat», «el primer membre» → «el costat esquerre», «el segon membre» → «el costat dret»).
 *   · T2: «MCD» i «mcm», com l’activitat que els ensenya («mcd» → «MCD»).
 *   · D4 (22/12/2026): «l’eix d’ordenades» i «l’eix d’abscisses», com la pissarra de La recta, mai «l’eix Y» ni «l’eix X».
 *   Ho fan servir js/resolucio/resolucio.js (el text de cada pas de qualsevol pissarra que obre la Maryam), les
 *   activitats d’equacions (la consigna i el diagnòstic de cada pas) i les del joc de passos (js/passos/joc-passos.js).
 * ============================================================================
 */

const CANVIS = [
    [/\b(el|del|al) primer membre\b/g, (m, a) => `${a} costat esquerre`],
    [/\b(el|del|al) segon membre\b/g, (m, a) => `${a} costat dret`],
    [/\bprimer membre\b/g, () => 'costat esquerre'],
    [/\bsegon membre\b/g, () => 'costat dret'],
    [/\bMembres\b/g, () => 'Costats'],
    [/\bMembre\b/g, () => 'Costat'],
    [/\bmembres\b/g, () => 'costats'],
    [/\bmembre\b/g, () => 'costat'],
    [/\bmcd\b/g, () => 'MCD'],
    [/\bl(['’])eix Y\b/g, (m, a) => `l${a}eix d${a}ordenades`],
    [/\bl(['’])eix X\b/g, (m, a) => `l${a}eix d${a}abscisses`],
];

/**
 * A2 (el David, 22/12/2026): amb la Maryam, una resposta equivocada que no és cap error catalogat també rep una pista,
 * sense dir mai el resultat, quan encara li queda un intent.
 */
export const PISTA_GENERICA = 'Encara no. Mira el pas amb calma i torna-ho a provar.';

/** El text amb les paraules de la Maryam (un text que no és una cadena es torna tal qual). */
export function paraulesMaryam(t) {
    if (typeof t !== 'string') return t;
    return CANVIS.reduce((s, [re, f]) => s.replace(re, f), t);
}
