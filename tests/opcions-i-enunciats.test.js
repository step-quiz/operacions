/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/opcions-i-enunciats.test.js
 * ROL: El que una revisió feta sense llegir cap document va trobar a les preguntes (el David, 24/12/2026), perquè no
 *   torni a passar. Milers de preguntes de cada generador:
 *   1. Pitàgores: cap opció amb decimals; amb ?nivell= i la prova, totes del mateix tipus que la bona.
 *   2. La recta: cap signe doble (−4 − −1 · 3).
 *   3. Llenguatge algebraic: cap opció dolenta equivalent a la bona (2x + 4 i 2(x + 2)).
 *   4. Percentatges: cap descompte del 100 % o més.
 *   5. Fórmules STEAM: cada context, amb valors que poden ser.
 *   6. Integrals: quatre opcions diferents.
 *   7. Cap tros de TeX a la vista: js/text-formula.js, les pistes i l'historial d'«Estudi d'una funció».
 *   8. Gràfiques en context: «d'en Pau», mai «de en Pau».
 * ÚS: node tests/opcions-i-enunciats.test.js
 * ============================================================================
 */
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, eq, finish } = require('./harness');

// L'atzar, amb llavor: si falla, l'error es pot repetir
let llavor = 20261224;
Math.random = () => {
    llavor = (llavor + 0x6d2b79f5) | 0;
    let t = Math.imul(llavor ^ (llavor >>> 15), 1 | llavor);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// Alguns bancs de preguntes llegeixen l'adreça en carregar-se
globalThis.window = globalThis.window || { location: { search: '', pathname: '/', hostname: 'localhost' } };
globalThis.location = globalThis.location || globalThis.window.location;

const modul = f => import(pathToFileURL(path.join(ROOT, f)).href);
const vegades = (n, f) => Array.from({ length: n }, (_, k) => f(k));
const cap = (nom, dolents) => ok(nom, dolents.length === 0, `${dolents.length}: ${dolents.slice(0, 3).join(' · ')}`);

(async () => {
    suite('1. Pitàgores: opcions que no es delaten');
    {
        const P = await modul('js/triangle-rectangle/problemes.js');
        const text = (p, d) => `${p.answer} | ${d.join(' ')}`;
        const opcions = new Map(); // la forma de cada opció: un enter, √m o k√m
        for (const maryam of [true, false])
            for (const n of P.NIVELLS)
                opcions.set(
                    `${maryam ? 'la Maryam' : '?nivell='}, nivell ${n}`,
                    vegades(1500, () => {
                        const p = P.problemaDeNivell(n, new Set(), { arrelsSimples: maryam });
                        return [p, P.distractorsDelMateixTipus(p, !maryam)];
                    })
                );
        for (const [nom, casos] of opcions) {
            cap(
                `${nom}: tres distractors del tipus de la bona, sense decimals ni repetits`,
                casos
                    .filter(([p, d]) => {
                        const forma = nom.startsWith('la Maryam') ? /^(\d+|√\d+)$/ : /^(\d+|\d*√\d+)$/;
                        const valors = [p.answer, ...d].map(x => P.evalVal(x).toFixed(4));
                        return (
                            d.length !== 3 ||
                            new Set(valors).size !== 4 ||
                            [p.answer, ...d].some(x => !forma.test(x)) ||
                            d.some(x => x.includes('√') !== p.answer.includes('√'))
                        );
                    })
                    .map(([p, d]) => text(p, d))
            );
            const lloc = [0, 0, 0, 0];
            for (const [p, d] of casos) lloc[d.filter(x => P.evalVal(x) < P.evalVal(p.answer)).length]++;
            ok(
                `${nom}: la bona no és sempre al mateix lloc, de petita a gran`,
                Math.max(...lloc) < 0.7 * casos.length,
                lloc.join(' ')
            );
        }
        cap(
            'els 20 de sempre, sense nivell: tres distractors, sense decimals ni repetits',
            vegades(100, () => P.PROBLEMS.map(p => [p, P.generateDistractors(p)]))
                .flat()
                .filter(
                    ([p, d]) =>
                        d.length !== 3 ||
                        new Set([p.answer, ...d]).size !== 4 ||
                        d.some(x => !/^(\d+|\d*√\d+)$/.test(x))
                )
                .map(([p, d]) => text(p, d))
        );
        eq('un número que no és ni un enter ni una arrel no té forma', P.formatVal(Math.sqrt(26) + 2), null);
        eq('una arrel gran s’escriu com a arrel (abans, 26,0)', P.formatVal(Math.sqrt(674)), '√674');
    }

    suite('2. La recta: cap signe doble');
    {
        const R = await modul('js/recta/math-engine.js');
        const dolents = [];
        for (const [tipus, nivells] of [
            ['llegir', [1, 2, 3]],
            ['dibuixar', [1, 2, 3]],
            ['dosPunts', [1, 2, 3]],
            ['classificar', [1, 2, 3]],
        ])
            for (const n of nivells)
                for (const q of vegades(300, () => R.generaPreguntaRC(tipus, n)))
                    for (const pas of q.passos)
                        for (const t of [pas.linia, ...(pas.plantilla || []).map(x => x.tex)])
                            if (/[-−]\s*[-−]\s*[\d\\]/.test(t || '')) dolents.push(t);
        cap('ni als passos ni a les línies resoltes', dolents);
        const amb = vegades(200, () =>
            R.generaPreguntaRC('dosPunts', 1)
                .passos.map(p => p.plantilla.map(x => x.tex).join(''))
                .join(' ')
        );
        ok(
            'el pendent negatiu, entre parèntesis',
            amb.some(t => /n = .* - \\left\(-\d+\\right\)/.test(t)),
            amb[0]
        );
    }

    suite('3. Llenguatge algebraic: cap opció dolenta que també sigui certa');
    {
        const { QuestionBank: Q } = await modul('js/llenguatge-algebraic/question-bank.js');
        const js = s =>
            s
                .replace(/<[^>]+>/g, '')
                .replace(/−/g, '-')
                .replace(/[·×]/g, '*')
                .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))')
                .replace(/²/g, '**2')
                .replace(/³/g, '**3')
                .replace(/(\d)\s*(?=[x(])/g, '$1*')
                .replace(/([x)])\s*(?=[(x])/g, '$1*');
        const valor = (s, x) => {
            try {
                return new Function('x', `return ${js(s)}`)(x);
            } catch {
                return NaN; // √x, |x|: no es comparen
            }
        };
        const iguals = (a, b) => [1.37, 2.9, -3.3, 7.1].every(x => Math.abs(valor(a, x) - valor(b, x)) < 1e-9);
        const dolents = new Set();
        for (let k = 0; k < 40000; k++) {
            const { question: q } = Q.pick([]);
            if (new Set([q.answer, ...q.distractors]).size !== 1 + q.distractors.length)
                dolents.add(`repetida: ${q.answer}`);
            for (const d of q.distractors) if (iguals(q.answer, d)) dolents.add(`${q.answer} = ${d}`);
        }
        cap(`${Q.size} preguntes, 40.000 vegades`, [...dolents]);
        ok('la comparació funciona', iguals('2(x + 2)', '2x + 4') && !iguals('2(x + 2)', '2x + 3'));
    }

    suite('4. Percentatges: cap descompte impossible');
    {
        const M = await modul('js/percentatges/math-engine.js');
        const dolents = [];
        let grans = 0;
        for (const t of ['calcul', 'variacio', 'inversPreu', 'inversPart', 'encadenats', 'decimal'])
            for (const n of [1, 2, 3])
                for (const { enunciat } of vegades(400, () => M.generaPreguntaPE(t, n))) {
                    for (const m of enunciat.matchAll(/(?:descompte|rebaixa|baixa)[^%.]{0,40}?(\d+(?:,\d+)?) ?%/g))
                        if (parseFloat(m[1].replace(',', '.')) >= 100) dolents.push(enunciat);
                    if (/(120|150|200) ?%/.test(enunciat)) grans++;
                }
        cap('ni descomptes ni rebaixes del 100 % o més', dolents);
        ok('els percentatges de més de 100 hi continuen sent, sense context', grans > 50, grans);
    }

    suite('5. Fórmules STEAM: dades que poden ser');
    {
        const F = await modul('js/formules-steam/math-engine.js');
        const num = v => (Array.isArray(v) ? v[0] / v[1] : v);
        // [fórmula, lletra aïllada, { lletra: [mínim, màxim] }]: en cada context, el que hi pot haver de debò
        const LIMITS = [
            ['densitat', 'm', { d: [2.7, 19.3] }],
            ['densitat', 'V', { d: [2.7, 19.3], V: [1, 12] }],
            ['velocitat', 'Δx', { v: [20, 90] }],
            ['newton', 'm', { m: [4, 60], a: [0.1, 2] }],
            ['newton', 'a', { m: [100, 300], a: [0.1, 6] }],
            ['ohm', 'I', { V: [1.5, 12] }],
            ['ohm', 'R', { V: [1.5, 230], I: [0.05, 1] }],
            ['acceleracio', 'v', { v: [2, 33.4] }],
            ['acceleracio', 't', { v: [2, 33.4] }],
            ['acceleracio', 'v₀', { v: [2, 13] }],
            ['mrua', 'a', { a: [0.1, 1], v: [5, 55] }],
            ['mrua', 't', { v: [10, 90] }],
            ['mrua', 'v₀', { v: [2, 7] }],
            ['pes', 'm', { m: [3, 30] }],
            ['potencial', 'h', { m: [0.05, 1] }],
            ['potencial', 'm', { m: [1, 10] }],
            ['cinetica', 'm', { m: [55, 120], v: [2, 15] }],
            ['cinetica', 'v', { v: [1, 7] }],
            ['potencia', 'W', { P: [1000, 20000] }],
            ['calor', 'ΔT', { c: [4180, 4180] }],
            ['calor', 'm', { c: [100, 1000] }],
            ['electrica', 'I', { V: [230, 230], P: [400, 2400] }],
            ['electrica', 'V', { V: [1.5, 9] }],
            ['energia', 't', { P: [0.3, 2.6], t: [0.4, 3.5] }],
            ['energia', 'P', { P: [0.7, 3.6], t: [0.4, 3.5] }],
            ['posicio', 'x₀', { 'v₀': [1, 6], 'a': [0.1, 2] }],
        ];
        const dolents = [];
        for (const [f, x, limits] of LIMITS) {
            const cas = F.CASOS_FS.find(c => c.f.id === f && c.x === x);
            if (!cas) dolents.push(`${f}: no s'aïlla ${x}`);
            for (const { dades } of cas ? vegades(150, () => F.generaPreguntaFS(cas.nivell, cas)) : [])
                for (const [l, [min, max]] of Object.entries(limits))
                    if (num(dades.valors[l]) < min || num(dades.valors[l]) > max)
                        dolents.push(`${f}, ${l} = ${num(dades.valors[l])}`);
        }
        cap(`${LIMITS.length} contextos dins dels seus límits`, [...new Set(dolents)]);
        const planeta = F.CASOS_FS.find(c => c.f.id === 'pes' && c.x === 'g');
        const gs = new Set(vegades(200, () => num(F.generaPreguntaFS(planeta.nivell, planeta).dades.valors.g)));
        ok(
            '«un altre planeta» no té mai la gravetat de la Terra',
            ![...gs].some(g => Math.abs(g - 9.8) < 0.05),
            [...gs].join(' ')
        );
    }

    suite('6. Integrals i derivades: opcions diferents');
    for (const act of ['integrals', 'derivades']) {
        const { QuestionBank: Q } = await modul(`js/${act}/question-bank.js`);
        const net = t => t.replace(/(\d)\s*\\cdot\s*(?=\d)/g, '$1*').replace(/\\cdot|\\[,;! ]|\s+/g, '');
        cap(
            `${act}: quatre opcions, cap de repetida amb un punt o un espai`,
            vegades(4000, k => Q.generateChallenge({ nivell: 1 + (k % 2) }).options.map(o => o.tex))
                .filter(t => t.length !== 4 || new Set(t.map(net)).size !== 4)
                .map(t => t.join(' | '))
        );
    }

    suite('7. Cap tros de TeX a la vista');
    {
        const { textDeFormula: T, htmlDeText: H, htmlDeResposta: R } = await modul('js/text-formula.js');
        eq('una fracció amb exponents (abans, «dfrac-x²x² − 4»)', T('\\dfrac{-x^{2}}{x^{2} - 4}'), '(−x²)/(x² − 4)');
        eq('una fracció davant d’una lletra', T('\\tfrac{1}{2}x^{4}'), '(1/2)x⁴');
        eq('una exponencial', T('e^{\\sin(x)}'), 'e^(sin(x))');
        eq('un text amb exponents', H('∫x^n dx = x^{n+1}/(n+1)'), '∫x<sup>n</sup> dx = x<sup>n+1</sup>/(n+1)');
        eq('un text sense TeX, escapat i prou', H("a < b, l'x"), 'a &lt; b, l&#39;x');
        eq('l’informe, amb KaTeX, dibuixa la fórmula', R('x^{2}', { renderToString: t => `[${t}]` }), '[x^{2}]');
        eq(
            'i un enunciat amb paraules, no',
            R('Deriva la funció x^{2}', { renderToString: () => '!' }),
            'Deriva la funció x<sup>2</sup>'
        );
        const cru = t => /\\|[\^_]\{|\^\w|[dt]frac/.test(t);
        for (const act of ['integrals', 'derivades', 'probabilitat']) {
            const { Strings: S } = await modul(`js/${act}/strings.js`);
            const { QuestionBank: Q } = await modul(`js/${act}/question-bank.js`);
            const missatges = vegades(1500, () =>
                Q.generateChallenge({ nivell: 1 }).options.map(o => o.feedback || '')
            ).flat();
            cap(`${act}: pistes i missatges`, [...Object.values(S.Hints), ...missatges].map(H).filter(cru));
        }
        const E = await modul('js/estudi-funcio/math-engine.js');
        cap(
            "«Estudi d'una funció»: el text de l'historial",
            ['', 'polinomiques', 'racionals', 'pau']
                .flatMap(funcions => vegades(200, index => E.generaPreguntaEF({ funcions, index }).text))
                .filter(t => cru(t) || /[{}]/.test(t))
        );
    }

    suite('8. Gràfiques en context');
    {
        const G = await modul('js/grafiques-context/math-engine.js');
        const textos = vegades(1500, k => JSON.stringify(G.generaPreguntaGX(1 + (k % 3), {})));
        cap(
            'mai «de en»',
            textos.filter(t => / de en \p{L}/u.test(t)).map(t => t.match(/.{0,30} de en .{0,12}/)[0])
        );
        ok(
            'i sí «d’en»',
            textos.some(t => t.includes(" d'en "))
        );
    }

    finish('Opcions i enunciats sense paranys');
})();
