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
 *      · Sense guia=, aquest mòdul no fa res: ni escolta la pàgina ni canvia el codi de verificació.
 *      El contracte és el del repositori guia, ARCHITECTURE.md §7 (el resultat: §7.2; el rellotge: §7.3).
 * QUI EL CRIDA: game-core.js (recordResult → tancaPregunta; la pantalla final → botoTornada) i les activitats que
 *      reconeixen errors (anotaError): equacions, enters, llenguatge-algebraic i les de js/passos/joc-passos.js.
 * DEPENDÈNCIES: config.js (urlParams, MAX_INTENTS), guia-pur.js.
 * ============================================================================
 */
import { MAX_INTENTS, urlParams } from './config.js';
import { adrecaRetorn, creaRellotge, testimoniValid } from './guia-pur.js';

export const MODE_GUIA = urlParams.has('guia');
export const TESTIMONI = testimoniValid(urlParams.get('guia')) ? urlParams.get('guia') : null;
// L'activitat és la pàgina (equacions, enters…): la Maryam llegeix les etiquetes com «pàgina:ETIQUETA».
const ACTIVITAT = (window.location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';

const inici = Date.now();
let rellotge = null;
const preguntes = [];
let actual = { errors: [], ajuda: false, t: inici };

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

/** Un error reconegut en aquesta pregunta (l'etiqueta del catàleg de l'activitat). Sense mode guia, res. */
export function anotaError(etiqueta) {
    if (!MODE_GUIA || !etiqueta || actual.errors.length >= 20) return;
    actual.errors.push(etiqueta);
}

/** La pregunta acaba: el codi de recordResult (1, 2, 3: encertada al 1r, 2n, 3r intent o més; 4: fallada). */
export function tancaPregunta(codi) {
    if (!MODE_GUIA || preguntes.length >= 100) return;
    const ara = Date.now();
    const encert = codi >= 1 && codi <= 3;
    preguntes.push({
        encert,
        intents: encert ? codi : Math.min(Math.max(MAX_INTENTS, 1), 20),
        ajuda: actual.ajuda,
        segons: Math.min(86400, Math.max(0, Math.round((ara - actual.t) / 1000))),
        errors: actual.errors,
    });
    actual = { errors: [], ajuda: false, t: ara };
}

/** El que «Torna a la Maryam» li porta (guia, ARCHITECTURE.md §7.2). */
export function dadesRetorn(ara = Date.now()) {
    const f = rellotge ? rellotge.foto(ara) : { visible: 0, pauses: [] };
    return {
        tk: TESTIMONI,
        act: ACTIVITAT,
        durada: Math.min(86400, Math.max(0, Math.round((ara - inici) / 1000))),
        visible: Math.min(86400, f.visible),
        pauses: f.pauses,
        preguntes: preguntes.slice(),
    };
}

/** El botó «Torna a la Maryam» per a la pantalla final, o null si l'activitat no l'ha obert la Maryam. */
export function botoTornada() {
    if (!TESTIMONI || typeof document === 'undefined') return null;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn-submit';
    b.id = 'btn-maryam';
    b.textContent = 'Torna a la Maryam';
    b.style.backgroundColor = '#6D28D9'; // el violeta de la Maryam
    b.addEventListener('click', () => {
        window.location.href = adrecaRetorn(dadesRetorn());
    });
    return b;
}
