/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/arrencada-guia.test.js
 * ROL: una activitat oberta per la Maryam (guia=), com a repte (repte=) o com a prova (prova=) no ensenya, mentre
 *   arrenca, el menú de reptes ni una carcassa buida: js/arrenca-guia.js, carregat al <head> de cada activitat, posa
 *   la classe `arrenca-guia` (css/shared.css la manté amagada) i js/arrencada.js la treu quan l'arrencada ha acabat.
 *   Aquí: cada activitat carrega l'script abans de la primera fulla d'estil; el CSS i el mòdul hi són; el mòdul treu la classe i no fa
 *   res sense ella. El que es veu al navegador, fotograma a fotograma: tests/navegador/flaix-guia.js.
 * ÚS: node tests/arrencada-guia.test.js
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, eq, finish } = require('./harness');

// Les activitats que la Maryam obre amb guia= (resources.json de la guia, «returns: true»), cada una amb el seu mòdul.
const ACTIVITATS = [
    'potencies',
    'percentatges',
    'equacions',
    'fraccions',
    'triangle-rectangle',
    'sistemes-equacions',
    'llenguatge-algebraic',
    'enters',
    'expressions-algebraiques',
    'mcd-mcm',
    'recta',
    'equacions-segon-grau',
];
const llegeix = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

suite("L'script del <head> de cada activitat");
for (const a of ACTIVITATS) {
    const html = llegeix(a + '.html');
    const cap = html.slice(0, html.indexOf('</head>'));
    const etiqueta = '<script src="js/arrenca-guia.js"></script>';
    eq(a + ': hi carrega js/arrenca-guia.js una sola vegada', cap.split(etiqueta).length - 1, 1);
    ok(a + ": abans de la primera fulla d'estil", cap.indexOf(etiqueta) < cap.indexOf('<link rel="stylesheet"'));
    ok(a + ': enllaça css/shared.css', cap.includes('css/shared.css'));
    ok(a + ': cap JS dins del <head> més que window.APP_CONFIG', !/arrenca-guia'\)/.test(cap));
}

suite("La condició de l'script");
const font = llegeix('js/arrenca-guia.js');
const re = new RegExp(font.match(/if \(!(\/\[\?&\]\([^)]*\)=\/)\.test\(location\.search\)\)/)[1].slice(1, -1));
for (const [q, esperat] of [
    ['?guia=ABCD2345&repte=3', true],
    ['?repte=3&totaloperations=5', true],
    ['?totaloperations=11&prova=nivell', true],
    ['?totaloperations=5&maxintents=2', false],
    ['', false],
    ['?xguia=1', false],
    ['?nivell=2', false],
])
    eq(`«${q}»`, re.test(q), esperat);
ok('és un script clàssic (cap import ni export)', !/^\s*(import|export)\s/m.test(font));
ok('amb el temporitzador de seguretat de 4 s', /classList\.remove\('arrenca-guia'\)[^]*?4000/.test(font));

suite('El CSS i el mòdul');
const css = llegeix('css/shared.css');
ok('shared.css amaga el cos amb la classe', /html\.arrenca-guia body\s*\{\s*visibility:\s*hidden;\s*\}/.test(css));
ok(
    'shared.css posa el fons de la pàgina',
    /html\.arrenca-guia\s*\{\s*background-color:\s*var\(--bg-color\);\s*\}/.test(css)
);
ok('game-core.js importa arrencada.js', /^import '\.\/arrencada\.js';/m.test(llegeix('js/game-core.js')));

(async () => {
    const carrega = async (classes, n, actiu = null) => {
        const timers = [];
        const cursor = [];
        const casella = (nom, amagada) => ({
            offsetParent: amagada ? null : {},
            tabIndex: 0,
            focus: () => cursor.push(nom),
        });
        const llista = new Set(classes);
        globalThis.document = {
            documentElement: { classList: { contains: c => llista.has(c), remove: c => llista.delete(c) } },
            body: 'el cos',
            activeElement: actiu || 'el cos',
            querySelectorAll: () => [casella('amagada', true), casella('primera'), casella('segona')],
        };
        globalThis.setTimeout = (f, ms) => timers.push([f, ms]);
        const m = await import(pathToFileURL(path.join(ROOT, 'js/arrencada.js')).href + '?cas=' + n);
        return { m, timers, llista, cursor };
    };
    const realSetTimeout = globalThis.setTimeout;
    suite('js/arrencada.js');
    let c = await carrega(['arrenca-guia'], 1);
    eq('amb la classe: un sol temporitzador, a 0 ms', JSON.stringify(c.timers.map(t => t[1])), '[0]');
    ok('abans del temporitzador, la classe hi és', c.llista.has('arrenca-guia'));
    c.timers[0][0]();
    ok('en saltar, treu la classe', !c.llista.has('arrenca-guia'));
    eq('i posa el cursor a la primera casella que es veu', c.cursor.join(), 'primera');
    c = await carrega(['arrenca-guia'], 3, 'un botó');
    c.timers[0][0]();
    eq('si el cursor ja és en un altre lloc, no el mou', c.cursor.length, 0);
    c = await carrega([], 2);
    eq('sense la classe: cap temporitzador', c.timers.length, 0);
    globalThis.setTimeout = realSetTimeout;
    delete globalThis.document;
    finish('Arrencada amb la Maryam');
})();
