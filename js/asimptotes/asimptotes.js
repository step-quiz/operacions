/**
 * asimptotes.js — Controlador DOM per al joc d'asímptotes i límits laterals.
 * UX/UI modellat sobre derivades.js: KaTeX, function-box, options-grid 2×2.
 *
 * URL params: ?nivell=1|2|3  ?preguntes=N
 *
 * Mòdul ES (<script type="module">). Importa:
 *   function-engine.js · question-bank-asimptotes.js
 */

import { FixedSessions } from '../fixed-sessions.js';
import { FunctionEngine } from './function-engine.js';
import { QuestionBankA } from './question-bank-asimptotes.js';
import { PUNTS_MAX, puntsAmbErrors, validaPunts } from '../punts.js'; // la regla única dels punts
import { mostraSeguent } from '../seguent.js'; // la franja del final de pregunta amb «Següent»
import { avisaCodiLlest, generaCodi, obreFinestraCodi, posaIconaCodi } from '../codi-finestra.js';
import { getClampedInt } from '../utils.js';
import { nomFormula } from '../nom-formula.js';
// [ROUND 1 — bloc TEXTS centralitzat amb tots els strings de la UI]
const TEXTS = {
    title: 'Asímptotes i Límits Laterals',
    calcLabel: 'Calcula:',
    levelNames: { 1: 'Nivell fàcil', 2: 'Nivell mitjà', 3: 'Nivell difícil' },
    questionCounter: (cur, tot) => `Pregunta ${cur} de ${tot}`,
    scoreLabel: pts => `Punts: ${pts}`,
    attemptsLabel: att => `Intents: ${att}`,
    btnShowGraph: '👁 Mostrar gràfica de la funció',
    // [ROUND 3 — etiquetes de pregunta per a cada tipus, mostrades sobre el contenidor blau]
    promptLabels: {
        Q_VA: "Quina és l'equació de l'asímptota vertical?",
        Q_LATERAL: "Quin és el valor d'aquest límit?",
        Q_HA: "Quina és l'equació de l'asímptota horitzontal?",
        Q_OA: "Quina és l'equació de l'asímptota obliqua?",
    },
    // [ROUND 1 — strings del panell toggle asímptotes]
    asymToggleLabel: 'Mostrar asímptotes',
    asymBtnOn: 'On',
    asymBtnOff: 'Off',
    solutionWas: 'La resposta correcta era:',
    summaryScoreLabel: 'Puntuació',
    summaryFirstTry: 'al primer intent',
    summarySecondTry: "després d'algun error",
    summaryFailed: 'sense resoldre',
    summaryErrTitle: 'Errors per tipus de pregunta',
    summaryErrOnce: '1 vegada',
    summaryErrTimes: n => `${n} vegades`,
    summaryNoErrors: trophy => `Cap error! Excel·lent! ${trophy}`,
    summaryRestartBtn: 'Torna a jugar',
    errorTypeLabels: {
        Q_VA: 'Asímptota vertical',
        Q_LATERAL: 'Límit lateral',
        Q_HA: 'Asímptota horitzontal',
        Q_OA: 'Asímptota obliqua',
    },
};

const _params = new URLSearchParams(window.location.search);
const GAME_LEVEL = getClampedInt(_params, 'nivell', 2, 1, 3);
const TOTAL_Q = getClampedInt(_params, 'preguntes', 6, 3, 12);
const MAX_INTENTS = 3; // nombre màxim d'intents per pregunta

let currentQ = 0;
let score = 0;
let attemptsLeft = MAX_INTENTS;
let isAnswered = false;
let challengeData = null;
let currentFunc = null;
// No es diu `history` per no tapar window.history (l'historial del navegador)
let answerHistory = [];
let resultats = []; // resultat de cada pregunta per al codi: 1, 2, 3 (intent de l'encert) o 4 (fallada)
let codiFinal = null; // es genera un sol cop, en acabar (js/codi-finestra.js)
let graphRevealed = false;

const els = {
    gameScreen: document.getElementById('game-screen'),
    summaryScreen: document.getElementById('session-summary'),
    fxDisplay: document.getElementById('fx-display'),
    // [ROUND 5 — eliminats typeDisplay, scoreDisplay, attDisplay (suprimits del header)]
    options: document.getElementById('options-container'),
    feedback: document.getElementById('missatge-feedback'),
    lvlDisplay: document.getElementById('lvl-display'),
    levelDisplay: document.getElementById('level-display'),
};

