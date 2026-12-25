/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/equacions/primera.js
 * ROL: El que hi posa Equacions a «la primera activitat» (equacions.html?guia=<testimoni>&primera=1): les frases que diuen
 *      «equació», les famílies d'equacions que creixen (primera-families.js) i la pissarra (resolucio.js). La pantalla és la
 *      comuna (js/primera/pantalla.js), i l'equació es fa pas a pas, com sempre, a equacions.js.
 * DEPENDÈNCIES: js/primera/pantalla.js, primera-families.js.
 * ============================================================================
 */
import * as Pantalla from '../primera/pantalla.js';
import * as Families from './primera-families.js';

export { acabada, compte, demanada, esPregunta } from '../primera/pantalla.js';

// Revisats frase a frase pel David (24/12/2026); les regles d'estil, a js/primera/pantalla.js
export const TEXTOS = {
    comenca: 'Comencem per una de curta.',
    // moltes maneres de dir el mateix: cada vegada en surt una altra (js/primera/torns.js, perTorns)
    complexa: [
        'Et proposo una equació més complexa.',
        'Ara, una de més complexa.',
        'Aquesta dona una mica més de feina.',
        'La següent és una mica més complexa.',
        'Fem un pas més amb aquesta.',
        'Provem-ne una de més complexa.',
        'Pugem un graó.',
        'Mira aquesta: és una mica més complexa.',
        'Ja pots provar una de més complexa.',
        'Continuem amb una de més complexa.',
        'Ara faràs una equació més complexa.',
        'Què et sembla aquesta? És més complexa.',
    ],
    senzilla: [
        'Ara faràs una equació més senzilla.',
        'Et proposo una equació més senzilla.',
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
    apuntat: "D'acord! Resol-la, i si et surt en farem de més llargues.",
    apuntatSol: "D'acord! Resol-la i ho veiem.",
    miraSemblant: 'Gràcies per dir-m’ho. Mirem com es fa una de semblant, i després fas la teva.',
    miraAltra: 'Mirem-ne una altra.',
    franjaMira: 'Aquesta, mirem-la.',
    passem: 'Passem a la següent. Solució:',
};
export const FINALS = { altra: "Vull veure'n una altra" };

/** equacions.js hi deixa: posaEquacio(equació, { fets, meus }) i amagaEquacio(). */
export const comenca = ({ posaEquacio, amagaEquacio }) =>
    Pantalla.comenca({
        act: 'equacions',
        textos: TEXTOS,
        finals: FINALS,
        families: Families.FAMILIES.length,
        mitgesDes: 2, // ax = b té un sol pas
        nous: Families.nous,
        panell: document.getElementById('resolution-panel'),
        posa: (familia, pas, opcions) => posaEquacio(Families.equacio(familia, pas), opcions),
        amaga: amagaEquacio,
        enfoca: () => {
            const casella = document.getElementById('value-input');
            if (casella) casella.focus({ preventScroll: true });
        },
        carrega: async () => {
            const { Resolucio } = await import('./resolucio.js');
            return (familia, pas, oberts) =>
                Resolucio.passos(Families.equacio(familia, pas), { oberts, intermedi: true, maryam: true });
        },
    });
