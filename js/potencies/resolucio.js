/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/potencies/resolucio.js
 * ROL: «Resolució pas a pas» de «Potències» (escenari B, resolucio.html?activitat=potencies).
 *      Decisions del David (28/11/2026, revisió «Pissarra: potències», docs/pissarra/STATE.md
 *      decisió 27): set nivells, un per tipus d'exercici dels cinc reptes, tots alhora.
 * ARQUITECTURA:
 * - Mòdul PUR (sense DOM), exportat com a ResolucioPT. exercici(nivell): 1 producte, 2 quocient,
 *   3 potència d'una potència (math-engine.js genRepte1); 4 base negativa (genRepte2 i, només aquí,
 *   −(−t)ⁿ); 5 notació científica (genRepte3); 6 exponent zero i negatiu (reptes-nous.js
 *   generaRepte4); 7 operacions en notació científica (generaRepte5).
 * - Una línia de TeX per fila (historial; un pintor propi, perquè la base i l'exponent d'una
 *   potència són peces amb clau i es poden moure i marcar per separat). Cada línia nova comença
 *   amb «=». La frase només diu el càlcul; la regla, amb «Vull més detall» (F1).
 * - Propietats (B1–B4): 2³ · 2⁴ / = 2^(3+4) / = 2⁷ (s'acaba a la potència). Detall: els factors
 *   escrits (producte), la fracció amb els factors tatxats (quocient), la potència repetida
 *   (potència d'una potència).
 * - Base negativa (C1): un pas marca la base (blau, cami0) i l'exponent (rosa, cami1) i, si n'hi
 *   ha, el menys de l'oposat (vermell); la potència; l'oposat, en un pas propi. Casos: (−3)⁵, −3⁵
 *   (base 3) i −(−3)⁵ (base −3). Detall de la potència: el signe i el valor.
 * - Notació científica (D1): una fila de xifres «amb zoom» (grans) on la coma salta una posició
 *   per pas, amb els salts comptats; al final, la fila torna a la mida normal i s'escriu el resultat.
 * - Exponent zero i negatiu (E1), operacions en notació científica (D2): una línia per pas.
 * - files(ex): les files del guió amb tot el detall obert.
 * DEPENDÈNCIES: pissarra/formules.js, potencies/math-engine.js, potencies/reptes-nous.js,
 *      algebra/racionals.js.
 * ============================================================================
 */
import { clau, guio, historial, marca } from '../pissarra/formules.js';
import { genRepte1, genRepte2, genRepte3, intPow, maxExpForBase, pick, rand } from './math-engine.js';
import { generaRepte4, generaRepte5 } from './reptes-nous.js';
import { comRacional, textDecimal } from '../algebra/racionals.js';

export const ResolucioPT = (() => {
    // en l'ordre de la Maryam: l'exponent negatiu (6) abans de la notació científica (5), que el fa servir (PT1)
    const NIVELLS = Object.freeze([1, 2, 3, 4, 6, 5, 7]);

    // ---- ELS EXERCICIS ----

    // maryam (el mode guia; decisió D5 del David, 21/12/2026): als nivells 5, 6 i 7, l'exemple és del tipus del primer
    // exercici de la tanda que la Maryam obre després (opIdx 0): un nombre gran a notació científica, a⁻ⁿ, un producte
    function exercici(nivell = 1, { maryam } = {}) {
        const quin = maxim => (maryam ? 0 : rand(0, maxim));
        const nv = Math.min(Math.max(Number(nivell) || 1, 1), 7);
        if (nv <= 3) {
            // El quocient, mai amb el divisor a la 1 (2⁴ : 2¹ és una manera estranya d'escriure el 2 i deia «Tatxa 1
            // factors»: revisió de la Maryam, PT2, David 19/12/2026)
            let p;
            do p = genRepte1(2, ['prod', 'quot', 'powpow'][nv - 1]);
            while (p.type === 'quot' && p.n === 1);
            return { nivell: nv, p };
        }
        if (nv === 4) {
            // Els quatre casos de l'activitat i, només aquí, −(−t)ⁿ (C1)
            const forma = pick(['par', 'par', 'fora', 'fora', 'dobl']);
            // genRepte2(0) torna a barrejar els quatre casos (amb opIdx > 0 faria servir l'ordre guardat d'una crida
            // anterior): així el mateix número d'exercici dona sempre el mateix exercici (js/resolucio/llavor.js)
            const p = genRepte2(0);
            const base = p.base;
            const exp = forma === 'dobl' ? rand(2, maxExpForBase(base)) : p.exp;
            return { nivell: 4, p: { base, exp, forma } };
        }
        if (nv === 5) return { nivell: 5, p: genRepte3(quin(3)) };
        if (nv === 6) return { nivell: 6, p: generaRepte4(quin(7)) };
        return { nivell: 7, p: generaRepte5(quin(1)) };
    }

    // ---- EL PINTOR ----
    // Una línia és { peces } o { xifres }: una peça és { id, tex, op, rel, marca }, { pot: [base, exponent], marca }
    // (dues llistes de peces), { frac: [num, den] } o { grup: peces, marca }.

    const T = (id, tex, marcaPeca = '') => ({ id, tex, marca: marcaPeca });
    const O = (id, tex) => ({ id, tex, op: true });
    const IG = id => ({ id, tex: '=', rel: true });
    const POT = (b, e) => ({ pot: [b, e] });

    function tex(peces, clauDe) {
        return peces
            .map(p => {
                if (p.pot) return `{${tex(p.pot[0], clauDe)}}^{${tex(p.pot[1], clauDe)}}`;
                if (p.frac) return `\\dfrac{${tex(p.frac[0], clauDe)}}{${tex(p.frac[1], clauDe)}}`;
                if (p.grup) return marca(tex(p.grup, clauDe), p.marca);
                const c = clau(clauDe(p.id), p.tex, p.marca);
                return p.op ? `\\mathbin{${c}}` : p.rel ? `\\mathrel{${c}}` : c;
            })
            .join('');
    }

    /** La fila de xifres de la notació científica (D1): cada xifra i la coma, amb clau; els salts fets, comptats. */
    function xifres(l, clauDe) {
        const { ds, coma, inici, gran } = l;
        const W = 34;
        const x0 = 16;
        const amp = ds.length * W + 2 * x0;
        const y = 62;
        const parts = ds.map(
            (d, i) =>
                `<text class="jp-pt-xifra" data-k="${clauDe('d' + i)}" x="${x0 + i * W + W / 2}" y="${y}" text-anchor="middle">${d}</text>`
        );
        const xc = pos => x0 + pos * W;
        parts.push(
            `<text class="jp-pt-coma" data-k="${clauDe('c')}" x="${xc(coma) - 2}" y="${y + 4}" text-anchor="middle">,</text>`
        );
        // Els salts fets: un arc i el seu número
        const n = Math.abs(coma - inici);
        const dir = Math.sign(coma - inici);
        for (let k = 0; k < n; k++) {
            const a = xc(inici + dir * k);
            const b = xc(inici + dir * (k + 1));
            parts.push(
                `<path class="jp-pt-salt" d="M ${a} ${y + 12} Q ${(a + b) / 2} ${y + 34} ${b} ${y + 12}" fill="none"/>` +
                    `<text class="jp-pt-num" x="${(a + b) / 2}" y="${y + 44}" text-anchor="middle">${k + 1}</text>`
            );
        }
        return (
            `<svg class="jp-pt-xifres${gran ? ' jp-pt-gran' : ''}" data-eq="${ds.join('')}|${coma}|${inici}" viewBox="0 0 ${amp} 100" style="width:${amp / (gran ? 22 : 40)}em" role="img" aria-label="La coma es desplaça ${n} posicions">` +
            parts.join('') +
            '</svg>'
        );
    }

    const pinta = (l, clauDe) => (l.xifres ? xifres(l, clauDe) : tex(l.peces, clauDe));

    // ---- AJUDES ----

    const neg = v => (v < 0 ? `-${-v}` : String(v)); // TeX
    const sg = v => (v < 0 ? '-' : '+');
    const decTex = x => textDecimal(x).replace(',', '{,}');
    /** Una potència a^e amb peces b (base) i e (exponent); la base entre parèntesis si és negativa. */
    const pot = (ib, b, ie, e, mb = '', me = '') =>
        POT(String(b).startsWith('-') ? [T(ib, `(${b})`, mb)] : [T(ib, String(b), mb)], [T(ie, neg(e), me)]);
    const L = (...peces) => ({ peces });

    // ---- ELS GUIONS ----

    function guioDe(ex, oberts, nFiles) {
        const g = guio(nFiles);
        const H = historial(g, { pinta, oberts, objectiu: true });
        const p = ex.p;
        if (ex.nivell <= 3) propietat(H, p.type, p.base, p.m, p.n, { detall: true });
        else if (ex.nivell === 4) baseNegativa(H, p);
        else if (ex.nivell === 5) notacio(H, p);
        else if (ex.nivell === 6) exponentNegatiu(H, p);
        else operacioNotacio(H, p);
        return g;
    }

    /** Una propietat: aᵐ · aⁿ, aᵐ : aⁿ o (aᵐ)ⁿ; dues línies: a^(m ∘ n) i a^r (B1, B4: s'acaba a la potència). */
    function propietat(H, tipus, a, m, n, { detall }) {
        const r = tipus === 'prod' ? m + n : tipus === 'quot' ? m - n : m * n;
        const opE = tipus === 'prod' ? '+' : tipus === 'quot' ? '-' : '\\cdot';
        const enunciat =
            tipus === 'powpow'
                ? L(POT([T('pa', '('), POT([T('b1', String(a))], [T('m', neg(m))]), T('pt', ')')], [T('n', neg(n))]))
                : L(pot('b1', a, 'm', m), O('op', tipus === 'prod' ? '\\cdot' : ':'), pot('b2', a, 'n', n));
        const texE =
            tipus === 'powpow'
                ? `(${a}^{${neg(m)}})^{${neg(n)}}`
                : `${a}^{${neg(m)}} ${tipus === 'prod' ? '\\cdot' : ':'} ${a}^{${neg(n)}}`;
        H.escriu(enunciat, `Simplifica: $${texE}$.`);
        const nTex = n < 0 ? `(${n})` : String(n); // 3 + (−2), 2 · (−3)
        const mig = L(IG('eq'), POT([T('b', String(a))], [T('m', neg(m)), O('o', opE), T('n', nTex)]));
        const texMig = `${a}^{${neg(m)} ${opE} ${nTex}}`;
        const text = { prod: 'Suma els exponents', quot: 'Resta els exponents', powpow: 'Multiplica els exponents' }[
            tipus
        ];
        H.escriu(mig, `${text}: $${texMig}$.`, {
            fusiona: { b: tipus === 'powpow' ? ['b1'] : ['b1', 'b2'] },
            mou: { m: 'm', n: 'n' },
            titol: 'Per què',
            perque: { abans: `${text}.` },
            detall:
                detall && Math.abs(m) + Math.abs(n) <= 12 && m > 0 && n > 0
                    ? D => detallPropietat(D, tipus, a, m, n, texMig)
                    : undefined,
        });
        H.escriu(
            L(IG('eq'), POT([T('b', String(a))], [T('r', neg(r))])),
            `Calcula l'exponent: $${neg(m)} ${opE} ${nTex} = ${neg(r)}$, i queda $${a}^{${neg(r)}}$.`,
            {
                mou: { b: 'b' },
                fusiona: { r: ['m', 'o', 'n'] },
                final: true,
            }
        );
    }

    /** B2: els factors escrits (producte), la fracció amb els factors tatxats (quocient), la potència repetida. */
    function detallPropietat(D, tipus, a, m, n, texMig) {
        const factors = (pre, k) =>
            Array.from({ length: k }, (_, i) => [
                T(pre + i, String(a)),
                ...(i < k - 1 ? [O(pre + 'x' + i, '\\cdot')] : []),
            ]).flat();
        if (tipus === 'prod') {
            D.escriu(
                L(
                    T('p1', '('),
                    ...factors('f', m),
                    T('p2', ')'),
                    O('o', '\\cdot'),
                    T('p3', '('),
                    ...factors('g', n),
                    T('p4', ')')
                ),
                `Escriu els factors: $${a}^{${m}}$ són ${m} factors ${a} i $${a}^{${n}}$, ${n} més.`,
                {
                    reparteix: {
                        b1: Array.from({ length: m }, (_, i) => 'f' + i),
                        b2: Array.from({ length: n }, (_, i) => 'g' + i),
                    },
                }
            );
            D.acaba(`En total, ${m} + ${n} factors iguals: $${texMig}$.`, {
                fusiona: {
                    b: [
                        ...Array.from({ length: m }, (_, i) => 'f' + i),
                        ...Array.from({ length: n }, (_, i) => 'g' + i),
                    ],
                },
                mou: { m: 'm@2', n: 'n@2' },
            });
        } else if (tipus === 'quot') {
            const num = Array.from({ length: m }, (_, i) => [
                T('f' + i, i < n ? `\\cancel{${a}}` : String(a)),
                ...(i < m - 1 ? [O('fx' + i, '\\cdot')] : []),
            ]).flat();
            const den = Array.from({ length: n }, (_, i) => [
                T('g' + i, `\\cancel{${a}}`),
                ...(i < n - 1 ? [O('gx' + i, '\\cdot')] : []),
            ]).flat();
            D.escriu(
                L({ frac: [factors('f', m), factors('g', n)] }),
                `Escriu-ho com una fracció, amb els factors: ${m} a dalt i ${n} a baix.`,
                {
                    reparteix: {
                        b1: Array.from({ length: m }, (_, i) => 'f' + i),
                        b2: Array.from({ length: n }, (_, i) => 'g' + i),
                    },
                }
            );
            D.escriu(
                L({ frac: [num, den] }),
                `Tatxa ${n} ${n === 1 ? 'factor' : 'factors'} a dalt i ${n} a baix: en ${m - n === 1 ? 'queda' : 'queden'} ${m - n}.`,
                {
                    mou: Object.fromEntries([
                        ...Array.from({ length: m }, (_, i) => ['f' + i, 'f' + i]),
                        ...Array.from({ length: n }, (_, i) => ['g' + i, 'g' + i]),
                    ]),
                }
            );
            D.acaba(`Queden ${m} − ${n} factors: $${texMig}$.`, {
                fusiona: { b: Array.from({ length: m - n }, (_, i) => 'f' + (n + i)) },
                mou: { m: 'm@3', n: 'n@3' },
            });
        } else {
            const peces = Array.from({ length: n }, (_, i) => [
                pot('c' + i, a, 'e' + i, m),
                ...(i < n - 1 ? [O('x' + i, '\\cdot')] : []),
            ]).flat();
            D.escriu(L(...peces), `Escriu $${a}^{${m}}$ ${n} vegades, multiplicat.`, {
                reparteix: {
                    b1: Array.from({ length: n }, (_, i) => 'c' + i),
                    m: Array.from({ length: n }, (_, i) => 'e' + i),
                },
            });
            D.acaba(`Se suma ${n} vegades l'exponent ${m}: $${texMig}$.`, {
                fusiona: {
                    b: Array.from({ length: n }, (_, i) => 'c' + i),
                    m: Array.from({ length: n }, (_, i) => 'e' + i),
                },
                mou: { n: 'n@2' },
            });
        }
    }

    /** Base negativa (C1): (−t)ⁿ, −tⁿ (base t) i −(−t)ⁿ (base −t). */
    function baseNegativa(H, { base: t, exp: n, forma }) {
        const b = forma === 'fora' ? t : -t;
        const oposat = forma !== 'par';
        const potencia = b ** n;
        const r = oposat ? -potencia : potencia;
        const enun = (mb = '', me = '', mm = '') => {
            const pp = pot('b', b, 'e', n, mb, me);
            return oposat ? L(T('m', '-', mm), forma === 'dobl' ? pp : pp) : L(pp);
        };
        const texE = forma === 'par' ? `(${-t})^{${n}}` : forma === 'fora' ? `-${t}^{${n}}` : `-(${-t})^{${n}}`;
        H.escriu(enun(), `Calcula: $${texE}$.`);
        H.canvia(
            enun('cami0', 'cami1', oposat ? 'menys' : ''),
            `La base és $${neg(b)}$ i l'exponent, $${n}$.` +
                (oposat ? ' El menys de davant vol dir que després en calcularàs l’oposat.' : '')
        );
        const texP = `${b < 0 ? `(${b})` : b}^{${n}}`;
        const valorLinia = oposat
            ? L(IG('eq'), T('m', '-'), T('pa', '('), T('v', neg(potencia)), T('pt', ')'))
            : L(IG('eq'), T('v', neg(potencia)));
        H.escriu(valorLinia, `Calcula la potència: $${texP} = ${neg(potencia)}$.`, {
            mou: oposat ? { m: 'm' } : {},
            fusiona: { v: ['b', 'e'] },
            final: !oposat,
            titol: 'El signe i el valor',
            perque: { abans: 'Calcula la potència.' },
            detall: D => {
                const sgB = sg(b);
                D.escriu(
                    L({ pot: [[T('sb', `(${sgB})`)], [T('se', String(n))]] }, T('to', '\\to'), T('sr', sg(potencia))),
                    b > 0
                        ? 'Base positiva: el resultat és positiu.'
                        : n % 2 === 0
                          ? 'Base negativa i exponent parell: el resultat és positiu.'
                          : 'Base negativa i exponent senar: el resultat és negatiu.',
                    { mou: { sb: 'b', se: 'e' } }
                );
                const prod = Array(n).fill(Math.abs(b)).join(' \\cdot ');
                D.escriu(
                    L(
                        POT([T('x', String(Math.abs(b)))], [T('y', String(n))]),
                        IG('e1'),
                        T('pr', prod),
                        IG('e2'),
                        T('w', String(Math.abs(potencia)))
                    ),
                    `Ara el valor: $${Math.abs(b)}^{${n}} = ${prod} = ${Math.abs(potencia)}$.`,
                    { mou: { x: 'b@2', y: 'e@2' } }
                );
                D.acaba(`Surt $${neg(potencia)}$.`, {
                    fusiona: { v: ['sr@2', 'w'] },
                    ...(oposat ? { mou: { m: 'm@3' } } : {}),
                });
            },
        });
        if (oposat)
            H.escriu(L(IG('eq'), T('r', neg(r))), `L'oposat de $${neg(potencia)}$ és $${neg(r)}$.`, {
                fusiona: { r: ['m', 'pa', 'v', 'pt'] },
                final: true,
            });
    }

    /** Notació científica (D1): la coma salta una posició per pas, en una fila de xifres gran; al final, el resultat. */
    function notacio(H, p) {
        let ds, inici, desti, final, enunTex;
        if (p.dir === 'to_sci') {
            const v = p.displayVal; // «34500» o «0,00034»
            if (v.includes(',')) {
                const [e, d] = v.split(',');
                ds = [...e, ...d];
                inici = e.length;
            } else {
                ds = [...v];
                inici = ds.length;
            }
            const primera = ds.findIndex(c => c !== '0');
            desti = primera + 1;
            enunTex = v.includes(',') ? v.replace(',', '{,}') : v.replace(/(\d)(?=(\d{3})+$)/g, '$1\\,'); // els milers, només a la part entera
            final = `${p.mantissaStr.replace(',', '{,}')} \\cdot 10^{${p.exp}}`;
        } else {
            const [e, d = ''] = p.mantissaStr.split(',');
            const xs = [...e, ...d];
            while (xs.length < 1 + p.exp) xs.push('0');
            ds = xs;
            inici = 1;
            desti = 1 + p.exp;
            enunTex = `${p.mantissaStr.replace(',', '{,}')} \\cdot 10^{${p.exp}}`;
            final = String(p.value).replace(/(\d)(?=(\d{3})+$)/g, '$1\\,');
        }
        const zeros = p.dir === 'from_sci' ? ds.length - p.mantissaStr.replace(',', '').length : 0;
        H.escriu(
            L(T('en', enunTex)),
            p.dir === 'to_sci'
                ? `Escriu $${enunTex}$ en notació científica.`
                : `Escriu $${enunTex}$ sense la potència de 10.`
        );
        const fila = (coma, gran = true) => ({ xifres: true, ds, coma, inici, gran });
        H.escriu(
            fila(inici),
            p.dir === 'to_sci'
                ? inici === ds.length
                    ? 'La coma és al final del nombre.'
                    : `La coma és després del primer 0.`
                : `La coma és després del ${ds[0]}.` +
                      (zeros ? ` Hi afegeixes ${zeros === 1 ? 'un zero' : `${zeros} zeros`} per poder-la moure.` : ''),
            {
                reparteix: { en: ['c'] },
            }
        );
        const dir = Math.sign(desti - inici);
        for (let k = 1; k <= Math.abs(desti - inici); k++) {
            const coma = inici + dir * k;
            // La mateixa fila (canvia): la coma, amb la mateixa clau, s'hi desplaça; els salts fets es veuen comptats
            H.canvia(fila(coma), `Mou la coma una posició cap a ${dir < 0 ? 'l’esquerra' : 'la dreta'}: ${k}.`);
        }
        // La fila torna a la mida normal (D1: el zoom s'acaba) i s'escriu el resultat
        const salts = Math.abs(desti - inici);
        H.escriu(
            L(IG('eq'), T('r', final)),
            p.dir === 'to_sci'
                ? `Has mogut la coma ${salts} posicions: l'exponent és $${p.exp}$, i queda $${final}$.`
                : `Has mogut la coma ${salts} posicions, tantes com diu l'exponent: $${final}$.`,
            { anterior: fila(desti, false), fusiona: { r: [...ds.map((d, i) => 'd' + i), 'c'] }, final: true }
        );
    }

    /** Exponent zero i negatiu (E1). */
    function exponentNegatiu(H, ex) {
        const d = ex.dades;
        if (ex.tipus === 'prop') return propietat(H, d.forma, d.base, d.m, d.n, { detall: false });
        if (ex.tipus === 'zero') {
            const b = d.base.replace('−', '-').replace(/^(\d+)\/(\d+)$/, '\\tfrac{$1}{$2}');
            const bt = d.forma === 'n' ? b : `(${b})`;
            H.escriu(L(POT([T('b', bt)], [T('e', '0')])), `Calcula: $${bt}^{0}$.`);
            H.escriu(
                L(IG('eq'), T('u', '1')),
                `Qualsevol nombre (que no sigui 0) elevat a 0 dona 1: $${bt}^{0} = 1$.`,
                {
                    fusiona: { u: ['b', 'e'] },
                    final: true,
                    titol: 'Per què',
                    perque: { abans: 'Qualsevol nombre (que no sigui 0) elevat a 0 dona 1.' },
                    detall: D => {
                        D.escriu(
                            L(
                                POT([T('x', bt)], [T('y', '3')]),
                                O('o', ':'),
                                POT([T('x2', bt)], [T('y2', '3')]),
                                IG('i'),
                                POT([T('z', bt)], [T('w', '3-3')]),
                                IG('i2'),
                                POT([T('z2', bt)], [T('w2', '0')])
                            ),
                            `Per exemple, $${bt}^{3} : ${bt}^{3} = ${bt}^{0}$ (restes els exponents)…`,
                            { reparteix: { b: ['x', 'x2', 'z', 'z2'] } }
                        );
                        D.acaba(`… i un nombre dividit per ell mateix dona 1. Per això $${bt}^{0} = 1$.`, {
                            fusiona: { u: ['z2', 'w2'] },
                        });
                    },
                }
            );
            return;
        }
        if (ex.tipus === 'neg') {
            const { a, n } = d;
            H.escriu(L(POT([T('b', String(a))], [T('e', `-${n}`)])), `Calcula: $${a}^{-${n}}$.`);
            H.escriu(
                L(IG('eq'), { frac: [[T('u', '1')], [POT([T('b', String(a))], [T('e', String(n))])]] }),
                `Un exponent negatiu és l'invers: $${a}^{-${n}} = \\dfrac{1}{${a}^{${n}}}$.`,
                {
                    mou: { b: 'b', e: 'e' },
                }
            );
            H.escriu(
                L(IG('eq'), { frac: [[T('u', '1')], [T('v', String(intPow(a, n)))]] }),
                `Calcula la potència: $${a}^{${n}} = ${intPow(a, n)}$.`,
                {
                    mou: { u: 'u' },
                    fusiona: { v: ['b', 'e'] },
                    final: true,
                }
            );
            return;
        }
        // fracneg: (p/q)^−n = (q/p)^n = qⁿ/pⁿ
        const { p: pp, q, n } = d;
        H.escriu(
            L(
                POT(
                    [T('pa', '('), { frac: [[T('p', String(pp))], [T('q', String(q))]] }, T('pt', ')')],
                    [T('e', `-${n}`)]
                )
            ),
            `Calcula: $\\left(\\dfrac{${pp}}{${q}}\\right)^{-${n}}$.`
        );
        H.escriu(
            L(
                IG('eq'),
                POT(
                    [T('pa', '('), { frac: [[T('q', String(q))], [T('p', String(pp))]] }, T('pt', ')')],
                    [T('e', String(n))]
                )
            ),
            `Gira la fracció i canvia el signe de l'exponent: $\\left(\\dfrac{${q}}{${pp}}\\right)^{${n}}$.`,
            {
                mou: { p: 'p', q: 'q', e: 'e', pa: 'pa', pt: 'pt' },
            }
        );
        H.escriu(
            L(IG('eq'), { frac: [[T('n1', String(intPow(q, n)))], [T('d1', String(intPow(pp, n)))]] }),
            `Eleva el numerador i el denominador: $\\dfrac{${q}^{${n}}}{${pp}^{${n}}} = \\dfrac{${intPow(q, n)}}{${intPow(pp, n)}}$.`,
            {
                fusiona: { n1: ['q', 'e'], d1: ['p'] },
                final: true,
            }
        );
    }

    /** Operacions en notació científica (D2): mantisses, potències de 10 i, si cal, l'ajust. */
    function operacioNotacio(H, ex) {
        const { m1, e1, m2, e2, op, m0, e0, m, e } = ex.dades;
        const o = op === '·' ? '\\cdot' : ':';
        H.escriu(
            L(
                T('a1', '('),
                T('m1', decTex(m1)),
                O('x1', '\\cdot'),
                POT([T('d1', '10')], [T('e1', neg(e1))]),
                T('a2', ')'),
                O('op', o),
                T('b1', '('),
                T('m2', decTex(m2)),
                O('x2', '\\cdot'),
                POT([T('d2', '10')], [T('e2', neg(e2))]),
                T('b2', ')')
            ),
            `Calcula: $(${decTex(m1)} \\cdot 10^{${neg(e1)}}) ${o} (${decTex(m2)} \\cdot 10^{${neg(e2)}})$.`
        );
        H.escriu(
            L(
                IG('eq'),
                T('mm', decTex(m0)),
                O('x', '\\cdot'),
                POT([T('d1', '10')], [T('e1', neg(e1))]),
                O('o2', o),
                POT([T('d2', '10')], [T('e2', neg(e2))])
            ),
            `${op === '·' ? 'Multiplica' : 'Divideix'} les mantisses: $${decTex(m1)} ${o} ${decTex(m2)} = ${decTex(m0)}$.`,
            { fusiona: { mm: ['m1', 'op', 'm2'] }, mou: { d1: 'd1', e1: 'e1', d2: 'd2', e2: 'e2' } }
        );
        const ajust = comRacional(m).join('/') !== comRacional(m0).join('/');
        H.escriu(
            L(IG('eq'), T('mm', decTex(m0)), O('x', '\\cdot'), POT([T('d', '10')], [T('ee', neg(e0))])),
            `${op === '·' ? 'Suma' : 'Resta'} els exponents: $${neg(e1)} ${op === '·' ? '+' : '-'} ${e2 < 0 ? `(${e2})` : e2} = ${neg(e0)}$.`,
            { mou: { mm: 'mm' }, fusiona: { d: ['d1', 'd2'], ee: ['e1', 'o2', 'e2'] }, final: !ajust }
        );
        if (ajust)
            H.escriu(
                L(IG('eq'), T('mm', decTex(m)), O('x', '\\cdot'), POT([T('d', '10')], [T('ee', neg(e))])),
                `La mantissa ha de ser entre 1 i 10: $${decTex(m0)} \\cdot 10^{${neg(e0)}} = ${decTex(m)} \\cdot 10^{${neg(e)}}$.`,
                { mou: { mm: 'mm', d: 'd', ee: 'ee' }, final: true }
            );
    }

    // ---- LES FILES ----

    const filesCache = new WeakMap();
    function files(ex) {
        if (filesCache.has(ex)) return filesCache.get(ex);
        const tancat = guioDe(ex, new Set(), 200).passos;
        const oberts = new Set(tancat.filter(p => p.teDetall).map(p => p.id));
        let n = 0;
        for (const p of guioDe(ex, oberts, 200).passos) p.files.forEach((f, i) => f && (n = Math.max(n, i + 1)));
        filesCache.set(ex, n);
        return n;
    }
    const passos = (ex, { oberts = new Set() } = {}) => guioDe(ex, oberts, files(ex)).passos;

    return Object.freeze({ NIVELLS, exercici, passos, files });
})();
