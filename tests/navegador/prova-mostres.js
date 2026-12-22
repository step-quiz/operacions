/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/navegador/prova-mostres.js
 * ROL: Els exemples d'errades de les equacions (mode guia): una resposta errònia en un pas deixa, a la pregunta que
 *      va a la Maryam, l'equació en text pla, l'etiqueta, el valor escrit i el bo; sense guia=, res no canvia.
 * ÚS: node tests/navegador/prova-mostres.js (necessita Playwright; sense, s'omet)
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
const EQ = '/equacions.html?nivell=3&totaloperations=2&totalsessions=1';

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

/** Obre les equacions amb el pas actual a la vista (window.__pas) i fa una errada al primer pas; després el resol. */
async function unaErrada(ctx, guia, errors) {
    const pg = await ctx.newPage();
    pg.on('pageerror', e => errors.push(String(e)));
    await pg.route('**/js/equacions/equacions.js*', async r => {
        const res = await r.fetch();
        const t = await res.text();
        r.fulfill({ response: res, body: t + '\nwindow.__pas = () => steps[currentStepIndex];' });
    });
    await pg.goto(BASE + EQ + guia);
    await pg.waitForFunction(() => window.__pas && window.__pas(), null, { timeout: 15000 });
    const pas = await pg.evaluate(() => window.__pas());
    await pg.fill('#value-input', String(pas.answer + 1));
    await pg.click('#btn-submit-val');
    await pg.waitForTimeout(1500);
    // la resta de passos, bé, fins que la pregunta acaba (la 2a equació ja surt)
    for (let k = 0; k < 20; k++) {
        const ara = await pg.evaluate(() => window.__pas && window.__pas());
        if (!ara || (await pg.evaluate(() => /Equació 2/.test(document.body.innerText)))) break;
        await pg.fill('#value-input', String(ara.answer));
        await pg.click('#btn-submit-val');
        await pg.waitForTimeout(1500);
    }
    return { pg, pas };
}

(async () => {
    const servidor = await engegaServidor();
    const navegador = await chromium.launch();
    try {
        suite('Els exemples d’errades de les equacions (mode guia)');
        const ctx = await navegador.newContext({ viewport: { width: 1366, height: 768 } });
        const errors = [];

        let { pg, pas } = await unaErrada(ctx, '&guia=1', errors);
        const d = await pg.evaluate(() => import('/js/guia.js').then(m => m.dadesRetorn()));
        const p = d.preguntes[0] || {};
        const m = (p.mostres || [])[0] || {};
        ok('la pregunta porta un exemple', (p.mostres || []).length === 1, JSON.stringify(p));
        ok('amb el valor escrit i el bo', m.escrit === pas.answer + 1 && m.bo === pas.answer, JSON.stringify(m));
        ok('l’equació en text pla, sense HTML', /=/.test(m.eq || '') && !/[<>]/.test(m.eq) && m.eq.length <= 80, m.eq);
        ok('i una etiqueta en majúscules', /^[A-Z][A-Z0-9_]*$/.test(m.etiqueta || ''), m.etiqueta);
        const pantalla = await pg.evaluate(() =>
            document.querySelector('.eq-original').innerText.replace(/\s+/g, ' ').trim()
        );
        ok(
            'l’equació és la que es veu',
            pantalla.replace(/\s/g, '') === m.eq.replace(/\s/g, ''),
            `${pantalla} | ${m.eq}`
        );
        await pg.close();

        ({ pg } = await unaErrada(ctx, '', errors));
        const sense = await pg.evaluate(() => import('/js/guia.js').then(m => m.dadesRetorn().preguntes.length));
        ok('sense guia=: no s’apunta res', sense === 0, String(sense));
        await pg.close();

        ok('cap error a la consola', !errors.length, errors.slice(0, 3).join('\n      → '));
        await ctx.close();
    } finally {
        await navegador.close();
        servidor.kill();
    }
    finish('EXEMPLES D’ERRADES AL NAVEGADOR');
})().catch(e => {
    console.error(e);
    process.exit(1);
});
