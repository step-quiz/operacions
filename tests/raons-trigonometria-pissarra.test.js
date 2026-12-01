/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/raons-trigonometria-pissarra.test.js
 * ROL: La «Resolució pas a pas» de «Trigonometria: valors exactes» (js/raons-trigonometria/resolucio.js, decisió 52):
 *      la bateria comuna (tests/pissarra-activitat.js) amb un model independent, les figures (els triangles i el
 *      cercle unitat), les frases que demana el David i l'activitat («no existeix», «Mira com es resol»).
 * ARQUITECTURA:
 * - Model: cada fila TeX (text pla de comprova.js textPla) s'avalua aquí: sin α, cos α (Math.sin, Math.cos en
 *   graus, arrodonits a 0 vora 0) i tan α = sin α / cos α (±Infinity si cos α = 0); tots els membres separats per
 *   «=» són iguals. Les files de Pitàgores (h² = 2² − 1² = 3 ⇒ h = √3) i de l'angle de referència
 *   (180° − 120° = 60°) es comproven a part; «tan 90° no existeix» només val si cos α = 0.
 * - L'última fila: la funció i l'angle de l'exercici, amb el valor o «no existeix», ressaltada.
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, suite, ok, eq, finish, loadModule } = require('./harness');

const w = loadModule(
    ['js/utils.js', 'js/pissarra/formules.js', 'js/pissarra/comprova.js', 'js/raons-trigonometria/resolucio.js'],
    { seed: 20261201 }
);
const { ResolucioRT: R, textPla } = w;
const katex = require(path.join(ROOT, 'vendor/katex-0.16.11/katex.min.js'));
const katexOk = tex =>
    !/katex-error/.test(
        katex.renderToString(tex, { throwOnError: false, strict: 'ignore', trust: c => c.command === '\\htmlData' })
    );

