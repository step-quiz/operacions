/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/percentatges/errors.js
 * ROL: Taxonomia d'errors de «Percentatges» i diagnòstic de cada resposta
 *      incorrecta (el mateix contracte que js/fraccions/errors-fraccions.js).
 *      Cada pas porta, a dades.distractors, els valors que donen els errors típics
 *      (math-engine.js); aquí es diu què vol dir cadascun.
 * L'exemple d'un missatge no pot ser l'exercici que l'alumne té al davant, perquè en diria la
 *      resposta (David, 22/12/2026): els missatges amb exemple en tenen uns quants, a EXEMPLES_PE, i
 *      diagnosticaPE tria el primer que no hi coincideix. ERRORS_PE porta sempre el primer.
 * Mòdul pur: es prova a tests/percentatges.test.js.
 * DEPENDÈNCIES: passos/correccio.js (errorPerDistractors).
 * ============================================================================
 */

import { errorPerDistractors } from '../passos/correccio.js';

const dec = x => String(Math.round(x * 1e4) / 1e4).replace('.', ',');
const PERCENTS = [30, 60, 15, 80, 45, 70, 35, 90, 65, 12];
const parells = (l, q) => l.map(p => q.map(x => [p, x])).flat();

// Per a cada error: els exemples possibles, el text amb un exemple i els nombres que delaten la resposta
const EXEMPLES_PE = {
    SENSE_100: {
        exemples: PERCENTS.map(p => [p]),
        text: p => `Tant per cent vol dir «de cada 100»: cal dividir per 100 (${p} % = ${p}/100 = ${dec(p / 100)}).`,
        nombres: p => [p, p / 100],
    },
    DECIMAL_5: {
        exemples: [5, 3, 7, 4, 8, 6, 9, 2].map(p => [p]),
        text: p => `Un ${p} % són ${p} centèsimes: ${dec(p / 100)}, no ${dec(p / 10)} (que seria un ${p * 10} %).`,
        nombres: p => [p, p / 100, p / 10, p * 10, 1 + p / 100, 1 - p / 100],
    },
    PERCENT_DEN: {
        exemples: [
            [25, '1/4'],
            [20, '1/5'],
            [50, '1/2'],
            [75, '3/4'],
        ],
        text: (p, f) => `El ${p} % no és 1/${p}: és ${p}/100, que simplificat és ${f}.`,
        nombres: p => [p, p / 100],
    },
    RESTA_PERCENT: {
        exemples: parells([30, 20, 60, 15], [40, 60, 80, 120]),
        text: (p, q) => `El tant per cent no es resta de la quantitat: el ${p} % de ${q} és ${dec(p / 100)} · ${q}.`,
        nombres: (p, q) => [p, p / 100, q, (p * q) / 100],
    },
    COMPLEMENT: {
        exemples: parells([30, 20, 60, 15], [40, 60, 80, 120]),
        text: (p, q) =>
            `Això és el que queda, no el tant per cent: el ${p} % de ${q} és ${dec((p * q) / 100)} (i en queden ${dec(q - (p * q) / 100)}).`,
        nombres: (p, q) => [p, p / 100, q, (p * q) / 100, q - (p * q) / 100],
    },
    INDEX_SENSE_1: {
        exemples: parells([30, 15, 40, 35, 5, 45], [21, 12, 18, 23]),
        text: (b, a) =>
            `L'índex inclou la quantitat de partida: rebaixar un ${b} % és pagar el ${100 - b} % (× ${dec(1 - b / 100)}) i augmentar un ${a} % és pagar el ${100 + a} % (× ${dec(1 + a / 100)}).`,
        nombres: (b, a) => [b, a, 1 - b / 100, 1 + a / 100, 1 + b / 100, 1 - a / 100],
    },
    DESFER_PERCENT: {
        exemples: [20, 30, 15, 40, 35, 45, 60].map(p => [p]),
        text: p =>
            `Desfer una rebaixa del ${p} % no és augmentar un ${p} %: aquell ${p} % era de la quantitat d'abans. Divideix per l'índex.`,
        nombres: p => [p],
    },
    PER_100: {
        exemples: [36, 47, 83, 29, 58, 71].map(p => [p]),
        text: p => `Per passar a percentatge, es multiplica per 100: ${dec(p / 100)} = ${p} %.`,
        nombres: p => [p, p / 100, 1 + p / 100, 1 - p / 100],
    },
    SUMA_PERCENTATGES: {
        exemples: [
            [20, 10],
            [50, 20],
            [40, 25],
            [35, 15],
            [60, 45],
            [45, 5],
        ],
        text: (a, b) =>
            `Els percentatges encadenats no se sumen: +${a} % i −${b} % no fan +${a - b} %, perquè el segon es calcula sobre la quantitat ja canviada. Es multipliquen els índexs.`,
        nombres: (a, b) => [a, b, a - b],
    },
    INDEX_COM_PERCENT: {
        exemples: [8, 6, 13, 7, 17, 19].map(p => [p]),
        text: p =>
            `L'índex no és la variació: × ${dec(1 + p / 100)} vol dir que puja un ${p} %, i × ${dec(1 - p / 100)}, que baixa un ${p} %.`,
        nombres: p => [p, p / 100, 1 + p / 100, 1 - p / 100],
    },
};
const missatge = id => EXEMPLES_PE[id].text(...EXEMPLES_PE[id].exemples[0]);

