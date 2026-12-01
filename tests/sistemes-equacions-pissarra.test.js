/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/sistemes-equacions-pissarra.test.js
 * ROL: La «Resolució pas a pas» de «Sistemes d'equacions» (js/sistemes-equacions/resolucio.js, decisió 40): la
 *      bateria comuna (tests/pissarra-activitat.js) amb un model independent, els generadors moguts a
 *      math-engine.js i l'enllaç de l'activitat.
 * ARQUITECTURA:
 * - Model: la solució (x₀, y₀) es comprova aquí (a1·x₀ + b1·y₀ = c1 i a2·x₀ + b2·y₀ = c2, determinant ≠ 0).
 *   Cada fila TeX (text pla de comprova.js textPla, sense el número de l'equació) és una igualtat que es compleix a
 *   (x₀, y₀); la fila de la solució diu x₀ i y₀. Les taules: cada punt és de la seva recta, i el del mig és el de
 *   tall; tots dins de la quadrícula. Les columnes de la reducció: la suma elimina la lletra triada.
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
        'js/passos/quadricula.js',
        'js/sistemes-equacions/math-engine.js',
        'js/pissarra/formules.js',
        'js/pissarra/comprova.js',
        'js/sistemes-equacions/resolucio.js',
    ],
    { seed: 20261201 }
);
const { ResolucioSE: R, textPla } = w;
const katex = require(path.join(ROOT, 'vendor/katex-0.16.11/katex.min.js'));
const katexOk = tex =>
    !/katex-error/.test(
        katex.renderToString(tex, { throwOnError: false, strict: 'ignore', trust: c => c.command === '\\htmlData' })
    );

