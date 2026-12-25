/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/passos/textos.js
 * ROL: Textos comuns del joc de passos (js/passos/joc-passos.js): capçalera,
 *      botons i avisos que no depenen de l'activitat. Els de cada activitat
 *      (enunciats, noms dels passos, errors típics) són a la seva carpeta.
 * ARQUITECTURA: mòdul pur (cap DOM).
 * DEPENDÈNCIES: Cap.
 * ============================================================================
 */

export const TEXTOS_PASSOS = {
    // El mode «Esvaïment» (?esvaiment=1, js/esvaiment.js): exemples resolts que es van esvaint (B1, 19/12/2026)
    esv: {
        mira: 'Mira com es resol. Toca «Següent pas».',
        seguent: 'Següent pas',
        continua: 'Continua',
        araTu: n => (n === 1 ? 'Ara fes tu l’últim pas.' : `Ara fes tu els ${n} últims passos.`),
        exemple: 'exemple',
        ajuda: 'amb ajuda',
        resultatBo: 'No és així. Fixa’t en la línia bona i continua.',
        fetSencer: 'Has vist l’exemple sencer.',
        totSol: 'Ja ho fas sense ajuda!',
        beFet: n =>
            n === 1 ? 'Molt bé! Has fet l’últim pas sense ajuda.' : `Molt bé! Has fet ${n} passos sense ajuda.`,
        ambAjuda: 'Has acabat amb una mica d’ajuda.',
        puja: 'Al pròxim, faràs un pas més tu.',
        baixa: 'Al pròxim, un pas menys: anirà millor.',
        capcalera: (nAlumne, nPassos) => `Fas tu: ${nAlumne} de ${nPassos}`,
    },
    ui: {
        pas: 'Pas',
        de: 'de',
        punts: 'Punts',
        intents: 'Intents',
        sessio: 'Sessió',
        ok: 'OK',
        // Targetes, passos opcionals i franges plegades (pregunta.problema, .formula, .opcional)
        problema: 'Problema',
        formula: 'Fórmula',
        si: 'Sí',
        no: 'No',
        amaga: 'Amaga-ho',
        mostraPassos: n => `Mostra les ${n} línies`,
        // La recta (camps 'recta')
        capSolucio: '∅ Cap solució',
        hiEntra: '● Hi entra',
        noHiEntra: '○ No hi entra',
        esquerra: '← Cap a l’esquerra',
        dreta: 'Cap a la dreta →',
        // La taula de signes (camps 'taula')
        puntDeProva: 'punt de prova de',
        liniesMes: n => (n === 1 ? '1 línia més · Mostra-la' : `${n} línies més · Mostra-les`),
    },
    // La prova de nivell (js/passos/prova-passos.js): la pantalla final, els mateixos textos que Percentatges
    prova: {
        feta: 'Ja has acabat la prova de nivell.',
        torna: 'Torna a la Maryam: amb això, ja sap per on començar.',
        gracies: 'Gràcies!',
    },
    avisos: {
        NO_ENTER: 'Escriu nombres enters a les caselles.',
        FALTEN_PUNTS: 'Encara falten punts per situar a la quadrícula.',
        FALTA_RECTA: 'Toca el nombre a la recta i tria si hi entra i cap a quin costat va.',
        FALTA_TAULA: 'Encara hi ha caselles de la taula per omplir: toca cada interrogant fins que surti el que toca.',
        NO_DECIMAL: 'Escriu un nombre decimal: xifres i, si cal, una coma. El període, només amb xifres.',
        DEN_ZERO: 'El denominador no pot ser 0.',
        NO_SIMPLIFICADA: 'El valor és correcte, però encara es pot simplificar.',
        racional: 'Si el resultat és un nombre enter, deixa el denominador en blanc.',
        generic: 'No és correcte. Repassa-ho i torna-ho a provar.',
        esgotat: 'Mira la resolució completa, a dalt.',
        buit: '?',
    },
    // Notes sota les plantilles comunes
    notes: {
        // plantillaPolinomi (js/algebra/polinomis.js)
        polinomi: "Escriu el coeficient de cada terme, també l'1 i el −1. Deixa en blanc els termes que no hi són.",
    },
};
