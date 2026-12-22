/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/temes-guia.test.js
 * ROL: La recta, Equacions de 2n grau i Nombres enters amb la Maryam (decisions del David, 21/12/2026), sense
 *      navegador (el que es juga, a tests/navegador/prova-temes-guia.js):
 *   1. Els graons: sense b i sense c separades; per dos punts, el pendent sempre fraccionari; la pissarra de la recta,
 *      amb els pendents dels graons (la de 2n grau, a tests/equacions-segon-grau-pissarra.test.js).
 *   2. Pista primer: cap pista de les tres activitats diu el resultat del pas, ni «membre». I les frases del David a La
 *      recta (js/recta/maryam.js), que sense la Maryam no surten.
 *   3. Nombres enters: cada error té l'etiqueta que toca; la resolució és certa a cada línia i va en l'ordre de la pissarra.
 * ÚS: node tests/temes-guia.test.js
 * ============================================================================
 */
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, eq, finish } = require('./harness');

const modul = f => import(pathToFileURL(path.join(ROOT, f)).href);

(async () => {
    const { paraulesMaryam: M } = await modul('js/paraules-maryam.js');
    const { comRacional } = await modul('js/algebra/racionals.js');
    const RC = await modul('js/recta/math-engine.js');
    const { diagnosticaRC } = await modul('js/recta/errors.js');
    const MR = await modul('js/recta/maryam.js');
    const { ResolucioRC } = await modul('js/recta/resolucio.js');
    const SG = await modul('js/equacions-segon-grau/math-engine.js');
    const { diagnosticaSG } = await modul('js/equacions-segon-grau/errors.js');
    const { diagnosticaEN, resolucioEN, PISTES_EN } = await modul('js/enters/pistes.js');
    const { generateExpression, calculate, PREGUNTA_NIVELL } = await modul('js/enters/math-engine.js');
    const { ResolucioEN } = await modul('js/enters/resolucio.js');
    const { ACTIVITATS } = await modul('js/resolucio/activitats.js');
    const den = m => comRacional(m)[1];
    const vegades = (n, f) => Array.from({ length: n }, (_, i) => f(i));

    suite('1. Els graons de cada tema');
    for (const [nivell, dens] of [
        [2, '2'],
        [3, '2,3'],
    ]) {
        const ds = new Set(
            vegades(400, () => den(RC.generaPreguntaRC('dosPunts', nivell, { fraccionari: true }).passos[0].solucio.m))
        );
        eq(`dos punts, nivell ${nivell}, fraccionari: denominadors`, [...ds].sort().join(), dens);
    }
    ok(
        'sense demanar-ho, també pendents enters',
        vegades(400, () => den(RC.generaPreguntaRC('dosPunts', 2).passos[0].solucio.m)).includes(1)
    );
    eq(
        '2n grau: els dos graons nous',
        JSON.stringify([SG.TIPUS_MARYAM_SG['sense-b'], SG.TIPUS_MARYAM_SG['sense-c']]),
        '[["senseB"],["senseC"]]'
    );
    ok(
        'i no es classifiquen',
        !SG.calClassificarSG('sense-b') && !SG.calClassificarSG('sense-c') && SG.calClassificarSG('incompletes')
    );
    ok(
        'les pissarres, sempre amb els exemples de la Maryam (maryamSempre)',
        ['recta', 'equacions-segon-grau'].every(
            a => ACTIVITATS[a].maryamSempre && ACTIVITATS[a].opcions.includes('maryam')
        )
    );
    ok(
        'pissarra de la recta amb la Maryam: llegir i dibuixar, denominador 1 o 2',
        [3, 4].every(n => vegades(300, () => ResolucioRC.exercici(n, { maryam: '1' })).every(e => den(e.m) <= 2))
    );
    ok(
        'i sense la Maryam, també terços',
        vegades(300, () => ResolucioRC.exercici(3)).some(e => den(e.m) === 3)
    );

    suite('2. Pista primer: cap pista diu el resultat, ni «membre», ni «l’eix Y»');
    // Els valors del pas, com a trossos sencers del text («2» no és dins de «12», «2a» ni «x²»)
    const conte = (text, v) => {
        const [p, q] = comRacional(v);
        const t = text.replace(/−/g, '-');
        return new RegExp(`(?<![\\d/.,-])${q === 1 ? p : `${p}/${q}`}(?![\\d/a-z·]|,\\d)`).test(t);
    };
    ok(
        'el cercador en troba una que ho digués',
        conte('El pendent és −3/2.', [-3, 2]) && conte('Dona 5.', 5) && !conte('L’arrel de 0 és 0', 5)
    );
    const dolents = v => [v + 1, -v, 2 * v, 0, 1, -1];
    const pistes = new Set();
    const diuen = [];
    const mira = (pas, d) => {
        if (!d) return;
        const text = M(d.missatge);
        pistes.add(d.errorType);
        if (/membre|eix [XY]\b/i.test(text)) diuen.push(`paraules: ${text}`);
        for (const [nom, tipus] of Object.entries(pas.camps)) {
            const s = pas.solucio[nom];
            if (tipus === 'tria') {
                const [, opcio] = pas.opcions.find(([v]) => v === s);
                if (text.toLowerCase().includes(String(opcio).toLowerCase())) diuen.push(`${d.errorType}: ${text}`);
                // (un 0, un 1 o un 2 surten a les regles: «la de 0 és 0», «el coeficient és 1», «2a»)
            } else if (tipus !== 'punts' && Math.abs(comRacional(s)[0]) > 2 && conte(text, s))
                diuen.push(`${d.errorType} (${s}): ${text}`);
        }
    };
    const respostes = pas => {
        const noms = Object.keys(pas.camps);
        if (pas.camps.tria) return pas.opcions.filter(([v]) => v !== pas.solucio.tria).map(([v]) => ({ tria: v }));
        const base = Object.fromEntries(noms.map(k => [k, pas.solucio[k]]));
        const surt = [];
        for (const k of noms) {
            const [p, q] = comRacional(pas.solucio[k]);
            for (const v of dolents(p))
                if (v !== p) surt.push({ ...base, [k]: pas.camps[k] === 'racional' ? [v, q] : v });
            if (pas.camps[k] === 'racional' && p) surt.push({ ...base, [k]: [q, p] });
        }
        for (const [nom, llista] of Object.entries((pas.dades || {}).distractors || {}))
            for (const [v] of llista) surt.push({ ...base, [nom]: v });
        return surt;
    };
    for (let i = 0; i < 400; i++) {
        for (const t of ['llegir', 'dibuixar', 'dosPunts'])
            for (const pas of MR.frasesMaryamRC(MR.preguntaGraoRC(t, 1 + (i % 2))).passos) {
                if (/eix [XY]\b/.test(M(pas.enunciat))) diuen.push(`consigna: ${pas.enunciat}`);
                if (!pas.camps.p) respostes(pas).forEach(v => mira(pas, MR.diagnosticaMaryamRC(pas, v)));
            }
        for (const t of ['senseB', 'senseC', 'completa', 'ordenar'])
            for (const pas of SG.passosEquacioSG(SG.generaEquacioSG(t, 1 + (i % 2))))
                respostes(pas).forEach(v => mira(pas, diagnosticaSG(pas, v)));
    }
    ok(`n'han sortit almenys 25 de diferents (${pistes.size})`, pistes.size >= 25);
    eq('cap no diu el resultat', [...new Set(diuen)].slice(0, 5).join(' || '), '');
    {
        const [n, m] = MR.frasesMaryamRC(MR.preguntaGraoRC('llegir', 1)).passos;
        const [n0, m0] = MR.preguntaGraoRC('llegir', 1).passos;
        const T = MR.TEXTOS_MARYAM_RC;
        ok('La recta: la consigna de n i la frase del pendent', n.enunciat === T.enunciat.ordenada && m.notaUnCop);
        ok('… que sense la Maryam no hi són', /eix Y/.test(n0.enunciat) && !m0.notaUnCop);
        const amb = {
            mena: 'ordenada',
            dades: { distractors: { n: [[99, 'M_N']] } },
            camps: n.camps,
            solucio: n.solucio,
        };
        ok('la pista, amb les seves paraules', MR.diagnosticaMaryamRC(amb, { n: 99 }).missatge === T.errors.M_N);
        ok('… i sense la Maryam, la de sempre', /^A y = mx \+ n/.test(diagnosticaRC(amb, { n: 99 }).missatge));
    }

    suite('3. Nombres enters: les pistes i la resolució');
    const casos = [];
    for (let a = -9; a <= 9; a++)
        for (let b = -9; b <= 9; b++)
            for (const op of ['+', '-', '·', ':']) if (op !== ':' || (b && a % b === 0)) casos.push([a, op, b]);
    const signe = n => (n === 0 ? 'zero' : n > 0 ? 'positiu' : 'negatiu');
    const malament = [];
    const vistes = new Set();
    for (const [a, op, b] of casos) {
        const bo = calculate(a, op, b);
        for (const s of ['negatiu', 'zero', 'positiu'])
            if (s !== signe(bo)) {
                const d = diagnosticaEN(a, op, b, { signe: s });
                vistes.add(d.pista);
                if (!d.etiqueta || !d.pista || new RegExp(`\\b${signe(bo)}\\b`).test(d.pista.replace('un negatiu', '')))
                    malament.push(`${a}${op}${b} ${s}: ${d.pista}`);
            }
        for (let v = -20; v <= 20; v++)
            if (v !== bo && bo !== 0) {
                const d = diagnosticaEN(a, op, b, { valor: v });
                vistes.add(d.pista);
                const net = d.etiqueta === 'RESTA_NEGATIU' ? '' : d.pista;
                if (!d.etiqueta || !d.pista || /\d/.test(net.replace('hi ha un 0', '')))
                    malament.push(`${a}${op}${b} = ${v}: ${d.pista}`);
                // «el signe que has posat ja és correcte» només es diu si el valor escrit en té el mateix
                if (/signe que has posat/.test(d.pista) && signe(v) !== signe(bo))
                    malament.push(`${a}${op}${b} = ${v}: ${d.pista}`);
            }
    }
    eq('cada error té etiqueta i pista, i cap no diu el que falta', malament.slice(0, 4).join(' || '), '');
    ok(
        'i surten totes les pistes',
        Object.values(PISTES_EN).every(p => typeof p === 'function' || vistes.has(p))
    );
    const tag = (a, op, b, r) => diagnosticaEN(a, op, b, r).etiqueta;
    eq('−3 − (−5) fet com −3 − 5', tag(-3, '-', -5, { signe: 'negatiu' }), 'RESTA_NEGATIU');
    eq('i el valor', tag(9, '-', -5, { valor: 4 }), 'RESTA_NEGATIU');
    eq('la regla dels signes', tag(-3, '·', -5, { signe: 'negatiu' }), 'REGLA_SIGNES');
    eq('el signe d’una suma', tag(-8, '+', 5, { signe: 'positiu' }), 'SIGNE_SUMA');
    eq('valors sumats quan es resten', tag(-8, '+', 5, { valor: -13 }), 'VALOR_SUMA');
    eq('valors restats quan se sumen', tag(-8, '-', 5, { valor: -3 }), 'VALOR_SUMA');
    eq('el valor amb l’altre signe', tag(-8, '+', 5, { valor: 3 }), 'VALOR_SIGNE');
    eq('o qualsevol valor que no lliga amb el signe triat', tag(-8, '+', 5, { valor: 13 }), 'VALOR_SIGNE');
    eq(
        'la pista recorda el signe triat',
        [
            [-8, 5],
            [8, -5],
        ]
            .map(([a, b]) => diagnosticaEN(a, '+', b, { valor: a > 0 ? -3 : 3 }).pista)
            .join(' '),
        'Atenció, havies dit que el resultat seria negatiu. Atenció, havies dit que el resultat seria positiu.'
    );
    // 5 − (−3): a la pantalla, 5 i −3 no tenen el mateix signe; la pista és la de restar un negatiu
    const p5 = diagnosticaEN(5, '-', -3, { signe: 'negatiu' });
    eq('a − (−k), qualsevol error de signe', `${p5.etiqueta} ${/restar un negatiu/.test(p5.pista)}`, 'SIGNE_SUMA true');
    eq('un compte', tag(-8, '·', 5, { valor: -45 }), 'CALCUL');

    const val = l =>
        Function(`return ${l.replace('= ', '').replace(/−/g, '-').replace(/·/g, '*').replace(/:/g, '/')}`)();
    let falses = 0,
        ordre = 0;
    for (const n of [1, 2, 3, 4, 5])
        for (let i = 0; i < 300; i++) {
            const ts = generateExpression(PREGUNTA_NIVELL[n]);
            const linies = resolucioEN(ts);
            const vs = linies.map(val);
            if (
                vs.some(v => v !== vs[0]) ||
                !/^= −?\d+$/.test(linies.at(-1)) ||
                linies.slice(1).some(l => !l.startsWith('= '))
            )
                falses++;
            // les mateixes línies que la pissarra (una per operació, i una quan cau un parèntesi)
            if (ResolucioEN.passos({ nivell: n, tokens: ts }).length !== linies.length) ordre++;
        }
    eq('cada línia de la resolució val el mateix, i s’acaba en un nombre', falses, 0);
    eq('tantes línies com la pissarra', ordre, 0);
    finish('La recta, 2n grau i enters amb la Maryam');
})();
