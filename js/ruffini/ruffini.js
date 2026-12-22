/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/ruffini/ruffini.js
 * ROL: Joc «Regla de Ruffini» (ruffini.html). Abans era dins de l'HTML.
 * DEPENDÈNCIES: Mòdul ES (<script type="module">). Importa polinomi.js, utils.js, fixed-sessions.js i teclat.js.
 * ============================================================================
 */

import { FixedSessions } from '../fixed-sessions.js';
import { parseStrictInt } from '../utils.js';
import { candidats, generaPolinomi, getDivisors } from './polinomi.js';
import {
    hideCustomKeyboard,
    initCustomKeyboard,
    injectaTeclat,
    isTouchDevice,
    kbMarkForOverwrite,
    showCustomKeyboard,
} from '../teclat.js'; // el teclat numèric comú

// Aquest fitxer és un mòdul ES: les seves funcions no són globals. Exposem a
// window només les que es criden des de fora: game-core.js (buildLevel…) i els onclick de l'HTML.
Object.assign(window, { initApp });

// ════════════════════════════════════════════════════════════════════════════
// CONSTANTS DE TEMPS  —  modifica aquí, no cal tocar res més al codi
// ════════════════════════════════════════════════════════════════════════════
//
const DEBUG = 0; // 1 = mostra la caixa DEBUG amb les arrels reals; 0 = oculta
//
//  JS (mil·lisegons):
const T_AUTOFILL_DELAY = 300; // retard abans d'autoompletar la 1a cel·la
const T_CELL_CONFIRM_NEXT = 400; // retard entre cel·la correcta i la següent
const T_ROOT_FOUND_DELAY = 500; // retard entre residu=0 i missatge "arrel"
const T_REJECT_DELAY = 500; // retard entre residu≠0 i missatge rebuig
const T_FOCUS_DELAY = 50; // retard per donar focus a l'input (PC)
const T_ATTRACT_INIT = 50; // retard inicial del blink-shake candidats
const T_ROOT_MSG_VISIBLE = 5000; // temps visible del missatge "Hem trobat..."
const T_FADE_OUT_WAIT = 1000; // espera fins avançar després del fade-out
const T_SCROLL_DELAY = 150; // retard abans del scroll al resultat final
//
//  CSS (edita les variables --t-* al bloc :root de l'estil):
//    --t-anim-pop      pop-in de cada cel·la confirmada
//    --t-anim-shake    shake d'una cel·la incorrecta
//    --t-anim-flash    flash verd→blanc quan residu = 0
//    --t-attract-dur   durada del blink-shake dels candidats
//    --t-fade-out      durada del fade-out del missatge "Hem trobat..."
//                      (T_FADE_OUT_WAIT ha de ser ≥ --t-fade-out en ms)
//
// ════════════════════════════════════════════════════════════════════════════

// ─── ESTAT GLOBAL ────────────────────────────────────────────────────────
let poly = [];
let polyOrig = [];
let roots = [];
let currentR = null;
let stepIdx = 0;
let results = [];
let triedWrong = new Set();
let finished = false;
let divIdx = 0;
let debugRoots = [];
let errorCount = 0; // comptador d'errors de l'exercici
let pendentAvancar = null; // arrel trobada i encara no s'ha passat al quocient: la funció que hi passa
let confirmant = false; // l'última cel·la ja és plena i se n'espera el missatge (mig segon)

// Tot el que passa «al cap d'una estona» va aquí: triar un candidat o començar un exercici ho cancel·la. Si no, un
// temporitzador del candidat d'abans esborrava la taula del nou, i un doble clic omplia dues vegades la primera cel·la.
let temps = [];
const despres = (f, ms) => temps.push(setTimeout(f, ms));
function cancelaTemps() {
    temps.forEach(clearTimeout);
    temps = [];
}

function generatePoly() {
    const nou = generaPolinomi(
        parseInt(document.getElementById('degreeSelect').value, 10),
        document.getElementById('monicSelect').value === 'monic'
    );
    polyOrig = [...nou.coefs];
    poly = [...nou.coefs];
    debugRoots = nou.arrels;
    roots = [];
    triedWrong.clear();
    finished = false;
}

