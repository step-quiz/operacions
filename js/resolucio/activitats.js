/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/resolucio/activitats.js
 * ROL: La llista ÚNICA de les activitats que tenen «Resolució pas a pas» (l'escenari B:
 *      l'alumne mira com es resol un exercici a resolucio.html, sense fer-lo). El portal
 *      (resolucio.html sense activitat) es dibuixa a partir d'aquí.
 * ARQUITECTURA:
 * - ACTIVITATS: { clau: { tema, nom, frase, pagina, nivells, carrega, enllac?, mostra? } }.
 *   · clau: el nom del fitxer de l'activitat sense «.html» (el de resolucio.html?activitat=…);
 *   · tema: el bloc de continguts (la classe tema-… de css/temes.css): el color de la capçalera i
 *     dels botons; el portal agrupa les activitats per tema (TEMES: [clau, nom, nom curt del filtre]) i,
 *     dins de cada bloc, per ordre alfabètic del nom (decisió 39, el David, 01/12/2026);
 *   · frase: què s'hi veu (al portal, en passar el ratolí pel nom);
 *   · mostra(exercici) (opcional): l'exercici de mostra d'un nivell, { tex } o { text }, quan el primer pas
 *     no el diu (js/resolucio/mostra.js: percentatges, la recta, la paràbola, la mitjana i Pitàgores);
 *   · pagina: on es fa l'exercici (l'escenari A, «Ara fes-ho tu»); nivells: [[valor, nom]];
 *   · grups (en lloc de nivells): [[clau, nom]] (p. ex. les matèries de Fórmules STEAM): a la pàgina es
 *     tria el grup i després el «nivell» d'aquell grup; els nivells, [[valor, nom, grup]], els dona el
 *     procediment (NIVELLS), perquè el registre no hagi de carregar res; al portal, una línia per grup
 *     (resolucio.html?activitat=…&grup=…);
 *   · carrega(): el procediment pur de l'activitat ({ NIVELLS, exercici(nivell), passos(exercici,
 *     { oberts }), files(exercici) }), carregat només quan cal;
 *   · batxillerat (opcional): true a les pissarres de Batxillerat (una marca al costat del nom, a l'índex del portal);
 *   · enllac(nivell, grup, opcions) (opcional): l'adreça d'«Ara fes-ho tu» (si no n'hi ha, pagina?nivell=…);
 *   · errada(nivell) (opcional): la pàgina de Localitza l'errada (WEB_ERRADES, step-quiz/errades) amb un exercici
 *     com aquest resolt amb una errada; a l'últim pas, el botó «Ara busca l'errada» hi porta, en una pestanya nova
 *     (decisió 54, P1: substitueix la pissarra «Troba l'error», B4). Nivells d'errades: 1 una errada anunciada,
 *     sense parèntesis; 2 una errada anunciada, exercicis més llargs (equacions), amb parèntesis o potències
 *     (prioritat), amb parèntesis o enters (fraccions);
 *   · opcions (opcional): paràmetres de l'adreça que passen al procediment, exercici(nivell, opcions), i que
 *     es queden a l'adreça (Expressions algebraiques: lletres=2).
 *   · maryamSempre (opcional; amb «maryam» a les opcions): amb ?guia=, la pàgina hi posa maryam=1 sense que l'adreça
 *     ho digui: l'exemple és com els exercicis que la Maryam obre després (Potències, La recta, Equacions de 2n grau).
 *   Prioritat: els nivells 6–8 són d'enters, i «Ara fes-ho tu» hi afegeix ?nombres=enters.
 *   Fórmules STEAM: la matèria (física, química, tecnologia) i la fórmula (el David, 24/11/2026); «Ara
 *   fes-ho tu» porta a formules-steam.html?materia=….
 *   Equacions de 1r grau: nivells 1–3 com l'activitat, 4 un denominador, 5 un menys davant de la fracció (decisió
 *   54, A1; també a l'activitat, equacions.html?nivell=4 o 5).
 *   Inequacions: només les de primer grau, els nivells 1–4 (inequacions.html?nivell=1…4); el
 *   procediment s'exporta com a ResolucioIQ.
 *   Cilindres amb un full: nivell 1 el full A4, nivell 2 altres fulls; s'exporta com a ResolucioCF.
 *   Descompondre en factors primers: nivells 1–3 l'arbre (primers 2, 3 i 5; també el 7; també l'11), nivell 4
 *   les divisions en columna; «Ara fes-ho tu» porta a factoritzar.html (no té nivells); s'exporta com a ResolucioFA.
 *   MCD i mcm: nivells 1–3 (primers 2, 3 i 5; també el 7; també l'11 i el 13), els dos arbres i els diagrames de
 *   Venn; «Ara fes-ho tu» porta a mcd-mcm.html; s'exporta com a ResolucioMM.
 *   Nombres enters: nivells 1–5 (les preguntes de l'activitat) i 6–7 (potències, només a la pissarra);
 *   «Ara fes-ho tu» porta a enters.html; s'exporta com a ResolucioEN.
 *   Potències: nivells 1–7 (els tipus d'exercici dels cinc reptes); «Ara fes-ho tu» porta a potencies.html (el
 *   menú dels reptes); s'exporta com a ResolucioPT.
 *   Expressions algebraiques (decisió 31): nivells 1–7 (reduir, monomis, tres de treure parèntesis, dos de
 *   binomis); &lletres=2, x i y; «Ara fes-ho tu» porta a expressions-algebraiques.html?tipus=…; s'exporta com a
 *   ResolucioEA.
 *   Identitats notables (decisió 32): nivells 1–3 desenvolupar, 4–6 factoritzar; &lletres=2 i &fraccions=1;
 *   s'exporta com a ResolucioIN.
 *   Percentatges (decisió 33): nivells 1–5, un per tipus; s'exporta com a ResolucioPE.
 *   Teorema de Pitàgores (decisió 34): nivells 1–4 (hipotenusa, catet, arrel no exacta, context);
 *   &hipotenusa=c, c la hipotenusa i a, b els catets (també a l'activitat); s'exporta com a ResolucioTR.
 *   Mitjana aritmètica (decisió 35): nivell 1 la nota mitjana del trimestre, 2 la nota final amb pesos; «Ara
 *   fes-ho tu» porta a mitjana.html?tipus=simple|ponderada; s'exporta com a ResolucioMI.
 *   La recta (decisió 36): nivells 1–2 per dos punts (pendent enter, fraccionari), 3 llegir la gràfica, 4 dibuixar;
 *   «Ara fes-ho tu» porta al tipus de l'activitat; s'exporta com a ResolucioRC.
 *   La paràbola (decisió 37): nivells 1–3 com el tipus «dibuixar» de l'activitat; «Ara fes-ho tu» porta a
 *   parabola.html?tipus=dibuixar&nivell=…; s'exporta com a ResolucioPA.
 *   Logaritmes (decisió 38, Batxillerat): nivells 1 la definició, 2 exponencials amb la mateixa base, 3 logarítmiques
 *   senzilles, 4 logarítmiques amb propietats; s'exporta com a ResolucioLG.
 *   Equacions de 2n grau (decisió 40): nivells 1 sense b, 2 sense c, 3 completes, 4 per ordenar, 5 biquadrades;
 *   s'exporta com a ResolucioSG.
 *   Trigonometria: valors exactes (decisió 53): nivells 1 el primer quadrant, 2 els eixos, 3 els altres quadrants;
 *   s'exporta com a ResolucioRT.
 *   Sistemes d'equacions (decisió 41): nivells 1 substitució, 2 reducció directa, 3 reducció multiplicant; «Ara
 *   fes-ho tu» porta a sistemes-equacions.html?metode=…; s'exporta com a ResolucioSE.
 *   Radicals (decisió 42): nivells 1 extreure factors, 2 producte, 3 quocient, 4 amb coeficients; «Ara fes-ho tu»
 *   porta a radicals.html?repte=…; s'exporta com a ResolucioRA.
 *   (Els noms ResolucioIQ, ResolucioCF, ResolucioFA, ResolucioMM, ResolucioEN, ResolucioPT, ResolucioEA, ResolucioIN, ResolucioPE, ResolucioTR, ResolucioMI, ResolucioRC, ResolucioPA, ResolucioLG, ResolucioSG, ResolucioSE i ResolucioRA: els tests carreguen tots els mòduls en un mateix àmbit,
 *   tests/harness.js, i les inequacions hi tenen al costat el Resolucio de les equacions.)
 * - No hi ha cap altra llista: index.html només hi enllaça (el botó «Resolució pas a pas» obre
 *   resolucio.html), i tests/check-repo.js comprova que cada clau té la seva pàgina i el seu
 *   procediment.
 * DEPENDÈNCIES: el procediment de cada activitat (p. ex. js/equacions/resolucio.js).
 * ============================================================================
 */

/** Els blocs del portal, en aquest ordre (els noms de css/temes.css): [clau, nom, nom curt (el filtre del portal)]. */
export const TEMES = Object.freeze([
    ['nombres', 'Nombres i operacions', 'Nombres'],
    ['algebra', 'Àlgebra', 'Àlgebra'],
    ['geometria', 'Geometria i mesura', 'Geometria'],
    ['estadistica', 'Estadística i probabilitat', 'Estadística'],
    ['funcions', 'Funcions i gràfiques', 'Funcions'],
]);

/** Localitza l'errada (step-quiz/errades): equacions, prioritat i fraccions (decisió 54, P1). */
export const WEB_ERRADES = 'https://errades.step-quiz.net/';

/** Un nombre amb coma decimal (7.25 → «7,25»). */
const coma = x => String(x).replace('.', ',');
/** Un polinomi en TeX a partir dels coeficients enters: [[a, 'x^2'], [b, 'x'], [c, '']] → «-x^2 + 4x - 3». */
function polinomi(termes) {
    const tex = termes
        .filter(([k]) => k)
        .map(([k, x], i) => {
            const valor = Math.abs(k) === 1 && x ? '' : String(Math.abs(k));
            return (i ? (k < 0 ? ' - ' : ' + ') : k < 0 ? '-' : '') + valor + x;
        })
        .join('');
    return tex || '0';
}
/** Un costat del triangle de Pitàgores: {n} o {arrel} (√130). */
const costat = c => (c.arrel ? `√${c.arrel}` : coma(c.n));

/** «Ara fes-ho tu» d'Expressions algebraiques: el tipus (i el nivell) de l'activitat de cada nivell de la pissarra. */
const ACTIVITAT_EA = Object.freeze({
    1: 'reduir',
    2: 'monomis',
    3: 'distributiva&nivell=1',
    4: 'distributiva&nivell=2',
    5: 'distributiva&nivell=3',
    6: 'binomis&nivell=2',
    7: 'binomis&nivell=3',
});

export const ACTIVITATS = Object.freeze({
    'expressions-algebraiques': Object.freeze({
        tema: 'algebra',
        nom: 'Expressions algebraiques',
        frase: 'Treure parèntesis amb una fletxa per terme i agrupar els termes semblants.',
        pagina: 'expressions-algebraiques.html',
        nivells: Object.freeze([
            [1, 'Reduir termes semblants'],
            [2, 'Producte de monomis'],
            [3, 'Un nombre davant del parèntesi'],
            [4, 'Un menys o un monomi davant'],
            [5, 'Parèntesis i més termes'],
            [6, 'Producte de binomis'],
            [7, 'Binomis amb més termes'],
        ]),
        // &lletres=2 (x i y), com a l'activitat: passa al procediment i a «Ara fes-ho tu»
        opcions: Object.freeze(['lletres']),
        enllac: (nivell, grup, opcions = {}) =>
            `expressions-algebraiques.html?tipus=${ACTIVITAT_EA[nivell] || 'reduir'}${opcions.lletres === '2' ? '&lletres=2' : ''}`,
        carrega: () => import('../expressions-algebraiques/resolucio.js').then(m => m.ResolucioEA),
    }),
    'identitats-notables': Object.freeze({
        tema: 'algebra',
        nom: 'Identitats notables',
        frase: 'Desenvolupar amb les quatre fletxes i amb la fórmula, i factoritzar.',
        pagina: 'identitats-notables.html',
        nivells: Object.freeze([
            [1, 'Desenvolupar: a = x'],
            [2, 'Desenvolupar: a = kx'],
            [3, 'Desenvolupar: més difícils'],
            [4, 'Factoritzar: a = x'],
            [5, 'Factoritzar: a = kx'],
            [6, 'Factoritzar: més difícils'],
        ]),
        // &lletres=2 (b amb y) i &fraccions=1, com a l'activitat
        opcions: Object.freeze(['lletres', 'fraccions']),
        enllac: (nivell, grup, opcions = {}) =>
            `identitats-notables.html?tipus=${nivell <= 3 ? 'desenvolupar' : 'factoritzar'}&nivell=${nivell <= 3 ? nivell : nivell - 3}` +
            (opcions.lletres === '2' ? '&lletres=2' : '') +
            (opcions.fraccions === '1' ? '&fraccions=1' : ''),
        carrega: () => import('../identitats-notables/resolucio.js').then(m => m.ResolucioIN),
    }),
    'percentatges': Object.freeze({
        tema: 'nombres',
        nom: 'Percentatges',
        frase: 'Una proporció, cada quantitat sobre el seu percentatge, i la drecera de l’índex de variació.',
        pagina: 'percentatges.html',
        nivells: Object.freeze([
            [1, 'Calcular un percentatge'],
            [2, 'Augments i rebaixes'],
            [3, 'El preu d’abans'],
            [4, 'Quin percentatge és'],
            [5, 'Percentatges encadenats'],
        ]),
        enllac: nivell =>
            `percentatges.html?tipus=${{ 1: 'calcul', 2: 'variacio', 3: 'preu', 4: 'part', 5: 'encadenats' }[nivell] || 'calcul'}`,
        // La Maryam (revisió «Coherència», R2, M1, M3): &signe=1|-1 (augment o rebaixa) i &maryam=1 (només amb ?guia=)
        opcions: Object.freeze(['signe', 'maryam']),
        // L'exercici de mostra (el primer pas només diu «Llegeix el problema»): l'enunciat
        mostra: ex => ({ text: ex.enunciat }),
        carrega: () => import('../percentatges/resolucio.js').then(m => m.ResolucioPE),
    }),
    'equacions': Object.freeze({
        tema: 'algebra',
        nom: 'Equacions de 1r grau',
        frase: 'Aïllar la x: treure parèntesis, ajuntar els termes semblants i dividir.',
        pagina: 'equacions.html',
        nivells: Object.freeze([
            [1, 'La x en un costat'],
            [2, 'La x als dos costats'],
            [3, 'Amb parèntesis'],
            [4, 'Amb un denominador'],
            [5, 'Un menys davant de la fracció'],
        ]),
        // Localitza l'errada: el nivell 1 hi és sense parèntesis; el 2, amb equacions més llargues
        errada: nivell => `equacions.html?nivell=${nivell === 1 ? 1 : 2}`,
        // La Maryam (revisió «Coherència», R2): &formes=un-pas|dos-passos al nivell 1, com les seves tandes; i &neta=1,
        // la primera vegada que l'alumne mira la d'un pas: senzilla, com les que obren les tandes (MathEngine, graduada)
        opcions: Object.freeze(['formes', 'neta']),
        carrega: () => import('../equacions/resolucio.js').then(m => m.Resolucio),
    }),
    'fraccions': Object.freeze({
        tema: 'nombres',
        nom: 'Operacions amb fraccions',
        frase: 'Sumar, restar, multiplicar i dividir: el comú denominador i simplificar.',
        pagina: 'fraccions.html',
        nivells: Object.freeze([
            [1, 'Mateix denominador'],
            [2, 'Denominador múltiple'],
            [3, 'Denominadors diferents'],
            [4, 'Producte i divisió'],
        ]),
        // Localitza l'errada: el nivell 1 (sense parèntesis ni enters), com les operacions d'aquesta pissarra
        errada: () => 'fraccions.html?nivell=1',
        carrega: () => import('../fraccions/resolucio.js').then(m => m.Resolucio),
    }),
    'prioritat': Object.freeze({
        tema: 'nombres',
        nom: "Prioritat d'operacions",
        frase: 'En quin ordre es fan les operacions, i per què, una a una.',
        pagina: 'prioritat.html',
        nivells: Object.freeze([
            [1, 'Productes i sumes'],
            [2, "D'esquerra a dreta"],
            [3, 'Potències'],
            [4, 'Parèntesis'],
            [5, 'Tot combinat'],
            [6, 'Enters: sumes i restes'],
            [7, 'Enters: regla dels signes'],
            [8, 'Enters: potències i tot'],
        ]),
        enllac: nivell => (nivell >= 6 ? 'prioritat.html?nombres=enters' : `prioritat.html?nivell=${nivell}`),
        // Localitza l'errada: el nivell 1 no té parèntesis, potències ni negatius; el 2 sí
        errada: nivell => `prioritat.html?nivell=${nivell <= 2 ? 1 : 2}`,
        carrega: () => import('../prioritat/resolucio.js').then(m => m.Resolucio),
    }),
    'factoritzar': Object.freeze({
        tema: 'nombres',
        nom: 'Descompondre en factors primers',
        frase: "L'arbre de factors, una branca rere l'altra, o les divisions en columna.",
        pagina: 'factoritzar.html',
        nivells: Object.freeze([
            [1, 'Primers 2, 3 i 5'],
            [2, 'També el 7'],
            [3, "També l'11"],
            [4, 'Divisions en columna'],
        ]),
        // L'activitat no té nivells (la dificultat puja amb la pregunta)
        enllac: () => 'factoritzar.html',
        carrega: () => import('../factoritzar/resolucio.js').then(m => m.ResolucioFA),
    }),
    'enters': Object.freeze({
        tema: 'nombres',
        nom: 'Nombres enters',
        frase: 'Una operació per línia: el signe i el valor, i els parèntesis que cauen.',
        pagina: 'enters.html',
        nivells: Object.freeze([
            [1, 'Sumes i restes'],
            [2, 'Multiplicacions i divisions'],
            [3, 'Un producte i una suma'],
            [4, 'Dos productes'],
            [5, 'Tres termes'],
            [6, 'Potències'],
            [7, 'Expressions amb potències'],
        ]),
        // L'activitat no té nivells (la dificultat puja amb la pregunta); les potències (6, 7) només són aquí
        enllac: () => 'enters.html',
        carrega: () => import('../enters/resolucio.js').then(m => m.ResolucioEN),
    }),
    'potencies': Object.freeze({
        tema: 'nombres',
        nom: 'Potències',
        frase: 'Les propietats, la base negativa, la notació científica i els exponents zero i negatius.',
        pagina: 'potencies.html',
        nivells: Object.freeze([
            [1, 'Producte de potències'],
            [2, 'Quocient de potències'],
            [3, "Potència d'una potència"],
            [4, 'Base negativa'],
            // l'exponent negatiu abans de la notació científica, que el fa servir (PT1, 19/12/2026): els valors no canvien
            [6, 'Exponent zero i negatiu'],
            [5, 'Notació científica'],
            [7, 'Operacions en notació científica'],
        ]),
        // L'activitat té cinc reptes en un menú (sense nivells a l'adreça)
        enllac: () => 'potencies.html',
        opcions: Object.freeze(['maryam']),
        maryamSempre: true,
        carrega: () => import('../potencies/resolucio.js').then(m => m.ResolucioPT),
    }),
    'mcd-mcm': Object.freeze({
        tema: 'nombres',
        nom: 'MCD i mcm',
        frase: 'Els dos arbres de factors i els diagrames de Venn: la intersecció dona el MCD i tot junt, el mcm.',
        pagina: 'mcd-mcm.html',
        nivells: Object.freeze([
            [1, 'Primers 2, 3 i 5'],
            [2, 'També el 7'],
            [3, "També l'11 i el 13"],
        ]),
        // L'activitat no té nivells (la dificultat puja amb la pregunta)
        enllac: () => 'mcd-mcm.html',
        carrega: () => import('../mcd-mcm/resolucio.js').then(m => m.ResolucioMM),
    }),
    'formules-steam': Object.freeze({
        tema: 'algebra',
        nom: 'Fórmules STEAM',
        frase: 'Aïllar una lletra en fórmules de física, química i tecnologia, primer amb nombres.',
        pagina: 'formules-steam.html',
        // Es tria la matèria i després la fórmula: les fórmules (el «nivell») les dona el procediment, NIVELLS
        grups: Object.freeze([
            ['fisica', 'Física'],
            ['quimica', 'Química'],
            ['tecnologia', 'Tecnologia'],
        ]),
        enllac: (nivell, grup) => `formules-steam.html?materia=${grup}`,
        carrega: () => import('../formules-steam/resolucio.js').then(m => m.Resolucio),
    }),
    'inequacions': Object.freeze({
        tema: 'algebra',
        nom: 'Inequacions de primer grau',
        frase: 'Com una equació, però el signe canvia en dividir per un negatiu; la solució a la recta.',
        pagina: 'inequacions.html',
        nivells: Object.freeze([
            [1, 'Coeficient positiu'],
            [2, 'Coeficient negatiu'],
            [3, 'Parèntesis'],
            [4, 'Denominadors'],
        ]),
        carrega: () => import('../inequacions/resolucio.js').then(m => m.ResolucioIQ),
    }),
    'cilindres': Object.freeze({
        tema: 'geometria',
        nom: 'Cilindres amb un full',
        frase: "Enrotllar un full de dues maneres: el radi, l'àrea de la base, el volum i la capacitat.",
        pagina: 'cilindres.html',
        nivells: Object.freeze([
            [1, 'El full A4'],
            [2, 'Altres fulls'],
        ]),
        carrega: () => import('../cilindres/resolucio.js').then(m => m.ResolucioCF),
    }),
    'recta': Object.freeze({
        tema: 'funcions',
        nom: 'La recta',
        frase: 'Per dos punts: el pendent com a quocient d’increments, m = Δy/Δx, i l’ordenada a l’origen.',
        pagina: 'recta.html',
        nivells: Object.freeze([
            [1, 'Per dos punts (pendent enter)'],
            [2, 'Per dos punts (pendent fraccionari)'],
            [3, 'Llegir la recta de la gràfica'],
            [4, 'Dibuixar y = mx + n'],
        ]),
        enllac: nivell =>
            ({
                1: 'recta.html?tipus=dos-punts&nivell=1',
                2: 'recta.html?tipus=dos-punts&nivell=2',
                3: 'recta.html?tipus=llegir',
                4: 'recta.html?tipus=dibuixar',
            })[nivell] || 'recta.html',
        // Per dos punts, els punts; llegir, una frase; dibuixar, la fórmula del primer pas (la genèrica)
        mostra: ex =>
            ex.tipus === 'dosPunts'
                ? { tex: `A(${ex.A.join(', ')}),\\ B(${ex.B.join(', ')})` }
                : ex.tipus === 'llegir'
                  ? { text: 'Una recta dibuixada a la quadrícula' }
                  : null,
        opcions: Object.freeze(['maryam']),
        maryamSempre: true,
        carrega: () => import('../recta/resolucio.js').then(m => m.ResolucioRC),
    }),
    'equacions-segon-grau': Object.freeze({
        tema: 'algebra',
        nom: 'Equacions de 2n grau',
        frase: 'Les incompletes pel camí curt i amb la fórmula; les completes, les per ordenar i les biquadrades, amb la fórmula.',
        pagina: 'equacions-segon-grau.html',
        nivells: Object.freeze([
            [1, 'Incompletes sense b'],
            [2, 'Incompletes sense c'],
            [3, 'Completes'],
            [4, 'Per ordenar'],
            [5, 'Biquadrades'],
        ]),
        enllac: nivell =>
            `equacions-segon-grau.html?tipus=${{ 1: 'incompletes', 2: 'incompletes', 3: 'completes', 4: 'ordenar', 5: 'biquadrades' }[nivell] || 'completes'}`,
        opcions: Object.freeze(['maryam', 'neta']),
        maryamSempre: true,
        carrega: () => import('../equacions-segon-grau/resolucio.js').then(m => m.ResolucioSG),
    }),
    'sistemes-equacions': Object.freeze({
        tema: 'algebra',
        nom: 'Sistemes d’equacions',
        frase: 'Substitució i reducció, pas a pas, i el punt on es tallen les dues rectes.',
        pagina: 'sistemes-equacions.html',
        nivells: Object.freeze([
            [1, 'Substitució'],
            [2, 'Reducció'],
            [3, 'Reducció multiplicant una equació'],
        ]),
        enllac: nivell => `sistemes-equacions.html?metode=${nivell === 1 ? 'substitucio' : 'reduccio'}`,
        carrega: () => import('../sistemes-equacions/resolucio.js').then(m => m.ResolucioSE),
    }),
    'radicals': Object.freeze({
        tema: 'nombres',
        nom: 'Radicals',
        frase: 'Extreure factors amb la descomposició del radicand; producte i quocient de radicals.',
        pagina: 'radicals.html',
        nivells: Object.freeze([
            [1, 'Extreure factors'],
            [2, 'Producte'],
            [3, 'Quocient'],
            [4, 'Amb coeficients'],
        ]),
        enllac: nivell => `radicals.html?repte=${nivell === 1 ? 'extreure' : 'producte'}`,
        carrega: () => import('../radicals/resolucio.js').then(m => m.ResolucioRA),
    }),
    'logaritmes': Object.freeze({
        tema: 'algebra',
        nom: 'Logaritmes',
        frase: 'La definició, les exponencials amb la mateixa base i les equacions logarítmiques.',
        pagina: 'logaritmes.html',
        nivells: Object.freeze([
            [1, 'La definició'],
            [2, 'Exponencials amb la mateixa base'],
            [3, 'Logarítmiques senzilles'],
            [4, 'Logarítmiques amb propietats'],
        ]),
        enllac: nivell =>
            `logaritmes.html?tipus=${{ 1: 'definicio', 2: 'basiques', 3: 'basiques', 4: 'mitjanes' }[nivell] || 'definicio'}`,
        carrega: () => import('../logaritmes/resolucio.js').then(m => m.ResolucioLG),
    }),
    'parabola': Object.freeze({
        tema: 'funcions',
        nom: 'La paràbola',
        frase: 'L’obertura, el vèrtex, la taula de valors al voltant del vèrtex i la simetria.',
        pagina: 'parabola.html',
        nivells: Object.freeze([
            [1, 'a = ±1, dos talls'],
            [2, 'a = ±1 o ±2'],
            [3, 'Totes'],
        ]),
        enllac: nivell => `parabola.html?tipus=dibuixar&nivell=${nivell}`,
        // La fórmula, amb els espais dels signes (la de la pissarra porta les peces agrupades)
        mostra: ex => ({
            tex: `y = ${polinomi([
                [ex.a, 'x^2'],
                [ex.b, 'x'],
                [ex.c, ''],
            ])}`,
        }),
        carrega: () => import('../parabola/resolucio.js').then(m => m.ResolucioPA),
    }),
    'mitjana': Object.freeze({
        tema: 'estadistica',
        nom: 'Mitjana aritmètica',
        frase: 'La nota mitjana del trimestre i la nota final amb pesos: la taula s’omple, se suma i es divideix.',
        pagina: 'mitjana.html',
        nivells: Object.freeze([
            [1, 'La nota mitjana del trimestre'],
            [2, 'La nota final amb pesos'],
        ]),
        enllac: nivell => `mitjana.html?tipus=${nivell === 2 ? 'ponderada' : 'simple'}`,
        // Les notes (amb el pes, a la ponderada)
        mostra: ex => ({
            text: 'Notes: ' + ex.files.map(f => coma(f.nota) + (ex.ponderada ? ` (${f.pes} %)` : '')).join(' · '),
        }),
        carrega: () => import('../mitjana/resolucio.js').then(m => m.ResolucioMI),
    }),
    'raons-trigonometria': Object.freeze({
        tema: 'geometria',
        nom: 'Trigonometria: valors exactes',
        frase: 'Els triangles de 30°–60° i 45°, el cercle unitat i el signe segons el quadrant.',
        pagina: 'raons-trigonometria.html',
        nivells: Object.freeze([
            [1, 'El primer quadrant'],
            [2, 'Els angles dels eixos'],
            [3, 'Els altres quadrants'],
        ]),
        carrega: () => import('../raons-trigonometria/resolucio.js').then(m => m.ResolucioRT),
    }),
    'triangle-rectangle': Object.freeze({
        tema: 'geometria',
        nom: 'Teorema de Pitàgores',
        frase: 'Les dades volen del triangle a la fórmula; després s’aïlla el costat que falta.',
        pagina: 'triangle-rectangle.html',
        nivells: Object.freeze([
            [1, 'Troba la hipotenusa'],
            [2, 'Troba un catet'],
            [3, 'L’arrel no és exacta'],
            [4, 'Problemes amb context'],
        ]),
        opcions: Object.freeze(['hipotenusa']),
        enllac: (nivell, grup, opcions = {}) =>
            `triangle-rectangle.html${opcions.hipotenusa === 'c' ? '?hipotenusa=c' : ''}`,
        // Els costats que es donen i el que es busca (amb context, la primera frase del problema)
        mostra: ex => {
            const c = ex.costats;
            if (ex.context)
                return {
                    text: ex.context.text
                        .replace(/\{(\w)\}/g, (t, k) => (c[k] ? `${costat(c[k])} ${ex.context.unitat}` : t))
                        .split(/(?<=[.?])\s/)[0],
                };
            if (ex.busca === 'h') return { text: `Catets ${costat(c.v)} i ${costat(c.o)}: troba la hipotenusa` };
            const altre = c[ex.busca === 'v' ? 'o' : 'v'];
            return { text: `Hipotenusa ${costat(c.h)} i un catet ${costat(altre)}: troba l’altre catet` };
        },
        carrega: () => import('../triangle-rectangle/resolucio.js').then(m => m.ResolucioTR),
    }),
});
