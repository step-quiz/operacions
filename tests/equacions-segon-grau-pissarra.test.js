/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/equacions-segon-grau-pissarra.test.js
 * ROL: La «Resolució pas a pas» d'«Equacions de 2n grau» (js/equacions-segon-grau/resolucio.js, decisió 40): la
 *      bateria comuna (tests/pissarra-activitat.js) amb un model independent i l'enllaç de l'activitat.
 * ARQUITECTURA:
 * - Model: les solucions es calculen aquí (fórmula amb nombres de coma flotant; a les biquadrades, primer les t i
 *   després les x). Cada fila TeX (text pla de comprova.js textPla) s'avalua: una equació en la incògnita es
 *   compleix a totes les solucions; una fila amb «±» dona, amb + i amb −, les dues solucions; «x₁ = …» és cert i
 *   és una solució; la llista «x₁ = …, x₂ = …» són les solucions; «no té solució real», només si dins l'arrel hi ha
 *   un negatiu; la de coeficients, els de l'equació ordenada.
 * - La incògnita: x, k o m (aproximadament 80 %, 10 %, 10 %).
 * - Amb la Maryam (decisions del David, 22/12/2026), els nivells 1–4 una altra vegada: dues solucions sempre, les
 *   incompletes sense la fórmula i, a les altres, Δ en una línia pròpia abans de la fórmula.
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
        'js/equacions-segon-grau/strings.js',
        'js/equacions-segon-grau/math-engine.js',
        'js/pissarra/formules.js',
        'js/pissarra/comprova.js',
        'js/equacions-segon-grau/resolucio.js',
    ],
    { seed: 20261201 }
);
const { ResolucioSG: R, textPla } = w;
const katex = require(path.join(ROOT, 'vendor/katex-0.16.47/katex.min.js'));
const katexOk = tex =>
    !/katex-error/.test(
        katex.renderToString(tex, { throwOnError: false, strict: 'ignore', trust: c => c.command === '\\htmlData' })
    );

