/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/identitats-notables-pissarra.test.js
 * ROL: La «Resolució pas a pas» d'«Identitats notables» (js/identitats-notables/resolucio.js, decisió 32):
 *      la bateria comuna (tests/pissarra-activitat.js) amb un model independent.
 * ARQUITECTURA:
 * - Model: cada fila (text pla de comprova.js textPla) es llegeix amb un analitzador propi (lletres x, y, k,
 *   m; producte implícit; fraccions; exponents) i s'avalua amb racionals BigInt en uns quants punts. Una fila
 *   que comença amb «=» és igual a l'enunciat (o, a mig escriure, el principi d'una que ho és); una fila de
 *   càlcul al marge («4x² = (2x)², 25 = 5²», «2 · 2x · 5 = 20x ≠ 30x») és certa igualtat a igualtat; la de la
 *   fórmula porta els valors d'a i b.
 * - Desenvolupar: les quatre fletxes (una per pas; les del segon terme, per sota), la fórmula com a drecera,
 *   i l'última fila reduïda, endreçada i ressaltada. Factoritzar: el resultat és la identitat que toca (quadrat
 *   o suma per diferència) i és igual a l'enunciat; o «no és cap identitat notable», quan no ho és.
 * - Les lletres (x la meitat, k i m), les opcions (lletres=2, fraccions=1), els nivells i l'enllaç.
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, suite, ok, eq, finish, loadModule } = require('./harness');

const w = loadModule(
    [
        'js/utils.js',
        'js/algebra/racionals.js',
        'js/algebra/polinomis.js',
        'js/passos/textos.js',
        'js/identitats-notables/strings.js',
        'js/identitats-notables/math-engine.js',
        'js/pissarra/formules.js',
        'js/pissarra/comprova.js',
        'js/identitats-notables/resolucio.js',
    ],
    { seed: 20261129 }
);
const { ResolucioIN: R, textPla } = w;
const katex = require(path.join(ROOT, 'vendor/katex-0.16.11/katex.min.js'));
const katexOk = tex =>
    !/katex-error/.test(
        katex.renderToString(tex, { throwOnError: false, strict: 'ignore', trust: c => c.command === '\\htmlData' })
    );

