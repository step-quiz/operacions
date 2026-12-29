/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/potencies/primera-families.js
 * ROL: Els exercicis de «la primera activitat» de Potències (js/potencies/primera.js), un per a cada pas de l'escala de la Maryam:
 *        1  les propietats: 2³ · 2⁴             4  un nombre en notació científica: 34000 = 3,4 · 10⁴
 *        2  la base negativa: (−2)⁴ o −2⁴       5  (3,2 · 10⁴) · (4 · 10³), en notació científica
 *        3  l'exponent negatiu: 2⁻³
 *      No se sortegen: són una llista, i cada alumne els veu en un ordre diferent (js/primera/torns.js). Pur: sense DOM ni atzar.
 *
 *   PASSOS                 → quants en té, de passos, l'escala de la Maryam
 *   exercici(familia, pas) → { repte, p }: el repte de l'activitat i l'exercici, com els de math-engine.js i reptes-nous.js
 *   pissarra(familia, pas) → el mateix, com els de resolucio.js
 *   solucio(familia, pas)  → el resultat, en text
 *   nous(pas)              → quants passos, els primers, surten fets quan l'alumne diu que encara no ho veu clar
 * DEPENDÈNCIES: math-engine.js, reptes-nous.js, algebra/racionals.js.
 * ============================================================================
 */
import { coeficient } from '../algebra/racionals.js';
import { intPow } from './math-engine.js';
import { ESCRIPTURA_POT, dadesRepte5, operacioRepte5, potenciaNegativa } from './reptes-nous.js';

/**
 * propietat: [tipus, base, m, n] · negativa: [base, exponent, amb parèntesi] · exponent: [base, n], de base⁻ⁿ ·
 * cientifica: [mantissa · 10, exponent] · operar: [mantissa · 10, exponent, operació, mantissa · 10, exponent]
 */
export const FAMILIES = Object.freeze([
    {
        propietat: ['prod', 2, 3, 4],
        negativa: [2, 4, true],
        exponent: [2, 3],
        cientifica: [34, 4],
        operar: [32, 4, '·', 20, 3],
    },
    {
        propietat: ['quot', 5, 6, 2],
        negativa: [3, 2, false],
        exponent: [5, 2],
        cientifica: [52, -3],
        operar: [84, 7, ':', 20, 3],
    },
    {
        propietat: ['powpow', 3, 2, 4],
        negativa: [5, 3, true],
        exponent: [3, 2],
        cientifica: [71, 5],
        operar: [45, 3, '·', 40, 5],
    },
    {
        propietat: ['prod', 10, 2, 5],
        negativa: [2, 3, false],
        exponent: [10, 3],
        cientifica: [26, -4],
        operar: [24, 9, ':', 80, 4],
    },
    {
        propietat: ['quot', 3, 7, 4],
        negativa: [4, 2, true],
        exponent: [4, 2],
        cientifica: [90, 3],
        operar: [13, -4, '·', 30, 7],
    },
    {
        propietat: ['powpow', 2, 3, 3],
        negativa: [6, 2, false],
        exponent: [2, 5],
        cientifica: [48, -2],
        operar: [96, 5, ':', 40, -2],
    },
    {
        propietat: ['prod', 4, 5, 3],
        negativa: [3, 3, true],
        exponent: [6, 2],
        cientifica: [15, 6],
        operar: [62, 2, '·', 50, 4],
    },
    {
        propietat: ['quot', 2, 8, 3],
        negativa: [2, 4, false],
        exponent: [3, 3],
        cientifica: [63, -5],
        operar: [15, 8, ':', 50, 3],
    },
    {
        propietat: ['powpow', 5, 4, 2],
        negativa: [7, 2, true],
        exponent: [2, 4],
        cientifica: [80, 4],
        operar: [21, 6, '·', 30, -2],
    },
    {
        propietat: ['prod', 3, 4, 2],
        negativa: [5, 2, false],
        exponent: [5, 3],
        cientifica: [37, -4],
        operar: [66, 4, ':', 30, -3],
    },
]);
export const PASSOS = 5;
export const nous = pas => (pas === 5 ? 2 : 1);

const { fmt, supTxt, dec } = ESCRIPTURA_POT;
const deu = m => coeficient(m, 10);

const EXERCICIS = [
    ({ propietat: [type, base, m, n] }) => ({
        repte: 1,
        p: { type, base, m, n, result: { prod: m + n, quot: m - n, powpow: m * n }[type] },
    }),
    ({ negativa: [base, exp, hasParen] }) => {
        const rawVal = intPow(base, exp);
        const isEven = exp % 2 === 0;
        return {
            repte: 2,
            p: { type: 'baseneg', base, exp, hasParen, rawVal, result: hasParen && isEven ? rawVal : -rawVal, isEven },
        };
    },
    ({ exponent: [a, n] }) => ({ repte: 4, p: { ...potenciaNegativa(a, n), type: 'nou' } }),
    ({ cientifica: [m, exp] }) => ({
        repte: 3,
        p: {
            type: 'notsci',
            dir: 'to_sci',
            displayVal: exp >= 0 ? String(m * 10 ** (exp - 1)) : dec(coeficient(m, 10 ** (1 - exp))),
            mantissaStr: dec(deu(m)),
            mantissaNum: m / 10,
            exp,
            expAbs: Math.abs(exp),
        },
    }),
    ({ operar: [m1, e1, op, m2, e2] }) => ({
        repte: 5,
        p: { ...operacioRepte5(dadesRepte5(op, deu(m1), e1, deu(m2), e2)), type: 'nou' },
    }),
];
export const exercici = (familia, pas) => EXERCICIS[pas - 1](FAMILIES[familia]);

/** (els nivells de la pissarra: 1 producte, 2 quocient, 3 potència d'una potència; repte 2 → 4, 3 → 5, 4 → 6 i 5 → 7) */
export function pissarra(familia, pas) {
    const { repte, p } = exercici(familia, pas);
    if (repte === 1) return { nivell: { prod: 1, quot: 2, powpow: 3 }[p.type], p };
    if (repte === 2) return { nivell: 4, p: { base: p.base, exp: p.exp, forma: p.hasParen ? 'par' : 'fora' } };
    return { nivell: repte + 2, p };
}

export function solucio(familia, pas) {
    const { repte, p } = exercici(familia, pas);
    if (repte === 1) return `${p.base}${supTxt(p.result)}`;
    if (repte === 2) return fmt(p.result);
    if (repte === 3) return `${p.mantissaStr} · 10${supTxt(p.exp)}`;
    if (repte === 4) return `1/${p.dades.a ** p.dades.n}`;
    return `${dec(p.dades.m)} · 10${supTxt(p.dades.e)}`;
}
