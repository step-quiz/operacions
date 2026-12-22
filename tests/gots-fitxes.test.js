/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/gots-fitxes.test.js
 * ROL: Les equacions de «Gots i fitxes»: cada pas té la resposta correcta i el text de cada equació és cert.
 * ÚS: node tests/gots-fitxes.test.js
 * ============================================================================
 */
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, finish } = require('./harness');
const carrega = f => import(pathToFileURL(path.join(ROOT, f)).href);

(async () => {
    const G = await carrega('js/gots-fitxes/passos.js');
    const N = 5000;
    // Els dos costats d'una equació escrita (o en HTML), amb la x substituïda
    const compleix = (text, x) => {
        const net = text.replace(/<[^>]+>/g, '').replace(/−/g, '-');
        const [e, d] = net.split('=').map(c =>
            Function(
                `return ${c
                    .replace(/(\d)\s*\(/g, '$1*(')
                    .replace(/(\d)x/g, `$1*${x}`)
                    .replace(/x/g, String(x))}`
            )()
        );
        return e === d;
    };
    for (const nivell of [1, 2, 3, 4]) {
        suite(`Nivell ${nivell}: ${N} equacions`);
        const m = { eq: [], passos: [], textos: [], pistes: [], x: [] };
        for (let i = 0; i < N; i++) {
            const eq = G.generateEquation(nivell);
            const t = G.formatEquationString(eq);
            const fases = G.determinePhases(eq);
            if (!compleix(t, eq.x) || compleix(t, eq.x + 1)) m.eq.push(t);
            for (let f = 0; f <= fases.length; f++)
                if (!compleix(G.buildEquationHTML(eq, f), eq.x)) m.passos.push(`${t} pas ${f}`);
            const resp = fases.filter(f => f.kind === 'input').map(f => f.expected);
            if (resp[resp.length - 1] !== eq.x || !resp.every(r => Number.isInteger(r) && r > 0)) m.x.push(t);
            if (fases.some(f => /vols treure/.test(f.instruction) && /\d/.test(f.hint))) m.pistes.push(t);
            const textos = fases.flatMap((f, k) => [f.instruction, f.hint || '', G.getSceneCaption(eq, k)]);
            if (textos.some(s => /undefined|NaN|\b0 (got|fitx)|\b1 (gots|fitxes)\b/.test(s)))
                m.textos.push(textos.join(' / '));
        }
        const prova = (nom, l) => ok(nom, !l.length, `${l.length}: ${l.slice(0, 2).join(' | ')}`);
        prova("l'equació té per solució la x, i cap altra", m.eq);
        prova("l'equació que es mostra a cada pas té la mateixa solució", m.passos);
        prova('la resposta de l’últim pas és la x, i totes són enters positius', m.x);
        prova('la pista de quantes fitxes cal treure no diu cap nombre', m.pistes);
        prova('cap text diu «undefined», «0 fitxes» ni «1 gots»', m.textos);
    }
    finish('Gots i fitxes');
})();
