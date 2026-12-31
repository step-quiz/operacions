/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/percentatges/resolucio.js
 * ROL: «Resolució pas a pas» de «Percentatges» (escenari B, resolucio.html?activitat=percentatges).
 *      Decisions del David (29/11/2026, revisió «Pissarra: percentatges» i dos diàlegs; docs/pissarra/STATE.md
 *      decisió 33).
 * ARQUITECTURA:
 * - Mòdul PUR (sense DOM), exportat com a ResolucioPE. exercici(nivell): els problemes dels generadors de
 *   l'activitat (math-engine.js generaPreguntaPE, amb dades). Nivells: 1 calcular un percentatge, 2 augments
 *   i rebaixes, 3 el preu d'abans, 4 quin percentatge és, 5 percentatges encadenats.
 * - La primera fila, l'enunciat en text (HTML), amb el percentatge (cami0) i la quantitat (cami1) marcats: els
 *   nombres volen d'allà a la barra i als càlculs. La segona, una barra del 100 % (SVG): tota la barra és el
 *   100 %, la part pintada és el percentatge que es busca o que queda; als augments s'allarga. Les etiquetes
 *   (45 €, x, 80 %…) són peces amb clau.
 * - El camí llarg: una proporció, cada quantitat sobre el seu percentatge (x/20 = 45/100, x/80 = 45/100,
 *   x/100 = 36/80, 12/x = 40/100), resolta amb productes creuats (100 · x = 20 · 45) i aïllant la x. Després,
 *   la drecera: el percentatge com a decimal (20 % = 0,20, amb «Vull més detall»: 20/100) o l'índex de
 *   variació (−20 % ⇒ × 0,80), i el mateix resultat. Encadenats: només els índexs (1,20 · 0,80 = 0,96), amb
 *   un avís quan sumar els percentatges donaria un altre resultat.
 * - Amb la Maryam (revisió «Coherència» de la guia, 18/12/2026; opcions de l'adreça &signe=1|-1 i &maryam=1, aquesta
 *   només amb ?guia=): &signe tria augment o rebaixa al nivell 2; &maryam=1 fa servir els nombres de la tanda
 *   (nivell 2, sense fraccions) i diu «factor multiplicador» (TEXTOS_PE.alFactor). Al nivell 1 segueix la tanda
 *   (David, 18/12/2026: primer el resultat, després el decimal): la proporció, (12 · 30)/100, i al final
 *   «Expressa 12 % com un decimal: 0,12», la frase revisada pel David.
 * - files(ex): les files del guió amb el detall obert.
 * DEPENDÈNCIES: pissarra/formules.js, algebra/racionals.js, percentatges/math-engine.js i strings.js.
 * ============================================================================
 */
import {
    comRacional,
    producteCoef,
    quocientCoef,
    signeCoef,
    sumaCoef,
    texDecimal,
    textDecimal,
} from '../algebra/racionals.js';
import { fraccio, guio, historial, P, pintaTex } from '../pissarra/formules.js';
import { randInt } from '../utils.js';
import { generaPreguntaPE } from './math-engine.js';
import { TEXTOS_PE } from './strings.js';

