/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/frases.js
 * ROL: La revisió de les frases damunt de la mateixa pàgina (`?frases=1`; el David, 25/12/2026): sota cada frase de la
 *      pantalla, una casella amb la frase, per canviar-la. Es desa de seguida en aquest navegador, i «Copiar les frases», sempre
 *      a dalt a l'esquerra, posa les canviades al porta-retalls (JSON), per enganxar-les a la conversa amb Claude. Una frase que
 *      no es toca es dona per bona; una casella buida la treu. Un alumne no el carrega mai: només ho fa js/guia.js, amb aquest paràmetre.
 *      És el mateix codi que js/frases.js de la guia (la Maryam). Dins de la capa de la Maryam, li dona els canvis
 *      ({ tipus: 'frases' }) i en rep els que ella ja té ({ tipus: 'frases-ok' }): una sola llista i un sol botó. Oberta tota
 *      sola, la pàgina té la seva llista i el seu botó.
 *
 *   engega(opcions)   → l'engega (les opcions, a la funció)
 * DEPENDÈNCIES: css/frases.css.
 * ============================================================================
 */
const CLAU = 'frases:v1';
const LLETRES = /\p{L}{2,}/u;
const NOMES_COMPTE = /^\p{L}+:? \d+( \p{L}+ \d+)?$/u; // «Problema 3», «Sessió 1 de 6», «Punts: 0»
/** Una frase i el seu final: el que ve després comença en majúscula, o és en una altra caixa (SALT). */
const SALT = '\uE000'; // (d'ús privat: cap text no el té)
const FRASE = /[\s\S]*?(?:[.!?…]+["»”)]*(?=\s+["«“¿¡(]?\p{Lu})|\uE000|$)/gu;
const PREMIBLE = 'button, a[href], summary, label, [role=button], [role=tab]';
const FORA =
    '[data-frases], script, style, noscript, template, svg, textarea, input, select, [aria-hidden=true], [inert]';
const ESDEVENIMENTS =
    'pointerdown pointerup mousedown mouseup click dblclick touchstart touchend keydown keyup keypress input change focusin focusout';

let opcions = {};
let desat = {}; // { «web · original»: { web, lloc, original, nova, copiada? } }: només les canviades
let deLaMaryam = false; // a la capa de la Maryam, quan ja ha contestat: la llista és la seva
const posades = new Map(); // bloc → { clau, caselles }
let observador = null;
let espera = null;

function llegeix() {
    try {
        return JSON.parse(localStorage.getItem(CLAU)) || {};
    } catch {
        return {};
    }
}
function guarda() {
    try {
        localStorage.setItem(CLAU, JSON.stringify(desat));
    } catch {
        /* sense memòria: els canvis duren el que duri la pàgina */
    }
}
const alaMaryam = (nou = false) =>
    opcions.pare &&
    parent !== window &&
    parent.postMessage({ tipus: 'frases', web: opcions.web, nou, canvis: desat }, opcions.pare);
function desa() {
    if (deLaMaryam) alaMaryam();
    else guarda();
    pintaBoto();
}

const crea = (etiqueta, atributs = {}, ...fills) => {
    const e = document.createElement(etiqueta);
    for (const [k, v] of Object.entries(atributs)) e.setAttribute(k, v);
    e.append(...fills);
    return e;
};

