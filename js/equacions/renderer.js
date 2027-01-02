/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/equacions/renderer.js
 * ROL: HTML de les equacions d'«Equacions de 1r grau»: els termes de cada costat
 *      (amb els signes entremig).
 * ARQUITECTURA:
 * - Funcions pures: retornen text HTML i no toquen la pàgina (les proven els
 *   tests amb Node, tests/equacions.test.js).
 * - La resolució pas a pas de les equacions (resolucio.html) és a resolucio.js.
 * DEPENDÈNCIES: Cap.
 * ============================================================================
 */

export const Renderer = (() => {
    // ---- RENDER DE TERMES ----
    //
    // renderOneToken(t) → { html, isNegative }
    //   Retorna la representació "absoluta" del terme i si la seva contribució
    //   al costat és negativa. La unió de tokens posa els signes entremig.
    //
    // Tipus de token:
    //   { k:'x', c }              → c·x
    //   { k:'n', v }              → v
    //   { k:'p', c, n }           → c·(x + n)
    //   { k:'_input_x', html }    → [input]·x  (placeholder per a un coeficient)
    //   { k:'_input_n', html }    → [input]    (placeholder per a una constant)
    //   { k:'f', s, a, b, d }     → s·(a·x + b)/d, una fracció apilada (nivells 4 i 5)
    //   { k:'_prod', d, v, x }    → «d · v» en gris: un terme que encara s'ha de multiplicar pel denominador

    function renderOneToken(t) {
        if (t.k === 'x') {
            const isNeg = t.c < 0;
            const a = Math.abs(t.c);
            const inner = a === 1 ? '<span class="eq-var">x</span>' : a + '<span class="eq-var">x</span>';
            return { html: inner, isNegative: isNeg };
        }
        if (t.k === 'n') {
            return { html: String(Math.abs(t.v)), isNegative: t.v < 0 };
        }
        if (t.k === 'p') {
            const isNeg = t.c < 0;
            const a = Math.abs(t.c);
            const outer = a === 1 ? '' : String(a);
            let innerStr;
            if (t.n > 0) innerStr = '<span class="eq-var">x</span> + ' + t.n;
            else if (t.n < 0) innerStr = '<span class="eq-var">x</span> − ' + Math.abs(t.n);
            else innerStr = '<span class="eq-var">x</span>';
            return { html: outer + '(' + innerStr + ')', isNegative: isNeg };
        }
        if (t.k === '_input_x') {
            return { html: t.html + '<span class="eq-var">x</span>', isNegative: false };
        }
        if (t.k === '_input_n') {
            return { html: t.html, isNegative: false };
        }
        if (t.k === 'f') {
            const num = renderTerms(
                t.b === 0
                    ? [{ k: 'x', c: t.a }]
                    : [
                          { k: 'x', c: t.a },
                          { k: 'n', v: t.b },
                      ]
            );
            return {
                html: `<span class="eq-frac"><span class="eq-num">${num}</span><span class="eq-den">${t.d}</span></span>`,
                isNegative: t.s < 0,
            };
        }
        if (t.k === '_prod') {
            // «4 · (−8)»: el terme amb el seu signe, entre parèntesis si és negatiu (com a la pregunta del pas)
            const v = Math.abs(t.v);
            const cos = t.x ? (v === 1 ? '' : v) + '<span class="eq-var">x</span>' : String(v);
            const terme = t.v < 0 ? `(−${cos})` : cos;
            return { html: `<span class="eq-prod">${t.d} · ${terme}</span>`, isNegative: false };
        }
        return { html: '?', isNegative: false };
    }

    function renderTerms(arr) {
        // Filtrem termes nuls (però mai els placeholders ni els parèntesis)
        const filtered = arr.filter(t => {
            if (t.k === 'n') return t.v !== 0;
            if (t.k === 'x') return t.c !== 0;
            return true;
        });
        if (filtered.length === 0) return '0';

        let html = '';
        for (let i = 0; i < filtered.length; i++) {
            const piece = renderOneToken(filtered[i]);
            if (i === 0) {
                html = (piece.isNegative ? '−' : '') + piece.html;
            } else {
                html += (piece.isNegative ? ' − ' : ' + ') + piece.html;
            }
        }
        return html;
    }

    // ---- TEXT PLA ----
    // textTerms(arr) → els termes en text pla («3(x − 2) + 4», «(2x + 1)/3»), per a l'exemple d'errada que va a la
    // Maryam en mode guia (l'analitzador del docent, «Per comentar a classe»). Mateixes regles que renderTerms.
    function textTerms(arr) {
        const net = h => h.replace(/<[^>]+>/g, '');
        const filtered = arr.filter(t => (t.k === 'n' ? t.v !== 0 : t.k === 'x' ? t.c !== 0 : true));
        if (filtered.length === 0) return '0';
        return filtered
            .map((t, i) => {
                let cos, neg;
                if (t.k === 'f') {
                    const num = textTerms(
                        t.b === 0
                            ? [{ k: 'x', c: t.a }]
                            : [
                                  { k: 'x', c: t.a },
                                  { k: 'n', v: t.b },
                              ]
                    );
                    cos = t.b === 0 && t.a > 0 ? `${num}/${t.d}` : `(${num})/${t.d}`;
                    neg = t.s < 0;
                } else {
                    const p = renderOneToken(t);
                    cos = net(p.html);
                    neg = p.isNegative;
                }
                return i === 0 ? (neg ? '−' : '') + cos : (neg ? ' − ' : ' + ') + cos;
            })
            .join('');
    }

    // ---- UNA LÍNIA DE LA PISSARRA ----
    // renderPeces(peces) → l'HTML d'una línia de resolucio.js ({ t, tipus } o { fraccio: [numerador, denominador] }), per a
    // «No sé com començar»
    function renderPeces(peces) {
        return peces
            .map(p => {
                if (p.fraccio) {
                    const [num, den] = p.fraccio.map(renderPeces);
                    return `<span class="eq-frac"><span class="eq-num">${num}</span><span class="eq-den">${den}</span></span>`;
                }
                if (p.tipus === 'igual') return '<span class="eq-sign">=</span>';
                if (p.tipus === 'x') return '<span class="eq-var">x</span>';
                return p.tipus === 'op' || p.t === '·' ? ` ${p.t} ` : p.t;
            })
            .join('');
    }

    return { renderOneToken, renderTerms, renderPeces, textTerms };
})();
