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
 * ADREÇA (la Maryam, tema «Teorema de Pitàgores»): ?nivell=1|2|3 només problemes d'aquell nivell, amb nombres nous
 *   (problemes.js); ?prova=nivell&escala=1,2,3&per=3 la prova de nivell (el mòdul genèric js/prova-nivell.js; sense
 *   escala vàlida, aquesta): s'atura a la primera pregunta que no surt bé, sense «Mira com es resol» ni «Ajuda».
 *   ?primera=1 (només amb la Maryam): «la primera activitat» del tema (primera.js).
 *   Un sol intent per pregunta amb la Maryam (?guia=): quatre opcions a la vista, un segon intent seria triar a l'atzar
 *   entre tres (decisió del David, 18/12/2026; APP_CONFIG.opcions, js/config.js).
 * PROBLEMES: problemes.js (purs).
 * ============================================================================
 */

import { MAX_INTENTS, TOTAL_SESSIONS, urlParams } from '../config.js';
import {
    state,
    injectSharedHTML,
    recordAnswerToHistory,
    recordResult,
    startGame,
    validateConfig,
    acabaPregunta,
    comptePreguntes,
    fixaResumFinal,
    puntsDeLaPregunta,
    resultatDeLaPregunta,
    preguntaResolta,
} from '../game-core.js';
import { MODE_GUIA, TESTIMONI, dadesRetorn, marcaPregunta } from '../guia.js';
import * as Prova from '../prova-nivell.js';
import * as Primera from './primera.js';
import {
    NIVELLS,
    PROBLEMS,
    distractorsDelMateixTipus,
    evalVal,
    generateDistractors,
    nivellDelProblema,
    problemaDeNivell,
} from './problemes.js';

// Colors del tema (css/temes.css) i d'estat (css/tokens.css) per al dibuix: un canvas o un atribut
// SVG no entenen var(--x), i així la figura té sempre el mateix color que el text de la pàgina.
const token = nom => getComputedStyle(document.documentElement).getPropertyValue(nom).trim();
// Aquest fitxer és un mòdul ES: les seves funcions no són globals. Exposem a
// window només les que es criden des de fora: game-core.js (buildLevel) i els onclick de l'HTML.
// Les crides internes fan servir window.buildLevel() perquè les sessions fixes
// (js/fixed-sessions.js) hi puguin afegir la llavor de cada pregunta.
Object.assign(window, { buildLevel, toggleHelp });

/* ── CONFIGURACIÓ DEL JOC ───────────────────────────────────────────────── */

/* ── LES LLETRES DELS COSTATS (?hipotenusa=c, decisió 34) ───────────────── */
// clau interna → lletra que veu l'alumne (a hipotenusa, b vertical, c horitzontal)
const HIPOTENUSA_C = new URLSearchParams(location.search).get('hipotenusa') === 'c';
const LLETRA = HIPOTENUSA_C ? { a: 'c', b: 'a', c: 'b' } : { a: 'a', b: 'b', c: 'c' };

/* ── ESTAT ESPECÍFIC D'AQUEST JOC ───────────────────────────────────────── */
let deck = [];
let deckPos = 0;
let isPenalizing = false;
let currentProblem = null;
let usats = new Set(); // ?nivell= i la prova: els problemes ja sortits en aquesta sessió

// ?nivell=1|2|3 (problemes.js) i ?prova=nivell (js/prova-nivell.js; per defecte, els tres nivells, 3 preguntes de cada)
const nivellUrl = NIVELLS.find(n => String(n) === urlParams.get('nivell')) || 0;
const PROVA = urlParams.get('prova') === 'nivell';
const ESCALA = PROVA
    ? Prova.escalaDe(urlParams, NIVELLS) || Prova.escalaDe(new URLSearchParams('escala=1,2,3&per=3'), NIVELLS)
    : null;
const PROVA_MARYAM = PROVA && MODE_GUIA && !!TESTIMONI;
// les adreces noves (?nivell=, la prova): sense, la pàgina fa exactament el de sempre
// ?primera=1: quin triangle toca ho decideix js/primera/pantalla.js; aquí es fa com sempre
const PRIMERA = MODE_GUIA && !!TESTIMONI && Primera.demanada(window.location.search);
const MARYAM = !!nivellUrl || PROVA || PRIMERA;
if (PROVA_MARYAM) document.body.classList.add('prova-maryam');
const provaLocal = []; // sense mode guia, les preguntes de la prova: { encert, intents, ajuda }
const fetesProva = () => (MODE_GUIA ? dadesRetorn().preguntes : provaLocal);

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
    if (state.currentOperation === 0) usats = new Set();
    if (PROVA) {
        // la posició de l'escala, les ben fetes fins ara (la segona ocasió la repeteix, js/prova-reserva.js)
        const posicio = Prova.posicio(fetesProva());
        marcaPregunta({ nivell: Prova.passDe(ESCALA, posicio) });
        return problemaDeNivell(Prova.nivellDe(ESCALA, posicio), usats, { arrelsSimples: MODE_GUIA });
    }
    // amb la Maryam, al nivell 3 només arrels que no es poden simplificar (P1, 19/12/2026)
    if (nivellUrl) return problemaDeNivell(nivellUrl, usats, { arrelsSimples: MODE_GUIA });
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
    posaProblema(selectProblem());
}

