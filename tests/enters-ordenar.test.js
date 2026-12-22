/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/enters-ordenar.test.js
 * ROL: Els tres reptes de «Ordenar nombres enters»: sempre tenen resposta i cap nombre repetit.
 * ÚS: node tests/enters-ordenar.test.js
 * ============================================================================
 */
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, finish } = require('./harness');
const carrega = f => import(pathToFileURL(path.join(ROOT, f)).href);

(async () => {
    const { generateChallenge, solucioRepte } = await carrega('js/enters-ordenar/reptes.js');
    const N = 20000;
    const tots = t => Array.from({ length: N }, () => generateChallenge(t));
    const enRang = x => Number.isInteger(x) && x >= -9 && x <= 9;

    suite(`${N} reptes de cada tipus`);
    const r1 = tots(1);
    ok(
        '1: dos nombres diferents i el signe correcte',
        r1.every(d => enRang(d.p) && enRang(d.q) && d.p !== d.q && d.correctSign === (d.p < d.q ? '<' : '>'))
    );
    const r2 = tots(2);
    ok(
        '2: sempre hi ha un enter entre els dos',
        r2.every(d => enRang(d.p) && enRang(d.q) && d.q - d.p >= 2)
    );
    const r3 = tots(3);
    ok(
        '3: vuit nombres diferents, de −9 a 9',
        r3.every(d => d.nums.length === 8 && new Set(d.nums).size === 8 && d.nums.every(enRang))
    );
    ok(
        "3: n'hi ha entre 2 i 4 de menors que r",
        r3.every(d => [2, 3, 4].includes(d.nums.filter(n => n < d.r).length))
    );
    ok(
        '3: cap nombre no comença marcat',
        r3.every(d => d.locked.length === 8 && !d.locked.some(Boolean))
    );

    suite('La solució, quan s’acaben els intents');
    const S = (t, d) => solucioRepte(t, d);
    ok('1: el signe', S(1, { p: -3, q: 5, correctSign: '<' }) === '-3 < 5');
    ok('2: tots, si són pocs', S(2, { p: 1, q: 6 }) === '2, 3, 4 o 5' && S(2, { p: 1, q: 3 }) === '2');
    ok('2: escurçada, si són molts', S(2, { p: -9, q: 9 }) === '-8, -7, -6, … o 8');
    ok('3: els menors, ordenats', S(3, { r: 0, nums: [4, -2, 0, -7] }) === '-7, -2');
    finish('Ordenar nombres enters');
})();
