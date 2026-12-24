/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/navegador/prova-mides.js
 * ROL: El que ha de ser sempre a la vista, a les mides dels aparells de l'aula (el David, 24/12/2026), en un navegador de
 *      debò (Chromium amb Playwright):
 *   1. «No recordo res» (js/game-core.js, colocaNoRecordo), a totes les proves de nivell que obre la Maryam: dins de la
 *      finestra, sense tapar cap botó, casella ni text, i a la fila d'«OK» quan n'hi ha. Les alçades són les de dins
 *      la capa de la Maryam (la finestra, menys la barra «Tanca»).
 *   2. «Lectura de gràfiques» (recta-numerica.html): la gràfica sencera, amb els valors negatius i l'eix X.
 *   3. Sistemes, en un mòbil vertical: «Continua igualment».
 * ÚS: node tests/navegador/prova-mides.js     (cal «npm install playwright»; si no hi és, la prova s'omet)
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

const PORT = 8900 + Math.floor(Math.random() * 90);
const BASE = `http://localhost:${PORT}`;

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

// Les proves de nivell, amb l'adreça amb què les obre la Maryam
const PROVES = [
    ['Equacions', 'equacions.html?prova=nivell&totaloperations=16'],
    ['Percentatges', 'percentatges.html?prova=nivell&totaloperations=7'],
    ['Sistemes', 'sistemes-equacions.html?prova=nivell&totaloperations=5'],
    ['Fraccions', 'fraccions.html?prova=nivell&escala=1,2,3&per=2&totaloperations=7'],
    ['Potències', 'potencies.html?prova=nivell&escala=1,2,3&per=2&totaloperations=7'],
    ['Pitàgores', 'triangle-rectangle.html?prova=nivell&escala=1,2,3&per=3&totaloperations=10'],
    ['Enters', 'enters.html?prova=nivell&escala=1,2,3&per=2&totaloperations=7'],
    ['La recta', 'recta.html?prova=nivell&escala=1,2,3,4&per=2&totaloperations=9'],
    ['2n grau', 'equacions-segon-grau.html?prova=nivell&escala=1,2,3&per=2&totaloperations=7'],
];
// [nom, amplada, alçada útil dins la capa, tàctil]
const MIDES = [
    ['portàtil 1366 × 768', 1366, 606, false],
    ['portàtil 1280 × 720', 1280, 556, false],
    ['tauleta horitzontal', 1024, 676, true],
    ['tauleta vertical', 820, 1066, true],
];

/** On és «No recordo res» i què tapa. */
const situacio = pg =>
    pg.evaluate(() => {
        const b = document.getElementById('no-recordo');
        if (!b || b.hidden || !b.offsetParent) return { falta: true };
        const r = b.getBoundingClientRect();
        const plafo = document.querySelector('.panel');
        const topa = q =>
            q.width > 0 && q.height > 0 && q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top;
        const tapa = [...plafo.querySelectorAll('button, input, a[href]')].some(
            e => e !== b && e.offsetParent && topa(e.getBoundingClientRect())
        );
        const textos = document.createTreeWalker(plafo, NodeFilter.SHOW_TEXT);
        const tros = document.createRange();
        let tapaText = false;
        while (!tapaText && textos.nextNode()) {
            const t = textos.currentNode;
            if (!t.data.trim() || b.contains(t) || !t.parentElement.offsetParent) continue;
            tros.selectNodeContents(t);
            tapaText = [...tros.getClientRects()].some(topa);
        }
        const okay = [...plafo.querySelectorAll('button')].find(
            e => e !== b && e.offsetParent && /^(ok|comprovar?)$/i.test(e.textContent.trim())
        );
        const o = okay && okay.getBoundingClientRect();
        return {
            dins: r.top >= 0 && r.bottom <= innerHeight + 1,
            tapa: tapa || tapaText,
            fila: !o || Math.abs((o.top + o.bottom) / 2 - (r.top + r.bottom) / 2) < 4,
            baix: Math.round(r.bottom),
        };
    });

(async () => {
    const servidor = await engegaServidor();
    const nav = await chromium.launch();
    const errors = [];
    const pagina = async (width, height, tactil, adreca) => {
        const ctx = await nav.newContext({ viewport: { width, height }, hasTouch: tactil, isMobile: tactil });
        const pg = await ctx.newPage();
        pg.on('pageerror', e => errors.push(`${adreca}: ${e}`));
        await pg.goto(`${BASE}/${adreca}`);
        return [ctx, pg];
    };
    try {
        suite('1. «No recordo res», a la vista a totes les proves de nivell');
        for (const [mida, w, h, tactil] of MIDES) {
            const dolents = [];
            for (const [tema, adreca] of PROVES) {
                const [ctx, pg] = await pagina(w, h, tactil, `${adreca}&maxintents=2&totalsessions=1&guia=MIDES001`);
                await pg.waitForSelector('#no-recordo', { state: 'visible', timeout: 8000 });
                await pg.waitForTimeout(500);
                const s = await situacio(pg);
                if (s.falta || !s.dins || s.tapa || !s.fila) dolents.push(`${tema} ${JSON.stringify(s)}`);
                await ctx.close();
            }
            ok(`${mida}: els ${PROVES.length} temes`, !dolents.length, dolents.join(' · '));
        }

        suite('2. «Lectura de gràfiques»: la gràfica sencera');
        for (const [w, h] of [
            [1366, 650],
            [1366, 606],
            [1280, 556],
            [1024, 720],
            [820, 1110],
            [375, 553],
        ]) {
            const [ctx, pg] = await pagina(w, h, false, 'recta-numerica.html');
            await pg.waitForSelector('#graph-container svg', { timeout: 8000 });
            await pg.waitForTimeout(300);
            const g = await pg.evaluate(() => {
                const svg = document.querySelector('#graph-container svg');
                const r = svg.getBoundingClientRect();
                let tallada = 0;
                for (let e = svg.parentElement; e && e !== document.documentElement; e = e.parentElement) {
                    const q = e.getBoundingClientRect();
                    if (/(hidden|auto|scroll)/.test(getComputedStyle(e).overflowY))
                        tallada = Math.max(tallada, r.bottom - q.bottom, q.top - r.top);
                }
                return {
                    tallada: Math.round(tallada),
                    sotaCapcalera: r.top < document.querySelector('.game-header').getBoundingClientRect().bottom - 1,
                    alt: Math.round(r.height),
                };
            });
            ok(`${w} × ${h}`, g.tallada <= 1 && !g.sotaCapcalera && g.alt > 180, JSON.stringify(g));
            await ctx.close();
        }

        suite('3. Sistemes, en un mòbil vertical');
        const [ctx, pg] = await pagina(
            390,
            760,
            true,
            'sistemes-equacions.html?prova=nivell&totaloperations=5&guia=MIDES001'
        );
        await pg.waitForSelector('#portrait-block', { state: 'visible', timeout: 8000 });
        await pg.click('text=Continua igualment');
        ok('«Continua igualment» ensenya l’activitat', await pg.isVisible('#main-panel'));
        await ctx.close();

        ok('cap error a la consola', !errors.length, errors.join('\n'));
    } finally {
        await nav.close();
        servidor.kill();
    }
    finish('Mides de pantalla al navegador');
})().catch(e => {
    console.error(e);
    process.exit(1);
});