// ── El model: racionals BigInt i un analitzador ──
const gcd = (a, b) => {
    a = a < 0n ? -a : a;
    b = b < 0n ? -b : b;
    while (b) [a, b] = [b, a % b];
    return a || 1n;
};
const Q = (n, d = 1n) => {
    if (d < 0n) [n, d] = [-n, -d];
    const g = gcd(n, d);
    return [n / g, d / g];
};
const suma = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const prod = (a, b) => Q(a[0] * b[0], a[1] * b[1]);
const quoc = (a, b) => Q(a[0] * b[1], a[1] * b[0]);
const pow = (a, e) => {
    if (e[1] !== 1n || e[0] < 0n) throw new Error('exponent no natural');
    let r = Q(1n);
    for (let i = 0n; i < e[0]; i++) r = prod(r, a);
    return r;
};
function llegeix(text) {
    const s = text.replace(/−/g, '-').replace(/\s+/g, '');
    let i = 0;
    const fi = () => i >= s.length;
    function expressio() {
        const termes = [];
        let signe = 1n;
        if (s[i] === '+' || s[i] === '-') signe = s[i++] === '-' ? -1n : 1n;
        termes.push([signe, terme()]);
        while (!fi() && (s[i] === '+' || s[i] === '-')) termes.push([s[i++] === '-' ? -1n : 1n, terme()]);
        return v => termes.reduce((a, [sg, t]) => suma(a, prod(Q(sg), t(v))), Q(0n));
    }
    function terme() {
        let f = potencia();
        for (;;) {
            if (s[i] === '·' || s[i] === '*') {
                i++;
                const [g, h] = [f, potencia()];
                f = v => prod(g(v), h(v));
            } else if (s[i] === '/') {
                i++;
                const [g, h] = [f, potencia()];
                f = v => quoc(g(v), h(v));
            } else if (!fi() && /[(0-9a-z]/.test(s[i])) {
                const [g, h] = [f, potencia()];
                f = v => prod(g(v), h(v));
            } else break;
        }
        return f;
    }
    function potencia() {
        const b = primari();
        if (s[i] !== '^') return b;
        i++;
        if (s[i++] !== '(') throw new Error(`exponent sense parèntesi a ${text}`);
        const e = expressio();
        if (s[i++] !== ')') throw new Error(`falta «)» a ${text}`);
        return v => pow(b(v), e(v));
    }
    function primari() {
        if (s[i] === '(') {
            i++;
            const e = expressio();
            if (s[i++] !== ')') throw new Error(`falta «)» a ${text}`);
            return e;
        }
        if (s[i] === '-') {
            i++;
            const p = potencia();
            return v => prod(Q(-1n), p(v));
        }
        const nm = /^\d+/.exec(s.slice(i));
        if (nm) {
            i += nm[0].length;
            const n = Q(BigInt(nm[0]));
            return () => n;
        }
        if (/[xykm]/.test(s[i] || '')) {
            const l = s[i++];
            return v => v[l];
        }
        throw new Error(`no s'entén «${s.slice(i)}» a ${text}`);
    }
    const e = expressio();
    if (!fi()) throw new Error(`sobra «${s.slice(i)}» a ${text}`);
    return e;
}
const PUNTS = [
    [2n, 3n],
    [-3n, 5n],
    [7n, -2n],
    [-5n, -7n],
    [11n, 13n],
    [4n, -9n],
].map(([a, b]) => ({ x: Q(a), k: Q(a), m: Q(a), y: Q(b) }));
const valors = t => {
    const f = llegeix(t);
    return PUNTS.map(p => f(p).join('/'));
};
const iguals = (a, b) => a.length === b.length && a.every((v, j) => v === b[j]);
const sensePunts = fila => textPla(fila).replace(/«[^»]*»/g, '');
const tokens = t => t.match(/[+-]?[^+-]+|[+-]$/g) || [];
const esPrincipi = (a, b) => {
    const ta = tokens(a),
        tb = tokens(b);
    return ta.length <= tb.length && ta.every((x, j) => x === tb[j]);
};

// ─────────────────────────────────────────────────────────────────────────────
suite('1. Els nivells, les lletres, les opcions i l’enllaç');
{
    eq('sis nivells', R.NIVELLS.join(), '1,2,3,4,5,6');
    const lletres = { x: 0, k: 0, m: 0 };
    let cap = 0,
        fact = 0;
    const mal = [];
    for (const nivell of R.NIVELLS)
        for (let k = 0; k < 300; k++) {
            const ex = R.exercici(nivell);
            lletres[ex.lletra]++;
            if (nivell <= 3 !== (ex.tipus === 'desenvolupar') && mal.length < 4)
                mal.push(`nivell ${nivell}: ${ex.tipus}`);
            if (ex.tipus === 'factoritzar') {
                fact++;
                if (ex.identitat === 'cap') cap++;
            }
        }
    ok('nivells 1–3 desenvolupar, 4–6 factoritzar', !mal.length, mal.join(', '));
    ok(
        `a factoritzar, de tant en tant no és cap identitat (${cap} de ${fact}, ~1/7)`,
        Math.abs(cap / fact - 1 / 7) < 0.04
    );
    const t = lletres.x + lletres.k + lletres.m;
    ok(
        `la meitat x i l’altra meitat k o m (x ${lletres.x}, k ${lletres.k}, m ${lletres.m})`,
        Math.abs(lletres.x / t - 0.5) < 0.05 && Math.abs(lletres.m / t - 0.25) < 0.05
    );
    const dues = R.exercici(2, { lletres: '2' });
    ok('lletres=2: x i y', dues.lletra === 'x' && dues.b.e.y === 1);
    let fr = 0;
    for (let k = 0; k < 200; k++) {
        const e = R.exercici(2, { fraccions: '1' });
        if (Array.isArray(e.a.c) || Array.isArray(e.b.c)) fr++;
    }
    ok(`fraccions=1: hi ha coeficients fraccionaris (${fr} de 200)`, fr > 60);
    eq(
        'nivellDe',
        [
            ['desenvolupar', 1],
            ['desenvolupar', 3],
            ['factoritzar', 1],
            ['factoritzar', 3],
        ]
            .map(([a, b]) => R.nivellDe(a, b))
            .join(),
        '1,3,4,6'
    );
    const activitat = fs.readFileSync(path.join(ROOT, 'js/identitats-notables/identitats-notables.js'), 'utf8');
    ok(
        'l’activitat hi enllaça («Mira com es resol», amb el nivell, les lletres i les fraccions)',
        /resolucio\.html\?activitat=identitats-notables&nivell=/.test(activitat) &&
            /lletres=2/.test(activitat) &&
            /fraccions=1/.test(activitat)
    );
}

// ─────────────────────────────────────────────────────────────────────────────
suite('2. La pissarra de cada identitat (bateria comuna i model independent)');
{
    const { provaActivitat } = require('./pissarra-activitat');
    const PLURAL = /\b(calculem|fem|tenim|sabem|passem|sumem|restem|multipliquem|busquem|escrivim|agrupem)\b/i;
    const dolents = { katex: [], plurals: [], final: [], fletxes: [], drecera: [], factor: [] };
    const anota = (l, t) => l.length < 5 && l.push(t);
    let desenv = 0,
        factors = 0,
        noEs = 0;
    function* exercicis() {
        for (const nivell of R.NIVELLS)
            for (const opcions of [{}, { lletres: '2' }, { fraccions: '1' }])
                for (let k = 0; k < (Object.keys(opcions).length ? 60 : 200); k++) {
                    const ex = R.exercici(nivell, opcions);
                    const passos = R.passos(ex);
                    const enunciat = valors(sensePunts(passos[0].files[0]));
                    const on = `nivell ${nivell} ${JSON.stringify(opcions)}, ${sensePunts(passos[0].files[0])}`;
                    const completes = new Set();
                    for (const p of passos)
                        p.files.forEach((f, i) => {
                            if (f && !/\bparcial\b/.test(p.classes[i])) completes.add(sensePunts(f));
                        });
                    const ultim = passos[passos.length - 1];
                    const fi = ultim.files
                        .map((f, i) => [f, i])
                        .filter(([f]) => f)
                        .pop();
                    const tFi = sensePunts(fi[0]);
                    if (!/\bfinal\b/.test(ultim.classes[fi[1]]))
                        anota(dolents.final, `${on}: l’última fila no és ressaltada`);
                    if (k < 20)
                        for (const p of passos) {
                            for (const f of p.files.filter(Boolean))
                                if (!katexOk(f)) anota(dolents.katex, `${on}: ${f}`);
                            for (const m of p.text.matchAll(/\$([^$]+)\$/g))
                                if (!katexOk(m[1])) anota(dolents.katex, `${on}: ${m[1]}`);
                            if (PLURAL.test(p.text)) anota(dolents.plurals, `${on}: «${p.text}»`);
                        }
                    if (ex.tipus === 'desenvolupar') {
                        desenv++;
                        // L'última: reduïda i endreçada (el grau baixa), igual a l'enunciat
                        const grau = t =>
                            [...t.matchAll(/[xykm](?:\^\((\d+)\))?/g)].reduce((s, m) => s + Number(m[1] || 1), 0);
                        const graus = tokens(tFi.slice(1)).map(grau);
                        if (!tFi.startsWith('=') || graus.some((g, j) => j > 0 && g > graus[j - 1]))
                            anota(dolents.final, `${on}: ${tFi}`);
                        // Les fletxes: 1, 2, 3, 4 en quatre passos seguits; les del segon terme, per sota
                        const amb = passos.filter(p => (p.fletxes || []).length);
                        const fl = amb.length ? amb[amb.length - 1].fletxes : [];
                        if (
                            amb.map(p => p.fletxes.length).join() !== '1,2,3,4' ||
                            fl.map(f => !!f.sota).join() !== 'false,false,true,true'
                        )
                            anota(dolents.fletxes, `${on}: ${amb.map(p => p.fletxes.length)} ${JSON.stringify(fl)}`);
                        // La drecera: la fila de la fórmula, amb a i b
                        const drecera = passos.find(p => /^Drecera/.test(p.text));
                        const filaD = drecera ? textPla(drecera.files.filter(Boolean).pop()) : '';
                        if (!/^\(a[+-]b\).*=a\^\(2\).*,a=.*,b=/.test(filaD))
                            anota(dolents.drecera, `${on}: sense la fila de la fórmula`);
                    } else {
                        factors++;
                        const no = /noéscapidentitatnotable/.test(textPla(fi[0]).replace(/\s+/g, ''));
                        if (no) noEs++;
                        if (no !== (ex.identitat === 'cap'))
                            anota(dolents.factor, `${on}: ${textPla(fi[0])} (${ex.identitat})`);
                        if (!no) {
                            const [, dreta] = tFi.split('=');
                            const forma = ex.identitat === 'sxd' ? /^\([^()]+\)\([^()]+\)$/ : /^\(.*\)\^\(2\)$/;
                            if (
                                !forma.test(dreta.replace(/\(\((\d+)\)\/\((\d+)\)\)/g, '$1/$2')) ||
                                !iguals(valors(dreta), enunciat)
                            )
                                anota(dolents.factor, `${on}: ${tFi}`);
                        }
                    }
                    yield {
                        on,
                        passos,
                        vista: () => passos,
                        files: R.files(ex),
                        ex,
                        completes: [...completes],
                        enunciat,
                    };
                }
    }
    /** Una fila és certa (vegeu la capçalera). */
    function veritat(fila, item) {
        const t = sensePunts(fila);
        if (/^\(a[+-]b\)/.test(t)) return ''; // la fórmula (amb a i b de lletres)
        if (t.startsWith('=')) {
            const c = t.slice(1);
            try {
                if (iguals(valors(c), item.enunciat)) return '';
            } catch (e) {
                /* a mig escriure */
            }
            if (
                item.completes.some(
                    x =>
                        x !== t &&
                        x.startsWith('=') &&
                        esPrincipi(c, x.slice(1)) &&
                        iguals(valors(x.slice(1)), item.enunciat)
                )
            )
                return '';
            return `${t} no és igual a l’enunciat`;
        }
        for (const tros of t.split(',')) {
            if (tros.includes('≠')) {
                const [x, y] = tros.split('≠');
                const parts = x.split('=');
                if (iguals(valors(parts[parts.length - 1]), valors(y))) return `${tros}: són iguals`;
                if (parts.length > 1 && !iguals(valors(parts[0]), valors(parts[1]))) return `${tros}: no és certa`;
                continue;
            }
            const parts = tros.split('=');
            if (parts.length > 1 && parts.some(p => !iguals(valors(p), valors(parts[0])))) return `${tros} no és certa`;
        }
        return '';
    }
    provaActivitat('identitats-notables', {
        exercicis: exercicis(),
        eines: w,
        text: true,
        veritat,
        maxPeces: 16,
        minExercicis: 1800,
    });
    const llista = l => l.join('\n      → ');
    ok('KaTeX dibuixa totes les files i les fórmules de les frases', !dolents.katex.length, llista(dolents.katex));
    ok('les frases són en segona persona', !dolents.plurals.length, llista(dolents.plurals));
    ok('l’última fila, ressaltada; a desenvolupar, reduïda i endreçada', !dolents.final.length, llista(dolents.final));
    ok(
        `desenvolupar (${desenv}): les quatre fletxes, una per pas, les del segon terme per sota`,
        desenv > 800 && !dolents.fletxes.length,
        llista(dolents.fletxes)
    );
    ok('desenvolupar: la drecera, la fila de la fórmula amb a i b', !dolents.drecera.length, llista(dolents.drecera));
    ok(
        `factoritzar (${factors}, ${noEs} no ho són): la identitat que toca, igual a l’enunciat, o «no és cap identitat notable»`,
        factors > 800 && noEs > 50 && !dolents.factor.length,
        llista(dolents.factor)
    );
}

// ─────────────────────────────────────────────────────────────────────────────
suite('3. El model no s’ho empassa tot');
{
    ok('(2x−5)² = 4x²−20x+25', iguals(valors('(2x-5)^(2)'), valors('4x^(2)-20x+25')));
    ok('(2x−5)² ≠ 4x²−10x+25', !iguals(valors('(2x-5)^(2)'), valors('4x^(2)-10x+25')));
    ok('(x+½)² = x²+x+¼', iguals(valors('(x+((1)/(2)))^(2)'), valors('x^(2)+x+((1)/(4))')));
    ok('esPrincipi: «4x^(2)-10x» de «4x^(2)-10x-10x+25»', esPrincipi('4x^(2)-10x', '4x^(2)-10x-10x+25'));
}

finish('TESTS DE LA PISSARRA D’IDENTITATS NOTABLES');
