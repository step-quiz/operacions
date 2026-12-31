/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/coherencia-maryam.test.js
 * ROL: La revisió «Coherència de tots els temes» de la Maryam (David, 19/12/2026): el que operacions fa diferent quan
 *   l'obre la Maryam, perquè les tres webs germanes expliquin cada tema igual.
 *   T1  js/paraules-maryam.js: «costat esquerre», «costat dret», mai «membre»; i la pissarra d'equacions acaba cada
 *       detall amb el pont «És el que en diem passar el 4 a l'altre costat restant».
 *   T2  «MCD» (la pissarra de fraccions, també a la fórmula).
 *   F1  la pissarra de fraccions busca «un múltiple comú»; el més petit és el mcm.
 *   P1  Pitàgores, nivell 3: només arrels que no es poden simplificar (√13), també als distractors.
 *   PT1 el menú i les pissarres de Potències: l'exponent negatiu abans de la notació científica (per a tothom).
 *   PT2 la pissarra del quocient, mai amb el divisor a la 1.
 *   PT3 (S9) l'exemple que obre la pissarra de Potències 5, 6 i 7 és del tipus del primer exercici de la tanda.
 *   D4  (22/12/2026) «l'eix d'ordenades» i «l'eix d'abscisses», com la pissarra de la recta.
 *   El perquè, obert (31/12/2026): la pissarra ensenya obert el detall del pas que s'hi aprèn (ambElPerque).
 *   Sense la Maryam, cada pissarra diu el de sempre.
 * ÚS: node tests/coherencia-maryam.test.js
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, eq, finish } = require('./harness');

const modul = f => import(pathToFileURL(path.join(ROOT, f)).href);
const textos = ps => ps.map(p => p.text).join('\n');
const tots = (R, ex, maryam) => {
    const oberts = new Set(
        R.passos(ex)
            .filter(p => p.teDetall)
            .map(p => p.id)
    );
    return R.passos(ex, { oberts, intermedi: maryam, maryam });
};

