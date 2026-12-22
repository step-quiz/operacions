/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/gots-fitxes/passos.js
 * ROL: Les equacions de «Gots i fitxes», els passos de cadascuna i els seus textos (sense DOM; tests/gots-fitxes.test.js).
 * ============================================================================
 */

import { randInt } from '../utils.js';

// ============================================================
// 1. GENERACIÓ D'EQUACIONS
// ============================================================
export function generateEquation(level) {
    if (level === 1) {
        const a = randInt(2, 4);
        const x = randInt(1, 9);
        return { level: 1, a, x, total: a * x };
    }
    if (level === 2) {
        const a = randInt(2, 4);
        const x = randInt(1, 9);
        const b = randInt(1, 6);
        return { level: 2, a, b, x, c: a * x + b };
    }
    if (level === 3) {
        // ax + b = cx + d amb a-c >= 2 (perquè el pas final no sigui trivial),
        // x ∈ [1,5], b ∈ [1,4]. d = (a-c)*x + b → integer x, b ≠ d.
        const a = randInt(3, 5);
        const c = randInt(1, a - 2);
        const x = randInt(1, 5);
        const b = randInt(1, 4);
        const d = (a - c) * x + b;
        return { level: 3, a, b, c, d, x };
    }
    // level === 4: p(cx + d) + ax + b = total
    let p, cpp, dpp, aOut, bOut, x, total;
    do {
        p = randInt(2, 3);
        cpp = randInt(1, 2); // cups per plate (capat a 2 per limitar el total visual)
        dpp = randInt(1, 4); // chips per plate
        aOut = randInt(0, 2); // cups outside plates
        bOut = randInt(1, 6); // chips outside plates
        x = randInt(1, 4); // x capat a 4 per mantenir total raonable
    } while (p * cpp + aOut < 2); // guard: almenys 2 gots en total
    total = p * (cpp * x + dpp) + aOut * x + bOut;
    return { level: 4, p, c: cpp, d: dpp, a: aOut, b: bOut, x, total };
}

// ============================================================
// 2. PHASE MACHINE (passos de cada pregunta)
// ============================================================
export function determinePhases(eq) {
    if (eq.level === 1) {
        return [
            {
                kind: 'input',
                instruction: `Quantes fitxes hi ha a sota cada got?`,
                expected: eq.x,
                hint: `${eq.total} fitxes repartides entre ${eq.a} gots.`,
            },
        ];
    }
    if (eq.level === 2) {
        return [
            {
                kind: 'input',
                instruction: `Quantes fitxes vols treure de la taula?`,
                expected: eq.b,
                hint: 'Mira quantes fitxes soltes hi ha al costat dels gots. Treu el mateix nombre de cada costat.',
            },
            {
                kind: 'input',
                instruction: `Quantes fitxes hi ha a sota cada got?`,
                expected: eq.x,
                hint: `${eq.c - eq.b} fitxes repartides entre ${eq.a} gots.`,
            },
        ];
    }
    if (eq.level === 3) {
        return [
            {
                kind: 'input',
                instruction: `Quantes fitxes vols treure de la taula?`,
                expected: eq.b,
                hint: 'Mira quantes fitxes soltes hi ha al costat amb més gots. Treu el mateix nombre de cada costat.',
            },
            {
                kind: 'input',
                instruction: `Quantes fitxes hi ha a sota cada got?`,
                expected: eq.x,
                hint: `${eq.d - eq.b} fitxes repartides entre ${eq.a - eq.c} gots.`,
            },
        ];
    }
    // level 4
    const totalCups = eq.p * eq.c + eq.a;
    const totalChips = eq.p * eq.d + eq.b;
    const rhsAfter = eq.total - totalChips;
    // Helper: tria singular/plural i, opcionalment, omet l'element quan n === 0.
    const ng = n => `${n} ${n === 1 ? 'got' : 'gots'}`;
    const nf = n => `${n} ${n === 1 ? 'fitxa' : 'fitxes'}`;
    // Construïm la frase "Observa: ..." amb cura — sense "0 got(s)" ni "fitxa(es)".
    const insidePlates = `${ng(eq.c)} i ${nf(eq.d)}`;
    let outside;
    if (eq.a > 0 && eq.b > 0) outside = `, més ${ng(eq.a)} i ${nf(eq.b)} fora dels plats`;
    else if (eq.a > 0) outside = `, més ${ng(eq.a)} fora dels plats`;
    else if (eq.b > 0) outside = `, més ${nf(eq.b)} fora dels plats`;
    else outside = '';
    const observeText = `Observa: ${eq.p} plats amb ${insidePlates} cada un${outside}. Tot suma ${eq.total} fitxes. Quan ho entenguis, continua.`;
    // Construcció robusta de les pistes (singular/plural i omissió de 0).
    const cupsHint = eq.a > 0 ? `${eq.p} plats × ${ng(eq.c)} + ${ng(eq.a)} fora` : `${eq.p} plats × ${ng(eq.c)}`;
    const chipsHint = eq.b > 0 ? `${eq.p} plats × ${nf(eq.d)} + ${nf(eq.b)} fora` : `${eq.p} plats × ${nf(eq.d)}`;
    return [
        {
            kind: 'observe',
            instruction: observeText,
        },
        {
            kind: 'input',
            instruction: `Expandeix els plats. Quants gots hi ha ara a la taula en total?`,
            expected: totalCups,
            hint: `${cupsHint}.`,
        },
        {
            kind: 'input',
            instruction: `I quantes fitxes soltes hi ha ara en total?`,
            expected: totalChips,
            hint: `${chipsHint}.`,
        },
        {
            kind: 'input',
            instruction: `Quantes fitxes vols treure de la taula?`,
            expected: totalChips,
            hint: 'Mira quantes fitxes soltes hi ha ara en total. Treu el mateix nombre de cada costat.',
        },
        {
            kind: 'input',
            instruction: `Quantes fitxes hi ha a sota cada got?`,
            expected: eq.x,
            hint: `${rhsAfter} fitxes repartides entre ${totalCups} gots.`,
        },
    ];
}