// ─── RENDERITZAR POLINOMI ────────────────────────────────────────────────
function polyToHTML(coeffs) {
    const n = coeffs.length - 1;
    let parts = [];
    for (let i = 0; i <= n; i++) {
        const exp = n - i;
        const c = coeffs[i];
        if (c === 0) continue;
        const absC = Math.abs(c);
        const sign = c > 0 ? (parts.length === 0 ? '' : ' + ') : parts.length === 0 ? '−' : ' − ';
        const cs = absC === 1 && exp > 0 ? '' : String(absC);
        let term;
        if (exp === 0) term = sign + String(absC);
        else if (exp === 1) term = sign + cs + 'x';
        else term = sign + cs + 'x<sup>' + exp + '</sup>';
        parts.push(term);
    }
    return 'p(x) = ' + (parts.join('') || '0');
}

// ─── INICIALITZAR ────────────────────────────────────────────────────────
// «Mira com es resol» (decisió 55): la regla de Ruffini pas a pas, a la PAU (pau.step-quiz.net), amb un exemple fix
// del mateix tipus que l'exercici (no el mateix polinomi, que en seria la solució).
const EXEMPLE_PAU = {
    '3monic': 'x^3+3x^2-4x-12',
    '4monic': 'x^4-x^3-7x^2+x+6',
    '3nonmonic': '2x^3+4x^2-2x-4',
    '4nonmonic': '2x^4-2x^3-6x^2+2x+4',
};
function posaMiraCom() {
    const a = document.getElementById('mira-com');
    if (!a) return;
    const tipus = document.getElementById('degreeSelect').value + document.getElementById('monicSelect').value;
    a.href = 'https://pau.step-quiz.net/procediments/ruffini.html?p=' + encodeURIComponent(EXEMPLE_PAU[tipus]);
}

function initApp() {
    cancelaTemps();
    pendentAvancar = null;
    confirmant = false;
    ['feedback', 'rootFoundMsg'].forEach(id => document.getElementById(id).classList.remove('fade-out'));
    hideCustomKeyboard();
    posaMiraCom();
    // Sessions fixes: la llavor es posa aquí i no dins generatePoly(), que es crida
    // a si mateixa quan descarta un polinomi (amb la mateixa llavor no acabaria mai).
    FixedSessions?.next(
        'g' + document.getElementById('degreeSelect').value + document.getElementById('monicSelect').value
    );
    generatePoly();
    renderUI();
}

function renderUI() {
    document.getElementById('polyDisplay').innerHTML = polyToHTML(poly);
    renderDebug();
    renderHint();
    renderCandidates();
    document.getElementById('ruffiniTable').innerHTML = '';
    document.getElementById('rootFoundMsg').innerHTML = '';
    document.getElementById('feedback').innerText = '';
    document.getElementById('actionArea').innerHTML = '';
    document.getElementById('resultBox').innerHTML = '';
    document.getElementById('nextStepSlot').innerHTML = '';
    errorCount = 0;
    updateErrorsBtn();
    currentR = null;
    stepIdx = 0;
    results = [];
    divIdx = 0;
}

function renderDebug() {
    const box = document.getElementById('debugBox');
    if (!DEBUG) {
        box.style.display = 'none';
        return;
    }
    box.style.display = '';
    const s = debugRoots.map(r => `x = ${r}`).join(',  ');
    box.innerHTML = `🐛 <strong>DEBUG — Arrels:</strong>  ${s}`;
}

function updateErrorsBtn(done = false) {
    const btn = document.getElementById('errorsBtn');
    const count = document.getElementById('errorsCount');
    count.textContent = errorCount;
    btn.classList.toggle('finished', done);
}

function renderHint() {
    const ct = poly[poly.length - 1];
    const lc = poly[0];
    let html;
    if (ct === 0) {
        html = `El terme independent és <strong>0</strong>, per tant <strong>r = 0</strong> és arrel segura. Els altres candidats venen dels divisors del primer terme no nul.`;
    } else {
        const divs = getDivisors(ct)
            .filter(d => d > 0)
            .join(', ');
        html = `Els divisors del terme independent són: ± {${divs}}`;
        if (Math.abs(lc) !== 1) html += ` (dividits pels de <strong>${lc}</strong>)`;
    }
    document.getElementById('hintBox').innerHTML = html;
}

