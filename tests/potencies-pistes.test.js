/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/potencies-pistes.test.js
 * ROL: «Pista primer, solució al darrer intent» als reptes 4 i 5 de «Potències».
 *      · Cap pista no diu el resultat: per a cada exercici generat i cada error
 *        previst, la pista no conté la resposta del pas ni la del final.
 *      · Cada codi d'error té pista, i l'explicació del darrer intent és la de sempre.
 *      · El controlador: la pista mentre queda un intent, només amb ?guia=, i
 *        l'explicació final es repeteix sota l'expressió.
 * ÚS: node tests/potencies-pistes.test.js
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, suite, ok, eq, finish, loadModule } = require('./harness');

const w = loadModule(['js/utils.js', 'js/algebra/racionals.js', 'js/potencies/reptes-nous.js'], { seed: 20261221 });
const { generaRepte4, generaRepte5, comprova, PISTES_POT, MISSATGES_POT, PISTA_GENERICA, ESCRIPTURA_POT } = w;

// One normal form for both sides: no tags, no spaces, one minus sign, exponents as ^n
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const normal = s =>
    String(s)
        .replace(/<sup[^>]*>(.*?)<\/sup>/g, '^$1')
        .replace(/<[^>]*>/g, ' ')
        .replace(/&thinsp;/g, '')
        .replace(/−|⁻(?![⁰¹²³⁴⁵⁶⁷⁸⁹])/g, '-')
        .replace(/⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, t => '^' + [...t].map(c => (c === '⁻' ? '-' : SUP.indexOf(c))).join(''))
        .replace(/\s+/g, '');
// A whole token: «1» is not inside «10», «1/8» or «2^1»; a sentence's full stop or comma does not hide it
const conte = (text, resposta) => {
    const t = normal(text);
    const r = normal(resposta).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?<![\\d/^-]|\\d,)${r}(?![\\d/^]|,\\d)`).test(t);
};

/** Every way of writing what a step (or the whole exercise) asks for. */
function respostes(ex, pas) {
    const dec = ESCRIPTURA_POT.dec;
    const final = [];
    if (ex.tipus === 'zero') final.push('1', '= 1');
    if (ex.tipus === 'neg')
        final.push(`1/${ex.dades.a}${ESCRIPTURA_POT.supTxt(ex.dades.n)}`, `1/${ex.dades.a ** ex.dades.n}`);
    if (pas.mena === 'tria') return [...final, pas.opcions.find(([v]) => v === pas.solucio)[1]];
    if (pas.mena === 'fraccio') return [...final, pas.solucio.join('/')];
    if (pas.mena === 'exponent') return [...final, String(pas.solucio)];
    if (pas.mena === 'decimal') return [...final, dec(pas.solucio)];
    return [...final, `${dec(pas.solucio.m)} · 10${ESCRIPTURA_POT.supTxt(pas.solucio.e)}`];
}
// The wrong answer of an entry of pas.errors, as the page sends it to comprova()
const escrit = (pas, v) => {
    if (pas.mena === 'tria') return v;
    if (pas.mena === 'fraccio') return { num: String(v[0]), den: String(v[1]) };
    if (pas.mena === 'exponent') return String(v);
    if (pas.mena === 'decimal') return ESCRIPTURA_POT.dec(v);
    return { m: ESCRIPTURA_POT.dec(v.m), e: String(v.e) };
};

suite('The matcher catches a hint that states the result');
ok(
    'a fraction, written with superscript or as a number',
    conte('Val 1/2³.', '1/2³') && conte('o sigui 1/8, oi?', '1/8')
);
ok('«= 1» at the end of a sentence', conte('7⁰ = 1.', '1') && conte('és −5.', '-5'));
ok('not a digit inside another number', !conte('10² i 1/8 i 3,1', '1') && !conte('potències de 10', '0'));

suite('No hint states the result (every generator, every wrong answer)');
const vistos = new Set();
const fallades = [];
let errors = 0;
for (let opIdx = 0; opIdx < 8; opIdx++)
    for (let k = 0; k < 400; k++)
        for (const ex of [generaRepte4(opIdx), generaRepte5(opIdx)])
            for (const pas of ex.passos)
                for (const [v, codi, missatge] of pas.errors) {
                    const r = comprova(pas, escrit(pas, v));
                    if (r.estat !== 'error') continue; // a soft warning costs no attempt
                    errors++;
                    vistos.add(r.codi);
                    if (!r.pista || r.missatge !== missatge || r.codi !== codi)
                        fallades.push([ex.text, codi, 'incomplete']);
                    else if (respostes(ex, pas).some(s => conte(r.pista, s))) fallades.push([ex.text, codi, r.pista]);
                }
eq(`${errors} wrong answers: none without hint or with the result in it`, JSON.stringify(fallades.slice(0, 5)), '[]');
const codis = Object.keys(MISSATGES_POT).sort();
eq('every message code has a hint', JSON.stringify(Object.keys(PISTES_POT).sort()), JSON.stringify(codis));
eq('every code was generated', JSON.stringify([...vistos].sort()), JSON.stringify(codis));
ok('the generic hint has no digits', !/\d/.test(PISTA_GENERICA));

suite('AJUST_SENTIT says which way the mantissa moves');
ok('it shrinks', PISTES_POT.AJUST_SENTIT(32, 3.2).includes('més petita'));
ok('it grows', PISTES_POT.AJUST_SENTIT(0.5, 5).includes('més gran'));

suite('The controller');
const js = fs.readFileSync(path.join(ROOT, 'js/potencies/potencies.js'), 'utf8');
ok(
    'the hint only with ?guia= and while an attempt is left',
    /MODE_GUIA && state\.attemptsLeft > 1\) \{[\s\S]{0,200}r\.pista \|\| PISTA_GENERICA/.test(js)
);
ok(
    'the last explanation is repeated under the expression',
    /showCorrectAnswer\(currentProblem\);\s*mostraExplicacio\(\);/.test(js)
);
ok('and removed for the next question', /MAX_INTENTS;\s*treuExplicacio\(\);/.test(js));

finish('potencies-pistes.test.js');
