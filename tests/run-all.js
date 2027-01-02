/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/run-all.js
 * ROL: Executa els tests del projecte i acaba amb error si algun falla. És el que executa GitHub a cada
 *      pujada (.github/workflows/tests.yml).
 * ÚS: node tests/run-all.js               tots
 *     node tests/run-all.js --rapides     només les comprovacions ràpides (uns 20 s), abans de desar un ZIP
 *     node tests/run-all.js --navegador   només les del navegador; si no hi ha Playwright, és un error
 * ARQUITECTURA:
 * - Els tests de Node són independents: se n'executen tants alhora com nuclis té la màquina (primer els que
 *   triguen més) i la sortida de cadascun s'escriu sencera, en l'ordre de la llista.
 * - Els de tests/navegador/ van d'un en un. Sense Playwright (com a tests.yml) no s'executen, i el resum ho
 *   diu amb «omesa»: no compten com a passats. El workflow setmanal proves-navegador.yml sí que els executa.
 * ============================================================================
 */
'use strict';
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const TESTS = [
    ['Comprovacions del repositori', 'tests/check-repo.js'],
    ['Tests de S6 i S7 de Potències (passos i parèntesis)', 'tests/potencies-passos.test.js'],
    ['Tests dels mòduls', 'tests/modules.test.js'],
    ['Tests dels mòduls ES', 'tests/esm.test.js'],
    ['Tests de les sessions fixes', 'tests/fixed-sessions.test.js'],
    ['Opcions i enunciats sense paranys (revisió a cegues)', 'tests/opcions-i-enunciats.test.js'],
    ['Tests del mode guia (Torna a la Maryam)', 'tests/guia.test.js'],
    ['Contracte amb la Maryam (els casos de prova de la guia)', 'tests/contracte-guia.test.js'],
    ["Prova de nivell d'equacions (capítol 0 de la Maryam)", 'tests/prova-nivell.test.js'],
    ["La primera activitat d'un tema (quan la Maryam encara no coneix l'alumne)", 'tests/primera.test.js'],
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
    ['La recta, 2n grau i enters amb la Maryam (graons, pistes, resolució)', 'tests/temes-guia.test.js'],
    ['La recta (quadrícula, punts i errors)', 'tests/recta.test.js'],
    ['La paràbola (paràboles, punts notables i errors)', 'tests/parabola.test.js'],
    ['Sistemes: «Mira-ho a la gràfica» (rectes i punt de tall)', 'tests/sistemes-grafica.test.js'],
    ['Sistemes amb la Maryam (prova de nivell, reducció multiplicant)', 'tests/sistemes-guia.test.js'],
    ['Intents amb la Maryam (sempre 2)', 'tests/intents-guia.test.js'],
    ['Només nombres a les caselles (cap text d’alumne)', 'tests/nomes-nombres.test.js'],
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
    ['Mides de pantalla: el que ha de ser sempre a la vista (si hi ha Playwright)', 'tests/navegador/prova-mides.js'],
    ['Exemples d’errades al navegador (si hi ha Playwright)', 'tests/navegador/prova-mostres.js'],
    ['«No sé com començar» al navegador (si hi ha Playwright)', 'tests/navegador/prova-comenca.js'],
    ['Només nombres a les caselles, al navegador (si hi ha Playwright)', 'tests/navegador/prova-nomes-nombres.js'],
    ['Resolució amb la Maryam al navegador (si hi ha Playwright)', 'tests/navegador/prova-resolucio-guia.js'],
    ['Percentatges amb la Maryam al navegador (si hi ha Playwright)', 'tests/navegador/prova-percentatges-guia.js'],
    ["Prova de nivell d'equacions al navegador (si hi ha Playwright)", 'tests/navegador/prova-nivell.js'],
    ["La primera activitat d'un tema al navegador (si hi ha Playwright)", 'tests/navegador/prova-primera.js'],
    [
        'La primera activitat dels altres temes al navegador (si hi ha Playwright)',
        'tests/navegador/prova-primera-temes.js',
    ],
    ['La revisió de les frases al navegador (si hi ha Playwright)', 'tests/navegador/prova-frases.js'],
    [
        'La recta, 2n grau i enters amb la Maryam al navegador (si hi ha Playwright)',
        'tests/navegador/prova-temes-guia.js',
    ],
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
    ['Activitats fins al final, al navegador (si hi ha Playwright)', 'tests/navegador/prova-fins-al-final.js'],
    ['Tests de derivades', 'js/derivades/run-tests.js'],
    ['La funció i la seva derivada (una sola opció certa)', 'tests/grafica-funcio-i-derivada.test.js'],
    ['Gràfica i funció (expressions i gràfiques)', 'tests/grafica-i-funcio.test.js'],
    ['Esglaonar una matriu (el pas que toca i el final)', 'tests/esglaonar-matriu.test.js'],
    ['Nombres decimals (pistes i decimals de més)', 'tests/decimals.test.js'],
    ['Nom de les fórmules dels botons (lectors de pantalla)', 'tests/nom-formula.test.js'],
    ['Àrea i perímetre (figures)', 'tests/area-perimetre.test.js'],
    ['Gots i fitxes (equacions, passos i pistes)', 'tests/gots-fitxes.test.js'],
    ['Ordenar nombres enters (els tres reptes)', 'tests/enters-ordenar.test.js'],
    ['Regla de Ruffini (polinomis i candidats)', 'tests/ruffini.test.js'],
    ["Avisos de l'analitzador (codi repetit, d'un altre dia…)", 'tests/avisos-analitzador.test.js'],
    ["Lector d'Excel de l'analitzador (dates a l'hora exacta)", 'tests/lector-excel.test.js'],
    ['Documentació ↔ codi', 'tests/docs_vs_codi.py'],
];

