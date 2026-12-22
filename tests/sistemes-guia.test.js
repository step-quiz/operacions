/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/sistemes-guia.test.js
 * ROL: El que «Sistemes d'equacions» fa per a la Maryam (repositori guia, tema «Sistemes d'equacions»): la prova de
 *      nivell (js/sistemes-equacions/prova-nivell.js, ?prova=nivell) i el nivell «reducció» només multiplicant
 *      (?metode=reduccio&tipus=multiplica, en mode guia: genRepte2 amb { tipus: 'multiply' }).
 * ARQUITECTURA: un fitxer a part de tests/sistemes-equacions-pissarra.test.js perquè l'atzar amb llavor d'aquell no
 *      canviï. Cada sistema es comprova aquí amb els seus nombres.
 * ÚS: node tests/sistemes-guia.test.js
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, eq, finish, loadModule } = require('./harness');

const w = loadModule(['js/utils.js', 'js/sistemes-equacions/math-engine.js'], { seed: 20261216 });

/** Un sistema compatible determinat amb la solució (x0, y0) entera. */
const valid = p =>
    p.a1 * p.b2 - p.a2 * p.b1 !== 0 &&
    Number.isInteger(p.x0) &&
    Number.isInteger(p.y0) &&
    p.a1 * p.x0 + p.b1 * p.y0 === p.c1 &&
    p.a2 * p.x0 + p.b2 * p.y0 === p.c2;

/** Reducció multiplicant: una equació per `factor` deixa la lletra eliminada amb coeficients oposats. */
function multiplicant(p) {
    if (p.type !== 'reduc' || p.tipus !== 'multiply' || ![2, 3].includes(p.factor)) return false;
    const [c1, c2] = p.elimVar === 'x' ? [p.a1, p.a2] : [p.b1, p.b2];
    return p.elimEq === 1 ? c1 * p.factor + c2 === 0 : c2 * p.factor + c1 === 0;
}

