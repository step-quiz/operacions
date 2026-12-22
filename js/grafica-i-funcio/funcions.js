/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/grafica-i-funcio/funcions.js
 * ROL: Dades de «Gràfica i funció»: els tipus de funció i les funcions, cadascuna amb les
 *      tres expressions falses que l'acompanyen al pas 2.
 * ARQUITECTURA:
 * - Mòdul pur: sense DOM. tests/grafica-i-funcio.test.js comprova que cada expressió (str) és
 *   la de la seva funció (f) i que cap de les falses dibuixa la mateixa gràfica.
 * DEPENDÈNCIES: Cap.
 * ============================================================================
 */

export const TYPE_INFO = {
    directa: {
        label: 'Funció de proporció directa',
        levels: [1, 2, 3],
        confusedWith: ['afi', 'quadratica', 'inversa'],
    },
    afi: { label: 'Funció afí', levels: [1, 2, 3], confusedWith: ['directa', 'quadratica', 'cubica'] },
    quadratica: { label: 'Funció quadràtica', levels: [1, 2, 3], confusedWith: ['cubica', 'afi', 'directa'] },
    inversa: { label: 'Funció de proporció inversa', levels: [1, 2, 3], confusedWith: ['exp', 'log', 'quadratica'] },
    exp: { label: 'Funció exponencial', levels: [2, 3], confusedWith: ['log', 'inversa', 'quadratica'] },
    log: { label: 'Funció logarítmica', levels: [2, 3], confusedWith: ['exp', 'inversa', 'afi'] },
    cubica: { label: 'Funció polinòmica de grau ≥ 3', levels: [3], confusedWith: ['quadratica', 'afi', 'exp'] },
};