// ============================================================================
// BUILD LEVEL
// ============================================================================
function buildLevel() {
    FixedSessions?.seed(`q${currentQ}`); // sessions fixes: mateixa pregunta per a tothom
    isAnswered = false;
    attemptsLeft = MAX_INTENTS;

    els.lvlDisplay.textContent = TEXTS.questionCounter(currentQ + 1, TOTAL_Q);
    // [ROUND 5 — scoreDisplay, attDisplay i typeDisplay eliminats del header]

    els.feedback.style.opacity = '0';
    els.feedback.innerHTML = '';

    currentFunc = FunctionEngine.generateFunction(GAME_LEVEL);
    challengeData = QuestionBankA.generateChallenge(currentFunc, GAME_LEVEL);

    katex.render(challengeData.promptTex, els.fxDisplay, {
        throwOnError: false,
        displayMode: true,
    });

    // [ROUND 3 — mostra la pregunta sobre el contenidor blau, no el text fix "Calcula:"]
    const labelEl = els.fxDisplay.closest('.function-box')?.querySelector('.function-label');
    if (labelEl) {
        labelEl.textContent = TEXTS.promptLabels[challengeData.promptLabel] || '';
    }

    // [ROUND 5 — typeDisplay eliminat del header]

    // Gràfic SVG: pre-renderitzat però amagat fins que l'alumne el demani
    graphRevealed = false;
    const gc = document.getElementById('graph-canvas');
    if (gc && currentFunc.fn) {
        gc.innerHTML = renderSVG(currentFunc);
        gc.style.display = 'none';
    }

    // Construeix la columna dreta
    const gr = document.getElementById('graph-right');
    if (gr) {
        gr.innerHTML = '';

        // Botó "Mostrar gràfica"
        const toggleBtn = document.createElement('button');
        toggleBtn.id = 'btn-toggle-graph';
        toggleBtn.className = 'btn-toggle-graph';
        toggleBtn.textContent = TEXTS.btnShowGraph;
        toggleBtn.addEventListener('click', () => {
            if (graphRevealed) return;
            graphRevealed = true;
            toggleBtn.remove();

            // [ROUND 1 — panell On/Off asímptotes, visible quan es revela la gràfica]
            const bar = _buildAsymToggleBar();
            gr.insertBefore(bar, gc);
            gc.style.display = '';
        });

        gr.appendChild(toggleBtn);
        gr.appendChild(gc);
    }

    // Opcions
    els.options.innerHTML = '';
    [...challengeData.options].forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'btn-option';
        btn.style.animationDelay = `${idx * 60}ms`; // escalonat d'animació
        const span = document.createElement('span');
        katex.render(opt.tex, span, { throwOnError: false });
        btn.setAttribute('aria-label', nomFormula(opt.tex));
        btn.appendChild(span);
        btn.addEventListener('click', () => checkAnswer(opt, btn));
        els.options.appendChild(btn);
    });
}

// [ROUND 1 — crea el panell "Mostrar asímptotes · On / Off"]
function _buildAsymToggleBar() {
    // Comença en estat "Off": asímptotes amagades per defecte
    let asymVisible = false;

    const bar = document.createElement('div');
    bar.className = 'asymptote-toggle-bar';

    const label = document.createElement('span');
    label.className = 'asymptote-toggle-label';
    label.textContent = TEXTS.asymToggleLabel;

    const btnGroup = document.createElement('div');
    btnGroup.className = 'asymptote-toggle-btns';

    const btnOn = document.createElement('button');
    const btnOff = document.createElement('button');
    btnOn.className = 'btn-asym';
    btnOff.className = 'btn-asym active-off'; // Off actiu per defecte
    btnOn.textContent = TEXTS.asymBtnOn;
    btnOff.textContent = TEXTS.asymBtnOff;

    function _applyState() {
        const g = document.getElementById('asym-group');
        // [ROUND 4 — bug fix: display="none" és un SVG presentation attribute;
        //  cal setAttribute per sobreescriure'l, style.display no té prioritat]
        if (g) g.setAttribute('display', asymVisible ? 'inline' : 'none');
        btnOn.className = asymVisible ? 'btn-asym active-on' : 'btn-asym';
        btnOff.className = asymVisible ? 'btn-asym' : 'btn-asym active-off';
    }

    btnOn.addEventListener('click', () => {
        asymVisible = true;
        _applyState();
    });
    btnOff.addEventListener('click', () => {
        asymVisible = false;
        _applyState();
    });

    btnGroup.appendChild(btnOn);
    btnGroup.appendChild(btnOff);
    bar.appendChild(label);
    bar.appendChild(btnGroup);
    return bar;
}

