/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/logaritmes-pissarra.test.js
 * ROL: La «Resolució pas a pas» de «Logaritmes» (js/logaritmes/resolucio.js, decisió 38): la bateria comuna
 *      (tests/pissarra-activitat.js) amb un model independent, l'enllaç de l'activitat i que viu a l'ESO, sense la marca «Batxillerat».
 * ARQUITECTURA:
 * - Model: cada fila TeX (text pla de comprova.js textPla) s'avalua aquí, amb un analitzador propi: els logaritmes
 *   (log_b, log, ln) es calculen amb Math.log, les potències amb **, i la x és la solució de l'exercici (calculada
 *   aquí: la de l'equació lineal de l'exponent, (N − q)/p, o la de l'equació de 2n grau). Tots els membres separats
 *   per «=» són iguals. Les files de comprovar diuen bé el valor de cada argument i el signe (> 0 o ≤ 0); la de les
 *   dues solucions dona les arrels de l'equació de 2n grau; la final, la solució bona.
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
        'js/logaritmes/strings.js',
        'js/logaritmes/math-engine.js',
        'js/logaritmes/equacions.js',
        'js/pissarra/formules.js',
        'js/pissarra/comprova.js',
        'js/logaritmes/resolucio.js',
    ],
    { seed: 20261201 }
);
const { ResolucioLG: R, textPla } = w;
const katex = require(path.join(ROOT, 'vendor/katex-0.16.11/katex.min.js'));
const katexOk = tex =>
    !/katex-error/.test(
        katex.renderToString(tex, { throwOnError: false, strict: 'ignore', trust: c => c.command === '\\htmlData' })
    );

