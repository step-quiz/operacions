/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/expressions-algebraiques-pissarra.test.js
 * ROL: La «Resolució pas a pas» d'«Expressions algebraiques» (js/expressions-algebraiques/resolucio.js,
 *      decisió 31): la bateria comuna (tests/pissarra-activitat.js) amb un model independent.
 * ARQUITECTURA:
 * - Model: cada línia (text pla de comprova.js textPla) es llegeix amb un analitzador propi (lletres x, y,
 *   k, m; producte implícit; exponents que poden ser una suma, x^(2+3)) i s'avalua amb BigInt en uns quants
 *   punts. Una línia acabada és igual a l'enunciat a tots els punts; una línia a mig escriure (classe
 *   «parcial»: la pissarra l'escriu terme a terme) és el principi d'una línia acabada de l'exercici.
 * - L'última línia: la de l'enunciat, ja reduïda (cap parell de termes semblants) i en l'ordre de la
 *   resposta de l'activitat (de grau més alt a més baix), ressaltada.
 * - Les decisions del David: les fletxes (una per pas, del factor de fora a un terme de dins; als binomis, les
 *   del primer terme per damunt i les del segon per sota), el pas que marca els termes semblants (cami0–2),
 *   el detall només al producte de monomis i al −1 que no s'escriu, les lletres (x la meitat, k i m), els
 *   nivells, i l'enllaç de l'activitat.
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
        'js/expressions-algebraiques/strings.js',
        'js/expressions-algebraiques/math-engine.js',
        'js/pissarra/formules.js',
        'js/pissarra/comprova.js',
        'js/expressions-algebraiques/resolucio.js',
    ],
    { seed: 20261129 }
);
const { ResolucioEA: R, textPla } = w;
const katex = require(path.join(ROOT, 'vendor/katex-0.16.11/katex.min.js'));
const katexOk = tex =>
    !/katex-error/.test(
        katex.renderToString(tex, { throwOnError: false, strict: 'ignore', trust: c => c.command === '\\htmlData' })
    );

// ── El model: llegir i avaluar una línia ──

/**
 * Un analitzador d'expressions en text pla: + − · * ( ) ^(…) i producte implícit (3x, 2(x + 1), (x)(y)).
 * Torna una funció de les lletres (BigInt) o llança un error si el text no és una expressió sencera.
 */
