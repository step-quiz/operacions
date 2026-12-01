/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/parabola/resolucio.js
 * ROL: «Resolució pas a pas» de «La paràbola» (escenari B, resolucio.html?activitat=parabola). Decisions del David
 *      (01/12/2026, revisió «Pissarra A8 · La recta i la paràbola» i un diàleg; docs/pissarra/STATE.md decisió 37).
 * ARQUITECTURA:
 * - Mòdul PUR (sense DOM), exportat com a ResolucioPA. exercici(nivell): les paràboles de l'activitat
 *   (math-engine.js generaParabolaPA; nivells 1–3 com el tipus «dibuixar»), amb els cinc punts de la taula
 *   (x_v − 2 … x_v + 2) dins de la quadrícula.
 * - El camí (P1): l'obertura (a > 0 ⇒ ∪), el vèrtex (x_v = −b/(2a), y_v substituint, amb «Vull més detall» a la
 *   substitució: les potències i els productes), una taula de valors al voltant del vèrtex i els punts a la
 *   quadrícula; sense la fórmula de 2n grau (tindrà la seva pissarra) ni el tall amb l'eix Y a part (P6).
 * - La taula (P4, diàleg): es calculen TOTES les y, una per pas (la del vèrtex hi vola de y_v); després, un pas que
 *   pinta del mateix color cada parella simètrica i diu que, amb la simetria, la meitat dels càlculs ens els
 *   haguéssim pogut estalviar.
 * - La quadrícula (P5): cada y de la taula vola al seu punt; després, la paràbola, amb el vèrtex ressaltat i
 *   sense l'eix de simetria.
 * - La taula i la quadrícula són línies de l'historial que es canvien amb H.canvia mentre són l'última línia.
 * DEPENDÈNCIES: pissarra/formules.js, passos/quadricula.js, parabola/math-engine.js.
 * ============================================================================
 */
import { guio, historial, P, fraccio, pintaTex } from '../pissarra/formules.js';
import { escalaQuadricula, svgQuadricula } from '../passos/quadricula.js';
import { pick } from '../utils.js';
import { LIMIT_PA, generaParabolaPA, valorPA } from './math-engine.js';

