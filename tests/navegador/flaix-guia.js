/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/navegador/flaix-guia.js
 * ROL: el parpelleig en obrir una activitat des de la Maryam, en un navegador de debò (Chromium amb Playwright), amb la
 *      CPU 4 vegades més lenta i 40 ms de latència, dins d'un iframe com el de la capa de la guia. A cada fotograma
 *      pintat (requestAnimationFrame) anota quina pantalla es veu i si el cos de la pàgina és visible.
 *   1. Cada activitat que la Maryam obre (guia=, repte= o prova=): des que la pàgina es veu fins al final, només
 *      una pantalla, la definitiva: ni el menú de reptes ni una carcassa buida abans (acceptació de S5).
 *   2. Sense aquests paràmetres, la pàgina es pinta com sempre: ni classe `arrenca-guia` ni cos amagat.
 *   3. Si el mòdul de la pàgina no arriba a carregar-se, als 4 s la pàgina es mostra igualment.
 * - Si Playwright no hi és (p. ex. a GitHub), la prova s'omet i no falla.
 * ÚS: node tests/navegador/flaix-guia.js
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
const BASE = `http://localhost:${PORT}/`;
// Una adreça de cada activitat que la Maryam obre (resources.json de la guia); potències, també la prova de nivell
const ACTIVITATS = [
    ['potencies', 'potencies.html?repte=3&totaloperations=5&maxintents=2&totalsessions=1'],
    [
        'potencies (prova de nivell)',
        'potencies.html?prova=nivell&escala=1,2,4,3,5&per=2&totaloperations=11&maxintents=2&totalsessions=1',
    ],
    ['percentatges', 'percentatges.html?tipus=calcul&nivell=2&totaloperations=5&maxintents=2&totalsessions=1'],
    ['equacions', 'equacions.html?nivell=2&totaloperations=5&maxintents=2&totalsessions=1'],
    ['fraccions', 'fraccions.html?tipus=suma&nivell=1&totaloperations=5&maxintents=2&totalsessions=1'],
    ['triangle-rectangle', 'triangle-rectangle.html?nivell=1&totaloperations=5&maxintents=1&totalsessions=1'],
    ['sistemes-equacions', 'sistemes-equacions.html?metode=substitucio&totaloperations=3&maxintents=2&totalsessions=1'],
    ['llenguatge-algebraic', 'llenguatge-algebraic.html?totaloperations=5&totalsessions=1&maxintents=2'],
    ['enters', 'enters.html?totaloperations=5&totalsessions=1&maxintents=2'],
    [
        'expressions-algebraiques',
        'expressions-algebraiques.html?tipus=distributiva&nivell=2&totaloperations=5&totalsessions=1&maxintents=2',
    ],
    ['mcd-mcm', 'mcd-mcm.html?totaloperations=3&maxintents=2&totalsessions=1'],
];

/** S'executa dins de l'iframe, abans que res més: a cada fotograma, el que es veu. */
const MOSTREJADOR = `(() => {
    if (window.top === window) return;
    const F = (window.__fr = []);
    const t0 = performance.now();
    const visible = el => !!el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 0;
    const PANTALLES = ['selection-screen', 'game-screen', 'session-end-screen', 'final-screen'];
    const fotograma = () => {
        const b = document.body;
        const cos = !!b && getComputedStyle(b).visibility !== 'hidden';
        const pantalles = b ? PANTALLES.filter(i => visible(document.getElementById(i))).join('+') || 'cap' : 'sense-cos';
        F.push({ t: Math.round(performance.now() - t0), cos, pantalles, classe: document.documentElement.classList.contains('arrenca-guia') });
        requestAnimationFrame(fotograma);
    };
    requestAnimationFrame(fotograma);
})();`;

function engegaServidor() {
    const p = spawn(process.execPath, [path.join(ROOT, 'tools/servidor.js'), String(PORT)], { stdio: 'ignore' });
    return new Promise((resol, rebutja) => {
        const t0 = Date.now();
        const prova = () =>
            fetch(BASE + 'index.html')
                .then(() => resol(p))
                .catch(() =>
                    Date.now() - t0 > 8000 ? rebutja(new Error('el servidor no respon')) : setTimeout(prova, 150)
                );
        prova();
    });
}

