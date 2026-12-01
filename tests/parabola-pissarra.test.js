/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/parabola-pissarra.test.js
 * ROL: La «Resolució pas a pas» de «La paràbola» (js/parabola/resolucio.js, decisió 37): la bateria comuna
 *      (tests/pissarra-activitat.js) amb un model independent, i l'enllaç de l'activitat.
 * ARQUITECTURA:
 * - Model: el vèrtex es calcula aquí (x_v = −b/(2a), y_v = f(x_v)) i la taula, amb f(x) = ax² + bx + c. Cada fila
 *   TeX (text pla de comprova.js textPla) s'avalua amb a, b, x_v i y_v substituïts: tots els membres separats per
 *   «=» són iguals; la de l'obertura diu ∪ si a > 0 i ∩ si a < 0. La taula: cada y escrita és f(x).
 * - La taula s'omple sencera (cinc y) i, després, un pas pinta les parelles simètriques del mateix color.
 * - La quadrícula: cinc punts amb clau (hi volen les y de la taula) i, al final, la paràbola i V, sense l'eix de
 *   simetria.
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
        'js/equacions-segon-grau/strings.js',
        'js/equacions-segon-grau/math-engine.js',
        'js/parabola/strings.js',
        'js/parabola/math-engine.js',
        'js/pissarra/formules.js',
        'js/pissarra/comprova.js',
        'js/parabola/resolucio.js',
    ],
    { seed: 20261201 }
);
const { ResolucioPA: R, textPla } = w;
const katex = require(path.join(ROOT, 'vendor/katex-0.16.11/katex.min.js'));
const katexOk = tex =>
    !/katex-error/.test(
        katex.renderToString(tex, { throwOnError: false, strict: 'ignore', trust: c => c.command === '\\htmlData' })
    );
const f = (ex, x) => ex.a * x * x + ex.b * x + ex.c;

