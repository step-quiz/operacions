/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/maryam-potencies-pitagores.test.js
 * ROL: Els temes «Potències» i «Teorema de Pitàgores» de la Maryam (repositori guia; decisions del David del
 *      18/12/2026): la prova de nivell genèrica (js/prova-nivell.js, T3: l'escala a l'adreça), potencies.html amb
 *      ?repte= i la prova, triangle-rectangle.html amb ?nivell=, la prova i un sol intent amb la Maryam
 *      (APP_CONFIG.opcions), i els problemes nous de cada nivell (js/triangle-rectangle/problemes.js).
 * ÚS: node tests/maryam-potencies-pitagores.test.js
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, eq, finish } = require('./harness');

const llegeix = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const importa = f => import(pathToFileURL(path.join(ROOT, f)).href);

(async () => {
    const P = await importa('js/prova-nivell.js');
    const q = s => new URLSearchParams(s);

    suite("1. La prova de nivell genèrica: l'escala a l'adreça");
    const e = P.escalaDe(q('prova=nivell&escala=1,2,4,3,5&per=2'), [1, 2, 3, 4, 5]);
    eq(
        'escala, per i passos',
        JSON.stringify(e),
        JSON.stringify({ escala: [1, 2, 4, 3, 5], per: 2, passos: [1, 2, 3, 4, 5] })
    );
    eq(
        '10 posicions i 11 preguntes com a màxim (la de reserva, 19/12/2026)',
        [P.posicions(e), P.maxPreguntes(e)].join(),
        '10,11'
    );
    eq(
        'les preguntes 0–9: el repte de cada una',
        [...Array(10).keys()].map(i => P.nivellDe(e, i)).join(''),
        '1122443355'
    );
    eq('i el graó que diuen a la Maryam', [...Array(10).keys()].map(i => P.passDe(e, i)).join(''), '1122334455');
    eq("més enllà de l'última, el nivell més alt", P.nivellDe(e, 30), 5);
    eq(
        'cada pregunta, dins del seu nivell',
        [...Array(10).keys()].map(i => P.dinsDelNivell(e, i)).join(''),
        '0101010101'
    );
    eq('per defecte, 3 per nivell', P.escalaDe(q('escala=1,2,3'), [1, 2, 3]).per, 3);
    eq('passos explícits', P.escalaDe(q('escala=1,2&per=1&passos=2,5'), [1, 2]).passos.join(), '2,5');
    for (const [s, per] of [
        ['escala=1,9', 'un nivell que la pàgina no té'],
        ['escala=1,1', 'repetit'],
        ['escala=', 'buida'],
        ['escala=1,2,3&per=6', 'per > 5'],
        ['escala=1,2,3,4,5&per=4', 'més de 15 preguntes'],
        ['escala=1,2&passos=1', 'passos de més o de menys'],
        ['escala=a,b', 'no són nombres'],
    ])
        eq(`sense escala bona: ${per}`, P.escalaDe(q(s), [1, 2, 3, 4, 5]), null);
    const be = { encert: true, intents: 1, ajuda: false };
    const no = { encert: false, intents: 2, ajuda: false };
    ok("continua sense cap pregunta i després d'una ben feta", P.continua(e, []) && P.continua(e, [be]));
    ok(
        "la primera que no és ben feta no l'atura: ve la de reserva",
        P.continua(e, [be, no]) && P.posicio([be, no]) === 1
    );
    ok("s'atura a la segona que no és ben feta", !P.continua(e, [be, no, be, no]));
    ok("s'atura a l'última", !P.continua(e, Array(10).fill(be)) && !P.continua(e, [no, ...Array(10).fill(be)]));
    eq(
        'el nivell assolit, amb la reserva',
        [P.assolit(e, [be, be, be, no, be, no]), P.assolit(e, Array(10).fill(be))].join(),
        '2,5'
    );
    ok(
        '«bé»: al 2n intent sí; amb «Mira com es resol», no',
        P.bona({ encert: true, intents: 2 }) && !P.bona({ encert: true, intents: 1, ajuda: true })
    );
    eq('assolit: cap', P.assolit(e, [be, no]), 0);
    eq('assolit: els dos primers nivells', P.assolit(e, [be, be, be, be, be, no]), 2);
    eq('assolit: tot', P.assolit(e, Array(10).fill(be)), 5);
    eq('assolit, amb passos explícits', P.assolit(P.escalaDe(q('escala=1,2&per=1&passos=2,5'), [1, 2]), [be, be]), 5);

    suite('2. potencies.html per a la Maryam');
    const pot = llegeix('js/potencies/potencies.js');
    ok(
        '?repte=1–5, sense el menú',
        /const repteUrl = REPTES\.find\(n => String\(n\) === urlParams\.get\('repte'\)\) \|\| 0;/.test(pot) &&
            /else if \(repteUrl\) selectRepte\(repteUrl\);\s*else showScreen\('selection-screen'\);/.test(pot)
    );
    ok(
        "la prova: l'escala de l'adreça o la del tema (1, 2, 4, 3, 5; 2 de cada)",
        pot.includes(
            "Prova.escalaDe(urlParams, REPTES) || Prova.escalaDe(new URLSearchParams('escala=1,2,4,3,5&per=2'), REPTES)"
        )
    );
    ok(
        'cada pregunta de la prova: el repte i el graó de la seva posició per a la Maryam',
        /const posicio = PROVA \? Prova\.posicio\(fetesProva\(\)\) : 0;/.test(pot) &&
            /selectedRepte = Prova\.nivellDe\(ESCALA, posicio\);\s*marcaPregunta\(\{ nivell: Prova\.passDe\(ESCALA, posicio\) \}\);/.test(
                pot
            )
    );
    ok('la prova, sense «Mira com es resol»', pot.includes("els.miraCom.style.display = PROVA ? 'none' : '';"));
    ok(
        "la prova s'atura quan ja no continua (la segona que no surt bé)",
        pot.includes('darrera: !Prova.continua(ESCALA, fetesProva())')
    );

    suite('3. triangle-rectangle.html per a la Maryam');
    const tr = llegeix('js/triangle-rectangle/triangle-rectangle.js');
    const trh = llegeix('triangle-rectangle.html');
    ok(
        '?nivell=1|2|3',
        /const nivellUrl = NIVELLS\.find\(n => String\(n\) === urlParams\.get\('nivell'\)\) \|\| 0;/.test(tr) &&
            tr.includes('if (nivellUrl) return problemaDeNivell(nivellUrl, usats, { arrelsSimples: MODE_GUIA });')
    );
    ok(
        "la prova: l'escala de l'adreça o 1, 2, 3 amb 3 de cada",
        tr.includes("Prova.escalaDe(new URLSearchParams('escala=1,2,3&per=3'), NIVELLS)")
    );
    ok(
        'la prova, sense «Mira com es resol» ni «Ajuda»',
        tr.includes("els.helpBtn.style.display = PROVA || PRIMERA ? 'none' : '';") &&
            tr.includes("els.miraCom.style.display = PROVA || PRIMERA ? 'none' : '';")
    );
    ok(
        'opcions: un sol intent amb la Maryam',
        /opcions:\s+true/.test(trh) &&
            /\? window\.APP_CONFIG\?\.opcions === true\s*\? INTENTS_GUIA_OPCIONS/.test(llegeix('js/config.js'))
    );
    ok(
        'amb les adreces noves, les opcions del mateix tipus que la bona (tests/opcions-i-enunciats.test.js)',
        tr.includes('MARYAM ? distractorsDelMateixTipus(p, !MODE_GUIA) : generateDistractors(p)')
    );

    suite('4. Els problemes de cada nivell (problemes.js)');
    const T = await importa('js/triangle-rectangle/problemes.js');
    eq('arrels simplificades', [12, 13, 18, 50, 72].map(T.arrel).join(' '), '2√3 √13 3√2 5√2 6√2');
    eq(
        'formatVal: la de sempre (√40) i, amb simplifica, la més simplificada',
        [
            T.formatVal(Math.sqrt(40)),
            T.formatVal(Math.sqrt(40), true),
            T.formatVal(5, true),
            T.formatVal(Math.sqrt(2), true),
        ].join(' '),
        '√40 2√10 5 √2'
    );
    eq(
        'els 20 de sempre: 5 de nivell 1, 8 de nivell 2, 7 de nivell 3',
        [1, 2, 3].map(n => T.PROBLEMS.filter(p => T.nivellDelProblema(p) === n).length).join(),
        '5,8,7'
    );
    for (const n of T.NIVELLS) {
        const usats = new Set();
        const ps = Array.from({ length: 10 }, () => T.problemaDeNivell(n, usats));
        ok(
            `nivell ${n}: tots del nivell`,
            ps.every(p => T.nivellDelProblema(p) === n)
        );
        ok(`nivell ${n}: cap de repetit en 10`, new Set(ps.map(T.clau)).size === 10);
        ok(
            `nivell ${n}: Pitàgores es compleix`,
            ps.every(p => {
                const v = k => (k === p.find ? T.evalVal(p.answer) : T.evalVal(p.given[k]));
                return Math.abs(v('b') ** 2 + v('c') ** 2 - v('a') ** 2) < 1e-6;
            })
        );
        ok(
            `nivell ${n}: tres distractors, diferents de la resposta`,
            ps.every(p => {
                const d = T.generateDistractors(p, true);
                return (
                    d.length === 3 &&
                    d.every(x => Math.abs(T.evalVal(x) - T.evalVal(p.answer)) > 1e-3) &&
                    new Set(d).size === 3
                );
            })
        );
    }
    finish('Potències i Pitàgores per a la Maryam');
})();