// Comprovacions de --rapides: el que pot trencar el web (la documentació no: no ha d'aturar una publicació)
const RAPIDES = ['tests/check-repo.js', 'tests/modules.test.js', 'tests/esm.test.js'];
// Els que triguen més comencen primer, perquè no quedin sols al final
const LLARGS = ['logaritmes-tria', 'equacions', 'formules-steam', 'inequacions', 'prioritat'].map(
    n => `tests/${n}.test.js`
);

const esNavegador = file => file.startsWith('tests/navegador/');
const mode = process.argv[2] || '';
const hiHaPlaywright = (() => {
    try {
        return Boolean(require.resolve('playwright'));
    } catch {
        return false;
    }
})();

/** Executa un test i en torna el resultat i tota la sortida. */
function executa([name, file]) {
    return new Promise(resol => {
        const inici = Date.now();
        // Els .py (només biblioteca estàndard) amb python3; la resta, amb el mateix Node.
        const exe = file.endsWith('.py') ? 'python3' : process.execPath;
        const trossos = [];
        const p = spawn(exe, [path.join(ROOT, file)], { cwd: ROOT });
        p.stdout.on('data', d => trossos.push(d));
        p.stderr.on('data', d => trossos.push(d));
        const acaba = (passed, extra = '') =>
            resol({ name, file, passed, segons: (Date.now() - inici) / 1000, sortida: Buffer.concat(trossos) + extra });
        p.on('error', e => acaba(false, `\nNo s'ha pogut executar: ${e.message}\n`));
        p.on('close', codi => acaba(codi === 0));
    });
}

/** Executa una llista de tests, `alhora` a la vegada, i n'escriu la sortida en l'ordre de la llista. */
async function executaTots(llista, alhora) {
    const resultats = [];
    let escrits = 0;
    const cua = llista
        .map((t, i) => ({ t, i }))
        .sort((a, b) => LLARGS.includes(b.t[1]) - LLARGS.includes(a.t[1]) || a.i - b.i);
    const treballa = async () => {
        while (cua.length) {
            const { t, i } = cua.shift();
            resultats[i] = await executa(t);
            for (; resultats[escrits]; escrits++) {
                const r = resultats[escrits];
                const ratlla = '═'.repeat(60);
                console.log(`\n${ratlla}\n  ${r.name}  (${r.file}, ${r.segons.toFixed(1)} s)\n${ratlla}`);
                process.stdout.write(r.sortida);
            }
        }
    };
    await Promise.all(Array.from({ length: Math.min(alhora, llista.length) }, treballa));
    return resultats;
}

(async () => {
    const deNavegador = TESTS.filter(([, f]) => esNavegador(f));
    let deNode = TESTS.filter(([, f]) => !esNavegador(f));
    if (mode === '--rapides') deNode = deNode.filter(([, f]) => RAPIDES.includes(f));
    if (mode === '--navegador') {
        deNode = [];
        if (!hiHaPlaywright) {
            console.log('✗ No hi ha Playwright: les proves del navegador no es poden executar.');
            process.exit(1);
        }
    }
    const nuclis = os.availableParallelism?.() ?? os.cpus().length;
    const resultats = await executaTots(deNode, nuclis);
    const omeses = mode !== '--rapides' && !hiHaPlaywright ? deNavegador : [];
    if (mode !== '--rapides' && hiHaPlaywright) resultats.push(...(await executaTots(deNavegador, 1)));

    console.log(`\n${'═'.repeat(60)}\n  RESUM\n${'═'.repeat(60)}`);
    resultats.forEach(r => console.log(`  ${r.passed ? '✓' : '✗'} ${r.name}`));
    omeses.forEach(([name]) => console.log(`  – ${name}: omesa, no hi ha Playwright`));
    const totBe = resultats.every(r => r.passed);
    const nOmeses = omeses.length ? ` (${omeses.length} proves de navegador omeses)` : '';
    console.log(totBe ? `\nTot correcte${nOmeses}.` : '\nHi ha errors: mira els ✗ de més amunt.');
    process.exit(totBe ? 0 : 1);
})();
