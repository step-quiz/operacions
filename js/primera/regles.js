/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/primera/regles.js
 * ROL: Les regles de «la primera activitat» d'un tema (?primera=1), quan la Maryam encara no sap què recorda l'alumne: en lloc d'una prova de nivell i després una tanda, una
 *      sola activitat que comença per un exercici curt, puja segons com li surten i segons el que ell en diu, i ja li
 *      ensenya el que no li surt. Són les mateixes per a tots els temes. Decisions del David (24/12/2026, artifact «Primera
 *      activitat flexible», 17 punts). Pur: sense DOM ni atzar.
 *
 *      LES DUES FRASES, davant de qualsevol exercici:
 *        «Això em surt fàcilment»       s'ha de demostrar: fa aquell exercici i, si li surt a la primera, puja dos
 *                                       passos de cop. Si ja s'ha guanyat la confiança (js/confianca.js, CREU), la
 *                                       Maryam se'l creu i passa a un de més difícil sense fer-li fer aquell.
 *        «Això recordo que em costava»  se'l creu sempre i no és cap errada: en veu un de semblant resolt a la
 *                                       pissarra i després fa el seu. Si ja n'ha vist un i ho torna a dir, el prova
 *                                       igualment: qui desconfia de si mateix no ha de quedar més avall del que sap.
 *      El que en diu l'alumne mai no decideix sol on ha de treballar: ho decideixen els exercicis.
 *
 *      AL FINAL D'UNA EXPLICACIÓ (i només al final; el David, 24/12/2026), l'alumne diu com ho veu (OPCIONS):
 *        «Ara ho veig clar», «Res a dir»  en fa un de semblant, tot sol. (Si l'explicació l'havia demanada, «Sí,
 *                                         ara millor», i fa el seu.)
 *        «Encara no ho veig clar»         primer un a mitges: el que té de nou ja surt fet, i ell l'acaba. Després, un de
 *                                         sencer. Si tampoc no li surt, la Maryam li ho tornarà a explicar (resum).
 *        «M'havia despistat»              en fa un altre. Si li surt a la primera, l'errada s'oblida; si no, la seva
 *                                         paraula val una mica menys. Un sol cop a cada pas.
 *        «Vull veure'n una altra»         una segona explicació, amb un altre exercici. A cada pas, dues com a màxim.
 *
 *      LA RESTA:
 *        · Fins a la primera ensopegada («puja»), amb un encert n'hi ha prou per pujar un pas. Després («afina»), en
 *          calen dos de seguits, digui el que digui.
 *        · Bé, però a la segona: un altre de semblant abans de pujar.
 *        · El primer que no li surt d'un pas, el veu resolt a la pissarra. Si després tampoc no li surt, aquell és el pas
 *          on ha de treballar (lloc). Abans de decidir-ho, si del pas anterior en sap poc, un pas enrere: potser el
 *          problema ve d'abans.
 *        · S'acaba amb un exercici a mitges, i un altre: els primers passos ja hi són, i l'alumne fa el final.
 *        · No passa mai de `maxim` exercicis (el David, 25/12/2026: l'alumne ha de saber quants n'hi haurà). Quan ja només
 *          hi caben els dos del final, el pas on ha de treballar es decideix amb el que se sap. Si se sap abans, acaba
 *          abans. Mirar una explicació no compta.
 *
 *   inicial(confianca, opcions) → l'estat del principi. opcions.passos: quants passos té l'escala del tema (els diu el seu
 *                         primera-families.js, PASSOS). opcions.mitgesDes: el primer que es pot deixar a mitges (a
 *                         equacions, el 2: 3x = 12 té un sol pas; als altres temes, l'1). opcions.maxim: quants exercicis
 *                         pot arribar a fer (3 o més)
 *   fet(estat, f)       → l'estat després d'un fet: { r: 1 | 2 | 0 } (bé a la primera, bé a la segona, no li ha
 *                         sortit), { diu: 'facil' | 'costava' } (davant d'un exercici) o { vist: <opció> } (el que diu al
 *                         final d'una explicació: una de mostra.opcions; o 'sense', si no s'ha pogut veure)
 *   estat.mostra        → què toca ara: { tipus: 'exercici', pas, com, salt?, segur?, dubta? } · { tipus: 'pissarra', pas,
 *                         de, opcions, altra? } · { tipus: 'mitges', pas, meus | ajuda, altra? } · { tipus: 'fi' }
 *        com: nova · semblant · dubte (n'ha fet un a la segona) · seva (el d'abans de la pissarra) · despistat · enrere
 *        de: errada (aquell mateix) · demanada (un de semblant); amb altra, sempre un de diferent
 *        meus: quants passos fa, els últims; amb ajuda, tots menys el que té de nou aquell pas de l'escala
 *   estat.n             → quin exercici és, dels que ha tingut al davant (1, 2, 3… fins a maxim)
 *   mateixa(mostra)     → és el mateix exercici d'abans, amb el que n'ha dit l'alumne: segur (li surt) o dubta (li costava)
 *   resum(estat)        → el que se'n guarda la Maryam: { lloc, passos, mirats, explicacions } (passos: de cada un, 'surt',
 *                         'recuperat', 'diu', 'treball' o 'nose'; mirats: els que ja no cal tornar-li a explicar;
 *                         explicacions: què n'ha dit, { pas, diu })
 *   agrupa(resum, nivells) → el resum, amb els nivells de l'escala de la Maryam. nivells: el de cada pas, si un nivell en té
 *                         més d'un (multiplicar i dividir fraccions: [1, 1])
 * ============================================================================
 */
import * as Confianca from '../confianca.js';

/** Els passos de l'escala de la Maryam, si el tema no en diu cap altre. Si li surten tots, lloc = passos + 1 (els problemes). */
export const PASSOS = 6;
/** Encerts seguits per pujar després de la primera ensopegada. */
export const SEGUITS = 2;
/** Explicacions d'un mateix pas, com a màxim. */
export const EXPLICACIONS = 2;
/** Exercicis de tota l'activitat, com a màxim, si l'adreça no en diu cap altre (totaloperations): amb els alumnes simulats de
 *  la guia, amb 8 es troba el lloc tan bé com sense cap límit (n'hi havia que en feien 18), i s'acaba en uns 6 minuts. */
export const MAXIM = 8;
/** Els exercicis del final, a mitges. */
export const FINAL = 2;
/** El que pot dir al final d'una explicació: d'un exercici que no li ha sortit, i d'un que ha demanat. */
export const OPCIONS = Object.freeze({
    errada: Object.freeze(['clar', 'encaraNo', 'despistat', 'altra', 'res']),
    demanada: Object.freeze(['recordo', 'encaraNo']),
});

export const inicial = (confianca = Confianca.inicial(), { passos = PASSOS, mitgesDes = 2, maxim = MAXIM } = {}) => ({
    passos,
    mitgesDes,
    maxim,
    n: 1,
    pas: 1,
    fase: 'puja',
    seguits: 0,
    encerts: {}, // per pas, quants n'ha fet bé a la primera
    dits: [], // passos que s'ha saltat: per la seva paraula, o perquè n'ha pujat dos de cop
    explicacions: [], // totes les que ha vist fins al final, amb el que n'ha dit: { pas, diu }
    mirats: [], // passos ja explicats (si era un despistament, no hi compta)
    ajudats: [], // passos on n'ha sabut acabar un a mitges
    despistats: [], // passos on ja ha dit «M'havia despistat»
    recuperats: [], // passos que li surten després de l'explicació
    confianca,
    lloc: null,
    mostra: { tipus: 'exercici', pas: 1, com: 'nova', salt: 0 },
});

const encerts = (e, pas) => e.encerts[pas] || 0;
const vistes = (e, pas) => e.explicacions.filter(x => x.pas === pas).length;
const afegit = (llista, x) => (llista.includes(x) ? llista : [...llista, x]);

/** Si ja només hi caben els exercicis del final. */
const ple = e => e.n >= e.maxim - FINAL;

/** Un exercici a la pantalla. El que ja tenia al davant quan ha demanat l'explicació («seva») no és cap de nou. */
const eraAlDavant = (e, com) => com === 'seva' && e.mostra.tipus === 'pissarra';
function posa(e, mostra) {
    if (!eraAlDavant(e, mostra.com)) e.n++;
    e.mostra = mostra;
    return e;
}

function exercici(e, pas, com, mes = {}) {
    // si no n'hi cap cap més, el pas on ha de treballar és el d'aquest; un pas enrere, només si d'aquell no n'ha fet cap
    if (ple(e) && !eraAlDavant(e, com)) return acabaAqui(e, com === 'enrere' && encerts(e, pas) ? pas + 1 : pas);
    if (pas !== e.pas) e.seguits = 0;
    e.pas = pas;
    return posa(e, { tipus: 'exercici', pas, com, ...mes });
}

/** Ha de treballar al pas `pas`: el final, amb un exercici a mitges. */
function acabaAqui(e, pas) {
    e.pas = pas;
    e.lloc = pas;
    return posa(e, { tipus: 'mitges', pas, ...(e.ajudats.includes(pas) ? { ajuda: true } : { meus: 1 }) });
}

/** Una explicació. abans: com anava abans de l'errada, per si era un despistament. */
function pissarra(e, pas, de, { altra = false, abans = { fase: e.fase, seguits: e.seguits } } = {}) {
    e.fase = 'afina';
    e.seguits = 0;
    const opcions = OPCIONS[de].filter(
        o =>
            !(o === 'despistat' && e.despistats.includes(pas)) && !(o === 'altra' && vistes(e, pas) + 1 >= EXPLICACIONS)
    );
    e.mostra = { tipus: 'pissarra', pas, de, opcions, abans, ...(altra ? { altra } : {}) };
    return e;
}

/** El que ha dit al final de l'explicació; 'sense', si la pissarra no s'ha pogut carregar i continua sense haver-la vist. */
function vist(e, m, diu) {
    if (diu !== 'sense' && !m.opcions.includes(diu)) return e;
    e.explicacions = [...e.explicacions, { pas: m.pas, diu }];
    const unaAltra = () => pissarra(e, m.pas, m.de, { altra: true, abans: m.abans });
    if (diu === 'altra') return unaAltra();
    const sencer = m.pas < e.mitgesDes; // no es pot deixar a mitges
    if (diu === 'encaraNo' && sencer && vistes(e, m.pas) < EXPLICACIONS) return unaAltra();
    e.mirats = afegit(e.mirats, m.pas);
    if (diu === 'despistat') {
        e.despistats = afegit(e.despistats, m.pas);
        return exercici(e, m.pas, 'despistat', { abans: m.abans });
    }
    if (diu === 'encaraNo' && !sencer)
        return ple(e) ? acabaAqui(e, m.pas) : posa(e, { tipus: 'mitges', pas: m.pas, ajuda: true, de: m.de });
    return exercici(e, m.pas, m.de === 'demanada' ? 'seva' : 'semblant');
}

function amunt(e, salt = 1, mes = {}) {
    if (e.pas >= e.passos) {
        e.lloc = e.passos + 1;
        e.mostra = { tipus: 'fi' };
        return e;
    }
    const pas = Math.min(e.passos, e.pas + salt);
    for (let p = e.pas + 1; p < pas; p++) e.dits = afegit(e.dits, p);
    return exercici(e, pas, 'nova', { salt: pas - e.pas, ...mes });
}

/** Sembla que ha de treballar al pas `pas`: si de l'anterior en sap poc, primer un pas enrere. */
function treballa(e, pas) {
    if (pas > 1 && encerts(e, pas - 1) < SEGUITS) return exercici(e, pas - 1, 'enrere');
    return acabaAqui(e, pas);
}

function despresDeMitges(e, m, r) {
    if (m.ajuda && !e.lloc) {
        // a mig camí, després d'«Encara no ho veig clar»: ara, un de sencer
        if (!r) return treballa(e, m.pas);
        e.ajudats = afegit(e.ajudats, m.pas);
        return exercici(e, m.pas, m.de === 'demanada' ? 'seva' : 'semblant');
    }
    // el final: un altre de més curt si no li surt; i, si li surt, un tros més llarg, sempre que després encara n'hi pugui
    // haver un de curt (que no acabi amb un que no li ha sortit)
    if (!r && !m.altra) return posa(e, { tipus: 'mitges', pas: m.pas, meus: 1, altra: true });
    if (r && m.meus === 1 && !m.altra && e.n + FINAL <= e.maxim)
        return posa(e, { tipus: 'mitges', pas: m.pas, meus: 2 });
    e.mostra = { tipus: 'fi' };
    return e;
}

export const mateixa = m => !!(m.segur || m.dubta);

function diu(e, m, frase) {
    const { segur } = m;
    const sola = { ...m };
    delete sola.segur;
    delete sola.dubta;
    if (frase === 'costava') {
        if (!e.mirats.includes(m.pas)) return pissarra(e, m.pas, 'demanada');
        e.mostra = { ...sola, dubta: true };
        return e;
    }
    if (segur) return e;
    if (
        Confianca.valor(e.confianca) >= Confianca.CREU &&
        e.fase === 'puja' &&
        m.com === 'nova' &&
        m.pas < e.passos // l'últim es fa sempre
    ) {
        e.dits = afegit(e.dits, m.pas);
        return amunt(e, 1, { cregut: true });
    }
    e.mostra = { ...sola, segur: true };
    return e;
}

function resposta(e, m, r) {
    const despistament = m.com === 'despistat';
    const fiable = Confianca.valor(e.confianca) >= Confianca.SALT; // abans de comprovar aquest
    const salta = m.segur && fiable;
    // la paraula, comprovada: el que ha dit d'aquest, que s'havia despistat, o la d'un pas que s'havia saltat i ara fa
    if (m.segur || despistament || (m.com === 'enrere' && e.dits.includes(m.pas)))
        e.confianca = Confianca.afegeix(e.confianca, Confianca.certesa(r));
    if (r === 1) {
        if (despistament && fiable) {
            // ho era: l'errada s'oblida, i continua com anava
            e.fase = m.abans.fase;
            e.seguits = m.abans.seguits;
            e.mirats = e.mirats.filter(p => p !== m.pas);
        }
        e.encerts[m.pas] = encerts(e, m.pas) + 1;
        e.seguits++;
        e.dits = e.dits.filter(p => p !== m.pas);
        if (m.com === 'enrere') {
            e.encerts[m.pas] = Math.max(SEGUITS, encerts(e, m.pas));
            return treballa(e, m.pas + 1);
        }
        if (e.fase === 'puja') return amunt(e, salta ? 2 : 1);
        // (si ja només hi cap el final, d'un pas que li surt sense haver-l'hi explicat n'hi ha prou amb un encert)
        const nHiHaProu = m.com === 'dubte' || e.seguits >= SEGUITS || (ple(e) && !e.mirats.includes(m.pas));
        if (!nHiHaProu) return exercici(e, m.pas, 'semblant');
        if (e.mirats.includes(m.pas)) e.recuperats = afegit(e.recuperats, m.pas);
        return amunt(e);
    }
    e.seguits = 0;
    const explicat = e.mirats.includes(m.pas);
    if (r === 2 && (despistament || (!explicat && ['nova', 'semblant'].includes(m.com)))) {
        e.fase = 'afina';
        return exercici(e, m.pas, 'dubte');
    }
    if (m.com === 'enrere' || explicat) return treballa(e, m.pas);
    return pissarra(e, m.pas, 'errada');
}

export function fet(estat, f) {
    const e = structuredClone(estat);
    const m = e.mostra;
    if (m.tipus === 'fi') return e;
    if (m.tipus === 'pissarra') return vist(e, m, f.vist);
    if (m.tipus === 'mitges') return 'r' in f ? despresDeMitges(e, m, f.r) : e;
    if (f.diu) return diu(e, m, f.diu);
    return resposta(e, m, f.r);
}

export function resum(e) {
    const dalt = Math.max(0, ...Object.keys(e.encerts).map(Number));
    const passos = Array.from({ length: e.passos }, (_, i) => {
        const p = i + 1;
        if (p === e.lloc) return 'treball';
        if (e.lloc && p > e.lloc) return 'nose'; // més amunt d'on ha de treballar, un encert solt no diu res
        if (e.recuperats.includes(p)) return 'recuperat';
        if (encerts(e, p)) return 'surt';
        return p < dalt || e.dits.includes(p) ? 'diu' : 'nose';
    });
    // qui ha acabat dient que encara no ho veia, o que s'havia despistat (i no li ha sortit), n'ha de veure un altre
    const ultima = p => e.explicacions.filter(x => x.pas === p).pop().diu;
    const mirats = [...e.mirats].sort().filter(p => !['encaraNo', 'despistat', 'sense'].includes(ultima(p)));
    const explicacions = e.explicacions.filter(x => !['res', 'sense'].includes(x.diu)); // «Res a dir»: no s'apunta
    return { lloc: e.lloc, passos, mirats, explicacions };
}

export function agrupa({ lloc, passos, mirats, explicacions }, nivells) {
    const nivell = p => (p > nivells.length ? Math.max(...nivells) + 1 : nivells[p - 1]);
    // d'un nivell se sap el que se sap del pas més fluix, de menys a més
    const ORDRE = ['treball', 'nose', 'diu', 'recuperat', 'surt'];
    return {
        lloc: lloc && nivell(lloc),
        passos: [...new Set(nivells)].map(n => ORDRE.find(que => passos.some((q, i) => nivells[i] === n && q === que))),
        // ja no cal tornar-lo a explicar si se n'ha mirat el pas on ha de treballar
        mirats: [...new Set(mirats.filter(p => !lloc || nivell(p) !== nivell(lloc) || p === lloc).map(nivell))],
        explicacions: explicacions.map(x => ({ ...x, pas: nivell(x.pas) })),
    };
}
