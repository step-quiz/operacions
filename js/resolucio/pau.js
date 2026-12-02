/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/resolucio/pau.js
 * ROL: Els procediments pas a pas de la PAU (repositori step-quiz/pau, carpeta procediments/,
 *      publicats a pau.step-quiz.net/procediments/<fitxer>), perquè el portal de «Resolució pas a pas»
 *      també hi enllaci (decisió 43, el David, 01/12/2026).
 * ARQUITECTURA:
 * - TEMES_PAU: els quatre blocs de la PAU, [clau, nom, tema de Step Quiz]. El portal els posa en una
 *   secció «Batxillerat · PAU», a sota de l'ESO; el tema de Step Quiz en dona el color (classe tema-…: el
 *   vermell i el marró de la PAU són tons d'estat, que només surten de css/tokens.css) i és el filtre de bloc
 *   que els mostra (Anàlisi → Funcions, Probabilitat → Estadística).
 * - PROCEDIMENTS_PAU: { fitxer: { bloc, nom } }; fitxer: el nom de la pàgina sense «.html»; nom: el títol
 *   de la llista DEMOS de pau/index.html. Al portal, una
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

const p = (bloc, nom) => Object.freeze({ bloc, nom });

export const PROCEDIMENTS_PAU = Object.freeze({
    // Àlgebra
    'operacions-matrius': p('algebra', 'Operacions amb matrius'),
    'determinant': p('algebra', 'Determinant 3×3 amb un paràmetre (Sarrus)'),
    'rang': p('algebra', 'Rang d’una matriu (orlant menors)'),
    'inversa': p('algebra', 'Matriu inversa 3×3 (adjunts)'),
    'equacio-matricial': p('algebra', 'Equació matricial'),
    'ruffini': p('algebra', 'Regla de Ruffini'), // decisió 54: la «Resolució pas a pas» de Ruffini viu a la PAU
    'discussio': p('algebra', 'Discussió d’un sistema amb un paràmetre'),
    'sistema-sci': p(
        'algebra',
        'Sistema compatible indeterminat',
        'sistema indeterminat infinites solucions paràmetre'
    ),
    'esglaonar': p('algebra', 'Esglaonar una matriu (Gauss)'),
    // Geometria afí i mètrica
    'equacions-recta': p('geometria', 'Equacions de la recta'),
    'pla': p('geometria', 'Equació d’un pla'),
    'recta-plans': p('geometria', 'Recta donada per dos plans'),
    'recta-pla': p('geometria', 'Posició relativa d’una recta i un pla'),
    'dues-rectes': p('geometria', 'Posició relativa de dues rectes'),
    'distancies': p('geometria', 'Distàncies'),
    'projeccions': p('geometria', 'Projeccions i simètrics'),
    'area-volum': p('geometria', 'Àrea i volum'),
    'perpendicular-comuna': p('geometria', 'Perpendicular comuna'),
    // Anàlisi
    'domini': p('analisi', 'Domini d’una funció'),
    'tecnica-derivacio': p('analisi', 'Tècnica de derivació'),
    'recta-tangent': p('analisi', 'Recta tangent'),
    'creixement': p('analisi', 'Creixement i decreixement'),
    'extrems': p('analisi', 'Màxims i mínims relatius'),
    'polinomi-condicions': p('analisi', 'Polinomi de grau 3 a partir de condicions'),
    'optimitzacio': p('analisi', 'Optimització'),
    'asimptotes': p('analisi', 'Asímptotes d’una funció racional'),
    'grafica-funcio': p('analisi', 'Gràfica d’una funció'),
    'bolzano': p('analisi', 'Teorema de Bolzano i bisecció'),
    'primitiva': p('analisi', 'Primitiva amb una condició'),
    'barrow': p('analisi', 'Regla de Barrow'),
    'integrals-immediates': p('analisi', 'Integrals immediates'),
    'area-eix': p('analisi', 'Àrea entre una corba i l’eix OX'),
    'area-corbes': p('analisi', 'Àrea entre dues corbes'),
    'area-parametre': p('analisi', 'Paràmetre a partir d’una integral'),
    // Probabilitat
    'probabilitat-total': p('probabilitat', 'Arbre de probabilitats i probabilitat total'),
    'bayes': p('probabilitat', 'Teorema de Bayes'),
    'binomial': p('probabilitat', 'Distribució binomial'),
});