function renderCandidates() {
    const row = document.getElementById('candidatesRow');
    const cands = candidats(poly);
    row.innerHTML = '';

    const positives = cands.filter(r => r >= 0).sort((a, b) => a - b);
    const negatives = cands.filter(r => r < 0).sort((a, b) => a - b);
    const absVals = positives.map(r => r);
    negatives.forEach(r => {
        if (!absVals.includes(Math.abs(r))) absVals.push(Math.abs(r));
    });
    absVals.sort((a, b) => a - b);

    const grid = document.createElement('div');
    grid.className = 'candidates-grid';
    grid.style.gridTemplateColumns = `repeat(${absVals.length}, auto)`;

    // Fila superior: negatius
    absVals.forEach(abs => {
        const r = abs === 0 ? null : -abs;
        const btn = document.createElement('button');
        btn.className = 'btn-candidate';
        if (r === null || !negatives.includes(r)) {
            btn.style.visibility = 'hidden';
            btn.disabled = true;
        } else {
            btn.textContent = String(r);
            btn.dataset.val = r;
            if (triedWrong.has(r)) btn.classList.add('tried-wrong');
            btn.addEventListener('click', () => selectCandidate(r, btn));
        }
        grid.appendChild(btn);
    });

    // Fila inferior: positius
    absVals.forEach(abs => {
        const btn = document.createElement('button');
        btn.className = 'btn-candidate';
        if (!positives.includes(abs)) {
            btn.style.visibility = 'hidden';
            btn.disabled = true;
        } else {
            btn.textContent = '+' + abs;
            btn.dataset.val = abs;
            if (triedWrong.has(abs)) btn.classList.add('tried-wrong');
            btn.addEventListener('click', () => selectCandidate(abs, btn));
        }
        grid.appendChild(btn);
    });

    row.appendChild(grid);
    setTimeout(() => triggerCandidatesAttract(), T_ATTRACT_INIT);
}

function triggerCandidatesAttract() {
    const row = document.getElementById('candidatesRow');
    row.classList.remove('candidates-attract');
    void row.offsetWidth;
    row.classList.add('candidates-attract');
    row.addEventListener('animationend', () => row.classList.remove('candidates-attract'), { once: true });
}

function clearCurrentAttempt() {
    const table = document.getElementById('ruffiniTable');
    const n = divIdx === 0 ? 3 : 2;
    for (let i = 0; i < n && table.rows.length > 0; i++) table.deleteRow(table.rows.length - 1);
}

// ─── SELECCIÓ D'UN CANDIDAT ──────────────────────────────────────────────
function selectCandidate(r, btnClicked) {
    if (finished || confirmant) return;
    cancelaTemps();
    document.getElementById('feedback').classList.remove('fade-out');
    if (pendentAvancar) {
        // Ha triat sense esperar «Següent pas»: primer es passa al quocient, i el candidat s'hi torna a buscar
        pendentAvancar();
        btnClicked = [...document.querySelectorAll('.btn-candidate')].find(b => b.dataset.val === String(r));
        if (!btnClicked) return;
    }
    document.getElementById('nextStepSlot').innerHTML = '';
    if (currentR !== null) clearCurrentAttempt();
    document.querySelectorAll('.btn-candidate').forEach(b => {
        if (!b.classList.contains('tried-wrong')) b.classList.remove('active');
    });
    btnClicked.classList.add('active');
    currentR = r;
    stepIdx = 0;
    results = [];
    document.getElementById('feedback').innerText = '';
    document.getElementById('actionArea').innerHTML = '';
    buildTable(r);
}

