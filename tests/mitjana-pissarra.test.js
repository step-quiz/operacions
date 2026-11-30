/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/mitjana-pissarra.test.js
 * ROL: La «Resolució pas a pas» de «Mitjana aritmètica» (js/mitjana/resolucio.js, decisió 35): la bateria comuna
 *      (tests/pissarra-activitat.js) amb un model independent, i els canvis de l'activitat (?tipus=, «Mira com
 *      es resol», pesos sense el 33-33-34).
 * ARQUITECTURA:
 * - Model: les dues mitjanes de cada exercici es calculen aquí en centèsimes enteres (les notes són quarts). A la
 *   taula, cada producte és nota · pes, cada suma és la de la seva columna i el nombre de notes és el de files.
 *   Cada fila TeX (text pla de comprova.js textPla) s'avalua amb «Mitjana» = la mitjana de l'exercici (la
 *   ponderada, al nivell 2) i «Sense pesos» = l'aritmètica: «=» exacte, «≈» amb 0,005 com a màxim (l'arrodoniment a dues xifres); la fila final
 *   compara les dues notes amb «<», «>» o «=».
 * - La taula no canvia de mida: totes les caselles hi són des del primer pas.
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, suite, ok, eq, finish, loadModule } = require('./harness');

const w = loadModule(
    [
        'js/utils.js',
        'js/mitjana/math-engine.js',
        'js/mitjana/strings.js',
        'js/mitjana/question-bank.js',
        'js/pissarra/formules.js',
        'js/pissarra/comprova.js',
        'js/mitjana/resolucio.js',
    ],
    { seed: 20261130 }
);
const { ResolucioMI: R, QuestionBank, textPla } = w;
const katex = require(path.join(ROOT, 'vendor/katex-0.16.11/katex.min.js'));
const katexOk = tex =>
    !/katex-error/.test(
        katex.renderToString(tex, { throwOnError: false, strict: 'ignore', trust: c => c.command === '\\htmlData' })
    );

const cent = x => Math.round(x * 100);
const nombre = t => Number(t.replace(',', '.'));
/** Les dues mitjanes (valors reals) d'un exercici. */
function mitjanes(ex) {
    const notes = ex.files.map(f => cent(f.nota));
    const simple = notes.reduce((s, x) => s + x, 0) / notes.length / 100;
    if (!ex.ponderada) return { simple, mitjana: simple };
    const sp = ex.files.reduce((s, f) => s + cent(f.nota) * f.pes, 0);
    const pes = ex.files.reduce((s, f) => s + f.pes, 0);
    return { simple, mitjana: sp / pes / 100 };
}
function avalua(expr) {
    const js = expr.replace(/(\d),(\d)/g, '$1.$2');
    if (!/^[\d.+\-*/() ]+$/.test(js)) throw new Error(`no s'entén «${expr}»`);
    return Function(`return (${js});`)();
}

