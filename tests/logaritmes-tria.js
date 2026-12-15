/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/logaritmes-tria.js
 * ROL: Quina opció és la bona en un pas de «tria» de les equacions dels logaritmes, sabent només el que es veu
 *      (el text de les opcions, les fórmules de l'enunciat i l'equació inicial). La fan servir la prova al navegador
 *      (tests/navegador/prova-logaritmes-equacions.js) i tests/logaritmes-tria.test.js, que la passa per milers
 *      d'equacions generades i la compara amb l'opció marcada com a bona.
 * ============================================================================
 */
'use strict';
const { compila, equacio, solucions, llistaX } = require('./equacions-model');

const mateix = (a, b, tol = 1e-6) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) <= tol);
const conte = (gran, petit) => petit.every(x => gran.some(y => Math.abs(x - y) < 1e-6));

/** Les opcions bones (n'hi ha d'haver exactament una). textos: les opcions; enunciat: les fórmules de l'enunciat; eq: l'equació inicial. */
function triaBones({ textos, enunciat, eq }) {
    const reals = solucions(eq, { lo: -20, hi: 120 });
    const { esq, dre } = equacio(eq);
    const log = /\\log|\\ln/.test(eq);
    let bones = [];
    if (textos.some(t => /^Sí, és solució/.test(t))) {
        // Comprovar: substituir x a l'equació inicial
        const x = compila(enunciat[0].split('=')[1])({});
        const e = esq(x);
        const d = dre(x);
        let motiu = /^Sí/;
        if (!(Number.isFinite(e) && Number.isFinite(d) && Math.abs(e - d) < 1e-9))
            motiu = log
                ? Number.isFinite(e)
                    ? /no són iguals/
                    : /logaritme/
                : Number.isFinite(e)
                  ? /segon membre/
                  : /radicand/;
        bones = textos.filter(t => motiu.test(t));
    } else if (textos.every(t => /^(x = -?[\d/]+( i x = -?[\d/]+)*|No té cap solució)$/.test(t))) {
        bones = textos.filter(t => mateix(llistaX(t), reals));
    } else {
        // Una transformació: la que té (com a mínim) les solucions de l'equació
        const base = /t = (\d+)\^\{x\}/.exec(enunciat.join(' '));
        // the solutions of each option, in x (an option in t is solved in t, then x = log_b t):
        // the tie-break below must reuse them, not solve an option in t as if it were in x
        const enX = new Map();
        for (const t of textos) {
            let s;
            try {
                s = /t/.test(t.replace(/\\[a-z]+/g, ''))
                    ? solucions(t, { lletra: 't', lo: -40, hi: 40 })
                          .filter(v => v > 0)
                          .map(v => Math.log(v) / Math.log(Number(base[1])))
                    : solucions(t, { lo: -20, hi: 120 });
            } catch {
                continue;
            }
            enX.set(t, s);
            if (conte(s, reals) && s.length) bones.push(t);
        }
        // Si n'hi ha més d'una, la que no en té de sobres
        const candidates = bones;
        if (bones.length > 1) bones = bones.filter(t => mateix(enX.get(t), reals));
        // Squaring √A = B: the right option may have one extra root, and so may wrong ones. Every
        // root of A = B² has |√A| = |B| (an extra one is a root of √A = −B); a wrong option's
        // extra root has not
        if (bones.length !== 1 && !log && !base) {
            const al = x => Math.abs(Math.abs(esq(x)) - Math.abs(dre(x))) < 1e-6;
            const quadrat = candidates.filter(t =>
                enX.get(t).every(x => Number.isFinite(esq(x)) && Number.isFinite(dre(x)) && al(x))
            );
            if (quadrat.length === 1) bones = quadrat;
        }
        // Still several (x = 0 gives t = 1, and options with extra negative t then look alike once
        // t > 0 is kept): the right change of variable is the same equation, f(x) = g(b^x) for
        // every x — checked at a few points
        if (bones.length !== 1 && base) {
            const f = equacio(eq).f;
            const mostres = [-1.3, -0.4, 0.7, 1.6];
            const igual = t => {
                let g;
                try {
                    g = equacio(t, 't').f;
                } catch {
                    return false;
                }
                return mostres.every(x => {
                    const [u, v] = [f(x), g(Math.pow(Number(base[1]), x))];
                    return Math.abs(u - v) <= 1e-6 * Math.max(1, Math.abs(u));
                });
            };
            const iguals = textos.filter(t => /t/.test(t.replace(/\\[a-z]+/g, '')) && igual(t));
            if (iguals.length === 1) bones = iguals;
        }
    }
    return bones;
}

module.exports = { triaBones };
