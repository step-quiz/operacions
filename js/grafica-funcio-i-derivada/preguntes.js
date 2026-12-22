/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/grafica-funcio-i-derivada/preguntes.js
 * ROL: Les preguntes de «La funció i la seva derivada»: la funció, i les quatre
 *      afirmacions del pas 2, de les quals només una és certa.
 * ARQUITECTURA:
 * - Una afirmació és un objecte amb el que diu, no un text: { tipus, x, … }. El text
 *   surt al final (textAfirmacio), amb la x que toca: mai no se substitueix un nombre
 *   dins d'un text ja fet (això convertia «f'(0) = 0» en «f'(1) = 1»).
 *     { tipus: 'extrem', x, extrem: 'màxim' | 'mínim', tall: bool }
 *     { tipus: 'monotonia', x, mono: 'creixent' | 'decreixent', signe: 1 | -1 }
 *     { tipus: 'concavitat', x, conc: 'positiva' | 'negativa', derivada: 'creixent' | 'decreixent' }
 * - esCerta(a, p) diu si una afirmació és certa mirant la funció. Les opcions falses es
 *   filtren amb esCerta: dues maneres certes de dir el mateix no poden sortir juntes.
 * - Nivell 1: les quatre afirmacions parlen del mateix punt. Nivells 2 i 3: de punts
 *   diferents. La concavitat (nivell 3) es pregunta lluny dels punts d'inflexió.
 * - Mòdul pur: sense DOM, es prova amb tests/grafica-funcio-i-derivada.test.js.
 * DEPENDÈNCIES: Cap. Fa servir Math.random (les sessions fixes el sembren).
 * ============================================================================
 */

/** Afirmacions falses que acompanyen la certa. */
export const N_FALSES = 3;

/** Distància mínima entre el punt on es pregunta la concavitat i un punt d'inflexió. */
const LLUNY_INFLEXIO = 0.5;

// Si el nombre és enter (ex. 4,00), mostrem només "4"
export const fmt = val => {
    const n = Number(val);
    const nearestInt = Math.round(n);
    if (Math.abs(n - nearestInt) < 1e-9) return String(nearestInt);
    return n.toFixed(2).replace('.', ',');
};

export const SEED_FUNCTIONS = [
    // Polinomis (Nivell 1, 2, 3)
    { type: 'poly', str: 'x^2 - 4', f: x => x * x - 4, df: x => 2 * x, crits: [0], infs: [] },
    { type: 'poly', str: '-x^2 + 1', f: x => -x * x + 1, df: x => -2 * x, crits: [0], infs: [] },
    { type: 'poly', str: 'x^2 + 2x', f: x => x * x + 2 * x, df: x => 2 * x + 2, crits: [-1], infs: [] },
    { type: 'poly', str: 'x^3 - 3x', f: x => x * x * x - 3 * x, df: x => 3 * x * x - 3, crits: [-1, 1], infs: [0] },
    {
        type: 'poly',
        str: 'x^3 + 3x^2',
        f: x => x * x * x + 3 * x * x,
        df: x => 3 * x * x + 6 * x,
        crits: [-2, 0],
        infs: [-1],
    },
    {
        type: 'poly',
        str: 'x^3 - 6x',
        f: x => x * x * x - 6 * x,
        df: x => 3 * x * x - 6,
        crits: [-1.41, 1.41],
        infs: [0],
    },
    {
        type: 'poly',
        str: 'x^4 - 2x^2',
        f: x => x * x * x * x - 2 * x * x,
        df: x => 4 * x * x * x - 4 * x,
        crits: [-1, 0, 1],
        infs: [-0.57, 0.57],
    },
    {
        type: 'poly',
        str: 'x^4 - 4x^2 + 3',
        f: x => x * x * x * x - 4 * x * x + 3,
        df: x => 4 * x * x * x - 8 * x,
        crits: [-1.41, 0, 1.41],
        infs: [-0.82, 0.82],
    },
    // Racionals sense asímptotes (Nivell 2, 3)
    {
        type: 'smooth',
        str: '4 / (x^2+1)',
        f: x => 4 / (x * x + 1),
        df: x => (-8 * x) / Math.pow(x * x + 1, 2),
        crits: [0],
        infs: [-0.57, 0.57],
    },
    {
        type: 'smooth',
        str: 'x / (x^2+1)',
        f: x => x / (x * x + 1),
        df: x => (1 - x * x) / Math.pow(x * x + 1, 2),
        crits: [-1, 1],
        infs: [-1.732, 0, 1.732],
    },
    {
        type: 'smooth',
        str: '3 / (x^2+4)',
        f: x => 3 / (x * x + 4),
        df: x => (-6 * x) / Math.pow(x * x + 4, 2),
        crits: [0],
        infs: [-1.15, 1.15],
    },
    // Amb asímptotes (Nivell 3)
    { type: 'asym', str: 'x + 1/x', f: x => x + 1 / x, df: x => 1 - 1 / (x * x), crits: [-1, 1], vas: [0], infs: [] },
    { type: 'asym', str: 'x - 1/x', f: x => x - 1 / x, df: x => 1 + 1 / (x * x), crits: [], vas: [0], infs: [] },
];

