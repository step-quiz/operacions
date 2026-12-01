/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/radicals-pissarra.test.js
 * ROL: La «Resolució pas a pas» de «Radicals» (js/radicals/resolucio.js, decisió 41): la bateria comuna
 *      (tests/pissarra-activitat.js) amb un model independent, l'arbre de factors del detall i l'activitat.
 * ARQUITECTURA:
 * - Model: el valor de cada exercici (√72, √6 · √12, 3√2 · 2√6…) es calcula aquí amb Math.sqrt. Cada fila TeX
 *   (text pla de comprova.js textPla) val això a tots els membres separats per «=»; la fila final és c√b amb b
 *   lliure de quadrats (no es pot simplificar més). El detall: un arbre amb les fulles primeres i el producte de
 *   les fulles igual al radicand.
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, suite, ok, eq, finish, loadModule } = require('./harness');

const w = loadModule(
    [
        'js/utils.js',
        'js/factoritzar/math-engine.js',
        'js/pissarra/formules.js',
        'js/pissarra/comprova.js',
        'js/factoritzar/resolucio.js',
        'js/radicals/resolucio.js',
    ],
    { seed: 20261201 }
);
const { ResolucioRA: R, textPla } = w;
const katex = require(path.join(ROOT, 'vendor/katex-0.16.11/katex.min.js'));
const katexOk = tex =>
    !/katex-error/.test(
        katex.renderToString(tex, { throwOnError: false, strict: 'ignore', trust: c => c.command === '\\htmlData' })
    );