export function getSceneCaption(eq, phaseIdx) {
    if (eq.level === 1) {
        // L1 té una única fase, que ja és la final.
        return `Tenim ${eq.total} fitxes repartides a parts iguals entre els ${eq.a} gots.`;
    }
    if (eq.level === 2) {
        // ph0: estat inicial (b fitxes soltes visibles + a gots amb fitxes amagades).
        // ph1: pas final, ja sense fitxes soltes; queden c-b repartides entre els a gots.
        if (phaseIdx === 0) return `Tenim ${eq.c} fitxes en total, però algunes estan sota els gots.`;
        return `Tenim ${eq.c - eq.b} fitxes repartides a parts iguals entre els ${eq.a} gots.`;
    }
    if (eq.level === 3) {
        // ph0: hi ha gots a tots dos costats; ho descrivim explícitament perquè el dret no es dibuixa.
        // ph1: després d'emparellar gots i retirar fitxes, queden d-b fitxes repartides entre a-c gots.
        if (phaseIdx === 0) {
            const gotStr = eq.c === 1 ? 'got' : 'gots';
            return `A l'altre costat hi ha ${eq.c} ${gotStr} i ${eq.d} fitxes; algunes estan sota els gots.`;
        }
        const cupsLeft = eq.a - eq.c;
        const gotStr = cupsLeft === 1 ? 'got' : 'gots';
        return `Tenim ${eq.d - eq.b} fitxes repartides a parts iguals entre ${cupsLeft === 1 ? "l'únic" : `els ${cupsLeft}`} ${gotStr}.`;
    }
    // level 4
    const totalCups = eq.p * eq.c + eq.a;
    const totalChips = eq.p * eq.d + eq.b;
    const rhsAfter = eq.total - totalChips;
    // ph0..ph3: encara hi ha fitxes soltes a la vista, total = eq.total.
    // ph4: després de retirar fitxes → rhsAfter repartides entre totalCups gots.
    if (phaseIdx <= 3) return `Tenim ${eq.total} fitxes en total, però algunes estan sota els gots.`;
    return `Tenim ${rhsAfter} fitxes repartides a parts iguals entre els ${totalCups} gots.`;
}