// ── LES FRASES DE LA PANTALLA ──
const fora = () => (opcions.fora ? `${FORA}, ${opcions.fora}` : FORA);
const enLinia = e => /^(inline|contents)$/.test(getComputedStyle(e).display);
function esVeu(e) {
    const r = e.getBoundingClientRect();
    return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility === 'visible';
}
/** El bloc d'un tros de text: el que es pot prémer, sencer, o l'element més proper que fa caixa. */
function blocDe(text) {
    let e = text.parentElement;
    const premible = e.closest(PREMIBLE);
    if (premible) return premible;
    while (e !== document.body && enLinia(e)) e = e.parentElement;
    return e;
}
function blocs() {
    const out = new Set();
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
        const t = w.currentNode;
        const e = t.parentElement;
        if (!LLETRES.test(t.data) || e.closest(fora()) || e.closest('.katex')) continue;
        const b = blocDe(t);
        if (esVeu(b)) out.add(b);
    }
    return out;
}
/** Una fórmula, amb el seu TeX. */
const formula = k => `$${(k.querySelector('annotation') || k).textContent.trim()}$`;
/** Els trossos del text d'un bloc, en ordre; una fórmula n'és un. El que es pot prémer és un sol bloc, tingui el que tingui a dins. */
function trossos(e, premible, out = []) {
    for (const f of e.childNodes) {
        if (f.nodeType === Node.TEXT_NODE) out.push({ n: f, t: f.data });
        else if (f.nodeType !== Node.ELEMENT_NODE || f.matches(fora())) continue;
        else if (f.matches('.katex')) out.push({ n: f, t: formula(f), sencer: true });
        else if (enLinia(f)) trossos(f, premible, out);
        else if (premible) {
            out.push({ n: f, t: SALT, sencer: true });
            trossos(f, premible, out);
            out.push({ n: f, t: SALT, sencer: true });
        }
    }
    return out;
}
/** Les frases d'un text: [{ text, fi }], fi: on s'acaba cadascuna. */
function frasesDe(tot) {
    const out = [];
    let fi = 0;
    for (const m of tot.match(FRASE) || []) {
        fi += m.length;
        const text = m.replaceAll(SALT, ' ').replace(/\s+/g, ' ').trim();
        if (LLETRES.test(text.replace(/\$[^$]*\$/g, '')) && !NOMES_COMPTE.test(text)) out.push({ text, fi });
    }
    return out;
}

// ── LES CASELLES ──
const alt = t => {
    if (CSS.supports('field-sizing', 'content')) return;
    t.style.height = 'auto';
    t.style.height = `${t.scrollHeight + 4}px`;
};
const clauDe = original => `${opcions.web} · ${original}`;
function marca(c) {
    const [t] = c.children;
    c.classList.toggle('canviada', clauDe(c.dataset.frases) in desat);
    c.classList.toggle('fora', !t.value.trim());
}
function casella(original, lloc) {
    const t = crea('textarea', {
        'rows': '1',
        'lang': 'ca',
        'spellcheck': 'true',
        'aria-label': `Canvia la frase: ${original}`,
    });
    const canvi = desat[clauDe(original)];
    t.value = canvi ? canvi.nova : original;
    const c = crea('span', { 'class': 'frases-casella', 'data-frases': original, 'data-lloc': lloc }, t);
    c.append(
        crea('button', {
            'type': 'button',
            'class': 'frases-torna',
            'title': "Torna a la frase d'ara",
            'aria-label': "Torna a la frase d'ara",
        })
    );
    marca(c);
    return c;
}
/** Les altres maneres de dir una frase d'una llista, plegades: la pàgina només n'ensenya una. */
function altres(original, lloc) {
    const llista = opcions.germanes().find(ll => ll.includes(original));
    if (!llista) return [];
    const d = crea(
        'details',
        { 'class': 'frases-altres', 'data-frases': '' },
        crea('summary', {}, `Les altres ${llista.length - 1} maneres de dir-ho`)
    );
    for (const f of llista) if (f !== original) d.append(crea('p', {}, f), casella(f, lloc));
    return [d];
}

/** Un canvi en una casella: es desa de seguida, i la mateixa frase, si surt en un altre lloc, també el diu. */
function canvia(c, valor) {
    const { frases: original, lloc } = c.dataset;
    const nova = valor.replace(/\s+/g, ' ').trim();
    if (nova === original) delete desat[clauDe(original)];
    else desat[clauDe(original)] = { web: opcions.web, lloc, original, nova };
    for (const x of document.querySelectorAll('.frases-casella')) {
        if (x.dataset.frases !== original) continue;
        const [t] = x.children;
        if (x !== c || t.value !== valor) t.value = valor;
        marca(x);
        alt(t);
    }
    desa();
}

