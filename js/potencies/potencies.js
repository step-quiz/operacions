/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/potencies/potencies.js
 * ROL: Joc «Potències — ESO» (potencies.html). Abans era dins de l'HTML.
 *      Cinc reptes: 1 propietats, 2 base negativa, 3 notació científica, i (lliurament
 *      15 del full de ruta) 4 exponent zero i negatiu i 5 operacions en notació
 *      científica (× i :). La matemàtica dels reptes 4 i 5 és a reptes-nous.js (pur,
 *      amb la correcció i els missatges dels errors); aquí, passosNous() la converteix
 *      en passos d'aquest joc.
 * ADREÇA (la Maryam, guia.step-quiz.net): ?repte=1–5 comença de seguida aquell repte, sense el menú;
 *      ?prova=nivell&escala=1,2,4,3,5&per=2 és la prova de nivell del tema «Potències» de la Maryam (el mòdul genèric
 *      js/prova-nivell.js; sense escala vàlida, aquesta): s'atura a la primera pregunta que no surt bé, sense «Mira com
 *      es resol», i cada pregunta diu el seu graó a la Maryam.
 *      ?primera=1 (només amb la Maryam): «la primera activitat» del tema (primera.js).
 * DEPENDÈNCIES: Mòdul ES (<script type="module">). Importa game-core.js, config.js, guia.js, prova-nivell.js,
 *      reptes-nous.js i math-engine.js (els reptes 1–3, compartits amb la resolució pas a pas).
 * ============================================================================
 */

import { MAX_INTENTS, TOTAL_SESSIONS, urlParams } from '../config.js';
import {
    state,
    hideCustomKeyboard,
    initCustomKeyboard,
    injectSharedHTML,
    isTouchDevice,
    kbMarkForOverwrite,
    recordResult,
    registerScreens,
    showCustomKeyboard,
    showScreen,
    startGame,
    validateConfig,
    acabaPregunta,
    comptePreguntes,
    fixaResumFinal,
    puntsDeLaPregunta,
} from '../game-core.js';
import { MODE_GUIA, TESTIMONI, dadesRetorn, marcaPregunta } from '../guia.js';
import { AVIS_SIGNE } from '../seguent.js';
import * as Prova from '../prova-nivell.js';
import * as Primera from './primera.js';
import { ESCRIPTURA_POT, PISTA_GENERICA, comprova, generaRepte4, generaRepte5, AVISOS } from './reptes-nous.js';
import { genRepte1, genRepte2, genRepte3 } from './math-engine.js';

// Aquest fitxer és un mòdul ES: les seves funcions no són globals. Exposem a
// window només les que es criden des de fora: game-core.js (buildLevel…) i els onclick de l'HTML.
Object.assign(window, { selectRepte, checkStep, buildLevel, checkCurrentCell, tornaAlMenu });

// ================================================================
// DOM
// ================================================================
const els = {
    body: document.body,
    selectionScreen: document.getElementById('selection-screen'),
    gameScreen: document.getElementById('game-screen'),
    sessionDisplay: document.getElementById('session-display'),
    lvlDisplay: document.getElementById('lvl-display'),
    scoreDisplay: document.getElementById('score-display'),
    attemptsDisplay: document.getElementById('attempts-display'),
    expressionBox: document.getElementById('expression-box'),
    resolutionPanel: document.getElementById('resolution-panel'),
    currentStep: document.getElementById('current-step'),
    stepTitle: document.getElementById('step-title'),
    stepSchema: document.getElementById('step-schema'),
    stepBtns: document.getElementById('step-btns'),
    stepFeedback: document.getElementById('step-feedback'),
    btnSubmitStep: document.getElementById('btn-submit-step'),
    miraCom: document.getElementById('mira-com'), // «Mira com es resol» (resolucio.html)
};

// ================================================================
// ESTAT
// ================================================================
let selectedRepte = 0;
let isPenalizing = false;
let usedProblems = new Set();
let currentProblem = null;
let currentSteps = [];
let currentStepIdx = 0;
let selectedOption = null; // per als passos de botons
let signeFallat = false; // amb la Maryam, el signe (repte 2) té un sol intent: fallat, l'exercici ja no compta com a ben fet

// ?repte=1–5: aquell repte de seguida, sense el menú (la Maryam hi envia cada nivell del tema «Potències»)
const REPTES = [1, 2, 3, 4, 5];
const repteUrl = REPTES.find(n => String(n) === urlParams.get('repte')) || 0;
// ?prova=nivell: la prova de nivell (js/prova-nivell.js). L'escala per defecte és la del tema de la Maryam (decisió
// del David, 18/12/2026): propietats, base negativa, exponent zero i negatiu, notació científica, operacions en
// notació científica (l'exponent negatiu abans de la notació científica, que ja el fa servir), 2 preguntes de cada.
const PROVA = urlParams.get('prova') === 'nivell';
const ESCALA = PROVA
    ? Prova.escalaDe(urlParams, REPTES) || Prova.escalaDe(new URLSearchParams('escala=1,2,4,3,5&per=2'), REPTES)
    : null;
const PROVA_MARYAM = PROVA && MODE_GUIA && !!TESTIMONI;
if (PROVA_MARYAM) document.body.classList.add('prova-maryam');
// ?primera=1: quin exercici toca ho decideix js/primera/pantalla.js; aquí es fa com sempre
const PRIMERA = MODE_GUIA && !!TESTIMONI && Primera.demanada(window.location.search);
let solucioPrimera = '';
const provaLocal = []; // sense mode guia, les preguntes de la prova: { encert, intents, ajuda }
const fetesProva = () => (MODE_GUIA ? dadesRetorn().preguntes : provaLocal);

// ================================================================
// UTILITATS MATEMÀTIQUES
// ================================================================
// rand, pick i intPow: math-engine.js

// Parseja enters estrictes, inclou negatius
function parseNum(s) {
    const clean = s.trim().replace(',', '.');
    if (!/^-?\d+(\.\d+)?$/.test(clean)) return NaN;
    return parseFloat(clean);
}

// ================================================================
// RENDERITZACIÓ DE L'EXPRESSION BOX
// ================================================================

// Crea un <span> amb innerHTML (helper)
function mkSpan(html, cls) {
    const el = document.createElement('span');
    if (cls) el.className = cls;
    el.innerHTML = html;
    return el;
}