/** El tros entre parèntesis que comença a s[i] (s[i] = '('): torna l'índex del ')' que el tanca. */
function tanca(s, i) {
    let n = 0;
    for (let k = i; k < s.length; k++) {
        if (s[k] === '(') n++;
        else if (s[k] === ')' && --n === 0) return k;
    }
    throw new Error(`parèntesis desaparellats a ${s}`);
}
/** Una expressió en text pla (amb logaritmes, potències, e, x) → JS. */
function aJs(t, x, b = null) {
    // (la base de l'exercici, que pot tenir dues xifres, log_27: el text pla no en marca el final)
    let s = (b ? t.split(`log_${b}`).join(`log_[${b}]`) : t).replace(/«[^»]*»/g, '').replace(/(\d),(\d)/g, '$1.$2');
    // Els logaritmes: log_b, log (base 10), ln (base e), amb l'argument entre parèntesis o un sol «terme»
    let out = '';
    for (let i = 0; i < s.length;) {
        const m = /^(log_\[(\d+)\]|log_(\d)|log|ln)/.exec(s.slice(i));
        if (!m) {
            out += s[i++];
            continue;
        }
        const base = m[2] || m[3] || (m[1] === 'ln' ? 'e' : '10');
        i += m[0].length;
        let arg;
        if (s[i] === '(') {
            const j = tanca(s, i);
            arg = s.slice(i, j + 1);
            i = j + 1;
        } else {
            const t0 = /^(sqrt|e|x|[\d.]+)/.exec(s.slice(i));
            if (!t0) throw new Error(`argument del logaritme a ${t}`);
            arg = t0[0];
            i += arg.length;
            if (s[i] === '(' && arg === 'sqrt') {
                const j = tanca(s, i);
                arg += s.slice(i, j + 1);
                i = j + 1;
            }
            if (s[i] === '^') {
                const j = tanca(s, i + 1);
                arg += s.slice(i, j + 1);
                i = j + 1;
            }
        }
        out += `(Math.log(${aJs(arg, x)})/Math.log(${base === 'e' ? 'Math.E' : base}))`;
    }
    s = out
        .replace(/\^\(/g, '**(')
        .replace(/(?<!\.)sqrt\(/g, 'Math.sqrt(')
        .replace(/(\d|\)|x)(x|\()/g, '$1*$2')
        .replace(/\bx\b/g, `(${x})`)
        .replace(/(^|[^a-zA-Z.])e\b/g, '$1Math.E');
    return s;
}
const val = (t, x, b) => {
    const js = aJs(t, x, b);
    if (!/^[\d.+\-*/() MathlogEsqrt,]+$/.test(js)) throw new Error(`no s'entén «${t}» (${js})`);
    return Function(`return (${js});`)();
};

suite('1. Els nivells, l’activitat i la targeta');
{
    eq('quatre nivells', R.NIVELLS.join(), '1,2,3,4');
    eq(
        'un tipus per nivell',
        R.NIVELLS.map(n => R.exercici(n).tipus).join(),
        'definicio,mateixaBase,logSimple,logSuma'
    );
    const act = fs.readFileSync(path.join(ROOT, 'js/logaritmes/logaritmes.js'), 'utf8');
    ok(
        'l’activitat hi enllaça («Mira com es resol»)',
        /resolucio\.html\?activitat=logaritmes&nivell=\$\{n\}/.test(act)
    );
    const reg = fs.readFileSync(path.join(ROOT, 'js/resolucio/activitats.js'), 'utf8');
    ok(
        'al portal, viu a l’ESO, sense la marca «Batxillerat» (decisió 46)',
        !/'logaritmes': Object\.freeze\(\{[^}]*batxillerat: true/.test(reg)
    );
}

suite('2. La pissarra de cada exercici (bateria comuna i model independent)');
{
    const { provaActivitat } = require('./pissarra-activitat');
    const PLURAL = /\b(calculem|fem|tenim|sabem|substituïm|comprovem|resolem|escrivim)\b/i;
    const dolents = { katex: [], plurals: [], comprova: [], final: [] };
    const anota = (l, t) => l.length < 5 && l.push(t);
    /** La solució (o les dues arrels, al nivell 4), calculada aquí a partir de les dades. */
    function solucio(ex) {
        if (ex.tipus === 'mateixaBase') return (ex.j - ex.i * ex.q) / (ex.i * ex.p);
        if (ex.tipus === 'logSimple') return (ex.N[0] / ex.N[1] - ex.q) / ex.p;
        if (ex.tipus === 'logSuma') {
            // (x + u)(x − d) = N
            const B = ex.u - ex.d,
                C = -(ex.u * ex.d + ex.N);
            const s = Math.sqrt(B * B - 4 * C);
            return [(-B + s) / 2, (-B - s) / 2];
        }
        return null;
    }
    function* exercicis() {
        for (const nivell of R.NIVELLS)
            for (let k = 0; k < 500; k++) {
                const ex = R.exercici(nivell);
                const passos = R.passos(ex);
                const oberts = new Set(passos.filter(p => p.teDetall).map(p => p.id));
                const on = `nivell ${nivell}, ${JSON.stringify(ex)}`;
                if (k < 30)
                    for (const ps of [passos, R.passos(ex, { oberts })])
                        for (const p of ps) {
                            for (const f of p.files.filter(Boolean))
                                if (!katexOk(f)) anota(dolents.katex, `${on}: ${f}`);
                            for (const m of p.text.matchAll(/\$([^$]+)\$/g))
                                if (!katexOk(m[1])) anota(dolents.katex, `${on}: ${m[1]}`);
                            if (PLURAL.test(p.text)) anota(dolents.plurals, `${on}: «${p.text}»`);
                        }
                const textos = passos.map(p => p.text).join(' ');
                if (ex.tipus === 'logSimple' && !/Comprova/.test(textos)) anota(dolents.comprova, on);
                if (ex.tipus === 'logSuma' && (textos.match(/Comprova/g) || []).length !== 2)
                    anota(dolents.comprova, on);
                if (ex.tipus === 'mateixaBase' && /Comprova/.test(textos)) anota(dolents.comprova, `${on}: comprova`);
                const ul = passos[passos.length - 1];
                const fi = ul.files
                    .map((f, i) => [f, i])
                    .filter(([f]) => f)
                    .pop();
                if (!/\bfinal\b/.test(ul.classes[fi[1]])) anota(dolents.final, on);
                yield {
                    on,
                    passos,
                    vista: ({ oberts: o }) => R.passos(ex, { oberts: o }),
                    files: R.files(ex),
                    ex,
                    sol: solucio(ex),
                };
            }
    }
    function veritat(fila, item) {
        const t = textPla(fila);
        const ex = item.ex;
        const x = Array.isArray(item.sol) ? item.sol[0] : item.sol;
        try {
            // Les dues solucions de l'equació de segon grau
            const arrels = /^x_1=(-?\d+),x_2=(-?\d+)$/.exec(t);
            if (arrels) {
                const [a, b] = [Number(arrels[1]), Number(arrels[2])];
                return a === item.sol[0] && b === item.sol[1] ? '' : `${t}: no són les arrels`;
            }
            // Comprovar una solució: «x=5:x+3=8>0,x-4=1>0✓» o «x=-4:x+3=-1≤0»
            const comp = /^x=([^:]+):(.+)$/.exec(t);
            if (comp) {
                const xv = val(comp[1], 0);
                for (const tros of comp[2].replace('✓', '').split(',')) {
                    const m = /^(.+)=(.+?)(>0|≤0)$/.exec(tros);
                    if (!m) return `${t}: no s'entén «${tros}»`;
                    const [e, v] = [val(m[1], xv), val(m[2], xv)];
                    if (Math.abs(e - v) > 1e-9 || (m[3] === '>0') !== v > 0) return `${t}: «${tros}» no és cert`;
                }
                const totsPositius = comp[2].includes('✓');
                const bona = ex.tipus === 'logSuma' ? xv === item.sol[0] : true;
                return totsPositius === bona ? '' : `${t}: la conclusió no quadra`;
            }
            // (una línia del detall pot dir dues igualtats: «… i …»)
            for (const tros of t.split('«i»')) {
                const vals = tros.split('=').map(z => val(z, x, ex.b));
                if (vals.some(z => Math.abs(z - vals[0]) > 1e-9 * Math.max(1, Math.abs(vals[0]))))
                    return `${t} no és cert (x = ${x}: ${vals.join(' | ')})`;
            }
            return '';
        } catch (e) {
            return `${t}: ${e.message}`;
        }
    }
    provaActivitat('logaritmes', {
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
        'les logarítmiques es comproven (una o les dues solucions); les exponencials, no',
        !dolents.comprova.length,
        llista(dolents.comprova)
    );
    ok('l’última línia, ressaltada', !dolents.final.length, llista(dolents.final));
}

suite('3. El model no s’ho empassa tot');
{
    ok('log_28 = 3', Math.abs(val('log_28', 0) - 3) < 1e-12);
    ok('log_44^(((3)/(2))) = 3/2', Math.abs(val('log_44^(((3)/(2)))', 0) - 1.5) < 1e-12);
    ok('ln((1)/(e^(2))) = −2', Math.abs(val('ln(((1)/(e^(2))))', 0) + 2) < 1e-12);
    ok('log_2(3x-1) amb x = 3 és 3', Math.abs(val('log_2(3x-1)', 3) - 3) < 1e-12);
    ok('… i no amb x = 4', Math.abs(val('log_2(3x-1)', 4) - 3) > 1e-3);
}

finish('TESTS DE LA PISSARRA DELS LOGARITMES');
