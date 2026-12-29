/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/primera/textos.js
 * ROL: Els textos de «la primera activitat» (js/primera/pantalla.js), revisats frase a frase pel David (24 i 29/12/2026). Cap no diu
 *      què té de nou l'exercici («No m'agrada que entris en detalls»), i cap no fa servir el masculí genèric («junts»). Pur.
 *
 *   femeni(nom, fes, canvis) → { textos, finals } d'un tema que en diu «una equació» o «una operació»: nom, el de l'exercici; fes, com
 *                         es demana que el faci («Resol-la», «Fes-la»)
 *                         canvis, si n'hi ha, els textos que el tema diu d'una altra manera
 *   masculi(nom, fes, canvis) → els mateixos, amb «un problema»
 *     textos   el que diu la Maryam i els botons
 *     finals   el que pot dir l'alumne al final d'una explicació (regles.js, OPCIONS)
 *   diferents(nom), diferentsMasculi(nom)  → les frases de textos.complexa dels temes on cada pas es resol d'una altra manera
 * DEPENDÈNCIES: Cap.
 * ============================================================================
 */
const COMUNS = {
    facil: 'Això em surt fàcilment',
    costava: 'Això recordo que em costava',
    mira: 'Mirem com es resol.',
    botoMira: 'Mira, pas a pas, com es resol.',
    prem: 'Prem la fletxa per veure cada pas.',
    comHoVeus: 'Creus que ara ho entens millor?',
    sensePissarra: "Ara no et puc ensenyar l'explicació.",
    seva: 'Ara et toca a tu.',
    continua: 'Continua',
};
const FINALS = {
    clar: 'Ara ho veig clar',
    recordo: 'Sí, ara millor',
    encaraNo: 'Encara no ho veig clar',
    despistat: "M'havia despistat",
    res: 'Res a dir',
};

// complexa i senzilla: moltes maneres de dir el mateix; cada vegada en surt una altra (torns.js, perTorns)
/** Als temes on d'un pas a l'altre canvia la manera de resoldre'ls: «diferent», i no «més complexa» (el David, 29/12/2026). */
export const diferents = nom => [
    `Et proposo una ${nom} diferent.`,
    'Ara, una que es pot resoldre diferent.',
    `La següent ${nom} és diferent.`,
    'Fem un pas més amb aquesta.',
    'Provem-ne una diferent.',
    `Mira aquesta: és una ${nom} d'un altre tipus.`,
    'Ja pots provar una diferent.',
    'Continuem amb una diferent.',
    `Ara faràs una ${nom} d'un altre tipus.`,
    "Què et sembla aquesta? És d'un altre tipus.",
];
/** Els mateixos, amb un nom masculí. */
export const diferentsMasculi = nom => [
    `Et proposo un ${nom} diferent.`,
    'Ara, un que es pot resoldre diferent.',
    `El següent ${nom} és diferent.`,
    'Fem un pas més amb aquest.',
    'Provem-ne un de diferent.',
    `Mira aquest: és un ${nom} d'un altre tipus.`,
    'Ja pots provar un de diferent.',
    'Continuem amb un de diferent.',
    `Ara faràs un ${nom} d'un altre tipus.`,
    "Què et sembla aquest? És d'un altre tipus.",
];

export const femeni = (nom, fes, canvis = {}) => ({
    textos: {
        ...COMUNS,
        comenca: 'Comencem per aquesta:',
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
        semblant: `Una altra ${nom} semblant a l'anterior.`,
        ara: 'Ara tu: una de semblant.',
        sencera: 'Ara, una de sencera.',
        despistat: "D'acord, a tothom li passa. Prova amb aquesta.",
        capProblema: 'Cap problema. Aquesta la fem a mitges: acaba-la tu.',
        acabala: 'Aquesta la fem a mitges: acaba-la tu.',
        mitges: `En aquesta ${nom} jo t'ajudo a començar.`,
        mitgesMes: 'Ara intenta fer aquesta.',
        apuntat: `D'acord! ${fes}, i si et surt en farem de més llargues.`,
        apuntatSol: `D'acord! ${fes} i ho veiem.`,
        miraSemblant: `Gràcies! Seguim. Fixa't com es resol aquesta ${nom}, i després tu en faràs una.`,
        miraAltra: 'Mirem-ne una altra.',
        franjaMira: `Resolució d'aquesta ${nom}.`,
        passem: 'Passem a la següent. Solució:',
        ...canvis,
    },
    finals: { ...FINALS, altra: "Vull veure'n una altra" },
});

export const masculi = (nom, fes, canvis = {}) => ({
    textos: {
        ...COMUNS,
        comenca: 'Comencem per aquest:',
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
        semblant: `Un altre ${nom} semblant a l'anterior.`,
        ara: 'Ara tu: un de semblant.',
        sencera: 'Ara, un de sencer.',
        despistat: "D'acord, a tothom li passa. Prova amb aquest.",
        capProblema: "No passa res. Aquest el fem a mitges: acaba'l tu.",
        acabala: "Aquest el fem a mitges: acaba'l tu.",
        mitges: `En aquest ${nom} jo t'ajudo a començar.`,
        mitgesMes: 'Ara intenta fer aquest.',
        apuntat: `D'acord! ${fes}, i si et surt en farem de més complexos.`,
        apuntatSol: `D'acord! ${fes} i ho veiem.`,
        miraSemblant: `Gràcies! Seguim. Fixa't com es resol aquest ${nom}, i després tu en faràs un.`,
        miraAltra: 'Mirem-ne un altre.',
        franjaMira: `Resolució d'aquest ${nom}.`,
        passem: 'Passem al següent. Solució:',
        ...canvis,
    },
    finals: { ...FINALS, altra: "Vull veure'n un altre" },
});