function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

const tria = llista => llista[Math.floor(Math.random() * llista.length)];

/** Una funció del nivell, transformada: { f, df, crits, infs, h }. */
export function novaFuncio(nivell) {
    let filtrades = SEED_FUNCTIONS;
    if (nivell === 1) filtrades = SEED_FUNCTIONS.filter(s => s.type === 'poly');
    if (nivell === 2) filtrades = SEED_FUNCTIONS.filter(s => s.type !== 'asym');
    const seed = tria(filtrades);
    const A = tria([0.8, 1.0, 1.2, 1.5]);
    const B = tria([0.75, 1.0, 1.25]) * (Math.random() > 0.5 ? 1 : -1);
    const h = Math.floor(Math.random() * 5) - 2;
    const k = Math.floor(Math.random() * 3) - 1;
    return {
        f: x => A * seed.f(B * (x - h)) + k,
        df: x => A * B * seed.df(B * (x - h)),
        crits: seed.crits.map(c => c / B + h),
        infs: seed.infs.map(i => i / B + h),
        h,
    };
}

/** Diu si l'afirmació és certa per a la funció p (les dues meitats de la frase). */
export function esCerta(a, p) {
    const signe = x => (Math.abs(p.df(x)) < 1e-6 ? 0 : Math.sign(p.df(x)));
    if (a.tipus === 'extrem') {
        const esCrit = p.crits.some(c => Math.abs(c - a.x) < 1e-9);
        if (!esCrit) return false;
        const abans = signe(a.x - 0.1);
        const despres = signe(a.x + 0.1);
        return a.extrem === 'màxim' ? abans > 0 && despres < 0 : abans < 0 && despres > 0;
    }
    if (a.tipus === 'monotonia') {
        if (p.crits.some(c => Math.abs(c - a.x) < 1e-9)) return false;
        const s = signe(a.x);
        return s !== 0 && a.signe === s && a.mono === (s > 0 ? 'creixent' : 'decreixent');
    }
    const puja = p.df(a.x + 0.01) > p.df(a.x - 0.01);
    return a.conc === (puja ? 'positiva' : 'negativa') && a.derivada === (puja ? 'creixent' : 'decreixent');
}

/** Les afirmacions certes de la funció, una per punt (els extrems, amb una de les dues maneres de dir-ho). */
export function afirmacionsCertes(p, nivell) {
    const certes = [];
    p.crits.forEach(x => {
        if (x < -4 || x > 4) return;
        const extrem = p.df(x - 0.1) > 0 ? 'màxim' : 'mínim';
        certes.push({ tipus: 'extrem', x, extrem, tall: Math.random() > 0.5 });
    });
    [-3, -1, 1, 3].forEach(d => {
        const x = d + p.h;
        if (p.crits.some(c => Math.abs(c - x) < 0.6)) return;
        const signe = p.df(x) > 0 ? 1 : -1;
        certes.push({ tipus: 'monotonia', x, mono: signe > 0 ? 'creixent' : 'decreixent', signe });
    });
    if (nivell === 3) {
        // Un punt enter a prop de cada punt d'inflexió, però no a sobre: allà la concavitat canvia
        p.infs.forEach(inf => {
            const punts = [-4, -3, -2, -1, 0, 1, 2, 3, 4].filter(
                x => Math.abs(x - inf) <= 2.5 && p.infs.every(i => Math.abs(x - i) >= LLUNY_INFLEXIO)
            );
            if (!punts.length) return;
            const x = tria(punts);
            const puja = p.df(x + 0.01) > p.df(x - 0.01);
            certes.push({
                tipus: 'concavitat',
                x,
                conc: puja ? 'positiva' : 'negativa',
                derivada: puja ? 'creixent' : 'decreixent',
            });
        });
    }
    return certes;
}

