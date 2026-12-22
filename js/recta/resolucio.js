/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/recta/resolucio.js
 * ROL: «Resolució pas a pas» de «La recta» (escenari B, resolucio.html?activitat=recta). Decisions del David
 *      (01/12/2026, revisió «Pissarra A8 · La recta i la paràbola» i un diàleg; docs/pissarra/STATE.md decisió 36).
 * ARQUITECTURA:
 * - Mòdul PUR (sense DOM), exportat com a ResolucioRC. exercici(nivell): les rectes de l'activitat
 *   (math-engine.js generaRectaRC, puntsEntersRC). Nivells: 1 la recta per dos punts (pendent enter), 2 per dos
 *   punts (pendent fraccionari), 3 llegir la recta de la quadrícula, 4 dibuixar y = mx + n.
 * - Paraules del David: el pendent és el QUOCIENT ENTRE L'INCREMENT DE y I L'INCREMENT DE x (mai «el triangle del
 *   pendent»). A la quadrícula, dues fletxes amb clau: Δx (horitzontal) i Δy (vertical); els seus valors volen a
 *   m = Δy/Δx. Després, la fórmula amb les coordenades (nivells 1–2): el mateix quocient.
 * - L'ordenada a l'origen: substituir A a y = mx + n i aïllar la n com una equació. Al final, la recta dibuixada
 *   a la quadrícula i el punt Q(0, n): on la recta talla l'eix d'ordenades, x = 0, i per això y = n.
 * - La quadrícula és una línia de l'historial mutable (com el triangle de Pitàgores, decisió 34): els passos que
 *   la canvien quan és l'última línia fan H.canvia amb una línia nova; el pas final li canvia l'estat i fa
 *   H.canvia de l'última línia, amb una còpia de la n que vola a l'etiqueta de Q.
 * - Sense «Vull més detall» (R5).
 * - Amb la Maryam (el mode guia), els nivells 3 i 4 tenen els pendents dels seus dos primers graons: enters o de
 *   denominador 2.
 * DEPENDÈNCIES: pissarra/formules.js, passos/quadricula.js, algebra/racionals.js, recta/math-engine.js, utils.js.
 * ============================================================================
 */
import { comRacional, producteCoef, quocientCoef, signeCoef, sumaCoef, texRacional } from '../algebra/racionals.js';
import { fraccio, guio, historial, P, pintaTex } from '../pissarra/formules.js';
import { escalaQuadricula, svgQuadricula } from '../passos/quadricula.js';
import { pick, shuffle } from '../utils.js';
import { LIMIT_RC, generaRectaRC, puntsEntersRC } from './math-engine.js';