// Crea una potència base^exp com a node DOM
// exp negatiu → mostra entre parèntesis
function powNode(base, exp) {
    const expStr = exp < 0 ? `(${exp})` : String(exp);
    return mkSpan(`${base}<sup class="expr-sup">${expStr}</sup>`);
}

function clearExpr() {
    els.expressionBox.innerHTML = '';
}
function addEqSign() {
    els.expressionBox.appendChild(mkSpan('=', 'expr-eq'));
}

// Renderitza l'expressió del problema a l'expression-box (sense '= ?')
function renderExpr(p) {
    clearExpr();
    switch (p.type) {
        case 'prod':
            els.expressionBox.appendChild(powNode(p.base, p.m));
            els.expressionBox.appendChild(mkSpan('·', 'expr-op'));
            els.expressionBox.appendChild(powNode(p.base, p.n));
            break;

        case 'quot': {
            const frac = document.createElement('span');
            frac.className = 'expr-frac';
            const num = document.createElement('span');
            num.className = 'expr-frac-num';
            const den = document.createElement('span');
            den.className = 'expr-frac-den';
            num.appendChild(powNode(p.base, p.m));
            den.appendChild(powNode(p.base, p.n));
            frac.appendChild(num);
            frac.appendChild(den);
            els.expressionBox.appendChild(frac);
            break;
        }

        case 'powpow':
            els.expressionBox.appendChild(
                mkSpan(`(${p.base}<sup class="expr-sup">${p.m}</sup>)<sup class="expr-sup">${p.n}</sup>`)
            );
            break;

        case 'baseneg':
            els.expressionBox.appendChild(
                mkSpan(
                    p.hasParen
                        ? `(−${p.base})<sup class="expr-sup">${p.exp}</sup>`
                        : `−${p.base}<sup class="expr-sup">${p.exp}</sup>`
                )
            );
            break;

        case 'nou': // reptes 4 i 5 (reptes-nous.js): l'expressió ja ve en HTML
            els.expressionBox.appendChild(mkSpan(p.html));
            break;

        case 'notsci':
            if (p.dir === 'to_sci') {
                els.expressionBox.appendChild(mkSpan(p.displayVal));
            } else {
                const expStr = p.exp < 0 ? `(${p.exp})` : String(p.exp);
                els.expressionBox.appendChild(
                    mkSpan(`${p.mantissaStr}&thinsp;·&thinsp;10<sup class="expr-sup">${expStr}</sup>`)
                );
            }
            break;
    }
    addEqSign();
}

// Afegeix el resultat final (en verd) a l'expression-box
function showResult(html) {
    // El resultat verd substitueix les caselles del pas (com escriuResultat): si no, hi seria dues vegades.
    (currentSteps[currentStepIdx]?.nodesExpr || []).forEach(n => n.remove());
    els.expressionBox.appendChild(mkSpan(html, 'expr-result'));
}

// ================================================================
// CONSTRUCTORS D'ESQUEMA (step-schema + step-btns)
// ================================================================

// Esquema buit (el contingut va als botons)
function buildEmpty() {
    return c => {
        c.innerHTML = '';
        // els.stepBtns s'omple a buildBtnSelect
    };
}

// Inserta botons de selecció a step-btns (rep contenidor com a paràmetre, per consistència)
// [ROUND 1 — clicar un botó ja valida el pas directament, sense necessitat del botó OK]
function buildBtnSelect(options) {
    return _c => {
        els.stepBtns.innerHTML = '';
        selectedOption = null;
        const wrap = document.createElement('div');
        wrap.className = 'schema-btns';
        options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'schema-btn';
            btn.textContent = opt.label;
            btn.onclick = () => {
                wrap.querySelectorAll('.schema-btn').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                selectedOption = opt.value;
                // Auto-submit: no cal botó OK per als passos de botons
                if (!state.isTransitioning && !isPenalizing) checkStep();
            };
            wrap.appendChild(btn);
        });
        els.stepBtns.appendChild(wrap);
    };
}

// ================================================================
// GENERADORS DE PROBLEMES
// ================================================================

// genRepte1, genRepte2 i genRepte3: math-engine.js (compartits amb la resolució pas a pas)

// ================================================================
// CONSTRUCTORS DE PASSOS
// ================================================================

// ── Repte 1 ─────────────────────────────────────────────────────
const PROP_INFO = {
    prod: { label: 'aᵐ · aⁿ = aᵐ⁺ⁿ', opLabel: 'suma', opValue: 'suma', sym: '+' },
    quot: { label: 'aᵐ / aⁿ = aᵐ⁻ⁿ', opLabel: 'resta', opValue: 'resta', sym: '−' },
    powpow: { label: '(aᵐ)ⁿ = aᵐ·ⁿ', opLabel: 'multiplica', opValue: 'multiplica', sym: '×' },
};

function buildStepsRepte1(p) {
    const info = PROP_INFO[p.type];

    // PAS 1: triar l'operació amb exponents
    const step1 = {
        title: `En aquest cas, quina operació cal fer amb els exponents?`,
        fet: () =>
            `Amb els exponents cal ${{ suma: 'sumar', resta: 'restar', multiplica: 'multiplicar' }[info.opValue]}.`,
        hideBtnOk: true /* [ROUND 1 — auto-submit, no cal OK] */,
        buildSchema: buildEmpty(),
        buildBtns: buildBtnSelect([
            { label: 'Sumar', value: 'suma' },
            { label: 'Restar', value: 'resta' },
            { label: 'Multiplicar', value: 'multiplica' },
        ]),
        validate: () => {
            if (selectedOption === null) return false;
            return selectedOption === info.opValue;
        },
    };

    // PAS 2: input superíndex inline a l'expression-box
    const step2 = {
        title: `Escriu l'exponent:` /* [ROUND 2] */,
        buildSchema: c => {
            c.innerHTML = '';
            els.stepBtns.innerHTML = '';
        },
        // [ROUND 2 — appendToExpr: afegeix "base^[input]" directament a l'expression-box]
        appendToExpr: box => {
            const wrapper = document.createElement('span');
            wrapper.className = 'expr-base-sup expr-base-sup-pad';
            wrapper.appendChild(mkSpan(String(p.base)));
            const inp = document.createElement('input');
            inp.type = 'text';
            inp.className = 'expr-sup-input';
            inp.id = 'step-input';
            inp.autocomplete = 'off';
            wrapper.appendChild(inp);
            box.appendChild(wrapper);
        },
        buildBtns: () => {
            els.stepBtns.innerHTML = '';
        },
        validate: () => {
            const inp = document.getElementById('step-input');
            if (!inp) return false;
            const v = parseNum(inp.value);
            return !isNaN(v) && v === p.result;
        },
        onCorrect: () => {
            showResult(`${p.base}<sup class="expr-sup">${p.result}</sup>`);
        },
    };

    return [step1, step2];
}

