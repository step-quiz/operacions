/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/equacions/equacions.js
 * ROL: Joc «Equacions de 1r Grau» (equacions.html). Abans era dins de l'HTML.
 * ARQUITECTURA: la generació de les equacions i els passos són a math-engine.js
 *      (pur); l'HTML dels termes, a renderer.js; aquí, el joc (DOM).
 *      L'enllaç «Mira com es resol» obre en una pestanya nova la resolució pas a pas
 *      d'una equació del mateix nivell (resolucio.html, l'escenari B: l'alumne mira com
 *      es resol); aquí l'alumne la fa ell (l'escenari A).
 * DEPENDÈNCIES: Mòdul ES (<script type="module">). Importa game-core.js, utils.js, config.js,
 *      math-engine.js i renderer.js.
 * ============================================================================
 */

import { MAX_INTENTS, TOTAL_OPERATIONS, TOTAL_SESSIONS } from '../config.js';
import { parseStrictInt } from '../utils.js';
import {
    state,
    hideCustomKeyboard,
    initCustomKeyboard,
    injectSharedHTML,
    isTouchDevice,
    kbMarkForOverwrite,
    recordAnswerToHistory,
    recordResult,
    showCustomKeyboard,
    startGame,
    validateConfig,
    acabaPregunta,
    comptePreguntes,
    puntsDeLaPregunta,
    fixaResumFinal,
    posaBotoDiscret,
    resultatDeLaPregunta,
} from '../game-core.js';
import { MathEngine } from './math-engine.js';
import {
    MODE_GUIA,
    TESTIMONI,
    anotaError,
    anotaMostra,
    dadesRetorn,
    marcaComenca,
    marcaEnunciat,
    marcaPregunta,
} from '../guia.js';
import { PISTA_GENERICA, paraulesMaryam } from '../paraules-maryam.js';
import { pista } from './pistes.js';
import * as Primera from './primera.js';
import * as Prova from './prova-nivell.js';
import { Renderer } from './renderer.js';

// Aquest fitxer és un mòdul ES: les seves funcions no són globals. Exposem a
// window només les que es criden des de fora: game-core.js (buildLevel…) i els onclick de l'HTML.
Object.assign(window, { checkValue, buildLevel, checkCurrentCell });

// ============================================================
// CODI ESPECÍFIC D'EQUACIONS — el que NO és compartit
// ============================================================
//
// NIVELLS (via ?nivell=):
//   Nivell 1: ax = b, b = ax, ax+b = c, c = ax+b
//   Nivell 2: nivell 1 + ax+b = cx+d + agrupar termes
//             (ex: a1·x + b + a2·x = c1·x + d + c2·x)
//   Nivell 3: nivell 1 + nivell 2 + parèntesis
//             (ex: a(x+b) + c·x + d = e(x+f) + g·x + h)
//   Sense ?nivell= → comportament legacy (progressió per opIndex)
//
// FLAGS:
//   ?lefttoright=1 → mai surten formes amb x només a la dreta
//                    (es bloquegen "b=ax" i "c=ax+b" del nivell 1).
//                    Només afecta nivell 1; nivells 2/3 ja tenen x als
//                    dos costats i el legacy mai els genera.
// ============================================================

// Cache DOM específic d'aquest joc
const els = {
    body: document.body,
    gameScreen: document.getElementById('game-screen'),
    sessionDisplay: document.getElementById('session-display'),
    lvlDisplay: document.getElementById('lvl-display'),
    scoreDisplay: document.getElementById('score-display'),
    attemptsDisplay: document.getElementById('attempts-display'),
    eqHistory: document.getElementById('eq-history'),
    stepHint: document.getElementById('step-hint'),
    resolutionPanel: document.getElementById('resolution-panel'),
    stepCounter: document.getElementById('step-counter'),
    stepInstruction: document.getElementById('step-instruction'),
    diagnosi: document.getElementById('step-diagnosi'),
    stepValue: document.getElementById('step-value'),
    valueInput: null, // es crea dinàmicament a renderStepHint
    btnSubmitVal: document.getElementById('btn-submit-val'),
    miraCom: document.getElementById('mira-com'), // «Mira com es resol» (resolucio.html)
};

