/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/guia.test.js
 * ROL: Tests del «mode guia» (js/guia.js i js/guia-pur.js): l'activitat oberta per la Maryam amb ?guia=.
 *   - el rellotge (temps visible i pauses), la mateixa regla que guia/js/io/rellotge.js;
 *   - l'adreça de «Torna a la Maryam»: base64url del JSON, que es llegeix igual;
 *   - les opcions de llenguatge algebraic: error d'ordre o d'operació, sobre tot el banc;
 *   - els errors de signe nous d'equacions (agrupar i resoldre): mai la resposta bona;
 *   - recordResult (game-core.js) apunta cada pregunta, i dadesRetorn() fa el que espera la Maryam;
 *   - dins la seva capa, li diu quantes preguntes porta acabades, i només a ella.
 *   Sense ?guia=, el mòdul no fa res: ho comprova tests/esm.test.js, que carrega game-core.js sense paràmetres.
 * ÚS: node tests/guia.test.js
 * ============================================================================
 */
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, eq, finish } = require('./harness');

// Una activitat oberta per la Maryam: equacions.html?guia=<testimoni>
globalThis.window = globalThis;
globalThis.location = { search: '?guia=ABCD2345&totaloperations=5', pathname: '/equacions.html' };
// (dins la capa de la Maryam: la finestra de fora és la seva)
const aMaryam = [];
globalThis.parent = { postMessage: (m, origen) => aMaryam.push([m.tipus, m.tk, m.n, origen].join(' ')) };
const _mem = {};
globalThis.localStorage = {
    getItem: k => (k in _mem ? _mem[k] : null),
    setItem: (k, v) => (_mem[k] = String(v)),
    removeItem: k => delete _mem[k],
};

const load = f => import(pathToFileURL(path.join(ROOT, f)).href);

