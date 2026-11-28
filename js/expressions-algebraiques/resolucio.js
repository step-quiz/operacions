/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/expressions-algebraiques/resolucio.js
 * ROL: «Resolució pas a pas» d'«Expressions algebraiques» (escenari B,
 *      resolucio.html?activitat=expressions-algebraiques). Decisions del David (28/11/2026, revisió
 *      «Pissarra: expressions algebraiques» i un diàleg; docs/pissarra/STATE.md decisió 31).
 * ARQUITECTURA:
 * - Mòdul PUR (sense DOM), exportat com a ResolucioEA. exercici(nivell, { lletres }): les expressions
 *   dels generadors de l'activitat (math-engine.js generaPreguntaEA). Nivells: 1 reduir, 2 producte de
 *   monomis, 3 un nombre davant del parèntesi, 4 un menys o un monomi davant, 5 parèntesis i més termes
 *   (distributiva 1–3), 6 producte de binomis (binomis 1–2), 7 binomis amb més termes (binomis 3).
 *   La lletra: amb lletres=2, x i y; si no, la meitat dels exercicis x i l'altra meitat k o m (com el
 *   paràmetre de les PAU; el David, A2).
 * - Una línia de TeX per fila (historial sense envolta). Cada línia nova comença amb «=» i s'escriu
 *   terme a terme, d'esquerra a dreta, com a la pissarra: el primer pas de la línia l'escriu (escriu) i
 *   els següents la van allargant (canvia); mentre no és acabada porta la classe «parcial».
 * - Treure parèntesis (B1, B2, D2): una fletxa i un producte per pas. La fletxa (pas.fletxes, el motor)
 *   va del factor de fora (o del «−» de davant) al terme de dins; el producte vola a la línia de sota.
 *   Les fletxes d'un parèntesi es queden fins que s'acaba. Producte de binomis: les fletxes del primer
 *   terme, per damunt; les del segon, per sota. Un menys davant d'un producte de binomis (D3): primer el
 *   producte entre parèntesis, després reduir-ne l'interior i, al final, treure el parèntesi amb el
 *   menys. «Vull més detall» només en dos llocs: el 1 que no s'escriu, −(x − 3) = −1 · (x − 3) (B4, al
 *   primer pas d'una línia), i el producte de monomis (D1: el resultat directament; el detall ordena,
 *   multiplica els nombres i suma els exponents). Cap detall als productes (B3) ni a reduir (C3).
 * - Reduir (C1, C2): un pas marca els termes semblants, cada mena del seu color (cami0, cami1, cami2);
 *   després, un pas per mena: els termes d'aquell color volen a la línia de sota i s'hi fonen. La línia
 *   nova s'escriu en l'ordre de la resposta de l'activitat (x², xy, y², x, y, 1); una mena que hi és
 *   una sola vegada baixa amb el pas de la mena següent; una que s'anul·la ho diu.
 * - files(ex): les files del guió amb tot el detall obert.
 * DEPENDÈNCIES: pissarra/formules.js, algebra/polinomis.js, expressions-algebraiques/math-engine.js, utils.js.
 * ============================================================================
 */
import { clauMonomi, comparaMonomis, multiplicaMonomis, redueixPolinomi } from '../algebra/polinomis.js';
import { grup, guio, historial, P, pintaTex } from '../pissarra/formules.js';
import { randInt } from '../utils.js';
import { generaPreguntaEA, nivellResolucioEA } from './math-engine.js';

