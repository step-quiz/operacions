/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/percentatges-pissarra.test.js
 * ROL: La «Resolució pas a pas» de «Percentatges» (js/percentatges/resolucio.js, decisió 33): la bateria comuna
 *      (tests/pissarra-activitat.js) amb un model independent.
 * ARQUITECTURA:
 * - Model: la incògnita x de cada problema es calcula aquí, amb racionals BigInt, a partir de les dades (el
 *   20 % de 45, 45 amb un −20 %, el preu d'abans, la part entre el total). Cada fila amb «=» (text pla de
 *   comprova.js textPla: coma decimal, «:», «·», fraccions) és certa amb x = aquest valor; cada fila
 *   «±p % ⇒ × i» té i = 1 ± p/100; la de «× t ⇒ puja/baixa un v %», v = |t − 1| · 100.
 * - L'enunciat porta les dades marcades (peces amb clau); la barra, les etiquetes; la proporció, cada quantitat
 *   sobre el seu percentatge, amb la x; després, la drecera i l'últim pas ressaltat, amb el mateix resultat.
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
        'js/passos/textos.js',
        'js/percentatges/strings.js',
        'js/percentatges/errors.js',
        'js/percentatges/math-engine.js',
        'js/pissarra/formules.js',
        'js/pissarra/comprova.js',
        'js/percentatges/resolucio.js',
    ],
    { seed: 20261129 }
);
const { ResolucioPE: R, textPla } = w;
const katex = require(path.join(ROOT, 'vendor/katex-0.16.47/katex.min.js'));
const katexOk = tex =>
    !/katex-error/.test(
        katex.renderToString(tex, { throwOnError: false, strict: 'ignore', trust: c => c.command === '\\htmlData' })
    );

// ── Racionals BigInt i un analitzador (coma decimal, ·, *, :, /, parèntesis, x) ──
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
const de = c => (Array.isArray(c) ? Q(BigInt(c[0]), BigInt(c[1])) : Q(BigInt(c)));
const suma = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const prod = (a, b) => Q(a[0] * b[0], a[1] * b[1]);
const quoc = (a, b) => Q(a[0] * b[1], a[1] * b[0]);
const igual = (a, b) => a[0] === b[0] && a[1] === b[1];
const decimal = t => {
    const [e, f = ''] = t.split(',');
    return Q(BigInt(e + f), 10n ** BigInt(f.length));
};
function avalua(text, x) {
    // «20 %» és 20/100 (però a «x = 28,75 %» la x ja és el percentatge: hi arriba sense el %)
    const s = text
        .replace(/«[^»]*»/g, '')
        .replace(/[€\s]/g, '')
        .replace(/−/g, '-')
        .replace(/(\d+(?:,\d+)?)%/g, '($1/100)');
    let i = 0;
    const expressio = () => {
        let v = terme();
        while (s[i] === '+' || s[i] === '-') v = s[i++] === '+' ? suma(v, terme()) : suma(v, prod(Q(-1n), terme()));
        return v;
    };
    const terme = () => {
        let v = primari();
        while ('·*:/'.includes(s[i]) && i < s.length)
            v = '·*'.includes(s[i++]) ? prod(v, primari()) : quoc(v, primari());
        return v;
    };
    const primari = () => {
        if (s[i] === '(') {
            i++;
            const v = expressio();
            if (s[i++] !== ')') throw new Error(`falta «)» a ${text}`);
            return v;
        }
        if (s[i] === '-') {
            i++;
            return prod(Q(-1n), primari());
        }
        if (s[i] === 'x') {
            i++;
            return x;
        }
        const m = /^\d+(,\d+)?/.exec(s.slice(i));
        if (!m) throw new Error(`no s'entén «${s.slice(i)}» a ${text}`);
        i += m[0].length;
        return decimal(m[0]);
    };
    const v = expressio();
    if (i !== s.length) throw new Error(`sobra «${s.slice(i)}» a ${text}`);
    return v;
}
/** La x de cada problema, calculada aquí. */
function incognita(ex) {
    const d = ex.dades;
    const cent = p => quoc(de(p), Q(100n));
    if (ex.tipus === 'calcul') return prod(cent(d.p), de(d.q));
    if (ex.tipus === 'variacio') return prod(de(d.q), suma(Q(1n), prod(Q(BigInt(d.signe)), cent(d.p))));
    if (ex.tipus === 'inversPreu') return quoc(de(d.f), suma(Q(1n), prod(Q(BigInt(d.signe)), cent(d.p))));
    if (ex.tipus === 'inversPart') return prod(quoc(Q(BigInt(d.a)), Q(BigInt(d.t))), Q(100n));
    return null;
}