// Estat específic d'equacions
//   equation = {
//       dispLeft:  [terms...],   ← termes a la dreta tal com es veuen
//       dispRight: [terms...],
//       leftA, leftB, rightC, rightD,   ← forma canònica (x a l'esquerra)
//       xSol,
//       swapInitial: bool        ← (opcional) si l'eq-original es mostra amb costats invertits
//   }
//   Cada term:
//       { k:'x', c:<coef> }              → c·x
//       { k:'n', v:<valor> }             → v
//       { k:'p', c:<extern>, n:<intern> } → extern·(x + intern)
let equation = null;
let textEquacio = ''; // l'equació en text pla, tal com es veu: per a l'exemple d'errada del mode guia
let steps = [];
let currentStepIndex = 0;
let isPenalizing = false;
// La matemàtica és a math-engine.js; l'HTML dels termes, a renderer.js
const { xT, nT, determineSteps } = MathEngine;
const { renderTerms, textTerms } = Renderer;

// ?prova=nivell: la prova de nivell, el capítol 0 d'una temporada de la Maryam (prova-nivell.js). Tres equacions per
// nivell, de l'1 al 5; s'atura a la primera equació que no es fa bé. La Maryam l'obre amb totaloperations=15 i
// maxintents=2.
const PROVA = (() => {
    try {
        return new URLSearchParams(window.location.search).get('prova') === 'nivell';
    } catch (e) {
        return false;
    }
})();
const provaLocal = []; // sense mode guia, les preguntes de la prova: { encert, intents, ajuda }
// La prova de nivell oberta per la Maryam (el David, 14/12/2026, versió 54 de la guia): només l'equació. Ni «Codi», ni
// «Mira com es resol», ni punts, ni «Sessió 1 de 1», ni «Prova de nivell»; els intents sense vermell; i a l'última
// equació, directament «Torna a la Maryam» en una franja neutra (ni «Intents esgotats» ni «Veure resultats»)
// Les tandes que obre la Maryam (versió 56 de la guia, el David): tampoc «Codi», «Mira com es resol» ni «Sessió 1 de
// 1», i els intents sense vermell (la Maryam les obre amb maxintents=2)
const AMB_MARYAM = MODE_GUIA && !!TESTIMONI;
// Amb la Maryam, la casella demana el pas amb les paraules de la pissarra (js/equacions/resolucio.js, frase), no «Quant
// val el terme independent?» (el David, 23/12/2026). Aïllar la x, sense dir la divisió.
const FRASES_PISSARRA = {
    group_x: "Passa els termes amb x a l'esquerra.",
    group_num: 'Passa els nombres a la dreta.',
    solve: 'Aïlla la x.',
};
const PROVA_MARYAM = PROVA && AMB_MARYAM;
if (AMB_MARYAM && typeof document !== 'undefined') document.body.classList.add('amb-maryam');
if (PROVA_MARYAM && typeof document !== 'undefined') document.body.classList.add('prova-maryam');
let ajudaAra = false;
// ?primera=1 (només si l'obre la Maryam): «la primera activitat», quan encara no sap què recorda l'alumne. Quina equació
// toca ho decideix js/primera/pantalla.js; aquí es fa com sempre, pas a pas
const PRIMERA = AMB_MARYAM && Primera.demanada(window.location.search);

// «No sé com començar» (el David, 01/01/2027): a les tandes que obre la Maryam, al primer pas de cada equació. Ensenya aquest
// pas sense acabar, com la pissarra (resolucio.js, senseAcabar: «Resta 9 als dos costats», 6x = 27 − 9), i a l'alumne li
// queda el càlcul. No gasta cap intent, però és una ajuda: l'equació no és «ben feta», i la Maryam sap quina ajuda ha estat.
// Ni a la prova de nivell («No recordo res») ni a la primera activitat (que ja ho explica). El botó surt quan hi ha la pissarra
let pissarra = null;
let comencada = false; // l'alumne ja ha vist el primer pas d'aquesta equació
const btnComenca = AMB_MARYAM && !PROVA && !PRIMERA ? document.createElement('button') : null;
if (btnComenca) {
    Object.assign(btnComenca, { id: 'no-se-comencar', textContent: 'No sé com començar', hidden: true });
    btnComenca.addEventListener('click', ensenyaPrimerPas);
    import('./resolucio.js').then(
        m => {
            pissarra = m.Resolucio;
            mostraComenca();
        },
        () => {} // sense la pissarra no hi ha botó, i prou
    );
}