// ── Repte 2 ─────────────────────────────────────────────────────
function buildStepsRepte2(p) {
    const signExpected = p.hasParen && p.isEven ? 'positiu' : !p.hasParen ? 'negatiu' : 'negatiu'; // parens + senar

    // Missatge explicatiu segons el cas
    let signExplanation;
    if (!p.hasParen) {
        signExplanation = `Sense parèntesis, l'exponent sols afecta ${p.base}, no el signe → resultat sempre negatiu.`;
    } else if (p.isEven) {
        signExplanation = `Exponent parell → nombre parell de factors negatius → resultat positiu.`;
    } else {
        signExplanation = `Exponent senar → nombre senar de factors negatius → resultat negatiu.`;
    }

    const signeFet = !p.hasParen
        ? `Sense parèntesis, l'exponent només afecta el ${p.base}: el resultat és negatiu.`
        : p.isEven
          ? `Hi ha ${p.exp} factors negatius, un nombre parell: el resultat és positiu.`
          : `Hi ha ${p.exp} factors negatius, un nombre senar: el resultat és negatiu.`;

    // PAS 1: determinar el signe  [ROUND 5 — títol únic; 3 botons amb Zero com a distractor]
    const step1 = {
        title: `El resultat de la potència serà positiu, negatiu o zero?`,
        fet: () => signeFet,
        // Un sol intent (David, 30/12/2026): mai no és zero, i amb dos s'encertava a l'atzar
        corregeix: () => `No és ${selectedOption}. ${signeFet}`,
        buildSchema: buildEmpty(),
        hideBtnOk: true,
        buildBtns: buildBtnSelect([
            { label: 'Negatiu', value: 'negatiu' },
            { label: 'Zero', value: 'zero' },
            { label: 'Positiu', value: 'positiu' },
        ]),
        validate: () => {
            if (selectedOption === null) return false;
            return selectedOption === signExpected;
        },
        // [ROUND 7 — onCorrect eliminat: l'explicació es mostra al pas 2 com a feedback permanent]
    };

    // PAS 2: calcular el valor numèric — input inline  [ROUND 5]
    const step2 = {
        title: `Calcula el resultat:`,
        // [ROUND 7 — initFeedback: es mostra immediatament quan arriba el pas 2]
        initFeedback: signExplanation,
        buildSchema: c => {
            c.innerHTML = '';
            els.stepBtns.innerHTML = '';
        },
        appendToExpr: box => {
            const inp = document.createElement('input');
            inp.type = 'text';
            inp.className = 'expr-inline-input';
            inp.id = 'step-input';
            inp.autocomplete = 'off';
            box.appendChild(inp);
        },
        buildBtns: () => {
            els.stepBtns.innerHTML = '';
        },
        validate: () => {
            const inp = document.getElementById('step-input');
            if (!inp) return false;
            const v = parseNum(inp.value);
            return !isNaN(v) && v === p.result;
        },
        onCorrect: () => showResult(String(p.result)),
    };

    return [step1, step2];
}

