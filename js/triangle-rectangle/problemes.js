/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/triangle-rectangle/problemes.js
 * ROL: Els problemes de «Triangle Rectangle — Teorema de Pitàgores» (triangle-rectangle.html), purs (sense DOM): els
 *      20 de sempre, els valors (√2, 2√3…), els distractors de les quatre opcions i, per a ?nivell= (la Maryam, tema
 *      «Teorema de Pitàgores»), els problemes de cada nivell, amb nombres nous cada vegada:
 *        1 la hipotenusa (enters: ternes pitagòriques)      2 un catet (enters)      3 amb arrels (√13, 2√5…)
 *      Els nivells són els de «Mira com es resol» (resolucio.html?activitat=triangle-rectangle&nivell=).
 *      L'atzar, Math.random (les sessions fixes i el mode guia el sembren: js/fixed-sessions.js).
 * CONVENCIÓ: a = hipotenusa · b = catet vertical · c = catet horitzontal (b² + c² = a²).
 * ============================================================================
 */

/* ── PROBLEMES ──────────────────────────────────────────────────────────── */
/*
 * Cada problema té:
 *   find   : 'a' | 'b' | 'c'  — valor a trobar
 *   given  : { a?, b?, c? }   — valors coneguts (strings)
 *   answer : string            — resposta correcta
 *   distractors : [string x3]  — opcions incorrectes
 *   hint   : string            — pas a pas per a l'ajuda
 */
export const PROBLEMS = [
    /* ── Troba la hipotenusa (a = √(b²+c²)) ────────────────────────────── */
    {
        id: 0,
        find: 'a',
        given: { b: '3', c: '4' },
        answer: '5',
        distractors: ['7', '√7', '2√2'],
        hint: 'a = √(3² + 4²) = √(9 + 16) = √25 = 5',
    },
    {
        id: 1,
        find: 'a',
        given: { b: '5', c: '12' },
        answer: '13',
        distractors: ['17', '11', '√119'],
        hint: 'a = √(5² + 12²) = √(25 + 144) = √169 = 13',
    },
    {
        id: 2,
        find: 'a',
        given: { b: '6', c: '8' },
        answer: '10',
        distractors: ['14', '√28', '7'],
        hint: 'a = √(6² + 8²) = √(36 + 64) = √100 = 10',
    },
    {
        id: 3,
        find: 'a',
        given: { b: '1', c: '1' },
        answer: '√2',
        distractors: ['2', '√3', '1'],
        hint: 'a = √(1² + 1²) = √(1 + 1) = √2',
    },
    {
        id: 4,
        find: 'a',
        given: { b: '1', c: '2' },
        answer: '√5',
        distractors: ['3', '√3', '√7'],
        hint: 'a = √(1² + 2²) = √(1 + 4) = √5',
    },
    {
        id: 5,
        find: 'a',
        given: { b: '2', c: '2' },
        answer: '2√2',
        distractors: ['4', '√6', '2√3'],
        hint: 'a = √(2² + 2²) = √(4 + 4) = √8 = 2√2',
    },
    {
        id: 6,
        find: 'a',
        given: { b: '8', c: '15' },
        answer: '17',
        distractors: ['23', '16', '√161'],
        hint: 'a = √(8² + 15²) = √(64 + 225) = √289 = 17',
    },
    {
        id: 7,
        find: 'a',
        given: { b: '3', c: '3' },
        answer: '3√2',
        distractors: ['6', '√15', '9'],
        hint: 'a = √(3² + 3²) = √(9 + 9) = √18 = 3√2',
    },
    {
        id: 8,
        find: 'a',
        given: { b: '7', c: '24' },
        answer: '25',
        distractors: ['31', '√527', '24'],
        hint: 'a = √(7² + 24²) = √(49 + 576) = √625 = 25',
    },

    /* ── Troba el catet b (b = √(a²−c²)) ───────────────────────────────── */
    {
        id: 9,
        find: 'b',
        given: { a: '5', c: '4' },
        answer: '3',
        distractors: ['1', '√41', '6'],
        hint: 'b = √(a² − c²) = √(25 − 16) = √9 = 3',
    },
    {
        id: 10,
        find: 'b',
        given: { a: '13', c: '12' },
        answer: '5',
        distractors: ['1', '7', '√119'],
        hint: 'b = √(a² − c²) = √(169 − 144) = √25 = 5',
    },
    {
        id: 11,
        find: 'b',
        given: { a: '10', c: '6' },
        answer: '8',
        distractors: ['4', '√164', '√136'],
        hint: 'b = √(a² − c²) = √(100 − 36) = √64 = 8',
    },
    {
        id: 12,
        find: 'b',
        given: { a: '√2', c: '1' },
        answer: '1',
        distractors: ['√3', '2', '√5'],
        hint: 'b = √(a² − c²) = √(2 − 1) = √1 = 1',
    },
    {
        id: 13,
        find: 'b',
        given: { a: '√5', c: '1' },
        answer: '2',
        distractors: ['4', '√6', '√3'],
        hint: 'b = √(a² − c²) = √(5 − 1) = √4 = 2',
    },
    {
        id: 14,
        find: 'b',
        given: { a: '17', c: '8' },
        answer: '15',
        distractors: ['9', '7', '√353'],
        hint: 'b = √(a² − c²) = √(289 − 64) = √225 = 15',
    },

    /* ── Troba el catet c (c = √(a²−b²)) ───────────────────────────────── */
    {
        id: 15,
        find: 'c',
        given: { a: '5', b: '3' },
        answer: '4',
        distractors: ['2', '√34', '6'],
        hint: 'c = √(a² − b²) = √(25 − 9) = √16 = 4',
    },
    {
        id: 16,
        find: 'c',
        given: { a: '13', b: '5' },
        answer: '12',
        distractors: ['8', '√194', '10'],
        hint: 'c = √(a² − b²) = √(169 − 25) = √144 = 12',
    },
    {
        id: 17,
        find: 'c',
        given: { a: '15', b: '9' },
        answer: '12',
        distractors: ['6', '√306', '10'],
        hint: 'c = √(a² − b²) = √(225 − 81) = √144 = 12',
    },
    {
        id: 18,
        find: 'c',
        given: { a: '25', b: '7' },
        answer: '24',
        distractors: ['18', '26', '23'],
        hint: 'c = √(a² − b²) = √(625 − 49) = √576 = 24',
    },
    {
        id: 19,
        find: 'c',
        given: { a: '√8', b: '2' },
        answer: '2',
        distractors: ['4', '√12', '√6'],
        hint: 'c = √(a² − b²) = √(8 − 4) = √4 = 2',
    },
];