// ─── CONSTRUIR / AFEGIR FILES RUFFINI ───────────────────────────────────
function buildTable(r) {
    const table = document.getElementById('ruffiniTable');
    const n = poly.length;

    if (divIdx === 0) {
        table.innerHTML = '';
        const row1 = table.insertRow();
        const tdRoot = row1.insertCell();
        tdRoot.className = 'cell-root';
        tdRoot.rowSpan = 2;
        tdRoot.style.verticalAlign = 'bottom';
        tdRoot.style.paddingBottom = '4px';
        tdRoot.innerHTML = r >= 0 ? '+' + r : '' + r;
        for (let j = 0; j < n; j++) {
            const td = row1.insertCell();
            td.className = 'cell-coef';
            td.id = `coef-${divIdx}-${j}`;
            td.innerHTML = formatNum(poly[j]);
        }
        const row2 = table.insertRow();
        for (let j = 0; j < n; j++) {
            const td = row2.insertCell();
            td.className = 'cell-prod';
            td.id = `prod-${divIdx}-${j}`;
            td.innerHTML = '&nbsp;';
        }
        const row3 = table.insertRow();
        row3.classList.add('row-divider');
        const tdBlank = row3.insertCell();
        tdBlank.className = 'cell-root';
        tdBlank.style.borderRight = '3px solid var(--text-main)';
        tdBlank.style.borderTop = '2.5px solid var(--text-main)';
        for (let j = 0; j < n; j++) {
            const td = row3.insertCell();
            td.className = j === n - 1 ? 'cell-result cell-remainder' : 'cell-result';
            td.id = `res-${divIdx}-${j}`;
            td.appendChild(makeInput(divIdx, j));
        }
    } else {
        const row2 = table.insertRow();
        const tdRoot = row2.insertCell();
        tdRoot.className = 'cell-root';
        tdRoot.rowSpan = 2;
        tdRoot.style.verticalAlign = 'top';
        tdRoot.style.paddingTop = '10px';
        tdRoot.innerHTML = r >= 0 ? '+' + r : '' + r;
        tdRoot.style.borderRight = '3px solid var(--text-main)';
        for (let j = 0; j < n; j++) {
            const td = row2.insertCell();
            td.className = 'cell-prod';
            td.id = `prod-${divIdx}-${j}`;
            td.innerHTML = '&nbsp;';
        }
        const row3 = table.insertRow();
        row3.classList.add('row-divider');
        for (let j = 0; j < n; j++) {
            const td = row3.insertCell();
            td.className = j === n - 1 ? 'cell-result cell-remainder' : 'cell-result';
            td.id = `res-${divIdx}-${j}`;
            td.appendChild(makeInput(divIdx, j));
        }
    }

    despres(autoFillFirst, T_AUTOFILL_DELAY);
}

function makeInput(dIdx, j) {
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.inputMode = isTouchDevice() ? 'none' : 'numeric';
    inp.className = 'cell-input';
    inp.id = `inp-${dIdx}-${j}`;
    inp.disabled = true;
    inp.setAttribute('autocomplete', 'off');
    inp.setAttribute('readonly', isTouchDevice());
    return inp;
}

function autoFillFirst() {
    const inp = document.getElementById(`inp-${divIdx}-0`);
    inp.value = poly[0];
    inp.disabled = true;
    inp.classList.add('confirmed', 'anim-pop');
    results.push(poly[0]);
    stepIdx = 1;
    activateNextCell();
}

function activateNextCell() {
    if (stepIdx >= poly.length) return;

    const prod = currentR * results[stepIdx - 1];
    const prodCell = document.getElementById(`prod-${divIdx}-${stepIdx}`);
    prodCell.innerHTML = `<em>${formatNum(prod)}</em>`;
    prodCell.classList.add('anim-pop');

    const inp = document.getElementById(`inp-${divIdx}-${stepIdx}`);
    inp.disabled = false;
    inp.removeAttribute('readonly');
    inp.value = '';
    inp.classList.remove('confirmed', 'confirmed-root', 'anim-pop', 'kb-selected');

    if (isTouchDevice()) {
        inp.setAttribute('readonly', true);
        showCustomKeyboard(inp);
    } else {
        inp.addEventListener('keydown', onKeyDown);
        setTimeout(() => inp.focus(), T_FOCUS_DELAY);
    }
    document.getElementById('actionArea').innerHTML = '';
}

function onKeyDown(e) {
    if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        checkCurrentCell();
    }
}

// ─── TECLAT ──────────────────────────────────────────────────────────────
// El teclat numèric comú (js/teclat.js); la tecla «→» comprova la cel·la activa.

