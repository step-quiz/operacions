/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/navegador/prova-primera-temes.js
 * ROL: «La primera activitat» (?primera=1) de sistemes, fraccions (suma i producte), potències, Pitàgores i la recta, en un
 *      mòbil i en un navegador de debò (Chromium amb Playwright). De cada tema:
 *   1. Qui ho fa tot bé: un exercici de cada pas de l'escala, i s'acaba. El que rep la Maryam, amb els seus nivells.
 *   2. Qui no se'n surt: la pissarra, al mateix lloc; un de semblant; un de més senzill, i un a mitges, amb els primers
 *      passos escrits, que s'acaba.
 *   3. Hi caben: ni l'exercici ni el teclat no surten de la pantalla, i el que diu la Maryam es veu sempre.
 *   I a part: a la recta, l'OK per dibuixar-la; a sistemes, l'avís dels factors també compta com un intent, i no cal girar
 *   el mòbil; a fraccions, no hi ha la casella de la fracció irreductible.
 *   La història comuna a tots els temes (les frases, tancar i tornar a obrir…) és a prova-primera.js.
 *   Per saber quin exercici es veu, s'afegeix una línia als mòduls de la pàgina quan el navegador els demana.
 * ÚS: node tests/navegador/prova-primera-temes.js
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
const PORT = 8700 + Math.floor(Math.random() * 90);
const BASE = `http://localhost:${PORT}`;

const PAS = 'window.__t = () => ({ p: currentProblem, i: currentStepIdx, r: selectedRepte });';
const FRACCIONS = {
    modul: 'js/fraccions/fraccions.js',
    guaita: 'window.__t = () => ({ n1, d1, n2, d2, op, userDen, userNum1, userNum2, unsimpResN, unsimpResD });',
};
const TEMES = {
    suma: { ...FRACCIONS, adreca: 'fraccions.html?tipus=suma', passos: 3, nivells: 3, comenca: 'Operació 1 de 9' },
    producte: {
        ...FRACCIONS,
        adreca: 'fraccions.html?tipus=producte',
        passos: 2,
        nivells: 1,
        comenca: 'Operació 1 de 9',
    },
    potencies: {
        modul: 'js/potencies/potencies.js',
        guaita: PAS,
        adreca: 'potencies.html?',
        passos: 5,
        comenca: 'Exercici 1 de 9',
    },
    pitagores: {
        modul: 'js/triangle-rectangle/triangle-rectangle.js',
        guaita: 'window.__t = () => currentProblem;',
        adreca: 'triangle-rectangle.html?',
        passos: 3,
        comenca: 'Exercici 1 de 9',
        intents: 1,
    },
    recta: { adreca: 'recta.html?', passos: 4, comenca: 'Exercici 1 de 9' },
    sistemes: {
        modul: 'js/sistemes-equacions/sistemes-equacions.js',
        guaita: PAS,
        adreca: 'sistemes-equacions.html?',
        passos: 2,
        comenca: 'Sistema 1 de 9',
    },
};