(async () => {
    const P = await import(pathToFileURL(path.join(ROOT, 'js/sistemes-equacions/prova-nivell.js')).href);
    const B = { encert: true, intents: 1, ajuda: false };
    const B2 = { encert: true, intents: 2, ajuda: false };
    const M3 = { encert: true, intents: 3, ajuda: false };
    const AJ = { encert: true, intents: 1, ajuda: true };
    const F = { encert: false, intents: 4, ajuda: false };

    suite('1. La prova de nivell: substitució i reducció multiplicant (decisions A2 i E3)');
    eq(
        '2 nivells, 2 sistemes per nivell, 4 posicions i 5 com a màxim (el de reserva, 19/12/2026)',
        [P.NIVELLS, P.PER_NIVELL, P.POSICIONS, P.MAX_PREGUNTES].join(),
        '2,2,4,5'
    );
    eq('nivell de cada pregunta', JSON.stringify([0, 1, 2, 3, 9].map(P.nivellDe)), '[1,1,2,2,2]');
    eq(
        'mètode de cada pregunta',
        JSON.stringify([0, 1, 2, 3].map(P.repteDe)),
        '[{"repte":1},{"repte":1},{"repte":2,"tipus":"multiply"},{"repte":2,"tipus":"multiply"}]'
    );
    eq('la pissarra de cada nivell (substitució 1, multiplicant 3)', [1, 2].map(P.nivellResolucio).join(), '1,3');
    ok('ben fet: cap error o un (codi 1 o 2), sense ajuda', P.bona(B) && P.bona(B2));
    ok('no: dos errors o més, ajuda o resolt per la pàgina', !P.bona(M3) && !P.bona(AJ) && !P.bona(F));
    ok('comença, i continua mentre surten bé', P.continua([]) && P.continua([B]) && P.continua([B, B2, B]));
    ok("el primer que no surt bé no l'atura: ve el de reserva", P.continua([F]) && P.continua([B, M3]));
    ok("s'atura al segon que no surt bé, també a mig nivell", !P.continua([F, F]) && !P.continua([B, M3, B, AJ]));
    ok(
        "s'atura després de 4 ben fets",
        P.continua([B, B, B]) && !P.continua([B, B, B, B]) && !P.continua([F, B, B, B, B])
    );
    eq('cap nivell', P.assolit([B, F, F]), 0);
    eq('amb el de reserva, el nivell compta', P.assolit([B, F, B2, F]), 1);
    eq('la substitució', P.assolit([B, B2, F]), 1);
    eq('tots dos', P.assolit([B, B, B, B2]), 2);
    eq('un nivell a mitges no compta', P.assolit([B, B, B]), 1);

    suite('2. Els sistemes de cada pregunta de la prova (math-engine.js)');
    {
        const dolents = [];
        for (let k = 0; k < 500; k++)
            for (let i = 0; i < P.MAX_PREGUNTES; i++) {
                const r = P.repteDe(i);
                const p = r.repte === 1 ? w.genRepte1(i) : w.genRepte2(i, { tipus: r.tipus });
                const bo = valid(p) && (r.repte === 1 ? p.type === 'subst' : multiplicant(p));
                if (!bo && dolents.length < 3) dolents.push(`${i}: ${JSON.stringify(p)}`);
            }
        ok(
            '500 proves: substitució al nivell 1, reducció multiplicant al 2, solució entera',
            !dolents.length,
            dolents.join('\n      → ')
        );
    }

    suite('3. ?tipus=multiplica (mode guia): genRepte2 només multiplicant');
    {
        const tipus = { direct: 0, multiply: 0 };
        let bons = true;
        for (let k = 0; k < 600; k++) {
            const p = w.genRepte2(k % 5, { tipus: 'multiply' });
            tipus[p.tipus]++;
            if (!valid(p) || !multiplicant(p)) bons = false;
        }
        eq(
            '600 sistemes, tots multiplicant (també el primer de la sessió)',
            JSON.stringify(tipus),
            '{"direct":0,"multiply":600}'
        );
        ok('tots vàlids: una equació per 2 o per 3 i la lletra s’elimina', bons);
        const directes = w.genRepte2(1, { tipus: 'direct' });
        ok('{ tipus: "direct" } també es pot fixar', directes.tipus === 'direct' && valid(directes));
        const sense = { direct: 0, multiply: 0 };
        for (let k = 0; k < 900; k++) sense[w.genRepte2(1).tipus]++;
        ok(
            'sense opcions, el de sempre: més directes que multiplicant',
            sense.direct > 450 && sense.multiply > 150,
            JSON.stringify(sense)
        );
        ok('sense opcions, el primer de la sessió és directe', w.genRepte2(0).tipus === 'direct');
    }

    suite("4. L'activitat (sistemes-equacions.js i .html)");
    {
        const act = fs.readFileSync(path.join(ROOT, 'js/sistemes-equacions/sistemes-equacions.js'), 'utf8');
        const html = fs.readFileSync(path.join(ROOT, 'sistemes-equacions.html'), 'utf8');
        ok(
            '?tipus=multiplica només en mode guia',
            /const NOMES_MULTIPLICA = MODE_GUIA && /.test(act) &&
                /genRepte2\(i, NOMES_MULTIPLICA \? \{ tipus: 'multiply' \} : undefined\)/.test(act)
        );
        ok(
            'la prova: cada pregunta porta el nivell de la seva posició a la Maryam i acaba al segon sistema que no surt bé',
            /var posicio = PROVA \? Prova\.posicio\(fetesProva\(\)\) : 0;/.test(act) &&
                /marcaPregunta\(\{ nivell: Prova\.nivellDe\(posicio\) \}\)/.test(act) &&
                /darrera: PROVA && !Prova\.continua\(fetesProva\(\)\)/.test(act)
        );
        ok('la prova comença sense el menú', /if \(PROVA\) \{\s*selectRepte\(/.test(act));
        ok(
            'amb la Maryam, dos intents per pas: al segon error del pas, el sistema no surt (i es reinicia a cada pas)',
            /stepPoints === 0 \|\| \(MODE_GUIA && errorsPas >= INTENTS_GUIA\)/.test(act) &&
                /currentStepIdx\+\+;\s*errorsPas = 0;/.test(act) &&
                /stepPoints = 10;[^\n]*\n\s*errorsPas = 0;/.test(act)
        );
        ok(
            'la prova no mostra «Mira com es resol» ni «Mira-ho a la gràfica»',
            /const n = PROVA \? 0 :/.test(act) && /if \(!PROVA\) posaBotoGrafica\(/.test(act)
        );
        ok(
            'amb la Maryam, ni punts ni «Sessió 1 de 1»',
            /\.prova-maryam #score-display,\s*\.prova-maryam #session-display \{ display: none !important; \}/.test(
                html
            )
        );
    }

    finish("Sistemes d'equacions amb la Maryam");
})();
