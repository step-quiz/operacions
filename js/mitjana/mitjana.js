/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/mitjana/mitjana.js
 * ROL: Controlador DOM del joc de mitjana aritmètica i ponderada.
 * ARQUITECTURA:
 * - Cada operació: mostra l'enunciat amb taula de notes → l'alumne escriu
 *   la resposta → validació amb feedback → botó ajuda desplegable amb
 *   resolució pas a pas.
 * - Puntuació: 10 = 1r intent, 8 = 2n, 6 = 3r, 0 = esgotats.
 * - ?tipus=simple|ponderada: només un dels dos tipus (index.html, «Tipus»); sense, a l'atzar.
 * - «Mira com es resol» (#mira-com): la resolució pas a pas del mateix tipus (nivell 1 la
 *   mitjana aritmètica, 2 la ponderada; decisió 35).
 * DEPENDÈNCIES: utils, config, game-core, math-engine, strings, question-bank.
 * ============================================================================
 */

import { MAX_INTENTS, TOTAL_OPERATIONS } from '../config.js';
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
    puntsDeLaPregunta,
} from '../game-core.js';
import { MathEngine } from './math-engine.js';
import { QuestionBank } from './question-bank.js';
import { Strings } from './strings.js';

// Aquest fitxer és un mòdul ES: les seves funcions no són globals. Exposem a
// window només les que es criden des de fora: game-core.js (buildLevel) i els onclick de l'HTML.
// Les crides internes fan servir window.buildLevel() perquè les sessions fixes
// (js/fixed-sessions.js) hi puguin afegir la llavor de cada pregunta.
// checkCurrentCell: la crida la tecla → del teclat numèric de game-core.js
Object.assign(window, { buildLevel, checkCurrentCell });

let challengeData = null;
const TIPUS = ['simple', 'ponderada'].includes(new URLSearchParams(location.search).get('tipus'))
    ? new URLSearchParams(location.search).get('tipus')
    : null;
let helpExpanded = false;

const ME = MathEngine;
const S = Strings;

const els = {
    scoreDisplay: document.getElementById('score-display'),
    lvlDisplay: document.getElementById('lvl-display'),
    attemptsDisplay: document.getElementById('attempts-display'),
    enunciat: document.getElementById('enunciat'),
    inputZone: document.getElementById('input-zone'),
    feedback: document.getElementById('missatge-feedback'),
    helpPanel: document.getElementById('help-panel'),
    helpContent: document.getElementById('help-content'),
    btnHelp: document.getElementById('btn-help'),
    miraCom: document.getElementById('mira-com'),
};

// =========================================================================
// 1. CONSTRUEIX UN NOU NIVELL
// =========================================================================
function buildLevel() {
    state.isTransitioning = false;
    state.attemptsLeft = MAX_INTENTS;
    helpExpanded = false;

    els.lvlDisplay.innerText = `Pregunta ${state.currentOperation + 1} de ${TOTAL_OPERATIONS}`;
    els.attemptsDisplay.innerText = `Intents: ${state.attemptsLeft}`;
    els.attemptsDisplay.classList.remove('danger');
    els.feedback.style.opacity = '0';
    els.feedback.innerHTML = '';
    els.helpPanel.style.display = 'none';
    els.helpContent.innerHTML = '';
    els.btnHelp.textContent = S.Btn.helpShow;

    challengeData = QuestionBank.generateChallenge(TIPUS);
    renderProblem(challengeData);
    if (els.miraCom) {
        els.miraCom.textContent = S.Enllac;
        els.miraCom.href = `resolucio.html?activitat=mitjana&nivell=${challengeData.type === 'weighted' ? 2 : 1}`;
    }
    renderInput();
}

// =========================================================================
// 2. RENDERITZA L'ENUNCIAT
// =========================================================================
function renderProblem(ch) {
    const isWeighted = ch.type === 'weighted';

    let html = `<div class="problem-context">${ch.context}</div>`;
    html += '<table class="notes-table"><thead><tr>';
    html += `<th>${S.Table.colActivity}</th><th>${S.Table.colGrade}</th>`;
    if (isWeighted) html += `<th>${S.Table.colWeight}</th>`;
    html += '</tr></thead><tbody>';

    ch.rows.forEach(row => {
        const valStr = Number.isInteger(row.value) ? String(row.value) : ME.fmt(row.value, 2);
        html += `<tr><td class="td-label">${row.label}</td><td class="td-value">${valStr}</td>`;
        if (isWeighted) html += `<td class="td-weight">${row.weight}%</td>`;
        html += '</tr>';
    });

    html += '</tbody></table>';

    if (isWeighted) {
        html += `<div class="problem-ask">${S.Ask.weighted}</div>`;
    } else {
        html += `<div class="problem-ask">${S.Ask.simple}</div>`;
    }

    els.enunciat.innerHTML = html;

    // Prepara l'ajuda (oculta fins que es demani)
    let helpHtml = '';
    ch.helpLines.forEach(line => {
        helpHtml += `<div class="help-line">${line}</div>`;
    });
    els.helpContent.innerHTML = helpHtml;
}

