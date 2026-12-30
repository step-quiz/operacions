/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/potencies-repte3.test.js
 * ROL: Repte 3 de «Potències» (notació científica): un error de veritat resta un intent.
 *      «Mantissa incorrecta.» i «Exponent incorrecte.» (un camp bo, l'altre no) es
 *      comptaven com un avís suau: no restaven intent i es podia provar sense límit.
 *      Un avís suau (classe «important»: la coma decimal, «no és notació científica»)
 *      continua sense restar-ne.
 * ARQUITECTURA: checkStep de js/potencies/potencies.js, executat tal com és amb un DOM
 *      mínim (potencies.js és un mòdul de pàgina: no es pot carregar sencer sense navegador),
 *      i els textos i les classes que posa validate() del repte 3.
 * ÚS: node tests/potencies-repte3.test.js
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { ROOT, suite, ok, eq, finish } = require('./harness');

const src = fs.readFileSync(path.join(ROOT, 'js/potencies/potencies.js'), 'utf8');

suite('1. checkStep: qui resta intent');
{
    const fn = src.match(/function checkStep\(\) \{[\s\S]*?\n\}/);
    ok('checkStep existeix', !!fn);
    /** What the page does after a wrong answer, with the feedback validate() leaves (text, class). */
    const prova = (text, classe, res = false) => {
        const calls = { flash: 0, penalitza: 0, buida: 0, final: 0 };
        const feedback = { innerText: '', className: '' };
        const ctx = {
            state: { isTransitioning: false },
            isPenalizing: false,
            els: { stepFeedback: feedback },
            currentStepIdx: 0,
            currentSteps: [
                {
                    validate: () => {
                        feedback.innerText = text;
                        feedback.className = classe;
                        return res;
                    },
                },
            ],
            avisaCasellaBuida: () => false, // cap casella buida
            flashError: () => calls.flash++,
            penalize: () => calls.penalitza++,
            clearAndFocus: () => calls.buida++,
            finalizeProblem: () => calls.final++,
            showCurrentStep: () => {},
            setTimeout: () => {},
        };
        ctx.state.attemptsLeft = 2;
        vm.runInNewContext(fn[0] + '\ncheckStep();', ctx);
        return { calls, idx: ctx.currentStepIdx };
    };
    const error = prova('Exponent incorrecte.', 'error');
    eq('«Exponent incorrecte.» (classe error): resta un intent', error.calls.penalitza, 1);
    ok('… i buida la casella dolenta com qualsevol error', error.calls.flash === 1 && error.calls.buida === 1);
    eq(
        '«Mantissa incorrecta.» (classe error): resta un intent',
        prova('Mantissa incorrecta.', 'error').calls.penalitza,
        1
    );
    eq(
        'un avís suau (classe important): no en resta',
        prova('Recorda que has de fer servir coma decimal (,)', 'important').calls.penalitza,
        0
    );
    eq(
        '«no és notació científica» (important): no en resta',
        prova('Els càlculs són correctes, però…', 'important').calls.penalitza,
        0
    );
    ok('un avís suau no buida ni fa tremolar', (c => c.flash + c.buida === 0)(prova('Avís', 'important').calls));
    eq('sense text al feedback (tots dos camps dolents): en resta un', prova('', '').calls.penalitza, 1);
    const be = prova('', '', true);
    ok('una resposta bona no resta res i passa de pas', be.calls.penalitza === 0 && be.idx === 1);
}

suite('2. Repte 3: els missatges de validate() i les seves classes');
{
    const classeDe = text => {
        const m = src.match(new RegExp(`innerText = '${text}';\\s*els\\.stepFeedback\\.className = '(\\w+)'`));
        return m && m[1];
    };
    eq('«Exponent incorrecte.» porta la classe error', classeDe('Exponent incorrecte\\.'), 'error');
    eq('«Mantissa incorrecta.» porta la classe error', classeDe('Mantissa incorrecta\\.'), 'error');
    eq(
        'la coma decimal és un avís (important)',
        classeDe('Recorda que has de fer servir coma decimal \\(,\\)'),
        'important'
    );
    ok(
        "checkStep només perdona un text que no és d'error",
        /innerText !== '' &&\s+!\['error', 'signe'\]\.includes\(els\.stepFeedback\.className\)/.test(src)
    );
}

finish('potencies-repte3.test.js');
