/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/navegador/prova-guia.js
 * ROL: El «mode guia» (la Maryam, guia.step-quiz.net) en un navegador de debò (Chromium amb Playwright):
 *   1. Amb ?guia=<testimoni>: llenguatge algebraic fins al final; a l'última pregunta, «Torna a la Maryam»
 *      directament, en una franja neutra («Ja està, gràcies!», sense punts, ni «Veure resultats» ni pantalla final;
 *      versió 55 de la guia), amb la icona 力 i la vora groga; dadesRetorn() porta les 5 preguntes.
 *   2. La pestanya es tanca sense voler i es torna a obrir amb el mateix testimoni: la mateixa pregunta, els
 *      mateixos punts, i el final porta les preguntes de les dues obertures.
 *   3. Un altre testimoni comença de zero; sense ?guia= no hi ha botó ni es desa res; amb ?guia=1, missatges però
 *      cap botó.
 *   4. Equacions es carrega amb i sense mode guia (els missatges nous: tests/guia.test.js i tests/equacions.test.js).
 *   5. Amb la Maryam, una resposta sense diagnosi rep una pista que diu què ha de mirar (A2) i la pregunta no resolta acaba en una
 *      franja neutra, «Passem a la següent» (A1); sense la Maryam, res d'això.
 *   i cap error a la consola.
 * - Si Playwright no hi és (p. ex. a GitHub), la prova s'omet i no falla.
 * ÚS: node tests/navegador/prova-guia.js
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

const PORT = 8800 + Math.floor(Math.random() * 90);
const BASE = `http://localhost:${PORT}`;
const LA = '/llenguatge-algebraic.html?totaloperations=5&totalsessions=1';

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

const capcalera = pg => pg.evaluate(() => (document.body.innerText.match(/Pregunta (\d+) de \d+/) || [])[1] || '');
const pregunta = pg => pg.evaluate(() => (document.querySelector('#question-text') || {}).textContent || '');
const punts = pg => pg.evaluate(() => (document.querySelector('#score-display') || {}).textContent || '');

/** Respon la pregunta clicant opcions fins que surt la franja, i prem «Següent» (si no és l'última amb la Maryam). */
async function resol(pg, ultimaAmbMaryam = false) {
    for (let k = 0; k < 6; k++) {
        if (await pg.$('.btn-next, .franja-final #btn-maryam')) break;
        const b = await pg.$('.btn-option:not(.disabled):not(.reveal-correct):not(.correct)');
        if (!b) break;
        await b.click({ force: true });
        await pg.waitForTimeout(700);
    }
    if (ultimaAmbMaryam) return;
    await pg.waitForSelector('.btn-next', { timeout: 8000 });
    await pg.click('.btn-next');
    await pg.waitForTimeout(450);
}

async function obre(ctx, adreca, errors) {
    const pg = await ctx.newPage();
    pg.on('pageerror', e => errors.push(String(e)));
    pg.on('console', m => m.type() === 'error' && errors.push(m.text()));
    await pg.goto(BASE + adreca);
    await pg.waitForSelector('.btn-option', { timeout: 10000 });
    await pg.waitForTimeout(300);
    return pg;
}

