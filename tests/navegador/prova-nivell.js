/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/navegador/prova-nivell.js
 * ROL: La prova de nivell d'equacions (equacions.html?prova=nivell, el capítol 0 de la Maryam) en un navegador de
 *      debò (Chromium amb Playwright):
 *   1. Amb testimoni: les tres equacions del nivell 1 bé, la primera del nivell 2 malament → s'acaba després de 4
 *      equacions, amb «Torna a la Maryam»; cada pregunta porta el seu nivell (1, 1, 1, 2). (3 per nivell i s'atura a
 *      la primera que no surt bé, des del 13/12/2026.)
 *   2. Es tanca sense voler després de la primera equació i es torna a obrir: continua a la segona.
 *   3. Sense mode guia: la primera malament → s'acaba després d'1 equació.
 *   i cap error a la consola. Si Playwright no hi és, la prova s'omet.
 * ÚS: node tests/navegador/prova-nivell.js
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
const PROVA = '/equacions.html?prova=nivell&totaloperations=15&totalsessions=1&maxintents=1';

function engegaServidor() {
    const p = spawn(process.execPath, [path.join(ROOT, 'tools/servidor.js'), String(PORT)], { stdio: 'ignore' });
    return new Promise((resol, rebutja) => {
        const t0 = Date.now();
        const prova = () =>
            fetch(BASE + '/index.html')
                .then(() => resol(p))
                .catch(() => (Date.now() - t0 > 8000 ? rebutja(new Error('el servidor no respon')) : setTimeout(prova, 150)));
        prova();
    });
}

/** La solució d'una equació del nivell 1 (ax = b o b = ax), llegida de la pantalla. */
async function solucioNivell1(pg) {
    const t = (await pg.innerText('.eq-original')).replace(/\s/g, '').replace(/−/g, '-');
    const [e, d] = t.split('=');
    const ambX = e.includes('x') ? e : d;
    const num = Number(e.includes('x') ? d : e);
    const c = ambX.replace('x', '');
    const coef = c === '' ? 1 : c === '-' ? -1 : Number(c);
    return num / coef;
}

/** Respon el pas que hi ha a la pantalla i, quan surt la franja, prem el botó. */
async function respon(pg, valor) {
    await pg.waitForSelector('#value-input', { timeout: 8000 });
    await pg.fill('#value-input', String(valor));
    await pg.press('#value-input', 'Enter');
    await pg.waitForSelector('.btn-next', { timeout: 8000 });
    await pg.click('.btn-next');
    await pg.waitForTimeout(400);
}

async function obre(ctx, adreca, errors) {
    const pg = await ctx.newPage();
    pg.on('pageerror', e => errors.push(String(e)));
    pg.on('console', m => m.type() === 'error' && errors.push(m.text()));
    await pg.goto(BASE + adreca);
    await pg.waitForSelector('.eq-original', { timeout: 10000 });
    await pg.waitForTimeout(300);
    return pg;
}
const capcalera = pg => pg.innerText('#lvl-display');

(async () => {
    const servidor = await engegaServidor();
    const navegador = await chromium.launch();
    try {
        const ctx = await navegador.newContext({ viewport: { width: 1200, height: 900 } });
        const errors = [];

        suite('1–2. Amb testimoni: puja mentre surt bé, s\'atura a la primera que no; es pot reprendre');
        let pg = await obre(ctx, PROVA + '&guia=NIVELL01', errors);
        ok('capçalera: «Prova de nivell · equació 1»', (await capcalera(pg)) === 'Prova de nivell · equació 1', await capcalera(pg));
        ok('«Mira com es resol» porta al nivell 1', (await pg.getAttribute('#mira-com', 'href')).endsWith('nivell=1'));
        await respon(pg, await solucioNivell1(pg));
        await pg.close();
        pg = await obre(ctx, PROVA + '&guia=NIVELL01', errors);
        ok('tornada a obrir: continua a l\'equació 2', (await capcalera(pg)) === 'Prova de nivell · equació 2', await capcalera(pg));
        await respon(pg, await solucioNivell1(pg));
        ok('l\'equació 3 encara és del nivell 1', (await capcalera(pg)) === 'Prova de nivell · equació 3');
        await respon(pg, await solucioNivell1(pg));
        ok('nivell 1 superat: l\'equació 4 és del nivell 2 (dos passos)', (await capcalera(pg)) === 'Prova de nivell · equació 4' &&
            (await pg.getAttribute('#mira-com', 'href')).endsWith('nivell=1'));
        await respon(pg, 9999); // malament (maxintents=1: fallada)
        await pg.waitForSelector('#btn-maryam', { timeout: 8000 });
        ok('la primera del nivell 2 malament: s\'acaba després de 4 equacions, amb «Torna a la Maryam»', await pg.isVisible('#btn-maryam'));
        const d = await pg.evaluate(() => import('/js/guia.js').then(m => m.dadesRetorn()));
        ok('porta 4 preguntes, amb els nivells 1, 1, 1, 2', JSON.stringify(d.preguntes.map(p => p.nivell)) === '[1,1,1,2]', JSON.stringify(d.preguntes.map(p => p.nivell)));
        ok('les tres primeres bé, l\'última no', JSON.stringify(d.preguntes.map(p => p.encert)) === '[true,true,true,false]');
        await pg.close();

        suite('3. Sense mode guia');
        pg = await obre(ctx, PROVA, errors);
        await respon(pg, 9999);
        await pg.waitForSelector('#final-screen', { state: 'visible', timeout: 8000 });
        ok('la primera malament: s\'acaba després d\'1 equació', await pg.isVisible('#final-screen'));
        ok('i no hi ha «Torna a la Maryam»', !(await pg.$('#btn-maryam')));
        await pg.close();

        ok('cap error a la consola', !errors.length, errors.slice(0, 3).join('\n      → '));
        await ctx.close();
    } finally {
        await navegador.close();
        servidor.kill();
    }
    finish('PROVA DE NIVELL AL NAVEGADOR');
})().catch(e => {
    console.error(e);
    process.exit(1);
});
