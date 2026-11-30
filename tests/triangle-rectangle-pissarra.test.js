/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/triangle-rectangle-pissarra.test.js
 * ROL: La «Resolució pas a pas» del «Teorema de Pitàgores» (js/triangle-rectangle/resolucio.js, decisió 34): la
 *      bateria comuna (tests/pissarra-activitat.js) amb un model independent, i els canvis de l'activitat
 *      (les lletres de ?hipotenusa=c i l'enllaç «Mira com es resol»).
 * ARQUITECTURA:
 * - Model: els tres costats de cada exercici han de complir h² = v² + o² (enters o √m, comprovat amb enters
 *   exactes); cada fila TeX (text pla de comprova.js textPla) s'avalua amb les lletres substituïdes pel valor
 *   del seu costat: tots els membres separats per «=» són iguals, i els separats per «≈» difereixen menys de
 *   0,005 (l'aproximació amb dues xifres).
 * - Nivell 3: el radicand del resultat no és un quadrat perfecte ni es pot simplificar; les dades amb arrel
 *   només hi surten en aquest nivell, i només aleshores hi ha «Vull més detall».
 * - El triangle: al primer pas, els noms («hipotenusa», «catet»); després, les lletres; a l'últim, el resultat
 *   al lloc del «?».
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, suite, ok, eq, finish, loadModule } = require('./harness');

const w = loadModule(
    ['js/utils.js', 'js/pissarra/formules.js', 'js/pissarra/comprova.js', 'js/triangle-rectangle/resolucio.js'],
    { seed: 20261130 }
);
const { ResolucioTR: R, textPla } = w;
const katex = require(path.join(ROOT, 'vendor/katex-0.16.11/katex.min.js'));
const katexOk = tex =>
    !/katex-error/.test(
        katex.renderToString(tex, { throwOnError: false, strict: 'ignore', trust: c => c.command === '\\htmlData' })
    );

const quadratDe = c => (c.arrel !== undefined ? c.arrel : c.n * c.n);
const esQuadrat = m => Number.isInteger(Math.sqrt(m));
const lliure = m => {
    for (let k = 2; k * k <= m; k++) if (m % (k * k) === 0) return false;
    return true;
};

/** Avalua el text pla d'una expressió amb les lletres dels costats (a, b, c) substituïdes. */
function avalua(expr, valors) {
    const js = expr
        .replace(/«[^»]*»/g, '')
        .replace(/(\d),(\d)/g, '$1.$2')
        .replace(/\^\(/g, '**(')
        .replace(/sqrt\(/g, 'Math.sqrt(')
        .replace(/\b([abc])\b/g, (_, l) => {
            if (!(l in valors)) throw new Error(`la lletra ${l} no és cap costat`);
            return `(${valors[l]})`;
        });
    if (!/^[\d.+\-*/() Mathsqrt]+$/.test(js)) throw new Error(`no s'entén «${expr}»`);
    return Function(`return (${js});`)();
}

suite('1. Els nivells, el registre i l’activitat');
{
    eq('quatre nivells', R.NIVELLS.join(), '1,2,3,4');
    eq('nivell 1: la hipotenusa', R.exercici(1).busca, 'h');
    ok('nivell 2: un catet', ['v', 'o'].includes(R.exercici(2).busca));
    ok('nivell 4: amb context', !!R.exercici(4).context);
    eq('les lletres per defecte: a hipotenusa', JSON.stringify(R.exercici(1).noms), '{"h":"a","v":"b","o":"c"}');
    eq(
        'amb hipotenusa=c: c hipotenusa, a i b catets',
        JSON.stringify(R.exercici(2, { hipotenusa: 'c' }).noms),
        '{"h":"c","v":"a","o":"b"}'
    );
    const activitat = fs.readFileSync(path.join(ROOT, 'js/triangle-rectangle/triangle-rectangle.js'), 'utf8');
    ok(
        'l’activitat hi enllaça («Mira com es resol», amb el nivell i la mateixa opció de les lletres)',
        /resolucio\.html\?activitat=triangle-rectangle&nivell=\$\{nivell\}\$\{HIPOTENUSA_C \? '&hipotenusa=c' : ''\}/.test(
            activitat
        )
    );
    ok('l’activitat llegeix ?hipotenusa=c', /get\('hipotenusa'\) === 'c'/.test(activitat));
    ok(
        'l’activitat ja no té distractors iguals a la resposta (√625, √576)',
        !/distractors: \[[^\]]*(√625|√576)/.test(activitat)
    );
    const html = fs.readFileSync(path.join(ROOT, 'triangle-rectangle.html'), 'utf8');
    ok('la pàgina té l’enllaç #mira-com', /id="mira-com"[^>]*target="_blank"/.test(html));
    const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    ok(
        'index.html ofereix l’opció dels costats',
        /'triangle-rectangle\.html': \[\s*\{ param: 'hipotenusa'/.test(index)
    );
}

suite('2. La pissarra de cada exercici (bateria comuna i model independent)');
{
    const { provaActivitat } = require('./pissarra-activitat');
    const PLURAL = /\b(calculem|fem|tenim|sabem|substituïm|escrivim|aïllem|restem|sumem|dibuixem)\b/i;
    const dolents = { katex: [], plurals: [], pitagores: [], nivell3: [], detall: [], triangle: [], final: [] };
    const anota = (l, t) => l.length < 5 && l.push(t);
    function* exercicis() {
        for (const nivell of R.NIVELLS)
            for (const opcions of [{}, { hipotenusa: 'c' }])
                for (let k = 0; k < 250; k++) {
                    const ex = R.exercici(nivell, opcions);
                    const { h, v, o } = ex.costats;
                    const on = `nivell ${nivell}${opcions.hipotenusa ? ' (c hipotenusa)' : ''}, ${JSON.stringify(ex.costats)}, busca ${ex.busca}`;
                    if (quadratDe(h) !== quadratDe(v) + quadratDe(o)) anota(dolents.pitagores, on);
                    const resultat = quadratDe(ex.costats[ex.busca]);
                    const ambArrel = ['h', 'v', 'o'].some(c => c !== ex.busca && ex.costats[c].arrel !== undefined);
                    if (nivell === 3) {
                        if (ex.costats[ex.busca].arrel !== undefined && (esQuadrat(resultat) || !lliure(resultat)))
                            anota(dolents.nivell3, `${on}: √${resultat}`);
                        if (!ambArrel && esQuadrat(resultat)) anota(dolents.nivell3, `${on}: l’arrel és exacta`);
                    } else if (!esQuadrat(resultat) || ambArrel)
                        anota(dolents.nivell3, `${on}: arrel fora del nivell 3`);
                    const passos = R.passos(ex);
                    const teDetall = passos.some(p => p.teDetall);
                    if (teDetall !== ambArrel) anota(dolents.detall, on);
                    const tots = R.passos(ex, { oberts: new Set(passos.filter(p => p.teDetall).map(p => p.id)) });
                    if (k < 25)
                        for (const ps of [passos, tots])
                            for (const p of ps) {
                                for (const f of p.files.filter(f => f && !f.startsWith('<')))
                                    if (!katexOk(f)) anota(dolents.katex, `${on}: ${f}`);
                                for (const m of p.text.matchAll(/\$([^$]+)\$/g))
                                    if (!katexOk(m[1])) anota(dolents.katex, `${on}: ${m[1]}`);
                                if (PLURAL.test(p.text)) anota(dolents.plurals, `${on}: «${p.text}»`);
                            }
                    // El triangle: primer els noms, després les lletres i, al final, el resultat al lloc del «?»
                    const fila = ex.context ? 1 : 0;
                    const primer = passos[ex.context ? 1 : 0].files[fila];
                    const segon = passos[ex.context ? 2 : 1].files[fila];
                    const ultim = passos[passos.length - 1];
                    const darrer = ultim.files[fila];
                    const lletra = l => new RegExp(`class="pis-tr-lletra[^"]*"[^>]*>${l}<`).test(segon);
                    if (
                        !/>hipotenusa</.test(primer) ||
                        (primer.match(/>catet</g) || []).length !== 2 ||
                        !/>\?</.test(primer) ||
                        !['h', 'v', 'o'].every(c => lletra(ex.noms[c])) ||
                        />\?</.test(darrer) ||
                        !/data-k="[^"]*krs"/.test(darrer) ||
                        !(ultim.copia && Object.keys(ultim.copia).some(k => /krs$/.test(k)))
                    )
                        anota(dolents.triangle, on);
                    // L'última línia: ressaltada, i el valor és el del costat que es busca
                    const fi = ultim.files
                        .map((f, i) => [f, i])
                        .filter(([f]) => f)
                        .pop();
                    const valorFinal = Number(
                        textPla(fi[0])
                            .split(/[=≈]/)
                            .pop()
                            .replace(/«[^»]*»/g, '')
                            .replace(',', '.')
                    );
                    if (!/\bfinal\b/.test(ultim.classes[fi[1]]) || Math.abs(valorFinal - Math.sqrt(resultat)) > 0.005)
                        anota(dolents.final, `${on}: ${textPla(fi[0])}`);
                    yield { on, passos, vista: ({ oberts }) => R.passos(ex, { oberts }), files: R.files(ex), ex };
                }
    }
    function veritat(fila, item) {
        if (fila.startsWith('<')) return '';
        const t = textPla(fila);
        const { costats, noms } = item.ex;
        const valors = {};
        for (const c of ['h', 'v', 'o']) valors[noms[c]] = Math.sqrt(quadratDe(costats[c]));
        try {
            const iguals = t.split('≈');
            if (iguals.length > 2) return `${t}: massa «≈»`;
            const grups = iguals.map(g => g.split('=').map(p => avalua(p, valors)));
            for (const g of grups)
                if (g.some(z => Math.abs(z - g[0]) > 1e-9)) return `${t} no és cert (${JSON.stringify(valors)})`;
            if (grups.length === 2) {
                if (Math.abs(grups[0][0] - grups[1][0]) >= 0.005) return `${t}: l’aproximació no quadra`;
                if (Math.abs(grups[0][0] - grups[1][0]) < 1e-12) return `${t}: «≈» entre dos valors iguals`;
            }
        } catch (e) {
            return `${t}: ${e.message}`;
        }
        return '';
    }
    provaActivitat('triangle-rectangle', {
        exercicis: exercicis(),
        eines: w,
        text: true,
        veritat,
        maxPeces: 5,
        minExercicis: 2000,
    });
    const llista = l => l.join('\n      → ');
    ok('els tres costats de cada exercici compleixen el teorema', !dolents.pitagores.length, llista(dolents.pitagores));
    ok(
        'nivell 3: arrels no exactes que no es poden simplificar; als altres nivells, cap arrel',
        !dolents.nivell3.length,
        llista(dolents.nivell3)
    );
    ok('«Vull més detall» només amb una dada amb arrel', !dolents.detall.length, llista(dolents.detall));
    ok('KaTeX dibuixa les files i les fórmules de les frases', !dolents.katex.length, llista(dolents.katex));
    ok('les frases són en segona persona', !dolents.plurals.length, llista(dolents.plurals));
    ok(
        'el triangle: els noms, després les lletres i, al final, el resultat al lloc del «?»',
        !dolents.triangle.length,
        llista(dolents.triangle)
    );
    ok('l’última línia, ressaltada i amb el valor del costat', !dolents.final.length, llista(dolents.final));
}

suite('3. El model no s’ho empassa tot');
{
    ok('a^(2)=6^(2)+8^(2) amb a = 10', avalua('a^(2)', { a: 10 }) === avalua('6^(2)+8^(2)', {}));
    ok('… i no amb a = 11', avalua('a^(2)', { a: 11 }) !== avalua('6^(2)+8^(2)', {}));
    ok('sqrt(29) ≈ 5,39', Math.abs(avalua('sqrt(29)', {}) - avalua('5,39', {})) < 0.005);
    ok('… i no ≈ 5,4', Math.abs(avalua('sqrt(29)', {}) - avalua('5,4', {})) >= 0.005);
}

finish('TESTS DE LA PISSARRA DEL TEOREMA DE PITÀGORES');
