/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/guia-pur.js
 * ROL: La part pura del «mode guia» (js/guia.js): quan la Maryam (guia.step-quiz.net) obre una activitat amb
 *      ?guia=<testimoni>, l'activitat apunta com ha anat i, al final, «Torna a la Maryam» li ho porta.
 *      El contracte és el del repositori guia, ARCHITECTURE.md §7: si es canvia, primer allà.
 *      Aquí no hi ha DOM ni rellotge: tot rep l'hora de fora (es prova a tests/guia.test.js).
 *
 *   testimoniValid(v)        → si v és un testimoni que la Maryam pot haver fet (8 caràcters 0-9 A-Z)
 *   creaRellotge(ara, vis)   → { toca(ara), visible(ara, bool), foto(ara) → { visible, pauses } }
 *   adrecaRetorn(dades)      → https://guia.step-quiz.net/#r1.operacions.<base64url del JSON> (a les còpies de GitHub,
 *                              https://step-quiz.github.io/guia/#r1.…: destiDe, origenDe)
 *   tipusTraduccio(bona, triada) → 'TRADUCCIO_ORDRE' | 'TRADUCCIO_OPERACIO' | null (llenguatge algebraic)
 * ============================================================================
 */

// ── A QUINA MARYAM ES TORNA ──────────────────────────────────────────────────
// Quan Cloudflare no serveix step-quiz.net (el litigi de la Liga amb Cloudflare), el David fa servir les còpies de
// GitHub Pages: step-quiz.github.io/operacions/, /repas/, /guia/… Una activitat torna sempre a la Maryam del seu
// propi domini (decisió del David, 13/12/2026): oberta des de step-quiz.github.io, a step-quiz.github.io/guia/;
// si no, a guia.step-quiz.net. Res més: el resultat de l'alumne no pot anar a cap altra adreça.
export const MIRALL = 'step-quiz.github.io';
export const destiDe = host => (host === MIRALL ? 'https://step-quiz.github.io/guia/' : 'https://guia.step-quiz.net/');
export const origenDe = host => (host === MIRALL ? 'https://step-quiz.github.io' : 'https://guia.step-quiz.net');
const HOST = typeof location !== 'undefined' && location ? location.hostname : '';
export const DESTI = destiDe(HOST);
export const ORIGEN_GUIA = origenDe(HOST);
export const testimoniValid = v => typeof v === 'string' && /^[0-9A-Z]{8}$/.test(v);

// ── EL RELLOTGE ──────────────────────────────────────────────────────────────
// La mateixa regla que guia/js/io/rellotge.js: només compta el temps que la pàgina és visible, i cada pausa de
// PAUSA_MIN segons o més sense cap clic, tecla, toc o roda (mentre és visible) s'apunta, en segons. Quina part
// d'una pausa és feina ho decideix després la Maryam, amb un barem per activitat.
export const PAUSA_MIN = 60;

export function creaRellotge(ara, visible) {
    let vis = !!visible;
    let des = ara; // des de quan és visible
    let darrer = ara; // l'última interacció, o quan s'ha fet visible
    let acumulat = 0; // ms visibles de períodes ja tancats
    const pauses = [];
    const pausa = t => Math.round((t - darrer) / 1000);
    return {
        toca(t) {
            if (!vis) return;
            if (pausa(t) >= PAUSA_MIN && pauses.length < 1000) pauses.push(pausa(t));
            darrer = t;
        },
        visible(t, v) {
            v = !!v;
            if (v === vis) return;
            if (vis) {
                if (pausa(t) >= PAUSA_MIN && pauses.length < 1000) pauses.push(pausa(t));
                acumulat += t - des;
            } else {
                des = t;
                darrer = t;
            }
            vis = v;
        },
        foto(t) {
            const p = pauses.slice();
            if (vis && pausa(t) >= PAUSA_MIN && p.length < 1000) p.push(pausa(t));
            return { visible: Math.round((acumulat + (vis ? t - des : 0)) / 1000), pauses: p };
        },
    };
}

// ── L'ADREÇA DE TORNADA ──────────────────────────────────────────────────────
/** base64url (sense «=») dels bytes UTF-8 del JSON: el que guia/js/io/retorn.js llegeix. */
export function base64url(text) {
    let bin = '';
    for (const b of new TextEncoder().encode(text)) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function adrecaRetorn(dades) {
    return `${DESTI}#r1.${textRetorn(dades)}`;
}

/** El mateix que porta l'adreça després de «#r1.»: «operacions.<base64url>». També és el que s'envia per missatge. */
export function textRetorn(dades) {
    return `operacions.${base64url(JSON.stringify(dades))}`;
}

// ── LLENGUATGE ALGEBRAIC: QUIN ERROR ÉS L'OPCIÓ TRIADA ──────────────────────
/** Les peces d'una expressió: nombres, lletres, operacions i parèntesis (el producte implícit es fa explícit). */
export function fitxes(expr) {
    let s = String(expr).replace(/<[^>]*>/g, '');
    for (let i = 0; i < 5; i++) s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)');
    s = s
        .replace(/\\cdot|·|×/g, '*')
        .replace(/−/g, '-')
        .replace(/²/g, '^2')
        .replace(/³/g, '^3')
        .replace(/\s+/g, '');
    const out = [];
    for (const k of s.match(/\d+(?:[.,]\d+)?|[a-zA-Z]|[-+*/^()]/g) || []) {
        const prev = out[out.length - 1];
        const operand = prev !== undefined && /^[\d.,]+$|^[a-zA-Z]$|^\)$/.test(prev);
        if (operand && (/^[a-zA-Z(]$/.test(k) || (/^\d/.test(k) && prev === ')'))) out.push('*');
        out.push(k);
    }
    return out;
}

const bossa = xs => xs.slice().sort().join(' ');

/**
 * Les mateixes peces en un altre ordre (o amb parèntesis a un altre lloc): «2(x + 3)» per «2x + 3», «8 − x» per
 * «x − 8» → error d'ordre. Els mateixos nombres i lletres amb una altra operació: «x + 2» per «2x», «x − 5» per
 * «x + 5» → error d'operació. La resta d'opcions no diuen res de concret.
 */
export function tipusTraduccio(bona, triada) {
    const a = fitxes(bona);
    const b = fitxes(triada);
    const senseParentesis = xs => xs.filter(k => k !== '(' && k !== ')');
    if (bossa(senseParentesis(a)) === bossa(senseParentesis(b))) return 'TRADUCCIO_ORDRE';
    const operands = xs => xs.filter(k => /^[\d.,]+$|^[a-zA-Z]$/.test(k));
    if (bossa(operands(a)) === bossa(operands(b))) return 'TRADUCCIO_OPERACIO';
    return null;
}
