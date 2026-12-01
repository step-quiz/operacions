/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/logaritmes/resolucio.js
 * ROL: «Resolució pas a pas» de «Logaritmes» (escenari B, resolucio.html?activitat=logaritmes; Batxillerat, sense
 *      codi). Decisions del David (01/12/2026, revisió «Pissarra A9 · Logaritmes» i un diàleg; docs/pissarra/STATE.md
 *      decisió 38).
 * ARQUITECTURA:
 * - Mòdul PUR (sense DOM), exportat com a ResolucioLG. exercici(nivell): els generadors de l'activitat. Nivells:
 *   1 la definició (math-engine.js exerciciDefinicio: log₂ 8, log₃ 1/9, log₄ 8, ln e²…), 2 exponencials amb la
 *   mateixa base (equacions.js equacioMateixaBase), 3 logarítmiques senzilles (equacioLogSimple), 4 logarítmiques
 *   amb propietats (equacioLogSuma). Calcular, desenvolupar i agrupar amb propietats: una pissarra posterior.
 * - Format Batxillerat (P7): poden moure's més peces per pas, però una sola propietat per pas.
 * - «Vull més detall» (P5): a «escriure com a potència» (8 = 2 · 2 · 2 = 2³; 1/9 = 1/3² = 3⁻²; 8 = 2³ i 4 = 2²).
 * - Les logarítmiques: comprovar cada solució és un pas fix (l'argument de cada logaritme ha de ser positiu; la
 *   falsa es descarta), i una línia final amb la solució. Les exponencials, sense comprovació (P6).
 * DEPENDÈNCIES: pissarra/formules.js, algebra/racionals.js, logaritmes/math-engine.js i equacions.js.
 * ============================================================================
 */
import { racional, texRacional } from '../algebra/racionals.js';
import { guio, historial, P, pintaTex } from '../pissarra/formules.js';
import { equacioLogSimple, equacioLogSuma, equacioMateixaBase, texPolEQ } from './equacions.js';
import { exerciciDefinicio, texLog, texPotenciaValor } from './math-engine.js';