// ── Repte 3 ─────────────────────────────────────────────────────
function buildStepsRepte3(p) {
    if (p.dir === 'to_sci') {
        // [ROUND 9 — un sol pas: dos inputs inline  displayVal = ? · 10^?]
        // [ROUND 13 — validació parcial: mantissa correcta → verda+bloquejada; exponent continua editable]
        let mantissaLocked = false;
        let expLocked = false;

        const step1 = {
            title: `Escriu la mantissa i l'exponent:`,
            buildSchema: c => {
                c.innerHTML = '';
                els.stepBtns.innerHTML = '';
            },
            appendToExpr: box => {
                // Input mantissa
                const inpM = document.createElement('input');
                inpM.type = 'text';
                inpM.className = 'expr-inline-input';
                inpM.id = 'step-input-mant';
                inpM.autocomplete = 'off';
                inpM.dataset.coma = 'true'; // al teclat dels tàctils, la tecla − fa de coma
                box.appendChild(inpM);
                // " · " i "10^[input]" — "10" dins del wrapper per tenir superíndex real
                box.appendChild(mkSpan('&thinsp;·&thinsp;', 'expr-op'));
                const wrapExp = document.createElement('span');
                wrapExp.className = 'expr-base-sup expr-base-sup-pad';
                wrapExp.appendChild(mkSpan('10'));
                const inpE = document.createElement('input');
                inpE.type = 'text';
                inpE.className = 'expr-sup-input';
                inpE.id = 'step-input-exp';
                inpE.autocomplete = 'off';
                wrapExp.appendChild(inpE);
                box.appendChild(wrapExp);
            },
            buildBtns: () => {
                els.stepBtns.innerHTML = '';
            },
            validate: () => {
                const inpM = document.getElementById('step-input-mant');
                const inpE = document.getElementById('step-input-exp');
                if (!inpM || !inpE) return false;

                // Helper per bloquejar un input en verd
                function lockGreen(inp) {
                    inp.readOnly = true;
                    inp.dataset.locked = 'true'; // bloquejada: el teclat propi no hi escriu i no es buida
                    inp.style.color = 'var(--success)';
                    inp.style.borderColor = 'var(--success)';
                    inp.style.background = 'var(--success-light)';
                    inp.style.fontWeight = 'bold';
                }

                // Si tots dos ja estan bloquejats → verificació final (no hauria de passar)
                if (mantissaLocked && expLocked) return true;

                // ── Avaluació de l'exponent ──────────────────────────────
                if (!expLocked) {
                    const rawE = inpE.value.trim();
                    if (rawE !== '') {
                        const eVal = parseNum(rawE);
                        if (!isNaN(eVal) && eVal === p.exp) {
                            expLocked = true;
                            lockGreen(inpE);
                        }
                    }
                }

                // ── Avaluació de la mantissa ─────────────────────────────
                if (!mantissaLocked) {
                    const rawM = inpM.value.trim();
                    if (rawM === '') {
                        // Focus a mantissa si és buida
                        setTimeout(() => {
                            if (!isTouchDevice()) inpM.focus();
                        }, 50);
                        return false;
                    }
                    if (rawM.includes('.')) {
                        if (els.stepFeedback) {
                            els.stepFeedback.innerText = 'Recorda que has de fer servir coma decimal (,)';
                            els.stepFeedback.className = 'important';
                        }
                        return false;
                    }
                    const mVal = parseFloat(rawM.replace(',', '.'));
                    if (!isNaN(mVal)) {
                        if (Math.abs(mVal) < 1 || Math.abs(mVal) >= 10) {
                            // Comprova si el producte és correcte abans de dir "no és notació científica"
                            const eVal = parseNum(inpE.value.trim());
                            const productOk =
                                !isNaN(eVal) &&
                                Math.abs(mVal * Math.pow(10, eVal) - p.mantissaNum * Math.pow(10, p.exp)) <
                                    Math.abs(p.mantissaNum * Math.pow(10, p.exp)) * 1e-9;
                            if (productOk && els.stepFeedback) {
                                els.stepFeedback.innerText =
                                    'Els càlculs són correctes, però no és notació científica. Corregeix la mantissa.';
                                els.stepFeedback.className = 'important';
                            }
                            return false;
                        }
                        if (Math.abs(mVal - p.mantissaNum) < 1e-9) {
                            mantissaLocked = true;
                            lockGreen(inpM);
                        }
                    }
                }

                // ── Tots dos correctes → èxit ────────────────────────────
                if (mantissaLocked && expLocked) return true;

                // ── Un de sol correcte → missatge vermell + input vermell al camp incorrecte ───
                const inpMref = document.getElementById('step-input-mant');
                const inpEref = document.getElementById('step-input-exp');

                function markRed(inp) {
                    inp.style.color = 'var(--danger)';
                    inp.style.borderColor = 'var(--danger)';
                    inp.style.background = 'var(--danger-light)';
                    inp.style.fontWeight = 'bold';
                }

                if (mantissaLocked && !expLocked) {
                    if (inpEref && inpEref.value.trim() !== '') markRed(inpEref);
                    if (els.stepFeedback) {
                        els.stepFeedback.innerText = 'Exponent incorrecte.';
                        els.stepFeedback.className = 'error';
                    }
                    setTimeout(() => {
                        const t = document.getElementById('step-input-exp');
                        if (t) {
                            if (isTouchDevice()) showCustomKeyboard(t);
                            else t.focus();
                        }
                    }, 50);
                } else if (expLocked && !mantissaLocked) {
                    if (inpMref && inpMref.value.trim() !== '') markRed(inpMref);
                    if (els.stepFeedback) {
                        els.stepFeedback.innerText = 'Mantissa incorrecta.';
                        els.stepFeedback.className = 'error';
                    }
                    setTimeout(() => {
                        const t = document.getElementById('step-input-mant');
                        if (t) {
                            if (isTouchDevice()) showCustomKeyboard(t);
                            else t.focus();
                        }
                    }, 50);
                }
                return false;
            },
            onCorrect: () => {
                const expStr = p.exp < 0 ? `(${p.exp})` : String(p.exp);
                showResult(`${p.mantissaStr}&thinsp;·&thinsp;10<sup class="expr-sup">${expStr}</sup>`);
            },
        };
        return [step1];
    } else {
        // from_sci: un sol pas, calcula el valor decimal enter
        const step1 = {
            title: `Expressa el nombre sense fer servir potències:`,
            buildSchema: c => {
                c.innerHTML = '';
                els.stepBtns.innerHTML = '';
            },
            appendToExpr: box => {
                // [ROUND 10 — amplada de l'input basada en el nombre de caràcters del resultat]
                const resultStr = String(p.value).replace('-', '').replace(',', '.');
                const nChars = resultStr.length + 2; // +2 marge
                const pxWidth = Math.max(80, nChars * 18);
                const inp = document.createElement('input');
                inp.type = 'text';
                inp.className = 'expr-inline-input';
                inp.id = 'step-input';
                inp.autocomplete = 'off';
                inp.style.width = pxWidth + 'px';
                box.appendChild(inp);
            },
            buildBtns: () => {
                els.stepBtns.innerHTML = '';
            },
            validate: () => {
                const inp = document.getElementById('step-input');
                if (!inp) return false;
                const v = parseNum(inp.value);
                return !isNaN(v) && v === p.value;
            },
            onCorrect: () => showResult(String(p.value)),
        };
        return [step1];
    }
}

// ── Reptes 4 i 5 (reptes-nous.js) ───────────────────────────────
// Cada pas de dades es converteix en un pas d'aquest joc. Les caselles van a
// l'expression-box (on: 'expressio') o a sota (on: 'esquema'); el resultat de cada
// pas bo s'afegeix a l'expressió, darrere d'un «=» si ja n'hi havia un altre.

/**
 * The explanation of the last wrong answer. #step-feedback is inside the panel that closing the question hides, so with
 * ?guia= it is repeated under the expression, next to the green solution, until the next question.
 */
let explicacioFinal = '';
function mostraExplicacio() {
    if (!explicacioFinal) return;
    const p = document.createElement('p');
    p.id = 'explicacio-final';
    p.setAttribute('role', 'status');
    p.textContent = explicacioFinal;
    els.expressionBox.after(p);
}
function treuExplicacio() {
    explicacioFinal = '';
    document.getElementById('explicacio-final')?.remove();
}

