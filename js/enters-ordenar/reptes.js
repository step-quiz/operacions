/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/enters-ordenar/reptes.js
 * ROL: Els tres reptes de «Ordenar nombres enters» (sense DOM; tests/enters-ordenar.test.js).
 * ============================================================================
 */

import { randInt, shuffle } from '../utils.js';

/** La solució d'un repte, per a quan s'acaben els intents. */
export function solucioRepte(type, d) {
    if (type === 1) return `${d.p} ${d.correctSign} ${d.q}`;
    if (type === 3)
        return d.nums
            .filter(n => n < d.r)
            .sort((a, b) => a - b)
            .join(', ');
    const tots = Array.from({ length: d.q - d.p - 1 }, (_, i) => d.p + 1 + i);
    if (tots.length === 1) return String(tots[0]);
    const cap = tots.length > 5 ? [...tots.slice(0, 3), '…'] : tots.slice(0, -1);
    return `${cap.join(', ')} o ${tots[tots.length - 1]}`;
}

/** 1: el signe entre p i q · 2: un enter entre p i q · 3: els menors que r, entre vuit nombres. */
export function generateChallenge(type) {
    let data = {};
    if (type === 1) {
        let p = randInt(-9, 9);
        let q = randInt(-9, 9);
        while (p === q) q = randInt(-9, 9);
        data = { p, q, correctSign: p < q ? '<' : '>' };
    } else if (type === 2) {
        let p = randInt(-9, 7);
        let q = randInt(p + 2, 9);
        data = { p, q };
    } else if (type === 3) {
        let r = randInt(-5, 4);
        let numCorrects = randInt(2, 4);
        let nums = [];

        while (nums.length < numCorrects) {
            let n = randInt(-9, r - 1);
            if (!nums.includes(n)) nums.push(n);
        }

        while (nums.length < 8) {
            let n = randInt(r, 9);
            if (!nums.includes(n)) nums.push(n);
        }

        shuffle(nums);
        data = { r, nums, locked: Array(8).fill(false) };
    }
    return data;
}
