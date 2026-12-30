/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/enters/explicacions.js
 * ROL: El que es diu de cada operació de «Nombres enters» quan ja surt feta: a la pissarra (js/enters/resolucio.js) i, a «la
 *      primera activitat» de la Maryam (js/enters/primera.js), als exercicis a mitges. Pur: sense DOM.
 *
 *   fraseSigne(a, op, b)            → quin signe té el resultat, i per què (cap dels dos nombres no és 0)
 *   corregeixSigne(a, op, b, dit)   → amb la Maryam, el que es diu a qui ha dit un altre signe (`dit`): que no ho és, quin
 *                                     signe té i per què (també si el resultat, o un dels dos nombres, és 0)
 *   comencament(op, ops, fetes)     → com comença la frase d'una operació: per què va ara («Primer, la multiplicació: »), si a
 *                                     l'expressió n'hi ha de dues menes. ops: les que queden, amb la seva; fetes: quantes
 *                                     multiplicacions i divisions s'hi han fet ja
 *   passosEN(tokens)                → els passos de tota l'expressió, com es fan a la pissarra: les multiplicacions i
 *                                     divisions i després les sumes i restes, d'esquerra a dreta: { i, a, op, b, r, frase,
 *                                     tokens }: on és l'operador, l'operació, la frase i com queda l'expressió
 * DEPENDÈNCIES: enters/math-engine.js, enters/pistes.js.
 * ============================================================================
 */
import { calculate } from './math-engine.js';
import { PISTES_EN, escriu } from './pistes.js';

const NOMS = { '·': ['multiplicació', 'multiplicacions'], ':': ['divisió', 'divisions'] };
const esProducte = op => op in NOMS;

export function fraseSigne(a, op, b) {
    if (esProducte(op))
        return a < 0 === b < 0 ? 'Signes iguals: el resultat és positiu.' : 'Signes diferents: el resultat és negatiu.';
    // una suma o una resta és a + s
    const s = op === '+' ? b : -b;
    const signe = a + s < 0 ? 'negatiu' : 'positiu';
    return a < 0 === s < 0
        ? `Mateix signe: el resultat és ${signe}.`
        : `Els signes són diferents, i guanya el ${a + s < 0 ? '−' : '+'}${Math.max(Math.abs(a), Math.abs(s))}: sabem que el resultat és ${signe}.`;
}

export function corregeixSigne(a, op, b, dit) {
    const frases = [`No és ${dit}.`];
    if (b < 0 && op === '-') frases.push(PISTES_EN.RESTA_NEGATIU(a, b));
    if (b < 0 && op === '+') frases.push(`Treu el parèntesi: +(${escriu(b)})\u00a0=\u00a0${escriu(b)}.`);
    const s = op === '-' ? -b : b;
    const r = calculate(a, op, b);
    const signe = r < 0 ? 'negatiu' : 'positiu';
    if (esProducte(op)) frases.push(r === 0 ? 'Un dels dos nombres és 0: el resultat és zero.' : fraseSigne(a, op, b));
    else if (r === 0)
        frases.push(
            `${a === 0 ? 'Els dos nombres són 0' : op === '-' && b > 0 ? 'Restes el mateix nombre' : 'Són dos nombres oposats'}: el resultat és zero.`
        );
    else if (a === 0 || s === 0)
        frases.push(`Un dels dos nombres és 0, i l'altre és ${escriu(a || s)}: el resultat és ${signe}.`);
    else frases.push(fraseSigne(a, op, b));
    return frases.join(' ');
}

export function comencament(op, ops, fetes) {
    const productes = ops.filter(esProducte);
    if (!esProducte(op) || (!fetes && productes.length === ops.length)) return 'Calcula ';
    if (fetes) return 'I també, ';
    const [una, totes] = NOMS[op];
    if (productes.length === 1) return `Primer, la ${una}: `;
    if (productes.every(o => o === op)) return `Primer, les ${totes}: `;
    return `Primer, ${productes.map(o => `la ${NOMS[o][0]}`).join(' i ')}: `;
}

const entreParentesis = n => (n < 0 ? `(${escriu(n)})` : String(n));

export function passosEN(tokens) {
    const passos = [];
    let ts = tokens;
    for (let fetes = 0; ts.length > 1; fetes++) {
        const ops = ts.filter(t => t.type === 'op').map(t => t.val);
        const producte = ts.findIndex(t => t.type === 'op' && esProducte(t.val));
        const i = producte >= 0 ? producte : 1;
        const [a, op, b] = [ts[i - 1].val, ts[i].val, ts[i + 1].val];
        const r = calculate(a, op, b);
        // (espais durs: en un mòbil, que l'operació no quedi partida en dues línies)
        const operacio = `${escriu(a)} ${op === '-' ? '−' : op} ${entreParentesis(b)} = ${escriu(r)}`.replace(
            / /g,
            '\u00a0'
        );
        ts = [...ts.slice(0, i - 1), { type: 'num', val: r, resolved: true }, ...ts.slice(i + 2)];
        passos.push({
            i,
            a,
            op,
            b,
            r,
            frase: `${comencament(op, ops, producte < 0 ? 0 : fetes)}${operacio}.`,
            tokens: ts,
        });
    }
    return passos;
}
