/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/grafica-i-funcio.test.js
 * ROL: Les funcions de «Gràfica i funció» (js/grafica-i-funcio/funcions.js): cada expressió escrita
 *      és la de la gràfica que es dibuixa, i cap de les falses no dibuixa la mateixa.
 * ÚS: node tests/grafica-i-funcio.test.js
 * ============================================================================
 */
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, finish } = require('./harness');

/** L'expressió TeX (y = …) com a funció de x: el jutge del test, independent de f. */
function deTeX(tex) {
    const js = tex
        .replace(/^y = /, '')
        .replace(/\\left|\\right/g, '')
        .replace(/\\frac\{(\d+)\}\{(\d+|x)\}/g, '(($1)/($2))')
        .replace(/\\log_(\d)\(x\)/g, '(Math.log(x)/Math.log($1))')
        .replace(/\\cdot/g, '*')
        .replace(/\^/g, '**')
        .replace(/(\d|\))\s*(?=x|\(Math)/g, '$1*')
        .replace(/-\s*x\*\*/g, '-1*x**')
        .replace(/-\(\(/g, '-1*((');
    return new Function('x', `return ${js};`);
}

(async () => {
    const { SEED_FUNCTIONS, TYPE_INFO } = await import(
        pathToFileURL(path.join(ROOT, 'js/grafica-i-funcio/funcions.js')).href
    );
    const xs = [-3.7, -2.3, -1.1, -0.4, 0.3, 0.9, 1.7, 2.6, 3.8];
    const igual = (a, b) => {
        const parells = xs.map(x => [a(x), b(x)]).filter(([p, q]) => Number.isFinite(p) || Number.isFinite(q));
        return parells.every(([p, q]) => Math.abs(p - q) < 1e-9 * (1 + Math.abs(p)));
    };

    suite('Expressions i gràfiques');
    const mal = [];
    const dobles = [];
    for (const s of SEED_FUNCTIONS) {
        for (const o of [s, ...s.dist]) if (!igual(o.f, deTeX(o.str))) mal.push(o.str);
        const totes = [s, ...s.dist];
        totes.forEach((o, i) => totes.slice(i + 1).forEach(q => igual(o.f, q.f) && dobles.push(`${o.str} / ${q.str}`)));
    }
    ok(`cada expressió és la de la seva funció (${SEED_FUNCTIONS.length} funcions)`, !mal.length, mal.join(', '));
    ok('les quatre opcions de cada pregunta dibuixen gràfiques diferents', !dobles.length, dobles.join(', '));
    ok(
        'cada funció té tres expressions falses i un tipus conegut',
        SEED_FUNCTIONS.every(s => s.dist.length === 3 && TYPE_INFO[s.type])
    );
    for (const nivell of [1, 2, 3]) {
        const tipus = Object.keys(TYPE_INFO).filter(t => TYPE_INFO[t].levels.includes(nivell));
        ok(
            `nivell ${nivell}: almenys quatre tipus per triar, i tots amb funcions`,
            tipus.length >= 4 && tipus.every(t => SEED_FUNCTIONS.some(s => s.type === t))
        );
    }
    finish('Gràfica i funció');
})();