export const ResolucioLG = (() => {
    const NIVELLS = Object.freeze([1, 2, 3, 4]);

    function exercici(nivell = 1) {
        const nv = Math.min(Math.max(Number(nivell) || 1, 1), 4);
        if (nv === 1) {
            const q = exerciciDefinicio(Math.random() < 0.5 ? 1 : 2);
            return { nivell: 1, tipus: 'definicio', ...q.passos[0].dades };
        }
        if (nv === 2) return { nivell: 2, tipus: 'mateixaBase', ...equacioMateixaBase().passos[0].dades };
        if (nv === 3) return { nivell: 3, tipus: 'logSimple', ...equacioLogSimple().passos[0].dades };
        return { nivell: 4, tipus: 'logSuma', ...equacioLogSuma().passos[0].dades };
    }

    // ---- TeX ----
    const lin = (p, q) =>
        texPolEQ([
            [p, 'x'],
            [q, ''],
        ]);
    const tr = v => texRacional(v);
    const texK = k => tr(k).replace('\\dfrac', '\\frac');
    const pot = (b, e) => `${b}^{${e}}`;
    const valorPot = (a, j) => (j >= 0 ? String(a ** j) : `\\dfrac{1}{${a ** -j}}`);
    /** Per al detall: n com a producte de la base (2 · 2 · 2), si l'exponent és petit. */
    const producte = (a, k) => Array(k).fill(a).join(' \\cdot ');

    // ---- EL GUIÓ ----
    function guioDe(ex, oberts, nFiles) {
        const g = guio(nFiles);
        const H = historial(g, { prefix: 'G', oberts, objectiu: true, pinta: pintaTex });
        const q = P('q', '=');
        if (ex.tipus === 'definicio') definicio(H, ex, q);
        else if (ex.tipus === 'mateixaBase') mateixaBase(H, ex, q);
        else if (ex.tipus === 'logSimple') logSimple(H, ex, q);
        else logSuma(H, ex, q);
        return g;
    }

    /** log_b x: x com a potència de la base (amb detall) i log_b b^k = k. */
    function definicio(H, ex, q) {
        const { b, k, base } = ex;
        const bTex = b === 'e' ? 'e' : String(b);
        const xTex = texPotenciaValor(b, k);
        const arg = xTex.startsWith('\\tfrac') || xTex.includes('{,}') ? `\\left(${xTex}\\right)` : xTex;
        const lg = texLog(b);
        const potK = pot(bTex, texK(k));
        H.escriu(
            [P('lg', lg), P('x', arg)],
            `Calcula $${lg} ${arg}$: és l’exponent al qual cal elevar $${bTex}$ per obtenir $${xTex}$.`
        );
        const [n, d] = k;
        let detall;
        if (base) {
            // La base és c^m i l'argument c^j: x = c^j i b = c^m, per tant x = b^{j/m}
            const { c, m } = base;
            detall = D => {
                D.escriu(
                    [P('x', xTex), q, P('p', pot(c, n)), P('s', `\\text{ i } ${b} = ${pot(c, m)}`)],
                    `Escriu $${xTex}$ i la base, $${b}$, com a potències de $${c}$: $${xTex} = ${pot(c, n)}$ i $${b} = ${pot(c, m)}$.`,
                    { mou: { x: 'x' } }
                );
                D.acaba(
                    `Com que $${c} = ${b}^{\\frac{1}{${m}}}$, $${xTex} = ${pot(c, n)} = ${b}^{\\frac{${n}}{${m}}}$.`,
                    { mou: { x: 'x', q: 'q' }, fusiona: { v: ['p', 's'] } }
                );
            };
        } else if (b !== 'e' && d === 1 && n >= 2 && n <= 6)
            detall = D => {
                D.escriu(
                    [P('x', xTex), q, P('p', producte(b, n))],
                    `$${xTex}$ és $${b}$ multiplicat $${n}$ vegades per si mateix.`,
                    { mou: { x: 'x' } }
                );
                D.acaba(`Amb exponent: $${producte(b, n)} = ${potK}$.`, {
                    mou: { x: 'x', q: 'q' },
                    fusiona: { v: ['p'] },
                });
            };
        else if (b !== 'e' && d === 1 && n < 0)
            detall = D => {
                D.escriu(
                    [P('x', xTex), q, P('p', `\\dfrac{1}{${pot(b, -n)}}`)],
                    `El denominador és una potència de $${b}$: $${b ** -n} = ${pot(b, -n)}$.`,
                    { mou: { x: 'x' } }
                );
                D.acaba(`Un exponent negatiu vol dir l’invers: $\\dfrac{1}{${pot(b, -n)}} = ${potK}$.`, {
                    mou: { x: 'x', q: 'q' },
                    fusiona: { v: ['p'] },
                });
            };
        H.escriu(
            [P('x', xTex), q, P('v', potK)],
            `Escriu $${xTex}$ com a potència de $${bTex}$: $${xTex} = ${potK}$.`,
            {
                mou: { x: 'x' },
                detall,
            }
        );
        H.escriu(
            [P('lg', lg), P('x', arg), q, P('lg2', lg), P('v', potK), P('q2', '='), P('k', tr(k), 'solucio')],
            `Per la definició de logaritme, $${lg === '\\ln' ? '\\ln e^k' : `\\log_a a^k`} = k$: $${lg} ${arg} = ${tr(k)}$.`,
            { mou: { x: 'x@2', v: 'v' }, reparteix: { 'lg@2': ['lg', 'lg2'] }, final: true }
        );
    }

    /** B^{px+q} = a^j: les dues bases com a potències de a, la potència d'una potència, igualar exponents. */
    function mateixaBase(H, ex, q) {
        const { a, i, j, p, q: qq, B, x } = ex;
        const e0 = lin(p, qq);
        const dreta = valorPot(a, j);
        H.escriu(
            [P('B', pot(B, `${e0}`)), q, P('D', dreta)],
            `Resol l’equació exponencial $${pot(B, e0)} = ${dreta}$.`
        );
        // 1. Les dues bases com a potències de a (amb detall)
        const bPot = `\\left(${pot(a, i)}\\right)^{${e0}}`;
        const dPot = pot(a, j);
        const detallBase = D => {
            const parts = [`${B} = ${producte(a, i)} = ${pot(a, i)}`];
            if (j >= 2) parts.push(`${a ** j} = ${producte(a, j)} = ${pot(a, j)}`);
            else if (j < 0) parts.push(`\\dfrac{1}{${a ** -j}} = \\dfrac{1}{${pot(a, -j)}} = ${pot(a, j)}`);
            else parts.push(`${a ** j} = ${pot(a, j)}`);
            D.escriu(
                [P('t', parts.join('\\text{ i }'))],
                `Escriu cada nombre com a potència de $${a}$${j < 0 ? ' (un exponent negatiu vol dir l’invers)' : ''}.`,
                { mou: { t: 'B' } }
            );
            D.acaba(`Substitueix-les a l’equació: $${bPot} = ${dPot}$.`, {
                mou: { q: 'q@2' },
                fusiona: { B: ['t'], D: ['D@2'] },
            });
        };
        H.escriu(
            [P('B', bPot), q, P('D', dPot)],
            `Escriu les dues bases com a potències de $${a}$: $${B} = ${pot(a, i)}$ i $${dreta} = ${dPot}$.`,
            {
                mou: { B: 'B', q: 'q', D: 'D' },
                detall: detallBase,
            }
        );
        // 2. La potència d'una potència
        const amb = qq ? `${i}(${e0})` : `${i * p}x`;
        H.escriu(
            [P('B', pot(a, amb)), q, P('D', dPot)],
            `La potència d’una potència: es multipliquen els exponents, $\\left(${pot(a, i)}\\right)^{${e0}} = ${pot(a, amb)}$.`,
            {
                mou: { B: 'B', q: 'q', D: 'D' },
            }
        );
        const e2 = lin(i * p, i * qq);
        if (qq)
            H.escriu([P('B', pot(a, e2)), q, P('D', dPot)], `Treu el parèntesi de l’exponent: $${amb} = ${e2}$.`, {
                mou: { B: 'B', q: 'q', D: 'D' },
            });
        // 3. Igualar els exponents
        H.escriu(
            [P('e', e2), q, P('j', String(j))],
            `Les dues potències són iguals i tenen la mateixa base, $${a}$: els exponents també ho són.`,
            { mou: { e: 'B', q: 'q', j: 'D' } }
        );
        // 4. L'equació de primer grau
        const dreta2 = j - i * qq;
        if (qq)
            H.escriu(
                [P('e', lin(i * p, 0)), q, P('j', String(dreta2))],
                `Passa el $${i * qq}$ a l’altre membre: $${lin(i * p, 0)} = ${dreta2}$.`,
                {
                    mou: { e: 'e', q: 'q', j: 'j' },
                }
            );
        // (i ≥ 2: sempre cal dividir)
        H.escriu([P('x', 'x'), q, P('v', tr(x), 'solucio')], `Divideix entre $${i * p}$: $x = ${tr(x)}$.`, {
            mou: { x: 'e', q: 'q' },
            fusiona: { v: ['j'] },
            final: true,
        });
    }

    /** Comprovar una solució: els arguments dels logaritmes (args: [[tex, valor en TeX, valor numèric]]). */
    function comprova(H, xTex, args, q, refs) {
        const bona = args.every(([, , v]) => v > 0);
        const dolent = args.find(([, , v]) => v <= 0);
        const linia = bona
            ? `x = ${xTex}:\\quad ${args.map(([t, v]) => `${t} = ${v} > 0`).join(',\\quad ')}\\quad\\checkmark`
            : `x = ${xTex}:\\quad ${dolent[0]} = ${dolent[1]} \\le 0`;
        H.escriu(
            [P('c', linia)],
            bona
                ? `Comprova $x = ${xTex}$: ${args.length > 1 ? 'els arguments dels logaritmes són positius' : 'l’argument del logaritme és positiu'}. És solució.`
                : `Comprova $x = ${xTex}$: $${dolent[0]}$ val $${dolent[1]}$, i no hi ha logaritme d’un nombre negatiu ni de zero. No és solució.`,
            { mou: { c: refs } }
        );
        return bona;
    }

    /** log_b(px + q) = m: la definició, la x i comprovar-la. */
    function logSimple(H, ex, q) {
        const { b, m, p, q: qq, N, x } = ex;
        const lg = texLog(b);
        const A = lin(p, qq);
        H.escriu(
            [P('lg', lg), P('A', `(${A})`), q, P('m', String(m))],
            `Resol l’equació logarítmica $${lg}(${A}) = ${m}$.`
        );
        const bm = pot(b, m);
        H.escriu(
            [P('A', A), q, P('m', bm)],
            `Per la definició de logaritme, $\\log_b A = m \\iff A = b^m$: $${A} = ${bm}$.`,
            {
                mou: { A: 'A', q: 'q', m: 'm' },
            }
        );
        const nTex = tr(N);
        H.escriu([P('A', A), q, P('m', nTex)], `Calcula la potència: $${bm} = ${nTex}$.`, {
            mou: { A: 'A', q: 'q', m: 'm' },
        });
        const dreta = racional(N[0] - qq * N[1], N[1]);
        H.escriu(
            [P('A', lin(p, 0)), q, P('m', tr(dreta))],
            `Passa el $${qq}$ a l’altre membre: $${lin(p, 0)} = ${tr(dreta)}$.`,
            {
                mou: { A: 'A', q: 'q', m: 'm' },
            }
        );
        if (p !== 1)
            H.escriu([P('A', 'x'), q, P('m', tr(x))], `Divideix entre $${p}$: $x = ${tr(x)}$.`, {
                mou: { A: 'A', q: 'q', m: 'm' },
            });
        const xTex = tr(x);
        // (l'argument val N = b^m, sempre positiu)
        comprova(H, xTex, [[A, tr(N), N[0] / N[1]]], q, 'm');
        H.escriu(
            [P('s', '\\text{Solució: }'), P('x', 'x'), P('q', '='), P('v', xTex, 'solucio')],
            `La solució és $x = ${xTex}$.`,
            {
                mou: { v: 'm@2' },
                final: true,
            }
        );
    }

    /** log_b(x + u) + log_b(x − d) = m: un sol logaritme, la definició, el segon grau i comprovar les dues. */
    function logSuma(H, ex, q) {
        const { b, m, N, u, d, bona, falsa } = ex;
        const lg = texLog(b);
        const A1 = lin(1, u),
            A2 = lin(1, -d);
        const f1 = u ? `(${A1})` : 'x',
            f2 = d ? `(${A2})` : 'x';
        H.escriu(
            [
                P('l1', `${lg}${u ? `(${A1})` : ' x'}`),
                P('s', '+'),
                P('l2', `${lg}${d ? `(${A2})` : ' x'}`),
                q,
                P('m', String(m)),
            ],
            `Resol l’equació logarítmica.`
        );
        H.escriu(
            [P('l1', `${lg}\\big(${f1}${f2}\\big)`), q, P('m', String(m))],
            `La suma de logaritmes és el logaritme del producte: $\\log M + \\log N = \\log(M \\cdot N)$.`,
            { mou: { q: 'q', m: 'm' }, fusiona: { l1: ['l1', 's', 'l2'] } }
        );
        H.escriu(
            [P('l1', `${f1}${f2}`), q, P('m', pot(b, m))],
            `Per la definició de logaritme: $${f1}${f2} = ${pot(b, m)}$.`,
            {
                mou: { l1: 'l1', q: 'q', m: 'm' },
            }
        );
        H.escriu([P('l1', `${f1}${f2}`), q, P('m', String(N))], `Calcula la potència: $${pot(b, m)} = ${N}$.`, {
            mou: { l1: 'l1', q: 'q', m: 'm' },
        });
        const B = u - d,
            C = -(u * d + N);
        const quad = texPolEQ([
            [1, 'x^2'],
            [B, 'x'],
            [C, ''],
        ]);
        H.escriu(
            [P('l1', quad), q, P('m', '0')],
            `Desenvolupa el producte i passa-ho tot a un membre: $${quad} = 0$.`,
            {
                mou: { l1: 'l1', q: 'q' },
            }
        );
        H.escriu(
            [P('r', `x_1 = ${bona},\\quad x_2 = ${falsa}`)],
            `Resol l’equació de segon grau: $x_1 = ${bona}$ i $x_2 = ${falsa}$.`,
            { mou: { r: 'l1' } }
        );
        comprova(
            H,
            String(bona),
            [
                [A1, bona + u, bona + u],
                [A2, bona - d, bona - d],
            ],
            q,
            'r'
        );
        comprova(
            H,
            String(falsa),
            [
                [A1, falsa + u, falsa + u],
                [A2, falsa - d, falsa - d],
            ],
            q,
            'r@2'
        );
        H.escriu(
            [P('s', '\\text{Solució: }'), P('x', 'x'), P('q', '='), P('v', String(bona), 'solucio')],
            `L’única solució és $x = ${bona}$; $x = ${falsa}$ és falsa.`,
            {
                mou: { v: 'r@3' },
                final: true,
            }
        );
    }

    const filesCache = new WeakMap();
    function files(ex) {
        if (filesCache.has(ex)) return filesCache.get(ex);
        const tancat = guioDe(ex, new Set(), 24).passos;
        const oberts = new Set(tancat.filter(p => p.teDetall).map(p => p.id));
        let nf = 0;
        for (const p of guioDe(ex, oberts, 24).passos) p.files.forEach((f, i) => f && (nf = Math.max(nf, i + 1)));
        filesCache.set(ex, nf);
        return nf;
    }
    function passos(ex, { oberts = new Set() } = {}) {
        return guioDe(ex, oberts, files(ex)).passos;
    }

    return Object.freeze({ NIVELLS, exercici, passos, files });
})();
