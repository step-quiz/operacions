/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/identitats-notables/resolucio.js
 * ROL: «Resolució pas a pas» d'«Identitats notables» (escenari B,
 *      resolucio.html?activitat=identitats-notables). Decisions del David (29/11/2026, revisió «Pissarra:
 *      identitats notables» i un diàleg; docs/pissarra/STATE.md decisió 32).
 * ARQUITECTURA:
 * - Mòdul PUR (sense DOM), exportat com a ResolucioIN. exercici(nivell, { lletres, fraccions }): els a i b
 *   dels generadors de l'activitat (math-engine.js termesIN, noIdentitatIN). Nivells 1–3, desenvolupar (els
 *   nivells de l'activitat); 4–6, factoritzar (també, 1 de cada 7, un polinomi que no és cap identitat).
 *   Lletra: amb lletres=2, x i y; si no, la meitat x i l'altra meitat k o m (com a expressions algebraiques).
 * - Desenvolupar (B3: «sempre les quatre fletxes»): el quadrat s'escriu com un producte, (2x − 5)(2x − 5);
 *   les quatre fletxes del producte de binomis, una per pas (les del primer terme per damunt, les del segon
 *   per sota), escriuen la línia terme a terme; s'agrupen els termes del mig. Després, la fórmula com a
 *   drecera (B1): la fila «(a − b)² = a² − 2ab + b²» amb a i b de colors i els seus valors, una línia que hi
 *   substitueix terme a terme (B2) i una que calcula: el mateix resultat. La suma per diferència, igual, amb
 *   «= (2x)² − 5²» en un pas (B4). L'ordre girat, (3 − 2x)²: a i b com estan escrits i un últim pas ordena (B5).
 * - Factoritzar (C1): una fila amb els dos quadrats (4x² = (2x)², 25 = 5²: a i b de colors), una amb el doble
 *   producte (2 · 2x · 5 = 20x) i el resultat (4x² − 20x + 25 = (2x − 5)²). Quan no és cap identitat (C2): fins
 *   on falla, i l'última fila ho diu. Cap «Vull més detall» (C3).
 * - files(ex): les files del guió.
 * DEPENDÈNCIES: pissarra/formules.js, algebra/polinomis.js, algebra/racionals.js, math-engine.js, utils.js.
 * ============================================================================
 */
import { clauMonomi, comparaMonomis, monomi, multiplicaMonomis, redueixPolinomi } from '../algebra/polinomis.js';
import { absCoef, comRacional, oposatCoef, producteCoef, signeCoef } from '../algebra/racionals.js';
import { grup, guio, historial, marca, P, pintaTex } from '../pissarra/formules.js';
import { pick, randInt } from '../utils.js';
import { noIdentitatIN, termesIN } from './math-engine.js';

