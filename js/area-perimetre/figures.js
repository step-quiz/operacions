/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/area-perimetre/figures.js
 * ROL: Les figures de «Àrea i perímetre»: biblioteca, girs, perímetre i tria (sense DOM; tests/area-perimetre.test.js).
 * ============================================================================
 */

import { randInt } from '../utils.js';

// ============================================================
// PENTOMINÓS — Biblioteca de formes
// ============================================================
export const SHAPE_LIBRARY = [
    // ── TROMINOS (àrea = 3) ───────────────────────────────────
    {
        name: 'I3',
        type: 'tromino',
        cells: [
            [0, 0],
            [0, 1],
            [0, 2],
        ],
        onlyHorizontal: true,
    },
    {
        name: 'L3',
        type: 'tromino',
        cells: [
            [0, 0],
            [1, 0],
            [1, 1],
        ],
    },
    // ── TETROMINÓS (àrea = 4) ─────────────────────────────────
    {
        name: 'I4',
        type: 'tetromino',
        cells: [
            [0, 0],
            [0, 1],
            [0, 2],
            [0, 3],
        ],
        onlyHorizontal: true,
    },
    {
        name: 'O4',
        type: 'tetromino',
        cells: [
            [0, 0],
            [0, 1],
            [1, 0],
            [1, 1],
        ],
    },
    {
        name: 'T4',
        type: 'tetromino',
        cells: [
            [0, 0],
            [0, 1],
            [0, 2],
            [1, 1],
        ],
    },
    {
        name: 'S4',
        type: 'tetromino',
        cells: [
            [0, 1],
            [0, 2],
            [1, 0],
            [1, 1],
        ],
    },
    {
        name: 'L4',
        type: 'tetromino',
        cells: [
            [0, 0],
            [1, 0],
            [2, 0],
            [2, 1],
        ],
    },
    // ── PENTOMINÓS (àrea = 5) ─────────────────────────────────
    {
        name: 'F',
        type: 'pentomino',
        cells: [
            [0, 1],
            [0, 2],
            [1, 0],
            [1, 1],
            [2, 1],
        ],
    },
    {
        name: 'I',
        type: 'pentomino',
        cells: [
            [0, 0],
            [0, 1],
            [0, 2],
            [0, 3],
            [0, 4],
        ],
        onlyHorizontal: true,
    },
    {
        name: 'L',
        type: 'pentomino',
        cells: [
            [0, 0],
            [1, 0],
            [2, 0],
            [3, 0],
            [3, 1],
        ],
    },
    {
        name: 'N',
        type: 'pentomino',
        cells: [
            [0, 1],
            [1, 0],
            [1, 1],
            [2, 0],
            [3, 0],
        ],
    },
    {
        name: 'P',
        type: 'pentomino',
        cells: [
            [0, 0],
            [0, 1],
            [1, 0],
            [1, 1],
            [2, 0],
        ],
    },
    {
        name: 'T',
        type: 'pentomino',
        cells: [
            [0, 0],
            [0, 1],
            [0, 2],
            [1, 1],
            [2, 1],
        ],
    },
    {
        name: 'U',
        type: 'pentomino',
        cells: [
            [0, 0],
            [0, 2],
            [1, 0],
            [1, 1],
            [1, 2],
        ],
    },
    {
        name: 'V',
        type: 'pentomino',
        cells: [
            [0, 0],
            [1, 0],
            [2, 0],
            [2, 1],
            [2, 2],
        ],
    },
    {
        name: 'W',
        type: 'pentomino',
        cells: [
            [0, 0],
            [1, 0],
            [1, 1],
            [2, 1],
            [2, 2],
        ],
    },
    {
        name: 'X',
        type: 'pentomino',
        cells: [
            [0, 1],
            [1, 0],
            [1, 1],
            [1, 2],
            [2, 1],
        ],
    },
    {
        name: 'Y',
        type: 'pentomino',
        cells: [
            [0, 1],
            [1, 0],
            [1, 1],
            [2, 1],
            [3, 1],
        ],
    },
    {
        name: 'Z',
        type: 'pentomino',
        cells: [
            [0, 0],
            [0, 1],
            [1, 1],
            [2, 1],
            [2, 2],
        ],
    },
];