// ============================================================================
// SVG
// ============================================================================
function renderSVG(func) {
    const W = 560,
        H = 420;
    const ml = 35,
        mr = 20,
        mt = 30,
        mb = 30;
    const pw = W - ml - mr,
        ph = H - mt - mb;

    const [xMin, xMax] = func.xRange || [-6, 6];
    const [yMin, yMax] = func.yRange || [-8, 8];

    const tx = x => ml + ((x - xMin) / (xMax - xMin)) * pw;
    const ty = y => mt + ph - ((y - yMin) / (yMax - yMin)) * ph;
    const px0 = tx(0);
    const py0 = yMin <= 0 && yMax >= 0 ? ty(0) : mt + ph;

    const lines = [];
    lines.push(`<rect x="${ml}" y="${mt}" width="${pw}" height="${ph}" fill="#ffffff"/>`);

    // Grid
    const xStep = xMax - xMin <= 14 ? 1 : 2;
    for (let x = Math.ceil(xMin); x <= xMax; x += xStep) {
        const px = tx(x);
        lines.push(
            `<line x1="${px.toFixed(1)}" y1="${mt}" x2="${px.toFixed(1)}" y2="${mt + ph}" stroke="#b8c4ce" stroke-width="0.7"/>`
        );
    }
    const yStepMinor = _yStep(yMin, yMax);
    for (let y = Math.ceil(yMin / yStepMinor) * yStepMinor; y <= yMax; y += yStepMinor) {
        const py = ty(y);
        lines.push(
            `<line x1="${ml}" y1="${py.toFixed(1)}" x2="${ml + pw}" y2="${py.toFixed(1)}" stroke="${y % (yStepMinor * 2) === 0 ? '#9aaab8' : '#b8c4ce'}" stroke-width="${y % (yStepMinor * 2) === 0 ? 1 : 0.7}"/>`
        );
    }

    // Eixos
    lines.push(
        `<line x1="${ml}" y1="${py0.toFixed(1)}" x2="${ml + pw}" y2="${py0.toFixed(1)}" stroke="#000" stroke-width="2"/>`
    );
    lines.push(
        `<line x1="${px0.toFixed(1)}" y1="${mt}" x2="${px0.toFixed(1)}" y2="${mt + ph}" stroke="#000" stroke-width="2"/>`
    );

    // Etiquetes Y
    const yStepLabel = yStepMinor * (yMax - yMin > 12 ? 2 : 1);
    for (let y = Math.ceil(yMin / yStepLabel) * yStepLabel; y <= yMax; y += yStepLabel) {
        if (y === 0) continue;
        const py = ty(y);
        lines.push(
            `<line x1="${(px0 - 4).toFixed(1)}" y1="${py.toFixed(1)}" x2="${(px0 + 4).toFixed(1)}" y2="${py.toFixed(1)}" stroke="#000" stroke-width="1.5"/>`
        );
        lines.push(
            `<text x="${(px0 - 8).toFixed(1)}" y="${(py + 5).toFixed(1)}" text-anchor="end" font-family="Barlow,sans-serif" font-size="13" font-weight="500" fill="#000">${y}</text>`
        );
    }
    // Etiquetes X
    for (let x = Math.ceil(xMin); x <= xMax; x += xStep) {
        if (x === 0) continue;
        const px = tx(x);
        lines.push(
            `<line x1="${px.toFixed(1)}" y1="${(py0 - 4).toFixed(1)}" x2="${px.toFixed(1)}" y2="${(py0 + 4).toFixed(1)}" stroke="#000" stroke-width="1.5"/>`
        );
        lines.push(
            `<text x="${px.toFixed(1)}" y="${(py0 + 18).toFixed(1)}" text-anchor="middle" font-family="Barlow,sans-serif" font-size="13" font-weight="500" fill="#000">${x}</text>`
        );
    }
    lines.push(
        `<text x="${(px0 - 8).toFixed(1)}" y="${(py0 + 18).toFixed(1)}" text-anchor="end" font-family="Barlow,sans-serif" font-size="13" font-weight="500" fill="#000">0</text>`
    );

    // Títols eixos
    lines.push(
        `<text x="${(ml + pw).toFixed(1)}" y="${(py0 - 8).toFixed(1)}" text-anchor="end" font-family="Barlow,sans-serif" font-size="13" font-style="italic" font-weight="700" fill="#000">x</text>`
    );
    lines.push(
        `<text x="${(px0 + 6).toFixed(1)}" y="16" font-family="Barlow,sans-serif" font-size="13" font-style="italic" font-weight="700" fill="#000">y</text>`
    );

    // [ROUND 1 — asímptotes agrupades en un <g> ocult per defecte; el toggle On/Off commuta display]
    const asymLines = [];

    // Asímptotes verticals (vermell)
    func.va.forEach(a => {
        if (a < xMin || a > xMax) return;
        const px = tx(a);
        asymLines.push(
            `<line x1="${px.toFixed(1)}" y1="${mt}" x2="${px.toFixed(1)}" y2="${mt + ph}" stroke="#e53e3e" stroke-width="1.5" stroke-dasharray="6,4" opacity="0.8"/>`
        );
    });

    // Asímptota horitzontal (blau)
    if (func.ha !== null && func.ha !== undefined) {
        const h = func.ha;
        if (h >= yMin && h <= yMax) {
            const py = ty(h);
            asymLines.push(
                `<line x1="${ml}" y1="${py.toFixed(1)}" x2="${ml + pw}" y2="${py.toFixed(1)}" stroke="#2b6cb0" stroke-width="1.5" stroke-dasharray="6,4" opacity="0.8"/>`
            );
        }
    }

    // Asímptota obliqua (verd)
    if (func.oa) {
        const { m, b } = func.oa;
        const py1 = ty(m * xMin + b),
            py2 = ty(m * xMax + b);
        asymLines.push(
            `<line x1="${ml}" y1="${py1.toFixed(1)}" x2="${ml + pw}" y2="${py2.toFixed(1)}" stroke="#276749" stroke-width="1.5" stroke-dasharray="6,4" opacity="0.8"/>`
        );
    }

    // Grup d'asímptotes ocult per defecte (display:none); el toggle On/Off l'activa
    lines.push(`<g id="asym-group" display="none">${asymLines.join('')}</g>`);

    // Corba
    const pathData = _buildCurvePaths(func, tx, ty, xMin, xMax, yMin, yMax);
    pathData.forEach(d => {
        lines.push(
            `<path d="${d}" fill="none" stroke="#0077b6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`
        );
    });

    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" style="width:100%;height:auto;display:block">${lines.join('')}</svg>`;
}

