/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/resolucio/cerca.js
 * ROL: El cercador del portal de «Resolució pas a pas» (decisió 39, P4 del David, 01/12/2026):
 *      «Què vols veure resolt?». El mateix buscador tolerant que el de la PAU (pau.step-quiz.net).
 * ARQUITECTURA:
 * - Mòdul PUR (sense DOM). cercaResolucions(q, activitats, temes) torna { termes, resultats }:
 *   resultats = [{ clau, activitat, nivells }] amb les activitats on surten TOTES les paraules
 *   cercades (al nom, la frase, els sinònims «mots» del registre, el nom del bloc i els noms dels
 *   nivells); nivells = les posicions dels nivells (o dels grups) on en surt alguna, per anar-hi
 *   directament. Primer les coincidències exactes al nom o als sinònims; després, per ordre alfabètic.
 * - Sense accents ni majúscules (normalitza). Tolera faltes: una paraula cercada també coincideix
 *   amb una paraula sencera que se'n diferencia en 1 lletra (paraules de 4-5 lletres) o 2 (6 o més),
 *   per la distància de Levenshtein; les paraules curtes (≤ 3) i les que porten xifres, exactes.
 * - ressalta(text, termes): el text, escapat per a innerHTML, amb les paraules trobades dins <mark>.
 * DEPENDÈNCIES: cap.
 * ============================================================================
 */

/** Minúscules i sense accents, caràcter a caràcter (la longitud no canvia: ressalta en depèn). */
export const normalitza = s =>
    String(s)
        .split('')
        .map(c => c.normalize('NFD')[0].toLowerCase()[0])
        .join('');

function levenshtein(a, b) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++)
        for (let j = 1; j <= b.length; j++)
            dp[i][j] =
                a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    return dp[a.length][b.length];
}

/** Les faltes que es toleren segons la paraula cercada (ja normalitzada). */
const llindar = t => (/\d/.test(t) || t.length <= 3 ? 0 : t.length <= 5 ? 1 : 2);
const proxima = (t, w) => {
    const l = llindar(t);
    return l > 0 && Math.abs(w.length - t.length) <= l && levenshtein(t, w) <= l;
};
const PARAULES = /[\p{L}\p{N}]+/gu;

/** La paraula cercada t (normalitzada) surt al text: dins d'una paraula, o una paraula sencera semblant. */
function coincideix(t, text) {
    const n = normalitza(text);
    return n.includes(t) || (n.match(PARAULES) || []).some(w => proxima(t, w));
}

export function cercaResolucions(q, activitats, temes) {
    const termes = normalitza(String(q).trim()).split(/\s+/).filter(Boolean);
    if (!termes.length) return { termes, resultats: [] };
    const nomTema = Object.fromEntries(temes.map(([t, nom]) => [t, nom]));
    const resultats = [];
    for (const [clau, a] of Object.entries(activitats)) {
        const nivells = (a.grups || a.nivells).map(n => n[1]);
        const farcell = [a.nom, a.frase, a.mots || '', nomTema[a.tema] || '', ...nivells].join(' ');
        if (!termes.every(t => coincideix(t, farcell))) continue;
        resultats.push({
            clau,
            activitat: a,
            nivells: nivells.map((n, i) => i).filter(i => termes.some(t => coincideix(t, nivells[i]))),
            exacte: termes.every(t => normalitza(`${a.nom} ${a.mots || ''}`).includes(t)),
        });
    }
    resultats.sort((x, y) => y.exacte - x.exacte || x.activitat.nom.localeCompare(y.activitat.nom, 'ca'));
    return { termes, resultats };
}

const escapa = c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] || c;

export function ressalta(text, termes) {
    const n = normalitza(text);
    const marca = new Array(text.length).fill(false);
    for (const t of termes) {
        let i = n.indexOf(t);
        if (i === -1) {
            for (const m of n.matchAll(PARAULES))
                if (proxima(t, m[0])) for (let k = m.index; k < m.index + m[0].length; k++) marca[k] = true;
            continue;
        }
        while (i !== -1) {
            for (let k = i; k < i + t.length; k++) marca[k] = true;
            i = n.indexOf(t, i + 1);
        }
    }
    let out = '';
    let obert = false;
    for (let i = 0; i < text.length; i++) {
        if (marca[i] && !obert) {
            out += '<mark>';
            obert = true;
        }
        if (!marca[i] && obert) {
            out += '</mark>';
            obert = false;
        }
        out += escapa(text[i]);
    }
    return out + (obert ? '</mark>' : '');
}