/**
 * Posa un problema a la pantalla. A la primera activitat, els primers passos poden sortir ja fets (`fets`, quants; o tots menys
 * els `meus` últims): el teorema, amb els nombres, i els càlculs; l'últim és triar la resposta.
 */
function posaProblema(problema, { fets = 0, meus = null } = {}) {
    state.attemptsLeft = MAX_INTENTS;
    isPenalizing = false;
    state.isTransitioning = false;

    currentProblem = problema;

    drawRightTriangle(currentProblem);

    els.sessionDisplay.innerText = `Sessió ${state.currentSession + 1} de ${TOTAL_SESSIONS}`;
    els.lvlDisplay.innerText = PRIMERA ? `Exercici ${Primera.compte()}` : `Problema ${comptePreguntes()}`;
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
    // La prova no mostra ni «Mira com es resol» ni «Ajuda» (la fórmula): la pregunta ja no diria què en sap
    if (els.miraCom) els.miraCom.style.display = PROVA || PRIMERA ? 'none' : '';
    if (els.helpBtn) els.helpBtn.style.display = PROVA || PRIMERA ? 'none' : '';
    if (els.miraCom && !PROVA) {
        const p = currentProblem;
        const nivell = nivellDelProblema(p);
        els.miraCom.href = `resolucio.html?activitat=triangle-rectangle&nivell=${nivell}${HIPOTENUSA_C ? '&hipotenusa=c' : ''}`;
    }

    // Tanca l'ajuda
    els.helpPanel.innerHTML = '';
    els.helpPanel.classList.remove('visible');
    els.helpBtn.classList.remove('open');
    els.helpBtn.textContent = '💡 Ajuda';

    buildValueButtons();
    escriuFets(problema, meus === null ? fets : 4 - meus);

    els.problemBox.style.display = 'flex';
    els.resolutionPanel.style.display = 'flex';
    els.stepValue.classList.add('active');
}

/** Els passos que ja surten fets, a sobre de la pregunta (cap, si no és un exercici a mitges de la primera activitat). */
function escriuFets(problema, quants) {
    document.querySelector('.primera-fets')?.remove();
    if (quants <= 0) return;
    const caixa = document.createElement('div');
    caixa.className = 'primera-fets';
    caixa.append(
        ...Primera.fets(problema, LLETRA)
            .slice(0, quants)
            .map(text => {
                const p = document.createElement('p');
                p.textContent = text;
                return p;
            })
    );
    els.stepInstruction.before(caixa);
}

function amagaProblema() {
    state.isTransitioning = true;
}

/* ── BOTONS DE VALOR (4 opcions múltiples barrejades) ───────────────────── */
function buildValueButtons() {
    const p = currentProblem;
    // amb ?nivell= o la prova (la Maryam): totes les opcions del mateix tipus que la bona (el David, 24/12/2026), i les
    // arrels simplificades com les respostes (√40 → 2√10); amb la Maryam (mode guia), cap arrel simplificada (P1)
    const options = [p.answer, ...(MARYAM ? distractorsDelMateixTipus(p, !MODE_GUIA) : generateDistractors(p))];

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
        btn.setAttribute('aria-label', btn.textContent);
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
    recordAnswerToHistory(`${labelMap[p.find]} del triangle (${dades})`, p.answer, preguntaResolta());
    const codi = resultatDeLaPregunta();
    if (PRIMERA) {
        if (Primera.esPregunta()) recordResult(codi);
        els.resolutionPanel.style.display = 'none';
        Primera.acabada(codi <= 3 ? Math.min(codi, 2) : 0, `${LLETRA[p.find]} = ${p.answer}`);
        return;
    }
    recordResult(codi);
    if (PROVA && !MODE_GUIA) provaLocal.push({ encert: codi <= 3, intents: codi, ajuda: false });

    // A la prova de nivell, la sessió s'acaba a la primera pregunta que no surt bé
    if (PROVA) {
        acabaPregunta(points, { darrera: !Prova.continua(ESCALA, fetesProva()), ambPunts: !PROVA_MARYAM });
        return;
    }
    acabaPregunta(points, { solucio: `${LLETRA[p.find]} = ${p.answer}` });
}

// La prova de nivell no posa nota: diu que ja està (i, amb la Maryam, que hi torni)
if (PROVA)
    fixaResumFinal(
        () =>
            `<p class="prova-feta" style="font-size:1.1em;line-height:1.5;max-width:28em;">Ja has acabat la prova de nivell. ${
                MODE_GUIA ? 'Torna a la Maryam: amb això, ja sap per on començar.' : 'Gràcies!'
            }</p>`
    );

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
    if (PRIMERA) Primera.comenca({ posaProblema, amagaProblema });
    else startGame();
}

// Arrencada (abans era un <script> inline a l'HTML, però un mòdul s'executa
// quan la pàgina ja s'ha carregat i aquell script hauria anat abans)
initGame();
