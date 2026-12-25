/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/contracte-guia.test.js
 * ROL: El contracte amb la Maryam (repositori guia, ARCHITECTURE.md §7.5), amb els casos de prova de la guia.
 *      tests/contracte-guia.json és una còpia exacta del fitxer que genera la guia (el seu scripts/contracte.mjs,
 *      a partir del seu propi codi). Aquí es passen contra el codi d'operacions:
 *   - el testimoni (js/guia-pur.js testimoniValid) i a quina Maryam es torna (destiDe, origenDe);
 *   - el rellotge (creaRellotge): cada foto ha de ser la mateixa que la de la Maryam;
 *   - l'adreça de tornada (textRetorn): exactament el text que la Maryam llegeix;
 *   - la prova de nivell (js/equacions/prova-nivell.js): «ben feta», el nivell assolit i les constants;
 *   - la primera activitat: la confiança que arriba a l'adreça (js/confianca.js) i quants passos té l'escala.
 *   El JSON no s'edita aquí: es canvia a la guia, s'hi regenera i es copia, igual, a operacions i a repas.
 * ÚS: node tests/contracte-guia.test.js
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, eq, finish } = require('./harness');

const load = f => import(pathToFileURL(path.join(ROOT, f)).href);
const C = JSON.parse(fs.readFileSync(path.join(__dirname, 'contracte-guia.json'), 'utf8'));
const json = JSON.stringify;

(async () => {
    const P = await load('js/guia-pur.js');
    const N = await load('js/equacions/prova-nivell.js');
    const Confianca = await load('js/confianca.js');
    const { PASSOS } = await load('js/primera/regles.js');

    suite('Les constants');
    eq('una pausa és de 60 s o més', P.PAUSA_MIN, C.constants.PAUSA_MIN);
    eq('preguntes de la prova de nivell', N.MAX_PREGUNTES, C.constants.PROVA_PREGUNTES);
    eq('preguntes per nivell', N.PER_NIVELL, C.constants.PROVA_PER_NIVELL);
    eq('nivells', N.NIVELLS, C.constants.PROVA_NIVELLS);
    eq('preguntes de reserva (la segona ocasió, 19/12/2026)', N.MAX_PREGUNTES - N.POSICIONS, C.constants.PROVA_RESERVA);

    suite('El testimoni i a quina Maryam es torna');
    for (const t of C.testimonis.valids) ok(`${t}: sí`, P.testimoniValid(t));
    for (const t of C.testimonis.invalids) ok(`${json(t)}: no`, !P.testimoniValid(t));
    for (const m of C.mirall) {
        eq(`des de ${m.host}, a ${m.desti}`, P.destiDe(m.host), m.desti);
        eq(`i el missatge, a ${m.origen}`, P.origenDe(m.host), m.origen);
    }

    suite('El rellotge: cada foto, la de la Maryam');
    for (const r of C.rellotges) {
        const k = P.creaRellotge(r.inici, r.visible);
        const dolentes = [];
        for (const [op, t, ...a] of r.passos) {
            if (op === 'toca') k.toca(t);
            else if (op === 'visible') k.visible(t, a[0]);
            else if (op === 'toques') for (let i = 0; i < a[1]; i++) k.toca(t + i * a[0]);
            else if (op === 'foto') {
                if (json(k.foto(t)) !== json(a[0])) dolentes.push(`${t}: ${json(k.foto(t)).slice(0, 80)}`);
            } else dolentes.push(`pas desconegut: ${op}`);
        }
        ok(r.nom, !dolentes.length, dolentes.join('; '));
    }

    suite("L'adreça de tornada: el text que la Maryam llegeix");
    for (const r of C.retorns) eq(r.nom, P.textRetorn(r.dades), `operacions.${r.base64url}`);

    suite('La prova de nivell');
    for (const b of C.bona) eq(`${json(b.pregunta)}: ${b.bona ? 'ben feta' : 'no'}`, N.bona(b.pregunta), b.bona);
    for (const p of C.proves) {
        // cada pregunta és del nivell de la seva posició: les ben fetes d'abans (la de reserva repeteix la posició)
        ok(
            `${p.nom}: cada pregunta és del seu nivell`,
            p.preguntes.every((q, i) => N.nivellDe(N.posicio(p.preguntes.slice(0, i))) === q.nivell)
        );
        ok(`${p.nom}: la prova s'acaba on diu`, !N.continua(p.preguntes) || p.preguntes.length < N.MAX_PREGUNTES);
        eq(`${p.nom}: nivell ${p.nivell}`, N.assolit(p.preguntes), p.nivell);
    }

    suite('La primera activitat');
    eq('els passos de l’escala', PASSOS, C.constants.PRIMERA_PASSOS);
    for (const p of C.paraules) eq(`paraula=${p.text}`, json(Confianca.llegeix(p.text)), json(p.paraula));

    finish('Contracte amb la Maryam');
})();
