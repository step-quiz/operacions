/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/navegador/prova-frases.js
 * ROL: PROVES DE NAVEGADOR — la revisió de les frases (?frases=1, js/frases.js; el David, 25/12/2026):
 *      1. un alumne no en carrega res;
 *      2. tota sola, la pàgina té una casella sota cada frase, ho desa i ho copia amb el botó de dalt a l'esquerra;
 *      3. de les frases que surten per torns (la primera activitat), hi ha totes les altres maneres de dir-ho;
 *      4. dins de la capa de la Maryam, la llista i el botó són els d'ella;
 *      5. a cada activitat que obre la Maryam, l'activitat continua funcionant.
 *      S'omet si no hi ha Playwright.
 * CRIDA: node tests/navegador/prova-frases.js
 * ============================================================================
 */
'use strict';
const path = require('path');
const { spawn } = require('child_process');
const { suite, ok, eq, finish } = require('../harness');

let chromium;
try {
    ({ chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright'));
} catch {
    console.log('Playwright no hi és: la prova al navegador s’omet.');
    process.exit(0);
}
const PORT = 8800 + Math.floor(Math.random() * 90);
const BASE = `http://localhost:${PORT}`;
const PRIMERA = `${BASE}/percentatges.html?primera=1&totalsessions=1&maxintents=2&guia=FRASES01`;

async function engegaServidor() {
    const p = spawn(process.execPath, [path.join(__dirname, '../../tools/servidor.js'), String(PORT)], {
        stdio: 'ignore',
    });
    for (let i = 0; i < 50; i++) {
        try {
            await fetch(BASE + '/');
            return p;
        } catch {
            await new Promise(r => setTimeout(r, 100));
        }
    }
    throw new Error('el servidor no arrenca');
}
/** La Maryam, amb l'activitat a la seva capa: contesta el que ja tenia i apunta el que rep. */
const MARYAM =
    src => `<!doctype html><meta charset="utf-8"><iframe src="${src}" style="width:380px;height:700px"></iframe>
<script>window.rebut=[];onmessage=e=>{if(!e.data||e.data.tipus!=='frases')return;rebut.push(e.data);
if(e.data.nou)e.source.postMessage({tipus:'frases-ok',canvis:{'operacions · Comencem per un de curt.':{web:'operacions',lloc:'',original:'Comencem per un de curt.',nova:'Comencem amb un de curt.'}}},e.origin)}</script>`;

const casella = (pg, frase) => pg.locator(`.frases-casella[data-frases="${frase}"] textarea`).first();
const boto = pg => pg.innerText('.frases-barra button');

(async () => {
    const servidor = await engegaServidor();
    const navegador = await chromium.launch({ args: ['--disable-features=LocalNetworkAccessChecks'] });
    try {
        const ctx = await navegador.newContext({
            viewport: { width: 390, height: 760 },
            hasTouch: true,
            isMobile: true,
            reducedMotion: 'reduce',
        });
        await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
        const errors = [];
        const obre = async url => {
            const pg = await ctx.newPage();
            pg.on('pageerror', e => errors.push(String(e)));
            pg.on('console', m => m.type() === 'error' && errors.push(m.text()));
            await pg.goto(url);
            return pg;
        };

        suite('1. Un alumne');
        const demanats = [];
        ctx.on('request', r => demanats.push(r.url()));
        let pg = await obre(PRIMERA);
        await pg.waitForSelector('#primera-diu', { state: 'attached' });
        await pg.waitForTimeout(400);
        ok(
            'no en carrega res',
            !demanats.some(u => u.includes('frases')) && !(await pg.$('[data-frases]')),
            demanats.filter(u => u.includes('frases')).join()
        );
        await pg.close();

        suite('2. Tota sola');
        pg = await obre(PRIMERA + '&frases=1');
        await pg.waitForSelector('.frases-casella');
        await pg.waitForTimeout(400);
        const totes = await pg.$$eval('.frases-casella', cs => cs.map(c => [c.dataset.frases, c.firstChild.value]));
        ok(
            'cada frase, la seva casella, amb la frase d’ara; el teclat i els comptadors, cap',
            ['Comencem per un de curt.', 'Això em surt fàcilment', 'Això recordo que em costava'].every(f =>
                totes.some(([o]) => o === f)
            ) &&
                totes.every(([o, v]) => o === v) &&
                !totes.some(([o]) => /^(OK|Problema \d+)$/.test(o)),
            JSON.stringify(totes)
        );
        const lloc = await pg.evaluate(() => {
            const r = document.querySelector('.frases-barra button').getBoundingClientRect();
            return [r.left, r.top, document.documentElement.scrollWidth - innerWidth];
        });
        ok('el botó, a dalt a l’esquerra', lloc[0] <= 8 && lloc[1] <= 8 && lloc[2] <= 0, lloc.join());
        await casella(pg, 'Això em surt fàcilment').fill('Això ho sé fer');
        await pg.keyboard.press('Enter');
        eq('la frase no es diu: només s’escriu', await pg.getAttribute('[data-diu="facil"]', 'aria-pressed'), 'false');
        await pg.click('.frases-barra button');
        await pg.waitForTimeout(150);
        eq(
            'el JSON',
            JSON.stringify(JSON.parse(await pg.evaluate(() => navigator.clipboard.readText())).canviades),
            '[{"web":"operacions","lloc":"percentatges.html primera=1 #primera-frases","original":"Això em surt fàcilment","nova":"Això ho sé fer"}]'
        );
        await pg.reload();
        await pg.waitForSelector('.frases-casella');
        await pg.waitForTimeout(400);
        eq(
            'es desa sol',
            `${await casella(pg, 'Això em surt fàcilment').inputValue()} · ${await boto(pg)}`,
            'Això ho sé fer · Copiar les frases (1)'
        );

        suite('3. Les frases que surten per torns');
        await pg.close();
        // qui ja té la confiança de la Maryam: «Això em surt fàcilment», i passa a un de més complex
        pg = await obre(
            `${BASE}/equacions.html?primera=1&totalsessions=1&maxintents=2&guia=FRASES02&frases=1&paraula=6_1_5_5_0`
        );
        await pg.waitForSelector('.frases-casella');
        const { variants } = await pg.evaluate(async () => {
            const P = await import('/js/primera/pantalla.js');
            return { variants: P.variants() };
        });
        ok('de cada llista, totes', variants.length === 2 && variants[0].length === 12 && variants[1].length === 9);
        await pg.evaluate(async frase => {
            document.getElementById('primera-diu').textContent = frase;
        }, variants[0][3]);
        await pg.waitForSelector('.frases-altres');
        eq('la que es veu, i les altres onze a sota', await pg.$$eval('.frases-altres p', ps => ps.length), 11);
        await pg.close();

        suite('4. A la capa de la Maryam');
        await ctx.route('https://guia.step-quiz.net/**', r =>
            r.fulfill({ contentType: 'text/html', body: MARYAM(PRIMERA + '&frases=1') })
        );
        pg = await obre('https://guia.step-quiz.net/?frases=1');
        await pg.waitForTimeout(1500);
        const f = pg.frames()[1];
        await f.waitForSelector('.frases-casella');
        await pg.waitForTimeout(400);
        ok('el botó és el d’ella', !(await f.isVisible('.frases-barra')));
        eq(
            'i el que ella ja tenia hi surt',
            await casella(f, 'Comencem per un de curt.').inputValue(),
            'Comencem amb un de curt.'
        );
        await casella(f, 'Això recordo que em costava').fill('Això em costava');
        await pg.waitForTimeout(150);
        const darrer = await pg.evaluate(() => window.rebut.at(-1));
        eq(
            'cada canvi li arriba, amb tota la llista',
            Object.values(darrer.canvis)
                .map(x => x.nova)
                .join(' · '),
            'Comencem amb un de curt. · Això em costava'
        );
        await pg.close();

        suite('5. A cada activitat que obre la Maryam');
        for (const adreca of [
            'equacions.html?nivell=2&totaloperations=5',
            'equacions.html?prova=nivell&totaloperations=16',
            'percentatges.html?tipus=variacio&signe=1&nivell=2&totaloperations=5',
            'enters.html?nivell=1&totaloperations=5',
            'fraccions.html?tipus=suma&nivell=1&totaloperations=5',
            'potencies.html?repte=1&totaloperations=5',
            'recta.html?nivell=1&totaloperations=5',
            'equacions-segon-grau.html?nivell=1&totaloperations=5',
            'triangle-rectangle.html?nivell=1&totaloperations=5',
            'sistemes-equacions.html?metode=substitucio&totaloperations=3',
            'llenguatge-algebraic.html?totaloperations=5',
            'mcd-mcm.html?totaloperations=5',
            'expressions-algebraiques.html?nivell=1&totaloperations=5',
            'resolucio.html?activitat=percentatges&nivell=1&maryam=1',
        ]) {
            pg = await obre(`${BASE}/${adreca}&totalsessions=1&maxintents=2&guia=FRASES03&frases=1`);
            await pg.waitForSelector('.frases-casella', { timeout: 15000 }).catch(() => {});
            await pg.waitForTimeout(500);
            const r = await pg.evaluate(() => {
                const cs = [...document.querySelectorAll('.frases-casella')];
                const b = cs.map(c => c.getBoundingClientRect()).filter(x => x.height);
                return {
                    n: b.length,
                    prims: b.filter(x => x.width < 120).length,
                    fora: document.documentElement.scrollWidth - innerWidth,
                };
            });
            ok(
                `${adreca.split('&')[0]}: té caselles, i hi caben`,
                r.n > 0 && !r.prims && r.fora <= 1,
                JSON.stringify(r)
            );
            await pg.close();
        }
        ok('cap error a la consola', !errors.length, errors.slice(0, 3).join('\n      → '));
    } finally {
        await navegador.close();
        servidor.kill();
    }
    finish('LA REVISIÓ DE LES FRASES AL NAVEGADOR');
})().catch(e => {
    console.error(e);
    process.exit(1);
});
