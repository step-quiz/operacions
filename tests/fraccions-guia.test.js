/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/fraccions-guia.test.js
 * ROL: El que «Operacions amb fraccions» fa per a la Maryam (repositori guia, temes «Sumar i restar fraccions» i
 *      «Multiplicar i dividir fraccions»): cada nivell s'obre directament per l'adreça (?tipus=suma&nivell=1|2|3,
 *      ?tipus=producte), sense el menú; sense ?tipus=, el menú de sempre. I les dues proves de nivell
 *      (?prova=nivell&tipus=suma|producte, js/fraccions/prova-nivell.js).
 * ÚS: node tests/fraccions-guia.test.js
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, eq, finish } = require('./harness');

const act = fs.readFileSync(path.join(ROOT, 'js/fraccions/fraccions.js'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'fraccions.html'), 'utf8');

suite("1. L'adreça tria el mode i el nivell (decisió A1)");
ok('llegeix urlParams de config.js', /import \{[^}]*\burlParams\b[^}]*\} from '\.\.\/config\.js';/.test(act));
ok(
    '?tipus=suma → suma i resta, ?tipus=producte → producte i divisió',
    /const MODES_URL = \{ suma: 'addsub', producte: 'muldiv' \};/.test(act)
);
ok(
    '?nivell= de la suma: 1, 2 o 3 (sense, o amb un altre valor, el 3, com el desplegable)',
    /const nivellUrl = \[1, 2, 3\]\.find\(n => String\(n\) === urlParams\.get\('nivell'\)\) \|\| 3;/.test(act)
);
ok(
    'amb ?tipus=, comença de seguida; sense, el menú de sempre',
    /if \(modeUrl\) selectMode\(modeUrl, modeUrl === 'addsub' \? nivellUrl : undefined\);\s*else showScreen\('menu-screen'\);/.test(
        act
    ) && (act.match(/showScreen\('menu-screen'\)/g) || []).length === 1
);
ok(
    'des del menú, el nivell del desplegable (selectMode amb un sol argument)',
    /currentLevelSelection = nivell \|\| parseInt\(document\.getElementById\('addsub-level'\)\.value\);/.test(act)
);
ok(
    '«Mira com es resol» segueix el mode i el nivell (1–3 la suma, 4 el producte)',
    /const nivell = mode === 'addsub' \? currentLevelSelection : 4;/.test(act)
);

(async () => {
    const P = await import(pathToFileURL(path.join(ROOT, 'js/fraccions/prova-nivell.js')).href);
    const B = { encert: true, intents: 1, ajuda: false };
    const B2 = { encert: true, intents: 2, ajuda: false };
    const M3 = { encert: true, intents: 3, ajuda: false };
    const AJ = { encert: true, intents: 1, ajuda: true };
    const F = { encert: false, intents: 2, ajuda: false };

    suite('2. Les proves de nivell: sumar i restar (3 nivells), multiplicar i dividir (1); 3 operacions per nivell');
    eq('3 per nivell', P.PER_NIVELL, 3);
    eq('preguntes de cada prova', [P.maxPreguntes('suma'), P.maxPreguntes('producte')].join(), '9,3');
    eq(
        'el tipus: suma, producte, i si no la suma',
        ['suma', 'producte', '', 'x'].map(P.tipusDe).join(),
        'suma,producte,suma,suma'
    );
    eq(
        'nivell de cada pregunta de la suma',
        JSON.stringify([0, 1, 2, 3, 5, 6, 8, 11].map(i => P.nivellDe('suma', i))),
        '[1,1,1,2,2,3,3,3]'
    );
    eq('el producte, sempre el nivell 1', JSON.stringify([0, 2, 5].map(i => P.nivellDe('producte', i))), '[1,1,1]');
    ok(
        'ben feta: al 1r o al 2n intent, sense ajuda',
        P.bona(B) && P.bona(B2) && !P.bona(M3) && !P.bona(AJ) && !P.bona(F)
    );
    ok('continua mentre surten bé', P.continua('suma', []) && P.continua('suma', [B, B2, B, B]));
    ok("s'atura a la primera que no surt bé", !P.continua('suma', [B, F]) && !P.continua('producte', [M3]));
    ok("s'atura al final de cada prova", !P.continua('suma', Array(9).fill(B)) && !P.continua('producte', [B, B, B]));
    eq('cap', P.assolit('suma', [B, F]), 0);
    eq('el mateix denominador', P.assolit('suma', [B, B, B, B2, F]), 1);
    eq('tots tres', P.assolit('suma', Array(9).fill(B)), 3);
    eq('el producte', P.assolit('producte', [B, B, B2]), 1);
    eq('el producte a mitges no', P.assolit('producte', [B, B]), 0);

    suite("3. L'activitat (fraccions.js i .html)");
    ok(
        'cada pregunta de la prova porta el seu nivell, i el problema és del nivell',
        /const nivell = Prova\.nivellDe\(TIPUS_PROVA, state\.currentOperation\);\s*if \(currentMode === 'addsub'\) currentLevelSelection = nivell;\s*marcaPregunta\(\{ nivell \}\);/.test(
            act
        )
    );
    ok('acaba a la primera que no surt bé', /darrera: !Prova\.continua\(TIPUS_PROVA, fetesProva\(\)\)/.test(act));
    ok(
        'la prova comença de seguida, amb el seu tipus',
        /if \(PROVA\) selectMode\(TIPUS_PROVA === 'producte' \? 'muldiv' : 'addsub'/.test(act)
    );
    ok('la prova no mostra «Mira com es resol»', /els\.miraCom\.style\.display = PROVA \? 'none' : ''/.test(act));
    ok(
        'amb la Maryam, ni punts ni «Sessió 1 de 1»',
        /\.prova-maryam #score-display,\s*\.prova-maryam #session-display \{ display: none !important; \}/.test(html)
    );

    finish('Fraccions amb la Maryam');
})();
