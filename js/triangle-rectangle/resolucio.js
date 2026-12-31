/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/triangle-rectangle/resolucio.js
 * ROL: «Resolució pas a pas» de «Teorema de Pitàgores» (escenari B, resolucio.html?activitat=triangle-rectangle).
 *      Decisions del David (30/11/2026, revisió «Pissarra A5 · Teorema de Pitàgores» i un diàleg;
 *      docs/pissarra/STATE.md decisió 34).
 * ARQUITECTURA:
 * - Mòdul PUR (sense DOM), exportat com a ResolucioTR. exercici(nivell, opcions): un generador amb llavor (la
 *   llista fixa de l'activitat és massa curta per al número d'exercici). Nivells: 1 troba la hipotenusa i 2 troba
 *   un catet (ternes pitagòriques i els seus múltiples: arrel exacta), 3 l'arrel no és exacta (radicands que no
 *   es poden simplificar: √5, √13…, i l'aproximació amb la calculadora; també una hipotenusa donada com a √m,
 *   només en aquest nivell), 4 problemes amb context (l'escala, la pantalla, la rampa, l'estel…).
 * - Les lletres dels costats (opció «hipotenusa» de l'adreça, la mateixa de l'activitat): per defecte a la
 *   hipotenusa i b, c els catets (b el vertical, c l'horitzontal); amb hipotenusa=c, c la hipotenusa i a, b els
 *   catets (a el vertical, b l'horitzontal).
 * - Les línies (historial): al nivell 4, l'enunciat (HTML, amb les dades marcades); després, el triangle (SVG, a
 *   escala amb una proporció mínima: la hipotenusa en blau, com la marca cami0 de la fórmula; el costat
 *   desconegut, discontinu i amb «?»), primer amb els noms («hipotenusa», «catet») i després amb les lletres; el
 *   teorema (les lletres volen del triangle), la substitució (els nombres volen del triangle), els quadrats, la
 *   suma o, per a un catet, aïllar com una equació (169 = b² + 144 → b² = 169 − 144) i la resta, l'arrel (només
 *   la positiva) i, a l'últim pas, el resultat vola al lloc del «?» del triangle.
 * - El triangle és un objecte de línia mutable: el pas final li canvia el «?» pel resultat i el pinta de nou
 *   (H.canvia de l'última línia, amb una còpia del resultat que hi vola).
 * - «Vull més detall» només al pas dels quadrats amb una dada amb arrel: (√5)² = √5 · √5 = 5.
 * - files(ex): les files del guió amb el detall obert.
 * DEPENDÈNCIES: pissarra/formules.js, utils.js.
 * ============================================================================
 */
import { guio, historial, P, pintaTex } from '../pissarra/formules.js';
import { randInt } from '../utils.js';

export const ResolucioTR = (() => {
    const NIVELLS = Object.freeze([1, 2, 3, 4]);

    // ---- ELS NOMBRES ----
    // Un costat: { n } (un enter) o { arrel } (√arrel). Valor al quadrat: n² o arrel.
    const quadrat = c => (c.arrel !== undefined ? c.arrel : c.n * c.n);
    const esQuadrat = m => Number.isInteger(Math.sqrt(m));
    /** Sense cap factor quadrat més gran que 1 (√m no es pot simplificar). */
    function lliureDeQuadrats(m) {
        for (let k = 2; k * k <= m; k++) if (m % (k * k) === 0) return false;
        return true;
    }
    /** Un costat de valor² = m: enter si m és un quadrat perfecte. */
    const costatDe = m => (esQuadrat(m) ? { n: Math.round(Math.sqrt(m)) } : { arrel: m });
    const tria = llista => llista[randInt(0, llista.length - 1)];
    /** Un decimal amb 2 xifres i coma, en TeX (5{,}39) i en text (5,39). */
    const dec2 = x => (Math.round(x * 100) / 100).toFixed(2);
    const texDec = x => dec2(x).replace('.', '{,}');

    // ---- EL GENERADOR ----
    const TERNES = [
        [3, 4, 5, 6],
        [5, 12, 13, 3],
        [8, 15, 17, 2],
        [7, 24, 25, 2],
        [20, 21, 29, 1],
        [12, 35, 37, 1],
        [9, 40, 41, 1],
    ]; // [catet, catet, hipotenusa, múltiple màxim]
    function terna() {
        const [p, q, h, kMax] = tria(TERNES);
        const k = randInt(1, kMax);
        // Quin catet és el vertical, a l'atzar
        return randInt(0, 1) ? { h: k * h, v: k * p, o: k * q } : { h: k * h, v: k * q, o: k * p };
    }

    /**
     * Els contextos del nivell 4: què és cada costat (els noms surten al pas del dibuix), quin es busca i la
     * resposta en una frase. {h}, {v}, {o}: les dades (amb la unitat).
     */
    const CONTEXTOS = [
        {
            busca: 'v',
            unitat: 'm',
            text: "Una escala de {h} està recolzada en una paret. El peu de l'escala és a {o} de la paret. A quina altura de la paret arriba l'escala?",
            noms: { h: "l'escala", v: 'la paret', o: 'el terra' },
            resposta: "l'escala arriba a {r} d'altura",
        },
        {
            busca: 'o',
            unitat: 'm',
            text: "Una escala de {h} arriba a {v} d'altura en una paret. A quina distància de la paret és el peu de l'escala?",
            noms: { h: "l'escala", v: 'la paret', o: 'el terra' },
            resposta: "el peu de l'escala és a {r} de la paret",
        },
        {
            busca: 'h',
            unitat: 'cm',
            text: 'Una pantalla fa {o} d’amplada i {v} d’alçada. Quant fa la diagonal de la pantalla?',
            noms: { h: 'la diagonal', v: 'l’alçada', o: 'l’amplada' },
            resposta: 'la diagonal fa {r}',
        },
        {
            busca: 'h',
            unitat: 'm',
            text: 'Una rampa puja {v} d’altura i ocupa {o} de terra. Quant fa de llarg la rampa?',
            noms: { h: 'la rampa', v: 'l’altura', o: 'el terra' },
            resposta: 'la rampa fa {r} de llarg',
        },
        {
            busca: 'v',
            unitat: 'm',
            text: 'El fil d’un estel fa {h} i està ben tibat. L’estel és just a sobre d’un punt que és a {o} de la Laia, que subjecta el fil arran de terra. A quina altura vola l’estel?',
            noms: { h: 'el fil', v: 'l’altura', o: 'el terra' },
            resposta: 'l’estel vola a {r} d’altura',
        },
        {
            busca: 'h',
            unitat: 'm',
            text: 'Un camp rectangular fa {o} de llarg i {v} d’ample. Quants metres recorres si el travesses en diagonal?',
            noms: { h: 'la diagonal', v: 'l’ample', o: 'el llarg' },
            resposta: 'recorres {r}',
        },
        {
            busca: 'h',
            unitat: 'm',
            text: 'Un pal de {v} d’alçada se subjecta amb un cable que va de dalt del pal fins a un punt de terra a {o} del peu del pal. Quant fa el cable?',
            noms: { h: 'el cable', v: 'el pal', o: 'el terra' },
            resposta: 'el cable fa {r}',
        },
    ];

    /**
     * Un exercici: { nivell, busca: 'h'|'v'|'o', costats: { h, v, o } (cada un { n } o { arrel }), noms (les
     * lletres), context? }.
     */
    function exercici(nivell = 1, opcions = {}) {
        const nv = Math.min(Math.max(Number(nivell) || 1, 1), 4);
        const noms = opcions && opcions.hipotenusa === 'c' ? { h: 'c', v: 'a', o: 'b' } : { h: 'a', v: 'b', o: 'c' };
        const base = { nivell: nv, noms, hipotenusa: noms.h };
        if (nv === 1 || nv === 2) {
            const t = terna();
            const busca = nv === 1 ? 'h' : tria(['v', 'o']);
            return { ...base, busca, costats: { h: { n: t.h }, v: { n: t.v }, o: { n: t.o } } };
        }
        if (nv === 4) {
            const ctx = tria(CONTEXTOS);
            let t;
            // Nombres raonables per a cada context (una pantalla de 15 cm, no; un estel a 3 m, tampoc)
            do t = terna();
            while (t.h > 50 || t.h < 5 || (ctx.unitat === 'cm' && t.h < 15));
            // L'escala, el pal i l'estel: la paret (o l'altura) més alta que el terra
            if (/escala|estel|pal/.test(ctx.text) && t.v < t.o) [t.v, t.o] = [t.o, t.v];
            return {
                ...base,
                busca: ctx.busca,
                costats: { h: { n: t.h }, v: { n: t.v }, o: { n: t.o } },
                context: ctx,
            };
        }
        // Nivell 3: l'arrel no és exacta (i, de vegades, la hipotenusa donada com a √m)
        const variant = tria(['h', 'h', 'c', 'c', 'r']);
        for (;;) {
            if (variant === 'h') {
                const v = randInt(1, 9),
                    o = randInt(1, 9);
                const m = v * v + o * o;
                if (esQuadrat(m) || !lliureDeQuadrats(m)) continue;
                return { ...base, busca: 'h', costats: { h: { arrel: m }, v: { n: v }, o: { n: o } } };
            }
            if (variant === 'c') {
                const h = randInt(3, 12),
                    l = randInt(1, h - 1);
                const m = h * h - l * l;
                if (esQuadrat(m) || !lliureDeQuadrats(m)) continue;
                const busca = tria(['v', 'o']);
                const costats = { h: { n: h }, v: { n: l }, o: { n: l } };
                costats[busca] = { arrel: m };
                return { ...base, busca, costats };
            }
            // La hipotenusa √m (m sense factors quadrats) i un catet enter; el que falta, enter o √r
            const m = randInt(2, 60);
            if (esQuadrat(m) || !lliureDeQuadrats(m)) continue;
            const l = randInt(1, Math.floor(Math.sqrt(m - 1)));
            const r = m - l * l;
            if (!esQuadrat(r) && !lliureDeQuadrats(r)) continue;
            const busca = tria(['v', 'o']);
            const costats = { h: { arrel: m }, v: { n: l }, o: { n: l } };
            costats[busca] = costatDe(r);
            return { ...base, busca, costats, dadaAmbArrel: true };
        }
    }

    // ---- EL PINTOR: línies TeX, l'enunciat (HTML) i el triangle (SVG) ----
    function pinta(l, clauDe) {
        if (Array.isArray(l)) return pintaTex(l, clauDe);
        return l.pinta(clauDe);
    }
    const escapa = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    /** L'enunciat del context, amb les dades marcades (peces amb clau). dades: { testimoni: [id, text] }. */
    function enunciatHtml(text, dades) {
        return {
            pinta: clauDe => {
                let h = escapa(text);
                for (const [testimoni, [id, valor]] of Object.entries(dades))
                    h = h.replace(
                        escapa(testimoni),
                        `<span class="pis-dada" data-k="${clauDe(id)}" data-marca="cami1">${escapa(valor)}</span>`
                    );
                return `<p class="pis-enunciat-pe">${h}</p>`;
            },
        };
    }

    /** El text d'un costat al triangle (√29 en Unicode, amb la unitat del context si n'hi ha). */
    const textCostat = (c, unitat = '') =>
        (c.arrel !== undefined ? `√${c.arrel}` : String(c.n)) + (unitat ? ` ${unitat}` : '');
    /** El valor d'un costat (per dibuixar-lo a escala). */
    const longitud = c => Math.sqrt(quadrat(c));

    /**
     * El triangle: angle recte a baix a l'esquerra; v, el catet vertical; o, l'horitzontal; h, la hipotenusa.
     * estat: { paraules (els noms «hipotenusa», «catet» en lloc de les lletres), resultat (el «?» ja té el
     * valor) }. Peces amb clau: les lletres lh, lv, lo (o les paraules wh, wv, wo) i els nombres nh, nv, no
     * (el desconegut, «?» amb clau qh/qv/qo; el resultat, rs).
     */
    function triangle(ex, estatInicial) {
        const linia = {
            tri: true,
            estat: estatInicial,
            pinta: clauDe => {
                const estat = linia.estat;
                const { costats, busca, noms } = ex;
                const unitat = ex.context ? ex.context.unitat : '';
                // A escala, però amb uns mínims perquè hi càpiguen les etiquetes
                const lv = longitud(costats.v),
                    lo = longitud(costats.o);
                const s = Math.min(190 / lo, 130 / lv);
                const vPx = Math.max(80, lv * s),
                    oPx = Math.max(110, lo * s);
                const AX = 58,
                    AY = 22 + vPx;
                const BX = AX + oPx,
                    CY = AY - vPx;
                const W = Math.round(BX + 110),
                    Hh = Math.round(AY + 34);
                // La normal exterior de la hipotenusa (de C a B)
                const len = Math.hypot(oPx, vPx);
                const nx = vPx / len,
                    ny = -oPx / len;
                const mig = (t, d) => [AX + oPx * t + nx * d, CY + vPx * t + ny * d];
                const lletra = (x, y, k, t, ancora, cls = '') =>
                    `<text class="pis-tr-lletra${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${ancora}" data-k="${clauDe(k)}">${escapa(t)}</text>`;
                const paraula = (x, y, k, t, ancora, cls = '') =>
                    `<text class="pis-tr-paraula${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${ancora}" data-k="${clauDe(k)}">${escapa(t)}</text>`;
                const nombre = (x, y, costat, ancora, cls = '') => {
                    const desconegut = busca === costat;
                    if (desconegut && !estat.resultat)
                        return `<text class="pis-tr-nombre${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${ancora}" data-k="${clauDe('q' + costat)}">?</text>`;
                    const k = desconegut ? 'rs' : 'n' + costat;
                    return `<text class="pis-tr-nombre${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${ancora}" data-k="${clauDe(k)}">${escapa(textCostat(costats[costat], unitat))}</text>`;
                };
                const discontinu = c => (busca === c && !estat.resultat ? ' pis-tr-desconegut' : '');
                const etiqueta = (c, x, y, ancora, cls = '') =>
                    estat.paraules
                        ? paraula(x, y, 'w' + c, c === 'h' ? 'hipotenusa' : 'catet', ancora, cls)
                        : lletra(x, y, 'l' + c, noms[c], ancora, cls);
                const [xh, yh] = mig(0.5, 16);
                const [xnh, ynh] = mig(0.22, 16);
                const parts = [
                    `<path class="pis-tr-fons" d="M${AX} ${AY} L${BX} ${AY} L${AX} ${CY} Z"/>`,
                    `<line class="pis-tr-costat${discontinu('v')}" x1="${AX}" y1="${AY}" x2="${AX}" y2="${CY}"/>`,
                    `<line class="pis-tr-costat${discontinu('o')}" x1="${AX}" y1="${AY}" x2="${BX}" y2="${AY}"/>`,
                    `<line class="pis-tr-costat pis-tr-hip${discontinu('h')}" x1="${BX}" y1="${AY}" x2="${AX}" y2="${CY}"/>`,
                    `<path class="pis-tr-recte" d="M${AX} ${AY - 13} L${AX + 13} ${AY - 13} L${AX + 13} ${AY}"/>`,
                    // Els catets: la lletra (o el nom) a dins, el nombre a fora
                    etiqueta('v', AX + 8, AY - vPx / 2 + 6, 'start'),
                    nombre(AX - 9, AY - vPx / 2 + 6, 'v', 'end'),
                    etiqueta('o', AX + oPx / 2, AY - 9, 'middle'),
                    nombre(AX + oPx / 2, AY + 24, 'o', 'middle'),
                    // La hipotenusa: tot a fora, la lletra al mig i el nombre més amunt
                    etiqueta('h', xh, yh + 6, 'start', ' pis-tr-hip'),
                    nombre(xnh, ynh + 6, 'h', 'start', ' pis-tr-hip'),
                ];
                const desc = `Triangle rectangle: catets ${textCostat(costats.v, unitat)} i ${textCostat(costats.o, unitat)}, hipotenusa ${textCostat(costats.h, unitat)}`;
                return `<svg class="pis-tr" viewBox="0 0 ${W} ${Hh}" width="${W}" role="img" aria-label="${escapa(desc)}">${parts.join('')}</svg>`;
            },
        };
        return linia;
    }

    // ---- EL GUIÓ ----
    const TXT = c => (c.arrel !== undefined ? `\\sqrt{${c.arrel}}` : String(c.n));
    /** El quadrat d'un costat en TeX: 6^2, \left(\sqrt{5}\right)^2. */
    const texQuadrat = c => (c.arrel !== undefined ? `\\left(\\sqrt{${c.arrel}}\\right)^2` : `${c.n}^2`);

    function guioDe(ex, oberts, nFiles) {
        const g = guio(nFiles);
        const H = historial(g, { prefix: 'T', pinta, oberts, objectiu: true });
        const { costats, busca, noms, context } = ex;
        const unitat = context ? context.unitat : '';
        const U = unitat ? `\\,\\text{${unitat}}` : '';
        const marcaDe = c => (c === 'h' ? 'cami0' : '');
        const coneguts = ['h', 'v', 'o'].filter(c => c !== busca);

        // 0. L'enunciat (nivell 4) i el triangle, amb els noms dels costats
        let tri = triangle(ex, { paraules: true, resultat: false });
        if (context) {
            const T = { h: '⟦H⟧', v: '⟦V⟧', o: '⟦O⟧' };
            const text = context.text.replace(/\{(h|v|o)\}/g, (_, c) => T[c]);
            const dades = {};
            for (const c of coneguts) dades[T[c]] = ['e' + c, textCostat(costats[c], unitat)];
            H.escriu(enunciatHtml(text, dades), 'Llegeix el problema.');
            const n = context.noms;
            const catets = [n.v, n.o];
            H.escriu(
                tri,
                `Dibuixa-ho: ${n.h} és la hipotenusa (el costat oposat a l’angle recte); ${catets.join(' i ')} són els catets.`,
                { mou: Object.fromEntries(coneguts.map(c => ['n' + c, 'e' + c])) }
            );
        } else {
            H.escriu(
                tri,
                `El triangle és rectangle: el costat oposat a l’angle recte és la hipotenusa, i els altres dos, els catets. Calcula ${busca === 'h' ? 'la hipotenusa' : 'el catet que falta'}.`
            );
        }
        const filaTri = H.nombre - 1;
        // 1. Les lletres
        tri = triangle(ex, { paraules: false, resultat: false });
        H.canvia(tri, `Posa nom als costats: $${noms.h}$ a la hipotenusa, i $${noms.v}$ i $${noms.o}$ als catets.`, {
            extra: {
                reanomena: Object.fromEntries(
                    ['h', 'v', 'o'].map(c => [H.clau(filaTri, 'l' + c), H.clau(filaTri, 'w' + c)])
                ),
            },
        });
        const deTri = id => `${id}@${H.nombre - filaTri}`;

        // 2. El teorema: les lletres volen del triangle
        const q = P('q', '=');
        const s = P('s', '+');
        const lletraQ = c => P(c, `${noms[c]}^2`, marcaDe(c));
        H.escriu(
            [lletraQ('h'), q, lletraQ('v'), s, lletraQ('o')],
            'Escriu el teorema de Pitàgores: el quadrat de la hipotenusa és la suma dels quadrats dels catets.',
            { mou: { h: deTri('lh'), v: deTri('lv'), o: deTri('lo') } }
        );
        // 3. Substitueix els costats coneguts (els nombres volen del triangle)
        const sub = c => (c === busca ? lletraQ(c) : P(c, texQuadrat(costats[c]), marcaDe(c)));
        const textCon = coneguts.map(c => `$${noms[c]} = ${TXT(costats[c])}$`).join(' i ');
        const mouSub = { q: 'q', s: 's', [busca]: busca };
        for (const c of coneguts) mouSub[c] = deTri('n' + c);
        H.escriu([sub('h'), q, sub('v'), s, sub('o')], `Substitueix els costats que coneixes: ${textCon}.`, {
            mou: mouSub,
        });
        // 4. Els quadrats
        const val = c => (c === busca ? lletraQ(c) : P(c, String(quadrat(costats[c])), marcaDe(c)));
        const textQ = coneguts.map(c => `${texQuadrat(costats[c])} = ${quadrat(costats[c])}`);
        const ambArrel = coneguts.find(c => costats[c].arrel !== undefined);
        const linQ = [val('h'), q, val('v'), s, val('o')];
        H.escriu(linQ, `Calcula els quadrats: $${textQ.join('$ i $')}$.`, {
            mou: { h: 'h', q: 'q', v: 'v', s: 's', o: 'o' },
            perque: { abans: 'Calcula els quadrats.' },
            detall: ambArrel
                ? D => {
                      const r = costats[ambArrel].arrel;
                      const prod = c =>
                          c === ambArrel
                              ? P(c, `\\sqrt{${r}} \\cdot \\sqrt{${r}}`, marcaDe(c))
                              : c === busca
                                ? lletraQ(c)
                                : P(c, texQuadrat(costats[c]), marcaDe(c));
                      D.escriu(
                          [prod('h'), q, prod('v'), s, prod('o')],
                          `Elevar al quadrat és multiplicar per si mateix: $\\left(\\sqrt{${r}}\\right)^2 = \\sqrt{${r}} \\cdot \\sqrt{${r}}$.`,
                          { mou: { h: 'h', q: 'q', v: 'v', s: 's', o: 'o' } }
                      );
                      const altre = coneguts.find(c => c !== ambArrel);
                      D.acaba(
                          `L’arrel quadrada i el quadrat es desfan: $\\sqrt{${r}} \\cdot \\sqrt{${r}} = ${r}$. I $${texQuadrat(costats[altre])} = ${quadrat(costats[altre])}$.`,
                          { mou: { h: 'h', q: 'q', v: 'v', s: 's', o: 'o' } }
                      );
                  }
                : undefined,
        });

        // 5. El quadrat del costat que es busca
        const lletraB = noms[busca];
        let m; // el quadrat del costat que es busca
        const quad = () => P('x', `${lletraB}^2`, marcaDe(busca));
        if (busca === 'h') {
            m = quadrat(costats.v) + quadrat(costats.o);
            H.escriu([quad(), q, P('r', String(m))], `Suma: $${quadrat(costats.v)} + ${quadrat(costats.o)} = ${m}$.`, {
                mou: { x: 'h', q: 'q' },
                fusiona: { r: ['v', 's', 'o'] },
            });
        } else {
            const altre = busca === 'v' ? 'o' : 'v';
            const qh = quadrat(costats.h),
                qa = quadrat(costats[altre]);
            m = qh - qa;
            H.escriu(
                [quad(), q, P('a', String(qh), 'cami0'), P('m', '-'), P('b', String(qa))],
                `Aïlla $${lletraB}^2$: escriu-lo a l’esquerra, i el $${qa}$ que suma passa a l’altre membre restant.`,
                { mou: { x: busca, q: 'q', a: 'h', m: 's', b: altre } }
            );
            H.escriu([quad(), q, P('r', String(m))], `Resta: $${qh} - ${qa} = ${m}$.`, {
                mou: { x: 'x', q: 'q' },
                fusiona: { r: ['a', 'm', 'b'] },
            });
        }
        // 6. L'arrel (només la positiva)
        const exacta = esQuadrat(m);
        const arrel = Math.sqrt(m);
        const valorTex = exacta ? `${Math.round(arrel)}${U}` : texDec(arrel);
        const lin = [
            P('x', lletraB, marcaDe(busca)),
            q,
            P('r', `\\sqrt{${m}}`),
            P('i', exacta ? '=' : '\\approx'),
            P('v', valorTex, marcaDe(busca)),
        ];
        let textR;
        if (context)
            textR = `Fes l’arrel quadrada (una longitud sempre és positiva): ${context.resposta.replace('{r}', `$${Math.round(arrel)}$ ${unitat}`)}.`;
        else if (exacta)
            textR = `Fes l’arrel quadrada (una longitud sempre és positiva): $${lletraB} = ${Math.round(arrel)}$.`;
        else
            textR = `Fes l’arrel quadrada (una longitud sempre és positiva). $\\sqrt{${m}}$ no és exacta: amb la calculadora, $${lletraB} \\approx ${texDec(arrel)}$.`;
        H.escriu(lin, textR, { mou: { x: 'x', q: 'q', r: 'r' }, final: true });
        // 7. El resultat torna al triangle, al lloc del «?»
        const filaRes = H.nombre - 1;
        tri.estat = { paraules: false, resultat: true };
        H.canvia(
            undefined,
            context
                ? `Escriu-ho al dibuix: ${context.noms[busca]} fa $${Math.round(arrel)}$ ${unitat}.`
                : `Escriu el resultat al triangle: $${lletraB} = ${exacta ? Math.round(arrel) : `\\sqrt{${m}}`}$.`,
            { extra: { copia: { [H.clau(filaTri, 'rs')]: H.clau(filaRes, 'v') } } }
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

    /** El nivell de la pissarra d'un problema de l'activitat (find: 'a' hipotenusa; hi ha arrels: nivell 3). */
    const nivellDe = (find, ambArrel) => (ambArrel ? 3 : find === 'a' ? 1 : 2);

    return Object.freeze({ NIVELLS, exercici, passos, files, nivellDe });
})();