/** El botó, només mentre l'equació és al primer pas, i un sol cop. */
function mostraComenca() {
    if (btnComenca)
        btnComenca.hidden = !(
            pissarra &&
            !comencada &&
            currentStepIndex === 0 &&
            !state.isTransitioning &&
            steps.length &&
            pissarra.senseAcabar(steps[0])
        );
}

function ensenyaPrimerPas() {
    if (state.isTransitioning || isPenalizing || comencada || currentStepIndex > 0) return;
    const { text, peces, fes } = pissarra.senseAcabar(steps[0]);
    comencada = true;
    marcaComenca();
    mostraComenca();
    const linia = document.createElement('div');
    linia.className = 'eq-history-line eq-comenca';
    linia.innerHTML = `<small class="eq-frase"></small>${Renderer.renderPeces(peces)}`;
    linia.firstElementChild.textContent = paraulesMaryam(text);
    els.eqHistory.appendChild(linia);
    if (els.diagnosi) els.diagnosi.textContent = '';
    if (fes) els.stepInstruction.textContent = fes;
    if (!isTouchDevice()) els.valueInput.focus();
}
// Les preguntes ja acabades de la prova: en mode guia, les de la Maryam (també les d'abans de reprendre)
const fetesProva = () => (MODE_GUIA ? dadesRetorn().preguntes : provaLocal);

// Flag opcional: ?lefttoright=1 → mai generem formes amb x només a la dreta
const leftToRightOnly = (() => {
    try {
        return new URLSearchParams(window.location.search).get('lefttoright') === '1';
    } catch (e) {
        return false;
    }
})();

// ?formes=un-pas | dos-passos (només en mode guia, amb ?nivell=1): els nivells 1 i 2 de l'escala de la Maryam per separat
// (un pas: ax = b; dos passos: ax + b = c, amb algun d'un pas de repàs). Sense mode guia, res no canvia.
const FORMES = (() => {
    try {
        const f = new URLSearchParams(window.location.search).get('formes');
        return MODE_GUIA && (f === 'un-pas' || f === 'dos-passos') ? f : null;
    } catch (e) {
        return null;
    }
})();

// ?curtes=1 (només en mode guia): totes les equacions de la tanda, com les dues primeres (genSenzilla, math-engine.js): amb
// parèntesis, de 3 i 4 passos. La Maryam el posa fins que una tanda del pas li surt bé.
const CURTES = MODE_GUIA && new URLSearchParams(window.location.search).get('curtes') === '1';

// Una equació nova, amb el nivell (?nivell=), ?lefttoright=1, ?formes=, ?curtes=1 i el nombre d'equacions de la sessió
function generateEquation(opIndex) {
    const nivell = typeof state.currentDifficulty === 'number' ? state.currentDifficulty : 0;
    return MathEngine.generateEquation(opIndex, {
        nivell,
        leftToRight: leftToRightOnly,
        totalOperations: TOTAL_OPERATIONS,
        prova: PROVA,
        formes: FORMES,
        // El mode guia (les tandes de la Maryam): la 1a, la 3a i la 5a equació són sempre del nivell, i les altres
        // segueixen la barreja de l'activitat. Així una tanda de 5 en porta com a mínim 3 del nivell (i una de 3, 2):
        // sense això, al nivell 3 (parèntesis, el 40 %) una tanda de cada tres en portava una o cap.
        pur: MODE_GUIA && !PROVA && opIndex % 2 === 0,
        graduada: AMB_MARYAM && !PROVA,
        curtes: CURTES,
    });
}

function addEquationToHistory(leftArr, rightArr, extraClass) {
    const prev = els.eqHistory.querySelector('.eq-latest');
    if (prev) prev.classList.remove('eq-latest');

    const div = document.createElement('div');
    div.className = 'eq-history-line';
    if (extraClass) div.classList.add(extraClass);
    div.innerHTML = renderTerms(leftArr) + '<span class="eq-sign">=</span>' + renderTerms(rightArr);
    els.eqHistory.appendChild(div);
}