suite('1. Els nivells, l’activitat i l’enllaç');
{
    eq('dos nivells', R.NIVELLS.join(), '1,2');
    eq('nivell 1: sense pesos', R.exercici(1).ponderada, false);
    eq('nivell 2: amb pesos', R.exercici(2).ponderada, true);
    let dolents = 0;
    for (let i = 0; i < 2000; i++) {
        const q = QuestionBank.generateChallenge('ponderada');
        if (q.type !== 'weighted' || q.weights.includes(33) || q.weights.reduce((s, x) => s + x, 0) !== 100) dolents++;
        if (QuestionBank.generateChallenge('simple').type !== 'simple') dolents++;
    }
    ok('?tipus= tria el tipus, i els pesos sumen 100 sense el 33-33-34', dolents === 0);
    const act = fs.readFileSync(path.join(ROOT, 'js/mitjana/mitjana.js'), 'utf8');
    ok(
        'l’activitat hi enllaça («Mira com es resol», nivell 1 o 2 segons el tipus)',
        /resolucio\.html\?activitat=mitjana&nivell=\$\{challengeData\.type === 'weighted' \? 2 : 1\}/.test(act)
    );
    ok('l’activitat llegeix ?tipus=simple|ponderada', /\['simple', 'ponderada'\]\.includes\(/.test(act));
    ok(
        'la pàgina té l’enllaç #mira-com',
        /id="mira-com"[^>]*target="_blank"/.test(fs.readFileSync(path.join(ROOT, 'mitjana.html'), 'utf8'))
    );
    ok(
        'index.html ofereix l’opció del tipus',
        /'mitjana\.html': \[\s*\{ param: 'tipus'/.test(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'))
    );
}

suite('2. La pissarra de cada exercici (bateria comuna i model independent)');
{
    const { provaActivitat } = require('./pissarra-activitat');
    const PLURAL = /\b(calculem|fem|tenim|sabem|sumem|dividim|multipliquem|comptem|comparem)\b/i;
    const dolents = { katex: [], plurals: [], taula: [], mida: [], comparacio: [], final: [] };
    const anota = (l, t) => l.length < 5 && l.push(t);
    function* exercicis() {
        for (const nivell of R.NIVELLS)
            for (let k = 0; k < 1000; k++) {
                const ex = R.exercici(nivell);
                const passos = R.passos(ex);
                const on = `nivell ${nivell}, ${JSON.stringify(ex.files)}`;
                if (k < 40)
                    for (const p of passos) {
                        for (const f of p.files.filter(f => f && !f.startsWith('<')))
                            if (!katexOk(f)) anota(dolents.katex, `${on}: ${f}`);
                        for (const m of p.text.matchAll(/\$([^$]+)\$/g))
                            if (!katexOk(m[1])) anota(dolents.katex, `${on}: ${m[1]}`);
                        if (PLURAL.test(p.text)) anota(dolents.plurals, `${on}: «${p.text}»`);
                    }
                // La taula: les mateixes caselles a tots els passos (no canvia de mida)
                const caselles = passos.map(p => (p.files[0].match(/<td/g) || []).length);
                if (new Set(caselles).size !== 1) anota(dolents.mida, `${on}: ${caselles.join(',')}`);
                // L'últim pas: ressaltat; a la ponderada, la comparació amb dues marques
                const ultim = passos[passos.length - 1];
                const fi = ultim.files
                    .map((f, i) => [f, i])
                    .filter(([f]) => f)
                    .pop();
                if (!/\bfinal\b/.test(ultim.classes[fi[1]])) anota(dolents.final, on);
                if (ex.ponderada && !(/marca=solucio/.test(fi[0]) && /marca=tria/.test(fi[0])))
                    anota(dolents.comparacio, on);
                yield { on, passos, files: R.files(ex), ex };
            }
    }
    function veritatTaula(html, ex) {
        const v = {};
        for (const m of html.matchAll(/data-k="M\w*?k(\w+)"[^>]*>([^<]*)</g)) v[m[1]] = m[2];
        const errors = [];
        ex.files.forEach((f, i) => {
            if (nombre(v['n' + i]) !== f.nota) errors.push(`nota ${i}`);
            if (ex.ponderada && nombre(v['w' + i]) !== f.pes) errors.push(`pes ${i}`);
            if (v['p' + i] !== undefined && cent(nombre(v['p' + i])) !== cent(f.nota) * f.pes)
                errors.push(`producte ${i}`);
        });
        const suma = c => ex.files.reduce((s, f) => s + c(f), 0);
        if (v.tn !== undefined && cent(nombre(v.tn)) !== suma(f => cent(f.nota))) errors.push('suma de notes');
        if (v.tc !== undefined && Number(v.tc) !== ex.files.length) errors.push('nombre de notes');
        if (v.tw !== undefined && Number(v.tw) !== suma(f => f.pes)) errors.push('suma de pesos');
        if (v.tp !== undefined && cent(nombre(v.tp)) !== suma(f => cent(f.nota) * f.pes))
            errors.push('suma de productes');
        return errors.join(', ');
    }
    function veritat(fila, item) {
        if (fila.startsWith('<')) return veritatTaula(fila, item.ex);
        const { simple, mitjana } = mitjanes(item.ex);
        let t = textPla(fila);
        const comp = /^(\d+(?:,\d+)?)([<>=])(\d+(?:,\d+)?)$/.exec(t);
        if (comp) {
            const [a, b] = [nombre(comp[1]), nombre(comp[3])];
            const okRel = comp[2] === '<' ? a < b : comp[2] === '>' ? a > b : a === b;
            return Math.abs(a - mitjana) <= 0.005 + 1e-9 && Math.abs(b - simple) <= 0.005 + 1e-9 && okRel
                ? ''
                : `${t}: la comparació no quadra (${mitjana}, ${simple})`;
        }
        t = t.replace('«Mitjana»', `(${mitjana})`).replace('«Sensepesos»', `(${simple})`);
        if (/«/.test(t)) return `${t}: text que no s'avalua`;
        try {
            const grups = t.split('≈').map(g => g.split('=').map(avalua));
            for (const g of grups) if (g.some(z => Math.abs(z - g[0]) > 1e-9)) return `${textPla(fila)} no és cert`;
            if (grups.length === 2 && Math.abs(grups[0][0] - grups[1][0]) > 0.005 + 1e-9)
                return `${textPla(fila)}: l’aproximació no quadra`;
            if (grups.length === 2 && Math.abs(grups[0][0] - grups[1][0]) < 1e-12)
                return `${textPla(fila)}: «≈» entre dos valors iguals`;
        } catch (e) {
            return `${textPla(fila)}: ${e.message}`;
        }
        return '';
    }
    provaActivitat('mitjana', {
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
    ok('la taula té les mateixes caselles a tots els passos', !dolents.mida.length, llista(dolents.mida));
    ok('l’última línia, ressaltada', !dolents.final.length, llista(dolents.final));
    ok(
        'ponderada: l’última línia compara les dues notes amb dues marques',
        !dolents.comparacio.length,
        llista(dolents.comparacio)
    );
}

suite('3. El model no s’ho empassa tot');
{
    ok('(13,5)/(2) = 6,75', avalua('(13,5)/(2)') === 6.75);
    ok('6,4166… ≈ 6,42', Math.abs(avalua('38,5/6') - 6.42) < 0.005);
    ok('… i no ≈ 6,4', Math.abs(avalua('38,5/6') - 6.4) > 0.005 + 1e-9);
    ok('9,875 ≈ 9,88 (arrodonit cap amunt: just 0,005)', Math.abs(avalua('19,75/2') - 9.88) <= 0.005 + 1e-9);
}

finish('TESTS DE LA PISSARRA DE LA MITJANA');
