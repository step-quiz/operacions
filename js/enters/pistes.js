/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/enters/pistes.js
 * ROL: Amb la Maryam (?guia=), què llegeix l'alumne quan s'equivoca a «Nombres enters»: la pista mentre li queda un
 *      intent i, quan s'esgoten, la resolució sencera. Sense ?guia=, enters.js no ho ensenya.
 * ARQUITECTURA:
 * - diagnosticaEN(a, op, b, resposta): la resposta equivocada al signe ({ signe }) o al valor ({ valor }) de l'operació
 *   a op b → { etiqueta, pista }. L'etiqueta va a la Maryam («enters:ETIQUETA», content/errors.json de la guia).
 *   Una pista no diu mai el resultat (decisió del David: pista primer, solució al darrer intent;
 *   tests/temes-guia.test.js). Al pas del valor, l'alumne ja sap el signe: la pista el pot dir. Del signe, que té un sol
 *   intent, només se'n fa servir l'etiqueta: el que es diu és corregeixSigne (explicacions.js).
 *   Els textos són del David (revisió del 22/12/2026): no es canvien sense dir-ho.
 * - resolucioEN(tokens): les línies de la resolució, una operació per línia i en el mateix ordre que la pissarra
 *   (js/enters/resolucio.js): les multiplicacions i divisions, d'esquerra a dreta; un negatiu entre parèntesis que
 *   se suma o es resta, sense el parèntesi; i les sumes i restes.
 * DEPENDÈNCIES: enters/math-engine.js (calculate). Pur: sense DOM.
 * ============================================================================
 */
import { calculate } from './math-engine.js';

/** Un enter amb el signe menys de veritat. */
export const escriu = n => (n < 0 ? `−${-n}` : String(n));

export const PISTES_EN = {
    RESTA_NEGATIU: (a, b) =>
        `Recorda: restar un negatiu, en el fons és com sumar-lo: ${escriu(a)} − (${escriu(b)}) = ${escriu(a)} + ${escriu(-b)}.`,
    REGLA_SIGNES: 'Revisa el signe de la teva resposta.',
    PRODUCTE_ZERO: "Fixa't que hi ha un 0 en aquesta operació.",
    SUMA_IGUALS: "Fixa't que els dos nombres tenen el mateix signe.",
    SUMA_DIFERENTS: "Fixa't que els dos nombres tenen signe diferent.",
    VALOR_SIGNE: signe => `Atenció, havies dit que el resultat seria ${signe}.`,
    CALCUL_PRODUCTE: 'Repassa la multiplicació que has fet. El signe que has posat ja és correcte.',
    CALCUL_DIVISIO: 'Repassa la divisió que has fet. El signe que has posat ja és correcte.',
    CALCUL_SUMA: 'No és correcte: repassa els càlculs.',
    // El mateix text que a Potències (potencies/reptes-nous.js, PISTA_GENERICA)
    GENERICA: 'Torna-ho a mirar amb calma i prova-ho una altra vegada.',
};

const signeDe = n => (n === 0 ? 'zero' : n > 0 ? 'positiu' : 'negatiu');

export function diagnosticaEN(a, op, b, { signe = null, valor = null }) {
    const bo = calculate(a, op, b);
    const amb = (etiqueta, text = etiqueta, ...dades) => {
        const p = PISTES_EN[text];
        return { etiqueta, pista: typeof p === 'function' ? p(...dades) : p };
    };
    // a − (−k): a la pantalla hi ha un negatiu que se suma. L'etiqueta, només si s'ha fet com si fos a − k
    const restaNegatiu = op === '-' && b < 0;
    if (restaNegatiu && (signe === null ? valor === a + b : signe === signeDe(a + b)))
        return amb('RESTA_NEGATIU', 'RESTA_NEGATIU', a, b);
    // El valor va després del signe, que ja és el bo: si no hi lliga, primer això
    if (signe === null && signeDe(valor) !== signeDe(bo)) return amb('VALOR_SIGNE', 'VALOR_SIGNE', signeDe(bo));
    if (op === '·' || op === ':') {
        if (bo === 0) return amb('PRODUCTE_ZERO');
        if (signe !== null) return amb('REGLA_SIGNES');
        return amb('CALCUL', op === '·' ? 'CALCUL_PRODUCTE' : 'CALCUL_DIVISIO');
    }
    // Una suma o una resta és a + s
    const s = op === '+' ? b : -b;
    if (a === 0 || s === 0) return amb(signe === null ? 'CALCUL' : 'SIGNE_SUMA', 'GENERICA');
    const iguals = a * s > 0;
    if (signe !== null) {
        if (restaNegatiu) return amb('SIGNE_SUMA', 'RESTA_NEGATIU', a, b);
        return amb('SIGNE_SUMA', iguals ? 'SUMA_IGUALS' : 'SUMA_DIFERENTS');
    }
    const [x, y] = [Math.abs(a), Math.abs(s)];
    if (Math.abs(valor) === (iguals ? Math.abs(x - y) : x + y))
        return amb('VALOR_SUMA', iguals ? 'SUMA_IGUALS' : 'SUMA_DIFERENTS');
    return amb('CALCUL', 'CALCUL_SUMA');
}

const OPERADOR = { '-': '−' };
/** Els tokens en text; un negatiu que no és el primer, entre parèntesis. */
export const escriuTokens = tokens =>
    tokens
        .map((t, i) =>
            t.type === 'op' ? OPERADOR[t.val] || t.val : t.val < 0 && i ? `(${escriu(t.val)})` : escriu(t.val)
        )
        .join(' ');

export function resolucioEN(tokens) {
    let ts = tokens.map(t => ({ type: t.type, val: t.val }));
    const linies = [escriuTokens(ts)];
    while (ts.length > 1) {
        const producte = ts.findIndex(t => t.type === 'op' && (t.val === '·' || t.val === ':'));
        const i = producte >= 0 ? producte : 1;
        const [a, op, b] = [ts[i - 1].val, ts[i].val, ts[i + 1].val];
        const nous =
            producte < 0 && b < 0
                ? [ts[i - 1], { type: 'op', val: op === '+' ? '-' : '+' }, { type: 'num', val: -b }]
                : [{ type: 'num', val: calculate(a, op, b) }];
        ts = [...ts.slice(0, i - 1), ...nous, ...ts.slice(i + 2)];
        linies.push(`= ${escriuTokens(ts)}`);
    }
    return linies;
}