// «Mira com es resol»: la resolució pas a pas d'una equació del mateix nivell (resolucio.html, en una
// pestanya nova). Sense ?nivell=, el de les equacions que toquen ara (la sessió va de les fàcils a les difícils).
function actualitzaMiraCom() {
    if (!els.miraCom) return;
    const triat = typeof state.currentDifficulty === 'number' ? state.currentDifficulty : 0;
    const nivell = PROVA
        ? Prova.nivellActivitat(Prova.nivellDe(Prova.posicio(fetesProva())))
        : triat >= 1 && triat <= 5
          ? triat
          : Math.min(3, 1 + Math.floor((3 * state.currentOperation) / Math.max(1, TOTAL_OPERATIONS)));
    els.miraCom.href = `resolucio.html?activitat=equacions&nivell=${nivell}`;
}

// ---- BUILD LEVEL (cridat per game-core) ----
function buildLevel() {
    // la prova de nivell: la posició de l'escala, les ben fetes fins ara (la segona ocasió repeteix la posició: una
    // equació de reserva del mateix nivell, js/prova-reserva.js)
    const nova = generateEquation(PROVA ? Prova.posicio(fetesProva()) : state.currentOperation);
    if (PROVA) {
        ajudaAra = false;
        marcaPregunta({ nivell: Prova.nivellDe(Prova.posicio(fetesProva())) }); // va amb la pregunta a la Maryam
    } else if (MODE_GUIA) marcaPregunta({ nivell: MathEngine.nivellEscala(nova) }); // el nivell de l'escala de la Maryam
    posaEquacio(nova);
    actualitzaMiraCom();
}

/**
 * Posa una equació a la pantalla, al primer pas. A la primera activitat, els primers passos poden sortir ja escrits, amb la
 * seva frase: `fets`, quants; o `meus`, quants en fa l'alumne (els últims).
 */
function posaEquacio(eq, { meus = null, fets = 0 } = {}) {
    state.attemptsLeft = MAX_INTENTS;
    state.isTransitioning = false;
    equation = eq;
    steps = determineSteps(equation);
    const escrits = Math.min(steps.length - 1, meus === null ? fets : Math.max(0, steps.length - meus));
    currentStepIndex = 0;

    els.eqHistory.innerHTML = '';
    els.eqHistory.style.display = 'flex';
    els.stepHint.style.display = 'none';
    if (els.diagnosi) els.diagnosi.textContent = ''; // la pista de l'equació d'abans

    // Per les formes b=ax i c=ax+b (swapInitial), invertim només la
    // primera línia visual; la resta del joc treballa en forma canònica.
    const origLeft = equation.swapInitial ? equation.dispRight : equation.dispLeft;
    const origRight = equation.swapInitial ? equation.dispLeft : equation.dispRight;
    addEquationToHistory(origLeft, origRight, 'eq-original');
    textEquacio = textTerms(origLeft) + ' = ' + textTerms(origRight);
    marcaEnunciat(textEquacio);
    comencada = false;
    for (; currentStepIndex < escrits; currentStepIndex++) escriuPas(currentStepIndex, true);

    updateHeader();
    showCurrentStep();
}

/** Treu l'equació de la pantalla (la primera activitat, mentre es veu la pissarra). */
function amagaEquacio() {
    state.isTransitioning = true;
    hideCustomKeyboard();
    for (const e of [els.eqHistory, els.stepHint, els.resolutionPanel]) e.style.display = 'none';
}

// ---- ACTUALITZAR INTERFÍCIE ----
function updateHeader() {
    els.sessionDisplay.innerText = `Sessió ${state.currentSession + 1} de ${TOTAL_SESSIONS}`;
    els.lvlDisplay.innerText = PRIMERA
        ? `Equació ${Primera.compte()}`
        : `${PROVA && !PROVA_MARYAM ? 'Prova de nivell · equació' : 'Equació'} ${comptePreguntes()}`;
    els.scoreDisplay.innerText = `Punts: ${state.sessionScore}`;
    els.attemptsDisplay.innerText = `Intents: ${state.attemptsLeft}`;
    els.attemptsDisplay.className = 'attempts-counter';
    if (state.attemptsLeft < 3 && !AMB_MARYAM) els.attemptsDisplay.classList.add('danger');
}

