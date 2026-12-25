/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/percentatges/primera.js
 * ROL: El que hi posa Percentatges a «la primera activitat» (percentatges.html?guia=<testimoni>&primera=1): les frases que
 *      diuen «problema», els problemes (primera-families.js) i la pissarra (resolucio.js). La pantalla és la comuna
 *      (js/primera/pantalla.js), i el problema es fa al joc de passos de sempre (js/passos/joc-passos.js, config.primera).
 * DEPENDÈNCIES: js/primera/pantalla.js, primera-families.js.
 * ============================================================================
 */
import * as Pantalla from '../primera/pantalla.js';
import * as Families from './primera-families.js';

export { acabada, compte, demanada, esPregunta } from '../primera/pantalla.js';

// Les d'equacions (js/equacions/primera.js), revisades pel David, amb «un problema» en lloc d'«una equació»
export const TEXTOS = {
    comenca: 'Comencem per un de curt.',
    complexa: [
        'Et proposo un problema més complex.',
        'Ara, un de més complex.',
        'Aquest dona una mica més de feina.',
        'El següent és una mica més complex.',
        'Fem un pas més amb aquest.',
        'Provem-ne un de més complex.',
        'Pugem un graó.',
        'Mira aquest: és una mica més complex.',
        'Ja pots provar un de més complex.',
        'Continuem amb un de més complex.',
        'Ara faràs un problema més complex.',
        'Què et sembla aquest? És més complex.',
    ],
    senzilla: [
        'Ara faràs un problema més senzill.',
        'Et proposo un problema més senzill.',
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
    apuntat: "D'acord! Resol-lo, i si et surt en farem de més complexos.",
    apuntatSol: "D'acord! Resol-lo i ho veiem.",
    miraSemblant: 'Gràcies per dir-m’ho. Mirem com es fa un de semblant, i després fas el teu.',
    miraAltra: 'Mirem-ne un altre.',
    franjaMira: 'Aquest, mirem-lo.',
    passem: 'Passem al següent. Solució:',
};
export const FINALS = { altra: "Vull veure'n un altre" };

/** El joc de passos hi deixa: posa(problema, { fets, meus }), amaga() i enfoca(). */
export const comenca = ({ posa, amaga, enfoca }) =>
    Pantalla.comenca({
        act: 'percentatges',
        textos: TEXTOS,
        finals: FINALS,
        families: Families.FAMILIES.length,
        mitgesDes: 1,
        nous: Families.nous,
        panell: document.getElementById('jp-joc'),
        posa: (familia, pas, opcions) =>
            posa(Families.problema(familia, pas, { aMitges: 'fets' in opcions || 'meus' in opcions }), opcions),
        amaga,
        enfoca,
        carrega: async () => {
            const { ResolucioPE } = await import('./resolucio.js');
            return (familia, pas, oberts) => {
                const { tipus, enunciat, dades } = Families.problema(familia, pas);
                return ResolucioPE.passos(
                    { nivell: ResolucioPE.nivellDe(tipus), tipus, enunciat, dades, maryam: true },
                    { oberts }
                );
            };
        },
    });
