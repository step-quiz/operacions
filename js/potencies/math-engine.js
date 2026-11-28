/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/potencies/math-engine.js
 * ROL: Els exercicis dels reptes 1–3 de «Potències» (potencies.html), sense DOM: els fa servir
 *      el joc (js/potencies/potencies.js) i la seva «Resolució pas a pas» (js/potencies/resolucio.js).
 *      Els reptes 4 i 5 són a reptes-nous.js.
 * ARQUITECTURA:
 * - genRepte1(opIdx, tipus?): una propietat ({ type: 'prod' | 'quot' | 'powpow', base, m, n, result });
 *   tipus la tria (la resolució pas a pas en té un nivell per a cadascuna).
 * - genRepte2(opIdx): una potència de base negativa ({ type: 'baseneg', base, exp, hasParen, … }): els
 *   quatre casos (−t)^parell, (−t)^senar, −t^parell, −t^senar, barrejats a cada sessió.
 * - genRepte3(opIdx): notació científica, de nombre a notació ('to_sci') o al revés ('from_sci').
 * DEPENDÈNCIES: cap (Math.random: les sessions fixes el sembren).
 * ============================================================================
 */

export function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}
export function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}
export function intPow(b, e) {
    return Math.round(Math.pow(b, e));
}

// ── REPTE 1: Propietats ──────────────────────────────────────────
export function genRepte1(opIdx, tipus = null) {
    const BASES_GRANS = [2, 3, 4, 5, 10];
    const BASES_PETITES = [2, 3, 4, 5];

    // Progressió: primer prod/quot, després s'hi afegeix powpow
    const types = tipus || (opIdx <= 1 ? pick(['prod', 'quot']) : pick(['prod', 'quot', 'powpow']));

    if (types === 'prod') {
        const base = pick(BASES_GRANS);
        const m = rand(1, 5),
            n = rand(1, 5);
        return { type: 'prod', base, m, n, result: m + n };
    }
    if (types === 'quot') {
        const base = pick(BASES_GRANS);
        const n = rand(1, 4),
            m = n + rand(1, 4);
        return { type: 'quot', base, m, n, result: m - n };
    }
    // powpow
    const base = pick(BASES_PETITES);
    const m = rand(2, 4),
        n = rand(2, 4);
    return { type: 'powpow', base, m, n, result: m * n };
}

// ── REPTE 2: Base negativa ───────────────────────────────────────
// [ROUND 6 — 4 casos garantits: (−t)^parell · (−t)^senar · −t^parell · −t^senar
//            Es barregen a l'inici de cada sessió; opIdx 0-3 en tria un cada vegada]
export function maxExpForBase(b) {
    if (b <= 2) return 6;
    if (b <= 4) return 4;
    if (b <= 5) return 3;
    return 3;
}

// Ordre aleatori dels 4 casos, generat una vegada per sessió
let repte2CaseOrder = null;

export function genRepte2(opIdx) {
    // Reinicia l'ordre al primer exercici de cada sessió
    if (opIdx === 0 || repte2CaseOrder === null) {
        // Els 4 casos: [hasParen, wantEven]
        const cases = [
            { hasParen: true, wantEven: true }, // (−t)^parell
            { hasParen: true, wantEven: false }, // (−t)^senar
            { hasParen: false, wantEven: true }, // −t^parell
            { hasParen: false, wantEven: false }, // −t^senar
        ];
        // Fisher-Yates shuffle
        for (let i = cases.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [cases[i], cases[j]] = [cases[j], cases[i]];
        }
        repte2CaseOrder = cases;
    }

    const { hasParen, wantEven } = repte2CaseOrder[opIdx % 4];
    const base = rand(2, 9);
    const maxExp = maxExpForBase(base);
    // Tria un exponent parell o senar dins del rang permès
    const expPool = [];
    for (let e = 2; e <= maxExp; e++) {
        if ((e % 2 === 0) === wantEven) expPool.push(e);
    }
    const exp = expPool.length > 0 ? pick(expPool) : wantEven ? 2 : 3;

    const rawVal = intPow(base, exp);
    const result = hasParen ? (exp % 2 === 0 ? rawVal : -rawVal) : -rawVal; // −t^n → sempre negatiu independentment de n
    const isEven = exp % 2 === 0;
    return { type: 'baseneg', base, exp, hasParen, rawVal, result, isEven };
}

// ── REPTE 3: Notació científica ──────────────────────────────────
export function genRepte3(opIdx) {
    // Mantissa: un dígit enter + un decimal (ex: 3,4)
    // Garanteix que sigui sempre X,Y (no 0,...)
    const mantInt = rand(1, 9);
    const mantDec = rand(0, 9);
    const mantissaStr = mantDec === 0 ? `${mantInt}` : `${mantInt},${mantDec}`;
    const mantissaNum = mantDec === 0 ? mantInt : parseFloat(`${mantInt}.${mantDec}`);

    const expAbs = rand(2, 6);

    // Direcció: parells → to_sci; senars → from_sci
    const dir = opIdx % 2 === 0 ? 'to_sci' : 'from_sci';

    if (dir === 'to_sci') {
        // opIdx 0,2 → nombres grans (exp positiu); opIdx 1,3 → pot ser negatiu
        const expSign = opIdx <= 1 ? 1 : pick([1, -1]);
        const exp = expSign * expAbs;
        const val = mantissaNum * Math.pow(10, exp);

        let displayVal;
        if (exp >= 0) {
            displayVal = String(Math.round(val));
        } else {
            // Nombre petit: mostra amb comma, longitud adequada
            const decimals = expAbs + (mantDec > 0 ? 1 : 0);
            displayVal = val.toFixed(decimals).replace('.', ',');
        }
        return { type: 'notsci', dir, displayVal, mantissaStr, mantissaNum, exp, expAbs };
    } else {
        // from_sci: sempre exponent positiu → resultat enter (més fàcil de validar)
        const exp = expAbs;
        const value = Math.round(mantissaNum * Math.pow(10, exp));
        return { type: 'notsci', dir, mantissaStr, mantissaNum, exp, value };
    }
}