/** En una fila de la pàgina (flex), cada casella en una línia seva. */
function ambLloc(noves) {
    const pare = noves[0].parentElement;
    const { display, flexDirection } = getComputedStyle(pare);
    if (!/flex/.test(display)) return;
    if (/column/.test(flexDirection)) for (const c of noves) c.style.flex = 'none';
    else pare.classList.add('frases-fila');
}
const llocDe = e => {
    const amb = e.closest('[id]');
    return [opcions.lloc(), amb && amb !== document.body ? `#${amb.id}` : ''].filter(Boolean).join(' ');
};
function treu(bloc) {
    for (const c of posades.get(bloc).caselles) c.remove();
    posades.delete(bloc);
    bloc.normalize();
}
function posa(bloc, premible, ts, frases, clau) {
    const lloc = llocDe(bloc);
    const caselles = [];
    // de l'última cap enrere: els llocs d'abans no es mouen
    for (const { text, fi } of [...frases].reverse()) {
        const noves = [casella(text, lloc), ...altres(text, lloc)];
        caselles.push(...noves);
        if (premible) bloc.after(...noves);
        else {
            let des = 0;
            const k = ts.findIndex(x => (des += x.t.length) >= fi);
            const { n, t, sencer } = ts[k];
            const on = fi - (des - t.length);
            if (sencer || on >= t.length) n.after(...noves);
            else n.splitText(on).before(...noves);
        }
        ambLloc(noves);
    }
    posades.set(bloc, { clau, caselles });
    for (const c of caselles) for (const t of c.querySelectorAll('textarea')) alt(t);
}

/** Un canvi que la pàgina ja diu està fet: surt de la llista. */
function aplicades(frases) {
    const fetes = Object.keys(desat).filter(
        k => desat[k].web === opcions.web && frases.some(f => f.text === desat[k].nova)
    );
    if (!fetes.length) return;
    for (const k of fetes) delete desat[k];
    desa();
}

/** Cada casella on toca, per al que hi ha ara a la pantalla. */
function repassa() {
    espera = null;
    observador.disconnect();
    const actiu = document.activeElement?.closest?.('.frases-casella');
    const on = actiu && [actiu.dataset.frases, document.activeElement.selectionStart];
    const ara = blocs();
    for (const bloc of posades.keys()) if (!ara.has(bloc)) treu(bloc);
    // les còpies que la pàgina fa d'un text s'enduen la casella: fora
    const nostres = new Set([...posades.values()].flatMap(x => x.caselles));
    for (const c of document.querySelectorAll('.frases-casella, .frases-altres'))
        if (!nostres.has(c) && !c.parentElement.closest('[data-frases]')) c.remove();
    for (const bloc of ara) {
        const premible = bloc.matches(PREMIBLE);
        let ts = trossos(bloc, premible);
        const clau = ts.map(x => x.t).join('');
        const abans = posades.get(bloc);
        if (abans && abans.clau === clau && abans.caselles.every(c => c.isConnected)) continue;
        if (abans) {
            treu(bloc);
            ts = trossos(bloc, premible);
        }
        const frases = frasesDe(clau);
        aplicades(frases);
        if (frases.length) posa(bloc, premible, ts, frases, clau);
    }
    if (on && !actiu.isConnected) {
        const c = [...document.querySelectorAll('.frases-casella')].find(x => x.dataset.frases === on[0]);
        c?.firstChild.focus({ preventScroll: true });
        c?.firstChild.setSelectionRange(on[1], on[1]);
    }
    observador.observe(document.documentElement, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['hidden', 'class', 'style', 'inert'],
    });
}

// ── «COPIAR LES FRASES» ──
let barra = null;
const canviades = () => Object.values(desat);
function pintaBoto(diu = '') {
    const n = canviades().length;
    const [boto, nota] = barra.children;
    boto.textContent = `Copiar les frases${n ? ` (${n})` : ''}`;
    nota.textContent = diu;
}
const json = () => {
    const llista = canviades().map(({ web, lloc, original, nova }) => ({ web, lloc, original, nova }));
    return JSON.stringify({ frases: opcions.web, versio: opcions.versio, canviades: llista }, null, 1);
};
async function copia() {
    if (!canviades().length) return pintaBoto("Encara no n'has canviat cap.");
    try {
        await navigator.clipboard.writeText(json());
        if (opcions.versio) for (const x of canviades()) x.copiada = opcions.versio;
        guarda();
        pintaBoto('Copiades. Ara, enganxa-ho a la conversa.');
    } catch {
        // el navegador no hi deixa copiar: el text mateix, ja seleccionat
        const t = crea('textarea', { readonly: '', rows: '6' });
        t.value = json();
        pintaBoto('Copia aquest text:');
        barra.lastChild.append(t);
        t.select();
    }
}

