/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/resolucio/llavor.js
 * ROL: El número d'un exercici de «Resolució pas a pas» (decisió del David C1, 25/11/2026,
 *      docs/pissarra/STATE.md decisions 23 i 29): amb el mateix número, el mateix exercici. El
 *      professor projecta un exercici i els alumnes obren exactament el mateix amb l'enllaç
 *      (resolucio.html?activitat=…&nivell=…&exercici=48213).
 * ARQUITECTURA:
 * - ambLlavor(llavor, f): crida f() amb Math.random substituït per un generador amb llavor
 *   (Mulberry32, el mateix que js/fixed-sessions.js) i després el torna a deixar com era.
 *   resolucio.js hi embolica procediment.exercici() i procediment.passos(): cap pissarra no
 *   s'ha de tocar, però cap generador no pot guardar res entre exercicis (tests/llavor.test.js).
 * - novaLlavor(): un número nou de 1000 a 99999 (amb l'atzar de debò).
 * - llegeixLlavor(text): el número de l'adreça, o null si no ho és.
 * DEPENDÈNCIES: cap.
 * ============================================================================
 */

/** Mulberry32: un generador d'atzar de 32 bits amb llavor. */
function mulberry32(llavor) {
    let a = llavor >>> 0;
    return function () {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** Crida f() amb l'atzar sembrat amb la llavor; Math.random torna a ser el d'abans encara que f() falli. */
export function ambLlavor(llavor, f) {
    const original = Math.random;
    Math.random = mulberry32(llavor);
    try {
        return f();
    } finally {
        Math.random = original;
    }
}

/** Un número d'exercici nou (1000 a 99999). */
export const novaLlavor = () => 1000 + Math.floor(Math.random() * 99000);

/** El número de l'adreça (?exercici=48213), o null. */
export function llegeixLlavor(text) {
    return /^\d{1,9}$/.test(String(text ?? '')) ? Number(text) : null;
}
