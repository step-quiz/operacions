/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/potencies-pissarra.test.js
 * ROL: Tests de la «Resolució pas a pas» de «Potències» (js/potencies/resolucio.js) i del mòdul
 *      compartit dels reptes 1–3 (js/potencies/math-engine.js), amb les decisions del David
 *      (docs/pissarra/STATE.md decisió 27). Els de l'activitat són a tests/potencies.test.js.
 * ARQUITECTURA:
 * - 1. Els generadors compartits: genRepte1 amb el tipus triat, genRepte2, genRepte3.
 * - 2. La pissarra: la bateria comuna (tests/pissarra-activitat.js) amb centenars d'exercicis de cada
 *   nivell, tancats i amb tot el detall obert. Un traductor propi del TeX a nombres comprova cada
 *   línia: les de l'expressió (i els factors del detall) valen el mateix que l'enunciat, les cadenes
 *   d'igualtats són certes, les línies de signe compleixen la regla i la fila de xifres manté el
 *   valor del nombre (la coma moguda per la potència de 10).
 * - 3. Les decisions: s'acaba a la potència (B4); base i exponent marcats i l'oposat en un pas propi
 *   (C1); tants salts de la coma com diu l'exponent, amb zoom fins al final (D1); tres o quatre passos
 *   a les operacions en notació científica (D2); KaTeX, segona persona, el resultat ressaltat, l'enllaç.
 * ÚS: node tests/potencies-pissarra.test.js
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
        'js/potencies/math-engine.js',
        'js/potencies/reptes-nous.js',
        'js/pissarra/formules.js',
        'js/pissarra/comprova.js',
        'js/potencies/resolucio.js',
    ],
    { seed: 20261128 }
);
const { genRepte1, genRepte2, genRepte3, ResolucioPT: R } = w;
const katex = require(path.join(ROOT, 'vendor/katex-0.16.11/katex.min.js'));
const katexOk = tex => !/katex-error|cc0000/.test(katex.renderToString(tex, { throwOnError: false, strict: 'ignore' }));

// ── Del TeX a nombres ──

/** Treu les claus i les marques: \htmlData{…}{x} → x, \mathbin{x}, \mathrel{x} → x. */
function pla(tex) {
    let s = tex;
    for (;;) {
        const m = s.match(/\\(htmlData\{[^}]*\}|mathbin|mathrel)\{/);
        if (!m) break;
        const ini = m.index + m[0].length;
        let d = 1,
            i = ini;
        for (; i < s.length && d; i++) d += s[i] === '{' ? 1 : s[i] === '}' ? -1 : 0;
        s = s.slice(0, m.index) + s.slice(ini, i - 1) + s.slice(i);
    }
    return s
        .replace(/\\to/g, '→')
        .replace(/\\left|\\right/g, '')
        .replace(/\\,/g, '')
        .replace(/\s+/g, '');
}
/** El contingut d'unes claus que comencen a i (s[i] === '{'): [contingut, posició després]. */
function claus(s, i) {
    let d = 0;
    for (let j = i; j < s.length; j++) {
        d += s[j] === '{' ? 1 : s[j] === '}' ? -1 : 0;
        if (!d) return [s.slice(i + 1, j), j + 1];
    }
    throw new Error('claus');
}
/** TeX (pla) → expressió de JS: pw(base, exp), fraccions, {,} decimal, · i :; a = 2, x = 3. */
function js(s) {
    let out = '';
    for (let i = 0; i < s.length;) {
        if (s.startsWith('\\dfrac', i) || s.startsWith('\\tfrac', i)) {
            const [n, j] = claus(s, i + 6);
            const [d, k] = claus(s, j);
            out += `((${js(n)})/(${js(d)}))`;
            i = k;
        } else if (s.startsWith('\\cancel', i)) {
            const [c, j] = claus(s, i + 7);
            out += `(${js(c)})`;
            i = j;
        } else if (s.startsWith('{,}', i)) ((out += '.'), (i += 3));
        else if (s.startsWith('\\cdot', i)) ((out += '*'), (i += 5));
        else if (s[i] === '{') {
            const [c, j] = claus(s, i);
            if (s[j] === '^') {
                const [e, k] = claus(s, j + 1);
                out += `pw(${js(c)},${js(e)})`;
                i = k;
            } else ((out += `(${js(c)})`), (i = j));
        } else if (s[i] === '^') {
            // x^{e} sense claus a la base: la base és el darrer nombre o parèntesi
            const [e, k] = claus(s, i + 1);
            const m = out.match(/(\d+(\.\d+)?|\([^()]*\)|[ax])$/);
            out = out.slice(0, out.length - m[0].length) + `pw(${m[0]},${js(e)})`;
            i = k;
        } else if (s[i] === ':') ((out += '/'), i++);
        else ((out += s[i]), i++);
    }
    return out;
}
function valor(s) {
    try {
        const v = Function('pw', 'a', 'x', `"use strict"; return (${js(s)});`)((b, e) => b ** e, 2, 3);
        return typeof v === 'number' && Number.isFinite(v) ? v : NaN;
    } catch {
        return NaN;
    }
}
const iguals = (x, y) => Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x), Math.abs(y));

