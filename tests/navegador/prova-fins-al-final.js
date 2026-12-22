/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/navegador/prova-fins-al-final.js
 * ROL: Activitats que no tenen els càlculs en un mòdul a part, jugades en un navegador de debò fins a la
 *      pantalla final, amb els errors que l'auditoria del 21/12/2026 hi va trobar:
 *        1. Gràfiques (Batxillerat): final de sessió i 10 − 2 punts per error.
 *        2. Matrius i rectes: «1/2» no es llegeix com a 1, i permutar files no dona la matriu per acabada.
 *        3. Nombres decimals: 4,399 no és 4,40; els tres primers nivells fins al final, i el quart s'obre.
 *        4. Proporció directa: «3,5» i «3.5» donen la mateixa pista, sense gastar cap intent.
 *        5. Amb 8 intents, encertar després de 5 errors no és «Intents esgotats».
 *        6. Teclat: Enter sobre la icona d'inici i sobre «Codi» els obre.
 *        7. Ruffini: triar de pressa (un altre candidat, doble clic, sense «Següent pas») no trenca la taula.
 *        8. Gots i fitxes i «Ordenar nombres enters»: la pista sense la resposta i l'avís que dura.
 *        9. Sense intents, la franja diu la solució (i a la prova de nivell, no).
 * - Si Playwright no hi és (p. ex. a tests.yml), la prova s'omet i no falla.
 * ÚS: node tests/navegador/prova-fins-al-final.js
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
    const errorsJs = [];
    const obre = async adreca => {
        const p = await navegador.newPage({ viewport: { width: 1366, height: 768 } });
        p.on('pageerror', e => errorsJs.push(`${adreca}: ${e}`));
        await p.goto(`${BASE}/${adreca}`);
        await p.waitForTimeout(450);
        return p;
    };
    const net = t => t.replace(/\s+/g, ' ').trim();
    const text = async (p, sel) => net(await p.innerText(sel));
    const intents = async p => Number((await text(p, '#attempts-display')).replace(/\D/g, ''));
    const cents = t => Math.round(parseFloat(t.replace(/[^\d,.]/g, '').replace(',', '.')) * 100);
    const euros = c => (c / 100).toFixed(2).replace('.', ',');

    try {
        suite('1. Les dues activitats de gràfiques acaben, i compten els errors');
        for (const [adreca, pas1, pas2] of [
            ['grafica-funcio-i-derivada.html', '#step-1 .btn-option', '#justification-options .btn-option'],
            ['grafica-i-funcio.html', '#type-options .btn-option', '#formula-options .btn-option'],
        ]) {
            const p = await obre(adreca);
            let punts = 0;
            for (let q = 0; q < 5; q++) {
                let errors = 0;
                for (let k = 0; k < 4; k++) {
                    await (await p.$$(pas1))[k].click();
                    await p.waitForTimeout(820);
                    if (await p.$eval('#step-2', e => e.classList.contains('active'))) break;
                    errors++;
                }
                for (let k = 0; k < 4; k++) {
                    await (await p.$$(pas2))[k].click();
                    await p.waitForTimeout(80);
                    if (await p.$('#btn-next')) break;
                    errors++;
                }
                punts += Math.max(0, 10 - 2 * errors);
                await p.click('#btn-next');
                await p.waitForTimeout(150);
            }
            const final = await text(p, '#end-screen');
            ok(`${adreca}: pantalla final amb ${punts} punts de 50`, final.includes(`${punts} punts de 50`), final);
            await p.close();
        }

        suite('2. Matrius i rectes');
        {
            const p = await obre('esglaonar-matriu.html');
            await p.selectOption('#sizeSelect', '3');
            await p.selectOption('#originSelect', 'manual');
            await p.waitForTimeout(150); // la pàgina posa el cursor a la primera casella al cap de 50 ms
            const posa = async v => {
                const caselles = await p.$$('.manual-cell');
                for (let i = 0; i < 9; i++) await caselles[i].fill(v[i]);
                await p.click('#mainBtn');
                await p.waitForTimeout(200);
            };
            await posa(['1', '1/2', '1', '2', '0,5', '3', '3', '7', '8']);
            ok('esglaonar: 1/2 i 0,5 → «Escriu nombres enters»', /enters/.test(await text(p, '#feedback')));
            await posa(['1', '2', '1', '2', '5', '3', '3', '7', '8']);
            const opera = async (a, b, fila) => {
                await p.fill('#cLeft', a);
                await p.fill('#cRight', b);
                for (let j = 0; j < 3; j++) await p.fill(`#r${j}`, fila[j]);
                await p.click('#mainBtn');
                await p.waitForTimeout(1200);
            };
            const permuta = async () => {
                await p.selectOption('#orderSelect', 'swap');
                await p.click('text=Aplicar permutació');
                await p.waitForTimeout(1450);
            };
            await opera('-2', '1', ['0', '1', '1']);
            await opera('-3', '1', ['0', '1', '5']);
            await permuta();
            ok(
                'permutar a mig fer: la matriu no es dona per esglaonada, i surt la pista',
                !(await text(p, '#sideAction')).includes('esglaonada') && /permuta/.test(await text(p, '#feedback'))
            );
            await permuta();
            await opera('-1', '1', ['0', '0', '4']);
            ok('al final sí que ho és', (await text(p, '#sideAction')).includes('Matriu ja esglaonada'));
            await p.close();
        }
        {
            const p = await obre('inversa-matriu.html');
            await p.fill('#detInput', '1/2');
            await p.keyboard.press('Enter');
            ok('inversa: un determinant 1/2 → «Escriu nombres enters»', /enters/.test(await text(p, '#feedback')));
            await p.close();
        }
        for (let k = 0, feta = false; k < 40 && !feta; k++) {
            const p = await obre('rectes-plans.html');
            const m = (await text(p, 'body'))
                .replace(/−/g, '-')
                .match(/\(x, y, z\) = \((-?\d+), (-?\d+), (-?\d+)\) \+ λ\((-?\d+), (-?\d+), (-?\d+)\)/);
            // Cal un vector amb un nombre senar i un de parell: la meitat té fraccions que parseFloat llegia malament
            const v = m && m.slice(4, 7).map(Number);
            if (v && v.some(x => x % 2) && v.some(x => x && x % 2 === 0)) {
                feta = true;
                await p.selectOption('#target-format', 'vectorial');
                await p.waitForTimeout(150);
                for (let i = 0; i < 3; i++) {
                    await p.fill(`#vp${i + 1}`, m[i + 1]);
                    await p.fill(`#vv${i + 1}`, `${v[i]}/2`);
                }
                await p.click('#btn-check');
                await p.waitForTimeout(150);
                ok(`rectes: la meitat del vector (${v}) també és vector director`, await p.isVisible('#btn-next'));
            }
            await p.close();
        }

        suite('3. Nombres decimals');
        for (const nivell of [1, 2, 3]) {
            const p = await obre(`decimals.html?nivell=${nivell}&totaloperations=2&totalsessions=1&maxintents=8`);
            for (let q = 0; q < 2; q++) {
                const total = (await p.$$eval('.product-price', t => t.map(e => e.innerText)))
                    .map(cents)
                    .reduce((a, b) => a + b, 0);
                const escriu = async t => {
                    await p.fill('#value-input', t);
                    await p.click('#btn-submit-val');
                    await p.waitForTimeout(650);
                };
                if (nivell > 1) {
                    if (q === 0) {
                        const abans = await intents(p);
                        await escriu(`${euros(total - 1)}9`);
                        ok(
                            `nivell ${nivell}: ${euros(total - 1)}9 no és ${euros(total)}`,
                            (await intents(p)) === abans - 1
                        );
                    }
                    await escriu(`${euros(total)}0`); // un zero de més no canvia el nombre
                }
                let paga;
                if (nivell === 3) {
                    const bitllets = await p.$$eval('.bill-option-btn', t => t.map(b => Number(b.dataset.bill) * 100));
                    paga = Math.min(...bitllets.filter(b => b >= total));
                    await p.click(`.bill-option-btn[data-bill="${paga / 100}"]`);
                    await p.waitForTimeout(650);
                }
                paga ??= cents((await text(p, 'body')).match(/Pagues amb ([\d,]+) €/)[1]);
                await escriu(euros(paga - total));
                await p.click('#btn-next');
                await p.waitForTimeout(300);
            }
            const final = await text(p, 'body');
            ok(`nivell ${nivell}: s'arriba al final amb nota`, /\/ 10/.test(final), final.slice(0, 160));
            await p.close();
        }
        {
            const p = await obre('decimals.html?nivell=4');
            ok('el nivell 4 s’obre, amb quantitats', (await p.$$('.product-price')).length >= 2);
            await p.close();
        }

        suite('4. Proporció directa');
        {
            const p = await obre('proporciodirecta.html?nivell=1&maxintents=6');
            const abans = await intents(p);
            for (const t of ['3,5', '3.5']) {
                await p.fill('#value-input', t);
                await p.click('#btn-submit-val');
                await p.waitForTimeout(400);
                const pista = (await text(p, '#resolution-panel')).includes('Escriu un nombre enter, sense decimals.');
                ok(`«${t}»: la pista, i cap intent gastat`, pista && (await intents(p)) === abans);
            }
            await p.close();
        }

        suite('5. Encertar després de cinc errors');
        {
            const p = await obre('enters-ordenar.html?maxintents=8&totaloperations=2');
            const [a, b] = await p.$$eval('#expression-box .token-num', t =>
                t.map(e => parseInt(e.innerText.replace(/[()]/g, ''), 10))
            );
            const prem = async signe => {
                for (const x of await p.$$('#step-repte1 button'))
                    if ((await x.innerText()).trim() === signe) await x.click();
            };
            for (let i = 0; i < 5; i++) {
                await prem(a < b ? '>' : '<');
                await p.waitForTimeout(1150);
            }
            await prem(a < b ? '<' : '>');
            await p.waitForTimeout(400);
            const franja = await text(p, '.franja-final');
            ok(
                'la franja diu «Exercici acabat · 0 punts», no «Intents esgotats»',
                /Exercici acabat.*0 punts/.test(franja),
                franja
            );
            await p.close();
        }

        suite('6. Enter sobre un enllaç o un botó');
        for (const adreca of [
            'equacions.html',
            'potencies.html?repte=3',
            'radicals.html?repte=extreure',
            'percentatges.html',
        ]) {
            const p = await obre(adreca);
            const abans = await intents(p);
            await p.focus('#codi-icona');
            await p.keyboard.press('Enter');
            await p.waitForTimeout(300);
            const codi = Boolean(await p.$('.codi-finestra'));
            await p.keyboard.press('Escape');
            const igual = (await intents(p)) === abans;
            await p.focus('.home-icon-link');
            await p.keyboard.press('Enter');
            await p.waitForTimeout(900);
            const inici = /\/(index(\.html)?)?$/.test(new URL(p.url()).pathname);
            ok(
                `${adreca}: s'obren «Codi» i l'inici, i no es gasta cap intent`,
                codi && inici && igual,
                JSON.stringify({ codi, inici, igual })
            );
            await p.close();
        }
        suite('7. Ruffini, amb presses');
        {
            const comenca = async () => {
                const p = await obre('ruffini.html?grau=3&monic=1');
                const c = await p.evaluate(() => {
                    const h = document.getElementById('polyDisplay').innerHTML;
                    const net = h
                        .replace('p(x) = ', '')
                        .replace(/<sup>(\d)<\/sup>/g, '^$1')
                        .replace(/\s/g, '')
                        .replace(/−/g, '-');
                    const coefs = [0, 0, 0, 0];
                    for (const [tot, signe, n, x, e] of net.matchAll(/([+-]?)(\d*)(x(?:\^(\d))?)?/g)) {
                        if (tot) coefs[3 - (x ? Number(e || 1) : 0)] = (signe === '-' ? -1 : 1) * Number(n || 1);
                    }
                    return coefs;
                });
                const cands = await p.$$eval('.btn-candidate:not(:disabled)', t => t.map(b => Number(b.dataset.val)));
                const val = r => c.reduce((s, x) => s * r + x, 0);
                return { p, c, si: cands.filter(r => val(r) === 0), no: cands.filter(r => val(r) !== 0) };
            };
            const tria = (p, r) => p.click(`.btn-candidate[data-val="${r}"]`);
            // Omple la divisió i torna el quocient
            const omple = async (p, c, r, div = 0, fins = c.length) => {
                const q = [c[0]];
                for (let j = 1; j < Math.min(c.length, fins); j++) {
                    q.push(c[j] + r * q[j - 1]);
                    await p.waitForSelector(`#inp-${div}-${j}:not(:disabled)`, { timeout: 5000 });
                    await p.fill(`#inp-${div}-${j}`, String(q[j]));
                    await p.press(`#inp-${div}-${j}`, 'Enter');
                }
                return q.slice(0, -1);
            };
            const files = p => p.$$eval('#ruffiniTable tr', t => t.length);

            let { p, c, si, no } = await comenca();
            await tria(p, no[0]);
            await omple(p, c, no[0]);
            await p.waitForSelector('#nextStepSlot button');
            await tria(p, no[1]);
            await omple(p, c, no[1], 0, 2);
            await p.waitForTimeout(6500);
            ok(
                'descartar un candidat i triar-ne un altre de seguida: la taula nova no s’esborra',
                (await files(p)) === 3
            );
            await p.close();

            ({ p, c, si, no } = await comenca());
            await p.dblclick(`.btn-candidate[data-val="${si[0]}"]`);
            let q = await omple(p, c, si[0]);
            await p.waitForTimeout(700);
            ok(
                'doble clic en un candidat: les respostes bones es donen per bones',
                (await text(p, '#errorsCount')) === '0'
            );
            // Fins al final, triant cada arrel sense esperar «Següent pas»
            for (let div = 1; q.length > 1; div++) {
                const arrel = [...si, ...si.map(r => -r)].find(r => q.reduce((s, x) => s * r + x, 0) === 0);
                await tria(p, arrel);
                q = await omple(p, q, arrel, div);
                await p.waitForTimeout(700);
            }
            ok(
                'sense «Següent pas»: s’arriba a la factorització, amb totes les divisions a la vista',
                (await text(p, '#resultBox')).includes('Factorització completa') && (await files(p)) === 7,
                `${await files(p)} files`
            );
            await p.close();
        }

        suite('8. Pistes i avisos');
        {
            for (const nivell of [2, 3]) {
                const p = await obre(`gots-fitxes.html?nivell=${nivell}`);
                await p.fill('#answer-input', '99');
                await p.keyboard.press('Enter');
                await p.waitForTimeout(200);
                const pista = await text(p, '#feedback-area');
                ok(
                    `Gots i fitxes, nivell ${nivell}: la primera pista no porta cap nombre`,
                    /Mira/.test(pista) && !/\d/.test(pista),
                    pista
                );
                await p.close();
            }
            const p = await obre('enters-ordenar.html?totaloperations=3');
            const [a, b] = await p.$$eval('#expression-box .token-num', t =>
                t.map(e => parseInt(e.innerText.replace(/[()]/g, ''), 10))
            );
            for (const x of await p.$$('#step-repte1 button'))
                if ((await x.innerText()).trim() === (a < b ? '<' : '>')) await x.click();
            const seguent = async () => {
                await p.waitForSelector('.franja-final button');
                await p.click('.franja-final button');
                await p.waitForTimeout(400);
            };
            await seguent();
            const p2 = parseInt((await text(p, '#expression-box .token-num')).replace(/[()]/g, ''), 10);
            await p.fill('#value-input', String(p2 + 1));
            await p.keyboard.press('Enter');
            await seguent();
            await p.click('#btn-submit-r3');
            await p.waitForTimeout(1700);
            const avis = await text(p, '#r3-msg');
            await p.waitForTimeout(1700);
            ok(
                '«Falta encara algun nombre.» dura uns 3 segons',
                avis === 'Falta encara algun nombre.' && !(await text(p, '#r3-msg')),
                avis
            );
            await p.close();
        }
        suite('9. Quan s’acaben els intents, la franja diu la solució');
        for (const [adreca, esperat] of [
            ['equacions.html?', /x = −?\d+$/],
            ['enters.html?', /Solució: −?\d+$/],
            ['enters-ordenar.html?', /Solució: −?\d+ [<>] −?\d+$/],
            ['factoritzar.html?', /Solució: \d+[⁰¹²³⁴⁵⁶⁷⁸⁹]*( · \d+[⁰¹²³⁴⁵⁶⁷⁸⁹]*)*$/],
            ['mcd-mcm.html?', /MCD = \d+, mcm = \d+$/],
            ['triangle-rectangle.html?', /Solució: [abc] = \S+/],
            ['raons-trigonometria.html?', /Solució: (no existeix|−?[\d√/]+)$/],
            ['teorema-sin-cos.html?', /Solució: [abcABC] = \S+/],
            ['pla-cartesia.html?seccio=3a&nivell=2&', /Solució: (\dn?r?t? quadrant|[A-Z]\(−?\d, −?\d\))$/],
        ]) {
            let titol = '';
            // Es respon a l'atzar fins que una pregunta no surt bé
            for (let volta = 0; volta < 4 && !/esgotats/.test(titol); volta++) {
                const p = await obre(`${adreca}maxintents=1&totaloperations=1`);
                for (let i = 0; i < 25 && !(await p.$('.franja-titol')); i++) {
                    await p.evaluate(() => {
                        const visible = e => e.offsetParent && !e.disabled;
                        const caselles = [...document.querySelectorAll('#game-screen input[type=text]')].filter(
                            visible
                        );
                        caselles.forEach(e => (e.value = '97'));
                        if (caselles.length) return caselles[0].focus();
                        const b = [...document.querySelectorAll('#game-screen button, #game-screen .token-op')].filter(
                            e => visible(e) && !/codi|ajuda/i.test(e.innerText + e.id)
                        );
                        if (b.length) b[Math.floor(Math.random() * b.length)].click();
                    });
                    await p.keyboard.press('Enter');
                    await p.waitForTimeout(400);
                }
                if (await p.$('.franja-titol')) titol = await text(p, '.franja-titol');
                await p.close();
            }
            ok(
                `${adreca.split('?')[0]}: «${titol}»`,
                /^Intents esgotats\. Solució: /.test(titol) && esperat.test(titol)
            );
        }
        {
            const p = await obre('equacions.html?prova=nivell&maxintents=1&totalsessions=1');
            await p.fill('#value-input', '97');
            await p.keyboard.press('Enter');
            await p.waitForTimeout(1600);
            ok('a la prova de nivell no es diu la solució', !(await text(p, '#game-screen')).includes('Solució'));
            await p.close();
        }
        ok('cap error de JavaScript', !errorsJs.length, errorsJs.join('\n      → '));
    } finally {
        await navegador.close();
        servidor.kill();
    }
    finish('ACTIVITATS FINS AL FINAL, AL NAVEGADOR');
})().catch(e => {
    console.error(e);
    process.exit(1);
});
