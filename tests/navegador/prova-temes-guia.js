/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/navegador/prova-temes-guia.js
 * ROL: La recta, Equacions de 2n grau i Nombres enters tal com les obre la Maryam, en un navegador de debò (Chromium
 *      amb Playwright):
 *   1. La prova de nivell (js/passos/prova-passos.js i, als enters, js/prova-nivell.js): tot bé, puja fins a l'últim
 *      graó i s'acaba; tot malament, s'atura a la segona; cada pregunta porta el seu graó; i «No recordo res».
 *   2. Joc de passos: en una pregunta de 4 passos o més, dos intents a cada pas; sense ?guia=, a tota la pregunta.
 *   3. Les pistes: mentre queda un intent no diuen el resultat ni «membre»; amb els intents esgotats, la resolució. I les
 *      frases del David a La recta: la del pendent, només el primer cop de cada tanda.
 *   4. ?tipus=sense-b|sense-c, el pendent fraccionari i el ?nivell= dels enters només compten amb ?guia=. Als enters,
 *      dos intents a cada operació d'una expressió llarga.
 *   5. Les pissarres amb ?guia=: Δ en una línia pròpia, les incompletes sense la fórmula, el primer exemple de Potències.
 *   i cap error a la consola. Si Playwright no hi és, la prova s'omet.
 * ARQUITECTURA: el pas que toca es llegeix del joc mateix: la pàgina rep joc-passos.js amb una línia més, que
 *      l'exposa a window.__pas (només aquí). Als enters, l'expressió es llegeix de la pantalla.
 * ÚS: node tests/navegador/prova-temes-guia.js
 * ============================================================================
 */
'use strict';
const fs = require('fs');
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

const JOC = fs.readFileSync(path.join(ROOT, 'js/passos/joc-passos.js'), 'utf8');
const GANXO = '    function mostraPas() {\n';
const ambGanxo = JOC.replace(
    GANXO,
    GANXO + '        window.__pas = { ...passos[index], index, total: passos.length };\n'
);

const FI = '.btn-next, #btn-maryam';
const acabada = pg => pg.evaluate(s => [...document.querySelectorAll(s)].some(b => b.offsetParent), FI);
const retorn = pg => pg.evaluate(() => import('./js/guia.js').then(m => m.dadesRetorn().preguntes));
const text = (pg, s) => pg.evaluate(q => (document.querySelector(q) || {}).textContent || '', s);
const intents = async pg => Number((await text(pg, '#attempts-display')).replace(/\D/g, ''));

// ── Joc de passos ────────────────────────────────────────────────────────────
const pas = pg => pg.evaluate(() => window.__pas);

/** Respon el pas: bé o, amb `error`, amb un valor que no val. Espera que la pàgina ho hagi pres. */
async function respon(pg, error = 0) {
    const p = await pas(pg);
    const abans = await intents(pg);
    if (p.camps.tria) {
        const i = p.opcions.findIndex(([v]) => (v === p.solucio.tria) === !error);
        await pg.locator('.jp-opcio').nth(i).click();
    } else if (p.camps.p === 'punts') {
        const { m, n } = p.dades;
        const [num, den] = Array.isArray(m) ? m : [m, 1];
        const recta = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map(x => [x, (num * x) / den + n]);
        const bons = recta.filter(([, y]) => Number.isInteger(y) && Math.abs(y) <= 5).slice(0, 2);
        const punts = error ? bons.map(([x, y]) => [x, y === 5 ? 4 : y + 1]) : bons;
        await pg.evaluate(q => (document.querySelector('.jp-quadricula').dataset.punts = JSON.stringify(q)), punts);
        await pg.click('#jp-ok');
    } else {
        for (const [nom, tipus] of Object.entries(p.camps)) {
            const s = p.solucio[nom];
            const [a, b] = tipus === 'racional' ? (Array.isArray(s) ? s : [s, 1]) : [s, 1];
            const c = `#jp-plantilla input[data-nom="${nom}"]`;
            const sencer = String(error ? a * 100 + 7 * b * error : a);
            if (tipus === 'racional') {
                await pg.fill(`${c}[data-part="n"]`, sencer);
                await pg.fill(`${c}[data-part="d"]`, b === 1 ? '' : String(b));
            } else await pg.fill(c, sencer);
        }
        await pg.click('#jp-ok');
    }
    if (error)
        await pg.waitForFunction(
            n => document.querySelector('#attempts-display').textContent !== `Intents: ${n}`,
            abans
        );
    await pg.waitForTimeout(60);
}
async function resol(pg) {
    while (!(await acabada(pg))) await respon(pg);
}
async function falla(pg) {
    await respon(pg, 1);
    if (!(await acabada(pg))) await respon(pg, 2);
}