/** Un tros nou de l'expressió (amb «=» al davant si ja n'hi ha un altre). */
function trosNou() {
    const tros = document.createElement('span');
    tros.className = 'pas-nou';
    if (els.expressionBox.querySelector('.pas-nou')) tros.appendChild(mkSpan('=', 'expr-eq'));
    els.expressionBox.appendChild(tros);
    return tros;
}
/** Escriu el resultat d'un pas bo: al tros de les caselles (si n'hi ha) o en un de nou. */
function escriuResultat(tros, html) {
    if (!html) return;
    const lloc = tros || trosNou();
    lloc.querySelectorAll('input, .pas-caselles').forEach(el => el.remove());
    lloc.appendChild(mkSpan(html, 'expr-result'));
}
function casella(id, classe, decimal = false) {
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.className = classe;
    inp.id = id;
    inp.autocomplete = 'off';
    if (decimal) inp.dataset.coma = 'true'; // al teclat dels tàctils, la tecla − fa de coma
    return inp;
}
const valorDe = id => (document.getElementById(id) || {}).value || '';
/** Un exponent amb la seva base: base^[casella] (dins d'un embolcall, com al repte 1). */
function exponentAmbBase(base, id) {
    const wrap = document.createElement('span');
    wrap.className = 'expr-base-sup expr-base-sup-pad pas-caselles';
    wrap.appendChild(mkSpan(base));
    wrap.appendChild(casella(id, 'expr-sup-input'));
    return wrap;
}

/** El que es diu d'un pas que ja surt fet (la primera activitat), segons la mena: els dels reptes 4 (aⁿ negatiu) i 5. */
const FETS_NOUS = {
    tria: (pas, { dades: { a, n } }) =>
        `Un exponent negatiu vol dir l'invers: ${a}<sup>−${n}</sup> = 1/${a}<sup>${n}</sup>.`,
    decimal: (pas, { tipus }) =>
        `${tipus === 'producte' ? 'Multiplica' : 'Divideix'} les mantisses: ${pas.prefix} = ${ESCRIPTURA_POT.dec(pas.solucio)}.`,
    exponent: (pas, { tipus }) =>
        `${tipus === 'producte' ? 'Suma' : 'Resta'} els exponents: ${pas.prefix} = 10${ESCRIPTURA_POT.supHtml(pas.solucio)}.`,
};

function passosNous(p) {
    return p.passos.map(pas => {
        const step = { title: pas.titol, tros: null, missatgeError: '', fet: () => FETS_NOUS[pas.mena](pas, p) };
        // El resultat de comprova(): bo (true), avís (no resta intents) o error (amb el seu missatge)
        const valora = r => {
            if (r.estat === 'ok') return true;
            if (r.estat === 'avis') {
                els.stepFeedback.innerText = r.missatge;
                els.stepFeedback.className = 'important';
            } else if (MODE_GUIA && state.attemptsLeft > 1) {
                // Read before penalize(), which subtracts the attempt later: >1 means one is left after this error
                step.missatgeError = r.pista || PISTA_GENERICA;
            } else {
                step.missatgeError = r.missatge || '';
                explicacioFinal = MODE_GUIA ? step.missatgeError : '';
            }
            return false;
        };
        const senseEsquema = c => {
            c.innerHTML = '';
            els.stepBtns.innerHTML = '';
        };
        step.buildBtns = () => {
            els.stepBtns.innerHTML = '';
        };
        if (pas.mena === 'tria') {
            step.hideBtnOk = true;
            step.buildSchema = buildEmpty();
            step.buildBtns = buildBtnSelect(pas.opcions.map(([value, label]) => ({ label, value })));
            step.validate = () => valora(comprova(pas, selectedOption));
        } else if (pas.on === 'esquema') {
            step.buildSchema = c => {
                senseEsquema(c);
                c.appendChild(mkSpan(pas.prefix, 'schema-text'));
                c.appendChild(mkSpan('=', 'schema-eq'));
                if (pas.mena === 'exponent') c.appendChild(exponentAmbBase(pas.base, 'step-input'));
                else c.appendChild(casella('step-input', 'schema-input schema-input-llarg', true));
            };
            step.validate = () => valora(comprova(pas, valorDe('step-input')));
        } else {
            step.buildSchema = senseEsquema;
            step.appendToExpr = () => {
                const tros = trosNou();
                step.tros = tros;
                if (pas.mena === 'exponent') tros.appendChild(exponentAmbBase(pas.base, 'step-input'));
                else if (pas.mena === 'fraccio') {
                    const f = document.createElement('span');
                    f.className = 'expr-frac pas-caselles';
                    const [num, den] = [document.createElement('span'), document.createElement('span')];
                    num.className = 'expr-frac-num';
                    den.className = 'expr-frac-den';
                    num.appendChild(casella('step-input-num', 'expr-inline-input expr-frac-input'));
                    den.appendChild(casella('step-input-den', 'expr-inline-input expr-frac-input'));
                    f.append(num, den);
                    tros.appendChild(f);
                } else {
                    // notacio: [mantissa] · 10^[exponent]
                    const grup = document.createElement('span');
                    grup.className = 'pas-caselles';
                    grup.appendChild(casella('step-input-mant', 'expr-inline-input', true));
                    grup.appendChild(mkSpan('&thinsp;·&thinsp;', 'expr-op'));
                    grup.appendChild(exponentAmbBase('10', 'step-input-exp'));
                    tros.appendChild(grup);
                }
            };
            step.validate = () => {
                if (pas.mena === 'exponent') return valora(comprova(pas, valorDe('step-input')));
                if (pas.mena === 'fraccio')
                    return valora(comprova(pas, { num: valorDe('step-input-num'), den: valorDe('step-input-den') }));
                return valora(comprova(pas, { m: valorDe('step-input-mant'), e: valorDe('step-input-exp') }));
            };
        }
        step.onCorrect = pas.resultat ? () => escriuResultat(step.tros, pas.resultat) : null;
        return step;
    });
}

// ================================================================
// SISTEMA GENÈRIC DE PASSOS
// ================================================================

