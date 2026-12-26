/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/enters/resolucio.js
 * ROL: «Resolució pas a pas» de «Nombres enters» (escenari B, resolucio.html?activitat=enters).
 *      Decisions del David (28/11/2026, revisió «Pissarra: operacions amb enters» i un diàleg,
 *      docs/pissarra/STATE.md decisió 26).
 * ARQUITECTURA:
 * - Mòdul PUR (sense DOM), exportat com a ResolucioEN. exercici(nivell): nivells 1–5, les
 *   expressions de l'activitat (math-engine.js generateExpression: una suma o resta; un producte
 *   o una divisió; un producte i una suma; dos productes; tres termes); 6–7, només aquí: una
 *   potència sola i una expressió amb una potència ((−3)², −3² o 3²; base de −5 a 5, exponent 2 o 3).
 * - Una línia de TeX per fila (historial sense envolta): la primera, l'expressió; cada operació
 *   n'escriu una de nova que comença amb «=» (C1), i les anteriors es queden. Una operació per pas,
 *   per ordre: les potències, les multiplicacions i divisions, les sumes i restes, d'esquerra a dreta.
 *   L'operació queda marcada a la línia de dalt (marca «actual», B1; la frase no diu per què) i el
 *   resultat hi vola. Abans d'una suma o una resta amb un negatiu entre parèntesis, un pas el treu:
 *   −12 − (−4) = −12 + 4 (B3). Un negatiu que no és el primer, entre parèntesis (C2). L'última línia,
 *   ressaltada (C3).
 * - La frase només diu el càlcul (B4). «Vull més detall» (B2): el signe i el valor en dos subpassos
 *   (la regla dels signes; mateix signe o signes diferents, guanya el més gran; la potència de base
 *   negativa; el menys de fora de −3²) i, al nivell 1, abans, la recta numèrica amb el salt (B5).
 * - Amb la Maryam (passos(ex, { maryam: true }); 26/12/2026) no hi ha «Vull més detall», i el que explica el signe hi era a
 *   dins: a les d'una sola operació (nivells 1 i 2) aquest detall surt obert, amb el resultat al final; i a les altres (3 a
 *   5) la frase diu quina operació va primer («Primer, la multiplicació: …»).
 * - files(ex): les files del guió amb tot el detall obert.
 * DEPENDÈNCIES: pissarra/formules.js, enters/explicacions.js, enters/math-engine.js, enters/pistes.js.
 * ============================================================================
 */
import { grup, guio, historial, P, pintaTex } from '../pissarra/formules.js';
import { comencament, fraseSigne } from './explicacions.js';
import { PREGUNTA_NIVELL, generateExpression, generatePowerExpression, valorPotencia } from './math-engine.js';
import { escriu } from './pistes.js';