(async () => {
    const servidor = await engegaServidor();
    const navegador = await chromium.launch();
    try {
        const ctx = await navegador.newContext({ viewport: { width: 1200, height: 900 } });
        const errors = [];

        suite('1–2. Amb testimoni: tancar sense voler i continuar on ho havia deixat');
        let pg = await obre(ctx, LA + '&guia=PROVA001', errors);
        ok('comença a la pregunta 1', (await capcalera(pg)) === '1');
        await resol(pg);
        await resol(pg);
        const p3 = await pregunta(pg);
        const s3 = await punts(pg);
        ok('després de 2 preguntes, la 3a', (await capcalera(pg)) === '3');
        await pg.close();
        pg = await obre(ctx, LA + '&guia=PROVA001', errors);
        ok('tornada a obrir: la mateixa pregunta 3', (await capcalera(pg)) === '3' && (await pregunta(pg)) === p3, p3);
        ok('i els mateixos punts', (await punts(pg)) === s3, s3);
        await resol(pg);
        await resol(pg);
        await resol(pg, true);
        await pg.waitForSelector('.franja-final #btn-maryam', { timeout: 8000 });
        const boto = await pg.evaluate(() => {
            const b = document.querySelector('.franja-final #btn-maryam');
            const franja = b.closest('.franja-final');
            const cs = getComputedStyle(b);
            const final = document.getElementById('final-screen');
            return {
                directe:
                    franja.classList.contains('franja-neutra') &&
                    !document.querySelector('.btn-next') &&
                    franja.querySelector('.franja-titol').textContent === 'Ja està, gràcies!' &&
                    !franja.querySelector('.franja-punts') &&
                    !(final && final.offsetParent) &&
                    document.querySelectorAll('#btn-maryam').length === 1,
                icona: !!b.querySelector('svg path'),
                vora: cs.borderTopWidth + ' ' + cs.borderTopColor,
            };
        });
        ok(
            "a l'última, «Torna a la Maryam» directament: franja neutra, «Ja està, gràcies!», sense punts ni pantalla final",
            boto.directe
        );
        ok(
            'amb la icona 力 i la vora groga gruixuda',
            boto.icona && boto.vora.startsWith('5px') && /250, 204, 21/.test(boto.vora),
            boto.vora
        );
        const d = await pg.evaluate(() => import('/js/guia.js').then(m => m.dadesRetorn()));
        ok(
            'porta les 5 preguntes de les dues obertures',
            d.preguntes.length === 5 && d.tk === 'PROVA001' && d.act === 'llenguatge-algebraic',
            JSON.stringify(d).slice(0, 80)
        );
        ok('i el temps de totes dues (durada ≥ visible > 0)', d.visible > 0 && d.durada >= d.visible);
        await pg.close();
        // l'alumne tanca amb «Tanca ×» just quan havia de tornar, i la torna a obrir des de la Maryam: mai el Resum
        pg = await ctx.newPage();
        pg.on('pageerror', e => errors.push(String(e)));
        await pg.goto(BASE + LA + '&guia=PROVA001');
        await pg.waitForTimeout(1500);
        const reobre = await pg.evaluate(() => {
            const final = document.getElementById('final-screen');
            const franja = document.querySelector('.franja-final');
            return (
                !(final && final.offsetParent) &&
                !!franja &&
                franja.classList.contains('franja-neutra') &&
                franja.querySelector('.franja-titol').textContent === 'Ja està, gràcies!' &&
                document.querySelectorAll('#btn-maryam').length === 1
            );
        });
        ok('acabada i tornada a obrir: «Ja està, gràcies!» i «Torna a la Maryam», sense el Resum', reobre);
        const d2 = await pg.evaluate(() => import('/js/guia.js').then(m => m.dadesRetorn()));
        ok('i el retorn encara porta les 5 preguntes', d2.preguntes.length === 5, String(d2.preguntes.length));
        // falla la xarxa just en tornar (24/12/2026): el resultat no arriba, i l'activitat, reoberta, el pot tornar a dur
        await pg.route(/guia\.step-quiz\.net|step-quiz\.github\.io|\/guia\//, r => r.abort('internetdisconnected'));
        await pg.click('.franja-final #btn-maryam');
        await pg.waitForTimeout(600);
        await pg.goto(BASE + LA + '&guia=PROVA001');
        await pg.waitForSelector('.franja-final #btn-maryam', { timeout: 8000 });
        const perdut = await pg.evaluate(() => import('/js/guia.js').then(m => m.dadesRetorn().preguntes.length));
        eq('sense xarxa en tornar: reoberta, encara hi ha les 5 preguntes i el botó', perdut, 5);
        // i els progressos caducats els treu l'activitat següent
        await pg.evaluate(() => {
            localStorage.setItem(
                'guia:progres:VELL0001',
                JSON.stringify({ v: 1, desat: Date.now() - 13 * 3600 * 1000 })
            );
            localStorage.setItem('guia:progres:TRENCAT1', 'no és JSON');
            localStorage.setItem('altra-cosa', 'es queda');
        });
        await pg.goto(BASE + LA + '&guia=PROVA001');
        await pg.waitForTimeout(700);
        eq(
            'els progressos caducats (12 hores) o il·legibles desapareixen; els altres, no',
            await pg.evaluate(() =>
                ['VELL0001', 'TRENCAT1', 'PROVA001']
                    .map(k => !!localStorage.getItem('guia:progres:' + k))
                    .concat(!!localStorage.getItem('altra-cosa'))
                    .join()
            ),
            'false,false,true,true'
        );
        await pg.evaluate(() => localStorage.removeItem('altra-cosa'));
        await pg.close();

        // «No recordo res» (el David, 22/12/2026): la prova de nivell d'equacions que obre la Maryam
        pg = await ctx.newPage();
        pg.on('pageerror', e => errors.push(String(e)));
        await pg.goto(
            BASE + '/equacions.html?prova=nivell&totaloperations=16&maxintents=2&totalsessions=1&guia=PROVA002'
        );
        await pg.waitForSelector('#no-recordo', { state: 'visible', timeout: 8000 });
        const intents0 = await pg.textContent('#attempts-display').catch(() => '');
        await pg.click('#no-recordo');
        await pg.waitForTimeout(700);
        const r1 = await pg.evaluate(async () => {
            const d = (await import('/js/guia.js')).dadesRetorn();
            const f = document.querySelector('.franja-final');
            return {
                n: d.preguntes.length,
                p: d.preguntes[0],
                franja: !!(f && f.offsetParent),
                boto: !document.getElementById('no-recordo').hidden,
            };
        });
        ok(
            '«No recordo res»: la pregunta saltada (norecorda, nivell 1), sense franja, i el botó encara hi és',
            r1.n === 1 &&
                r1.p.norecorda === true &&
                r1.p.encert === false &&
                r1.p.nivell === 1 &&
                !r1.franja &&
                r1.boto,
            JSON.stringify(r1)
        );
        ok(
            'i la pregunta següent té els intents sencers',
            (await pg.textContent('#attempts-display').catch(() => '')) === intents0
        );
        await pg.click('#no-recordo');
        await pg.waitForSelector('.franja-final #btn-maryam', { timeout: 5000 });
        const r2 = await pg.evaluate(async () => {
            const d = (await import('/js/guia.js')).dadesRetorn();
            const f = document.querySelector('.franja-final');
            return {
                n: d.preguntes.length,
                totes: d.preguntes.every(p => p.norecorda && p.nivell === 1),
                titol: f.querySelector('.franja-titol').textContent,
                neutra: f.classList.contains('franja-neutra'),
                amagat: document.getElementById('no-recordo').hidden,
            };
        });
        ok(
            "dues saltades al mateix nivell: s'acaba amb «Ja està, gràcies!» i «Torna a la Maryam», i el botó s'amaga",
            r2.n === 2 && r2.totes && r2.titol === 'Ja està, gràcies!' && r2.neutra && r2.amagat,
            JSON.stringify(r2)
        );
        await pg.close();
        // Un error i, de seguida, «No recordo res»: l'intent no es resta a la pregunta nova. Un doble clic en salta una
        pg = await ctx.newPage();
        pg.on('pageerror', e => errors.push(String(e)));
        await pg.goto(
            BASE + '/equacions.html?prova=nivell&totaloperations=16&maxintents=2&totalsessions=1&guia=PROVA003'
        );
        await pg.waitForSelector('#no-recordo', { state: 'visible', timeout: 8000 });
        const fetes = () => pg.evaluate(() => import('/js/guia.js').then(m => m.dadesRetorn().preguntes.length));
        await pg.fill('#value-input', '987654');
        await pg.click('#btn-submit-val');
        await pg.dblclick('#no-recordo');
        await pg.waitForTimeout(2200);
        ok(
            'saltada just després d’un error, amb un doble clic: una de sola, i la nova té els dos intents',
            (await fetes()) === 1 && (await pg.textContent('#attempts-display')) === intents0,
            `${await fetes()} · ${await pg.textContent('#attempts-display')}`
        );
        ok('i la prova continua', !(await pg.isVisible('.franja-final')));
        await pg.evaluate(() => localStorage.removeItem('guia:progres:PROVA003')); // (l'escenari 3 mira què hi queda)
        await pg.close();
        // sense la Maryam (sense ?guia=), no hi és
        pg = await ctx.newPage();
        await pg.goto(BASE + '/equacions.html?prova=nivell&totaloperations=16&maxintents=2&totalsessions=1');
        await pg.waitForTimeout(1500);
        ok('sense la Maryam, cap botó «No recordo res»', (await pg.locator('#no-recordo').count()) === 0);
        await pg.close();

        suite('3. Un altre testimoni, sense guia i amb guia=1');
        pg = await obre(ctx, LA + '&guia=PROVA002', errors);
        ok('un altre testimoni: de zero', (await capcalera(pg)) === '1');
        await pg.close();
        pg = await obre(ctx, LA, errors);
        await resol(pg);
        ok(
            'sense guia: no es desa cap progrés',
            await pg.evaluate(
                () => !Object.keys(localStorage).some(k => k.startsWith('guia:progres:') && !k.endsWith('PROVA001'))
            )
        );
        await pg.close();
        pg = await obre(ctx, LA.replace('totaloperations=5', 'totaloperations=1') + '&guia=1', errors);
        await resol(pg);
        await pg.waitForTimeout(800);
        ok('amb guia=1: cap botó «Torna a la Maryam»', !(await pg.$('#btn-maryam')));
        await pg.close();

        suite('4. Equacions, amb i sense mode guia');
        const missatge = async adreca => {
            const p = await ctx.newPage();
            p.on('pageerror', e => errors.push(String(e)));
            await p.goto(BASE + adreca);
            await p.waitForTimeout(1200);
            // the first step of the first equation: answer with the «sign kept» error if this step recognises one
            const r = await p.evaluate(async () => {
                const m = await import('/js/equacions/math-engine.js');
                return !!m.MathEngine;
            });
            await p.close();
            return r;
        };
        ok(
            "el motor d'equacions es carrega amb i sense guia",
            (await missatge('/equacions.html?guia=1')) && (await missatge('/equacions.html'))
        );

        suite('5. Una resposta equivocada sense diagnosi i la pregunta no resolta (A1, A2)');
        const equivoca = async adreca => {
            const p = await ctx.newPage();
            p.on('pageerror', e => errors.push(String(e)));
            await p.goto(BASE + adreca);
            await p.waitForSelector('#value-input', { timeout: 10000 });
            const respon = async () => {
                await p.fill('#value-input', '987654');
                await p.click('#btn-submit-val');
                await p.waitForTimeout(250);
                const diag = await p.evaluate(() => document.getElementById('step-diagnosi').textContent);
                await p.waitForTimeout(1200);
                return diag;
            };
            const primera = await respon();
            let segona = '';
            for (let k = 0; k < 6 && !(await p.$('.franja-final')); k++) segona = await respon();
            await p.waitForSelector('.franja-final', { timeout: 8000 });
            const f = await p.evaluate(() => {
                const fr = document.querySelector('.franja-final');
                return {
                    neutra: fr.classList.contains('franja-neutra'),
                    ko: fr.classList.contains('franja-ko'),
                    titol: fr.querySelector('.franja-titol').textContent,
                };
            });
            await p.close();
            return { primera, segona, ...f };
        };
        const amb = await equivoca('/equacions.html?guia=PROVA005&totaloperations=2&totalsessions=1');
        ok(
            'amb la Maryam, una resposta sense diagnosi rep la pista del pas (js/equacions/pistes.js)',
            /^Encara no\. (Repassa la divisió que has fet, perquè .+ i ha de donar .+|Repassa aquest càlcul: .+)\.$/.test(
                amb.primera
            ),
            amb.primera
        );
        ok("a l'últim intent, cap pista que digui «torna-ho a provar»", amb.segona === '', amb.segona);
        ok(
            'la pregunta no resolta: franja neutra, «Passem a la següent», mai «Intents esgotats»',
            amb.neutra && !amb.ko && /^Passem a la següent/.test(amb.titol) && !/esgotats/.test(amb.titol),
            amb.titol
        );
        const sense = await equivoca('/equacions.html?totaloperations=2&totalsessions=1&maxintents=2');
        ok('sense la Maryam, cap pista genèrica', sense.primera === '', sense.primera);
        ok(
            'sense la Maryam, la franja vermella de sempre',
            sense.ko && /^Intents esgotats/.test(sense.titol),
            sense.titol
        );

        ok('cap error a la consola', !errors.length, errors.slice(0, 3).join('\n      → '));
        await ctx.close();
    } finally {
        await navegador.close();
        servidor.kill();
    }
    finish('MODE GUIA AL NAVEGADOR');
})().catch(e => {
    console.error(e);
    process.exit(1);
});
