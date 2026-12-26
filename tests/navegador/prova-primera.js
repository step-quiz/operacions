/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/navegador/prova-primera.js
 * ROL: «La primera activitat» (?primera=1, la que obre la Maryam quan encara no sap què recorda l'alumne;
 *      js/primera/pantalla.js) en un navegador de debò (Chromium amb Playwright). Amb equacions:
 *   1. Res no recorda un examen: ni «Intents», ni punts; hi ha les dues frases. Cada equació és l'anterior amb una cosa
 *      més; amb «Això em surt fàcilment» i un encert, amb dues.
 *   2. No li surt: la pissarra, al mateix lloc, pas a pas. Mentre mira, cap botó; al final, i només al final, com ho veu.
 *      «Vull veure'n una altra», «Encara no ho veig clar» (una a mitges i una de sencera), «M'havia despistat».
 *   3. «Això recordo que em costava»: la pissarra d'una de semblant, dues opcions, i torna a la seva.
 *   4. Es tanca sense voler i es torna a obrir: continua on era, també mirant la pissarra i a l'última franja.
 *   5. S'acaba amb equacions a mitges (els primers passos ja escrits) i «Torna a la Maryam»; el que rep la Maryam.
 *   6. En un mòbil, el que diu la Maryam, l'equació, les frases i el teclat hi caben; la fletxa de la pissarra no es mou
 *      de lloc, i les opcions del final es veuen totes.
 *   7. Sense la Maryam, ?primera=1 no fa res. Si la pissarra no es pot carregar, l'activitat continua.
 *   8. Percentatges, en un mòbil: el problema es respon amb un sol nombre; la pissarra (sense el problema repetit), a mitges
 *      pas a pas, i el que rep la Maryam.
 *   9. Quants exercicis hi haurà: «Equació 3 de 8». No passa mai del que diu l'adreça; si acaba abans, ho diu.
 *  10. Nombres enters, en un mòbil: la pissarra explica el signe i quina operació va primer; a mitges, el signe ja dit o les
 *      primeres operacions fetes; acabar-la amb més d'un error no és no haver-la sabut fer.
 *  11. Equacions de 2n grau, en un mòbil: pas a pas, i com a màxim les que diu l'adreça.
 *   I cap error a la consola. Si Playwright no hi és, la prova s'omet.
 * ÚS: node tests/navegador/prova-primera.js
 * ============================================================================
 */
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');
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
// (amb deu, el màxim de l'adreça, hi cap tota la història de les proves 1 a 5)
const adreca = (tk, n = 10) =>
    `/equacions.html?primera=1${n ? `&totaloperations=${n}` : ''}&totalsessions=1&maxintents=2&guia=${tk}`;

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

async function obre(ctx, tk, errors, n) {
    const pg = await ctx.newPage();
    pg.on('pageerror', e => errors.push(String(e)));
    pg.on('console', m => m.type() === 'error' && errors.push(m.text()));
    await pg.goto(BASE + adreca(tk, n));
    await pg.waitForSelector('#primera-diu', { state: 'attached', timeout: 10000 });
    await pg.waitForTimeout(300);
    return pg;
}

/** L'equació que es veu, i la resposta bona del pas on és, amb el motor de la pàgina. */
const ara = pg =>
    pg.evaluate(async () => {
        const [F, { MathEngine }, { Renderer }] = await Promise.all([
            import('/js/equacions/primera-families.js'),
            import('/js/equacions/math-engine.js'),
            import('/js/equacions/renderer.js'),
        ]);
        const net = s => s.replace(/\s+/g, '');
        const vista = net(document.querySelector('.eq-original').textContent);
        const pas = /Pas (\d+) de (\d+)/i.exec(document.getElementById('step-counter').textContent);
        for (let f = 0; f < F.FAMILIES.length; f++)
            for (let p = 1; p <= 6; p++) {
                const d = document.createElement('div');
                const eq = F.equacio(f, p);
                d.innerHTML = `${Renderer.renderTerms(eq.dispLeft)}=${Renderer.renderTerms(eq.dispRight)}`;
                const passos = MathEngine.determineSteps(eq);
                if (net(d.textContent) === vista && passos.length === Number(pas[2]))
                    return { familia: f, pas: p, bo: passos[pas[1] - 1].answer, text: vista };
            }
        return null;
    });

const lliure = pg =>
    pg.waitForFunction(
        () =>
            document.querySelector('.franja-final') ||
            (document.getElementById('step-value').classList.contains('active') &&
                !document.querySelector('.blink-warning') &&
                document.getElementById('resolution-panel').style.display !== 'none'),
        null,
        { timeout: 8000 }
    );

/** Fa tota l'equació: bé a la primera (1), a la segona (2) o malament (0). */
async function fa(pg, r) {
    let errades = { 1: 0, 2: 1, 0: 2 }[r];
    for (let i = 0; i < 14; i++) {
        await lliure(pg);
        if (await pg.$('.franja-final')) return;
        const { bo } = await ara(pg);
        const escriu = String(errades ? bo + 1 : bo);
        if (await pg.isEditable('#value-input')) await pg.fill('#value-input', escriu);
        else await pg.$eval('#value-input', (e, v) => (e.value = v), escriu); // al mòbil hi escriu el teclat de la pàgina
        await pg.keyboard.press('Enter');
        await pg.waitForTimeout(errades ? 1150 : 650);
        if (errades) errades--;
    }
    throw new Error("l'equació no s'acaba");
}
const seguent = async pg => {
    await pg.click('.franja-final .btn-next');
    await pg.waitForTimeout(120);
};
const diu = pg => pg.innerText('#primera-diu');
const capcalera = pg => pg.innerText('#lvl-display');
let complexa, senzilla; // les maneres de dir-ho (js/primera/textos.js)
const fletxa = '#primera-mira button[aria-label="Pas següent"]';

