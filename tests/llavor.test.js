/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/llavor.test.js
 * ROL: Tests del número de l'exercici de «Resolució pas a pas» (js/resolucio/llavor.js, decisió 29):
 *      amb el mateix número, el mateix exercici, a TOTES les pissarres del registre.
 * ARQUITECTURA:
 * - 1. ambLlavor: el mateix número dona la mateixa seqüència; Math.random torna a ser el d'abans
 *   (també si la funció falla); llegeixLlavor només accepta nombres.
 * - 2. Cada activitat del registre (js/resolucio/activitats.js, importada com a mòdul de Node) i
 *   cada nivell: l'exercici i els seus passos amb un número; després, uns quants exercicis amb
 *   altres números; i un altre cop el primer número: ha de donar el mateix (cap generador no pot
 *   guardar res entre exercicis, com feia genRepte2 de potències amb l'ordre dels casos). També amb
 *   tot el detall obert.
 * ÚS: node tests/llavor.test.js
 * ============================================================================
 */
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, eq, finish } = require('./harness');

(async () => {
    const url = f => pathToFileURL(path.join(ROOT, f)).href;
    const { ambLlavor, llegeixLlavor, novaLlavor } = await import(url('js/resolucio/llavor.js'));
    const { ACTIVITATS } = await import(url('js/resolucio/activitats.js'));

    suite('1. ambLlavor, novaLlavor, llegeixLlavor');
    {
        const seq = s => ambLlavor(s, () => Array.from({ length: 5 }, Math.random).join());
        eq('el mateix número, la mateixa seqüència', seq(4242), seq(4242));
        ok('un altre número, una altra seqüència', seq(4242) !== seq(4243));
        const original = Math.random;
        try {
            ambLlavor(1, () => {
                throw new Error('x');
            });
        } catch {
            /* esperat */
        }
        ok('Math.random torna a ser el d’abans, també si la funció falla', Math.random === original);
        const ns = Array.from({ length: 2000 }, novaLlavor);
        ok(
            'novaLlavor: de 1000 a 99999',
            ns.every(n => Number.isInteger(n) && n >= 1000 && n <= 99999)
        );
        eq(
            'llegeixLlavor',
            [llegeixLlavor('48213'), llegeixLlavor('4e3'), llegeixLlavor(''), llegeixLlavor(null)].join(),
            '48213,,,'
        );
    }

    suite('2. Totes les pissarres: el mateix número, el mateix exercici');
    for (const [clau, a] of Object.entries(ACTIVITATS)) {
        const proc = await a.carrega();
        const nivells = (a.nivells || proc.NIVELLS).map(n => (Array.isArray(n) ? n[0] : n));
        const mal = [];
        for (const nv of nivells) {
            const guio = (s, totObert) =>
                ambLlavor(s, () => {
                    const ex = proc.exercici(nv);
                    let ps = proc.passos(ex);
                    if (totObert) ps = proc.passos(ex, { oberts: new Set(ps.filter(p => p.teDetall).map(p => p.id)) });
                    return JSON.stringify(ps.map(p => [p.text, p.files]));
                });
            for (const s of [4242, 77, 99991]) {
                const abans = [guio(s, false), guio(s, true)];
                for (let i = 0; i < 5; i++) guio(1000 + 37 * i, i % 2 === 0);
                if (guio(s, false) !== abans[0] || guio(s, true) !== abans[1]) mal.push(`nivell ${nv}, número ${s}`);
            }
        }
        ok(
            `${clau}: ${nivells.length} nivells, el mateix exercici amb el mateix número`,
            !mal.length,
            mal.slice(0, 3).join('; ')
        );
    }

    finish('TESTS DEL NÚMERO DE L’EXERCICI');
})();