function showCurrentStep() {
    const step = currentSteps[currentStepIdx];

    // [ROUND 7 — initFeedback: feedback permanent precarregat; altrament neteja]
    // [ROUND 8 — visualització de initFeedback deshabilitada temporalment]
    if (els.stepFeedback) {
        els.stepFeedback.innerText = '';
        els.stepFeedback.className = '';
        /* DISABLED: if (step.initFeedback) { ... } */
    }

    els.stepTitle.innerHTML = step.title;

    // [ROUND 2 — si el pas té appendToExpr, afegeix l'input directament a l'expression-box
    //            i amaga la schema-row; altrament, usa el flux normal]
    if (step.appendToExpr) {
        const abans = new Set(els.expressionBox.childNodes);
        step.appendToExpr(els.expressionBox);
        step.nodesExpr = [...els.expressionBox.childNodes].filter(n => !abans.has(n));
        els.stepSchema.style.display = 'none';
        els.stepSchema.innerHTML = '';
    } else {
        els.stepSchema.style.display = '';
        step.buildSchema(els.stepSchema);
    }

    // Construeix botons (si n'hi ha)
    if (step.buildBtns) step.buildBtns(els.stepBtns);

    // [ROUND 1 — ocultar botó OK en passos de botons (auto-submit); mostrar-lo en passos d'input]
    els.btnSubmitStep.style.display = step.hideBtnOk ? 'none' : '';

    els.currentStep.classList.add('active');
    els.resolutionPanel.style.display = 'flex';

    // Focus al primer input editable (schema-row o expression-box)
    setTimeout(() => {
        const first = els.stepSchema.querySelector('input') || els.expressionBox.querySelector('input:not([readonly])');
        if (first) {
            if (isTouchDevice()) {
                showCustomKeyboard(first);
            } else {
                first.focus();
            }
        }
    }, 120);
}

function flashError() {
    // [ROUND 2+5 — busca inputs tant a schema-row com a expression-box]
    const allInputs = [
        ...els.stepSchema.querySelectorAll('input'),
        ...els.expressionBox.querySelectorAll('.expr-sup-input, .expr-inline-input'),
    ];
    allInputs.forEach(inp => {
        inp.classList.add('error-flash');
        setTimeout(() => inp.classList.remove('error-flash'), 300);
    });
    // Flash botons seleccionats (si és un pas de botons)
    els.stepBtns.querySelectorAll('.schema-btn.selected').forEach(btn => {
        btn.classList.add('error-flash');
        setTimeout(() => btn.classList.remove('error-flash'), 300);
    });
    // Flash botó OK
    els.btnSubmitStep.classList.add('error-shake');
    setTimeout(() => els.btnSubmitStep.classList.remove('error-shake'), 300);
}

function clearAndFocus() {
    // [ROUND 2+5 — buida inputs tant a schema-row com a expression-box]
    const allInputs = [
        ...els.stepSchema.querySelectorAll('input'),
        ...els.expressionBox.querySelectorAll('.expr-sup-input, .expr-inline-input'),
    ];
    // Es buiden totes les caselles menys les bloquejades (les que ja són bones, en verd). No es mira
    // readOnly: als tàctils, el teclat propi també posa readonly a la casella on escriu
    allInputs.forEach(inp => {
        if (inp.dataset.locked !== 'true') {
            inp.value = '';
            // Restablir estil si estava marcat en vermell
            inp.style.color = '';
            inp.style.borderColor = '';
            inp.style.background = '';
            inp.style.fontWeight = '';
        }
    });
    const first = allInputs.find(inp => inp.dataset.locked !== 'true') || null;
    if (first) {
        if (isTouchDevice()) {
            showCustomKeyboard(first);
            kbMarkForOverwrite(first); // després de showCustomKeyboard, que ho desfaria
        } else {
            first.focus();
        }
    }
    // Desselecciona botons
    els.stepBtns.querySelectorAll('.schema-btn').forEach(b => b.classList.remove('selected'));
    selectedOption = null;
}

function checkStep() {
    if (state.isTransitioning || isPenalizing) return;

    const step = currentSteps[currentStepIdx];

    // Tots els passos usen validate()
    // [ROUND 7 — preserva initFeedback si n'hi ha; altrament neteja]
    if (els.stepFeedback && !step.initFeedback) {
        els.stepFeedback.innerText = '';
        els.stepFeedback.className = '';
    }
    const res = step.validate();

    if (res !== true && step.corregeix && MODE_GUIA) {
        // El signe, fallat: es diu quin és, i per què, i l'alumne calcula el valor
        signeFallat = true;
        const text = step.corregeix();
        currentStepIdx++;
        showCurrentStep();
        els.stepFeedback.innerText = text;
        els.stepFeedback.className = 'signe';
        return;
    }
    if (res !== true) {
        // [ROUND 9 — si validate ha escrit un avís suau al feedback, no penalitzar ni buidar]
        // A text left by validate() is a soft warning (class «important») unless it is an error: the partial check of
        // repte 3 («Mantissa incorrecta.», «Exponent incorrecte.») is a real mistake and costs an attempt
        const hasSoftWarning =
            els.stepFeedback &&
            els.stepFeedback.innerText !== '' &&
            !['error', 'signe'].includes(els.stepFeedback.className);
        if (!hasSoftWarning) {
            if (avisaCasellaBuida()) return; // una casella buida no és un error: no gasta cap intent
            flashError();
            penalize();
            if (state.attemptsLeft > 0) clearAndFocus();
            // Reptes 4 i 5: l'error típic que s'ha reconegut, i per què
            if (step.missatgeError) {
                els.stepFeedback.innerText = step.missatgeError;
                els.stepFeedback.className = 'error';
                step.missatgeError = '';
            }
        }
        return;
    }

    if (step.onCorrect) step.onCorrect();
    currentStepIdx++;

    if (currentStepIdx >= currentSteps.length) {
        finalizeProblem();
    } else {
        // Petit delay per veure el feedback d'onCorrect si n'hi ha
        setTimeout(() => showCurrentStep(), step.onCorrect ? 600 : 0);
    }
}

// ================================================================
// SELECCIÓ DE REPTE I FLUX DE JOC
// ================================================================

function selectRepte(n) {
    selectedRepte = n;
    startGame();
}

// Torna al menú general de potències (els 5 reptes). Es recarrega la pàgina: així no queda cap
// temporitzador ni estat de la partida anterior. Si ja hi ha progrés, es demana confirmació.
function tornaAlMenu() {
    const hiHaProgres =
        state.sessionScores.length > 0 ||
        state.currentSession > 0 ||
        state.currentOperation > 0 ||
        state.sessionScore > 0;
    if (
        hiHaProgres &&
        !confirm("Vols tornar al menú de potències? Perdràs el progrés d'aquest repte (i el codi, si no l'has copiat).")
    ) {
        return;
    }
    window.location.reload();
}