// =========================================================================
// 3. RENDERITZA L'INPUT
// =========================================================================
function renderInput() {
    els.inputZone.innerHTML = `
        <div class="answer-row">
            <label class="answer-label">${S.Input.label}</label>
            <input type="text" class="answer-input" id="answer-input"
                   inputmode="decimal" autocomplete="off"
                   placeholder="${S.Input.placeholder}">
            <button class="btn-submit btn-ok" id="btn-ok">${S.Input.btnSubmit}</button>
        </div>`;

    const inp = document.getElementById('answer-input');
    const btn = document.getElementById('btn-ok');

    btn.addEventListener('click', checkAnswer);
    inp.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
            e.preventDefault();
            checkAnswer();
        }
    });

    // Teclat custom en mòbil: queda lligat a l'input nou de cada pregunta
    // (si no, les tecles escriurien a l'input de la pregunta anterior)
    if (isTouchDevice()) {
        inp.addEventListener('pointerdown', e => {
            e.preventDefault();
            showCustomKeyboard(inp);
        });
        showCustomKeyboard(inp);
    } else {
        inp.focus();
    }
}

// Tecla → del teclat custom
function checkCurrentCell() {
    checkAnswer();
}

// Bloqueja l'input (resposta tancada) i amaga el teclat custom
function lockInput(inp) {
    inp.readOnly = true;
    inp.dataset.locked = 'true';
    hideCustomKeyboard();
}

// =========================================================================
// 4. COMPROVA LA RESPOSTA
// =========================================================================
function checkAnswer() {
    if (state.isTransitioning) return;

    const inp = document.getElementById('answer-input');
    const val = ME.parseInput(inp.value);

    if (isNaN(val)) {
        showFeedback(S.Feedback.invalidInput, 'warn');
        return;
    }

    const correct = challengeData.correctAnswer;

    if (ME.approxEqual(val, correct, 0.04)) {
        // CORRECTE
        state.isTransitioning = true;
        inp.classList.add('input-correct');
        lockInput(inp);

        const fails = MAX_INTENTS - state.attemptsLeft;
        const levelPoints = puntsDeLaPregunta();
        recordResult(Math.min(fails + 1, 3));
        recordAnswerToHistory(
            challengeData.type === 'weighted' ? S.History.weighted : S.History.simple,
            ME.fmt(val, 2),
            true
        );

        showFeedback(S.Feedback.correct(ME.fmt(correct, 2)), 'ok');
        _finishOp(levelPoints);
    } else {
        // INCORRECTE
        state.attemptsLeft--;
        els.attemptsDisplay.innerText = `Intents: ${state.attemptsLeft}`;
        if (state.attemptsLeft <= 1) els.attemptsDisplay.classList.add('danger');

        inp.classList.add('input-wrong');
        setTimeout(() => inp.classList.remove('input-wrong'), 400);
        // Amb el teclat custom, la tecla següent substitueix la resposta fallida
        if (isTouchDevice() && inp.value) kbMarkForOverwrite(inp);

        if (state.attemptsLeft <= 0) {
            // Esgotats
            state.isTransitioning = true;
            lockInput(inp);
            recordResult(4);
            recordAnswerToHistory(
                challengeData.type === 'weighted' ? S.History.weighted : S.History.simple,
                ME.fmt(val, 2),
                false
            );

            // Mostra la solució i expandeix l'ajuda automàticament
            showFeedback(S.Feedback.exhausted(ME.fmt(correct, 2)), 'err');
            expandHelp();
            _finishOp(0); // la solució i l'ajuda es queden a la vista fins a «Següent»
        } else {
            // Encara té intents
            let msg;
            if (challengeData.type === 'weighted') {
                msg = ME.approxEqual(val, ME.mean(challengeData.values), 0.04)
                    ? S.Feedback.wrongUsedSimple
                    : S.Feedback.wrongWeighted;
            } else {
                msg = S.Feedback.wrongSimple;
            }
            showFeedback(msg, 'err');
        }
    }
}

// =========================================================================
// 5. AJUDA DESPLEGABLE
// =========================================================================
function toggleHelp() {
    if (helpExpanded) {
        els.helpPanel.style.display = 'none';
        els.btnHelp.textContent = S.Btn.helpShow;
        helpExpanded = false;
    } else {
        expandHelp();
    }
}

function expandHelp() {
    els.helpPanel.style.display = 'block';
    els.btnHelp.textContent = S.Btn.helpHide;
    helpExpanded = true;
    els.helpPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// =========================================================================
// 6. FINALITZA L'OPERACIÓ ACTUAL
// =========================================================================
function _finishOp(levelPoints) {
    acabaPregunta(levelPoints); // punts, franja i botó «Següent» (game-core.js)
}

// =========================================================================
// 7. HELPERS UI
// =========================================================================
function showFeedback(msg, type) {
    const fc = els.feedback;
    fc.innerHTML = msg;
    fc.className = 'feedback-bar fb-' + type;
    fc.style.opacity = '1';
}

// =========================================================================
// 8. ARRENCADA
// =========================================================================
window.addEventListener('DOMContentLoaded', () => {
    if (typeof validateConfig === 'function') validateConfig();
    if (typeof injectSharedHTML === 'function') injectSharedHTML();
    // Teclat numèric custom (tàctil): sense negatius; la tecla − fa de coma decimal
    initCustomKeyboard({ allowNegative: false, decimalComma: true });

    els.btnHelp.addEventListener('click', toggleHelp);

    if (typeof startGame === 'function') {
        startGame();
    } else {
        const screen = document.getElementById('game-screen');
        if (screen) screen.style.display = 'block';
        window.buildLevel();
    }
});
