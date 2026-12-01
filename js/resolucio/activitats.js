/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/resolucio/activitats.js
 * ROL: La llista ÚNICA de les activitats que tenen «Resolució pas a pas» (l'escenari B:
 *      l'alumne mira com es resol un exercici a resolucio.html, sense fer-lo). El portal
 *      (resolucio.html sense activitat) es dibuixa a partir d'aquí.
 * ARQUITECTURA:
 * - ACTIVITATS: { clau: { tema, nom, frase, exemple, pagina, nivells, carrega, enllac? } }.
 *   · clau: el nom del fitxer de l'activitat sense «.html» (el de resolucio.html?activitat=…);
 *   · tema: el bloc de continguts (la classe tema-… de css/temes.css): el color de la capçalera,
 *     dels botons i de la targeta del portal; el portal agrupa les targetes per tema (TEMES);
 *   · frase: què s'hi veu (la targeta del portal); exemple: una fórmula en TeX, dibuixada a la
 *     targeta amb KaTeX (només és una mostra: no és cap exercici dels que surten); esquema (opcional):
 *     un SVG que la targeta mostra en lloc de la fórmula (Cilindres amb un full: el full i els dos cilindres);
 *   · pagina: on es fa l'exercici (l'escenari A, «Ara fes-ho tu»); nivells: [[valor, nom]];
 *   · grups (en lloc de nivells): [[clau, nom]] (p. ex. les matèries de Fórmules STEAM): a la pàgina es
 *     tria el grup i després el «nivell» d'aquell grup; els nivells, [[valor, nom, grup]], els dona el
 *     procediment (NIVELLS), perquè el registre no hagi de carregar res; al portal, un xip per grup
 *     (resolucio.html?activitat=…&grup=…);
 *   · carrega(): el procediment pur de l'activitat ({ NIVELLS, exercici(nivell), passos(exercici,
 *     { oberts }), files(exercici) }), carregat només quan cal;
 *   · batxillerat (opcional): true a les pissarres de Batxillerat (una marca a la targeta del portal);
 *   · enllac(nivell, grup, opcions) (opcional): l'adreça d'«Ara fes-ho tu» (si no n'hi ha, pagina?nivell=…);
 *   · opcions (opcional): paràmetres de l'adreça que passen al procediment, exercici(nivell, opcions), i que
 *     es queden a l'adreça i a «Copia l'enllaç d'aquest exercici» (Expressions algebraiques: lletres=2).
 *   Prioritat: els nivells 6–8 són d'enters, i «Ara fes-ho tu» hi afegeix ?nombres=enters.
 *   Fórmules STEAM: la matèria (física, química, tecnologia) i la fórmula (el David, 24/11/2026); «Ara
 *   fes-ho tu» porta a formules-steam.html?materia=….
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
 *   Equacions de 2n grau (decisió 39): nivells 1 sense b, 2 sense c, 3 completes, 4 per ordenar, 5 biquadrades;
 *   s'exporta com a ResolucioSG.
 *   (Els noms ResolucioIQ, ResolucioCF, ResolucioFA, ResolucioMM, ResolucioEN, ResolucioPT, ResolucioEA, ResolucioIN, ResolucioPE, ResolucioTR, ResolucioMI, ResolucioRC, ResolucioPA, ResolucioLG i ResolucioSG: els tests carreguen tots els mòduls en un mateix àmbit,
 *   tests/harness.js, i les inequacions hi tenen al costat el Resolucio de les equacions.)
 * - No hi ha cap altra llista: index.html només hi enllaça (el botó «Resolució pas a pas» obre
 *   resolucio.html), i tests/check-repo.js comprova que cada clau té la seva pàgina i el seu
 *   procediment.
 * DEPENDÈNCIES: el procediment de cada activitat (p. ex. js/equacions/resolucio.js).
 * ============================================================================
 */

/** Els blocs del portal, en aquest ordre (els noms de css/temes.css). */
export const TEMES = Object.freeze([
    ['nombres', 'Nombres i operacions'],
    ['algebra', 'Àlgebra'],
    ['geometria', 'Geometria i mesura'],
    ['estadistica', 'Estadística i probabilitat'],
    ['funcions', 'Funcions i gràfiques'],
]);

/**
 * L'esquema de «Cilindres amb un full» per a la targeta del portal (el David, 25/11/2026): el full A4 al mig i els
 * dos cilindres que en surten, a escala (2,4 px per cm). A l'esquerra, enrotllat pel costat de 21 cm (la volta, en
 * el color del tema, al full i a la base): alt i prim; a la dreta, pel de 29,7 cm (violeta): baix i ample.
 */
const ESQUEMA_CILINDRES = [
    '<svg viewBox="18 4 216 88" role="img" aria-label="Un full A4 i els dos cilindres que es poden fer enrotllant-lo">',
    // el cilindre alt (volta de 21 cm: r ≈ 3,34 cm; h = 29,7 cm)
    '<path class="esq-cos1" d="M26 12V83A8 3 0 0 0 42 83V12Z"/>',
    '<path class="esq-vora" d="M26 12V83M42 12V83"/>',
    '<ellipse class="esq-c1" cx="34" cy="12" rx="8" ry="3"/>',
    '<path class="esq-c1" d="M26 83A8 3 0 0 0 42 83"/>',
    '<path class="esq-fletxa" d="M90 47H52M57 43L52 47L57 51"/>',
    // el full, amb els dos costats que poden fer la volta
    '<rect class="esq-full" x="96" y="10" width="50" height="73"/>',
    '<path class="esq-c1" d="M96 83H146"/>',
    '<path class="esq-c2" d="M146 10V83"/>',
    '<text class="esq-text" x="120" y="78" text-anchor="middle">21 cm</text>',
    '<text class="esq-text" x="140" y="47" text-anchor="middle" transform="rotate(-90 140 47)">29,7 cm</text>',
    '<path class="esq-fletxa" d="M152 47H190M185 43L190 47L185 51"/>',
    // el cilindre ample (volta de 29,7 cm: r ≈ 4,73 cm; h = 21 cm)
    '<path class="esq-cos2" d="M202.7 33V83A11.3 4 0 0 0 225.3 83V33Z"/>',
    '<path class="esq-vora" d="M202.7 33V83M225.3 33V83"/>',
    '<ellipse class="esq-c2" cx="214" cy="33" rx="11.3" ry="4"/>',
    '<path class="esq-c2" d="M202.7 83A11.3 4 0 0 0 225.3 83"/>',
    '</svg>',
].join('');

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
        exemple: '2(x - 1) - 3(x + 2)',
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
        exemple: '(2x - 5)^2 = 4x^2 - 20x + 25',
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
        exemple: '\\dfrac{x}{80} = \\dfrac{45}{100} \\;\\Rightarrow\\; \\times 0{,}80',
        pagina: 'percentatges.html',
        nivells: Object.freeze([
            [1, 'Calcular un percentatge'],
            [2, 'Augments i rebaixes'],
            [3, 'El preu d’abans'],
            [4, 'Quin percentatge és'],
            [5, 'Percentatges encadenats'],
        ]),
        enllac: nivell =>
            `percentatges.html?tipus=${{ 1: 'calcul', 2: 'variacio', 3: 'invers', 4: 'invers', 5: 'encadenats' }[nivell] || 'calcul'}`,
        carrega: () => import('../percentatges/resolucio.js').then(m => m.ResolucioPE),
    }),
    'equacions': Object.freeze({
        tema: 'algebra',
        nom: 'Equacions de 1r grau',
        frase: 'Aïllar la x: treure parèntesis, ajuntar els termes semblants i dividir.',
        exemple: '3(x + 2) = 2x + 11',
        pagina: 'equacions.html',
        nivells: Object.freeze([
            [1, 'La x en un costat'],
            [2, 'La x als dos costats'],
            [3, 'Amb parèntesis'],
        ]),
        carrega: () => import('../equacions/resolucio.js').then(m => m.Resolucio),
    }),
    'fraccions': Object.freeze({
        tema: 'nombres',
        nom: 'Operacions amb fraccions',
        frase: 'Sumar, restar, multiplicar i dividir: el comú denominador i simplificar.',
        exemple: '\\dfrac{3}{4} + \\dfrac{5}{6}',
        pagina: 'fraccions.html',
        nivells: Object.freeze([
            [1, 'Mateix denominador'],
            [2, 'Denominador múltiple'],
            [3, 'Denominadors diferents'],
            [4, 'Producte i divisió'],
        ]),
        carrega: () => import('../fraccions/resolucio.js').then(m => m.Resolucio),
    }),
    'prioritat': Object.freeze({
        tema: 'nombres',
        nom: "Prioritat d'operacions",
        frase: 'En quin ordre es fan les operacions, i per què, una a una.',
        exemple: '(8 + 6) \\cdot 5 - 4 \\cdot 5',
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
        carrega: () => import('../prioritat/resolucio.js').then(m => m.Resolucio),
    }),
    'factoritzar': Object.freeze({
        tema: 'nombres',
        nom: 'Descompondre en factors primers',
        frase: "L'arbre de factors, una branca rere l'altra, o les divisions en columna.",
        exemple: '60 = 2^2 \\cdot 3 \\cdot 5',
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
        exemple: '-3 \\cdot 4 - (-20) : 5 = -8',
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
        exemple: '2^{3} \\cdot 2^{4} = 2^{3+4} = 2^{7}',
        pagina: 'potencies.html',
        nivells: Object.freeze([
            [1, 'Producte de potències'],
            [2, 'Quocient de potències'],
            [3, "Potència d'una potència"],
            [4, 'Base negativa'],
            [5, 'Notació científica'],
            [6, 'Exponent zero i negatiu'],
            [7, 'Operacions en notació científica'],
        ]),
        // L'activitat té cinc reptes en un menú (sense nivells a l'adreça)
        enllac: () => 'potencies.html',
        carrega: () => import('../potencies/resolucio.js').then(m => m.ResolucioPT),
    }),
    'mcd-mcm': Object.freeze({
        tema: 'nombres',
        nom: 'MCD i mcm',
        frase: 'Els dos arbres de factors i els diagrames de Venn: la intersecció dona el MCD i tot junt, el mcm.',
        exemple: '\\mathrm{MCD}(60, 90) = 30',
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
        exemple: 'E = P \\cdot t',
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
        exemple: '-6x - 9 \\leq -15',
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
        exemple: '2\\pi r = 21',
        esquema: ESQUEMA_CILINDRES,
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
        exemple: 'm = \\dfrac{\\Delta y}{\\Delta x} = \\dfrac{y_B - y_A}{x_B - x_A}',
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
        carrega: () => import('../recta/resolucio.js').then(m => m.ResolucioRC),
    }),
    'equacions-segon-grau': Object.freeze({
        tema: 'algebra',
        nom: 'Equacions de 2n grau',
        frase: 'Les incompletes pel camí curt i amb la fórmula; les completes, les per ordenar i les biquadrades, amb la fórmula.',
        exemple: 'x = \\dfrac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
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
        carrega: () => import('../equacions-segon-grau/resolucio.js').then(m => m.ResolucioSG),
    }),
    'logaritmes': Object.freeze({
        tema: 'algebra',
        nom: 'Logaritmes',
        batxillerat: true,
        frase: 'La definició, les exponencials amb la mateixa base i les equacions logarítmiques.',
        exemple: '\\log_2 8 = \\log_2 2^3 = 3',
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
        exemple: 'x_v = \\dfrac{-b}{2a}',
        pagina: 'parabola.html',
        nivells: Object.freeze([
            [1, 'a = ±1, dos talls'],
            [2, 'a = ±1 o ±2'],
            [3, 'Totes'],
        ]),
        enllac: nivell => `parabola.html?tipus=dibuixar&nivell=${nivell}`,
        carrega: () => import('../parabola/resolucio.js').then(m => m.ResolucioPA),
    }),
    'mitjana': Object.freeze({
        tema: 'estadistica',
        nom: 'Mitjana aritmètica',
        frase: 'La nota mitjana del trimestre i la nota final amb pesos: la taula s’omple, se suma i es divideix.',
        exemple: '\\text{Mitjana} = \\dfrac{7 + 5{,}5 + 8}{3}',
        pagina: 'mitjana.html',
        nivells: Object.freeze([
            [1, 'La nota mitjana del trimestre'],
            [2, 'La nota final amb pesos'],
        ]),
        enllac: nivell => `mitjana.html?tipus=${nivell === 2 ? 'ponderada' : 'simple'}`,
        carrega: () => import('../mitjana/resolucio.js').then(m => m.ResolucioMI),
    }),
    'triangle-rectangle': Object.freeze({
        tema: 'geometria',
        nom: 'Teorema de Pitàgores',
        frase: 'Les dades volen del triangle a la fórmula; després s’aïlla el costat que falta.',
        exemple: 'a^2 = b^2 + c^2',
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
        carrega: () => import('../triangle-rectangle/resolucio.js').then(m => m.ResolucioTR),
    }),
});
