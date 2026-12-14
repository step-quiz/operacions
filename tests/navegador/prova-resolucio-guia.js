/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/navegador/prova-resolucio-guia.js
 * ROL: resolucio.html en mode guia (la Maryam l'obre amb ?guia=<testimoni>; el David, 14/12/2026, versió 53 de la
 *      guia), en un navegador de debò (Chromium amb Playwright):
 *   1. Un sol exemple, sense res que distregui: ni «← Resolucions», ni el nivell, ni «Ara fes-ho tu», ni «Projectar»,
 *      ni (a l'últim pas) «Un altre exercici» ni «Ara busca l'errada».
 *   2. «Torna a la Maryam» surt a l'últim pas (abans no), i porta 0 preguntes i el temps (act «resolucio»).
 *   3. Sense guia, la pàgina de sempre. I cap error a la consola. Si Playwright no hi és, la prova s'omet.
 * ÚS: node tests/navegador/prova-resolucio-guia.js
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

const PORT = 8600 + Math.floor(Math.random() * 90);
const BASE = `http://localhost:${PORT}`;
const ADRECA = '/resolucio.html?activitat=equacions&nivell=2';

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

async function obre(ctx, adreca, errors) {
    const pg = await ctx.newPage();
    pg.on('pageerror', e => errors.push(String(e)));
    pg.on(
        'console',
        m => m.type() === 'error' && !/licensebuttons|Failed to load resource/.test(m.text()) && errors.push(m.text())
    );
    await pg.route(/^https?:\/\/(?!localhost)/, r => r.abort()); // cap web de fora (la icona de la llicència)
    await pg.goto(BASE + adreca);
    await pg.waitForFunction(
        () => window.resolucio && window.resolucio.pissarra && window.resolucio.pissarra.passos.length > 0,
        null,
        { timeout: 10000 }
    );
    return pg;
}
const visible = (pg, sel) =>
    pg.evaluate(s => {
        const e = document.querySelector(s);
        return !!e && !e.hidden && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
    }, sel);

/** Va fins a l'últim pas amb «Pas següent». */
async function finsAlFinal(pg) {
    for (let k = 0; k < 30; k++) {
        const fet = await pg.evaluate(() => {
            const p = window.resolucio.pissarra;
            return p.pas >= p.passos.length - 1;
        });
        if (fet) return;
        await pg.evaluate(() => window.resolucio.pissarra.afanya());
        const b = pg.locator('button[aria-label="Pas següent"], button[title="Pas següent"]').first();
        if (await b.count()) await b.click({ force: true }).catch(() => {});
        await pg.waitForTimeout(250);
    }
}

(async () => {
    const servidor = await engegaServidor();
    const navegador = await chromium.launch();
    try {
        const ctx = await navegador.newContext({ viewport: { width: 1200, height: 900 }, reducedMotion: 'reduce' });
        const errors = [];

        suite('1–2. Amb la Maryam (?guia=<testimoni>)');
        let pg = await obre(ctx, ADRECA + '&guia=EXEMPLE1', errors);
        const fora = ['#torna', '#nivell', '#fes-ho-tu', '#professor'];
        const vistos = [];
        for (const s of fora) if (await visible(pg, s)) vistos.push(s);
        ok('ni «← Resolucions», ni el nivell, ni «Ara fes-ho tu», ni «Projectar»', !vistos.length, vistos.join(', '));
        const url = new URL(pg.url());
        ok(
            "l'adreça conserva guia= (versió 55): recarregar no perd el mode guia",
            url.searchParams.get('guia') === 'EXEMPLE1' && url.searchParams.has('exercici'),
            pg.url()
        );
        ok("abans de l'últim pas, cap «Torna a la Maryam»", !(await visible(pg, '#btn-maryam')));
        ok(
            'ni «Vull més detall» ni «Vull comprovar la solució» (versió 56)',
            !(await visible(pg, '.detall-pissarra')) && !(await visible(pg, '.pis-comprova-boto'))
        );
        ok(
            'la primera vegada, la introducció: la pàgina fosca menys el reproductor',
            (await pg.locator('.intro-focus').count()) === 1
        );
        await pg.waitForTimeout(1300);
        ok(
            'i la fletxa «Pas següent» avisa',
            await pg.evaluate(() => !!document.querySelector('button[aria-label="Pas següent"].intro-avis'))
        );
        await pg.waitForTimeout(2600);
        ok(
            "en 3,5 s, la llum torna i la introducció se'n va",
            (await pg.locator('.intro-focus').count()) === 0 && !(await pg.$('.intro-avis'))
        );
        await finsAlFinal(pg);
        await pg.waitForFunction(() => !window.resolucio.pissarra.ocupat, null, { timeout: 8000 });
        await pg.waitForTimeout(250);
        ok("en acabar l'animació de l'últim pas, encara no", !(await visible(pg, '#btn-maryam')));
        await pg.waitForTimeout(400);
        ok('mig segon després, «Torna a la Maryam»', await visible(pg, '#btn-maryam'));
        ok(
            "i ni «Un altre exercici» ni «Ara busca l'errada»",
            !(await visible(pg, '#un-altre')) && !(await visible(pg, '#busca-errada'))
        );
        const d = await pg.evaluate(() => import('/js/guia.js').then(m => m.dadesRetorn()));
        ok(
            'porta 0 preguntes i el temps, act «resolucio»',
            d.act === 'resolucio' && d.preguntes.length === 0 && d.tk === 'EXEMPLE1' && Number.isInteger(d.visible),
            JSON.stringify(d)
        );
        await pg.screenshot({ path: path.join(require('os').tmpdir(), 'resolucio-guia.png') });
        const recents = await pg.evaluate(() => localStorage.getItem('resolucio-recents'));
        ok('no es desa a «Continua:» del portal', !recents || !recents.includes('equacions'), String(recents));
        await pg.close();

        pg = await obre(ctx, ADRECA + '&guia=EXEMPLE2', errors);
        ok('la segona vegada, cap introducció', (await pg.locator('.intro-focus').count()) === 0);
        await pg.close();

        suite('3. Sense la Maryam, com sempre');
        pg = await obre(ctx, ADRECA, errors);
        ok(
            '«← Resolucions», el nivell, «Ara fes-ho tu» i «Projectar» hi són',
            (await visible(pg, '#torna')) &&
                (await visible(pg, '#nivell')) &&
                (await visible(pg, '#fes-ho-tu')) &&
                (await visible(pg, '#professor'))
        );
        await finsAlFinal(pg);
        ok(
            "a l'últim pas, «Un altre exercici», i cap «Torna a la Maryam»",
            (await visible(pg, '#un-altre')) && !(await pg.$('#btn-maryam'))
        );
        await pg.close();
        ok('cap error a la consola', !errors.length, errors.slice(0, 3).join('\n      → '));
        await ctx.close();
    } finally {
        await navegador.close();
        servidor.kill();
    }
    finish('RESOLUCIÓ AMB LA MARYAM AL NAVEGADOR');
})().catch(e => {
    console.error(e);
    process.exit(1);
});
