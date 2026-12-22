/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/grafica-funcio-i-derivada/grafica-funcio-i-derivada.js
 * ROL: Joc «La funció i la seva derivada» (grafica-funcio-i-derivada.html). Abans era dins de l'HTML.
 *      Les preguntes i les afirmacions són a preguntes.js (mòdul pur, amb tests).
 * DEPENDÈNCIES: Mòdul ES (<script type="module">). Importa fixed-sessions.js, seguent.js, punts.js i preguntes.js.
 * ============================================================================
 */

import { FixedSessions } from '../fixed-sessions.js';
import { mostraSeguent } from '../seguent.js'; // la franja del final de pregunta amb «Següent»
import { PUNTS_MAX, puntsAmbErrors } from '../punts.js'; // 10 punts, 2 menys per error
import { fmt, novaPregunta, textAfirmacio } from './preguntes.js';

// Aquest fitxer és un mòdul ES: les seves funcions no són globals. Exposem a
// window només les que es criden des de fora: game-core.js (buildLevel…) i els onclick de l'HTML.
Object.assign(window, { setDifficulty, checkStep1, restartGame });

// ============================================================
// CONFIGURACIÓ
// ============================================================
const TOTAL_OPERATIONS = 5;
let difficultyLevel = 1; // 1, 2 o 3

let currentOperation = 0,
    puntsTotals = 0,
    errors = 0, // errors de la pregunta actual (els dos passos)
    isTransitioning = false,
    showLegend = false;
let currentProblem = { fOriginal: null, fDerivada: null, colorOriginal: '', colorDerivada: '' };
const _gfdCanvas = document.getElementById('graph-canvas');
const ctx = _gfdCanvas.getContext('2d');

// [FIX BUG3] Escalar el canvas per devicePixelRatio.
(function _applyDPR() {
    const dpr = window.devicePixelRatio || 1;
    _gfdCanvas.width = Math.round(600 * dpr);
    _gfdCanvas.height = Math.round(600 * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
})();

function setDifficulty(lvl, btn) {
    if (isTransitioning) return;
    difficultyLevel = lvl;
    document.querySelectorAll('.lvl-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    if (currentOperation >= TOTAL_OPERATIONS) restartGame();
    else buildLevel();
}

function generateProblem() {
    const { p, opcions } = novaPregunta(difficultyLevel);
    currentProblem.fOriginal = p.f;
    currentProblem.fDerivada = p.df;
    currentProblem.colorOriginal = Math.random() > 0.5 ? 'blue' : 'red';
    currentProblem.colorDerivada = currentProblem.colorOriginal === 'blue' ? 'red' : 'blue';

    // f(x) i f '(x) s'escriuen amb el color de la seva corba
    const ambColor = (text, color) => `<span style="color:var(--func-${color}); font-weight:bold;">${text}</span>`;
    const noms = {
        f: ambColor('f(x)', currentProblem.colorOriginal),
        df: ambColor("f&nbsp;'&nbsp;(x)", currentProblem.colorDerivada),
        dfA: x => ambColor(`f&nbsp;'&nbsp;(${fmt(x)})`, currentProblem.colorDerivada),
    };
    renderOptions(opcions.map(o => ({ label: textAfirmacio(o.afirmacio, noms), correct: o.certa })));
}

function renderOptions(opts) {
    const container = document.getElementById('justification-options');
    container.innerHTML = '';

    opts.forEach(o => {
        const b = document.createElement('button');
        b.className = 'btn-option btn-neutral';
        b.style.textAlign = 'left';
        b.innerHTML = o.label;

        b.onclick = () => {
            if (isTransitioning) return;

            if (o.correct) {
                isTransitioning = true;
                b.classList.add('correct-flash');
                const punts = puntsAmbErrors(errors);
                puntsTotals += punts;
                pintaPunts();
                // Franja «Molt bé! +8 punts» i botó «Següent», com a totes les activitats (js/seguent.js)
                mostraSeguent({
                    punts,
                    encert: true,
                    ultima: currentOperation + 1 >= TOTAL_OPERATIONS,
                    lloc: document.querySelector('.interaction-panel') || undefined,
                    onSeguent: () => {
                        currentOperation++;
                        if (currentOperation >= TOTAL_OPERATIONS) showEndScreen();
                        else buildLevel();
                    },
                });
            } else {
                comptaError(b);
            }
        };

        container.appendChild(b);
    });
}

/** Un error: 2 punts menys (js/punts.js). La mateixa opció només compta un cop. */
function comptaError(btn) {
    if (!btn.dataset.errada) errors++;
    btn.dataset.errada = '1';
    btn.classList.add('error-shake');
    setTimeout(() => btn.classList.remove('error-shake'), 300);
}

function pintaPunts() {
    document.getElementById('score-display').innerText = `Punts: ${puntsTotals}`;
}

function showEndScreen() {
    document.getElementById('game-screen').classList.add('hidden');
    document.getElementById('end-screen').classList.add('active');
    const maxim = TOTAL_OPERATIONS * PUNTS_MAX;
    const pct = puntsTotals / maxim;
    document.getElementById('end-emoji').textContent = pct === 1 ? '🏆' : pct >= 0.6 ? '🎉' : '💪';
    document.getElementById('end-score-text').innerHTML = `Has tret <strong>${puntsTotals} punts</strong> de ${maxim}.`;
}

function restartGame() {
    currentOperation = 0;
    puntsTotals = 0;
    pintaPunts();
    document.getElementById('game-screen').classList.remove('hidden');
    document.getElementById('end-screen').classList.remove('active');
    buildLevel();
}

function drawGrid() {
    ctx.clearRect(0, 0, 600, 600);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 600, 600);

    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    for (let i = -5; i <= 5; i++) {
        const p = (i + 5) * 60;
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, 600);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(600, p);
        ctx.stroke();
    }

    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(300, 0);
    ctx.lineTo(300, 600);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 300);
    ctx.lineTo(600, 300);
    ctx.stroke();

    ctx.font = '17px Segoe UI';
    ctx.fillStyle = '#1e293b';
    ctx.textAlign = 'center';

    for (let i = -5; i <= 5; i++) {
        if (i !== 0) {
            ctx.fillText(i, (i + 5) * 60, 320);
            ctx.fillText(i, 285, 600 - (i + 5) * 60 + 5);
        }
    }

    if (showLegend) {
        ctx.font = 'bold 20px Segoe UI';
        ctx.fillStyle = currentProblem.colorOriginal === 'blue' ? '#3b82f6' : '#ef4444';
        ctx.fillText('f(x)', 550, 40);

        ctx.fillStyle = currentProblem.colorDerivada === 'blue' ? '#3b82f6' : '#ef4444';
        ctx.fillText("f ' (x)", 550, 70);
    }
}

