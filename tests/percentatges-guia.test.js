/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/percentatges-guia.test.js
 * ROL: El que «Percentatges» fa per a la Maryam (repositori guia, tema «Percentatges»): la prova de nivell
 *      (js/percentatges/prova-nivell.js), les preguntes de les centèsimes (?tipus=decimal, math-engine.js
 *      decimalPE) i el percentatge d'una xifra de les tandes de la Maryam (generaPreguntaPE amb { unaXifra }).
 * ARQUITECTURA: un fitxer a part de tests/percentatges.test.js perquè l'atzar amb llavor d'aquell no canviï.
 *      Cada solució es recalcula aquí, amb els nombres de les dades del problema.
 * ÚS: node tests/percentatges-guia.test.js
 * ============================================================================
 */
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, eq, finish, loadModule } = require('./harness');

const w = loadModule(
    [
        'js/utils.js',
        'js/algebra/racionals.js',
        'js/passos/correccio.js',
        'js/percentatges/strings.js',
        'js/percentatges/math-engine.js',
        'js/percentatges/errors.js',
    ],
    { seed: 20261214 }
);
const num = c => (Array.isArray(c) ? c[0] / c[1] : c);
const quasi = (u, v) => Math.abs(u - v) < 1e-9 * (1 + Math.abs(u));
const BAD_TEXT = /\bundefined\b|\bNaN\b|\bInfinity\b|\[object Object\]|\bnull\b|\.\d/;

