/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/resolucio/pau.js
 * ROL: Els procediments pas a pas de la PAU (repositori step-quiz/pau, carpeta procediments/,
 *      publicats a pau.step-quiz.net/procediments/<fitxer>), perquè el portal de «Resolució pas a pas»
 *      també hi enllaci (decisió 40, el David, 01/12/2026).
 * ARQUITECTURA:
 * - TEMES_PAU: els quatre blocs de la PAU, [clau, nom, tema de Step Quiz]. El portal els posa en una
 *   secció «Batxillerat · PAU», a sota de l'ESO; el tema de Step Quiz en dona el color (classe tema-…: el
 *   vermell i el marró de la PAU són tons d'estat, que només surten de css/tokens.css) i és el filtre de bloc
 *   que els mostra (Anàlisi → Funcions, Probabilitat → Estadística).
 * - PROCEDIMENTS_PAU: { fitxer: { bloc, nom, mots } }; fitxer: el nom de la pàgina sense «.html»; nom: el
 *   títol de la llista DEMOS de pau/index.html; mots: sinònims per al cercador del portal. Al portal, una
 *   línia per procediment (per ordre alfabètic), sense nivells: els problemes es trien a la pàgina de la
 *   PAU, que s'obre en una pestanya nova.
 * - És una còpia de la llista DEMOS de pau/index.html: en afegir un procediment a la PAU, afegiu-lo
 *   també aquí (pau/procediments/README.md ho recorda).
 * DEPENDÈNCIES: cap.
 * ============================================================================
 */

export const WEB_PAU = 'https://pau.step-quiz.net/procediments/';

export const TEMES_PAU = Object.freeze([
    ['algebra', 'Àlgebra', 'algebra'],
    ['geometria', 'Geometria afí i mètrica', 'geometria'],
    ['analisi', 'Anàlisi', 'funcions'],
    ['probabilitat', 'Probabilitat', 'estadistica'],
]);

const p = (bloc, nom, mots) => Object.freeze({ bloc, nom, mots });

export const PROCEDIMENTS_PAU = Object.freeze({
    // Àlgebra
    'operacions-matrius': p('algebra', 'Operacions amb matrius', 'matriu producte quadrat commuten'),
    'determinant': p('algebra', 'Determinant 3×3 amb un paràmetre (Sarrus)', 'determinant Sarrus matriu paràmetre'),
    'rang': p('algebra', 'Rang d’una matriu (orlant menors)', 'rang matriu menors paràmetre'),
    'inversa': p('algebra', 'Matriu inversa 3×3 (adjunts)', 'inversa matriu adjunts determinant'),
    'equacio-matricial': p('algebra', 'Equació matricial', 'equació matricial matriu inversa'),
    'discussio': p('algebra', 'Discussió d’un sistema amb un paràmetre', 'sistema paràmetre Rouché rang discutir'),
    'sistema-sci': p(
        'algebra',
        'Sistema compatible indeterminat',
        'sistema indeterminat infinites solucions paràmetre'
    ),
    'esglaonar': p('algebra', 'Esglaonar una matriu (Gauss)', 'Gauss esglaonada matriu sistema'),
    // Geometria afí i mètrica
    'equacions-recta': p('geometria', 'Equacions de la recta', 'recta espai vectorial paramètriques contínua'),
    'pla': p('geometria', 'Equació d’un pla', 'pla equació general vector normal'),
    'recta-plans': p('geometria', 'Recta donada per dos plans', 'recta intersecció plans'),
    'recta-pla': p('geometria', 'Posició relativa d’una recta i un pla', 'posició relativa recta pla'),
    'dues-rectes': p('geometria', 'Posició relativa de dues rectes', 'posició relativa rectes es creuen paral·leles'),
    'distancies': p('geometria', 'Distàncies', 'distància punt pla recta'),
    'projeccions': p('geometria', 'Projeccions i simètrics', 'projecció simètric punt pla recta'),
    'area-volum': p('geometria', 'Àrea i volum', 'àrea triangle volum tetraedre producte vectorial mixt'),
    'perpendicular-comuna': p('geometria', 'Perpendicular comuna', 'perpendicular comuna rectes que es creuen'),
    // Anàlisi
    'domini': p('analisi', 'Domini d’una funció', 'domini funció arrel logaritme'),
    'tecnica-derivacio': p('analisi', 'Tècnica de derivació', 'derivada derivar regla de la cadena quocient producte'),
    'recta-tangent': p('analisi', 'Recta tangent', 'tangent derivada pendent'),
    'creixement': p('analisi', 'Creixement i decreixement', 'creixent decreixent derivada monotonia'),
    'extrems': p('analisi', 'Màxims i mínims relatius', 'màxim mínim extrems derivada'),
    'polinomi-condicions': p('analisi', 'Polinomi de grau 3 a partir de condicions', 'polinomi condicions sistema'),
    'optimitzacio': p('analisi', 'Optimització', 'optimitzar màxim mínim problema'),
    'asimptotes': p('analisi', 'Asímptotes d’una funció racional', 'asímptota vertical horitzontal obliqua límit'),
    'grafica-funcio': p('analisi', 'Gràfica d’una funció', 'gràfica esbós estudi funció'),
    'bolzano': p('analisi', 'Teorema de Bolzano i bisecció', 'Bolzano bisecció arrel'),
    'primitiva': p('analisi', 'Primitiva amb una condició', 'primitiva integral indefinida'),
    'barrow': p('analisi', 'Regla de Barrow', 'Barrow integral definida'),
    'integrals-immediates': p('analisi', 'Integrals immediates', 'integral immediata exponencial logaritme'),
    'area-eix': p('analisi', 'Àrea entre una corba i l’eix OX', 'àrea integral eix'),
    'area-corbes': p('analisi', 'Àrea entre dues corbes', 'àrea integral corbes'),
    'area-parametre': p('analisi', 'Paràmetre a partir d’una integral', 'paràmetre integral àrea'),
    // Probabilitat
    'probabilitat-total': p('probabilitat', 'Arbre de probabilitats i probabilitat total', 'probabilitat arbre total'),
    'bayes': p('probabilitat', 'Teorema de Bayes', 'Bayes probabilitat condicionada arbre'),
    'binomial': p('probabilitat', 'Distribució binomial', 'binomial distribució probabilitat'),
});