function fmtCoef(n, withSpan) {
    const inner = withSpan ? '<span class="eq-var">x</span>' : 'x';
    if (n === 1) return inner;
    if (n === -1) return '−' + inner;
    return `${n}${inner}`;
}

export function buildEquationHTML(eq, phaseIdx) {
    if (eq.level === 1) {
        if (phaseIdx === 0) return `${fmtCoef(eq.a, true)} <span class="eq-sign">=</span> ${eq.total}`;
        return `<span class="eq-var">x</span> <span class="eq-sign">=</span> ${eq.x}`;
    }
    if (eq.level === 2) {
        // ph0: equació original. ph1: després de restar b a cada banda.
        if (phaseIdx === 0) return `${fmtCoef(eq.a, true)} + ${eq.b} <span class="eq-sign">=</span> ${eq.c}`;
        if (phaseIdx === 1) return `${fmtCoef(eq.a, true)} <span class="eq-sign">=</span> ${eq.c - eq.b}`;
        return `<span class="eq-var">x</span> <span class="eq-sign">=</span> ${eq.x}`;
    }
    if (eq.level === 3) {
        // ph0: equació original. ph1: després de restar c·x i b a cada banda.
        if (phaseIdx === 0)
            return `${fmtCoef(eq.a, true)} + ${eq.b} <span class="eq-sign">=</span> ${fmtCoef(eq.c, true)} + ${eq.d}`;
        if (phaseIdx === 1) return `${fmtCoef(eq.a - eq.c, true)} <span class="eq-sign">=</span> ${eq.d - eq.b}`;
        return `<span class="eq-var">x</span> <span class="eq-sign">=</span> ${eq.x}`;
    }
    // level 4 (5 fases: observe, cups-total, chips-total, treure, per-cup)
    const totalCups = eq.p * eq.c + eq.a;
    const totalChips = eq.p * eq.d + eq.b;
    const rhsAfter = eq.total - totalChips;
    if (phaseIdx === 0) {
        const outer =
            eq.a > 0 || eq.b > 0 ? ` + ${eq.a > 0 ? fmtCoef(eq.a, true) + (eq.b > 0 ? ' + ' + eq.b : '') : eq.b}` : '';
        return `${eq.p}<span class="eq-bracket">(${fmtCoef(eq.c, true)} + ${eq.d})</span>${outer} <span class="eq-sign">=</span> ${eq.total}`;
    }
    if (phaseIdx === 1 || phaseIdx === 2) {
        // Forma expandida: p·c·x + p·d + a·x + b = total
        let parts = [];
        parts.push(fmtCoef(eq.p * eq.c, true));
        parts.push(String(eq.p * eq.d));
        if (eq.a > 0) parts.push(fmtCoef(eq.a, true));
        if (eq.b > 0) parts.push(String(eq.b));
        return parts.join(' + ') + ` <span class="eq-sign">=</span> ${eq.total}`;
    }
    if (phaseIdx === 3) {
        // Forma combinada, abans de la sostracció
        return `${fmtCoef(totalCups, true)} + ${totalChips} <span class="eq-sign">=</span> ${eq.total}`;
    }
    if (phaseIdx === 4) {
        // Després de retirar fitxes: pas final (per-cup)
        return `${fmtCoef(totalCups, true)} <span class="eq-sign">=</span> ${rhsAfter}`;
    }
    return `<span class="eq-var">x</span> <span class="eq-sign">=</span> ${eq.x}`;
}

export function formatEquationString(eq) {
    if (eq.level === 1) return `${eq.a}x = ${eq.total}`;
    if (eq.level === 2) return `${eq.a}x + ${eq.b} = ${eq.c}`;
    if (eq.level === 3) return `${eq.a}x + ${eq.b} = ${eq.c}x + ${eq.d}`;
    const outer = (eq.a > 0 ? ` + ${eq.a}x` : '') + (eq.b > 0 ? ` + ${eq.b}` : '');
    return `${eq.p}(${eq.c}x + ${eq.d})${outer} = ${eq.total}`;
}
