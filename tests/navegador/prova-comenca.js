/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/navegador/prova-comenca.js
 * ROL: «No sé com començar» (js/equacions/equacions.js; decisió del David, 01/01/2027): a les tandes d'equacions que obre la
 *      Maryam, el primer pas de cada equació té un botó que l'ensenya sense acabar, sense gastar cap intent, i a la Maryam
 *      li arriba que l'equació s'ha fet amb aquesta ajuda. Ni sense la Maryam, ni a la prova de nivell, ni a la primera
 *      activitat. I, dins la pàgina de la Maryam, l'equació que hi ha a la pantalla (js/guia.js, marcaEnunciat).
 * ÚS: node tests/navegador/prova-comenca.js (necessita Playwright; sense, s'omet)
 * ============================================================================
 */
'use strict';
const path = require('path');
const { spawn } = require('child_process');
const { ROOT, suite, ok, eq, finish } = require('../harness');

let chromium;
try {
    ({ chromium } = require('playwright'));
} catch (e) {
    console.log('Playwright no hi és: la prova al navegador s’omet.');
    process.exit(0);
}

const PORT = 8900 + Math.floor(Math.random() * 90);
const BASE = `http://localhost:${PORT}`;
const TANDA = 'totaloperations=2&totalsessions=1&maxintents=2';
const MARYAM = `${TANDA}&guia=51S1TB0T`;
const BOTO = '#no-se-comencar';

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
    const errors = [];
    try {
        const ctx = await navegador.newContext({ viewport: { width: 1366, height: 768 } });
        // el pas actual, a la vista
        await ctx.route('**/js/equacions/equacions.js*', async r => {
            const res = await r.fetch();
            const t = await res.text();
            r.fulfill({ response: res, body: t + '\nwindow.__pas = () => steps[currentStepIndex];' });
        });
        const obre = async consulta => {
            const pg = await ctx.newPage();
            pg.on('pageerror', e => errors.push(String(e)));
            await pg.goto(`${BASE}/equacions.html?${consulta}`);
            await pg.waitForTimeout(900);
            return pg;
        };
        const escriu = async (pg, v) => {
            await pg.fill('#value-input', String(v));
            await pg.click('#btn-submit-val');
            await pg.waitForTimeout(1500);
        };
        const text = (pg, s) => pg.evaluate(q => document.querySelector(q).innerText.replace(/\s+/g, ' ').trim(), s);

        suite('«No sé com començar»');
        const pg = await obre(`nivell=3&${MARYAM}`);
        ok('hi és, al primer pas', await pg.isVisible(BOTO));
        // un error abans: el botó hi continua, i la pista se'n va quan surt el pas
        const primer = await pg.evaluate(() => window.__pas());
        await escriu(pg, primer.answer + 1);
        ok('també després d’una errada', await pg.isVisible(BOTO));
        ok('que deixa una pista', (await text(pg, '#step-diagnosi')) !== '');
        await pg.click(BOTO);
        const historial = await text(pg, '#eq-history');
        ok(
            'ensenya el pas sense acabar, amb la frase de la pissarra',
            /cada terme del parèntesi\. .* · .*=/.test(historial),
            historial
        );
        eq('i demana el càlcul', await text(pg, '#step-instruction'), 'Fes la multiplicació.');
        ok('el botó i la pista ja no hi són', !(await pg.isVisible(BOTO)) && (await text(pg, '#step-diagnosi')) === '');
        let tornen = 0;
        for (let k = 0; k < 12; k++) {
            const ara = await pg.evaluate(() => window.__pas());
            if (!ara) break;
            await escriu(pg, ara.answer);
            if (await pg.isVisible(BOTO)) tornen++;
        }
        ok('als passos següents, tampoc', tornen === 0, String(tornen));
        const feta = (await pg.evaluate(() => import('/js/guia.js').then(m => m.dadesRetorn()))).preguntes[0] || {};
        eq(
            'a la Maryam: resolta, al segon intent, amb ajuda i quina',
            JSON.stringify([feta.encert, feta.intents, feta.ajuda, feta.comenca]),
            JSON.stringify([true, 2, true, true])
        );
        await pg.locator('button:visible', { hasText: 'Següent' }).first().click();
        await pg.waitForTimeout(600);
        ok('a l’equació següent, hi torna a ser', await pg.isVisible(BOTO));
        await pg.close();

        suite('On no hi és');
        for (const [on, consulta] of [
            ['sense la Maryam', `nivell=3&${TANDA}`],
            ['a la prova de nivell', `prova=nivell&totaloperations=16&totalsessions=1&maxintents=2&guia=51S1TB0T`],
            ['a la primera activitat', `primera=1&totaloperations=16&totalsessions=1&maxintents=2&guia=51S1TB0T`],
        ]) {
            const altra = await obre(consulta);
            ok(on, (await altra.locator(BOTO).count()) === 0);
            await altra.close();
        }

        suite('Dins la pàgina de la Maryam: l’equació de la pantalla');
        const pare = await ctx.newPage();
        // la pàgina del voltant, a l'adreça de la Maryam, només escolta; i l'activitat, a la seva (des del servidor d'aquí)
        await ctx.route('https://step-quiz.net/**', async r => {
            const u = new URL(r.request().url());
            const res = await fetch(BASE + u.pathname + u.search);
            r.fulfill({
                status: res.status,
                contentType: res.headers.get('content-type') || 'text/plain',
                body: Buffer.from(await res.arrayBuffer()),
            });
        });
        await ctx.route('https://guia.step-quiz.net/**', r =>
            r.fulfill({
                contentType: 'text/html',
                body: `<script>window.diu=[];addEventListener('message',e=>diu.push(e.data))</script><iframe src="https://step-quiz.net/equacions.html?nivell=1&formes=dos-passos&${MARYAM}" style="width:900px;height:700px"></iframe>`,
            })
        );
        await pare.goto('https://guia.step-quiz.net/');
        await pare.waitForTimeout(1800);
        const diu = await pare.evaluate(() => window.diu.filter(d => d && d.tipus === 'guia-pas').at(-1));
        const pantalla = await pare.frames()[1].evaluate(() => document.querySelector('.eq-original').innerText);
        ok(
            'li diu quina és, i quantes en porta',
            !!diu && diu.n === 0 && !!diu.eq && diu.eq.replace(/\s/g, '') === pantalla.replace(/\s/g, ''),
            `${JSON.stringify(diu)} | ${pantalla}`
        );
        await pare.close();

        ok('cap error a la consola', !errors.length, errors.slice(0, 3).join('\n      → '));
        await ctx.close();
    } finally {
        await navegador.close();
        servidor.kill();
    }
    finish('«NO SÉ COM COMENÇAR», AL NAVEGADOR');
})().catch(e => {
    console.error(e);
    process.exit(1);
});
