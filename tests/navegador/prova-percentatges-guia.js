/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/navegador/prova-percentatges-guia.js
 * ROL: Percentatges amb la Maryam (?guia=1), el pas 1 de la seva escala (David, 18/12/2026): l'Aran pot saber calcular
 *   el 12 % de 30 com a (12 · 30)/100 sense saber que 12 % = 0,12. Per això, amb la Maryam:
 *   1. primer el resultat, pel camí que vulgui («12 % de 30 = ▢»);
 *   2. després la lectura, (12 · 30)/100 = ▢ · 30: un pas lliure (pas.lliure, js/passos/joc-passos.js): una resposta
 *      equivocada s'explica però no resta cap intent; a la segona, la línia es dona i la pregunta acaba encertada;
 *   3. sense ?guia=, com sempre: primer «12 % = ▢» (el decimal);
 *   i cap error a la consola.
 * - Si Playwright no hi és (p. ex. a GitHub), la prova s'omet i no falla.
 * ÚS: node tests/navegador/prova-percentatges-guia.js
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

const PORT = 8700 + Math.floor(Math.random() * 90);
const BASE = `http://localhost:${PORT}`;
const PAGINA = '/percentatges.html?tipus=calcul&nivell=2&totaloperations=5&maxintents=2&totalsessions=1';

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

/** El percentatge i la quantitat de l'enunciat («Calcula el 12 % de 30.» o «… de 215 € té un descompte del 18 %»). */
async function dades(pg) {
    const t = await pg.evaluate(() => document.querySelector('#question-text, .jp-problema, #jp-joc').innerText);
    const n = s => Number(s.replace(/\./g, '').replace(',', '.'));
    let m = t.match(/Calcula el ([\d,]+) % de ([\d.,]+)/);
    if (m) return { p: n(m[1]), q: n(m[2]) };
    m = t.match(/de ([\d.,]+) € (?:té|tenen) un descompte del ([\d,]+) %/);
    return m ? { p: n(m[2]), q: n(m[1]) } : null;
}
const coma = v => String(Math.round(v * 1e6) / 1e6).replace('.', ',');
const camp = (pg, nom) => pg.locator(`#jp-plantilla input[data-nom="${nom}"]`);
const intents = pg => pg.evaluate(() => document.getElementById('attempts-display').textContent.trim());

(async () => {
    const servidor = await engegaServidor();
    const navegador = await chromium.launch();
    try {
        const pg = await navegador.newPage();
        const errors = [];
        pg.on('pageerror', e => errors.push(String(e)));
        pg.on(
            'console',
            m => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errors.push(m.text())
        );

        suite('1. Amb la Maryam: primer el resultat, pel camí que vulgui');
        await pg.goto(BASE + PAGINA + '&guia=1');
        await pg.waitForSelector('#jp-plantilla input[data-nom="r"]');
        const d = await dades(pg);
        ok('l’enunciat dona el percentatge i la quantitat', !!d, JSON.stringify(d));
        ok('el primer camp és el resultat, no el decimal', (await camp(pg, 'd').count()) === 0);
        const abans = await intents(pg);
        await camp(pg, 'r').fill(coma((d.p * d.q) / 100));
        await camp(pg, 'r').press('Enter');
        await pg.waitForSelector('#jp-plantilla input[data-nom="d"]');

        suite('2. Després, el decimal: un pas lliure');
        const plantilla = await pg.locator('#jp-plantilla').innerText();
        ok(
            'la lectura: (p · q)/100 = ▢ · q',
            plantilla.includes('100') && plantilla.includes(String(d.q).replace('.', ',')),
            plantilla
        );
        await camp(pg, 'd').fill(String(d.p)); // sense dividir per 100
        await camp(pg, 'd').press('Enter');
        await pg.waitForTimeout(1300);
        ok('una resposta equivocada s’explica…', /100/.test(await pg.locator('#jp-diag').innerText()));
        ok('… però no resta cap intent', (await intents(pg)) === abans, `${abans} → ${await intents(pg)}`);
        await camp(pg, 'd').fill('999');
        await camp(pg, 'd').press('Enter');
        await pg.waitForSelector('.btn-next, #btn-maryam, .franja-final', { timeout: 6000 });
        const linies = await pg.locator('#jp-resolucio').innerText();
        ok('a la segona, la línia es dona', linies.includes(coma(d.p / 100)), linies);
        ok('i la pregunta acaba encertada, amb els intents de l’inici', (await intents(pg)) === abans);

        suite('3. Sense la Maryam, com sempre: primer el decimal');
        await pg.goto(BASE + PAGINA);
        await pg.waitForSelector('#jp-plantilla input');
        ok('el primer camp és el decimal', (await camp(pg, 'd').count()) === 1 && (await camp(pg, 'r').count()) === 0);

        ok('cap error a la consola', !errors.length, errors.join(' | '));
    } finally {
        await navegador.close();
        servidor.kill();
    }
    finish('Percentatges amb la Maryam al navegador');
})();