function _yStep(yMin, yMax) {
    const span = yMax - yMin;
    if (span <= 8) return 1;
    if (span <= 16) return 2;
    if (span <= 30) return 5;
    return 10;
}

function _buildCurvePaths(func, tx, ty, xMin, xMax, yMin, yMax) {
    const N = 600;
    const eps = (xMax - xMin) * 0.018;
    const yClip = (yMax - yMin) * 1.1;
    const paths = [];
    const breaks = [-Infinity, ...(func.va || []).slice().sort((a, b) => a - b), Infinity];
    const intervals = [];
    for (let i = 0; i < breaks.length - 1; i++) {
        const lo = Math.max(xMin + 0.01, breaks[i] === -Infinity ? xMin : breaks[i] + eps);
        const hi = Math.min(xMax - 0.01, breaks[i + 1] === Infinity ? xMax : breaks[i + 1] - eps);
        if (lo < hi) intervals.push([lo, hi]);
    }
    intervals.forEach(([lo, hi]) => {
        let d = '';
        for (let i = 0; i <= N; i++) {
            const x = lo + ((hi - lo) * i) / N;
            if (!func.domain(x)) {
                d += ' ';
                continue;
            }
            const y = func.fn(x);
            if (!isFinite(y) || isNaN(y)) {
                d += ' ';
                continue;
            }
            const cy = Math.max(yMin - yClip, Math.min(yMax + yClip, y));
            const cmd =
                d === '' || d.endsWith(' ')
                    ? `M ${tx(x).toFixed(2)} ${ty(cy).toFixed(2)}`
                    : ` L ${tx(x).toFixed(2)} ${ty(cy).toFixed(2)}`;
            d += cmd;
        }
        d.split(' M ')
            .filter(s => s.trim())
            .forEach(seg => {
                const full = seg.startsWith('M') ? seg : 'M ' + seg;
                if (full.includes('L')) paths.push(full);
            });
    });
    return paths;
}