function showCurrentStep() {
    if (currentStepIndex >= steps.length) {
        finishEquation(puntsDeLaPregunta());
        return;
    }

    const step = steps[currentStepIndex];

    els.resolutionPanel.style.display = 'flex';
    els.stepCounter.innerText = `Pas ${currentStepIndex + 1} de ${steps.length}`;
    // Amb la Maryam, «costat», mai «membre» (js/paraules-maryam.js)
    els.stepInstruction.innerHTML = MODE_GUIA
        ? paraulesMaryam(FRASES_PISSARRA[step.type] || step.instruction)
        : step.instruction;

    renderStepHint(step);
    mostraComenca();

    els.stepValue.classList.add('active');
    els.valueInput = document.getElementById('value-input');
    els.valueInput.value = '';

    if (isTouchDevice()) {
        showCustomKeyboard(els.valueInput);
    } else {
        els.valueInput.focus();
    }
}

function renderStepHint(step) {
    const Q =
        '<input type="text" id="value-input" autocomplete="off" aria-label="Resultat numèric" class="hint-input">';
    const inX = { k: '_input_x', html: Q };
    const inN = { k: '_input_n', html: Q };
    let leftTokens, rightTokens;
    // Els passos que porten la seva línia (treure el denominador, decisió 54): {k:'_in'} és la casella
    const ambCasella = arr => arr.map(t => (t.k === '_in' ? inN : t));

    if (step.hintLeft) {
        leftTokens = ambCasella(step.hintLeft);
        rightTokens = ambCasella(step.hintRight);
    } else if (step.type === 'distribute_left') {
        // Substituïm el parèntesi per: coef·x + [input]
        leftTokens = step.dispLeftBefore.slice();
        leftTokens.splice(step.distIdx, 1, xT(step.distOuter), inN);
        rightTokens = step.dispRightBefore.slice();
    } else if (step.type === 'distribute_right') {
        leftTokens = step.dispLeftBefore.slice();
        rightTokens = step.dispRightBefore.slice();
        rightTokens.splice(step.distIdx, 1, xT(step.distOuter), inN);
    } else if (step.type === 'simplify_left_x') {
        // [input]·x al lloc del primer x; els altres x desapareixen.
        leftTokens = [];
        let placed = false;
        for (const t of step.dispLeftBefore) {
            if (t.k === 'x') {
                if (!placed) {
                    leftTokens.push(inX);
                    placed = true;
                }
            } else {
                leftTokens.push(t);
            }
        }
        rightTokens = step.dispRightBefore.slice();
    } else if (step.type === 'simplify_left_n') {
        leftTokens = [];
        let placed = false;
        for (const t of step.dispLeftBefore) {
            if (t.k === 'n') {
                if (!placed) {
                    leftTokens.push(inN);
                    placed = true;
                }
            } else {
                leftTokens.push(t);
            }
        }
        rightTokens = step.dispRightBefore.slice();
    } else if (step.type === 'simplify_right_x') {
        leftTokens = step.dispLeftBefore.slice();
        rightTokens = [];
        let placed = false;
        for (const t of step.dispRightBefore) {
            if (t.k === 'x') {
                if (!placed) {
                    rightTokens.push(inX);
                    placed = true;
                }
            } else {
                rightTokens.push(t);
            }
        }
    } else if (step.type === 'simplify_right_n') {
        leftTokens = step.dispLeftBefore.slice();
        rightTokens = [];
        let placed = false;
        for (const t of step.dispRightBefore) {
            if (t.k === 'n') {
                if (!placed) {
                    rightTokens.push(inN);
                    placed = true;
                }
            } else {
                rightTokens.push(t);
            }
        }
    } else if (step.type === 'group_x') {
        // [input]·x + (constants esquerra) = (constants dreta)
        leftTokens = [inX];
        for (const t of step.dispLeftBefore) {
            if (t.k === 'n') leftTokens.push(t);
        }
        rightTokens = [];
        for (const t of step.dispRightBefore) {
            if (t.k === 'n') rightTokens.push(t);
        }
        if (rightTokens.length === 0) rightTokens.push(nT(0));
    } else if (step.type === 'group_num') {
        // (coef)x = [input]
        leftTokens = [];
        for (const t of step.dispLeftBefore) {
            if (t.k === 'x') leftTokens.push(t);
        }
        if (leftTokens.length === 0) leftTokens.push(nT(0));
        rightTokens = [inN];
    } else {
        // 'solve'
        leftTokens = [xT(1)];
        rightTokens = [inN];
    }

    els.stepHint.innerHTML = renderTerms(leftTokens) + ' <span class="eq-sign">=</span> ' + renderTerms(rightTokens);
    els.stepHint.style.display = 'block';
}