// ─── COMPROVACIÓ D'UNA CEL·LA ────────────────────────────────────────────
function checkCurrentCell() {
    const inp = document.getElementById(`inp-${divIdx}-${stepIdx}`);
    const fb = document.getElementById('feedback');
    const entered = parseStrictInt(inp.value.trim().replace(/^\+/, ''));
    const expected = poly[stepIdx] + currentR * results[stepIdx - 1];

    if (isNaN(entered)) {
        fb.style.color = 'var(--warning)';
        fb.innerText = '⚠️ Escriu un número.';
        return;
    }
    if (entered !== expected) {
        fb.style.color = 'var(--danger)';
        fb.innerText = '❌ No és correcte. Torna-ho a intentar.';
        inp.classList.remove('anim-shake');
        void inp.offsetWidth;
        inp.classList.add('anim-shake');
        errorCount++;
        updateErrorsBtn();
        if (isTouchDevice()) {
            kbMarkForOverwrite(inp);
        } else {
            inp.select();
        }
        return;
    }

    fb.innerText = '';
    results.push(expected);
    inp.removeEventListener('keydown', onKeyDown);
    inp.disabled = true;

    const isLast = stepIdx === poly.length - 1;
    const isZero = expected === 0;

    if (isLast && isZero) {
        hideCustomKeyboard();
        inp.classList.add('confirmed', 'confirmed-root', 'anim-flash');
        confirmant = true;
        despres(confirmRootFound, T_ROOT_FOUND_DELAY);
    } else if (isLast && !isZero) {
        hideCustomKeyboard();
        inp.classList.add('confirmed', 'anim-flash');
        confirmant = true;
        despres(rejectCandidate, T_REJECT_DELAY);
    } else {
        inp.classList.add('confirmed', 'anim-flash');
        stepIdx++;
        despres(activateNextCell, T_CELL_CONFIRM_NEXT);
    }
}

// ─── ARREL TROBADA ───────────────────────────────────────────────────────
function confirmRootFound() {
    confirmant = false;
    const fb = document.getElementById('rootFoundMsg');
    fb.style.color = 'var(--success)';
    fb.innerHTML = `✅ Hem trobat una arrel del polinomi, que és a = ${currentR}.`;

    roots.push(currentR);
    poly = results.slice(0, results.length - 1);

    document.querySelectorAll('.btn-candidate').forEach(b => {
        if (parseInt(b.dataset.val) === currentR) {
            b.disabled = true;
            b.classList.remove('active');
            b.style.background = 'var(--bg-soft-alt)';
            b.style.borderColor = 'var(--border-heavy)';
            b.style.color = 'var(--text-muted)';
        }
    });

    if (poly.length <= 1) {
        showFinalResult();
        return;
    }
    showContinue();
}

function showContinue() {
    const slot = document.getElementById('nextStepSlot');
    const msg = document.getElementById('rootFoundMsg');
    slot.innerHTML = '';

    const advance = () => {
        cancelaTemps();
        pendentAvancar = null;
        // [ROUND 1 — triedWrong NO s'esborra: si r no era arrel de p(x), tampoc pot ser-ho del quocient]
        currentR = null;
        stepIdx = 0;
        results = [];
        divIdx++;
        document.getElementById('feedback').innerText = '';
        msg.innerHTML = '';
        msg.classList.remove('fade-out');
        document.getElementById('actionArea').innerHTML = '';
        slot.innerHTML = '';
        renderHint();
        renderCandidates();
    };

    const btn = document.createElement('button');
    btn.className = 'btn-check-sm';
    btn.textContent = 'Següent pas';
    btn.onclick = advance;
    pendentAvancar = advance;
    slot.appendChild(btn);
    document.getElementById('actionArea').innerHTML = '';

    despres(() => {
        msg.classList.add('fade-out');
        despres(advance, T_FADE_OUT_WAIT);
    }, T_ROOT_MSG_VISIBLE);
}