// ── Nombres enters ───────────────────────────────────────────────────────────
const tokens = pg =>
    pg.$$eval('#expression-box > *', xs =>
        xs.map(x => (x.className.includes('token-op') ? x.textContent : Number(x.textContent.replace(/[()]/g, ''))))
    );
const calcula = (a, o, b) => (o === '+' ? a + b : o === '-' ? a - b : o === '·' ? a * b : a / b);
function valor(ts) {
    ts = ts.slice();
    for (const ops of ['·:', '+-'])
        for (let i = 1; i < ts.length;)
            if (ops.includes(ts[i])) ts.splice(i - 1, 3, calcula(ts[i - 1], ts[i], ts[i + 1]));
            else i += 2;
    return ts[0];
}
const operacio = async pg => {
    const [a, o, b] = (await text(pg, '#sub-problem-display')).split(' ');
    return [Number(a.replace(/[()]/g, '')), o, Number(b.replace(/[()]/g, ''))];
};
/** Obre l'operació que toca (la primera · o :, o la primera + o −), si la pàgina no l'ha oberta sola. */
async function tria(pg) {
    await pg.waitForTimeout(120);
    if ((await pg.isVisible('#step-sign')) || (await pg.isVisible('#step-value'))) return;
    const ts = await tokens(pg);
    const i = ts.findIndex(t => t === '·' || t === ':');
    await pg.click(`#op-${i < 0 ? 1 : i}`);
}
const boto = s => `.btn-sign[aria-label="${s}"]`;
const signe = n => (n === 0 ? 'Zero' : n > 0 ? 'Positiu' : 'Negatiu');
async function resolEnters(pg) {
    while (!(await acabada(pg))) await encertaOperacio(pg);
}
const dolent = async pg => boto(calcula(...(await operacio(pg))) === 0 ? 'Positiu' : 'Zero');
/** Falla l'operació oberta: el valor, que té dos intents (si és 0, no es demana: amb la Maryam, abans, el signe). */
async function fallaEnters(pg, vegades = 2) {
    await tria(pg);
    const v = calcula(...(await operacio(pg)));
    const maryam = pg.url().includes('guia=');
    if (v !== 0 || maryam) await pg.click(v === 0 ? await dolent(pg) : boto(signe(v)));
    for (let k = 0; k < vegades; k++) {
        if (v === 0 && !maryam) await pg.click(await dolent(pg));
        else {
            await pg.fill('#value-input', String(v + 1));
            await pg.click('#btn-submit-val');
        }
        await pg.waitForTimeout(1100);
    }
}
/** Fa bé l'operació oberta. */
async function encertaOperacio(pg) {
    await tria(pg);
    const v = calcula(...(await operacio(pg)));
    const falta = await pg.isVisible('#step-sign'); // (després d'un error de càlcul, el signe ja hi és)
    if (falta) await pg.click(boto(signe(v)));
    if (v !== 0 || !falta) {
        await pg.fill('#value-input', String(v));
        await pg.click('#btn-submit-val');
    }
    await pg.waitForTimeout(60);
}