function drawFunction(fn, color) {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;

    let first = true;
    for (let px = 0; px <= 600; px++) {
        const x = -5 + px / 60;
        const y = fn(x);

        if (isFinite(y) && Math.abs(y) < 12) {
            const py = 300 - y * 60;
            if (first) {
                ctx.moveTo(px, py);
                first = false;
            } else {
                ctx.lineTo(px, py);
            }
        } else {
            first = true;
        }
    }
    ctx.stroke();
}

function buildLevel() {
    FixedSessions?.seed(`q${currentOperation}`); // sessions fixes
    isTransitioning = false;
    showLegend = false;
    errors = 0;

    // Reset visual dels botons del pas 1
    document.querySelectorAll('#step-1 .btn-option').forEach(btn => {
        btn.classList.remove('correct-flash', 'error-shake');
        delete btn.dataset.errada;
    });

    document.getElementById('step-1').classList.add('active');
    document.getElementById('step-2').classList.remove('active');

    generateProblem();
    drawGrid();

    drawFunction(
        currentProblem.colorOriginal === 'blue' ? currentProblem.fOriginal : currentProblem.fDerivada,
        '#3b82f6'
    );
    drawFunction(
        currentProblem.colorOriginal === 'red' ? currentProblem.fOriginal : currentProblem.fDerivada,
        '#ef4444'
    );

    document.getElementById('lvl-display').innerText = `Gràfica ${currentOperation + 1} de ${TOTAL_OPERATIONS}`;
}

function checkStep1(color, btn) {
    if (isTransitioning) return;

    if (color === currentProblem.colorOriginal) {
        isTransitioning = true;
        btn.classList.add('correct-flash');
        showLegend = true;

        setTimeout(() => {
            document.getElementById('step-1').classList.remove('active');
            document.getElementById('step-2').classList.add('active');

            drawGrid();
            drawFunction(
                currentProblem.colorOriginal === 'blue' ? currentProblem.fOriginal : currentProblem.fDerivada,
                '#3b82f6'
            );
            drawFunction(
                currentProblem.colorOriginal === 'red' ? currentProblem.fOriginal : currentProblem.fDerivada,
                '#ef4444'
            );

            isTransitioning = false;

            if (window.innerWidth >= 850) {
                document.getElementById('main-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }, 600);
    } else {
        comptaError(btn);
    }
}

buildLevel();
// Activa el parpelleig inicial als botons de nivell 2 i 3 quan la pàgina es carrega
window.addEventListener('load', () => {
    const btns = document.querySelectorAll('.lvl-btn');
    if (btns.length >= 3) {
        btns[0].classList.add('attention-shake'); // Botó Nivell 1
        btns[1].classList.add('attention-blink');
        btns[2].classList.add('attention-blink');
    }
});
