/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/raons-trigonometria/resolucio.js
 * ROL: «Resolució pas a pas» de «Trigonometria: valors exactes» (escenari B,
 *      resolucio.html?activitat=raons-trigonometria). Decisions del David (01/12/2026, revisió «Pissarra E4 ·
 *      Trigonometria: valors exactes» i un diàleg; docs/pissarra/STATE.md decisió 49).
 * ARQUITECTURA:
 * - Mòdul PUR (sense DOM), exportat com a ResolucioRT. exercici(nivell): un generador propi amb els angles de
 *   l'activitat (raons-trigonometria.js, que els té dins del controlador). Nivells (N1, el David): 1 el primer
 *   quadrant (30°, 45°, 60°), 2 els angles dels eixos (0°, 90°, 180°, 270°), 3 els altres quadrants (2n, 3r i 4t
 *   alhora), sempre comparant amb el primer quadrant, que és la referència. sin, cos i tan; la tangent, sempre
 *   com a sin / cos (N2).
 * - Primer quadrant (T1–T3 + diàleg): el pas tancat dona el valor directament (sin 30° = 1/2); «Vull més detall»
 *   hi posa el triangle (l'equilàter de costat 2 partit per l'altura, per a 30° i 60°; el quadrat de costat 1
 *   partit per la diagonal, per a 45°), el quocient catet / hipotenusa (amb la idea del David: un catet és més curt
 *   que la hipotenusa, per això sin ≤ 1 i cos ≤ 1) i, si cal, racionalitzar; i, dins, Pitàgores com a detall del
 *   detall (d'on surten √3 i √2).
 * - Eixos (C1): el cercle unitat amb el punt (cos α, sin α) sobre un eix. tan 90° i tan 270°: «no existeix» (C4).
 * - Altres quadrants (C2, C3, D1): el cercle unitat amb l'angle, el quadrant i l'esquema dels signes; l'angle de
 *   referència del primer quadrant; el valor del primer quadrant; el signe (amb el signe, sin i cos sempre estan
 *   entre −1 i 1).
 * DEPENDÈNCIES: pissarra/formules.js, utils.js.
 * ============================================================================
 */
import { guio, historial, P, pintaTex } from '../pissarra/formules.js';
import { pick } from '../utils.js';

export const ResolucioRT = (() => {
    const NIVELLS = Object.freeze([1, 2, 3]);

    // ---- ELS VALORS (TeX i valor numèric) ----
    const V = {
        0: ['0', 0],
        1: ['1', 1],
        h: ['\\dfrac{1}{2}', 0.5],
        r2: ['\\dfrac{\\sqrt{2}}{2}', Math.SQRT2 / 2],
        r3: ['\\dfrac{\\sqrt{3}}{2}', Math.sqrt(3) / 2],
        t3: ['\\dfrac{\\sqrt{3}}{3}', Math.sqrt(3) / 3],
        s3: ['\\sqrt{3}', Math.sqrt(3)],
    };
    /** Els valors del primer quadrant i dels eixos: { sin, cos, tan } (claus de V, amb signe). */
    const PRIMER = {
        30: { sin: 'h', cos: 'r3', tan: 't3' },
        45: { sin: 'r2', cos: 'r2', tan: '1' },
        60: { sin: 'r3', cos: 'h', tan: 's3' },
    };
    const EIXOS = { 0: [1, 0], 90: [0, 1], 180: [-1, 0], 270: [0, -1] }; // (cos, sin)

    function exercici(nivell = 1) {
        const nv = Math.min(Math.max(Number(nivell) || 1, 1), 3);
        const fn = pick(['sin', 'cos', 'tan']);
        if (nv === 1) return { nivell: 1, fn, angle: pick([30, 45, 60]) };
        if (nv === 2) return { nivell: 2, fn, angle: pick([0, 90, 180, 270]) };
        return { nivell: 3, fn, angle: pick([120, 135, 150, 210, 225, 240, 300, 315, 330]) };
    }

    // ---- TeX ----
    const F = fn => `\\${fn}`;
    const ang = a => `${a}^\\circ`;
    /** Un valor amb signe: [tex, número]. */
    const amb = (clau, signe = 1) => {
        const [t, v] = V[clau];
        return [signe < 0 && v !== 0 ? `-${t}` : t, signe * v];
    };
    function quadrant(a) {
        return a < 90 ? 1 : a < 180 ? 2 : a < 270 ? 3 : 4;
    }
    function referencia(a) {
        const q = quadrant(a);
        return q === 1 ? a : q === 2 ? 180 - a : q === 3 ? a - 180 : 360 - a;
    }
    const textRef = a => {
        const q = quadrant(a);
        return q === 2 ? `180^\\circ - ${ang(a)}` : q === 3 ? `${ang(a)} - 180^\\circ` : `360^\\circ - ${ang(a)}`;
    };
    const signe = (fn, q) =>
        fn === 'sin' ? (q <= 2 ? 1 : -1) : fn === 'cos' ? (q === 1 || q === 4 ? 1 : -1) : q === 1 || q === 3 ? 1 : -1;
    const ORDINAL = { 1: '1r', 2: '2n', 3: '3r', 4: '4t' };

    // ---- LES FIGURES ----
    const escapa = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    /** El triangle del primer quadrant (detall): 30° i 60° l'equilàter partit; 45°, el quadrat partit. */
    function triangle(angle) {
        return {
            pinta: clauDe => {
                const txt = (x, y, k, t, cls = 'pis-rt-num', ancora = 'middle') =>
                    `<text class="${cls}" x="${x}" y="${y}" text-anchor="${ancora}"${k ? ` data-k="${clauDe(k)}"` : ''}>${escapa(t)}</text>`;
                if (angle === 45) {
                    // Quadrat de costat 1 (120 px) i la diagonal
                    return (
                        `<svg class="pis-rt-fig" viewBox="0 0 220 180" width="220" role="img" aria-label="Quadrat de costat 1 partit per la diagonal">` +
                        `<rect class="pis-rt-quadrat" x="40" y="30" width="120" height="120"/>` +
                        `<path class="pis-rt-tri" d="M40 150 L160 150 L160 30 Z"/>` +
                        `<path class="pis-rt-recte" d="M148 150 V138 H160"/>` +
                        txt(100, 170, 'co', '1') +
                        txt(172, 95, 'ca', '1', 'pis-rt-num', 'start') +
                        txt(88, 82, 'hi', '√2', 'pis-rt-num pis-rt-hip') +
                        txt(64, 143, null, '45°', 'pis-rt-angle') +
                        `</svg>`
                    );
                }
                // Equilàter de costat 2 (140 px), l'altura i la meitat de la dreta (30° a dalt, 60° a baix)
                const a30 = angle === 30;
                return (
                    `<svg class="pis-rt-fig" viewBox="0 0 220 190" width="220" role="img" aria-label="Triangle equilàter de costat 2 partit per l'altura">` +
                    `<path class="pis-rt-quadrat" d="M40 165 L180 165 L110 44 Z"/>` +
                    `<path class="pis-rt-tri" d="M110 165 L180 165 L110 44 Z"/>` +
                    `<line class="pis-rt-altura" x1="110" y1="44" x2="110" y2="165"/>` +
                    `<path class="pis-rt-recte" d="M110 153 H122 V165"/>` +
                    txt(145, 182, 'mb', '1') +
                    txt(117, 128, 'al', '√3', 'pis-rt-num', 'start') +
                    txt(158, 98, 'hi', '2', 'pis-rt-num pis-rt-hip', 'start') +
                    txt(66, 108, null, '2', 'pis-rt-num pis-rt-fluix', 'end') +
                    txt(118, 76, null, '30°', a30 ? 'pis-rt-angle' : 'pis-rt-angle pis-rt-fluix', 'start') +
                    txt(160, 158, null, '60°', a30 ? 'pis-rt-angle pis-rt-fluix' : 'pis-rt-angle', 'end') +
                    `</svg>`
                );
            },
        };
    }

    /** El cercle unitat: l'angle, el punt (amb l'etiqueta amb clau «p») i, si cal, l'angle de referència i els signes. */
    function cercle(angle, { etiqueta, referencia: ref = false, signes = false } = {}) {
        return {
            pinta: clauDe => {
                const cx = 130,
                    cy = 120,
                    r = 85;
                const rad = (angle * Math.PI) / 180;
                const px = +(cx + r * Math.cos(rad)).toFixed(2),
                    py = +(cy - r * Math.sin(rad)).toFixed(2);
                const arc = (a0, a1, rr, cls) => {
                    const [x0, y0] = [
                        cx + rr * Math.cos((a0 * Math.PI) / 180),
                        cy - rr * Math.sin((a0 * Math.PI) / 180),
                    ];
                    const [x1, y1] = [
                        cx + rr * Math.cos((a1 * Math.PI) / 180),
                        cy - rr * Math.sin((a1 * Math.PI) / 180),
                    ];
                    const gran = Math.abs(a1 - a0) > 180 ? 1 : 0;
                    const sweep = a1 > a0 ? 0 : 1;
                    return `<path class="${cls}" d="M${x0.toFixed(2)} ${y0.toFixed(2)} A${rr} ${rr} 0 ${gran} ${sweep} ${x1.toFixed(2)} ${y1.toFixed(2)}"/>`;
                };
                const parts = [
                    `<circle class="pis-rt-cercle" cx="${cx}" cy="${cy}" r="${r}"/>`,
                    `<line class="pis-rt-eix" x1="${cx - r - 18}" y1="${cy}" x2="${cx + r + 18}" y2="${cy}"/>`,
                    `<line class="pis-rt-eix" x1="${cx}" y1="${cy - r - 18}" x2="${cx}" y2="${cy + r + 18}"/>`,
                ];
                if (signes) {
                    // Als quatre racons, fora del cercle (no trepitgen la circumferència ni l'etiqueta del punt)
                    const s = (x, y, t, ancora) =>
                        `<text class="pis-rt-signe" x="${x}" y="${y}" text-anchor="${ancora}">${t}</text>`;
                    parts.push(
                        s(272, 14, 'sin + · cos +', 'end'),
                        s(8, 14, 'sin + · cos −', 'start'),
                        s(8, 238, 'sin − · cos −', 'start'),
                        s(272, 238, 'sin − · cos +', 'end')
                    );
                }
                if (angle > 0) parts.push(arc(0, angle, 22, 'pis-rt-arc'));
                if (ref && quadrant(angle) !== 1) {
                    const q = quadrant(angle);
                    const base = q === 2 || q === 3 ? 180 : 360;
                    parts.push(arc(Math.min(base, angle), Math.max(base, angle), 34, 'pis-rt-arc-ref'));
                }
                parts.push(
                    `<line class="pis-rt-proj" x1="${px}" y1="${py}" x2="${px}" y2="${cy}"/>`,
                    `<line class="pis-rt-proj" x1="${px}" y1="${py}" x2="${cx}" y2="${py}"/>`,
                    `<line class="pis-rt-radi" x1="${cx}" y1="${cy}" x2="${px}" y2="${py}"/>`,
                    `<circle class="pis-rt-punt" cx="${px}" cy="${py}" r="5"/>`
                );
                const dreta = Math.cos(rad) >= -0.01;
                const ey = py + (Math.sin(rad) >= -0.01 ? -10 : 20);
                parts.push(
                    `<text class="pis-rt-etiqueta" x="${(px + (dreta ? 8 : -8)).toFixed(1)}" y="${ey.toFixed(1)}" text-anchor="${dreta ? 'start' : 'end'}" data-k="${clauDe('p')}">${escapa(etiqueta)}</text>`,
                    `<text class="pis-rt-angle" x="${cx + 30}" y="${cy - 6}">${angle}°</text>`
                );
                return `<svg class="pis-rt-fig" viewBox="0 0 280 245" width="280" role="img" aria-label="Cercle unitat amb l'angle de ${angle}°">${parts.join('')}</svg>`;
            },
        };
    }

    // ---- EL GUIÓ ----
    function guioDe(ex, oberts, nFiles) {
        const g = guio(nFiles);
        const H = historial(g, {
            prefix: 'T',
            pinta: (l, k) => (Array.isArray(l) ? pintaTex(l, k) : l.pinta(k)),
            oberts,
            objectiu: true,
        });
        const { fn, angle } = ex;
        const q = P('q', '=');
        H.escriu([P('f', `${F(fn)} ${ang(angle)}`)], `Calcula el valor exacte de $${F(fn)} ${ang(angle)}$.`);
        if (ex.nivell === 1) primerQuadrant(H, fn, angle, q);
        else if (ex.nivell === 2) eixos(H, fn, angle, q);
        else altres(H, fn, angle, q);
        return g;
    }

    /**
     * Una raó del primer quadrant: «sin 30° = 1/2» amb el detall del triangle (sin i cos); la tangent com a sin / cos.
     * opcions: { angleDe (l'angle que surt a la línia, per als altres quadrants: el de referència), final, text }
     */
    function valorPrimer(H, fn, a, q, { final = true, text = null, de = 'f' } = {}) {
        const [t] = amb(PRIMER[a][fn]);
        const detall =
            fn === 'tan'
                ? undefined
                : D => {
                      const co = a === 45 ? 'co' : a === 30 ? 'mb' : 'al'; // el catet oposat a l'angle
                      const ca = a === 45 ? 'ca' : a === 30 ? 'al' : 'mb'; // el contigu
                      const tros = fn === 'sin' ? co : ca;
                      const nomCat = fn === 'sin' ? 'oposat' : 'contigu';
                      D.escriu(
                          triangle(a),
                          a === 45
                              ? 'Un quadrat de costat 1 partit per la diagonal: un triangle rectangle amb dos angles de 45°, els catets de 1 i la hipotenusa de √2.'
                              : 'Un triangle equilàter de costat 2 partit per l’altura: un triangle rectangle de 30° i 60°, amb catets de 1 i √3 i hipotenusa 2.',
                          {
                              mou: { hi: de },
                              detall: DD => {
                                  DD.escriu(
                                      [
                                          P(
                                              'p',
                                              a === 45
                                                  ? 'd^2 = 1^2 + 1^2 = 2 \\quad\\Rightarrow\\quad d = \\sqrt{2}'
                                                  : 'h^2 = 2^2 - 1^2 = 3 \\quad\\Rightarrow\\quad h = \\sqrt{3}'
                                          ),
                                      ],
                                      a === 45
                                          ? 'La diagonal, amb el teorema de Pitàgores: $d^2 = 1^2 + 1^2$.'
                                          : 'L’altura, amb el teorema de Pitàgores: $h^2 = 2^2 - 1^2$ (la hipotenusa és el costat, 2, i un catet és la meitat de la base, 1).',
                                      { mou: { p: de } }
                                  );
                                  DD.acaba('Escriu-la al triangle.', { mou: { [a === 45 ? 'hi' : 'al']: 'p' } });
                              },
                          }
                      );
                      const frac =
                          a === 45
                              ? `\\dfrac{1}{\\sqrt{2}}`
                              : fn === 'sin'
                                ? a === 30
                                    ? '\\dfrac{1}{2}'
                                    : '\\dfrac{\\sqrt{3}}{2}'
                                : a === 30
                                  ? '\\dfrac{\\sqrt{3}}{2}'
                                  : '\\dfrac{1}{2}';
                      D.escriu(
                          [
                              P('f', `${F(fn)} ${ang(a)}`),
                              q,
                              P('r', `\\dfrac{\\text{catet ${nomCat}}}{\\text{hipotenusa}}`),
                              P('q2', '='),
                              P('v', frac),
                          ],
                          `${fn === 'sin' ? 'El sinus' : 'El cosinus'} és el catet ${nomCat} entre la hipotenusa. Un catet és més curt que la hipotenusa: per això el sinus i el cosinus no passen mai de 1.`,
                          { mou: { v: tros } }
                      );
                      if (a === 45)
                          D.acaba(
                              `Racionalitza: multiplica dalt i baix per $\\sqrt{2}$, $\\dfrac{1}{\\sqrt{2}} = \\dfrac{\\sqrt{2}}{2}$.`,
                              {
                                  mou: { f: 'f', q: 'q' },
                                  fusiona: { v: ['v'] },
                              }
                          );
                      else
                          D.acaba(`El valor: $${F(fn)} ${ang(a)} = ${t}$.`, {
                              mou: { f: 'f', q: 'q' },
                              fusiona: { v: ['v'] },
                          });
                  };
        if (fn !== 'tan') {
            return H.escriu(
                [P('f', `${F(fn)} ${ang(a)}`), q, P('v', t, final ? 'solucio' : '')],
                text || `Del triangle de ${a === 45 ? '45°' : '30° i 60°'}: $${F(fn)} ${ang(a)} = ${t}$.`,
                { mou: { f: de }, detall, final }
            );
        }
        // La tangent: sin / cos
        const [ts] = amb(PRIMER[a].sin);
        const [tc] = amb(PRIMER[a].cos);
        H.escriu(
            [
                P('f', `\\tan ${ang(a)}`),
                q,
                P('d', `\\dfrac{\\sin ${ang(a)}}{\\cos ${ang(a)}}`),
                P('q2', '='),
                P('v', `\\dfrac{${ts}}{${tc}}`),
            ],
            text || `La tangent és el sinus entre el cosinus: $\\sin ${ang(a)} = ${ts}$ i $\\cos ${ang(a)} = ${tc}$.`,
            { mou: { f: de } }
        );
        const simpl = a === 30 ? '\\dfrac{1}{\\sqrt{3}} = \\dfrac{\\sqrt{3}}{3}' : a === 45 ? '1' : '\\sqrt{3}';
        return H.escriu(
            [P('f', `\\tan ${ang(a)}`), q, P('v', simpl, final ? 'solucio' : '')],
            a === 30
                ? 'Divideix (els 2 s’anul·len) i racionalitza: $\\dfrac{1}{\\sqrt{3}} = \\dfrac{\\sqrt{3}}{3}$.'
                : a === 45
                  ? 'Un nombre entre ell mateix és 1.'
                  : 'Divideix: els 2 s’anul·len.',
            { mou: { f: 'f', q: 'q' }, fusiona: { v: ['v'] }, final }
        );
    }

    function primerQuadrant(H, fn, a, q) {
        valorPrimer(H, fn, a, q);
    }

    function eixos(H, fn, a, q) {
        const [c, s] = EIXOS[a];
        H.escriu(
            cercle(a, { etiqueta: `(${c}, ${s})` }),
            `Al cercle unitat (radi 1), el punt de ${a}° és sobre un eix: $(${c}, ${s})$. La $x$ és el cosinus i la $y$, el sinus.`,
            {
                mou: { p: 'f' },
            }
        );
        if (fn !== 'tan') {
            const v = fn === 'sin' ? s : c;
            H.escriu(
                [P('f', `${F(fn)} ${ang(a)}`), q, P('v', String(v), 'solucio')],
                `${fn === 'sin' ? 'El sinus és la $y$' : 'El cosinus és la $x$'}: $${F(fn)} ${ang(a)} = ${v}$.`,
                {
                    mou: { f: 'f@2', v: 'p' },
                    final: true,
                }
            );
            return;
        }
        H.escriu(
            [
                P('f', `\\tan ${ang(a)}`),
                q,
                P('d', `\\dfrac{\\sin ${ang(a)}}{\\cos ${ang(a)}}`),
                P('q2', '='),
                P('v', `\\dfrac{${s}}{${c}}`),
            ],
            `La tangent és el sinus entre el cosinus: $\\dfrac{${s}}{${c}}$.`,
            { mou: { f: 'f@2', v: 'p' } }
        );
        if (c === 0)
            H.escriu(
                [P('f', `\\tan ${ang(a)}`), P('n', '\\text{ no existeix}', 'solucio')],
                'No es pot dividir entre 0: la tangent no existeix.',
                {
                    mou: { f: 'f' },
                    fusiona: { n: ['v'] },
                    final: true,
                }
            );
        else
            H.escriu(
                [P('f', `\\tan ${ang(a)}`), q, P('v', '0', 'solucio')],
                `$0$ entre qualsevol nombre (que no sigui 0) és $0$.`,
                {
                    mou: { f: 'f', q: 'q' },
                    fusiona: { v: ['v'] },
                    final: true,
                }
            );
    }

    function altres(H, fn, a, q) {
        const qd = quadrant(a);
        const ref = referencia(a);
        H.escriu(
            cercle(a, { etiqueta: `${a}°`, referencia: true, signes: true }),
            `${a}° és al ${ORDINAL[qd]} quadrant.`,
            { mou: { p: 'f' } }
        );
        H.escriu(
            [P('r', `${textRef(a)} = ${ang(ref)}`)],
            `Compara’l amb el 1r quadrant: l’angle de referència és $${textRef(a)} = ${ang(ref)}$ (l’arc de dins, al dibuix).`,
            {
                mou: { r: 'p' },
            }
        );
        const fnRef = fn === 'tan' ? ['sin', 'cos'] : [fn];
        const vals = {};
        for (const f of fnRef) {
            vals[f] = amb(PRIMER[ref][f]);
            valorPrimer(H, f, ref, q, {
                final: false,
                text: `El valor del 1r quadrant: $${F(f)} ${ang(ref)} = ${vals[f][0]}$.`,
                de: f === fnRef[0] ? 'r' : 'f',
            });
            const sg = signe(f, qd);
            const [ts] = amb(PRIMER[ref][f], sg);
            H.escriu(
                [P('f', `${F(f)} ${ang(a)}`), q, P('v', ts, fn === 'tan' ? '' : 'solucio')],
                `El signe: al ${ORDINAL[qd]} quadrant ${f === 'sin' ? `la $y$ és ${qd <= 2 ? 'positiva' : 'negativa'}` : `la $x$ és ${qd === 1 || qd === 4 ? 'positiva' : 'negativa'}`}, i per tant ${f === 'sin' ? 'el sinus' : 'el cosinus'} és ${sg > 0 ? 'positiu' : 'negatiu'}: $${F(f)} ${ang(a)} = ${ts}$.${f === fnRef[0] ? ' Amb el signe, el sinus i el cosinus sempre estan entre $-1$ i $1$.' : ''}`,
                fn === 'tan' ? { mou: { v: 'v' } } : { mou: { v: 'v' }, final: true }
            );
        }
        if (fn === 'tan') {
            const sg = signe('tan', qd);
            const [ts] = amb(PRIMER[ref].sin, signe('sin', qd));
            const [tc] = amb(PRIMER[ref].cos, signe('cos', qd));
            const [tt] = amb(PRIMER[ref].tan, sg);
            H.escriu(
                [
                    P('f', `\\tan ${ang(a)}`),
                    q,
                    P('d', `\\dfrac{\\sin ${ang(a)}}{\\cos ${ang(a)}}`),
                    P('q2', '='),
                    P('v', `\\dfrac{${ts}}{${tc}}`),
                ],
                'La tangent és el sinus entre el cosinus.',
                { mou: { v: 'v' } }
            );
            H.escriu(
                [P('f', `\\tan ${ang(a)}`), q, P('v', tt, 'solucio')],
                `Divideix ${ref === 30 ? 'i racionalitza ' : ''}(${sg > 0 ? 'dos signes iguals: positiu' : 'signes diferents: negatiu'}): $\\tan ${ang(a)} = ${tt}$.`,
                {
                    mou: { f: 'f', q: 'q' },
                    fusiona: { v: ['v'] },
                    final: true,
                }
            );
        }
    }

    const filesCache = new WeakMap();
    function files(ex) {
        if (filesCache.has(ex)) return filesCache.get(ex);
        const tots = new Set();
        for (let i = 0; i < 3; i++) {
            const ps = guioDe(ex, tots, 40).passos;
            ps.filter(p => p.teDetall).forEach(p => tots.add(p.id));
        }
        let nf = 0;
        for (const p of guioDe(ex, tots, 40).passos) p.files.forEach((f, i) => f && (nf = Math.max(nf, i + 1)));
        filesCache.set(ex, nf);
        return nf;
    }
    function passos(ex, { oberts = new Set() } = {}) {
        return guioDe(ex, oberts, files(ex)).passos;
    }

    return Object.freeze({ NIVELLS, exercici, passos, files });
})();