(async () => {
    const servidor = await engegaServidor();
    const navegador = await chromium.launch();
    try {
        const ctx = await navegador.newContext({ viewport: { width: 1200, height: 900 } });
        await ctx.route('**/js/passos/joc-passos.js', r =>
            r.fulfill({ contentType: 'text/javascript', body: ambGanxo })
        );
        const errors = [];
        let n = 0;
        const obre = async (adreca, llavor = null) => {
            const pg = await ctx.newPage();
            // (una llavor fixa, on cal que cap resultat no sigui 0)
            if (llavor)
                await pg.addInitScript(a => {
                    Math.random = () => (a = (a * 16807) % 2147483647) / 2147483647;
                }, llavor);
            pg.on('pageerror', e => errors.push(`${adreca}: ${e}`));
            pg.on('console', m => m.type() === 'error' && !/net::|status of 4/.test(m.text()) && errors.push(m.text()));
            await pg.goto(BASE + adreca.replace('guia=T', `guia=TEMES${String(100 + n++)}`));
            await pg.waitForSelector('#game-screen', { state: 'visible', timeout: 10000 });
            await pg.waitForTimeout(150);
            return pg;
        };
        const seguent = async pg => {
            if (!(await pg.isVisible('.btn-next'))) return false;
            await pg.click('.btn-next');
            await pg.waitForTimeout(150);
            return true;
        };
        ok('el ganxo de la prova encara troba mostraPas()', ambGanxo !== JOC);

        const COMU = '&maxintents=2&totalsessions=1&guia=T';
        suite('1. La prova de nivell: amunt, fins al final, i s’atura a la segona que no surt bé');
        for (const [pagina, escala, per, fes, desfes] of [
            ['recta', '1,2,3,4', 2, resol, falla],
            ['equacions-segon-grau', '1,2,3', 2, resol, falla],
            ['enters', '1,2,3,4,5', 2, resolEnters, fallaEnters],
        ]) {
            const total = escala.split(',').length * per;
            const adreca = `/${pagina}.html?prova=nivell&escala=${escala}&per=${per}&totaloperations=${total + 1}${COMU}`;
            let pg = await obre(adreca);
            const amagats = [];
            for (const s of [
                '#mira-com',
                '.jp-enllac',
                '#score-display',
                '#session-display',
                '#codi-icona',
                '.subtitle',
            ])
                if (await pg.isVisible(s)) amagats.push(s);
            eq(`${pagina}: ni «Mira com es resol», ni punts, ni sessió, ni «Codi», ni subtítol`, amagats.join(), '');
            ok(`${pagina}: hi ha «No recordo res»`, await pg.isVisible('#no-recordo'));
            eq(
                `${pagina}: la capçalera diu quina pregunta és i quantes n’hi haurà, com a màxim (el David, 25/12/2026)`,
                (await text(pg, '#lvl-display')).replace(/^\D+/, ''),
                `1 de ${total + 1}`
            );
            do await fes(pg);
            while (await seguent(pg));
            let ps = await retorn(pg);
            const graons = escala.split(',').flatMap((_, k) => Array(per).fill(k + 1));
            eq(`${pagina}: tot bé, cada pregunta amb el seu graó`, ps.map(p => p.nivell).join(), graons.join());
            ok(
                `${pagina}: totes ben fetes`,
                ps.every(p => p.encert && p.intents === 1 && !p.ajuda)
            );
            ok(`${pagina}: i s'acaba, amb «Torna a la Maryam»`, await pg.isVisible('#btn-maryam'));
            await pg.close();

            pg = await obre(adreca);
            await fes(pg);
            const boto = () => pg.isVisible('#no-recordo');
            const acabada1 = (await pg.isVisible('.btn-next')) && !(await boto());
            await seguent(pg);
            const nova = await boto();
            await desfes(pg);
            const acabada2 = (await pg.isVisible('.btn-next')) && !(await boto());
            ok(`${pagina}: una de malament, encara continua`, await seguent(pg));
            ok(
                `${pagina}: «No recordo res», només mentre es pot respondre`,
                acabada1 && nova && acabada2 && (await boto())
            );
            await desfes(pg);
            await pg.waitForTimeout(200);
            ps = await retorn(pg);
            eq(
                `${pagina}: la segona malament l'acaba; la de reserva és del mateix graó`,
                ps.map(p => `${p.nivell}${p.encert ? 'b' : 'm'}`).join(),
                '1b,1m,1m'
            );
            ok(`${pagina}: i surt «Torna a la Maryam»`, await pg.isVisible('#btn-maryam'));
            await pg.close();

            // «No recordo res»: una altra del mateix graó, amb els intents sencers, també just després d'un error; dues
            // al mateix graó, i s'acaba
            pg = await obre(adreca);
            await fes(pg);
            await seguent(pg);
            if (pagina === 'enters') {
                await tria(pg);
                await pg.click(await dolent(pg));
            } else {
                const p = await pas(pg);
                if (p.camps.tria)
                    await pg
                        .locator('.jp-opcio')
                        .nth(p.opcions.findIndex(([v]) => v !== p.solucio.tria))
                        .click();
                else {
                    for (const inp of await pg.$$('#jp-plantilla input')) await inp.fill('977');
                    await pg.click('#jp-ok');
                }
            }
            await pg.click('#no-recordo');
            await pg.waitForTimeout(1900);
            eq(`${pagina}: saltada, la nova té els dos intents`, await intents(pg), 2);
            await pg.click('#no-recordo');
            await pg.waitForTimeout(400);
            ps = await retorn(pg);
            eq(
                `${pagina}: dues de saltades al mateix graó acaben la prova`,
                ps.map(p => `${p.nivell}${p.norecorda ? 's' : p.encert ? 'b' : 'm'}`).join(),
                '1b,1s,1s'
            );
            ok(
                `${pagina}: amb «Torna a la Maryam», i sense el botó`,
                (await pg.isVisible('#btn-maryam')) && !(await pg.isVisible('#no-recordo'))
            );
            await pg.close();
        }
        {
            const pg = await obre('/enters.html?nivell=3&totaloperations=1' + COMU);
            ok('en una tanda, cap «No recordo res»', !(await pg.$('#no-recordo')));
            await pg.close();
        }

        suite('2. Dos intents a cada pas, només amb la Maryam i des de 4 passos');
        {
            let pg = await obre('/equacions-segon-grau.html?tipus=completes&nivell=1&totaloperations=2' + COMU);
            const { total } = await pas(pg);
            ok('una completa té 4 passos o més', total >= 4, total);
            for (let k = 0; k < 2; k++) {
                await respon(pg, 1);
                eq(`pas ${k + 1}, un error: queda un intent`, await intents(pg), 1);
                await respon(pg);
                eq(`pas ${k + 1}, bé: al següent, dos altra vegada`, await intents(pg), 2);
            }
            await resol(pg);
            ok(
                'acabada amb un error en dos passos: resolta',
                /Molt bé/.test(await text(pg, '.franja-final')),
                await text(pg, '.franja-final')
            );
            await seguent(pg);
            await falla(pg);
            ok('dos errors al mateix pas: s’acaba, amb la resolució escrita', (await pg.$$('.jp-donada')).length >= 4);
            const ps = await retorn(pg);
            eq(
                'la Maryam en rep 3 intents (no és ben feta) i una de fallada',
                ps.map(p => `${p.encert}${p.intents}`).join(),
                'true3,false2'
            );
            await pg.close();

            pg = await obre(
                '/equacions-segon-grau.html?tipus=completes&nivell=1&totaloperations=1&maxintents=2&totalsessions=1'
            );
            await respon(pg, 1);
            await respon(pg);
            eq('sense ?guia=, els intents són de tota la pregunta', await intents(pg), 1);
            await respon(pg, 1);
            ok('i al segon error, encara que sigui en un altre pas, s’acaba', await acabada(pg));
            await pg.close();

            pg = await obre('/equacions-segon-grau.html?tipus=sense-b&nivell=1&totaloperations=1' + COMU);
            await respon(pg, 1);
            await respon(pg);
            eq('una de sense b, encara que tingui 3 passos: dos intents a cada pas', await intents(pg), 2);
            await pg.close();
            pg = await obre('/recta.html?tipus=dos-punts&nivell=1&totaloperations=1' + COMU);
            await respon(pg, 1);
            await respon(pg);
            eq('una pregunta de 2 passos: dos intents en total, com sempre', await intents(pg), 1);
            await pg.close();
        }

        suite('2b. Els intents, mai en vermell amb la Maryam');
        {
            const vermells = async (pagina, extra) => {
                const pg = await ctx.newPage();
                await pg.goto(`${BASE}/${pagina}&totaloperations=2&maxintents=2&totalsessions=1${extra}`);
                await pg.waitForSelector(extra ? '.amb-maryam #attempts-display' : '#attempts-display', {
                    state: 'attached',
                });
                const color = await pg.$eval('#attempts-display', e => {
                    e.classList.add('danger'); // com amb el darrer intent
                    e.style.transition = 'none';
                    const v = document.createElement('i');
                    v.style.color = 'var(--danger)';
                    document.body.append(v);
                    const [c, d] = [getComputedStyle(e), getComputedStyle(v).color];
                    return c.color === d || c.borderTopColor === d;
                });
                await pg.close();
                return color;
            };
            const dolentes = [];
            for (const p of [
                'enters.html?nivell=2',
                'equacions.html?tipus=1',
                'equacions-segon-grau.html?tipus=sense-c',
                'expressions-algebraiques.html?nivell=1',
                'fraccions.html?mode=suma',
                'llenguatge-algebraic.html?nivell=1',
                'mcd-mcm.html?nivell=1',
                'percentatges.html?nivell=1',
                'potencies.html?repte=1',
                'recta.html?tipus=llegir',
                'triangle-rectangle.html?nivell=1',
            ])
                if (await vermells(p, '&guia=INTENTS1')) dolentes.push(p);
            eq('cap de les activitats que obre', dolentes.join(' '), '');
            ok('sense la Maryam, com sempre', await vermells('enters.html?', ''));
        }

        suite('3. «Costat», i els graons de 2n grau i de la recta');
        {
            let pg = await obre('/equacions-segon-grau.html?tipus=sense-b&nivell=1&totaloperations=2' + COMU);
            eq(
                'sense-b: l’enunciat diu «costat esquerre»',
                await text(pg, '#jp-enunciat'),
                'Aïlla el terme en x² al costat esquerre.'
            );
            const p = await pas(pg);
            await pg.fill('#jp-plantilla input', String(-p.solucio.k));
            await pg.click('#jp-ok');
            const pista = await text(pg, '#jp-diag');
            ok('i la pista també: «a l’altre costat»', /altre costat/.test(pista) && !/membre/.test(pista), pista);
            await pg.close();
            pg = await obre('/equacions-segon-grau.html?tipus=sense-c&nivell=1&totaloperations=1' + COMU);
            eq('sense-c: comença pel factor comú', (await pas(pg)).id, 'factor');
            await pg.close();
            pg = await obre(
                '/equacions-segon-grau.html?tipus=sense-b&nivell=1&totaloperations=1&maxintents=2&totalsessions=1'
            );
            ok(
                'sense ?guia=, sense-b no existeix: totes barrejades, com sempre',
                /^(classifica|ordena)$/.test((await pas(pg)).id)
            );
            await pg.close();
            const den = [];
            for (let k = 0; k < 6; k++) {
                pg = await obre('/recta.html?tipus=dos-punts&nivell=2&totaloperations=1' + COMU);
                den.push((await pas(pg)).solucio.m[1]);
                await pg.close();
            }
            ok(
                'dos punts de nivell 2: el pendent sempre és una fracció',
                den.every(d => d > 1),
                den.join()
            );

            // Llegir una recta: les frases del David (js/recta/maryam.js)
            const DUES = "Si avances més d'una unitat, divideix l'increment de y entre l'increment de x.";
            const nota = p =>
                p.evaluate(() => {
                    const n = document.querySelector('#jp-nota');
                    return n.hidden ? '' : n.textContent;
                });
            const vista = async adreca => {
                pg = await obre(adreca);
                const surt = [await text(pg, '#jp-enunciat')];
                await respon(pg);
                surt.push(await nota(pg));
                await respon(pg);
                await seguent(pg);
                await respon(pg);
                surt.push(await nota(pg));
                await pg.close();
                return surt;
            };
            const [n, primera, segona] = await vista('/recta.html?tipus=llegir&nivell=1&totaloperations=2' + COMU);
            ok('llegir: la consigna de n, amb el punt (0,n)', /eix d'ordenades\? Talla al punt \(0,n\)/.test(n), n);
            eq('la frase del pendent, sota la primera pregunta', primera, DUES);
            eq('… i només a la primera de la tanda', segona, '');
            const mitjos = await vista('/recta.html?tipus=llegir&nivell=2&totaloperations=2' + COMU);
            ok(
                'amb caselles de fracció, al davant de la nota de sempre',
                mitjos[1].startsWith(DUES + ' Si el resultat') && mitjos[2].startsWith('Si el resultat'),
                mitjos.slice(1).join(' | ')
            );
            const sense = await vista(
                '/recta.html?tipus=llegir&nivell=1&totaloperations=2&maxintents=2&totalsessions=1'
            );
            ok('sense ?guia=, res no canvia', /eix Y\? És/.test(sense[0]) && !sense[1] && !sense[2], sense.join(' | '));
        }

        suite('4. Nombres enters: el nivell, les pistes i la resolució');
        {
            for (const [nivell, forma] of [
                [1, /^[+-]$/],
                [2, /^[·:]$/],
                [3, /^([·:][+-]|[+-][·:])$/],
                [4, /^[·:][+-][·:]$/],
                [5, /^(?=(.*[·:]){2})(?=(.*[+-]){2}).{4}$/],
            ]) {
                const pg = await obre(`/enters.html?nivell=${nivell}&totaloperations=3` + COMU);
                const formes = [];
                do {
                    formes.push((await tokens(pg)).filter(t => typeof t === 'string').join(''));
                    await resolEnters(pg);
                } while (await seguent(pg));
                ok(
                    `nivell ${nivell}: les tres expressions són d'aquest tipus`,
                    formes.length === 3 && formes.every(f => forma.test(f)),
                    formes.join(' ')
                );
                await pg.close();
            }
            let pg = await obre('/enters.html?nivell=5&totaloperations=1&maxintents=2&totalsessions=1');
            eq('sense ?guia=, ?nivell= no hi fa res: la primera, una suma o una resta', (await tokens(pg)).length, 3);
            await fallaEnters(pg);
            eq('ni pista ni resolució', (await text(pg, '#step-diagnosi')) + (await text(pg, '#en-solucio')), '');
            await pg.close();

            // Tres operacions (nivell 4): dos intents a cadascuna
            pg = await obre('/enters.html?nivell=4&totaloperations=3' + COMU, 11);
            for (const quina of ['primera', 'segona']) {
                await fallaEnters(pg, 1);
                eq(`la ${quina} operació, un error: queda un intent`, await intents(pg), 1);
                await encertaOperacio(pg);
                eq(`la ${quina}, bé: a la següent, dos altra vegada`, await intents(pg), 2);
            }
            await resolEnters(pg);
            ok('dos errors en operacions diferents: resolta', /Molt bé/.test(await text(pg, '.franja-final')));
            await seguent(pg);
            await fallaEnters(pg, 1);
            await resolEnters(pg);
            await seguent(pg);
            await encertaOperacio(pg);
            await fallaEnters(pg);
            ok('dos errors a la mateixa operació: s’acaba', await acabada(pg));
            eq(
                'la Maryam en rep 3 intents (no és ben feta), 2 (sí) i una de fallada',
                (await retorn(pg)).map(p => `${p.encert}${p.intents}`).join(),
                'true3,true2,false2'
            );
            await pg.close();
            pg = await obre('/enters.html?nivell=1&totaloperations=1' + COMU);
            await fallaEnters(pg);
            ok('una sola operació: dos intents en total', await acabada(pg));
            await pg.close();
            // Sense ?guia=, els intents són de tota l'expressió (la segona pregunta que té dues operacions és la tercera)
            pg = await obre('/enters.html?totaloperations=3&maxintents=3&totalsessions=1');
            for (let k = 0; k < 2; k++) {
                await resolEnters(pg);
                await seguent(pg);
            }
            await fallaEnters(pg, 1);
            await encertaOperacio(pg);
            eq('sense ?guia=, els intents no tornen', await intents(pg), 2);
            await pg.close();

            pg = await obre('/enters.html?nivell=4&totaloperations=2' + COMU);
            const ts = await tokens(pg);
            await tria(pg);
            const v = calcula(...(await operacio(pg)));
            await pg.click(boto(signe(v)));
            await pg.fill('#value-input', String(v - 1));
            await pg.click('#btn-submit-val');
            ok('un error de càlcul té pista', (await text(pg, '#step-diagnosi')).length > 20);
            ok('mentre queda un intent, cap resolució', !(await pg.isVisible('#en-solucio')));
            await pg.waitForTimeout(1100);
            await pg.fill('#value-input', String(v - 1));
            await pg.click('#btn-submit-val');
            eq('al darrer intent, cap pista: ve la resolució', await text(pg, '#step-diagnosi'), '');
            await pg.waitForSelector('#en-solucio', { state: 'visible', timeout: 4000 });
            const linies = await pg.$$eval('#en-solucio div', xs => xs.map(x => x.textContent));
            eq('esgotats: la resolució acaba amb el resultat', linies.at(-1), `= ${valor(ts)}`.replace('-', '−'));
            ok(
                'i comença per l’expressió sencera',
                linies.length >= 4 && !linies[0].startsWith('='),
                linies.join(' | ')
            );
            const franja = await text(pg, '.franja-final');
            ok(
                'i la franja, sense vermell: «Passem a la següent»',
                /Passem a la següent/.test(franja) && !/esgotats/.test(franja),
                franja
            );
            await seguent(pg);
            ok('a la pregunta següent, la resolució ja no hi és', !(await pg.isVisible('#en-solucio')));
            await pg.close();
        }

        suite('4 bis. El signe, un sol intent amb la Maryam (David, 30/12/2026)');
        {
            // enters, amb dues operacions: el signe de la primera, fallat; la resta, bé
            let pg = await obre('/enters.html?nivell=3&totaloperations=2' + COMU, 11);
            await tria(pg);
            const v = calcula(...(await operacio(pg)));
            await pg.click(boto(v > 0 ? 'Negatiu' : 'Positiu'));
            const dit = await text(pg, '#step-diagnosi');
            ok(
                'enters: diu que no ho és, quin signe té i per què',
                dit.startsWith(`No és ${v > 0 ? 'negatiu' : 'positiu'}.`) &&
                    dit.endsWith(`el resultat és ${v > 0 ? 'positiu' : 'negatiu'}.`),
                dit
            );
            ok(
                'i demana el valor, amb els dos intents de sempre',
                (await pg.isVisible('#step-value')) && !(await pg.isVisible('#step-sign')) && (await intents(pg)) === 2
            );
            await pg.fill('#value-input', String(v));
            await pg.click('#btn-submit-val');
            await resolEnters(pg);
            eq(
                'l’expressió s’acaba, i no compta com a ben feta',
                await text(pg, '.franja-titol'),
                "El resultat és correcte, però el signe no t'ha sortit."
            );
            ok('sense vermell ni la resolució', !(await pg.$('.franja-ko')) && !(await pg.isVisible('#en-solucio')));
            await seguent(pg);
            await resolEnters(pg);
            eq(
                'la Maryam rep una de fallada i una de bona',
                (await retorn(pg)).map(p => p.encert).join(),
                'false,true'
            );
            await pg.close();

            // potències de base negativa
            pg = await obre('/potencies.html?repte=2&totaloperations=1' + COMU);
            const signePt = async s => {
                await pg.locator('#step-btns button', { hasText: s }).click();
                await pg.waitForTimeout(400);
            };
            await signePt('Zero'); // mai no ho és
            const explica = await text(pg, '#step-feedback');
            ok(
                'potències: el mateix, amb el perquè',
                /^No és zero\. .+: el resultat és (positiu|negatiu)\.$/.test(explica) &&
                    (await pg.isVisible('#step-input')),
                explica
            );
            eq('i els dos intents del valor', await intents(pg), 2);
            await pg.fill('#step-input', '1000');
            await pg.click('#btn-submit-step');
            await pg.waitForTimeout(1100);
            eq('un error de càlcul en gasta un', await intents(pg), 1);
            const e = (await text(pg, '#expression-box')).replace(/\s/g, '');
            const [, par, base, exp] = /^(\()?[-−](\d+)\)?(\d)=/.exec(e) || [];
            const r = (par && exp % 2 === 0 ? 1 : -1) * base ** exp;
            await pg.fill('#step-input', String(r));
            await pg.click('#btn-submit-step');
            await pg.waitForTimeout(300);
            eq(
                'acabada, i a l’última també ho diu',
                await text(pg, '.franja-titol'),
                "El resultat és correcte, però el signe no t'ha sortit. Ja està, gràcies!"
            );
            eq('la Maryam la rep com a fallada', (await retorn(pg)).map(p => p.encert).join(), 'false');
            await pg.close();

            // sense la Maryam, com sempre
            pg = await obre('/enters.html?totaloperations=1&totalsessions=1&maxintents=3', 11);
            await tria(pg);
            await pg.click(await dolent(pg));
            await pg.waitForTimeout(1100);
            ok(
                'sense ?guia=, el signe es pot tornar a provar',
                (await pg.isVisible('#step-sign')) && (await intents(pg)) === 2
            );
            for (let k = 0; k < 2; k++) {
                await pg.click(await dolent(pg));
                await pg.waitForTimeout(1100);
            }
            const esgotats = await text(pg, '.franja-titol');
            ok(
                '… i, esgotats els intents, la franja diu la solució',
                /^Intents esgotats\. Solució: /.test(esgotats),
                esgotats
            );
            await pg.close();
        }

        suite('5. Les pissarres que obre la Maryam');
        {
            /** Les fórmules de la pissarra a l'últim pas (TeX, sense les claus). */
            const linies = async adreca => {
                const pg = await ctx.newPage();
                pg.on('pageerror', e => errors.push(`${adreca}: ${e}`));
                await pg.goto(`${BASE}/resolucio.html?activitat=${adreca}`);
                await pg.waitForSelector('.pis-escenari .katex', { timeout: 10000 });
                for (let k = 0; k < 30; k++) {
                    await pg.keyboard.press('ArrowRight');
                    await pg.waitForTimeout(100);
                }
                await pg.waitForTimeout(600);
                const files = await pg.$$eval('.pis-escenari .katex-mathml annotation', xs =>
                    xs.map(x => x.textContent)
                );
                await pg.close();
                return files.map(t => t.replace(/\\htmlData\{[^}]*\}/g, ''));
            };
            const sg = await linies('equacions-segon-grau&nivell=3&guia=PISSARRA1');
            const iD = sg.findIndex(f => /\\Delta/.test(f) && !/sqrt/.test(f));
            const iF = sg.findIndex(f => /sqrt/.test(f) && /\\Delta/.test(f));
            ok('completes: Δ en una línia pròpia, abans de la fórmula', iD >= 0 && iF > iD, sg.join(' | '));
            ok(
                'i s’hi veuen les dues solucions',
                /_1/.test(sg.at(-2)) && /_2/.test(sg.at(-1)),
                sg.slice(-2).join(' | ')
            );
            const curt = await linies('equacions-segon-grau&nivell=1&guia=PISSARRA2');
            ok('sense b: s’acaba sense la fórmula', curt.length > 2 && !/pm|Delta/.test(curt.join()), curt.join(' | '));
            const sempre = await linies('equacions-segon-grau&nivell=1');
            ok(
                'sense ?guia=, també amb la fórmula, com sempre',
                /pm/.test(sempre.join()) && !/Delta/.test(sempre.join())
            );
        }
        eq('cap error a la consola', errors.join(' | '), '');
    } finally {
        await navegador.close();
        servidor.kill();
    }
    finish('LA RECTA, 2N GRAU I ENTERS AMB LA MARYAM, AL NAVEGADOR');
})().catch(e => {
    console.error(e);
    process.exit(1);
});