export const ResolucioEA = (() => {
    const NIVELLS = Object.freeze([1, 2, 3, 4, 5, 6, 7]);
    const COLORS = ['cami0', 'cami1', 'cami2'];

    /** El tipus i el nivell de l'activitat de cada nivell de la pissarra. */
    function preguntaDe(nv) {
        if (nv === 1) return ['reduir', randInt(1, 3)];
        if (nv === 2) return ['monomis', randInt(1, 3)];
        if (nv <= 5) return ['distributiva', nv - 2];
        if (nv === 6) return ['binomis', randInt(1, 2)];
        return ['binomis', 3];
    }

    function exercici(nivell = 1, { lletres } = {}) {
        const nv = Math.min(Math.max(Number(nivell) || 1, 1), 7);
        const dues = String(lletres) === '2';
        const [tipus, n] = preguntaDe(nv);
        const { expr } = generaPreguntaEA(tipus, n, dues);
        const r = randInt(1, 4);
        const lletra = dues || r <= 2 ? 'x' : r === 3 ? 'k' : 'm';
        return { nivell: nv, tipus, expr, dues, lletra };
    }

    /** El nivell de la pissarra d'una pregunta de l'activitat (l'enllaç «Mira com es resol»). */
    const nivellDe = nivellResolucioEA;

    // ---- ESCRIURE MONOMIS ----

    /** La part literal en TeX, amb la lletra de l'exercici al lloc de la x. */
    const literal = (e, L) =>
        ['x', 'y']
            .filter(l => e[l] > 0)
            .map(l => {
                const nom = l === 'x' ? L : 'y';
                return e[l] === 1 ? nom : `${nom}^{${e[l]}}`;
            })
            .join('');
    /** Un monomi sense el signe: 3x^{2}, x, 7. */
    const cos = (m, L) => {
        const lit = literal(m.e, L);
        const a = Math.abs(m.c);
        return lit ? (a === 1 ? '' : String(a)) + lit : String(a);
    };
    /** Un monomi amb el seu signe (−2x, 3), i entre parèntesis si és negatiu (per a un producte). */
    const ambSigne = (m, L) => (m.c < 0 ? '-' : '') + cos(m, L);
    const par = (m, L) => (m.c < 0 ? `(${ambSigne(m, L)})` : ambSigne(m, L));
    /** Una suma de termes en TeX: -5x + 3x + x. */
    const suma = (ms, L) =>
        ms.map((m, i) => (i === 0 ? ambSigne(m, L) : `${m.c < 0 ? '-' : '+'} ${cos(m, L)}`)).join(' ');
    const teLletres = m => Object.values(m.e).some(v => v > 0);
    const neteja = m => ({ c: m.c, e: Object.fromEntries(Object.entries(m.e).filter(([, v]) => v > 0)) });

    // ---- LES LÍNIES: TERMES I PARÈNTESIS ----
    //
    // Una línia és una llista d'elements: { t: 'terme', m, s, n } (un terme amb signe; s, n: les peces del signe i
    // del cos) o { t: 'grup', m: 'pm', a: 'pa', b: 'pb', termes: [terme…], tancat } (un menys davant d'un parèntesi).

    /** Les peces d'una llista de termes (el primer sense «+»); marques: id del terme → marca. */
    function pecesTermes(termes, primerDeTot, marques, L) {
        const out = [];
        termes.forEach((t, i) => {
            const marca = marques.get(t.n) || '';
            const primer = primerDeTot && i === 0;
            const ps = [];
            if (!primer || t.m.c < 0) ps.push(P(t.s, primer ? '-' : t.m.c < 0 ? '-' : '+'));
            ps.push(P(t.n, cos(t.m, L)));
            // Un terme marcat (els termes semblants, C1): el signe i el cos, d'un sol color
            if (marca) out.push(grup(ps, marca));
            else out.push(...ps);
        });
        return out;
    }
    /** Les peces d'una línia; igual: comença amb «=»; marques: les dels termes semblants. */
    function pecesLinia(elements, L, { igual = true, marques = new Map() } = {}) {
        const out = igual ? [P('q', '=')] : [];
        elements.forEach((el, i) => {
            if (el.t === 'terme') out.push(...pecesTermes([el], i === 0, marques, L));
            else {
                out.push(P(el.m, '-'), P(el.a, '('));
                out.push(...pecesTermes(el.termes, true, marques, L));
                if (el.tancat) out.push(P(el.b, ')'));
            }
        });
        return out;
    }

    // ---- L'ENUNCIAT ----

    /**
     * L'expressió de l'enunciat, amb les peces de cada producte i: s<i> el signe; m<i><j> un monomi (sencer o,
     * amb parteix, coeficient c<i><j>, lletres x<i><j>, y<i><j>, i el signe n<i><j> d'un negatiu entre
     * parèntesis a<i><j>, b<i><j>); d<i><j> el punt; un parèntesi a<i><j> … b<i><j> amb els termes
     * o<i><j><k> (signe) i t<i><j><k> (cos). unU: el producte el «−» del qual porta el 1 que no s'escriu.
     */
    function enunciat(ex, { parteix = false, unU = -1 } = {}) {
        const L = ex.lletra;
        const peces = [];
        ex.expr.forEach((factors, i) => {
            const primer = factors[0];
            const negatiu = primer.length === 1 && primer[0].c < 0;
            if (i > 0) peces.push(P(`s${i}`, negatiu ? '-' : '+'));
            else if (negatiu) peces.push(P(`s${i}`, '-'));
            factors.forEach((f, j) => {
                if (f.length > 1) {
                    peces.push(P(`a${i}${j}`, '('));
                    f.forEach((m, k) => {
                        if (k > 0 || m.c < 0) peces.push(P(`o${i}${j}${k}`, m.c < 0 ? '-' : '+'));
                        peces.push(P(`t${i}${j}${k}`, cos(m, L)));
                    });
                    peces.push(P(`b${i}${j}`, ')'));
                    return;
                }
                const [m] = f;
                if (j === 0) {
                    const unSol = Math.abs(m.c) === 1 && !teLletres(m) && factors.length > 1;
                    if (unSol) {
                        if (i === unU) peces.push(P('u1', '1'), P('ud', '\\cdot'));
                        return;
                    }
                    if (!parteix) peces.push(P(`m${i}${j}`, cos(m, L)));
                    else peces.push(...pecesMonomi(m, i, j, L));
                    return;
                }
                if (factors[j - 1].length === 1) peces.push(P(`d${i}${j}`, '\\cdot'));
                if (!parteix) peces.push(P(`m${i}${j}`, par(m, L)));
                else if (m.c < 0)
                    peces.push(
                        P(`a${i}${j}`, '('),
                        P(`n${i}${j}`, '-'),
                        ...pecesMonomi(m, i, j, L),
                        P(`b${i}${j}`, ')')
                    );
                else peces.push(...pecesMonomi(m, i, j, L));
            });
        });
        return peces;
    }
    /** Un monomi partit: el coeficient (si no és 1) i cada lletra amb el seu exponent. */
    function pecesMonomi(m, i, j, L) {
        const out = [];
        if (Math.abs(m.c) !== 1 || !teLletres(m)) out.push(P(`c${i}${j}`, String(Math.abs(m.c))));
        for (const l of ['x', 'y']) if (m.e[l] > 0) out.push(P(`${l}${i}${j}`, literal({ [l]: m.e[l] }, L)));
        return out;
    }

    // ---- EL GUIÓ ----

    /** Els ids de les peces d'una línia. */
    function idsDe(peces) {
        const out = new Set();
        const rec = ps =>
            ps.forEach(p => {
                if (p.grup) rec(p.grup);
                else if (p.fraccio) p.fraccio.forEach(rec);
                else out.add(p.id);
            });
        rec(peces);
        return out;
    }
    /**
     * Els moviments d'un pas, només amb les peces que hi ha: les velles, a la línia de dalt (dalt); les noves, a
     * la línia que s'escriu (baix). Un signe nou que no s'escriu (el primer terme, positiu) deixa les seves
     * fonts al cos del terme.
     */
    function filtra(op, dalt, baix) {
        const out = {};
        const mou = Object.entries(op.mou || {}).filter(([nou, vell]) => baix.has(nou) && dalt.has(vell));
        if (mou.length) out.mou = Object.fromEntries(mou);
        const fus = {};
        for (const [nou, velles] of Object.entries(op.fusiona || {})) {
            const vs = velles.filter(v => dalt.has(v));
            const desti = baix.has(nou)
                ? nou
                : /s$/.test(nou) && baix.has(nou.replace(/s$/, 'n'))
                  ? nou.replace(/s$/, 'n')
                  : null;
            if (!desti || !vs.length) continue;
            fus[desti] = [...(fus[desti] || []), ...vs];
        }
        // una peça que es mou no es fusiona alhora (i al revés)
        for (const [nou] of mou) delete fus[nou];
        if (Object.keys(fus).length) out.fusiona = fus;
        const fl = (op.fletxes || []).filter(f => dalt.has(f.de) && dalt.has(f.a));
        if (fl.length) out.fletxes = fl;
        return out;
    }

    function guioDe(ex, oberts, nFiles) {
        const g = guio(nFiles);
        const H = historial(g, { prefix: 'E', pinta: pintaTex, oberts, objectiu: true });
        const L = ex.lletra;
        const expr = ex.expr;
        const classes = (...cs) => cs.filter(Boolean).join(' ');
        const B4 = 'Davant del parèntesi hi ha un $1$ que no s’escriu: el $-$ vol dir $-1 \\cdot$.';

        // Com es classifica cada producte de l'enunciat
        const mena = factors => {
            const polis = factors.filter(f => f.length > 1).length;
            if (factors.length === 1) return 'terme';
            if (!polis) return 'monomis';
            if (polis === 1 && factors.length === 2 && factors[0].length === 1) return 'distributiva';
            if (polis === 2 && factors.length === 2) return 'binomis';
            if (polis === 2 && factors.length === 3 && factors[0].length === 1 && factors[0][0].c === -1)
                return 'menysBinomis';
            throw new Error(`Expressió que la pissarra no sap resoldre: ${JSON.stringify(factors)}`);
        };
        const menes = expr.map(mena);
        const titol = `Simplifica l’expressió $${texEnunciat(ex)}$.`;
        let n = 0; // els termes de la línia que s'escriu: r<n>s, r<n>n
        const nouTerme = m => ({ t: 'terme', m: neteja(m), s: `r${n}s`, n: `r${n++}n` });

        // ── Nivell 2: el producte de monomis, directament (D1), amb el detall a demanda ──
        if (menes.length === 1 && menes[0] === 'monomis') {
            H.escriu(enunciat(ex, { parteix: true }), titol);
            producteMonomis(H, ex, L);
            return g;
        }

        // ── Nivell 1: només termes: l'enunciat ja és la línia que es redueix ──
        if (menes.every(x => x === 'terme')) {
            const elements = expr.map((factors, i) => ({
                t: 'terme',
                m: neteja(factors[0][0]),
                s: `s${i}`,
                n: `m${i}0`,
            }));
            H.escriu(pecesLinia(elements, L, { igual: false }), titol);
            reduir(elements, null, { igual: false });
            return g;
        }

        // ── Treure parèntesis (fase 1): l'enunciat i una línia nova, un producte per pas ──
        const ambBinomis = menes.some(x => x === 'binomis' || x === 'menysBinomis');
        const haDeTreure = menes.includes('menysBinomis');
        const classeEnunciat = classes('fletxes-dalt', ambBinomis && 'fletxes-baix');
        const pecesEnunciat = enunciat(ex);
        H.escriu(pecesEnunciat, titol, { classe: classeEnunciat });

        // Cada pas: { afegeix: [{ el, dins? }], tanca?, op, text, unU? }
        const passosF1 = [];
        let pendents = []; // termes sols que esperen el pas següent: { el, mou }
        expr.forEach((factors, i) => {
            const m = menes[i];
            const sI = `s${i}`;
            if (m === 'terme') {
                const el = nouTerme(factors[0][0]);
                pendents.push({ el, mou: { [el.n]: `m${i}0`, [el.s]: sI } });
                return;
            }
            const desa = (afegeix, op, text, extra = {}) => {
                const mou = Object.assign({}, ...pendents.map(p => p.mou), op.mou || {});
                passosF1.push(
                    Object.assign(
                        { afegeix: [...pendents.map(p => ({ el: p.el })), ...afegeix], op: { ...op, mou }, text },
                        extra
                    )
                );
                pendents = [];
            };
            if (m === 'distributiva') {
                const [mono] = factors[0];
                const escrit = !(Math.abs(mono.c) === 1 && !teLletres(mono));
                const menysU = mono.c === -1 && !teLletres(mono);
                const de = escrit ? `m${i}0` : sI;
                const fletxes = [];
                factors[1].forEach((terme, k) => {
                    const prod = multiplicaMonomis(mono, terme);
                    const el = nouTerme(prod);
                    fletxes.push({ de, a: `t${i}1${k}` });
                    const fusiona = { [el.n]: [`m${i}0`, `t${i}1${k}`], [el.s]: [sI, `o${i}1${k}`] };
                    const text = menysU
                        ? (k === 0
                              ? 'Treu el parèntesi: el $-$ del davant canvia el signe de cada terme de dins: '
                              : '') + `$${ambSigne(terme, L)}$ passa a ser $${ambSigne(prod, L)}$.`
                        : (k === 0 ? `Multiplica $${ambSigne(mono, L)}$ per cada terme del parèntesi: ` : '') +
                          `$${ambSigne(mono, L)} \\cdot ${par(terme, L)} = ${ambSigne(prod, L)}$.`;
                    desa([{ el }], { fusiona, fletxes: fletxes.slice() }, text, k === 0 && menysU ? { unU: i } : {});
                });
                return;
            }
            // Binomis (factors 0 i 1) o un menys davant de dos binomis (factors 1 i 2, D3)
            const menys = m === 'menysBinomis';
            const [j0, j1] = menys ? [1, 2] : [0, 1];
            const [A, B] = [factors[j0], factors[j1]];
            const grup = menys ? { t: 'grup', m: 'pm', a: 'pa', b: 'pb', termes: [], tancat: false } : null;
            const fletxes = [];
            A.forEach((ta, k1) =>
                B.forEach((tb, k2) => {
                    const prod = multiplicaMonomis(ta, tb);
                    const el = nouTerme(prod);
                    fletxes.push(
                        Object.assign({ de: `t${i}${j0}${k1}`, a: `t${i}${j1}${k2}` }, k1 > 0 ? { sota: true } : {})
                    );
                    const primerParell = k1 === 0 && k2 === 0;
                    const signes = [`o${i}${j0}${k1}`, `o${i}${j1}${k2}`, !menys && primerParell && sI].filter(Boolean);
                    const op = {
                        fusiona: { [el.n]: [`t${i}${j0}${k1}`, `t${i}${j1}${k2}`], [el.s]: signes },
                        fletxes: fletxes.slice(),
                    };
                    let text = `$${par(ta, L)} \\cdot ${par(tb, L)} = ${ambSigne(prod, L)}$.`;
                    if (k2 === 0)
                        text =
                            (k1 === 0
                                ? 'Multiplica cada terme del primer parèntesi per cada terme del segon. Comença per '
                                : 'Ara, ') + `$${ambSigne(ta, L)}$: ${text}`;
                    if (!menys) return desa([{ el }], op, text);
                    if (primerParell) {
                        text = `El menys de davant afecta tot el producte: primer fes-lo, entre parèntesis. ${text}`;
                        op.mou = { pm: sI };
                    }
                    const ultim = k1 === A.length - 1 && k2 === B.length - 1;
                    desa(
                        [...(primerParell ? [{ el: grup }] : []), { el, dins: grup }],
                        op,
                        text,
                        ultim ? { tanca: grup } : {}
                    );
                })
            );
        });
        if (pendents.length) {
            // Els termes sols del final baixen amb l'últim pas
            const ultim = passosF1[passosF1.length - 1];
            ultim.afegeix.push(...pendents.map(p => ({ el: p.el })));
            Object.assign(ultim.op.mou, ...pendents.map(p => p.mou));
            pendents = [];
        }
        // Les fotos de la línia després de cada pas (un grup es va omplint)
        const fotos = [];
        {
            const actual = [];
            const copies = new Map();
            for (const p of passosF1) {
                for (const { el, dins } of p.afegeix) {
                    if (el.t === 'grup') {
                        const c = Object.assign({}, el, { termes: [], tancat: false });
                        copies.set(el, c);
                        actual.push(c);
                    } else if (dins) copies.get(dins).termes.push(el);
                    else actual.push(el);
                }
                if (p.tanca) copies.get(p.tanca).tancat = true;
                fotos.push(
                    actual.map(el => (el.t === 'grup' ? Object.assign({}, el, { termes: el.termes.slice() }) : el))
                );
            }
        }
        let elements = fotos[fotos.length - 1];
        const quedaFeina = haDeTreure || calReduir(elements);
        // B4: al primer pas, si treu un −(…), el detall hi posa el 1 que no s'escriu
        if (passosF1[0].unU !== undefined)
            passosF1[0].unLinia = {
                peces: enunciat(ex, { unU: passosF1[0].unU }),
                classe: classeEnunciat,
            };
        escriuLinia(passosF1, fotos, idsDe(pecesEnunciat), {
            classe: haDeTreure ? 'fletxes-dalt' : '',
            esFinal: !quedaFeina,
        });

        // ── Un menys davant d'un producte (D3): reduir dins del parèntesi i treure'l ──
        if (haDeTreure) {
            const grup = elements.find(el => el.t === 'grup');
            if (calReduir(grup.termes)) elements = reduir(elements, grup);
            elements = treuMenys(elements);
        }
        if (calReduir(elements)) reduir(elements, null);
        return g;

        // ── Les eines de les fases ──

        /**
         * Escriu una línia terme a terme: el primer pas l'escriu i els següents la canvien. passosL[i]: { op, text,
         * unLinia? }; fotosL[i]: els elements de la línia després del pas i; dalt: els ids de la línia de dalt.
         */
        function escriuLinia(passosL, fotosL, dalt, { classe: base = '', esFinal = false } = {}) {
            passosL.forEach((p, idx) => {
                const ultim = idx === passosL.length - 1;
                const classe = ultim ? (esFinal ? 'final' : base) : classes('parcial', base);
                const peces = pecesLinia(fotosL[idx], L);
                const op = Object.assign(filtra(p.op, dalt, idsDe(peces)), { classe });
                if (idx > 0) return H.canvia(peces, p.text, op);
                if (p.unLinia)
                    op.detall = D => {
                        D.escriu(p.unLinia.peces, B4, {
                            mou: Object.fromEntries([...dalt].map(id => [id, id])),
                            classe: p.unLinia.classe,
                        });
                        D.acaba(p.text, Object.assign({}, op, { detall: undefined }));
                    };
                return H.escriu(peces, p.text, op);
            });
        }

        /** Una còpia d'un terme a la línia nova (amb peces noves) i el seu moviment. */
        function copia(el) {
            const nou = nouTerme(el.m);
            return { nou, mou: { [nou.n]: el.n, [nou.s]: el.s } };
        }

        /**
         * Reduir els termes semblants (C1, C2) de tota la línia (grup = null) o de dins d'un parèntesi: un pas que
         * marca cada mena del seu color i un pas per mena. Torna els elements de la línia nova.
         */
        function reduir(els, grup, { igual = true } = {}) {
            const ambit = grup ? grup.termes : els;
            const perMena = new Map();
            for (const t of ambit) {
                const k = clauMonomi(t.m.e);
                if (!perMena.has(k)) perMena.set(k, []);
                perMena.get(k).push(t);
            }
            const ordre = [...perMena.keys()].sort((a, b) => comparaMonomis(perMena.get(a)[0].m, perMena.get(b)[0].m));
            const semblants = ordre.filter(k => perMena.get(k).length > 1);
            // 1. Marcar cada mena de termes semblants del seu color
            const marques = new Map();
            semblants.forEach((k, i) => perMena.get(k).forEach(t => marques.set(t.n, COLORS[i % COLORS.length])));
            const dalt = idsDe(pecesLinia(els, L, { igual }));
            if (semblants.length) {
                const noms = semblants.map(k =>
                    k === 'k' ? 'els nombres' : `els de $${literal(perMena.get(k)[0].m.e, L)}$`
                );
                const llista = noms.length > 1 ? `${noms.slice(0, -1).join(', ')} i ${noms[noms.length - 1]}` : noms[0];
                H.canvia(
                    pecesLinia(els, L, { igual, marques }),
                    `${grup ? 'Dins del parèntesi, busca' : 'Busca'} els termes semblants (la mateixa part literal): ${llista}.`
                );
            }
            // 2. Un pas per mena; les menes que hi són una sola vegada baixen amb la mena següent
            n = 0;
            const abans = grup ? els.slice(0, els.indexOf(grup)) : [];
            const despres = grup ? els.slice(els.indexOf(grup) + 1) : [];
            const grups = []; // { items: [{ nou, mou } | { nou, fusiona }], textos }
            let espera = [],
                textos = [];
            for (const k of ordre) {
                const ts = perMena.get(k);
                if (ts.length === 1) {
                    espera.push(copia(ts[0]));
                    continue;
                }
                const total = redueixPolinomi(ts.map(t => t.m));
                const text = `$${suma(
                    ts.map(t => t.m),
                    L
                )} = ${total.length ? ambSigne(total[0], L) : '0'}$`;
                if (!total.length) {
                    // S'anul·len: les seves peces s'esvaeixen amb el pas de la mena següent (o el darrer)
                    textos.push(`${text} (s’anul·len)`);
                    continue;
                }
                const nou = nouTerme(total[0]);
                espera.push({ nou, fusiona: { [nou.s]: ts.map(t => t.s), [nou.n]: ts.flatMap(t => [t.n]) } });
                textos.push(text);
                grups.push({ items: espera, textos });
                espera = [];
                textos = [];
            }
            if (espera.length || textos.length) {
                if (grups.length) {
                    grups[grups.length - 1].items.push(...espera);
                    grups[grups.length - 1].textos.push(...textos);
                } else grups.push({ items: espera, textos });
            }
            // Les fotos i els moviments de cada pas
            const copiesAbans = abans.map(copia),
                copiesDespres = despres.map(copia);
            const nouGrup = grup ? { t: 'grup', m: 'pm', a: 'pa', b: 'pb', termes: [], tancat: false } : null;
            const linia = [];
            const passosL = [],
                fotosL = [];
            grups.forEach((p, idx) => {
                const primer = idx === 0,
                    ultim = idx === grups.length - 1;
                const op = { mou: {}, fusiona: {} };
                if (primer) {
                    for (const c of copiesAbans) Object.assign(op.mou, c.mou);
                    if (grup) Object.assign(op.mou, { pm: grup.m, pa: grup.a });
                }
                for (const it of p.items) {
                    linia.push(it.nou);
                    if (it.mou) Object.assign(op.mou, it.mou);
                    else Object.assign(op.fusiona, it.fusiona);
                }
                if (ultim) {
                    if (grup) op.mou.pb = grup.b;
                    for (const c of copiesDespres) Object.assign(op.mou, c.mou);
                }
                fotosL.push(
                    grup
                        ? [
                              ...copiesAbans.map(c => c.nou),
                              Object.assign({}, nouGrup, { termes: linia.slice(), tancat: ultim }),
                              ...(ultim ? copiesDespres.map(c => c.nou) : []),
                          ]
                        : linia.slice()
                );
                const text = p.textos.length
                    ? `Agrupa els termes semblants: ${p.textos.join(' i ')}.`
                    : 'Ordena els termes: primer els de grau més alt.';
                passosL.push({ op, text });
            });
            escriuLinia(passosL, fotosL, dalt, grup ? { classe: 'fletxes-dalt' } : { esFinal: true });
            return fotosL[fotosL.length - 1];
        }

        /** Treure el parèntesi amb el menys de davant (D3, B4): una fletxa del «−» a cada terme, un per pas. */
        function treuMenys(els) {
            const grup = els.find(el => el.t === 'grup');
            n = 0;
            const abans = els.slice(0, els.indexOf(grup)).map(copia);
            const despres = els.slice(els.indexOf(grup) + 1);
            const dalt = pecesLinia(els, L);
            const linia = abans.map(c => c.nou);
            const passosL = [],
                fotosL = [];
            const fletxes = [];
            grup.termes.forEach((t, k) => {
                const prod = { c: -t.m.c, e: t.m.e };
                const el = nouTerme(prod);
                linia.push(el);
                fletxes.push({ de: grup.m, a: t.n });
                const op = {
                    mou: k === 0 ? Object.assign({}, ...abans.map(c => c.mou)) : {},
                    fusiona: { [el.n]: [t.n], [el.s]: [grup.m, t.s] },
                    fletxes: fletxes.slice(),
                };
                if (k === grup.termes.length - 1)
                    for (const d of despres) {
                        const c = copia(d);
                        linia.push(c.nou);
                        Object.assign(op.mou, c.mou);
                    }
                const text =
                    (k === 0 ? 'Treu el parèntesi: el $-$ del davant canvia el signe de cada terme de dins: ' : '') +
                    `$${ambSigne(t.m, L)}$ passa a ser $${ambSigne(prod, L)}$.`;
                const p = { op, text };
                if (k === 0) {
                    // B4: la línia de dalt amb el 1 que no s'escriu
                    const iM = dalt.findIndex(q => q.id === grup.m);
                    p.unLinia = {
                        peces: [...dalt.slice(0, iM + 1), P('u1', '1'), P('ud', '\\cdot'), ...dalt.slice(iM + 1)],
                        classe: 'fletxes-dalt',
                    };
                }
                passosL.push(p);
                fotosL.push(linia.slice());
            });
            const esFinal = !calReduir(linia);
            escriuLinia(passosL, fotosL, idsDe(dalt), { esFinal });
            return fotosL[fotosL.length - 1];
        }
    }

    /** Si una llista d'elements té termes semblants, o no és en l'ordre de la resposta. */
    function calReduir(els) {
        const termes = els.filter(el => el.t !== 'grup');
        const claus = termes.map(t => clauMonomi(t.m.e));
        const endrecat = termes.every((t, i) => i === 0 || comparaMonomis(termes[i - 1].m, t.m) < 0);
        return new Set(claus).size !== claus.length || !endrecat;
    }

    /** L'enunciat en TeX (per a la frase del primer pas). */
    function texEnunciat(ex) {
        return pintaTex(enunciat(ex), id => 'k' + id).replace(/\\htmlData\{k=[^}]*\}/g, '');
    }

    /** El producte de monomis (D1): directament, i el detall ordena, multiplica i suma els exponents. */
    function producteMonomis(H, ex, L) {
        const factors = ex.expr[0];
        const ms = factors.map(f => f[0]);
        const prod = ms.reduce((a, b) => multiplicaMonomis(a, b));
        const coef = prod.c;
        // La línia del resultat: el coeficient amb el signe (r0c: −6, o «−» si és −1 amb lletres) i cada lletra
        const resultat = [P('q', '=')];
        const ambCoef = Math.abs(coef) !== 1 || !teLletres(prod);
        if (ambCoef) resultat.push(P('r0c', String(coef)));
        else if (coef < 0) resultat.push(P('r0c', '-'));
        for (const l of ['x', 'y']) if (prod.e[l] > 0) resultat.push(P(`r0${l}`, literal({ [l]: prod.e[l] }, L)));
        const teC = resultat.some(p => p.id === 'r0c');
        // Les peces de l'enunciat (partit)
        const signes = [],
            coefs = [],
            lletres = { x: [], y: [] };
        factors.forEach((f, j) => {
            const [m] = f;
            if (j === 0 && m.c < 0) signes.push('s0');
            if (j > 0 && m.c < 0) signes.push(`n0${j}`);
            if (Math.abs(m.c) !== 1 || !teLletres(m)) coefs.push(`c0${j}`);
            for (const l of ['x', 'y']) if (m.e[l] > 0) lletres[l].push(`${l}0${j}`);
        });
        const primeraLletra = ['x', 'y'].find(l => prod.e[l] > 0);
        const fusTancat = {};
        const aCoef = teC ? 'r0c' : `r0${primeraLletra}`;
        fusTancat[aCoef] = [...signes, ...coefs];
        for (const l of ['x', 'y'])
            if (prod.e[l] > 0)
                fusTancat[`r0${l}`] = [...(l === primeraLletra && !teC ? fusTancat[aCoef] : []), ...lletres[l]];
        if (!teC) delete fusTancat[aCoef];
        if (!teC) fusTancat[`r0${primeraLletra}`] = [...signes, ...coefs, ...lletres[primeraLletra]];
        for (const k of Object.keys(fusTancat)) if (!fusTancat[k].length) delete fusTancat[k];
        const texEn = ms.map((m, j) => (j === 0 ? ambSigne(m, L) : par(m, L))).join(' \\cdot ');
        const texCoefs = ms
            .map((m, j) => (j === 0 ? String(m.c) : m.c < 0 ? `(${m.c})` : String(m.c)))
            .join(' \\cdot ');
        const exps = l => ms.filter(m => m.e[l] > 0).map(m => m.e[l]);
        const texPot = l => {
            const e = exps(l);
            const nom = l === 'x' ? L : 'y';
            return e.length === 1 ? literal({ [l]: e[0] }, L) : `${nom}^{${e.join('+')}}`;
        };
        H.escriu(resultat, `Multiplica els monomis: multiplica els nombres i suma els exponents de cada lletra.`, {
            fusiona: fusTancat,
            final: true,
            detall: D => {
                // 1. Els nombres junts i les potències de cada lletra juntes
                const ordenada = [P('q', '=')];
                const fusO = {},
                    mouO = {};
                ms.forEach((m, j) => {
                    if (j > 0) ordenada.push(P(`e${j}`, '\\cdot'));
                    ordenada.push(P(`k${j}`, j === 0 ? String(m.c) : m.c < 0 ? `(${m.c})` : String(m.c)));
                    const fonts = [
                        j === 0 && m.c < 0 && 's0',
                        j > 0 && m.c < 0 && `n0${j}`,
                        (Math.abs(m.c) !== 1 || !teLletres(m)) && `c0${j}`,
                    ].filter(Boolean);
                    if (fonts.length) fusO[`k${j}`] = fonts;
                });
                for (const l of ['x', 'y'])
                    ms.forEach((m, j) => {
                        if (!(m.e[l] > 0)) return;
                        ordenada.push(P(`p${l}${j}d`, '\\cdot'), P(`p${l}${j}`, literal({ [l]: m.e[l] }, L)));
                        mouO[`p${l}${j}`] = `${l}0${j}`;
                    });
                D.escriu(ordenada, 'Posa junts els nombres i, després, les potències de cada lletra.', {
                    fusiona: fusO,
                    mou: mouO,
                });
                // 2. Els nombres multiplicats i els exponents de cada lletra, sumats
                const sumada = [P('q', '='), P('kc', String(coef))];
                const fusS = { kc: ms.map((m, j) => `k${j}`) };
                for (const l of ['x', 'y']) {
                    const js = ms.map((m, j) => (m.e[l] > 0 ? j : -1)).filter(j => j >= 0);
                    if (!js.length) continue;
                    sumada.push(P(`l${l}d`, '\\cdot'), P(`l${l}`, texPot(l)));
                    fusS[`l${l}`] = js.map(j => `p${l}${j}`);
                }
                D.escriu(
                    sumada,
                    `Multiplica els nombres: $${texCoefs} = ${coef}$. Les potències de la mateixa base: suma’n els exponents.`,
                    { fusiona: fusS }
                );
                // 3. El resultat
                const fusA = {};
                if (teC) fusA.r0c = ['kc'];
                for (const l of ['x', 'y']) if (prod.e[l] > 0) fusA[`r0${l}`] = [`l${l}`];
                if (!teC) fusA[`r0${primeraLletra}`] = ['kc', `l${primeraLletra}`];
                const sumes = ['x', 'y'].filter(l => exps(l).length > 1);
                D.acaba(
                    sumes.length
                        ? `Suma els exponents: ${sumes.map(l => `$${texPot(l)} = ${literal({ [l]: prod.e[l] }, L)}$`).join(' i ')}. Els exponents se sumen, no es multipliquen.`
                        : 'Escriu el resultat.',
                    { fusiona: fusA }
                );
            },
        });
        void texEn;
    }

    /** Les files del guió amb tot el detall obert (el màxim de files que fa servir). */
    const filesCache = new WeakMap();
    function files(ex) {
        if (filesCache.has(ex)) return filesCache.get(ex);
        const tancat = guioDe(ex, new Set(), 60).passos;
        const oberts = new Set(tancat.filter(p => p.teDetall).map(p => p.id));
        const tots = guioDe(ex, oberts, 60).passos;
        let nf = 0;
        for (const p of tots) p.files.forEach((f, i) => f && (nf = Math.max(nf, i + 1)));
        filesCache.set(ex, nf);
        return nf;
    }

    function passos(ex, { oberts = new Set() } = {}) {
        return guioDe(ex, oberts, files(ex)).passos;
    }

    return Object.freeze({ NIVELLS, exercici, passos, files, nivellDe });
})();