/* ── UTILITATS NUMÈRIQUES ───────────────────────────────────────────────── */
/**
 * Avalua un string de valor matemàtic a un número.
 * Accepta: '5', '√2', '2√3', '3√2', etc.
 */
export function evalVal(s) {
    if (s == null || s === '') return 0;
    // Format n√m  o  √m
    const m = String(s).match(/^(\d*\.?\d*)√(\d+)$/);
    if (m) {
        const coef = m[1] !== '' ? parseFloat(m[1]) : 1;
        return coef * Math.sqrt(parseInt(m[2], 10));
    }
    return parseFloat(s);
}

/**
 * Formata un número com a string matemàtic llegible: '5', '√2', '3√2', '√674'… Un número que no és ni un enter ni
 * l'arrel d'un enter torna null: cap opció no s'escriu amb decimals (el David, 24/12/2026: es descartava sense calcular).
 */
export function formatVal(n, simplifica = false) {
    if (!isFinite(n) || n <= 0) return null;
    // Enter exacte?
    const ri = Math.round(n);
    if (Math.abs(ri - n) < 0.001 && ri > 0) return String(ri);
    // Forma k√m (k enter 1..20)? Sense ?nivell= ni la prova, la de sempre (la primera k, √40); amb
    // (simplifica), la més simplificada, com les respostes dels problemes nous: √40 → 2√10
    const ks = Array.from({ length: 20 }, (_, i) => (simplifica ? 20 - i : i + 1));
    for (const k of ks) {
        const m = (n * n) / (k * k);
        const mR = Math.round(m);
        if (Math.abs(mR - m) < 0.001 && mR >= 2 && Math.abs(k * Math.sqrt(mR) - n) < 0.001)
            return k === 1 ? `√${mR}` : `${k}√${mR}`;
    }
    return null;
}

const barreja = xs => {
    for (let i = xs.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [xs[i], xs[j]] = [xs[j], xs[i]];
    }
    return xs;
};

/** Els veïns de la resposta, barrejats, per omplir: ans ± 1, 2, 3 si és un enter; si és √q, √(q ± 1, 2, 3, 5, 6). */
function veins(p) {
    const ans = evalVal(p.answer);
    if (!p.answer.includes('√')) return barreja([1, 2, 3].flatMap(d => [ans - d, ans + d]));
    const q = Math.round(ans * ans);
    return barreja([1, 2, 3, 5, 6].flatMap(d => [q - d, q + d]))
        .filter(x => x > 1)
        .map(Math.sqrt);
}