(async () => {
    const P = await load('js/guia-pur.js');

    suite('El testimoni');
    ok('vuit caràcters 0-9 A-Z', P.testimoniValid('ABCD2345') && P.testimoniValid('0123Z0ZZ'));
    ok(
        'qualsevol altra cosa, no',
        !['1', '', 'abcd2345', 'ABCD234', 'ABCD23456', null, undefined].some(v => P.testimoniValid(v))
    );

    suite('El rellotge (temps visible i pauses)');
    const s = x => x * 1000;
    const r = P.creaRellotge(0, true);
    r.toca(s(30));
    r.toca(s(130));
    r.visible(s(200), false);
    eq('amagada, no compta', JSON.stringify(r.foto(s(500))), JSON.stringify({ visible: 200, pauses: [100, 70] }));
    r.visible(s(800), true);
    eq(
        'la pausa que dura ja compta',
        JSON.stringify(r.foto(s(900))),
        JSON.stringify({ visible: 300, pauses: [100, 70, 100] })
    );
    r.toca(s(910));
    r.toca(s(950));
    eq(
        '40 s no és una pausa',
        JSON.stringify(r.foto(s(960))),
        JSON.stringify({ visible: 360, pauses: [100, 70, 110] })
    );
    const h = P.creaRellotge(0, false);
    eq("una pàgina que s'obre amagada", JSON.stringify(h.foto(s(100))), JSON.stringify({ visible: 0, pauses: [] }));

    suite("L'adreça de «Torna a la Maryam»");
    const dades = {
        tk: 'ABCD2345',
        act: 'equacions',
        durada: 431,
        visible: 402,
        pauses: [75],
        preguntes: [{ encert: true, intents: 1, ajuda: false, segons: 40, errors: ['AILLAR_SIGNE'], id: 'àé−' }],
    };
    const adr = P.adrecaRetorn(dades);
    ok(
        'https://guia.step-quiz.net/#r1.operacions.<base64url>',
        /^https:\/\/guia\.step-quiz\.net\/#r1\.operacions\.[A-Za-z0-9_-]+$/.test(adr),
        adr.slice(0, 60)
    );
    const tornat = JSON.parse(Buffer.from(adr.split('.').pop(), 'base64url').toString('utf8'));
    eq('es llegeix igual (també els accents i el signe menys)', JSON.stringify(tornat), JSON.stringify(dades));
    eq("el missatge (millora C) porta el mateix text que l'adreça", `${P.DESTI}#r1.${P.textRetorn(dades)}`, adr);
    eq('i va només a la Maryam', P.ORIGEN_GUIA, 'https://guia.step-quiz.net');
    // les còpies de GitHub Pages (13/12/2026): cadascuna torna a la Maryam del seu propi domini, i a cap altre lloc
    eq('a GitHub, torna a la Maryam de GitHub', P.destiDe('step-quiz.github.io'), 'https://step-quiz.github.io/guia/');
    eq('i el missatge va a GitHub', P.origenDe('step-quiz.github.io'), 'https://step-quiz.github.io');
    eq('a step-quiz.net, a guia.step-quiz.net', P.destiDe('step-quiz.net'), 'https://guia.step-quiz.net/');
    eq('i qualsevol altre domini, també', P.origenDe('exemple.github.io'), 'https://guia.step-quiz.net');

    suite('Llenguatge algebraic: quin error és cada opció');
    const casos = [
        ['2x + 3', '2(x + 3)', 'TRADUCCIO_ORDRE'],
        ['x − 8', '8 − x', 'TRADUCCIO_ORDRE'],
        ['\\frac{x + 2}{2}', '\\frac{x}{2} + 2', 'TRADUCCIO_ORDRE'],
        ['x² + 2', '(x + 2)²', 'TRADUCCIO_ORDRE'],
        ['2x', 'x + 2', 'TRADUCCIO_OPERACIO'],
        ['x + 5', 'x − 5', 'TRADUCCIO_OPERACIO'],
        ['\\frac{x}{4}', '4x', 'TRADUCCIO_OPERACIO'],
        ['3x', 'x³', 'TRADUCCIO_OPERACIO'],
        ['x + 2', 'x + 1', null],
        ['5x', '2x + 10', null],
    ];
    for (const [bona, triada, tipus] of casos) eq(`${bona} → ${triada}`, P.tipusTraduccio(bona, triada), tipus);
    const { QuestionBank } = await load('js/llenguatge-algebraic/question-bank.js');
    const comptes = { TRADUCCIO_ORDRE: 0, TRADUCCIO_OPERACIO: 0, null: 0 };
    let bones = 0;
    for (let k = 0; k < 3000; k++) {
        const { question: q } = QuestionBank.pick([]);
        if (P.tipusTraduccio(q.answer, q.answer) === 'TRADUCCIO_ORDRE') bones++;
        for (const d of q.distractors) comptes[P.tipusTraduccio(q.answer, d)]++;
    }
    ok(
        "sobre tot el banc: n'hi ha de tots dos tipus, i n'hi ha que no en són cap",
        comptes.TRADUCCIO_ORDRE > 300 && comptes.TRADUCCIO_OPERACIO > 1000 && comptes.null > 500,
        JSON.stringify(comptes)
    );
    eq("la resposta bona comparada amb ella mateixa és «del mateix ordre» (mai no s'arriba a comparar)", bones, 3000);

    suite('Equacions: els errors de signe en agrupar i en resoldre');
    const { MathEngine } = await load('js/equacions/math-engine.js');
    let nous = 0;
    const dolents = [];
    for (const nivell of [1, 2, 3])
        for (let k = 0; k < 1500; k++) {
            const e = MathEngine.generateEquation(nivell, k % 5);
            for (const p of MathEngine.determineSteps(e)) {
                if (!['group_x', 'group_num', 'solve'].includes(p.type)) continue;
                for (const [v, m, etiqueta] of p.errors || []) {
                    nous++;
                    if (v === p.answer || !m) dolents.push(`${p.type}: ${v}`);
                    if (etiqueta !== (p.type === 'solve' ? 'DIVIDIR_SIGNE' : 'AILLAR_SIGNE'))
                        dolents.push(`${p.type}: ${etiqueta}`);
                }
            }
        }
    ok(
        `${nous} errors reconeguts: mai la resposta bona, i amb l'etiqueta del seu pas`,
        nous > 3000 && !dolents.length,
        dolents.slice(0, 3).join('; ')
    );

    suite('Mode guia: cada pregunta, i el que es porta a la Maryam');
    const G = await load('js/guia.js');
    const core = await load('js/game-core.js');
    ok('mode guia, amb testimoni', G.MODE_GUIA && G.TESTIMONI === 'ABCD2345');
    const pas = n => `guia-pas ABCD2345 ${n} https://guia.step-quiz.net`;
    eq('en obrir-se, la Maryam sap que no en porta cap', aMaryam.join(), pas(0));
    G.anotaError('AILLAR_SIGNE');
    core.recordResult(2);
    core.recordResult(1);
    G.anotaError('DIVIDIR_SIGNE');
    G.anotaError('AILLAR_SIGNE');
    core.recordResult(4);
    const d = G.dadesRetorn();
    eq('tres preguntes', d.preguntes.length, 3);
    eq('i ho ha sabut a cada una que acaba', aMaryam.join(), [0, 1, 2, 3].map(pas).join());
    ok(
        'cap sense ajuda no diu que en tingués',
        d.preguntes.every(p => !p.ajuda && !('comenca' in p))
    );
    eq(
        'a la segona, amb el seu error',
        JSON.stringify([d.preguntes[0].encert, d.preguntes[0].intents, d.preguntes[0].errors]),
        JSON.stringify([true, 2, ['AILLAR_SIGNE']])
    );
    eq(
        'a la primera, sense errors',
        JSON.stringify([d.preguntes[1].encert, d.preguntes[1].intents, d.preguntes[1].errors]),
        JSON.stringify([true, 1, []])
    );
    ok(
        'fallada: encert fals, tots els intents i els dos errors',
        d.preguntes[2].encert === false && d.preguntes[2].intents >= 1 && d.preguntes[2].errors.length === 2
    );
    ok(
        'tk, act (la pàgina), durada, visible, pauses',
        d.tk === 'ABCD2345' &&
            d.act === 'equacions' &&
            Number.isInteger(d.durada) &&
            Number.isInteger(d.visible) &&
            Array.isArray(d.pauses)
    );
    ok(
        "cada pregunta diu si s'ha obert «Mira com es resol», i quant ha durat",
        d.preguntes.every(p => p.ajuda === false && Number.isInteger(p.segons))
    );
    // La prova de nivell (equacions.html?prova=nivell): cada pregunta porta el seu nivell a la Maryam
    G.marcaPregunta({ nivell: 3 });
    core.recordResult(1);
    G.marcaPregunta({ nivell: 'x' });
    core.recordResult(1);
    const dn = G.dadesRetorn().preguntes;
    eq(
        'prova de nivell: la pregunta porta el nivell; un nivell que no ho és, no',
        JSON.stringify([dn[3].nivell, 'nivell' in dn[4]]),
        JSON.stringify([3, false])
    );

    suite('Continuar on ho havia deixat (la pestanya es tanca sense voler)');
    const { FixedSessions } = await load('js/fixed-sessions.js');
    ok(
        'en mode guia, la llavor és el testimoni (sense ser una sessió fixa)',
        FixedSessions && FixedSessions.guia === true && FixedSessions.key === 'GABCD2345'
    );
    FixedSessions.seed('s0-q2');
    const a1 = [Math.random(), Math.random()];
    FixedSessions.seed('s0-q2');
    const a2 = [Math.random(), Math.random()];
    eq('la mateixa pregunta, el mateix atzar', JSON.stringify(a1), JSON.stringify(a2));
    const estat = {
        act: 'equacions',
        operacions: 5,
        sessions: 1,
        seguent: 3,
        punts: 18,
        resultats: [2, 1, 4],
        historial: [{ q: 'x' }],
        fetes: 3,
    };
    G.desaProgres(estat);
    const p = G.llegeixProgres({ act: 'equacions', operacions: 5, sessions: 1 });
    ok('es desa i es llegeix', p && p.seguent === 3 && p.punts === 18 && p.guia.preguntes.length === 5);
    ok(
        'una altra activitat, o un altre nombre de preguntes: no',
        !G.llegeixProgres({ act: 'enters', operacions: 5, sessions: 1 })
    );
    G.desaProgres(estat);
    ok('', !G.llegeixProgres({ act: 'equacions', operacions: 10, sessions: 1 }));
    G.desaProgres({ ...estat, sessions: 2 });
    ok("amb més d'una sessió no es desa", !G.llegeixProgres({ act: 'equacions', operacions: 5, sessions: 1 }));
    G.desaProgres(estat);
    const k = Object.keys(_mem)[0];
    const vell = JSON.parse(_mem[k]);
    vell.desat -= 13 * 3600 * 1000;
    _mem[k] = JSON.stringify(vell);
    ok('caduca en 12 hores', !G.llegeixProgres({ act: 'equacions', operacions: 5, sessions: 1 }));
    G.restauraGuia({
        inici: Date.now() - 600000,
        preguntes: [{ encert: true, intents: 1, ajuda: false, segons: 30, errors: [] }],
        visible: 400,
        pauses: [70],
    });
    const d2 = G.dadesRetorn();
    ok(
        "restaurat: les preguntes d'abans, el temps d'abans i la durada des de la primera obertura",
        d2.preguntes.length === 1 && d2.visible >= 400 && d2.pauses[0] === 70 && d2.durada >= 600
    );
    eq('i la Maryam sap per on va', aMaryam.at(-1), pas(1));

    suite('Les activitats que obre la Maryam: sense «Codi», «Mira com es resol» ni «Sessió 1 de 1» (M1, 16/12/2026)');
    {
        const fs = require('fs');
        const llig = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
        ok(
            "js/guia.js marca la pàgina (body.amb-maryam) quan la Maryam l'obre amb un testimoni",
            /if \(TESTIMONI && typeof document !== 'undefined' && document\.body\) document\.body\.classList\.add\('amb-maryam'\);/.test(
                llig('js/guia.js')
            )
        );
        const css = llig('css/shared.css');
        ok(
            'css/shared.css hi amaga «Codi», els dos «Mira com es resol», la sessió, «Punts» i «Intents»',
            ['#codi-icona', '#mira-com', '.jp-enllac', '#session-display', '#score-display', '#attempts-display'].every(
                x => new RegExp(`\\.amb-maryam ${x.replace('.', '\\.')}[,\\s]`).test(css)
            ) && /display: none !important;/.test(css)
        );
        // every page Maryam opens (content/resources.json of guia) carries css/shared.css
        const pagines = [
            'equacions',
            'enters',
            'llenguatge-algebraic',
            'expressions-algebraiques',
            'fraccio-decimal-percentatge',
            'percentatges',
            'sistemes-equacions',
            'fraccions',
            'mcd-mcm',
        ];
        const sense = pagines.filter(p => !/href="css\/shared\.css"/.test(llig(`${p}.html`)));
        ok('totes les pàgines que obre la Maryam enllacen css/shared.css', !sense.length, sense.join(', '));
        // sense punts ni «Intents esgotats» (el David, 31/12/2026): la franja, Fraccions i Sistemes
        ok(
            'la franja no diu els punts amb la Maryam',
            /punts: ambPunts && !propi && !TESTIMONI \? sumats : null,/.test(llig('js/game-core.js'))
        );
        ok(
            'Fraccions i Sistemes, sense «Intents esgotats» amb la Maryam',
            /TESTIMONI \? \{ solucio \} : \{ titol: `Intents esgotats\./.test(llig('js/fraccions/fraccions.js')) &&
                /TESTIMONI \? '' : 'Intents esgotats\. '/.test(llig('js/sistemes-equacions/sistemes-equacions.js'))
        );
    }

    finish('Mode guia');
})();