const net = x => (Math.abs(x) < 1e-12 ? 0 : x);
const S = a => net(Math.sin((a * Math.PI) / 180));
const C = a => net(Math.cos((a * Math.PI) / 180));
const T = a => S(a) / C(a); // ±Infinity a 90° i 270°
/** Una expressió en text pla (sin30^(°), ((sqrt(3))/(2)), 180^(°)…) → valor. */
function val(t) {
    const js = t
        .replace(/(sin|cos|tan)(\d+)\^\(°\)/g, (_, f, a) => `${f[0].toUpperCase()}(${a})`)
        .replace(/\^\(°\)/g, '')
        .replace(/\^\(/g, '**(')
        .replace(/sqrt\(/g, 'Math.sqrt(');
    if (!/^[\d.+\-*/() MathsqrtSCT]+$/.test(js)) throw new Error(`no s'entén «${t}» (${js})`);
    return Function('S', 'C', 'T', `return (${js});`)(S, C, T);
}
const igual = (a, b) => (Number.isFinite(a) || Number.isFinite(b) ? Math.abs(a - b) < 1e-9 : a === b);

suite('1. Els nivells i l’activitat');
{
    eq('tres nivells', R.NIVELLS.join(), '1,2,3');
    const angles = n => [...new Set(Array.from({ length: 400 }, () => R.exercici(n).angle))].sort((a, b) => a - b);
    eq('nivell 1: el primer quadrant', angles(1).join(), '30,45,60');
    eq('nivell 2: els eixos', angles(2).join(), '0,90,180,270');
    eq('nivell 3: els altres quadrants', angles(3).join(), '120,135,150,210,225,240,300,315,330');
    const act = fs.readFileSync(path.join(ROOT, 'js/trigonometria/raons-trigonometria.js'), 'utf8');
    ok(
        'l’activitat hi enllaça («Mira com es resol»)',
        /resolucio\.html\?activitat=raons-trigonometria&nivell=\$\{n\}/.test(act)
    );
    ok('l’activitat diu «no existeix», no ∞ (C4)', /undef: 'no existeix'/.test(act) && !act.includes('∞'));
    const html = fs.readFileSync(path.join(ROOT, 'raons-trigonometria.html'), 'utf8');
    ok('la pàgina té l’enllaç #mira-com', /id="mira-com"/.test(html));
}

suite('2. La pissarra de cada exercici (bateria comuna i model independent)');
{
    const { provaActivitat } = require('./pissarra-activitat');
    const PLURAL = /\b(calculem|fem|tenim|sabem|mirem|dibuixem|racionalitzem|busquem)\b/i;
    const dolents = { katex: [], plurals: [], final: [], figures: [], frases: [] };
    const anota = (l, t) => l.length < 5 && l.push(t);
    /** Els passos amb tots els detalls oberts (també els de dins dels detalls). */
    function oberts(ex) {
        let ps = R.passos(ex);
        const o = new Set();
        for (let i = 0; i < 4; i++) {
            ps.filter(p => p.teDetall).forEach(p => o.add(p.id));
            ps = R.passos(ex, { oberts: o });
        }
        return ps;
    }
    function* exercicis() {
        for (const nivell of R.NIVELLS)
            for (let k = 0; k < 400; k++) {
                const ex = R.exercici(nivell);
                const passos = R.passos(ex);
                const tots = oberts(ex);
                const on = `nivell ${nivell}, ${JSON.stringify(ex)}`;
                const html = ps => ps.flatMap(p => p.files.filter(z => z && z.startsWith('<'))).join('');
                if (k < 40)
                    for (const ps of [passos, tots])
                        for (const p of ps) {
                            for (const f of p.files.filter(z => z && !z.startsWith('<')))
                                if (!katexOk(f)) anota(dolents.katex, `${on}: ${f}`);
                            for (const m of p.text.matchAll(/\$([^$]+)\$/g))
                                if (!katexOk(m[1])) anota(dolents.katex, `${on}: ${m[1]}`);
                            if (PLURAL.test(p.text)) anota(dolents.plurals, `${on}: «${p.text}»`);
                        }
                // Les figures: el triangle només al detall del primer quadrant (T1/T2 i diàleg; la tangent no en
                // té: és sin / cos, amb els dos valors a la frase); el cercle unitat als eixos i als altres
                // quadrants, ja al pas tancat (C1)
                const tri = /pis-rt-tri/;
                const cer = /pis-rt-cercle/;
                if (nivell === 1 && (tri.test(html(passos)) || (ex.fn !== 'tan' && !tri.test(html(tots)))))
                    anota(dolents.figures, `${on}: el triangle`);
                if (nivell > 1 && !cer.test(html(passos))) anota(dolents.figures, `${on}: el cercle`);
                if (nivell === 3 && !/pis-rt-signe/.test(html(passos))) anota(dolents.figures, `${on}: els signes`);
                // Les frases: un catet és més curt que la hipotenusa (D1); el signe, entre −1 i 1, una sola vegada
                const textos = tots.map(p => p.text).join(' ');
                if (nivell === 1 && ex.fn !== 'tan' && !/més curt que la hipotenusa/.test(textos))
                    anota(dolents.frases, `${on}: sense «més curt»`);
                const n = (textos.match(/entre \$-1\$ i \$1\$/g) || []).length;
                if (n !== (nivell === 3 ? 1 : 0)) anota(dolents.frases, `${on}: «entre −1 i 1» ${n} vegades`);
                // L'última fila: la funció i l'angle de l'exercici, ressaltada
                const ul = passos[passos.length - 1];
                const fi = ul.files
                    .map((f, i) => [f, i])
                    .filter(([f]) => f && !f.startsWith('<'))
                    .pop();
                const t = textPla(fi[0]);
                const cap = `${ex.fn}${ex.angle}^(°)`;
                const noEx = ex.fn === 'tan' && C(ex.angle) === 0;
                if (
                    !/\bfinal\b/.test(ul.classes[fi[1]]) ||
                    (noEx ? t !== `${cap}«noexisteix»` : !new RegExp(`^${cap.replace(/[()^]/g, '\\$&')}=.+$`).test(t))
                )
                    anota(dolents.final, `${on}: ${t}`);
                yield { on, passos, vista: ({ oberts: o }) => R.passos(ex, { oberts: o }), files: R.files(ex), ex };
            }
    }
    function veritat(fila) {
        if (fila.startsWith('<')) return '';
        const t = textPla(fila).replace(/«(catetoposat|catetcontigu|hipotenusa)»/g, 'Q');
        try {
            // Pitàgores: h^(2)=2^(2)-1^(2)=3⇒h=sqrt(3)
            const pit = /^([hd])\^\(2\)=(.+)⇒\1=(.+)$/.exec(t);
            if (pit) {
                const vs = pit[2].split('=').map(val);
                const x = val(pit[3]);
                return vs.every(v => igual(v, vs[0])) && igual(x * x, vs[0]) ? '' : `${t}: Pitàgores no quadra`;
            }
            // «no existeix»: només la tangent d'un angle amb cos α = 0
            const no = /^tan(\d+)\^\(°\)«noexisteix»$/.exec(t);
            if (no) return C(Number(no[1])) === 0 ? '' : `${t}: sí que existeix`;
            if (t.includes('«')) return `${t}: no s'entén`;
            // Una expressió sola (sin30^(°)): res a comprovar; si no, tots els membres són iguals
            const vs = t
                .split('=')
                .filter(z => z !== 'Q' && !/^\(\(Q\)\/\(Q\)\)$/.test(z))
                .map(val);
            return vs.every(v => igual(v, vs[0])) ? '' : `${t} no és cert (${vs.join(' | ')})`;
        } catch (e) {
            return `${t}: ${e.message}`;
        }
    }
    provaActivitat('raons-trigonometria', {
        exercicis: exercicis(),
        eines: w,
        text: true,
        veritat,
        maxPeces: 6,
        minExercicis: 1200,
    });
    const llista = l => l.join('\n      → ');
    ok('KaTeX dibuixa les files i les fórmules de les frases', !dolents.katex.length, llista(dolents.katex));
    ok('les frases són en segona persona', !dolents.plurals.length, llista(dolents.plurals));
    ok(
        'les figures: el triangle al detall del 1r quadrant; el cercle (i els signes) als altres',
        !dolents.figures.length,
        llista(dolents.figures)
    );
    ok('«més curt que la hipotenusa» i «entre −1 i 1» (D1)', !dolents.frases.length, llista(dolents.frases));
    ok('l’última fila, ressaltada: el valor o «no existeix»', !dolents.final.length, llista(dolents.final));
}

suite('3. Tots els angles i totes les funcions: el valor final és el bo');
{
    const dolents = [];
    for (const angle of [30, 45, 60, 0, 90, 180, 270, 120, 135, 150, 210, 225, 240, 300, 315, 330])
        for (const fn of ['sin', 'cos', 'tan']) {
            const nivell = [30, 45, 60].includes(angle) ? 1 : [0, 90, 180, 270].includes(angle) ? 2 : 3;
            const ps = R.passos({ nivell, fn, angle });
            const t = textPla(ps[ps.length - 1].files.filter(z => z && !z.startsWith('<')).pop());
            const esperat = { sin: S, cos: C, tan: T }[fn](angle);
            const bo = Number.isFinite(esperat) ? igual(val(t.split('=').pop()), esperat) : /«noexisteix»$/.test(t);
            if (!bo) dolents.push(`${fn} ${angle}°: ${t}`);
        }
    ok('els 48 casos', !dolents.length, dolents.join('\n      → '));
}

suite('4. El model no s’ho empassa tot');
{
    ok('sin30^(°) = 1/2', igual(val('sin30^(°)'), val('((1)/(2))')));
    ok('… i cos30^(°) no', !igual(val('cos30^(°)'), val('((1)/(2))')));
    ok('tan90^(°) = 1/0', igual(val('tan90^(°)'), val('((1)/(0))')));
    ok('180^(°)-120^(°) = 60^(°)', igual(val('180^(°)-120^(°)'), 60));
}

finish('TESTS DE LA PISSARRA DE TRIGONOMETRIA');
