/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/equacions-segon-grau/resolucio.js
 * ROL: «Resolució pas a pas» d'«Equacions de 2n grau» (escenari B, resolucio.html?activitat=equacions-segon-grau).
 *      Decisions del David (01/12/2026, revisió «Pissarra E1 · Equacions de 2n grau» i un diàleg;
 *      docs/pissarra/STATE.md decisió 40).
 * ARQUITECTURA:
 * - Mòdul PUR (sense DOM), exportat com a ResolucioSG. exercici(nivell): les equacions de l'activitat
 *   (math-engine.js generaEquacioSG, nivells 1 i 2 de l'activitat barrejats). Nivells de la pissarra: 1 incompletes
 *   sense b, 2 incompletes sense c, 3 completes, 4 per ordenar, 5 biquadrades. La incògnita és x el 80 % de les
 *   vegades, k el 10 % i m el 10 % (el David).
 * - Les completes (C1–C4, diàleg): els coeficients primer (a, b, c, cadascun del seu color: cami0, cami1, cami2),
 *   la fórmula amb lletres, la fórmula substituïda amb el discriminant DINS de l'arrel (sense Δ a part), el càlcul
 *   (amb «Vull més detall»: −b, b², 4ac i la resta), l'arrel i les dues solucions en dues línies. Si dins l'arrel
 *   surt un negatiu, «no té solució real»; si surt 0, una solució (doble).
 * - Les incompletes (N1 + diàleg): primer el camí curt (sense b: aïllar x², i de x² = 9 directament x₁ = 3, x₂ = −3,
 *   sense la línia x = ±√9; sense c: factor comú i «un producte és zero si algun factor és zero», sense l'avís de
 *   no dividir per x), i després la mateixa equació amb la fórmula (b = 0 o c = 0): el mateix resultat.
 * - Per ordenar: desenvolupar (una operació), passar-ho tot a l'esquerra i la fórmula. Biquadrades: el canvi
 *   t = x², la fórmula en t i desfer el canvi per a cada t (una t negativa no dona cap x).
 * - Sense botó de comprovar (D2).
 * - Amb la Maryam (el mode guia; decisions del David, 22/12/2026), com al seu tema: les incompletes s'acaben al camí
 *   curt, perquè la fórmula encara no ha sortit; i les completes i les per ordenar calculen primer el discriminant en
 *   una línia pròpia, com l'activitat (formulaDelta). L'exemple té sempre dues solucions: s'hi veu tot el camí. La primera
 *   que l'alumne mira de cada pas (&neta=1) és senzilla, com les de «la primera activitat» (primera-families.js).
 * DEPENDÈNCIES: pissarra/formules.js, algebra/racionals.js, equacions-segon-grau/math-engine.js, utils.js.
 * ============================================================================
 */
import { racional, texRacional } from '../algebra/racionals.js';
import { fraccio, guio, historial, marca, P, pintaTex } from '../pissarra/formules.js';
import { randInt } from '../utils.js';
import { generaEquacioSG } from './math-engine.js';

export const ResolucioSG = (() => {
    const NIVELLS = Object.freeze([1, 2, 3, 4, 5]);
    const TIPUS = { 1: 'senseB', 2: 'senseC', 3: 'completa', 4: 'ordenar', 5: 'biquadrada' };

    const discriminant = ({ a, b, c }) => b * b - 4 * a * c;

    function exercici(nivell = 1, { maryam, neta } = {}) {
        const nv = Math.min(Math.max(Number(nivell) || 1, 1), 5);
        const senzilla = neta === '1';
        let eq;
        do eq = generaEquacioSG(TIPUS[nv], senzilla ? 1 : randInt(1, 2));
        while (maryam && discriminant(eq) <= 0);
        const sort = senzilla ? 1 : randInt(1, 10);
        const lletra = sort <= 8 ? 'x' : sort === 9 ? 'k' : 'm';
        return { nivell: nv, tipus: eq.tipus, a: eq.a, b: eq.b, c: eq.c, membres: eq.membres, forma: eq.forma, lletra };
    }

    // ---- TeX ----
    const par = n => (n < 0 ? `(${n})` : String(n));
    const tr = r => texRacional(r);
    /** Un polinomi [c2, c1, c0] (o de grau 4 amb graus [4, 2, 0]) en la lletra v. */
    function texPol(coefs, v, graus = [2, 1, 0]) {
        let s = '';
        coefs.forEach((c, i) => {
            if (!c) return;
            const g = graus[i];
            const abs = Math.abs(c);
            const cos = g === 0 ? String(abs) : `${abs === 1 ? '' : abs}${v}${g === 1 ? '' : `^${g}`}`;
            s += s ? ` ${c < 0 ? '-' : '+'} ${cos}` : `${c < 0 ? '-' : ''}${cos}`;
        });
        return s || '0';
    }
    /** Els termes d'una equació com a peces (ta, tb, tc), amb els signes; el primer sense «+». */
    function pecesEq(coefs, v, graus = [2, 1, 0]) {
        const ids = ['ta', 'tb', 'tc'];
        const peces = [];
        coefs.forEach((c, i) => {
            if (!c) return;
            const t = texPol([c], v, [graus[i]]);
            peces.push(P(ids[i], peces.length ? (c < 0 ? `- ${t.slice(1)}` : `+ ${t}`) : t));
        });
        return peces;
    }
    const COLOR = ['cami0', 'cami1', 'cami2'];

    // ---- Polinomis (per a les equacions per ordenar) ----
    const suma = (p, q) => [0, 1, 2].map(i => (p[i] || 0) + (q[i] || 0));
    const prod = (p, q) => {
        // p, q: [c2, c1, c0] amb grau màxim 2 en total
        const r = [0, 0, 0, 0, 0];
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i + j] += (p[i] || 0) * (q[j] || 0);
        // r[k]: coeficient de grau 4 − k (de [c2,c1,c0]×[c2,c1,c0])
        return [r[2], r[3], r[4]];
    };
    /** Un tros d'un membre ({ t: termes } o { par: termes, exp }) com a polinomi [c2, c1, c0]. */
    function polTros(tros) {
        const termes = tros.t || tros.par;
        const p = [0, 0, 0];
        for (const [c, g] of termes) p[2 - g] += c;
        return tros.exp === 2 ? prod(p, p) : p;
    }
    const polMembre = m => m.map(polTros).reduce((acc, p) => prod(acc, p), [0, 0, 1]);
    /** Un membre tal com està escrit (amb parèntesis), en la lletra v. */
    function texMembre(m, v) {
        return m
            .map(tros => {
                const p = [0, 0, 0];
                for (const [c, g] of tros.t || tros.par) p[2 - g] += c;
                if (tros.t) return texPol(p, v);
                return `(${texPol(p, v)})${tros.exp ? `^${tros.exp}` : ''}`;
            })
            .join('');
    }

    // ---- EL GUIÓ ----
    function guioDe(ex, oberts, nFiles, maryam) {
        const g = guio(nFiles);
        const H = historial(g, { prefix: 'S', pinta: pintaTex, oberts, objectiu: true });
        const v = ex.lletra;
        const resol = maryam && discriminant(ex) > 0 ? formulaDelta : formula;
        if (ex.tipus === 'senseB') senseB(H, ex, v, maryam);
        else if (ex.tipus === 'senseC') senseC(H, ex, v, maryam);
        else if (ex.tipus === 'completa') {
            H.escriu([...pecesEq([ex.a, ex.b, ex.c], v), P('q', '='), P('z', '0')], `Resol l’equació de segon grau.`);
            resol(H, ex.a, ex.b, ex.c, v);
        } else if (ex.tipus === 'ordenar') resol(H, ...ordenar(H, ex, v), v);
        else biquadrada(H, ex, v);
        return g;
    }

    /** «a = …, b = …, c = …»: els coeficients volen dels termes de la línia filaEq (el que falta, el 0, apareix). */
    function coeficients(H, a, b, c, filaEq, titol = null) {
        const coefLinia = [
            P('la', 'a'),
            P('qa', '='),
            P('va', String(a), COLOR[0]),
            P('s1', ',\\quad'),
            P('lb', 'b'),
            P('qb', '='),
            P('vb', String(b), COLOR[1]),
            P('s2', ',\\quad'),
            P('lc', 'c'),
            P('qc', '='),
            P('vc', String(c), COLOR[2]),
        ];
        const k = H.nombre - filaEq;
        const mouC = {};
        if (a) mouC.va = `ta@${k}`;
        if (b) mouC.vb = `tb@${k}`;
        if (c) mouC.vc = `tc@${k}`;
        H.escriu(
            coefLinia,
            titol ||
                `Els coeficients: $a = ${a}$, $b = ${b}$ i $c = ${c}$${b === 0 || c === 0 ? ' (el que falta val 0)' : ''}.`,
            { mou: mouC }
        );
    }

    /** Les dues solucions, amb l'arrel ja feta a la línia de just abans; les torna (racionals). */
    function duesSolucions(H, a, b, arrel, v, final) {
        const q = P('q', '=');
        const sols = [];
        [
            ['1', '+', -b + arrel],
            ['2', '-', -b - arrel],
        ].forEach(([i, sg, num], k) => {
            const s = racional(num, 2 * a);
            sols.push(s);
            const fr = `\\dfrac{${-b} ${sg} ${arrel}}{${2 * a}}`;
            const fr2 = `\\dfrac{${num}}{${2 * a}}`;
            const valor = fr2 === tr(s) ? `${fr} = ${fr2}` : `${fr} = ${fr2} = ${tr(s)}`;
            H.escriu(
                [P('x', `${v}_${i}`), q, P('v', valor, 'solucio')],
                `${k ? 'Amb el menys' : 'Amb el més'}: $${v}_${i} = ${tr(s)}$.`,
                k
                    ? { mou: { q: 'q' }, fusiona: { v: ['mb@2', 'r@2', 'd@2'] }, final }
                    : { mou: { q: 'q' }, fusiona: { v: ['mb', 'r', 'd'] }, final }
            );
        });
        return sols;
    }

    /**
     * La fórmula: els coeficients, la fórmula amb lletres, substituïda (el discriminant dins l'arrel), calculada
     * (amb detall), l'arrel i les solucions. Torna les solucions (racionals, de més gran a més petita).
     * opcions: { filaEq (la línia de l'equació ordenada, d'on volen els coeficients; per defecte, la de just
     * abans), titol (el text del primer pas), final (ressaltar les solucions) }
     */
    function formula(H, a, b, c, v, { filaEq = H.nombre - 1, titol = null, final = true } = {}) {
        coeficients(H, a, b, c, filaEq, titol);
        const q = P('q', '=');
        H.escriu(
            [P('x', v), q, fraccio([P('mb', '-b'), P('pm', '\\pm'), P('r', '\\sqrt{b^2 - 4ac}')], [P('d', '2a')])],
            'Escriu la fórmula de les equacions de segon grau.',
            { mou: { q: 'qa' } }
        );
        const A = marca(par(a), COLOR[0]),
            B = marca(par(b), COLOR[1]),
            C = marca(par(c), COLOR[2]);
        const disc = b * b - 4 * a * c;
        H.escriu(
            [
                P('x', v),
                q,
                fraccio(
                    [P('mb', `-${B}`), P('pm', '\\pm'), P('r', `\\sqrt{${B}^2 - 4 \\cdot ${A} \\cdot ${C}}`)],
                    [P('d', `2 \\cdot ${A}`)]
                ),
            ],
            `Substitueix $a$, $b$ i $c$ (els negatius, entre parèntesis).`,
            {
                mou: { x: 'x', q: 'q', pm: 'pm' },
                fusiona: { r: ['va@2', 'vb@2', 'vc@2'] },
                reparteix: { 'vb@2': ['mb'] },
            }
        );
        // El càlcul, amb detall: −b, b², 4ac i la resta
        const b2 = b * b,
            ac4 = 4 * a * c;
        const dentre = `${b2} ${ac4 < 0 ? '+' : '-'} ${Math.abs(ac4)}`;
        H.escriu(
            [
                P('x', v),
                q,
                fraccio([P('mb', String(-b)), P('pm', '\\pm'), P('r', `\\sqrt{${disc}}`)], [P('d', String(2 * a))]),
            ],
            `Calcula: ${b < 0 ? `$-${par(b)} = ${-b}$, ` : ''}dins l’arrel $${par(b)}^2 - 4 \\cdot ${par(a)} \\cdot ${par(c)} = ${disc}$, i $2 \\cdot ${par(a)} = ${2 * a}$.`,
            {
                mou: { x: 'x', q: 'q', mb: 'mb', pm: 'pm', r: 'r', d: 'd' },
                detall: D => {
                    D.escriu(
                        [
                            P('x', v),
                            q,
                            fraccio(
                                [P('mb', String(-b)), P('pm', '\\pm'), P('r', `\\sqrt{${dentre}}`)],
                                [P('d', String(2 * a))]
                            ),
                        ],
                        `Primer, cada tros: ${b ? `$-${par(b)} = ${-b}$ (l’oposat de $b$), ` : ''}$${par(b)}^2 = ${b2}$, $4 \\cdot ${par(a)} \\cdot ${par(c)} = ${ac4}$ i $2 \\cdot ${par(a)} = ${2 * a}$.`,
                        { mou: { x: 'x', q: 'q', mb: 'mb', pm: 'pm', r: 'r', d: 'd' } }
                    );
                    D.acaba(`Després, la resta de dins l’arrel: $${dentre} = ${disc}$.`, {
                        mou: { x: 'x', q: 'q', mb: 'mb', pm: 'pm', r: 'r', d: 'd' },
                    });
                },
            }
        );
        if (disc < 0) {
            H.escriu(
                [P('t', '\\text{No té solució real}', 'solucio')],
                `Dins l’arrel hi ha un nombre negatiu, $${disc}$: cap nombre real al quadrat dona negatiu. L’equació no té solució real.`,
                { mou: { t: 'r' }, final }
            );
            return [];
        }
        const arrel = Math.round(Math.sqrt(disc));
        if (disc === 0) {
            const s = racional(-b, 2 * a);
            const fr = `\\dfrac{${-b}}{${2 * a}}`;
            H.escriu(
                [P('x', v), q, P('v', fr === tr(s) ? fr : `${fr} = ${tr(s)}`, 'solucio')],
                `Dins l’arrel hi ha $0$: $\\pm 0$ no canvia res i hi ha una sola solució (doble), $${v} = ${tr(s)}$.`,
                { mou: { x: 'x', q: 'q' }, fusiona: { v: ['mb', 'pm', 'r', 'd'] }, final }
            );
            return [s];
        }
        H.escriu(
            [
                P('x', v),
                q,
                fraccio([P('mb', String(-b)), P('pm', '\\pm'), P('r', String(arrel))], [P('d', String(2 * a))]),
            ],
            `L’arrel quadrada: $\\sqrt{${disc}} = ${arrel}$.`,
            { mou: { x: 'x', q: 'q', mb: 'mb', pm: 'pm', r: 'r', d: 'd' } }
        );
        return duesSolucions(H, a, b, arrel, v, final);
    }

    /**
     * Amb la Maryam, com l'activitat (dues solucions): els coeficients, el discriminant en una línia pròpia, quantes
     * solucions hi ha, la fórmula amb Δ, substituïda, calculada i les solucions. Les frases del discriminant i de la
     * substitució són del David (revisió del 22/12/2026).
     */
    function formulaDelta(H, a, b, c, v) {
        coeficients(H, a, b, c, H.nombre - 1);
        const q = P('q', '=');
        const A = marca(par(a), COLOR[0]),
            B = marca(par(b), COLOR[1]),
            C = marca(par(c), COLOR[2]);
        const D = P('D', '\\Delta');
        const b2 = b * b,
            ac4 = 4 * a * c,
            disc = b2 - ac4,
            arrel = Math.round(Math.sqrt(disc));
        const resta = `${b2} ${ac4 < 0 ? '+' : '-'} ${Math.abs(ac4)}`;
        H.escriu(
            [D, q, P('r', `${B}^2 - 4 \\cdot ${A} \\cdot ${C}`)],
            `Calcula el discriminant, $\\Delta = b^2 - 4ac$: substitueix $a$, $b$ i $c$.`,
            { fusiona: { r: ['va', 'vb', 'vc'] } }
        );
        const quantes = 'Com que el discriminant és positiu, l’equació té dues solucions.';
        H.escriu([D, q, P('r', String(disc))], `Calcula: $\\Delta = ${resta} = ${disc}$. ${quantes}`, {
            mou: { D: 'D', q: 'q', r: 'r' },
            detall: T => {
                T.escriu(
                    [D, q, P('r', resta)],
                    `En primer lloc, calcula la potència i els productes: $${par(b)}^2 = ${b2}$ i $4 \\cdot ${par(a)} \\cdot ${par(c)} = ${ac4}$.`,
                    { mou: { D: 'D', q: 'q', r: 'r' } }
                );
                T.acaba(`Després, fes una resta: $${b2} - ${par(ac4)} = ${disc}$.`, {
                    mou: { D: 'D', q: 'q', r: 'r' },
                });
            },
        });
        H.escriu(
            [P('x', v), q, fraccio([P('mb', '-b'), P('pm', '\\pm'), P('r', '\\sqrt{\\Delta}')], [P('d', '2a')])],
            'Escriu la fórmula de les equacions de segon grau.',
            { mou: { q: 'q', r: 'D' } }
        );
        H.escriu(
            [
                P('x', v),
                q,
                fraccio([P('mb', `-${B}`), P('pm', '\\pm'), P('r', `\\sqrt{${disc}}`)], [P('d', `2 \\cdot ${A}`)]),
            ],
            `Substitueix $a$, $b$, i també el discriminant $\\Delta$.`,
            { mou: { x: 'x', q: 'q', pm: 'pm', mb: 'vb@4', r: 'r@2', d: 'va@4' } }
        );
        const trossos = `${b < 0 ? `$-${par(b)} = ${-b}$, ` : ''}$\\sqrt{${disc}} = ${arrel}$ i $2 \\cdot ${par(a)} = ${2 * a}$`;
        H.escriu(
            [
                P('x', v),
                q,
                fraccio([P('mb', String(-b)), P('pm', '\\pm'), P('r', String(arrel))], [P('d', String(2 * a))]),
            ],
            `Calcula: ${trossos}.`,
            { mou: { x: 'x', q: 'q', mb: 'mb', pm: 'pm', r: 'r', d: 'd' } }
        );
        duesSolucions(H, a, b, arrel, v, true);
    }

    /** ax² + c = 0: aïllar x² i les dues arrels; després, si no és curt, la fórmula (b = 0). */
    function senseB(H, ex, v, curt) {
        const { a, c } = ex;
        const fi = curt ? 'solucio' : '';
        H.escriu(
            [...pecesEq([a, 0, c], v), P('q', '='), P('z', '0')],
            `Resol l’equació de segon grau incompleta (no té terme en $${v}$).`
        );
        const ax2 = texPol([a, 0, 0], v);
        H.escriu(
            [P('ta', ax2), P('q', '='), P('k', String(-c))],
            `Passa el terme independent a l’altre membre: $${ax2} = ${-c}$.`,
            {
                mou: { ta: 'ta', q: 'q' },
                fusiona: { k: ['tc', 'z'] },
            }
        );
        const k = racional(-c, a);
        if (a !== 1)
            H.escriu(
                [
                    P('ta', `${v}^2`),
                    P('q', '='),
                    P('k', `\\dfrac{${-c}}{${a}}${tr(k) === `\\dfrac{${-c}}{${a}}` ? '' : ` = ${tr(k)}`}`),
                ],
                `Divideix entre $${a}$.`,
                {
                    mou: { ta: 'ta', q: 'q', k: 'k' },
                }
            );
        if (k[0] < 0)
            H.escriu(
                [P('t', '\\text{No té solució real}', fi)],
                `Cap nombre real al quadrat dona negatiu: l’equació no té solució real.`,
                { mou: { t: 'k' }, final: curt }
            );
        else {
            const r = racional(Math.round(Math.sqrt(k[0])), Math.round(Math.sqrt(k[1])));
            H.escriu(
                [P('s', `${v}_1 = ${tr(r)},\\quad ${v}_2 = ${tr(racional(-r[0], r[1]))}`, fi)],
                `Dos nombres tenen aquest quadrat: $${tr(r)}$ i el seu oposat.`,
                { mou: { s: 'k' }, final: curt }
            );
        }
        if (curt) return;
        formula(H, a, 0, c, v, {
            filaEq: 0,
            titol: `Amb la fórmula, el mateix resultat (aquí $b = 0$): $a = ${a}$, $b = 0$ i $c = ${c}$.`,
        });
    }

    /** ax² + bx = 0: factor comú i un producte zero; després, si no és curt, la fórmula (c = 0). */
    function senseC(H, ex, v, curt) {
        const { a, b } = ex;
        H.escriu(
            [...pecesEq([a, b, 0], v), P('q', '='), P('z', '0')],
            `Resol l’equació de segon grau incompleta (no té terme independent).`
        );
        const dins = texPol([0, a, b], v);
        H.escriu([P('f', `${v}\\,(${dins})`), P('q', '='), P('z', '0')], `Treu $${v}$ factor comú.`, {
            mou: { q: 'q', z: 'z' },
            fusiona: { f: ['ta', 'tb'] },
        });
        H.escriu(
            [P('f', `${v} = 0 \\quad\\text{o}\\quad ${dins} = 0`)],
            `Un producte és zero si algun dels factors és zero.`,
            { mou: { f: 'f' } }
        );
        const s = racional(-b, a);
        H.escriu(
            [P('s', `${v}_1 = 0,\\quad ${v}_2 = ${tr(s)}`, curt ? 'solucio' : '')],
            `Resol les dues: $${v}_1 = 0$ i $${v}_2 = ${tr(s)}$.`,
            { mou: { s: 'f' }, final: curt }
        );
        if (curt) return;
        formula(H, a, b, 0, v, {
            filaEq: 0,
            titol: `Amb la fórmula, el mateix resultat (aquí $c = 0$): $a = ${a}$, $b = ${b}$ i $c = 0$.`,
        });
    }

    /** Per ordenar: desenvolupar i passar-ho tot a l'esquerra. Torna els coeficients de l'equació ordenada. */
    function ordenar(H, ex, v) {
        const [esq, dre] = ex.membres;
        H.escriu(
            [P('e', texMembre(esq, v)), P('q', '='), P('d', texMembre(dre, v))],
            `Resol l’equació: primer, posa-la en la forma $a${v}^2 + b${v} + c = 0$.`
        );
        const ambPar = [esq, dre].some(m => m.some(t => t.par));
        const pe = polMembre(esq),
            pd = polMembre(dre);
        if (ambPar) {
            const quadrat = esq.some(t => t.exp === 2);
            const dosPar = esq.filter(t => t.par).length === 2;
            H.escriu(
                [P('e', texPol(pe, v)), P('q', '='), P('d', texPol(pd, v))],
                quadrat
                    ? `Desenvolupa el quadrat: $(a + b)^2 = a^2 + 2ab + b^2$.`
                    : dosPar
                      ? `Multiplica els dos parèntesis: cada terme del primer per cada terme del segon.`
                      : `Aplica la propietat distributiva.`,
                { mou: { e: 'e', q: 'q', d: 'd' } }
            );
        }
        const r = suma(
            pe,
            pd.map(x => -x)
        );
        H.escriu(
            [...pecesEq(r, v), P('q', '='), P('z', '0')],
            `Passa-ho tot a l’esquerra i agrupa els termes semblants.`,
            {
                mou: { q: 'q' },
                fusiona: { ta: ['e', 'd'] },
            }
        );
        return r;
    }

    /** ax⁴ + bx² + c = 0: el canvi t = x², la fórmula en t i desfer el canvi. */
    function biquadrada(H, ex, v) {
        const { a, b, c } = ex;
        H.escriu([...pecesEq([a, b, c], v, [4, 2, 0]), P('q', '='), P('z', '0')], `Resol l’equació biquadrada.`);
        H.escriu(
            [P('c', `t = ${v}^2 \\quad\\Rightarrow\\quad`), ...pecesEq([a, b, c], 't'), P('q', '='), P('z', '0')],
            `Fes el canvi $t = ${v}^2$: llavors $${v}^4 = t^2$ i l’equació és de segon grau en $t$.`,
            { mou: { ta: 'ta', tb: 'tb', tc: 'tc', q: 'q', z: 'z' } }
        );
        const ts = formula(H, a, b, c, 't', { final: false });
        if (!ts.length) {
            H.canvia(undefined, 'L’equació en $t$ no té solució real, i l’equació biquadrada tampoc.', {
                classe: 'final',
            });
            return;
        }
        const xs = [];
        // (la línia de cada t: amb dues t, dues línies amunt des de cada «desfés»; amb una, la de just abans)
        const refT = ts.length === 1 ? 'v' : 'v@2';
        ts.forEach((t, i) => {
            const lin = `${v}^2 = ${tr(t)}`;
            if (t[0] < 0) {
                H.escriu(
                    [P('d', `${lin} \\quad\\Rightarrow\\quad \\text{cap solució real}`)],
                    `Desfés el canvi amb $t = ${tr(t)}$: cap nombre real al quadrat dona negatiu.`,
                    { mou: { d: refT }, final: true }
                );
                return;
            }
            const r = racional(Math.round(Math.sqrt(t[0])), Math.round(Math.sqrt(t[1])));
            const n = xs.length;
            xs.push(r, racional(-r[0], r[1]));
            H.escriu(
                [
                    P(
                        'd',
                        `${lin} \\quad\\Rightarrow\\quad ${v}_${n + 1} = ${tr(r)},\\quad ${v}_${n + 2} = ${tr(racional(-r[0], r[1]))}`,
                        'solucio'
                    ),
                ],
                `Desfés el canvi amb $t = ${tr(t)}$: $${v}^2 = ${tr(t)}$.`,
                { mou: { d: refT }, final: true }
            );
        });
        if (!xs.length)
            H.escriu(
                [P('t', '\\text{No té solució real}', 'solucio')],
                'Cap valor de $t$ dona solucions: l’equació no té solució real.',
                {
                    mou: { t: 'd' },
                    final: true,
                }
            );
    }

    const filesCache = [new WeakMap(), new WeakMap()]; // sense la Maryam i amb la Maryam
    function files(ex, maryam = false) {
        const cache = filesCache[Number(maryam)];
        if (cache.has(ex)) return cache.get(ex);
        const tancat = guioDe(ex, new Set(), 30, maryam).passos;
        const oberts = new Set(tancat.filter(p => p.teDetall).map(p => p.id));
        let nf = 0;
        for (const p of guioDe(ex, oberts, 30, maryam).passos)
            p.files.forEach((f, i) => f && (nf = Math.max(nf, i + 1)));
        cache.set(ex, nf);
        return nf;
    }
    function passos(ex, { oberts = new Set(), maryam = false } = {}) {
        return guioDe(ex, oberts, files(ex, !!maryam), !!maryam).passos;
    }

    return Object.freeze({ NIVELLS, exercici, passos, files });
})();
