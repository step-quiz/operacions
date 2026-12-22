/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/navegador/prova-esvaiment-percentatges.js
 * ROL: La tanda guiada de percentatges (B1 de la revisió «L'Aran i la coherència tutorial», 19/12/2026): el mode
 *      «Esvaïment» del joc de passos comú (js/passos/joc-passos.js, js/esvaiment.js), només obert per la Maryam
 *      (?guia=<testimoni>), en un navegador de debò:
 *   1. Sense testimoni, ?esvaiment=1 no fa res (la tanda de sempre).
 *   2. Amb testimoni: el primer problema és l'exemple sencer («Següent pas» revela cada pas, amb «exemple»); el
 *      segon també; el tercer té l'últim pas per fer a l'alumne («Fas tu: 1 de 2»).
 *   3. Una resposta equivocada: cap intent menys, la línia bona «amb ajuda», «Continua»; la franja mai vermella.
 *   4. Les preguntes amb passos resolts arriben a la Maryam amb ajuda; i cap error a la consola.
 * ÚS: node tests/navegador/prova-esvaiment-percentatges.js
 * ============================================================================
 */
'use strict';
const path = require('path');
const { spawn } = require('child_process');
const { ROOT, suite, ok, finish } = require('../harness');

let chromium;
try {
    ({ chromium } = require('playwright'));
} catch (e) {
    console.log('Playwright no hi és: la prova al navegador s’omet.');
    process.exit(0);
}

const PORT = 8800 + Math.floor(Math.random() * 90);
const BASE = `http://localhost:${PORT}`;
const TANDA = '/percentatges.html?tipus=calcul&nivell=2&esvaiment=1&totaloperations=5&maxintents=2&totalsessions=1';

function engegaServidor() {
    const p = spawn(process.execPath, [path.join(ROOT, 'tools/servidor.js'), String(PORT)], { stdio: 'ignore' });
    return new Promise((resol, rebutja) => {
        const t0 = Date.now();
        const prova = () =>
            fetch(BASE + '/index.html')
                .then(() => resol(p))
                .catch(() =>
                    Date.now() - t0 > 8000 ? rebutja(new Error('el servidor no respon')) : setTimeout(prova, 150)
                );
        prova();
    });
}

(async () => {
    const servidor = await engegaServidor();
    const navegador = await chromium.launch();
    try {
        const ctx = await navegador.newContext({ viewport: { width: 1100, height: 900 } });
        const errors = [];
        const obre = async adreca => {
            const pg = await ctx.newPage();
            pg.on('pageerror', e => errors.push(String(e)));
            pg.on('console', m => m.type() === 'error' && errors.push(m.text()));
            await pg.goto(BASE + adreca);
            await pg.waitForSelector('#jp-pas', { timeout: 10000 });
            await pg.waitForTimeout(300);
            return pg;
        };

        suite('1. Sense testimoni, ?esvaiment=1 no fa res');
        let pg = await obre(TANDA);
        ok(
            'la tanda de sempre: «Comprova» i cap «Següent pas»',
            (await pg.isVisible('#jp-ok')) && !(await pg.isVisible('#jp-esv'))
        );
        await pg.close();

        suite('2. Amb testimoni: els exemples es van esvaint');
        pg = await obre(TANDA + '&guia=PROVAESV');
        ok(
            'el primer, l’exemple sencer: «Següent pas» i «Fas tu: 0 de 2»',
            (await pg.isVisible('#jp-esv')) && (await pg.innerText('#attempts-display')) === 'Fas tu: 0 de 2'
        );
        await pg.click('#jp-esv');
        await pg.waitForTimeout(300);
        ok(
            'cada pas revelat porta «exemple»',
            (await pg.locator('.jp-linia.jp-esv-exemple .jp-esv-nota').count()) === 1
        );
        await pg.click('#jp-esv');
        await pg.waitForSelector('.btn-next', { timeout: 8000 });
        ok(
            'acaba amb «Has vist l’exemple sencer.»',
            (await pg.innerText('.franja-titol')).startsWith('Has vist l’exemple sencer.')
        );
        await pg.click('.btn-next');
        await pg.waitForTimeout(400);
        await pg.click('#jp-esv');
        await pg.waitForTimeout(300);
        await pg.click('#jp-esv');
        await pg.waitForSelector('.btn-next', { timeout: 8000 });
        ok(
            'el segon també, i el pròxim un pas més',
            (await pg.innerText('.franja-titol')).includes('Al pròxim, faràs un pas més tu.')
        );
        await pg.click('.btn-next');
        await pg.waitForTimeout(400);
        ok('el tercer: «Fas tu: 1 de 2»', (await pg.innerText('#attempts-display')) === 'Fas tu: 1 de 2');
        await pg.click('#jp-esv');
        await pg.waitForTimeout(300);
        ok(
            'després del pas resolt, el de l’alumne amb «Comprova»',
            (await pg.isVisible('#jp-ok')) && !(await pg.isVisible('#jp-esv'))
        );

        suite('3. Una resposta equivocada');
        await pg.fill('input.jp-camp', '1');
        await pg.click('#jp-ok');
        await pg.waitForTimeout(400);
        ok(
            '«Continua» i cap intent menys',
            (await pg.isVisible('#jp-esv')) && (await pg.innerText('#attempts-display')) === 'Fas tu: 1 de 2'
        );
        await pg.click('#jp-esv');
        await pg.waitForSelector('.btn-next', { timeout: 8000 });
        ok('la línia bona «amb ajuda»', (await pg.locator('.jp-linia.jp-esv-ajuda .jp-esv-nota').count()) === 1);
        ok(
            'la franja diu que ha tingut ajuda, i no és vermella',
            (await pg.innerText('.franja-titol')).startsWith('Has acabat amb una mica d’ajuda.') &&
                !(await pg.$eval('.franja-final', f => /malament|error|vermell/.test(f.className)))
        );

        suite('4. Per a la Maryam');
        const d = await pg.evaluate(() => import('/js/guia.js').then(m => m.dadesRetorn()));
        ok(
            'tres preguntes, totes amb ajuda (cap «ben feta»)',
            d.preguntes.length === 3 && d.preguntes.every(p => p.ajuda),
            JSON.stringify(d.preguntes.map(p => [p.encert, p.ajuda]))
        );
        await pg.close();
        ok('cap error a la consola', !errors.length, errors.slice(0, 3).join('\n      → '));
        await ctx.close();
    } finally {
        await navegador.close();
        servidor.kill();
    }
    finish('TANDA GUIADA DE PERCENTATGES AL NAVEGADOR');
})().catch(e => {
    console.error(e);
    process.exit(1);
});