function val(t, vars) {
    const js = t
        .replace(/(\d|\))([xy(])/g, '$1*$2')
        .replace(/\b([xy])\b/g, (_, l) => `(${vars[l]})`)
        .replace(/(^|[(=+*/-])-(\(|\d)/g, '$1(0-1)*$2');
    if (!/^[\d.+\-*/() ]+$/.test(js)) throw new Error(`no s'entén «${t}» (${js})`);
    return Function(`return (${js});`)();
}
const prop = (x, y) => Math.abs(x - y) < 1e-9;

suite('1. Els nivells, els generadors i l’activitat');
{
    eq('tres nivells', R.NIVELLS.join(), '1,2,3');
    eq(
        'un mètode per nivell',
        R.NIVELLS.map(n => {
            const e = R.exercici(n);
            return e.type === 'subst' ? 'subst' : e.tipus;
        }).join(),
        'subst,direct,multiply'
    );
    const act = fs.readFileSync(path.join(ROOT, 'js/sistemes-equacions/sistemes-equacions.js'), 'utf8');
    ok(
        'l’activitat fa servir els generadors de math-engine.js',
        /from '\.\/math-engine\.js'/.test(act) && !/function genRepte1/.test(act)
    );
    ok(
        'l’activitat hi enllaça («Mira com es resol»)',
        /resolucio\.html\?activitat=sistemes-equacions&nivell=/.test(act)
    );
}

suite('2. La pissarra de cada exercici (bateria comuna i model independent)');
{
    const { provaActivitat } = require('./pissarra-activitat');
    const PLURAL = /\b(calculem|fem|tenim|sabem|substituïm|aïllem|sumem|multipliquem|dibuixem)\b/i;
    const dolents = { dades: [], katex: [], plurals: [], columnes: [], taules: [], final: [] };
    const anota = (l, t) => l.length < 5 && l.push(t);
    function* exercicis() {
        for (const nivell of R.NIVELLS)
            for (let k = 0; k < 700; k++) {
                const ex = R.exercici(nivell);
                const on = `nivell ${nivell}, ${JSON.stringify(ex)}`;
                if (
                    ex.a1 * ex.x0 + ex.b1 * ex.y0 !== ex.c1 ||
                    ex.a2 * ex.x0 + ex.b2 * ex.y0 !== ex.c2 ||
                    ex.a1 * ex.b2 - ex.a2 * ex.b1 === 0
                )
                    anota(dolents.dades, on);
                const passos = R.passos(ex);
                const oberts = new Set(passos.filter(p => p.teDetall).map(p => p.id));
                if (k < 30)
                    for (const ps of [passos, R.passos(ex, { oberts })])
                        for (const p of ps) {
                            for (const f of p.files.filter(z => z && !z.startsWith('<')))
                                if (!katexOk(f)) anota(dolents.katex, `${on}: ${f}`);
                            for (const m of p.text.matchAll(/\$([^$]+)\$/g))
                                if (!katexOk(m[1])) anota(dolents.katex, `${on}: ${m[1]}`);
                            if (PLURAL.test(p.text)) anota(dolents.plurals, `${on}: «${p.text}»`);
                        }
                const ul = passos[passos.length - 1];
                if (!/\bfinal\b/.test(ul.classes.join(' '))) anota(dolents.final, on);
                // La quadrícula: tots els punts de les taules hi caben
                const q = ul.files.find(z => z && z.startsWith('<svg')) || '';
                const L = Number((/data-limit="(\d+)"/.exec(q) || [])[1]);
                const taula = ul.files.find(z => z && z.startsWith('<div class="pis-se-taules"')) || '';
                const nums = [...taula.matchAll(/>([−-]?\d+)</g)].map(m => Math.abs(Number(m[1].replace('−', '-'))));
                if (!L || nums.some(z => z > L) || L > 20)
                    anota(dolents.taules, `${on}: límit ${L}, ${Math.max(...nums)}`);
                // La suma de les columnes elimina la lletra triada
                if (ex.type === 'reduc') {
                    const col = passos
                        .map(p => p.files.find(z => z && z.startsWith('\\begin{array}')) || '')
                        .filter(Boolean)
                        .pop();
                    const zero = ex.elimVar === 'x' ? /ksx\}\{0x\}/ : /ksy\}\{0y\}/;
                    if (!col || !zero.test(col)) anota(dolents.columnes, on);
                }
                yield { on, passos, vista: ({ oberts: o }) => R.passos(ex, { oberts: o }), files: R.files(ex), ex };
            }
    }
    function veritat(fila, item) {
        const { ex } = item;
        if (fila.startsWith('<div class="pis-se-taules"')) {
            const taules = fila.split('<table').slice(1);
            for (const [i, t] of taules.entries()) {
                const xs = [...t.matchAll(/<td>([−-]?\d+)<\/td>/g)].map(m => Number(m[1].replace('−', '-')));
                const ys = [...t.matchAll(/k(y\d\d)">([−-]?\d+)</g)].map(m => Number(m[2].replace('−', '-')));
                const [a, b, c] = i === 0 ? [ex.a1, ex.b1, ex.c1] : [ex.a2, ex.b2, ex.c2];
                if (xs.length !== 3 || ys.length !== 3) return 'taula: falten punts';
                if (xs.some((x, j) => a * x + b * ys[j] !== c)) return `taula (${i + 1}): un punt no és de la recta`;
                if (!xs.includes(ex.x0)) return `taula (${i + 1}): no hi ha el punt de tall`;
            }
            return '';
        }
        if (fila.startsWith('<') || fila.startsWith('\\left') || fila.startsWith('\\begin')) return '';
        let t = textPla(fila).replace(/\(\d'?\)$/, '');
        try {
            const sol = /^x=(-?\d+),y=(-?\d+)$/.exec(t);
            if (sol) return Number(sol[1]) === ex.x0 && Number(sol[2]) === ex.y0 ? '' : `${t}: no és la solució`;
            if (t.includes('⇒')) t = t.split('⇒')[1];
            const vals = t.split('=').map(z => val(z, { x: ex.x0, y: ex.y0 }));
            if (vals.some(z => !prop(z, vals[0]))) return `${t} no és cert a (${ex.x0}, ${ex.y0})`;
        } catch (e) {
            return `${t}: ${e.message}`;
        }
        return '';
    }
    provaActivitat('sistemes-equacions', {
        exercicis: exercicis(),
        eines: w,
        text: true,
        veritat,
        maxPeces: 8,
        minExercicis: 2100,
    });
    const llista = l => l.join('\n      → ');
    ok(
        'les dades: la solució és la del sistema i el determinant no és zero',
        !dolents.dades.length,
        llista(dolents.dades)
    );
    ok('KaTeX dibuixa les files i les fórmules de les frases', !dolents.katex.length, llista(dolents.katex));
    ok('les frases són en segona persona', !dolents.plurals.length, llista(dolents.plurals));
    ok('la suma de les columnes elimina la lletra triada', !dolents.columnes.length, llista(dolents.columnes));
    ok(
        'la quadrícula hi arriba: tots els punts de les taules hi caben (fins a ±20)',
        !dolents.taules.length,
        llista(dolents.taules)
    );
    ok('l’últim pas, ressaltat', !dolents.final.length, llista(dolents.final));
}

suite('3. El model no s’ho empassa tot');
{
    ok('2(-8+2y)+2y=14 a (2, 5)', prop(val('2(-8+2y)+2y', { x: 2, y: 5 }), 14));
    ok('… i no a (2, 4)', !prop(val('2(-8+2y)+2y', { x: 2, y: 4 }), 14));
}

finish('TESTS DE LA PISSARRA DELS SISTEMES D’EQUACIONS');