// ---- PENALITZACIÓ ----
function penalize() {
    if (isPenalizing || state.isTransitioning) return;
    isPenalizing = true;
    els.attemptsDisplay.classList.add('blink-warning');

    setTimeout(() => {
        els.attemptsDisplay.classList.remove('blink-warning');

        state.attemptsLeft--;
        updateHeader();

        if (state.attemptsLeft <= 0) {
            state.isTransitioning = true;
            els.stepValue.classList.remove('active');
            if (els.valueInput) els.valueInput.value = '';
            if (typeof hideCustomKeyboard === 'function') hideCustomKeyboard();
            finishEquation(0);
        }
        isPenalizing = false;
    }, 1000);
}
// ---- COMPROVAR VALOR ----
function checkValue() {
    if (state.isTransitioning || isPenalizing) return;

    const rawValue = els.valueInput.value.trim();
    if (rawValue === '') return;
    const step = steps[currentStepIndex];

    // Convertim l'input de text a número (ex: "-3" -> -3)
    // amb la Maryam: «+6» i els espais valen, i si no és un enter es diu, sense gastar cap intent (el David, 23/12/2026)
    const userAnswer = parseStrictInt(
        AMB_MARYAM ? rawValue.replace(/\s+/g, '').replace(/^\+/, '').replace(/^[−–]/, '-') : rawValue
    );
    if (isNaN(userAnswer)) {
        if (AMB_MARYAM && els.diagnosi) els.diagnosi.textContent = 'Escriu només un nombre enter.';
        return;
    }

    // Nom neutre de la pregunta per a l'informe
    const stepQuestion = 'Pas ' + (currentStepIndex + 1) + " de l'equació";

    // CORRECCIÓ: Comparem amb step.answer (on tens guardada la solució numèrica)
    if (userAnswer !== step.answer) {
        // Un error típic: un missatge que orienta, sense dir la resposta. Els que porten etiqueta (el signe en
        // passar un terme o en dividir) són del mode guia: només llavors es veuen, i l'etiqueta va a la Maryam.
        const diagnosi = (step.errors || []).find(([v]) => v === userAnswer);
        if (diagnosi && diagnosi[2]) anotaError(diagnosi[2]);
        // el pas que falla (i, als denominadors, quin error): només en mode guia, per a l'analitzador de la Maryam
        const etiquetes = MathEngine.etiquetesError(step, userAnswer);
        for (const t of etiquetes) anotaError(t);
        // l'exemple per a l'analitzador del docent: l'etiqueta més concreta (la de l'error típic o la dels
        // denominadors), si no, la del pas
        const concreta = (diagnosi && diagnosi[2]) || etiquetes.find(t => t.startsWith('DEN_')) || etiquetes[0];
        if (concreta) anotaMostra({ eq: textEquacio, etiqueta: concreta, escrit: userAnswer, bo: step.answer });
        const mostra = diagnosi && (!diagnosi[2] || MODE_GUIA);
        // sense cap error catalogat i amb un intent més, què ha de mirar (pistes.js); a la prova, només la genèrica
        const ambPista = !mostra && MODE_GUIA && state.attemptsLeft > 1;
        const queMirar = () => (PROVA ? PISTA_GENERICA : pista(step, userAnswer));
        if (els.diagnosi) els.diagnosi.textContent = mostra ? paraulesMaryam(diagnosi[1]) : ambPista ? queMirar() : '';
        els.btnSubmitVal.classList.add('error-shake');
        setTimeout(() => els.btnSubmitVal.classList.remove('error-shake'), 200);

        // 🔴 Guardem l'error a l'historial si la funció està disponible
        if (typeof recordAnswerToHistory === 'function') {
            recordAnswerToHistory(stepQuestion, rawValue, false);
        }

        penalize();
        if (isTouchDevice()) {
            kbMarkForOverwrite(els.valueInput);
        } else {
            if (els.valueInput) {
                els.valueInput.value = '';
                els.valueInput.focus();
            }
        }
        return;
    }

    // 🟢 Guardem l'encert a l'historial si la funció està disponible
    if (typeof recordAnswerToHistory === 'function') {
        recordAnswerToHistory(stepQuestion, rawValue, true);
    }

    // correcte
    els.btnSubmitVal.classList.add('success-pop');
    setTimeout(() => els.btnSubmitVal.classList.remove('success-pop'), 300);

    advanceStep();
}
// La línia que deixa el pas i, sota l'equació. `ambFrase`: un pas que ja surt fet, amb el que s'hi ha fet
function escriuPas(i, ambFrase = false) {
    const step = steps[i];
    // Treure el denominador: la línia nova s'escriu quan ja s'han multiplicat tots els termes
    const seguent = steps[i + 1];
    if (step.type === 'clear_den' && seguent && seguent.type === 'clear_den') return;
    addEquationToHistory(step.dispLeftAfter, step.dispRightAfter, i === steps.length - 1 ? 'eq-solved' : 'eq-latest');
    if (!ambFrase) return;
    const frase = document.createElement('small');
    frase.className = 'eq-frase';
    frase.textContent = paraulesMaryam(
        step.type === 'clear_den'
            ? `Treu el denominador: multiplica tots els termes per ${step.denominador}.`
            : FRASES_PISSARRA[step.type] || step.instruction.replace(/<[^>]+>/g, '')
    );
    els.eqHistory.lastElementChild.prepend(frase);
}