export const ResolucioPE = (() => {
    const NIVELLS = Object.freeze([1, 2, 3, 4, 5]);
    const TIPUS = { 1: 'calcul', 2: 'variacio', 3: 'inversPreu', 4: 'inversPart', 5: 'encadenats' };

    function exercici(nivell = 1, opcions = {}) {
        const nv = Math.min(Math.max(Number(nivell) || 1, 1), 5);
        const maryam = String(opcions.maryam || '') === '1';
        const signe = Number(opcions.signe);
        // Els nombres: els del nivell 2 de l'activitat (al nivell 1, també els del nivell 1, que porten fraccions; amb la
        // Maryam, els de la tanda: el nivell 2)
        const nAtzar = nv === 1 ? randInt(1, 2) : nv === 5 ? 3 : 2;
        const n = maryam && nv === 1 ? 2 : nAtzar;
        const opc = signe === 1 || signe === -1 ? { signe } : {};
        for (;;) {
            const q = generaPreguntaPE(TIPUS[nv], n, opc);
            // (un percentatge amb decimals, 2,5 %, no fa la barra més clara: el generador del nivell 2 no en dona)
            return { nivell: nv, tipus: TIPUS[nv], enunciat: q.enunciat, dades: q.dades, maryam };
        }
    }

    /** El nivell de la pissarra d'una pregunta de l'activitat. */
    const nivellDe = tipus => ({ calcul: 1, variacio: 2, inversPreu: 3, inversPart: 4, encadenats: 5 })[tipus] || 1;

    // ---- NOMBRES ----
    const tx = (x, euros = false) => texDecimal(x, { minDecimals: euros ? 2 : 0 });
    const tt = (x, euros = false) => textDecimal(x, { minDecimals: euros ? 2 : 0 });
    const per = producteCoef,
        entre = quocientCoef,
        mes = sumaCoef;
    const cent = p => entre(p, 100);
    const EUR = '\\,\\text{€}';
    const PC = '\\,\\%';

    // ---- EL PINTOR: línies TeX (llistes de peces), l'enunciat (HTML) i la barra (SVG) ----
    function pinta(l, clauDe) {
        if (Array.isArray(l)) return pintaTex(l, clauDe);
        return l.pinta(clauDe);
    }
    const escapa = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    /** L'enunciat: el text del problema amb les dades marcades (peces amb clau). dades: { testimoni: [id, text, marca] }. */
    function enunciatHtml(text, dades) {
        return {
            pinta: clauDe => {
                let h = escapa(text);
                for (const [testimoni, [id, valor, marca]] of Object.entries(dades))
                    h = h.replace(
                        testimoni,
                        `<span class="pis-dada" data-k="${clauDe(id)}" data-marca="${marca}">${escapa(valor)}</span>`
                    );
                return `<p class="pis-enunciat-pe">${h}</p>`;
            },
        };
    }

    /**
     * La barra del 100 %: { ple, part, quantitats: { total, part }, nom } — ple: fins a quin percentatge arriba
     * la barra (100, o 120 en un augment); part: el percentatge pintat; les etiquetes: [id, text] (peces amb clau).
     */
    function barra({ ple = 100, part, etiquetes }) {
        return {
            pinta: clauDe => {
                const W = 360,
                    X0 = 10,
                    Y = 34,
                    H = 26;
                const escala = (W - 2 * X0) / Math.max(ple, 100);
                const x = pc => X0 + pc * escala;
                const t = (et, xx, y, cls) =>
                    et
                        ? `<text class="pis-barra-text ${cls}" data-k="${clauDe(et[0])}" x="${xx}" y="${y}" text-anchor="middle">${escapa(et[1])}</text>`
                        : '';
                const parts = [
                    `<rect class="pis-barra-fons" x="${X0}" y="${Y}" width="${x(ple) - X0}" height="${H}" rx="4"/>`,
                    // (un augment: el 100 % d'abans, ple, i el que s'hi afegeix, més clar)
                    `<rect class="pis-barra-part" x="${X0}" y="${Y}" width="${x(Math.min(part, 100)) - X0}" height="${H}" rx="4"/>`,
                    part > 100
                        ? `<rect class="pis-barra-extra" x="${x(100)}" y="${Y}" width="${x(part) - x(100)}" height="${H}" rx="4"/>`
                        : '',
                    `<line class="pis-barra-marca" x1="${x(100)}" y1="${Y - 6}" x2="${x(100)}" y2="${Y + H + 6}"/>`,
                    `<line class="pis-barra-marca" x1="${x(part)}" y1="${Y - 6}" x2="${x(part)}" y2="${Y + H + 6}"/>`,
                    // Dalt, els percentatges; a sota, les quantitats
                    t(etiquetes.pc100, x(100), Y - 10, 'pc'),
                    t(etiquetes.pcPart, x(part), Y - 10, 'pc'),
                    t(etiquetes.q100, x(100), Y + H + 20, 'q'),
                    t(etiquetes.qPart, x(part), Y + H + 20, 'q'),
                ];
                return (
                    `<svg class="pis-barra" viewBox="0 0 ${W} ${Y + H + 30}" role="img" aria-label="Barra del 100 %">` +
                    parts.join('') +
                    '</svg>'
                );
            },
        };
    }

    // ---- EL GUIÓ ----

    /** Amb la Maryam, cada frase dels passos (i dels detalls) diu «factor multiplicador». */
    function ambParaules(H, f) {
        const op = o => (o && o.detall ? { ...o, detall: D => o.detall(ambParaules(D, f)) } : o);
        return {
            ...H,
            escriu: (l, t, o) => H.escriu(l, f(t), op(o)),
            ...(H.acaba ? { acaba: (t, o) => H.acaba(f(t), o) } : {}),
        };
    }

    function guioDe(ex, oberts, nFiles) {
        const g = guio(nFiles);
        const H0 = historial(g, { prefix: 'P', pinta, oberts, objectiu: true });
        const H = ex.maryam ? ambParaules(H0, TEXTOS_PE.alFactor) : H0;
        const d = ex.dades;
        const titol = 'Llegeix el problema.';
        if (ex.tipus === 'encadenats') return (encadenats(H, ex, d, titol), g);

        // Les dades del problema, amb testimonis al text de l'enunciat
        const T = { P: '⟦P⟧', Q: '⟦Q⟧' };
        let text, dadesE;
        if (ex.tipus === 'calcul') {
            text = d.botiga
                ? TEXTOS_PE.problema.descompte({ prod: d.prod, p: T.P, q: T.Q })
                : TEXTOS_PE.problema.calcul({ p: T.P, q: T.Q });
            dadesE = { [T.P]: ['ep', tt(d.p), 'cami0'], [T.Q]: ['eq', tt(d.q, d.botiga), 'cami1'] };
        } else if (ex.tipus === 'variacio') {
            text =
                d.signe < 0
                    ? TEXTOS_PE.problema.rebaixa({ prod: d.prod, p: T.P, q: T.Q })
                    : TEXTOS_PE.problema.augment({ p: T.P, q: T.Q });
            dadesE = { [T.P]: ['ep', tt(d.p), 'cami0'], [T.Q]: ['eq', tt(d.q, true), 'cami1'] };
        } else if (ex.tipus === 'inversPreu') {
            text =
                d.signe < 0
                    ? TEXTOS_PE.problema.abansRebaixa({ prod: d.prod, p: T.P, f: T.Q })
                    : TEXTOS_PE.problema.abansAugment({ p: T.P, f: T.Q });
            dadesE = { [T.P]: ['ep', tt(d.p), 'cami0'], [T.Q]: ['eq', tt(d.f, true), 'cami1'] };
        } else {
            text = TEXTOS_PE.problema.part[d.k]({ a: T.P, t: T.Q });
            dadesE = { [T.P]: ['ep', String(d.a), 'cami0'], [T.Q]: ['eq', String(d.t), 'cami1'] };
        }
        H.escriu(enunciatHtml(text, dadesE), titol);

        const euros = ex.tipus !== 'calcul' || d.botiga;
        const u = euros ? EUR : '';
        // Els quatre nombres de la proporció: quantitat sobre percentatge, a l'esquerra la de la x
        let prop; // { x: 'dalt'|'baix', esq: [quantitat, pc], dre: [quantitat, pc], pcPart, ple, frase }
        if (ex.tipus === 'calcul') {
            prop = { qx: null, pcx: d.p, q: d.q, pc: 100, pcPart: d.p, ple: 100, resultat: d.r };
        } else if (ex.tipus === 'variacio') {
            const queda = mes(100, per(d.signe, d.p));
            prop = {
                qx: null,
                pcx: queda,
                q: d.q,
                pc: 100,
                pcPart: queda,
                ple: Math.max(100, Number(queda)),
                resultat: d.r,
            };
        } else if (ex.tipus === 'inversPreu') {
            const queda = mes(100, per(d.signe, d.p));
            prop = {
                qx: null,
                pcx: 100,
                q: d.f,
                pc: queda,
                pcPart: queda,
                ple: Math.max(100, Number(queda)),
                resultat: d.q,
            };
        } else {
            prop = { part: true, a: d.a, t: d.t, resultat: d.percent };
        }

        // 1. La barra
        const ple = prop.part ? 100 : prop.ple;
        const pcPart = prop.part
            ? Math.min(99, Math.max(1, Number(comRacional(d.percent)[0] / comRacional(d.percent)[1])))
            : Number(comRacional(prop.pcPart)[0] / comRacional(prop.pcPart)[1]);
        let etiquetes, mouB, textB;
        if (ex.tipus === 'calcul') {
            etiquetes = {
                pc100: ['b1', '100 %'],
                pcPart: ['b2', `${tt(d.p)} %`],
                q100: ['b3', `${tt(d.q, d.botiga)}${u ? ' €' : ''}`],
                qPart: ['b4', 'x'],
            };
            mouB = { b2: 'ep', b3: 'eq' };
            textB = `Dibuixa-ho: tota la barra és el $100\\,\\%$, que són $${tx(d.q)}${u}$; el $${tx(d.p)}\\,\\%$ n’és una part, $x$.`;
        } else if (ex.tipus === 'variacio') {
            const queda = prop.pcx;
            etiquetes = {
                pc100: ['b1', '100 %'],
                pcPart: ['b2', `${tt(queda)} %`],
                q100: ['b3', `${tt(d.q, true)} €`],
                qPart: ['b4', 'x'],
            };
            mouB = { b3: 'eq' };
            textB =
                d.signe < 0
                    ? `Dibuixa-ho: el preu d’abans és el $100\\,\\%$; amb la rebaixa en queda el $100\\,\\% - ${tx(d.p)}\\,\\% = ${tx(queda)}\\,\\%$, que és $x$.`
                    : `Dibuixa-ho: el preu d’abans és el $100\\,\\%$; amb la pujada, és el $100\\,\\% + ${tx(d.p)}\\,\\% = ${tx(queda)}\\,\\%$, que és $x$.`;
        } else if (ex.tipus === 'inversPreu') {
            const queda = prop.pc;
            etiquetes = {
                pc100: ['b1', '100 %'],
                pcPart: ['b2', `${tt(queda)} %`],
                q100: ['b3', 'x'],
                qPart: ['b4', `${tt(d.f, true)} €`],
            };
            mouB = { b4: 'eq' };
            textB = `Dibuixa-ho: el preu d’abans, $x$, és el $100\\,\\%$; ara és el $100\\,\\% ${d.signe < 0 ? '-' : '+'} ${tx(d.p)}\\,\\% = ${tx(queda)}\\,\\%$, que són $${tx(d.f, true)}${EUR}$.`;
        } else {
            etiquetes = {
                pc100: ['b1', '100 %'],
                pcPart: ['b2', 'x %'],
                q100: ['b3', String(d.t)],
                qPart: ['b4', String(d.a)],
            };
            mouB = { b3: 'eq', b4: 'ep' };
            textB = `Dibuixa-ho: el total, $${d.t}$, és el $100\\,\\%$; la part, $${d.a}$, n’és el $x\\,\\%$.`;
        }
        H.escriu(barra({ ple, part: pcPart, etiquetes }), textB, { mou: mouB });

        // Amb la Maryam, el nivell 1 segueix la tanda (David, 18/12/2026): primer el resultat, (12 · 30)/100, i al
        // final el decimal, 0,12 · 30 (la «drecera», amb la frase revisada pel David)

        // 2. La proporció: cada quantitat sobre el seu percentatge
        let esq, dre; // [num, den] de cada costat (peces)
        const N = (id, v) => Object.assign(P(id, typeof v === 'string' ? v : tx(v)), { valor: v });
        if (ex.tipus === 'calcul' || ex.tipus === 'variacio') {
            esq = [N('px', 'x'), N('pa', prop.pcx)];
            dre = [N('pq', d.q), N('pc', 100)];
        } else if (ex.tipus === 'inversPreu') {
            esq = [N('px', 'x'), N('pa', 100)];
            dre = [N('pq', d.f), N('pc', prop.pc)];
        } else {
            esq = [N('pq', d.a), N('px', 'x')];
            dre = [N('pa', d.t), N('pc', 100)];
        }
        const mouP = { px: 'b4' };
        if (ex.tipus === 'calcul') Object.assign(mouP, { pa: 'b2', pq: 'b3', pc: 'b1' });
        else if (ex.tipus === 'variacio') Object.assign(mouP, { pa: 'b2', pq: 'b3', pc: 'b1' });
        else if (ex.tipus === 'inversPreu') Object.assign(mouP, { px: 'b3', pa: 'b1', pq: 'b4', pc: 'b2' });
        else Object.assign(mouP, { pq: 'b4', px: 'b2', pa: 'b3', pc: 'b1' });
        const linProp = [fraccio([esq[0]], [esq[1]]), P('pi', '='), fraccio([dre[0]], [dre[1]])];
        const texF = (a, b) => `\\dfrac{${a}}{${b}}`;
        const texProp = `${texF(texDe(esq[0]), texDe(esq[1]))} = ${texF(texDe(dre[0]), texDe(dre[1]))}`;
        H.escriu(linProp, `És una proporció directa: cada quantitat sobre el seu percentatge, $${texProp}$.`, {
            mou: mouP,
        });
        // 3. Productes creuats: el numerador de cada costat pel denominador de l'altre
        const [a1, b1] = esq,
            [a2, b2] = dre;
        // (la x a l'esquerra del primer producte)
        const ambX = [a1, b2].some(p => p.id === 'px') ? [a1, b2] : [b1, a2];
        const sense = ambX[0] === a1 ? [b1, a2] : [a1, b2];
        const xP = ambX.find(p => p.id === 'px');
        const coefX = ambX.find(p => p.id !== 'px');
        const creu = [
            P('ca', texDe(coefX)),
            P('cd', '\\cdot'),
            P('cx', 'x'),
            P('ci', '='),
            P('cb', texDe(sense[0])),
            P('ce', '\\cdot'),
            P('cc', texDe(sense[1])),
        ];
        H.escriu(
            creu,
            `Multiplica en creu: $${texDe(coefX)} \\cdot x = ${texDe(sense[0])} \\cdot ${texDe(sense[1])}$.`,
            {
                mou: { ca: coefX.id, cx: xP.id, cb: sense[0].id, cc: sense[1].id },
            }
        );
        // 4. Aïlla la x
        const [vS0, vS1, vC] = [sense[0].valor, sense[1].valor, coefX.valor];
        const aillada = [
            P('ax', 'x'),
            P('ai', '='),
            fraccio([P('an', texDe(sense[0])), P('ad', '\\cdot'), P('am', texDe(sense[1]))], [P('ac', texDe(coefX))]),
        ];
        H.escriu(aillada, `Aïlla la $x$: el $${texDe(coefX)}$ que multiplica passa dividint.`, {
            mou: { ax: 'cx', an: 'cb', am: 'cc', ac: 'ca' },
        });
        // 5. El resultat
        const res = entre(per(vS0, vS1), vC);
        const unitatR = ex.tipus === 'inversPart' ? PC : u;
        const finalR = [
            P('rx', 'x'),
            P('ri', '='),
            P('rv', tx(res, !!u && ex.tipus !== 'inversPart')),
            ...(unitatR ? [P('ru', unitatR)] : []),
        ];
        H.escriu(finalR, `Calcula-ho: $x = ${tx(res, !!u && ex.tipus !== 'inversPart')}${unitatR}$.`, {
            mou: { rx: 'ax' },
            fusiona: { rv: ['an', 'ad', 'am', 'ac'] },
        });

        // 6. La drecera
        if (ex.tipus === 'calcul') {
            const dec = cent(d.p);
            const fr = comRacional(dec);
            const ambFr = d.ambFraccio;
            const texDec = ambFr ? `\\dfrac{${fr[0]}}{${fr[1]}}` : tx(dec);
            const lin1 = [
                P('dp', tx(d.p)),
                P('dq', PC),
                P('di', '='),
                ambFr ? fraccio([P('dn', String(fr[0]))], [P('dd', String(fr[1]))]) : P('dv', tx(dec)),
            ];
            H.escriu(
                lin1,
                ambFr
                    ? `Drecera: el $${tx(d.p)}\\,\\%$ és la fracció $${texDec}$.`
                    : ex.maryam
                      ? `Expressa $${tx(d.p)}\\,\\%$ com un decimal: $${tx(dec)}$ (divideix entre $100$: la coma salta dues xifres a l’esquerra).`
                      : `Drecera: el $${tx(d.p)}\\,\\%$ com a decimal, $${tx(dec)}$ (divideix entre $100$: la coma salta dues xifres a l’esquerra).`,
                {
                    mou: { dp: 'ep@6' },
                    perque: { abans: `Expressa $${tx(d.p)}\\,\\%$ com un decimal.` },
                    detall: ambFr
                        ? undefined
                        : D => {
                              D.escriu(
                                  [
                                      P('dp', tx(d.p)),
                                      P('dq', PC),
                                      P('di', '='),
                                      fraccio([P('dn', tx(d.p))], [P('dd', '100')]),
                                  ],
                                  `Per cent vol dir «entre $100$»: $${tx(d.p)}\\,\\% = \\dfrac{${tx(d.p)}}{100}$.`,
                                  { mou: { dp: 'ep@6', dn: 'ep@6' } }
                              );
                              D.acaba(
                                  `Dividir entre $100$ mou la coma dues xifres a l’esquerra: $\\dfrac{${tx(d.p)}}{100} = ${tx(dec)}$.`,
                                  { mou: { dp: 'dp', dq: 'dq', di: 'di' }, fusiona: { dv: ['dn', 'dd'] } }
                              );
                          },
                }
            );
            const vDr = ambFr ? fraccio([P('fn', String(fr[0]))], [P('fd', String(fr[1]))]) : P('fv', tx(dec));
            const lin2 = [
                vDr,
                P('fp', '\\cdot'),
                P('fq', tx(d.q)),
                P('fi', '='),
                P('fr', tx(d.r, d.botiga)),
                ...(u ? [P('fu', u)] : []),
            ];
            H.escriu(
                lin2,
                `Multiplica: $${texDec} \\cdot ${tx(d.q)} = ${tx(d.r, d.botiga)}${u}$. El mateix resultat.`,
                {
                    mou: ambFr ? { fn: 'dn', fd: 'dd', fq: 'eq@7' } : { fv: 'dv', fq: 'eq@7' },
                    final: true,
                }
            );
        } else if (ex.tipus === 'variacio' || ex.tipus === 'inversPreu') {
            const idx = d.index;
            const queda = ex.tipus === 'variacio' ? prop.pcx : prop.pc;
            const lin1 = [
                P('ds', d.signe < 0 ? '-' : '+'),
                P('dp', tx(d.p)),
                P('dq', PC),
                P('dr', '\\Rightarrow'),
                P('dt', '\\times'),
                P('dv', tx(idx)),
            ];
            H.escriu(
                lin1,
                `Drecera: l’índex de variació. ${d.signe < 0 ? 'Queda el' : 'El preu nou és el'} $${tx(queda)}\\,\\%$ del preu d’abans: $${d.signe < 0 ? '-' : '+'}${tx(d.p)}\\,\\% \\Rightarrow \\times ${tx(idx)}$.`,
                { mou: { dp: 'ep@6' } }
            );
            if (ex.tipus === 'variacio') {
                const lin2 = [
                    P('fq', tx(d.q)),
                    P('fp', '\\cdot'),
                    P('fv', tx(idx)),
                    P('fi', '='),
                    P('fr', tx(d.r, true)),
                    P('fu', EUR),
                ];
                H.escriu(
                    lin2,
                    `Multiplica el preu d’abans per l’índex: $${tx(d.q)} \\cdot ${tx(idx)} = ${tx(d.r, true)}${EUR}$. El mateix resultat.`,
                    {
                        mou: { fq: 'eq@7', fv: 'dv' },
                        final: true,
                    }
                );
            } else {
                const lin2 = [P('fx', 'x'), P('fp', '\\cdot'), P('fv', tx(idx)), P('fi', '='), P('ff', tx(d.f))];
                H.escriu(lin2, `El preu d’abans per l’índex dona el d’ara: $x \\cdot ${tx(idx)} = ${tx(d.f)}$.`, {
                    mou: { fv: 'dv', ff: 'eq@7' },
                });
                const lin3 = [
                    P('gx', 'x'),
                    P('gi', '='),
                    P('gf', tx(d.f)),
                    P('gd', ':'),
                    P('gv', tx(idx)),
                    P('gj', '='),
                    P('gr', tx(d.q, true)),
                    P('gu', EUR),
                ];
                H.escriu(
                    lin3,
                    `Desfés-ho dividint per l’índex: $x = ${tx(d.f)} : ${tx(idx)} = ${tx(d.q, true)}${EUR}$. El mateix resultat.`,
                    {
                        mou: { gx: 'fx', gf: 'ff', gv: 'fv' },
                        final: true,
                    }
                );
            }
        } else {
            const lin1 = [
                P('da', String(d.a)),
                P('dd', ':'),
                P('dt', String(d.t)),
                P('di', '='),
                P('dq', tx(d.quocient)),
            ];
            H.escriu(lin1, `Drecera: divideix la part entre el total, $${d.a} : ${d.t} = ${tx(d.quocient)}$.`, {
                mou: { da: 'ep@6', dt: 'eq@6' },
            });
            const lin2 = [P('fq', tx(d.quocient)), P('fi', '='), P('fp', tx(d.percent)), P('fu', PC)];
            H.escriu(
                lin2,
                `Passa-ho a percentatge: multiplica per $100$ (la coma salta dues xifres a la dreta), $${tx(d.quocient)} = ${tx(d.percent)}\\,\\%$. El mateix resultat.`,
                {
                    mou: { fq: 'dq' },
                    final: true,
                }
            );
        }
        return g;

        function texDe(p) {
            return p.tex;
        }
    }

    /**
     * El nivell 1 amb la Maryam (revisió «Coherència», M1): el percentatge com a decimal (amb el detall de dividir entre
     * 100), i multiplicar; a «Vull més detall» d'aquest darrer pas, l'altre camí: la proporció, en creu i aïllant la x.
     */
    /** Percentatges encadenats (E1): només els índexs de variació. */
    function encadenats(H, ex, d, titol) {
        const paraula = s => (s > 0 ? TEXTOS_PE.puja : TEXTOS_PE.baixa);
        const T = { P1: '⟦P1⟧', P2: '⟦P2⟧' };
        const text = TEXTOS_PE.problema.encadenats({
            canvi1: paraula(d.s1),
            p1: T.P1,
            canvi2: paraula(d.s2),
            p2: T.P2,
        });
        H.escriu(
            enunciatHtml(text, { [T.P1]: ['e1', String(d.p1), 'cami0'], [T.P2]: ['e2', String(d.p2), 'cami1'] }),
            titol
        );
        const sg = s => (s < 0 ? '-' : '+');
        const lin = (k, s, p, i, ref) => [
            P(`${k}s`, sg(s)),
            P(`${k}p`, tx(p)),
            P(`${k}q`, PC),
            P(`${k}r`, '\\Rightarrow'),
            P(`${k}t`, '\\times'),
            P(`${k}v`, tx(i)),
        ];
        const queda = (s, p) => mes(100, per(s, p));
        H.escriu(
            lin('a', d.s1, d.p1, d.i1),
            `El primer canvi: ${d.s1 < 0 ? 'queda el' : 'passa a ser el'} $${tx(queda(d.s1, d.p1))}\\,\\%$, $${sg(d.s1)}${tx(d.p1)}\\,\\% \\Rightarrow \\times ${tx(d.i1)}$.`,
            {
                mou: { ap: 'e1' },
            }
        );
        H.escriu(
            lin('b', d.s2, d.p2, d.i2),
            `El segon canvi, sobre el preu que ha quedat: $${sg(d.s2)}${tx(d.p2)}\\,\\% \\Rightarrow \\times ${tx(d.i2)}$.`,
            {
                mou: { bp: 'e2@2' },
            }
        );
        const lin3 = [P('ca', tx(d.i1)), P('cd', '\\cdot'), P('cb', tx(d.i2)), P('ci', '='), P('cv', tx(d.total))];
        H.escriu(lin3, `Els índexs encadenats es multipliquen: $${tx(d.i1)} \\cdot ${tx(d.i2)} = ${tx(d.total)}$.`, {
            mou: { ca: 'av@2', cb: 'bv' },
        });
        const p = d.puja ? 1 : -1;
        const lin4 = [
            P('vt', '\\times'),
            P('vv', tx(d.total)),
            P('vr', '\\Rightarrow'),
            P('vw', `\\text{${paraula(p)} un }`),
            P('vp', tx(d.variacio)),
            P('vq', PC),
        ];
        const suma = d.sumaPercent;
        const sumaAbs = signeCoef(suma) < 0 ? per(suma, -1) : suma;
        const avis =
            signeCoef(suma) === 0
                ? ' Fixa’t que no és el $0\\,\\%$: els percentatges no se sumen.'
                : `${Number(comRacional(sumaAbs)[0]) * Number(comRacional(d.variacio)[1]) !== Number(comRacional(d.variacio)[0]) * Number(comRacional(sumaAbs)[1]) || signeCoef(suma) > 0 !== d.puja ? ` Fixa’t que no és el $${tx(sumaAbs)}\\,\\%$ de sumar els percentatges: no se sumen, els índexs es multipliquen.` : ''}`;
        H.escriu(
            lin4,
            `Multiplicar per $${tx(d.total)}$ vol dir que ${paraula(p) === 'puja' ? 'puja' : 'baixa'} un $${tx(d.variacio)}\\,\\%$.${avis}`,
            {
                mou: { vv: 'cv' },
                final: true,
            }
        );
    }

    const filesCache = new WeakMap();
    function files(ex) {
        if (filesCache.has(ex)) return filesCache.get(ex);
        const tancat = guioDe(ex, new Set(), 30).passos;
        const oberts = new Set(tancat.filter(p => p.teDetall).map(p => p.id));
        let nf = 0;
        for (const p of guioDe(ex, oberts, 30).passos) p.files.forEach((f, i) => f && (nf = Math.max(nf, i + 1)));
        filesCache.set(ex, nf);
        return nf;
    }
    function passos(ex, { oberts = new Set() } = {}) {
        return guioDe(ex, oberts, files(ex)).passos;
    }

    return Object.freeze({ NIVELLS, exercici, passos, files, nivellDe });
})();
