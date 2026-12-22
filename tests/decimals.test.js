/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/decimals.test.js
 * ROL: Les pistes de «Nombres decimals» (js/decimals/diners-feedback.js) no diuen mai la resposta, i un
 *      import amb mil·lèsimes (4,399) no compta com a bo.
 * ÚS: node tests/decimals.test.js
 * ============================================================================
 */
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, finish } = require('./harness');

(async () => {
    const { DinersFeedback: D, teDecimalsDeMes } = await import(
        pathToFileURL(path.join(ROOT, 'js/decimals/diners-feedback.js')).href
    );

    suite('Les pistes');
    const text = (bo, escrit, preu = 10 - bo) =>
        D.getChangeMsg(D.detectChangeError(bo, escrit, preu), bo, escrit, preu);
    const igual = (nom, rebut, esperat) => ok(nom, rebut === esperat, `rebut: ${rebut}`);
    igual('0,05 en lloc de 0,50', text(0.5, 0.05), "Mira l'ordre de les dues xifres dels cèntims.");
    igual('0,20 en lloc de 0,02', text(0.02, 0.2), "0,20 € són 20 cèntims. Repassa quants te n'han de tornar.");
    igual('2 € en lloc de 0,02', text(0.02, 2), "Has escrit 2 €. El canvi és de menys d'1 €.");

    // Cap pista no porta un nombre que l'alumne no hagi escrit ja (o els cèntims del preu, que té al davant)
    const delata = [];
    const codis = {};
    for (let c = 1; c <= 1000; c++) {
        for (const u of [
            (c % 100) * 10 + Math.floor(c / 100) * 100,
            Math.floor(c / 100) * 100 + (c % 10) * 10 + Math.floor((c % 100) / 10),
            (c % 100) * 100,
            c + 100,
            c + 7,
            Math.abs(c - 30) + 1,
            1000 - c,
        ]) {
            if (u === c) continue;
            const [bo, escrit, preu] = [c / 100, u / 100, (1000 - c) / 100];
            const codi = D.detectChangeError(bo, escrit, preu);
            codis[codi] = (codis[codi] || 0) + 1;
            const msg = D.getChangeMsg(codi, bo, escrit, preu).replace(/d'1 €/, '');
            const permesos = new Set([Math.floor(u / 100), u % 100, (1000 - c) % 100].map(String));
            const nombres = (msg.match(/\d+(,\d+)?/g) || []).map(n => String(Number(n.split(',').pop())));
            if (nombres.some(n => !permesos.has(n))) delata.push(`bo ${bo}, escrit ${escrit}: ${msg}`);
        }
    }
    ok("cap pista no diu un nombre que l'alumne no tingui ja", !delata.length, delata.slice(0, 3).join(' | '));
    ok(
        'han sortit tots els errors amb pista',
        ['SWAP_DIGITS', 'SMALL_SWAP', 'EURO_FOR_CENTS', 'WRONG_CENTS', 'WRONG_INT'].every(k => codis[k] > 0),
        JSON.stringify(codis)
    );

    suite('Decimals de més');
    ok('4,399 · 4,401 · 4,4001 en tenen', ['4,399', '4,401', '4,4001', '0,024'].every(teDecimalsDeMes));
    ok('4,4 · 4,40 · 4,400 · 4 · 0,020 no', !['4,4', '4,40', '4,400', '4', '0,020', '12,5000'].some(teDecimalsDeMes));
    finish('Nombres decimals');
})();
