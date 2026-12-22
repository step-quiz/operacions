/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/analitzador-stepquiz/avisos.js
 * ROL: Els avisos de l'analitzador sobre codis vàlids que convé mirar (sense DOM, amb
 *      tests/avisos-analitzador.test.js):
 *        - «Mateix codi que …»: l'ha enviat més d'un alumne. El codi porta l'hora i tres caràcters
 *          a l'atzar: dos d'iguals només poden ser una còpia.
 *        - «Codi d'un altre dia (10/11)»: es va fer un altre dia, i fa més de `gapMax` minuts.
 *        - «Enviat abans de fer-lo»: l'enviament és anterior al codi (amb MARGE_RELLOTGE minuts).
 *      Un avís no canvia la nota ni treu la fila de la llibreta: només la marca amb ⚠️.
 * DEPENDÈNCIES: Mòdul ES. Importa intents.js (momentCodi, que dedueix l'any del codi).
 * ============================================================================
 */

import { momentCodi } from './intents.js';

/** Minuts que es perdonen quan el rellotge de l'alumne va avançat respecte del formulari. */
export const MARGE_RELLOTGE = 5;

const minuts = (any, mes, dia, h, m) => Date.UTC(any, mes - 1, dia, h, m) / 60000;

/**
 * Minuts entre fer la prova i enviar-ne el codi, amb la data (abans només es mirava l'hora: un codi de
 * fa un mes, enviat a la mateixa hora, semblava acabat de fer). Sense data d'enviament, només amb l'hora.
 * null si no se sap.
 */
export function minutsFinsEnviar(row) {
    const p = row.parsed;
    const h = /^(\d{1,2}):(\d{2})$/.exec(row.sendTime || '');
    if (!p || p.hour === null || p.hour === undefined || !h) return null;
    const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(row.dateStr || '');
    if (!d || +d[2] < 1 || +d[2] > 12 || !p.day || !p.month) return +h[1] * 60 + +h[2] - (p.hour * 60 + p.minute);
    const [any, mes, dia] = momentCodi(row).slice(0, 10).split('-').map(Number);
    return minuts(+d[1], +d[2], +d[3], +h[1], +h[2]) - minuts(any, mes, dia, p.hour, p.minute);
}

const llista = noms => (noms.length > 3 ? `${noms.slice(0, 3).join(', ')} i ${noms.length - 3} més` : noms.join(', '));

/**
 * Posa a cada fila el temps fins a l'enviament (gap), els avisos (avisos, una llista de textos) i
 * l'estat (status: 'ok', 'warn' o 'invalid').
 * @param {object[]} rows  totes les files del full: els codis repetits es busquen entre totes
 * @param {number} gapMax  minuts a partir dels quals el temps fins a l'enviament ja és sospitós
 */
export function posaAvisos(rows, gapMax) {
    const quiEnvia = new Map(); // codi → alumnes que l'han enviat
    for (const r of rows) {
        if (!r.parsed.valid) continue;
        const codi = r.raw.rawCode.trim();
        if (!quiEnvia.has(codi)) quiEnvia.set(codi, new Set());
        quiEnvia.get(codi).add(r.student);
    }
    for (const r of rows) {
        r.gap = minutsFinsEnviar(r);
        r.avisos = [];
        if (!r.parsed.valid) {
            r.status = 'invalid';
            continue;
        }
        const altres = [...quiEnvia.get(r.raw.rawCode.trim())].filter(a => a !== r.student);
        if (altres.length) r.avisos.push(`Mateix codi que ${llista(altres)}`);
        const { day, month } = r.parsed;
        const [, mes, dia] = (r.dateStr || '').split('-').map(Number);
        if (r.gap !== null && r.gap < -MARGE_RELLOTGE) r.avisos.push('Enviat abans de fer-lo');
        else if (r.gap !== null && r.gap > gapMax && dia && (dia !== day || mes !== month)) {
            r.avisos.push(`Codi d'un altre dia (${day}/${month})`);
        }
        r.status = r.avisos.length || (r.gap !== null && r.gap > gapMax) ? 'warn' : 'ok';
    }
    return rows;
}