/** Passa tots els passos de la pissarra (tocar-la acaba l'animació). Torna quants, i si pel camí hi havia cap botó. */
async function miraLaPissarra(pg) {
    await pg.waitForSelector(fletxa, { timeout: 15000 });
    let n = 0;
    let abans = false;
    for (; n < 25 && !(await pg.isDisabled(fletxa)); n++) {
        abans ||= await pg.isVisible('.primera-opcions');
        await pg.click(fletxa);
        await pg.click('#primera-mira .pis-escenari', { position: { x: 5, y: 5 } });
        await pg.waitForTimeout(120);
    }
    await pg.waitForSelector('.primera-opcions', { state: 'visible', timeout: 9000 });
    return { n, abans };
}
/** L'última línia escrita a la pissarra, i si es veu sencera (la pissarra es desplaça sola fins aquí). */
async function darreraLinia(pg) {
    await pg.waitForTimeout(400);
    return pg.evaluate(() => {
        const r = e => e.getBoundingClientRect();
        const caixa = r(document.querySelector('#primera-mira .pis-escenari'));
        const f = [...document.querySelectorAll('#primera-mira .pis-fila')]
            .filter(e => r(e).height && e.textContent.trim())
            .at(-1);
        return {
            text: (f.querySelector('.katex-html') || f).textContent.replace(/\s/g, ''),
            esVeu: r(f).top >= caixa.top - 1 && r(f).bottom <= caixa.bottom + 1,
        };
    });
}
const opcions = async pg => (await pg.$$eval('.primera-opcions button', bs => bs.map(b => b.textContent))).join(' · ');
/** Tria una opció del final (quan els botons fa una estona que hi són: abans, no compten). */
async function tria(pg, vist) {
    await pg.waitForTimeout(400);
    await pg.click(`[data-vist="${vist}"]`);
    await pg.waitForTimeout(250);
}