function valor(ex) {
    const s = Math.sqrt;
    if (ex.tipus === 'extreu') return s(ex.n);
    if (ex.tipus === 'producte') return s(ex.r1) * s(ex.r2);
    if (ex.tipus === 'quocient') return s(ex.num) / s(ex.den);
    if (ex.tipus === 'producteCoef') return ex.c1 * s(ex.r1) * ex.c2 * s(ex.r2);
    return (ex.a * s(ex.b)) / (ex.d * s(ex.e));
}
function val(t) {
    const js = t
        .replace(/\^\(/g, '**(')
        .replace(/sqrt\(/g, 'Math.sqrt(')
        .replace(/(\d|\))(M)/g, '$1*$2');
    if (!/^[\d.+\-*/() Mathsqrt]+$/.test(js)) throw new Error(`no s'entén «${t}» (${js})`);
    return Function(`return (${js});`)();
}
const lliure = n => {
    for (let k = 2; k * k <= n; k++) if (n % (k * k) === 0) return false;
    return true;
};

suite('1. Els nivells i l’activitat');
{
    eq('quatre nivells', R.NIVELLS.join(), '1,2,3,4');
    eq('un tipus per nivell', [1, 2, 3].map(n => R.exercici(n).tipus).join(), 'extreu,producte,quocient');
    const tipus4 = new Set(Array.from({ length: 200 }, () => R.exercici(4).tipus));
    ok('nivell 4: productes i quocients amb coeficients', tipus4.has('producteCoef') && tipus4.has('quocientCoef'));
    const act = fs.readFileSync(path.join(ROOT, 'js/radicals/radicals.js'), 'utf8');
    ok('l’activitat llegeix ?repte=', /get\('repte'\)/.test(act));
    ok('l’activitat hi enllaça («Mira com es resol»)', /resolucio\.html\?activitat=radicals&nivell=/.test(act));
}

suite('2. La pissarra de cada exercici (bateria comuna i model independent)');
{
    const { provaActivitat } = require('./pissarra-activitat');
    const PLURAL = /\b(calculem|fem|tenim|sabem|separem|multipliquem|descomponem|treiem)\b/i;
    const dolents = { katex: [], plurals: [], final: [], arbre: [] };
    const anota = (l, t) => l.length < 5 && l.push(t);
    function* exercicis() {
        for (const nivell of R.NIVELLS)
            for (let k = 0; k < 500; k++) {
                const ex = R.exercici(nivell);
                const passos = R.passos(ex);
                const on = `nivell ${nivell}, ${JSON.stringify(ex)}`;
                const oberts = new Set(passos.filter(p => p.teDetall).map(p => p.id));
                const tots = R.passos(ex, { oberts });
                if (k < 30)
                    for (const ps of [passos, tots])
                        for (const p of ps) {
                            for (const f of p.files.filter(z => z && !z.startsWith('<')))
                                if (!katexOk(f)) anota(dolents.katex, `${on}: ${f}`);
                            for (const m of p.text.matchAll(/\$([^$]+)\$/g))
                                if (!katexOk(m[1])) anota(dolents.katex, `${on}: ${m[1]}`);
                            if (PLURAL.test(p.text)) anota(dolents.plurals, `${on}: «${p.text}»`);
                        }
                // L'arbre del detall: les fulles són primeres i el seu producte és el radicand
                const arbre = tots
                    .map(p => p.files.find(z => z && z.startsWith('<svg class="pis-ra-arbre"')))
                    .find(Boolean);
                if (!arbre) anota(dolents.arbre, `${on}: sense arbre`);
                else {
                    const n = Number(/de (\d+)"/.exec(arbre)[1]);
                    const nums = [...arbre.matchAll(/<circle[^>]*\/><text[^>]*>(\d+)</g)].map(m => Number(m[1]));
                    const primer = x => x > 1 && [...Array(x).keys()].slice(2).every(d => x % d);
                    if (!nums.length || !nums.every(primer) || nums.reduce((a, b) => a * b, 1) !== n)
                        anota(dolents.arbre, `${on}: fulles ${nums}`);
                }
                // L'última fila: c√b amb b lliure de quadrats, ressaltada
                const ul = passos[passos.length - 1];
                const fi = ul.files
                    .map((f, i) => [f, i])
                    .filter(([f]) => f)
                    .pop();
                const t = textPla(fi[0]);
                const m = /^=(\d+)(?:sqrt\((\d+)\))?$/.exec(t);
                if (!/\bfinal\b/.test(ul.classes[fi[1]]) || !m || (m[2] && !lliure(Number(m[2]))))
                    anota(dolents.final, `${on}: ${t}`);
                yield { on, passos, vista: ({ oberts: o }) => R.passos(ex, { oberts: o }), files: R.files(ex), ex };
            }
    }
    function veritat(fila, item) {
        if (fila.startsWith('<')) return '';
        const v = valor(item.ex);
        const t = textPla(fila).replace(/(\d|\))sqrt/g, '$1*sqrt');
        try {
            const parts = t.split('=').filter(Boolean);
            for (const p of parts) {
                const x = val(p);
                if (Math.abs(x - v) > 1e-9 * Math.max(1, v)) return `${textPla(fila)}: ${p} no val ${v}`;
            }
        } catch (e) {
            return `${textPla(fila)}: ${e.message}`;
        }
        return '';
    }
    provaActivitat('radicals', {
        exercicis: exercicis(),
        eines: w,
        text: true,
        veritat,
        maxPeces: 6,
        minExercicis: 2000,
    });
    const llista = l => l.join('\n      → ');
    ok('KaTeX dibuixa les files i les fórmules de les frases', !dolents.katex.length, llista(dolents.katex));
    ok('les frases són en segona persona', !dolents.plurals.length, llista(dolents.plurals));
    ok(
        'l’arbre del detall: fulles primeres, i el seu producte és el radicand',
        !dolents.arbre.length,
        llista(dolents.arbre)
    );
    ok('l’última fila, ressaltada: c√b amb b lliure de quadrats', !dolents.final.length, llista(dolents.final));
}

suite('3. El model no s’ho empassa tot');
{
    ok('2^(2)*sqrt(5) = √80', Math.abs(val('2^(2)*sqrt(5)') - Math.sqrt(80)) < 1e-12);
    ok('… i 2*sqrt(5) no', Math.abs(val('2*sqrt(5)') - Math.sqrt(80)) > 1e-3);
}

finish('TESTS DE LA PISSARRA DELS RADICALS');
