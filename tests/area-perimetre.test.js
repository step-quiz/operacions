/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/area-perimetre.test.js
 * ROL: Les figures de «Àrea i perímetre»: àrea i perímetre correctes, etiquetes a la vora i cap repetida.
 * ÚS: node tests/area-perimetre.test.js
 * ============================================================================
 */
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, finish } = require('./harness');
const carrega = f => import(pathToFileURL(path.join(ROOT, f)).href);

(async () => {
    const F = await carrega('js/area-perimetre/figures.js');
    const clau = c =>
        c
            .map(x => x.join())
            .sort()
            .join(' ');
    const adjacents = c =>
        c.flatMap(([a, b], i) => c.slice(i + 1).filter(([x, y]) => Math.abs(a - x) + Math.abs(b - y) === 1)).length;
    const connexa = c => {
        const queden = new Set(c.slice(1).map(String));
        const cua = [c[0]];
        while (cua.length) {
            const [a, b] = cua.pop();
            for (const v of [
                [a + 1, b],
                [a - 1, b],
                [a, b + 1],
                [a, b - 1],
            ])
                if (queden.delete(String(v))) cua.push(v);
        }
        return !queden.size;
    };
    // Forma canònica: la mateixa figura girada o en un mirall té la mateixa clau
    const norma = c => {
        const [r0, c0] = [0, 1].map(k => Math.min(...c.map(x => x[k])));
        return clau(c.map(([a, b]) => [a - r0, b - c0]));
    };
    const canonica = c => {
        const totes = [];
        for (let i = 0, x = c; i < 4; i++, x = x.map(([a, b]) => [b, -a]))
            totes.push(norma(x), norma(x.map(([a, b]) => [a, -b])));
        return totes.sort()[0];
    };

    suite('La biblioteca');
    const L = F.SHAPE_LIBRARY;
    const mida = { tromino: 3, tetromino: 4, pentomino: 5 };
    ok(
        'cada figura té les cel·les del seu tipus, connectades',
        L.every(s => s.cells.length === mida[s.type] && connexa(s.cells))
    );
    ok(
        'hi són totes i cap repetida: 2 + 5 + 12',
        new Set(L.map(s => canonica(s.cells))).size === 19 && L.length === 19
    );
    ok(
        "l'àrea i el perímetre no coincideixen mai (l'avís «has confós» té sentit)",
        L.every(s => s.cells.length !== F.computePerimeter(s.cells))
    );

    suite('20.000 figures triades');
    const dolentes = [];
    const vistes = new Set();
    let repetides = 0;
    for (let s = 0; s < 2000; s++) {
        F.reiniciaFigures();
        const noms = new Set();
        for (let i = 0; i < 10; i++) {
            const f = F.pickNextShape();
            const original = L.find(x => x.name === f.name);
            if (noms.has(f.name)) repetides++;
            noms.add(f.name);
            vistes.add(f.name);
            const e = F.findLabelCell(f.cells);
            const veina = { T: [-1, 0], B: [1, 0], L: [0, -1], R: [0, 1] };
            const vora =
                e &&
                e.sides.length === 2 &&
                e.sides.every(k => !f.cells.some(([a, b]) => a === e.r + veina[k][0] && b === e.c + veina[k][1]));
            if (
                f.area !== f.cells.length ||
                f.perimeter !== 4 * f.cells.length - 2 * adjacents(f.cells) ||
                canonica(f.cells) !== canonica(original.cells) ||
                Math.min(...f.cells.flat()) !== 0 ||
                !vora
            )
                dolentes.push(`${f.name} ${clau(f.cells)}`);
        }
    }
    ok('àrea, perímetre, forma i etiquetes correctes', !dolentes.length, dolentes.slice(0, 3).join(' | '));
    ok('cap figura repetida dins d’una sessió de 10', repetides === 0, `${repetides}`);
    ok('surten totes les figures', vistes.size === 19);
    finish('Àrea i perímetre');
})();
