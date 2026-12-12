/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/equacions/prova-nivell.js
 * ROL: La «prova de nivell» d'equacions (equacions.html?prova=nivell): el capítol 0 d'una temporada de la Maryam
 *      (repositori guia, ARCHITECTURE.md §4.1, decisió B2 del David, 11/12/2026). Pur: sense DOM ni rellotge.
 *
 *      Una escala de 5 nivells, 2 equacions per nivell, del més fàcil al més difícil:
 *        1 un pas (ax = b)      2 dos passos (ax + b = c)      3 la x als dos costats
 *        4 parèntesis           5 un denominador
 *      La prova puja mentre l'alumne fa «bé» les dues equacions del nivell i s'atura al primer nivell que no
 *      supera (màxim 10 equacions). «Bé» = resolta al 1r o al 2n intent i sense «Mira com es resol»: la mateixa
 *      regla que la Maryam (guia, js/io/retorn.js, INTENTS_BONA = 2).
 *      La pregunta i (des de 0) és sempre del nivell floor(i / 2) + 1: es pot reprendre i refer sense estat.
 * ============================================================================
 */
export const NIVELLS = 5;
export const PER_NIVELL = 2;
export const MAX_PREGUNTES = NIVELLS * PER_NIVELL;

/** El nivell de l'escala de la pregunta i (0, 1… → 1, 1, 2, 2…). */
export const nivellDe = i => Math.floor(i / PER_NIVELL) + 1;

/** El ?nivell= de resolucio.html i d'equacions.html que correspon a un nivell de l'escala. */
export const nivellActivitat = n => [1, 1, 1, 2, 3, 4][n] || 1;

/** Una pregunta «ben feta»: { encert, intents, ajuda }. */
export const bona = p => !!(p && p.encert && p.intents <= 2 && !p.ajuda);

/** Si la prova continua després d'aquestes preguntes (en ordre). */
export function continua(preguntes) {
    const n = preguntes.length;
    if (n >= MAX_PREGUNTES) return false;
    if (n % PER_NIVELL !== 0) return true;
    return n === 0 || preguntes.slice(n - PER_NIVELL).every(bona);
}

/** El nivell assolit: l'últim nivell amb les dues preguntes ben fetes, si tots els d'abans també ho són. */
export function assolit(preguntes) {
    let n = 0;
    for (let l = 1; l <= NIVELLS; l++) {
        const del = preguntes.slice((l - 1) * PER_NIVELL, l * PER_NIVELL);
        if (del.length < PER_NIVELL || !del.every(bona)) break;
        n = l;
    }
    return n;
}