/** El que passa dins de les caselles és seu: les tecles, els clics i el focus de la pàgina no en saben res. */
function escolta(e) {
    const nostre = e.target.closest?.('[data-frases]');
    if (!nostre) return;
    e.stopPropagation();
    const c = e.target.closest('.frases-casella');
    if (e.type === 'input' && c) canvia(c, e.target.value);
    else if (e.type === 'keydown' && e.key === 'Enter' && c) {
        e.preventDefault(); // una frase té una sola línia
        e.target.blur();
    } else if (e.type === 'click' && e.target.matches('.frases-torna')) canvia(c, c.dataset.frases);
    else if (e.type === 'click' && e.target === barra.firstChild) copia();
}

const bona = x => !!x && [x.web, x.lloc, x.original, x.nova].every(v => typeof v === 'string');
const bones = (canvis, web) =>
    Object.fromEntries(Object.entries(canvis || {}).filter(([, x]) => bona(x) && x.web === web));
/** Entre la Maryam i l'activitat de la seva capa. */
function missatge(e) {
    const d = e.data;
    if (!d || typeof d !== 'object') return;
    if (d.tipus === 'frases' && opcions.webs.includes(e.origin) && typeof d.web === 'string') {
        const seves = bones(desat, d.web);
        const altresWebs = Object.fromEntries(Object.entries(desat).filter(([, x]) => x.web !== d.web));
        const ara = { ...bones(d.canvis, d.web), ...(d.nou ? seves : {}) };
        desat = { ...altresWebs, ...ara };
        desa();
        if (d.nou) e.source.postMessage({ tipus: 'frases-ok', canvis: ara }, e.origin);
    } else if (d.tipus === 'frases-ok' && e.source === parent && e.origin === opcions.pare) {
        deLaMaryam = true;
        desat = bones(d.canvis, opcions.web);
        localStorage.removeItem(CLAU);
        barra.hidden = true; // el seu, per sobre de la capa
        document.documentElement.classList.add('frases-a-la-maryam');
        for (const c of document.querySelectorAll('.frases-casella')) {
            const canvi = desat[clauDe(c.dataset.frases)];
            c.firstChild.value = canvi ? canvi.nova : c.dataset.frases;
            marca(c);
            alt(c.firstChild);
        }
    }
}

/** El que es va copiar abans d'aquesta versió ja està fet: els textos nous ja hi són. */
const pendents = tots =>
    Object.fromEntries(Object.entries(tots).filter(([, x]) => bona(x) && !(x.copiada && x.copiada < opcions.versio)));

/**
 * web: el nom d'aquest web; versio: la seva versió, si en té; lloc(): on és la pàgina; fora: un selector del que no es
 * revisa; webs: els orígens de les activitats que poden enviar els seus canvis; pare: l'origen de la Maryam, en un web
 * germà; germanes(): llistes de frases que diuen el mateix, de les quals la pàgina n'ensenya una (les altres van a sota);
 * estil: el full d'estil.
 */
export function engega(o) {
    opcions = {
        versio: null,
        lloc: () => location.pathname.split('/').pop(),
        fora: '',
        webs: [],
        pare: '',
        germanes: () => [],
        estil: 'css/frases.css',
        ...o,
    };
    desat = pendents(llegeix());
    document.head.append(crea('link', { rel: 'stylesheet', href: opcions.estil }));
    document.documentElement.classList.add('amb-frases');
    barra = crea(
        'div',
        { 'class': 'frases-barra', 'data-frases': '' },
        crea('button', { type: 'button' }),
        crea('span', { role: 'status' })
    );
    document.body.append(barra);
    for (const tipus of ESDEVENIMENTS.split(' ')) window.addEventListener(tipus, escolta, true);
    window.addEventListener('message', missatge);
    const aviat = () => (espera ??= setTimeout(repassa, 150));
    observador = new MutationObserver(aviat);
    // el que entra amb una animació només es veu quan s'acaba
    for (const tipus of ['animationend', 'transitionend', 'load']) document.addEventListener(tipus, aviat, true);
    guarda();
    pintaBoto();
    repassa();
    alaMaryam(true);
}
