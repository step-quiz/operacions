/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/percentatges/primera-families.js
 * ROL: Els problemes de «la primera activitat» de percentatges (js/percentatges/primera.js), un per a cada pas de l'escala
 *      de la Maryam, amb els textos i els errors típics de l'activitat (math-engine.js). Pur: sense DOM ni atzar.
 *
 *        1  Calcula el 20 % de 80.                     4  Una jaqueta de 60 € té una rebaixa del 20 %. Quant costa ara?
 *        2  De 40 alumnes, 12 porten ulleres.          5  Després de pujar un 20 %, un preu és de 60 €.
 *           Quin percentatge representen?                 Quin era el preu d'abans?
 *        3  Un preu de 45 € puja un 20 %.              6  El preu puja un 20 % i, després, baixa un 10 %.
 *           Quin és el preu nou?                          Quina és la variació total?
 *
 *      Es responen amb un sol nombre, pel camí que l'alumne vulgui (el criteri del David per a les tandes, 18/12/2026): així
 *      es veu què sap fer tot sol. A mitges, el mateix problema surt pas a pas, amb els primers passos fets.
 *      Els nombres són nets, i la resposta, un enter diferent del del pas anterior (no es pot respondre amb el d'abans). No se
 *      sortegen: són una llista, i cada alumne els veu en un ordre diferent (js/primera/torns.js).
 *
 *   PASSOS                             → quants en té, de passos, l'escala de la Maryam
 *   problema(familia, pas, { aMitges }) → la pregunta, en el format de math-engine.js, amb la solució en text (solucio)
 *   nous(pas)                          → quants passos, els primers, surten fets quan l'alumne diu que encara no ho veu clar
 * DEPENDÈNCIES: math-engine.js, algebra/racionals.js, strings.js.
 * ============================================================================
 */
import { texDecimal } from '../algebra/racionals.js';
import { generaPreguntaPE } from './math-engine.js';
import { TEXTOS_PE } from './strings.js';

const [SAMARRETA, PANTALONS, SABATILLES, JAQUETA, AURICULARS, MOTXILLA, BICICLETA, PATINET, JOC, LLIBRE] =
    TEXTOS_PE.productes;
const [ULLERES, BASQUET, HORT] = [0, 1, 2]; // els textos de «quin percentatge és» (TEXTOS_PE.problema.part)

/**
 * calcul: [percentatge, quantitat] · part: [part, total, text] · augment: [percentatge, preu] · rebaixa: [percentatge, preu,
 * producte] · preu (el d'abans): [percentatge, +1 augment o −1 rebaixa, preu d'abans, producte] · encadenats: [primer canvi,
 * segon canvi], amb el signe.
 */
export const FAMILIES = Object.freeze([
    {
        calcul: [20, 80],
        part: [12, 40, ULLERES],
        augment: [20, 45],
        rebaixa: [20, 60, JAQUETA],
        preu: [20, 1, 50],
        encadenats: [20, -10],
    },
    {
        calcul: [10, 70],
        part: [10, 50, BASQUET],
        augment: [10, 90],
        rebaixa: [10, 30, LLIBRE],
        preu: [10, -1, 40, MOTXILLA],
        encadenats: [-10, -10],
    },
    {
        calcul: [25, 40],
        part: [6, 25, ULLERES],
        augment: [25, 80],
        rebaixa: [25, 60, SABATILLES],
        preu: [25, 1, 120],
        encadenats: [25, 20],
    },
    {
        calcul: [50, 36],
        part: [14, 40, HORT],
        augment: [50, 24],
        rebaixa: [50, 48, JOC],
        preu: [50, -1, 64, JAQUETA],
        encadenats: [50, -30],
    },
    {
        calcul: [30, 60],
        part: [9, 20, ULLERES],
        augment: [30, 40],
        rebaixa: [30, 90, AURICULARS],
        preu: [30, -1, 70, JAQUETA],
        encadenats: [30, -10],
    },
    {
        calcul: [40, 45],
        part: [52, 80, HORT],
        augment: [40, 35],
        rebaixa: [40, 55, PANTALONS],
        preu: [40, -1, 60, SABATILLES],
        encadenats: [40, -50],
    },
    {
        calcul: [5, 60],
        part: [11, 20, ULLERES],
        augment: [5, 40],
        rebaixa: [5, 80, AURICULARS],
        preu: [10, 1, 150],
        encadenats: [10, 10],
    },
    {
        calcul: [15, 40],
        part: [28, 50, BASQUET],
        augment: [15, 60],
        rebaixa: [15, 20, SAMARRETA],
        preu: [20, -1, 35, MOTXILLA],
        encadenats: [-20, 10],
    },
    {
        calcul: [60, 25],
        part: [3, 25, ULLERES],
        augment: [60, 30],
        rebaixa: [60, 70, JOC],
        preu: [50, 1, 32],
        encadenats: [-30, 10],
    },
    {
        calcul: [35, 20],
        part: [17, 20, ULLERES],
        augment: [35, 20],
        rebaixa: [35, 200, BICICLETA],
        preu: [25, -1, 80, PATINET],
        encadenats: [20, 20],
    },
]);

/** Els nombres i el tipus de problema (math-engine.js) de cada pas. */
const PROBLEMES = Object.freeze([
    ({ calcul: [p, q] }) => ['calcul', { p, q }],
    ({ part: [a, t, k] }) => ['inversPart', { a, t, k }],
    ({ augment: [p, q] }) => ['variacio', { p, q, signe: 1 }],
    ({ rebaixa: [p, q, prod] }) => ['variacio', { p, q, signe: -1, prod }],
    ({ preu: [p, signe, q, prod] }) => ['inversPreu', { p, q, signe, prod }],
    ({ encadenats: [c1, c2] }) => [
        'encadenats',
        { s1: Math.sign(c1), p1: Math.abs(c1), s2: Math.sign(c2), p2: Math.abs(c2) },
    ],
]);

export const PASSOS = PROBLEMES.length;

/** El decimal, el quocient o el factor; als encadenats, els dos factors. */
const NOUS = Object.freeze([1, 1, 1, 1, 1, 2]);
export const nous = pas => NOUS[pas - 1];

const tx = x => texDecimal(x);

export function problema(familia, pas, { aMitges = false } = {}) {
    const [tipus, nombres] = PROBLEMES[pas - 1](FAMILIES[familia]);
    const q = generaPreguntaPE(tipus, 2, { nombres });
    const d = q.dades;
    const ultim = q.passos[q.passos.length - 1];
    const [camp] = Object.keys(ultim.camps);
    const canvi = d.puja ? TEXTOS_PE.puja : TEXTOS_PE.baixa;
    const [davant, unitat] = {
        calcul: [null, ''],
        inversPart: [null, ' %'],
        variacio: [null, ' €'],
        inversPreu: [null, ' €'],
        encadenats: [`${canvi} un`, ' %'],
    }[tipus];
    const solucio = `${davant ? `${davant} ` : ''}${ultim.solucio[camp]}${unitat}`;
    if (aMitges) return { ...q, solucio };
    // un sol pas: el resultat, sense dir per quin camí
    const linia = {
        inversPart: () => `${d.a} : ${d.t} = ${tx(d.quocient)} = ${tx(d.percent)}\\,\\%`,
        encadenats: () =>
            `${tx(d.i1)} \\cdot ${tx(d.i2)} = ${tx(d.total)} \\;\\Rightarrow\\; \\text{${canvi} un } ${tx(d.variacio)}\\,\\%`,
    }[tipus];
    return {
        ...q,
        solucio,
        passos: [
            {
                ...ultim,
                enunciat: '',
                plantilla: [
                    ...(davant ? [{ tex: `\\text{${davant}}` }] : []),
                    { camp },
                    ...(unitat ? [{ tex: unitat === ' %' ? '\\%' : '\\text{€}' }] : []),
                ],
                linia: linia ? linia() : ultim.linia,
            },
        ],
    };
}
