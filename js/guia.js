/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/guia.js
 * ROL: El «mode guia»: la Maryam (guia.step-quiz.net) obre l'activitat amb ?guia=<testimoni>.
 *      · Amb qualsevol valor de guia=, l'activitat pot mostrar els missatges d'error nous (decisió de David:
 *        només en aquest mode) i apunta, per a cada pregunta, els intents, si s'ha obert «Mira com es resol»,
 *        el temps i les etiquetes dels errors; i, per a tota l'activitat, el temps visible i les pauses.
 *      · Només amb un testimoni de debò (8 caràcters 0-9 A-Z), la pantalla final té «Torna a la Maryam», que porta
 *        aquesta mateixa pestanya a la Maryam amb el resultat. ?guia=1 dona els missatges sense el botó.
 *      · Dins la capa de la Maryam, li diu quantes preguntes porta acabades (diuPerOnVa), per si la tanca a mitges.
 *      · Amb testimoni, la pàgina no mostra «Codi», «Mira com es resol» ni «Sessió 1 de 1» (body.amb-maryam,
 *        css/shared.css): ho vol el David per a totes les activitats que obre la Maryam.
 *      · Sense guia=, aquest mòdul no fa res: ni escolta la pàgina ni canvia el codi de verificació.
 *      El contracte és el del repositori guia, ARCHITECTURE.md §7 (el resultat: §7.2; el rellotge: §7.3).
 * QUI EL CRIDA: game-core.js (recordResult → tancaPregunta; la pantalla final → botoTornada) i les activitats que
 *      reconeixen errors (anotaError): equacions, enters, llenguatge-algebraic i les de js/passos/joc-passos.js.
 * DEPENDÈNCIES: config.js (urlParams, MAX_INTENTS), guia-pur.js.
 * ============================================================================
 */
import { MAX_INTENTS, urlParams } from './config.js';
import { ORIGEN_GUIA, adrecaRetorn, creaRellotge, testimoniValid, textRetorn } from './guia-pur.js';

