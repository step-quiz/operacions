/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/radicals/resolucio.js
 * ROL: «Resolució pas a pas» de «Radicals» (escenari B, resolucio.html?activitat=radicals). Decisions del David
 *      (01/12/2026, revisió «Pissarra E3 · Radicals»; docs/pissarra/STATE.md decisió 41).
 * ARQUITECTURA:
 * - Mòdul PUR (sense DOM), exportat com a ResolucioRA. exercici(nivell): un generador propi amb els mateixos rangs
 *   que l'activitat (radicals.js els té dins del controlador, amb DOM i amb estat). Nivells: 1 extreure factors
 *   (√72), 2 producte (√6 · √12), 3 quocient (√50 / √2), 4 amb coeficients (3√2 · 2√6 o 6√30 / 2√5).
 * - Extreure factors (decisió 28 i E1): la descomposició en factors primers del radicand (72 = 2³ · 3², amb
 *   «Vull més detall»: l'arbre de factors, el de la pissarra «Descompondre en factors primers», ResolucioFA.eines,
 *   cada vegada que surt una descomposició), separar els quadrats (2³ = 2² · 2), cada quadrat surt de l'arrel sense
 *   l'exponent, i es multipliquen els de fora. Els factors que surten en un color (cami0) i el que es queda dins,
 *   en un altre (cami1).
 * - Producte i quocient (P1, P2): la propietat al text, √a · √b = √(a · b), √a / √b = √(a/b), el càlcul i extreure
 *   factors. Amb coeficients (P3): coeficients i radicands per separat, després extreure factors.
 * - Una línia per pas; cada línia nova comença amb «=».
 * DEPENDÈNCIES: pissarra/formules.js, utils.js, factoritzar/resolucio.js (l'arbre), factoritzar/math-engine.js.
 * ============================================================================
 */
import { guio, historial, marca, P, pintaTex } from '../pissarra/formules.js';
import { pick } from '../utils.js';
import { primeFactorization } from '../factoritzar/math-engine.js';
import { ResolucioFA } from '../factoritzar/resolucio.js';

export const ResolucioRA = (() => {
    const NIVELLS = Object.freeze([1, 2, 3, 4]);
    const quadrat = n => Number.isInteger(Math.sqrt(n));
    const parelles = n => {
        const out = [];
        for (let a = 2; a * a <= n; a++) if (n % a === 0 && a !== n / a) out.push([a, n / a]);
        return out.filter(([x, y]) => !quadrat(x) && !quadrat(y));
    };

    // ---- EL GENERADOR (els rangs de l'activitat) ----
    const BASES1 = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15];
    const QUADRATS1 = [4, 9, 16, 25];
    const BASES2 = [2, 3, 5, 7];
    function exercici(nivell = 1) {
        const nv = Math.min(Math.max(Number(nivell) || 1, 1), 4);
        for (;;) {
            if (nv === 1) return { nivell: 1, tipus: 'extreu', n: pick(BASES1) * pick(QUADRATS1) };
            if (nv === 2) {
                const c = pick([2, 3, 4, 5]) ** 2 * pick(BASES2);
                const ps = parelles(c);
                if (!ps.length) continue;
                const [r1, r2] = pick(ps);
                return { nivell: 2, tipus: 'producte', r1, r2 };
            }
            if (nv === 3) {
                const c = pick([2, 3, 4, 5]) ** 2 * pick(BASES2);
                const ms = [2, 3, 5].filter(m => !quadrat(c * m));
                if (!ms.length) continue;
                const m = pick(ms);
                return { nivell: 3, tipus: 'quocient', num: c * m, den: m };
            }
            if (Math.random() < 0.5) {
                const c1 = pick([2, 3, 4]),
                    c2 = pick([2, 3]);
                // (fins que hi ha alguna parella: si no, el nivell 4 acabaria fent gairebé sempre quocients)
                let ps;
                do ps = parelles(pick([2, 3]) ** 2 * pick(BASES2));
                while (!ps.length);
                const [r1, r2] = pick(ps);
                return { nivell: 4, tipus: 'producteCoef', c1, c2, r1, r2 };
            }
            const q = pick([2, 3]),
                d = pick([2, 3]),
                e = pick([2, 3, 5]);
            const b = pick([2, 3]) ** 2 * pick(BASES2) * e;
            if (quadrat(b)) continue;
            return { nivell: 4, tipus: 'quocientCoef', a: q * d, b, d, e };
        }
    }

    // ---- TeX ----
    const pot = (p, e) => (e === 1 ? String(p) : `${p}^{${e}}`);
    const producte = fs => fs.join(' \\cdot ');
    const coefRad = (c, r) => (r === 1 ? String(c) : `${c === 1 ? '' : c}\\sqrt{${r}}`);
    /** Els factors primers [[p, e], …] de n. */
    const factors = n => {
        const f = primeFactorization(n);
        return Object.entries(f)
            .map(([p, e]) => [Number(p), e])
            .sort((x, y) => x[0] - y[0]);
    };

    // ---- L'arbre de factors (el detall), amb les eines de la pissarra de factorització ----
    const { arbre, posicions, R } = ResolucioFA.eines;
    function arbreSvg(n) {
        return {
            pinta: clauDe => {
                const arrel = arbre(n);
                const { pos, w, h } = posicions(arrel);
                const parts = [];
                const dibuixa = node => {
                    const p = pos.get(node.cami);
                    if (node.fills)
                        node.fills.forEach(f => {
                            const q = pos.get(f.cami);
                            parts.push(
                                `<line class="pis-ra-branca" x1="${p.x}" y1="${p.y + 8}" x2="${q.x}" y2="${q.y - 18}"/>`
                            );
                            dibuixa(f);
                        });
                    else parts.push(`<circle class="pis-ra-primer" cx="${p.x}" cy="${p.y - 6}" r="${R}"/>`);
                    const k = node.cami === 'r' ? ` data-k="${clauDe('n')}"` : '';
                    parts.push(
                        `<text class="pis-ra-node" x="${p.x}" y="${p.y}" text-anchor="middle"${k}>${node.v}</text>`
                    );
                };
                dibuixa(arrel);
                return `<svg class="pis-ra-arbre" viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-label="Arbre de factors de ${n}">${parts.join('')}</svg>`;
            },
        };
    }

    // ---- EL GUIÓ ----
    function guioDe(ex, oberts, nFiles) {
        const g = guio(nFiles);
        const H = historial(g, {
            prefix: 'R',
            pinta: (l, k) => (Array.isArray(l) ? pintaTex(l, k) : l.pinta(k)),
            oberts,
            objectiu: true,
        });
        const q = P('q', '=');
        if (ex.tipus === 'extreu') {
            H.escriu(
                [P('v', `\\sqrt{${ex.n}}`)],
                `Simplifica $\\sqrt{${ex.n}}$: treu de l’arrel tots els factors que puguis.`
            );
            extreu(H, ex.n, 1, q, { primera: true });
        } else if (ex.tipus === 'producte') {
            const { r1, r2 } = ex;
            H.escriu(
                [P('v', `\\sqrt{${r1}} \\cdot \\sqrt{${r2}}`)],
                `Calcula $\\sqrt{${r1}} \\cdot \\sqrt{${r2}}$ i simplifica el resultat.`
            );
            H.escriu(
                [q, P('v', `\\sqrt{${r1} \\cdot ${r2}}`)],
                `El producte d’arrels és l’arrel del producte: $\\sqrt{a} \\cdot \\sqrt{b} = \\sqrt{a \\cdot b}$.`,
                {
                    fusiona: { v: ['v'] },
                }
            );
            H.escriu([q, P('v', `\\sqrt{${r1 * r2}}`)], `Multiplica: $${r1} \\cdot ${r2} = ${r1 * r2}$.`, {
                mou: { q: 'q', v: 'v' },
            });
            extreu(H, r1 * r2, 1, q);
        } else if (ex.tipus === 'quocient') {
            const { num, den } = ex;
            H.escriu(
                [P('v', `\\dfrac{\\sqrt{${num}}}{\\sqrt{${den}}}`)],
                `Calcula $\\dfrac{\\sqrt{${num}}}{\\sqrt{${den}}}$ i simplifica el resultat.`
            );
            H.escriu(
                [q, P('v', `\\sqrt{\\dfrac{${num}}{${den}}}`)],
                `El quocient d’arrels és l’arrel del quocient: $\\dfrac{\\sqrt{a}}{\\sqrt{b}} = \\sqrt{\\dfrac{a}{b}}$.`,
                {
                    fusiona: { v: ['v'] },
                }
            );
            H.escriu([q, P('v', `\\sqrt{${num / den}}`)], `Divideix: $${num} : ${den} = ${num / den}$.`, {
                mou: { q: 'q', v: 'v' },
            });
            extreu(H, num / den, 1, q);
        } else if (ex.tipus === 'producteCoef') {
            const { c1, c2, r1, r2 } = ex;
            H.escriu(
                [P('v', `${coefRad(c1, r1)} \\cdot ${coefRad(c2, r2)}`)],
                `Calcula $${coefRad(c1, r1)} \\cdot ${coefRad(c2, r2)}$ i simplifica el resultat.`
            );
            H.escriu(
                [q, P('c', `${c1} \\cdot ${c2}`), P('v', `\\sqrt{${r1} \\cdot ${r2}}`)],
                `Els coeficients es multipliquen entre ells, i els radicands, entre ells (dins d’una sola arrel).`,
                {
                    reparteix: { v: ['c', 'v'] },
                }
            );
            H.escriu(
                [q, P('c', String(c1 * c2)), P('v', `\\sqrt{${r1 * r2}}`)],
                `Multiplica: $${c1} \\cdot ${c2} = ${c1 * c2}$ i $${r1} \\cdot ${r2} = ${r1 * r2}$.`,
                {
                    mou: { q: 'q', c: 'c', v: 'v' },
                }
            );
            extreu(H, r1 * r2, c1 * c2, q);
        } else {
            const { a, b, d, e } = ex;
            H.escriu(
                [P('v', `\\dfrac{${coefRad(a, b)}}{${coefRad(d, e)}}`)],
                `Calcula $\\dfrac{${coefRad(a, b)}}{${coefRad(d, e)}}$ i simplifica el resultat.`
            );
            H.escriu(
                [q, P('c', `\\dfrac{${a}}{${d}}`), P('v', `\\sqrt{\\dfrac{${b}}{${e}}}`)],
                `Els coeficients es divideixen entre ells, i els radicands, entre ells (dins d’una sola arrel).`,
                {
                    reparteix: { v: ['c', 'v'] },
                }
            );
            H.escriu(
                [q, P('c', String(a / d)), P('v', `\\sqrt{${b / e}}`)],
                `Divideix: $${a} : ${d} = ${a / d}$ i $${b} : ${e} = ${b / e}$.`,
                {
                    mou: { q: 'q', c: 'c', v: 'v' },
                }
            );
            extreu(H, b / e, a / d, q);
        }
        return g;
    }

    /**
     * Extreure factors de c·√n: la descomposició (amb l'arbre com a detall), separar els quadrats, treure'ls i
     * multiplicar els de fora. primera: la línia anterior és √n sol (el principi del nivell 1).
     */
    function extreu(H, n, c, q, { primera = false } = {}) {
        const fs = factors(n);
        const fora = c === 1 ? [] : [String(c)];
        // El coeficient de davant (si no és 1) és una peça pròpia, «c»
        const C = c === 1 ? [] : [P('c', String(c))];
        const mouC = c === 1 ? {} : { c: 'c' };
        // 1. La descomposició
        const texF = producte(fs.map(([p, e]) => pot(p, e)));
        const lin1 = primera
            ? [P('v', `\\sqrt{${n}}`), q, P('f', `\\sqrt{${texF}}`)]
            : [q, ...C, P('f', `\\sqrt{${texF}}`)];
        H.escriu(lin1, `Descompon ${n} en factors primers: $${n} = ${texF}$.`, {
            mou: primera ? { v: 'v' } : { q: 'q', ...mouC, f: 'v' },
            detall: D => {
                D.escriu(
                    arbreSvg(n),
                    `Fes l’arbre de factors de $${n}$: el parteixes en dos factors, i cada factor, fins que tots són primers (encerclats).`,
                    {
                        mou: { n: 'v' },
                    }
                );
                D.acaba(
                    `Agrupa els primers iguals en potències: $${n} = ${texF}$.`,
                    primera ? { mou: { v: 'v@2' } } : { mou: { q: 'q@2', ...(c === 1 ? {} : { c: 'c@2' }) } }
                );
            },
        });
        // 2. Separar els quadrats (amb colors: el que surt i el que es queda dins)
        const surten = fs.filter(([, e]) => e >= 2).map(([p, e]) => [p, 2 * Math.floor(e / 2)]);
        const dins = fs.filter(([, e]) => e % 2 === 1).map(([p]) => p);
        const texColor = producte([
            ...surten.map(([p, e]) => marca(pot(p, e), 'cami0')),
            ...dins.map(p => marca(String(p), 'cami1')),
        ]);
        const calSeparar = fs.some(([, e]) => e >= 3 && e % 2 === 1);
        H.escriu(
            [q, ...C, P('f', `\\sqrt{${texColor}}`)],
            calSeparar
                ? `Separa els quadrats: ${fs
                      .filter(([, e]) => e >= 3 && e % 2 === 1)
                      .map(([p, e]) => `$${pot(p, e)} = ${pot(p, 2 * Math.floor(e / 2))} \\cdot ${p}$`)
                      .join(', ')}. Els que tenen exponent parell podran sortir de l’arrel.`
                : `Els factors amb exponent parell podran sortir de l’arrel; ${dins.length ? 'la resta es queda dins' : 'aquí no en queda cap dins'}.`,
            { mou: { q: 'q', ...mouC, f: 'f' } }
        );
        // 3. Treure'ls: √(p²) = p (√(p⁴) = p²)
        const out = surten.map(([p, e]) => marca(pot(p, e / 2), 'cami0'));
        const restaDins = dins.reduce((x, p) => x * p, 1);
        const texOut = producte([...fora, ...out]);
        const valorFora = c * surten.reduce((x, [p, e]) => x * p ** (e / 2), 1);
        // Cal un últim pas si fora hi ha més d'un factor (o una potència) o dins n'hi ha més d'un
        const multiplicaFora = fora.length + out.length > 1 || surten.some(([, e]) => e >= 4);
        const calMultiplicar = multiplicaFora || dins.length > 1;
        H.escriu(
            [
                q,
                P('o', texOut),
                ...(restaDins === 1 ? [] : [P('f', `\\sqrt{${marca(producte(dins.map(String)), 'cami1')}}`)]),
            ],
            `Cada factor amb exponent parell surt de l’arrel amb l’exponent dividit entre 2: ${surten
                .map(([p, e]) => `$\\sqrt{${pot(p, e)}} = ${pot(p, e / 2)}$`)
                .join(', ')}.`,
            {
                mou: restaDins === 1 ? { q: 'q' } : { q: 'q', f: 'f' },
                fusiona: { o: c === 1 ? ['f'] : ['c', 'f'] },
                final: !calMultiplicar,
            }
        );
        // 4. Multiplicar els de fora (si n'hi ha més d'un, o una potència)
        if (calMultiplicar)
            H.escriu(
                [q, P('o', coefRad(valorFora, restaDins), 'solucio')],
                `Multiplica${multiplicaFora ? ` els de fora, $${texOut.replace(/\\htmlData\{marca=cami\d\}\{([^}]*)\}/g, '$1')} = ${valorFora}$` : ''}${dins.length > 1 ? `${multiplicaFora ? ', i' : ''} els de dins, $${producte(dins.map(String))} = ${restaDins}$` : ''}.`,
                {
                    mou: { q: 'q' },
                    fusiona: { o: restaDins === 1 ? ['o'] : ['o', 'f'] },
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
