/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/enters/math-engine.js
 * ROL: Les expressions de «Nombres enters» (enters.html), sense DOM: les fa servir el joc
 *      (js/enters/enters.js) i la seva «Resolució pas a pas» (js/enters/resolucio.js), perquè
 *      tots dos tinguin les mateixes expressions.
 * ARQUITECTURA:
 * - generateExpression(opIndex): els tokens ({ type: 'num' | 'op', val }) de la pregunta opIndex:
 *   0 una suma o resta (−15 a 15); 1 un producte o una divisió exacta (−8 a 8); 2–4 un producte i
 *   una suma; 5–7 dos productes; 8+ tres termes.
 * - generatePowerExpression(ambExpressio): només per a la resolució pas a pas (decisió del David,
 *   28/11/2026, docs/pissarra/STATE.md decisió 26): una potència d'enters (base −5 a 5 sense 0 ni
 *   ±1, exponent 2 o 3; (−3)², −3² o 3²) i, si ambExpressio, dins d'una expressió amb una suma o
 *   una resta i un producte o un nombre. Token { type: 'pow', base, exp, fora }: fora, el signe
 *   menys és fora de la potència (−3² = −9).
 * - calculate(a, op, b), valorPotencia(token).
 * DEPENDÈNCIES: utils.js (randInt, randIntNonZero, shuffle).
 * ============================================================================
 */
import { randInt, randIntNonZero, shuffle } from '../utils.js';

export function getTerm() {
    if (Math.random() > 0.5) {
        // [FIX m1] Almenys un operand no-zero per evitar 0·0 trivial
        return [
            { type: 'num', val: randIntNonZero(-8, 8) },
            { type: 'op', val: '·' },
            { type: 'num', val: randInt(-8, 8) },
        ];
    } else {
        const b = randIntNonZero(-8, 8);
        const ans = randInt(-8, 8);
        return [
            { type: 'num', val: b * ans },
            { type: 'op', val: ':' },
            { type: 'num', val: b },
        ];
    }
}

export function getNum() {
    return [{ type: 'num', val: randInt(-15, 15) }];
}

/** El nivell de la pissarra i de la Maryam (1–5) → una pregunta d'aquell tipus (l'opIndex de generateExpression). */
export const PREGUNTA_NIVELL = Object.freeze({ 1: 0, 2: 1, 3: 2, 4: 5, 5: 8 });

export function generateExpression(opIndex) {
    const op1 = Math.random() > 0.5 ? '+' : '-';
    const op2 = Math.random() > 0.5 ? '+' : '-';

    if (opIndex <= 1) {
        return opIndex === 0 ? [...getNum(), { type: 'op', val: op1 }, ...getNum()] : getTerm();
    }
    if (opIndex <= 4) {
        const term = getTerm(),
            num = getNum();
        return Math.random() > 0.5
            ? [...term, { type: 'op', val: op1 }, ...num]
            : [...num, { type: 'op', val: op1 }, ...term];
    }
    if (opIndex <= 7) {
        return [...getTerm(), { type: 'op', val: op1 }, ...getTerm()];
    }
    const parts = [getTerm(), getTerm(), getNum()];
    shuffle(parts);
    return [...parts[0], { type: 'op', val: op1 }, ...parts[1], { type: 'op', val: op2 }, ...parts[2]];
}

export function calculate(a, op, b) {
    switch (op) {
        case '+':
            return a + b;
        case '-':
            return a - b;
        case '·':
            return a * b;
        case ':':
            return a / b;
    }
}

/** El valor d'una expressió { type: 'num' | 'op', val }…: primer els productes i les divisions, d'esquerra a dreta. */
export function valorExpressio(tokens) {
    const t = tokens.map(x => (x.type === 'pow' ? { type: 'num', val: valorPotencia(x) } : { ...x }));
    for (const ops of ['·:', '+-']) {
        for (let i = 1; i < t.length - 1;) {
            if (t[i].type === 'op' && ops.includes(t[i].val)) {
                t.splice(i - 1, 3, { type: 'num', val: calculate(t[i - 1].val, t[i].val, t[i + 1].val) });
            } else i++;
        }
    }
    return t[0].val;
}

/** El valor d'una potència { base, exp, fora }: fora vol dir −(base^exp). */
export function valorPotencia(t) {
    const v = t.base ** t.exp;
    return t.fora ? -v : v;
}

/** Una potència: (−3)², −3² (el menys fora) o 3²; base de 2 a 5 (amb signe), exponent 2 o 3. */
export function getPower(potFora = true) {
    const abs = randInt(2, 5);
    const exp = randInt(2, 3);
    const r = Math.random();
    if (potFora && r < 0.25) return { type: 'pow', base: abs, exp, fora: true };
    if (r < 0.75) return { type: 'pow', base: -abs, exp, fora: false };
    return { type: 'pow', base: abs, exp, fora: false };
}

/**
 * Una expressió amb potències: només la potència, o (ambExpressio) la potència amb una suma o una resta i un
 * producte o un nombre, en qualsevol ordre. El −3² (menys fora) només pot anar al principi.
 */
export function generatePowerExpression(ambExpressio = false) {
    if (!ambExpressio) return [getPower(true)];
    const op = { type: 'op', val: Math.random() > 0.5 ? '+' : '-' };
    const altre = Math.random() > 0.5 ? getTerm() : getNum();
    return Math.random() > 0.5 ? [getPower(true), op, ...altre] : [...altre, op, getPower(false)];
}