export const ResolucioRC = (() => {
    const NIVELLS = Object.freeze([1, 2, 3, 4]);
    const L = LIMIT_RC;
    const valorY = (m, n, x) => sumaCoef(producteCoef(m, x), n);
    const enter = v => comRacional(v)[1] === 1;
    const num = v => {
        const [p, q] = comRacional(v);
        return p / q;
    };

    function exercici(nivell = 1, { maryam } = {}) {
        const pendents = maryam ? [1, 2] : [1, 2, 3];
        const nv = Math.min(Math.max(Number(nivell) || 1, 1), 4);
        for (;;) {
            if (nv === 1 || nv === 2) {
                const { m, n } = generaRectaRC(nv === 1 ? 1 : pick([2, 3]));
                if ((nv === 2) === enter(m)) continue; // nivell 2: sempre fraccionari
                // Dos punts prou separats perquè les fletxes dels increments i les etiquetes no es trepitgin
                const punts = puntsEntersRC(m, n);
                const parelles = punts.flatMap((u, i) => punts.slice(i + 1).map(v => [u, v]));
                const bones = parelles.filter(([u, v]) => Math.abs(v[0] - u[0]) >= 2);
                if (!bones.length) continue;
                const [A, B] = shuffle(bones)[0].sort((u, v) => u[0] - v[0]);
                return { nivell: nv, tipus: 'dosPunts', m, n, A, B };
            }
            if (nv === 3) {
                const { m, n } = generaRectaRC(pick(pendents));
                const [p, q] = comRacional(m);
                // Des de Q(0, n): avança q i puja p, i el punt d'arribada ha de ser a la quadrícula
                if (q > L - 1 || Math.abs(n + p) > L - 1) continue;
                return { nivell: nv, tipus: 'llegir', m, n };
            }
            const { m, n } = generaRectaRC(pick(pendents));
            const q = comRacional(m)[1];
            const a = pick([q, 2 * q, -q].filter(x => Math.abs(x) <= L - 1));
            const y1 = valorY(m, n, a);
            if (!enter(y1) || Math.abs(num(y1)) > L - 1) continue;
            return { nivell: nv, tipus: 'dibuixar', m, n, a, y1: num(y1) };
        }
    }

    // ---- TeX ----
    const par = x => (x < 0 ? `(${x})` : String(x));
    const tx = v => texRacional(v);
    /** «2x», «x», «-x», «\dfrac{3}{2}x». */
    function texMx(m) {
        const [p, q] = comRacional(m);
        if (q === 1) return p === 1 ? 'x' : p === -1 ? '-x' : `${p}x`;
        return `${tx(m)}x`;
    }
    /** El membre de la dreta de y = mx + n en TeX. */
    function texRecta(m, n) {
        const mx = signeCoef(m) === 0 ? '' : texMx(m);
        const nn = num(n);
        if (!mx) return String(nn);
        if (nn === 0) return mx;
        return `${mx} ${nn < 0 ? '-' : '+'} ${Math.abs(nn)}`;
    }

    // ---- EL PINTOR ----
    function pinta(l, clauDe) {
        if (Array.isArray(l)) return pintaTex(l, clauDe);
        return l.pinta(clauDe);
    }
    const escapa = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    /** L'enunciat amb les coordenades marcades (peces amb clau). trossos: [text | [id, valor]]. */
    function enunciat(trossos) {
        return {
            pinta: clauDe =>
                `<p class="pis-enunciat-pe">${trossos
                    .map(t =>
                        Array.isArray(t)
                            ? `<span class="pis-dada" data-k="${clauDe(t[0])}" data-marca="cami0">${escapa(t[1])}</span>`
                            : escapa(t)
                    )
                    .join('')}</p>`,
        };
    }

    /**
     * La quadrícula: { punts: [{x, y, etiqueta, id?}], fletxes: { x, y, dx, dy } (des de (x, y): Δx i després Δy),
     * recta: bool, q: bool (el punt Q(0, n) amb l'etiqueta amb clau) }.
     */
    function quadricula(ex, estat) {
        const linia = {
            estat,
            pinta: clauDe => {
                const e = linia.estat;
                const { sx, sy } = escalaQuadricula(L);
                let extra = '';
                const text = (x, y, id, t, cls, ancora = 'start') =>
                    `<text class="${cls}" x="${x}" y="${y}" text-anchor="${ancora}"${id ? ` data-k="${clauDe(id)}"` : ''}>${escapa(t)}</text>`;
                if (e.fletxes) {
                    const { x, y, dx, dy } = e.fletxes;
                    const fletxa = (x1, y1, x2, y2) => {
                        const [X1, Y1, X2, Y2] = [sx(x1), sy(y1), sx(x2), sy(y2)];
                        const ang = Math.atan2(Y2 - Y1, X2 - X1);
                        const cap = [ang + 2.6, ang - 2.6].map(a => `${X2 + 9 * Math.cos(a)},${Y2 + 9 * Math.sin(a)}`);
                        return `<line class="pis-rc-fletxa" x1="${X1}" y1="${Y1}" x2="${X2}" y2="${Y2}"/><polygon class="pis-rc-cap" points="${X2},${Y2} ${cap.join(' ')}"/>`;
                    };
                    extra += fletxa(x, y, x + dx, y) + fletxa(x + dx, y, x + dx, y + dy);
                    extra += text(
                        (sx(x) + sx(x + dx)) / 2,
                        sy(y) + 20,
                        'dx',
                        `Δx = ${dx}`,
                        'pis-rc-increment',
                        'middle'
                    );
                    extra += text(sx(x + dx) + 7, (sy(y) + sy(y + dy)) / 2 + 5, 'dy', `Δy = ${dy}`, 'pis-rc-increment');
                }
                const punts = [...e.punts];
                if (e.q) punts.push({ x: 0, y: num(ex.n), etiqueta: `Q(0, ${num(ex.n)})`, id: 'qn', q: true });
                // Les etiquetes: a sobre del punt, centrades (a sota, si p.sota: el punt d'arribada d'una fletxa que
                // baixa); Q, a la dreta de l'eix d'ordenades
                for (const p of punts) {
                    extra += `<circle class="jp-q-punt${p.q ? ' pis-rc-q' : ''}" cx="${sx(p.x)}" cy="${sy(p.y)}" r="5.2"/>`;
                    const [ex2, ey2, ancora] = p.q
                        ? [sx(p.x) + 9, sy(p.y) - 8, 'start']
                        : [sx(p.x), sy(p.y) + (p.sota ? 22 : -11), 'middle'];
                    extra += text(ex2, ey2, p.id, p.etiqueta, 'jp-q-etiqueta', ancora);
                }
                return svgQuadricula({ limit: L, rectes: e.recta ? [{ m: ex.m, n: ex.n }] : [], extra }).replace(
                    '<svg class="jp-q"',
                    '<svg class="jp-q pis-rc-q-svg"'
                );
            },
        };
        return linia;
    }

    // ---- EL GUIÓ ----
    function guioDe(ex, nFiles) {
        const g = guio(nFiles);
        const H = historial(g, { prefix: 'R', pinta });
        const { m, n } = ex;
        const [p, q] = comRacional(m);
        const nn = num(n);
        const igual = P('q', '=');
        const textMN = `$${'y = ' + texRecta(m, n)}$`;

        if (ex.tipus === 'dosPunts') {
            const [[xa, ya], [xb, yb]] = [ex.A, ex.B];
            H.escriu(
                enunciat([
                    'Troba l’equació de la recta que passa per A(',
                    ['xa', String(xa)],
                    ', ',
                    ['ya', String(ya)],
                    ') i B(',
                    ['xb', String(xb)],
                    ', ',
                    ['yb', String(yb)],
                    ').',
                ]),
                'Llegeix el problema.'
            );
            const punts = [
                { x: xa, y: ya, etiqueta: `A(${xa}, ${ya})`, id: 'pa' },
                { x: xb, y: yb, etiqueta: `B(${xb}, ${yb})`, id: 'pb', sota: yb < ya },
            ];
            const quad = quadricula(ex, { punts });
            H.escriu(quad, 'Situa els dos punts a la quadrícula.', {
                fusiona: { pa: ['xa', 'ya'], pb: ['xb', 'yb'] },
            });
            const filaQ = H.nombre - 1;
            const dx = xb - xa,
                dy = yb - ya;
            quad.estat = { punts, fletxes: { x: xa, y: ya, dx, dy } };
            H.canvia(
                undefined,
                `De A a B, la $x$ augmenta $${dx}$ (l’increment de $x$, $\\Delta x$) i la $y$ ${dy > 0 ? `augmenta $${dy}$` : dy < 0 ? `disminueix $${-dy}$` : 'no canvia'} (l’increment de $y$, $\\Delta y = ${dy}$).`
            );
            // El pendent: el quocient d'increments
            const k = () => H.nombre - filaQ;
            H.escriu(
                [
                    P('m', 'm'),
                    igual,
                    fraccio([P('Dy', '\\Delta y')], [P('Dx', '\\Delta x')]),
                    P('q2', '='),
                    fraccio([P('a', String(dy))], [P('b', String(dx))]),
                ],
                'El pendent és el quocient entre l’increment de $y$ i l’increment de $x$.',
                { mou: { a: `dy@${k()}`, b: `dx@${k()}` } }
            );
            // La fórmula amb les coordenades: el mateix quocient
            const kE = () => H.nombre; // l'enunciat és la línia 0
            H.escriu(
                [
                    P('m', 'm'),
                    igual,
                    fraccio(
                        [P('yb', String(yb)), P('s1', '-'), P('ya', par(ya))],
                        [P('xb', String(xb)), P('s2', '-'), P('xa', par(xa))]
                    ),
                    P('q2', '='),
                    fraccio([P('a', String(dy))], [P('b', String(dx))]),
                ],
                `Amb les coordenades de A i B, el mateix: $m = \\dfrac{y_B - y_A}{x_B - x_A} = \\dfrac{${yb} - ${par(ya)}}{${xb} - ${par(xa)}} = \\dfrac{${dy}}{${dx}}$.`,
                {
                    mou: {
                        m: 'm',
                        q: 'q',
                        yb: `yb@${kE()}`,
                        ya: `ya@${kE()}`,
                        xb: `xb@${kE()}`,
                        xa: `xa@${kE()}`,
                        q2: 'q2',
                        a: 'a',
                        b: 'b',
                    },
                }
            );
            const [pp, qq] = comRacional(quocientCoef(dy, dx));
            const simplificar = qq !== dx || pp !== dy;
            H.escriu(
                [P('m', 'm'), igual, P('v', tx(m))],
                simplificar ? `Simplifica: $m = \\dfrac{${dy}}{${dx}} = ${tx(m)}$.` : `El pendent és $m = ${tx(m)}$.`,
                { mou: { m: 'm', q: 'q' }, fusiona: { v: ['a', 'b'] } }
            );
            // L'ordenada a l'origen: substitueix A i aïlla la n
            H.escriu(
                [P('y', 'y'), igual, P('mx', texMx(m)), P('s', '+'), P('n', 'n')],
                `Ja tens el pendent: la recta és $y = ${texMx(m)} + n$. Falta l’ordenada a l’origen, $n$.`,
                { mou: { mx: 'v', q: 'q' } }
            );
            const mxa = producteCoef(m, xa);
            H.escriu(
                [
                    P('y', String(ya)),
                    igual,
                    P('mv', tx(m)),
                    P('d', '\\cdot'),
                    P('x', par(xa)),
                    P('s', '+'),
                    P('n', 'n'),
                ],
                `La recta passa per A: substitueix $x = ${xa}$ i $y = ${ya}$.`,
                { mou: { y: `ya@${H.nombre}`, x: `xa@${H.nombre}`, mv: 'mx', q: 'q', s: 's', n: 'n' } }
            );
            const tMxa = tx(mxa);
            H.escriu(
                [P('y', String(ya)), igual, P('mx', tMxa), P('s', '+'), P('n', 'n')],
                `Multiplica: $${tx(m)} \\cdot ${par(xa)} = ${tMxa}$.`,
                { mou: { y: 'y', q: 'q', s: 's', n: 'n' }, fusiona: { mx: ['mv', 'd', 'x'] } }
            );
            // n = ya − m·xa
            const neg = signeCoef(mxa) < 0;
            const absMxa = tx(neg ? producteCoef(mxa, -1) : mxa);
            H.escriu(
                [P('n', 'n'), igual, P('y', String(ya)), P('s', neg ? '+' : '-'), P('mx', absMxa)],
                `Aïlla la $n$: el $${tMxa}$ que ${neg ? 'resta' : 'suma'} passa a l’altre membre ${neg ? 'sumant' : 'restant'}.`,
                { mou: { n: 'n', q: 'q', y: 'y', s: 's', mx: 'mx' } }
            );
            H.escriu([P('n', 'n'), igual, P('v', String(nn))], `Calcula: $n = ${nn}$.`, {
                mou: { n: 'n', q: 'q' },
                fusiona: { v: ['y', 's', 'mx'] },
            });
            H.escriu([P('y', 'y'), igual, P('r', texRecta(m, n), 'solucio')], `L’equació de la recta és ${textMN}.`, {
                mou: { y: 'y@5', q: 'q' },
                fusiona: { r: ['mx@5', 'v'] },
                final: true,
            });
            // La recta a la quadrícula i Q(0, n)
            quad.estat = { punts, fletxes: null, recta: true, q: true };
            H.canvia(
                undefined,
                `Dibuixa-la: passa per A i per B, i talla l’eix d’ordenades al punt $Q(0, ${nn})$. Ha de ser així: a l’eix d’ordenades $x = 0$, i llavors $y = m \\cdot 0 + n = n$.`,
                { extra: { copia: { [H.clau(filaQ, 'qn')]: H.clau(H.nombre - 2, 'v') } } }
            );
            return g;
        }

        if (ex.tipus === 'llegir') {
            const quad = quadricula(ex, { punts: [], recta: true });
            H.escriu(quad, 'Llegeix la recta de la quadrícula: troba’n l’equació, $y = mx + n$.');
            quad.estat = { punts: [], recta: true, q: true };
            H.canvia(
                undefined,
                `On talla l’eix d’ordenades? Al punt $Q(0, ${nn})$: a l’eix d’ordenades $x = 0$, i llavors $y = m \\cdot 0 + n = n$.`
            );
            quad.estat = { punts: [], recta: true, q: true, fletxes: { x: 0, y: nn, dx: q, dy: p } };
            H.canvia(
                undefined,
                `Des de Q, la $x$ augmenta $${q}$ i la $y$ ${p > 0 ? `augmenta $${p}$` : `disminueix $${-p}$`} fins a un altre punt de la recta: $\\Delta x = ${q}$, $\\Delta y = ${p}$.`
            );
            H.escriu([P('n', 'n'), igual, P('v', String(nn))], `L’ordenada a l’origen és la $y$ de Q: $n = ${nn}$.`, {
                mou: { v: 'qn' },
            });
            H.escriu(
                [
                    P('m', 'm'),
                    igual,
                    fraccio([P('Dy', '\\Delta y')], [P('Dx', '\\Delta x')]),
                    P('q2', '='),
                    fraccio([P('a', String(p))], [P('b', String(q))]),
                    ...(q === 1 ? [P('q3', '='), P('w', String(p))] : []),
                ],
                `El pendent és el quocient entre l’increment de $y$ i l’increment de $x$: $m = ${tx(m)}$.`,
                { mou: { a: 'dy@2', b: 'dx@2' } }
            );
            H.escriu([P('y', 'y'), igual, P('r', texRecta(m, n), 'solucio')], `L’equació de la recta és ${textMN}.`, {
                mou: { q: 'q' },
                fusiona: { r: q === 1 ? ['w', 'v@2'] : ['a', 'b', 'v@2'] },
                final: true,
            });
            return g;
        }

        // Dibuixar y = mx + n: dos punts (x = 0 i x = a) i la recta
        const { a, y1 } = ex;
        H.escriu(
            [
                P('y', 'y'),
                igual,
                P('mx', texMx(m)),
                ...(nn !== 0 ? [P('s', nn < 0 ? '-' : '+'), P('n', String(Math.abs(nn)))] : []),
            ],
            'Dibuixa aquesta recta: amb dos punts n’hi ha prou.'
        );
        const fila = (x, y) => [
            P('x', 'x'),
            igual,
            P('x0', String(x)),
            P('i', '\\Rightarrow'),
            P('y', 'y'),
            P('q2', '='),
            P('mv', tx(m)),
            P('d', '\\cdot'),
            P('xv', par(x)),
            ...(nn !== 0 ? [P('s', nn < 0 ? '-' : '+'), P('n', String(Math.abs(nn)))] : []),
            P('q3', '='),
            P('r', String(y)),
        ];
        const mouF = k => Object.assign({ mv: `mx@${k}`, y: `y@${k}` }, nn !== 0 ? { s: `s@${k}`, n: `n@${k}` } : {});
        H.escriu(fila(0, nn), `Primer punt: si $x = 0$, $y = ${nn}$.`, { mou: mouF(1) });
        H.escriu(
            fila(a, y1),
            `Segon punt: si $x = ${a}$, $y = ${tx(m)} \\cdot ${par(a)}${nn ? (nn < 0 ? ` - ${-nn}` : ` + ${nn}`) : ''} = ${y1}$.`,
            {
                mou: mouF(2),
            }
        );
        const punts = [
            { x: 0, y: nn, etiqueta: `(0, ${nn})`, id: 'p0' },
            { x: a, y: y1, etiqueta: `(${a}, ${y1})`, id: 'p1' },
        ];
        const quad = quadricula(ex, { punts });
        H.escriu(quad, 'Situa els dos punts a la quadrícula.', { mou: { p0: 'r@2', p1: 'r' } });
        quad.estat = { punts, recta: true };
        H.canvia(undefined, `Uneix-los: és la recta ${textMN}.`, { classe: 'final' });
        return g;
    }

    const filesCache = new WeakMap();
    function files(ex) {
        if (filesCache.has(ex)) return filesCache.get(ex);
        let nf = 0;
        for (const p of guioDe(ex, 20).passos) p.files.forEach((f, i) => f && (nf = Math.max(nf, i + 1)));
        filesCache.set(ex, nf);
        return nf;
    }
    function passos(ex) {
        return guioDe(ex, files(ex)).passos;
    }

    return Object.freeze({ NIVELLS, exercici, passos, files });
})();
