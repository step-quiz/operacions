/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/game-core.js
 *
 * ── FORMAT DE CODI v2 ───────────────────────────────────────────────────────
 *
 *   Lsss-DDMM-HHMM-EE-D-S-QQ-NNN-RRRRRRRRRRRRRRRRRRRRRRRRRRRRRR  (59-79 chars)
 *
 *   L     1   Lletra de control antifrau
 *   sss   3   Salt aleatori (3 lletres minúscules)
 *   DDMM  4   Data
 *   HHMM  4   Hora i minuts
 *   EE    2   Codi d'exercici (taula EXERCISE_CODES de js/exercise-codes.js)
 *   D     1   Dificultat: 0=sense nivells, 1-3=nivell triat
 *   S     1   Sessions completades (1-5)
 *   QQ    2   Preguntes per sessió (01-10)
 *   NNN   3   Nota x10 arrodonida (000-100). Ex: 7,5 -> 075
 *   RRR 30-50 Resultats per pregunta, sessió rere sessió (S × QQ, mínim 30):
 *               1=encertada al 1r intent
 *               2=encertada al 2n intent
 *               3=encertada al 3r intent o posterior
 *               4=fallada (intents esgotats)
 *               0=posicio buida
 *
 * ── CHECKSUM ────────────────────────────────────────────────────────────────
 *   lletraNova() de js/codi-verificacio.js: cobreix la nota, la data, l'hora
 *   i també l'exercici, la dificultat, les sessions, les preguntes i els
 *   resultats (des del 18/10/2026; la fórmula d'abans només cobria els tres
 *   primers). Detalls al capdamunt d'aquell fitxer.
 *
 * ── FINAL DE CADA PREGUNTA ──────────────────────────────────────────────────
 *   acabaPregunta(punts) suma els punts (sumaPunts), mostra la franja «Molt bé!
 *   +N punts» / «Intents esgotats» amb el botó «Següent» (js/seguent.js) i, quan
 *   l'alumne el prem, passa a la pregunta següent o acaba la sessió. Mai no es
 *   passa de pregunta sol. Els punts surten de puntsDeLaPregunta() (10 menys 2
 *   per error, js/punts.js) i sumaPunts() és l'única manera de sumar-los a
 *   state.sessionScore (tests/check-repo.js ho comprova).
 *
 * ── COM REGISTRAR RESULTATS PER PREGUNTA ────────────────────────────────────
 *   Cridar recordResult(codi) en finalitzar cada pregunta:
 *
 *   // Resposta CORRECTA (state.attemptsLeft sense decrementar per aquest intent):
 *   recordResult(Math.min(MAX_INTENTS - state.attemptsLeft + 1, 3));
 *
 *   // Fallo definitiu:
 *   recordResult(4);
 *
 * ── DIFICULTAT ──────────────────────────────────────────────────────────────
 *   Es llegeix automaticament del parametre URL ?nivell=N.
 *   Jocs sense nivells no han de fer res (D=0 per defecte).
 *
 * ── MODE «ESVAÏMENT» (?esvaiment=1, js/esvaiment.js) ────────────────────────
 *   No es genera mai el codi (copiarResultats() surt de seguida i el botó
 *   s'amaga) i la pantalla final mostra estrelles en lloc de la nota.
 * ── ACTIVITATS SENSE CODI (APP_CONFIG.senseCodi: true, js/config.js) ───────
 *   Les de Batxillerat que fan servir aquest motor: no hi ha icona «Codi», el
 *   botó «Copiar codi» no surt (ni a la pantalla final ni a l'informe) i
 *   codiFinal() no en genera cap. La nota es veu com sempre.
 *
 * ── COM S'USA (mòdul ES) ────────────────────────────────────────────────────
 *   import { state, startGame, recordResult } from '../game-core.js';
 *   - L'estat de la partida és a `state` (state.attemptsLeft, state.sessionScore…).
 *   - El joc ha d'exposar a window les funcions que aquest mòdul crida:
 *       Object.assign(window, { buildLevel });            // obligatòria
 *       Object.assign(window, { checkCurrentCell });      // si fa servir el teclat
 *     i cridar sempre window.buildLevel() (les sessions fixes l'embolcallen).
 * ============================================================================
 */

import {
    TOTAL_SESSIONS,
    TOTAL_OPERATIONS,
    MAX_ENLLOC_MITJANA,
    MAX_INTENTS,
    SENSE_CODI,
    PROVA_NIVELL,
} from './config.js';
import * as Reserva from './prova-reserva.js'; // la prova de nivell: quan s'acaba (i «No recordo res»)
import { EXERCISE_CODES } from './exercise-codes.js'; // taula única compartida amb l'analitzador
import { avisaCodiLlest, generaCodi, obreFinestraCodi, posaIconaCodi } from './codi-finestra.js'; // icona i finestra del codi
import { FixedSessions } from './fixed-sessions.js';
// Una sessió fixa del professorat (?fixed=A/B/C): amaga el codi. En mode guia FixedSessions només sembra l'atzar.
const SESSIO_FIXA = !!FixedSessions && !FixedSessions.guia;
import { ESVAIMENT } from './esvaiment.js'; // mode «Esvaïment» (?esvaiment=1): no dona codi
import { PUNTS_MAX, puntsAmbErrors, validaPunts } from './punts.js'; // la regla única dels punts
import { TITOL_NO_RESOLTA_MARYAM, mostraSeguent, TITOL_FINAL } from './seguent.js'; // la franja del final de pregunta amb el botó «Següent»
import { hideCustomKeyboard, injectaTeclat } from './teclat.js'; // el teclat numèric propi
import { htmlDeResposta } from './text-formula.js'; // l'informe final, sense codi TeX a la vista
import {
    botoTornada,
    dadesRetorn,
    desaProgres,
    llegeixProgres,
    MODE_GUIA,
    restauraGuia,
    tancaPregunta,
    tancaPreguntaNoRecorda,
    TESTIMONI,
} from './guia.js'; // el «mode guia» (?guia=): només fa res si la Maryam obre l'activitat
import './arrencada.js'; // mostra la pàgina quan l'arrencada ha acabat (amb guia=, repte= o prova=)

// ── NOMBRE MÀXIM DE RESULTATS AL CODI ────────────────────────────────────────
// El generador d'enllaços permet fins a 5 sessions × 10 preguntes = 50.
export const MAX_RESULTS = 50;

// ── DIFICULTAT (llegida automaticament de l'URL) ─────────────────────────────
const _urlNivell = new URLSearchParams(window.location.search).get('nivell');

// ── ESTAT COMPARTIT DEL JOC ──────────────────────────────────────────────────
// Tot l'estat en un sol objecte perquè els jocs el puguin modificar
// (state.attemptsLeft--, state.sessionScore += …): una variable importada d'un
// altre mòdul es pot llegir però no reassignar.
export const state = {
    // ?nivell= va de 0 a 3, o fins a APP_CONFIG.maxNivell si l'activitat en té més (Equacions: 5, decisió 54)
    currentDifficulty: _urlNivell
        ? Math.min(Math.max(parseInt(_urlNivell, 10) || 0, 0), (window.APP_CONFIG && window.APP_CONFIG.maxNivell) || 3)
        : 0,
    // El camp D del codi, si l'activitat el fixa (p. ex. Inequacions: el tipus i el nivell); si no, la dificultat
    dificultatCodi: null,
    sessionHistory: [],
    sessionResults: [], // codis per pregunta [1,2,3,4,…] (màxim MAX_RESULTS)
    currentSession: 0,
    currentOperation: 0,
    sessionScore: 0,
    sessionScores: [],
    attemptsLeft: 0,
    isTransitioning: false,
    preguntesFetes: 0, // preguntes acabades (per dir quantes en falten abans de donar el codi)
};

// ── VALIDACIO DE CONFIGURACIO ────────────────────────────────────────────────
export function validateConfig() {
    const errors = [];
    const isPosInt = n => Number.isInteger(n) && n > 0;
    if (!isPosInt(TOTAL_SESSIONS)) errors.push('TOTAL_SESSIONS ha de ser un enter positiu.');
    if (!isPosInt(TOTAL_OPERATIONS)) errors.push('TOTAL_OPERATIONS ha de ser un enter positiu.');
    if (!isPosInt(MAX_INTENTS)) errors.push('MAX_INTENTS ha de ser un enter positiu.');
    if (![0, 1].includes(MAX_ENLLOC_MITJANA)) errors.push('MAX_ENLLOC_MITJANA ha de ser 0 o 1.');
    if (errors.length) {
        const msg = 'Configuració invàlida:\n- ' + errors.join('\n- ');
        console.error(msg);
        alert(msg);
        throw new Error(msg);
    }
}

// ── GESTIO DE PANTALLES ──────────────────────────────────────────────────────
let _allScreenIds = ['game-screen', 'session-end-screen', 'final-screen'];
export function registerScreens(ids) {
    _allScreenIds = ids;
}
export function showScreen(id) {
    _allScreenIds.forEach(s => {
        const el = document.getElementById(s);
        if (el) el.style.display = 'none';
    });
    const target = document.getElementById(id);
    if (target) target.style.display = 'block';
}

// ── INICI I FI DEL JOC ──────────────────────────────────────────────────────
export function startGame() {
    // Sessions fixes (?fixed=A/B/C): cada crida a buildLevel() torna a sembrar
    // l'atzar amb (sessió, pregunta). Així una pregunta no depèn del que l'alumne
    // hagi fet a les anteriors i és la mateixa per a tothom (js/fixed-sessions.js).
    if (FixedSessions) FixedSessions.wrap('buildLevel', () => `s${state.currentSession}-q${state.currentOperation}`);
    state.currentSession = 0;
    state.sessionScores = [];
    state.sessionHistory = [];
    state.sessionResults = [];
    state.preguntesFetes = 0;
    showScreen('game-screen');
    posaNoRecordo(); // només a la prova de nivell que obre la Maryam
    // Mode guia: si l'alumne ja havia començat aquesta activitat (el mateix testimoni) i la va tancar sense voler,
    // continua on ho havia deixat, amb les mateixes preguntes (js/guia.js, js/fixed-sessions.js).
    const progres = llegeixProgres({ act: ACTIVITAT_GUIA, operacions: TOTAL_OPERATIONS, sessions: TOTAL_SESSIONS });
    if (progres) reprenSessio(progres);
    else startSession();
}

const ACTIVITAT_GUIA =
    (typeof window !== 'undefined' && window.location
        ? window.location.pathname.split('/').pop() || 'index'
        : 'index'
    ).replace(/\.html$/, '') || 'index';

/**
 * Torna a l'estat desat després de l'última pregunta acabada. Les preguntes ja fetes es tornen a muntar en silenci,
 * en el mateix ordre (la mateixa llavor per pregunta): així les activitats que eviten repetir preguntes (p. ex.
 * usedQuestions a llenguatge-algebraic) tenen la mateixa llista, i la pregunta següent és la mateixa d'abans.
 */
function reprenSessio(p) {
    state.currentSession = 0;
    state.sessionScore = p.punts;
    state.sessionResults = p.resultats.slice();
    state.sessionHistory = p.historial.slice();
    state.preguntesFetes = p.fetes;
    restauraGuia(p.guia);
    for (let i = 0; i < Math.min(p.seguent, TOTAL_OPERATIONS); i++) {
        state.currentOperation = i;
        if (typeof window.buildLevel === 'function') window.buildLevel();
    }
    const marcador = document.getElementById('score-display');
    if (marcador) marcador.textContent = `Punts: ${state.sessionScore}`;
    if (p.final === true || (!PROVA_NIVELL && p.seguent >= TOTAL_OPERATIONS)) {
        state.currentOperation = Math.min(p.seguent, TOTAL_OPERATIONS) - 1;
        // Amb la Maryam, mai la pantalla final (el David): si l'alumne va tancar just quan havia de tornar, la franja
        // de l'última pregunta, «Ja està, gràcies!» i «Torna a la Maryam», com si l'acabés de respondre
        const tornada =
            state.currentSession + 1 >= TOTAL_SESSIONS && (document.getElementById('fila-maryam') || botoTornada());
        if (tornada) {
            state.isTransitioning = true;
            hideCustomKeyboard();
            mostraSeguent({
                punts: null,
                encert: true,
                ultima: true,
                titol: TITOL_FINAL,
                boto: tornada,
                neutre: true,
                onSeguent: endSession,
            });
            return;
        }
        endSession();
        return;
    }
    state.currentOperation = p.seguent;
    state.isTransitioning = false;
    if (typeof window.buildLevel === 'function') window.buildLevel();
}

export function startSession() {
    state.currentOperation = 0;
    state.sessionScore = 0;
    if (typeof window.buildLevel === 'function') window.buildLevel();
}

export function endSession() {
    state.sessionScores.push(state.sessionScore);
    if (state.currentSession + 1 >= TOTAL_SESSIONS) {
        // El codi es genera ara, un sol cop: la icona «Codi» i el botó «Copiar codi» mostren sempre aquest
        if (codiFinal()) avisaCodiLlest();
        renderFinalSummary();
        showScreen('final-screen');
    } else {
        showScreen('session-end-screen');
        const titleEl = document.getElementById('session-end-title');
        if (titleEl) titleEl.innerText = `Sessió ${state.currentSession + 1} completada`;
        const btnEl = document.getElementById('btn-next-session');
        if (btnEl) {
            // [FIX M7] Text temporal durant l'espera d'1s
            btnEl.style.display = 'none';
            const waitMsg = document.createElement('div');
            waitMsg.id = 'session-wait-msg';
            waitMsg.style.cssText = 'color:var(--text-muted);font-size:0.95em;margin-top:10px;text-align:center;';
            waitMsg.innerText = 'Preparant sessió següent…';
            btnEl.parentNode.insertBefore(waitMsg, btnEl.nextSibling);
            setTimeout(() => {
                btnEl.style.display = 'inline-block';
                state.isTransitioning = false;
                const msg = document.getElementById('session-wait-msg');
                if (msg) msg.remove();
            }, 1000);
        }
    }
}

export function startNextSession() {
    state.currentSession++;
    showScreen('game-screen');
    startSession();
}

// ── PUNTS DE CADA PREGUNTA ───────────────────────────────────────────────────
// Cada pregunta val com a màxim MAX_PUNTS_PREGUNTA (10) punts i cada error en treu 2
// (js/punts.js). La puntuació màxima d'una sessió és TOTAL_OPERATIONS * MAX_PUNTS_PREGUNTA.
export const MAX_PUNTS_PREGUNTA = PUNTS_MAX;
export { puntsAmbErrors };

/** Punts de la pregunta actual segons els intents gastats: 10, 8, 6… fins a 0. */
export function puntsDeLaPregunta() {
    return puntsAmbErrors(MAX_INTENTS - state.attemptsLeft);
}

/**
 * Cert si la pregunta actual acaba resolta: encara queda algun intent. Els punts no ho diuen: amb
 * ?maxintents=6, 7 o 8, una resposta bona després de 5 errors val 0 punts, i no vol dir «Intents esgotats».
 * (Una activitat que pot donar la pregunta per perduda amb intents encara per fer, com Llenguatge algebraic
 * quan només queda una opció, ha de passar `encert: false` a acabaPregunta.)
 */
export function preguntaResolta() {
    return state.attemptsLeft > 0;
}

/** El resultat de la pregunta per al codi: 1, 2 o 3 (resolta al 1r intent, al 2n o més tard) o 4 (sense resoldre). */
export function resultatDeLaPregunta() {
    return preguntaResolta() ? Math.min(MAX_INTENTS - state.attemptsLeft + 1, 3) : 4;
}

/**
 * L'única manera de sumar punts a la sessió. Rebutja els valors que no són un enter
 * de 0 a 10 (els porta dins del marge i ho diu a la consola) i posa al dia el marcador.
 * @returns {number} els punts sumats
 */
export function sumaPunts(punts) {
    const v = validaPunts(punts);
    if (!v.ok) console.error(`sumaPunts: ${punts} no són uns punts vàlids (0-${PUNTS_MAX}); se'n compten ${v.punts}`);
    state.sessionScore += v.punts;
    const marcador = document.getElementById('score-display');
    if (marcador) marcador.textContent = `Punts: ${state.sessionScore}`;
    return v.punts;
}

// El signe menys tipogràfic, com a les fórmules
const ambMenys = text => String(text).replace(/-/g, '−');

// Les que l'alumne salta amb «No recordo res» no compten: la de després és una altra del mateix lloc
const numeroPregunta = () => state.currentOperation + 1 - dadesRetorn().preguntes.filter(Reserva.saltada).length;

/**
 * «3 de 8»: quina pregunta és i quantes n'hi ha, per a la capçalera. Amb la Maryam, també a la prova de nivell (el David,
 * 25/12/2026: l'alumne ha de poder preveure quanta estona hi estarà): són com a màxim, i la Maryam li ho ha dit abans.
 * Sense la Maryam, la prova, que s'atura abans d'hora, no diu de quantes.
 */
export function comptePreguntes() {
    if (PROVA_NIVELL && !TESTIMONI) return String(state.currentOperation + 1);
    return `${numeroPregunta()} de ${TOTAL_OPERATIONS}`;
}

/**
 * Final de la pregunta actual: suma els punts, tanca el teclat i mostra la franja amb
 * el botó «Següent» (o «Veure resultats» a l'última pregunta de la sessió). Quan
 * l'alumne el prem, passa a la pregunta següent o crida `alFinal` (endSession).
 * @param {number} punts         punts de la pregunta (normalment puntsDeLaPregunta(), o 0)
 * @param {object} [o]
 * @param {string}  [o.avis]     el que diu la franja d'una pregunta acabada que no compta com a ben feta (i a l'última, que ja està)
 * @param {boolean} [o.encert]   cert si l'ha resolta (per defecte, si té punts o li queda algun intent: preguntaResolta)
 * @param {Function} [o.alFinal] què fer després de l'última pregunta (per defecte, endSession)
 * @param {Function} [o.alSeguent] com es munta la pregunta següent (per defecte, window.buildLevel)
 * @param {Element} [o.lloc]     on va la franja (per defecte, al final de #game-screen)
 * @param {string} [o.titol]     text principal, si no és el de sempre
 * @param {string} [o.solucio]   la solució: si no l'ha resolta, la franja diu «Intents esgotats. Solució: …» (mai a la
 *                               prova de nivell, que no corregeix)
 * @param {boolean} [o.darrera]  cert si la sessió s'acaba aquí abans d'hora (la prova de nivell d'equacions)
 * @param {boolean} [o.ambPunts] fals: la franja no diu els punts (la prova de nivell; amb la Maryam, no els diu mai)
 * @param {Element} [o.boto]     a l'última pregunta, aquest botó en lloc de «Veure resultats», en una franja neutra
 *                               (la prova de nivell amb la Maryam: «Torna a la Maryam», sense pantalla final)
 * Amb la Maryam (mode guia amb testimoni; el David, 14/12/2026, versió 55 de la guia), l'última pregunta de l'última
 * sessió acaba sempre així: «Ja està, gràcies!» i «Torna a la Maryam» en una franja neutra, sense punts, sense
 * «Intents esgotats» ni «Veure resultats», i sense la pantalla final.
 */
export function acabaPregunta(
    punts,
    {
        encert,
        alFinal = endSession,
        alSeguent,
        lloc,
        titol,
        solucio,
        avis,
        darrera = false,
        ambPunts = true,
        boto = null,
        directe = false,
    } = {}
) {
    const sumats = sumaPunts(punts);
    state.preguntesFetes++;
    // a la prova de nivell, la diu `darrera` (js/prova-reserva.js): una pregunta saltada en pot afegir una més
    const ultima = darrera || (!PROVA_NIVELL && state.currentOperation + 1 >= TOTAL_OPERATIONS);
    // Mode guia: la pregunta acabada queda desada, per si l'alumne tanca la pestanya sense voler (js/guia.js)
    desaProgres({
        act: ACTIVITAT_GUIA,
        operacions: TOTAL_OPERATIONS,
        sessions: TOTAL_SESSIONS,
        seguent: state.currentOperation + 1,
        punts: state.sessionScore,
        resultats: state.sessionResults,
        historial: state.sessionHistory,
        fetes: state.preguntesFetes,
        final: ultima,
    });
    hideCustomKeyboard();
    // «No recordo res»: directament a la pregunta següent, sense franja
    if (directe && !ultima) {
        state.currentOperation++;
        if (alSeguent) alSeguent();
        else window.buildLevel();
        return;
    }
    // Amb la pregunta acabada, només hi ha «Següent»: «No recordo res» torna amb la pregunta nova (el David, 22/12/2026)
    const noRecordo = document.getElementById('no-recordo');
    if (noRecordo) noRecordo.hidden = true;
    state.isTransitioning = true;
    // (la fila de «Torna a la Maryam» de la pantalla final, que ja no sortirà, passa a la franja: un sol #btn-maryam)
    const tornada = () => document.getElementById('fila-maryam') || botoTornada();
    const propi = ultima && (boto || (state.currentSession + 1 >= TOTAL_SESSIONS ? tornada() : null));
    const resolta = encert ?? (sumats > 0 || preguntaResolta());
    const ambSolucio = solucio !== undefined && !resolta && !PROVA_NIVELL && !propi;
    mostraSeguent({
        punts: ambPunts && !propi && !TESTIMONI ? sumats : null, // amb la Maryam, cap punt (el David, 31/12/2026)
        encert: resolta,
        ultima,
        lloc,
        // l'última que no surt també ensenya la solució, menys a la prova de nivell (el David, 23/12/2026)
        titol: avis
            ? `${avis}${propi ? ` ${TITOL_FINAL}` : ''}`
            : propi
              ? titol ||
                (TESTIMONI && solucio !== undefined && !resolta && !PROVA_NIVELL
                    ? `Solució: ${ambMenys(solucio)}. Ja està, gràcies!`
                    : TITOL_FINAL)
              : titol ||
                (ambSolucio
                    ? `${TESTIMONI ? TITOL_NO_RESOLTA_MARYAM : 'Intents esgotats'}. Solució: ${ambMenys(solucio)}`
                    : TESTIMONI && resolta && !sumats
                      ? 'Exercici acabat' // sense els punts, la franja no ho sabria i diria «Molt bé!»
                      : undefined),
        boto: propi || undefined,
        neutre: !!propi,
        onSeguent: () => {
            if (ultima) {
                alFinal();
            } else {
                state.currentOperation++;
                state.isTransitioning = false;
                if (noRecordo) noRecordo.hidden = false;
                if (alSeguent) alSeguent();
                else window.buildLevel();
            }
        },
    });
}

// ── «NO RECORDO RES» ─────────────────────────────────────────────────────────────────────────
// A la prova de nivell que obre la Maryam (el David, 22/12/2026): l'alumne potser no sap fins a quin punt ha oblidat el
// tema. El botó salta la pregunta sense gastar intents ni ensenyar la solució, i passa directament a la següent
// (la de reserva de la mateixa posició, js/prova-reserva.js). Cada pàgina diu quantes posicions té la prova amb
// totaloperations = posicions + la de reserva.

/** Els rectangles del que es veu al plafó (controls i text), menys els de `boto`: el que no pot tapar. */
function ocupats(boto, panell) {
    const visible = e => e !== boto && !boto.contains(e) && e.offsetParent !== null;
    const rs = [...panell.querySelectorAll('button, input, select, a[href], svg')]
        .filter(visible)
        .map(e => e.getBoundingClientRect());
    const textos = document.createTreeWalker(panell, NodeFilter.SHOW_TEXT);
    const tros = document.createRange();
    while (textos.nextNode()) {
        const t = textos.currentNode;
        if (!t.data.trim() || !t.parentElement || !visible(t.parentElement)) continue;
        tros.selectNodeContents(t);
        rs.push(...tros.getClientRects());
    }
    return rs.filter(r => r.width > 0 && r.height > 0);
}

/**
 * El posa a la mateixa fila que «OK», ben separat (el David, 24/12/2026): a sota de tot, el teclat de la tauleta o la
 * gràfica de «La recta» el deixaven fora de la vista. En un pas d'opcions, sense «OK», al racó de baix a la dreta del
 * requadre del pas. Si no hi cap sense tapar res, es queda a sota de tot.
 */
function colocaNoRecordo(boto, panell) {
    const p = panell.getBoundingClientRect();
    boto.classList.add('al-costat'); // les mides que hi tindria: en una finestra baixa el plafó és una fila i l'estira
    const w = boto.offsetWidth,
        h = boto.offsetHeight;
    const llocs = [];
    const ok = [...panell.querySelectorAll('.btn-submit, .btn-submit-schema, .btn-ok')]
        .filter(b => b.offsetParent !== null && /^(ok|comprovar?)$/i.test(b.textContent.trim()))
        .pop();
    if (ok) {
        const o = ok.getBoundingClientRect();
        const separat = Math.min(40, p.right - 8 - w - o.right);
        if (separat >= 8) llocs.push([o.right + separat, o.top + (o.height - h) / 2]);
    } else {
        const pas = [...panell.querySelectorAll('.resolution-panel, .jp-pas')].filter(e => e.offsetParent !== null)[0];
        const r = pas && pas.getBoundingClientRect();
        if (r) llocs.push([r.right - 16 - w, r.bottom - 12 - h]);
    }
    const plens = boto.hidden || !llocs.length ? [] : ocupats(boto, panell);
    const lloc = boto.hidden
        ? null
        : llocs.find(([x, y]) =>
              plens.every(r => r.left >= x + w + 6 || r.right <= x - 6 || r.top >= y + h + 4 || r.bottom <= y - 4)
          );
    boto.classList.toggle('al-costat', !!lloc);
    boto.style.left = lloc ? `${Math.round(lloc[0] - p.left - panell.clientLeft + panell.scrollLeft)}px` : '';
    boto.style.top = lloc ? `${Math.round(lloc[1] - p.top - panell.clientTop + panell.scrollTop)}px` : '';
}

/** El torna a col·locar cada cop que canvia el pas, la pregunta o la mida del plafó. */
function segueixNoRecordo(boto, panell) {
    if (typeof requestAnimationFrame !== 'function' || typeof MutationObserver !== 'function') return;
    let demanat = false;
    const recol = () => {
        if (demanat) return;
        demanat = true;
        requestAnimationFrame(() => {
            demanat = false;
            colocaNoRecordo(boto, panell);
        });
    };
    new MutationObserver(canvis => {
        if (canvis.some(c => c.target !== boto || c.attributeName === 'hidden')) recol();
    }).observe(panell, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class', 'style', 'hidden', 'disabled'],
    });
    if (typeof ResizeObserver === 'function') new ResizeObserver(recol).observe(panell);
    window.addEventListener('resize', recol);
    // un pas nou entra amb una animació: «OK» no és al seu lloc fins que s'acaba
    panell.addEventListener('animationend', recol);
    panell.addEventListener('transitionend', recol);
    recol();
}

/** Un botó discret al plafó de la pregunta, com «No recordo res», al costat d'«OK» si hi cap. */
export function posaBotoDiscret(boto, contenidor) {
    const panell = contenidor || document.querySelector('.panel') || document.body;
    boto.type = 'button';
    boto.classList.add('no-recordo');
    panell.appendChild(boto);
    segueixNoRecordo(boto, panell);
}

export function posaNoRecordo(contenidor) {
    if (!PROVA_NIVELL || !MODE_GUIA || !TESTIMONI || document.getElementById('no-recordo')) return;
    const boto = document.createElement('button');
    boto.id = 'no-recordo';
    boto.textContent = 'No recordo res';
    const salta = () => {
        tancaPreguntaNoRecorda();
        if (state.sessionResults.length < MAX_RESULTS) state.sessionResults.push(4);
        const posicions = Math.max(1, TOTAL_OPERATIONS - Reserva.RESERVES);
        acabaPregunta(0, {
            encert: false,
            ambPunts: false,
            directe: true,
            darrera: !Reserva.continua(dadesRetorn().preguntes, posicions),
        });
    };
    // Un doble clic no en salta dues. I, si l'error d'ara encara no ha restat l'intent (el comptador parpelleja), primer
    // que acabi: si no, el restaria a la pregunta nova; i si era l'últim, la pregunta ja s'ha acabat
    const espera = ms => new Promise(fet => setTimeout(fet, ms));
    const parpelleja = () => document.querySelector('#attempts-display.blink, #attempts-display.blink-warning');
    let ocupat = false;
    boto.addEventListener('click', async () => {
        if (ocupat) return;
        ocupat = true;
        while (parpelleja()) await espera(50);
        if (!state.isTransitioning) salta();
        await espera(500);
        ocupat = false;
    });
    posaBotoDiscret(boto, contenidor);
}

// ── NOTA FINAL ───────────────────────────────────────────────────────────────
export function calculaNotaSobre10() {
    if (!state.sessionScores.length) return 0;
    const maxSessio = TOTAL_OPERATIONS * MAX_PUNTS_PREGUNTA; // punts màxims d'1 sessió
    if (MAX_ENLLOC_MITJANA === 1) {
        // Nota = millor sessió, normalitzada sobre 10
        return Number(((Math.max(...state.sessionScores) / maxSessio) * 10).toFixed(1));
    } else {
        // Nota = mitjana de totes les sessions, normalitzada sobre 10
        return Number(
            ((state.sessionScores.reduce((a, s) => a + s, 0) / (TOTAL_SESSIONS * maxSessio)) * 10).toFixed(1)
        );
    }
}

// Mode «Esvaïment»: sense nota ni codi. Una estrella per exercici fet sense errors
// i fins on ha arribat l'alumne (js/esvaiment.js).
function resumEsvaiment() {
    const r = ESVAIMENT.registre;
    const n = ESVAIMENT.estrelles();
    const estrelles = r.map(x => (x.senseErrors ? '★' : '☆')).join(' ');
    const ultim = r[r.length - 1];
    let fins = '';
    if (ultim && ultim.senseErrors && ultim.nAlumne >= ultim.nPassos)
        fins = 'Ja ho fas sense ajuda! L’últim exercici l’has fet sencer.';
    else if (ultim) fins = `A l’últim exercici has fet tu ${ultim.nAlumne} de ${ultim.nPassos} passos.`;
    return (
        `<div class="esv-resum">` +
        `<div class="esv-estrelles" aria-label="${n} de ${r.length} exercicis sense errors">${estrelles}</div>` +
        `<div class="esv-linia">${n} de ${r.length} sense errors.</div>` +
        (fins ? `<div class="esv-linia">${fins}</div>` : '') +
        `<div class="esv-nota">Mode esvaïment (exemples resolts): aquesta activitat no dona codi.</div>` +
        `</div>`
    );
}

// Un resum final propi de l'activitat (la prova de nivell d'equacions: cap nota, només que ja està): fixaResumFinal.
let resumPropi = null;
export function fixaResumFinal(fn) {
    resumPropi = typeof fn === 'function' ? fn : null;
}

export function renderFinalSummary() {
    if (resumPropi) {
        const el = document.getElementById('final-summary');
        if (el) el.innerHTML = resumPropi();
        const copiar = document.getElementById('btn-copiar');
        if (copiar) copiar.style.display = 'none';
        return;
    }
    if (ESVAIMENT) {
        const el = document.getElementById('final-summary');
        if (el) el.innerHTML = resumEsvaiment();
        return;
    }
    let html = '';
    for (let i = 0; i < state.sessionScores.length; i++) {
        html += `<div class="session-line"><span>Sessió ${i + 1}</span><span>${((state.sessionScores[i] / (TOTAL_OPERATIONS * MAX_PUNTS_PREGUNTA)) * 10).toFixed(1).replace('.', ',')}</span></div>`;
    }
    const nota10 = calculaNotaSobre10().toFixed(1).replace('.', ',');
    const textFinal = MAX_ENLLOC_MITJANA === 1 ? 'La sessió amb nota més alta obté:' : 'La nota mitjana és:';
    html += `<div style="margin-top:20px;text-align:left;"><div style="font-size:0.95em;color:var(--text-muted);margin-bottom:5px;">${textFinal}</div><div style="font-size:1.5em;font-weight:bold;color:var(--success);font-family:monospace;">${nota10} / 10</div></div>`;
    const summaryEl = document.getElementById('final-summary');
    if (summaryEl) summaryEl.innerHTML = html;
}

// [FIX A3] Confirmació abans de recarregar
export function finalitzar() {
    // Només es parla del codi si aquesta partida en dona
    const donaCodi = !(SESSIO_FIXA || ESVAIMENT || SENSE_CODI);
    const avis = donaCodi
        ? "Segur que vols tornar a començar? Perdràs el codi si no l'has copiat."
        : 'Segur que vols tornar a començar?';
    if (confirm(avis)) {
        window.location.reload();
    }
}

// ── INJECCIO HTML COMPARTIT ──────────────────────────────────────────────────
export function injectSharedHTML() {
    const gameScreen = document.getElementById('game-screen');
    const panel = document.querySelector('.panel');
    if (!gameScreen || !panel) return;

    // 1. Teclat numèric (js/teclat.js)
    injectaTeclat(panel);

    // 2. Fi de sessio
    const sessionEnd = document.createElement('div');
    sessionEnd.id = 'session-end-screen';
    sessionEnd.innerHTML = `<div class="trophy-icon">👍</div><h2 id="session-end-title">Sessió completada</h2><button class="btn-green" id="btn-next-session" onclick="startNextSession()">Començar sessió següent</button>`;
    panel.appendChild(sessionEnd);

    // 3. Pantalla final
    const finalScreen = document.createElement('div');
    finalScreen.id = 'final-screen';
    finalScreen.style.display = 'none';
    finalScreen.innerHTML = `<div id="final-results"><h2>Resum</h2><div class="final-layout"><div id="final-summary" class="final-summary"></div><div class="trophy-icon">🏆</div></div><div id="final-botons" style="display:flex;gap:15px;justify-content:center;flex-wrap:wrap;margin-top:25px;"><button class="btn-submit" onclick="if(typeof showHistorySummary==='function')showHistorySummary();" style="background-color:var(--primary);">📋 Informe</button><button id="btn-copiar" class="btn-submit" onclick="if(typeof copiarResultats==='function')copiarResultats();" style="background-color:var(--text-main);">📝 Copiar codi</button><button class="btn-submit" onclick="finalitzar()" style="background-color:var(--text-muted);">🔄 Tornar a jugar</button></div></div>`;
    panel.appendChild(finalScreen);
    if (SESSIO_FIXA || ESVAIMENT || SENSE_CODI) finalScreen.querySelector('#btn-copiar').style.display = 'none';
    // «Torna a la Maryam», el primer, només si l'ha oberta la Maryam amb un testimoni (js/guia.js)
    const maryam = botoTornada();
    if (maryam) finalScreen.querySelector('#final-botons').prepend(maryam);

    // 4. Icona «Codi» de dalt a la dreta (no en sessions fixes, en esvaïment ni a les activitats
    //    sense codi, que no en donen)
    if (!SESSIO_FIXA && !ESVAIMENT && !SENSE_CODI) {
        posaIconaCodi(() =>
            _codiFinal ? { codi: _codiFinal } : { falten: TOTAL_SESSIONS * TOTAL_OPERATIONS - state.preguntesFetes }
        );
    }
}

// ── TECLAT NUMÈRIC ───────────────────────────────────────────────────────────
// És a js/teclat.js (el fan servir també les pàgines sense aquest motor); els jocs
// el continuen important d'aquí.
export {
    getKbActiveInput,
    hideCustomKeyboard,
    initCustomKeyboard,
    isTouchDevice,
    kbMarkForOverwrite,
    kbReleaseInput,
    showCustomKeyboard,
} from './teclat.js';

// ── HISTORIAL (resum textual pantalla final) ─────────────────────────────────
export function escapeHtml(unsafe) {
    if (unsafe == null) return '';
    return String(unsafe)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

export function recordAnswerToHistory(question, answer, isCorrect) {
    state.sessionHistory.push({ question, answer, isCorrect });
}

// ── REGISTRE DE RESULTATS PER PREGUNTA (format v2) ───────────────────────────
/**
 * Registra el resultat d'una pregunta al vector sessionResults.
 * @param {number} attemptCode  1=1r intent ok  2=2n  3=3r o mes  4=fallit
 *
 * Us recomanat:
 *   // Correcta (state.attemptsLeft sense decrementar per aquest intent):
 *   recordResult(Math.min(MAX_INTENTS - state.attemptsLeft + 1, 3));
 *   // Fallada definitiva:
 *   recordResult(4);
 */
export function recordResult(attemptCode) {
    tancaPregunta(attemptCode); // mode guia: la pregunta, per a la Maryam (sense ?guia=, no fa res)
    if (state.sessionResults.length < MAX_RESULTS) state.sessionResults.push(attemptCode);
}

export function showHistorySummary() {
    _allScreenIds.forEach(s => {
        const el = document.getElementById(s);
        if (el) el.style.display = 'none';
    });
    let sc = document.getElementById('history-summary-screen');
    if (!sc) {
        sc = document.createElement('div');
        sc.id = 'history-summary-screen';
        sc.className = 'panel-content';
        (document.querySelector('.panel') || document.body).appendChild(sc);
    }
    const encerts = state.sessionHistory.filter(i => i.isCorrect);
    const errades = state.sessionHistory.filter(i => !i.isCorrect);

    // [FIX m8] Reescrit amb classes CSS de shared.css (responsive, mantenible)
    const liOk = encerts.length
        ? encerts
              .map(
                  e =>
                      `<li class="history-item history-item--ok"><div class="history-q"><strong>P:</strong> <span class="history-mono">${htmlDeResposta(e.question)}</span></div><div class="history-a--ok"><strong>R:</strong> <span class="history-mono">${htmlDeResposta(e.answer)}</span></div></li>`
              )
              .join('')
        : '<li class="history-empty">Cap encert en aquesta partida.</li>';
    const liBad = errades.length
        ? errades
              .map(
                  e =>
                      `<li class="history-item history-item--bad"><div class="history-q"><strong>P:</strong> <span class="history-mono">${htmlDeResposta(e.question)}</span></div><div class="history-a--bad"><strong>R:</strong> <span class="history-mono">${htmlDeResposta(e.answer)}</span></div></li>`
              )
              .join('')
        : '<li class="history-empty">Cap errada! Partida perfecta 🎉</li>';

    sc.innerHTML = `<div class="history-summary">
        <h2>Resum de les teves respostes</h2>
        <h3 class="history-title history-title--ok">🟢 Encerts (${encerts.length})</h3>
        <ul class="history-list">${liOk}</ul>
        <h3 class="history-title history-title--bad">🔴 Errades (${errades.length})</h3>
        <ul class="history-list">${liBad}</ul>
        <div class="history-actions">
            <button class="btn-submit" id="btn-copiar-hist" onclick="copiarResultats()" style="background-color:var(--text-main);">📝 Copiar codi</button>
            <button class="btn-submit" onclick="finalitzar()" style="background-color:var(--text-muted);margin-left:12px;">🔄 Tornar a jugar</button>
        </div>
    </div>`;
    // [FIX m9] El botó crida copiarResultats() que ja gestiona el feedback visual internament
    sc.style.display = 'block';
    if (SESSIO_FIXA || ESVAIMENT || SENSE_CODI) {
        const b = document.getElementById('btn-copiar-hist');
        if (b) b.style.display = 'none';
    }
}

// ── FUNCIONS CRIDADES DES DE L'HTML ─────────────────────────────────────────
// Els botons que crea injectSharedHTML() i l'informe les criden amb onclick="…",
// que només veu window. Un joc en pot substituir alguna després d'importar
// aquest mòdul (p. ex. window.showHistorySummary = …).
Object.assign(window, { startNextSession, showHistorySummary, copiarResultats, finalitzar });

// ── CODI DE VERIFICACIÓ v2 ───────────────────────────────────────────────────
// Es genera UN SOL COP, en acabar l'última sessió (endSession). La icona «Codi» i el
// botó «Copiar codi» obren la mateixa finestra (js/codi-finestra.js), que mostra
// sempre aquest codi: copiar-lo deu vegades no en fa deu de diferents.
let _codiFinal = null;

/** El codi de la partida (el genera la primera vegada), o null si aquesta modalitat no en dona. */
export function codiFinal() {
    if (SESSIO_FIXA || ESVAIMENT || SENSE_CODI) return null;
    if (!_codiFinal) {
        const nomFitxer = window.location.pathname.split('/').pop().replace('.html', '');
        _codiFinal = generaCodi({
            exCode: EXERCISE_CODES[nomFitxer] || 'XX', // 'XX': pàgina sense codi a la taula
            dif: state.dificultatCodi ?? (state.currentDifficulty || 0),
            sessions: Math.min(TOTAL_SESSIONS, 5),
            questions: Math.min(TOTAL_OPERATIONS, 10),
            nota10: calculaNotaSobre10(),
            resultats: state.sessionResults.slice(0, MAX_RESULTS),
        });
        console.log('Codi v2:', _codiFinal, '(', _codiFinal.length, 'chars)');
    }
    return _codiFinal;
}

/** Botó «Copiar codi» (pantalla final i informe): obre la finestra del codi. */
// Mode «Esvaïment» i sessions fixes: mai no es genera codi (l'alumne no ha fet sol tots els passos)
export async function copiarResultats() {
    if (ESVAIMENT) return;
    if (SESSIO_FIXA) return;
    if (SENSE_CODI) return; // activitats sense codi (les de Batxillerat del motor comú)
    codiFinal();
    obreFinestraCodi();
}
