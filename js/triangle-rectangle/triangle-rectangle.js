/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/triangle-rectangle/triangle-rectangle.js
 * ROL: Lògica específica del joc "Triangle Rectangle — Teorema de Pitàgores".
 * DEPENDÈNCIES: js/game-core.js (estat global, startGame, endSession,
 *               acabaPregunta, puntsDeLaPregunta, recordAnswerToHistory,
 *               recordResult, sessionScore, currentSession, currentOperation,
 *               attemptsLeft, isTransitioning)
 *
 * CONVENCIÓ DEL TRIANGLE (les claus internes dels problemes):
 *   a = hipotenusa  ·  b = catet vertical  ·  c = catet horitzontal  ·  Pitàgores: b² + c² = a²
 *   L'angle recte, a baix a l'esquerra. Les LLETRES que veu l'alumne depenen de ?hipotenusa= (decisió 34, la
 *   mateixa opció que la resolució pas a pas): per defecte a, b, c com les claus; amb hipotenusa=c, la
 *   hipotenusa es diu c i els catets a (vertical) i b (horitzontal). Cada vèrtex porta la majúscula del costat
 *   oposat (l'angle recte, la de la hipotenusa).
 * ENLLAÇ: «Mira com es resol» (#mira-com) porta a resolucio.html?activitat=triangle-rectangle amb el nivell del
 *   problema (1 la hipotenusa, 2 un catet, 3 si hi ha alguna arrel) i la mateixa opció de les lletres.
 * ============================================================================
 */

import { MAX_INTENTS, TOTAL_OPERATIONS, TOTAL_SESSIONS } from '../config.js';
import {
    state,
    injectSharedHTML,
    recordAnswerToHistory,
    recordResult,
    startGame,
    validateConfig,
    acabaPregunta,
    puntsDeLaPregunta,
} from '../game-core.js';

// Colors del tema (css/temes.css) i d'estat (css/tokens.css) per al dibuix: un canvas o un atribut
// SVG no entenen var(--x), i així la figura té sempre el mateix color que el text de la pàgina.
const token = nom => getComputedStyle(document.documentElement).getPropertyValue(nom).trim();
// Aquest fitxer és un mòdul ES: les seves funcions no són globals. Exposem a
// window només les que es criden des de fora: game-core.js (buildLevel) i els onclick de l'HTML.
// Les crides internes fan servir window.buildLevel() perquè les sessions fixes
// (js/fixed-sessions.js) hi puguin afegir la llavor de cada pregunta.
Object.assign(window, { buildLevel, toggleHelp });

/* ── CONFIGURACIÓ DEL JOC ───────────────────────────────────────────────── */

/* ── PROBLEMES ──────────────────────────────────────────────────────────── */
/*
 * Cada problema té:
 *   find   : 'a' | 'b' | 'c'  — valor a trobar
 *   given  : { a?, b?, c? }   — valors coneguts (strings)
 *   answer : string            — resposta correcta
 *   distractors : [string x3]  — opcions incorrectes
 *   hint   : string            — pas a pas per a l'ajuda
 */
const PROBLEMS = [
    /* ── Troba la hipotenusa (a = √(b²+c²)) ────────────────────────────── */
    {
        id: 0,
        find: 'a',
        given: { b: '3', c: '4' },
        answer: '5',
        distractors: ['7', '√7', '2√2'],
        hint: 'a = √(3² + 4²) = √(9 + 16) = √25 = 5',
    },
    {
        id: 1,
        find: 'a',
        given: { b: '5', c: '12' },
        answer: '13',
        distractors: ['17', '11', '√119'],
        hint: 'a = √(5² + 12²) = √(25 + 144) = √169 = 13',
    },
    {
        id: 2,
        find: 'a',
        given: { b: '6', c: '8' },
        answer: '10',
        distractors: ['14', '√28', '7'],
        hint: 'a = √(6² + 8²) = √(36 + 64) = √100 = 10',
    },
    {
        id: 3,
        find: 'a',
        given: { b: '1', c: '1' },
        answer: '√2',
        distractors: ['2', '√3', '1'],
        hint: 'a = √(1² + 1²) = √(1 + 1) = √2',
    },
    {
        id: 4,
        find: 'a',
        given: { b: '1', c: '2' },
        answer: '√5',
        distractors: ['3', '√3', '√7'],
        hint: 'a = √(1² + 2²) = √(1 + 4) = √5',
    },
    {
        id: 5,
        find: 'a',
        given: { b: '2', c: '2' },
        answer: '2√2',
        distractors: ['4', '√6', '2√3'],
        hint: 'a = √(2² + 2²) = √(4 + 4) = √8 = 2√2',
    },
    {
        id: 6,
        find: 'a',
        given: { b: '8', c: '15' },
        answer: '17',
        distractors: ['23', '16', '√161'],
        hint: 'a = √(8² + 15²) = √(64 + 225) = √289 = 17',
    },
    {
        id: 7,
        find: 'a',
        given: { b: '3', c: '3' },
        answer: '3√2',
        distractors: ['6', '√15', '9'],
        hint: 'a = √(3² + 3²) = √(9 + 9) = √18 = 3√2',
    },
    {
        id: 8,
        find: 'a',
        given: { b: '7', c: '24' },
        answer: '25',
        distractors: ['31', '√527', '24'],
        hint: 'a = √(7² + 24²) = √(49 + 576) = √625 = 25',
    },

    /* ── Troba el catet b (b = √(a²−c²)) ───────────────────────────────── */
    {
        id: 9,
        find: 'b',
        given: { a: '5', c: '4' },
        answer: '3',
        distractors: ['1', '√41', '6'],
        hint: 'b = √(a² − c²) = √(25 − 16) = √9 = 3',
    },
    {
        id: 10,
        find: 'b',
        given: { a: '13', c: '12' },
        answer: '5',
        distractors: ['1', '7', '√119'],
        hint: 'b = √(a² − c²) = √(169 − 144) = √25 = 5',
    },
    {
        id: 11,
        find: 'b',
        given: { a: '10', c: '6' },
        answer: '8',
        distractors: ['4', '√164', '√136'],
        hint: 'b = √(a² − c²) = √(100 − 36) = √64 = 8',
    },
    {
        id: 12,
        find: 'b',
        given: { a: '√2', c: '1' },
        answer: '1',
        distractors: ['√3', '2', '√5'],
        hint: 'b = √(a² − c²) = √(2 − 1) = √1 = 1',
    },
    {
        id: 13,
        find: 'b',
        given: { a: '√5', c: '1' },
        answer: '2',
        distractors: ['4', '√6', '√3'],
        hint: 'b = √(a² − c²) = √(5 − 1) = √4 = 2',
    },
    {
        id: 14,
        find: 'b',
        given: { a: '17', c: '8' },
        answer: '15',
        distractors: ['9', '7', '√353'],
        hint: 'b = √(a² − c²) = √(289 − 64) = √225 = 15',
    },

    /* ── Troba el catet c (c = √(a²−b²)) ───────────────────────────────── */
    {
        id: 15,
        find: 'c',
        given: { a: '5', b: '3' },
        answer: '4',
        distractors: ['2', '√34', '6'],
        hint: 'c = √(a² − b²) = √(25 − 9) = √16 = 4',
    },
    {
        id: 16,
        find: 'c',
        given: { a: '13', b: '5' },
        answer: '12',
        distractors: ['8', '√194', '10'],
        hint: 'c = √(a² − b²) = √(169 − 25) = √144 = 12',
    },
    {
        id: 17,
        find: 'c',
        given: { a: '15', b: '9' },
        answer: '12',
        distractors: ['6', '√306', '10'],
        hint: 'c = √(a² − b²) = √(225 − 81) = √144 = 12',
    },
    {
        id: 18,
        find: 'c',
        given: { a: '25', b: '7' },
        answer: '24',
        distractors: ['18', '26', '23'],
        hint: 'c = √(a² − b²) = √(625 − 49) = √576 = 24',
    },
    {
        id: 19,
        find: 'c',
        given: { a: '√8', b: '2' },
        answer: '2',
        distractors: ['4', '√12', '√6'],
        hint: 'c = √(a² − b²) = √(8 − 4) = √4 = 2',
    },
];

/* ── LES LLETRES DELS COSTATS (?hipotenusa=c, decisió 34) ───────────────── */
// clau interna → lletra que veu l'alumne (a hipotenusa, b vertical, c horitzontal)
const HIPOTENUSA_C = new URLSearchParams(location.search).get('hipotenusa') === 'c';
const LLETRA = HIPOTENUSA_C ? { a: 'c', b: 'a', c: 'b' } : { a: 'a', b: 'b', c: 'c' };

/* ── ESTAT ESPECÍFIC D'AQUEST JOC ───────────────────────────────────────── */
let deck = [];
let deckPos = 0;
let isPenalizing = false;
let currentProblem = null;

/* ── CACHE DOM ──────────────────────────────────────────────────────────── */
const els = {
    body: document.body,
    sessionDisplay: document.getElementById('session-display'),
    lvlDisplay: document.getElementById('lvl-display'),
    scoreDisplay: document.getElementById('score-display'),
    attemptsDisplay: document.getElementById('attempts-display'),
    problemBox: document.getElementById('problem-box'),
    triangleSvg: document.getElementById('triangle-svg'),
    resolutionPanel: document.getElementById('resolution-panel'),
    stepInstruction: document.getElementById('step-instruction'),
    helpBtn: document.getElementById('btn-help'),
    helpPanel: document.getElementById('help-panel'),
    stepValue: document.getElementById('step-value'),
    valueButtons: document.getElementById('value-buttons'),
    miraCom: document.getElementById('mira-com'), // «Mira com es resol» (resolucio.html)
};

/* ── UTILITATS NUMÈRIQUES ───────────────────────────────────────────────── */
/**
 * Avalua un string de valor matemàtic a un número.
 * Accepta: '5', '√2', '2√3', '3√2', etc.
 */
function evalVal(s) {
    if (s == null || s === '') return 0;
    // Format n√m  o  √m
    const m = String(s).match(/^(\d*\.?\d*)√(\d+)$/);
    if (m) {
        const coef = m[1] !== '' ? parseFloat(m[1]) : 1;
        return coef * Math.sqrt(parseInt(m[2], 10));
    }
    return parseFloat(s);
}

/**
 * Formata un número com a string matemàtic llegible.
 * Retorna: '5', '√2', '3√2', '2√5', etc.
 */
function formatVal(n) {
    if (!isFinite(n) || n <= 0) return null;
    // Enter exacte?
    const ri = Math.round(n);
    if (Math.abs(ri - n) < 0.001 && ri > 0) return String(ri);
    // Forma k√m (k enter 1..20, m enter 2..300)?
    for (let k = 1; k <= 20; k++) {
        const m = (n * n) / (k * k);
        const mR = Math.round(m);
        if (Math.abs(mR - m) < 0.001 && mR >= 2 && mR <= 300) {
            if (Math.abs(k * Math.sqrt(mR) - n) < 0.001) {
                return k === 1 ? `√${mR}` : `${k}√${mR}`;
            }
        }
    }
    // Decimal amb 1 xifra
    return n.toFixed(1);
}

/**
 * Genera dinàmicament 3 distractors intel·ligents per a un problema:
 *   A (sempre)   — fórmula errònia (suma↔resta invertida)
 *   B (40%)      — la solució al quadrat
 *   C (40%)      — suma catets (si cerquem hipotenusa) o
 *                  hipotenusa − catet conegut (si cerquem un catet)
 * Els buits restants s'omplen amb els distractors originals del problema
 * i, si cal, amb variacions numèriques simples.
 */
function generateDistractors(p) {
    const ans = evalVal(p.answer);
    const chosen = []; // strings ja triats

    // Afegeix un valor si és vàlid, diferent de la resposta i no duplicat
    function add(val) {
        if (val == null) return false;
        const s = String(val);
        const n = evalVal(s);
        if (!isFinite(n) || n <= 0) return false;
        if (Math.abs(n - ans) < 0.001) return false; // igual a la resposta
        if (chosen.some(c => Math.abs(evalVal(c) - n) < 0.001)) return false; // duplicat
        chosen.push(s);
        return true;
    }

    // ── A. Fórmula errònia (sempre present) ──────────────────────────────
    let dA = null;
    if (p.find === 'a') {
        // Calien b²+c²; en canvi: √(max²−min²)
        const bN = evalVal(p.given.b),
            cN = evalVal(p.given.c);
        const diff = Math.abs(bN * bN - cN * cN);
        if (diff > 0.001) dA = formatVal(Math.sqrt(diff));
    } else {
        // Calia a²−x²; en canvi: √(a²+x²)
        const aN = evalVal(p.given.a);
        const xN = p.find === 'b' ? evalVal(p.given.c) : evalVal(p.given.b);
        dA = formatVal(Math.sqrt(aN * aN + xN * xN));
    }
    if (!add(dA)) add(p.distractors[0]); // fallback si dA = 0 o coincideix

    // ── B. Solució al quadrat (40%) ───────────────────────────────────────
    if (Math.random() < 0.4) {
        add(formatVal(ans * ans));
    }

    // ── C. Suma catets / Resta hipotenusa−catet (40%) ─────────────────────
    if (Math.random() < 0.4) {
        let dC;
        if (p.find === 'a') {
            dC = formatVal(evalVal(p.given.b) + evalVal(p.given.c));
        } else if (p.find === 'b') {
            dC = formatVal(evalVal(p.given.a) - evalVal(p.given.c));
        } else {
            dC = formatVal(evalVal(p.given.a) - evalVal(p.given.b));
        }
        add(dC);
    }

    // ── Farcit amb distractors originals ─────────────────────────────────
    for (const d of p.distractors) {
        if (chosen.length >= 3) break;
        add(d);
    }

    // ── Farcit amb variacions numèriques si encara en falten ─────────────
    const extras = [ans + 2, ans + 4, ans - 2, ans * 2, ans + 6, ans + 1];
    for (const e of extras) {
        if (chosen.length >= 3) break;
        add(formatVal(e));
    }

    return chosen.slice(0, 3);
}

/**
 * Retorna les dimensions numèriques dels dos catets (aN, bN).
 * Independentment de quin sigui el valor desconegut.
 */
function getTriangleDimensions(p) {
    let bN, cN;
    if (p.find === 'a') {
        // Coneixem els dos catets
        bN = evalVal(p.given.b);
        cN = evalVal(p.given.c);
    } else if (p.find === 'b') {
        // Coneixem la hipotenusa i el catet c; calculem b
        cN = evalVal(p.given.c);
        const aN = evalVal(p.given.a);
        bN = Math.sqrt(Math.max(0, aN * aN - cN * cN));
    } else {
        // find === 'c'
        // Coneixem la hipotenusa i el catet b; calculem c
        bN = evalVal(p.given.b);
        const aN = evalVal(p.given.a);
        cN = Math.sqrt(Math.max(0, aN * aN - bN * bN));
    }
    return { aN: bN || 1, bN: cN || 1 }; // aN=visual vertical (b), bN=visual horitzontal (c)
}

/* ── BARALLA I SELECCIÓ DE PROBLEMES ─────────────────────────────────────── */
function shuffleDeck() {
    deck = PROBLEMS.map((_, i) => i);
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    deckPos = 0;
}

function selectProblem() {
    if (deckPos >= deck.length) shuffleDeck();
    return PROBLEMS[deck[deckPos++]];
}

/* ── DIBUIX DEL TRIANGLE RECTANGLE SVG ─────────────────────────────────── */
/*
 * Convenció visual (claus internes; les lletres que es veuen, LLETRA):
 *   baix-esquerra = angle recte (marcador quadrat), vèrtex oposat a la hipotenusa a
 *   baix-dreta    = vèrtex oposat al catet vertical b
 *   dalt-esquerra = vèrtex oposat al catet horitzontal c
 *   Els noms locals de les variables (aN, bN, colA, colB, colC…) són els dels tres costats
 *   dibuixats: A el vertical, B l'horitzontal, C la hipotenusa.
 * El costat desconegut es mostra en color primari i amb línia discontínua.
 */
function drawRightTriangle(p) {
    const svg = els.triangleSvg;
    const { aN, bN } = getTriangleDimensions(p);

    // ── Escala per encabir al viewBox 240×195 (marges: 30 dalt/baix, 40 lat.)
    const MAX_W = 155,
        MAX_H = 120;
    const scaleW = MAX_W / bN;
    const scaleH = MAX_H / aN;
    const scale = Math.min(scaleW, scaleH);
    const bPx = bN * scale;
    const aPx = aN * scale;

    // ── Vèrtexs
    const AX = 38,
        AY = 162; // angle recte (baix-esq)
    const BX = AX + bPx,
        BY = AY; // baix-dret
    const CX = AX,
        CY = AY - aPx; // dalt-esq

    // ── Colors
    const COL_KNOWN = '#334155';
    const COL_UNKNOWN = token('--accent');
    const isAUnk = p.find === 'a'; // hipotenusa desconeguda
    const isBUnk = p.find === 'b'; // catet vertical desconegut
    const isCUnk = p.find === 'c'; // catet horitzontal desconegut

    const colA = isBUnk ? COL_UNKNOWN : COL_KNOWN; // costat vertical = b
    const colB = isCUnk ? COL_UNKNOWN : COL_KNOWN; // costat horitzontal = c
    const colC = isAUnk ? COL_UNKNOWN : COL_KNOWN; // hipotenusa = a

    const strokeA = `stroke="${colA}" stroke-width="2.5"${isBUnk ? ' stroke-dasharray="7,4"' : ''}`;
    const strokeB = `stroke="${colB}" stroke-width="2.5"${isCUnk ? ' stroke-dasharray="7,4"' : ''}`;
    const strokeC = `stroke="${colC}" stroke-width="2.5"${isAUnk ? ' stroke-dasharray="7,4"' : ''}`;

    // ── Etiquetes de valors
    const labelA = isBUnk ? '?' : p.given.b; // costat esquerre = b
    const labelB = isCUnk ? '?' : p.given.c; // costat baix = c
    const labelC = isAUnk ? '?' : p.given.a; // hipotenusa = a

    // ── Posicions d'etiquetes
    const midAY = (AY + CY) / 2; // mig costat a  → a l'esquerra
    const midBX = (AX + BX) / 2; // mig costat b  → a baix
    const midCX = (BX + CX) / 2; // mig hipotenusa
    const midCY = (BY + CY) / 2;

    // Offset perpendicular exterior de la hipotenusa
    const bcLen = Math.sqrt((CX - BX) ** 2 + (CY - BY) ** 2);
    const bcDX = (CX - BX) / bcLen;
    const bcDY = (CY - BY) / bcLen;
    // Girar 90° CCW (exterior del triangle)
    const perpDX = -bcDY;
    const perpDY = bcDX;
    const OFFSET_C = 16;
    const lCX = midCX + perpDX * OFFSET_C;
    const lCY = midCY + perpDY * OFFSET_C;

    // Marcador angle recte a A
    const SQ = 10;

    svg.innerHTML = `
        <!-- Ombra interior del triangle -->
        <polygon points="${AX},${AY} ${BX},${BY} ${CX},${CY}"
                 fill="${token('--accent-light')}" stroke="none" opacity="0.55"/>

        <!-- Costat a (AC, catet vertical) -->
        <line x1="${AX}" y1="${AY}" x2="${CX}" y2="${CY}" ${strokeA}/>

        <!-- Costat b (AB, catet horitzontal) -->
        <line x1="${AX}" y1="${AY}" x2="${BX}" y2="${BY}" ${strokeB}/>

        <!-- Costat c (BC, hipotenusa) -->
        <line x1="${BX}" y1="${BY}" x2="${CX}" y2="${CY}" ${strokeC}/>

        <!-- Marcador angle recte (quadradet a A) -->
        <path d="M ${AX},${AY - SQ} L ${AX + SQ},${AY - SQ} L ${AX + SQ},${AY}"
              fill="none" stroke="#64748b" stroke-width="1.5"/>

        <!-- Etiqueta costat a -->
        <text x="${AX - 12}" y="${midAY + 5}"
              fill="${colA}" font-size="14" font-weight="bold"
              font-family="Courier New, monospace" text-anchor="middle">${labelA}</text>

        <!-- Etiqueta costat b -->
        <text x="${midBX}" y="${AY + 19}"
              fill="${colB}" font-size="14" font-weight="bold"
              font-family="Courier New, monospace" text-anchor="middle">${labelB}</text>

        <!-- Etiqueta hipotenusa c -->
        <text x="${lCX}" y="${lCY + 5}"
              fill="${colC}" font-size="14" font-weight="bold"
              font-family="Courier New, monospace" text-anchor="middle">${labelC}</text>

        <!-- Noms de vèrtexs (subtils) -->
        <text x="${AX - 13}" y="${AY + 14}" fill="#94a3b8" font-size="10"
              font-family="sans-serif" text-anchor="middle">${LLETRA.a.toUpperCase()}</text>
        <text x="${BX + 10}" y="${AY + 6}" fill="#94a3b8" font-size="10"
              font-family="sans-serif" text-anchor="middle">${LLETRA.b.toUpperCase()}</text>
        <text x="${CX - 12}" y="${CY - 4}" fill="#94a3b8" font-size="10"
              font-family="sans-serif" text-anchor="middle">${LLETRA.c.toUpperCase()}</text>
    `;
}

/* ── CONSTRUIR UN NIVELL ─────────────────────────────────────────────────── */
function buildLevel() {
    state.attemptsLeft = MAX_INTENTS;
    isPenalizing = false;
    state.isTransitioning = false;

    currentProblem = selectProblem();

    drawRightTriangle(currentProblem);

    els.sessionDisplay.innerText = `Sessió ${state.currentSession + 1} de ${TOTAL_SESSIONS}`;
    els.lvlDisplay.innerText = `Problema ${state.currentOperation + 1} de ${TOTAL_OPERATIONS}`;
    els.scoreDisplay.innerText = `Punts: ${state.sessionScore}`;
    els.attemptsDisplay.innerText = `Intents: ${state.attemptsLeft}`;
    els.attemptsDisplay.className = 'attempts-counter';

    const findLabel = {
        a: `la hipotenusa <strong>${LLETRA.a}</strong>`,
        b: `el catet <strong>${LLETRA.b}</strong>`,
        c: `el catet <strong>${LLETRA.c}</strong>`,
    }[currentProblem.find];
    els.stepInstruction.innerHTML = `Quant val ${findLabel}?`;

    // «Mira com es resol»: el nivell de la resolució pas a pas (1 la hipotenusa, 2 un catet, 3 amb arrels)
    if (els.miraCom) {
        const p = currentProblem;
        const ambArrel = [p.answer, ...Object.values(p.given)].some(v => String(v).includes('√'));
        const nivell = ambArrel ? 3 : p.find === 'a' ? 1 : 2;
        els.miraCom.href = `resolucio.html?activitat=triangle-rectangle&nivell=${nivell}${HIPOTENUSA_C ? '&hipotenusa=c' : ''}`;
    }

    // Tanca l'ajuda
    els.helpPanel.innerHTML = '';
    els.helpPanel.classList.remove('visible');
    els.helpBtn.classList.remove('open');
    els.helpBtn.textContent = '💡 Ajuda';

    buildValueButtons();

    els.problemBox.style.display = 'flex';
    els.resolutionPanel.style.display = 'flex';
    els.stepValue.classList.add('active');
}

/* ── BOTONS DE VALOR (4 opcions múltiples barrejades) ───────────────────── */
function buildValueButtons() {
    const p = currentProblem;
    const options = [p.answer, ...generateDistractors(p)];

    // Fisher–Yates shuffle
    for (let i = options.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [options[i], options[j]] = [options[j], options[i]];
    }

    els.valueButtons.innerHTML = '';
    options.forEach(val => {
        const btn = document.createElement('button');
        btn.className = 'btn-value';
        btn.textContent = val;
        btn.setAttribute('aria-label', val);
        btn.onclick = () => checkValue(val, btn);
        els.valueButtons.appendChild(btn);
    });
}

/* ── COMPROVACIÓ DE RESPOSTA ─────────────────────────────────────────────── */
function checkValue(val, btn) {
    if (state.isTransitioning || isPenalizing || state.attemptsLeft <= 0) return;
    if (val !== currentProblem.answer) {
        penalize(btn);
        return;
    }
    els.stepValue.classList.remove('active');
    state.isTransitioning = true;
    _finishOp(puntsDeLaPregunta()); // 10 punts, 2 menys per cada error
}

/* ── PENALITZACIÓ (resposta incorrecta) ─────────────────────────────────── */
function penalize(btn) {
    if (isPenalizing || state.isTransitioning || state.attemptsLeft <= 0) return;
    isPenalizing = true;

    if (btn) {
        btn.classList.add('error-shake');
        setTimeout(() => btn.classList.remove('error-shake'), 400);
    }

    els.attemptsDisplay.classList.add('blink');
    setTimeout(() => {
        els.attemptsDisplay.classList.remove('blink');
        state.attemptsLeft--;
        els.attemptsDisplay.innerText = `Intents: ${state.attemptsLeft}`;
        els.attemptsDisplay.className = 'attempts-counter' + (state.attemptsLeft < 2 ? ' danger' : '');
        isPenalizing = false;
        if (state.attemptsLeft <= 0) {
            state.isTransitioning = true;
            els.stepValue.classList.remove('active');
            _finishOp(0);
        }
    }, 650);
}

/* ── FI D'OPERACIÓ ───────────────────────────────────────────────────────── */
function _finishOp(points) {
    const p = currentProblem;

    const labelMap = { a: `hipotenusa ${LLETRA.a}`, b: `catet ${LLETRA.b}`, c: `catet ${LLETRA.c}` };
    const dades = ['a', 'b', 'c']
        .map(k => [LLETRA[k], p.given[k] ?? '?'])
        .sort(([x], [y]) => x.localeCompare(y))
        .map(([l, v]) => `${l}=${v}`)
        .join(', ');
    recordAnswerToHistory(`${labelMap[p.find]} del triangle (${dades})`, p.answer, points > 0);
    recordResult(points > 0 ? Math.min(MAX_INTENTS - state.attemptsLeft + 1, 3) : 4);

    acabaPregunta(points);
}

/* ── AJUDA (pistes pas a pas) ────────────────────────────────────────────── */
function toggleHelp() {
    const isOpen = els.helpPanel.classList.contains('visible');
    if (isOpen) {
        els.helpPanel.classList.remove('visible');
        els.helpBtn.classList.remove('open');
        els.helpBtn.textContent = '💡 Ajuda';
    } else {
        els.helpPanel.innerHTML = buildHints(currentProblem);
        els.helpPanel.classList.add('visible');
        els.helpBtn.classList.add('open');
        els.helpBtn.textContent = '✖ Tanca';
    }
}

function buildHints(p) {
    const [A, B, C] = [LLETRA.a, LLETRA.b, LLETRA.c];
    const formulaMap = {
        a: `${A} = √(${B}² + ${C}²)`,
        b: `${B} = √(${A}² − ${C}²)`,
        c: `${C} = √(${A}² − ${B}²)`,
    };
    const reasonMap = {
        a: 'Coneixes els dos catets: troba la hipotenusa.',
        b: 'Coneixes la hipotenusa i un catet: aïlla el catet desconegut.',
        c: 'Coneixes la hipotenusa i un catet: aïlla el catet desconegut.',
    };

    const hints = [
        {
            badge: '1r 🏆',
            badgeClass: 'badge-best',
            best: true,
            icon: '📐',
            name: 'Teorema de Pitàgores',
            formula: formulaMap[p.find],
            reason: reasonMap[p.find],
        },
    ];

    return hints
        .map(
            h => `
        <div class="hint-item${h.best ? ' hint-best' : ''}">
            <div class="hint-left">
                <span class="hint-badge ${h.badgeClass}">${h.badge}</span>
                <span class="hint-icon">${h.icon}</span>
            </div>
            <div class="hint-body">
                <span class="hint-name">${h.name}</span>
                <span class="hint-formula">${h.formula}</span>
                <span class="hint-reason">${h.reason}</span>
            </div>
        </div>`
        )
        .join('');
}

/* ── INICIALITZACIÓ ──────────────────────────────────────────────────────── */
function initGame() {
    shuffleDeck();
    injectSharedHTML();
    validateConfig();
    startGame();
}

// Arrencada (abans era un <script> inline a l'HTML, però un mòdul s'executa
// quan la pàgina ja s'ha carregat i aquell script hauria anat abans)
initGame();
