/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/text-formula.js
 * ROL: Una fórmula en TeX, o un text amb trossos de TeX («e^{kx}», «x^n», «1/\sin(x)»), sense que es vegi mai el codi:
 *      textDeFormula('\\dfrac{-x^{2}}{x^{2} - 4}') → '(−x²)/(x² − 4)'     text pla (l'historial, els lectors de pantalla)
 *      htmlDeText('La integral de e^{kx} és…')     → 'La integral de e<sup>kx</sup> és…'      les pistes i els missatges
 *      htmlDeResposta(text)                        → l'informe final: la fórmula dibuixada amb KaTeX, si la pàgina en té
 * Mòdul pur: es prova a tests/opcions-i-enunciats.test.js.
 * ============================================================================
 */

const SUPER = Object.fromEntries([...'0123456789+-−()n'].map((c, i) => [c, [...'⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁻⁽⁾ⁿ'][i]]));
const SUB = Object.fromEntries([...'0123456789'].map((c, i) => [c, [...'₀₁₂₃₄₅₆₇₈₉'][i]]));
const SIMBOLS = {
    cdot: '·',
    times: '×',
    div: ':',
    pm: '±',
    int: '∫',
    infty: '∞',
    pi: 'π',
    lambda: 'λ',
    mu: 'μ',
    sigma: 'σ',
    cup: '∪',
    cap: '∩',
    in: '∈',
    ne: '≠',
    neq: '≠',
    le: '≤',
    leq: '≤',
    ge: '≥',
    geq: '≥',
    lt: '<',
    gt: '>',
    approx: '≈',
    to: '→',
    Rightarrow: '⇒',
    // cap dibuix: només donen mida o espai
    displaystyle: '',
    left: '',
    right: '',
    limits: '',
    quad: ' ',
    qquad: ' ',
    mathbb: '',
    mathrm: '',
    text: '',
};
const TE_TEX = /\\[a-zA-Z,;:! ]|[\^_]\{|[\^_][\w−-]/;

/** El grup que comença a la posició i («{…}», una ordre o un sol signe): [contingut, posició següent]. */
function grup(t, i) {
    if (t[i] !== '{') {
        const m = /^(\\[a-zA-Z]+|[-−]?\w)/.exec(t.slice(i));
        return m ? [m[0], i + m[0].length] : [t[i] || '', i + 1];
    }
    for (let j = i, n = 0; j < t.length; j++) {
        if (t[j] === '{') n++;
        else if (t[j] === '}' && --n === 0) return [t.slice(i + 1, j), j + 1];
    }
    return [t.slice(i + 1), t.length];
}

// Entre parèntesis, si no és un sol terme: (x² + 1)/2, però x/2
const entreParentesis = s => (/^[\p{L}\p{N},.²³⁰¹⁴⁵⁶⁷⁸⁹ⁿ]+$/u.test(s) ? s : `(${s})`);

function tradueix(t, { dalt, baix, lletra }) {
    let s = '';
    for (let i = 0; i < t.length;) {
        const c = t[i];
        const segueix = k => {
            const [contingut, fi] = grup(t, k);
            return [tradueix(contingut, { dalt, baix, lletra }), fi];
        };
        if (c === '\\') {
            const m = /^\\([a-zA-Z]+|.)/.exec(t.slice(i));
            if (!m) break;
            const ordre = m[1];
            i += m[0].length;
            if (/^[dt]?frac$/.test(ordre)) {
                const [a, fiA] = segueix(i);
                const [b, fiB] = segueix(fiA);
                const f = `${entreParentesis(a)}/${entreParentesis(b)}`;
                s += /^\s*[\w\\({]/.test(t.slice(fiB)) ? `(${f})` : f; // (1/2)x⁴, no 1/2x⁴
                i = fiB;
            } else if (ordre === 'sqrt') {
                const [a, fi] = segueix(i);
                s += `√${entreParentesis(a)}`;
                i = fi;
            } else if (ordre in SIMBOLS) {
                s += lletra(SIMBOLS[ordre]);
            } else if (/^[a-zA-Z]+$/.test(ordre)) {
                s += ordre; // \sin, \cos, \ln…
            } else {
                s += /[,;: ]/.test(ordre) ? ' ' : ordre === '!' ? '' : lletra(ordre); // «\,» és un espai; «\{», la clau
            }
        } else if ((c === '^' || c === '_') && i + 1 < t.length && /[\w{\\−-]/.test(t[i + 1])) {
            const [a, fi] = segueix(i + 1);
            s += (c === '^' ? dalt : baix)(a);
            i = fi;
        } else if (c === '{' || c === '}') {
            i++;
        } else {
            s += lletra(c);
            i++;
        }
    }
    return s;
}

const enXifres = (taula, signe) => a => {
    const net = a.replace(/\s+/g, '');
    return [...net].every(x => x in taula) ? [...net].map(x => taula[x]).join('') : signe + entreParentesis(a);
};

/** El TeX en text pla, amb els exponents petits quan n'hi ha (x², xⁿ⁺¹) i, si no, e^(sin(x)). */
export function textDeFormula(tex) {
    return tradueix(String(tex), { dalt: enXifres(SUPER, '^'), baix: enXifres(SUB, '_'), lletra: x => x })
        .replace(/\s+/g, ' ')
        .replace(/-/g, '−')
        .trim();
}

const ENTITATS = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapa = x => x.replace(/[&<>"']/g, c => ENTITATS[c]);

/** Un text que pot dur trossos de TeX, en HTML: els exponents, amb <sup>. El que no és TeX queda igual (escapat). */
export function htmlDeText(text) {
    const t = String(text);
    if (!TE_TEX.test(t)) return escapa(t);
    return tradueix(t, { dalt: a => `<sup>${a}</sup>`, baix: a => `<sub>${a}</sub>`, lletra: escapa });
}

/**
 * Una pregunta o una resposta de l'informe final. Si és una fórmula i la pàgina té KaTeX, dibuixada; si és un text amb
 * TeX (paraules de quatre lletres o més), o no n'hi ha, el text sense codi.
 */
export function htmlDeResposta(text, katex = typeof window === 'undefined' ? null : window.katex) {
    const t = text == null ? '' : String(text);
    if (!TE_TEX.test(t)) return escapa(t);
    const paraules = t.replace(/\\[a-zA-Z]+/g, ' ');
    if (katex && !/\p{L}{4,}/u.test(paraules)) {
        try {
            return katex.renderToString(t, { throwOnError: true });
        } catch (e) {
            /* no és TeX del tot: en text */
        }
    }
    return htmlDeText(t);
}