export const ResolucioIN = (() => {
    const NIVELLS = Object.freeze([1, 2, 3, 4, 5, 6]);

    function exercici(nivell = 1, { lletres, fraccions } = {}) {
        const nv = Math.min(Math.max(Number(nivell) || 1, 1), 6);
        const tipus = nv <= 3 ? 'desenvolupar' : 'factoritzar';
        const n = nv <= 3 ? nv : nv - 3;
        const dues = String(lletres) === '2';
        const fr = String(fraccions) === '1';
        const { a, b } = termesIN(n, dues, fr);
        let identitat,
            gira = false,
            fals = null;
        if (tipus === 'desenvolupar') {
            gira = n === 3 && randInt(0, 1) === 1;
            identitat = pick(['suma', 'diferencia', 'sxd']);
        } else {
            identitat = pick(['suma', 'suma', 'diferencia', 'diferencia', 'sxd', 'sxd', 'cap']);
            if (identitat === 'cap') fals = noIdentitatIN(a, b);
        }
        const r = randInt(1, 4);
        const lletra = dues || r <= 2 ? 'x' : r === 3 ? 'k' : 'm';
        return { nivell: nv, tipus, identitat, a, b, gira, fals, dues, fraccions: fr, lletra };
    }

    /** El nivell de la pissarra d'una pregunta de l'activitat (l'enllaç «Mira com es resol»). */
    const nivellDe = (tipus, nivell) =>
        Math.min(3, Math.max(1, Number(nivell) || 1)) + (tipus === 'factoritzar' ? 3 : 0);

    // ---- MONOMIS EN TEX ----

    const oposat = m => monomi(oposatCoef(m.c), m.e);
    const teLletres = m => Object.values(m.e).some(v => v > 0);
    const literal = (e, L) =>
        ['x', 'y']
            .filter(l => e[l] > 0)
            .map(l => {
                const nom = l === 'x' ? L : 'y';
                return e[l] === 1 ? nom : `${nom}^{${e[l]}}`;
            })
            .join('');
    const texCoef = c => {
        const [n, d] = comRacional(c);
        return d === 1 ? String(n) : `\\frac{${n}}{${d}}`;
    };
    /** Un monomi sense el signe: 3x^{2}, \frac{1}{2}x, x, 7. */
    const cos = (m, L) => {
        const lit = literal(m.e, L);
        const a = absCoef(m.c);
        const u = comRacional(a);
        if (!lit) return texCoef(a);
        return (u[0] === 1 && u[1] === 1 ? '' : texCoef(a)) + lit;
    };
    const ambSigne = (m, L) => (signeCoef(m.c) < 0 ? '-' : '') + cos(m, L);
    const par = (m, L) => (signeCoef(m.c) < 0 ? `(${ambSigne(m, L)})` : ambSigne(m, L));
    /** Si el quadrat d'un monomi s'escriu amb parèntesi: (2x)², (½)², però x², 5². */
    const ambParentesi = m => {
        const [n, d] = comRacional(absCoef(m.c));
        return teLletres(m) ? !(n === 1 && d === 1) : d !== 1;
    };
    const texQuadrat = (m, L) => (ambParentesi(m) ? `(${cos(m, L)})^{2}` : `${cos(m, L)}^{2}`);
    const neteja = m => monomi(m.c, Object.fromEntries(Object.entries(m.e).filter(([, v]) => v > 0)));

    // ---- PECES ----
    // A més de les de formules.js (P, grup), { pot: [peces], exp }: la base entre claus, elevada.

    function pinta(peces, clauDe) {
        const tros = ps => ps.map(peca).join('');
        const peca = p => (p.pot ? `{${tros(p.pot)}}^{${p.exp}}` : pintaTex([p], clauDe));
        return tros(peces);
    }
    const pot = (peces, exp = 2) => ({ pot: peces, exp });
    function idsDe(peces) {
        const out = new Set();
        const rec = ps =>
            ps.forEach(p => {
                if (p.pot) rec(p.pot);
                else if (p.grup) rec(p.grup);
                else out.add(p.id);
            });
        rec(peces);
        return out;
    }
    /** Els termes d'un binomi o polinomi: el signe s<pre><k> (no al primer, si és positiu) i el cos t<pre><k>. */
    function pecesTermes(ms, pre, L, { primerDeTot = true, marques = [] } = {}) {
        const out = [];
        ms.forEach((m, k) => {
            const neg = signeCoef(m.c) < 0;
            const marcaT = marques[k] || '';
            if (k > 0 || !primerDeTot || neg) out.push(P(`s${pre}${k}`, neg ? '-' : '+', marcaT));
            out.push(P(`t${pre}${k}`, cos(m, L), marcaT));
        });
        return out;
    }
    /** Els moviments d'un pas, només amb les peces que hi ha (dalt: la línia d'on surten; baix: la nova). */
    function filtra(op, dalt, baix) {
        const out = {};
        const mou = Object.entries(op.mou || {}).filter(([nou, vell]) => baix.has(nou) && dalt.has(vell));
        if (mou.length) out.mou = Object.fromEntries(mou);
        const fus = {};
        for (const [nou, velles] of Object.entries(op.fusiona || {})) {
            const vs = velles.filter(v => dalt.has(v));
            const alt = nou.replace(/^r(\d+)s$/, 'r$1n');
            const desti = baix.has(nou) ? nou : baix.has(alt) ? alt : null;
            if (!desti || !vs.length) continue;
            fus[desti] = [...(fus[desti] || []), ...vs];
        }
        for (const [nou] of mou) delete fus[nou];
        if (Object.keys(fus).length) out.fusiona = fus;
        const rep = Object.entries(op.reparteix || {})
            .map(([v, ns]) => [v, ns.filter(n => baix.has(n))])
            .filter(([v, ns]) => dalt.has(v) && ns.length);
        if (rep.length) out.reparteix = Object.fromEntries(rep);
        const fl = (op.fletxes || []).filter(f => dalt.has(f.de) && dalt.has(f.a));
        if (fl.length) out.fletxes = fl;
        return out;
    }

    // ---- EL GUIÓ ----

    function guioDe(ex, nFiles) {
        const g = guio(nFiles);
        const H = historial(g, { prefix: 'I', pinta, oberts: new Set(), objectiu: true });
        const L = ex.lletra;
        if (ex.tipus === 'desenvolupar') desenvolupar(H, ex, L);
        else factoritzar(H, ex, L);
        return g;
    }

    /** Els noms de les identitats i la seva fórmula, amb a i b de colors. */
    const A = marca('a', 'cami0'),
        B = marca('b', 'cami1');
    const FORMULA = {
        suma: ["el quadrat d'una suma", `(${A} + ${B})^{2} = ${A}^{2} + 2${A}${B} + ${B}^{2}`],
        diferencia: ["el quadrat d'una diferència", `(${A} - ${B})^{2} = ${A}^{2} - 2${A}${B} + ${B}^{2}`],
        sxd: ['una suma per diferència', `(${A} + ${B})(${A} - ${B}) = ${A}^{2} - ${B}^{2}`],
    };

    function desenvolupar(H, ex, L) {
        const { identitat, a, b, gira } = ex;
        // Els dos factors, tal com s'escriuen, i a i b de la fórmula (B5: tal com estan escrits)
        let F0, F1, fa, fb;
        if (identitat === 'sxd') {
            [F0, F1] = gira
                ? [
                      [a, oposat(b)],
                      [a, b],
                  ]
                : [
                      [a, b],
                      [a, oposat(b)],
                  ];
            [fa, fb] = [a, b];
        } else {
            F0 = identitat === 'suma' ? [a, b] : gira ? [b, oposat(a)] : [a, oposat(b)];
            F1 = F0;
            // (a − b)²: a i b són el primer terme i el segon sense el signe, tal com estan escrits (B5)
            [fa, fb] = [F0[0], identitat === 'suma' ? F0[1] : oposat(F0[1])];
        }
        const quadrat = identitat !== 'sxd';
        const titol = `Desenvolupa $${texEnunciat()}$.`;
        function texEnunciat() {
            const bin = F => `${ambSigne(F[0], L)} ${signeCoef(F[1].c) < 0 ? '-' : '+'} ${cos(F[1], L)}`;
            return quadrat ? `(${bin(F0)})^{2}` : `(${bin(F0)})(${bin(F1)})`;
        }
        const factor = (F, j) => [P(`a${j}`, '('), ...pecesTermes(F, `f${j}`, L), P(`b${j}`, ')')];
        let linies = 0; // les línies escrites (per a les referències id@k a l'enunciat)
        // 1. L'enunciat
        if (quadrat) H.escriu([pot(factor(F0, 0))], titol);
        else H.escriu([...factor(F0, 0), ...factor(F1, 1)], titol, { classe: 'fletxes-dalt fletxes-baix' });
        linies++;
        let dalt = idsDe(quadrat ? [pot(factor(F0, 0))] : [...factor(F0, 0), ...factor(F1, 1)]);
        // 2. Un quadrat és un producte: (2x − 5)(2x − 5)
        if (quadrat) {
            const peces = [P('q', '='), ...factor(F0, 0), ...factor(F1, 1)];
            const reparteix = {};
            for (const id of idsDe(factor(F0, 0)))
                reparteix[id] = [id, id.replace(/^([ab])0$/, '$11').replace(/f0/, 'f1')];
            H.escriu(
                peces,
                `Elevar al quadrat és multiplicar per si mateix: $${texEnunciat()} = (${bin(F0)})(${bin(F1)})$.`,
                {
                    reparteix,
                    classe: 'fletxes-dalt fletxes-baix',
                }
            );
            dalt = idsDe(peces);
            linies++;
        }
        function bin(F) {
            return `${ambSigne(F[0], L)} ${signeCoef(F[1].c) < 0 ? '-' : '+'} ${cos(F[1], L)}`;
        }
        // 3. Les quatre fletxes: un producte per pas
        let n = 0;
        const nou = m => ({ m: neteja(m), s: `r${n}s`, n: `r${n++}n` });
        const productes = [];
        const fletxes = [];
        const passos = [];
        F0.forEach((t0, k1) =>
            F1.forEach((t1, k2) => {
                const prod = multiplicaMonomis(t0, t1);
                const el = nou(prod);
                productes.push(el);
                fletxes.push(Object.assign({ de: `tf0${k1}`, a: `tf1${k2}` }, k1 > 0 ? { sota: true } : {}));
                let text = `$${par(t0, L)} \\cdot ${par(t1, L)} = ${ambSigne(prod, L)}$.`;
                if (k2 === 0)
                    text =
                        (k1 === 0
                            ? 'Multiplica cada terme del primer parèntesi per cada terme del segon. Comença per '
                            : 'Ara, ') + `$${ambSigne(t0, L)}$: ${text}`;
                passos.push({
                    op: {
                        fusiona: { [el.n]: [`tf0${k1}`, `tf1${k2}`], [el.s]: [`sf0${k1}`, `sf1${k2}`] },
                        fletxes: fletxes.slice(),
                    },
                    text,
                    termes: productes.slice(),
                });
            })
        );
        escriuTerme(passos, dalt);
        linies++;
        dalt = idsDe(liniaTermes(productes));
        // 4. Agrupa els termes del mig (a la suma per diferència, s'anul·len)
        const perMena = new Map();
        for (const t of productes) {
            const k = clauMonomi(t.m.e);
            if (!perMena.has(k)) perMena.set(k, []);
            perMena.get(k).push(t);
        }
        n = 0;
        const agrupats = [];
        const op = { mou: {}, fusiona: {} };
        let textAgrupa = '';
        for (const ts of perMena.values()) {
            if (ts.length === 1) {
                const el = nou(ts[0].m);
                agrupats.push(el);
                Object.assign(op.mou, { [el.n]: ts[0].n, [el.s]: ts[0].s });
                continue;
            }
            const total = redueixPolinomi(ts.map(t => t.m));
            const suma = ts
                .map((t, i) => (i === 0 ? ambSigne(t.m, L) : `${signeCoef(t.m.c) < 0 ? '-' : '+'} ${cos(t.m, L)}`))
                .join(' ');
            if (!total.length) {
                textAgrupa = `Agrupa els termes semblants: $${suma} = 0$, s’anul·len.`;
                continue;
            }
            const el = nou(total[0]);
            agrupats.push(el);
            Object.assign(op.fusiona, { [el.n]: ts.map(t => t.n), [el.s]: ts.map(t => t.s) });
            textAgrupa = `Agrupa els termes semblants: $${suma} = ${ambSigne(total[0], L)}$.`;
        }
        const pecesAgrupa = liniaTermes(agrupats);
        H.escriu(pecesAgrupa, textAgrupa, filtra(op, dalt, idsDe(pecesAgrupa)));
        linies++;
        // 5. La drecera: la fórmula, amb a i b
        const [nom, formula] = FORMULA[identitat];
        const fila = [
            P('fm', formula),
            P('fc', ',\\quad a ='),
            P('va', cos(fa, L), 'cami0'),
            P('fd', ',\\ b ='),
            P('vb', cos(fb, L), 'cami1'),
        ];
        // a i b surten de l'enunciat (B5: com estan escrits): el cos del primer terme i el del segon
        const k = linies;
        H.escriu(
            fila,
            `Drecera: és ${nom}, i amb la fórmula no cal fer les quatre multiplicacions. Aquí $a = ${cos(fa, L)}$ i $b = ${cos(fb, L)}$.`,
            { mou: { va: `tf00@${k}`, vb: `tf01@${k}` } }
        );
        // 6. Substitueix a la fórmula, terme a terme (la suma per diferència, en un pas)
        const qa = id =>
            ambParentesi(fa)
                ? pot([P(`${id}p`, '('), P(id, cos(fa, L), 'cami0'), P(`${id}q`, ')')])
                : pot([P(id, cos(fa, L), 'cami0')]);
        const qb = id =>
            ambParentesi(fb)
                ? pot([P(`${id}p`, '('), P(id, cos(fb, L), 'cami1'), P(`${id}q`, ')')])
                : pot([P(id, cos(fb, L), 'cami1')]);
        const signeMig = identitat === 'suma' ? '+' : '-';
        const t1 = [qa('ua')];
        const t2 = [
            P('us', signeMig),
            P('ud', '2'),
            P('ue', '\\cdot'),
            P('va2', cos(fa, L), 'cami0'),
            P('uf', '\\cdot'),
            P('vb2', cos(fb, L), 'cami1'),
        ];
        const t3 = [P('ut', quadrat ? '+' : '-'), qb('ub')];
        const subst = [];
        const ab = multiplicaMonomis(fa, fb);
        const doble = monomi(producteCoef(2, ab.c), ab.e);
        const resultat = quadrat
            ? [multiplicaMonomis(fa, fa), identitat === 'suma' ? doble : oposat(doble), multiplicaMonomis(fb, fb)]
            : [multiplicaMonomis(fa, fa), oposat(multiplicaMonomis(fb, fb))];
        const texSubst = quadrat
            ? `${texQuadrat(fa, L)} ${signeMig} 2 \\cdot ${cos(fa, L)} \\cdot ${cos(fb, L)} + ${texQuadrat(fb, L)}`
            : `${texQuadrat(fa, L)} - ${texQuadrat(fb, L)}`;
        if (quadrat) {
            const passosS = [
                {
                    peces: t1,
                    mou: { ua: 'va' },
                    text: `Substitueix a la fórmula, terme a terme: $a^2 = ${texQuadrat(fa, L)}$.`,
                },
                {
                    peces: t2,
                    mou: { va2: 'va', vb2: 'vb' },
                    text: `El doble producte: $${signeMig === '+' ? '' : '-'}2ab = ${signeMig === '+' ? '' : '-'}2 \\cdot ${cos(fa, L)} \\cdot ${cos(fb, L)}$.`,
                },
                { peces: t3, mou: { ub: 'vb' }, text: `I $b^2 = ${texQuadrat(fb, L)}$.` },
            ];
            passosS.forEach((p, i) => {
                subst.push(...p.peces);
                const peces = [P('q', '='), ...subst];
                const opS = { mou: p.mou, classe: i < 2 ? 'parcial' : '' };
                if (i === 0) H.escriu(peces, p.text, opS);
                else H.canvia(peces, p.text, opS);
            });
        } else {
            subst.push(...t1, ...t3);
            H.escriu([P('q', '='), ...subst], `Substitueix a la fórmula: $a^2 - b^2 = ${texSubst}$.`, {
                mou: { ua: 'va', ub: 'vb' },
            });
        }
        // 7. Calcula cada terme: el mateix resultat
        n = 0;
        const calc = resultat.map(m => nou(m));
        const ids = ps => [...idsDe(ps)];
        const opC = { fusiona: {} };
        const fonts = quadrat ? [ids(t1), ids(t2), ids(t3)] : [ids(t1), ids(t3)];
        calc.forEach((el, i) => {
            const f = fonts[i];
            const signes = f.filter(id => id === 'us' || id === 'ut');
            opC.fusiona[el.n] = f.filter(id => !signes.includes(id));
            if (signes.length) opC.fusiona[el.s] = signes;
        });
        const pecesC = liniaTermes(calc);
        const ordenat = calc.every((t, i) => i === 0 || comparaMonomis(calc[i - 1].m, t.m) < 0);
        const textC = quadrat
            ? `Calcula cada terme: $${texQuadrat(fa, L)} = ${cos(resultat[0], L)}$, $2 \\cdot ${cos(fa, L)} \\cdot ${cos(fb, L)} = ${cos(doble, L)}$ i $${texQuadrat(fb, L)} = ${cos(resultat[2], L)}$. El mateix resultat que multiplicant.`
            : `Calcula cada terme: $${texQuadrat(fa, L)} = ${cos(resultat[0], L)}$ i $${texQuadrat(fb, L)} = ${cos(multiplicaMonomis(fb, fb), L)}$. El mateix resultat que multiplicant.`;
        H.escriu(
            pecesC,
            textC,
            Object.assign(filtra(opC, idsDe([P('q', '='), ...subst]), idsDe(pecesC)), ordenat ? { final: true } : {})
        );
        // 8. L'ordre girat: ordena els termes com la resposta de l'activitat (B5)
        if (!ordenat) {
            const dalt8 = idsDe(pecesC);
            n = 0;
            const ord = calc
                .slice()
                .sort((x, y) => comparaMonomis(x.m, y.m))
                .map(t => ({ font: t, el: nou(t.m) }));
            const opO = { mou: {} };
            for (const { font, el } of ord) Object.assign(opO.mou, { [el.n]: font.n, [el.s]: font.s });
            const pecesO = liniaTermes(ord.map(o => o.el));
            H.escriu(
                pecesO,
                'Ordena els termes: primer els de grau més alt.',
                Object.assign(filtra(opO, dalt8, idsDe(pecesO)), { final: true })
            );
        }

        /** Una línia «= …» amb aquests termes. */
        function liniaTermes(termes) {
            const out = [P('q', '=')];
            termes.forEach((t, i) => {
                const neg = signeCoef(t.m.c) < 0;
                if (i > 0 || neg) out.push(P(t.s, neg ? '-' : '+'));
                out.push(P(t.n, cos(t.m, L)));
            });
            return out;
        }
        /** Escriu una línia terme a terme: el primer pas l'escriu; els següents la canvien. */
        function escriuTerme(passosL, daltL) {
            passosL.forEach((p, i) => {
                const peces = liniaTermes(p.termes);
                const ultim = i === passosL.length - 1;
                const opL = Object.assign(filtra(p.op, daltL, idsDe(peces)), { classe: ultim ? '' : 'parcial' });
                if (i === 0) H.escriu(peces, p.text, opL);
                else H.canvia(peces, p.text, opL);
            });
        }
    }

    function factoritzar(H, ex, L) {
        const { identitat, a, b, fals } = ex;
        const polinomi = (() => {
            if (identitat === 'cap') return redueixPolinomi(fals.polinomi);
            const a2 = multiplicaMonomis(a, a),
                b2 = multiplicaMonomis(b, b);
            const ab = multiplicaMonomis(a, b);
            const doble = monomi(producteCoef(2, ab.c), ab.e);
            if (identitat === 'sxd') return redueixPolinomi([a2, oposat(b2)]);
            return redueixPolinomi([a2, identitat === 'suma' ? doble : oposat(doble), b2]);
        })();
        const enunciat = pecesTermes(polinomi, 'e', L);
        const texPol = polinomi
            .map((m, i) => (i === 0 ? ambSigne(m, L) : `${signeCoef(m.c) < 0 ? '-' : '+'} ${cos(m, L)}`))
            .join(' ');
        H.escriu(
            enunciat,
            `És el desenvolupament d’una identitat notable? Si ho és, escriu-lo com a identitat: $${texPol}$.`
        );
        const tres = polinomi.length === 3;
        const ultim = polinomi.length - 1;
        const ultimNegatiu = signeCoef(polinomi[ultim].c) < 0;
        const motiu = identitat === 'cap' ? fals.motiu : null;
        // 1. Els dos quadrats: el primer i l'últim terme
        const fila1 = [
            P('qa', cos(polinomi[0], L), 'cami0'),
            P('qe', '='),
            ambParentesi(a)
                ? pot([P('ra0', '('), P('ra', cos(a, L), 'cami0'), P('ra1', ')')])
                : pot([P('ra', cos(a, L), 'cami0')]),
            P('qc', ',\\quad'),
        ];
        let text1;
        const tA = `$${cos(polinomi[0], L)} = ${texQuadrat(a, L)}$`;
        if (motiu === 'signe' || (ultimNegatiu && tres)) {
            fila1.push(grup([P('qs', '-'), P('qb', cos(polinomi[ultim], L))], 'menys'));
            text1 = `Busca els dos quadrats: ${tA}, però l’últim terme, $${ambSigne(polinomi[ultim], L)}$, és negatiu: en el quadrat d’una suma o d’una diferència, els dos quadrats són positius.`;
        } else {
            fila1.push(
                P('qb', cos(polinomi[ultim], L), 'cami1'),
                P('qf', '='),
                ambParentesi(b)
                    ? pot([P('rb0', '('), P('rb', cos(b, L), 'cami1'), P('rb1', ')')])
                    : pot([P('rb', cos(b, L), 'cami1')])
            );
            const tB = `$${cos(polinomi[ultim], L)} = ${texQuadrat(b, L)}$`;
            text1 = `Busca els dos quadrats: ${tA} i ${tB}. Així, $a = ${cos(a, L)}$ i $b = ${cos(b, L)}$`;
            if (!tres && !ultimNegatiu)
                text1 +=
                    ', però se sumen: una suma de quadrats no és cap identitat notable (la suma per diferència dona una resta, $a^2 - b^2$).';
            else if (!tres) text1 += ', i es resten: és una suma per diferència, $a^2 - b^2 = (a + b)(a - b)$.';
            else text1 += '.';
        }
        const mou1 = { qa: 'te0', qb: `te${ultim}` };
        if (fila1.some(p => p.id === 'qs')) mou1.qs = `se${ultim}`;
        H.escriu(fila1, text1, { mou: mou1 });
        let linies = 2;
        const noEs = motiu === 'signe' || (!tres && !ultimNegatiu);
        // 2. El doble producte
        let noEsMig = false;
        if (tres && !noEs) {
            const ab = multiplicaMonomis(a, b);
            const doble = monomi(producteCoef(2, ab.c), ab.e);
            const mig = polinomi[1];
            const migAbs = monomi(absCoef(mig.c), mig.e);
            noEsMig = !(
                clauMonomi(migAbs.e) === clauMonomi(doble.e) &&
                comRacional(migAbs.c)[0] * comRacional(doble.c)[1] ===
                    comRacional(doble.c)[0] * comRacional(migAbs.c)[1]
            );
            const fila2 = [
                P('d2', '2'),
                P('dp', '\\cdot'),
                P('da', cos(a, L), 'cami0'),
                P('dq', '\\cdot'),
                P('db', cos(b, L), 'cami1'),
                P('de', '='),
                P('dr', cos(doble, L)),
            ];
            const texD = `2 \\cdot ${cos(a, L)} \\cdot ${cos(b, L)} = ${cos(doble, L)}`;
            let text2;
            const mou2 = { da: 'ra', db: 'rb' };
            if (noEsMig) {
                fila2.push(P('dn', '\\ne'), P('dm', cos(migAbs, L), 'menys'));
                mou2.dm = 'te1@2';
                text2 = `Comprova el terme del mig: $${texD}$, però el terme del mig és $${ambSigne(mig, L)}$: no és el doble producte.`;
            } else
                text2 = `Comprova el terme del mig: $${texD}$, i el terme del mig és $${ambSigne(mig, L)}$: és el doble producte, amb $${signeCoef(mig.c) < 0 ? '-' : '+'}$. És ${identitat === 'suma' ? "el quadrat d'una suma" : "el quadrat d'una diferència"}.`;
            H.escriu(fila2, text2, { mou: mou2 });
            linies += 1;
        }
        // 3. El resultat: l'enunciat = la identitat, o que no ho és
        const k = linies; // l'enunciat és k línies amunt
        const k1 = linies - 1; // la fila dels quadrats
        const copia = Object.fromEntries([...idsDe(enunciat)].map(id => [id, `${id}@${k}`]));
        if (identitat === 'cap' || noEs || noEsMig) {
            H.escriu([...enunciat, P('zn', '\\text{: no és cap identitat notable}')], `No és cap identitat notable.`, {
                mou: copia,
                final: true,
            });
            return;
        }
        const ra = id => P(id, cos(a, L));
        const rb = id => P(id, cos(b, L));
        let resultat, texR;
        if (identitat === 'sxd') {
            resultat = [
                P('za', '('),
                ra('xa'),
                P('zs', '+'),
                rb('xb'),
                P('zb', ')'),
                P('zc', '('),
                ra('ya'),
                P('zt', '-'),
                rb('yb'),
                P('zd', ')'),
            ];
            texR = `(${cos(a, L)} + ${cos(b, L)})(${cos(a, L)} - ${cos(b, L)})`;
        } else {
            const s = identitat === 'suma' ? '+' : '-';
            resultat = [pot([P('za', '('), ra('xa'), P('zs', s), rb('xb'), P('zb', ')')])];
            texR = `(${cos(a, L)} ${s} ${cos(b, L)})^{2}`;
        }
        const reparteix = identitat === 'sxd' ? { [`ra@${k1}`]: ['xa', 'ya'], [`rb@${k1}`]: ['xb', 'yb'] } : {};
        const mouR = identitat === 'sxd' ? {} : { xa: `ra@${k1}`, xb: `rb@${k1}` };
        H.escriu(
            [...enunciat, P('zq', '='), ...resultat],
            `Escriu-lo com a identitat notable: $${texPol} = ${texR}$.`,
            {
                mou: Object.assign({}, copia, mouR),
                reparteix,
                final: true,
            }
        );
    }

    /** Les files del guió. */
    const filesCache = new WeakMap();
    function files(ex) {
        if (filesCache.has(ex)) return filesCache.get(ex);
        const ps = guioDe(ex, 30).passos;
        let nf = 0;
        for (const p of ps) p.files.forEach((f, i) => f && (nf = Math.max(nf, i + 1)));
        filesCache.set(ex, nf);
        return nf;
    }

    function passos(ex) {
        return guioDe(ex, files(ex)).passos;
    }

    return Object.freeze({ NIVELLS, exercici, passos, files, nivellDe });
})();