// ─── CANDIDAT DESCARTAT ──────────────────────────────────────────────────
function rejectCandidate() {
    confirmant = false;
    hideCustomKeyboard();
    const fb = document.getElementById('feedback');
    const remainder = results[results.length - 1];
    fb.style.color = 'var(--danger)';
    fb.innerHTML = `❌ Residu = ${remainder} ≠ 0. Per tant, a = ${currentR} no és arrel.`;

    triedWrong.add(currentR);
    document.querySelectorAll('.btn-candidate').forEach(b => {
        if (parseInt(b.dataset.val) === currentR) {
            b.classList.add('tried-wrong');
            b.classList.remove('active');
        }
    });

    const slot = document.getElementById('nextStepSlot');
    slot.innerHTML = '';
    document.getElementById('actionArea').innerHTML = '';

    const dismiss = () => {
        cancelaTemps();
        clearCurrentAttempt();
        fb.classList.remove('fade-out');
        fb.innerText = '';
        slot.innerHTML = '';
        currentR = null;
        // blink-shake igual que quan arriba un candidat nou
        triggerCandidatesAttract();
    };

    const btn = document.createElement('button');
    btn.className = 'btn-check-sm';
    btn.textContent = 'Escull un altre valor';
    btn.onclick = dismiss;
    slot.appendChild(btn);

    despres(() => {
        fb.classList.add('fade-out');
        despres(dismiss, T_FADE_OUT_WAIT);
    }, T_ROOT_MSG_VISIBLE);
}

// ─── RESULTAT FINAL ──────────────────────────────────────────────────────
function showFinalResult() {
    finished = true;
    document.getElementById('actionArea').innerHTML = '';
    updateErrorsBtn(true); // torna el botó errors de color blau

    let expr = '';
    if (polyOrig[0] !== 1 && polyOrig[0] !== -1) expr += formatNum(polyOrig[0]);
    else if (polyOrig[0] === -1) expr += '−';

    const mult = new Map();
    for (const r of roots) mult.set(r, (mult.get(r) || 0) + 1);
    for (const [r, m] of mult.entries()) {
        const factor = `(x ${r >= 0 ? '− ' + r : '+ ' + Math.abs(r)})`;
        expr += m > 1 ? `${factor}<sup>${m}</sup>` : factor;
    }
    if (poly.length > 2) expr += ' · (' + polyToHTMLShort(poly) + ')';

    const box = document.getElementById('resultBox');
    box.innerHTML = `
        <div class="result-box">
            <div class="result-title">✅ Factorització completa</div>
            <div class="result-expr">p(x) = ${expr}</div>
            <button class="btn-check-sm" style="margin: 16px auto 0" onclick="initApp()">Exercici nou</button>
        </div>`;

    setTimeout(() => box.scrollIntoView({ behavior: 'smooth', block: 'center' }), T_SCROLL_DELAY);
}

// ─── UTILS ───────────────────────────────────────────────────────────────
function formatNum(n) {
    return n >= 0 ? String(n) : '−' + String(Math.abs(n));
}

function polyToHTMLShort(coeffs) {
    const n = coeffs.length - 1;
    let parts = [];
    for (let i = 0; i <= n; i++) {
        const exp = n - i;
        const c = coeffs[i];
        if (c === 0) continue;
        const absC = Math.abs(c);
        const sign = c > 0 ? (parts.length === 0 ? '' : '+') : parts.length === 0 ? '−' : '−';
        const cs = absC === 1 && exp > 0 ? '' : String(absC);
        if (exp === 0) parts.push(sign + String(absC));
        else if (exp === 1) parts.push(sign + cs + 'x');
        else parts.push(sign + cs + 'x<sup>' + exp + '</sup>');
    }
    return parts.join('');
}

// ─── ARRENCADA ───────────────────────────────────────────────────────────
window.onload = () => {
    injectaTeclat(document.getElementById('lloc-teclat'));
    initCustomKeyboard({ allowNegative: true, onEnter: checkCurrentCell });
    // ?grau=3|4 i ?monic=0|1 trien els selectors (decisió 55: perquè un enllaç obri la mateixa mena d'exercici)
    const params = new URLSearchParams(location.search);
    if (['3', '4'].includes(params.get('grau'))) document.getElementById('degreeSelect').value = params.get('grau');
    if (['0', '1'].includes(params.get('monic')))
        document.getElementById('monicSelect').value = params.get('monic') === '1' ? 'monic' : 'nonmonic';
    initApp();
};