/** La versió falsa d'una afirmació certa: l'altre extrem, o una raó que contradiu el que diu. */
function versioFalsa(a) {
    if (a.tipus === 'extrem') return { ...a, extrem: a.extrem === 'màxim' ? 'mínim' : 'màxim' };
    if (a.tipus === 'monotonia') return { ...a, signe: -a.signe };
    return { ...a, derivada: a.derivada === 'creixent' ? 'decreixent' : 'creixent' };
}

/** Les afirmacions que poden acompanyar la certa (totes falses, i sense repetir cap text). */
function falses(certa, certes, p, nivell) {
    const { x } = certa;
    const candidates =
        nivell === 1
            ? [
                  { tipus: 'extrem', x, extrem: 'màxim', tall: certa.tall ?? Math.random() > 0.5 },
                  { tipus: 'extrem', x, extrem: 'mínim', tall: certa.tall ?? Math.random() > 0.5 },
                  { tipus: 'monotonia', x, mono: 'creixent', signe: -1 },
                  { tipus: 'monotonia', x, mono: 'decreixent', signe: 1 },
              ]
            : certes.map(versioFalsa);
    const vistes = new Set();
    return candidates.filter(a => {
        const clau = textAfirmacio(a);
        if (esCerta(a, p) || vistes.has(clau)) return false;
        vistes.add(clau);
        return true;
    });
}

/**
 * Una pregunta sencera: { p, opcions: [{ afirmacio, certa }] }, amb una sola opció certa.
 * @param {number} nivell  1, 2 o 3
 */
export function novaPregunta(nivell) {
    for (;;) {
        const p = novaFuncio(nivell);
        const certes = afirmacionsCertes(p, nivell);
        if (!certes.length) continue;
        const certa = tria(certes);
        const altres = shuffleArray(falses(certa, certes, p, nivell));
        if (altres.length < N_FALSES) continue;
        const opcions = [{ afirmacio: certa, certa: true }].concat(
            altres.slice(0, N_FALSES).map(afirmacio => ({ afirmacio, certa: false }))
        );
        return { p, opcions: shuffleArray(opcions) };
    }
}

/**
 * El text d'una afirmació (HTML). `noms` diu com s'escriuen f(x), f '(x) i f '(a), amb el color
 * de cada corba; sense, surten sense color.
 */
export function textAfirmacio(a, noms = { f: 'f(x)', df: "f&nbsp;'&nbsp;(x)", dfA: x => `f&nbsp;'&nbsp;(${fmt(x)})` }) {
    const x = fmt(a.x);
    if (a.tipus === 'extrem') {
        const rao = a.tall ? `${noms.df} talla l'eix d'abscisses en x = ${x}` : `${noms.dfA(a.x)} = 0`;
        return `${noms.f} té un ${a.extrem} relatiu en x = ${x}<br>i, per tant, ${rao}.`;
    }
    if (a.tipus === 'monotonia') {
        const signe = a.signe > 0 ? '&gt;' : '&lt;';
        return `${noms.f} és <strong>${a.mono}</strong> a prop de x = ${x},<br>i, per tant, ${noms.dfA(a.x)} ${signe} 0.`;
    }
    return `A prop de x = ${x}, ${noms.f} té concavitat <strong>${a.conc}</strong>,<br>i això es confirma perquè ${noms.df} és <strong>${a.derivada}</strong>.`;
}
