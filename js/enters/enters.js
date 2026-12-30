/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/enters/enters.js
 * ROL: Joc «Operacions amb Enters» (enters.html). Abans era dins de l'HTML.
 * PARÀMETRES (els de sempre, i):
 *      amb la Maryam (?guia=), ?nivell=1–5: totes les expressions, d'un sol tipus (els nivells 1–5 de la pissarra);
 *      sense, el tipus puja amb la pregunta, com sempre. També amb la Maryam, cada error té la seva pista i, quan
 *      s'esgoten els intents, es veu la resolució (pistes.js); i una expressió de més d'una operació dona dos intents
 *      a CADA operació, com les preguntes llargues del joc de passos (el David, 22/12/2026): ben feta vol dir un error
 *      com a molt en tota l'expressió.
 *      ?prova=nivell&escala=1,2,3,4,5&per=2: la prova de nivell (js/prova-nivell.js), amb els mateixos nivells.
 *      ?primera=1 (només si l'obre la Maryam): «la primera activitat», quan encara no sap què recorda l'alumne (primera.js).
 * DEPENDÈNCIES: Mòdul ES (<script type="module">). Importa game-core.js, config.js, guia.js, prova-nivell.js, pistes.js,
 *      explicacions.js i math-engine.js (les expressions, compartides amb la resolució pas a pas).
 * ============================================================================
 */

import { MAX_INTENTS, TOTAL_SESSIONS, urlParams } from '../config.js';
import { corregeixSigne, fraseSigne, passosEN } from './explicacions.js';
import { PREGUNTA_NIVELL, generateExpression, calculate, valorExpressio } from './math-engine.js';
import { diagnosticaEN, escriu, escriuTokens, resolucioEN } from './pistes.js';
import * as Primera from './primera.js';
import { MODE_GUIA, TESTIMONI, anotaError, dadesRetorn, marcaPregunta } from '../guia.js';
import { TEXTOS_PASSOS } from '../passos/textos.js';
import * as Prova from '../prova-nivell.js';
import { puntsAmbErrors } from '../punts.js';
import { AVIS_SIGNE } from '../seguent.js';
import { getIntParam } from '../utils.js';
import {
    state,
    fixaResumFinal,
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
} from '../game-core.js';

// Aquest fitxer és un mòdul ES: les seves funcions no són globals. Exposem a
// window només les que es criden des de fora: game-core.js (buildLevel…) i els onclick de l'HTML.
Object.assign(window, { checkSign, checkValue, buildLevel, checkCurrentCell });

const els = {
    body: document.body,
    gameScreen: document.getElementById('game-screen'),
    sessionDisplay: document.getElementById('session-display'),
    lvlDisplay: document.getElementById('lvl-display'),
    scoreDisplay: document.getElementById('score-display'),
    attemptsDisplay: document.getElementById('attempts-display'),
    expressionBox: document.getElementById('expression-box'),
    opInstruction: document.getElementById('op-instruction'),
    resolutionPanel: document.getElementById('resolution-panel'),
    subProblem: document.getElementById('sub-problem-display'),
    diagnosi: document.getElementById('step-diagnosi'), // la pista d'un error (mode guia)
    solucio: document.getElementById('en-solucio'), // la resolució, amb els intents esgotats (mode guia)
    stepSign: document.getElementById('step-sign'),
    stepValue: document.getElementById('step-value'),
    valueInput: document.getElementById('value-input'),
    btnSubmitVal: document.getElementById('btn-submit-val'),
    miraCom: document.getElementById('mira-com'), // «Mira com es resol» (resolucio.html)
};

let isPenalizing = false;
let tokens = [];
let activeOpIndex = -1;
let expectedSubAns = null;
let opBlinkTimeoutId = null;
let opCueDelayTimeoutId = null;
let opCueLocked = false;
let expressio = []; // l'expressió sencera, tal com ha sortit
let errors = 0; // els errors de tota l'expressió
let signeFallat = false; // amb la Maryam, el signe té un sol intent: fallat, l'expressió ja no compta com a ben feta
let intentsPerOperacio = false; // amb la Maryam i més d'una operació: els intents tornen a ser dos a cadascuna
const vistes = new Set();

const NIVELLS = [1, 2, 3, 4, 5];
const NIVELL = MODE_GUIA ? getIntParam(urlParams, 'nivell', 0, 1, 5) : 0;
const ESCALA = urlParams.get('prova') === 'nivell' ? Prova.escalaDe(urlParams, NIVELLS) : null;
const PROVA_MARYAM = !!ESCALA && MODE_GUIA && !!TESTIMONI;
if (PROVA_MARYAM) document.body.classList.add('prova-maryam');
// Quina operació toca, a la primera activitat, ho decideix js/primera/pantalla.js; aquí es fa com sempre
const PRIMERA = MODE_GUIA && !!TESTIMONI && Primera.demanada(window.location.search);
const provaLocal = []; // sense mode guia, les preguntes de la prova: { encert, intents, ajuda }
const fetesProva = () => (MODE_GUIA ? dadesRetorn().preguntes : provaLocal);

// ---- GENERACIÓ D'EXPRESSIONS ---- (generateExpression i calculate: math-engine.js)

function getOpPriority(op) {
    if (op === '·' || op === ':') return 2;
    if (op === '+' || op === '-') return 1;
    return 0;
}

function getValidOpIndices() {
    const validIds = [];
    const ops = [];
    for (let i = 0; i < tokens.length; i++) {
        if (tokens[i].type === 'op') ops.push({ index: i, val: tokens[i].val, p: getOpPriority(tokens[i].val) });
    }
    function isBoundToP2(idx) {
        if (idx > 0 && tokens[idx - 1].type === 'op' && getOpPriority(tokens[idx - 1].val) === 2) return true;
        if (idx < tokens.length - 1 && tokens[idx + 1].type === 'op' && getOpPriority(tokens[idx + 1].val) === 2)
            return true;
        return false;
    }
    let p2Block = [];
    for (let i = 0; i < ops.length; i++) {
        if (ops[i].p === 2) {
            p2Block.push(ops[i].index);
        } else {
            if (p2Block.length > 0) {
                validIds.push(p2Block[0]);
                p2Block = [];
            }
        }
    }
    if (p2Block.length > 0) validIds.push(p2Block[0]);
    for (let i = 0; i < ops.length; i++) {
        if (ops[i].p === 1) {
            const opIdx = ops[i].index;
            if (!isBoundToP2(opIdx - 1) && !isBoundToP2(opIdx + 1)) {
                const leftOp = i > 0 ? ops[i - 1].val : null;
                if (leftOp !== '-') validIds.push(opIdx);
            }
        }
    }
    return validIds;
}

function formatNum(num, isFirst = false) {
    if (num < 0 && !isFirst) return `(${num})`;
    return String(num);
}

function clearOpSelectionCue() {
    if (opBlinkTimeoutId) {
        clearTimeout(opBlinkTimeoutId);
        opBlinkTimeoutId = null;
    }
    if (opCueDelayTimeoutId) {
        clearTimeout(opCueDelayTimeoutId);
        opCueDelayTimeoutId = null;
    }
    els.opInstruction.classList.remove('active');
    els.opInstruction.innerText = '';
    els.expressionBox.querySelectorAll('.token-op.step0-blink').forEach(b => b.classList.remove('step0-blink'));
}

function showOpSelectionCue() {
    clearOpSelectionCue();
    const opButtons = els.expressionBox.querySelectorAll('.token-op');
    if (opCueLocked || activeOpIndex !== -1 || state.isTransitioning || opButtons.length <= 1) return;
    els.opInstruction.innerText = "Clica a l'operació que cal fer a continuació";
    els.opInstruction.classList.add('active');
    opButtons.forEach(b => b.classList.add('step0-blink'));
    opBlinkTimeoutId = setTimeout(() => {
        opButtons.forEach(b => b.classList.remove('step0-blink'));
        opBlinkTimeoutId = null;
    }, 2000);
}

function showOpPriorityErrorThenCue() {
    clearOpSelectionCue();
    const opButtons = els.expressionBox.querySelectorAll('.token-op');
    if (activeOpIndex !== -1 || state.isTransitioning || opButtons.length <= 1) {
        opCueLocked = false;
        return;
    }
    opCueLocked = true;
    els.opInstruction.innerHTML = `<span class="op-instruction-line error">Error: has de complir la prioritat d'operacions</span>`;
    els.opInstruction.classList.add('active');
    opCueDelayTimeoutId = setTimeout(() => {
        if (activeOpIndex !== -1 || state.isTransitioning) {
            opCueLocked = false;
            return;
        }
        els.opInstruction.innerHTML = `
            <span class="op-instruction-line error">Error: has de complir la prioritat d'operacions</span>
            <span class="op-instruction-line hint">Clica a l'operació que cal fer a continuació</span>
        `;
        opButtons.forEach(b => b.classList.add('step0-blink'));
        opBlinkTimeoutId = setTimeout(() => {
            opButtons.forEach(b => b.classList.remove('step0-blink'));
            opBlinkTimeoutId = null;
        }, 2000);
        opCueLocked = false;
    }, 500);
}

function updateUI() {
    els.sessionDisplay.innerText = `Sessió ${state.currentSession + 1} de ${TOTAL_SESSIONS}`;
    els.lvlDisplay.innerText = `Operació ${PRIMERA ? Primera.compte() : comptePreguntes()}`;
    els.scoreDisplay.innerText = `Punts: ${state.sessionScore}`;
    els.attemptsDisplay.innerText = `Intents: ${state.attemptsLeft}`;
    els.attemptsDisplay.className = 'attempts-counter' + (state.attemptsLeft < 3 ? ' danger' : '');
    els.expressionBox.innerHTML = '';

    let opCount = 0;
    tokens.forEach((tok, index) => {
        const el = document.createElement(tok.type === 'op' ? 'button' : 'span');
        if (tok.type === 'op') {
            opCount++;
            const opLabel = { '+': 'suma', '-': 'resta', '·': 'multiplicació', ':': 'divisió' };
            el.className = 'token-op';
            el.innerText = tok.val;
            el.id = `op-${index}`;
            el.setAttribute('aria-label', `Operador ${opLabel[tok.val] || tok.val}`);
            el.onclick = () => handleOpClick(index, el);
        } else {
            el.className = 'token-num';
            if (tok.resolved) el.classList.add('resolved-num');
            el.id = `num-${index}`;
            el.innerText = formatNum(tok.val, index === 0);
        }
        els.expressionBox.appendChild(el);
    });

    // 🟢 CORRECCIÓ 6: Reaplicar els colors i selectors visuals si recreem la UI a mitja operació
    if (activeOpIndex !== -1) {
        const opBtn = document.getElementById(`op-${activeOpIndex}`);
        if (opBtn) opBtn.classList.add('auto-selected');
        const leftNum = document.getElementById(`num-${activeOpIndex - 1}`);
        if (leftNum) leftNum.classList.add('highlight');
        const rightNum = document.getElementById(`num-${activeOpIndex + 1}`);
        if (rightNum) rightNum.classList.add('highlight');
    }

    const cueInProgress = opBlinkTimeoutId !== null || opCueDelayTimeoutId !== null;
    if (activeOpIndex === -1 && !state.isTransitioning && opCount > 1 && !opCueLocked && !cueInProgress)
        showOpSelectionCue();
    else if (!cueInProgress) clearOpSelectionCue();
    if (activeOpIndex === -1) els.resolutionPanel.style.display = 'none';
    if (opCount === 1 && activeOpIndex === -1 && !state.isTransitioning) {
        setTimeout(() => {
            const idx = tokens.findIndex(t => t.type === 'op');
            const btn = document.getElementById(`op-${idx}`);
            if (btn) handleOpClick(idx, btn);
        }, 50);
    }
}

/** L'expressió de la pregunta: la del tipus fix (?nivell= o la prova), sense repetir-ne cap, o la de sempre. */
function novaExpressio() {
    let nivell = NIVELL;
    if (ESCALA) {
        const i = Prova.posicio(fetesProva());
        nivell = Prova.nivellDe(ESCALA, i);
        marcaPregunta({ nivell: Prova.passDe(ESCALA, i) }); // el graó de la Maryam va amb la pregunta
    }
    if (!nivell) return generateExpression(state.currentOperation);
    for (let k = 0; ; k++) {
        const e = generateExpression(PREGUNTA_NIVELL[nivell]);
        const clau = e.map(t => t.val).join(' ');
        if (vistes.has(clau) && k < 30) continue;
        vistes.add(clau);
        return e;
    }
}

function buildLevel() {
    posaExpressio(novaExpressio());
    // «Mira com es resol»: el nivell de la resolució pas a pas amb el mateix tipus d'expressió (com generateExpression:
    // pregunta 0 → 1, 1 → 2, 2–4 → 3, 5–7 → 4, 8 i més → 5)
    if (els.miraCom && ESCALA) els.miraCom.style.display = 'none';
    else if (els.miraCom) {
        const q = state.currentOperation;
        const nivell = NIVELL || (q === 0 ? 1 : q === 1 ? 2 : q <= 4 ? 3 : q <= 7 ? 4 : 5);
        els.miraCom.href = `resolucio.html?activitat=enters&nivell=${nivell}`;
    }
}

/**
 * Posa una expressió a la pantalla. A la primera activitat, els primers passos poden sortir ja fets: `fets`, quants; o
 * `meus`, quants en fa l'alumne (els últims). Cada operació és un pas; si n'hi ha una de sola, el signe i el valor.
 */
function posaExpressio(nova, { fets = 0, meus = null } = {}) {
    state.attemptsLeft = MAX_INTENTS;
    netejaDiagnosi();
    if (els.solucio) els.solucio.hidden = true;
    expressio = nova;
    tokens = nova.slice();
    errors = 0;
    signeFallat = false;
    intentsPerOperacio = MODE_GUIA && tokens.filter(t => t.type === 'op').length > 1;
    activeOpIndex = -1;
    expectedSubAns = null;
    state.isTransitioning = false;
    isPenalizing = false;
    opCueLocked = false;
    els.expressionBox.hidden = false;
    clearOpSelectionCue();

    const quants = intentsPerOperacio ? passosEN(nova).length : 2;
    const escrits = Math.min(quants - 1, meus === null ? fets : Math.max(0, quants - meus));
    if (els.fets) els.fets.remove();
    if (escrits && intentsPerOperacio) escriuOperacions(escrits);
    updateUI();
    if (escrits && !intentsPerOperacio) escriuSigne();
}

/** Els passos que ja surten fets: les frases de la pissarra, i l'expressió tal com era. */
function posaFets(...frases) {
    els.fets = document.createElement('div');
    els.fets.className = 'en-fets';
    els.fets.append(
        ...frases.map(text => {
            const p = document.createElement('p');
            p.textContent = text;
            return p;
        })
    );
    return els.fets;
}

function escriuOperacions(quantes) {
    const passos = passosEN(expressio).slice(0, quantes);
    tokens = passos[quantes - 1].tokens.slice();
    els.expressionBox.before(posaFets(escriuTokens(expressio), ...passos.map(p => p.frase)));
}

/** Una operació sola, amb el signe ja dit: l'alumne en fa el valor. */
function escriuSigne() {
    const [{ val: a }, { val: op }, { val: b }] = tokens;
    handleOpClick(1, document.getElementById('op-1'));
    const frases = [fraseSigne(a, op, b)];
    if (b < 0 && '+-'.includes(op)) {
        const [abans, ara] = op === '-' ? ['−', '+'] : ['+', '−'];
        frases.unshift(`Treu el parèntesi: ${abans}(${escriu(b)})\u00a0=\u00a0${ara}${-b}.`);
    }
    els.subProblem.after(posaFets(...frases));
    demanaValor();
}

/** Treu l'expressió de la pantalla (la primera activitat, mentre es veu la pissarra). */
function amagaExpressio() {
    state.isTransitioning = true;
    hideCustomKeyboard();
    clearOpSelectionCue();
    if (els.fets) els.fets.remove();
    els.expressionBox.hidden = true;
    els.resolutionPanel.style.display = 'none';
}

function penalize() {
    if (isPenalizing || state.isTransitioning) return;
    isPenalizing = true;
    els.attemptsDisplay.classList.add('blink');
    setTimeout(() => {
        els.attemptsDisplay.classList.remove('blink');
        state.attemptsLeft--;
        errors++;
        if (state.attemptsLeft <= 0) {
            state.isTransitioning = true;
            els.stepValue.classList.remove('active');
            els.stepSign.classList.remove('active');

            // 🟢 CORRECCIÓ 2: Amagar el teclat si ens quedem sense intents
            hideCustomKeyboard();
        }
        isPenalizing = false;
        updateUI();
        if (state.attemptsLeft <= 0) _finishOp(false);
    }, 1000);
}

function _finishOp(acabada) {
    const resolta = acabada && !signeFallat;
    const codi = resolta ? Math.min(errors + 1, 3) : 4;
    if (!PRIMERA || Primera.esPregunta()) recordResult(codi);
    if (PRIMERA) {
        clearOpSelectionCue();
        els.resolutionPanel.style.display = 'none';
        // (amb dos intents a cada operació, es pot acabar amb més d'un error: li ha sortit, a la segona)
        Primera.acabada(resolta ? Math.min(codi, 2) : 0, String(valorExpressio(expressio)));
        return;
    }
    const final = { encert: resolta, solucio: valorExpressio(expressio) };
    if (ESCALA) {
        if (!MODE_GUIA) provaLocal.push({ encert: resolta, intents: codi, ajuda: false });
        Object.assign(final, { darrera: !Prova.continua(ESCALA, fetesProva()), ambPunts: !PROVA_MARYAM });
    } else if (!acabada && MODE_GUIA && els.solucio) mostraSolucio();
    else if (acabada && signeFallat) final.avis = AVIS_SIGNE;
    acabaPregunta(resolta ? puntsAmbErrors(errors) : 0, final);
}

/** Els intents s'han esgotat: la resolució sencera, una operació per línia (mode guia). */
function mostraSolucio() {
    netejaDiagnosi();
    els.resolutionPanel.style.display = 'none';
    els.solucio.replaceChildren(
        ...resolucioEN(expressio).map(linia => {
            const div = document.createElement('div');
            div.textContent = linia;
            return div;
        })
    );
    els.solucio.hidden = false;
}

// ---- LA PISTA D'UN ERROR (mode guia: js/guia.js, pistes.js) ----
/** Anota l'error per a la Maryam i en diu la pista: { signe } o { valor }, la resposta equivocada de l'alumne. */
function marcaError(a, op, b, resposta) {
    const d = diagnosticaEN(a, op, b, resposta);
    anotaError(d.etiqueta);
    if (MODE_GUIA && els.diagnosi) els.diagnosi.textContent = state.attemptsLeft > 1 ? d.pista : '';
}

function netejaDiagnosi() {
    if (els.diagnosi) els.diagnosi.textContent = '';
}

function handleOpClick(index, btnElement) {
    if (state.attemptsLeft <= 0 || activeOpIndex !== -1 || state.isTransitioning || isPenalizing) {
        btnElement.blur();
        return;
    }
    const validIndices = getValidOpIndices();
    if (!validIndices.includes(index)) {
        btnElement.classList.add('error-shake');
        setTimeout(() => btnElement.classList.remove('error-shake'), 200);
        opCueLocked = true;
        clearOpSelectionCue();
        anotaError('PRIORITAT');
        penalize();
        if (state.attemptsLeft > 0 && !state.isTransitioning) showOpPriorityErrorThenCue();
        btnElement.blur();
        return;
    }
    opCueLocked = false;
    clearOpSelectionCue();
    activeOpIndex = index;
    const a = tokens[index - 1].val,
        op = tokens[index].val,
        b = tokens[index + 1].val;
    expectedSubAns = calculate(a, op, b);
    document.getElementById(`num-${index - 1}`).classList.add('highlight');
    document.getElementById(`num-${index + 1}`).classList.add('highlight');
    btnElement.classList.add('auto-selected');
    els.resolutionPanel.style.display = 'flex';
    els.subProblem.innerText = `${formatNum(a, true)} ${op} ${formatNum(b)}`;
    els.stepSign.classList.add('active');
    els.stepValue.classList.remove('active');
    btnElement.blur();
}

function checkSign(selectedSign, btnElement) {
    if (activeOpIndex === -1 || state.isTransitioning || isPenalizing) return;
    const correctSign = expectedSubAns === 0 ? 'zero' : expectedSubAns > 0 ? 'positiu' : 'negatiu';

    const a = tokens[activeOpIndex - 1].val;
    const op = tokens[activeOpIndex].val;
    const b = tokens[activeOpIndex + 1].val;
    const stepQuestion = `Signe de: ${formatNum(a, true)} ${op} ${formatNum(b)}`;

    if (selectedSign !== correctSign && MODE_GUIA) {
        // Un sol intent (David, 30/12/2026): el resultat gairebé mai no és zero, i amb dos s'encertava a l'atzar. Es diu el
        // signe, i per què, i l'alumne calcula el valor
        signeFallat = true;
        marcaError(a, op, b, { signe: selectedSign });
        recordAnswerToHistory(stepQuestion, selectedSign, false);
        els.diagnosi.textContent = corregeixSigne(a, op, b, selectedSign);
        demanaValor();
        return;
    }
    if (selectedSign !== correctSign) {
        marcaError(a, op, b, { signe: selectedSign });
        btnElement.classList.add('error-shake');
        setTimeout(() => btnElement.classList.remove('error-shake'), 200);
        recordAnswerToHistory(stepQuestion, selectedSign, false);
        penalize();
        btnElement.blur();
        return;
    }

    recordAnswerToHistory(stepQuestion, selectedSign, true);
    netejaDiagnosi();

    if (correctSign === 'zero') finalizeSubProblem();
    else demanaValor();
}

function demanaValor() {
    els.stepSign.classList.remove('active');
    els.stepValue.classList.add('active');
    els.valueInput.value = '';
    if (isTouchDevice()) {
        showCustomKeyboard(els.valueInput);
    } else {
        els.valueInput.focus();
    }
}

function checkValue() {
    if (activeOpIndex === -1 || state.isTransitioning || isPenalizing) return;
    const rawValue = els.valueInput.value.trim();
    if (rawValue === '') return;

    // 🟢 CORRECCIÓ 5: Regex estricte per evitar valors amb trampa com "1e2", "0x10", etc.
    if (!/^-?\d+$/.test(rawValue)) {
        els.btnSubmitVal.classList.add('error-shake');
        setTimeout(() => els.btnSubmitVal.classList.remove('error-shake'), 200);
        penalize();
        return;
    }

    const userAnswer = parseInt(rawValue, 10);

    const a = tokens[activeOpIndex - 1].val;
    const op = tokens[activeOpIndex].val;
    const b = tokens[activeOpIndex + 1].val;
    const stepQuestion = `Valor de: ${formatNum(a, true)} ${op} ${formatNum(b)}`;

    if (userAnswer !== expectedSubAns) {
        marcaError(a, op, b, { valor: userAnswer });
        els.btnSubmitVal.classList.add('error-shake');
        setTimeout(() => els.btnSubmitVal.classList.remove('error-shake'), 200);
        recordAnswerToHistory(stepQuestion, rawValue, false);

        penalize();
        if (isTouchDevice()) {
            kbMarkForOverwrite(els.valueInput);
        } else {
            els.valueInput.value = '';
            els.valueInput.focus();
        }
        return;
    }

    recordAnswerToHistory(stepQuestion, rawValue, true);

    // 🟢 CORRECCIÓ 2: Teclat forçat a ocultar-se en encertar
    hideCustomKeyboard();
    finalizeSubProblem();
}

function finalizeSubProblem() {
    netejaDiagnosi();
    tokens.splice(activeOpIndex - 1, 3, { type: 'num', val: expectedSubAns, resolved: true });
    activeOpIndex = -1;
    expectedSubAns = null;
    els.stepValue.classList.remove('active');
    els.stepSign.classList.remove('active');
    els.valueInput.value = '';
    if (intentsPerOperacio && tokens.length > 1) state.attemptsLeft = MAX_INTENTS;
    updateUI();
    if (tokens.length === 1) {
        state.isTransitioning = true;
        _finishOp(true);
    }
}

// 🟢 CORRECCIÓ 3: Prevenir event.preventDefault() global i problemes d'accessibilitat
document.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
        // Només interceptem l'Enter quan estem efectivament actius al pas de valor de la pantalla de joc.
        if (els.gameScreen.style.display !== 'none' && els.stepValue.classList.contains('active')) {
            e.preventDefault();
            if (!state.isTransitioning) checkValue();
        }
    }
});

function checkCurrentCell() {
    checkValue();
}

injectSharedHTML();
validateConfig();
initCustomKeyboard({ allowNegative: true });
// La prova de nivell no posa nota: diu que ja està (i, amb la Maryam, que hi torni)
if (ESCALA) {
    const { feta, torna, gracies } = TEXTOS_PASSOS.prova;
    fixaResumFinal(() => `<p class="prova-feta">${feta} ${MODE_GUIA ? torna : gracies}</p>`);
}
if (PRIMERA) Primera.comenca({ posaExpressio, amagaExpressio });
else startGame();