const linies = fila => {
    if (!fila) return [];
    if (fila.startsWith('<svg')) return ['xifres:' + (fila.match(/data-eq="([^"]*)"/) || [])[1]];
    return [pla(fila)];
};
const num = (ds, coma) => Number(ds.slice(0, coma).join('') + '.' + ds.slice(coma).join(''));
function veritat(l, item) {
    const ex = item.ex || item;
    if (l.startsWith('xifres:')) {
        const [ds, coma, inici] = l.slice(7).split('|');
        const xs = [...ds];
        return iguals(num(xs, +coma) * 10 ** (+inici - +coma), num(xs, +inici))
            ? ''
            : `${l}: la coma moguda no manté el valor`;
    }
    if (l.includes('→')) {
        const [esq, r] = l.split('→');
        const m = esq.match(/^\{\(([+-])\)\}\^\{(\d)\}$/);
        if (!m) return `no s'entén ${l}`;
        return (m[1] === '-' && +m[2] % 2 ? '-' : '+') === r ? '' : `${l}: signe de la potència`;
    }
    const v0 = valor(pla(item.passos[0].files[0]));
    if (Number.isNaN(v0)) return `l'enunciat no s'entén: ${pla(item.passos[0].files[0])}`;
    if (l.startsWith('=')) return iguals(valor(l.slice(1)), v0) ? '' : `${l}: no val ${v0}`;
    const parts = l.split('=');
    if (parts.length > 1) {
        const vs = parts.map(valor);
        return vs.every(v => iguals(v, vs[0])) ? '' : `${l}: ${vs.join(' ≠ ')}`;
    }
    void ex;
    return iguals(valor(l), v0) ? '' : `${l}: no val ${v0}`;
}

suite('1. Els generadors compartits (math-engine.js)');
{
    const mal = [];
    for (const t of ['prod', 'quot', 'powpow'])
        for (let i = 0; i < 500; i++) if (genRepte1(0, t).type !== t) mal.push(t);
    ok('genRepte1 fa el tipus triat', !mal.length);
    let tipus = new Set();
    for (let i = 0; i < 400; i++) tipus.add(genRepte1(i % 5).type);
    ok('genRepte1 sense tipus: tots tres', tipus.size === 3);
    const r2 = Array.from({ length: 8 }, (_, i) => genRepte2(i));
    ok(
        'genRepte2: els quatre casos en cada tanda de quatre',
        new Set(r2.slice(0, 4).map(p => `${p.hasParen}${p.isEven}`)).size === 4
    );
    const r3 = Array.from({ length: 4 }, (_, i) => genRepte3(i).dir);
    eq('genRepte3: alterna de nombre a notació i al revés', r3.join(' '), 'to_sci from_sci to_sci from_sci');
}

suite('2. Resolució pas a pas (resolucio.html?activitat=potencies): la pissarra');
const exercicis = [];
for (let nivell = 1; nivell <= 7; nivell++) for (let i = 0; i < 220; i++) exercicis.push(R.exercici(nivell));
exercicis.push(
    { nivell: 4, p: { base: 3, exp: 5, forma: 'fora' } },
    { nivell: 4, p: { base: 3, exp: 5, forma: 'dobl' } },
    { nivell: 4, p: { base: 2, exp: 4, forma: 'par' } }
);
const dolents = { katex: [], plurals: [], final: [], b4: [], c1: [], d1: [], d2: [] };
const anota = (l, t) => l.length < 5 && l.push(t);
{
    const { provaActivitat } = require('./pissarra-activitat');
    function* generador() {
        for (const ex of exercicis) {
            const vista = ({ oberts }) => R.passos(ex, { oberts });
            const passos = R.passos(ex);
            yield { on: `nivell ${ex.nivell}: ${pla(passos[0].files[0])}`, passos, vista, ex, files: R.files(ex) };
            const tots = vista({ oberts: new Set(passos.filter(p => p.teDetall).map(p => p.id)) });
            for (const p of [...passos, ...tots]) {
                for (const f of (p.text.match(/\$[^$]*\$/g) || []).map(t => t.slice(1, -1)))
                    if (!katexOk(f)) anota(dolents.katex, f);
                if (/\b(calculem|fem|tenim|sumem|restem|movem|escrivim)\b/i.test(p.text))
                    anota(dolents.plurals, p.text);
            }
            const ultim = passos[passos.length - 1];
            const fila = ultim.files.findLastIndex(f => f);
            if (!/\bfinal\b/.test(ultim.classes[fila])) anota(dolents.final, pla(passos[0].files[0]));
            // B4: les propietats s'acaben a la potència
            if (ex.nivell <= 3 && !/^=\{\w+\}\^\{-?\d+\}$/.test(pla(ultim.files[fila])))
                anota(dolents.b4, pla(ultim.files[fila]));
            // C1: el pas 2 marca la base i l'exponent (i el menys de l'oposat); l'oposat, en un pas propi
            if (ex.nivell === 4) {
                const f2 = passos[1].files[0];
                const op = ex.p.forma !== 'par';
                if (!/marca=cami0/.test(f2) || !/marca=cami1/.test(f2) || op !== /marca=menys/.test(f2))
                    anota(dolents.c1, pla(f2));
                if (op && !/^L'oposat de/.test(ultim.text)) anota(dolents.c1, ultim.text);
            }
            // D1: tants salts com diu l'exponent; la fila gran fins al final, i normal al final
            if (ex.nivell === 5) {
                const salts = passos.filter(p => /^Mou la coma/.test(p.text)).length;
                if (salts !== Math.abs(ex.p.exp)) anota(dolents.d1, `${pla(passos[0].files[0])}: ${salts} salts`);
                const gran = passos.slice(1, -1).every(p => p.files.some(f => /jp-pt-gran/.test(f)));
                if (!gran || ultim.files.some(f => /jp-pt-gran/.test(f)))
                    anota(dolents.d1, `${pla(passos[0].files[0])}: el zoom`);
            }
            // D2: tres o quatre passos (enunciat, mantisses, exponents i, si cal, l'ajust)
            if (ex.nivell === 7 && ![3, 4].includes(passos.length)) anota(dolents.d2, `${passos.length} passos`);
        }
    }
    provaActivitat('potencies', {
        exercicis: generador(),
        eines: w,
        linies,
        veritat,
        maxPeces: 12,
        minExercicis: 1500,
    });
    const llista = l => l.join('\n      → ');
    ok('KaTeX dibuixa les fórmules de les frases', !dolents.katex.length, llista(dolents.katex));
    ok('les frases són en segona persona', !dolents.plurals.length, llista(dolents.plurals));
    ok('l’última línia (el resultat) és ressaltada', !dolents.final.length, llista(dolents.final));
    ok('B4: les propietats s’acaben a la potència', !dolents.b4.length, llista(dolents.b4));
    ok(
        'C1: base i exponent marcats, el menys de l’oposat, i l’oposat en un pas propi',
        !dolents.c1.length,
        llista(dolents.c1)
    );
    ok('D1: tants salts de la coma com diu l’exponent, amb zoom fins al final', !dolents.d1.length, llista(dolents.d1));
    ok('D2: les operacions en notació científica, en tres o quatre passos', !dolents.d2.length, llista(dolents.d2));
}

suite('3. Les decisions del David (28/11/2026)');
{
    const fora = R.passos({ nivell: 4, p: { base: 3, exp: 5, forma: 'fora' } });
    eq('−3⁵: la base és 3', fora[1].text.split('.')[0], "La base és $3$ i l'exponent, $5$");
    const dobl = R.passos({ nivell: 4, p: { base: 3, exp: 5, forma: 'dobl' } });
    eq(
        '−(−3)⁵: la base és −3 i l’oposat de −243 és 243',
        [dobl[1].text.split('.')[0], dobl[dobl.length - 1].text].join(' | '),
        "La base és $-3$ i l'exponent, $5$ | L'oposat de $-243$ és $243$."
    );
    const prod = R.passos({ nivell: 1, p: { type: 'prod', base: 2, m: 3, n: 4 } }, { oberts: new Set(['2']) });
    ok(
        'B2: el detall del producte escriu els factors',
        prod.some(p => /Escriu els factors/.test(p.text))
    );
    const quot = R.passos({ nivell: 2, p: { type: 'quot', base: 2, m: 6, n: 2 } }, { oberts: new Set(['2']) });
    ok(
        'B2, B3: el detall del quocient tatxa els factors d’una fracció',
        quot.some(p => p.files.some(f => /\\cancel/.test(f) && /\\dfrac/.test(f)))
    );
    const js2 = fs.readFileSync(path.join(ROOT, 'js/potencies/potencies.js'), 'utf8');
    const html = fs.readFileSync(path.join(ROOT, 'potencies.html'), 'utf8');
    ok(
        'F2: l’activitat hi enllaça amb el nivell del repte i fa servir el generador compartit',
        /id="mira-com"/.test(html) &&
            /resolucio\.html\?activitat=potencies&nivell=\$\{nivell\}/.test(js2) &&
            /from '\.\/math-engine\.js'/.test(js2) &&
            !/function genRepte1/.test(js2)
    );
}

finish('TESTS DE LA PISSARRA DE POTÈNCIES');