function rotateCells(cells) {
    const maxR = Math.max(...cells.map(([r]) => r));
    const rot = cells.map(([r, c]) => [c, maxR - r]);
    const minR = Math.min(...rot.map(([r]) => r));
    const minC = Math.min(...rot.map(([, c]) => c));
    return rot.map(([r, c]) => [r - minR, c - minC]);
}
function flipCells(cells) {
    const maxC = Math.max(...cells.map(([, c]) => c));
    return cells.map(([r, c]) => [r, maxC - c]);
}
function normalizeCells(cells) {
    const minR = Math.min(...cells.map(([r]) => r));
    const minC = Math.min(...cells.map(([, c]) => c));
    return cells.map(([r, c]) => [r - minR, c - minC]);
}
export function computePerimeter(cells) {
    const set = new Set(cells.map(([r, c]) => `${r},${c}`));
    let p = 0;
    for (const [r, c] of cells)
        for (const [dr, dc] of [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1],
        ])
            if (!set.has(`${r + dr},${c + dc}`)) p++;
    return p;
}
export function generateVariant(shape) {
    let cells = shape.cells.map(c => [...c]);
    const rots = shape.onlyHorizontal ? 0 : randInt(0, 3);
    for (let i = 0; i < rots; i++) cells = rotateCells(cells);
    if (!shape.onlyHorizontal && Math.random() < 0.5) cells = flipCells(cells);
    cells = normalizeCells(cells);
    return {
        name: shape.name,
        type: shape.type,
        cells,
        area: cells.length,
        perimeter: computePerimeter(cells),
    };
}

// ── Estat de selecció de figures ────────────────────────────
let _sessionUsedNames = new Set();
let _lastShapeType = null;
let _consecTypeCount = 0;

const BASE_PROBS = { tromino: 0.1, tetromino: 0.5, pentomino: 0.4 };

function getAdjustedProbs() {
    const types = ['tromino', 'tetromino', 'pentomino'];
    const available = {};
    for (const t of types) available[t] = SHAPE_LIBRARY.filter(s => s.type === t && !_sessionUsedNames.has(s.name));
    let probs = {};
    for (const t of types) probs[t] = available[t].length > 0 ? BASE_PROBS[t] : 0;
    if (_lastShapeType && probs[_lastShapeType] > 0) {
        const override = _consecTypeCount >= 2 ? 0.1 : 0.8;
        probs[_lastShapeType] = override;
    }
    const total = Object.values(probs).reduce((s, v) => s + v, 0);
    if (total <= 0) {
        _sessionUsedNames.clear();
        for (const t of types) probs[t] = BASE_PROBS[t];
        return probs;
    }
    for (const t of types) probs[t] /= total;
    return probs;
}
function pickType(probs) {
    const r = Math.random();
    let acc = 0;
    for (const [t, p] of Object.entries(probs)) {
        acc += p;
        if (r < acc) return t;
    }
    return Object.keys(probs).find(t => probs[t] > 0);
}
/** Sessió nova: cap figura no s'ha fet servir encara. */
export function reiniciaFigures() {
    _sessionUsedNames = new Set();
    _lastShapeType = null;
    _consecTypeCount = 0;
}
export function pickNextShape() {
    const probs = getAdjustedProbs();
    const type = pickType(probs);
    const pool = SHAPE_LIBRARY.filter(s => s.type === type && !_sessionUsedNames.has(s.name));
    const shape =
        pool.length > 0
            ? pool[randInt(0, pool.length - 1)]
            : SHAPE_LIBRARY.filter(s => s.type === type)[
                  randInt(0, SHAPE_LIBRARY.filter(s => s.type === type).length - 1)
              ];
    _sessionUsedNames.add(shape.name);
    if (shape.type === _lastShapeType) _consecTypeCount++;
    else {
        _lastShapeType = shape.type;
        _consecTypeCount = 1;
    }
    return generateVariant(shape);
}

// ── On van les etiquetes «1 cm»: una cel·la amb dos costats a la vora ──
export function findLabelCell(cells) {
    const set = new Set(cells.map(([r, c]) => `${r},${c}`));
    const exp = (r, c, s) => {
        const n = { T: [r - 1, c], B: [r + 1, c], L: [r, c - 1], R: [r, c + 1] }[s];
        return !set.has(`${n[0]},${n[1]}`);
    };
    for (const [s1, s2] of [
        ['T', 'L'],
        ['T', 'R'],
        ['B', 'L'],
        ['B', 'R'],
    ])
        for (const [r, c] of cells) if (exp(r, c, s1) && exp(r, c, s2)) return { r, c, sides: [s1, s2] };
    for (const [r, c] of cells) {
        const e = ['T', 'B', 'L', 'R'].filter(s => exp(r, c, s));
        if (e.length >= 2) return { r, c, sides: e.slice(0, 2) };
    }
    return null;
}
