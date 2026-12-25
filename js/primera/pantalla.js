/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/primera/pantalla.js
 * ROL: «La primera activitat» (?guia=<testimoni>&primera=1): la que fa l'alumne quan la Maryam encara no sap què recorda
 *      d'un tema. Substitueix la prova de nivell i la tanda que venia després (David, 24/12/2026). Comuna a tots els temes
 *      que en tenen: equacions (js/equacions/primera.js) i percentatges (js/percentatges/primera.js).
 *      Què toca a cada moment ho decideixen les regles (regles.js); l'exercici es fa com sempre, a la pantalla de cada
 *      activitat. Aquí hi ha el que es veu de més:
 *        · les dues frases, sota l'exercici: «Això em surt fàcilment» i «Això recordo que em costava»;
 *        · la pissarra animada (js/pissarra), al mateix lloc, quan n'hi ha una per mirar. Mentre mira, cap botó; al
 *          final de l'explicació, i només llavors, unes quantes maneres de dir com ho veu (el David, 24/12/2026);
 *        · els exercicis a mitges, amb els primers passos ja escrits.
 *      Res no ha de recordar una avaluació (S1 del David: «L'alumne ja ha escoltat massa vegades que no és bo en
 *      matemàtiques»): ni «Intents: 2» (en té dos, com sempre), ni punts, ni cap resum. S'acaba com qualsevol activitat de
 *      la Maryam: «Ja està, gràcies!» i «Torna a la Maryam».
 *      Quants exercicis hi haurà, sí que ho diu («Equació 3 de 8»; el David, 25/12/2026: l'alumne ha de poder preveure quanta
 *      estona hi estarà). Són com a màxim, i la Maryam li ho ha dit abans: si acaba abans, «No cal fer-ne més».
 *
 *      Què en rep la Maryam (js/guia.js, posaPrimera): el pas on ha de treballar, què se sap de cada pas, què ha dit al
 *      final de cada explicació i la confiança que es mereix la seva paraula (js/confianca.js), que l'alumne no veu mai.
 *      La que ja en tenia, d'un altre dia, li arriba a l'adreça (paraula=).
 *
 *      Si tanca la pestanya, continua on era: es desa la llista de fets i es tornen a fer (les regles no tenen atzar, i
 *      l'ordre dels exercicis surt del testimoni).
 *
 *   demanada(cerca)       → si l'adreça demana la primera activitat
 *   compte()              → «3 de 8», per a la capçalera de l'exercici. Quants són com a màxim ho diu l'adreça de la Maryam
 *                           (totaloperations); si no, regles.js, MAXIM
 *   comenca(tema)         → l'engega. El que hi posa cada tema:
 *        act              l'activitat, per desar-ne el progrés («equacions»)
 *        textos, finals   les frases del tema (les que diuen «equació» o «problema»); les que no canvien són aquí
 *        families         quantes famílies d'exercicis té (primera-families.js)
 *        mitgesDes        el primer pas de l'escala que es pot deixar a mitges (regles.js)
 *        nous(pas)        quants passos de l'exercici, els primers, són el que té de nou
 *        panell           l'element on es fa l'exercici: les frases i la pissarra van a sota
 *        posa(familia, pas, { fets, meus })   posa l'exercici a la pantalla: amb els primers passos ja escrits (fets, quants),
 *                         o tots menys els últims (meus)
 *        amaga()          el treu, mentre es mira la pissarra
 *        enfoca()         torna a la casella
 *        carrega()        → promesa de (familia, pas, oberts) => els passos de la pissarra d'aquell exercici
 *   acabada(r, solucio)   l'exercici s'ha acabat: bé a la primera (1), a la segona (2) o no li ha sortit (0)
 *   esPregunta()          si el que hi ha a la pantalla compta com a pregunta per a la Maryam (a mitges, no)
 * DEPENDÈNCIES: regles.js, torns.js, confianca.js, guia.js, seguent.js, game-core.js; la pissarra (i KaTeX) només es carrega
 *      el primer cop que cal.
 * ============================================================================
 */
import { TOTAL_OPERATIONS } from '../config.js';
import { hideCustomKeyboard, showScreen, state } from '../game-core.js';
import {
    TESTIMONI,
    botoTornada,
    comencaPregunta,
    desaProgres,
    llegeixProgres,
    marcaPregunta,
    posaPrimera,
    restauraGuia,
} from '../guia.js';
import { paraulesMaryam } from '../paraules-maryam.js';
import { amagaSeguent, mostraSeguent, titolFinal } from '../seguent.js';
import * as Confianca from '../confianca.js';
import * as Regles from './regles.js';
import { perTorns, repartidor } from './torns.js';

export const demanada = cerca => new URLSearchParams(cerca).get('primera') === '1';
export const compte = () => `${estat.n} de ${estat.maxim}`;
/** Les frases que diuen el mateix, i que surten per torns: la revisió de les frases (js/frases.js) les ensenya totes. */
export const variants = () => ['complexa', 'senzilla'].map(k => TEXTOS[k] || []);

// Els textos: tots passen per la revisió frase a frase del David. Cap no diu què té de nou l'exercici («No m'agrada que
// entris en detalls»), i cap no fa servir el masculí genèric («junts»). Els que diuen «una equació» o «un problema» són al
// fitxer de cada tema.
export const COMUNS = {
    facil: 'Això em surt fàcilment',
    costava: 'Això recordo que em costava',
    mitgesMes: 'Ara et deixo un tros més llarg.',
    mira: 'Mirem com es fa.',
    botoMira: 'Mira com es fa',
    prem: 'Prem la fletxa per veure cada pas.',
    comHoVeus: 'Com ho veus, ara?',
    sensePissarra: "Ara no et puc ensenyar l'explicació.",
    continua: 'Continua',
};
// El que pot dir al final d'una explicació (regles.js, OPCIONS); «Vull veure'n una altra» el posa cada tema
export const FINALS = {
    clar: 'Ara ho veig clar',
    recordo: 'Ara ho recordo',
    encaraNo: 'Encara no ho veig clar',
    despistat: "M'havia despistat",
    res: 'Res a dir',
};

let tema = null; // el que hi posa cada tema (capçalera)
let TEXTOS = COMUNS;
let finals = FINALS;
let estat = null;
let fets = []; // tot el que ha passat, en ordre: amb això es torna a fer l'estat
let reparteix = null; // quin exercici toca (torns.js)
let ara = null; // { familia, pas }: l'exercici que es veu (o el de la pissarra)
let unaDe = {}; // { complexa, senzilla }: una de les maneres de dir-ho, cada vegada una altra
let frase = '';

/** Després d'un fet, f: quin exercici toca i què en diu la Maryam. abans: la mostra d'abans (null, al principi). */
function prepara(abans, f) {
    const m = estat.mostra;
    if (m.tipus === 'fi' || Regles.mateixa(m)) return;
    ara = reparteix(m);
    if (m.tipus === 'pissarra') {
        frase = m.altra ? TEXTOS.miraAltra : m.de === 'demanada' ? TEXTOS.miraSemblant : TEXTOS.mira;
        return;
    }
    frase = fraseDe(m, abans, f);
}

function fraseDe(m, abans, f) {
    if (!abans) return TEXTOS.comenca;
    if (m.tipus === 'mitges') {
        if (m.pas < tema.mitgesDes || m.altra) return TEXTOS.semblant; // d'un sol pas: no hi ha res a mitges
        if (f.vist === 'encaraNo') return TEXTOS.capProblema;
        if (m.ajuda) return TEXTOS.acabala;
        return m.meus === 1 ? TEXTOS.mitges : TEXTOS.mitgesMes;
    }
    if (m.com === 'enrere') return unaDe.senzilla();
    if (m.com === 'nova') return m.cregut ? TEXTOS.cregut : unaDe.complexa();
    return {
        dubte: TEXTOS.semblant,
        semblant: { pissarra: TEXTOS.ara, mitges: TEXTOS.sencera }[abans.tipus] || TEXTOS.semblant,
        seva: TEXTOS.seva,
        despistat: TEXTOS.despistat,
    }[m.com];
}

function aplica(f) {
    const abans = estat.mostra;
    estat = Regles.fet(estat, f);
    fets.push(f);
    prepara(abans, f);
}

// ── EL QUE ES DESA I EL QUE REP LA MARYAM ────────────────────────────────────────────────────────────────
const clauDesat = () => ({ act: tema.act, operacions: 1, sessions: 1 });

function desa() {
    const c = estat.confianca;
    const r2 = v => Math.round(v * 100) / 100;
    posaPrimera({ ...Regles.resum(estat), paraula: { ...c, a: r2(c.a), b: r2(c.b) } });
    // (els camps que llegeixProgres comprova per a les altres activitats, i els fets d'aquesta)
    desaProgres({ ...clauDesat(), seguent: 1, punts: 0, resultats: [], historial: [], fetes: 0, primera: fets });
}

// ── LA PANTALLA ──────────────────────────────────────────────────────────────────────────────────────────
const crea = (etiqueta, atributs = {}, ...fills) => {
    const e = document.createElement(etiqueta);
    for (const [k, v] of Object.entries(atributs)) {
        if (k === 'text') e.textContent = v;
        else e.setAttribute(k, v);
    }
    e.append(...fills);
    return e;
};
const els = {};

function munta() {
    document.body.classList.add('primera');
    els.diu = crea('p', { 'id': 'primera-diu', 'aria-live': 'polite' });
    document.querySelector('.header-left').append(els.diu);
    const boto = (diu, text) => {
        const b = crea('button', { 'type': 'button', 'class': 'primera-frase', 'data-diu': diu, 'text': text });
        b.addEventListener('click', () => diuFrase(diu));
        return b;
    };
    els.facil = boto('facil', TEXTOS.facil);
    els.costava = boto('costava', TEXTOS.costava);
    els.frases = crea('div', { id: 'primera-frases' }, els.facil, els.costava);
    els.pissarra = crea('div', { class: 'primera-pissarra' });
    els.avis = crea('p', { 'class': 'primera-avis', 'aria-live': 'polite' }); // sota la pissarra: al principi i al final
    els.opcions = crea('div', { class: 'primera-opcions', hidden: '' });
    els.mira = crea('div', { id: 'primera-mira', hidden: '' }, els.pissarra, els.avis, els.opcions);
    tema.panell.after(els.frases, els.mira);
}

/** L'alumne diu una de les dues frases. */
function diuFrase(diu) {
    // mentre un error encara no ha restat l'intent (mig segon llarg), o amb l'exercici ja acabat, no
    if (document.querySelector('.blink-warning') || (estat.mostra.tipus === 'exercici' && state.isTransitioning))
        return;
    passa({ diu });
}

function passa(f) {
    aplica(f);
    desa();
    if (Regles.mateixa(estat.mostra)) apunta();
    else mostra();
}

/** L'alumne n'ha dit una cosa, i el mateix exercici continua com estava: ara el fa. */
function apunta() {
    frasesPremudes();
    els.diu.textContent = estat.mostra.segur && estat.fase === 'puja' ? TEXTOS.apuntat : TEXTOS.apuntatSol;
    marca();
    tema.enfoca();
}

function frasesPremudes() {
    els.facil.setAttribute('aria-pressed', String(!!estat.mostra.segur));
    els.costava.setAttribute('aria-pressed', String(!!estat.mostra.dubta));
}

const marca = () =>
    marcaPregunta({
        nivell: ara.pas,
        id: `f${ara.familia}.${ara.pas}`,
        diu: estat.mostra.segur ? 'facil' : estat.mostra.dubta || estat.mostra.com === 'seva' ? 'costava' : null,
    });

/** Els exercicis a mitges no són cap pregunta per a la Maryam: els primers passos ja hi eren. */
export const esPregunta = () => estat.mostra.tipus === 'exercici';

function mostra() {
    const m = estat.mostra;
    amagaSeguent();
    if (m.tipus === 'fi') return acaba();
    els.diu.textContent = frase;
    const mirant = m.tipus === 'pissarra';
    els.mira.hidden = !mirant;
    els.frases.hidden = m.tipus !== 'exercici';
    document.body.classList.toggle('primera-mirant', mirant);
    document.body.classList.toggle('primera-mitges', m.tipus === 'mitges');
    if (mirant) return mira(m);
    frasesPremudes();
    state.currentOperation = estat.n - 1;
    comencaPregunta();
    marca();
    tema.posa(
        ara.familia,
        ara.pas,
        m.tipus !== 'mitges' ? {} : m.ajuda ? { fets: tema.nous(ara.pas) } : { meus: m.meus }
    );
}

/** L'exercici s'ha acabat: r, bé a la primera (1), a la segona (2) o no li ha sortit (0). */
export function acabada(r, solucio) {
    els.frases.hidden = true;
    aplica({ r });
    desa();
    const m = estat.mostra;
    if (m.tipus === 'fi') return acaba();
    if (m.tipus === 'pissarra') {
        const boto = crea('button', { type: 'button', class: 'btn-next', text: TEXTOS.botoMira });
        boto.addEventListener('click', mostra);
        return mostraSeguent({ punts: null, encert: false, titol: TEXTOS.franjaMira, boto });
    }
    const titol = r ? undefined : `${TEXTOS.passem} ${solucio.replace(/-/g, '−').replace(/ /g, '\u00a0')}`;
    return mostraSeguent({ punts: null, encert: r > 0, titol, onSeguent: mostra });
}

function acaba() {
    els.frases.hidden = els.mira.hidden = true;
    els.diu.textContent = '';
    hideCustomKeyboard();
    mostraSeguent({
        punts: null,
        encert: true,
        ultima: true,
        titol: titolFinal(estat.n < estat.maxim),
        boto: document.getElementById('fila-maryam') || botoTornada(),
        neutre: true,
    });
}

// ── LA PISSARRA ──────────────────────────────────────────────────────────────────────────────────────────
let eines = null; // una sola càrrega: { creaPissarra…, creaReproductor…, passos }

function carregaEines() {
    eines ||= (async () => {
        const estil = crea('link', { rel: 'stylesheet', href: 'css/pissarra.css' });
        const ambEstil = new Promise(fet => estil.addEventListener('load', fet, { once: true }));
        document.head.append(estil);
        const [P, R, passos] = await Promise.all([
            import('../pissarra/pissarra.js'),
            import('../pissarra/reproductor.js'),
            tema.carrega(),
        ]);
        await Promise.all([P.carregaKatex(), ambEstil]);
        return { ...P, ...R, passos };
    })().catch(error => {
        eines = null; // el proper cop ho torna a provar
        throw error;
    });
    return eines;
}

let muntada = null; // la pissarra i el reproductor, un cop fets
/** Les files de la pissarra, com a resolucio.html: les que un exercici no fa servir no ocupen lloc. */
export const FILES = 40;
let desDe = 0; // quan han sortit els botons del final

/** Els botons del final de l'explicació: [què en reben les regles, text]. Encara no es veuen. */
function posaOpcions(...botons) {
    els.opcions.hidden = true;
    els.opcions.replaceChildren(
        ...botons.map(([vist, text]) => {
            const b = crea('button', { 'type': 'button', 'class': 'primera-frase', 'data-vist': vist, 'text': text });
            // qui prem la fletxa de pressa no ha de triar sense voler un botó que acaba de sortir
            b.addEventListener('click', () => performance.now() - desDe > 350 && passa({ vist }));
            return b;
        })
    );
}

function diuAvis(text, final = false) {
    if (els.avis.textContent !== text) els.avis.textContent = text;
    els.avis.classList.toggle('final', final);
    if (final === !els.opcions.hidden) return;
    els.opcions.hidden = !final;
    if (!final) return;
    desDe = performance.now();
    els.opcions.scrollIntoView({ block: 'nearest' }); // en una pantalla baixa, quedaven a sota
}

async function mira(m) {
    tema.amaga();
    posaOpcions(...m.opcions.map(o => [o, finals[o]]));
    diuAvis(TEXTOS.prem);
    const { familia, pas } = ara;
    try {
        const E = await carregaEines();
        if (!muntada) {
            const pissarra = E.creaPissarra(els.pissarra, { files: FILES });
            // l'alumne passa cada pas: un sol botó, «Pas següent», i els punts per tornar enrere
            const reproductor = E.creaReproductor(els.pissarra, pissarra, {
                reprodueix: false,
                velocitat: false,
                dalt: true,
            });
            pissarra.escolta(() => {
                const final = pissarra.pas > 0 && pissarra.pas === pissarra.total - 1 && !pissarra.ocupat;
                diuAvis(final ? TEXTOS.comHoVeus : pissarra.pas ? '' : TEXTOS.prem, final);
            });
            muntada = { pissarra, reproductor };
        }
        await muntada.reproductor.carrega(oberts =>
            E.passos(familia, pas, oberts).map(p => ({ ...p, text: paraulesMaryam(p.text) }))
        );
    } catch (error) {
        console.error('La pissarra no s’ha pogut carregar:', error);
        posaOpcions(['sense', TEXTOS.continua]); // sense explicació, l'activitat continua
        diuAvis(TEXTOS.sensePissarra, true);
    }
}

// ── L'ARRENCADA ──────────────────────────────────────────────────────────────────────────────────────────
export function comenca(elTema) {
    tema = elTema;
    TEXTOS = { ...COMUNS, ...tema.textos };
    finals = { ...FINALS, ...tema.finals };
    reparteix = repartidor(TESTIMONI, tema.families);
    for (const k of ['complexa', 'senzilla']) unaDe[k] = perTorns(TESTIMONI + k, TEXTOS[k]);
    const adreca = new URLSearchParams(window.location.search);
    const maxim = adreca.has('totaloperations') ? Math.max(3, TOTAL_OPERATIONS) : Regles.MAXIM;
    estat = Regles.inicial(Confianca.llegeix(adreca.get('paraula')), { mitgesDes: tema.mitgesDes, maxim });
    fets = [];
    ara = null;
    munta();
    prepara(null);
    const desat = llegeixProgres(clauDesat());
    if (desat && Array.isArray(desat.primera)) {
        restauraGuia(desat.guia);
        for (const f of desat.primera) aplica(f);
        desa();
    }
    showScreen('game-screen');
    mostra();
    // la pissarra es prepara mentre fa el primer exercici: quan li calgui, ja hi serà
    setTimeout(() => carregaEines().catch(() => {}), 1500);
}