export const ResolucioEN = (() => {
    const NIVELLS = Object.freeze([1, 2, 3, 4, 5, 6, 7]);

    // ---- L'EXPRESSIÓ ----

    /** Els tokens amb id: { id, k: 'num' | 'op' | 'pow', v, base, exp, fora }. */
    function ambIds(tokens) {
        return tokens.map((t, i) =>
            t.type === 'pow'
                ? { id: 't' + i, k: 'pow', base: t.base, exp: t.exp, fora: t.fora }
                : { id: 't' + i, k: t.type, v: t.val }
        );
    }
    function exercici(nivell = 1) {
        const nv = Math.min(Math.max(Number(nivell) || 1, 1), 7);
        const tokens = nv <= 5 ? generateExpression(PREGUNTA_NIVELL[nv]) : generatePowerExpression(nv === 7);
        return { nivell: nv, tokens };
    }

    const valor = t => (t.k === 'pow' ? valorPotencia(t) : t.v);
    const calcula = (a, op, b) => (op === '+' ? a + b : op === '-' ? a - b : op === '·' ? a * b : a / b);
    const OPTEX = { '+': '+', '-': '-', '·': '\\cdot', ':': ':' };

    /** El TeX d'un token: un negatiu que no és el primer, entre parèntesis (C2). */
    function texToken(t, primer) {
        if (t.k === 'op') return OPTEX[t.v];
        if (t.k === 'pow') {
            if (t.fora) return `-${t.base}^{${t.exp}}`;
            return t.base < 0 ? `(${t.base})^{${t.exp}}` : `${t.base}^{${t.exp}}`;
        }
        return t.v < 0 && !primer ? `(${t.v})` : String(t.v);
    }
    const texDe = toks => toks.map((t, i) => texToken(t, i === 0)).join(' ');

    /** La línia d'una expressió: «=» al davant (menys la primera) i les marques de l'operació que es farà. */
    function linia(toks, { igual = false, marcats = [] } = {}) {
        // Les peces marcades (l'operació que es farà, contigües) van en un sol grup: una sola marca
        const peces = [];
        toks.forEach((t, i) => {
            const p = P(t.id, texToken(t, i === 0));
            if (!marcats.includes(t.id)) return peces.push(p);
            const ultim = peces[peces.length - 1];
            if (ultim && ultim.grup) ultim.grup.push(p);
            else peces.push(grup([p], 'actual'));
        });
        return { peces: igual ? [P('eq', '='), ...peces] : peces, valor: avalua(toks) };
    }

    /** El valor d'una expressió (per a data i per als tests): potències, · i :, + i −. */
    function avalua(toks) {
        let ts = toks.map(t => (t.k === 'op' ? t.v : valor(t)));
        for (const ops of [
            ['·', ':'],
            ['+', '-'],
        ]) {
            for (let i = 1; i < ts.length;)
                if (ops.includes(ts[i])) ts.splice(i - 1, 3, calcula(ts[i - 1], ts[i], ts[i + 1]));
                else i += 2;
        }
        return ts[0];
    }

    /** L'operació que toca: { tipus: 'pow' | 'op' | 'parentesi', i }. */
    function seguent(toks) {
        const p = toks.findIndex(t => t.k === 'pow');
        if (p >= 0) return { tipus: 'pow', i: p };
        const m = toks.findIndex(t => t.k === 'op' && (t.v === '·' || t.v === ':'));
        if (m >= 0) return { tipus: 'op', i: m };
        const s = toks.findIndex(t => t.k === 'op');
        if (s < 0) return null;
        const b = toks[s + 1];
        return { tipus: b.k === 'num' && b.v < 0 ? 'parentesi' : 'op', i: s };
    }

    // ---- LA RECTA NUMÈRICA (B5, el detall del nivell 1) ----

    /** La recta de lo a hi amb el salt d'a a r; els textos de l'origen i del resultat amb clau. */
    function recta({ a, s, r }, clauDe) {
        const lo = Math.min(0, a, r) - 1;
        const hi = Math.max(0, a, r) + 1;
        const n = hi - lo;
        // Amplada fixa (360 unitats): al mòbil s'encongeix poc i els nombres es llegeixen
        const u = 320 / n;
        const W = 360;
        const H = 92;
        const x = v => 20 + (v - lo) * u;
        const y = 62;
        const marques = [];
        for (let v = lo; v <= hi; v++)
            marques.push(
                `<line x1="${x(v)}" y1="${y - (v % 5 === 0 ? 6 : 3)}" x2="${x(v)}" y2="${y + (v % 5 === 0 ? 6 : 3)}" stroke="currentColor" stroke-width="1"/>`
            );
        const etiq = (v, k, cls) =>
            `<text class="jp-en-recta-n${cls}"${k ? ` data-k="${k}"` : ''} x="${x(v)}" y="${y + 24}" text-anchor="middle">${v}</text>`;
        const [x0, x1] = [x(a), x(r)];
        const alt = Math.min(40, 10 + Math.abs(x1 - x0) / 4);
        const dir = Math.sign(x1 - x0) || 1;
        const punta = `${x1},${y - 4} ${x1 - dir * 7},${y - 12} ${x1 - dir * 1},${y - 13}`;
        return (
            `<svg class="jp-en-recta" data-eq="${a}+${s}=${r}" viewBox="0 0 ${W} ${H}" style="width:${W / 18}em" role="img" aria-label="Recta numèrica: de ${a} a ${r}">` +
            `<line x1="10" y1="${y}" x2="${W - 10}" y2="${y}" stroke="currentColor" stroke-width="1.4"/>` +
            marques.join('') +
            (a !== 0 && r !== 0 ? etiq(0, '', '') : '') +
            etiq(a, clauDe('na'), '') +
            (r !== a ? etiq(r, clauDe('nr'), ' jp-en-recta-r') : '') +
            `<path class="jp-en-salt" d="M ${x0} ${y - 4} Q ${(x0 + x1) / 2} ${y - 4 - 2 * alt} ${x1} ${y - 6}" fill="none"/>` +
            `<polygon class="jp-en-punta" points="${punta}"/>` +
            '</svg>'
        );
    }

    // ---- EL PINTOR ----

    const pinta = (l, clauDe) => (l.figura ? recta(l.figura, clauDe) : pintaTex(l.peces, clauDe));

    // ---- EL GUIÓ ----

    const sg = v => (v < 0 ? '-' : '+');

    /**
     * Els subpassos d'una operació (B2: el signe, el valor; B5: abans, la recta al nivell 1). ids: els tokens marcats
     * a la línia de dalt; torna [{ linia, text, opcions }] i les peces de la darrera línia per al resultat. num: com
     * s'escriu un nombre a les frases.
     */
    function detallOperacio(op, a, b, r, { recta: ambRecta, num }) {
        const subs = [];
        const [A, B] = [valor(a), valor(b)];
        if (op.v === '·' || op.v === ':') {
            if (A === 0 || B === 0) {
                subs.push({
                    linia: { peces: [P('v', '0')] },
                    text:
                        op.v === '·'
                            ? 'Un dels factors és 0: el resultat és 0.'
                            : 'El 0 dividit per qualsevol nombre és 0.',
                    fusiona: { v: [a.id, op.id, b.id] },
                });
                return { subs, resultat: ['v'] };
            }
            subs.push({
                linia: {
                    peces: [
                        P('sa', `(${sg(A)})`),
                        P('so', OPTEX[op.v]),
                        P('sb', `(${sg(B)})`),
                        P('to', '\\to'),
                        P('sr', sg(r)),
                    ],
                },
                text: fraseSigne(A, op.v, B),
                mou: { sa: a.id, so: op.id, sb: b.id },
            });
            const [x, y] = [Math.abs(A), Math.abs(B)];
            subs.push({
                linia: {
                    peces: [
                        P('x', String(x)),
                        P('o', OPTEX[op.v]),
                        P('y', String(y)),
                        P('e', '='),
                        P('v', String(Math.abs(r))),
                    ],
                },
                text: `Ara els valors: $${x} ${OPTEX[op.v]} ${y} = ${Math.abs(r)}$.`,
                mou: { x: a.id + '@2', y: b.id + '@2' },
            });
            return { subs, resultat: ['sr@2', 'v'] };
        }
        // Una suma o una resta: a + s, amb s = ±b
        const s = op.v === '+' ? B : -B;
        if (ambRecta)
            subs.push({
                linia: { figura: { a: A, s, r } },
                text: `A la recta numèrica: surts del ${num(A)} i ${s >= 0 ? 'avances' : 'retrocedeixes'} ${Math.abs(s)} ${s >= 0 ? 'cap a la dreta' : 'cap a l’esquerra'}.`,
                mou: { na: a.id },
            });
        const k = n => '@' + (n + (ambRecta ? 1 : 0)); // la línia de l'operació, n línies amunt sense la recta
        if (A === 0 || s === 0) {
            subs.push({
                linia: { peces: [P('v', String(r))] },
                text: `Un dels nombres és 0: el resultat és ${num(r)}.`,
                fusiona: { v: [a.id + k(1), op.id + k(1), b.id + k(1)] },
            });
            return { subs, resultat: ['v'] };
        }
        if (sg(A) !== sg(s) && Math.abs(A) === Math.abs(s)) {
            subs.push({
                linia: { peces: [P('v', '0')] },
                text: `Signes diferents i el mateix valor: el resultat és 0.`,
                fusiona: { v: [a.id + k(1), op.id + k(1), b.id + k(1)] },
            });
            return { subs, resultat: ['v'] };
        }
        const [x, y] = [Math.abs(A), Math.abs(s)];
        if (sg(A) === sg(s)) {
            subs.push({
                linia: { peces: [P('sa', `(${sg(A)})`), P('sb', `(${sg(s)})`), P('to', '\\to'), P('sr', sg(r))] },
                text: fraseSigne(A, op.v, B),
                mou: { sa: a.id + k(1), sb: b.id + k(1) },
            });
            subs.push({
                linia: {
                    peces: [P('x', String(x)), P('o', '+'), P('y', String(y)), P('e', '='), P('v', String(x + y))],
                },
                text: `Suma els valors: $${x} + ${y} = ${x + y}$.`,
                mou: { x: a.id + k(2), y: b.id + k(2) },
            });
        } else {
            const [g, p] = x > y ? [x, y] : [y, x];
            subs.push({
                linia: {
                    peces: [P('sa', String(g)), P('gt', '>'), P('sb', String(p)), P('to', '\\to'), P('sr', sg(r))],
                },
                text: fraseSigne(A, op.v, B),
                mou: x > y ? { sa: a.id + k(1), sb: b.id + k(1) } : { sa: b.id + k(1), sb: a.id + k(1) },
            });
            subs.push({
                linia: {
                    peces: [P('x', String(g)), P('o', '-'), P('y', String(p)), P('e', '='), P('v', String(g - p))],
                },
                text: `Resta els valors: $${g} - ${p} = ${g - p}$.`,
                mou: { x: 'sa', y: 'sb' },
            });
        }
        return { subs, resultat: ['sr@2', 'v'] };
    }

    /** Els subpassos d'una potència: el signe i el valor. */
    function detallPotencia(t, r) {
        const abs = Math.abs(t.base);
        const signeTex = t.fora ? `-(+)^{${t.exp}}` : `(${sg(t.base)})^{${t.exp}}`;
        const text = t.fora
            ? `El menys és fora de la potència: només s'eleva el ${abs}, i el resultat és negatiu.`
            : t.base > 0
              ? 'Base positiva: el resultat és positiu.'
              : t.exp % 2 === 0
                ? 'Base negativa i exponent parell: el resultat és positiu.'
                : 'Base negativa i exponent senar: el resultat és negatiu.';
        const prod = Array(t.exp).fill(abs).join(' \\cdot ');
        return {
            subs: [
                {
                    linia: { peces: [P('sb', signeTex), P('to', '\\to'), P('sr', sg(r))] },
                    text,
                    mou: { sb: t.id },
                },
                {
                    linia: {
                        peces: [
                            P('x', `${abs}^{${t.exp}}`),
                            P('e', '='),
                            P('m', prod),
                            P('e2', '='),
                            P('v', String(abs ** t.exp)),
                        ],
                    },
                    text: `Ara el valor: $${abs}^{${t.exp}} = ${prod} = ${abs ** t.exp}$.`,
                    mou: { x: t.id + '@2' },
                },
            ],
            resultat: ['sr@2', 'v'],
        };
    }

    function guioDe(ex, oberts, nFiles, maryam = false) {
        const g = guio(nFiles);
        const H = historial(g, { pinta, oberts, objectiu: !maryam });
        const num = maryam ? escriu : String;
        let toks = ambIds(ex.tokens);
        let nou = toks.length;
        let productes = 0; // les multiplicacions i divisions ja fetes
        H.escriu(linia(toks), `Calcula aquesta expressió: $${texDe(toks)}$.`);
        for (let pas = seguent(toks); pas; pas = seguent(toks)) {
            const { tipus, i } = pas;
            if (tipus === 'parentesi') {
                // −(−4) = +4, +(−4) = −4 (B3): el signe i el nombre canvien alhora
                const [op, b] = [toks[i], toks[i + 1]];
                const op2 = { id: 't' + nou++, k: 'op', v: op.v === '-' ? '+' : '-' };
                const b2 = { id: 't' + nou++, k: 'num', v: -b.v };
                const abans = toks;
                toks = [...toks.slice(0, i), op2, b2, ...toks.slice(i + 2)];
                H.escriu(linia(toks, { igual: true }), `Treu el parèntesi: $${op.v}(${b.v}) = ${op2.v}${b2.v}$.`, {
                    anterior: linia(abans, { igual: H.nombre > 1, marcats: [op.id, b.id] }),
                    mou: { [op2.id]: op.id, [b2.id]: b.id },
                });
                continue;
            }
            const r = { id: 't' + nou++, k: 'num' };
            let ini, fi, det, text;
            if (tipus === 'pow') {
                const t = toks[i];
                r.v = valorPotencia(t);
                [ini, fi] = [i, i + 1];
                det = detallPotencia(t, r.v);
                text = `Calcula la potència: $${texToken(t, true)} = ${r.v}$.`;
            } else {
                const [a, op, b] = toks.slice(i - 1, i + 2);
                r.v = calcula(valor(a), op.v, valor(b));
                [ini, fi] = [i - 1, i + 2];
                det = detallOperacio(op, a, b, r.v, { recta: ex.nivell === 1, num });
                const ops = toks.filter(t => t.k === 'op').map(t => t.v);
                const davant = maryam ? comencament(op.v, ops, productes) : 'Calcula ';
                if (op.v === '·' || op.v === ':') productes++;
                text = `${davant}$${texToken(a, true)} ${OPTEX[op.v]} ${texToken(b, false)} = ${r.v}$.`;
            }
            const marcats = toks.slice(ini, fi).map(t => t.id);
            const abans = toks;
            toks = [...toks.slice(0, ini), r, ...toks.slice(fi)];
            const final = toks.length === 1;
            const { subs, resultat } = det;
            H.escriu(linia(toks, { igual: true }), final ? `${text} Aquest és el resultat.` : text, {
                anterior: linia(abans, { igual: H.nombre > 1, marcats }),
                fusiona: { [r.id]: marcats },
                final,
                titol: 'El signe i el valor',
                detall: D => {
                    subs.forEach(s => D.escriu(s.linia, s.text, { mou: s.mou, fusiona: s.fusiona }));
                    D.acaba(`Surt ${num(r.v)}.`, { fusiona: { [r.id]: resultat } });
                },
            });
        }
        return g;
    }

    /** Les files del guió: les de la vista amb tot el detall obert (la que en té més). */
    const filesCache = new WeakMap();
    /** Tots els passos que tenen detall. */
    const ambDetall = ex => new Set(guioDe(ex, new Set(), 200).passos.flatMap(p => (p.teDetall ? [p.id] : [])));
    function files(ex) {
        if (filesCache.has(ex)) return filesCache.get(ex);
        const tots = guioDe(ex, ambDetall(ex), 200).passos;
        let n = 0;
        for (const p of tots) p.files.forEach((f, i) => f && (n = Math.max(n, i + 1)));
        filesCache.set(ex, n);
        return n;
    }

    function passos(ex, { oberts = new Set(), maryam = false } = {}) {
        if (!maryam) return guioDe(ex, oberts, files(ex)).passos;
        if (ex.nivell > 2) return guioDe(ex, new Set(), files(ex), true).passos;
        // el detall és l'explicació: els seus passos, com qualsevol altre (ni «2a» ni res per plegar)
        return guioDe(ex, ambDetall(ex), files(ex), true).passos.map(({ pare, pares, tanca, ...p }, i) => ({
            ...p,
            id: String(i + 1),
        }));
    }

    return Object.freeze({ NIVELLS, exercici, passos, files, avalua: toks => avalua(ambIds(toks)) });
})();