export const ERRORS_PE = {
    SENSE_100: {
        etiqueta: 'sense dividir per 100',
        missatge: missatge('SENSE_100'),
    },
    DECIMAL_5: {
        etiqueta: '5 % = 0,5',
        missatge: missatge('DECIMAL_5'),
    },
    PERCENT_DEN: {
        etiqueta: '25 % = 1/25',
        missatge: missatge('PERCENT_DEN'),
    },
    COMA: {
        etiqueta: 'coma desplaçada',
        missatge: 'Repassa on va la coma: el resultat és 10 vegades massa gran o massa petit.',
    },
    RESTA_PERCENT: {
        etiqueta: 'resta el tant per cent',
        missatge: missatge('RESTA_PERCENT'),
    },
    COMPLEMENT: {
        etiqueta: 'el que queda',
        missatge: missatge('COMPLEMENT'),
    },
    INDEX_SENSE_1: {
        etiqueta: "índex sense l'1",
        missatge: missatge('INDEX_SENSE_1'),
    },
    INDEX_SIGNE: {
        etiqueta: 'augment o rebaixa',
        missatge: "Mira si és un augment (l'índex és més gran que 1) o una rebaixa (més petit que 1).",
    },
    NOMES_VARIACIO: {
        etiqueta: 'només el que varia',
        missatge: "Això és només el que puja o baixa. El resultat és la quantitat de partida per l'índex.",
    },
    SUMA_PERCENT: {
        etiqueta: 'tant per cent sumat o restat',
        missatge: "El tant per cent no se suma ni es resta directament: es multiplica la quantitat per l'índex.",
    },
    MULTIPLICA: {
        etiqueta: 'multiplica en lloc de dividir',
        missatge: "Ja tens la quantitat final: per tornar a la d'abans, cal dividir per l'índex, no multiplicar.",
    },
    DESFER_PERCENT: {
        etiqueta: 'desfer amb el percentatge contrari',
        missatge: missatge('DESFER_PERCENT'),
    },
    DIVIDEIX_INVERS: {
        etiqueta: 'divisió girada',
        missatge: 'Has dividit al revés: és la part entre el total.',
    },
    PER_100: {
        etiqueta: 'sense multiplicar per 100',
        missatge: missatge('PER_100'),
    },
    SUMA_INDEXS: {
        etiqueta: 'índexs sumats',
        missatge: 'Els índexs de dos canvis seguits es multipliquen, no se sumen.',
    },
    SUMA_PERCENTATGES: {
        etiqueta: 'percentatges sumats',
        missatge: missatge('SUMA_PERCENTATGES'),
    },
    INDEX_COM_PERCENT: {
        etiqueta: "l'índex com a percentatge",
        missatge: missatge('INDEX_COM_PERCENT'),
    },
};

// El missatge amb un exemple que no té cap nombre de l'exercici (dades.evita: math-engine.js)
function ambExemple(errorType, pas) {
    const e = EXEMPLES_PE[errorType];
    if (!e) return {};
    const evita = (pas.dades && pas.dades.evita) || [];
    const coincideix = x => evita.some(v => Math.abs(v - x) < 1e-9);
    const bo = e.exemples.find(x => !e.nombres(...x).some(coincideix)) || e.exemples[0];
    return { missatge: e.text(...bo) };
}

/**
 * Diagnostica la resposta incorrecta d'un pas.
 * @returns {{errorType:string, missatge:string, etiqueta:string}|null}
 */
export function diagnosticaPE(pas, valors) {
    try {
        const errorType = errorPerDistractors(pas, valors || {});
        return errorType ? { errorType, ...ERRORS_PE[errorType], ...ambExemple(errorType, pas) } : null;
    } catch (e) {
        return null;
    }
}
