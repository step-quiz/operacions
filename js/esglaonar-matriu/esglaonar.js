/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/esglaonar-matriu/esglaonar.js
 * ROL: Les matemàtiques d'«Esglaonar una matriu»: quin és el pas que toca i quan s'ha acabat.
 * ARQUITECTURA:
 * - El pas es busca SEMPRE mirant la matriu d'ara, no comptant passos: si l'alumne permuta
 *   files a mig fer, el que toca pot tornar a ser d'una columna que ja era feta.
 * - Una matriu té 3 files i 3 o 4 columnes; la quarta (els termes independents) no té pivots.
 * - Mòdul pur: sense DOM, es prova amb tests/esglaonar-matriu.test.js.
 * DEPENDÈNCIES: Cap.
 * ============================================================================
 */

/** Columnes on hi pot haver un pivot (la dels termes independents no compta). */
export const COLS_PIVOT = 3;

/**
 * El pas que toca, o null si la matriu ja està esglaonada:
 *   { pRow, tRow, col, permuta: false }  fer un zero a (tRow, col) amb la fila del pivot, pRow
 *   { pRow, tRow, col, permuta: true }   el pivot (pRow, col) és 0 i més avall no: cal permutar
 */
export function seguentPas(m) {
    let col = 0;
    for (let r = 0; r < m.length - 1; r++) {
        while (col < COLS_PIVOT && m.slice(r).every(fila => fila[col] === 0)) col++;
        if (col === COLS_PIVOT) return null;
        for (let i = r + 1; i < m.length; i++) {
            if (m[i][col] !== 0) return { pRow: r, tRow: i, col, permuta: m[r][col] === 0 };
        }
        col++;
    }
    return null;
}

/** La fila `tRow` després de l'operació Fi → a·Fj + b·Fi (Fj, la del pivot; Fi, la que canvia). */
export function combina(m, { pRow, tRow }, a, b) {
    return m[tRow].map((v, j) => a * m[pRow][j] + b * v);
}

/** Una matriu a l'atzar de 3 files i `cols` columnes, amb la primera columna sense zeros. */
export function novaMatriu(cols) {
    const getInt = (canBeZero = true) => {
        if (canBeZero && Math.random() < 0.1) return 0;
        let v = 0;
        while (v === 0) v = Math.floor(Math.random() * 17) - 8;
        return v;
    };
    let m = [];
    let success = false;
    let attempts = 0;
    while (!success && attempts < 200) {
        attempts++;
        m = [];
        m.push([getInt(false), getInt(), getInt(), getInt()].slice(0, cols));
        m.push([getInt(false), getInt(), getInt(), getInt()].slice(0, cols));
        let r3 = [];
        const scenario = Math.random();
        if (cols === 4) {
            if (scenario < 0.125) {
                const c1 = getInt(false),
                    c2 = getInt(false);
                for (let j = 0; j < cols; j++) r3.push(c1 * m[0][j] + c2 * m[1][j]);
            } else if (scenario < 0.25) {
                const c1 = getInt(false),
                    c2 = getInt(false);
                for (let j = 0; j < cols; j++) r3.push(c1 * m[0][j] + c2 * m[1][j]);
                r3[cols - 1] += Math.random() < 0.5 ? 2 : -2;
            } else {
                r3 = [getInt(false), getInt(), getInt(), getInt()].slice(0, cols);
            }
        } else {
            r3 = [getInt(false), getInt(), getInt()].slice(0, cols);
        }
        m.push(r3);
        success = m.every(row => row.every(v => Math.abs(v) <= 18)) && m[2][0] !== 0;
    }
    return m;
}
