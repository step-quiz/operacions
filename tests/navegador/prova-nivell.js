/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/navegador/prova-nivell.js
 * ROL: La prova de nivell d'equacions (equacions.html?prova=nivell, el capítol 0 de la Maryam) en un navegador de
 *      debò (Chromium amb Playwright):
 *   1. Amb testimoni: les tres equacions del nivell 1 bé, la primera del nivell 2 malament → ve la de reserva, del
 *      nivell 2; malament també → s'acaba després de 5 equacions, amb «Torna a la Maryam»; cada pregunta porta el seu
 *      nivell (1, 1, 1, 2, 2). (3 per nivell; segona ocasió des del 19/12/2026, js/prova-reserva.js:
 *      totaloperations=16, s'atura a la segona que no surt bé.)
 *   2. Es tanca sense voler després de la primera equació i es torna a obrir: continua a la segona.
 *   3. Sense mode guia: la primera malament → la de reserva; malament també → s'acaba després de 2 equacions.
 *   4. Com l'obre la Maryam (maxintents=2): bé al 2n intent continua; dues equacions amb els dos intents malament
 *      l'acaben.
 *   5. Una tanda de la Maryam (versió 56 de la guia): sense «Codi», «Mira com es resol» ni «Sessió 1 de 1»;
 *      «Intents: 2» sense vermell. L'última, si no surt, ensenya la solució; el cursor és a la casella en obrir; un
 *      text que no és un enter no gasta cap intent; «+6» i els espais valen.
 *   6. «No recordo res» just després d'un error no treu cap intent a l'equació nova; una prova amb més preguntes que
 *      totaloperations (cada saltada n'afegeix una) es reprèn.
 *   Amb testimoni (versió 54 de la guia): només «Equació N», sense «Mira com es resol», punts, sessió ni «Codi», i a
 *   l'última, «Torna a la Maryam» directament, en una franja neutra.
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
const PROVA = '/equacions.html?prova=nivell&totaloperations=16&totalsessions=1&maxintents=1';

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

/** Respon el pas i no espera cap «Següent» (l'última equació de la prova amb la Maryam: hi ha «Torna a la Maryam»). */
async function responSol(pg, valor) {
    await pg.waitForSelector('#value-input', { timeout: 8000 });
    await pg.fill('#value-input', String(valor));
    await pg.press('#value-input', 'Enter');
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

        suite("1–2. Amb testimoni: puja mentre surt bé, s'atura a la segona que no; es pot reprendre");
        let pg = await obre(ctx, PROVA + '&guia=NIVELL01', errors);
        ok(
            'capçalera: quina equació és i quantes n’hi haurà, com a màxim (el David, 25/12/2026)',
            (await capcalera(pg)) === 'Equació 1 de 16',
            await capcalera(pg)
        );
        const amagats = [];
        for (const s of ['#mira-com', '#score-display', '#session-display', '#codi-icona', '.subtitle'])
            if (await pg.isVisible(s)) amagats.push(s);
        ok(
            'ni «Mira com es resol», ni punts, ni «Sessió 1 de 1», ni «Codi», ni «Resol-la pas a pas»',
            !amagats.length,
            amagats.join(', ')
        );
        ok('«Mira com es resol» porta al nivell 1', (await pg.getAttribute('#mira-com', 'href')).endsWith('nivell=1'));
        await respon(pg, await solucioNivell1(pg));
        await pg.close();
        pg = await obre(ctx, PROVA + '&guia=NIVELL01', errors);
        ok("tornada a obrir: continua a l'equació 2", (await capcalera(pg)) === 'Equació 2 de 16', await capcalera(pg));
        await respon(pg, await solucioNivell1(pg));
        ok("l'equació 3, encara del nivell 1", (await capcalera(pg)) === 'Equació 3 de 16', await capcalera(pg));
        await respon(pg, await solucioNivell1(pg));
        ok(
            "nivell 1 superat: l'equació 4 és del nivell 2 (dos passos)",
            (await capcalera(pg)) === 'Equació 4 de 16' &&
                (await pg.getAttribute('#mira-com', 'href')).endsWith('nivell=1')
        );
        // malament dues vegades: amb ?guia= sempre hi ha dos intents (js/config.js INTENTS_GUIA), digui el que digui maxintents
        await responSol(pg, 9999);
        await pg.waitForTimeout(1300); // the wrong-answer pause (penalize, 1 s)
        await responSol(pg, 9998);
        await pg.waitForSelector('.btn-next', { timeout: 8000 });
        ok('la primera del nivell 2 malament: la prova continua (segona ocasió)', !(await pg.isVisible('#btn-maryam')));
        await pg.click('.btn-next');
        await pg.waitForTimeout(400);
        ok(
            "l'equació 5, de reserva: també del nivell 2",
            (await capcalera(pg)) === 'Equació 5 de 16' &&
                (await pg.getAttribute('#mira-com', 'href')).endsWith('nivell=1')
        );
        await responSol(pg, 9999);
        await pg.waitForTimeout(1300);
        await responSol(pg, 9998);
        await pg.waitForSelector('#btn-maryam', { timeout: 8000 });
        ok(
            "la de reserva malament també: s'acaba després de 5 equacions, amb «Torna a la Maryam»",
            await pg.isVisible('#btn-maryam')
        );
        ok(
            'directament: ni «Veure resultats» ni «Intents esgotats», i la franja ni verda ni vermella; no en calen més',
            !(await pg.$('.btn-next')) &&
                (await pg.$eval('.franja-final', f => f.className)).includes('franja-neutra') &&
                (await pg.innerText('.franja-titol')) === 'Ja està, gràcies! No cal fer-ne més.' &&
                !(await pg.isVisible('#final-screen'))
        );
        ok('els intents, sense vermell', !(await pg.$eval('#attempts-display', e => e.classList.contains('danger'))));
        const d = await pg.evaluate(() => import('/js/guia.js').then(m => m.dadesRetorn()));
        ok(
            'porta 5 preguntes, amb els nivells 1, 1, 1, 2, 2',
            JSON.stringify(d.preguntes.map(p => p.nivell)) === '[1,1,1,2,2]',
            JSON.stringify(d.preguntes.map(p => p.nivell))
        );
        ok(
            'les tres primeres bé, les dues últimes no',
            JSON.stringify(d.preguntes.map(p => p.encert)) === '[true,true,true,false,false]'
        );
        await pg.close();

        suite("4. Com l'obre la Maryam (versió 52 de la guia): maxintents=2");
        const MARYAM = '/equacions.html?prova=nivell&totaloperations=16&maxintents=2&totalsessions=1&guia=NIVELL02';
        pg = await obre(ctx, MARYAM, errors);
        let x = await solucioNivell1(pg);
        await pg.fill('#value-input', '9999');
        await pg.press('#value-input', 'Enter');
        await pg.waitForTimeout(1300); // the wrong-answer pause (penalize, 1 s)
        ok(
            'un primer intent malament: encara es pot respondre',
            (await pg.isVisible('#value-input')) && !(await pg.$('.btn-next'))
        );
        await respon(pg, x);
        ok("bé al 2n intent: continua a l'equació 2", (await capcalera(pg)) === 'Equació 2 de 16', await capcalera(pg));
        for (const k of [2, 3]) {
            await pg.fill('#value-input', '9999');
            await pg.press('#value-input', 'Enter');
            await pg.waitForTimeout(1300); // the wrong-answer pause (penalize, 1 s)
            await responSol(pg, 9998);
            if (k === 2) {
                await pg.waitForSelector('.btn-next', { timeout: 8000 });
                await pg.click('.btn-next');
                await pg.waitForTimeout(400);
                ok(
                    "dos intents malament: no s'acaba, ve l'equació 3 (la de reserva)",
                    (await capcalera(pg)) === 'Equació 3 de 16',
                    await capcalera(pg)
                );
            }
        }
        await pg.waitForSelector('#btn-maryam', { timeout: 8000 });
        const d2 = await pg.evaluate(() => import('/js/guia.js').then(m => m.dadesRetorn()));
        ok(
            "la segona amb dos intents malament: s'acaba, amb 3 preguntes (la 1a bé al 2n intent)",
            JSON.stringify(d2.preguntes.map(p => [p.encert, p.intents])) === '[[true,2],[false,2],[false,2]]',
            JSON.stringify(d2.preguntes.map(p => [p.encert, p.intents]))
        );
        await pg.close();

        suite(
            '5. Una tanda amb la Maryam (versió 56 de la guia): ni «Codi», ni «Mira com es resol», ni la sessió; 2 intents'
        );
        pg = await obre(
            ctx,
            '/equacions.html?nivell=1&totaloperations=5&maxintents=2&totalsessions=1&guia=TANDA001',
            errors
        );
        const fora5 = [];
        for (const s of ['#mira-com', '#session-display', '#codi-icona']) if (await pg.isVisible(s)) fora5.push(s);
        ok('ni «Codi», ni «Mira com es resol», ni «Sessió 1 de 1»', !fora5.length, fora5.join(', '));
        ok(
            '«Equació 1 de 5» i els punts, com sempre',
            (await capcalera(pg)) === 'Equació 1 de 5' && (await pg.isVisible('#score-display')),
            await capcalera(pg)
        );
        ok(
            'en obrir, el cursor ja és a la casella',
            (await pg.evaluate(() => document.activeElement && document.activeElement.id)) === 'value-input'
        );
        for (const mal of ['3/', 'x', '1.5']) {
            await pg.fill('#value-input', mal);
            await pg.press('#value-input', 'Enter');
            await pg.waitForTimeout(1200);
            ok(
                `«${mal}»: «Escriu només un nombre enter.», sense gastar cap intent`,
                (await pg.innerText('#step-diagnosi')) === 'Escriu només un nombre enter.' &&
                    (await pg.innerText('#attempts-display')).trim() === 'Intents: 2'
            );
        }
        ok(
            '«Intents: 2», sense vermell',
            (await pg.innerText('#attempts-display')).trim() === 'Intents: 2' &&
                !(await pg.$eval('#attempts-display', e => e.classList.contains('danger'))),
            await pg.innerText('#attempts-display')
        );
        // les 5 equacions (cada una, dos intents malament): a l'última, «Torna a la Maryam» directament (versió 55)
        for (let k = 0; k < 5; k++) {
            for (const v of [9999, 9998]) {
                await pg.waitForSelector('#value-input:not([disabled])', { timeout: 8000 });
                await pg.fill('#value-input', String(v));
                await pg.press('#value-input', 'Enter');
                await pg.waitForTimeout(1300);
            }
            if (k < 4) {
                await pg.waitForSelector('.btn-next', { timeout: 8000 });
                await pg.click('.btn-next');
            }
        }
        await pg.waitForSelector('.franja-final #btn-maryam', { timeout: 8000 });
        ok(
            'en acabar la tanda, «Torna a la Maryam» directament: ni «Veure resultats» ni vermell',
            !(await pg.$('.btn-next')) && (await pg.$eval('.franja-final', f => f.className)).includes('franja-neutra')
        );
        ok(
            "l'última que no surt també ensenya la solució",
            /^Solució: x = −?\d+\. Ja està, gràcies!$/.test(await pg.innerText('.franja-titol')),
            await pg.innerText('.franja-titol')
        );
        await pg.close();
        // un pas positiu amb «+» i espais
        for (let k = 0; ; k++) {
            pg = await obre(
                ctx,
                `/equacions.html?nivell=1&formes=un-pas&totaloperations=5&maxintents=2&totalsessions=1&guia=TANDB0${10 + k}`,
                errors
            );
            x = await solucioNivell1(pg);
            if (x > 0) break;
            await pg.close();
        }
        await pg.fill('#value-input', `+ ${x} `);
        await pg.press('#value-input', 'Enter');
        await pg.waitForSelector('.btn-next', { timeout: 8000 });
        ok(`«+ ${x} » val com ${x}`, /Molt bé/.test(await pg.innerText('.franja-titol')));
        await pg.close();
        pg = await obre(
            ctx,
            '/equacions.html?nivell=1&formes=dos-passos&totaloperations=5&maxintents=2&totalsessions=1&guia=TANDC001',
            errors
        );
        ok(
            'dos passos: la primera és x + a = b, i la casella demana el pas amb la frase de la pissarra',
            /(^|=)x[+−-]\d+(=|$)/.test((await pg.innerText('.eq-original')).replace(/\s/g, '')) &&
                (await pg.innerText('#step-instruction')) === 'Passa els nombres a la dreta.',
            await pg.innerText('#step-instruction')
        );
        await pg.close();

        suite('6. «No recordo res» i reprendre una prova llarga');
        pg = await obre(ctx, MARYAM.replace('NIVELL02', 'NIVELL06'), errors);
        await pg.fill('#value-input', '9999');
        await pg.press('#value-input', 'Enter');
        await pg.waitForTimeout(150);
        await pg.click('#no-recordo');
        const conf = await pg.$('#no-recordo-si, .confirma-norecordo button');
        if (conf) await conf.click();
        await pg.waitForFunction(() => import('/js/guia.js').then(m => m.dadesRetorn().preguntes.length === 1));
        await pg.waitForTimeout(1500);
        ok(
            "just després d'un error: la que ve després té els dos intents",
            (await pg.innerText('#attempts-display')).trim() === 'Intents: 2'
        );
        ok(
            '… i encara és la primera: la que ha saltat no compta',
            (await capcalera(pg)) === 'Equació 1 de 16',
            await capcalera(pg)
        );
        // el desat d'una prova amb 17 preguntes fetes, dues de les quals saltades (de dos llocs diferents)
        await pg.evaluate(() => {
            const clau = Object.keys(localStorage).find(
                k => localStorage.getItem(k).includes('"saltades"') || /NIVELL06/.test(k)
            );
            const p = JSON.parse(localStorage.getItem(clau));
            const bona = { encert: true, intents: 1, ajuda: false, nivell: 1 };
            const saltada = p.guia.preguntes.find(q => q.norecorda);
            p.guia.preguntes = [
                saltada,
                ...Array.from({ length: 7 }, () => bona),
                saltada,
                ...Array.from({ length: 7 }, () => bona),
                { encert: false, intents: 2, ajuda: false, nivell: 5 },
            ];
            p.seguent = 17;
            localStorage.setItem(clau, JSON.stringify(p));
        });
        await pg.close();
        pg = await obre(ctx, MARYAM.replace('NIVELL02', 'NIVELL06'), errors);
        ok(
            "amb dues de saltades, la prova es reprèn a l'última: l'equació 16",
            (await capcalera(pg)) === 'Equació 16 de 16',
            await capcalera(pg)
        );
        await pg.close();
        pg = await obre(ctx, '/equacions.html?nivell=1&totaloperations=5&totalsessions=1', errors);
        ok(
            'sense la Maryam, com sempre: «Mira com es resol» i «Sessió 1 de 1»',
            (await pg.isVisible('#mira-com')) && (await pg.isVisible('#session-display'))
        );
        await pg.close();

        suite('3. Sense mode guia');
        pg = await obre(ctx, PROVA, errors);
        await respon(pg, 9999);
        ok(
            "la primera malament: ve la de reserva, l'equació 2",
            /equació 2$/i.test(await capcalera(pg)),
            await capcalera(pg)
        );
        await respon(pg, 9999);
        await pg.waitForSelector('#final-screen', { state: 'visible', timeout: 8000 });
        ok("la segona malament: s'acaba després de 2 equacions", await pg.isVisible('#final-screen'));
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