suite('1. Els nivells i l’enllaç');
{
    eq('cinc nivells', R.NIVELLS.join(), '1,2,3,4,5');
    eq(
        'un tipus per nivell',
        R.NIVELLS.map(n => R.exercici(n).tipus).join(),
        'calcul,variacio,inversPreu,inversPart,encadenats'
    );
    const activitat = fs.readFileSync(path.join(ROOT, 'js/percentatges/percentatges.js'), 'utf8');
    ok(
        'l’activitat hi enllaça («Mira com es resol», amb el nivell del tipus)',
        /resolucio\.html\?activitat=percentatges&nivell=/.test(activitat)
    );
}

suite('2. La pissarra de cada problema (bateria comuna i model independent)');
{
    const { provaActivitat } = require('./pissarra-activitat');
    const PLURAL = /\b(calculem|fem|tenim|sabem|multipliquem|dividim|passem|dibuixem|aïllem)\b/i;
    const dolents = { katex: [], plurals: [], dades: [], proporcio: [], final: [] };
    const anota = (l, t) => l.length < 5 && l.push(t);
    // També amb la Maryam (revisió «Coherència» de la guia): &maryam=1 i, al nivell 2, &signe=1|-1
    const VARIANTS = [{}, { maryam: '1' }, { maryam: '1', signe: '1' }, { maryam: '1', signe: '-1' }];
    const maryam = { signe: [], paraules: [], decimal: [] };
    function* exercicis() {
        for (const opc of VARIANTS)
            for (const nivell of R.NIVELLS)
                for (let k = 0; k < (opc.maryam ? 60 : 300); k++) {
                    if (opc.signe && nivell !== 2) continue;
                    const ex = R.exercici(nivell, opc);
                    const passos = R.passos(ex);
                    const on = `nivell ${nivell}${opc.maryam ? ' (Maryam' + (opc.signe ? ', signe ' + opc.signe : '') + ')' : ''}, «${ex.enunciat}»`;
                    if (opc.signe && ex.dades.signe !== Number(opc.signe)) anota(maryam.signe, on);
                    if (opc.maryam && passos.some(p => /índex/.test(p.text))) anota(maryam.paraules, on);
                    if (
                        opc.maryam &&
                        nivell === 1 &&
                        (ex.dades.ambFraccio ||
                            !/proporció/.test(passos[2].text) ||
                            !passos.some(p => /^Expressa .* com un decimal/.test(p.text)))
                    )
                        anota(maryam.decimal, on);
                    const tots = R.passos(ex, { oberts: new Set(passos.filter(p => p.teDetall).map(p => p.id)) });
                    const x = incognita(ex);
                    const files = passos[passos.length - 1].files.filter(Boolean);
                    if (k < 30)
                        for (const ps of [passos, tots])
                            for (const p of ps) {
                                for (const f of p.files.filter(f => f && !f.startsWith('<')))
                                    if (!katexOk(f)) anota(dolents.katex, `${on}: ${f}`);
                                for (const m of p.text.matchAll(/\$([^$]+)\$/g))
                                    if (!katexOk(m[1])) anota(dolents.katex, `${on}: ${m[1]}`);
                                if (PLURAL.test(p.text)) anota(dolents.plurals, `${on}: «${p.text}»`);
                            }
                    // L'enunciat: les dades marcades (amb clau)
                    if ((files[0].match(/class="pis-dada" data-k=/g) || []).length !== 2)
                        anota(dolents.dades, `${on}: ${files[0]}`);
                    if (x) {
                        // La barra i la proporció amb la x: cada quantitat sobre el seu percentatge (amb la Maryam, al
                        // nivell 1 la proporció és al detall del darrer pas)
                        if (!files[1].startsWith('<svg') || !/>x( %)?<\/text>/.test(files[1]))
                            anota(dolents.proporcio, `${on}: la barra`);
                        const filesTots = tots[tots.length - 1].files.filter(Boolean);
                        const prop = textPla(files[2]);
                        if (!/^\(\(.+\)\/\(.+\)\)=\(\(.+\)\/\(.+\)\)$/.test(prop) || !/x/.test(prop))
                            anota(dolents.proporcio, `${on}: ${prop}`);
                    }
                    // L'últim pas: ressaltat, i el resultat (el de la x) també hi és
                    const ultim = passos[passos.length - 1];
                    const fi = ultim.files
                        .map((f, i) => [f, i])
                        .filter(([f]) => f)
                        .pop();
                    if (!/\bfinal\b/.test(ultim.classes[fi[1]])) anota(dolents.final, `${on}: no és ressaltat`);
                    yield { on, passos, vista: ({ oberts }) => R.passos(ex, { oberts }), files: R.files(ex), ex, x };
                }
    }
    function veritat(fila, item) {
        if (fila.startsWith('<')) return '';
        const t = textPla(fila);
        const d = item.ex.dades;
        const m = /^([+-])(\d+(?:,\d+)?)%⇒×(\d+(?:,\d+)?)$/.exec(t);
        if (m) {
            const i = suma(Q(1n), prod(Q(m[1] === '-' ? -1n : 1n), quoc(decimal(m[2]), Q(100n))));
            return igual(i, decimal(m[3])) ? '' : `${t}: l’índex no és 1 ${m[1]} ${m[2]}/100`;
        }
        const v = /^×(\d+(?:,\d+)?)⇒«(puja|baixa)un»(\d+(?:,\d+)?)%$/.exec(t);
        if (v) {
            const tot = decimal(v[1]);
            const dif = suma(tot, Q(-1n));
            const puja = dif[0] > 0n;
            const pc = prod(puja ? dif : prod(Q(-1n), dif), Q(100n));
            return puja === (v[2] === 'puja') && igual(pc, decimal(v[3])) ? '' : `${t}: no quadra amb × ${v[1]}`;
        }
        if (!t.includes('=')) return '';
        const parts = t.split('=');
        const x = item.x || Q(0n);
        try {
            const vals = (/^x=[^=]*%$/.test(t) ? t.replace(/%/g, '').split('=') : parts).map(p => avalua(p, x));
            if (vals.some(z => !igual(z, vals[0]))) return `${t} no és cert amb x = ${x.join('/')}`;
        } catch (e) {
            return `${t}: ${e.message}`;
        }
        void d;
        return '';
    }
    provaActivitat('percentatges', {
        exercicis: exercicis(),
        eines: w,
        text: true,
        veritat,
        maxPeces: 8,
        minExercicis: 1500,
    });
    const llista = l => l.join('\n      → ');
    ok('KaTeX dibuixa les files i les fórmules de les frases', !dolents.katex.length, llista(dolents.katex));
    ok('les frases són en segona persona', !dolents.plurals.length, llista(dolents.plurals));
    ok('l’enunciat porta les dues dades marcades', !dolents.dades.length, llista(dolents.dades));
    ok('la barra i la proporció (amb la x) als nivells 1–4', !dolents.proporcio.length, llista(dolents.proporcio));
    ok('l’últim pas, ressaltat', !dolents.final.length, llista(dolents.final));
    ok('amb la Maryam, &signe tria augment o rebaixa', !maryam.signe.length, llista(maryam.signe));
    ok('amb la Maryam, «factor multiplicador», mai «índex»', !maryam.paraules.length, llista(maryam.paraules));
    ok(
        'amb la Maryam, el nivell 1: primer la proporció i després «Expressa … com un decimal», sense fraccions',
        !maryam.decimal.length,
        llista(maryam.decimal)
    );
}

suite('3. El model no s’ho empassa tot');
{
    ok('x/80 = 45/100 amb x = 36', igual(avalua('((x)/(80))', Q(36n)), avalua('((45)/(100))', Q(0n))));
    ok('… i no amb x = 43,2', !igual(avalua('((x)/(80))', decimal('43,2')), avalua('((45)/(100))', Q(0n))));
    ok('38,25 : 0,75 = 51', igual(avalua('38,25:0,75', Q(0n)), Q(51n)));
}

finish('TESTS DE LA PISSARRA DE PERCENTATGES');