/** Obre l'activitat dins d'un iframe, amb la CPU ×4 i 40 ms de latència; torna els fotogrames i els errors. */
async function mostra(navegador, adreca, { espera = 5000, bloqueja = null } = {}) {
    const ctx = await navegador.newContext({ viewport: { width: 1000, height: 700 } });
    await ctx.addInitScript(MOSTREJADOR);
    if (bloqueja) await ctx.route(bloqueja, r => r.abort());
    const pg = await ctx.newPage();
    const errors = [];
    pg.on('pageerror', e => errors.push(String(e)));
    const cdp = await ctx.newCDPSession(pg);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await cdp.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 40,
        downloadThroughput: -1,
        uploadThroughput: -1,
    });
    await pg.setContent(
        '<body style="margin:0;background:#888"><iframe id="f" style="border:0;width:100%;height:700px"></iframe></body>'
    );
    await pg.evaluate(u => (document.getElementById('f').src = u), BASE + adreca);
    await pg.waitForTimeout(espera);
    const marc = pg.frames().find(f => f !== pg.mainFrame());
    const fotogrames = marc ? await marc.evaluate(() => window.__fr || []) : [];
    await ctx.close();
    return { fotogrames, errors };
}

const resum = f => [...new Set(f.map(x => x.pantalles))].join(' > ');

(async () => {
    const servidor = await engegaServidor();
    const navegador = await chromium.launch();
    try {
        suite('Cap pantalla intermèdia en obrir una activitat (CPU ×4, 40 ms de latència)');
        for (const [nom, adreca] of ACTIVITATS) {
            const { fotogrames, errors } = await mostra(navegador, adreca + '&guia=ABCD2345');
            const vists = fotogrames.filter(x => x.cos);
            const estats = [...new Set(vists.map(x => x.pantalles))];
            ok(`${nom}: es veu la pàgina`, vists.length > 5, `${fotogrames.length} fotogrames`);
            ok(
                `${nom}: una sola pantalla visible des del primer fotograma, la definitiva`,
                estats.length === 1 && estats[0] === 'game-screen',
                'es veu: ' + (resum(vists) || 'res')
            );
            ok(`${nom}: cap error de pàgina`, !errors.length, errors.join(' | '));
        }

        suite('Sense guia=, repte= ni prova=: la pàgina es pinta com sempre');
        {
            const { fotogrames } = await mostra(
                navegador,
                'potencies.html?totaloperations=5&maxintents=2&totalsessions=1',
                { espera: 3500 }
            );
            ok(
                'potencies sense paràmetres: mai amb la classe arrenca-guia',
                fotogrames.length > 5 && !fotogrames.some(x => x.classe)
            );
            ok('potencies sense paràmetres: el cos sempre visible', !fotogrames.some(x => !x.cos));
            ok(
                'potencies sense paràmetres: acaba al menú de reptes',
                fotogrames[fotogrames.length - 1].pantalles === 'selection-screen'
            );
        }

        suite('Si el mòdul no es carrega, la pàgina es mostra als 4 s');
        {
            const { fotogrames } = await mostra(navegador, 'potencies.html?repte=3&totaloperations=5&guia=ABCD2345', {
                espera: 7500,
                bloqueja: '**/js/arrencada.js*',
            });
            const amagat = fotogrames.filter(x => !x.cos);
            const primerVisible = fotogrames.find(x => x.t > 500 && x.cos);
            ok(
                'amagada fins al temporitzador de seguretat',
                amagat.length > 10 && primerVisible && primerVisible.t >= 3800 && primerVisible.t <= 6500,
                primerVisible ? 'es veu als ' + primerVisible.t + ' ms' : 'no es veu mai'
            );
            ok('al final, sense la classe', !fotogrames[fotogrames.length - 1].classe);
        }
    } finally {
        await navegador.close();
        servidor.kill();
    }
    finish('FLAIX EN OBRIR UNA ACTIVITAT DE LA MARYAM');
})().catch(e => {
    console.error(e);
    process.exit(1);
});
