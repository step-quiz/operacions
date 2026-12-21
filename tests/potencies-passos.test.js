/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/potencies-passos.test.js
 * ROL: S6 i S7 de «Potències» (docs: OBSERVACIONS de guia). S6: després d'una resposta bona,
 *      el resultat verd SUBSTITUEIX les caselles del pas (no s'hi afegeix al costat).
 *      S7: els parèntesis al voltant d'una fracció són `.expr-par` (escalen amb la fracció),
 *      mai un «(» de text.
 * ARQUITECTURA: 1. showResult de js/potencies/potencies.js, executat tal com és amb un DOM
 *      mínim (potencies.js és un mòdul de pàgina: no es pot carregar sencer sense navegador).
 *      2. Els generadors dels reptes 4 i 5, centenars d'exemples amb llavors diferents.
 * ÚS: node tests/potencies-passos.test.js
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { ROOT, suite, ok, eq, finish, loadModule } = require('./harness');

suite('1. S6: el resultat verd substitueix les caselles');
{
    const src = fs.readFileSync(path.join(ROOT, 'js/potencies/potencies.js'), 'utf8');
    const fn = src.match(/function showResult\(html\) \{[\s\S]*?\n\}/);
    ok('showResult existeix', !!fn);
    const node = name => ({
        name,
        removed: false,
        remove() {
            this.removed = true;
        },
    });
    const caselles = [node('base'), node('input')];
    const fills = [node('ja-hi-era'), ...caselles];
    const box = {
        childNodes: fills,
        appendChild(n) {
            fills.push(n);
        },
    };
    const ctx = {
        els: { expressionBox: box },
        currentSteps: [{ nodesExpr: caselles }],
        currentStepIdx: 0,
        mkSpan: (html, cls) => ({ name: 'resultat', html, cls }),
    };
    vm.runInNewContext(fn[0] + '\nshowResult("4");', ctx);
    ok(
        "les caselles del pas s'han tret",
        caselles.every(n => n.removed)
    );
    ok("el que ja hi havia a l'expressió es queda", !fills[0].removed);
    eq('el resultat hi és exactament una vegada', fills.filter(n => n.name === 'resultat').length, 1);
    // Un pas sense appendToExpr (sense nodesExpr) tampoc ha de fallar.
    const ctx2 = { ...ctx, currentSteps: [{}], els: { expressionBox: { appendChild() {} } } };
    vm.runInNewContext(fn[0] + '\nshowResult("4");', ctx2);
    ok("un pas sense caselles a l'expressió no falla", true);
    ok('showCurrentStep desa els nodes que afegeix appendToExpr', /step\.nodesExpr = /.test(src));
}

suite('2. S7: parèntesis que escalen en tots els generadors');
{
    const w = loadModule(
        ['js/utils.js', 'js/algebra/racionals.js', 'js/potencies/math-engine.js', 'js/potencies/reptes-nous.js'],
        { seed: 20261221 }
    );
    const { generaRepte4, generaRepte5, ESCRITURA_POT, ESCRIPTURA_POT } = w;
    const P = ESCRIPTURA_POT || ESCRITURA_POT;
    const h = P.parenHtml('X');
    ok(
        'parenHtml: esquerre, contingut, dret',
        /^<span class="expr-par"><span class="expr-par-l"><\/span>X<span class="expr-par-r"><\/span><\/span>$/.test(h)
    );
    let amb = 0;
    const dolents = [];
    for (let k = 0; k < 400; k++)
        for (const g of [generaRepte4, generaRepte5])
            for (let i = 0; i < 6; i++) {
                let p;
                try {
                    p = g(i);
                } catch (e) {
                    continue;
                }
                for (const t of [p.html, p.solucioHtml]) {
                    if (!t) continue;
                    if (/\(<span class="expr-frac">/.test(t)) dolents.push(t.slice(0, 60));
                    if (/expr-par"/.test(t)) amb++;
                }
            }
    eq('cap «(» de text davant una fracció', dolents.length, 0);
    ok(`s'han vist parèntesis expr-par (${amb})`, amb > 50);
}
finish('potencies-passos');