export const MODE_GUIA = urlParams.has('guia');
export const TESTIMONI = testimoniValid(urlParams.get('guia')) ? urlParams.get('guia') : null;
// L'activitat és la pàgina (equacions, enters…): la Maryam llegeix les etiquetes com «pàgina:ETIQUETA».
const ACTIVITAT = (window.location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';

let inici = Date.now();
let rellotge = null;
const preguntes = [];
// El que ja portava d'una obertura anterior de la mateixa activitat (la pestanya es va tancar): temps i pauses
let previ = { visible: 0, pauses: [] };
let actual = { errors: [], mostres: [], ajuda: false, t: inici };
let enunciat = ''; // l'exercici que hi ha a la pantalla, en text pla (equacions): diuPerOnVa
let marca = null; // el que l'activitat diu de la pregunta actual: { nivell } a la prova de nivell d'equacions

// Una activitat oberta per la Maryam (amb testimoni): sense «Codi», «Mira com es resol» ni «Sessió 1 de 1»
// (css/shared.css, .amb-maryam). Decisió del David (versió 56 de la guia per a les equacions; M1, 16/12/2026, per a
// totes): «Ho voldré SEMPRE». La Maryam ja proposa ella «Mira com es resol» abans de cada nivell nou, i no li cal cap
// codi: el resultat li arriba amb «Torna a la Maryam».
if (TESTIMONI && typeof document !== 'undefined' && document.body) document.body.classList.add('amb-maryam');

if (MODE_GUIA && typeof document !== 'undefined') {
    rellotge = creaRellotge(inici, document.visibilityState === 'visible');
    const toca = () => rellotge.toca(Date.now());
    for (const tipus of ['pointerdown', 'keydown', 'wheel', 'touchstart'])
        document.addEventListener(tipus, toca, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () =>
        rellotge.visible(Date.now(), document.visibilityState === 'visible')
    );
    // «Mira com es resol» (l'enllaç de cada activitat, o el de js/passos/joc-passos.js): ajuda en aquesta pregunta
    const ajuda = e => {
        if (e.target && e.target.closest && e.target.closest('#mira-com, .jp-enllac')) actual.ajuda = true;
    };
    document.addEventListener('click', ajuda, true);
    document.addEventListener('auxclick', ajuda, true);
}

// ── LA REVISIÓ DE LES FRASES ─────────────────────────────────────────────────
/** ?frases=1 (el David, 25/12/2026): sota cada frase de la pàgina, una casella per canviar-la. Un alumne no ho veu mai. */
async function revisaFrases() {
    const primera = urlParams.get('primera') === '1' ? await import('./primera/pantalla.js') : null;
    const { engega } = await import('./frases.js');
    const fixos = ['guia', 'frases', 'paraula', 'maxintents', 'totalsessions', 'totaloperations'];
    const activitat = [...urlParams].filter(([k]) => !fixos.includes(k)).map(([k, v]) => `${k}=${v}`);
    engega({
        web: 'operacions',
        pare: ORIGEN_GUIA,
        lloc: () => [window.location.pathname.split('/').pop(), ...activitat].join(' '),
        fora: '#customKeyboard, #btn-submit-val, #jp-ok, .pis-escenari, footer, .back-menu-bar',
        germanes: () => (primera ? primera.variants() : []),
    });
}
if (urlParams.get('frases') === '1' && typeof document !== 'undefined') revisaFrases();

/** Un error reconegut en aquesta pregunta (l'etiqueta del catàleg de l'activitat). Sense mode guia, res. */
export function anotaError(etiqueta) {
    if (!MODE_GUIA || !etiqueta || actual.errors.length >= 20) return;
    actual.errors.push(etiqueta);
}

/**
 * Un exemple d'una resposta errònia (equacions): { eq, etiqueta, escrit, bo }. Va a l'analitzador del docent de la
 * Maryam («Per comentar a classe»), mai per decidir. Com a màxim 2 per pregunta, els primers. Sense mode guia, res.
 */
export function anotaMostra(m) {
    if (!MODE_GUIA || !m || actual.mostres.length >= 2) return;
    const eq = String(m.eq || '').slice(0, 80);
    const bo = v => Number.isInteger(v) && Math.abs(v) <= 1e6;
    if (!eq || !/^[A-Z][A-Z0-9_]{0,39}$/.test(m.etiqueta || '') || !bo(m.escrit) || !bo(m.bo)) return;
    actual.mostres.push({ eq, etiqueta: m.etiqueta, escrit: m.escrit, bo: m.bo });
}

/**
 * El que l'activitat diu de la pregunta actual, que va amb ella a la Maryam: el `nivell` de la seva escala i, a la primera
 * activitat (js/primera/pantalla.js), quina pregunta és (`id`) i què n'havia dit l'alumne (`diu`: 'facil', «Això em
 * surt fàcilment»; 'costava', «Això recordo que em costava»).
 */
export function marcaPregunta(dades) {
    marca =
        dades && Number.isInteger(dades.nivell) && dades.nivell >= 1 && dades.nivell <= 9
            ? {
                  nivell: dades.nivell,
                  ...(dades.id ? { id: dades.id } : {}),
                  ...(dades.diu ? { diu: dades.diu } : {}),
              }
            : null;
}

/** La pregunta comença ara: el que l'alumne ha estat mirant (la pissarra) no compta com a temps de la pregunta. */
export function comencaPregunta() {
    actual.t = Date.now();
}

let primera = null;
/** El resum de la primera activitat, per a la Maryam (el contracte: guia, ARCHITECTURE.md §7.2). */
export function posaPrimera(resum) {
    primera = resum;
}

/**
 * Aquesta pregunta s'ha fet amb ajuda (B1, 19/12/2026: el mode «Esvaïment» del joc de passos, amb passos resolts o una
 * línia donada): no és «ben feta» per a la Maryam, com quan s'obre «Mira com es resol».
 */
export function marcaAjuda() {
    actual.ajuda = true;
}

/**
 * «No sé com començar» (decisió del David, 01/01/2027; equacions): l'alumne ha vist el primer pas sense acabar. És una ajuda,
 * i a la Maryam li arriba quina: fins ara, no saber com començar era una errada a l'atzar o una pàgina tancada.
 */
export function marcaComenca() {
    actual.ajuda = true;
    actual.comenca = true;
}

/** L'exercici que hi ha a la pantalla, en text pla («6x + 9 = 27»): on s'ha quedat, si tanca l'activitat a mitges. */
export function marcaEnunciat(text) {
    enunciat = String(text || '').slice(0, 80);
    diuPerOnVa();
}

/**
 * La Maryam obre l'activitat dins la seva pàgina (guia, js/app.js obreCapa). Si l'alumne la tanca a mitges i demana que
 * el professor l'hi expliqui a classe, o li diu que no l'ha pogut fer (decisions del David, 01/01/2027), ella ha de saber
 * en quina pregunta s'ha quedat: se li diu quantes en porta acabades i, a les equacions, la que té a la pantalla. Res del
 * que ha escrit l'alumne. Només a la seva adreça, i només des de dins de la seva pàgina.
 */
function diuPerOnVa() {
    const pare = typeof window === 'undefined' ? null : window.parent;
    if (!TESTIMONI || !pare || pare === window) return;
    try {
        const eq = enunciat ? { eq: enunciat } : {};
        pare.postMessage({ tipus: 'guia-pas', tk: TESTIMONI, n: preguntes.length, ...eq }, ORIGEN_GUIA);
    } catch (e) {
        /* la Maryam no en sabrà la pregunta, i prou */
    }
}
diuPerOnVa();

/** La pregunta acaba: el codi de recordResult (1, 2, 3: encertada al 1r, 2n, 3r intent o més; 4: fallada). */
export function tancaPregunta(codi) {
    if (!MODE_GUIA || preguntes.length >= 100) return;
    const ara = Date.now();
    const encert = codi >= 1 && codi <= 3;
    preguntes.push({
        encert,
        intents: encert ? codi : Math.min(Math.max(MAX_INTENTS, 1), 20),
        ajuda: actual.ajuda,
        ...(actual.comenca ? { comenca: true } : {}),
        segons: Math.min(86400, Math.max(0, Math.round((ara - actual.t) / 1000))),
        errors: actual.errors,
        ...(actual.mostres.length ? { mostres: actual.mostres } : {}),
        ...(marca || {}),
    });
    actual = { errors: [], mostres: [], ajuda: false, t: ara };
    enunciat = ''; // la que ja ha fet
    diuPerOnVa();
}

/**
 * «No recordo res» (el David, 22/12/2026), a la prova de nivell que obre la Maryam: la pregunta queda saltada, sense
 * gastar intents ni ensenyar la solució. A la Maryam li arriba marcada (norecorda): no és cap errada (js/prova-reserva.js).
 */
export function tancaPreguntaNoRecorda() {
    if (!MODE_GUIA || preguntes.length >= 100) return;
    const ara = Date.now();
    preguntes.push({
        encert: false,
        intents: 1,
        ajuda: false,
        segons: Math.min(86400, Math.max(0, Math.round((ara - actual.t) / 1000))),
        errors: [],
        norecorda: true,
        ...(marca || {}),
    });
    actual = { errors: [], mostres: [], ajuda: false, t: ara };
}

/** El que «Torna a la Maryam» li porta (guia, ARCHITECTURE.md §7.2). */
export function dadesRetorn(ara = Date.now()) {
    const f = rellotge ? rellotge.foto(ara) : { visible: 0, pauses: [] };
    return {
        tk: TESTIMONI,
        act: ACTIVITAT,
        durada: Math.min(86400, Math.max(0, Math.round((ara - inici) / 1000))),
        visible: Math.min(86400, previ.visible + f.visible),
        pauses: previ.pauses.concat(f.pauses).slice(0, 1000),
        preguntes: preguntes.slice(),
        ...(primera ? { primera } : {}),
    };
}

// ── CONTINUAR ON HO HAVIA DEIXAT (David, 2026-12-11) ─────────────────────────────────────────────────────
// Si l'alumne tanca la pestanya sense voler i la Maryam li torna a obrir l'activitat (el mateix testimoni), continua
// on ho havia deixat: les preguntes són les mateixes (js/fixed-sessions.js: la llavor és el testimoni) i aquí es
// desa, després de cada pregunta acabada, el que cal per reprendre-la. Només amb testimoni; caduca en 12 hores. La
// pregunta que estava fent quan va tancar torna a començar (sense els intents gastats).
// Quan torna a la Maryam NO s'esborra (24/12/2026): si en aquell moment falla la xarxa, el resultat no arriba, i així
// l'activitat, reoberta, diu «Ja està, gràcies!» i hi pot tornar. Els desats caducats els treu l'activitat següent.
const PREFIX = 'guia:progres:';
const CLAU = TESTIMONI ? PREFIX + TESTIMONI : null;
const CADUCA = 12 * 3600 * 1000;

function magatzem() {
    try {
        return typeof localStorage !== 'undefined' ? localStorage : null;
    } catch (e) {
        return null; // el navegador no deixa desar: no es pot reprendre, i prou
    }
}

/** Treu els progressos caducats d'altres obertures (n'hi ha un per activitat oberta). */
function treuCaducats() {
    const ls = CLAU && magatzem();
    if (!ls || typeof ls.key !== 'function') return;
    try {
        const claus = Array.from({ length: ls.length }, (_, i) => ls.key(i)).filter(k => k && k.startsWith(PREFIX));
        for (const k of claus) {
            let desat = 0;
            try {
                desat = JSON.parse(ls.getItem(k)).desat;
            } catch (e) {
                /* no es pot llegir: tampoc no serveix */
            }
            if (!(Date.now() - desat < CADUCA)) ls.removeItem(k);
        }
    } catch (e) {
        /* el magatzem no respon: ja els traurà la següent */
    }
}
treuCaducats();

/** Desa l'estat després d'una pregunta acabada (game-core.js, acabaPregunta). Sense testimoni, res. */
export function desaProgres(estat) {
    const ls = CLAU && magatzem();
    if (!ls || estat.sessions !== 1) return;
    const ara = Date.now();
    const f = rellotge ? rellotge.foto(ara) : { visible: 0, pauses: [] };
    const dades = {
        v: 1,
        desat: ara,
        ...estat,
        guia: {
            inici,
            preguntes,
            visible: previ.visible + f.visible,
            pauses: previ.pauses.concat(f.pauses).slice(0, 1000),
        },
    };
    try {
        ls.setItem(CLAU, JSON.stringify(dades));
    } catch (e) {
        /* ple: no es podrà reprendre */
    }
}

/** L'estat desat d'aquesta mateixa activitat i obertura (el mateix testimoni), o null. */
export function llegeixProgres({ act, operacions, sessions }) {
    const ls = CLAU && magatzem();
    if (!ls || sessions !== 1) return null;
    let p;
    try {
        p = JSON.parse(ls.getItem(CLAU));
    } catch (e) {
        return null;
    }
    const ok =
        p &&
        p.v === 1 &&
        p.act === act &&
        p.operacions === operacions &&
        Number.isInteger(p.seguent) &&
        p.seguent >= 1 &&
        // a la prova de nivell, cada «No recordo res» n'afegeix una (js/prova-reserva.js)
        p.seguent <= operacions + ((p.guia && p.guia.preguntes) || []).filter(q => q && q.norecorda).length &&
        Number.isFinite(p.punts) &&
        Array.isArray(p.resultats) &&
        Array.isArray(p.historial) &&
        p.guia &&
        Array.isArray(p.guia.preguntes) &&
        Date.now() - p.desat < CADUCA;
    if (!ok) {
        try {
            ls.removeItem(CLAU);
        } catch (e) {
            /* res */
        }
        return null;
    }
    return p;
}

/** Torna a posar el que la Maryam rebrà: les preguntes ja fetes, l'hora d'inici, el temps i les pauses d'abans. */
export function restauraGuia(g) {
    if (!g) return;
    preguntes.length = 0;
    preguntes.push(...g.preguntes.slice(0, 100));
    diuPerOnVa();
    if (Number.isFinite(g.inici)) inici = g.inici;
    previ = {
        visible: Math.max(0, Math.round(g.visible || 0)),
        pauses: Array.isArray(g.pauses) ? g.pauses.slice(0, 1000) : [],
    };
    actual = { errors: [], mostres: [], ajuda: false, t: Date.now() };
}

/** El botó «Torna a la Maryam» per a la pantalla final, o null si l'activitat no l'ha obert la Maryam. */
// La icona de la Maryam: 力 (lì, «esforç»), dos traços violetes en un cercle blanc (dins el botó violeta). La mateixa forma que a guia
// (js/ui/screen.js, ICONA): l'alumne reconeix el botó d'un cop d'ull. Cap tipus de lletra xinesa.
const ICONA =
    '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" focusable="false" style="flex:none">' +
    '<circle cx="12" cy="12" r="11" fill="#fff" stroke="#111014" stroke-width="1.5"/>' +
    '<path d="M5.5 8.7H17.6V16.3Q17.6 19.6 14.2 19M11.4 4.2V9.8Q10.9 15.9 5 19.2" fill="none" stroke="#6D28D9" ' +
    'stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/**
 * «Torna a la Maryam», a la pantalla final: en una fila a part, damunt dels altres botons (David, 2026-12-11),
 * violeta, amb una vora groga gruixuda i la icona 力. Retorna la fila (#fila-maryam), o null sense testimoni.
 */
export function botoTornada() {
    if (!TESTIMONI || typeof document === 'undefined') return null;
    const fila = document.createElement('div');
    fila.id = 'fila-maryam';
    fila.style.cssText = 'flex-basis:100%;display:flex;justify-content:center;margin-bottom:6px';
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn-submit';
    b.id = 'btn-maryam';
    b.innerHTML = `${ICONA}<span>Torna a la Maryam</span>`;
    b.style.cssText =
        'display:inline-flex;align-items:center;gap:12px;background-color:#6D28D9;' +
        'border:5px solid var(--maryam-vora);padding-left:22px;padding-right:26px';
    b.addEventListener('click', () => tornaALaMaryam(b));
    fila.append(b);
    return fila;
}

// Quant s'espera la resposta de la Maryam abans de tornar-hi per l'adreça (ms).
const ESPERA_ACK = 1500;

/**
 * «Torna a la Maryam». Si la pestanya de la Maryam que ha obert aquesta encara hi és (window.opener), li envia el
 * resultat per missatge; quan ella respon que l'ha rebut, aquesta pestanya es tanca (o, si el navegador no ho deixa,
 * diu que ja es pot tancar). Sense resposta en 1,5 s, o sense la Maryam, torna per l'adreça #r1 com sempre: el pla B.
 * El text del missatge és el mateix de l'adreça, i la Maryam el llegeix amb el mateix lector estricte.
 */
function tornaALaMaryam(boto) {
    const dades = dadesRetorn();
    const adreca = adrecaRetorn(dades);
    const op = window.opener;
    if (!op || op.closed) {
        window.location.href = adreca;
        return;
    }
    boto.disabled = true;
    let fet = false;
    const escolta = e => {
        if (e.origin !== ORIGEN_GUIA || !e.data || e.data.tipus !== 'guia-ack' || e.data.tk !== dades.tk) return;
        fet = true;
        window.removeEventListener('message', escolta);
        window.close();
        setTimeout(() => {
            if (window.closed) return;
            const nota = document.createElement('p');
            nota.id = 'maryam-fet';
            nota.textContent = 'La Maryam ja té la informació: pots tancar aquesta pestanya';
            nota.style.cssText = 'margin:14px 0 0;font-weight:600;text-align:center;flex-basis:100%';
            boto.replaceWith(nota);
        }, 300);
    };
    window.addEventListener('message', escolta);
    try {
        op.postMessage({ tipus: 'guia-retorn', r1: textRetorn(dades) }, ORIGEN_GUIA);
    } catch (e) {
        window.location.href = adreca;
        return;
    }
    setTimeout(() => {
        if (fet) return;
        window.removeEventListener('message', escolta);
        window.location.href = adreca;
    }, ESPERA_ACK);
}