(async () => {
    const P = await import(pathToFileURL(path.join(ROOT, 'js/percentatges/prova-nivell.js')).href);
    const B = { encert: true, intents: 1, ajuda: false };
    const B2 = { encert: true, intents: 2, ajuda: false };
    const M3 = { encert: true, intents: 3, ajuda: false };
    const F = { encert: false, intents: 3, ajuda: false };

    suite(
        '1. La prova de nivell: dos problemes dels passos 1 i 3, un del 4 i un del 6 (l’escala de 7 passos, revisió «Coherència», 18/12/2026)'
    );
    eq(
        '6 posicions i 7 problemes com a màxim (el de reserva, 19/12/2026)',
        [P.POSICIONS, P.MAX_PREGUNTES].join(),
        '6,7'
    );
    eq(
        'la posició del problema següent: els ben fets fins ara',
        JSON.stringify([[], [B], [B, F], [B, F, B]].map(P.posicio)),
        '[0,1,1,2]'
    );
    eq('pas de cada pregunta', JSON.stringify([0, 1, 2, 3, 4, 5].map(P.pasDe)), '[1,1,3,3,4,6]');
    eq(
        'tipus de cada pregunta',
        JSON.stringify([0, 1, 2, 3, 4, 5].map(P.tipusDe)),
        '["calcul","calcul","variacio","variacio","variacio","encadenats"]'
    );
    eq('una pregunta de més és de l’últim pas', P.pasDe(9), 6);
    eq('signe de cada pregunta', JSON.stringify([0, 1, 2, 3, 4, 5].map(P.signeDe)), '[0,0,1,1,-1,0]');
    ok('comença', P.continua([]));
    ok('continua després d’una de bona (1r o 2n intent)', P.continua([B]) && P.continua([B, B2]));
    ok(
        'la primera fallada no l’atura: ve un problema de reserva del mateix pas',
        P.continua([F]) && P.continua([B, F])
    );
    ok('s’atura a la segona fallada («Aquest no el sé» també ho és)', !P.continua([F, F]) && !P.continua([B, F, B, F]));
    ok(
        'el 3r intent i «Mira com es resol» són fallades',
        !P.continua([B, M3, M3]) && !P.continua([{ ...B, ajuda: true }, M3])
    );
    ok('s’atura després de 6', !P.continua([B, B, B, B, B, B]));
    eq('cap de bona → 0', P.assolit([F]), 0);
    eq('una sola bona del pas 1 → 0', P.assolit([B, F]), 0);
    eq('les dues del pas 1 → pas 1', P.assolit([B, B2, F]), 1);
    eq('una fallada i la reserva bé: compta', P.assolit([B, F, B2, B, B, F]), 3);
    eq('el pas 6 amb la reserva → pas 6', P.assolit([B, B, B, B, B, F, B]), 6);
    eq('fins als augments → pas 3', P.assolit([B, B2, B, B, F]), 3);
    eq('fins a les rebaixes → pas 4', P.assolit([B, B2, B, B, B, F]), 4);
    eq('les sis → pas 6', P.assolit([B, B, B, B, B, B]), 6);
    eq('el nivell dels problemes (C3)', P.NIVELL, 2);
    {
        // la Maryam: ?signe= fixa augments o rebaixes, i dosCamins demana només el resultat (sense imposar l'índex)
        const a = w.generaPreguntaPE('variacio', 2, { signe: 1, dosCamins: true });
        const r = w.generaPreguntaPE('variacio', 2, { signe: -1, dosCamins: true });
        ok('signe 1: un augment', a.dades.signe === 1 && r.dades.signe === -1);
        ok('dos camins: un sol pas, el resultat', a.passos.length === 1 && a.passos[0].id === 'final');
        ok('sense opcions, com sempre: l’índex i el resultat', w.generaPreguntaPE('variacio', 2).passos.length === 2);
    }
    for (const t of P.TIPUS) ok(`${t} és un tipus de math-engine.js`, Object.values(w.TIPUS_PE).flat().includes(t));

    suite('2. ?tipus=decimal: les centèsimes (decisió D1)');
    {
        eq('?tipus=decimal', JSON.stringify(w.TIPUS_PE.decimal), '["decimal"]');
        eq('tipusPE(decimal)', w.tipusPE('decimal', 2), 'decimal');
        const formes = {};
        let unaXifra = 0;
        const errors = [];
        const N = 3000;
        for (let i = 0; i < N && errors.length < 5; i++) {
            const q = w.generaPreguntaPE('decimal', 2);
            const { forma, p, signe } = q.dades;
            const err = m => errors.push(`${q.enunciat}: ${m}`);
            formes[forma] = (formes[forma] || 0) + 1;
            if (p <= 9) unaXifra++;
            if (q.passos.length !== 1) err('un sol pas');
            if (BAD_TEXT.test(q.enunciat) || !q.passos[0].enunciat || /undefined|NaN/.test(q.passos[0].linia))
                err('escriptura');
            const pas = q.passos[0];
            const [camp] = Object.keys(pas.camps);
            const sol = num(pas.solucio[camp]);
            const esperat =
                forma === 'decimal'
                    ? p / 100
                    : forma === 'lectura'
                      ? p
                      : 1 + ((forma === 'augment' ? 1 : -1) * p) / 100;
            if (!quasi(sol, esperat)) err(`solució ${sol} ≠ ${esperat}`);
            if (forma === 'lectura' && !q.passos[0].linia.includes(signe > 0 ? 'puja' : 'baixa')) err('puja o baixa');
            const fals = pas.dades.distractors[camp];
            if (fals.some(([v]) => quasi(num(v), sol))) err('un valor fals és el bo');
            // L'errada ÷100: amb un percentatge d'una xifra, sempre hi és (0,4 per 4 %, × 1,4 per +4 %, 40 per × 1,04)
            if (p <= 9 && !fals.some(([, e]) => e === 'DECIMAL_5')) err('sense l’errada ÷100');
            for (const [v, e] of fals)
                if (w.diagnosticaPE(pas, { [camp]: v })?.errorType !== e) err(`el diagnòstic de ${e}`);
        }
        eq(`${N} preguntes sense errors`, errors.join(' | '), '');
        ok(
            'surten les quatre formes',
            ['decimal', 'augment', 'rebaixa', 'lectura'].every(f => formes[f] > N / 8),
            JSON.stringify(formes)
        );
        ok('la majoria, d’una xifra', unaXifra > N / 2, String(unaXifra));
    }

    suite('3. L’errada ÷100 als índexs (el codi DECIMAL_5, el que la Maryam aplega amb «5 % = 0,5»)');
    {
        const q = { passos: [] };
        for (let i = 0; i < 500 && !q.passos.length; i++) {
            const g = w.generaPreguntaPE('decimal', 2);
            if (g.dades.forma === 'augment' && g.dades.p === 4) Object.assign(q, g);
        }
        ok('hi ha un «puja un 4 %»', q.passos.length === 1);
        if (q.passos.length) {
            const pas = q.passos[0];
            eq('× 1,4 per +4 % → DECIMAL_5', w.diagnosticaPE(pas, { i: [7, 5] })?.errorType, 'DECIMAL_5');
            eq('× 0,04 per +4 % → INDEX_SENSE_1', w.diagnosticaPE(pas, { i: [1, 25] })?.errorType, 'INDEX_SENSE_1');
        }
    }

    suite('4. Un percentatge d’una xifra a les tandes de la Maryam (decisió C3)');
    for (const tipus of ['calcul', 'variacio']) {
        const errors = [];
        for (let i = 0; i < 1000 && errors.length < 3; i++) {
            const q = w.generaPreguntaPE(tipus, 2, { unaXifra: true });
            const { p, q: Q, r } = q.dades;
            if (!(Number.isInteger(p) && p >= 2 && p <= 9)) errors.push(`p = ${p}`);
            const esperat = tipus === 'calcul' ? (p * Q) / 100 : Q * (1 + (q.dades.signe * p) / 100);
            if (!quasi(num(r), esperat)) errors.push(`resultat de ${q.enunciat}`);
        }
        eq(`${tipus}, nivell 2: sempre d'una xifra, i el resultat bé`, errors.join(' | '), '');
        let grans = 0;
        for (let i = 0; i < 300; i++) if (w.generaPreguntaPE(tipus, 2).dades.p >= 10) grans++;
        ok(`${tipus} sense l’opció: com sempre (també de dues xifres)`, grans > 100, String(grans));
        let altres = 0;
        for (let i = 0; i < 300; i++) if (w.generaPreguntaPE(tipus, 3, { unaXifra: true }).dades.p >= 10) altres++;
        ok(`${tipus}, nivell 3: l’opció no hi fa res`, altres > 50, String(altres));
    }
    ok('preu: l’opció no hi fa res', w.generaPreguntaPE('inversPreu', 2, { unaXifra: true }).passos.length === 2);

    suite('5. La revisió «Coherència» de la guia (18/12/2026): IVA, dos camins, centèsimes en context, «factor»');
    {
        const iva = w.generaPreguntaPE('variacio', 2, { iva: true, dosCamins: true });
        ok(
            'IVA: un augment del 21 %',
            iva.dades.p === 21 && iva.dades.signe === 1 && /IVA del 21/.test(iva.enunciat),
            iva.enunciat
        );
        ok('IVA: el preu amb IVA = preu · 1,21', quasi(num(iva.dades.r), iva.dades.q * 1.21));
        const incl = w.generaPreguntaPE('inversPreu', 2, { iva: true });
        ok(
            'IVA inclòs: el preu d’abans d’un 21 %',
            incl.dades.p === 21 && incl.dades.signe === 1 && /IVA del 21 % inclòs/.test(incl.enunciat),
            incl.enunciat
        );
        ok('IVA inclòs: preu sense IVA · 1,21 = preu amb IVA', quasi(num(incl.dades.f), incl.dades.q * 1.21));
        eq(
            'dos camins, rebaixa: una consigna que no en tria cap (frase del David)',
            w.generaPreguntaPE('variacio', 2, { dosCamins: true, signe: -1 }).passos[0].enunciat,
            "Calcula el preu nou, després d'haver aplicat la rebaixa."
        );
        eq(
            'dos camins, augment',
            w.generaPreguntaPE('variacio', 2, { dosCamins: true, signe: 1 }).passos[0].enunciat,
            "Calcula el preu nou, després d'haver aplicat l'augment."
        );
        ok(
            'un sol camí (el factor): la seva consigna',
            /índex/.test(w.generaPreguntaPE('variacio', 2).passos[1].enunciat)
        );
        const calcul = Array.from({ length: 200 }, () => w.generaPreguntaPE('decimal', 2, { formes: 'calcul' }));
        ok(
            'centèsimes «calcul»: només el decimal, dins d’un càlcul',
            calcul.every(q => q.dades.forma === 'decimal' && /Per calcular el .* %/.test(q.enunciat))
        );
        const vari = Array.from({ length: 200 }, () => w.generaPreguntaPE('decimal', 2, { formes: 'variacio' }));
        ok(
            'centèsimes «variacio»: el factor d’un preu, mai el decimal sol',
            vari.every(q => q.dades.forma !== 'decimal' && /Un preu de .* €/.test(q.enunciat))
        );
        ok(
            'centèsimes sense formes: com sempre (també «Quin nombre decimal és…»)',
            Array.from({ length: 200 }, () => w.generaPreguntaPE('decimal', 2)).some(q =>
                /^Quin nombre decimal/.test(q.enunciat)
            )
        );
        const f = w.TEXTOS_PE.alFactor;
        eq(
            '«factor multiplicador» (M3)',
            f('Per quant es multiplica? (l’índex de variació)'),
            'Per quant es multiplica? (el factor multiplicador)'
        );
        eq('… també «per l’índex»', f('Multiplica per l’índex.'), 'Multiplica pel factor.');
        ok(
            '… a tots els diagnòstics, cap «índex»',
            Object.values(w.ERRORS_PE || {}).every(e => !/índex/i.test(f(e.missatge || '') + f(e.etiqueta || '')))
        );
    }

    suite('6. El pas 1 amb la Maryam: primer el resultat, després el decimal (David, 18/12/2026)');
    {
        const qs = [1, 2, 3].flatMap(n =>
            Array.from({ length: 150 }, () => w.generaPreguntaPE('calcul', n, { resultatPrimer: true }))
        );
        ok(
            'primer el resultat, sense imposar cap camí',
            qs.every(
                q => q.passos[0].id === 'resultat' && !q.passos[0].lliure && q.passos[0].enunciat === 'Calcula-ho.'
            )
        );
        ok(
            'després, la lectura: un pas lliure',
            qs.every(q => q.passos.length === 2 && q.passos[1].lliure === true)
        );
        ok(
            'la lectura: (p · q)/100 = ▢ · q, el decimal de p %',
            qs
                .filter(q => !q.dades.ambFraccio)
                .every(
                    q =>
                        q.passos[1].id === 'decimal' &&
                        quasi(num(q.passos[1].solucio.d), num(q.dades.p) / 100) &&
                        /dfrac\{.*\\cdot.*\}\{100\}/.test(q.passos[1].plantilla[0].tex)
                )
        );
        ok(
            '… al nivell 1, de vegades amb la fracció',
            qs.some(q => q.dades.ambFraccio && q.passos[1].id === 'fraccio')
        );
        ok(
            'el resultat: p % de q',
            qs.every(q => quasi(num(q.passos[0].solucio.r), (num(q.dades.p) * num(q.dades.q)) / 100))
        );
        ok(
            'sense l’opció, com sempre: primer el decimal',
            Array.from({ length: 100 }, () => w.generaPreguntaPE('calcul', 2)).every(
                q => q.passos[0].id === 'decimal' && !q.passos.some(p => p.lliure)
            )
        );
        ok(
            'l’opció no toca els altres tipus',
            !w.generaPreguntaPE('variacio', 2, { resultatPrimer: true }).passos.some(p => p.lliure)
        );
    }

    finish('Percentatges amb la Maryam');
})();
