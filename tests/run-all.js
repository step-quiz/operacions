/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/run-all.js
 * ROL: Executa TOTS els tests del projecte, un darrere l'altre, i acaba amb
 *      error si algun falla. És el que executa GitHub a cada pujada
 *      (.github/workflows/tests.yml).
 * ÚS: node tests/run-all.js
 * ============================================================================
 */
'use strict';
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const TESTS = [
    ['Comprovacions del repositori', 'tests/check-repo.js'],
    ['Tests de S6 i S7 de Potències (passos i parèntesis)', 'tests/potencies-passos.test.js'],
    ['Tests dels mòduls', 'tests/modules.test.js'],
    ['Tests dels mòduls ES', 'tests/esm.test.js'],
    ['Tests de les sessions fixes', 'tests/fixed-sessions.test.js'],
    ['Tests del mode guia (Torna a la Maryam)', 'tests/guia.test.js'],
    ['Contracte amb la Maryam (els casos de prova de la guia)', 'tests/contracte-guia.test.js'],
    ["Prova de nivell d'equacions (capítol 0 de la Maryam)", 'tests/prova-nivell.test.js'],
    ['Potències i Pitàgores per a la Maryam (prova de nivell genèrica)', 'tests/maryam-potencies-pitagores.test.js'],
    ['Punts de cada pregunta', 'tests/punts.test.js'],
    ['Lletra de control dels codis', 'tests/codi-verificacio.test.js'],
    ['Lector de codis (analitzador)', 'tests/llegeix-codi.test.js'],
    ["Intents repetits a l'analitzador", 'tests/intents.test.js'],
    ["Arrencada d'una activitat oberta per la Maryam (sense menú ni carcassa buida)", 'tests/arrencada-guia.test.js'],
    ['Mode esvaïment', 'tests/esvaiment.test.js'],
    ['Equacions de 1r grau (empremta i resolució pas a pas)', 'tests/equacions.test.js'],
    ['Fraccions (resolució pas a pas)', 'tests/fraccions.test.js'],
    ['Fraccions amb la Maryam (cada nivell per l’adreça)', 'tests/fraccions-guia.test.js'],
    ["Prioritat d'operacions (resolució pas a pas)", 'tests/prioritat.test.js'],
    ['Equacions de 2n grau (equacions, passos i errors)', 'tests/equacions-segon-grau.test.js'],
    ['Expressions algebraiques (polinomis, expressions i errors)', 'tests/expressions-algebraiques.test.js'],
    ['Identitats notables (racionals, preguntes i errors)', 'tests/identitats-notables.test.js'],
    ['Fracció, decimal i percentatge (decimals, targetes i errors)', 'tests/fraccio-decimal-percentatge.test.js'],
    ['Percentatges (problemes, índexs i errors)', 'tests/percentatges.test.js'],
    ['Percentatges amb la Maryam (prova de nivell, centèsimes, una xifra)', 'tests/percentatges-guia.test.js'],
    [
        'La Maryam: coherència de tots els temes (paraules, pissarres, Pitàgores, Potències)',
        'tests/coherencia-maryam.test.js',
    ],
    ['La recta (quadrícula, punts i errors)', 'tests/recta.test.js'],
    ['La paràbola (paràboles, punts notables i errors)', 'tests/parabola.test.js'],
    ['Sistemes: «Mira-ho a la gràfica» (rectes i punt de tall)', 'tests/sistemes-grafica.test.js'],
    ['Sistemes amb la Maryam (prova de nivell, reducció multiplicant)', 'tests/sistemes-guia.test.js'],
    ['Intents amb la Maryam (sempre 2)', 'tests/intents-guia.test.js'],
    ['Gràfics estadístics (gràfic comú, preguntes i errors)', 'tests/grafics-estadistics.test.js'],
    ['Gràfiques en context (gràfica comuna, històries i errors)', 'tests/grafiques-context.test.js'],
    ["Canvi d'unitats (escala, passos i errors)", 'tests/canvi-unitats.test.js'],
    ['Àrees i volums (figures, passos i errors)', 'tests/arees-volums.test.js'],
    ["Prioritat d'operacions amb enters (signes, passos i errors)", 'tests/prioritat-enters.test.js'],
    ['Potències: reptes 4 i 5 (exponents negatius i notació científica)', 'tests/potencies.test.js'],
    ['Potències: pista primer, solució al darrer intent', 'tests/potencies-pistes.test.js'],
    ['Potències: un error del repte 3 resta un intent', 'tests/potencies-repte3.test.js'],
    ['Fórmules STEAM (aïllar una lletra, passos i errors)', 'tests/formules-steam.test.js'],
    ['Inequacions (passos, recta, interval i errors)', 'tests/inequacions.test.js'],
    ['Cilindres amb un full (passos amb arrossegament i errors)', 'tests/cilindres.test.js'],
    ['Descompondre en factors primers (generador i resolució pas a pas)', 'tests/factoritzar.test.js'],
    ['MCD i mcm (generador i resolució pas a pas amb diagrames de Venn)', 'tests/mcd-mcm.test.js'],
    ['Nombres enters (expressions i resolució pas a pas)', 'tests/enters.test.js'],
    ['Potències (resolució pas a pas, set nivells)', 'tests/potencies-pissarra.test.js'],
    [
        'Expressions algebraiques (resolució pas a pas, fletxes i termes semblants)',
        'tests/expressions-algebraiques-pissarra.test.js',
    ],
    ['Identitats notables (resolució pas a pas, fletxes i drecera)', 'tests/identitats-notables-pissarra.test.js'],
    ['Percentatges (resolució pas a pas, proporció i índex de variació)', 'tests/percentatges-pissarra.test.js'],
    [
        'Teorema de Pitàgores (resolució pas a pas, del triangle a la fórmula)',
        'tests/triangle-rectangle-pissarra.test.js',
    ],
    ['Mitjana aritmètica (resolució pas a pas, la taula de notes)', 'tests/mitjana-pissarra.test.js'],
    ['La recta (resolució pas a pas, increments i ordenada a l’origen)', 'tests/recta-pissarra.test.js'],
    ['La paràbola (resolució pas a pas, vèrtex, taula i simetria)', 'tests/parabola-pissarra.test.js'],
    ['Logaritmes (resolució pas a pas, definició i equacions)', 'tests/logaritmes-pissarra.test.js'],
    ['Equacions de 2n grau (resolució pas a pas, camí curt i fórmula)', 'tests/equacions-segon-grau-pissarra.test.js'],
    [
        'Sistemes d’equacions (resolució pas a pas, substitució, reducció i gràfica)',
        'tests/sistemes-equacions-pissarra.test.js',
    ],
    ['Radicals (resolució pas a pas, extreure factors, producte i quocient)', 'tests/radicals-pissarra.test.js'],
    [
        'Trigonometria: valors exactes (resolució pas a pas, triangles i cercle unitat)',
        'tests/raons-trigonometria-pissarra.test.js',
    ],
    ['El número de l’exercici (el mateix número, el mateix exercici a totes les pissarres)', 'tests/llavor.test.js'],
    ['Inequacions de 2n grau i racionals (taula de signes, recta amb trams)', 'tests/inequacions-no-lineals.test.js'],
    ["Estudi d'una funció (derivades, taula de signes, gràfica i errors)", 'tests/estudi-funcio.test.js'],
    ['Distribució binomial (problemes, passos, tolerància i errors)', 'tests/binomial.test.js'],
    ['Complexos: forma polar, potències i arrels (passos i errors)', 'tests/complexos-polar.test.js'],
    ['Logaritmes (definició, propietats, calculadora i errors)', 'tests/logaritmes.test.js'],
    ['Logaritmes: equacions (exponencials, logarítmiques i irracionals)', 'tests/logaritmes-equacions.test.js'],
    ['Resolució pas a pas (pissarra)', 'tests/pissarra.test.js'],
    ['Resolució pas a pas al navegador (si hi ha Playwright)', 'tests/navegador/prova-pissarra.js'],
    ['Activitats jugades al navegador (si hi ha Playwright)', 'tests/navegador/prova-activitats.js'],
    ['Mode guia al navegador (si hi ha Playwright)', 'tests/navegador/prova-guia.js'],
    ['Exemples d’errades al navegador (si hi ha Playwright)', 'tests/navegador/prova-mostres.js'],
    ['Resolució amb la Maryam al navegador (si hi ha Playwright)', 'tests/navegador/prova-resolucio-guia.js'],
    ['Percentatges amb la Maryam al navegador (si hi ha Playwright)', 'tests/navegador/prova-percentatges-guia.js'],
    ["Prova de nivell d'equacions al navegador (si hi ha Playwright)", 'tests/navegador/prova-nivell.js'],
    [
        'Tanda guiada de percentatges al navegador (si hi ha Playwright)',
        'tests/navegador/prova-esvaiment-percentatges.js',
    ],
    ["Estudi d'una funció al navegador (si hi ha Playwright)", 'tests/navegador/prova-estudi-funcio.js'],
    ['Distribució binomial al navegador (si hi ha Playwright)', 'tests/navegador/prova-binomial.js'],
    [
        'Complexos, forma polar i potències al navegador (si hi ha Playwright)',
        'tests/navegador/prova-complexos-polar.js',
    ],
    ['Logaritmes al navegador (si hi ha Playwright)', 'tests/navegador/prova-logaritmes.js'],
    ['La tria de la prova dels logaritmes (milers d’equacions)', 'tests/logaritmes-tria.test.js'],
    ['Equacions dels logaritmes al navegador (si hi ha Playwright)', 'tests/navegador/prova-logaritmes-equacions.js'],
    [
        'Inequacions de 2n grau i racionals al navegador (si hi ha Playwright)',
        'tests/navegador/prova-inequacions-no-lineals.js',
    ],
    ['Tests de derivades', 'js/derivades/run-tests.js'],
    ['Documentació ↔ codi', 'tests/docs_vs_codi.py'],
];

const results = TESTS.map(([name, file]) => {
    console.log(`\n${'═'.repeat(60)}\n  ${name}  (${file})\n${'═'.repeat(60)}`);
    // Els .py (només biblioteca estàndard) amb python3; la resta, amb el mateix Node.
    const exe = file.endsWith('.py') ? 'python3' : process.execPath;
    const r = spawnSync(exe, [path.join(ROOT, file)], { stdio: 'inherit', cwd: ROOT });
    return [name, r.status === 0];
});

console.log(`\n${'═'.repeat(60)}\n  RESUM\n${'═'.repeat(60)}`);
results.forEach(([name, passed]) => console.log(`  ${passed ? '✓' : '✗'} ${name}`));
const allPassed = results.every(([, passed]) => passed);
console.log(allPassed ? '\nTot correcte.' : '\nHi ha errors: mira els ✗ de més amunt.');
process.exit(allPassed ? 0 : 1);
