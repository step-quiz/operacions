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

    suite('Nivell de cada pregunta (2 per nivell des del 14/12/2026)');
    eq(
        '0, 1 → 1; 2, 3 → 2 … 8, 9 → 5',
        JSON.stringify([0, 1, 2, 3, 4, 7, 8, 9].map(P.nivellDe)),
        JSON.stringify([1, 1, 2, 2, 3, 4, 5, 5])
    );
    eq('10 preguntes com a màxim (el totaloperations màxim de config.js)', P.MAX_PREGUNTES, 10);
    eq(
        "el ?nivell= de l'activitat per a cada nivell de l'escala",
        JSON.stringify([1, 2, 3, 4, 5].map(P.nivellActivitat)),
        JSON.stringify([1, 1, 2, 3, 4])
    );

    suite('Ben feta: al 1r o al 2n intent, sense ajuda (la regla de la Maryam)');
    ok('1r i 2n intent, sí', P.bona(B) && P.bona(B2));
    ok('3r intent, ajuda o fallada, no', !P.bona(M3) && !P.bona(AJ) && !P.bona(F));

    suite('Quan continua: fins a la primera que no surt bé');
    ok('al principi, i mentre totes surten bé', P.continua([]) && P.continua([B]) && P.continua([B, B2, B, B]));
    ok(
        "la primera que no surt bé l'atura, també a mig nivell",
        !P.continua([F]) && !P.continua([B, M3]) && !P.continua([B, B, B, AJ])
    );
    ok("10 preguntes: s'atura", !P.continua(Array(10).fill(B)));

    suite('Nivell assolit: les dues del nivell ben fetes');
    eq('cap', P.assolit([B, F]), 0);
    eq("el 2 (s'atura al 3)", P.assolit([B, B, B2, B, B, F]), 2);
    eq('tots: el 5', P.assolit(Array(10).fill(B)), 5);
    eq('un nivell a mitges no compta', P.assolit([B, B, B]), 1);
    eq('una de dues no supera el nivell', P.assolit([B, F]), 0);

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
    ok('300 proves de 10 equacions: cada nivell, la seva forma i una solució entera', totes);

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
