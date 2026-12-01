/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/recta-pissarra.test.js
 * ROL: La «Resolució pas a pas» de «La recta» (js/recta/resolucio.js, decisió 36): la bateria comuna
 *      (tests/pissarra-activitat.js) amb un model independent, i l'enllaç de l'activitat.
 * ARQUITECTURA:
 * - Model: m i n de cada exercici es comproven aquí (A i B són de la recta, amb coordenades enteres; el nivell 2
 *   té el pendent fraccionari). Cada fila TeX (text pla de comprova.js textPla) s'avalua amb m, n, Δx, Δy i un
 *   punt (x, y) de la recta substituïts: tots els membres separats per «=» són iguals. Les files
 *   «x = a ⇒ y = …» s'avaluen amb aquesta x i y = m·a + n.
 * - Paraules del David: «increment», mai «triangle del pendent» (comprovat a les frases).
 * - La quadrícula: les fletxes Δx i Δy amb clau, i al final la recta dibuixada i Q(0, n) (nivells 1–3).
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
        'js/passos/quadricula.js',
        'js/recta/strings.js',
        'js/recta/math-engine.js',
        'js/pissarra/formules.js',
        'js/pissarra/comprova.js',
        'js/recta/resolucio.js',
    ],
    { seed: 20261201 }
);
const { ResolucioRC: R, textPla } = w;
const katex = require(path.join(ROOT, 'vendor/katex-0.16.11/katex.min.js'));
const katexOk = tex =>
    !/katex-error/.test(
        katex.renderToString(tex, { throwOnError: false, strict: 'ignore', trust: c => c.command === '\\htmlData' })
    );
const num = v => (Array.isArray(v) ? v[0] / v[1] : v);

function avalua(expr, vars) {
    let js = expr
        .replace(/Δy/g, `(${vars.dy})`)
        .replace(/Δx/g, `(${vars.dx})`)
        .replace(/(\d|\))([xymn])/g, '$1*$2')
        .replace(/\b([xymn])\b/g, (_, l) => `(${vars[l]})`);
    if (!/^[\d.+\-*/() ]+$/.test(js)) throw new Error(`no s'entén «${expr}»`);
    return Function(`return (${js});`)();
}

suite('1. Els nivells i l’activitat');
{
    eq('quatre nivells', R.NIVELLS.join(), '1,2,3,4');
    eq('un tipus per nivell', R.NIVELLS.map(n => R.exercici(n).tipus).join(), 'dosPunts,dosPunts,llegir,dibuixar');
    const act = fs.readFileSync(path.join(ROOT, 'js/recta/recta.js'), 'utf8');
    ok('l’activitat hi enllaça («Mira com es resol»)', /resolucio\.html\?activitat=recta&nivell=\$\{n\}/.test(act));
    ok('«classificar» no hi enllaça', /\{ dosPunts: nivell === 1 \? 1 : 2, llegir: 3, dibuixar: 4 \}/.test(act));
}

