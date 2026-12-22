/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/nom-formula.js
 * ROL: El nom, en paraules, d'una fórmula escrita en TeX, per a l'aria-label dels botons que
 *      només porten una fórmula (un lector de pantalla no en llegia res).
 *      nomFormula('\\frac{2x}{x^{2}+1}') → '2x partit per (x elevat a 2 més 1)'
 * Mòdul pur: es prova a tests/nom-formula.test.js.
 * ============================================================================
 */

const SIMBOLS = {
    cdot: ' per ',
    times: ' per ',
    div: ' entre ',
    pm: ' més o menys ',
    lt: ' més petit que ',
    gt: ' més gran que ',
    le: ' més petit o igual que ',
    leq: ' més petit o igual que ',
    ge: ' més gran o igual que ',
    geq: ' més gran o igual que ',
    ne: ' diferent de ',
    neq: ' diferent de ',
    infty: ' infinit ',
    pi: ' pi ',
    lambda: ' lambda ',
    sin: ' sinus de ',
    cos: ' cosinus de ',
    tan: ' tangent de ',
    ln: ' logaritme neperià de ',
    log: ' logaritme de ',
    cup: ' unió ',
    cap: ' intersecció ',
    in: ' pertany a ',
    mathbb: '',
    Rightarrow: ' implica ',
    to: ' tendeix a ',
};

/** L'argument que comença a la posició i: { contingut, fi }. */
function argument(t, i) {
    while (t[i] === ' ') i++;
    if (t[i] !== '{') {
        const m = /^\\[a-zA-Z]+/.exec(t.slice(i));
        const s = m ? m[0] : t[i] || '';
        return { contingut: s, fi: i + s.length };
    }
    let n = 0;
    for (let j = i; j < t.length; j++) {
        if (t[j] === '{') n++;
        else if (t[j] === '}' && --n === 0) return { contingut: t.slice(i + 1, j), fi: j + 1 };
    }
    return { contingut: t.slice(i + 1), fi: t.length };
}

// Entre parèntesis, si no és un sol terme
const agrupa = s => (/^[\p{L}\p{N},.]+$/u.test(s) ? s : `(${s})`);

export function nomFormula(tex) {
    const t = String(tex).replace(/\{,\}/g, ',');
    let s = '';
    for (let i = 0; i < t.length;) {
        const c = t[i];
        if (c === '^' || c === '_') {
            const { contingut, fi } = argument(t, i + 1);
            s += `${c === '^' ? ' elevat a ' : ' '}${agrupa(nomFormula(contingut))} `;
            i = fi;
        } else if (c === '\\') {
            const ordre = (/^\\([a-zA-Z]+)/.exec(t.slice(i)) || [])[1];
            if (!ordre) {
                s += t[i + 1] === '%' ? ' per cent' : ' '; // \, \; \! i \%
                i += 2;
                continue;
            }
            i += ordre.length + 1;
            if (/^[dt]?frac$/.test(ordre)) {
                const a = argument(t, i);
                const b = argument(t, a.fi);
                s += ` ${agrupa(nomFormula(a.contingut))} partit per ${agrupa(nomFormula(b.contingut))} `;
                i = b.fi;
            } else if (ordre === 'sqrt') {
                const a = argument(t, i);
                s += ` arrel quadrada de ${agrupa(nomFormula(a.contingut))} `;
                i = a.fi;
            } else if (ordre === 'widehat' || ordre === 'overline') {
                const a = argument(t, i);
                s += `${nomFormula(a.contingut)} periòdic `;
                i = a.fi;
            } else s += SIMBOLS[ordre] ?? '';
        } else {
            if (c === '-' || c === '−') s += ' menys ';
            else if (c === '+') s += ' més ';
            else if (c === '=') s += ' igual a ';
            else if (c === '<') s += ' més petit que ';
            else if (c === '>') s += ' més gran que ';
            else if (!'{}~'.includes(c)) s += c;
            i++;
        }
    }
    return s
        .replace(/\s+/g, ' ')
        .replace(/\( /g, '(')
        .replace(/ ([),])/g, '$1')
        .trim();
}