/** Les solucions reals de a·v² + b·v + c = 0 (de més gran a més petita, sense repetir). */
function arrels(a, b, c) {
    const d = b * b - 4 * a * c;
    if (d < 0) return [];
    const s = [(-b + Math.sqrt(d)) / (2 * a), (-b - Math.sqrt(d)) / (2 * a)].sort((x, y) => y - x);
    return Math.abs(s[0] - s[1]) < 1e-12 ? [s[0]] : s;
}
/** Una expressió en text pla → número, amb les variables donades. */
function val(t, vars) {
    let js = t
        .replace(/4ac/g, '4*a*c')
        .replace(/(^|[^a-zA-Z])([a-z])\(/g, '$1$2*(')
        .replace(/([a-z])_(\d)/g, '$1$2')
        .replace(/\^\(/g, '**(')
        .replace(/sqrt\(/g, 'Math.sqrt(')
        .replace(/(\d|\))([a-z(])/g, '$1*$2')
        .replace(/\b([a-z]\d?)\b/g, (m, l) => {
            if (l === 'Math' || l === 'sqrt') return l;
            if (!(l in vars)) throw new Error(`variable ${l} a «${t}»`);
            return `(${vars[l]})`;
        })
        .replace(/(^|[(=+*/-])-(\(|\d)/g, '$1(0-1)*$2');
    js = js.replace(/Math\.\(?/g, 'Math.');
    if (!/^[\d.+\-*/() Mathsqrt]+$/.test(js)) throw new Error(`no s'entén «${t}» (${js})`);
    return Function(`return (${js});`)();
}
const prop = (x, y) => Math.abs(x - y) < 1e-9 * Math.max(1, Math.abs(x));
const mateixes = (xs, ys) => xs.length === ys.length && xs.every(x => ys.some(y => prop(x, y)));

suite('1. Els nivells, la incògnita i l’activitat');
{
    eq('cinc nivells', R.NIVELLS.join(), '1,2,3,4,5');
    eq(
        'un tipus per nivell',
        R.NIVELLS.map(n => R.exercici(n).tipus).join(),
        'senseB,senseC,completa,ordenar,biquadrada'
    );
    const compte = { x: 0, k: 0, m: 0 };
    for (let i = 0; i < 4000; i++) compte[R.exercici(3).lletra]++;
    ok(
        `la incògnita: x ~80 %, k ~10 %, m ~10 % (${compte.x}, ${compte.k}, ${compte.m})`,
        compte.x > 3000 && compte.x < 3400 && compte.k > 280 && compte.k < 520 && compte.m > 280 && compte.m < 520
    );
    const act = fs.readFileSync(path.join(ROOT, 'js/equacions-segon-grau/equacions-segon-grau.js'), 'utf8');
    ok(
        'l’activitat hi enllaça («Mira com es resol»)',
        /resolucio\.html\?activitat=equacions-segon-grau&nivell=/.test(act)
    );
}

suite('2. La pissarra de cada exercici (bateria comuna i model independent)');
{
    const { provaActivitat } = require('./pissarra-activitat');
    const PLURAL = /\b(calculem|fem|tenim|sabem|substituïm|resolem|escrivim|apliquem)\b/i;
    // Les dues frases del David en plural (revisió del 22/12/2026), només amb la Maryam
    const DEL_DAVID = /^(En primer lloc, calculem la potència i els productes|Després, fem una resta): /;
    const dolents = { katex: [], plurals: [], discriminant: [], incompletes: [], final: [], maryam: [] };
    const anota = (l, t) => l.length < 5 && l.push(t);
    function* exercicis(maryam) {
        for (const nivell of maryam ? [1, 2, 3, 4] : R.NIVELLS)
            for (let k = 0; k < 450; k++) {
                const ex = R.exercici(nivell, maryam ? { maryam: '1' } : {});
                const passos = R.passos(ex, { maryam });
                const on = `nivell ${nivell}, ${ex.tipus} a=${ex.a} b=${ex.b} c=${ex.c} (${ex.lletra})${maryam ? ', Maryam' : ''}`;
                const oberts = new Set(passos.filter(p => p.teDetall).map(p => p.id));
                if (k < 30)
                    for (const ps of [passos, R.passos(ex, { oberts, maryam })])
                        for (const p of ps) {
                            for (const f of p.files.filter(Boolean))
                                if (!katexOk(f)) anota(dolents.katex, `${on}: ${f}`);
                            for (const m of p.text.matchAll(/\$([^$]+)\$/g))
                                if (!katexOk(m[1])) anota(dolents.katex, `${on}: ${m[1]}`);
                            if (PLURAL.test(maryam ? p.text.replace(DEL_DAVID, '') : p.text))
                                anota(dolents.plurals, `${on}: «${p.text}»`);
                        }
                const files = passos[passos.length - 1].files.filter(Boolean).map(textPla);
                const incompleta = ex.tipus === 'senseB' || ex.tipus === 'senseC';
                if (maryam) {
                    const [iD, iF] = [/^Δ=-?\d+$/, /^[a-z]=.*±sqrt\(Δ\)/].map(r => files.findIndex(f => r.test(f)));
                    if (
                        incompleta
                            ? files.some(f => /[Δ±]|^a=/.test(f))
                            : iD < 0 || iF !== iD + 1 || files.some(f => /sqrt\(.*4/.test(f) && /ac|·/.test(f))
                    )
                        anota(dolents.maryam, `${on}: ${files.join(' | ')}`);
                    if (arrels(ex.a, ex.b, ex.c).length !== 2) anota(dolents.maryam, `${on}: no té dues solucions`);
                }
                // Sense discriminant a part (diàleg): cap fila «Δ = …»
                else if (files.some(f => /Δ/.test(f))) anota(dolents.discriminant, on);
                // Les incompletes: primer el camí curt (sense la línia ±√) i després la fórmula
                if (incompleta && !maryam) {
                    const iF = files.findIndex(f => /±sqrt\(b/.test(f));
                    const iL = files.findIndex(f => /_1=.*,.*_2=/.test(f) || /Notésolucióreal/.test(f));
                    if (iF < 0 || iL < 0 || iL > iF || files.some(f => /=±sqrt\(\d/.test(f)))
                        anota(dolents.incompletes, `${on}: ${files.join(' | ')}`);
                }
                const ul = passos[passos.length - 1];
                const fi = ul.files
                    .map((f, i) => [f, i])
                    .filter(([f]) => f)
                    .pop();
                if (!/\bfinal\b/.test(ul.classes[fi[1]])) anota(dolents.final, on);
                const t = ex.tipus === 'biquadrada' ? arrels(ex.a, ex.b, ex.c) : null;
                const xs =
                    ex.tipus === 'biquadrada'
                        ? t.filter(z => z >= 0).flatMap(z => (z === 0 ? [0] : [Math.sqrt(z), -Math.sqrt(z)]))
                        : arrels(ex.a, ex.b, ex.c);
                yield {
                    on,
                    passos,
                    vista: ({ oberts: o }) => R.passos(ex, { oberts: o, maryam }),
                    files: R.files(ex, maryam),
                    ex,
                    xs,
                    ts: t,
                };
            }
    }
    function veritat(fila, item) {
        const { ex } = item;
        const v = ex.lletra;
        const t = textPla(fila).replace(/«(o|cap solució real)»/g, m => m);
        try {
            if (/«Notésolucióreal»/.test(t) || /«capsolucióreal»/.test(t)) {
                // (a les biquadrades, «cap solució real» d'una t negativa)
                const m = /^[a-z]\^\(2\)=(-?[\d()/]+)⇒/.exec(t);
                if (m) return val(m[1], {}) < 0 ? '' : `${t}: la t no és negativa`;
                return ex.b * ex.b - 4 * ex.a * ex.c < 0 || (ex.tipus === 'senseB' && -ex.c / ex.a < 0)
                    ? ''
                    : `${t}: sí que té solució`;
            }
            const disc = ex.b * ex.b - 4 * ex.a * ex.c;
            if (/^Δ=/.test(t))
                return t
                    .split('=')
                    .slice(1)
                    .every(z => prop(val(z, {}), disc))
                    ? ''
                    : `${t}: no és el discriminant`;
            const coef = /^a=(-?\d+),b=(-?\d+),c=(-?\d+)$/.exec(t);
            if (coef)
                return Number(coef[1]) * ex.b === Number(coef[2]) * ex.a || (ex.b === 0 && Number(coef[2]) === 0)
                    ? ''
                    : `${t}: no són els coeficients`;
            // Les variables: la incògnita (o t) a cada solució
            const enT = /^t[=_]/.test(t) || /^t\^/.test(t);
            const sols = enT ? item.ts : item.xs;
            // «t = x² ⇒ equació en t»
            if (/⇒/.test(t)) {
                const [esq, dre] = t.split('⇒');
                if (/^t=/.test(esq)) {
                    const [p, q] = dre.split('=');
                    return item.ts.every(z => prop(val(p, { t: z }), val(q, { t: z }))) ? '' : `${t}: l’equació en t`;
                }
                // «x² = 9 ⇒ x₁ = 3, x₂ = −3»
                const tt = val(esq.split('=')[1], {});
                const vals = dre.split(',').map(z => val(z.split('=')[1], {}));
                return mateixes(vals, [Math.sqrt(tt), -Math.sqrt(tt)]) ? '' : `${t}: no són les arrels`;
            }
            // Llista de solucions
            if (/_1=.*,.*_2=/.test(t)) {
                const vals = t.split(',').map(z => val(z.split('=').pop(), {}));
                return mateixes(vals, sols) ? '' : `${t}: no són les solucions (${sols})`;
            }
            // «x = 0 o x − 8 = 0»: cada equació té alguna solució
            if (/«o»/.test(t)) {
                for (const e of t.split('«o»')) {
                    const [p, q] = e.split('=');
                    if (!sols.some(z => prop(val(p, { [v]: z }), val(q, { [v]: z }))))
                        return `${t}: «${e}» no té cap solució`;
                }
                return '';
            }
            // «x₁ = …» o la fórmula amb ±
            const parts = t.split('=');
            if (/^[a-z]_\d$/.test(parts[0])) {
                const vals = parts.slice(1).map(z => val(z, {}));
                return vals.every(z => prop(z, vals[0])) && sols.some(z => prop(z, vals[0]))
                    ? ''
                    : `${t}: no és una solució`;
            }
            if (/±/.test(t)) {
                const vars = { a: ex.a, b: ex.b, c: ex.c, d: disc }; // d, el Δ de la fila
                for (const z of parts.slice(1).map(p => p.replace(/Δ/g, 'd'))) {
                    const dues = ['+', '-'].map(s => val(z.replace('±', s), vars));
                    if (dues.some(Number.isNaN)) {
                        if (ex.b * ex.b - 4 * ex.a * ex.c >= 0) return `${t}: arrel d'un negatiu`;
                        continue;
                    }
                    if (!mateixes([...new Set(dues.map(d => Math.round(d * 1e9) / 1e9))], sols))
                        return `${t}: «${z}» no dona les solucions`;
                }
                return '';
            }
            // Una equació en la incògnita (o en t): es compleix a totes les solucions
            const lletra = enT ? 't' : v;
            if (!sols.length) return '';
            for (const z of sols) {
                const vals = parts.map(p => val(p, { [lletra]: z }));
                if (vals.some(y => !prop(y, vals[0]))) return `${t} no és cert amb ${lletra} = ${z}`;
            }
        } catch (e) {
            return `${t}: ${e.message}`;
        }
        return '';
    }
    for (const maryam of [false, true])
        provaActivitat(maryam ? 'equacions-segon-grau, amb la Maryam' : 'equacions-segon-grau', {
            exercicis: exercicis(maryam),
            eines: w,
            text: true,
            veritat,
            maxPeces: 8,
            minExercicis: maryam ? 1800 : 2250,
        });
    const llista = l => l.join('\n      → ');
    ok('KaTeX dibuixa les files i les fórmules de les frases', !dolents.katex.length, llista(dolents.katex));
    ok('les frases són en segona persona', !dolents.plurals.length, llista(dolents.plurals));
    ok('sense discriminant a part (tot dins la fórmula)', !dolents.discriminant.length, llista(dolents.discriminant));
    ok(
        'les incompletes: el camí curt (sense ±√) i després la fórmula',
        !dolents.incompletes.length,
        llista(dolents.incompletes)
    );
    ok('l’última línia, ressaltada', !dolents.final.length, llista(dolents.final));
    ok(
        'amb la Maryam: dues solucions; les incompletes, sense la fórmula; les altres, Δ i just després la fórmula',
        !dolents.maryam.length,
        llista(dolents.maryam)
    );
}

suite('3. El model no s’ho empassa tot');
{
    ok('x^(2)-8x-9 a x = 9 és 0', prop(val('x^(2)-8x-9', { x: 9 }), 0));
    ok('… i no a x = 8', !prop(val('x^(2)-8x-9', { x: 8 }), 0));
    ok('((8+sqrt(100))/(2)) = 9', prop(val('((8+sqrt(100))/(2))', {}), 9));
    ok('-(-8) = 8', prop(val('-(-8)', {}), 8));
    ok('Δ a la fórmula: ((-b+sqrt(d))/(2a)) = 3', prop(val('((-b+sqrt(d))/(2a))', { a: 1, b: -5, d: 1 }), 3));
}

finish('TESTS DE LA PISSARRA DE LES EQUACIONS DE 2N GRAU');