function llegeix(text) {
    const s = text.replace(/−/g, '-').replace(/\s+/g, '');
    let i = 0;
    const fi = () => i >= s.length;
    function expressio() {
        let termes = [];
        let signe = 1n;
        if (s[i] === '+' || s[i] === '-') signe = s[i++] === '-' ? -1n : 1n;
        termes.push([signe, terme()]);
        while (!fi() && (s[i] === '+' || s[i] === '-')) {
            const sg = s[i++] === '-' ? -1n : 1n;
            termes.push([sg, terme()]);
        }
        return v => termes.reduce((a, [sg, t]) => a + sg * t(v), 0n);
    }
    function terme() {
        const fs = [potencia()];
        for (;;) {
            if (s[i] === '·' || s[i] === '*') {
                i++;
                fs.push(potencia());
            } else if (!fi() && /[(0-9a-z]/.test(s[i])) fs.push(potencia());
            else break;
        }
        return v => fs.reduce((a, f) => a * f(v), 1n);
    }
    function potencia() {
        const b = primari();
        if (s[i] !== '^') return b;
        i++;
        if (s[i] !== '(') throw new Error(`exponent sense parèntesi a ${text}`);
        i++;
        const e = expressio();
        if (s[i++] !== ')') throw new Error(`falta «)» a l'exponent de ${text}`);
        return v => b(v) ** e(v);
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
            return v => -p(v);
        }
        const nm = /^\d+/.exec(s.slice(i));
        if (nm) {
            i += nm[0].length;
            const n = BigInt(nm[0]);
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
// Els punts on es comparen: la lletra principal (x, k o m) i la y, amb valors diferents i alguns negatius
const PUNTS = [
    [2n, 3n],
    [-3n, 5n],
    [7n, -2n],
    [-5n, -7n],
    [11n, 13n],
    [4n, -9n],
    [-13n, 6n],
].map(([a, b]) => ({ x: a, k: a, m: a, y: b }));
const valors = f => PUNTS.map(p => f(p));
const iguals = (a, b) => a.length === b.length && a.every((v, j) => v === b[j]);
/** Una línia en text pla, sense el «=» del davant. */
const textDe = fila => textPla(fila).replace(/^=/, '');
/** Els termes d'una línia (per veure si és el principi d'una altra): «+3x», «-12», «-(» … */
const tokens = t => t.match(/[+-]?[^+-]+|[+-]$/g) || [];
const esPrincipi = (a, b) => {
    const ta = tokens(a),
        tb = tokens(b);
    return ta.length <= tb.length && ta.every((x, j) => x === tb[j] || (j === ta.length - 1 && tb[j].startsWith(x)));
};

/** El polinomi reduït d'una línia, a partir dels seus termes: [{ grau, clau, coef }]; null si no és una suma de monomis. */
function monomis(text) {
    const out = [];
    for (const t of tokens(text)) {
        const m = /^([+-]?)(\d*)((?:[xykm](?:\^\(\d+\))?)*)$/.exec(t);
        if (!m) return null;
        const lletres = [...m[3].matchAll(/([xykm])(?:\^\((\d+)\))?/g)].map(([, l, e]) => [l, Number(e || 1)]);
        out.push({
            grau: lletres.reduce((s, [, e]) => s + e, 0),
            clau: lletres.map(([l, e]) => l + e).join(''),
            coef: (m[1] === '-' ? -1 : 1) * Number(m[2] || 1),
        });
    }
    return out;
}

// ─────────────────────────────────────────────────────────────────────────────
suite('1. Els nivells, les lletres i l’enllaç');
{
    eq('set nivells', R.NIVELLS.join(), '1,2,3,4,5,6,7');
    const lletres = { x: 0, k: 0, m: 0 };
    const malNivell = [];
    for (const nivell of R.NIVELLS)
        for (let k = 0; k < 200; k++) {
            const ex = R.exercici(nivell);
            lletres[ex.lletra]++;
            const t = textDe(R.passos(ex)[0].files[0]).replace(/\^\([^)]*\)/g, '');
            const parentesis = (t.match(/\(/g) || []).length;
            const bo =
                nivell === 1
                    ? !/[()·*]/.test(t)
                    : nivell === 2
                      ? /[·*]/.test(t) && !/\([^)]*[+]/.test(t.replace(/\(-[^()]*\)/g, ''))
                      : nivell <= 5
                        ? parentesis >= 1 && ex.expr.some(f => f.length === 2 && f[0].length === 1)
                        : ex.expr.some(f => f.filter(p => p.length > 1).length === 2);
            if (!bo && malNivell.length < 5) malNivell.push(`nivell ${nivell}: ${t}`);
        }
    ok('cada nivell, les expressions del seu tipus', !malNivell.length, malNivell.join('\n      → '));
    const total = lletres.x + lletres.k + lletres.m;
    ok(
        `una lletra: la meitat x i l’altra meitat k o m (x ${lletres.x}, k ${lletres.k}, m ${lletres.m})`,
        Math.abs(lletres.x / total - 0.5) < 0.05 && Math.abs(lletres.k / total - 0.25) < 0.05
    );
    const dues = R.exercici(5, { lletres: '2' });
    ok('amb lletres=2, x i y', dues.lletra === 'x' && dues.dues === true);
    eq(
        'nivellDe: el nivell de la pissarra d’una pregunta de l’activitat',
        [
            ['reduir', 3],
            ['monomis', 2],
            ['distributiva', 1],
            ['distributiva', 2],
            ['distributiva', 3],
            ['binomis', 1],
            ['binomis', 2],
            ['binomis', 3],
        ]
            .map(([t, n]) => R.nivellDe(t, n))
            .join(),
        '1,2,3,4,5,6,6,7'
    );
    const activitat = fs.readFileSync(
        path.join(ROOT, 'js/expressions-algebraiques/expressions-algebraiques.js'),
        'utf8'
    );
    ok(
        'l’activitat hi enllaça («Mira com es resol», amb el nivell i les lletres)',
        /resolucio\.html\?activitat=expressions-algebraiques&nivell=/.test(activitat) && /lletres=2/.test(activitat)
    );
}

// ─────────────────────────────────────────────────────────────────────────────
suite('2. La pissarra de cada expressió (bateria comuna i model independent)');
{
    const { provaActivitat } = require('./pissarra-activitat');
    const PLURAL =
        /\b(calculem|fem|tenim|sabem|passem|sumem|restem|dividim|multipliquem|aïllem|resolem|treiem|agrupem)\b/i;
    const dolents = { katex: [], plurals: [], final: [], fletxes: [], marques: [], detall: [] };
    const anota = (l, t) => l.length < 5 && l.push(t);
    let ambFletxes = 0,
        ambBinomis = 0,
        ambMarques = 0,
        ambDetall = 0,
        vistesDetall = 0;
    function* exercicis() {
        for (const nivell of R.NIVELLS)
            for (const lletres of ['', '2'])
                for (let k = 0; k < (lletres ? 60 : 180); k++) {
                    const ex = R.exercici(nivell, { lletres });
                    const on = `nivell ${nivell}${lletres ? ' (x i y)' : ''}, ${textDe(R.passos(ex)[0].files[0])}`;
                    const passos = R.passos(ex);
                    const vista = ({ oberts }) => R.passos(ex, { oberts });
                    const tots = vista({ oberts: new Set(passos.filter(p => p.teDetall).map(p => p.id)) });
                    // Les línies acabades de l'exercici (totes les vistes): una de parcial n'és el principi
                    const completes = new Set();
                    for (const ps of [passos, tots])
                        for (const p of ps)
                            p.files.forEach((f, i) => {
                                if (f && !/\bparcial\b/.test(p.classes[i])) completes.add(textDe(f));
                            });
                    const enunciat = valors(llegeix(textDe(passos[0].files[0])));
                    // KaTeX i la segona persona
                    if (k < 25)
                        for (const ps of [passos, tots])
                            for (const p of ps) {
                                for (const f of p.files.filter(Boolean))
                                    if (!katexOk(f)) anota(dolents.katex, `${on}: ${f}`);
                                for (const m of p.text.matchAll(/\$([^$]+)\$/g))
                                    if (!katexOk(m[1])) anota(dolents.katex, `${on}: ${m[1]}`);
                                if (PLURAL.test(p.text)) anota(dolents.plurals, `${on}: «${p.text}»`);
                            }
                    // L'última línia: reduïda, endreçada i ressaltada
                    const ultim = passos[passos.length - 1];
                    const fi = ultim.files
                        .map((f, i) => [f, i])
                        .filter(([f]) => f)
                        .pop();
                    const ms = monomis(textDe(fi[0]));
                    const claus = ms ? ms.map(m => m.clau) : [];
                    const endrecat = ms && ms.every((m, j) => j === 0 || m.grau <= ms[j - 1].grau);
                    if (
                        !ms ||
                        new Set(claus).size !== claus.length ||
                        !endrecat ||
                        !/\bfinal\b/.test(ultim.classes[fi[1]])
                    )
                        anota(dolents.final, `${on}: ${textDe(fi[0])} (${ultim.classes[fi[1]]})`);
                    // Les fletxes: una més per pas dins d'un parèntesi; als binomis, el segon terme per sota
                    for (const p of tots) {
                        const fl = p.fletxes || [];
                        if (!fl.length) continue;
                        ambFletxes++;
                        const des = [...new Set(fl.map(f => f.de))];
                        const sotaDe = de => fl.filter(f => f.de === de).map(f => !!f.sota);
                        if (des.some(de => new Set(sotaDe(de)).size > 1))
                            anota(dolents.fletxes, `${on}: ${JSON.stringify(fl)}`);
                        if (des.length === 2) {
                            ambBinomis++;
                            if (sotaDe(des[0])[0] || !sotaDe(des[1])[0])
                                anota(dolents.fletxes, `${on}: el primer terme per damunt, el segon per sota`);
                        }
                        const fila = p.files.find(f => f.includes(`k=${fl[0].de}`)) || '';
                        if (!fl.every(f => fila.includes(`k=${f.de}`) && fila.includes(`k=${f.a}`)))
                            anota(dolents.fletxes, `${on}: una fletxa entre dues línies`);
                    }
                    passos.forEach((p, i) => {
                        if (i > 0 && (p.fletxes || []).length > (passos[i - 1].fletxes || []).length + 1)
                            anota(dolents.fletxes, `${on}, pas ${p.id}: més d’una fletxa nova`);
                    });
                    // El pas que marca els termes semblants: només marques cami0–2, i només en aquest pas
                    for (const p of passos)
                        if (/^(Dins del parèntesi, busca|Busca) els termes semblants/.test(p.text)) {
                            ambMarques++;
                            const marques = new Set(p.files.join('').match(/marca=[a-z0-9]+/g) || []);
                            if (![...marques].length || [...marques].some(m => !/^marca=cami[012]$/.test(m)))
                                anota(dolents.marques, `${on}: ${[...marques]}`);
                        }
                    // El detall: només al producte de monomis i al −1 que no s'escriu
                    for (const p of passos)
                        if (p.teDetall) {
                            ambDetall++;
                            const obert = vista({ oberts: new Set([p.id]) });
                            const sub = obert.filter(q => q.pare === p.id);
                            const ok1 =
                                nivell === 2
                                    ? sub.length === 3
                                    : sub.length === 2 && /un \$1\$ que no s’escriu/.test(sub[0].text);
                            if (!ok1) anota(dolents.detall, `${on}, pas ${p.id}: ${sub.map(q => q.text).join(' / ')}`);
                            vistesDetall++;
                        }
                    yield { on, passos, vista, files: R.files(ex), ex, completes: [...completes], enunciat };
                }
    }
    /** Una línia és certa: acabada, igual a l'enunciat; a mig escriure, el principi d'una d'acabada. */
    function veritat(fila, item) {
        const t = textDe(fila);
        try {
            if (iguals(valors(llegeix(t)), item.enunciat)) return '';
        } catch (e) {
            /* una línia a mig escriure (p. ex. amb un parèntesi obert) no es pot llegir sencera */
        }
        if (item.completes.some(c => c !== t && esPrincipi(t, c) && iguals(valors(llegeix(c)), item.enunciat)))
            return '';
        return `${t} no és igual a l’enunciat ni el principi d’una línia que ho sigui`;
    }
    provaActivitat('expressions-algebraiques', {
        exercicis: exercicis(),
        eines: w,
        text: true,
        veritat,
        maxPeces: 16,
        minExercicis: 1600,
    });
    const llista = l => l.join('\n      → ');
    ok('KaTeX dibuixa totes les files i les fórmules de les frases', !dolents.katex.length, llista(dolents.katex));
    ok('les frases són en segona persona', !dolents.plurals.length, llista(dolents.plurals));
    ok(
        'l’última línia: reduïda, en l’ordre de la resposta (de grau més alt a més baix) i ressaltada',
        !dolents.final.length,
        llista(dolents.final)
    );
    ok(
        `les fletxes (${ambFletxes} passos, ${ambBinomis} de binomis): una de nova per pas, a la línia de dalt; als binomis, el primer terme per damunt i el segon per sota`,
        ambFletxes > 1000 && ambBinomis > 200 && !dolents.fletxes.length,
        llista(dolents.fletxes)
    );
    ok(
        `el pas que marca els termes semblants (${ambMarques}): només cami0, cami1 i cami2`,
        ambMarques > 500 && !dolents.marques.length,
        llista(dolents.marques)
    );
    ok(
        `el detall (${ambDetall}): el producte de monomis (3 subpassos) i el −1 que no s’escriu (2), res més`,
        ambDetall > 300 && vistesDetall === ambDetall && !dolents.detall.length,
        llista(dolents.detall)
    );
}

// ─────────────────────────────────────────────────────────────────────────────
suite('3. El model independent no s’ho empassa tot (mutacions)');
{
    const ex = R.exercici(6);
    const passos = R.passos(ex);
    const ultima = passos[passos.length - 1].files.filter(Boolean).pop();
    const enunciat = valors(llegeix(textDe(passos[0].files[0])));
    ok('l’última línia és igual a l’enunciat', iguals(valors(llegeix(textDe(ultima))), enunciat));
    const mal = textDe(ultima).replace(/\d+$/, d => String(Number(d) + 1));
    ok('un terme independent canviat ja no ho és', !iguals(valors(llegeix(mal)), enunciat));
    ok(
        'esPrincipi: «3x» és el principi de «3x-12»; «3x-1» no ho és de «3x+12»',
        esPrincipi('3x', '3x-12') && !esPrincipi('3x-1', '3x+12')
    );
    eq(
        'monomis: 2x^(2)-17x+7',
        JSON.stringify(monomis('2x^(2)-17x+7').map(m => [m.grau, m.coef])),
        '[[2,2],[1,-17],[0,7]]'
    );
}

finish('TESTS DE LA PISSARRA D’EXPRESSIONS ALGEBRAIQUES');