function avalua(expr, v) {
    const js = expr
        .replace(/x_v/g, `(${v.xv})`)
        .replace(/y_v/g, `(${v.yv})`)
        .replace(/\^\(/g, '**(')
        .replace(/(\d|\))([abxy])/g, '$1*$2')
        .replace(/\b([abxy])\b/g, (_, l) => `(${v[l]})`)
        .replace(/^-(\d|\()/, '0-$1')
        .replace(/([=(+*/-])-(\d+)\*\*/g, '$1-($2)**');
    if (!/^[\d.+\-*/() ]+$/.test(js)) throw new Error(`no s'entén «${expr}»`);
    return Function(`return (${js});`)();
}

suite('1. Els nivells i l’activitat');
{
    eq('tres nivells', R.NIVELLS.join(), '1,2,3');
    const act = fs.readFileSync(path.join(ROOT, 'js/parabola/parabola.js'), 'utf8');
    ok(
        'l’activitat hi enllaça («Mira com es resol», només «dibuixar»)',
        /resolucio\.html\?activitat=parabola&nivell=\$\{nivell\}/.test(act)
    );
}

suite('2. La pissarra de cada exercici (bateria comuna i model independent)');
{
    const { provaActivitat } = require('./pissarra-activitat');
    const PLURAL = /\b(calculem|fem|tenim|sabem|substituïm|situem|unim)\b/i;
    const dolents = { katex: [], plurals: [], dades: [], taula: [], simetria: [], quadricula: [], final: [] };
    const anota = (l, t) => l.length < 5 && l.push(t);
    function* exercicis() {
        for (const nivell of R.NIVELLS)
            for (let k = 0; k < 600; k++) {
                const ex = R.exercici(nivell);
                const on = `nivell ${nivell}, a=${ex.a} b=${ex.b} c=${ex.c}`;
                const xv = -ex.b / (2 * ex.a);
                if (xv !== ex.xv || f(ex, xv) !== ex.yv || ex.xs.join() !== [-2, -1, 0, 1, 2].map(d => xv + d).join())
                    anota(dolents.dades, on);
                if (nivell === 1 && Math.abs(ex.a) !== 1) anota(dolents.dades, `${on}: a`);
                const passos = R.passos(ex);
                const oberts = new Set(passos.filter(p => p.teDetall).map(p => p.id));
                if (k < 30)
                    for (const ps of [passos, R.passos(ex, { oberts })])
                        for (const p of ps) {
                            for (const fi of p.files.filter(z => z && !z.startsWith('<')))
                                if (!katexOk(fi)) anota(dolents.katex, `${on}: ${fi}`);
                            for (const m of p.text.matchAll(/\$([^$]+)\$/g))
                                if (!katexOk(m[1])) anota(dolents.katex, `${on}: ${m[1]}`);
                            if (PLURAL.test(p.text)) anota(dolents.plurals, `${on}: «${p.text}»`);
                        }
                // La taula: s'omple sencera (cinc y), i després un pas de simetria amb les parelles del mateix color
                const taules = passos.map(p => p.files.find(z => z && z.startsWith('<table')) || '');
                const plena = taules.findIndex(t => (t.match(/data-k=/g) || []).length === 5);
                if (plena < 0) anota(dolents.taula, on);
                else {
                    const sim = taules[plena + 1] || '';
                    const marques = [...sim.matchAll(/data-marca="(\w+)"/g)].map(m => m[1]).join();
                    if (marques !== 'cami1,cami0,solucio,cami0,cami1') anota(dolents.simetria, `${on}: ${marques}`);
                }
                const ul = passos[passos.length - 1];
                const svg = ul.files.find(z => z && z.startsWith('<svg')) || '';
                if ((svg.match(/<circle[^>]*data-k=/g) || []).length !== 5 || !/jp-q-corba/.test(svg))
                    anota(dolents.quadricula, on);
                if (!new RegExp(`>V\\(${ex.xv}, ${ex.yv}\\)<`).test(svg)) anota(dolents.quadricula, `${on}: V`);
                if (!/\bfinal\b/.test(ul.classes.join(' '))) anota(dolents.final, on);
                yield { on, passos, vista: ({ oberts: o }) => R.passos(ex, { oberts: o }), files: R.files(ex), ex };
            }
    }
    function veritat(fila, item) {
        const ex = item.ex;
        if (fila.startsWith('<table')) {
            const nombre = t => Number(t.replace('−', '-'));
            const xs = [...fila.matchAll(/<td[^>]*>([−-]?\d+)<\/td>/g)].map(m => nombre(m[1]));
            const ys = [...fila.matchAll(/data-k="[^"]*k(y\d)"[^>]*>([−-]?\d+)</g)];
            if (xs.join() !== ex.xs.join()) return `taula: les x ${xs}`;
            for (const [, id, y] of ys) {
                const i = Number(id.slice(1));
                if (f(ex, ex.xs[i]) !== nombre(y)) return `taula: f(${ex.xs[i]}) ≠ ${y}`;
            }
            return '';
        }
        if (fila.startsWith('<')) return '';
        const t = textPla(fila);
        const ob = /^a=(-?\d+)([<>])0⇒([∪∩])$/.exec(t);
        if (ob)
            return Number(ob[1]) === ex.a && ex.a > 0 === (ob[2] === '>') && ex.a > 0 === (ob[3] === '∪')
                ? ''
                : `${t}: l’obertura no quadra`;
        try {
            const vals = t
                .split('=')
                .map(z => avalua(z, { a: ex.a, b: ex.b, xv: ex.xv, yv: ex.yv, x: ex.xv, y: ex.yv }));
            if (vals.some(z => Math.abs(z - vals[0]) > 1e-9)) return `${t} no és cert (${JSON.stringify(vals)})`;
        } catch (e) {
            return `${t}: ${e.message}`;
        }
        return '';
    }
    provaActivitat('parabola', {
        exercicis: exercicis(),
        eines: w,
        text: true,
        veritat,
        maxPeces: 5,
        minExercicis: 1800,
    });
    const llista = l => l.join('\n      → ');
    ok('les dades: el vèrtex i les x de la taula; a = ±1 al nivell 1', !dolents.dades.length, llista(dolents.dades));
    ok('KaTeX dibuixa les files i les fórmules de les frases', !dolents.katex.length, llista(dolents.katex));
    ok('les frases són en segona persona', !dolents.plurals.length, llista(dolents.plurals));
    ok('la taula s’omple sencera (cinc y)', !dolents.taula.length, llista(dolents.taula));
    ok('després, les parelles simètriques del mateix color', !dolents.simetria.length, llista(dolents.simetria));
    ok('la quadrícula: cinc punts amb clau, la paràbola i V', !dolents.quadricula.length, llista(dolents.quadricula));
    ok('l’últim pas, ressaltat', !dolents.final.length, llista(dolents.final));
}

suite('3. El model no s’ho empassa tot');
{
    ok('-(-2)^(2)-4*(-2) = 4', avalua('-(-2)^(2)-4*(-2)', {}) === 4);
    ok('-1^(2) = -1 (el menys no s’eleva)', avalua('-1^(2)', {}) === -1);
    ok('x_v=((-(-4))/(2*(-1)))=-2', avalua('((-(-4))/(2*(-1)))', {}) === -2);
}

finish('TESTS DE LA PISSARRA DE LA PARÀBOLA');
