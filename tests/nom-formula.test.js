/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/nom-formula.test.js
 * ROL: El nom en paraules de les fórmules dels botons (js/nom-formula.js), per als lectors de pantalla.
 * ÚS: node tests/nom-formula.test.js
 * ============================================================================
 */
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, eq, finish } = require('./harness');
const carrega = f => import(pathToFileURL(path.join(ROOT, f)).href);

global.window = { location: { search: '' } }; // els bancs de preguntes en llegeixen els paràmetres

(async () => {
    const { nomFormula } = await carrega('js/nom-formula.js');
    suite('Casos');
    for (const [tex, nom] of [
        ['\\frac{2x}{x^{2}+1}', '2x partit per (x elevat a 2 més 1)'],
        ['2x\\sin(x^2-3x)', '2x sinus de (x elevat a 2 menys 3x)'],
        ['-\\infty', 'menys infinit'],
        ['x \\le 0{,}5', 'x més petit o igual que 0,5'],
        ['25\\,\\%', '25 per cent'],
        ['\\sqrt{3}', 'arrel quadrada de 3'],
    ])
        eq(tex, nomFormula(tex), nom);

    suite('Les opcions de les activitats');
    for (const a of ['derivades', 'integrals', 'probabilitat']) {
        const { QuestionBank } = await carrega(`js/${a}/question-bank.js`);
        const dolents = new Set();
        for (let i = 0; i < 1500; i++) {
            const q = QuestionBank.generateChallenge((i % 3) + 1);
            const noms = q.options.map(o => nomFormula(o.tex));
            noms.forEach((n, k) => (!n || /[\\{}^_]/.test(n)) && dolents.add(q.options[k].tex));
            if (new Set(noms).size !== noms.length) dolents.add(`repetits: ${q.options.map(o => o.tex)}`);
        }
        ok(`${a}: totes les opcions tenen un nom, i diferent`, !dolents.size, [...dolents].slice(0, 3).join(' | '));
    }
    finish('Nom de les fórmules');
})();
