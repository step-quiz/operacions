/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/primera/textos.js
 * ROL: Els textos de «la primera activitat» (js/primera/pantalla.js), revisats frase a frase pel David (24/12/2026). Cap no diu
 *      què té de nou l'exercici («No m'agrada que entris en detalls»), i cap no fa servir el masculí genèric («junts»). Pur.
 *
 *   femeni(nom, fes)    → { textos, finals } d'un tema que en diu «una equació» o «una operació»: nom, el de l'exercici; fes, com
 *                         es demana que el faci («Resol-la», «Fes-la»)
 *   masculi(nom, fes)   → els mateixos, amb «un problema»
 *     textos   el que diu la Maryam i els botons
 *     finals   el que pot dir l'alumne al final d'una explicació (regles.js, OPCIONS)
 * DEPENDÈNCIES: Cap.
 * ============================================================================
 */
const COMUNS = {
    facil: 'Això em surt fàcilment',
    costava: 'Això recordo que em costava',
    mitgesMes: 'Ara et deixo un tros més llarg.',
    mira: 'Mirem com es fa.',
    botoMira: 'Mira com es fa',
    prem: 'Prem la fletxa per veure cada pas.',
    comHoVeus: 'Com ho veus, ara?',
    sensePissarra: "Ara no et puc ensenyar l'explicació.",
    continua: 'Continua',
};
const FINALS = {
    clar: 'Ara ho veig clar',
    recordo: 'Ara ho recordo',
    encaraNo: 'Encara no ho veig clar',
    despistat: "M'havia despistat",
    res: 'Res a dir',
};

// complexa i senzilla: moltes maneres de dir el mateix; cada vegada en surt una altra (torns.js, perTorns)
export const femeni = (nom, fes) => ({
    textos: {
        ...COMUNS,
        comenca: 'Comencem per una de curta.',
        complexa: [
            `Et proposo una ${nom} més complexa.`,
            'Ara, una de més complexa.',
            'Aquesta dona una mica més de feina.',
            'La següent és una mica més complexa.',
            'Fem un pas més amb aquesta.',
            'Provem-ne una de més complexa.',
            'Pugem un graó.',
            'Mira aquesta: és una mica més complexa.',
            'Ja pots provar una de més complexa.',
            'Continuem amb una de més complexa.',
            `Ara faràs una ${nom} més complexa.`,
            'Què et sembla aquesta? És més complexa.',
        ],
        senzilla: [
            `Ara faràs una ${nom} més senzilla.`,
            `Et proposo una ${nom} més senzilla.`,
            'Fem-ne una de més senzilla.',
            'Aquesta dona menys feina.',
            'Ara, una de més senzilla.',
            'Provem-ne una de més senzilla.',
            'Abans de continuar, una de més senzilla.',
            'Mira aquesta: és més senzilla.',
            'Tornem un moment a una de més senzilla.',
        ],
        cregut: "D'acord! Doncs una de més llarga.",
        semblant: 'Una altra de semblant.',
        ara: 'Ara tu: una de semblant.',
        sencera: 'Ara, una de sencera.',
        seva: 'Ara, la teva.',
        despistat: "D'acord, a tothom li passa. Prova amb aquesta.",
        capProblema: 'Cap problema. Aquesta la fem a mitges: acaba-la tu.',
        acabala: 'Aquesta la fem a mitges: acaba-la tu.',
        mitges: "Aquesta la fem a mitges: l'últim pas et toca a tu.",
        apuntat: `D'acord! ${fes}, i si et surt en farem de més llargues.`,
        apuntatSol: `D'acord! ${fes} i ho veiem.`,
        miraSemblant: 'Gràcies per dir-m’ho. Mirem com es fa una de semblant, i després fas la teva.',
        miraAltra: 'Mirem-ne una altra.',
        franjaMira: 'Aquesta, mirem-la.',
        passem: 'Passem a la següent. Solució:',
    },
    finals: { ...FINALS, altra: "Vull veure'n una altra" },
});

export const masculi = (nom, fes) => ({
    textos: {
        ...COMUNS,
        comenca: 'Comencem per un de curt.',
        complexa: [
            `Et proposo un ${nom} més complex.`,
            'Ara, un de més complex.',
            'Aquest dona una mica més de feina.',
            'El següent és una mica més complex.',
            'Fem un pas més amb aquest.',
            'Provem-ne un de més complex.',
            'Pugem un graó.',
            'Mira aquest: és una mica més complex.',
            'Ja pots provar un de més complex.',
            'Continuem amb un de més complex.',
            `Ara faràs un ${nom} més complex.`,
            'Què et sembla aquest? És més complex.',
        ],
        senzilla: [
            `Ara faràs un ${nom} més senzill.`,
            `Et proposo un ${nom} més senzill.`,
            'Fem-ne un de més senzill.',
            'Aquest dona menys feina.',
            'Ara, un de més senzill.',
            'Provem-ne un de més senzill.',
            'Abans de continuar, un de més senzill.',
            'Mira aquest: és més senzill.',
            'Tornem un moment a un de més senzill.',
        ],
        cregut: "D'acord! Doncs un de més complex.",
        semblant: 'Un altre de semblant.',
        ara: 'Ara tu: un de semblant.',
        sencera: 'Ara, un de sencer.',
        seva: 'Ara, el teu.',
        despistat: "D'acord, a tothom li passa. Prova amb aquest.",
        capProblema: "No passa res. Aquest el fem a mitges: acaba'l tu.",
        acabala: "Aquest el fem a mitges: acaba'l tu.",
        mitges: "Aquest el fem a mitges: l'últim pas et toca a tu.",
        apuntat: `D'acord! ${fes}, i si et surt en farem de més complexos.`,
        apuntatSol: `D'acord! ${fes} i ho veiem.`,
        miraSemblant: 'Gràcies per dir-m’ho. Mirem com es fa un de semblant, i després fas el teu.',
        miraAltra: 'Mirem-ne un altre.',
        franjaMira: 'Aquest, mirem-lo.',
        passem: 'Passem al següent. Solució:',
    },
    finals: { ...FINALS, altra: "Vull veure'n un altre" },
});