// ============================================================================
// CHECK ANSWER
// ============================================================================
function checkAnswer(opt, clickedBtn) {
    if (isAnswered) return;

    if (opt.isCorrect) {
        isAnswered = true;
        // 10 punts, 2 menys per cada error (js/punts.js). Excepció declarada: si l'alumne
        // ha obert la gràfica com a ajuda, la meitat.
        const errors = MAX_INTENTS - attemptsLeft;
        let pts = puntsAmbErrors(errors);
        if (graphRevealed) pts = Math.floor(pts / 2);
        pts = validaPunts(pts).punts;
        score += pts;

        clickedBtn.classList.add('correct');
        _disableAll();
        answerHistory.push({ type: challengeData.type, correct: true, errors, pointsEarned: pts });
        resultats.push(Math.min(errors + 1, 3));
        _renderFeedback(opt, false);
        _acabaPregunta(pts, true);
    } else {
        attemptsLeft--;
        clickedBtn.classList.add('wrong');
        // [ROUND 5 — attDisplay eliminat]
        answerHistory.push({ type: challengeData.type, correct: false, pointsEarned: 0 });

        const isLast = attemptsLeft <= 0;
        _renderFeedback(opt, isLast);

        if (isLast) {
            isAnswered = true;
            _disableAll();
            resultats.push(4);
            _acabaPregunta(0, false); // la solució es queda a la vista fins a «Següent»
        }
    }
}

function _renderFeedback(opt, showSolution) {
    const fc = els.feedback;

    if (opt.isCorrect) {
        fc.innerHTML = `<strong class="feedback-correct">✓ ${opt.feedback}</strong>`;
        fc.style.opacity = '1';
        return;
    }

    fc.innerHTML = `<span class="feedback-wrong">${opt.feedback}</span>`;
    fc.style.opacity = '1';

    if (showSolution && challengeData?.solutionTex) {
        const row = document.createElement('div');
        row.className = 'solution-reveal';
        const label = document.createElement('span');
        label.className = 'solution-label';
        label.textContent = TEXTS.solutionWas;
        const formula = document.createElement('span');
        formula.className = 'solution-formula';
        katex.render(challengeData.solutionTex, formula, { throwOnError: false });
        row.appendChild(label);
        row.appendChild(formula);
        fc.appendChild(row);
    }
}

function _disableAll() {
    Array.from(els.options.querySelectorAll('.btn-option')).forEach(b => {
        b.style.pointerEvents = 'none';
    });
}

// Franja «Molt bé! +N punts» / «Intents esgotats» i botó «Següent», com a totes les
// activitats (js/seguent.js), a la columna de la pregunta
function _acabaPregunta(punts, encert) {
    mostraSeguent({
        punts,
        encert,
        ultima: currentQ + 1 >= TOTAL_Q,
        lloc: document.querySelector('.game-left') || undefined,
        onSeguent: _next,
    });
}

function _next() {
    currentQ++;
    if (currentQ >= TOTAL_Q) _showSummary();
    else buildLevel();
}