/**
 * Els errors típics d'un problema, com a números (molts no són ni enters ni arrels d'enters: formatVal els deixa fora):
 *   { formula: la de l'altre cas (restar per trobar la hipotenusa, sumar per trobar un catet), altres: [els costats
 *   sumats o restats sense elevar, el quadrat sense fer l'arrel, el doble en lloc del quadrat, l'arrel sense elevar] }
 */
function errorsTipics(p) {
    const v = k => evalVal(p.given[k]);
    if (p.find === 'a') {
        const b = v('b'),
            c = v('c');
        return {
            formula: Math.sqrt(Math.abs(b * b - c * c)),
            altres: [b + c, b * b + c * c, Math.abs(b - c), Math.sqrt(2 * b + 2 * c), Math.sqrt(b + c)],
        };
    }
    const a = v('a'),
        x = v(p.find === 'b' ? 'c' : 'b');
    return {
        formula: Math.sqrt(a * a + x * x),
        altres: [a - x, a * a - x * x, a + x, Math.sqrt(2 * a - 2 * x), Math.sqrt(a - x)],
    };
}

/** El que afegeix un distractor a `triats` si té forma, no és la resposta i no hi és ja: retorna si l'ha afegit. */
function recull(p, triats, simplifica, serveix = () => true) {
    const ans = evalVal(p.answer);
    return val => {
        const s = typeof val === 'number' ? formatVal(val, simplifica) : val;
        if (!s || triats.length >= 3 || !serveix(s)) return false;
        const n = evalVal(s);
        if (!isFinite(n) || n <= 0 || Math.abs(n - ans) < 0.001) return false;
        if (triats.some(c => Math.abs(evalVal(c) - n) < 0.001)) return false;
        triats.push(s);
        return true;
    };
}

/**
 * Tres distractors del mateix tipus que la resposta: tots enters si és un enter, tots arrels si és una arrel (el David,
 * 24/12/2026). Per a la Maryam (?nivell= i la prova): amb un sol intent, una opció que es veu diferent de les altres es
 * descarta sense calcular. Primer, si surten del mateix tipus, la fórmula de l'altre cas i els costats sumats o restats
 * sense elevar; la resta, altres errors típics barrejats amb veïns de la resposta: si no, la bona seria sempre la segona
 * més petita.
 */
export function distractorsDelMateixTipus(p, simplifica = false) {
    const arrel = p.answer.includes('√');
    const triats = [];
    const afegeix = recull(p, triats, simplifica, s => s.includes('√') === arrel);
    const { formula, altres } = errorsTipics(p);
    const [senseElevar, ...errors] = altres;
    const propers = veins(p);
    for (const n of [formula, senseElevar, ...barreja([...errors, ...propers.slice(0, 3)]), ...propers]) afegeix(n);
    return triats;
}

/**
 * Genera dinàmicament 3 distractors intel·ligents per a un problema dels 20 de sempre:
 *   A (sempre)   — fórmula errònia (suma↔resta invertida)
 *   B (40%)      — la solució al quadrat
 *   C (40%)      — suma catets (si cerquem hipotenusa) o
 *                  hipotenusa − catet conegut (si cerquem un catet)
 * Els buits restants s'omplen amb els distractors originals del problema
 * i, si cal, amb veïns de la resposta.
 */
export function generateDistractors(p, simplifica = false) {
    const ans = evalVal(p.answer);
    const chosen = []; // strings ja triats
    const add = recull(p, chosen, simplifica);
    const { formula, altres } = errorsTipics(p);
    if (!add(formula) && p.distractors.length) add(p.distractors[0]); // A (o el primer, si dA = 0 o coincideix)
    if (Math.random() < 0.4) add(ans * ans); // B
    if (Math.random() < 0.4) add(altres[0]); // C
    for (const d of p.distractors) add(d);
    for (const n of veins(p)) add(n);
    return chosen;
}

/** El nivell d'un problema: 3 si hi ha alguna arrel; si no, 1 la hipotenusa i 2 un catet. */
export function nivellDelProblema(p) {
    const ambArrel = [p.answer, ...Object.values(p.given)].some(v => String(v).includes('√'));
    return ambArrel ? 3 : p.find === 'a' ? 1 : 2;
}

export const NIVELLS = Object.freeze([1, 2, 3]);

// Ternes pitagòriques primitives petites; multiplicades per k, la hipotenusa fins a 50
const TERNES = [
    [3, 4, 5],
    [5, 12, 13],
    [8, 15, 17],
    [7, 24, 25],
    [20, 21, 29],
    [9, 40, 41],
];
const enter = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const tria = xs => xs[Math.floor(Math.random() * xs.length)];
const quadrat = n => Number.isInteger(Math.sqrt(n));

