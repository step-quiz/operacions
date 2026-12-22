/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/esglaonar-matriu.test.js
 * ROL: «Esglaonar una matriu» (js/esglaonar-matriu/esglaonar.js): el pas que toca surt de la matriu
 *      d'ara, encara que l'alumne permuti files, i només s'acaba quan és esglaonada de debò.
 * ÚS: node tests/esglaonar-matriu.test.js
 * ============================================================================
 */
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, finish } = require('./harness');

/** Jutge independent: els zeros del principi de cada fila (de 3 coeficients) creixen sempre. */
function esEsglaonada(m) {
    const zeros = m.map(f => {
        const k = f.slice(0, 3).findIndex(v => v !== 0);
        return k === -1 ? 3 : k;
    });
    return zeros.every((z, i) => i === 0 || z > zeros[i - 1] || (z === 3 && zeros[i - 1] === 3));
}
const rang = m => m.map(f => f.join(' ')).join(' | ');

(async () => {
    const { seguentPas, combina, novaMatriu } = await import(
        pathToFileURL(path.join(ROOT, 'js/esglaonar-matriu/esglaonar.js')).href
    );
    const permuta = (m, a, b) => m.map((f, i) => (i === a ? m[b] : i === b ? m[a] : f));
    const fes = (m, pas, k = 1) =>
        m.map((f, i) => (i === pas.tRow ? combina(m, pas, -k * m[pas.tRow][pas.col], k * m[pas.pRow][pas.col]) : f));

    suite('Casos');
    ok(
        '(0 1 1 | 1 2 1 | 1 0 −9) no està esglaonada: el pivot és 0 i cal permutar',
        (() => {
            const p = seguentPas([
                [0, 1, 1],
                [1, 2, 1],
                [1, 0, -9],
            ]);
            return p && p.permuta && p.pRow === 0 && p.col === 0;
        })()
    );
    ok(
        '(1 2 3 | 0 0 4 | 0 5 6): toca permutar F2 i F3',
        (() => {
            const p = seguentPas([
                [1, 2, 3],
                [0, 0, 4],
                [0, 5, 6],
            ]);
            return p && p.permuta && p.pRow === 1 && p.tRow === 2 && p.col === 1;
        })()
    );
    ok(
        '(1 2 3 | 0 0 4 | 0 0 5): encara falta un zero a la tercera columna',
        (() => {
            const p = seguentPas([
                [1, 2, 3],
                [0, 0, 4],
                [0, 0, 5],
            ]);
            return p && !p.permuta && p.tRow === 2 && p.col === 2;
        })()
    );
    ok(
        '(1 2 3 5 | 0 4 1 2 | 0 0 0 7): ja està (els termes independents no tenen pivot)',
        seguentPas([
            [1, 2, 3, 5],
            [0, 4, 1, 2],
            [0, 0, 0, 7],
        ]) === null
    );
    ok(
        'la matriu nul·la ja està esglaonada',
        seguentPas([
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0],
        ]) === null
    );

    for (const cols of [3, 4]) {
        suite(`Partides senceres, 3×${cols}, amb permutacions a l'atzar`);
        let falsFinal = '';
        let noAcaba = '';
        let malPas = '';
        let pistes = 0;
        const N = 20000;
        for (let t = 0; t < N; t++) {
            let m = novaMatriu(cols);
            const inicial = rang(m);
            let passos = 0;
            for (;;) {
                const pas = seguentPas(m);
                if (!pas) break;
                if (++passos > 12) {
                    noAcaba = noAcaba || inicial;
                    break;
                }
                if (pas.permuta) {
                    pistes++;
                    if (m[pas.pRow][pas.col] !== 0 || m[pas.tRow][pas.col] === 0) malPas = malPas || rang(m);
                    m = permuta(m, pas.pRow, pas.tRow);
                    continue;
                }
                m = fes(m, pas, Math.random() < 0.5 ? 1 : -1);
                if (m[pas.tRow][pas.col] !== 0) malPas = malPas || rang(m);
                // De tant en tant, l'alumne permuta dues files quan no toca
                if (passos < 3 && Math.random() < 0.3) m = permuta(m, 0, 1 + Math.floor(Math.random() * 2));
            }
            if (!noAcaba && !esEsglaonada(m)) falsFinal = falsFinal || `${inicial} → ${rang(m)}`;
        }
        ok(`${N} partides: quan diu que ha acabat, la matriu és esglaonada`, !falsFinal, falsFinal);
        ok('totes acaben', !noAcaba, noAcaba);
        ok(
            'cada pas fa el zero que diu, i la pista de permutar surt quan el pivot és 0',
            !malPas && pistes > 0,
            malPas
        );
    }

    suite("Llegir el nombre que escriu l'alumne (utils.js)");
    const { parseNombre } = await import(pathToFileURL(path.join(ROOT, 'js/utils.js')).href);
    const casos = [
        ['3', 3],
        ['-3', -3],
        ['−3', -3],
        ['+4', 4],
        ['0,5', 0.5],
        ['0.5', 0.5],
        ['1/2', 0.5],
        ['-3/2', -1.5],
        [' 3 / 4 ', 0.75],
        ['2/-4', -0.5],
        ['0/3', 0],
        ['', NaN],
        ['abc', NaN],
        ['1/0', NaN],
        ['1/2/3', NaN],
        ['1e3', NaN],
        ['--2', NaN],
        ['3x', NaN],
    ];
    const mal = casos.filter(
        ([t, v]) => !Object.is(parseNombre(t) || 0, v || 0) || Number.isNaN(parseNombre(t)) !== Number.isNaN(v)
    );
    ok('enters, decimals i fraccions; la resta, NaN', !mal.length, mal.map(c => c[0]).join(' · '));
    finish('Esglaonar una matriu');
})();
