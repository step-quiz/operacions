/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/equacions/prova-nivell.js
 * ROL: La «prova de nivell» d'equacions (equacions.html?prova=nivell): el capítol 0 d'una temporada de la Maryam
 *      (repositori guia, ARCHITECTURE.md §4.1, decisió B2 del David, 11/12/2026). Pur: sense DOM ni rellotge.
 *
 *      Una escala de 5 nivells, 3 equacions per nivell, del més fàcil al més difícil:
 *        1 un pas (ax = b)      2 dos passos (ax + b = c)      3 la x als dos costats
 *        4 parèntesis           5 un denominador
 *      La prova puja mentre l'alumne fa «bé» les equacions i s'atura a la primera que no fa bé (màxim 15
 *      equacions): un nivell se supera amb les tres ben fetes. «Bé» = resolta al 1r o al 2n intent i sense «Mira com
 *      es resol»: la mateixa regla que la Maryam (guia, js/io/retorn.js, INTENTS_BONA = 2).
 *      Per què 3 (el David, 15/12/2026, versió 62 de la guia, auditoria «Maryam i els cinc Aran» E2): amb 2 per
 *      nivell, una sola equació de sort col·locava l'alumne per sobre del seu nivell; amb 3, menys sovint (simulació:
 *      del 30 % al 18 %). La Maryam l'obre amb totaloperations=15 (config.js ho permet només amb ?prova=nivell) i
 *      maxintents=2: «bé» és al 1r o al 2n intent, i un 3r no cal.
 *      La pregunta i (des de 0) és sempre del nivell floor(i / 3) + 1: es pot reprendre i refer sense estat.
 * ============================================================================
 */
export const NIVELLS = 5;
export const PER_NIVELL = 3;
export const MAX_PREGUNTES = NIVELLS * PER_NIVELL;

/** El nivell de l'escala de la pregunta i (0, 1, 2… → 1, 1, 1, 2…). */
export const nivellDe = i => Math.floor(i / PER_NIVELL) + 1;

/** El ?nivell= de resolucio.html i d'equacions.html que correspon a un nivell de l'escala. */
export const nivellActivitat = n => [1, 1, 1, 2, 3, 4][n] || 1;

/** Una pregunta «ben feta»: { encert, intents, ajuda }. */
export const bona = p => !!(p && p.encert && p.intents <= 2 && !p.ajuda);

/** Si la prova continua després d'aquestes preguntes (en ordre): s'atura a la primera que no és ben feta. */
export function continua(preguntes) {
    const n = preguntes.length;
    if (n >= MAX_PREGUNTES) return false;
    return n === 0 || bona(preguntes[n - 1]);
}

/** El nivell assolit: l'últim nivell amb les tres preguntes ben fetes, si tots els d'abans també ho són. */
export function assolit(preguntes) {
    let n = 0;
    for (let l = 1; l <= NIVELLS; l++) {
        const del = preguntes.slice((l - 1) * PER_NIVELL, l * PER_NIVELL);
        if (del.length < PER_NIVELL || !del.every(bona)) break;
        n = l;
    }
    return n;
}