/** √q simplificada, com els problemes de sempre: √12 → 2√3, √13 → √13 (q no és un quadrat). */
export function arrel(q) {
    let k = Math.floor(Math.sqrt(q));
    while (q % (k * k)) k--;
    return k === 1 ? `√${q}` : `${k}√${q / (k * k)}`;
}

function terna() {
    const [x, y, z] = tria(TERNES);
    const k = enter(1, Math.max(1, Math.floor(50 / z)));
    return Math.random() < 0.5 ? [x * k, y * k, z * k] : [y * k, x * k, z * k];
}

/**
 * Un problema nou del nivell 1–3 (el format dels de PROBLEMS: id negatiu, distractors buits, la pista).
 * arrelsSimples (la Maryam, revisió «Coherència de tots els temes», P1, David 19/12/2026): al nivell 3, només arrels
 * que no es poden simplificar (√13, √29…), com la pissarra; mai 2√2 o 3√5, que ningú no ha ensenyat a treure.
 */
export function genera(nivell, { arrelsSimples = false } = {}) {
    if (nivell === 1) {
        const [b, c, a] = terna();
        return {
            id: -1,
            find: 'a',
            given: { b: String(b), c: String(c) },
            answer: String(a),
            distractors: [],
            hint: `a = √(b² + c²) = √(${b * b} + ${c * c}) = √${a * a} = ${a}`,
        };
    }
    if (nivell === 2) {
        const [b, c, a] = terna();
        if (Math.random() < 0.5)
            return {
                id: -1,
                find: 'b',
                given: { a: String(a), c: String(c) },
                answer: String(b),
                distractors: [],
                hint: `b = √(a² − c²) = √(${a * a} − ${c * c}) = √${b * b} = ${b}`,
            };
        return {
            id: -1,
            find: 'c',
            given: { a: String(a), b: String(b) },
            answer: String(c),
            distractors: [],
            hint: `c = √(a² − b²) = √(${a * a} − ${b * b}) = √${c * c} = ${c}`,
        };
    }
    // nivell 3: la hipotenusa d'uns catets enters, o un catet d'una hipotenusa entera, que no surten exactes
    for (;;) {
        if (Math.random() < 0.5) {
            const b = enter(1, 7),
                c = enter(1, 7);
            const q = b * b + c * c;
            if (quadrat(q) || (arrelsSimples && arrel(q).includes('√') && !arrel(q).startsWith('√'))) continue;
            return {
                id: -1,
                find: 'a',
                given: { b: String(b), c: String(c) },
                answer: arrel(q),
                distractors: [],
                hint: `a = √(b² + c²) = √(${b * b} + ${c * c}) = √${q}`,
            };
        }
        const a = enter(3, 9),
            x = enter(1, a - 1);
        const q = a * a - x * x;
        if (quadrat(q) || (arrelsSimples && !arrel(q).startsWith('√'))) continue;
        const find = Math.random() < 0.5 ? 'b' : 'c';
        const altre = find === 'b' ? 'c' : 'b';
        return {
            id: -1,
            find,
            given: { a: String(a), [altre]: String(x) },
            answer: arrel(q),
            distractors: [],
            hint: `${find} = √(a² − ${altre}²) = √(${a * a} − ${x * x}) = √${q}`,
        };
    }
}

/** La clau d'un problema (per no repetir-lo en una sessió). */
export const clau = p => `${p.find}|${['a', 'b', 'c'].map(k => p.given[k] ?? '').join('|')}`;

/**
 * Un problema del nivell 1–3 que no sigui a `usats` (un Set de claus, que s'hi afegeix): de vegades un dels 20 de
 * sempre d'aquell nivell, sovint un de nou.
 */
export function problemaDeNivell(nivell, usats, { arrelsSimples = false } = {}) {
    // arrelsSimples (la Maryam, P1): dels de sempre, només els que tenen la resposta sense simplificar (un enter o √m)
    const fixos = PROBLEMS.filter(
        p => nivellDelProblema(p) === nivell && (!arrelsSimples || /^(\d+|√\d+)$/.test(p.answer))
    );
    let p = null;
    for (let i = 0; i < 40; i++) {
        p = Math.random() < 0.3 && fixos.length ? tria(fixos) : genera(nivell, { arrelsSimples });
        if (!usats.has(clau(p))) break;
    }
    usats.add(clau(p));
    return p;
}