/** Respon el que hi ha a la pantalla ara mateix: bé, o no (be = false). S'executa a la pàgina. */
async function respon([tema, be]) {
    const $ = id => document.getElementById(id);
    const boto = (bons, on) => {
        const bs = [...document.querySelectorAll(on)].filter(b => b.offsetParent);
        bs.find(b => bons(b) === be).click();
    };
    const posa = (id, v) => {
        const e = $(id);
        if (!e || !e.offsetParent || e.dataset.locked === 'true' || e.classList.contains('locked-green')) return;
        const n = Array.isArray(v) ? v[0] / v[1] : v;
        e.value = String(be ? n : 77).replace('.', ',');
    };
    const comprova = () => window.checkCurrentCell();
    if (tema === 'suma' || tema === 'producte') {
        const t = window.__t();
        const pgcd = (a, b) => (b ? pgcd(b, a % b) : Math.abs(a));
        const [f1, f2] = [t.userDen / t.d1, t.userDen / t.d2];
        posa('s1-den', (t.d1 * t.d2) / pgcd(t.d1, t.d2));
        ['s2-f1-top', 's2-f1-bot'].forEach(id => posa(id, f1));
        ['s2-f2-top', 's2-f2-bot'].forEach(id => posa(id, f2));
        posa('s2-n1', t.n1 * f1);
        posa('s2-n2', t.n2 * f2);
        posa('s3-n', t.op === '+' ? t.userNum1 + t.userNum2 : t.userNum1 - t.userNum2);
        posa('s3-d', t.userDen);
        posa('md-s1-n', t.d2);
        posa('md-s1-d', t.n2);
        posa('md-s2-n', t.unsimpResN);
        posa('md-s2-d', t.unsimpResD);
        return comprova();
    }
    if (tema === 'potencies') {
        const { p, i, r } = window.__t();
        const nou = p.passos && p.passos[i];
        const botons = '#step-btns button';
        if (r === 1 && i === 0) {
            const bo = { prod: 'Sumar', quot: 'Restar', powpow: 'Multiplicar' }[p.type];
            return boto(b => b.textContent === bo, botons);
        }
        if (r === 2 && i === 0) return boto(b => b.textContent === (p.result > 0 ? 'Positiu' : 'Negatiu'), botons);
        if (nou && nou.mena === 'tria') {
            const bo = nou.opcions.find(o => o[0] === nou.solucio)[1];
            return boto(b => b.textContent === bo, botons);
        }
        posa('step-input', nou ? nou.solucio : p.result);
        if (r === 3) {
            posa('step-input-mant', p.mantissaStr);
            posa('step-input-exp', p.exp);
        } else if (nou) {
            posa('step-input-num', nou.solucio[0]);
            posa('step-input-den', nou.solucio[1]);
            posa('step-input-mant', nou.solucio.m);
            posa('step-input-exp', nou.solucio.e);
        }
        return comprova();
    }
    if (tema === 'pitagores') {
        const net = b => b.textContent.replace(/[^\d√]/g, '');
        return boto(b => net(b) === window.__t().answer, '#value-buttons button');
    }
    if (tema === 'recta') {
        const { ara } = window.__p();
        const { pregunta } = await import('/js/recta/primera-families.js');
        const quin = /Pas (\d+) de/i.exec($('jp-comptador').textContent);
        const pas = pregunta(ara.familia, ara.pas).passos[quin ? quin[1] - 1 : 0];
        const quad = document.querySelector('.jp-quadricula');
        if (quad) {
            const [m, n] = pas.solucio.p.recta;
            for (const x of [0, 1]) {
                const svg = quad.querySelector('svg');
                const [L, u, M] = ['limit', 'u', 'marge'].map(k => Number(svg.dataset[k]));
                const pt = svg.createSVGPoint();
                [pt.x, pt.y] = [(x + L + M) * u, (L + M - (m * x + n + (be ? 0 : 1))) * u];
                const { x: clientX, y: clientY } = pt.matrixTransform(svg.getScreenCTM());
                quad.dispatchEvent(new MouseEvent('click', { clientX, clientY, bubbles: true }));
            }
            return $('jp-ok').click();
        }
        const ja = {};
        for (const e of document.querySelectorAll('#jp-plantilla input')) {
            const v = pas.solucio[e.dataset.nom];
            const den = ja[e.dataset.nom];
            ja[e.dataset.nom] = true;
            const bo = !Array.isArray(v) ? v : !den ? v[0] : v[1] === 1 ? '' : v[1];
            e.value = String(be || den ? bo : 77);
        }
        return comprova();
    }
    // sistemes
    const { p, i, r } = window.__t();
    if (r === 2) {
        const [f1, f2] = p.elimEq === 1 ? [p.factor, 1] : [1, p.factor];
        const x = p.elimVar === 'x';
        posa('fac-1', f1);
        posa('fac-2', f2);
        posa('sum-alt', x ? f1 * p.b1 + f2 * p.b2 : f1 * p.a1 + f2 * p.a2);
        posa('sum-c', f1 * p.c1 + f2 * p.c2);
        posa('sum-sol', x ? p.y0 : p.x0);
        posa('sol-elim', x ? p.x0 : p.y0);
        return comprova();
    }
    if (i === 0) return boto(b => b.textContent.includes(`(${p.isoEq}a)`), '#step-btns button, #step-schema button');
    if (i === 1) return boto(b => b.textContent.trim().startsWith(p.isoVar), '#step-btns button, #step-schema button');
    const x = p.isoVar === 'x';
    const eqs = [
        [p.a1, p.b1, p.c1],
        [p.a2, p.b2, p.c2],
    ];
    const [aqui, laltra] = p.isoEq === 1 ? eqs : [eqs[1], eqs[0]];
    const [seu, altre] = x ? [0, 1] : [1, 0];
    const [m, n] = [-aqui[altre] / aqui[seu], aqui[2] / aqui[seu]];
    ['iso-coef', 'sub-coef'].forEach(id => posa(id, m));
    ['iso-const', 'sub-const'].forEach(id => posa(id, n));
    posa('exp-coef', laltra[seu] * m);
    posa('exp-const', laltra[seu] * n);
    posa('sol-res', x ? p.y0 : p.x0);
    posa('sol-var2', x ? p.x0 : p.y0);
    return comprova();
}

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
        const ctx = await navegador.newContext({
            viewport: { width: 390, height: 760 },
            isMobile: true,
            hasTouch: true,
            reducedMotion: 'reduce',
        });
        await ctx.route('**/*.js', async ruta => {
            const url = ruta.request().url();
            const t = Object.values(TEMES).find(x => x.modul && url.includes(x.modul));
            const mes = url.includes('js/primera/pantalla.js')
                ? 'window.__p = () => ({ ara, mostra: estat && estat.mostra });'
                : t && t.guaita;
            if (!mes) return ruta.continue();
            const resposta = await ruta.fetch();
            return ruta.fulfill({ response: resposta, body: `${await resposta.text()}\n${mes}\n` });
        });
        const obre = async (tema, tk) => {
            const t = TEMES[tema];
            const pg = await ctx.newPage();
            pg.on('pageerror', e => errors.push(`${tema}: ${e}`));
            pg.on('console', m => m.type() === 'error' && errors.push(`${tema}: ${m.text()}`));
            await pg.goto(
                `${BASE}/${t.adreca}&primera=1&totaloperations=9&totalsessions=1&maxintents=${t.intents || 2}&guia=${tk}`
            );
            await pg.waitForSelector('#primera-diu', { state: 'attached', timeout: 10000 });
            await pg.waitForTimeout(400);
            return pg;
        };
        const capcalera = async pg => `${await pg.innerText('#lvl-display')} · ${await pg.innerText('#primera-diu')}`;
        const mostra = pg => pg.evaluate(() => window.__p().mostra);
        const talls = [];
        const hiCap = async (pg, tema) => {
            const m = await pg.evaluate(() => {
                const r = s => {
                    const e = document.querySelector(s);
                    return e && e.offsetParent ? e.getBoundingClientRect() : null;
                };
                const [diu, casella] = [r('#primera-diu'), r('.kb-active-input')];
                return {
                    diu: diu && diu.top >= 0,
                    ample: document.documentElement.scrollWidth <= window.innerWidth,
                    casella: !casella || (casella.top >= diu.bottom && casella.bottom <= window.innerHeight),
                };
            });
            if (!m.diu || !m.ample || !m.casella) talls.push(`${tema} ${JSON.stringify(m)}`);
        };
        /** Fa l'exercici: bé, o malament fins que s'acaba. */
        const fa = async (pg, tema, be) => {
            for (let i = 0; i < 16; i++) {
                await pg.waitForTimeout(700);
                if (await pg.$('.franja-final')) return;
                await hiCap(pg, tema);
                await pg.evaluate(respon, [tema, be]);
            }
            throw new Error(`${tema}: l'exercici no s'acaba`);
        };
        const seguent = async pg => {
            await pg.click('.franja-final .btn-next');
            await pg.waitForTimeout(400);
        };
        const fletxa = '#primera-mira button[aria-label="Pas següent"]';
        const mira = async (pg, vist) => {
            await pg.waitForSelector(fletxa, { timeout: 15000 });
            let n = 0;
            for (; n < 25 && !(await pg.isDisabled(fletxa)); n++) {
                await pg.click(fletxa);
                await pg.click('#primera-mira .pis-escenari', { position: { x: 5, y: 5 } });
                await pg.waitForTimeout(120);
            }
            await pg.waitForSelector('.primera-opcions', { state: 'visible', timeout: 9000 });
            await pg.waitForTimeout(500);
            await pg.click(`[data-vist="${vist}"]`);
            await pg.waitForTimeout(400);
            return n;
        };
        const rep = (pg, tk) =>
            pg.evaluate(k => {
                const c = document.querySelector('.franja-final a, .btn-torna, a[href*="codi="]');
                const g = JSON.parse(localStorage.getItem(`guia:progres:${k}`));
                return { fets: g.primera.length, preguntes: g.guia.preguntes.map(q => q.nivell), torna: !!c };
            }, tk);

        for (const [tema, t] of Object.entries(TEMES)) {
            suite(`${tema}: qui ho fa tot bé`);
            let pg = await obre(tema, 'TEMES001');
            const inici = await capcalera(pg);
            ok('diu quants n’hi haurà i comença', inici.startsWith(`${t.comenca} · Comencem per aquest`), inici);
            ok(
                'hi ha les dues frases, i ni punts, ni intents, ni «Mira com es resol»',
                (await pg.isVisible('[data-diu="facil"]')) &&
                    (await pg.isVisible('[data-diu="costava"]')) &&
                    !(await pg.isVisible('#score-display')) &&
                    !(await pg.isVisible('#attempts-display')) &&
                    !(await pg.isVisible('#mira-com').catch(() => false))
            );
            const passos = [];
            for (let i = 0; i < t.passos; i++) {
                passos.push((await mostra(pg)).pas);
                await fa(pg, tema, true);
                if (i < t.passos - 1) await seguent(pg);
            }
            eq(
                'un de cada pas, de menys a més',
                passos.join(),
                Array.from({ length: t.passos }, (_, i) => i + 1).join()
            );
            const final = (await pg.innerText('.franja-final')).replace(/\s+/g, ' ');
            ok('i s’acaba', /Ja està, gràcies!/.test(final) && /Torna a la Maryam/i.test(final), final);
            const { preguntes } = await rep(pg, 'TEMES001');
            eq('la Maryam rep una pregunta de cada pas', preguntes.length, t.passos);
            await pg.close();

            suite(`${tema}: qui no se’n surt`);
            pg = await obre(tema, 'TEMES002');
            await fa(pg, tema, true);
            await seguent(pg);
            await fa(pg, tema, false);
            const franja = await pg.innerText('.franja-final');
            ok('no li surt: li proposa mirar com es resol', /Mira, pas a pas, com es resol/.test(franja), franja);
            await seguent(pg);
            eq('la pissarra, al mateix lloc', (await mostra(pg)).tipus, 'pissarra');
            const panell = tema === 'recta' ? '#jp-plantilla' : '#resolution-panel';
            ok('i mentre la mira, l’exercici no hi és', !(await pg.isVisible(panell)));
            ok('la pissarra té passos', (await mira(pg, 'clar')) >= 1);
            eq('un de semblant', (await mostra(pg)).com, 'semblant');
            await fa(pg, tema, false);
            await seguent(pg);
            eq('un de més senzill', (await mostra(pg)).com, 'enrere');
            await fa(pg, tema, true);
            await seguent(pg);
            let m = await mostra(pg);
            eq('i un a mitges', `${m.tipus} ${m.pas}`, 'mitges 2');
            const escrits = await pg.evaluate(() =>
                [...document.querySelectorAll('.primera-fets, .jp-linia')]
                    .map(e => e.textContent.trim())
                    .filter(Boolean)
            );
            ok('amb els primers passos escrits', escrits.length > 0, escrits.join(' · '));
            ok('sense les dues frases', !(await pg.isVisible('[data-diu="facil"]')));
            await fa(pg, tema, true);
            m = await rep(pg, 'TEMES002');
            ok('s’acaba, i a mitges no compta com a pregunta', m.preguntes.length === 4, String(m.preguntes.length));
            await pg.close();
        }

        suite('El que té de propi cada tema');
        let pg = await obre('recta', 'TEMES003');
        await fa(pg, 'recta', true);
        await seguent(pg);
        await pg.evaluate(respon, ['recta', true]);
        await pg.waitForTimeout(600);
        ok('la recta: per dibuixar-la, hi ha l’OK (no hi ha teclat)', await pg.isVisible('#jp-ok'));
        await pg.close();
        pg = await obre('sistemes', 'TEMES004');
        ok('sistemes: no cal girar el mòbil', !(await pg.isVisible('#portrait-block')));
        await fa(pg, 'sistemes', true);
        await seguent(pg);
        const malament = async () => {
            await pg.evaluate(respon, ['sistemes', false]); // (la tecla → passa primer a l'altra casella)
            await pg.waitForTimeout(600);
        };
        await malament();
        await malament();
        const avis = await pg.innerText('#step-feedback');
        await malament();
        ok(
            'sistemes: els factors que no van bé diuen què mirar, i al segon cop s’acaba',
            /factors/.test(avis) && !!(await pg.$('.franja-final')),
            avis
        );
        await pg.close();
        pg = await obre('potencies', 'TEMES006');
        await fa(pg, 'potencies', true);
        await seguent(pg);
        await pg.evaluate(respon, ['potencies', false]);
        await pg.waitForTimeout(600);
        const signe = await pg.innerText('#step-feedback');
        await hiCap(pg, 'potencies, el signe');
        await fa(pg, 'potencies', true);
        ok(
            'potències: el signe té un sol intent; es diu quin és i per què, i l’exercici s’acaba però no li ha sortit',
            /^No és .+: el resultat és (positiu|negatiu)\.$/.test(signe) &&
                /Mira, pas a pas, com es resol/.test(await pg.innerText('.franja-final')),
            signe
        );
        await pg.close();
        pg = await obre('suma', 'TEMES005');
        ok('fraccions: no hi ha la casella de la fracció irreductible', !(await pg.isVisible('#irreducible-toggle')));
        await pg.close();
        eq('en un mòbil, hi cap: el que diu la Maryam i la casella on s’escriu es veuen sempre', talls.join(' · '), '');
        eq('cap error a la consola', errors.join(' · '), '');
    } finally {
        await navegador.close();
        servidor.kill();
    }
    finish('LA PRIMERA ACTIVITAT, ELS ALTRES TEMES');
})().catch(e => {
    console.error(e);
    process.exit(1);
});