// ---- AVANÇAR AL SEGÜENT PAS ----
function advanceStep() {
    escriuPas(currentStepIndex);
    if (els.diagnosi) els.diagnosi.textContent = '';

    els.stepValue.classList.remove('active');
    if (els.valueInput) els.valueInput.value = '';
    hideCustomKeyboard();

    currentStepIndex++;

    setTimeout(() => {
        showCurrentStep();
    }, 500);
}

// ---- FINALITZAR EQUACIÓ I AVANÇAR ----
function finishEquation(levelPoints) {
    const codi = resultatDeLaPregunta();
    if (!PRIMERA || Primera.esPregunta()) recordResult(codi);
    if (PROVA && !MODE_GUIA) provaLocal.push({ encert: codi <= 3, intents: codi, ajuda: ajudaAra });
    els.resolutionPanel.style.display = 'none';
    els.stepHint.style.display = 'none';
    if (btnComenca) btnComenca.hidden = true;
    if (PRIMERA) {
        state.isTransitioning = true;
        hideCustomKeyboard();
        Primera.acabada(codi <= 3 ? codi : 0, `x = ${equation.xSol}`);
        return;
    }
    // Punts, franja «Molt bé!» / «Intents esgotats» i botó «Següent» (game-core.js). A la prova de nivell, la
    // sessió s'acaba a la primera equació que no surt bé.
    // (amb la Maryam, l'última acaba amb «Torna a la Maryam» en una franja neutra: game-core.js, acabaPregunta)
    acabaPregunta(levelPoints, {
        solucio: `x = ${equation.xSol}`,
        darrera: PROVA && !Prova.continua(fetesProva()),
        ambPunts: !PROVA_MARYAM,
    });
}

// La prova de nivell no posa nota: diu que ja està (i, amb la Maryam, que hi torni)
if (PROVA)
    fixaResumFinal(
        () =>
            `<p class="prova-feta" style="font-size:1.1em;line-height:1.5;max-width:28em;">Ja has acabat la prova de nivell. ${
                MODE_GUIA ? 'Torna a la Maryam: amb això, ja sap per on començar.' : 'Gràcies!'
            }</p>`
    );

// La prova de nivell: obrir «Mira com es resol» fa que la pregunta no compti com a ben feta
if (PROVA && els.miraCom)
    els.miraCom.addEventListener('click', () => {
        ajudaAra = true;
    });

// ---- TECLAT FÍSIC ----
document.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
        // Només interceptem l'Enter quan estem efectivament actius al pas de valor.
        if (els.gameScreen.style.display !== 'none' && els.stepValue.classList.contains('active')) {
            e.preventDefault();
            if (!state.isTransitioning) checkValue();
        }
    }
});

// ---- checkCurrentCell: alias que game-core crida en prémer → del teclat custom ----
function checkCurrentCell() {
    checkValue();
}

// ---- ARRENCADA ----
injectSharedHTML();
validateConfig();
initCustomKeyboard({ allowNegative: true });
if (btnComenca) posaBotoDiscret(btnComenca, els.resolutionPanel);
if (PRIMERA) Primera.comenca({ posaEquacio, amagaEquacio });
else startGame();
