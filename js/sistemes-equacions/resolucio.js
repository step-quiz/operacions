/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/sistemes-equacions/resolucio.js
 * ROL: «Resolució pas a pas» de «Sistemes d'equacions» (escenari B, resolucio.html?activitat=sistemes-equacions).
 *      Decisions del David (01/12/2026, revisió «Pissarra E2 · Sistemes d'equacions»; docs/pissarra/STATE.md
 *      decisió 41).
 * ARQUITECTURA:
 * - Mòdul PUR (sense DOM), exportat com a ResolucioSE. exercici(nivell): els generadors de l'activitat
 *   (math-engine.js, on s'han mogut tal qual). Nivells: 1 substitució, 2 reducció directa (coeficients oposats),
 *   3 reducció multiplicant una equació. Sense igualació.
 * - El sistema amb la clau i les equacions numerades (1), (2) a la dreta (TeX amb array; cada equació, una peça).
 * - Substitució: aïllar la lletra de coeficient ±1, substituir-la (l'expressió vola entre parèntesis) a l'altra
 *   equació, treure el parèntesi (amb «Vull més detall»: cada producte), agrupar, aïllar, tornar a l'expressió.
 * - Reducció: si cal, multiplicar una equació (amb detall: cada terme, també el de l'altre membre); les dues
 *   equacions en columnes, la ratlla i la suma (la lletra eliminada surt amb 0); després, substituir el valor a
 *   l'equació original més senzilla (el text diu que valdria qualsevol de les dues).
 * - Al final, la solució ressaltada i la gràfica (P5, el David): aïllar y de cada equació, una taula de tres
 *   valors per a cada recta (el del mig, el punt de tall), els punts a la quadrícula, les dues rectes i el punt
 *   on es tallen.
 * - Sense botó de comprovar (P6: canvia el que deia la decisió 30 per als sistemes).
 * DEPENDÈNCIES: pissarra/formules.js, passos/quadricula.js, algebra/racionals.js, sistemes-equacions/math-engine.js.
 * ============================================================================
 */
import { comRacional, racional, texRacional } from '../algebra/racionals.js';
import { clau, guio, historial, P, pintaTex } from '../pissarra/formules.js';
import { escalaQuadricula, svgQuadricula } from '../passos/quadricula.js';
import { genRepte1, genRepte2 } from './math-engine.js';

export const ResolucioSE = (() => {
    const NIVELLS = Object.freeze([1, 2, 3]);
    const LIM = 10;

    function exercici(nivell = 1) {
        const nv = Math.min(Math.max(Number(nivell) || 1, 1), 3);
        if (nv === 1) return { nivell: 1, ...genRepte1(0) };
        for (;;) {
            const p = genRepte2(nv === 2 ? 0 : 1);
            if ((nv === 2) === (p.tipus === 'direct')) return { nivell: nv, ...p };
        }
    }

    // ---- TeX ----
    const par = n => (n < 0 ? `(${n})` : String(n));
    /** Un terme c·v: primer (amb el seu signe) o no (sense el signe: el posa qui el crida). */
    const cos = (c, v) => (v ? `${Math.abs(c) === 1 ? '' : Math.abs(c)}${v}` : String(Math.abs(c)));
    /** Una suma de termes [[c, v], …] en TeX (els zeros, fora). */
    function suma(termes) {
        let s = '';
        for (const [c, v] of termes) {
            if (!c) continue;
            s += s ? ` ${c < 0 ? '-' : '+'} ${cos(c, v)}` : `${c < 0 ? '-' : ''}${cos(c, v)}`;
        }
        return s || '0';
    }
    const eqTex = (a, b, c) =>
        `${suma([
            [a, 'x'],
            [b, 'y'],
        ])} = ${c}`;
    /** La recta y = mx + n (m i n racionals) en TeX. */
    function texRecta(m, n) {
        const [p, q] = comRacional(m);
        const mx = p === 0 ? '' : q === 1 ? (p === 1 ? 'x' : p === -1 ? '-x' : `${p}x`) : `${texRacional(m)}x`;
        const [r, s] = comRacional(n);
        if (!mx) return texRacional(n);
        if (r === 0) return mx;
        return `${mx} ${r < 0 ? '-' : '+'} ${texRacional(racional(Math.abs(r), s))}`;
    }

    // ---- EL PINTOR ----
    function pinta(l, clauDe) {
        if (Array.isArray(l)) return pintaTex(l, clauDe);
        return l.pinta(clauDe);
    }
    const escapa = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    /** El sistema amb la clau: cada equació és una peça (e1, e2), amb el número a la dreta. */
    const sistema = ex => ({
        sistema: true,
        pinta: clauDe =>
            `\\left\\{\\begin{array}{l} ${clau(clauDe('e1'), eqTex(ex.a1, ex.b1, ex.c1))} \\qquad (1) \\\\ ${clau(clauDe('e2'), eqTex(ex.a2, ex.b2, ex.c2))} \\qquad (2) \\end{array}\\right.`,
    });

    /**
     * Les dues equacions en columnes i la suma: files [{ a, b, c, nom }], suma (si ja hi és). Cada casella és una
     * peça (f0x, f0y, f0c, f1x…, sx, sy, sc).
     */
    function columnes(files, ambSuma) {
        return {
            columnes: true,
            pinta: clauDe => {
                const fila = (k, a, b, c, nom) => {
                    const x = clau(clauDe(`${k}x`), a === 0 ? '0x' : suma([[a, 'x']]));
                    const y = clau(clauDe(`${k}y`), b === 0 ? '0y' : cos(b, 'y'));
                    return `${x} & ${b < 0 ? '-' : '+'} & ${y} & = & ${clau(clauDe(`${k}c`), String(c))} & ${nom}`;
                };
                const rows = files.map((f, i) => fila(`f${i}`, f.a, f.b, f.c, f.nom));
                const s = {
                    a: files[0].a + files[1].a,
                    b: files[0].b + files[1].b,
                    c: files[0].c + files[1].c,
                };
                const ultima = ambSuma ? fila('s', s.a, s.b, s.c, '') : '& & & & &';
                return `\\begin{array}{rcrcrl} ${rows.join(' \\\\ ')} \\\\ \\hline ${ultima} \\end{array}`;
            },
        };
    }

    /** Els tres punts de cada recta (el del mig, el de tall) i la recta y = mx + n. */
    function rectaDe(a, b, c, x0) {
        const m = racional(-a, b),
            n = racional(c, b);
        const [, q] = comRacional(m);
        const d = q; // amb aquest pas, les y són enteres
        const opcions = [
            [x0 - d, x0, x0 + d],
            [x0, x0 + d, x0 + 2 * d],
            [x0 - 2 * d, x0 - d, x0],
        ];
        const y = x => (-a * x + c) / b;
        const dins = xs => xs.every(x => Math.abs(x) <= LIM && Math.abs(y(x)) <= LIM);
        // (si cap tria hi cap, la del mig: la quadrícula es fa més gran, fins a ±20)
        const xs = opcions.find(dins) || opcions[0];
        return { m, n, punts: xs.map(x => [x, y(x)]) };
    }

    function taules(r1, r2) {
        return {
            pinta: clauDe => {
                const t = (r, k) =>
                    `<table class="pis-se-taula"><caption data-k="${clauDe('t' + k)}">(${k})&nbsp; y = ${escapa(texText(r))}</caption>` +
                    `<tr><th>x</th>${r.punts.map(([x]) => `<td>${menys(x)}</td>`).join('')}</tr>` +
                    `<tr><th>y</th>${r.punts.map(([, y], i) => `<td><span data-k="${clauDe(`y${k}${i}`)}">${menys(y)}</span></td>`).join('')}</tr></table>`;
                return `<div class="pis-se-taules">${t(r1, 1)}${t(r2, 2)}</div>`;
            },
        };
    }
    const menys = n => (n < 0 ? `−${-n}` : String(n));
    /** La recta en text (per a l'HTML de la taula): −2x + 3, x/2 − 1. */
    function texText(r) {
        return texRecta(r.m, r.n)
            .replace(/\\dfrac\{(\d+)\}\{(\d+)\}/g, '$1/$2')
            .replace(/-/g, '−');
    }

    function quadricula(ex, r1, r2, estat) {
        // La quadrícula s'adapta als punts (amb pendents grans, ±10 no hi arriba), fins a ±20
        const max = Math.max(...[...r1.punts, ...r2.punts].flat().map(Math.abs));
        const L = Math.min(20, Math.max(LIM, Math.ceil(max) + 1));
        const u = Math.round((340 / (2 * L + 1.4)) * 10) / 10;
        return {
            pinta: clauDe => {
                const { sx, sy } = escalaQuadricula(L, u);
                let extra = '';
                [r1, r2].forEach((r, k) =>
                    r.punts.forEach(([x, y], i) => {
                        extra += `<circle class="jp-q-punt${k ? ' pis-se-p2' : ''}" data-k="${clauDe(`p${k + 1}${i}`)}" cx="${sx(x)}" cy="${sy(y)}" r="4.5"/>`;
                    })
                );
                if (estat.rectes) {
                    extra += `<circle class="jp-q-punt pis-se-tall" cx="${sx(ex.x0)}" cy="${sy(ex.y0)}" r="7"/>`;
                    extra += `<text class="jp-q-etiqueta" x="${sx(ex.x0) + 10}" y="${sy(ex.y0) - 10}">(${ex.x0}, ${ex.y0})</text>`;
                }
                return svgQuadricula({
                    limit: L,
                    u,
                    rectes: estat.rectes
                        ? [
                              { m: comRacional(r1.m), n: comRacional(r1.n) },
                              { m: comRacional(r2.m), n: comRacional(r2.n), classe: 'jp-q-segona' },
                          ]
                        : [],
                    extra,
                }).replace('<svg class="jp-q"', '<svg class="jp-q pis-se-q-svg"');
            },
        };
    }

    // ---- EL GUIÓ ----
    function guioDe(ex, oberts, nFiles) {
        const g = guio(nFiles);
        const H = historial(g, { prefix: 'E', pinta, oberts, objectiu: true });
        H.escriu(sistema(ex), 'Resol el sistema.');
        if (ex.type === 'subst') substitucio(H, ex);
        else reduccio(H, ex);
        grafica(H, ex);
        return g;
    }

    const coefs = (ex, k) => (k === 1 ? [ex.a1, ex.b1, ex.c1] : [ex.a2, ex.b2, ex.c2]);
    /**
     * Moviments des d'una línia llunyana, amb claus absolutes (H.clau): una referència «id@k» compta només les
     * línies del mateix nivell, i amb un detall obert entremig no arribaria a la línia que toca.
     * moviments: { reanomena: { nou: [fila, id] }, fusiona: { nou: [[fila, id], …] }, reparteix: … }
     */
    function lluny(H, { reanomena = {}, fusiona = {}, reparteix = [] }) {
        const nova = id => H.clau(H.nombre, id);
        const vella = ([r, id]) => H.clau(r, id);
        const out = {};
        if (Object.keys(reanomena).length)
            out.reanomena = Object.fromEntries(Object.entries(reanomena).map(([n, v]) => [nova(n), vella(v)]));
        if (Object.keys(fusiona).length)
            out.fusiona = Object.fromEntries(Object.entries(fusiona).map(([n, vs]) => [nova(n), vs.map(vella)]));
        if (reparteix.length) out.reparteix = Object.fromEntries(reparteix.map(([v, ns]) => [vella(v), ns.map(nova)]));
        return out;
    }

    function substitucio(H, ex) {
        const k = ex.isoEq,
            m = k === 1 ? 2 : 1;
        const v = ex.isoVar,
            w = v === 'x' ? 'y' : 'x';
        const [aK, bK, cK] = coefs(ex, k);
        const s = v === 'x' ? aK : bK; // ±1
        const o = v === 'x' ? bK : aK;
        const C0 = s * cK,
            Cw = -s * o; // v = C0 + Cw·w
        const expr = suma([
            [C0, ''],
            [Cw, w],
        ]);
        H.escriu(
            [P('v', v), P('q', '='), P('ex', expr)],
            `Aïlla la $${v}$ de la (${k}): hi té coeficient $${s}$${s < 0 ? ', i després de passar l’altre terme canvia tots els signes' : ''}.`,
            { mou: { ex: `e${k}` } }
        );
        // Substitueix a l'altra equació
        const [aS, bS, cS] = coefs(ex, m);
        const cv = v === 'x' ? aS : bS; // el coeficient de v a l'altra equació
        const cwS = v === 'x' ? bS : aS;
        const ambPar = `${cv === 1 ? '' : cv === -1 ? '-' : cv}(${expr})`; // (primer terme: amb el seu signe)
        const tW = suma([[cwS, w]]);
        const linSub =
            v === 'x'
                ? [P('p', ambPar), P('s', cwS < 0 ? '-' : '+'), P('w', cos(cwS, w)), P('q', '='), P('c', String(cS))]
                : [
                      P('w', tW),
                      P('s', cv < 0 ? '-' : '+'),
                      P('p', `${Math.abs(cv) === 1 ? '' : Math.abs(cv)}(${expr})`),
                      P('q', '='),
                      P('c', String(cS)),
                  ];
        H.escriu(linSub, `Substitueix la $${v}$ de la (${m}) per la seva expressió, entre parèntesis.`, {
            mou: { p: 'ex', q: 'q' },
            reparteix: { [`e${m}@2`]: ['w', 'c'] },
        });
        // Treu el parèntesi
        const P1 = cv * C0,
            P2 = cv * Cw; // cv·C0 i cv·Cw·w
        const exp = suma([
            [cwS, w],
            [P2, w],
            [P1, ''],
        ]);
        H.escriu(
            [P('e', exp), P('q', '='), P('c', String(cS))],
            `Treu el parèntesi: el $${cv}$ multiplica cada terme de dins.`,
            {
                mou: { q: 'q', c: 'c' },
                fusiona: { e: ['w', 's', 'p'] },
                detall: D => {
                    D.escriu(
                        [
                            P('e', `${tW} + ${par(cv)} \\cdot ${par(C0)} + ${par(cv)} \\cdot (${suma([[Cw, w]])})`),
                            P('q', '='),
                            P('c', String(cS)),
                        ],
                        `El $${cv}$ multiplica cada terme del parèntesi, amb el seu signe.`,
                        { mou: { q: 'q', c: 'c' }, fusiona: { e: ['w', 's', 'p'] } }
                    );
                    D.acaba(
                        `Fes els productes: $${par(cv)} \\cdot ${par(C0)} = ${P1}$ i $${par(cv)} \\cdot (${suma([[Cw, w]])}) = ${suma([[P2, w]])}$.`,
                        {
                            mou: { e: 'e', q: 'q', c: 'c' },
                        }
                    );
                },
            }
        );
        // Agrupa i aïlla
        const K = cwS + P2;
        H.escriu(
            [
                P(
                    'e',
                    suma([
                        [K, w],
                        [P1, ''],
                    ])
                ),
                P('q', '='),
                P('c', String(cS)),
            ],
            `Agrupa els termes en $${w}$: $${suma([
                [cwS, w],
                [P2, w],
            ])} = ${suma([[K, w]])}$.`,
            {
                mou: { e: 'e', q: 'q', c: 'c' },
            }
        );
        const R = cS - P1;
        if (P1)
            H.escriu(
                [P('e', suma([[K, w]])), P('q', '='), P('c', String(R))],
                `Passa el $${P1}$ a l’altre membre: $${cS} ${P1 < 0 ? '+' : '-'} ${Math.abs(P1)} = ${R}$.`,
                {
                    mou: { e: 'e', q: 'q' },
                    fusiona: { c: ['e', 'c'] },
                }
            );
        const w0 = w === 'x' ? ex.x0 : ex.y0,
            v0 = v === 'x' ? ex.x0 : ex.y0;
        if (K !== 1)
            H.escriu([P('e', w), P('q', '='), P('c', String(w0))], `Divideix entre $${K}$: $${w} = ${w0}$.`, {
                mou: { e: 'e', q: 'q' },
                fusiona: { c: ['c'] },
            });
        // Torna a l'expressió aïllada
        H.escriu(
            [
                P('v', v),
                P('q', '='),
                P(
                    'ex',
                    `${suma([[C0, '']])} ${Cw < 0 ? '-' : '+'} ${Math.abs(Cw) === 1 ? '' : `${Math.abs(Cw)} \\cdot `}${par(w0)} = ${v0}`
                ),
            ],
            `Substitueix $${w} = ${w0}$ a l’expressió de la $${v}$: $${v} = ${v0}$.`,
            {
                mou: { q: 'q' },
                fusiona: { ex: ['c'] },
                extra: lluny(H, { reanomena: { v: [1, 'v'] }, fusiona: { ex: [[1, 'ex']] } }),
            }
        );
        H.escriu(
            [P('s', `x = ${ex.x0},\\quad y = ${ex.y0}`, 'solucio')],
            `La solució del sistema és $x = ${ex.x0}$, $y = ${ex.y0}$.`,
            {
                mou: { s: 'ex' },
                final: true,
            }
        );
    }

    function reduccio(H, ex) {
        const e = ex.elimVar,
            o = e === 'x' ? 'y' : 'x';
        let files = [
            { a: ex.a1, b: ex.b1, c: ex.c1, nom: '(1)', ref: 'e1' },
            { a: ex.a2, b: ex.b2, c: ex.c2, nom: '(2)', ref: 'e2' },
        ];
        let filaMult = null;
        if (ex.tipus === 'multiply') {
            const k = ex.elimEq,
                f = ex.factor;
            const [a, b, c] = coefs(ex, k);
            const multiplica = `Multiplica la (${k}) per $${f}$: així els coeficients de la $${e}$ són oposats.`;
            H.escriu(
                [
                    P('l', `${f} \\cdot (${k})`),
                    P('i', '\\Rightarrow'),
                    P('eq', eqTex(f * a, f * b, f * c)),
                    P('n', `\\qquad (${k}')`),
                ],
                multiplica,
                {
                    mou: { eq: `e${k}` },
                    perque: { abans: multiplica },
                    detall: D => {
                        D.escriu(
                            [
                                P('l', `${f} \\cdot (${k})`),
                                P('i', '\\Rightarrow'),
                                P('eq', `${f} \\cdot ${par(a)}x + ${f} \\cdot ${par(b)}y = ${f} \\cdot ${par(c)}`),
                                P('n', `\\qquad (${k}')`),
                            ],
                            `Cada terme es multiplica per $${f}$, també el de l’altre membre.`,
                            { mou: { eq: `e${k}` } }
                        );
                        D.acaba(`Fes els productes.`, { mou: { l: 'l', i: 'i', eq: 'eq', n: 'n' } });
                    },
                }
            );
            filaMult = H.nombre - 1;
            files[k - 1] = { a: f * a, b: f * b, c: f * c, nom: `(${k}')`, ref: 'eq' };
        }
        // Les dues equacions en columnes (cada una vola de la seva línia)
        const linia = columnes(files, false);
        const ref = f => (f.ref === 'eq' ? [filaMult, 'eq'] : [0, f.ref]);
        H.escriu(
            linia,
            `Escriu les dues equacions una sota l’altra, ${ex.tipus === 'multiply' ? 'la multiplicada en lloc de l’original, ' : ''}per columnes.`,
            {
                extra: lluny(H, { reparteix: files.map((f, i) => [ref(f), [`f${i}x`, `f${i}y`, `f${i}c`]]) }),
            }
        );
        const filaC = H.nombre - 1;
        const sA = files[0].a + files[1].a,
            sB = files[0].b + files[1].b,
            sC = files[0].c + files[1].c;
        const kk = id => H.clau(filaC, id);
        H.canvia(columnes(files, true), `Suma columna a columna: la $${e}$ s’elimina (queda $0${e}$).`, {
            extra: {
                fusiona: {
                    [kk('sx')]: [kk('f0x'), kk('f1x')],
                    [kk('sy')]: [kk('f0y'), kk('f1y')],
                    [kk('sc')]: [kk('f0c'), kk('f1c')],
                },
            },
        });
        const K = o === 'x' ? sA : sB;
        H.escriu(
            [P('e', suma([[K, o]])), P('q', '='), P('c', String(sC))],
            `Queda una equació amb una sola incògnita: $${suma([[K, o]])} = ${sC}$.`,
            {
                mou: { e: o === 'x' ? 'sx' : 'sy', c: 'sc' },
            }
        );
        const o0 = o === 'x' ? ex.x0 : ex.y0,
            e0 = e === 'x' ? ex.x0 : ex.y0;
        if (K !== 1)
            H.escriu([P('e', o), P('q', '='), P('c', String(o0))], `Divideix entre $${K}$: $${o} = ${o0}$.`, {
                mou: { e: 'e', q: 'q' },
                fusiona: { c: ['c'] },
            });
        // L'altra lletra: a l'equació original més senzilla
        const simp = Math.abs(ex.a1) + Math.abs(ex.b1) <= Math.abs(ex.a2) + Math.abs(ex.b2) ? 1 : 2;
        const [a, b, c] = coefs(ex, simp);
        const ce = e === 'x' ? a : b,
            co = e === 'x' ? b : a;
        // (l'equació en l'ordre original, x i després y, amb la lletra coneguda substituïda: co·(o0))
        const conegut = `${Math.abs(co) === 1 ? '' : `${Math.abs(co)} \\cdot `}${par(o0)}`;
        const linS =
            e === 'x'
                ? `${suma([[ce, 'x']])} ${co < 0 ? '-' : '+'} ${conegut}`
                : `${co < 0 ? '-' : ''}${conegut} ${ce < 0 ? '-' : '+'} ${cos(ce, 'y')}`;
        H.escriu(
            [P('e', linS), P('q', '='), P('c', String(c))],
            `Substitueix $${o} = ${o0}$ en una de les equacions originals. Pots fer-ho a qualsevol de les dues; tria la més senzilla, la (${simp}).`,
            {
                mou: { q: 'q' },
                extra: lluny(H, {
                    reparteix: [
                        [
                            [0, `e${simp}`],
                            ['e', 'c'],
                        ],
                    ],
                }),
            }
        );
        const R = c - co * o0;
        H.escriu(
            [P('e', suma([[ce, e]])), P('q', '='), P('c', String(R))],
            `Calcula i passa el terme conegut a l’altre membre: $${suma([[ce, e]])} = ${c} ${co * o0 < 0 ? '+' : '-'} ${Math.abs(co * o0)} = ${R}$.`,
            {
                mou: { q: 'q' },
                fusiona: { e: ['e'], c: ['c'] },
            }
        );
        if (ce !== 1)
            H.escriu([P('e', e), P('q', '='), P('c', String(e0))], `Divideix entre $${ce}$: $${e} = ${e0}$.`, {
                mou: { e: 'e', q: 'q' },
                fusiona: { c: ['c'] },
            });
        H.escriu(
            [P('s', `x = ${ex.x0},\\quad y = ${ex.y0}`, 'solucio')],
            `La solució del sistema és $x = ${ex.x0}$, $y = ${ex.y0}$.`,
            {
                mou: { s: 'c' },
                final: true,
            }
        );
    }

    /** La gràfica: y aïllada de cada equació, les taules de valors, els punts, les rectes i el punt de tall. */
    function grafica(H, ex) {
        const r1 = rectaDe(ex.a1, ex.b1, ex.c1, ex.x0);
        const r2 = rectaDe(ex.a2, ex.b2, ex.c2, ex.x0);
        H.escriu(
            [P('y', 'y'), P('q', '='), P('r', texRecta(r1.m, r1.n)), P('n', '\\qquad (1)')],
            `Mira-ho a la gràfica. Per dibuixar les rectes, aïlla la $y$ de cada equació: la (1).`,
            {
                extra: lluny(H, { reanomena: { r: [0, 'e1'] } }),
            }
        );
        H.escriu([P('y', 'y'), P('q', '='), P('r', texRecta(r2.m, r2.n)), P('n', '\\qquad (2)')], `I la (2).`, {
            mou: { y: 'y', q: 'q' },
            extra: lluny(H, { reanomena: { r: [0, 'e2'] } }),
        });
        H.escriu(
            taules(r1, r2),
            `Fes una taula de tres valors per a cada recta (el del mig, $x = ${ex.x0}$, és el de la solució).`,
            {
                mou: { t1: 'r@2', t2: 'r' },
            }
        );
        const est = { rectes: false };
        H.escriu(quadricula(ex, r1, r2, est), 'Situa els punts de les dues taules a la quadrícula.', {
            mou: Object.fromEntries([1, 2].flatMap(k => [0, 1, 2].map(i => [`p${k}${i}`, `y${k}${i}`]))),
        });
        H.canvia(
            quadricula(ex, r1, r2, { rectes: true }),
            `Dibuixa les dues rectes: es tallen al punt $(${ex.x0}, ${ex.y0})$. La solució del sistema és el punt que és de les dues rectes alhora.`,
            { classe: 'final' }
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

    return Object.freeze({ NIVELLS, exercici, passos, files });
})();
