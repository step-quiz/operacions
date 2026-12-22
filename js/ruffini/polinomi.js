/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/ruffini/polinomi.js
 * ROL: Els polinomis de «Regla de Ruffini» i els candidats a arrel (sense DOM; tests/ruffini.test.js).
 * ============================================================================
 */

import { randInt } from '../utils.js';

// ─── GENERACIÓ DEL POLINOMI ──────────────────────────────────────────────
function pickConstantTermAbs(monic) {
    const r = Math.random();
    let pool;
    if (r < 0.2) pool = [2, 3, 5, 7, 11, 13, 17, 19];
    else if (r < 0.7) pool = [4, 6, 9, 10, 14, 15];
    else pool = [8, 12, 18, 20];
    if (!monic) pool = pool.filter(x => x % 2 === 0);
    if (pool.length === 0) return pickConstantTermAbs(monic);
    return pool[Math.floor(Math.random() * pool.length)];
}

function factorizeInto(n, parts) {
    if (parts === 1) return [n];
    const divs = [];
    for (let d = 1; d <= n; d++) {
        if (n % d === 0) divs.push(d);
    }
    const d = divs[Math.floor(Math.random() * divs.length)];
    return [d, ...factorizeInto(n / d, parts - 1)];
}

function assignSigns(factors, wantPositiveProduct) {
    const result = factors.map(f => (Math.random() < 0.5 ? f : -f));
    const prod = result.reduce((a, b) => a * b, 1);
    if (prod > 0 !== wantPositiveProduct) result[0] = -result[0];
    return result;
}

/** Un polinomi amb totes les arrels enteres: { coefs, arrels }. */
export function generaPolinomi(degree, monic) {
    const lead = monic ? 1 : Math.random() < 0.5 ? 2 : -2;

    let chosenRoots;
    const zeroMode = Math.random() < 0.2;

    if (zeroMode && degree === 3) {
        const a = randInt(1, 4) * (Math.random() < 0.5 ? 1 : -1);
        const b = randInt(1, 4) * (Math.random() < 0.5 ? 1 : -1);
        const c = -(a + b);
        if (c === 0) return generaPolinomi(degree, monic);
        chosenRoots = [a, b, c];
    } else if (zeroMode && degree === 4) {
        const a = randInt(1, 4);
        const b = randInt(1, 4);
        if (a === b) return generaPolinomi(degree, monic);
        chosenRoots = [a, -a, b, -b];
    } else {
        const ctAbs = pickConstantTermAbs(monic);
        const targetCt = (Math.random() < 0.5 ? 1 : -1) * ctAbs;
        const divisor = lead * Math.pow(-1, degree);
        const rootsProd = targetCt / divisor;
        if (!Number.isInteger(rootsProd) || rootsProd === 0) return generaPolinomi(degree, monic);
        const factors = factorizeInto(Math.abs(rootsProd), degree);
        chosenRoots = assignSigns(factors, rootsProd > 0);
    }

    let coeffs = [lead];
    for (const r of chosenRoots) {
        const newC = new Array(coeffs.length + 1).fill(0);
        for (let i = 0; i < coeffs.length; i++) {
            newC[i] += coeffs[i];
            newC[i + 1] -= r * coeffs[i];
        }
        coeffs = newC;
    }

    const ct = coeffs[coeffs.length - 1];
    const intermediate = coeffs.slice(1, -1);
    const ctOk = Math.abs(ct) >= 1 && Math.abs(ct) <= 20;
    const interOk = intermediate.every(c => Math.abs(c) <= 9);
    if (!ctOk || !interOk) return generaPolinomi(degree, monic);

    return { coefs: coeffs, arrels: [...chosenRoots].sort((a, b) => a - b) };
}

// ─── DIVISORS ────────────────────────────────────────────────────────────
export function getDivisors(n) {
    n = Math.abs(n);
    if (n === 0) return [];
    let divs = [];
    for (let i = 1; i <= n; i++) {
        if (n % i === 0) {
            divs.push(i);
            divs.push(-i);
        }
    }
    return [...new Set(divs)].sort((a, b) => a - b);
}

/** Els candidats enters a arrel d'un polinomi. */
export function candidats(poly) {
    const constantTerm = poly[poly.length - 1];
    const leadCoef = poly[0];
    let cands = new Set();

    if (constantTerm === 0) {
        cands.add(0);
        let nonZeroTerm = 0;
        for (let i = poly.length - 2; i >= 0; i--) {
            if (poly[i] !== 0) {
                nonZeroTerm = poly[i];
                break;
            }
        }
        if (nonZeroTerm !== 0) {
            const divNZ = getDivisors(nonZeroTerm);
            const divLead = getDivisors(Math.abs(leadCoef));
            for (const p of divNZ) for (const q of divLead) if (q !== 0 && Number.isInteger(p / q)) cands.add(p / q);
        }
    } else {
        const divConst = getDivisors(constantTerm);
        const divLead = getDivisors(Math.abs(leadCoef));
        for (const p of divConst) for (const q of divLead) if (q !== 0 && Number.isInteger(p / q)) cands.add(p / q);
    }
    return [...cands].sort((a, b) => a - b);
}
