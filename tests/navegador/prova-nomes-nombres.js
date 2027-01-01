/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/navegador/prova-nomes-nombres.js
 * ROL: A cap casella no s'hi pot escriure una frase (js/teclat.js, decisió del David, 1/1/2027): a cada pàgina, una
 *      adreça teclejada, enganxada o amb un accent hi deixa, com a molt, les xifres; i un nombre hi entra sencer.
 * ÚS: node tests/navegador/prova-nomes-nombres.js (necessita Playwright; sense, s'omet)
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
const ADRECA = 'Carrer Major, 3';

// La pàgina, què s'ha de prémer perquè surti una casella (si cal) i un nombre que hi ha d'entrar sencer
const PAGINES = [
    ['equacions.html?nivell=3&guia=ABCD2345', null, '-12'],
    ['enters.html?guia=ABCD2345&nivell=1', 'button:has-text("Positiu")', '-12'],
    ['percentatges.html?guia=ABCD2345', null, '12'],
    ['fraccions.html?guia=ABCD2345&tipus=suma&nivell=2', null, '12'],
    ['potencies.html?guia=ABCD2345&repte=3', null, '6,7'],
    ['sistemes-equacions.html?guia=ABCD2345&metode=reduccio&tipus=multiplica', null, '-3'],
    ['mcd-mcm.html', null, '12'],
    ['recta.html', null, '-2'],
    ['expressions-algebraiques.html', null, '-2'],
    ['factoritzar.html', null, '12'],
    ['decimals.html', null, '4,40'],
    ['mitjana.html', null, '6,5'],
    ['estadistica-inversa.html', null, '12'],
    ['proporciodirecta.html', null, '12'],
    ['gots-fitxes.html', null, '12'],
    ['area-perimetre.html', null, '12'],
    ['grafics-estadistics.html', null, '12'],
    ['grafiques-context.html', null, '12'],
    ['binomial.html', null, '12'],
    ['inequacions.html', null, '-3'],
    ['logaritmes.html', null, '-3'],
    ['complexos.html', null, '-3'],
    ['inversa-matriu.html', null, '-3/4'],
    ['esglaonar-matriu.html', null, '-3/4'],
    ['arbre.html', null, '360'],
];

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
        const ctx = await navegador.newContext({
            viewport: { width: 1366, height: 768 },
            permissions: ['clipboard-read', 'clipboard-write'],
        });
        const errors = [];
        for (const [adreca, prem, nombre] of PAGINES) {
            suite(adreca.split('?')[0]);
            const pg = await ctx.newPage();
            pg.on('pageerror', e => errors.push(`${adreca}: ${e}`));
            await pg.goto(`${BASE}/${adreca}`);
            if (prem) await pg.click(prem, { timeout: 8000 }).catch(() => {});
            const casella = pg.locator('input[type=text]:visible:enabled, input:not([type]):visible:enabled').first();
            const hiEs = await casella.waitFor({ timeout: 8000 }).then(
                () => true,
                () => false
            );
            ok('hi ha una casella', hiEs);
            if (hiEs) {
                const buida = () => casella.evaluate(i => (i.value = ''));
                const valor = () => casella.evaluate(i => i.value);
                await casella.focus();
                await buida();
                await pg.keyboard.type(ADRECA);
                const teclejat = await valor();
                ok('teclejada, no hi queda cap lletra', /^[\d,]*$/.test(teclejat), teclejat);
                await buida();
                await pg.evaluate(t => navigator.clipboard.writeText(t), ADRECA);
                await casella.press('Control+V');
                const enganxat = await valor();
                ok('enganxada, tampoc', /^[\d,]*$/.test(enganxat), enganxat);
                await buida();
                await pg.keyboard.type(nombre);
                ok(`«${nombre}» hi entra`, (await valor()) === nombre, await valor());
            }
            await pg.close();
        }

        suite('El cursor no es mou de lloc');
        const pg = await ctx.newPage();
        await pg.goto(`${BASE}/equacions.html?nivell=3`);
        const casella = pg.locator('#value-input');
        await casella.waitFor();
        await casella.focus();
        await pg.keyboard.type('14');
        await pg.keyboard.press('ArrowLeft');
        await pg.keyboard.type('a2');
        ok(
            'una lletra al mig no el porta al final',
            (await casella.inputValue()) === '124',
            await casella.inputValue()
        );
        // Una tecla morta (l'accent): el navegador compon el caràcter abans d'escriure'l
        const cdp = await ctx.newCDPSession(pg);
        await casella.fill('');
        await cdp.send('Input.imeSetComposition', { text: '´', selectionStart: 1, selectionEnd: 1 });
        await cdp.send('Input.insertText', { text: 'á' });
        ok('ni un accent', !/[´á]/.test(await casella.inputValue()), await casella.inputValue());
        await pg.keyboard.type('7');
        ok('i després hi entra un nombre', (await casella.inputValue()).endsWith('7'), await casella.inputValue());
        await pg.close();

        ok('cap error a la consola', !errors.length, errors.slice(0, 3).join('\n      → '));
        await ctx.close();
    } finally {
        await navegador.close();
        servidor.kill();
    }
    finish('NOMÉS NOMBRES, AL NAVEGADOR');
})().catch(e => {
    console.error(e);
    process.exit(1);
});