(async () => {
    const { paraulesMaryam: P } = await modul('js/paraules-maryam.js');
    const { Resolucio: EQ } = await modul('js/equacions/resolucio.js');
    const { ResolucioSE: SE } = await modul('js/sistemes-equacions/resolucio.js');
    const { ResolucioTR: TR } = await modul('js/triangle-rectangle/resolucio.js');
    const { Resolucio: FR } = await modul('js/fraccions/resolucio.js');
    const { ResolucioPT: PT } = await modul('js/potencies/resolucio.js');
    const Pr = await modul('js/triangle-rectangle/problemes.js');
    const { ACTIVITATS } = await modul('js/resolucio/activitats.js');

    suite('T1 i T2. Les paraules de la Maryam (js/paraules-maryam.js)');
    eq(
        'els dos membres',
        P('Resta 4 als dos membres: la igualtat es manté.'),
        'Resta 4 als dos costats: la igualtat es manté.'
    );
    eq('l’altre membre', P('Passa el $-27$ a l’altre membre.'), 'Passa el $-27$ a l’altre costat.');
    eq(
        'el primer i el segon membre',
        P('Al primer membre, la x; al segon membre, el nombre.'),
        'Al costat esquerre, la x; al costat dret, el nombre.'
    );
    eq(
        'el mcd en MCD, el mcm igual',
        P('Busca el mcd de 14 i 21; el mcm de 7 i 8.'),
        'Busca el MCD de 14 i 21; el mcm de 7 i 8.'
    );
    eq('un text que no és una cadena, tal qual', P(undefined), undefined);

    suite('T1. Les pissarres amb la Maryam no diuen mai «membre»');
    let membre = 0,
        sensePont = 0,
        ambPontSense = 0;
    for (const n of [1, 2, 3, 4, 5]) {
        for (let i = 0; i < 40; i++) {
            const ex = EQ.exercici(n, n === 1 ? { formes: i % 2 ? 'un-pas' : 'dos-passos' } : {});
            const amb = textos(tots(EQ, ex, true).map(p => ({ text: P(p.text) })));
            if (/membre/.test(amb)) membre++;
            const fets = (
                amb.match(/(Resta|Suma) [^\n]* als dos costats: la igualtat es manté|Divideix els dos costats per/g) ||
                []
            ).length;
            const ponts = (
                amb.match(/És el que en diem «passar el \$[^$]+\$ a l’altre costat (restant|sumant|dividint)»/g) || []
            ).length;
            if (fets !== ponts) sensePont++;
            if (/En diem/i.test(textos(tots(EQ, ex, false)))) ambPontSense++;
        }
    }
    eq('equacions: cap «membre»', membre, 0);
    eq('equacions: cada detall acaba amb el pont «passar»', sensePont, 0);
    eq('equacions sense la Maryam: cap pont', ambPontSense, 0);
    for (const [nom, R, nivells] of [
        ['sistemes', SE, [1, 2, 3]],
        ['Pitàgores', TR, [1, 2, 3, 4]],
    ]) {
        let n = 0;
        for (const nv of nivells)
            for (let i = 0; i < 20; i++) if (/membre/.test(P(textos(tots(R, R.exercici(nv), true))))) n++;
        eq(`${nom}: cap «membre» amb la Maryam`, n, 0);
    }

    suite('T2 i F1. La pissarra de fraccions amb la Maryam');
    {
        let mcdMinuscula = 0,
            sensemultiple = 0,
            ambMultipleSense = 0;
        for (const n of [1, 2, 3, 4]) {
            for (let i = 0; i < 60; i++) {
                const ex = FR.exercici(n);
                const ps = tots(FR, ex, true);
                if (/\bmcd\b/.test(P(textos(ps)))) mcdMinuscula++;
                const principal = textos(FR.passos(ex, { maryam: true }));
                if (
                    /comú denominador/.test(principal) &&
                    !/busca un múltiple comú de \d+ i \d+\. El més petit és el mcm, \d+\./.test(principal)
                )
                    sensemultiple++;
                if (/múltiple comú/.test(textos(FR.passos(ex)))) ambMultipleSense++;
            }
        }
        eq('cap «mcd» en minúscula', mcdMinuscula, 0);
        eq('el comú denominador: «busca un múltiple comú … el més petit és el mcm»', sensemultiple, 0);
        eq('sense la Maryam, el de sempre', ambMultipleSense, 0);
        // la fórmula del detall de simplificar: \text{MCD}
        let formula = null;
        for (let i = 0; i < 200 && !formula; i++) {
            const ex = FR.exercici(2);
            const ps = tots(FR, ex, true);
            if (ps.some(p => /MCD/.test(P(p.text)))) formula = JSON.stringify(ps);
        }
        ok('al detall de simplificar, la fórmula diu \\text{MCD}', !formula || !/text\{mcd\}/.test(formula));
    }

    suite('P1. Pitàgores, nivell 3, amb la Maryam: arrels que no es poden simplificar');
    {
        let dolents = 0,
            simplificades = 0;
        for (let i = 0; i < 1500; i++) {
            const p = Pr.problemaDeNivell(3, new Set(), { arrelsSimples: true });
            if ([p.answer, ...Pr.distractorsDelMateixTipus(p, false)].some(v => /\d√/.test(v))) dolents++;
            if (/\d√/.test(Pr.problemaDeNivell(3, new Set()).answer)) simplificades++;
        }
        eq('cap 2√2 a la resposta ni als distractors', dolents, 0);
        ok('sense la Maryam, com sempre (n’hi ha de simplificades)', simplificades > 0, simplificades);
        ok(
            'el nivell 3 continua tenint arrels',
            Array.from({ length: 50 }, () => Pr.problemaDeNivell(3, new Set(), { arrelsSimples: true })).every(p =>
                /^(\d+|√\d+)$/.test(p.answer)
            )
        );
    }

    suite('PT1 i PT2. Potències');
    {
        const html = fs.readFileSync(path.join(ROOT, 'potencies.html'), 'utf8');
        ok(
            'el menú: l’exponent negatiu (repte 4) abans de la notació científica (repte 3)',
            html.indexOf('selectRepte(4)') < html.indexOf('selectRepte(3)')
        );
        const nv = ACTIVITATS.potencies.nivells.map(([v]) => v);
        eq('les pissarres: 1, 2, 3, 4, 6, 5, 7', nv.join(','), '1,2,3,4,6,5,7');
        const quocients = Array.from({ length: 400 }, () => PT.exercici(2));
        ok(
            'el quocient, mai amb el divisor a la 1',
            quocients.every(e => e.p.n > 1)
        );
        ok(
            'cap «1 factors» ni «queden 1»',
            quocients.every(e => !/\b1 factors\b|queden 1\b/.test(textos(tots(PT, e, false))))
        );
    }

    suite('PT3 (S9). L’exemple de la pissarra de Potències, del tipus del primer exercici de la tanda');
    {
        const tipus = {
            5: p => (p.dir === 'to_sci' && p.exp > 0 ? 'gran' : `${p.dir}${Math.sign(p.exp)}`),
            6: p => p.tipus,
            7: p => (/·/.test(p.text.replace(/ · 10/g, '')) ? 'producte' : 'quocient'),
        };
        const { generaRepte4, generaRepte5 } = await modul('js/potencies/reptes-nous.js');
        const { genRepte3 } = await modul('js/potencies/math-engine.js');
        const primer = { 5: () => genRepte3(0), 6: () => generaRepte4(0), 7: () => generaRepte5(0) };
        for (const n of [5, 6, 7]) {
            const quins = opc => [...new Set(Array.from({ length: 300 }, () => tipus[n](PT.exercici(n, opc).p)))];
            const [set] = [...new Set(Array.from({ length: 50 }, () => tipus[n](primer[n]())))];
            eq(`nivell ${n}, amb la Maryam`, quins({ maryam: '1' }).join(), set);
            ok(`nivell ${n}, sense: a l'atzar`, quins({}).length > 1, quins({}).join());
        }
        const pagina = fs.readFileSync(path.join(ROOT, 'js/resolucio/resolucio.js'), 'utf8');
        ok(
            'la pàgina només hi posa maryam=1 amb ?guia=',
            /if \(!MODE_GUIA\) delete opcions\.maryam;\s*else if \(activitat\.maryamSempre\) opcions\.maryam = '1';/.test(
                pagina
            )
        );
        eq(
            'les activitats que sempre el porten',
            Object.keys(ACTIVITATS)
                .filter(a => ACTIVITATS[a].maryamSempre)
                .sort()
                .join(),
            'equacions-segon-grau,potencies,recta'
        );
    }

    suite('El perquè, obert: cada pissarra ensenya el detall del pas que s’hi aprèn, i només aquest');
    {
        const { ambElPerque } = await modul('js/pissarra/formules.js');
        const { comprovaGuio } = await modul('js/pissarra/comprova.js');
        const { MathEngine } = await modul('js/equacions/math-engine.js');
        // el nivell de l'escala de la Maryam: [el nivell de la pissarra, les opcions, el pas (o els dos passos) que s'explica]
        const ESCALA = {
            1: [1, { formes: 'un-pas' }, ['Aïlla la x']],
            2: [1, { formes: 'dos-passos' }, ['Passa els nombres a la dreta']],
            3: [2, {}, ["Passa els termes amb x a l'esquerra"]],
            4: [3, {}, ['Aplica la propietat distributiva', 'Aplica la propietat distributiva']],
            5: [4, {}, ['Treu el denominador']],
            6: [5, {}, ['Treu el parèntesi: el menys de davant canvia el signe']],
        };
        const dolents = [];
        const nota = t => dolents.length < 5 && dolents.push(t);
        for (const [n, [nivell, opcions, quins]] of Object.entries(ESCALA))
            for (let i = 0; i < 60; i++) {
                const ex = EQ.exercici(nivell, opcions);
                const passosDe = (oberts, maryam = true) => EQ.passos(ex, { oberts, intermedi: true, maryam });
                const tancat = passosDe(new Set());
                const marcats = tancat.filter(p => p.perque);
                const on = `escala ${n}, ${tancat[0].text}`;
                if (MathEngine.nivellEscala(ex) !== Number(n))
                    nota(`${on}: és del nivell ${MathEngine.nivellEscala(ex)}`);
                if (marcats.length !== quins.length || !marcats.every((p, j) => p.text.startsWith(quins[j])))
                    nota(`${on}: s'explica «${marcats.map(p => p.text).join(' | ')}»`);
                const obert = ambElPerque(passosDe);
                const de = passosDe(new Set(marcats.map(p => p.id)));
                if (obert.length !== de.length || obert.length <= tancat.length) nota(`${on}: ${obert.length} passos`);
                if (obert.some((p, j) => p.pare || p.pares || p.tanca || p.id !== String(j + 1)))
                    nota(`${on}: queda algun subpas`);
                // el primer subpas diu primer què es fa; de la resta, cap frase no canvia
                de.forEach((p, j) => {
                    const primer = p.pare && p.pare !== (de[j - 1] || {}).pare;
                    if (
                        primer
                            ? !(obert[j].text.endsWith(p.text) && obert[j].text !== p.text)
                            : obert[j].text !== p.text
                    )
                        nota(`${on}: «${obert[j].text}»`);
                });
                for (const e of comprovaGuio(obert, EQ.files(ex), on, { text: true })) nota(e);
                if (passosDe(new Set(), false).some(p => p.perque)) nota(`${on}: sense la Maryam, amb marca`);
            }
        eq('equacions: el pas nou de cada nivell de l’escala', dolents.join('\n'), '');
        const aillar = ambElPerque(oberts =>
            EQ.passos(EQ.exercici(1, { formes: 'un-pas', neta: '1' }), { oberts, intermedi: true, maryam: true })
        ).map(p => P(p.text).replace(/\$-?\d+\$/g, '#'));
        ok(
            'aïllar la x: 3x vol dir 3 vegades x',
            /^Aïlla la x\. Divideix els dos costats entre #: la igualtat es manté\.$/.test(aillar[1]) &&
                /^\$-?\d+x\$ vol dir # (vegades|multiplicat per) \$x\$\. Per tant, si divideixes entre #, queda \$x\$\.$/.test(
                    aillar[2]
                ),
            aillar.join(' | ')
        );

        // tots els temes: el guió obert és correcte, i un pas que porta la marca sempre té detall
        const altres = [];
        let obertes = 0;
        for (const [clau, a] of Object.entries(ACTIVITATS)) {
            if (!a.nivells) continue;
            const R = await a.carrega();
            for (const [nivell] of a.nivells)
                for (let i = 0; i < 12; i++) {
                    const ex = R.exercici(nivell, a.maryamSempre ? { maryam: '1' } : {});
                    const passosDe = oberts => R.passos(ex, { oberts, intermedi: true, maryam: true });
                    const tancat = passosDe(new Set());
                    const obert = ambElPerque(passosDe);
                    const on = `${clau} ${nivell}, ${tancat[0].text}`;
                    if (tancat.some(p => p.perque && !p.teDetall)) altres.push(`${on}: marca sense detall`);
                    if (tancat.some(p => p.perque)) obertes++;
                    if (tancat.some(p => p.perque) !== obert.length > tancat.length) altres.push(`${on}: no s'obre`);
                    if (/undefined|\$\$/.test(textos(obert))) altres.push(`${on}: ${textos(obert)}`);
                    altres.push(...comprovaGuio(obert, obert[0].files.length, on, { text: true }));
                }
        }
        eq(`tots els temes: el guió amb el perquè obert (${obertes} pissarres)`, altres.slice(0, 5).join('\n'), '');
        ok('n’hi ha de tots els temes que en tenen', obertes > 150, obertes);
    }

    suite('D4. Els eixos, amb el nom de la pissarra de la recta');
    eq(
        'l’eix d’ordenades i l’eix d’abscisses',
        P("On talla la recta l'eix Y? No on talla l’eix X."),
        "On talla la recta l'eix d'ordenades? No on talla l’eix d’abscisses."
    );

    finish('La Maryam: coherència de tots els temes');
})();
