/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/equacions/pistes.js
 * ROL: Amb la Maryam (?guia=), què llegeix l'alumne quan s'equivoca en un pas, encara li queda un intent i l'error no és
 *      cap dels catalogats (step.errors, math-engine.js): què ha de mirar. Abans, només la pista genèrica («Mira el pas amb
 *      calma»); el David, 31/12/2026.
 * ARQUITECTURA:
 * - pista(step, valor): step, un pas de determineSteps; valor, la resposta equivocada. A 3x = 21, qui escriu 18 (ha restat),
 *   24 (ha sumat) o 63 (ha multiplicat) llegeix que el 3 multiplica la x i que, per tant, cal dividir; amb qualsevol altre
 *   valor, la seva comprovació (3 · 8 = 24 i ha de donar 21). Als altres passos, el càlcul que s'ha de repassar (17 − 7).
 * - No diu mai el resultat (pista primer, solució al darrer intent): tests/equacions.test.js.
 * - La prova de nivell no la fa servir: hi continua la genèrica (equacions.js), perquè una prova no ajuda.
 * DEPENDÈNCIES: paraules-maryam.js. Pur: sense DOM.
 * ============================================================================
 */
import { PISTA_GENERICA } from '../paraules-maryam.js';

/** −1.250: el signe menys de veritat i el punt dels milers. */
const escriu = n =>
    String(n)
        .replace('-', '−')
        .replace(/\B(?=(\d{3})+$)/g, '.');
const monomi = c => (Math.abs(c) === 1 ? escriu(c).replace('1', 'x') : `${escriu(c)}x`);

/** (−3) · 8 */
const producte = (...factors) => factors.map(n => (n < 0 ? `(${escriu(n)})` : escriu(n))).join(' · ');
/** 17 − 7, 5x − 2x: cada terme amb el seu signe. */
const suma = (valors, terme) =>
    valors.map((v, i) => (i ? `${v < 0 ? '−' : '+'} ${terme(Math.abs(v))}` : terme(v))).join(' ');

const coeficients = termes => termes.filter(t => t.k === 'x').map(t => t.c);
const nombres = termes => termes.filter(t => t.k === 'n').map(t => t.v);

/** ax = b */
function pistaAillar(a, b, valor) {
    const k = Math.abs(a);
    const ha = valor === b - k ? 'restar' : valor === b + k ? 'sumar' : valor === b * a ? 'multiplicar' : '';
    return k > 1 && ha
        ? `Encara no. El ${escriu(a)} multiplica la x. Per tant, per aïllar-la no has de ${ha}, sinó dividir.`
        : `Encara no. Repassa la divisió que has fet, perquè ${producte(a, valor)} = ${escriu(a * valor)} i ha de donar ${escriu(b)}.`;
}

/** El càlcul d'un pas, sense el resultat ('': no n'hi ha cap que ajudi). */
function calcul(step) {
    const L = step.dispLeftBefore;
    const R = step.dispRightBefore;
    const [a = 0] = coeficients(L);
    const [d = 0] = nombres(R);
    switch (step.type) {
        case 'group_x':
            return a ? suma([a, -coeficients(R)[0]], monomi) : '';
        case 'group_num':
            return d ? suma([d, -nombres(L)[0]], escriu) : '';
        case 'distribute_left':
        case 'distribute_right':
            return step.distOuter === -1 ? '' : producte(step.distOuter, step.distInner);
        case 'clear_den':
            return producte(step.answer / step.denominador, step.denominador);
        case 'simplify_left_x':
            return suma(coeficients(L), monomi);
        case 'simplify_left_n':
            return suma(nombres(L), escriu);
        case 'simplify_right_x':
            return suma(coeficients(R), monomi);
        case 'simplify_right_n':
            return suma(nombres(R), escriu);
        default:
            return '';
    }
}

export function pista(step, valor) {
    if (step.type === 'solve')
        return pistaAillar(coeficients(step.dispLeftBefore)[0], nombres(step.dispRightBefore)[0] || 0, valor);
    const quin = calcul(step);
    return quin ? `Encara no. Repassa aquest càlcul: ${quin}.` : PISTA_GENERICA;
}
