/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/enters.test.js
 * ROL: Tests de «Nombres enters» (js/enters/math-engine.js) i de la seva «Resolució pas a pas»
 *      (js/enters/resolucio.js), amb les decisions del David (docs/pissarra/STATE.md decisió 26).
 * ARQUITECTURA:
 * - 1. Les expressions: generateExpression dona, per a cada pregunta, el tipus d'expressió
 *   (una suma, un producte, un producte i una suma, dos productes, tres termes), amb divisions
 *   exactes i els marges de nombres; generatePowerExpression, potències de base −5 a 5 (sense 0
 *   ni ±1) amb exponent 2 o 3, el −3² només al principi.
 * - 2. La pissarra: la bateria comuna (tests/pissarra-activitat.js) amb centenars d'expressions
 *   de cada nivell i casos límit (zeros, oposats, −3², restes de negatius), tancades i amb tot el
 *   detall obert. Un analitzador propi del TeX llegeix cada línia: les de l'expressió valen el
 *   resultat de l'enunciat; les igualtats del detall són certes; les de signe compleixen la regla.
 * - 3. Les decisions: l'operació marcada a la línia de dalt (B1), frases sense regles (B4), el
 *   parèntesi que cau (B3), la recta al nivell 1 (B5), «=» al davant (C1), el resultat ressaltat (C3),
 *   l'ordre (potències, · i :, + i −) i l'enllaç de l'activitat (D1).
 * - 4. Amb la Maryam, que no té «Vull més detall»: la bateria comuna, i que cada explicació digui el signe (nivells 1 i 2) o
 *   quina operació va primer (3 a 5).
 * ÚS: node tests/enters.test.js
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, suite, ok, eq, finish, loadModule } = require('./harness');

const w = loadModule(
    [
        'js/utils.js',
        'js/enters/math-engine.js',
        'js/enters/pistes.js',
        'js/enters/explicacions.js',
        'js/pissarra/formules.js',
        'js/pissarra/comprova.js',
        'js/enters/resolucio.js',
    ],
    { seed: 20261128 }
);
const { generateExpression, generatePowerExpression, passosEN, valorExpressio, ResolucioEN: R } = w;
const katex = require(path.join(ROOT, 'vendor/katex-0.16.47/katex.min.js'));
const katexOk = tex => !/katex-error|cc0000/.test(katex.renderToString(tex, { throwOnError: false, strict: 'ignore' }));

// ── Un analitzador propi del TeX d'una línia ──

/** Treu \htmlData{…}{x} → x i \mathbin{x}, \mathrel{x} → x (amb claus equilibrades). */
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
        .replace(/\\cdot/g, '·')
        .replace(/\\to/g, '→')
        .replace(/\s+/g, '');
}
/** El valor d'una expressió (potències, menys unari, · i :, + i −); NaN si no s'entén o una divisió no és exacta. */
function valor(text) {
    let i = 0;
    const t = text;
    const num = () => {
        const m = t.slice(i).match(/^\d+/);
        if (!m) throw 0;
        i += m[0].length;
        return Number(m[0]);
    };
    function atom() {
        if (t[i] === '(') {
            i++;
            const v = expr();
            if (t[i++] !== ')') throw 0;
            return v;
        }
        return num();
    }
    function pot() {
        let v = atom();
        if (t.startsWith('^{', i)) {
            i += 2;
            const e = num();
            if (t[i++] !== '}') throw 0;
            v = v ** e;
        }
        return v;
    }
    function unari() {
        if (t[i] === '-') return (i++, -unari());
        return pot();
    }
    function terme() {
        let v = unari();
        while (t[i] === '·' || t[i] === ':') {
            const o = t[i++];
            const b = unari();
            if (o === ':' && (b === 0 || v % b)) throw 0;
            v = o === '·' ? v * b : v / b;
        }
        return v;
    }
    function expr() {
        let v = terme();
        while (t[i] === '+' || t[i] === '-') v = t[i++] === '+' ? v + terme() : v - terme();
        return v;
    }
    try {
        const v = expr();
        return i === t.length ? v : NaN;
    } catch {
        return NaN;
    }
}
const valorEx = ex =>
    valor(
        ex.tokens
            .map((t, i) =>
                t.type === 'op'
                    ? t.val
                    : t.type === 'pow'
                      ? t.fora
                          ? `-${t.base}^{${t.exp}}`
                          : `(${t.base})^{${t.exp}}`
                      : `(${t.val})`
            )
            .join('')
    );

