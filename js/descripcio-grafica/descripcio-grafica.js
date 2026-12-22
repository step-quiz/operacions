/**
 * js/descripcio-grafica/descripcio-grafica.js
 * Controlador DOM per a l'activitat "Descripció d'una gràfica".
 *
 * Flux per funció:
 *   1. SIGN  → pregunta sobre el signe de f(x)
 *   2. MONO  → pregunta sobre la monotonia
 *   3. CONC  → pregunta sobre la concavitat  (només si spec.hasConcavity)
 *
 * El comptador mostra "Funció X de Y" ja que el total de preguntes
 * varia (2 o 3) segons la família de funció generada.
 *
 * URL params:
 *   ?nivell=1|2|3        (per defecte 1)
 *   ?preguntes=N         (nombre de funcions; per defecte 4)
 *   ?fixed=A|B|C         (gestionat per js/fixed-sessions.js)
 */

import { FixedSessions } from '../fixed-sessions.js';
import { FunctionEngine } from './function-engine.js';
import { QuestionBank } from './question-bank.js';
import { SvgRenderer } from './svg-renderer.js';
import { getClampedInt } from '../utils.js';
import { mostraSeguent } from '../seguent.js'; // la franja del final de pregunta amb «Següent»

(function () {
    'use strict';

    const _p = new URLSearchParams(window.location.search);
    let currentLevel = getClampedInt(_p, 'nivell', 1, 1, 3);
    const TOTAL_ROUNDS = getClampedInt(_p, 'preguntes', 4, 2, Infinity);

    // Ordre de les fases per funció
    const PHASES = ['SIGN', 'MONO', 'CONC'];

    let currentRound = 0;
    let currentPhaseIdx = 0;
    let currentSpec = null;
    let showColoredGraphs = true; // preferència de l'usuari

    const els = {
        gameScreen: document.getElementById('game-screen'),
        summary: document.getElementById('session-summary'),
        fxDisplay: document.getElementById('fx-display'),
        options: document.getElementById('options-container'),
        feedback: document.getElementById('missatge-feedback'),
        lvlDisplay: document.getElementById('lvl-display'),
        badge: document.getElementById('q-badge'),
        label: document.getElementById('q-label'),
        graphCanvas: document.getElementById('graph-canvas'),
        graphLegend: document.getElementById('graph-legend'),
    };

    // ------------------------------------------------------------------ //
    //  NOVA FUNCIÓ
    // ------------------------------------------------------------------ //
    function buildFunction() {
        // Sessions fixes: llavor pròpia per a cada funció (nivell, ronda)
        FixedSessions?.seed(`n${currentLevel}-r${currentRound}`);
        currentSpec = FunctionEngine.generateFunction(currentLevel);
        currentPhaseIdx = 0;
        els.graphCanvas.innerHTML = SvgRenderer.renderFuncSVG(currentSpec);
        buildQuestion();
    }

    // ------------------------------------------------------------------ //
    //  NOVA PREGUNTA
    // ------------------------------------------------------------------ //
    function buildQuestion() {
        FixedSessions?.seed(`n${currentLevel}-r${currentRound}-p${currentPhaseIdx}`);
        // Restaura la gràfica negra (pot venir d'un estat acolorit)
        if (currentSpec) {
            els.graphCanvas.innerHTML = SvgRenderer.renderFuncSVG(currentSpec);
        }
        _amagaLlegenda(); // amaga la llegenda si quedava visible
        els.feedback.style.opacity = '0';
        els.feedback.innerHTML = '';
        els.lvlDisplay.textContent = `Funció ${currentRound + 1} de ${TOTAL_ROUNDS}`;

        const phase = PHASES[currentPhaseIdx];
        let q;
        if (phase === 'SIGN') q = QuestionBank.generateSignQ(currentSpec);
        else if (phase === 'MONO') q = QuestionBank.generateMonoQ(currentSpec);
        else q = QuestionBank.generateConcQ(currentSpec);

        els.badge.textContent = q.badge;
        els.label.textContent = q.label;
        katex.render(currentSpec.latex, els.fxDisplay, { throwOnError: false, displayMode: true });

        els.options.innerHTML = '';
        q.options.forEach((opt, idx) => {
            const btn = document.createElement('button');
            btn.className = 'btn-option';
            btn.style.animationDelay = `${idx * 55}ms`;
            btn.textContent = opt.text;
            btn.addEventListener('click', () => checkAnswer(opt, btn));
            els.options.appendChild(btn);
        });
    }

    // ------------------------------------------------------------------ //
    //  COMPROVACIÓ DE RESPOSTA
    // ------------------------------------------------------------------ //
    function checkAnswer(opt, btn) {
        if (btn.classList.contains('correct') || btn.classList.contains('wrong')) return;

        if (opt.isCorrect) {
            btn.classList.add('correct');
            _disableAll();
            els.feedback.innerHTML = '<span class="feedback-correct">✓ Correcte!</span>';
            els.feedback.style.opacity = '1';

            const phase = PHASES[currentPhaseIdx];
            const advance = () => {
                _amagaLlegenda();
                const nextIdx = _nextPhaseIdx(currentPhaseIdx);
                if (nextIdx !== null) {
                    currentPhaseIdx = nextIdx;
                    buildQuestion();
                } else {
                    currentRound++;
                    if (currentRound >= TOTAL_ROUNDS) _showSummary();
                    else buildFunction();
                }
            };

            if (showColoredGraphs) {
                // Petit delay per veure el botó verd, llavors mostra la gràfica acolorida
                setTimeout(() => {
                    const { svg, legend } = SvgRenderer.renderFuncSVGColored(currentSpec, phase);
                    els.graphCanvas.innerHTML = svg;
                    // Llegenda HTML sota el gràfic (mai tapa la corba)
                    els.graphLegend.innerHTML = legend
                        .map(e => `<span class="legend-pill" style="--pill-color:${e.color}">${e.label}</span>`)
                        .join('');
                    els.graphLegend.style.display = 'flex';
                    _acabaPregunta(advance);
                }, 400);
            } else {
                _acabaPregunta(advance);
            }
        } else {
            btn.classList.add('wrong');
            els.feedback.innerHTML = 'Revisa la gràfica i torna-ho a intentar.';
            els.feedback.style.opacity = '1';
        }
    }

    // ------------------------------------------------------------------ //
    //  FINAL DE CADA PREGUNTA: franja «Molt bé!» i botó «Següent», com a
    //  totes les activitats (js/seguent.js). Mai no es passa de pregunta sol:
    //  l'alumne (o el docent) té tot el temps per mirar la gràfica.
    // ------------------------------------------------------------------ //
    function _acabaPregunta(advance) {
        const ultima = _nextPhaseIdx(currentPhaseIdx) === null && currentRound + 1 >= TOTAL_ROUNDS;
        mostraSeguent({
            punts: null, // aquesta activitat no compta punts
            ultima,
            lloc: document.querySelector('.game-left') || undefined,
            onSeguent: advance,
        });
    }

    function _amagaLlegenda() {
        if (els.graphLegend) {
            els.graphLegend.style.display = 'none';
            els.graphLegend.innerHTML = '';
        }
    }

    /** Retorna l'índex de la següent fase, o null si s'ha acabat la funció. */
    function _nextPhaseIdx(idx) {
        const next = idx + 1;
        if (next >= PHASES.length) return null;
        // Saltar CONC si la funció no té concavitat
        if (PHASES[next] === 'CONC' && !currentSpec.hasConcavity) return null;
        return next;
    }

    function _disableAll() {
        els.options.querySelectorAll('.btn-option').forEach(b => {
            b.style.pointerEvents = 'none';
        });
    }

    // ------------------------------------------------------------------ //
    //  PANTALLA FINAL
    // ------------------------------------------------------------------ //
    function _showSummary() {
        els.gameScreen.style.display = 'none';
        els.summary.innerHTML = `
            <div class="end-emoji">🎉</div>
            <div class="end-title">Molt bé!</div>
            <div class="end-sub">Has completat totes les preguntes.</div>
            <button class="summary-continue-btn" id="btn-restart">Torna a jugar</button>`;
        els.summary.style.display = 'flex';
        document.getElementById('btn-restart').addEventListener('click', () => {
            currentRound = 0;
            currentPhaseIdx = 0;
            currentSpec = null;
            _amagaLlegenda();
            els.summary.style.display = 'none';
            els.gameScreen.style.display = 'flex';
            buildFunction();
        });
    }

    // ------------------------------------------------------------------ //
    //  CONFIGURACIÓ — cridat des del botó onclick del HTML
    // ------------------------------------------------------------------ //
    window.toggleColoredGraphs = function () {
        showColoredGraphs = !showColoredGraphs;
        const btn = document.getElementById('btn-colored');
        if (btn) btn.className = 'colored-toggle' + (showColoredGraphs ? ' active' : '');
    };

    // ------------------------------------------------------------------ //
    //  CANVI DE NIVELL (cridat des dels botons onclick del HTML)
    // ------------------------------------------------------------------ //
    window.setLevel = function (n) {
        currentLevel = n;
        [1, 2, 3].forEach(i => {
            const b = document.getElementById(`lvl-btn-${i}`);
            if (b) b.className = 'lvl-btn' + (i === n ? ' active' : '');
        });
        currentRound = 0;
        currentPhaseIdx = 0;
        currentSpec = null;
        _amagaLlegenda();
        buildFunction();
    };

    // ------------------------------------------------------------------ //
    //  INICI
    // ------------------------------------------------------------------ //
    window.addEventListener('DOMContentLoaded', () => {
        [1, 2, 3].forEach(i => {
            const b = document.getElementById(`lvl-btn-${i}`);
            if (b) b.className = 'lvl-btn' + (i === currentLevel ? ' active' : '');
        });
        els.gameScreen.style.display = 'flex';
        buildFunction();
    });
})();
