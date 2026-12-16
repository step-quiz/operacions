/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/intents-guia.test.js
 * ROL: amb ?guia= (una activitat oberta per la Maryam), MAX_INTENTS és sempre 2, digui el que digui
 *   ?maxintents= (o si no el diu); sense ?guia=, el de sempre. Decisió del David: per a totes les activitats.
 * ÚS: node tests/intents-guia.test.js
 * ============================================================================
 */
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, eq, finish } = require('./harness');

globalThis.window = globalThis;
let n = 0;
const amb = async search => {
    globalThis.location = { search, pathname: '/llenguatge-algebraic.html', href: 'https://step-quiz.net/x' + search };
    const u = pathToFileURL(path.join(ROOT, 'js/config.js')).href + '?cas=' + n++;
    return (await import(u)).MAX_INTENTS;
};

(async () => {
    suite('Intents amb la Maryam');
    eq('?guia= sense maxintents: 2', await amb('?guia=ABCD2345&totaloperations=5'), 2);
    eq('?guia= amb maxintents=4: 2', await amb('?guia=ABCD2345&maxintents=4'), 2);
    eq('?guia= amb maxintents=1: 2', await amb('?maxintents=1&guia=ABCD2345'), 2);
    eq('sense ?guia=: el de sempre (4)', await amb('?totaloperations=5'), 4);
    eq('sense ?guia=, maxintents=3: 3', await amb('?maxintents=3'), 3);
    finish('Intents amb la Maryam');
})();
