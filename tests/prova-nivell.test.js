/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/prova-nivell.test.js
 * ROL: La prova de nivell d'equacions (js/equacions/prova-nivell.js i math-engine.js amb prova: true), el capítol 0
 *      d'una temporada de la Maryam: quan continua, quin nivell s'assoleix i quines equacions surten a cada nivell.
 * ÚS: node tests/prova-nivell.test.js
 * ============================================================================
 */
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, eq, finish } = require('./harness');
const load = f => import(pathToFileURL(path.join(ROOT, f)).href);

(async () => {
    const P = await load('js/equacions/prova-nivell.js');
    const B = { encert: true, intents: 1, ajuda: false };
    const B2 = { encert: true, intents: 2, ajuda: false };
    const M3 = { encert: true, intents: 3, ajuda: false };
    const AJ = { encert: true, intents: 1, ajuda: true };
    const F = { encert: false, intents: 5, ajuda: false };

    suite('Nivell de cada pregunta (3 per nivell des del 15/12/2026)');
    eq(
        '0, 1, 2 → 1; 3 → 2 … 12, 14 → 5',
        JSON.stringify([0, 1, 2, 3, 5, 6, 11, 12, 14].map(P.nivellDe)),
        JSON.stringify([1, 1, 1, 2, 2, 3, 4, 5, 5])
    );
    eq(
        '15 posicions i 16 preguntes com a màxim (la de reserva, 19/12/2026)',
        [P.POSICIONS, P.MAX_PREGUNTES].join(),
        '15,16'
    );
    const cfg = require('fs').readFileSync(path.join(ROOT, 'js/config.js'), 'utf8');
    ok(
        'config.js permet 16 preguntes a la prova de nivell (MAX_PREGUNTES_PROVA)',
        /MAX_PREGUNTES_PROVA = 16;/.test(cfg) && /PROVA_NIVELL \? MAX_PREGUNTES_PROVA : 10/.test(cfg)
    );
    eq(
        'la posició de la pregunta següent: les ben fetes fins ara (la reserva repeteix la posició)',
        JSON.stringify([[], [B], [B, F], [B, F, B2]].map(P.posicio)),
        JSON.stringify([0, 1, 1, 2])
    );
    eq(
        "el ?nivell= de l'activitat per a cada nivell de l'escala",
        JSON.stringify([1, 2, 3, 4, 5].map(P.nivellActivitat)),
        JSON.stringify([1, 1, 2, 3, 4])
    );

    suite('Ben feta: al 1r o al 2n intent, sense ajuda (la regla de la Maryam)');
    ok('1r i 2n intent, sí', P.bona(B) && P.bona(B2));
    ok('3r intent, ajuda o fallada, no', !P.bona(M3) && !P.bona(AJ) && !P.bona(F));

    suite('Quan continua: fins a la segona que no surt bé (segona ocasió, 19/12/2026)');
    ok('al principi, i mentre totes surten bé', P.continua([]) && P.continua([B]) && P.continua([B, B2, B, B]));
    ok(
        "la primera que no surt bé no l'atura: ve la de reserva",
        P.continua([F]) && P.continua([B, M3]) && P.continua([B, B, B, AJ])
    );
    ok(
        "la segona que no surt bé l'atura, també a mig nivell i d'un altre nivell",
        !P.continua([F, F]) && !P.continua([B, M3, B, AJ]) && !P.continua([F, B, B, B, B, F])
    );
    ok(
        "15 ben fetes: s'atura, amb la reserva o sense",
        P.continua(Array(14).fill(B)) && !P.continua(Array(15).fill(B)) && !P.continua([F, ...Array(15).fill(B)])
    );

    suite('«No recordo res» (el David, 22/12/2026): la pregunta saltada no és cap errada');
    const S = { encert: false, intents: 1, ajuda: false, norecorda: true };
    ok(
        'una saltada no atura la prova ni gasta la reserva',
        P.continua([S]) && P.continua([S, F]) && P.continua([B, S, B, F])
    );
    eq(
        'la saltada repeteix la posició (ve una altra pregunta del mateix nivell)',
        JSON.stringify([[S], [B, S], [B, S, B]].map(P.posicio)),
        JSON.stringify([0, 1, 2])
    );
    ok(
        "dues saltades a la mateixa posició l'aturen (aquell pas no se sap)",
        !P.continua([S, S]) && !P.continua([B, S, S]) && !P.continua([S, F, S])
    );
    ok('dues saltades a posicions diferents, no', P.continua([S, B, S]) && P.continua([S, B, B, B, S]));
    ok("una errada i una saltada no l'aturen; dues errades, sí", P.continua([F, S]) && !P.continua([F, S, F]));

    suite('Nivell assolit: tres ben fetes a cada nivell (la de reserva hi compta)');
    eq('cap', P.assolit([B, B, F, F]), 0);
    eq("el 2 (s'atura al 3)", P.assolit([B, B, B2, B, B, B, F, F]), 2);
    eq('tots: el 5', P.assolit(Array(15).fill(B)), 5);
    eq('un nivell a mitges no compta', P.assolit([B, B, B, B, B]), 1);
    eq('dues de tres no superen el nivell', P.assolit([B, B]), 0);
    eq('amb la reserva ben feta, el nivell compta', P.assolit([B, F, B, B, B, B, B, F]), 2);
    eq('tots, amb una reserva: el 5', P.assolit([B, B, F, ...Array(13).fill(B)]), 5);

    suite('Les equacions de cada nivell (math-engine.js, prova: true)');
    const { MathEngine } = await load('js/equacions/math-engine.js');
    const forma = e => {
        const totes = [...e.dispLeft, ...e.dispRight];
        if (totes.some(t => t.k === 'f')) return 'denominador';
        if (totes.some(t => t.k === 'p')) return 'parentesi';
        if (e.rightC !== 0 || totes.filter(t => t.k === 'x').length > 1) return 'dos-membres';
        return e.leftB === 0 ? 'un-pas' : 'dos-passos';
    };
    const formes = ['un-pas', 'dos-passos', 'dos-membres', 'parentesi', 'denominador'];
    // la pregunta i, la forma del seu nivell segons prova-nivell.js (math-engine.js no l'importa: han de coincidir)
    const esperada = Array.from({ length: P.MAX_PREGUNTES }, (_, i) => formes[P.nivellDe(i) - 1]);
    let totes = true;
    for (let k = 0; k < 300; k++)
        for (let i = 0; i < P.MAX_PREGUNTES; i++) {
            const e = MathEngine.generateEquation(i, { prova: true });
            if (forma(e) !== esperada[i] || !Number.isInteger(e.xSol)) {
                totes = false;
                console.log('  ', i, forma(e), JSON.stringify(e).slice(0, 120));
                break;
            }
        }
    ok('300 proves de 15 equacions: cada nivell, la seva forma i una solució entera', totes);

    suite('Nivell 1 amb ?formes= (mode guia): els nivells 1 i 2 de la Maryam per separat');
    const compta = (formes, n = 600) => {
        const c = {};
        for (let k = 0; k < n; k++) {
            const f = forma(MathEngine.generateEquation(0, { nivell: 1, formes }));
            c[f] = (c[f] || 0) + 1;
        }
        return c;
    };
    const u = compta('un-pas'),
        d = compta('dos-passos');
    ok("un-pas: només equacions d'un pas", u['un-pas'] === 600, JSON.stringify(u));
    ok(
        "dos-passos: sobretot de dos passos, i alguna d'un pas de repàs",
        d['dos-passos'] > 360 && d['un-pas'] > 60 && d['un-pas'] + d['dos-passos'] === 600,
        JSON.stringify(d)
    );
    ok('sense formes: el nivell 1 de sempre (les dues formes)', Object.keys(compta(null)).length === 2);
    const passos = MathEngine.determineSteps(MathEngine.generateEquation(0, { prova: true }));
    ok(
        'nivell 1: un sol pas (dividir pel coeficient)',
        passos.length === 1 && passos[0].type === 'solve',
        JSON.stringify(passos.map(p => p.type))
    );

    finish("Prova de nivell d'equacions");
})();