// ============================================================================
// RESUM FINAL
// ============================================================================
function _showSummary() {
    els.gameScreen.style.display = 'none';

    const maxScore = TOTAL_Q * PUNTS_MAX;
    const firstTry = answerHistory.filter(h => h.correct && h.errors === 0).length;
    const retried = answerHistory.filter(h => h.correct && h.errors > 0).length;
    const failed = TOTAL_Q - firstTry - retried; // preguntes sense resoldre (no intents fallats)
    const pct = Math.round((score / maxScore) * 100);

    // La nota, com a totes les activitats: un decimal i «/ 10»
    const scoreOver10 = ((score / maxScore) * 10).toFixed(1).replace('.', ',') + ' / 10';

    const trophy = pct >= 90 ? '🌟' : pct >= 70 ? '😊' : pct >= 50 ? '🙂' : '💪';

    const byType = {};
    answerHistory
        .filter(h => !h.correct)
        .forEach(h => {
            byType[h.type] = (byType[h.type] || 0) + 1;
        });
    const sortedErrors = Object.entries(byType).sort((a, b) => b[1] - a[1]);

    let errorsHTML;
    if (sortedErrors.length > 0) {
        errorsHTML =
            `<div class="summary-errors-title">${TEXTS.summaryErrTitle}</div>
        <div class="summary-errors-list">` +
            sortedErrors
                .map(
                    ([type, count]) => `
            <div class="summary-error-item">
                <div class="summary-error-header">
                    <span class="summary-error-type">${TEXTS.errorTypeLabels[type] || type}</span>
                    <span class="summary-error-count">${count === 1 ? TEXTS.summaryErrOnce : TEXTS.summaryErrTimes(count)}</span>
                </div>
            </div>`
                )
                .join('') +
            `</div>`;
    } else {
        errorsHTML = `<div class="summary-no-errors">${TEXTS.summaryNoErrors(trophy)}</div>`;
    }

    els.summaryScreen.innerHTML = `
        <div class="summary-score">
            <span class="summary-score-label">${TEXTS.summaryScoreLabel}</span>
            <span class="summary-score-value">${scoreOver10}</span>
        </div>
        <div class="summary-stats">
            <div class="summary-stat summary-stat--ok">
                <span class="summary-stat-num">${firstTry}</span>
                <span class="summary-stat-desc">${TEXTS.summaryFirstTry}</span>
            </div>
            <div class="summary-stat summary-stat--warn">
                <span class="summary-stat-num">${retried}</span>
                <span class="summary-stat-desc">${TEXTS.summarySecondTry}</span>
            </div>
            <div class="summary-stat summary-stat--err">
                <span class="summary-stat-num">${failed}</span>
                <span class="summary-stat-desc">${TEXTS.summaryFailed}</span>
            </div>
        </div>
        ${errorsHTML}
        ${FixedSessions ? '' : '<button class="summary-continue-btn" id="btn-copiar">Copiar codi</button>'}
        <button class="summary-continue-btn" id="btn-restart">${TEXTS.summaryRestartBtn}</button>
    `;
    els.summaryScreen.style.display = 'block';

    // Codi de verificació (v2, 'AS'): un sol cop, en acabar; la icona i «Copiar codi» mostren sempre aquest
    if (!FixedSessions) {
        codiFinal = generaCodi({
            exCode: 'AS',
            dif: GAME_LEVEL,
            sessions: 1,
            questions: TOTAL_Q,
            nota10: (score / maxScore) * 10,
            resultats,
        });
        avisaCodiLlest();
        document.getElementById('btn-copiar').addEventListener('click', obreFinestraCodi);
    }

    document.getElementById('btn-restart').addEventListener('click', () => {
        currentQ = 0;
        score = 0;
        answerHistory = [];
        resultats = [];
        codiFinal = null;
        avisaCodiLlest(false);
        els.summaryScreen.style.display = 'none';
        els.gameScreen.style.display = 'flex';
        buildLevel();
    });
}

// ============================================================================
// INICI
// ============================================================================
window.addEventListener('DOMContentLoaded', () => {
    // Icona «Codi» de dalt a la dreta (en sessions fixes no hi ha codi)
    if (!FixedSessions) {
        posaIconaCodi(() => (codiFinal ? { codi: codiFinal } : { falten: TOTAL_Q - resultats.length }));
    }
    if (els.levelDisplay) {
        els.levelDisplay.textContent = TEXTS.levelNames[GAME_LEVEL] || '';
    }
    els.gameScreen.style.display = 'flex';
    buildLevel();
});