export const ResolucioPA = (() => {
    const NIVELLS = Object.freeze([1, 2, 3]);
    const L = LIMIT_PA;

    function exercici(nivell = 1) {
        const nv = Math.min(Math.max(Number(nivell) || 1, 1), 3);
        for (;;) {
            const talls = nv === 1 ? 'dos' : nv === 2 ? pick(['dos', 'dos', 'un']) : pick(['dos', 'un', 'cap']);
            const p = generaParabolaPA(nv, talls);
            const xs = [-2, -1, 0, 1, 2].map(d => p.xv + d);
            const ys = xs.map(x => valorPA(p, x));
            if (xs.every(x => Math.abs(x) <= L - 1) && ys.every(y => Math.abs(y) <= L - 1))
                return { nivell: nv, a: p.a, b: p.b, c: p.c, xv: p.xv, yv: p.yv, xs, ys };
        }
    }

    // ---- TeX ----
    const par = x => (x < 0 ? `(${x})` : String(x));
    /** Els termes de y = ax² + bx + c com a peces: [{ id, tex }], el primer sense «+». */
    function termes({ a, b, c }) {
        const t = [];
        const coef = (k, primer) => {
            const s = k < 0 ? '-' : primer ? '' : '+';
            return { s, v: Math.abs(k) };
        };
        const ca = coef(a, true);
        t.push({ id: 'ta', tex: `${ca.s}${ca.v === 1 ? '' : ca.v}x^2` });
        if (b) {
            const cb = coef(b, false);
            t.push({ id: 'tb', tex: `${cb.s}${cb.v === 1 ? '' : cb.v}x` });
        }
        if (c) {
            const cc = coef(c, false);
            t.push({ id: 'tc', tex: `${cc.s}${cc.v}` });
        }
        return t;
    }
    /** La substitució de x = v a l'expressió, en TeX: −(−2)^2 + 4·(−2) + 3. */
    function substitucio({ a, b, c }, v) {
        const pa = a === 1 ? '' : a === -1 ? '-' : `${a} \\cdot `;
        let s = `${pa}${par(v)}^2`;
        if (b) s += ` ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : `${Math.abs(b)} \\cdot `}${par(v)}`;
        if (c) s += ` ${c < 0 ? '-' : '+'} ${Math.abs(c)}`;
        return s;
    }
    /** El pas del mig: les potències i els productes fets, 4 − 8 + 3 (amb el signe de cada terme). */
    function calculada({ a, b, c }, v) {
        // (els termes que donen 0 no s'escriuen, si en queda algun altre)
        let t = [a * v * v, b * v, c].filter(x => x !== 0);
        if (!t.length) t = [0];
        return t.map((x, i) => (i === 0 ? String(x) : `${x < 0 ? '-' : '+'} ${Math.abs(x)}`)).join(' ');
    }
    /** «= 4 - 8 + 3 = -1», sense repetir el valor si el pas del mig ja és el resultat. */
    const iguals = (ex, x, y) => (calculada(ex, x) === String(y) ? `= ${y}` : `= ${calculada(ex, x)} = ${y}`);

    // ---- EL PINTOR ----
    function pinta(l, clauDe) {
        if (Array.isArray(l)) return pintaTex(l, clauDe);
        return l.pinta(clauDe);
    }

    /** Un enter a la taula, amb el signe menys tipogràfic (−5, no «- 5»). */
    const menys = n => (n < 0 ? `−${-n}` : String(n));
    /** La taula de valors: estat { fets (quantes y hi ha, per ordre: [índexs]), simetria }. */
    function taula(ex, estat) {
        return {
            pinta: clauDe => {
                const marca = i =>
                    estat.simetria ? ['cami1', 'cami0', 'solucio', 'cami0', 'cami1'][i] : i === 2 ? 'solucio' : '';
                const cel = i =>
                    estat.fets.includes(i)
                        ? `<td><span data-k="${clauDe('y' + i)}"${marca(i) ? ` data-marca="${marca(i)}"` : ''}>${menys(ex.ys[i])}</span></td>`
                        : '<td></td>';
                return (
                    '<table class="pis-pa-taula"><tbody>' +
                    `<tr><th>x</th>${ex.xs.map((x, i) => `<td${i === 2 ? ' class="pis-pa-vertex"' : ''}>${menys(x)}</td>`).join('')}</tr>` +
                    `<tr><th>y</th>${ex.xs.map((_, i) => cel(i)).join('')}</tr>` +
                    '</tbody></table>'
                );
            },
        };
    }

    /** La quadrícula: estat { punts (quants), corba }. Els punts porten clau (hi volen les y de la taula). */
    function quadricula(ex, estat) {
        return {
            pinta: clauDe => {
                const { sx, sy } = escalaQuadricula(L, 22);
                let extra = '';
                ex.xs.forEach((x, i) => {
                    if (i >= estat.punts) return;
                    extra += `<circle class="jp-q-punt${i === 2 ? ' pis-pa-v' : ''}" data-k="${clauDe('p' + i)}" cx="${sx(x)}" cy="${sy(ex.ys[i])}" r="${i === 2 ? 6.5 : 5}"/>`;
                });
                if (estat.corba)
                    extra += `<text class="jp-q-etiqueta" x="${sx(ex.xv)}" y="${sy(ex.yv) + (ex.a > 0 ? 22 : -12)}" text-anchor="middle">V(${ex.xv}, ${ex.yv})</text>`;
                return svgQuadricula({
                    limit: L,
                    u: 22,
                    paraboles: estat.corba ? [{ a: ex.a, b: ex.b, c: ex.c }] : [],
                    extra,
                }).replace('<svg class="jp-q"', '<svg class="jp-q pis-pa-q-svg"');
            },
        };
    }

    // ---- EL GUIÓ ----
    function guioDe(ex, oberts, nFiles) {
        const g = guio(nFiles);
        const H = historial(g, { prefix: 'A', pinta, oberts, objectiu: true });
        const { a, b, xv, yv } = ex;
        const T = termes(ex);
        const q = P('q', '=');
        H.escriu([P('y', 'y'), q, ...T.map(t => P(t.id, t.tex))], 'Dibuixa aquesta paràbola.');
        // 1. L'obertura
        H.escriu(
            [
                P('a', 'a'),
                q,
                P('v', String(a)),
                P('r', a > 0 ? '>' : '<'),
                P('z', '0'),
                P('i', '\\Rightarrow'),
                P('o', a > 0 ? '\\cup' : '\\cap'),
            ],
            a > 0
                ? `El coeficient de $x^2$ és positiu: la paràbola obre cap amunt.`
                : `El coeficient de $x^2$ és negatiu: la paràbola obre cap avall.`,
            { mou: { v: 'ta' } }
        );
        // 2. El vèrtex: x_v
        H.escriu(
            [
                P('xv', 'x_v'),
                q,
                fraccio([P('mb', '-b')], [P('da', '2a')]),
                P('q2', '='),
                fraccio([P('nb', `-${par(b)}`)], [P('d2', `2 \\cdot ${par(a)}`)]),
            ],
            `La $x$ del vèrtex: $x_v = \\dfrac{-b}{2a}$, amb $a = ${a}$ i $b = ${b}$.`,
            { mou: b ? { nb: 'tb@2', d2: 'v' } : { d2: 'v' } }
        );
        H.escriu(
            [P('xv', 'x_v'), q, P('w', String(xv), 'solucio')],
            `Calcula-ho: $x_v = \\dfrac{${-b}}{${2 * a}} = ${xv}$.`,
            {
                mou: { xv: 'xv', q: 'q' },
                fusiona: { w: ['nb', 'd2'] },
            }
        );
        // 3. y_v: substitueix x_v a l'expressió
        H.escriu(
            [P('yv', 'y_v'), q, P('s', substitucio(ex, xv))],
            `La $y$ del vèrtex: substitueix $x = ${xv}$ a l’expressió.`,
            { mou: { s: 'w', q: 'q' } }
        );
        H.escriu(
            [P('yv', 'y_v'), q, P('u', String(yv), 'solucio')],
            `Calcula-ho: $y_v = ${yv}$. El vèrtex és $V(${xv}, ${yv})$.`,
            {
                mou: { yv: 'yv', q: 'q' },
                fusiona: { u: ['s'] },
                // (sense detall si el pas del mig ja és el resultat: x_v = 0)
                detall:
                    calculada(ex, xv) === String(yv)
                        ? undefined
                        : D => {
                              D.escriu(
                                  [P('yv', 'y_v'), q, P('k', calculada(ex, xv))],
                                  `Primer, la potència i els productes: $${substitucio(ex, xv)} = ${calculada(ex, xv)}$${a < 0 ? ' (el menys de davant del quadrat es queda)' : ''}.`,
                                  { mou: { yv: 'yv', q: 'q', k: 's' } }
                              );
                              D.acaba(`Després, suma: $${calculada(ex, xv)} = ${yv}$.`, {
                                  mou: { yv: 'yv', q: 'q' },
                                  fusiona: { u: ['k'] },
                              });
                          },
            }
        );
        // 4. La taula de valors: totes les y, una per pas (la del vèrtex vola de y_v)
        const estat = { fets: [2], simetria: false };
        H.escriu(
            taula(ex, { ...estat }),
            `Fes una taula de valors al voltant del vèrtex, de $x = ${xv - 2}$ a $x = ${xv + 2}$. La $y$ del vèrtex ja la saps.`,
            {
                mou: { y2: 'u' },
            }
        );
        for (const i of [0, 1, 3, 4]) {
            estat.fets = [...estat.fets, i];
            const x = ex.xs[i];
            H.canvia(taula(ex, { ...estat }), `Si $x = ${x}$: $y = ${substitucio(ex, x)} ${iguals(ex, x, ex.ys[i])}$.`);
        }
        // La simetria
        H.canvia(
            taula(ex, { fets: [0, 1, 2, 3, 4], simetria: true }),
            `Fixa’t: $x = ${xv - 1}$ i $x = ${xv + 1}$ donen la mateixa $y$, i $x = ${xv - 2}$ i $x = ${xv + 2}$ també. La paràbola és simètrica respecte del vèrtex: amb la simetria, la meitat dels càlculs ens els haguéssim pogut estalviar.`
        );
        // 5. Els punts a la quadrícula i la paràbola
        H.escriu(quadricula(ex, { punts: 5, corba: false }), 'Situa els cinc punts de la taula a la quadrícula.', {
            mou: Object.fromEntries([0, 1, 2, 3, 4].map(i => ['p' + i, 'y' + i])),
        });
        H.canvia(
            quadricula(ex, { punts: 5, corba: true }),
            `Uneix-los amb una corba: és la paràbola, amb el vèrtex a $V(${xv}, ${yv})$.`,
            { classe: 'final' }
        );
        return g;
    }

    const filesCache = new WeakMap();
    function files(ex) {
        if (filesCache.has(ex)) return filesCache.get(ex);
        const tancat = guioDe(ex, new Set(), 20).passos;
        const oberts = new Set(tancat.filter(p => p.teDetall).map(p => p.id));
        let nf = 0;
        for (const p of guioDe(ex, oberts, 20).passos) p.files.forEach((f, i) => f && (nf = Math.max(nf, i + 1)));
        filesCache.set(ex, nf);
        return nf;
    }
    function passos(ex, { oberts = new Set() } = {}) {
        return guioDe(ex, oberts, files(ex)).passos;
    }

    return Object.freeze({ NIVELLS, exercici, passos, files });
})();
