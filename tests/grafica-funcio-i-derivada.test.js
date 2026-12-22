/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/grafica-funcio-i-derivada.test.js
 * ROL: Les preguntes de «La funció i la seva derivada» (js/grafica-funcio-i-derivada/preguntes.js):
 *      una sola opció certa, llegida del text que veu l'alumne i comprovada amb la funció.
 * ARQUITECTURA:
 * - El jutge d'aquest test no fa servir esCerta(): llegeix el text de cada opció i calcula f '
 *   i f '' numèricament. Abans, al nivell 1, el 13,6 % de les preguntes tenien dues opcions
 *   certes i el 18,6 % en tenien una de sense sentit, com «f '(1) = 1».
 * ÚS: node tests/grafica-funcio-i-derivada.test.js
 * ============================================================================
 */
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, finish } = require('./harness');

const N = 6000; // preguntes per nivell

(async () => {
    const M = await import(pathToFileURL(path.join(ROOT, 'js/grafica-funcio-i-derivada/preguntes.js')).href);
    const num = t => parseFloat(t.replace(',', '.'));

    /** Cert, fals o null (no s'entén) segons el text i la funció. */
    function jutge(text, p) {
        const t = text
            .replace(/<br>/g, ' ')
            .replace(/<[^>]+>/g, '')
            .replace(/&nbsp;/g, '')
            .replace(/&gt;/g, '>')
            .replace(/&lt;/g, '<');
        // f ' a la x que diu el text (arrodonida a centèsimes): 0 si hi ha un extrem a menys d'una centèsima
        const d = x => (p.crits.some(c => Math.abs(c - x) < 0.0051) ? 0 : p.df(x));
        const extrem = x => {
            if (d(x) !== 0) return null;
            const [e, s] = [p.df(x - 0.08), p.df(x + 0.08)];
            return e > 0 && s < 0 ? 'màxim' : e < 0 && s > 0 ? 'mínim' : null;
        };
        let m = t.match(
            /^f\(x\) té un (màxim|mínim) relatiu en x = (-?[\d,]+) i, per tant, (?:f'\(x\) talla l'eix d'abscisses en x = (-?[\d,]+)|f'\((-?[\d,]+)\) = 0)\.$/
        );
        if (m) return num(m[2]) === num(m[3] ?? m[4]) && extrem(num(m[2])) === m[1];
        m = t.match(
            /^f\(x\) és (creixent|decreixent) a prop de x = (-?[\d,]+), i, per tant, f'\((-?[\d,]+)\) ([<>]) 0\.$/
        );
        if (m) {
            const s = d(num(m[2]));
            return m[2] === m[3] && (m[1] === 'creixent' ? s > 0 : s < 0) && (m[4] === '>' ? s > 0 : s < 0);
        }
        m = t.match(
            /^A prop de x = (-?[\d,]+), f\(x\) té concavitat (positiva|negativa), i això es confirma perquè f'\(x\) és (creixent|decreixent)\.$/
        );
        if (m) {
            const x = num(m[1]);
            // La mateixa concavitat a banda i banda del punt: si no, la frase no diu res
            const s = [-0.3, 0, 0.3].map(k => Math.sign(p.df(x + k + 0.01) - p.df(x + k - 0.01)));
            if (new Set(s).size !== 1) return null;
            return (m[2] === 'positiva') === s[0] > 0 && (m[3] === 'creixent') === s[0] > 0;
        }
        return null;
    }

    for (const nivell of [1, 2, 3]) {
        suite(`Nivell ${nivell}: ${N} preguntes`);
        const mal = { quantes: 0, noEntes: 0, marcada: 0, repetides: 0, concavitat: 0, punts: 0 };
        let exemple = '';
        for (let i = 0; i < N; i++) {
            const { p, opcions } = M.novaPregunta(nivell);
            const textos = opcions.map(o => M.textAfirmacio(o.afirmacio));
            const v = textos.map(t => jutge(t, p));
            if (opcions.length !== 4) mal.quantes++;
            if (v.includes(null)) mal.noEntes++;
            if (v.filter(x => x === true).length !== 1 || !opcions[v.indexOf(true)]?.certa) {
                mal.marcada++;
                exemple = exemple || textos.map((t, k) => `${v[k]}: ${t}`).join(' | ');
            }
            if (new Set(textos).size !== 4) mal.repetides++;
            if (opcions.some(o => o.afirmacio.tipus === 'concavitat')) mal.concavitat++;
            if (nivell === 1 && new Set(opcions.map(o => o.afirmacio.x)).size !== 1) mal.punts++;
        }
        ok('sempre quatre opcions, sense repetir', mal.quantes === 0 && mal.repetides === 0);
        ok("s'entén el text de totes les opcions", mal.noEntes === 0, `${mal.noEntes} preguntes`);
        ok("n'hi ha exactament una de certa, i és la que es dona per bona", mal.marcada === 0, exemple);
        if (nivell === 1) ok('totes quatre parlen del mateix punt', mal.punts === 0);
        ok(
            nivell === 3 ? 'surt la concavitat' : 'la concavitat no surt',
            nivell === 3 ? mal.concavitat > N / 10 : mal.concavitat === 0
        );
    }

    finish('La funció i la seva derivada');
})();