/** Les línies d'una fila: el TeX pla, o la recta (data-eq). */
const linies = fila => {
    if (!fila) return [];
    if (fila.startsWith('<svg')) return ['recta:' + (fila.match(/data-eq="([^"]*)"/) || [])[1]];
    return [pla(fila)];
};
function veritat(l, ex) {
    if (l.startsWith('recta:')) {
        const [as, r] = l.slice(6).split('=');
        const [a, s] = as.split(/\+(?=-?\d)/).map(Number);
        return a + s === Number(r) ? '' : `${l}: el salt no arriba al resultat`;
    }
    if (l.includes('→')) {
        const [esq, r] = l.split('→');
        let m;
        if ((m = esq.match(/^\(([+-])\)([·:])\(([+-])\)$/)))
            return (m[1] === m[3] ? '+' : '-') === r ? '' : `${l}: regla dels signes`;
        if ((m = esq.match(/^\(([+-])\)\(([+-])\)$/))) return m[1] === m[2] && m[1] === r ? '' : `${l}: mateix signe`;
        if ((m = esq.match(/^\(([+-])\)\^\{(\d)\}$/)))
            return (m[1] === '-' && +m[2] % 2 ? '-' : '+') === r ? '' : `${l}: signe de la potència`;
        if (/^-\(\+\)\^\{\d\}$/.test(esq)) return r === '-' ? '' : `${l}: el menys de fora`;
        if ((m = esq.match(/^(\d+)>(\d+)$/))) return +m[1] > +m[2] ? '' : `${l}: no és més gran`;
        return `no s'entén ${l}`;
    }
    const v0 = valorEx(ex.ex || ex);
    if (l.startsWith('=')) return valor(l.slice(1)) === v0 ? '' : `${l}: no val ${v0}`;
    const parts = l.split('=');
    if (parts.length > 1) {
        const vs = parts.map(valor);
        return vs.every(v => v === vs[0] && !Number.isNaN(v)) ? '' : `${l}: ${vs.join(' ≠ ')}`;
    }
    if (/^-?\d+$/.test(l)) return ''; // el resultat d'un subpas (0, −8…)
    return valor(l) === v0 ? '' : `${l}: l'enunciat no val ${v0}`;
}

suite('1. Les expressions (math-engine.js)');
{
    const mal = [];
    const tipus = toks => toks.map(t => (t.type === 'op' ? t.val : 'n')).join('');
    const esperat = q =>
        q === 0
            ? /^n[+-]n$/
            : q === 1
              ? /^n[·:]n$/
              : q <= 4
                ? /^(n[·:]n[+-]n|n[+-]n[·:]n)$/
                : q <= 7
                  ? /^n[·:]n[+-]n[·:]n$/
                  : null;
    for (let q = 0; q < 10; q++)
        for (let i = 0; i < 800; i++) {
            const toks = generateExpression(q);
            const tp = tipus(toks);
            const re = esperat(q);
            if (re && !re.test(tp)) mal.push(`${q}: ${tp}`);
            if (q >= 8 && (toks.filter(t => t.type === 'op' && /[·:]/.test(t.val)).length !== 2 || toks.length !== 9))
                mal.push(`${q}: ${tp}`);
            for (let j = 1; j < toks.length; j += 2)
                if (toks[j].val === ':' && toks[j - 1].val % toks[j + 1].val) mal.push(`${q}: divisió no exacta`);
        }
    ok(
        'generateExpression: el tipus d’expressió de cada pregunta i divisions exactes',
        !mal.length,
        mal.slice(0, 5).join('; ')
    );
    const malP = [];
    let fora = 0;
    for (let i = 0; i < 3000; i++) {
        for (const toks of [generatePowerExpression(false), generatePowerExpression(true)]) {
            toks.forEach((t, j) => {
                if (t.type !== 'pow') return;
                if (Math.abs(t.base) < 2 || Math.abs(t.base) > 5 || ![2, 3].includes(t.exp))
                    malP.push(JSON.stringify(t));
                if (t.fora) (fora++, j !== 0 && malP.push('−3² al mig'));
            });
        }
    }
    ok(
        'generatePowerExpression: base de −5 a 5 (sense 0 ni ±1), exponent 2 o 3, −3² només al principi',
        !malP.length,
        malP.slice(0, 3).join('; ')
    );
    ok('hi surt el −3² (el menys fora)', fora > 300);
}

suite('2. Resolució pas a pas (resolucio.html?activitat=enters): la pissarra');
const T = (...xs) =>
    xs.map(x => (typeof x === 'number' ? { type: 'num', val: x } : typeof x === 'string' ? { type: 'op', val: x } : x));
const pw = (base, exp, fora = false) => ({ type: 'pow', base, exp, fora });
const exercicis = [];
for (let nivell = 1; nivell <= 7; nivell++) for (let i = 0; i < 250; i++) exercicis.push(R.exercici(nivell));
const LIMITS = [
    { nivell: 5, tokens: T(-3, '·', 4, '-', -20, ':', 5) },
    { nivell: 1, tokens: T(-7, '-', -12) },
    { nivell: 1, tokens: T(5, '+', -5) },
    { nivell: 1, tokens: T(0, '-', 9) },
    { nivell: 1, tokens: T(-4, '+', 0) },
    { nivell: 2, tokens: T(0, '·', -3) },
    { nivell: 2, tokens: T(0, ':', -3) },
    { nivell: 6, tokens: [pw(3, 2, true)] },
    { nivell: 6, tokens: [pw(-3, 2)] },
    { nivell: 6, tokens: [pw(-2, 3)] },
    { nivell: 7, tokens: [pw(-2, 3), ...T('+', 4, '·', -3)] },
    { nivell: 7, tokens: [...T(6, '-'), pw(-2, 2)] },
];
exercicis.push(...LIMITS);
const dolents = { katex: [], plurals: [], final: [], b1: [], b4: [], c1: [], ordre: [], frase: [] };
const anota = (l, t) => l.length < 5 && l.push(t);
{
    const { provaActivitat } = require('./pissarra-activitat');
    function* generador() {
        for (const ex of exercicis) {
            const vista = ({ oberts }) => R.passos(ex, { oberts });
            const passos = R.passos(ex);
            yield {
                on: JSON.stringify(ex.tokens.map(t => t.val ?? `${t.fora ? '-' : ''}(${t.base})^${t.exp}`)),
                passos,
                vista,
                ex,
                files: R.files(ex),
            };
            const tots = vista({ oberts: new Set(passos.filter(p => p.teDetall).map(p => p.id)) });
            for (const p of [...passos, ...tots]) {
                for (const f of (p.text.match(/\$[^$]*\$/g) || []).map(t => t.slice(1, -1)))
                    if (!katexOk(f)) anota(dolents.katex, f);
                if (/\b(calculem|fem|tenim|traiem|sumem|restem)\b/i.test(p.text)) anota(dolents.plurals, p.text);
            }
            // B2: la frase del subpas del signe diu el mateix que la seva línia («… positiu» ↔ «→ +»)
            for (const p of tots) {
                const m = p.text.match(/el resultat és (positiu|negatiu)/);
                if (!m) continue;
                const l = pla(p.files[p.files.findLastIndex((f, i) => f && !/objectiu/.test(p.classes[i]))]); // sense la línia gris
                if (!l.endsWith('→' + (m[1] === 'positiu' ? '+' : '-'))) anota(dolents.frase, `${p.text} ↔ ${l}`);
            }
            const ultim = passos[passos.length - 1];
            const fila = ultim.files.findLastIndex(f => f);
            if (!/\bfinal\b/.test(ultim.classes[fila])) anota(dolents.final, JSON.stringify(ex.tokens));
            // B1: a cada pas que escriu una línia, la de dalt té l'operació marcada
            for (let i = 1; i < passos.length; i++) {
                const n = passos[i].files.findLastIndex(f => f);
                if (!/marca=actual/.test(passos[i].files[n - 1]))
                    anota(dolents.b1, `${JSON.stringify(ex.tokens)}, pas ${i + 1}`);
            }
            // B4: les frases dels passos tancats no diuen la regla
            for (const p of passos) if (/signe|guanya|valors/i.test(p.text)) anota(dolents.b4, p.text);
            // C1: les línies a partir de la segona comencen amb «=»
            passos[passos.length - 1].files.forEach((f, i) => {
                if (f && i > 0 && !pla(f).startsWith('=')) anota(dolents.c1, pla(f));
            });
            // L'ordre: cap suma o resta mentre quedin potències, productes o divisions
            for (let i = 1; i < passos.length; i++) {
                const t = passos[i].text;
                const abans = pla(passos[i - 1].files[passos[i - 1].files.findLastIndex(f => f)]);
                if (/^Calcula \$-?\d+ [+-]/.test(t) && /[·:^]/.test(abans)) anota(dolents.ordre, `${abans} → ${t}`);
            }
        }
    }
    provaActivitat('enters', { exercicis: generador(), eines: w, linies, veritat, maxPeces: 4, minExercicis: 1700 });
    const llista = l => l.join('\n      → ');
    ok('KaTeX dibuixa les fórmules de les frases', !dolents.katex.length, llista(dolents.katex));
    ok('les frases són en segona persona', !dolents.plurals.length, llista(dolents.plurals));
    ok('C3: l’última línia (el resultat) és ressaltada', !dolents.final.length, llista(dolents.final));
    ok('B1: l’operació que es fa queda marcada a la línia de dalt', !dolents.b1.length, llista(dolents.b1));
    ok('B4: les frases dels passos no diuen la regla (només el detall)', !dolents.b4.length, llista(dolents.b4));
    ok('C1: les línies, a partir de la segona, comencen amb «=»', !dolents.c1.length, llista(dolents.c1));
    ok('l’ordre: potències, multiplicacions i divisions, sumes i restes', !dolents.ordre.length, llista(dolents.ordre));
    ok('B2: la frase del signe diu el mateix que la línia del signe', !dolents.frase.length, llista(dolents.frase));
}

suite('3. Les decisions del David (28/11/2026)');
{
    const ps = R.passos(LIMITS[0]);
    eq(
        'el guió de −3 · 4 − (−20) : 5',
        ps.map(p => p.text).join(' | '),
        'Calcula aquesta expressió: $-3 \\cdot 4 - (-20) : 5$. | Calcula $-3 \\cdot 4 = -12$. | Calcula $-20 : 5 = -4$. | Treu el parèntesi: $-(-4) = +4$. | Calcula $-12 + 4 = -8$. Aquest és el resultat.'
    );
    const recta = R.passos(LIMITS[1], { oberts: new Set(['3']) }); // el pas 2 treu el parèntesi
    ok(
        'B5: al nivell 1, el detall comença amb la recta numèrica',
        recta.some(p => p.files.some(f => f.startsWith('<svg class="jp-en-recta"')))
    );
    const n3 = R.passos({ nivell: 3, tokens: T(-3, '·', 4, '+', 9) }, { oberts: new Set(['2', '3']) });
    ok('B5: als altres nivells, sense recta', !n3.some(p => p.files.some(f => f.startsWith('<svg'))));
    const menys = R.passos(LIMITS[7], { oberts: new Set(['2']) });
    ok(
        '−3² = −9: el detall diu que el menys és fora',
        menys.some(p => /El menys és fora de la potència/.test(p.text)) && /= -9\$/.test(R.passos(LIMITS[7])[1].text)
    );
    eq(
        '6 − (−2)²: primer la potència, després la resta',
        R.passos(LIMITS[11])
            .map(p => p.text.split('$')[1])
            .slice(1)
            .join(' | '),
        '(-2)^{2} = 4 | 6 - 4 = 2'
    );
    const js = fs.readFileSync(path.join(ROOT, 'js/enters/enters.js'), 'utf8');
    const html = fs.readFileSync(path.join(ROOT, 'enters.html'), 'utf8');
    ok(
        'D1: l’activitat hi enllaça amb el nivell de la pregunta i fa servir el generador compartit',
        /id="mira-com"/.test(html) &&
            /resolucio\.html\?activitat=enters&nivell=\$\{nivell\}/.test(js) &&
            /from '\.\/math-engine\.js'/.test(js) &&
            !/function generateExpression/.test(js)
    );
}

suite('4. Amb la Maryam: l’explicació, sense «Vull més detall»');
{
    const { provaActivitat } = require('./pissarra-activitat');
    const seus = exercicis.filter(e => e.nivell <= 5);
    const textos = ex => R.passos(ex, { maryam: true }).map(p => p.text);
    provaActivitat('enters amb la Maryam', {
        exercicis: seus.map(ex => ({
            on: JSON.stringify(ex.tokens.map(t => t.val)),
            passos: R.passos(ex, { maryam: true }),
            ex,
            files: R.files(ex),
        })),
        eines: w,
        linies,
        veritat,
        maxPeces: 4,
        minExercicis: 1250,
    });
    const ultim = ex => R.passos(ex, { maryam: true }).at(-1);
    ok(
        'l’última línia és el resultat, i fins llavors no es veu',
        seus.every(ex => {
            const u = ultim(ex);
            const fila = u.files.findLastIndex(f => f);
            return pla(u.files[fila]) === `=${valorEx(ex)}` && /\bfinal\b/.test(u.classes[fila]);
        }) && !seus.some(ex => R.passos(ex, { maryam: true }).some(p => /objectiu/.test(p.classes.join(' '))))
    );
    const rar = ex => ex.tokens.some(t => t.val === 0) || valorEx(ex) === 0; // amb un 0, no cal la regla
    ok(
        'una sola operació: sempre explica el signe, i a les sumes, amb la recta',
        seus
            .filter(e => e.nivell <= 2 && !rar(e))
            .every(
                ex =>
                    textos(ex).some(t => /signes?.*: .*el resultat és (positiu|negatiu)\.$/i.test(t)) &&
                    (ex.nivell === 2 || textos(ex).some(t => t.startsWith('A la recta numèrica: ')))
            )
    );
    ok(
        'més d’una: la frase diu quina va primer',
        seus.filter(e => e.nivell > 2).every(ex => /^Primer, (la|les) (multiplicaci|divisi)/.test(textos(ex)[1]))
    );
    eq(
        'el guió de −9 + 4',
        textos({ nivell: 1, tokens: T(-9, '+', 4) }).join(' | '),
        'Calcula aquesta expressió: $-9 + 4$. | A la recta numèrica: surts del −9 i avances 4 cap a la dreta. | Els signes són diferents, i guanya el −9: sabem que el resultat és negatiu. | Resta els valors: $9 - 4 = 5$. | Surt −5.'
    );
    eq(
        'el de 2 · (−6) − 12 : 4',
        textos({ nivell: 4, tokens: T(2, '·', -6, '-', 12, ':', 4) }).join(' | '),
        'Calcula aquesta expressió: $2 \\cdot (-6) - 12 : 4$. | Primer, la multiplicació i la divisió: $2 \\cdot (-6) = -12$. | I també, $12 : 4 = 3$. | Calcula $-12 - 3 = -15$. Aquest és el resultat.'
    );
    ok(
        'els passos es numeren seguits, i cap no té res per plegar',
        seus.every(ex =>
            R.passos(ex, { maryam: true }).every(
                (p, i) => p.id === String(i + 1) && !p.pare && (i === 0 || !p.teDetall || ex.nivell > 2)
            )
        )
    );
    ok(
        'sense la Maryam, la pissarra de sempre',
        R.passos({ nivell: 3, tokens: T(6, '+', 2, '·', -4) })[1].text === 'Calcula $2 \\cdot (-4) = -8$.'
    );
    // les mateixes frases, als exercicis que ja surten mig fets (enters.js, posaExpressio)
    ok(
        'passosEN: les operacions en el mateix ordre, i el resultat',
        seus.every(ex => {
            const ps = passosEN(ex.tokens);
            const primeres = textos(ex).filter(t => /^(Primer|I també)/.test(t)).length;
            return (
                ps.at(-1).r === valorExpressio(ex.tokens) &&
                ps.length === (ex.tokens.length - 1) / 2 &&
                ps.every((p, i) => p.tokens.length === ex.tokens.length - 2 * (i + 1)) &&
                ps.filter(p => /^(Primer|I també)/.test(p.frase)).length === primeres
            );
        })
    );
    eq(
        'passosEN de 5 · 2 + 3 · (−4) − 6 (~, un espai dur: en un mòbil, cap operació no queda partida en dues línies)',
        passosEN(T(5, '·', 2, '+', 3, '·', -4, '-', 6))
            .map(p => p.frase.replace(/\u00a0/g, '~'))
            .join(' | '),
        'Primer, les multiplicacions: 5~·~2~=~10. | I també, 3~·~(−4)~=~−12. | Calcula 10~+~(−12)~=~−2. | Calcula −2~−~6~=~−8.'
    );
}

finish('TESTS DE NOMBRES ENTERS');