suite('2. La pissarra de cada exercici (bateria comuna i model independent)');
{
    const { provaActivitat } = require('./pissarra-activitat');
    const PLURAL = /\b(calculem|fem|tenim|sabem|substituïm|aïllem|dibuixem|situem|llegim)\b/i;
    const dolents = { katex: [], plurals: [], paraules: [], dades: [], quadricula: [], final: [] };
    const anota = (l, t) => l.length < 5 && l.push(t);
    function* exercicis() {
        for (const nivell of R.NIVELLS)
            for (let k = 0; k < 500; k++) {
                const ex = R.exercici(nivell);
                const m = num(ex.m),
                    n = num(ex.n);
                const on = `nivell ${nivell}, ${JSON.stringify(ex)}`;
                if (ex.tipus === 'dosPunts') {
                    const okP = ([x, y]) =>
                        Number.isInteger(x) && Number.isInteger(y) && Math.abs(m * x + n - y) < 1e-9;
                    if (!okP(ex.A) || !okP(ex.B) || ex.A[0] >= ex.B[0]) anota(dolents.dades, on);
                    if ((nivell === 2) === Number.isInteger(m)) anota(dolents.dades, `${on}: pendent`);
                }
                const passos = R.passos(ex);
                if (k < 30)
                    for (const p of passos) {
                        for (const f of p.files.filter(f => f && !f.startsWith('<')))
                            if (!katexOk(f)) anota(dolents.katex, `${on}: ${f}`);
                        for (const mm of p.text.matchAll(/\$([^$]+)\$/g))
                            if (!katexOk(mm[1])) anota(dolents.katex, `${on}: ${mm[1]}`);
                        if (PLURAL.test(p.text)) anota(dolents.plurals, `${on}: «${p.text}»`);
                        if (/triangle/i.test(p.text)) anota(dolents.paraules, `${on}: «${p.text}»`);
                    }
                const textos = passos.map(p => p.text).join(' ');
                if (
                    ex.tipus !== 'dibuixar' &&
                    !/quocient entre l’increment de \$y\$ i l’increment de \$x\$/.test(textos)
                )
                    anota(dolents.paraules, `${on}: no diu «quocient d'increments»`);
                // La quadrícula: les fletxes amb clau en algun pas; al final, la recta (i Q, als nivells 1–3)
                const svgs = passos.map(p => p.files.find(f => f && f.startsWith('<svg')) || '');
                const ultim = svgs[svgs.length - 1];
                if (
                    ex.tipus !== 'dibuixar' &&
                    !svgs.some(s => /data-k="[^"]*kdx"/.test(s) && /data-k="[^"]*kdy"/.test(s))
                )
                    anota(dolents.quadricula, `${on}: fletxes`);
                if (!/jp-q-recta/.test(ultim)) anota(dolents.quadricula, `${on}: la recta`);
                if (ex.tipus !== 'dibuixar' && !new RegExp(`>Q\\(0, ${n}\\)<`).test(ultim))
                    anota(dolents.quadricula, `${on}: Q`);
                // L'últim pas: ressaltat
                const ul = passos[passos.length - 1];
                const fi = ul.files
                    .map((f, i) => [f, i])
                    .filter(([f]) => f)
                    .pop();
                if (!/\bfinal\b/.test(ul.classes[fi[1]]) && !/\bfinal\b/.test(ul.classes.join(' ')))
                    anota(dolents.final, on);
                yield { on, passos, files: R.files(ex), ex };
            }
    }
    function veritat(fila, item) {
        if (fila.startsWith('<')) return '';
        const ex = item.ex;
        const m = num(ex.m),
            n = num(ex.n);
        const [p, q] = Array.isArray(ex.m) ? ex.m : [ex.m, 1];
        const dx = ex.tipus === 'dosPunts' ? ex.B[0] - ex.A[0] : q;
        const dy = ex.tipus === 'dosPunts' ? ex.B[1] - ex.A[1] : p;
        const [x0, y0] = ex.tipus === 'dosPunts' ? ex.A : [1, m + n];
        const t = textPla(fila);
        try {
            let parts = t,
                vars = { m, n, dx, dy, x: x0, y: y0 };
            const fletxa = t.split('⇒');
            if (fletxa.length === 2) {
                const xv = Number(fletxa[0].replace('x=', ''));
                if (!/^x=-?\d+$/.test(fletxa[0])) return `${t}: no s'entén`;
                vars = { ...vars, x: xv, y: m * xv + n };
                parts = fletxa[1];
            }
            const vals = parts.split('=').map(z => avalua(z, vars));
            if (vals.some(z => Math.abs(z - vals[0]) > 1e-9)) return `${t} no és cert (m = ${m}, n = ${n})`;
        } catch (e) {
            return `${t}: ${e.message}`;
        }
        return '';
    }
    provaActivitat('recta', { exercicis: exercicis(), eines: w, text: true, veritat, maxPeces: 9, minExercicis: 2000 });
    const llista = l => l.join('\n      → ');
    ok('les dades de cada exercici (A i B, el pendent del nivell 2)', !dolents.dades.length, llista(dolents.dades));
    ok('KaTeX dibuixa les files i les fórmules de les frases', !dolents.katex.length, llista(dolents.katex));
    ok('les frases són en segona persona', !dolents.plurals.length, llista(dolents.plurals));
    ok('el pendent és el quocient d’increments (mai «triangle»)', !dolents.paraules.length, llista(dolents.paraules));
    ok(
        'la quadrícula: les fletxes Δx i Δy, i al final la recta i Q(0, n)',
        !dolents.quadricula.length,
        llista(dolents.quadricula)
    );
    ok('l’últim pas, ressaltat', !dolents.final.length, llista(dolents.final));
}

suite('3. El model no s’ho empassa tot');
{
    ok('y = 2x + 1 amb (1, 3)', avalua('2x+1', { x: 1 }) === 3);
    ok('… i no amb (1, 4)', avalua('2x+1', { x: 1 }) !== 4);
    ok('m = Δy/Δx', avalua('((Δy)/(Δx))', { dy: 6, dx: 3 }) === 2);
}

finish('TESTS DE LA PISSARRA DE LA RECTA');