(async () => {
    const { femeni } = await import(pathToFileURL(path.join(ROOT, 'js/primera/textos.js')).href);
    ({ complexa, senzilla } = femeni('equació', 'Resol-la').textos);
    const servidor = await engegaServidor();
    const navegador = await chromium.launch();
    try {
        const ctx = await navegador.newContext({ viewport: { width: 1200, height: 800 } });
        const errors = [];

        suite('1. Res no recorda un examen, i cada equació és l’anterior amb una cosa més');
        let pg = await obre(ctx, 'PRIMERA1', errors);
        const fora = [];
        for (const s of ['#attempts-display', '#score-display', '#session-display', '#codi-icona', '#mira-com'])
            if (await pg.isVisible(s)) fora.push(s);
        ok('ni «Intents», ni punts, ni «Sessió», ni «Codi», ni «Mira com es resol»', !fora.length, fora.join(', '));
        eq('la capçalera: quina és i quantes n’hi haurà, com a màxim', await capcalera(pg), 'Equació 1 de 10');
        ok('sense el subtítol', !(await pg.isVisible('.subtitle')));
        ok(
            'les dues frases',
            (await pg.innerText('#primera-frases')).replace(/\s+/g, ' ').trim() ===
                'Això em surt fàcilment Això recordo que em costava'
        );
        const e1 = await ara(pg);
        eq('comença pel primer pas', e1.pas, 1);
        await fa(pg, 1);
        eq('«Molt bé!»', await pg.innerText('.franja-titol'), 'Molt bé!');
        await seguent(pg);
        const e2 = await ara(pg);
        ok('la segona: la mateixa, amb una cosa més', e2.pas === 2 && e2.familia === e1.familia, JSON.stringify(e2));
        const puja1 = await diu(pg);
        ok('i diu que és més complexa, sense entrar en detalls', complexa.includes(puja1), puja1);
        await pg.click('[data-diu="facil"]');
        ok(
            '«Això em surt fàcilment»: queda premut, i l’equació no canvia',
            (await pg.getAttribute('[data-diu="facil"]', 'aria-pressed')) === 'true' &&
                (await ara(pg)).text === e2.text &&
                /^D'acord!/.test(await diu(pg))
        );
        await fa(pg, 1);
        await seguent(pg);
        const e3 = await ara(pg);
        const puja2 = await diu(pg);
        ok(
            'i si li surt a la primera, dos passos més, i ho diu d’una altra manera',
            e3.pas === 4 && e3.familia === e1.familia && complexa.includes(puja2) && puja2 !== puja1,
            JSON.stringify(e3) + ' ' + puja2
        );

        suite('2. No li surt: la pissarra, i una de semblant');
        await fa(pg, 0);
        ok(
            'la franja, neutra i sense la solució',
            (await pg.$eval('.franja-final', f => f.className)).includes('franja-neutra') &&
                (await pg.innerText('.franja-titol')) === 'Aquesta, mirem-la.'
        );
        await seguent(pg);
        await pg.waitForSelector(fletxa, { timeout: 15000 });
        ok(
            'la pissarra, al lloc de l’equació: ni les frases ni la casella',
            !(await pg.isVisible('#primera-frases')) && !(await pg.isVisible('#resolution-panel'))
        );
        ok(
            'al principi, cap botó: només la fletxa',
            !(await pg.isVisible('.primera-opcions')) &&
                (await pg.innerText('.primera-avis')) === 'Prem la fletxa per veure cada pas.'
        );
        ok(
            'la primera equació de la pissarra és la que no li ha sortit',
            (await pg.innerText('#primera-mira .pis-explicacio')).includes("Resol l'equació")
        );
        const mirada = await miraLaPissarra(pg);
        ok('es passa pas a pas fins al final, i pel camí no hi ha cap botó', mirada.n >= 4 && !mirada.abans);
        eq('al final, com ho veu', await pg.innerText('.primera-avis'), 'Com ho veus, ara?');
        eq(
            'cinc opcions',
            await opcions(pg),
            "Ara ho veig clar · Encara no ho veig clar · M'havia despistat · Vull veure'n una altra · Res a dir"
        );
        const linia = await darreraLinia(pg);
        ok('… i el resultat es veu a la pissarra', linia.esVeu && /^x=/.test(linia.text), JSON.stringify(linia));
        await pg.click('#primera-mira button[aria-label="Pas anterior"]');
        ok('si torna enrere, no hi són', !(await pg.isVisible('.primera-opcions')));
        await miraLaPissarra(pg);
        await pg.click('[data-vist="altra"]'); // acaben de sortir: qui prem de pressa no tria sense voler
        eq('un toc que arriba massa aviat no compta', await diu(pg), 'Mirem com es fa.');
        await tria(pg, 'altra');
        eq('«Vull veure’n una altra»: una altra explicació', await diu(pg), 'Mirem-ne una altra.');
        ok('… des del principi, sense cap botó', !(await pg.isVisible('.primera-opcions')));
        await miraLaPissarra(pg);
        eq(
            '… i ja no en pot demanar cap més',
            await opcions(pg),
            "Ara ho veig clar · Encara no ho veig clar · M'havia despistat · Res a dir"
        );
        await tria(pg, 'encaraNo');
        eq('«Encara no ho veig clar»', await diu(pg), 'Cap problema. Aquesta la fem a mitges: acaba-la tu.');
        const nou = await pg.$$eval('.eq-history .eq-frase', fs => fs.map(f => f.textContent));
        ok(
            '… el parèntesi ja surt tret, i la resta la fa ell',
            nou.length === 1 && /parèntesi/.test(nou[0]),
            nou.join()
        );
        ok('… sense les dues frases', !(await pg.isVisible('#primera-frases')));
        await fa(pg, 1);
        await seguent(pg);
        const e4 = await ara(pg);
        ok('després, una de sencera: del mateix pas i d’una altra família', e4.pas === 4 && e4.familia !== e3.familia);
        eq('… i ho diu', await diu(pg), 'Ara, una de sencera.');
        eq('amb els intents nous', await pg.$eval('#attempts-display', e => e.textContent), 'Intents: 2');

        suite('3. «Això recordo que em costava»: una de semblant, i torna a la seva');
        await fa(pg, 1);
        await seguent(pg);
        await fa(pg, 1);
        await seguent(pg);
        const e5 = await ara(pg);
        eq('dos encerts seguits: puja', e5.pas, 5);
        eq('la setena', await capcalera(pg), 'Equació 7 de 10');
        await pg.click('[data-diu="costava"]');
        await miraLaPissarra(pg);
        eq('l’ha demanada: dues opcions', await opcions(pg), 'Ara ho recordo · Encara no ho veig clar');
        await pg.close();
        pg = await obre(ctx, 'PRIMERA1', errors);
        await pg.waitForSelector(fletxa, { timeout: 15000 });
        ok('4. tancada mirant la pissarra: hi torna', /^Gràcies per dir-m/.test(await diu(pg)));
        await miraLaPissarra(pg);
        await tria(pg, 'recordo');
        eq('torna a la seva', (await ara(pg)).text, e5.text);
        eq('i ho diu', await diu(pg), 'Ara, la teva.');
        eq('… i encara és la setena: l’explicació no en fa fer cap més', await capcalera(pg), 'Equació 7 de 10');
        await pg.click('[data-diu="costava"]');
        ok(
            'si ho torna a dir, la prova igualment: la frase queda premuda, i l’equació no canvia',
            (await pg.getAttribute('[data-diu="costava"]', 'aria-pressed')) === 'true' &&
                (await pg.getAttribute('[data-diu="facil"]', 'aria-pressed')) === 'false' &&
                (await ara(pg)).text === e5.text &&
                (await diu(pg)) === "D'acord! Resol-la i ho veiem."
        );

        suite('5. El final: equacions a mitges i «Torna a la Maryam»');
        await fa(pg, 0); // la seva no surt: del pas 4 ja en sap prou (dues bones), i aquí és on ha de treballar
        ok('la solució, quan ja no li queden intents', /Solució: x\u00a0=/.test(await pg.innerText('.franja-titol')));
        await pg.close();
        pg = await obre(ctx, 'PRIMERA1', errors);
        eq(
            '4. tancada a la franja: continua amb la que venia',
            await diu(pg),
            "Aquesta la fem a mitges: l'últim pas et toca a tu."
        );
        const escrits = await pg.$$eval('.eq-history .eq-frase', fs => fs.map(f => f.textContent));
        ok(
            'els passos d’abans, escrits i amb la seva frase',
            escrits.length >= 2 && escrits[0].includes('Treu el denominador'),
            escrits.join(' · ')
        );
        ok('sense les frases', !(await pg.isVisible('#primera-frases')));
        await fa(pg, 1);
        await seguent(pg);
        eq(
            'la segona, un tros més llarg',
            await pg.$$eval('.eq-history .eq-frase', fs => fs.length),
            escrits.length - 1
        );
        await fa(pg, 1);
        await pg.waitForSelector('.franja-final #btn-maryam', { timeout: 8000 });
        ok(
            '«Ja està, gràcies!» i «Torna a la Maryam», sense cap resum',
            (await pg.innerText('.franja-titol')) === 'Ja està, gràcies! No cal fer-ne més.' &&
                !(await pg.isVisible('#final-screen'))
        );
        const d = await pg.evaluate(() => import('/js/guia.js').then(m => m.dadesRetorn()));
        eq('la Maryam rep on ha de treballar', d.primera.lloc, 5);
        eq('què se sap de cada pas', d.primera.passos.join(), 'surt,surt,diu,recuperat,treball,nose');
        eq('quins no cal tornar-li a explicar', d.primera.mirats.join(), '5');
        eq(
            'què ha dit al final de cada explicació',
            d.primera.explicacions.map(x => `${x.pas} ${x.diu}`).join(),
            '4 altra,4 encaraNo,5 recordo'
        );
        eq(
            'i la paraula de l’alumne',
            JSON.stringify(d.primera.paraula),
            '{"a":3,"b":1,"dites":1,"certes":1,"mitges":0}'
        );
        eq(
            'les preguntes, amb el seu pas, sense les dues a mitges',
            d.preguntes.map(p => p.nivell).join(),
            '1,2,4,4,4,5'
        );
        ok(
            'amb el que n’havia dit',
            d.preguntes.map(p => p.diu || '').join() === ',facil,,,,costava' &&
                d.preguntes.every(p => /^f\d+\.\d$/.test(p.id) && !p.ajuda),
            JSON.stringify(d.preguntes.map(p => [p.id, p.diu, p.ajuda]))
        );
        await pg.close();
        pg = await obre(ctx, 'PRIMERA1', errors);
        ok('4. reoberta quan ja s’havia acabat: «Torna a la Maryam»', await pg.isVisible('.franja-final #btn-maryam'));
        await pg.close();
        pg = await obre(ctx, 'PRIMERA2', errors);
        await fa(pg, 1);
        await seguent(pg);
        await fa(pg, 0);
        await seguent(pg);
        await miraLaPissarra(pg);
        await tria(pg, 'clar');
        await fa(pg, 0);
        await seguent(pg);
        const baixa = await diu(pg);
        ok(
            'si no li surt ni després de l’explicació: un pas enrere, i diu que és més senzilla',
            (await ara(pg)).pas === 1 && senzilla.includes(baixa),
            baixa
        );
        await pg.close();
        await ctx.close();

        suite('6. En un mòbil');
        for (const [w, h] of [
            [390, 720],
            [360, 640],
        ]) {
            const mobil = await navegador.newContext({
                viewport: { width: w, height: h },
                hasTouch: true,
                isMobile: true,
            });
            pg = await obre(mobil, 'PRIMERA6', errors);
            const m = await pg.evaluate(() => {
                const r = s => document.querySelector(s).getBoundingClientRect();
                return {
                    alt: r('#customKeyboard').bottom - r('#primera-diu').top,
                    dalt: r('#primera-diu').top,
                    desborda: document.documentElement.scrollWidth - innerWidth,
                    frases: [...document.querySelectorAll('.primera-frase')].map(b => b.offsetHeight),
                };
            });
            ok(
                `${w} × ${h}: el que diu la Maryam, l’equació, les frases i el teclat hi caben alhora`,
                m.alt <= h && m.dalt >= 0 && m.desborda <= 0 && m.frases.every(x => x === 0 || x >= 44),
                JSON.stringify(m)
            );
            await pg.click('[data-diu="costava"]');
            await pg.waitForSelector(fletxa, { timeout: 15000 });
            await pg.waitForTimeout(300);
            const y = () => pg.$eval(fletxa, b => Math.round(b.getBoundingClientRect().top + scrollY));
            const y0 = await y();
            await pg.click(fletxa);
            await pg.waitForTimeout(2500);
            ok(
                `${w} × ${h}: la fletxa de la pissarra no es mou de lloc`,
                Math.abs((await y()) - y0) <= 5,
                `${y0} ${await y()}`
            );
            await pg.close();
            // l'explicació d'una que no li ha sortit: les cinc opcions, senceres a la pantalla
            pg = await obre(mobil, 'PRIMERA5', errors);
            await fa(pg, 0);
            await seguent(pg);
            await miraLaPissarra(pg);
            const o = await pg.evaluate(() => {
                const bs = [...document.querySelectorAll('.primera-opcions button')].map(b =>
                    b.getBoundingClientRect()
                );
                return {
                    baix: Math.max(...bs.map(b => b.bottom)),
                    dalt: Math.min(...bs.map(b => b.top)),
                    alts: bs.map(b => b.height),
                    files: new Set(bs.map(b => Math.round(b.top))).size,
                    desborda: document.documentElement.scrollWidth - innerWidth,
                };
            });
            ok(
                `${w} × ${h}: les cinc opcions es veuen totes, de dos en dos`,
                o.baix <= h + 1 && o.dalt >= 0 && o.files === 3 && o.alts.every(a => a >= 44) && o.desborda <= 0,
                JSON.stringify(o)
            );
            await pg.close();
            // l'exercici més alt: a mitges, amb els passos fets d'una equació amb un menys davant de la fracció
            pg = await obre(mobil, 'PRIMERA4&paraula=6_1_5_5_0', errors);
            for (let i = 0; i < 5; i++) {
                await pg.click('[data-diu="facil"]');
                await pg.waitForTimeout(150);
            }
            await fa(pg, 0);
            await seguent(pg);
            await miraLaPissarra(pg);
            await tria(pg, 'encaraNo');
            await pg.waitForTimeout(400);
            const alt = await pg.evaluate(() => {
                const r = s => document.querySelector(s).getBoundingClientRect();
                const cap = document.elementFromPoint(innerWidth / 2, r('#lvl-display').top + 4);
                return {
                    numero: document.getElementById('lvl-display').innerText,
                    dalt: r('#lvl-display').top,
                    esVeu: !!cap && !!cap.closest('.header-info'),
                    casella: r('#value-input').top > r('.header-info').bottom && r('#value-input').bottom < innerHeight,
                };
            });
            ok(
                `${w} × ${h}: a mitges, quin exercici és i el que diu la Maryam es queden a dalt encara que no hi càpiga tot`,
                alt.numero === 'Equació 7 de 10' && alt.dalt >= 0 && alt.esVeu && alt.casella,
                JSON.stringify(alt)
            );
            await mobil.close();
        }

        suite('7. Sense la Maryam, ?primera=1 no fa res');
        const sol = await navegador.newContext({ viewport: { width: 1200, height: 800 } });
        pg = await sol.newPage();
        pg.on('pageerror', e => errors.push(String(e)));
        await pg.goto(BASE + '/equacions.html?primera=1');
        await pg.waitForSelector('.eq-original', { timeout: 10000 });
        ok(
            'la pàgina de sempre, amb el subtítol',
            (await pg.isVisible('#attempts-display')) &&
                (await pg.isVisible('#mira-com')) &&
                (await pg.innerText('.subtitle')) === 'Resol-la pas a pas' &&
                !(await pg.$('#primera-frases'))
        );
        await pg.close();
        ok('cap error a la consola', !errors.length, errors.slice(0, 3).join('\n      → '));

        pg = await obre(sol, 'PRIMERA7', []);
        await sol.route('**/js/pissarra/**', ruta => ruta.abort());
        await fa(pg, 0);
        await seguent(pg);
        await pg.waitForSelector('[data-vist="sense"]', { state: 'visible', timeout: 9000 });
        eq(
            'sense la pissarra (no s’ha pogut carregar), ho diu i pot continuar',
            `${await pg.innerText('.primera-avis')} ${await opcions(pg)}`,
            "Ara no et puc ensenyar l'explicació. Continua"
        );
        await tria(pg, 'sense');
        eq('… amb una de semblant', await diu(pg), 'Ara tu: una de semblant.');
        await sol.close();

        suite('8. Percentatges');
        const errorsP = [];
        const mob = await navegador.newContext({
            viewport: { width: 390, height: 719 },
            hasTouch: true,
            isMobile: true,
            reducedMotion: 'reduce',
        });
        const obreP = async (tk = 'PRIMERA8') => {
            const nova = await mob.newPage();
            nova.on('pageerror', e => errorsP.push(String(e)));
            nova.on('console', m => m.type() === 'error' && errorsP.push(m.text()));
            await nova.goto(BASE + `/percentatges.html?primera=1&totalsessions=1&maxintents=2&guia=${tk}`);
            await nova.waitForSelector('#primera-diu', { state: 'attached', timeout: 10000 });
            await nova.waitForTimeout(300);
            return nova;
        };
        /** El problema que es veu, i la resposta bona de la casella. */
        const araP = () =>
            pg.evaluate(async () => {
                const F = await import('/js/percentatges/primera-families.js');
                const text = document.querySelector('.jp-problema').textContent;
                const pasDe = /Pas (\d+) de/i.exec(document.getElementById('jp-comptador').textContent);
                for (let f = 0; f < F.FAMILIES.length; f++)
                    for (let pas = 1; pas <= 6; pas++) {
                        const q = F.problema(f, pas, { aMitges: !!pasDe });
                        if (q.enunciat !== text) continue;
                        const v = Object.values(q.passos[pasDe ? pasDe[1] - 1 : 0].solucio)[0];
                        return { pas, mitges: !!pasDe, bo: Array.isArray(v) ? v[0] / v[1] : v, solucio: q.solucio };
                    }
                return null;
            });
        const faP = async be => {
            for (let errades = be ? 0 : 2, i = 0; i < 8; i++) {
                await pg.waitForFunction(
                    () =>
                        document.querySelector('.franja-final') ||
                        (!document.querySelector('.blink-warning') && document.getElementById('jp-pas').offsetParent)
                );
                if (await pg.$('.franja-final')) return;
                const { bo } = await araP();
                const escrit = String(errades ? bo + 7 : bo).replace('.', ',');
                await pg.$eval('#jp-plantilla input', (e, v) => (e.value = v), escrit);
                await pg.keyboard.press('Enter');
                await pg.waitForTimeout(errades ? 1150 : 250);
                if (errades) errades--;
            }
        };
        pg = await obreP();
        eq('comença per un de curt', await diu(pg), 'Comencem per un de curt.');
        eq('quin és i quants n’hi haurà', await capcalera(pg), 'Problema 1 de 8');
        ok(
            'una sola casella, les dues frases i res que recordi un examen',
            (await pg.$$('#jp-plantilla input')).length === 1 &&
                (await pg.isVisible('#primera-frases')) &&
                !(await pg.isVisible('#attempts-display')) &&
                !(await pg.isVisible('#score-display')) &&
                !/intents|punts|sessió/i.test(await pg.innerText('.header-info'))
        );
        await faP(true);
        await seguent(pg);
        const p2 = await araP();
        ok(
            'puja un pas, i diu «un problema» o «un», mai «una equació»',
            p2.pas === 2 && !/equaci|\buna de\b/.test(await diu(pg)),
            await diu(pg)
        );
        const hiCap = () =>
            pg.evaluate(() => {
                const r = s => document.querySelector(s).getBoundingClientRect();
                const n = r('#lvl-display');
                return n.height > 0 && n.top >= 0 && r('#customKeyboard').bottom <= innerHeight + 1;
            });
        ok(
            'en un mòbil, quin problema és, el que diu la Maryam, el problema, les frases i el teclat hi caben',
            await hiCap()
        );
        await faP(false);
        eq('no li surt: la pissarra', await pg.innerText('.franja-final .btn-next'), 'Mira com es fa');
        await seguent(pg);
        await miraLaPissarra(pg);
        ok('mentre mira, el problema no surt dues vegades', !(await pg.isVisible('#jp-resolucio')));
        ok(
            'les opcions del final, en masculí',
            (await opcions(pg)).includes("Vull veure'n un altre"),
            await opcions(pg)
        );
        await tria(pg, 'encaraNo');
        const m1 = await araP();
        ok(
            '«Encara no ho veig clar»: un a mitges, amb el primer pas fet, i hi cap tot',
            m1.mitges &&
                m1.pas === 2 &&
                (await pg.textContent('#jp-resolucio')).includes('Divideix la part entre el total.') &&
                (await pg.$$('.jp-esv-exemple')).length === 1 &&
                (await hiCap()),
            `${await diu(pg)} ${JSON.stringify(m1)}`
        );
        await faP(true);
        await seguent(pg);
        eq('i després, un de sencer', await diu(pg), 'Ara, un de sencer.');
        await pg.close();
        pg = await obreP();
        eq('es tanca i es torna a obrir: continua on era', await diu(pg), 'Ara, un de sencer.');
        const { solucio } = await araP();
        await faP(false);
        ok(
            'tampoc no li surt: la solució, i un pas enrere',
            (await pg.innerText('.franja-final')).replace(/\s/g, ' ').includes(`Solució: ${solucio}`),
            await pg.innerText('.franja-final')
        );
        await seguent(pg);
        eq('… al pas 1', (await araP()).pas, 1);
        await faP(true);
        await seguent(pg);
        ok('s’acaba amb un a mitges', (await araP()).mitges && (await hiCap()));
        await faP(true);
        ok('i «Torna a la Maryam»', await pg.isVisible('.franja-final #btn-maryam'));
        const rebP = await pg.evaluate(async () => (await import('/js/guia.js')).dadesRetorn());
        ok(
            'el que rep la Maryam: el pas on ha de treballar, i què ha dit de l’explicació',
            rebP.primera.lloc === 2 &&
                rebP.primera.passos.join() === 'surt,treball,nose,nose,nose,nose' &&
                JSON.stringify(rebP.primera.explicacions) === '[{"pas":2,"diu":"encaraNo"}]' &&
                rebP.preguntes.length === 4 &&
                rebP.preguntes.every(q => q.nivell && q.id),
            JSON.stringify(rebP)
        );
        await pg.close();
        // qui ja té la confiança de la Maryam s'ho salta amb la paraula: directament al preu d'abans, l'explicació més llarga
        pg = await obreP('PRIMERA9&paraula=6_1_5_5_0');
        for (let i = 0; i < 4; i++) {
            await pg.click('[data-diu="facil"]');
            await pg.waitForTimeout(250);
        }
        const p5 = await araP();
        eq('se’l creu quatre vegades: el pas 5', [p5.pas, await diu(pg)].join(), "5,D'acord! Doncs un de més complex.");
        await faP(false);
        await seguent(pg);
        await miraLaPissarra(pg);
        const darrera = await darreraLinia(pg);
        ok(
            'al final de l’explicació, el resultat es veu a la pissarra',
            darrera.esVeu && darrera.text.endsWith(`${p5.bo}€`),
            JSON.stringify(darrera)
        );
        ok('cap error a la consola', !errorsP.length, errorsP.slice(0, 3).join('\n      → '));
        await mob.close();

        suite('9. Quants exercicis hi haurà');
        const errors9 = [];
        const c9 = await navegador.newContext({ viewport: { width: 1200, height: 800 } });
        pg = await obre(c9, 'PRIMERAA', errors9, 0);
        const vistos = [];
        for (let i = 0; i < 6; i++) {
            if (i) await seguent(pg);
            vistos.push(await capcalera(pg));
            await fa(pg, 1);
        }
        eq(
            'si l’adreça no ho diu, vuit; i qui les fa totes bé n’acaba sis',
            vistos.join(' · '),
            [1, 2, 3, 4, 5, 6].map(i => `Equació ${i} de 8`).join(' · ')
        );
        eq('… i diu que no en calen més', await pg.innerText('.franja-titol'), 'Ja està, gràcies! No cal fer-ne més.');
        ok('… amb «Torna a la Maryam»', await pg.isVisible('.franja-final #btn-maryam'));
        await pg.close();
        pg = await obre(c9, 'PRIMERAB', errors9, 4);
        await fa(pg, 1);
        await seguent(pg);
        await fa(pg, 0);
        await seguent(pg);
        await miraLaPissarra(pg);
        await tria(pg, 'clar');
        ok(
            'amb quatre: després de la segona, que no li surt, l’explicació i ja la del final',
            (await capcalera(pg)) === 'Equació 3 de 4' && /^Aquesta la fem a mitges/.test(await diu(pg)),
            `${await capcalera(pg)} ${await diu(pg)}`
        );
        await fa(pg, 0);
        await seguent(pg);
        eq('… no li surt: encara una altra', await capcalera(pg), 'Equació 4 de 4');
        await fa(pg, 1);
        eq(
            '… i, com que ja les ha fetes totes, ho diu com sempre',
            await pg.innerText('.franja-titol'),
            'Ja està, gràcies!'
        );
        ok('cap error a la consola', !errors9.length, errors9.slice(0, 3).join('\n      → '));
        await c9.close();

        const errorsM = [];
        const mobilM = await navegador.newContext({
            viewport: { width: 390, height: 719 },
            hasTouch: true,
            isMobile: true,
            reducedMotion: 'reduce',
        });
        const obreM = async (pagina, tk, n) => {
            const nova = await mobilM.newPage();
            nova.on('pageerror', e => errorsM.push(String(e)));
            nova.on('console', m => m.type() === 'error' && errorsM.push(m.text()));
            await nova.goto(
                `${BASE}/${pagina}.html?primera=1&totaloperations=${n}&totalsessions=1&maxintents=2&guia=${tk}`
            );
            await nova.waitForSelector('#primera-diu', { state: 'attached', timeout: 10000 });
            await nova.waitForTimeout(300);
            return nova;
        };
        /** Fa l'exercici amb un pas darrere l'altre: errors, a quins passos s'equivoca un cop (0, 1…); o tots, els que calgui. */
        const faM = async (pas, errors = []) => {
            const pendents = errors === 'tots' ? null : new Set(errors);
            for (let k = 0, i = 0; i < 40; i++) {
                await pg.waitForFunction(
                    () => document.querySelector('.franja-final') || !document.querySelector('.blink-warning, .blink')
                );
                if (await pg.$('.franja-final')) return pg.innerText('.franja-titol');
                const malament = !pendents || pendents.delete(k);
                await pas(!malament);
                await pg.waitForTimeout(malament ? 1150 : 220);
                if (!malament) k++;
            }
            throw new Error("l'exercici no s'acaba");
        };
        const res = s => pg.isVisible(s).then(v => !v);

        suite('10. Nombres enters');
        /** Un pas: tria l'operació, el signe o el valor. */
        const pasEN = be =>
            pg.evaluate(async be => {
                const { calculate } = await import('/js/enters/math-engine.js');
                const $ = id => document.getElementById(id);
                if (!$('resolution-panel').offsetParent) {
                    const ops = [...document.querySelectorAll('.token-op')];
                    const de = signes => ops.find(o => signes.includes(o.innerText));
                    return (be ? de('·:') || ops[0] : de('+-')).click();
                }
                const [a, op, b] = $('sub-problem-display').innerText.replace(/[()]/g, '').split(' ');
                const r = calculate(Number(a), op, Number(b));
                if ($('step-sign').classList.contains('active')) {
                    const signe = r < 0 === be ? 'negatiu' : 'positiu';
                    return [...document.querySelectorAll('.btn-sign')].find(x => x.textContent === signe).click();
                }
                $('value-input').value = String(be ? r : r + (r > 0 ? 1 : -1));
                return window.checkCurrentCell();
            }, be);
        const faEN = errors => faM(pasEN, errors);
        const expressio = () => pg.$eval('#expression-box', e => e.innerText.replace(/\s+/g, ' '));
        const fets = () => pg.$$eval('.en-fets p', ps => ps.map(p => p.textContent.replace(/\u00a0/g, ' ')));
        const frasesPissarra = async () => {
            await pg.waitForSelector(fletxa, { timeout: 15000 });
            const textos = [];
            for (let i = 0; i < 20; i++) {
                textos.push(await pg.$eval('#primera-mira .pis-text-pas', e => e.textContent));
                if (await pg.isDisabled(fletxa)) break;
                await pg.click(fletxa);
                await pg.click('#primera-mira .pis-escenari', { position: { x: 5, y: 5 } });
                await pg.waitForTimeout(150);
            }
            await pg.waitForSelector('.primera-opcions', { state: 'visible', timeout: 9000 });
            return textos;
        };
        pg = await obreM('enters', 'ENTERS10', 8);
        eq(
            'comença per una de curta, i diu quantes n’hi haurà',
            `${await capcalera(pg)} · ${await diu(pg)}`,
            'Operació 1 de 8 · Comencem per una de curta.'
        );
        ok(
            'res que recordi un examen, ni cap enllaç a la resolució',
            (await res('#attempts-display')) && (await res('#score-display')) && (await res('#mira-com'))
        );
        await faEN([0]); // el signe, a la segona
        await seguent(pg);
        eq('bé, però a la segona: una altra de semblant', await diu(pg), 'Una altra de semblant.');
        eq('«Molt bé!»', await faEN(), 'Molt bé!');
        await seguent(pg);
        ok(
            'i puja: diu «una operació» o «una», mai «equació» ni «problema»',
            /^-?\(?\d+\)? [·:]/.test(await expressio()) && !/equaci|problema/.test(await diu(pg)),
            `${await expressio()} ${await diu(pg)}`
        );
        eq('no li surt', await faEN('tots'), 'Aquesta, mirem-la.');
        await seguent(pg);
        ok('mentre mira la pissarra, l’operació no es veu', (await res('#expression-box')) && (await res('.en-fets')));
        const signe = await frasesPissarra();
        ok(
            'la pissarra explica el signe, sense haver de demanar més detall',
            signe.some(t => /^Signes (iguals|diferents): el resultat és/.test(t)) && (await res('.pis-detall-boto')),
            signe.join(' · ')
        );
        await tria(pg, 'encaraNo');
        ok(
            '«Encara no ho veig clar»: una a mitges, amb el signe ja dit; en fa el valor',
            /^Signes (iguals|diferents): el resultat és/.test((await fets()).join()) &&
                (await pg.isVisible('#step-value')) &&
                (await res('#step-sign')) &&
                (await pg.isVisible('#customKeyboard')),
            (await fets()).join()
        );
        await faEN();
        await seguent(pg);
        eq('després, una de sencera', await diu(pg), 'Ara, una de sencera.');
        await faEN();
        await seguent(pg);
        await faEN();
        await seguent(pg);
        const [tres] = await fets();
        ok('dues bé: puja a les combinades', /^−?\d+ [−+] \d+ [·:]/.test(tres), tres);
        eq('la setena operació, de vuit: ja toca acabar, a mitges', await capcalera(pg), 'Operació 7 de 8');
        await pg.close();

        pg = await obreM('enters', 'ENTERS11', 8);
        for (let i = 0; i < 2; i++) {
            await faEN();
            await seguent(pg);
        }
        await pasEN(false);
        await pg.waitForTimeout(150);
        await pg.click('[data-diu="costava"]');
        ok(
            'mentre un error compta, les frases no fan res',
            (await pg.isVisible('#expression-box')) && (await res('#primera-mira'))
        );
        await pg.waitForTimeout(1300);
        ok(
            'triar primer la suma: diu que hi ha una prioritat',
            (await pg.innerText('#op-instruction')).includes('prioritat')
        );
        eq('un altre error a la mateixa operació, i «Mira com es fa»', await faEN('tots'), 'Aquesta, mirem-la.');
        ok('… sense cap consigna antiga', !(await pg.innerText('#op-instruction')));
        await seguent(pg);
        const primer = await frasesPissarra();
        ok(
            'la pissarra diu quina va primer',
            /^Primer, la (multiplicació|divisió): /.test(primer[1]),
            primer.join(' · ')
        );
        await tria(pg, 'clar');
        eq('acabada amb dos errors, un a cada operació: li ha sortit', await faEN([1, 3]), 'Molt bé!');
        await seguent(pg);
        ok(
            '… però com que ja l’hi havien explicat, un pas enrere',
            /^-?\(?\d+\)? [·:]/.test(await expressio()),
            await expressio()
        );
        await faEN();
        await pg.close();
        pg = await obreM('enters', 'ENTERS11', 8);
        eq(
            'es tanca i es torna a obrir: continua',
            await diu(pg),
            "Aquesta la fem a mitges: l'últim pas et toca a tu."
        );
        const escrites = await fets();
        const queda = await expressio();
        ok(
            'l’operació tal com era, la primera ja feta i el que en queda',
            escrites.length === 2 && /^Primer, la /.test(escrites[1]) && /^-?\d+ [-+] \(?-?\d+\)?$/.test(queda),
            `${escrites.join(' · ')} → ${queda}`
        );
        eq('… i s’acaba quan toca', await faEN(), 'Molt bé!');
        await seguent(pg);
        eq(
            'un tros més llarg: sencera',
            [await diu(pg), (await fets()).length].join(),
            'Ara et deixo un tros més llarg.,0'
        );
        eq('… i ja està', await faEN(), 'Ja està, gràcies! No cal fer-ne més.');
        const den = await pg.evaluate(() => import('/js/guia.js').then(m => m.dadesRetorn()));
        eq(
            'el que rep la Maryam: cinc passos',
            [den.act, den.primera.lloc, den.primera.passos.join(' ')].join(' · '),
            'enters · 3 · surt surt treball nose nose'
        );
        eq(
            '… i les preguntes, sense les dues a mitges, amb quantes vegades s’ha equivocat',
            den.preguntes.map(p => `${p.nivell}${p.encert ? '✓' : '✗'}${p.intents}`).join(' '),
            '1✓1 2✓1 3✗2 3✓3 2✓1'
        );
        ok('… i l’error de prioritat', den.preguntes[2].errors.includes('PRIORITAT'));
        await pg.close();

        pg = await obreM('enters', 'ENTERS12', 8);
        await pg.click('[data-diu="costava"]');
        const recta = await frasesPissarra();
        const salt = await pg.$eval('#primera-mira .jp-en-salt', e => getComputedStyle(e).stroke);
        ok(
            'una suma: la recta numèrica, i el salt es veu (css/pissarra-figures.css)',
            recta.some(t => t.startsWith('A la recta numèrica')) && /^rgb/.test(salt),
            `${salt} · ${recta.join(' · ')}`
        );
        await pg.close();

        suite('11. Equacions de 2n grau');
        /** Un pas del joc de passos: les caselles, o l'opció. */
        const pasSG = be =>
            pg.evaluate(async be => {
                const F = await import('/js/equacions-segon-grau/primera-families.js');
                const vista = document.querySelector('.jp-original annotation').textContent;
                const num = /Pas (\d+) de/i.exec(document.getElementById('jp-comptador').textContent)[1];
                for (let f = 0; f < F.FAMILIES.length; f++)
                    for (let p = 1; p <= F.PASSOS; p++) {
                        const q = F.equacio(f, p);
                        if (q.tex !== vista) continue;
                        const pas = q.passos[num - 1];
                        if (pas.camps.tria) {
                            const i = pas.opcions.findIndex(o => o[0] === pas.solucio.tria);
                            const bs = document.querySelectorAll('#jp-opcions button');
                            return bs[be ? i : (i + 1) % bs.length].click();
                        }
                        for (const c of document.querySelectorAll('#jp-plantilla input'))
                            c.value = String(pas.solucio[c.dataset.nom] + (be ? 0 : 1));
                        return window.checkCurrentCell();
                    }
                throw new Error(`cap equació com ${vista}`);
            }, be);
        const faSG = errors => faM(pasSG, errors);
        const equacio = () => pg.$eval('.jp-original annotation', e => e.textContent.replace(/\s/g, ''));
        pg = await obreM('equacions-segon-grau', 'SEGONG01', 6);
        eq(
            'comença per una de curta, i diu quantes n’hi haurà',
            `${await capcalera(pg)} · ${await diu(pg)}`,
            'Equació 1 de 6 · Comencem per una de curta.'
        );
        ok(
            'res que recordi un examen, ni el subtítol, ni cap enllaç a la resolució',
            (await res('#attempts-display')) &&
                (await res('#score-display')) &&
                (await res('.subtitle')) &&
                !(await pg.$('.jp-enllac'))
        );
        const vistesSG = [];
        for (let i = 0; i < 4; i++) {
            if (i) await seguent(pg);
            vistesSG.push(await equacio());
            await faSG();
        }
        ok(
            'les quatre, cada una l’anterior amb una cosa més',
            /^\d?x\^\{2\}-\d+=0$/.test(vistesSG[0]) &&
                /^x\^\{2\}[-+]\d+x=0$/.test(vistesSG[1]) &&
                /^x\^\{2\}[-+]\d+x[-+]\d+=0$/.test(vistesSG[2]) &&
                vistesSG[2].startsWith(vistesSG[1].slice(0, -2)) &&
                !vistesSG[3].endsWith('=0'),
            vistesSG.join(' · ')
        );
        eq('totes bé: s’acaba', await pg.innerText('.franja-titol'), 'Ja està, gràcies! No cal fer-ne més.');
        const dsg = await pg.evaluate(() => import('/js/guia.js').then(m => m.dadesRetorn().primera));
        eq('el que rep la Maryam: quatre passos', `${dsg.lloc} · ${dsg.passos.join(' ')}`, '5 · surt surt surt surt');
        await pg.close();

        pg = await obreM('equacions-segon-grau', 'SEGONG02', 6);
        for (let i = 0; i < 2; i++) {
            await faSG();
            await seguent(pg);
        }
        const files = await pg.$$eval('#jp-plantilla > *', trossos => {
            const mig = e => e.getBoundingClientRect().top + e.getBoundingClientRect().height / 2;
            return trossos.filter(e => Math.abs(mig(e) - mig(trossos[0])) > 10).length;
        });
        eq('els tres coeficients, en una sola fila: cap casella no queda lluny de la seva lletra', files, 0);
        eq('una de completa, amb un error en dos dels passos: li ha sortit', await faSG([1, 3]), 'Molt bé!');
        await seguent(pg);
        eq('… i en fa una altra de semblant', await diu(pg), 'Una altra de semblant.');
        eq('no li surt', await faSG('tots'), 'Aquesta, mirem-la.');
        await seguent(pg);
        await miraLaPissarra(pg);
        const sols = await darreraLinia(pg);
        ok('la pissarra arriba a la segona solució, i es veu', sols.esVeu && /^x2\u200b?=/.test(sols.text), sols.text);
        await tria(pg, 'clar');
        const alcades = await pg.evaluate(() => {
            const r = s => document.querySelector(s).getBoundingClientRect();
            return {
                fets: document.querySelectorAll('.jp-esv-exemple').length,
                camps: document.querySelectorAll('#jp-plantilla input').length,
                numero: r('#lvl-display').top >= 0,
                teclat: r('#customKeyboard').bottom <= innerHeight + 1,
                casella: r('#jp-plantilla input').top > r('.header-info').bottom,
            };
        });
        eq(
            'la cinquena, de sis: a mitges, amb tot fet menys les solucions, i hi cap',
            `${await capcalera(pg)} ${JSON.stringify(alcades)}`,
            'Equació 5 de 6 {"fets":4,"camps":2,"numero":true,"teclat":true,"casella":true}'
        );
        eq('… i s’ha acabat', await faSG(), 'Ja està, gràcies! No cal fer-ne més.');
        const dsg2 = await pg.evaluate(() => import('/js/guia.js').then(m => m.dadesRetorn()));
        eq(
            'ha de treballar a les completes',
            `${dsg2.primera.lloc} · ${dsg2.primera.passos.join(' ')} · ${dsg2.preguntes.map(p => `${p.nivell}${p.encert ? '✓' : '✗'}${p.intents}`).join(' ')}`,
            '3 · surt surt treball nose · 1✓1 2✓1 3✓3 3✗2'
        );
        ok('cap error a la consola', !errorsM.length, errorsM.slice(0, 3).join('\n      → '));
        await mobilM.close();
    } finally {
        await navegador.close();
        servidor.kill();
    }
    finish('LA PRIMERA ACTIVITAT AL NAVEGADOR');
})().catch(e => {
    console.error(e);
    process.exit(1);
});