// Afegeix «Torna al menú de potències» a les pantalles injectades per game-core.js
function afegeixBotonsMenu() {
    const finalRow = document.querySelector('#final-results > div:last-child');
    if (finalRow) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn-submit';
        b.style.backgroundColor = 'var(--primary-dark)';
        b.textContent = '☰ Torna al menú de potències';
        b.addEventListener('click', tornaAlMenu);
        finalRow.appendChild(b);
    }
    const sessionEnd = document.getElementById('session-end-screen');
    if (sessionEnd) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn-back-menu';
        b.textContent = '☰ Torna al menú de potències';
        b.addEventListener('click', tornaAlMenu);
        sessionEnd.appendChild(b);
    }
}

function updateUI() {
    els.sessionDisplay.innerText = `Sessió ${state.currentSession + 1} de ${TOTAL_SESSIONS}`;
    els.lvlDisplay.innerText = `Exercici ${PRIMERA ? Primera.compte() : comptePreguntes()}`;
    els.scoreDisplay.innerText = `Punts: ${state.sessionScore}`;
    els.attemptsDisplay.innerText = `Intents: ${state.attemptsLeft}`;
    els.attemptsDisplay.className = 'attempts-counter';
    if (state.attemptsLeft < 3) els.attemptsDisplay.classList.add('danger');
}

function buildLevel() {
    state.attemptsLeft = MAX_INTENTS;
    treuExplicacio();
    state.isTransitioning = false;
    isPenalizing = false;

    if (state.currentOperation === 0) usedProblems = new Set();
    // La prova de nivell: el repte de cada pregunta el diu l'escala, i el graó va amb la pregunta a la Maryam
    // (la posició de l'escala, les ben fetes fins ara: la segona ocasió repeteix la posició, js/prova-reserva.js)
    const posicio = PROVA ? Prova.posicio(fetesProva()) : 0;
    if (PROVA) {
        selectedRepte = Prova.nivellDe(ESCALA, posicio);
        marcaPregunta({ nivell: Prova.passDe(ESCALA, posicio) });
    }

    // Color de fons progressiu

    // Genera el problema (a la prova, cada nivell comença com un repte nou: la seva primera pregunta, la 0)
    const opIdx = PROVA ? Prova.dinsDelNivell(ESCALA, posicio) : state.currentOperation;
    let p, key;
    let tries = 0;
    do {
        if (selectedRepte === 1) p = genRepte1(opIdx);
        else if (selectedRepte === 2) p = genRepte2(opIdx);
        else if (selectedRepte === 3) p = genRepte3(opIdx);
        else {
            p = (selectedRepte === 4 ? generaRepte4 : generaRepte5)(opIdx);
            p.type = 'nou';
        }
        key = p.type === 'nou' ? p.text : JSON.stringify({ t: p.type, ...p });
        tries++;
    } while (usedProblems.has(key) && tries < 30);
    usedProblems.add(key);
    currentProblem = p;
    // «Mira com es resol»: el nivell de la resolució pas a pas (repte 1: producte 1, quocient 2, potència d'una
    // potència 3; repte 2 → 4; 3 → 5; 4 → 6; 5 → 7)
    // (la prova no el mostra: obrir-lo faria que la pregunta no comptés com a ben feta)
    if (els.miraCom) els.miraCom.style.display = PROVA ? 'none' : '';
    if (els.miraCom && !PROVA) {
        const nivell = selectedRepte === 1 ? { prod: 1, quot: 2, powpow: 3 }[p.type] : selectedRepte + 2;
        els.miraCom.href = `resolucio.html?activitat=potencies&nivell=${nivell}`;
    }

    posaPassos(p);
    showCurrentStep();
    updateUI();
}

/** L'expressió i els passos d'un exercici del repte triat. */
function posaPassos(p) {
    // Renderitza l'expressió
    renderExpr(p);

    // Construeix els passos
    if (selectedRepte === 1) currentSteps = buildStepsRepte1(p);
    else if (selectedRepte === 2) currentSteps = buildStepsRepte2(p);
    else if (selectedRepte === 3) currentSteps = buildStepsRepte3(p);
    else currentSteps = passosNous(p);

    currentStepIdx = 0;
    signeFallat = false;
}

/**
 * La primera activitat: posa un exercici. Els primers passos poden sortir ja fets: `fets`, quants; o `meus`, quants en fa
 * l'alumne (els últims). El de notació científica es fa d'un sol cop: a mitges, la mantissa ja hi és.
 */
function posaExercici({ repte, p, solucio }, { fets = 0, meus = null } = {}) {
    state.attemptsLeft = MAX_INTENTS;
    treuExplicacio();
    state.isTransitioning = isPenalizing = false;
    selectedRepte = repte;
    currentProblem = p;
    solucioPrimera = solucio;
    posaPassos(p);
    const caixa = document.createElement('div');
    caixa.className = 'primera-fets';
    document.querySelector('.primera-fets')?.remove();
    const escriu = text => {
        const par = document.createElement('p');
        par.innerHTML = text;
        caixa.append(par);
    };
    const quants = repte === 3 ? 2 : currentSteps.length;
    const escrits = Math.min(quants - 1, meus === null ? fets : Math.max(0, quants - meus));
    if (repte !== 3)
        for (; currentStepIdx < escrits; currentStepIdx++) {
            const pas = currentSteps[currentStepIdx];
            escriu(pas.fet());
            if (pas.onCorrect) pas.onCorrect();
        }
    if (repte === 3 && escrits) currentSteps[0].title = `Escriu l'exponent:`;
    showCurrentStep();
    if (repte === 3 && escrits) {
        escriu(`La mantissa ha de ser entre 1 i 10: ${p.mantissaStr}.`);
        const mantissa = document.getElementById('step-input-mant');
        mantissa.value = p.mantissaStr;
        currentSteps[0].validate(); // la deixa en verd i bloquejada
    }
    if (escrits) {
        els.stepFeedback.innerText = ''; // (el que en diria ja és a dalt)
        els.stepFeedback.className = '';
        els.currentStep.before(caixa);
    }
    updateUI();
}

