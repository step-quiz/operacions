/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/percentatges/math-engine.js
 * ROL: La matemàtica de «Percentatges» (percentatges.html): genera els problemes,
 *      els seus passos i, per a cada pas, els valors que donen els errors típics.
 * ARQUITECTURA: mòdul pur (cap DOM; l'atzar, només als generadors i a través de
 *      utils.js, perquè les sessions fixes el puguin sembrar). Els nombres són
 *      coeficients exactes (un enter o una fracció [n, d]: js/algebra/racionals.js).
 *      Joc comú (js/passos/joc-passos.js) i correcció comuna (js/passos/correccio.js).
 *
 *   TIPUS       calcul      el p % d'una quantitat (abans, el percentatge en decimal o fracció)
 *               variacio    augments i rebaixes amb l'índex de variació (× 1,21, × 0,7)
 *               inversPreu  la quantitat d'abans d'un augment o d'una rebaixa (dividir per l'índex)
 *               inversPart  quin tant per cent representa una part
 *               encadenats  dos canvis seguits (es multipliquen els índexs)
 *               decimal     el percentatge com a decimal i l'índex de variació, una cosa per pregunta
 *                           (4 % = 0,04; puja un 4 % → × 1,04): l'activitat curta de la Maryam per a qui
 *                           oblida dividir per 100 (decisió D1 del David); no surt a l'índex d'operacions
 *   ?tipus=     '' segons el nivell (1: calcul · 2: calcul i variacio · 3: la resta) ·
 *               calcul · variacio · preu (inversPreu) · part (inversPart) ·
 *               invers (els dos inversos, barrejats) · encadenats · decimal
 *   iva         (opció, la Maryam: variacio i inversPreu) un augment del 21 % d'IVA: el preu amb IVA, o el preu sense
 *               IVA a partir del preu amb l'IVA inclòs (revisió «Coherència» de la guia, P3)
 *   formes      (opció de decimal, la Maryam) 'calcul': el percentatge com a decimal, dins d'un càlcul (4 % de 250 € →
 *               × 0,04); 'variacio': el factor d'un augment o d'una rebaixa d'un preu, o llegir-lo (revisió «Coherència»,
 *               M4: sempre en context, mai en abstracte)
 *   resultatPrimer (opció de calcul, la Maryam) primer el resultat, pel camí que vulgui l'alumne (p. ex. (12 · 30)/100),
 *               i després la lectura: (12 · 30)/100 = ▢ · 30, el decimal (o, al nivell 1, la fracció). La lectura és un
 *               pas lliure (pas.lliure, js/passos/joc-passos.js): l'error s'explica i s'apunta, però no resta intents
 *               (David, 18/12/2026: l'Aran pot saber calcular-lo sense saber que 12 % = 0,12)
 *   unaXifra    (opció de generaPreguntaPE, només per a calcul i variacio de nivell 2) un percentatge d'una
 *               xifra: el mode guia en posa almenys un a cada tanda (decisió C3); sense l'opció, l'atzar
 *               es consumeix com sempre
 *   nombres     (opció de generaPreguntaPE, la primera activitat: primera-families.js) els nombres del problema, triats, en
 *               lloc de sortejats: { p, q } · { p, q, signe, prod } · { a, t, k } · { s1, p1, s2, p2 }
 *
 * DEPENDÈNCIES: utils.js, algebra/racionals.js, passos/textos.js i strings.js.
 * ============================================================================
 */

import { gcd, pick, randInt } from '../utils.js';
import {
    coeficient,
    coefsIguals,
    comRacional,
    producteCoef,
    quocientCoef,
    signeCoef,
    sumaCoef,
    texDecimal,
    textDecimal,
} from '../algebra/racionals.js';
import { TEXTOS_PE } from './strings.js';

export const TIPUS_PE = {
    '': null,
    'calcul': ['calcul'],
    'variacio': ['variacio'],
    'preu': ['inversPreu'],
    'part': ['inversPart'],
    'invers': ['inversPreu', 'inversPart'],
    'encadenats': ['encadenats'],
    'decimal': ['decimal'],
};
/** Els ?tipus= només per a la Maryam: el generador d'enllaços d'index.html no els ofereix (decisió O2 del David). */
export const NOMES_MARYAM_PE = Object.freeze(['decimal']);

/** El tipus d'una pregunta: el de ?tipus= o, si no n'hi ha, el que toca al nivell. */
export function tipusPE(opcio, nivell) {
    const llista = TIPUS_PE[opcio];
    if (llista) return pick(llista);
    if (nivell === 1) return 'calcul';
    if (nivell === 2) return pick(['calcul', 'variacio']);
    return pick(['variacio', 'inversPreu', 'inversPart', 'encadenats']);
}

// ── Nombres ──────────────────────────────────────────────────────────────────
const cent = p => quocientCoef(p, 100);
const mes = (x, y) => sumaCoef(x, y);
const menys = (x, y) => sumaCoef(x, producteCoef(y, -1));
const per = (x, y) => producteCoef(x, y);
const entre = (x, y) => quocientCoef(x, y);
/** Si té com a molt `n` decimals (i és positiu). */
const decimalsMax = (x, n = 2) => signeCoef(x) > 0 && 10 ** n % comRacional(x)[1] === 0;

// Escriptura: TeX i text amb coma decimal (els euros, amb dos decimals si en tenen)
const tx = (x, euros = false) => texDecimal(x, { minDecimals: euros ? 2 : 0 });
const tt = (x, euros = false) => textDecimal(x, { minDecimals: euros ? 2 : 0 });
const EUR = { tex: '\\text{€}' };

/** Els valors equivocats d'un camp, sense el bo, sense repetits i positius. */
function netsPE(sol, llista) {
    const nets = [];
    for (const [valor, errorType] of llista) {
        if (signeCoef(valor) <= 0 || coefsIguals(valor, sol) || nets.some(([v]) => coefsIguals(v, valor))) continue;
        nets.push([valor, errorType]);
    }
    return nets;
}

function pasPE(id, plantilla, camp, solucio, distractors, linia, enunciat = id) {
    return {
        id,
        mena: id,
        nom: TEXTOS_PE.nomPas[id],
        enunciat: TEXTOS_PE.enunciat[enunciat],
        plantilla,
        camps: { [camp]: camp === 'f' ? 'racional' : 'decimal' },
        solucio: { [camp]: camp === 'f' ? comRacional(solucio) : solucio },
        dades: { distractors: { [camp]: netsPE(solucio, distractors) } },
        linia,
    };
}

// Índex de variació d'un augment (signe 1) o d'una rebaixa (−1) del p %
const indexPE = (p, signe) => mes(1, per(signe, cent(p)));
const texCanvi = (p, signe) => `${signe > 0 ? '+' : '-'}${tx(p)}\\,\\%`;

function pasIndexPE(id, p, signe, camp = 'i') {
    const index = indexPE(p, signe);
    // (amb un percentatge d'una xifra: 5 % → × 1,5 en lloc de × 1,05)
    const [pn, pd] = comRacional(p);
    const deu = pn < 10 * pd ? [[mes(1, per(signe, entre(p, 10))), 'DECIMAL_5']] : [];
    return pasPE(
        id,
        [{ tex: `${texCanvi(p, signe)} \\;\\Rightarrow\\; \\times` }, { camp }],
        camp,
        index,
        [[cent(p), 'INDEX_SENSE_1'], [indexPE(p, -signe), 'INDEX_SIGNE'], ...deu, [mes(1, p), 'SENSE_100']],
        `${texCanvi(p, signe)} \\;\\Rightarrow\\; \\times ${tx(index)}`
    );
}

// ── Els cinc tipus ───────────────────────────────────────────────────────────
function calculPE(nivell, { unaXifra = false, resultatPrimer = false, nombres = null } = {}) {
    for (;;) {
        let p, q;
        if (nombres) ({ p, q } = nombres);
        else if (nivell === 1) {
            p = pick([10, 20, 25, 50, 75, 5, 30, 40]);
            q = (100 / gcd(p, 100)) * randInt(1, 8);
            if (q < 10 || q > 400) continue;
        } else if (nivell === 2) {
            p = unaXifra ? randInt(2, 9) : randInt(1, 95);
            q = randInt(2, 80) * 5;
        } else {
            p = pick([150, 120, 200, coeficient(5, 2), coeficient(25, 2), coeficient(1, 2), randInt(1, 99)]);
            q = randInt(4, 400);
        }
        const r = per(cent(p), q);
        if (!decimalsMax(r)) continue;
        const ambFraccio = nivell === 1 && [10, 20, 25, 50, 75].includes(p) && randInt(0, 1) === 1;
        // un descompte no passa mai del 100 % (24/12/2026): el 120, el 150 i el 200 %, només sense context
        const [pn, pd] = comRacional(p);
        const botiga = !nombres && randInt(0, 1) === 1 && pn < 100 * pd;
        const prod = pick(TEXTOS_PE.productes);
        const enunciat = botiga
            ? TEXTOS_PE.problema.descompte({ prod, p: tt(p), q: tt(q, true) })
            : TEXTOS_PE.problema.calcul({ p: tt(p), q: tt(q) });
        const unitat = botiga ? [EUR] : [];
        const fraccio = comRacional(cent(p));
        const primer = ambFraccio
            ? pasPE(
                  'fraccio',
                  [{ tex: `${tx(p)}\\,\\% =` }, { camp: 'f' }],
                  'f',
                  cent(p),
                  [
                      [[1, p], 'PERCENT_DEN'],
                      [p, 'SENSE_100'],
                  ],
                  `${tx(p)}\\,\\% = \\dfrac{${fraccio[0]}}{${fraccio[1]}}`
              )
            : pasPE(
                  'decimal',
                  [{ tex: `${tx(p)}\\,\\% =` }, { camp: 'd' }],
                  'd',
                  cent(p),
                  [
                      [p, 'SENSE_100'],
                      [entre(p, 10), 'DECIMAL_5'],
                      [entre(p, 1000), 'COMA'],
                  ],
                  `${tx(p)}\\,\\% = ${tx(cent(p))}`
              );
        const factor = ambFraccio ? `\\dfrac{${fraccio[0]}}{${fraccio[1]}}` : tx(cent(p));
        const segon = pasPE(
            'resultat',
            [{ tex: `${factor} \\cdot ${tx(q)} =` }, { camp: 'r' }, ...unitat],
            'r',
            r,
            [
                [menys(q, p), 'RESTA_PERCENT'],
                [per(p, q), 'SENSE_100'],
                [menys(q, r), 'COMPLEMENT'],
                [per(r, 10), 'COMA'],
                [entre(r, 10), 'COMA'],
            ],
            `${tx(p)}\\,\\% \\text{ de } ${tx(q)} = ${factor} \\cdot ${tx(q)} = ${tx(r, botiga)}${botiga ? '\\text{ €}' : ''}`
        );
        const unitatTex = botiga ? '\\text{ €}' : '';
        const lectura = () => {
            const de = `${tx(p)}\\,\\% \\text{ de } ${tx(q)}`;
            const directe = pasPE(
                'resultat',
                [{ tex: `${de} =` }, { camp: 'r' }, ...unitat],
                'r',
                r,
                [
                    [menys(q, p), 'RESTA_PERCENT'],
                    [per(p, q), 'SENSE_100'],
                    [menys(q, r), 'COMPLEMENT'],
                    [per(r, 10), 'COMA'],
                    [entre(r, 10), 'COMA'],
                ],
                `${de} = ${tx(r, botiga)}${unitatTex}`
            );
            const ll = ambFraccio
                ? pasPE(
                      'fraccio',
                      [{ tex: `${de} =` }, { camp: 'f' }, { tex: `\\cdot ${tx(q)}` }],
                      'f',
                      cent(p),
                      [
                          [[1, p], 'PERCENT_DEN'],
                          [p, 'SENSE_100'],
                      ],
                      `${de} = \\dfrac{${fraccio[0]}}{${fraccio[1]}} \\cdot ${tx(q)}`,
                      'fraccioLectura'
                  )
                : pasPE(
                      'decimal',
                      [{ tex: `\\dfrac{${tx(p)} \\cdot ${tx(q)}}{100} =` }, { camp: 'd' }, { tex: `\\cdot ${tx(q)}` }],
                      'd',
                      cent(p),
                      [
                          [p, 'SENSE_100'],
                          [entre(p, 10), 'DECIMAL_5'],
                          [entre(p, 1000), 'COMA'],
                      ],
                      `\\dfrac{${tx(p)} \\cdot ${tx(q)}}{100} = ${tx(cent(p))} \\cdot ${tx(q)}`,
                      'decimalLectura'
                  );
            return [directe, { ...ll, lliure: true }];
        };
        return {
            enunciat,
            clau: `c${tt(p)}-${q}`,
            passos: resultatPrimer ? lectura() : [primer, segon],
            dades: { p, q, r, botiga, prod, ambFraccio },
        };
    }
}

function variacioPE(
    nivell,
    { unaXifra = false, signe: signeFix = 0, dosCamins = false, iva = false, nombres = null } = {}
) {
    for (;;) {
        const p = nombres
            ? nombres.p
            : iva
              ? 21
              : nivell === 1
                ? pick([10, 20, 25, 50])
                : nivell === 2
                  ? unaXifra
                      ? randInt(2, 9)
                      : randInt(2, 60)
                  : pick([randInt(1, 9), randInt(10, 90)]);
        const signe = nombres ? nombres.signe : iva ? 1 : signeFix === 1 || signeFix === -1 ? signeFix : pick([1, -1]);
        const prod = nombres ? nombres.prod : pick(TEXTOS_PE.productes);
        const q = nombres ? nombres.q : randInt(prod.preu[0], prod.preu[1]);
        const index = indexPE(p, signe);
        const r = per(q, index);
        if (!decimalsMax(r)) continue;
        const enunciat = iva
            ? TEXTOS_PE.problema.iva({ prod, q: tt(q, true) })
            : signe < 0
              ? TEXTOS_PE.problema.rebaixa({ prod, p: tt(p), q: tt(q, true) })
              : TEXTOS_PE.problema.augment({ p: tt(p), q: tt(q, true) });
        const variacio = per(q, cent(p));
        // dosCamins (la Maryam): només el resultat, sense imposar l'índex: val calcular el tant per cent i sumar-lo o
        // restar-lo (dos passos) o multiplicar per l'índex (un pas). Decisió del David, 18/12/2026.
        const final = pasPE(
            'final',
            dosCamins ? [{ camp: 'r' }, EUR] : [{ tex: `${tx(q)} \\cdot ${tx(index)} =` }, { camp: 'r' }, EUR],
            'r',
            r,
            [
                [variacio, 'NOMES_VARIACIO'],
                [mes(q, per(signe, p)), 'SUMA_PERCENT'],
                [per(q, indexPE(p, -signe)), 'INDEX_SIGNE'],
            ],
            `${tx(q)} \\cdot ${tx(index)} = ${tx(r, true)}\\text{ €}`,
            // els dos camins: la consigna no en tria cap (revisió «Coherència», M2)
            dosCamins ? (signe < 0 ? 'finalLliureRebaixa' : 'finalLliureAugment') : 'final'
        );
        return {
            enunciat,
            clau: `v${p}${signe}-${q}`,
            passos: dosCamins ? [final] : [pasIndexPE('index', p, signe), final],
            dades: { p, signe, q, r, index, prod, iva },
        };
    }
}

function inversPreuPE(nivell, { iva = false, nombres = null } = {}) {
    for (;;) {
        const signe = nombres ? nombres.signe : iva ? 1 : randInt(1, 100) <= 70 ? -1 : 1;
        const p = nombres
            ? nombres.p
            : iva
              ? 21
              : signe < 0
                ? pick([10, 15, 20, 25, 30, 40, 50])
                : pick([10, 20, 25, 50]);
        const prod = nombres ? nombres.prod : pick(TEXTOS_PE.productes);
        const q = nombres ? nombres.q : randInt(prod.preu[0], prod.preu[1]);
        const index = indexPE(p, signe);
        const f = per(q, index);
        if (!decimalsMax(f)) continue;
        const enunciat = iva
            ? TEXTOS_PE.problema.ivaInclos({ prod, f: tt(f, true) })
            : signe < 0
              ? TEXTOS_PE.problema.abansRebaixa({ prod, p: tt(p), f: tt(f, true) })
              : TEXTOS_PE.problema.abansAugment({ p: tt(p), f: tt(f, true) });
        const inicial = pasPE(
            'inicial',
            [
                { tex: `x \\cdot ${tx(index)} = ${tx(f)} \\;\\Rightarrow\\; x = ${tx(f)} : ${tx(index)} =` },
                { camp: 'r' },
                EUR,
            ],
            'r',
            q,
            [
                [per(f, index), 'MULTIPLICA'],
                [per(f, indexPE(p, -signe)), 'DESFER_PERCENT'],
                [mes(f, per(-signe, p)), 'DESFER_PERCENT'],
            ],
            `x = ${tx(f)} : ${tx(index)} = ${tx(q, true)}\\text{ €}`
        );
        return {
            enunciat,
            clau: `i${p}${signe}-${q}`,
            passos: [pasIndexPE('index', p, signe), inicial],
            dades: { p, signe, q, f, index, prod, iva },
        };
    }
}

function inversPartPE(nivell, { nombres = null } = {}) {
    const t = nombres ? nombres.t : pick([20, 25, 40, 50, 80, 125, 200, 250, 400, 500]);
    const a = nombres ? nombres.a : randInt(1, t - 1);
    const quocient = entre(a, t);
    const percent = per(quocient, 100);
    const k = nombres ? nombres.k : randInt(0, TEXTOS_PE.problema.part.length - 1);
    const enunciat = TEXTOS_PE.problema.part[k]({ a, t });
    return {
        enunciat,
        dades: { a, t, k, quocient, percent },
        clau: `p${a}-${t}`,
        passos: [
            pasPE(
                'quocient',
                [{ tex: `${a} : ${t} =` }, { camp: 'q' }],
                'q',
                quocient,
                [
                    [entre(t, a), 'DIVIDEIX_INVERS'],
                    [percent, 'PER_100'],
                    [per(quocient, 10), 'COMA'],
                ],
                `${a} : ${t} = ${tx(quocient)}`
            ),
            pasPE(
                'percent',
                [{ tex: `${tx(quocient)} =` }, { camp: 'p' }, { tex: '\\%' }],
                'p',
                percent,
                [
                    [quocient, 'PER_100'],
                    [per(quocient, 10), 'COMA'],
                    [per(quocient, 1000), 'COMA'],
                ],
                `${tx(quocient)} = ${tx(percent)}\\,\\%`
            ),
        ],
    };
}

function encadenatsPE(nivell, { nombres = null } = {}) {
    for (;;) {
        const [s1, s2] = nombres
            ? [nombres.s1, nombres.s2]
            : pick([
                  [1, -1],
                  [1, -1],
                  [1, -1],
                  [-1, -1],
                  [1, 1],
              ]);
        const p1 = nombres ? nombres.p1 : pick([10, 20, 25, 30, 40, 50]);
        const p2 = nombres ? nombres.p2 : pick([10, 20, 25, 30, 40]);
        const [i1, i2] = [indexPE(p1, s1), indexPE(p2, s2)];
        const total = per(i1, i2);
        if (coefsIguals(total, 1)) continue;
        const puja = signeCoef(menys(total, 1)) > 0;
        const variacio = per(puja ? menys(total, 1) : menys(1, total), 100);
        const sumaPercent = mes(per(s1, p1), per(s2, p2));
        const absSuma = signeCoef(sumaPercent) < 0 ? per(sumaPercent, -1) : sumaPercent;
        const paraula = s => (s > 0 ? TEXTOS_PE.puja : TEXTOS_PE.baixa);
        return {
            enunciat: TEXTOS_PE.problema.encadenats({ canvi1: paraula(s1), p1, canvi2: paraula(s2), p2 }),
            clau: `e${s1 * p1}${s2 * p2}`,
            dades: { s1, p1, s2, p2, i1, i2, total, puja, variacio, sumaPercent },
            passos: [
                pasIndexPE('index1', p1, s1, 'i1'),
                pasIndexPE('index2', p2, s2, 'i2'),
                pasPE(
                    'total',
                    [{ tex: `${tx(i1)} \\cdot ${tx(i2)} =` }, { camp: 't' }],
                    't',
                    total,
                    [
                        [mes(i1, i2), 'SUMA_INDEXS'],
                        [mes(1, cent(sumaPercent)), 'SUMA_PERCENTATGES'],
                    ],
                    `${tx(i1)} \\cdot ${tx(i2)} = ${tx(total)}`
                ),
                pasPE(
                    'variacio',
                    [
                        { tex: `\\times ${tx(total)} \\;\\Rightarrow\\; \\text{${paraula(puja ? 1 : -1)} un}` },
                        { camp: 'v' },
                        { tex: '\\%' },
                    ],
                    'v',
                    variacio,
                    [
                        [absSuma, 'SUMA_PERCENTATGES'],
                        [per(total, 100), 'INDEX_COM_PERCENT'],
                        [entre(variacio, 100), 'PER_100'],
                    ],
                    `\\times ${tx(total)} \\;\\Rightarrow\\; \\text{${paraula(puja ? 1 : -1)} un } ${tx(variacio)}\\,\\%`
                ),
            ],
        };
    }
}

/**
 * Una pregunta d'un sol pas sobre les centèsimes: el percentatge com a decimal, l'índex d'un augment o d'una
 * rebaixa, o el percentatge que diu un índex. Els percentatges, sovint d'una xifra (on es nota si es divideix per
 * 100: 4 % = 0,04 i no 0,4; × 1,04 i no × 1,4).
 */
function decimalPE(nivell, { formes = null } = {}) {
    // amb la Maryam, en context (M4): 'calcul' només el decimal d'un càlcul; 'variacio' el factor d'un preu, o llegir-lo
    const forma =
        formes === 'calcul'
            ? 'decimal'
            : formes === 'variacio'
              ? pick(['augment', 'rebaixa', 'lectura'])
              : pick(['decimal', 'augment', 'rebaixa', 'lectura']);
    const p = randInt(1, 100) <= 70 ? randInt(1, 9) : randInt(10, 60);
    const context = formes === 'calcul' || formes === 'variacio';
    const q = context ? randInt(2, 80) * 5 : null;
    if (forma === 'decimal')
        return {
            enunciat: context
                ? TEXTOS_PE.problema.decimalContext({ p: tt(p), q: tt(q) })
                : TEXTOS_PE.problema.decimal({ p: tt(p) }),
            clau: `dd${p}`,
            dades: { forma, p },
            passos: [
                pasPE(
                    'decimal',
                    [{ tex: `${tx(p)}\\,\\% =` }, { camp: 'd' }],
                    'd',
                    cent(p),
                    [
                        [p, 'SENSE_100'],
                        [entre(p, 10), 'DECIMAL_5'],
                        [entre(p, 1000), 'COMA'],
                    ],
                    `${tx(p)}\\,\\% = ${tx(cent(p))}`
                ),
            ],
        };
    const signe = forma === 'rebaixa' ? -1 : forma === 'augment' ? 1 : pick([1, -1]);
    const index = indexPE(p, signe);
    if (forma !== 'lectura')
        return {
            enunciat: context
                ? TEXTOS_PE.problema[signe > 0 ? 'indexAugmentContext' : 'indexRebaixaContext']({ p: tt(p), q: tt(q) })
                : TEXTOS_PE.problema[signe > 0 ? 'indexAugment' : 'indexRebaixa']({ p: tt(p) }),
            clau: `d${forma}${p}`,
            dades: { forma, p, signe, index },
            passos: [pasIndexPE('index', p, signe)],
        };
    const paraula = signe > 0 ? TEXTOS_PE.puja : TEXTOS_PE.baixa;
    return {
        enunciat: context
            ? TEXTOS_PE.problema.lecturaContext({ i: tt(index), q: tt(q) })
            : TEXTOS_PE.problema.lectura({ i: tt(index) }),
        clau: `dl${signe * p}`,
        dades: { forma, p, signe, index },
        passos: [
            pasPE(
                'lectura',
                [
                    { tex: `\\times ${tx(index)} \\;\\Rightarrow\\; \\text{${paraula} un}` },
                    { camp: 'v' },
                    { tex: '\\%' },
                ],
                'v',
                p,
                [
                    [per(index, 100), 'INDEX_COM_PERCENT'],
                    [cent(p), 'PER_100'],
                    [per(p, 10), 'DECIMAL_5'],
                ],
                `\\times ${tx(index)} \\;\\Rightarrow\\; \\text{${paraula} un } ${tx(p)}\\,\\%`
            ),
        ],
    };
}

const GENERADORS_PE = {
    calcul: calculPE,
    variacio: variacioPE,
    inversPreu: inversPreuPE,
    inversPart: inversPartPE,
    encadenats: encadenatsPE,
    decimal: decimalPE,
};

/**
 * Una pregunta nova: { tipus, tex: '', enunciat, text, clau, passos, dades } (dades: els nombres del problema, per a la
 * resolució pas a pas, js/percentatges/resolucio.js).
 */
export function generaPreguntaPE(tipus, nivell, opcions = {}) {
    const n = Math.min(3, Math.max(1, nivell));
    const unaXifra = !!opcions.unaXifra && n === 2 && (tipus === 'calcul' || tipus === 'variacio');
    const opc = unaXifra ? { unaXifra } : {};
    // signe (1 augment, −1 rebaixa) i dosCamins: només variacio, i només si es demanen (la Maryam)
    if (tipus === 'variacio' && (opcions.signe === 1 || opcions.signe === -1)) opc.signe = opcions.signe;
    if (tipus === 'variacio' && opcions.dosCamins) opc.dosCamins = true;
    if (tipus === 'calcul' && opcions.resultatPrimer) opc.resultatPrimer = true;
    // iva: variacio i inversPreu; formes: decimal (la Maryam, revisió «Coherència» P3 i M4)
    if ((tipus === 'variacio' || tipus === 'inversPreu') && opcions.iva) opc.iva = true;
    if (tipus === 'decimal' && (opcions.formes === 'calcul' || opcions.formes === 'variacio'))
        opc.formes = opcions.formes;
    if (opcions.nombres) opc.nombres = opcions.nombres;
    const q = Object.keys(opc).length ? GENERADORS_PE[tipus](n, opc) : GENERADORS_PE[tipus](n);
    // Els nombres de l'exercici: l'exemple d'una pista no en pot tenir cap (errors.js)
    const evita = (String(q.enunciat).match(/\d+(,\d+)?/g) || []).map(x => Number(x.replace(',', '.')));
    for (const pas of q.passos)
        for (const v of Object.values(pas.solucio)) evita.push(Array.isArray(v) ? v[0] / v[1] : Number(v));
    for (const pas of q.passos) pas.dades.evita = evita;
    return { tipus, tex: '', text: q.enunciat, ...q };
}

/** La resposta, en text pla, per a l'historial. */
export function textRespostaPE(pas, valors) {
    const [camp] = Object.keys(pas.camps);
    const v = valors[camp];
    if (pas.camps[camp] === 'racional') return `${v[0]}/${v[1]}`;
    return tt(v) + (camp === 'p' || camp === 'v' ? ' %' : '');
}
