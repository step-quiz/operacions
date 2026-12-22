/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/ruffini.test.js
 * ROL: Els polinomis de «Regla de Ruffini»: tenen totes les arrels enteres i els candidats les inclouen a cada pas.
 * ÚS: node tests/ruffini.test.js
 * ============================================================================
 */
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, finish } = require('./harness');
const carrega = f => import(pathToFileURL(path.join(ROOT, f)).href);

(async () => {
    const R = await carrega('js/ruffini/polinomi.js');
    const N = 5000;
    const divideix = (c, r) => c.slice(1).reduce((q, x) => [...q, x + r * q[q.length - 1]], [c[0]]);
    ok('divisors de −12 amb els dos signes', R.getDivisors(-12).join() === '-12,-6,-4,-3,-2,-1,1,2,3,4,6,12');
    for (const grau of [3, 4])
        for (const monic of [true, false]) {
            suite(`Grau ${grau}, ${monic ? 'mònic' : 'no mònic'}: ${N} polinomis`);
            const dolents = [];
            const sense = [];
            for (let i = 0; i < N; i++) {
                const { coefs, arrels } = R.generaPolinomi(grau, monic);
                const ti = Math.abs(coefs[grau]);
                const be =
                    coefs.length === grau + 1 &&
                    (monic ? coefs[0] === 1 : Math.abs(coefs[0]) === 2) &&
                    coefs.every(Number.isInteger) &&
                    ti >= 1 &&
                    ti <= 20 &&
                    coefs.slice(1, -1).every(c => Math.abs(c) <= 9) &&
                    arrels.length === grau;
                // Dividint per cada arrel, en qualsevol ordre, el residu és 0 i l'arrel era entre els candidats
                let q = coefs;
                for (const r of i % 2 ? arrels : [...arrels].reverse()) {
                    if (!R.candidats(q).includes(r)) sense.push(`${coefs}: ${r}`);
                    const d = divideix(q, r);
                    if (d.pop() !== 0) dolents.push(`${coefs}: ${r}`);
                    q = d;
                }
                if (!be || q.length !== 1 || q[0] !== coefs[0]) dolents.push(String(coefs));
            }
            ok(
                'coeficients dins dels límits i residu 0 amb cada arrel',
                !dolents.length,
                dolents.slice(0, 3).join(' | ')
            );
            ok('cada arrel és entre els candidats del seu pas', !sense.length, sense.slice(0, 3).join(' | '));
        }
    finish('Regla de Ruffini');
})();
