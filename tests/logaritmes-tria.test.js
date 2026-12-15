/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/logaritmes-tria.test.js
 * ROL: La tria de la prova al navegador de les equacions dels logaritmes (tests/logaritmes-tria.js), sense
 *      navegador i amb milers d'equacions: a cada pas de tria de cada equació generada, ha de trobar exactament una
 *      opció, la marcada com a bona. Si falla aquí, la prova al navegador fallaria de tant en tant.
 * ÚS: node tests/logaritmes-tria.test.js
 * ============================================================================
 */
'use strict';
const { suite, ok, finish, loadModule } = require('./harness');
const { triaBones } = require('./logaritmes-tria');

const w = loadModule(
    [
        'js/utils.js',
        'js/algebra/racionals.js',
        'js/passos/taula-signes.js',
        'js/passos/correccio.js',
        'js/logaritmes/strings.js',
        'js/logaritmes/math-engine.js',
        'js/logaritmes/equacions.js',
        'js/logaritmes/errors.js',
    ],
    { seed: 20261215 }
);
const { generaPreguntaEQ } = w;
// the formulas of a statement, as the browser test reads them (the annotations KaTeX leaves for each $…$)
const formules = text => [...String(text).matchAll(/\$([^$]+)\$/g)].map(m => m[1]);

const PER_NIVELL = 1500;
suite('La tria de l’opció bona a cada pas, en ' + 3 * PER_NIVELL + ' equacions');
const dolentes = [];
const vistes = {};
for (const nivell of [1, 2, 3])
    for (let k = 0; k < PER_NIVELL; k++) {
        const q = generaPreguntaEQ({ nivell });
        for (const pas of q.passos) {
            if (pas.mena !== 'tria') continue;
            const textos = pas.opcions.map(o => o[1]);
            const bona = pas.opcions.find(o => o[0] === 'ok')[1];
            let bones;
            try {
                bones = triaBones({ textos, enunciat: formules(pas.enunciat), eq: q.eq });
            } catch (e) {
                bones = ['error: ' + e.message];
            }
            vistes[q.tipus + '/' + pas.id] = (vistes[q.tipus + '/' + pas.id] || 0) + 1;
            if (bones.length !== 1 || bones[0] !== bona)
                dolentes.push(`${q.tipus}/${pas.id}: ${q.eq} → [${bones.join(' | ')}] (bona: ${bona})`);
        }
    }
ok(
    'cada pas de tria té exactament una opció bona, la correcta',
    !dolentes.length,
    `${dolentes.length} malament; ` + dolentes.slice(0, 5).join('\n      → ')
);
ok(
    'hi surten tots els tipus de pas de tria',
    Object.keys(vistes).length >= 8,
    Object.entries(vistes)
        .map(([k, n]) => `${k} ${n}`)
        .join(', ')
);
finish('LA TRIA DE LA PROVA DELS LOGARITMES');
