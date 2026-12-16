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
 *      La prova puja mentre l'alumne fa «bé» les operacions i s'atura a la primera que no fa bé: un nivell se supera
 *      amb totes les seves ben fetes. «Bé» = la regla de la Maryam (guia, js/io/retorn.js, INTENTS_BONA = 2): al 1r o
 *      al 2n intent i sense «Mira com es resol» (la prova no el mostra).
 *      La pregunta i (des de 0) és sempre del nivell nivellDe(tipus, i): es pot reprendre i refer sense estat.
 * ============================================================================
 */
export const PER_NIVELL = 3;
/** Els nivells de cada prova, del més fàcil al més difícil (els ?nivell= de la suma; el producte en té un). */
export const ESCALES = Object.freeze({ suma: Object.freeze([1, 2, 3]), producte: Object.freeze([1]) });

/** El tipus de la prova: el de l'adreça si n'és un, si no la suma. */
export const tipusDe = t => (Object.prototype.hasOwnProperty.call(ESCALES, t) ? t : 'suma');

/** Quantes preguntes té la prova d'aquest tipus, com a màxim (el totaloperations amb què l'obre la Maryam). */
export const maxPreguntes = tipus => ESCALES[tipusDe(tipus)].length * PER_NIVELL;

/** El nivell de la pregunta i (0, 1, 2 → 1; 3, 4, 5 → 2…); més enllà de l'última, el nivell més alt. */
export function nivellDe(tipus, i) {
    const e = ESCALES[tipusDe(tipus)];
    return e[Math.min(Math.max(Math.floor(i / PER_NIVELL), 0), e.length - 1)];
}

/** Una pregunta «ben feta»: { encert, intents, ajuda }. */
export const bona = p => !!(p && p.encert && p.intents <= 2 && !p.ajuda);

/** Si la prova continua després d'aquestes preguntes (en ordre): s'atura a la primera que no és ben feta. */
export function continua(tipus, preguntes) {
    const n = preguntes.length;
    if (n >= maxPreguntes(tipus)) return false;
    return n === 0 || bona(preguntes[n - 1]);
}

/** El nivell assolit: l'últim amb totes les preguntes ben fetes, si tots els d'abans també ho són (0: cap). */
export function assolit(tipus, preguntes) {
    let n = 0;
    ESCALES[tipusDe(tipus)].every((nivell, k) => {
        const del = preguntes.slice(k * PER_NIVELL, (k + 1) * PER_NIVELL);
        if (del.length < PER_NIVELL || !del.every(bona)) return false;
        n = nivell;
        return true;
    });
    return n;
}
