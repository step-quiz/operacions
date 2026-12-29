/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/triangle-rectangle/primera-families.js
 * ROL: Els triangles de «la primera activitat» del teorema de Pitàgores (js/triangle-rectangle/primera.js), un per a cada pas de
 *      l'escala de la Maryam: 1, trobar la hipotenusa; 2, trobar un catet; 3, el costat que falta és una arrel.
 *      No se sortegen: són una llista, i cada alumne els veu en un ordre diferent (js/primera/torns.js). Pur: sense DOM ni atzar.
 *
 *   PASSOS                 → quants en té, de passos, l'escala de la Maryam
 *   triangle(familia, pas) → { h, v, o, busca }: la hipotenusa, el catet vertical i l'horitzontal (√m: { arrel: m })
 *   problema(familia, pas) → el mateix, com els de problemes.js
 *   pissarra(familia, pas) → el mateix, com els de resolucio.js
 *   fets(problema, L)      → els passos escrits, amb les lletres L ({ a: hipotenusa, b: vertical, c: horitzontal })
 *   nous(pas)              → quants passos, els primers, surten fets quan l'alumne diu que encara no ho veu clar
 * DEPENDÈNCIES: Cap.
 * ============================================================================
 */

/** hipotenusa: [vertical, horitzontal] · catet i arrel: [hipotenusa, catet que se sap, el que es busca]; arrel, també 'h' */
export const FAMILIES = Object.freeze([
    { hipotenusa: [3, 4], catet: [13, 5, 'o'], arrel: ['h', 2, 3] },
    { hipotenusa: [12, 5], catet: [10, 6, 'v'], arrel: ['v', 6, 1] },
    { hipotenusa: [6, 8], catet: [17, 8, 'o'], arrel: ['h', 5, 2] },
    { hipotenusa: [8, 15], catet: [15, 9, 'v'], arrel: ['o', 7, 4] },
    { hipotenusa: [9, 12], catet: [25, 7, 'v'], arrel: ['h', 1, 4] },
    { hipotenusa: [24, 7], catet: [5, 3, 'o'], arrel: ['v', 8, 3] },
    { hipotenusa: [10, 24], catet: [20, 12, 'v'], arrel: ['h', 6, 5] },
    { hipotenusa: [16, 12], catet: [26, 10, 'o'], arrel: ['o', 5, 2] },
    { hipotenusa: [15, 20], catet: [29, 20, 'v'], arrel: ['h', 3, 7] },
    { hipotenusa: [20, 21], catet: [30, 18, 'o'], arrel: ['v', 9, 2] },
]);
export const PASSOS = 3;
export const nous = () => 2;

const costat = q => (Number.isInteger(Math.sqrt(q)) ? { n: Math.sqrt(q) } : { arrel: q });

export function triangle(familia, pas) {
    const f = FAMILIES[familia];
    if (pas === 1 || (pas === 3 && f.arrel[0] === 'h')) {
        const [v, o] = pas === 1 ? f.hipotenusa : f.arrel.slice(1);
        return { busca: 'h', h: costat(v * v + o * o), v: { n: v }, o: { n: o } };
    }
    const [h, sap, busca] = pas === 2 ? f.catet : [f.arrel[1], f.arrel[2], f.arrel[0]];
    const [falta, sabut] = [costat(h * h - sap * sap), { n: sap }];
    return { busca, h: { n: h }, v: busca === 'v' ? falta : sabut, o: busca === 'o' ? falta : sabut };
}

const text = c => (c.arrel ? `√${c.arrel}` : String(c.n));
const CLAU = { h: 'a', v: 'b', o: 'c' };

export function problema(familia, pas) {
    const t = triangle(familia, pas);
    const given = {};
    for (const k of ['h', 'v', 'o']) if (k !== t.busca) given[CLAU[k]] = text(t[k]);
    return { id: -1, find: CLAU[t.busca], given, answer: text(t[t.busca]), distractors: [], hint: '' };
}

export function pissarra(familia, pas) {
    const { busca, ...costats } = triangle(familia, pas);
    return { nivell: pas, busca, costats, noms: { h: 'a', v: 'b', o: 'c' }, hipotenusa: 'a' };
}

export function fets({ find, given }, L) {
    const q = k => `${given[k] ?? L[k]}²`;
    const n = k => Number(given[k]) ** 2;
    const altre = find === 'b' ? 'c' : 'b';
    return [
        `El teorema de Pitàgores: ${L.a}² = ${L.b}² + ${L.c}².`,
        `Amb els nombres: ${q('a')} = ${q('b')} + ${q('c')}.`,
        find === 'a'
            ? `Els càlculs: ${L.a}² = ${n('b')} + ${n('c')} = ${n('b') + n('c')}.`
            : `Els càlculs: ${L[find]}² = ${n('a')} − ${n(altre)} = ${n('a') - n(altre)}.`,
    ].map(t => t.replace(/ (?=[=+−])|(?<=[=+−]) /g, '\u00a0'));
}
