/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/equacions.test.js
 * ROL: Tests d'«Equacions de 1r grau» (js/equacions/math-engine.js i renderer.js).
 * ARQUITECTURA:
 * - 1. Empremta: 7.200 equacions generades amb llavor (tots els nivells, amb i
 *   sense ?lefttoright=1, sessions de 5 i de 10), amb els seus passos i l'HTML
 *   de cada línia. Si canvia, canvien les preguntes de les sessions fixes o com
 *   es veuen les equacions: només s'ha d'actualitzar si el canvi és volgut (i
 *   s'explica al costat de la constant).
 * - 1b. Cap equació sense una sola solució entera.
 * - 2. «Resolució pas a pas» (resolucio.html, js/equacions/resolucio.js): sobre
 *   milers d'equacions dels nivells 1, 2 i 3, el guió de la pissarra passa la
 *   bateria comuna (tests/pissarra-activitat.js): el guió passa la revisió
 *   (js/pissarra/comprova.js), cada pas mou alguna peça i poques, cada línia que es
 *   veu és una equació amb la mateixa solució (recalculada aquí, amb aritmètica
 *   exacta) i el detall a demanda compleix la seva regla a totes les vistes (cada
 *   pas obert i tots oberts). I KaTeX dibuixa totes les fórmules, les frases són en
 *   segona persona i l'últim pas té el resultat ressaltat.
 * ÚS: node tests/equacions.test.js
 * ============================================================================
 */
'use strict';
const path = require('path');
const { ROOT, suite, ok, eq, finish, loadModule } = require('./harness');
const { provaActivitat } = require('./pissarra-activitat');

// e12f22f1 era l'empremta del codi d'abans de moure'l (27/10/2026). El mateix dia es va corregir el mode sense
// nivell, que de tant en tant generava equacions sense una sola solució («3x + 4 = 3x + 4»): de 60.000
// preguntes sembrades una a una (com a les sessions fixes), només van canviar les 335 que eren així.
const EMPREMTA = '98bae53';
// Els errors de signe del mode guia (js/guia.js) són nous i porten etiqueta: no entren a l'empremta.
function sensePropis(pas) {
    if (!pas.errors) return pas;
    const { errors, ...resta } = pas;
    const vells = errors.filter(e => !e[2]);
    return vells.length ? { ...resta, errors: vells } : resta;
}

// ─────────────────────────────────────────────────────────────────────────────
suite('1. Empremta de les equacions (sessions fixes i aspecte, sense canvis)');
{
    let h = 2166136261 >>> 0;
    const mix = s => {
        for (let i = 0; i < s.length; i++) {
            h ^= s.charCodeAt(i);
            h = Math.imul(h, 16777619) >>> 0;
        }
    };
    let n = 0;
    for (const nivell of [0, 1, 2, 3])
        for (const leftToRight of [false, true])
            for (const totalOperations of [5, 10]) {
                const seed = 1000 + nivell * 10 + (leftToRight ? 1 : 0) + totalOperations;
                const w = loadModule(['js/utils.js', 'js/equacions/math-engine.js', 'js/equacions/renderer.js'], {
                    seed,
                });
                const { MathEngine, Renderer } = w;
                for (let rep = 0; rep < 60; rep++)
                    for (let op = 0; op < totalOperations; op++) {
                        const e = MathEngine.generateEquation(op, { nivell, leftToRight, totalOperations });
                        const st = MathEngine.determineSteps(e);
                        mix(JSON.stringify(e));
                        mix(JSON.stringify(st.map(sensePropis))); // sense els errors del mode guia (etiquetats): les equacions no canvien
                        mix(Renderer.renderTerms(e.dispLeft) + '|' + Renderer.renderTerms(e.dispRight));
                        for (const s of st)
                            mix(Renderer.renderTerms(s.dispLeftAfter) + '=' + Renderer.renderTerms(s.dispRightAfter));
                        n++;
                    }
            }
    eq(`${n} equacions: l'empremta de sempre (les sessions fixes no canvien)`, h.toString(16), EMPREMTA);
}

// ─────────────────────────────────────────────────────────────────────────────
suite('1b. Totes les equacions tenen una sola solució, entera');
{
    const w = loadModule(['js/utils.js', 'js/equacions/math-engine.js'], { seed: 777 });
    const dolentes = [];
    for (const nivell of [0, 1, 2, 3])
        for (let k = 0; k < 3000; k++) {
            const e = w.MathEngine.generateEquation(k % 10, { nivell, totalOperations: 10 });
            const ok1 = e.leftA !== e.rightC && Number.isInteger(e.xSol) && e.xSol !== 0;
            const ok2 = (e.leftA - e.rightC) * e.xSol + e.leftB === e.rightD;
            if ((!ok1 || !ok2) && dolentes.length < 5) dolentes.push(`nivell ${nivell}: ${JSON.stringify(e)}`);
        }
    ok(
        '12.000 equacions: el coeficient de la x no s’anul·la i la solució és la que diu',
        !dolentes.length,
        dolentes.join('\n      → ')
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Aritmètica exacta (fraccions amb BigInt) per comprovar les línies sense fer servir el codi que es prova
const gcd = (a, b) => {
    a = a < 0n ? -a : a;
    b = b < 0n ? -b : b;
    while (b) [a, b] = [b, a % b];
    return a;
};
function Q(n, d = 1n) {
    n = BigInt(n);
    d = BigInt(d);
    if (d < 0n) [n, d] = [-n, -d];
    const g = gcd(n, d) || 1n;
    return { n: n / g, d: d / g };
}
const suma = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
const resta = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
const producte = (a, b) => Q(a.n * b.n, a.d * b.d);
const quocient = (a, b) => Q(a.n * b.d, a.d * b.n);
/** Valor d'un costat en text pla («3(x-2)+4x-1», també «(-3)·x», «-20:4»), amb x = un valor exacte. */
function avalua(text, x) {
    let i = 0;
    function primari() {
        if (text[i] === '(') {
            i++;
            const v = expressio();
            i++; // «)»
            return v;
        }
        if (text[i] === 'x') {
            i++;
            return x;
        }
        const m = /^\d+/.exec(text.slice(i));
        if (!m) throw new Error(`no s'entén «${text.slice(i)}» a ${text}`);
        i += m[0].length;
        return Q(m[0]);
    }
    function terme() {
        let v = primari();
        for (;;) {
            if (text[i] === '·' || text[i] === '*') {
                i++;
                v = producte(v, primari());
            } else if (text[i] === ':' || text[i] === '/') {
                // «:» i, de les fraccions dels nivells 4 i 5 (\dfrac al text pla), «/»
                i++;
                v = quocient(v, primari());
            } else if (text[i] === '(' || text[i] === 'x')
                v = producte(v, primari()); // implícit: 3x, 3(x-2)
            else return v;
        }
    }
    function expressio() {
        let v = text[i] === '-' ? (i++, producte(Q(-1), terme())) : terme();
        while (text[i] === '+' || text[i] === '-') {
            const c = text[i++];
            const w = terme();
            v = c === '+' ? suma(v, w) : resta(v, w);
        }
        return v;
    }
    const v = expressio();
    if (i !== text.length) throw new Error(`sobra «${text.slice(i)}» a ${text}`);
    return v;
}
/** La solució d'una línia «costat = costat» (lineal: es comprova en un tercer punt), o null. */
function solucio(linia) {
    const [esq, dre] = linia.split('=');
    const f = x => resta(avalua(esq, x), avalua(dre, x));
    const b = f(Q(0)),
        a = resta(f(Q(1)), b);
    const c = f(Q(7));
    const lineal = suma(producte(a, Q(7)), b);
    if (c.n !== lineal.n || c.d !== lineal.d) throw new Error(`no és lineal: ${linia}`);
    return a.n === 0n ? null : quocient(producte(b, Q(-1)), a);
}

// ─────────────────────────────────────────────────────────────────────────────
suite('1c. Nivells 4 i 5: equacions amb un denominador (decisió 54, A1)');
{
    /** Els termes d'un costat en text pla (fracció s·(a·x + b)/d → «-(1x-8):4»), per avaluar-los amb avalua(). */
    const text = arr =>
        arr
            .map((t, i) => {
                const signe = (neg, cos) => (neg ? '-' : i ? '+' : '') + cos;
                if (t.k === 'x') return signe(t.c < 0, `${Math.abs(t.c)}x`);
                if (t.k === 'n') return signe(t.v < 0, `${Math.abs(t.v)}`);
                if (t.k === 'p') return signe(t.c < 0, `${Math.abs(t.c)}(x${t.n < 0 ? '-' : '+'}${Math.abs(t.n)})`);
                if (t.k === 'f') return signe(t.s < 0, `(${t.a}x${t.b < 0 ? '-' : '+'}${Math.abs(t.b)}):${t.d}`);
                throw new Error('terme desconegut ' + t.k);
            })
            .join('');
    const w = loadModule(['js/utils.js', 'js/equacions/math-engine.js', 'js/equacions/renderer.js'], { seed: 4545 });
    const { MathEngine, Renderer } = w;
    const dolentes = [];
    const apunta = m => dolentes.length < 6 && dolentes.push(m);
    const amb = { 4: 0, 5: 0 };
    let passosMenys = 0,
        diagnosis = 0;
    for (const nivell of [4, 5])
        for (let k = 0; k < 2500; k++) {
            const e = MathEngine.generateEquation(0, { nivell, pur: true });
            const on = `nivell ${nivell}: ${text(e.dispLeft)}=${text(e.dispRight)}`;
            const frac = e.dispLeft.find(t => t.k === 'f');
            if (!frac) {
                apunta(`${on}: no hi ha cap fracció`);
                continue;
            }
            amb[nivell]++;
            if ((nivell === 4) !== frac.s > 0) apunta(`${on}: el signe de davant de la fracció no és el del nivell`);
            if (nivell === 5 && frac.a !== 1) apunta(`${on}: al nivell 5 el numerador és x + b`);
            const sol = solucio(`${text(e.dispLeft)}=${text(e.dispRight)}`);
            if (!sol || sol.d !== 1n || sol.n !== BigInt(e.xSol)) apunta(`${on}: la solució no és ${e.xSol}`);
            if ((e.leftA - e.rightC) * e.xSol + e.leftB !== e.rightD) apunta(`${on}: la forma canònica no hi lliga`);
            const st = MathEngine.determineSteps(e);
            const den = st.filter(p => p.type === 'clear_den');
            const termes = e.dispLeft.filter(t => t.k !== 'f').length + e.dispRight.length;
            if (den.length !== termes || st.slice(0, den.length).some(p => p.type !== 'clear_den'))
                apunta(`${on}: un pas de treure el denominador per terme, al principi`);
            const valors = [...e.dispLeft.filter(t => t.k !== 'f'), ...e.dispRight].map(t => t.v);
            den.forEach((p, i) => {
                if (p.answer !== valors[i] * frac.d) apunta(`${on}: el pas ${i + 1} no és ${valors[i]} · ${frac.d}`);
                if (p.hintLeft.concat(p.hintRight).filter(t => t.k === '_in').length !== 1)
                    apunta(`${on}: el pas ${i + 1} no té una sola casella`);
                for (const [v, m] of p.errors) {
                    diagnosis++;
                    if (v === p.answer || !m) apunta(`${on}: un error típic és la resposta bona (${v})`);
                }
            });
            // Cada línia que s'escriu (no les parcials, amb «d · v» encara per fer) té la mateixa solució
            st.forEach((p, i) => {
                const parcial = p.type === 'clear_den' && st[i + 1] && st[i + 1].type === 'clear_den';
                if (parcial) return;
                const l = `${text(p.dispLeftAfter)}=${text(p.dispRightAfter)}`;
                const s2 = solucio(l);
                if (!s2 || s2.n !== BigInt(e.xSol) || s2.d !== 1n) apunta(`${on}: la línia ${l} no té la solució`);
            });
            if (nivell === 5) {
                const treu = st.find(p => p.type === 'distribute_left');
                if (!treu || treu.distOuter !== -1 || !/el menys/.test(treu.instruction))
                    apunta(`${on}: falta el pas de treure el parèntesi amb el menys`);
                else passosMenys++;
            }
            const html = Renderer.renderTerms(e.dispLeft);
            if (!/class="eq-frac"/.test(html) || !html.includes(`<span class="eq-den">${frac.d}</span>`))
                apunta(`${on}: la fracció no es dibuixa apilada`);
        }
    ok(
        '5.000 equacions dels nivells 4 i 5, totes amb una fracció i el signe del seu nivell',
        amb[4] === 2500 && amb[5] === 2500,
        JSON.stringify(amb)
    );
    ok(
        'la solució és entera i la que diu; un pas per terme multiplicat, al principi, amb una casella; cada línia té la mateixa solució; al nivell 5 el parèntesi es treu en un pas propi; la fracció, apilada',
        !dolentes.length,
        dolentes.join('\n      → ')
    );
    ok(`els errors típics (${diagnosis}) no són mai la resposta bona`, diagnosis > 5000);
    eq('totes les equacions del nivell 5 treuen el parèntesi', passosMenys, 2500);
    // Les sessions de l'activitat (sense «pur») barregen una part dels nivells d'abans
    const mix = { 4: 0, 5: 0 };
    for (const nivell of [4, 5])
        for (let k = 0; k < 1000; k++)
            if (MathEngine.generateEquation(0, { nivell }).dispLeft.some(t => t.k === 'f')) mix[nivell]++;
    ok(
        `a l'activitat, els nivells 4 i 5 tenen sobretot fraccions i una part de repàs (${mix[4]} i ${mix[5]} de 1.000)`,
        mix[4] > 600 && mix[4] < 800 && mix[5] > 750 && mix[5] < 950
    );
}

suite('2. Resolució pas a pas (resolucio.html): el guió de cada equació');
{
    const katex = require(path.join(ROOT, 'vendor/katex-0.16.47/katex.min.js'));
    const w = loadModule(
        [
            'js/utils.js',
            'js/equacions/math-engine.js',
            'js/pissarra/formules.js',
            'js/pissarra/comprova.js',
            'js/equacions/resolucio.js',
        ],
        { seed: 20261115 }
    );
    const { Resolucio, textPla } = w;
    const PLURAL = /\b(calculem|fem|tenim|sabem|passem|sumem|restem|dividim|multipliquem|aïllem|resolem)\b/i;
    const errorsKatex = [],
        plurals = [],
        senseFinal = [];
    const anota = (llista, t) => llista.length < 5 && llista.push(t);
    let revisades = 0;
    // KaTeX ha de dibuixar cada fórmula (files i textos) dels primers exercicis, tancats i amb tot el detall
    const revisa = (passos, on) => {
        const formules = new Set();
        for (const p of passos) {
            p.files.filter(Boolean).forEach(f => formules.add(f));
            for (const m of p.text.matchAll(/\$([^$]+)\$/g)) formules.add(m[1]);
            if (PLURAL.test(p.text)) anota(plurals, `${on}: «${p.text}»`);
        }
        for (const f of formules) {
            const html = katex.renderToString(f, {
                throwOnError: false,
                strict: 'ignore',
                trust: c => c.command === '\\htmlData',
            });
            if (/katex-error/.test(html)) anota(errorsKatex, `${on}: ${f}`);
        }
        if (!passos[passos.length - 1].classes.includes('final')) anota(senseFinal, on);
    };
    const foraDelNivell = [];
    function* exercicis() {
        for (const nivell of Resolucio.NIVELLS)
            for (let k = 0; k < 600; k++) {
                const eqn = Resolucio.exercici(nivell);
                const on = `nivell ${nivell}, equació ${k}`;
                const passos = Resolucio.passos(eqn);
                // Només equacions del nivell triat (la barreja per repassar és de l'activitat; el David, 25/11/2026)
                const costats = passos[0].text.replace(/^.*\$(.*)\$.*$/, '$1').split('=');
                const frac = /\\dfrac/.test(costats.join());
                const ambMenys = /-\s*\\dfrac/.test(costats.join());
                const delNivell =
                    nivell === 4
                        ? frac && !ambMenys
                        : nivell === 5
                          ? ambMenys
                          : frac
                            ? false
                            : nivell === 1
                              ? !/\(/.test(costats.join()) && costats.filter(c => /x/.test(c)).length === 1
                              : nivell === 2
                                ? !/\(/.test(costats.join()) && costats.every(c => /x/.test(c))
                                : /\d\(x/.test(costats.join());
                if (!delNivell && foraDelNivell.length < 5) foraDelNivell.push(`${on}: ${passos[0].text}`);
                const vista = ({ oberts }) => Resolucio.passos(eqn, { oberts });
                if (k < 60) {
                    revisades++;
                    revisa(passos, on);
                    const oberts = new Set(passos.filter(p => p.teDetall).map(p => p.id));
                    revisa(vista({ oberts }), `${on} (tot el detall)`);
                }
                yield { on, passos, vista, files: Resolucio.files(eqn), xSol: eqn.xSol };
            }
    }
    provaActivitat('equacions', {
        exercicis: exercicis(),
        eines: w,
        text: true,
        veritat: (fila, ex) => {
            const pla = textPla(fila);
            try {
                const s = solucio(pla);
                return !s || s.n !== BigInt(ex.xSol) || s.d !== 1n ? `${pla} no té solució x = ${ex.xSol}` : '';
            } catch (e) {
                return e.message;
            }
        },
        // 12 (abans 10): treure el denominador (nivells 4 i 5, decisió 54) mou tot el numerador i els termes, com a
        // les inequacions del nivell 4
        maxPeces: 12,
        minExercicis: 1800,
    });
    ok(
        `KaTeX dibuixa totes les fórmules (${revisades} equacions, tancades i amb tot el detall)`,
        !errorsKatex.length,
        errorsKatex.join('\n      → ')
    );
    ok(
        'cada nivell només dona equacions del nivell (1: la x en un costat; 2: als dos costats; 3: amb parèntesis; 4: un denominador; 5: un menys davant de la fracció)',
        !foraDelNivell.length,
        foraDelNivell.join('\n      → ')
    );
    ok('les frases són en segona persona', !plurals.length, plurals.join('\n      → '));
    ok('l’últim pas té el resultat ressaltat (classe «final»)', !senseFinal.length, senseFinal.join(', '));

    // La pissarra detallada (el David, 22/12/2026: per a tothom; resolucio.html la demana amb intermedi): un enunciat
    // girat (−21 = −4x − 1) es gira primer; passar les x o els nombres escriu el càlcul sense fer i després el resultat
    // (−4x = −21 + 1, −4x = −20); a l'últim pas, el càlcul de la divisió (x = 12/(−6)) o del nombre (x = −6 − 3)
    const { comprovaGuio, comprovaDetall } = w;
    const malDetall = [];
    const malCalcul = [];
    let calculs = 0;
    for (const nivell of Resolucio.NIVELLS)
        for (let k = 0; k < 600; k++) {
            const eqn = Resolucio.exercici(nivell);
            const maryam = k % 2 === 1; // amb la Maryam, aïllar la x també té detall: 3x/3 = 12/3 (el David, 31/12/2026)
            const on = `nivell ${nivell}, equació ${k} (mode guia${maryam ? ', amb la Maryam' : ''})`;
            const sense = Resolucio.passos(eqn);
            const amb = Resolucio.passos(eqn, { intermedi: true, maryam });
            const nota = t => malCalcul.length < 5 && malCalcul.push(`${on}: ${t}`);
            const tipus = w.MathEngine.determineSteps(eqn).map(p => p.type);
            const mous = tipus.filter(t => t === 'group_x' || t === 'group_num').length;
            const extra = (eqn.swapInitial ? 1 : 0) + mous + (tipus[tipus.length - 1] === 'solve' ? 1 : 0);
            if (amb.length !== sense.length + extra) nota(`${amb.length} passos en lloc de ${sense.length + extra}`);
            const nd = t => malDetall.length < 5 && malDetall.push(`${on}: ${t}`);
            const aillar = amb.find(p => /^Aïlla la x: /.test(p.text));
            if (aillar && (!!aillar.teDetall !== maryam || /vol dir/.test(aillar.text) !== maryam))
                nd(`aïllar la x, ${aillar.teDetall ? 'amb' : 'sense'} detall: «${aillar.text}»`);
            if (eqn.swapInitial && !/^Gira la igualtat/.test(amb[1].text)) nd(`el segon pas és «${amb[1].text}»`);
            amb.forEach((p, i) => {
                if (
                    /^Passa (els termes amb x|els nombres)/.test(p.text) &&
                    !/^(Fes |Ja tens)/.test((amb[i + 1] || {}).text || '')
                )
                    nd(`després de «${p.text}» ve «${(amb[i + 1] || {}).text}»`);
            });
            // amb tot el detall obert, el guió també és correcte (el detall acaba al càlcul sense fer)
            const tots = new Set(amb.filter(p => p.teDetall).map(p => p.id));
            const obert = Resolucio.passos(eqn, { intermedi: true, oberts: tots, maryam });
            if (maryam && k < 120)
                for (const e of comprovaDetall(
                    o => Resolucio.passos(eqn, { ...o, intermedi: true, maryam }),
                    Resolucio.files(eqn),
                    on,
                    { text: true }
                ))
                    nd(e);
            for (const e of comprovaGuio(obert, Resolucio.files(eqn), `${on}, tot obert`, { text: true })) nd(e);
            for (const p of obert)
                for (const fila of p.files.filter(Boolean)) {
                    const s = solucio(textPla(fila));
                    if (s && (s.n !== BigInt(eqn.xSol) || s.d !== 1n))
                        nd(`${textPla(fila)} (obert) no té solució x = ${eqn.xSol}`);
                }
            for (const e of comprovaGuio(amb, Resolucio.files(eqn), on, { text: true })) nota(e);
            for (const p of amb)
                for (const fila of p.files.filter(Boolean)) {
                    const s = solucio(textPla(fila));
                    if (s && (s.n !== BigInt(eqn.xSol) || s.d !== 1n))
                        nota(`${textPla(fila)} no té solució x = ${eqn.xSol}`);
                }
            const penultima = textPla(amb[amb.length - 2].files.filter(Boolean).pop());
            if (!/^\s*x\s*=/.test(penultima)) nota(`la línia del càlcul és ${penultima}`);
            calculs++;
        }
    ok(
        `pissarra detallada (${calculs} equacions): l'últim pas escriu primer el càlcul sense fer`,
        !malCalcul.length,
        malCalcul.join('\n      → ')
    );
    ok(
        "pissarra detallada: l'enunciat girat es gira primer, i cada «Passa…» va seguit del seu càlcul (també amb tot el detall obert)",
        !malDetall.length,
        malDetall.join('\n      → ')
    );

    // Decisió 30 (B1): «Vull comprovar la solució». L'últim pas porta la marca (el botó); amb «comprova» oberta, dos
    // passos més: l'enunciat amb la solució substituïda (els dos costats valen el que diu l'enunciat a x = solució)
    // i els dos membres calculats (iguals). El guió sencer passa la revisió, i també amb tot el detall obert.
    const malComprova = [];
    let comprovades = 0;
    for (const nivell of Resolucio.NIVELLS)
        for (let k = 0; k < 120; k++) {
            const eqn = Resolucio.exercici(nivell);
            const on = `nivell ${nivell}, equació ${k} (comprovació)`;
            const tancat = Resolucio.passos(eqn);
            const nota = t => malComprova.length < 5 && malComprova.push(`${on}: ${t}`);
            if (!tancat[tancat.length - 1].comprova || tancat.slice(0, -1).some(p => p.comprova))
                nota('només l’últim pas porta la marca «comprova»');
            const detall = new Set(tancat.filter(p => p.teDetall).map(p => p.id));
            for (const oberts of [new Set(['comprova']), new Set([...detall, 'comprova'])]) {
                const amb = Resolucio.passos(eqn, { oberts });
                for (const e of comprovaGuio(amb, Resolucio.files(eqn), on, { text: true })) nota(e);
                if (amb.some(p => p.comprova)) nota('amb la comprovació oberta, cap pas no porta la marca');
                const fila = i => textPla(amb[amb.length - i].files.filter(Boolean).pop());
                const [enunciat] = amb[0].files.filter(Boolean).map(textPla);
                const [eL, eR] = enunciat.split('=').map(c => avalua(c, Q(eqn.xSol)));
                const [sL, sR] = fila(2)
                    .split('=')
                    .map(c => avalua(c, Q(0)));
                const [cL, cR] = fila(1)
                    .split('=')
                    .map(c => avalua(c, Q(0)));
                if (/x/.test(fila(2) + fila(1))) nota(`a la comprovació encara hi ha x: ${fila(2)}`);
                const igual = (a, b) => a.n === b.n && a.d === b.d;
                // L'enunciat es pot veure girat (dreta = esquerra): es compara el parell sense ordre
                const mateix = (a, b, c, d) => (igual(a, c) && igual(b, d)) || (igual(a, d) && igual(b, c));
                if (!mateix(sL, sR, eL, eR)) nota(`${fila(2)} no és l’enunciat ${enunciat} amb x = ${eqn.xSol}`);
                if (!igual(cL, cR) || !igual(cL, sL) || !igual(cR, sR)) nota(`${fila(1)} no calcula ${fila(2)}`);
                if (!/correcta/.test(amb[amb.length - 1].text)) nota('l’últim pas no diu que la solució és correcta');
            }
            for (const e of comprovaDetall(o => Resolucio.passos(eqn, o), Resolucio.files(eqn), on, { text: true }))
                nota(e);
            comprovades++;
        }
    ok(
        `«Vull comprovar la solució» (${comprovades} equacions): substitueix a l’enunciat i calcula els dos membres`,
        !malComprova.length,
        malComprova.join('\n      → ')
    );
}

// ─────────────────────────────────────────────────────────────────────────────
suite('2b. Amb la Maryam (el David, 31/12/2026): la pista de cada pas (pistes.js) i les tandes curtes (?curtes=1)');
{
    const w = loadModule(
        ['js/utils.js', 'js/paraules-maryam.js', 'js/equacions/math-engine.js', 'js/equacions/pistes.js'],
        {
            seed: 3121,
        }
    );
    const { MathEngine, pista } = w;
    const aillar = (a, b, valor) =>
        pista({ type: 'solve', dispLeftBefore: [{ k: 'x', c: a }], dispRightBefore: [{ k: 'n', v: b }] }, valor);
    const has = (a, que) =>
        `Encara no. El ${a} multiplica la x. Per tant, per aïllar-la no has de ${que}, sinó dividir.`;
    eq('3x = 21, i escriu 18: ha restat', aillar(3, 21, 18), has('3', 'restar'));
    eq('3x = 21, i escriu 24: ha sumat', aillar(3, 21, 24), has('3', 'sumar'));
    eq('−3x = 21, i escriu 24: ha sumat', aillar(-3, 21, 24), has('−3', 'sumar'));
    eq('3x = 21, i escriu 63: ha multiplicat', aillar(3, 21, 63), has('3', 'multiplicar'));
    eq(
        '−3x = 21, i escriu −8: la comprovació',
        aillar(-3, 21, -8),
        'Encara no. Repassa la divisió que has fet, perquè (−3) · (−8) = 24 i ha de donar 21.'
    );
    eq(
        'un nombre gran, amb el punt dels milers',
        aillar(6, -6, 987654),
        'Encara no. Repassa la divisió que has fet, perquè 6 · 987.654 = 5.925.924 i ha de donar −6.'
    );
    // Una pista només porta nombres que l'alumne ja té: els de la línia, el seu, i el producte del seu. Mai el resultat
    const dolentes = [];
    let revisades = 0;
    const nombresDe = t => (t.match(/−?\d+/g) || []).map(n => Math.abs(Number(n.replace('−', '-'))));
    for (const nivell of [1, 2, 3, 4, 5])
        for (let k = 0; k < 1500; k++) {
            const eqn = MathEngine.generateEquation(k % 5, {
                nivell,
                totalOperations: 5,
                graduada: true,
                pur: k % 2 === 0,
            });
            for (const pas of MathEngine.determineSteps(eqn))
                for (const valor of [pas.answer + 1, pas.answer - 2, pas.answer + 10]) {
                    const text = pista(pas, valor);
                    revisades++;
                    const linia = [...pas.dispLeftBefore, ...pas.dispRightBefore].flatMap(t => [t.c, t.v, t.n, t.d]);
                    const a = pas.type === 'solve' ? pas.dispLeftBefore.find(t => t.k === 'x').c : 0;
                    const seus = [...linia, pas.denominador, valor, a * valor].map(n => Math.abs(n));
                    if (
                        !/^Encara no\. /.test(text) ||
                        /undefined|NaN|\d-|-\d/.test(text) ||
                        !nombresDe(text).every(n => seus.includes(n))
                    )
                        dolentes.push(`${pas.type} ${pas.answer}: ${text}`);
                }
        }
    eq(`${revisades} pistes, i cap no diu el resultat`, dolentes.slice(0, 5).join('\n'), '');

    // ?curtes=1: les cinc com les dues primeres; sense, a partir de la tercera, les del nivell
    const passos = (i, curtes) =>
        Math.max(
            ...Array.from(
                { length: 200 },
                () =>
                    MathEngine.determineSteps(
                        MathEngine.generateEquation(i, {
                            nivell: 3,
                            totalOperations: 5,
                            graduada: true,
                            pur: i % 2 === 0,
                            curtes,
                        })
                    ).length
            )
        );
    eq(
        'tanda curta, amb parèntesis: 3, 4, 3, 4 i 3 passos',
        [0, 1, 2, 3, 4].map(i => passos(i, true)).join(),
        '3,4,3,4,3'
    );
    const llargues = [0, 1, 2, 3, 4].map(i => passos(i, false));
    ok('sense ?curtes=1, com sempre', llargues.slice(0, 2).join() === '3,4' && llargues[2] === 9, llargues.join());
    const codi = require('fs').readFileSync(require('path').join(ROOT, 'js/equacions/equacions.js'), 'utf8');
    ok('?curtes=1, només en mode guia', /const CURTES = MODE_GUIA && /.test(codi));
    ok('a la prova de nivell, la pista genèrica', /PROVA \? PISTA_GENERICA : pista\(step, userAnswer\)/.test(codi));
}

// ─────────────────────────────────────────────────────────────────────────────
suite('3. Mode guia: el nivell de cada equació, la quota del nivell i el pas que falla');
{
    const w = loadModule(['js/utils.js', 'js/equacions/math-engine.js', 'js/equacions/renderer.js'], { seed: 4242 });
    const { MathEngine } = w;
    // l'activitat (nivell, formes) → el nivell de l'escala de la Maryam de les equacions «pures» d'aquell nivell
    const casos = [
        [1, 'un-pas', 1],
        [1, 'dos-passos', 2],
        [2, null, 3],
        [3, null, 4],
        [4, null, 5],
        [5, null, 6],
    ];
    for (const [nivell, formes, escala] of casos) {
        let mal = 0;
        for (let i = 0; i < 400; i++) {
            const e = MathEngine.generateEquation(i, { nivell, formes, pur: true, totalOperations: 5 });
            if (MathEngine.nivellEscala(e) !== escala) mal++;
        }
        eq(`nivell ${nivell}${formes ? ' ' + formes : ''} pur: 400 equacions del nivell ${escala} de l'escala`, mal, 0);
    }
    // la tanda graduada de la Maryam: les dues primeres, senzilles; les altres, com sempre
    {
        const mal = [];
        const un = (i, nivell, formes) =>
            MathEngine.generateEquation(i, { nivell, formes, pur: i % 2 === 0, graduada: true, totalOperations: 5 });
        const val = (ts, x) =>
            ts.reduce(
                (s, t) =>
                    s +
                    (t.k === 'x'
                        ? t.c * x
                        : t.k === 'n'
                          ? t.v
                          : t.k === 'p'
                            ? t.c * (x + t.n)
                            : (t.s * (t.a * x + t.b)) / t.d),
                0
            );
        const veu = ts => ts.map(t => t.k).join('');
        // què s'hi veu, a la primera i a la segona (p: un parèntesi; f: una fracció)
        const FORMES = [
            [1, 'un-pas', 1, 'x=n', 'x=n'],
            [1, 'dos-passos', 2, 'xn=n', 'xn=n'],
            [2, null, 3, 'xn=xn', 'xn=xn'],
            [3, null, 4, 'p=n', 'p=xn'],
            [4, null, 5, 'f=n', 'fn=n'],
            [5, null, 6, 'nf=n', 'nf=n'],
        ];
        for (const [nivell, formes, pas, ...forma] of FORMES)
            for (let k = 0; k < 600; k++) {
                const e = un(k % 2, nivell, formes);
                const nombres = [...e.dispLeft, ...e.dispRight]
                    .flatMap(t => [t.c, t.v, t.n, t.a, t.b])
                    .filter(v => v !== undefined);
                if (`${veu(e.dispLeft)}=${veu(e.dispRight)}` !== forma[k % 2]) mal.push(`${pas}: forma`);
                if (MathEngine.nivellEscala(e) !== pas) mal.push(`${pas}: nivell`);
                if (val(e.dispLeft, e.xSol) !== val(e.dispRight, e.xSol)) mal.push(`${pas}: solució`);
                if (!Number.isInteger(e.xSol) || e.xSol < 1 || nombres.some(v => v <= 0)) mal.push(`${pas}: positius`);
                if (e.swapInitial) mal.push(`${pas}: girada`);
                if (pas === 2 && (e.leftA === 1) !== (k % 2 === 0)) mal.push('2: x + a = b, i després ax + b = c');
                if (MathEngine.determineSteps(e).some(p => !Number.isInteger(p.answer))) mal.push(`${pas}: passos`);
            }
        eq('graduada: les dues primeres són senzilles, i del pas que toca', [...new Set(mal)].join(), '');
        const quarta = Array.from({ length: 600 }, () => un(3, 3, null));
        const menys = quarta.filter(e => e.dispLeft.some(t => t.k === 'p' && t.c === -1));
        ok(
            `i un menys sol davant del parèntesi de tant en tant, a la quarta (${menys.length} de 600)`,
            menys.length > 120 &&
                menys.length < 320 &&
                menys.every(
                    e => MathEngine.nivellEscala(e) === 4 && val(e.dispLeft, e.xSol) === val(e.dispRight, e.xSol)
                )
        );
        const curta = Array.from({ length: 200 }, () =>
            MathEngine.generateEquation(0, { nivell: 3, pur: true, graduada: true, totalOperations: 2 })
        );
        ok(
            'una tanda de menys de 5 no és graduada',
            curta.every(e => [...e.dispLeft, ...e.dispRight].filter(t => t.k === 'p').length === 2)
        );
    }
    // la barreja (sense pur) té nivells d'abans, i tots són entre l'1 i el de la tanda
    {
        const vistos = new Set();
        let fora = 0;
        for (let i = 0; i < 600; i++) {
            const n = MathEngine.nivellEscala(MathEngine.generateEquation(i, { nivell: 3, totalOperations: 5 }));
            vistos.add(n);
            if (n < 1 || n > 4) fora++;
        }
        ok("nivell 3 amb barreja: hi surten nivells 1–4 de l'escala i cap altre", fora === 0 && vistos.size >= 3);
    }
    // la quota: amb pur a la 1a, 3a i 5a, una tanda de 5 del nivell 3 porta com a mínim 3 equacions amb parèntesis
    {
        let pitjor = 5;
        for (let t = 0; t < 300; t++) {
            let n = 0;
            for (let i = 0; i < 5; i++)
                if (
                    MathEngine.nivellEscala(
                        MathEngine.generateEquation(i, { nivell: 3, pur: i % 2 === 0, totalOperations: 5 })
                    ) === 4
                )
                    n++;
            pitjor = Math.min(pitjor, n);
        }
        ok(`la quota: 300 tandes de 5 del nivell 3, com a mínim 3 amb parèntesis (la pitjor: ${pitjor})`, pitjor >= 3);
    }
    // el pas que falla: una resposta bona no porta etiqueta; una d'equivocada, la del seu tipus de pas
    {
        const tipus = new Set();
        const mal = [];
        for (const nivell of [1, 2, 3, 4, 5])
            for (let i = 0; i < 60; i++) {
                const e = MathEngine.generateEquation(i, { nivell, totalOperations: 10 });
                for (const st of MathEngine.determineSteps(e)) {
                    if (MathEngine.etiquetesError(st, st.answer).length) mal.push(`${st.type}: la bona porta etiqueta`);
                    const t = MathEngine.etiquetesError(st, st.answer + 1000);
                    if (!/^PAS_[A-Z]+$/.test(t[0] || '')) mal.push(`${st.type}: sense etiqueta de pas`);
                    tipus.add(t[0]);
                    // els errors coneguts dels denominadors: cada missatge, la seva etiqueta
                    if (st.type === 'clear_den')
                        for (const [valor, missatge] of st.errors || []) {
                            const d = MathEngine.etiquetesError(st, valor)[1];
                            const esperada = /també aquest/.test(missatge)
                                ? 'DEN_UN_TERME'
                                : /No sumis/.test(missatge)
                                  ? 'DEN_SUMA'
                                  : /No divideixis/.test(missatge)
                                    ? 'DEN_DIVIDEIX'
                                    : 'DEN_SIGNE';
                            if (d !== esperada) mal.push(`clear_den ${valor}: ${d} en lloc de ${esperada}`);
                        }
                }
            }
        ok(
            'cada pas: cap etiqueta si és bona; la del tipus de pas si no ho és',
            !mal.length,
            mal.slice(0, 5).join('\n      → ')
        );
        eq(
            'els cinc tipus de pas',
            [...tipus].sort().join(' '),
            'PAS_AILLAR PAS_DENOMINADOR PAS_PARENTESI PAS_REDUIR PAS_TRANSPOSAR'
        );
    }
    // A4: els missatges dels parèntesis i de reduir (amb etiqueta: només en mode guia)
    {
        eq(
            '2·(… + 3): sense multiplicar, sumant i amb el signe canviat',
            MathEngine.errorsParentesi(2, 3)
                .map(([v, , t]) => `${v} ${t}`)
                .join(' · '),
            '3 PARENTESI_UN_TERME · 5 PARENTESI_SUMA · -6 PARENTESI_SIGNE'
        );
        eq(
            '−(… − 4): el menys de davant, sense «sumar»',
            MathEngine.errorsParentesi(-1, -4)
                .map(([v, , t]) => `${v} ${t}`)
                .join(' · '),
            '-4 PARENTESI_MENYS'
        );
        eq(
            '−2·(… − 2): sumar i canviar el signe donen −4, el missatge del signe',
            MathEngine.errorsParentesi(-2, -2)
                .map(([v, m, t]) => `${v} ${t} ${m}`)
                .join(' · '),
            "-2 PARENTESI_UN_TERME El −2 multiplica tots els termes del parèntesi, també aquest. · -4 PARENTESI_SIGNE Sembla ser que t'has equivocat quan has multiplicat (−2)·(−2)."
        );
        eq(
            'el menys de davant, amb el signe tipogràfic',
            MathEngine.errorsParentesi(-1, 3)[0][1],
            'El signe "−" que veus canvia el signe de cada terme de dins.'
        );
        eq(
            '−3·(… + 2): el número amb el seu signe',
            MathEngine.errorsParentesi(-3, 2)[0][1],
            'El −3 multiplica tots els termes del parèntesi, també aquest.'
        );
        eq(
            'reduir 5x − 2x: sense els signes, 7',
            MathEngine.errorsReduir([5, -2])
                .map(([v, , t]) => `${v} ${t}`)
                .join(),
            '7 REDUIR_SIGNES'
        );
        eq('reduir 2 + 3: tots positius, cap missatge', MathEngine.errorsReduir([2, 3]).length, 0);
        // A3: l'equació en text pla, per a l'exemple d'errada que va a la Maryam (mode guia)
        const { Renderer } = w;
        const T = a => Renderer.textTerms(a);
        eq(
            'text pla: parèntesi i signes',
            T([MathEngine.pT(3, -2), MathEngine.nT(4)]) + ' = ' + T([MathEngine.xT(1), MathEngine.nT(-5)]),
            '3(x − 2) + 4 = x − 5'
        );
        eq('text pla: fraccions', T([MathEngine.fT(1, 2, 1, 3), MathEngine.fT(-1, 1, 0, 2)]), '(2x + 1)/3 − x/2');
        eq(
            'text pla: un menys davant i el zero',
            T([MathEngine.pT(-1, 4)]) + ' = ' + T([MathEngine.nT(0)]),
            '−(x + 4) = 0'
        );
        let maxim = 0,
            html = 0;
        for (let k = 0; k < 400; k++) {
            const e = MathEngine.generateEquation(k % 10);
            const t = T(e.dispLeft) + ' = ' + T(e.dispRight);
            maxim = Math.max(maxim, t.length);
            if (/[<>]/.test(t)) html++;
        }
        ok('text pla: cap equació passa de 80 caràcters ni porta HTML', maxim <= 80 && html === 0, `màxim ${maxim}`);
        const mal = [];
        const vistes = new Set();
        for (const nivell of [3, 4, 5])
            for (let i = 0; i < 200; i++)
                for (const st of MathEngine.determineSteps(
                    MathEngine.generateEquation(i, { nivell, totalOperations: 10 })
                )) {
                    if (!/^(distribute|simplify)/.test(st.type)) continue;
                    for (const [v, m, t] of st.errors) {
                        vistes.add(t);
                        if (v === st.answer) mal.push(`${st.type}: ${t} dona la bona (${v})`);
                        if (!t || !m) mal.push(`${st.type}: sense etiqueta o sense missatge`);
                    }
                    if (new Set(st.errors.map(([v]) => v)).size !== st.errors.length)
                        mal.push(`${st.type}: un valor repetit`);
                }
        ok(
            'cap missatge per a la resposta bona, cap valor repetit, tots amb etiqueta',
            !mal.length,
            mal.slice(0, 5).join('\n      → ')
        );
        ok(
            'a les tandes surten els missatges de parèntesis i de reduir',
            ['PARENTESI_UN_TERME', 'PARENTESI_SUMA', 'PARENTESI_SIGNE', 'REDUIR_SIGNES'].every(t => vistes.has(t)),
            [...vistes].join(' ')
        );
    }
}

suite('La pissarra del nivell 1 amb la Maryam: &formes=un-pas|dos-passos (revisió «Coherència» de la guia, R2)');
{
    const w = loadModule(
        [
            'js/utils.js',
            'js/equacions/math-engine.js',
            'js/pissarra/formules.js',
            'js/pissarra/comprova.js',
            'js/equacions/resolucio.js',
        ],
        { seed: 20261218 }
    );
    const { Resolucio } = w;
    const formes = f => Array.from({ length: 200 }, () => Resolucio.exercici(1, { formes: f }));
    ok(
        'un pas: ax = b o b = ax (sense nombre sol a la banda de la x)',
        formes('un-pas').every(e => e.leftB === 0)
    );
    ok(
        'dos passos: ax + b = c o c = ax + b',
        formes('dos-passos').every(e => e.leftB !== 0)
    );
    ok(
        'sense formes, com sempre: les dues',
        ['un-pas', 'dos-passos'].every(f =>
            Array.from({ length: 200 }, () => Resolucio.exercici(1)).some(e => (f === 'un-pas') === (e.leftB === 0))
        )
    );
    ok(
        'les dues formes es poden resoldre a la pissarra',
        ['un-pas', 'dos-passos'].every(f => Resolucio.passos(Resolucio.exercici(1, { formes: f })).length >= 2)
    );
}

suite('«No sé com començar», amb la Maryam: el primer pas sense acabar (resolucio.js, senseAcabar)');
{
    const w = loadModule(
        [
            'js/utils.js',
            'js/equacions/math-engine.js',
            'js/equacions/renderer.js',
            'js/pissarra/formules.js',
            'js/pissarra/comprova.js',
            'js/equacions/resolucio.js',
        ],
        { seed: 20270102 }
    );
    const { Resolucio, MathEngine, Renderer } = w;
    /** El valor d'un costat de la línia que es veu (l'HTML sense etiquetes) quan la x val v. */
    const valor = (html, v) => {
        const t = html
            .replace(/<span class="eq-num">(.*?)<\/span><span class="eq-den">/g, '(($1))/(')
            .replace(/<span class="eq-frac">/g, '')
            .replace(/<span class="eq-var">x<\/span>/g, `X`)
            .replace(/<\/span><\/span>/g, ')')
            .replace(/<[^>]+>/g, '')
            .replace(/−/g, '-')
            .replace(/·/g, '*')
            .replace(/(\d|\))\s*(?=X|\()/g, '$1*')
            .replace(/X/g, `(${v})`);
        return Function(`"use strict";return (${t})`)();
    };
    const mal = [];
    const tipus = {};
    for (const [nivell, formes] of [[1, 'un-pas'], [1, 'dos-passos'], [2], [3], [4], [5]])
        for (let k = 0; k < 700; k++) {
            const e = MathEngine.generateEquation(k % 5, {
                nivell,
                formes,
                totalOperations: 5,
                pur: k % 2 === 0,
                graduada: true,
                prova: false,
            });
            const pas = MathEngine.determineSteps(e)[0];
            const s = Resolucio.senseAcabar(pas);
            tipus[pas.type] = (tipus[pas.type] || 0) + 1;
            if (!s) {
                mal.push(`${pas.type}: sense res per ensenyar`);
                continue;
            }
            const html = Renderer.renderPeces(s.peces);
            const [esq, dre] = html.split('<span class="eq-sign">=</span>');
            const dif = Math.abs(valor(esq, e.xSol) - valor(dre, e.xSol));
            if (!(dif < 1e-9)) mal.push(`${pas.type}: ${html} no té la solució ${e.xSol}`);
            if (!s.text || /[$\\]/.test(s.text + s.fes)) mal.push(`${pas.type}: «${s.text}» «${s.fes}»`);
            // el càlcul, sense fer: la línia no és la que deixa el pas
            const feta = Renderer.renderTerms(pas.dispLeftAfter) + Renderer.renderTerms(pas.dispRightAfter);
            if (esq + dre === feta) mal.push(`${pas.type}: ja surt fet, ${html}`);
        }
    ok(
        '4.200 equacions: cada línia té la solució de l’equació, i el càlcul és per fer',
        !mal.length,
        mal.slice(0, 5).join('\n      → ')
    );
    ok(
        'de tots els primers passos que surten a les tandes',
        ['solve', 'group_num', 'group_x', 'simplify_left_x', 'distribute_left', 'clear_den'].every(t => tipus[t] > 20),
        JSON.stringify(tipus)
    );
    const mostra = (esq, dre) => {
        const pas = MathEngine.determineSteps({
            dispLeft: esq,
            dispRight: dre,
            leftA: esq[0].c,
            leftB: (esq[1] || { v: 0 }).v,
            rightC: 0,
            rightD: dre[0].v,
            xSol: 0,
        })[0];
        const s = Resolucio.senseAcabar(pas);
        return `${s.text} | ${Renderer.renderPeces(s.peces).replace(/<[^>]+>/g, '')} | ${s.fes}`;
    };
    const x = c => ({ k: 'x', c });
    const n = v => ({ k: 'n', v });
    eq(
        '6x + 9 = 27',
        mostra([x(6), n(9)], [n(27)]),
        'Resta 9 als dos membres: la igualtat es manté. | 6x=27 − 9 | Fes el càlcul.'
    );
    eq(
        '−3x = 12',
        mostra([x(-3)], [n(12)]),
        '−3x vol dir −3 multiplicat per x. Per tant, divideix 12 entre −3. | x=12−3 | Fes la divisió.'
    );
}

finish('TESTS D’EQUACIONS');