export const SEED_FUNCTIONS = [
    {
        type: 'directa',
        f: x => 2 * x,
        str: 'y = 2x',
        dist: [
            { str: 'y = -2x', f: x => -2 * x },
            { str: 'y = \\frac{1}{2}x', f: x => 0.5 * x },
            { str: 'y = 3x', f: x => 3 * x },
        ],
    },
    {
        type: 'directa',
        f: x => -x,
        str: 'y = -x',
        dist: [
            { str: 'y = x', f: x => x },
            { str: 'y = -2x', f: x => -2 * x },
            { str: 'y = -\\frac{1}{2}x', f: x => -0.5 * x },
        ],
    },
    {
        type: 'directa',
        f: x => 0.5 * x,
        str: 'y = \\frac{1}{2}x',
        dist: [
            { str: 'y = x', f: x => x },
            { str: 'y = 2x', f: x => 2 * x },
            { str: 'y = -\\frac{1}{2}x', f: x => -0.5 * x },
        ],
    },
    {
        type: 'directa',
        f: x => -3 * x,
        str: 'y = -3x',
        dist: [
            { str: 'y = 3x', f: x => 3 * x },
            { str: 'y = -x', f: x => -x },
            { str: 'y = -2x', f: x => -2 * x },
        ],
    },
    {
        type: 'directa',
        f: x => 3 * x,
        str: 'y = 3x',
        dist: [
            { str: 'y = -3x', f: x => -3 * x },
            { str: 'y = 2x', f: x => 2 * x },
            { str: 'y = x', f: x => x },
        ],
    },

    {
        type: 'afi',
        f: x => 2 * x + 1,
        str: 'y = 2x + 1',
        dist: [
            { str: 'y = 2x - 1', f: x => 2 * x - 1 },
            { str: 'y = -2x + 1', f: x => -2 * x + 1 },
            { str: 'y = x + 1', f: x => x + 1 },
        ],
    },
    {
        type: 'afi',
        f: x => -x + 3,
        str: 'y = -x + 3',
        dist: [
            { str: 'y = x + 3', f: x => x + 3 },
            { str: 'y = -x - 3', f: x => -x - 3 },
            { str: 'y = -2x + 3', f: x => -2 * x + 3 },
        ],
    },
    {
        type: 'afi',
        f: x => x - 2,
        str: 'y = x - 2',
        dist: [
            { str: 'y = x + 2', f: x => x + 2 },
            { str: 'y = -x - 2', f: x => -x - 2 },
            { str: 'y = 2x - 2', f: x => 2 * x - 2 },
        ],
    },
    {
        type: 'afi',
        f: x => -2 * x - 1,
        str: 'y = -2x - 1',
        dist: [
            { str: 'y = 2x - 1', f: x => 2 * x - 1 },
            { str: 'y = -2x + 1', f: x => -2 * x + 1 },
            { str: 'y = -x - 1', f: x => -x - 1 },
        ],
    },
    {
        type: 'afi',
        f: x => 0.5 * x + 2,
        str: 'y = \\frac{1}{2}x + 2',
        dist: [
            { str: 'y = \\frac{1}{2}x - 2', f: x => 0.5 * x - 2 },
            { str: 'y = 2x + 2', f: x => 2 * x + 2 },
            { str: 'y = -\\frac{1}{2}x + 2', f: x => -0.5 * x + 2 },
        ],
    },
    {
        type: 'afi',
        f: x => -x - 2,
        str: 'y = -x - 2',
        dist: [
            { str: 'y = x - 2', f: x => x - 2 },
            { str: 'y = -x + 2', f: x => -x + 2 },
            { str: 'y = -2x - 2', f: x => -2 * x - 2 },
        ],
    },

    {
        type: 'quadratica',
        f: x => x * x - 4,
        str: 'y = x^2 - 4',
        dist: [
            { str: 'y = x^2 + 4', f: x => x * x + 4 },
            { str: 'y = -x^2 - 4', f: x => -x * x - 4 },
            { str: 'y = x^2 - 2', f: x => x * x - 2 },
        ],
    },
    {
        type: 'quadratica',
        f: x => -x * x + 2,
        str: 'y = -x^2 + 2',
        dist: [
            { str: 'y = x^2 + 2', f: x => x * x + 2 },
            { str: 'y = -x^2 - 2', f: x => -x * x - 2 },
            { str: 'y = -x^2 + 4', f: x => -x * x + 4 },
        ],
    },
    {
        type: 'quadratica',
        f: x => x * x + 2 * x,
        str: 'y = x^2 + 2x',
        dist: [
            { str: 'y = x^2 - 2x', f: x => x * x - 2 * x },
            { str: 'y = -x^2 + 2x', f: x => -x * x + 2 * x },
            { str: 'y = x^2 + 2x + 2', f: x => x * x + 2 * x + 2 },
        ],
    },
    {
        type: 'quadratica',
        f: x => -x * x - 2 * x,
        str: 'y = -x^2 - 2x',
        dist: [
            { str: 'y = x^2 - 2x', f: x => x * x - 2 * x },
            { str: 'y = -x^2 + 2x', f: x => -x * x + 2 * x },
            { str: 'y = -x^2 - 2x + 2', f: x => -x * x - 2 * x + 2 },
        ],
    },
    {
        type: 'quadratica',
        f: x => 2 * x * x - 3,
        str: 'y = 2x^2 - 3',
        dist: [
            { str: 'y = 2x^2 + 3', f: x => 2 * x * x + 3 },
            { str: 'y = -2x^2 - 3', f: x => -2 * x * x - 3 },
            { str: 'y = x^2 - 3', f: x => x * x - 3 },
        ],
    },
    {
        type: 'quadratica',
        f: x => -0.5 * x * x + 1,
        str: 'y = -\\frac{1}{2}x^2 + 1',
        dist: [
            { str: 'y = \\frac{1}{2}x^2 + 1', f: x => 0.5 * x * x + 1 },
            { str: 'y = -x^2 + 1', f: x => -x * x + 1 },
            { str: 'y = -\\frac{1}{2}x^2 - 1', f: x => -0.5 * x * x - 1 },
        ],
    },
    {
        type: 'quadratica',
        f: x => x * x - 2 * x - 1,
        str: 'y = x^2 - 2x - 1',
        dist: [
            { str: 'y = x^2 + 2x - 1', f: x => x * x + 2 * x - 1 },
            { str: 'y = x^2 - 2x + 1', f: x => x * x - 2 * x + 1 },
            { str: 'y = -x^2 - 2x - 1', f: x => -x * x - 2 * x - 1 },
        ],
    },

    {
        type: 'inversa',
        f: x => 2 / x,
        str: 'y = \\frac{2}{x}',
        dist: [
            { str: 'y = -\\frac{2}{x}', f: x => -2 / x },
            { str: 'y = \\frac{4}{x}', f: x => 4 / x },
            { str: 'y = \\frac{1}{x}', f: x => 1 / x },
        ],
    },
    {
        type: 'inversa',
        f: x => -2 / x,
        str: 'y = -\\frac{2}{x}',
        dist: [
            { str: 'y = \\frac{2}{x}', f: x => 2 / x },
            { str: 'y = -\\frac{4}{x}', f: x => -4 / x },
            { str: 'y = -\\frac{1}{x}', f: x => -1 / x },
        ],
    },
    {
        type: 'inversa',
        f: x => 4 / x,
        str: 'y = \\frac{4}{x}',
        dist: [
            { str: 'y = -\\frac{4}{x}', f: x => -4 / x },
            { str: 'y = \\frac{2}{x}', f: x => 2 / x },
            { str: 'y = \\frac{1}{x}', f: x => 1 / x },
        ],
    },
    {
        type: 'inversa',
        f: x => -4 / x,
        str: 'y = -\\frac{4}{x}',
        dist: [
            { str: 'y = \\frac{4}{x}', f: x => 4 / x },
            { str: 'y = -\\frac{2}{x}', f: x => -2 / x },
            { str: 'y = -\\frac{1}{x}', f: x => -1 / x },
        ],
    },
    {
        type: 'inversa',
        f: x => 1 / x,
        str: 'y = \\frac{1}{x}',
        dist: [
            { str: 'y = -\\frac{1}{x}', f: x => -1 / x },
            { str: 'y = \\frac{2}{x}', f: x => 2 / x },
            { str: 'y = \\frac{4}{x}', f: x => 4 / x },
        ],
    },

    {
        type: 'exp',
        f: x => Math.pow(2, x),
        str: 'y = 2^x',
        dist: [
            { str: 'y = 3^x', f: x => Math.pow(3, x) },
            { str: 'y = \\left(\\frac{1}{2}\\right)^x', f: x => Math.pow(0.5, x) },
            { str: 'y = 2 \\cdot 2^x', f: x => 2 * Math.pow(2, x) },
        ],
    },
    {
        type: 'exp',
        f: x => Math.pow(0.5, x),
        str: 'y = \\left(\\frac{1}{2}\\right)^x',
        dist: [
            { str: 'y = 2^x', f: x => Math.pow(2, x) },
            { str: 'y = \\left(\\frac{1}{3}\\right)^x', f: x => Math.pow(1 / 3, x) },
            { str: 'y = 2 \\cdot \\left(\\frac{1}{2}\\right)^x', f: x => 2 * Math.pow(0.5, x) },
        ],
    },
    {
        type: 'exp',
        f: x => Math.pow(3, x),
        str: 'y = 3^x',
        dist: [
            { str: 'y = 2^x', f: x => Math.pow(2, x) },
            { str: 'y = \\left(\\frac{1}{3}\\right)^x', f: x => Math.pow(1 / 3, x) },
            { str: 'y = 3 \\cdot 2^x', f: x => 3 * Math.pow(2, x) },
        ],
    },
    {
        type: 'exp',
        f: x => Math.pow(1 / 3, x),
        str: 'y = \\left(\\frac{1}{3}\\right)^x',
        dist: [
            { str: 'y = \\left(\\frac{1}{2}\\right)^x', f: x => Math.pow(0.5, x) },
            { str: 'y = 3^x', f: x => Math.pow(3, x) },
            { str: 'y = 2 \\cdot \\left(\\frac{1}{3}\\right)^x', f: x => 2 * Math.pow(1 / 3, x) },
        ],
    },
    {
        type: 'exp',
        f: x => 2 * Math.pow(2, x),
        str: 'y = 2 \\cdot 2^x',
        dist: [
            { str: 'y = 2^x', f: x => Math.pow(2, x) },
            { str: 'y = 3 \\cdot 2^x', f: x => 3 * Math.pow(2, x) },
            { str: 'y = 2 \\cdot 3^x', f: x => 2 * Math.pow(3, x) },
        ],
    },

    {
        type: 'log',
        f: x => (x > 0 ? Math.log2(x) : NaN),
        str: 'y = \\log_2(x)',
        dist: [
            { str: 'y = -\\log_2(x)', f: x => (x > 0 ? -Math.log2(x) : NaN) },
            { str: 'y = \\log_3(x)', f: x => (x > 0 ? Math.log(x) / Math.log(3) : NaN) },
            { str: 'y = 2\\log_2(x)', f: x => (x > 0 ? 2 * Math.log2(x) : NaN) },
        ],
    },
    {
        type: 'log',
        f: x => (x > 0 ? -Math.log2(x) : NaN),
        str: 'y = -\\log_2(x)',
        dist: [
            { str: 'y = \\log_2(x)', f: x => (x > 0 ? Math.log2(x) : NaN) },
            { str: 'y = -\\log_3(x)', f: x => (x > 0 ? -Math.log(x) / Math.log(3) : NaN) },
            { str: 'y = -2\\log_2(x)', f: x => (x > 0 ? -2 * Math.log2(x) : NaN) },
        ],
    },
    {
        type: 'log',
        f: x => (x > 0 ? Math.log(x) / Math.log(3) : NaN),
        str: 'y = \\log_3(x)',
        dist: [
            { str: 'y = \\log_2(x)', f: x => (x > 0 ? Math.log2(x) : NaN) },
            { str: 'y = -\\log_3(x)', f: x => (x > 0 ? -Math.log(x) / Math.log(3) : NaN) },
            { str: 'y = \\log_3(x) + 1', f: x => (x > 0 ? Math.log(x) / Math.log(3) + 1 : NaN) },
        ],
    },
    {
        type: 'log',
        f: x => (x > 0 ? -Math.log(x) / Math.log(3) : NaN),
        str: 'y = -\\log_3(x)',
        dist: [
            { str: 'y = \\log_3(x)', f: x => (x > 0 ? Math.log(x) / Math.log(3) : NaN) },
            { str: 'y = -\\log_2(x)', f: x => (x > 0 ? -Math.log2(x) : NaN) },
            { str: 'y = -2\\log_3(x)', f: x => (x > 0 ? (-2 * Math.log(x)) / Math.log(3) : NaN) },
        ],
    },

    {
        type: 'cubica',
        f: x => x * x * x,
        str: 'y = x^3',
        dist: [
            { str: 'y = -x^3', f: x => -x * x * x },
            { str: 'y = x^3 + 2', f: x => x * x * x + 2 },
            { str: 'y = x^3 - 2x', f: x => x * x * x - 2 * x },
        ],
    },
    {
        type: 'cubica',
        f: x => -x * x * x,
        str: 'y = -x^3',
        dist: [
            { str: 'y = x^3', f: x => x * x * x },
            { str: 'y = -x^3 + 2', f: x => -x * x * x + 2 },
            { str: 'y = -x^3 - x', f: x => -x * x * x - x },
        ],
    },
    {
        type: 'cubica',
        f: x => x * x * x - 3 * x,
        str: 'y = x^3 - 3x',
        dist: [
            { str: 'y = x^3 + 3x', f: x => x * x * x + 3 * x },
            { str: 'y = -x^3 - 3x', f: x => -x * x * x - 3 * x },
            { str: 'y = x^3 - x', f: x => x * x * x - x },
        ],
    },
    {
        type: 'cubica',
        f: x => -x * x * x + 3 * x,
        str: 'y = -x^3 + 3x',
        dist: [
            { str: 'y = x^3 + 3x', f: x => x * x * x + 3 * x },
            { str: 'y = -x^3 - 3x', f: x => -x * x * x - 3 * x },
            { str: 'y = -x^3 + x', f: x => -x * x * x + x },
        ],
    },
    {
        type: 'cubica',
        f: x => x * x * x + x * x - 2 * x,
        str: 'y = x^3 + x^2 - 2x',
        dist: [
            { str: 'y = x^3 - x^2 + 2x', f: x => x * x * x - x * x + 2 * x },
            { str: 'y = x^3 + x^2 + 2x', f: x => x * x * x + x * x + 2 * x },
            { str: 'y = -x^3 + x^2 - 2x', f: x => -x * x * x + x * x - 2 * x },
        ],
    },
];