function amagaExercici() {
    state.isTransitioning = true;
    hideCustomKeyboard();
}

function penalize() {
    if (isPenalizing || state.isTransitioning) return;
    isPenalizing = true;
    els.attemptsDisplay.classList.add('blink');
    setTimeout(() => {
        els.attemptsDisplay.classList.remove('blink');
        state.attemptsLeft--;
        isPenalizing = false;
        updateUI();
        if (state.attemptsLeft <= 0) {
            state.isTransitioning = true;
            els.resolutionPanel.style.display = 'none';
            finalizeProblem(0);
        }
    }, 900);
}

// [ROUND 4 — mostra la solució correcta a l'expression-box quan els intents s'esgoten]
// Reconstrueix l'expressió original i afegeix el resultat en verd.
function showCorrectAnswer(p) {
    renderExpr(p); // torna a dibuixar l'expressió original (elimina l'input pendent)
    // addEqSign() ja és cridat per renderExpr; afegim el resultat en verd
    switch (p.type) {
        case 'prod':
        case 'quot':
        case 'powpow':
            showResult(`${p.base}<sup class="expr-sup">${p.result}</sup>`);
            break;
        case 'baseneg':
            showResult(String(p.result));
            break;
        case 'nou':
            showResult(p.solucioHtml);
            break;
        case 'notsci':
            if (p.dir === 'to_sci') {
                const expStr = p.exp < 0 ? `(${p.exp})` : String(p.exp);
                showResult(`${p.mantissaStr}&thinsp;·&thinsp;10<sup class="expr-sup">${expStr}</sup>`);
            } else {
                showResult(String(p.value));
            }
            break;
    }
}

function finalizeProblem(forcedPoints) {
    if (forcedPoints === undefined) forcedPoints = null;
    const codi = forcedPoints === 0 || signeFallat ? 4 : Math.min(MAX_INTENTS - state.attemptsLeft + 1, 3);
    if (PRIMERA) {
        if (Primera.esPregunta()) recordResult(codi);
        state.isTransitioning = true;
        hideCustomKeyboard();
        els.currentStep.classList.remove('active');
        els.resolutionPanel.style.display = 'none';
        Primera.acabada(codi < 4 ? Math.min(codi, 2) : 0, solucioPrimera);
        return;
    }
    recordResult(codi);
    if (PROVA && !MODE_GUIA) provaLocal.push({ encert: codi <= 3, intents: codi, ajuda: false });
    state.isTransitioning = true;
    hideCustomKeyboard();
    els.currentStep.classList.remove('active');
    els.resolutionPanel.style.display = 'none';

    const pts = signeFallat ? 0 : forcedPoints !== null ? forcedPoints : puntsDeLaPregunta();

    // A la prova de nivell, la sessió s'acaba a la primera pregunta que no surt bé, i no es corregeix
    if (PROVA) {
        const prova = { darrera: !Prova.continua(ESCALA, fetesProva()), ambPunts: !PROVA_MARYAM };
        acabaPregunta(pts, { encert: codi < 4, ...prova });
        return;
    }

    // [ROUND 4 — si intents esgotats (pts=0), mostra la solució correcta en verd]
    if (pts === 0 && (forcedPoints === 0 || !signeFallat)) {
        showCorrectAnswer(currentProblem);
        mostraExplicacio();
    }

    acabaPregunta(pts, { encert: codi < 4, avis: signeFallat && forcedPoints !== 0 ? AVIS_SIGNE : undefined });
}

// La prova de nivell no posa nota: diu que ja està (i, amb la Maryam, que hi torni)
if (PROVA)
    fixaResumFinal(
        () =>
            `<p class="prova-feta" style="font-size:1.1em;line-height:1.5;max-width:28em;">Ja has acabat la prova de nivell. ${
                MODE_GUIA ? 'Torna a la Maryam: amb això, ja sap per on començar.' : 'Gràcies!'
            }</p>`
    );

// ================================================================
// TECLAT
// ================================================================
document.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
        if (els.gameScreen.style.display !== 'none' && els.resolutionPanel.style.display !== 'none') {
            e.preventDefault();
            if (!state.isTransitioning && !isPenalizing) checkStep();
        }
    }
});

/** Les caselles de l'esquema i les de l'expressió que encara es poden escriure (el numerador d'una fracció…). */
function casellesObertes() {
    return [
        ...els.stepSchema.querySelectorAll('input'),
        ...els.expressionBox.querySelectorAll('input:not([readonly])'),
    ];
}

/** Si queda alguna casella buida, hi porta el focus, ho diu i torna true. */
function avisaCasellaBuida() {
    const buida = casellesObertes().find(i => i.value.trim() === '');
    if (!buida) return false;
    els.stepFeedback.innerText = AVISOS.buit;
    els.stepFeedback.className = 'important';
    if (isTouchDevice()) showCustomKeyboard(buida);
    else buida.focus();
    return true;
}

function checkCurrentCell() {
    // La tecla → va a la casella buida següent i, si no n'hi ha, comprova
    const inputs = casellesObertes();
    if (!inputs.length) {
        checkStep();
        return;
    }
    const firstEmpty = inputs.find(i => i.value.trim() === '');
    if (firstEmpty) {
        showCustomKeyboard(firstEmpty);
    } else {
        checkStep();
    }
}

// ================================================================
// ARRENCADA
// ================================================================
registerScreens(['selection-screen', 'game-screen', 'session-end-screen', 'final-screen']);
injectSharedHTML();
// obert amb un repte o com a prova, el menú no s'hi veu mai (tornar-hi el tornaria a obrir igual)
if (!PROVA && !repteUrl && !PRIMERA) afegeixBotonsMenu();
validateConfig();
initCustomKeyboard({ allowNegative: true });
if (PRIMERA) {
    if (els.miraCom) els.miraCom.style.display = 'none';
    const enfoca = () => {
        const casella = casellesObertes()[0];
        if (casella && !isTouchDevice()) casella.focus({ preventScroll: true });
        else if (casella) showCustomKeyboard(casella);
    };
    Primera.comenca({ posaExercici, amagaExercici, enfoca });
} else if (PROVA) selectRepte(Prova.nivellDe(ESCALA, 0));
else if (repteUrl) selectRepte(repteUrl);
else showScreen('selection-screen');
