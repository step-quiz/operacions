/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/resolucio/resolucio.js
 * ROL: Controlador de resolucio.html, l'escenari B de la «Resolució pas a pas»:
 *      l'alumne mira com es resol un exercici d'una activitat, pas a pas, a la
 *      pissarra (sense fer-lo ell). Amb el reproductor marca el ritme, i a cada
 *      pas que en té pot demanar «Vull més detall». «Ara fes-ho tu» porta a
 *      l'activitat (l'escenari A), amb el mateix nivell.
 * ARQUITECTURA:
 * - resolucio.html (sense activitat) és el PORTAL (decisions 39, 43, 44 i 45, el David, 01/12/2026), a
 *   partir de js/resolucio/activitats.js i js/resolucio/pau.js. Al títol, una escala animada (els passos).
 *   Al lateral esquerre, dues etiquetes, ESO i Batxillerat, que porten (amb scroll) a la seva secció i
 *   marquen la que es veu. «Continua:» (en una línia, les 3 últimes resolucions obertes, que desa al
 *   localStorage la pàgina de cada resolució) i l'índex: un bloc per tema, cadascun en una bombolla,
 *   en columnes (sense forats), i una línia per activitat (per ordre alfabètic): el nom (l'enllaç, al
 *   nivell 1) i la fletxa ▶ que desplega els nivells, cadascun amb el seu exercici de mostra
 *   (js/resolucio/mostra.js). A sota, la secció «Batxillerat · PAU» (els procediments de
 *   pau.step-quiz.net, en una pestanya nova). En mode professor (el botó de la capçalera, que el
 *   navegador recorda, o ?professor=1), la taula activitat × nivell (el nom del nivell en una bafarada)
 *   amb «Copia l'enllaç» a cada fila. El peu, al final de la pàgina (no flota). Sense cercador, sense
 *   «N nivells» (decisió 44) i sense filtres de bloc (decisió 45). L'obre el botó «Resolució pas a pas»
 *   d'index.html, en una pestanya nova (el David, 24/11/2026).
 * - resolucio.html?activitat=equacions&nivell=2: la resolució d'una activitat; el
 *   nivell, un dels seus (per defecte, el primer). Cada exercici és nou (el
 *   procediment de l'activitat el genera); el nivell queda a l'adreça per poder-la
 *   enllaçar. Una activitat que no en té mostra el portal.
 * - Disposició (css/resolucio.css; el David, 24/11/2026): la pàgina té el color del
 *   bloc de l'activitat (la classe tema-… a <html>) i és d'una pantalla: la pissarra
 *   ocupa tota l'alçada que queda (CSS, sense càlculs aquí) i els botons no es mouen
 *   d'un pas a l'altre. La capçalera: «← Resolucions» (el portal), el nom, «Ara fes-ho
 *   tu» i «Projectar»; el peu, flotant.
 * - El nivell es tria amb un desplegable (un listbox: fletxes, Inici/Fi, Retorn, Esc), on cada
 *   nivell porta el seu exercici de mostra (no a Fórmules STEAM); «Un altre exercici», a la línia de
 *   sota, és una acció, i «Nivell següent →» passa al següent (s'amaga a l'últim; decisió 39). Una activitat amb grups (Fórmules STEAM: les
 *   matèries) té abans uns botons per triar el grup, i el desplegable només mostra els nivells (les
 *   fórmules) d'aquell grup; a l'adreça, &nivell=<clau de la fórmula> (o &grup=<matèria>, el portal).
 * - Projectar (el mode professor, per al projector; el David, 16/11/2026): el botó
 *   «Projectar» (o ?professor=1) fa la pissarra gran (--pis-escala) a tota la pantalla
 *   i amaga el títol, el nivell, les frases i el peu; amb el botó, pantalla completa.
 *   Els passos es passen amb les fletxes, l'espai o un comandament (Re Pàg / Av Pàg).
 * - El número de l'exercici (decisió 29, la C1 de la decisió 23): cada exercici nou té un número
 *   (js/resolucio/llavor.js) que sembra l'atzar del procediment i queda a l'adreça (&exercici=48213);
 *   amb el mateix número, el mateix exercici: per passar-lo als alumnes, n'hi ha prou de copiar l'adreça
 *   (el botó «Copia l'enllaç d'aquest exercici» es va treure, decisió 49).
 * DEPENDÈNCIES: pissarra.js, reproductor.js, activitats.js, pau.js, llavor.js, mostra.js (i el procediment de
 *      cada activitat). KaTeX el carrega la pàgina.
 * ============================================================================
 */
import { creaPissarra, element } from '../pissarra/pissarra.js';
import { creaReproductor } from '../pissarra/reproductor.js';
import { ambElPerque } from '../pissarra/formules.js';
import { ambLlavor, llegeixLlavor, novaLlavor } from './llavor.js';
import { ACTIVITATS, TEMES, WEB_ERRADES } from './activitats.js';
import { mostraNivell } from './mostra.js';
// El mode guia (la Maryam, ?guia=…): js/guia.js només es carrega llavors (import dinàmic, a inicia). Un import estàtic
// portaria config.js a aquesta pàgina, que no és una activitat de la base (tests/check-repo.js, apartats 5 i 7)
const MODE_GUIA = new URLSearchParams(location.search).has('guia');
import { PROCEDIMENTS_PAU, TEMES_PAU, WEB_PAU } from './pau.js';
import { paraulesMaryam } from '../paraules-maryam.js';

const $ = id => document.getElementById(id);
const zona = $('pissarra');
const unAltre = $('un-altre');
const buscaErrada = $('busca-errada');
const fesHoTu = $('fes-ho-tu');
const botoProfessor = $('professor');
const botoPantalla = $('pantalla');
const titol = $('titol');

const parametres = new URLSearchParams(location.search);
const clau = parametres.get('activitat');
const activitat = Object.prototype.hasOwnProperty.call(ACTIVITATS, clau) ? ACTIVITATS[clau] : null;

const SVG_CHECK =
    '<svg class="nivell-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.5" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 8 7 12 13 4"/></svg>';
const SVG_COPIA =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
    'stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/>' +
    '<path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>';

/** L'adreça d'una resolució; el nivell (un número o, a Fórmules STEAM, la clau d'una fórmula), si n'hi ha. */
const enllacActivitat = (k, nivell) =>
    `resolucio.html?activitat=${k}` + (nivell != null && nivell !== '' ? `&nivell=${encodeURIComponent(nivell)}` : '');
/** L'adreça del nivell i-èssim de la llista del registre (o del grup i-èssim, amb grups). */
const enllacNivell = (k, a, i) =>
    a.grups ? `${enllacActivitat(k)}&grup=${a.grups[i][0]}` : enllacActivitat(k, a.nivells[i][0]);
/** Els noms dels nivells del registre (o dels grups). */
const nomsNivells = a => (a.grups || a.nivells).map(n => n[1]);

/** Copia un text al porta-retalls; si el navegador no ho deixa, torna false. */
async function copia(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (e) {
        return false;
    }
}

/** El que el navegador recorda (les últimes resolucions, el mode professor del portal): si no es pot, res. */
function llegeixLocal(clau) {
    try {
        return localStorage.getItem(clau);
    } catch (e) {
        return null;
    }
}
function desaLocal(clau, valor) {
    try {
        localStorage.setItem(clau, valor);
    } catch (e) {
        /* sense emmagatzematge (finestra privada…): no passa res */
    }
}
const CLAU_RECENTS = 'resolucio-recents';

// El mode guia (versió 56 de la guia, el David): «Torna a la Maryam», mig segon després de l'animació de l'últim pas;
// i la primera vegada que la Maryam obre una resolució en aquest navegador, una introducció als botons: la pàgina
// s'enfosqueix (80 %, 1 s) menys el reproductor, la fletxa «Pas següent» parpelleja i tremola (2 s), i la pàgina torna
// a la llum (0,5 s)
const RETARD_TORNADA = 500;
const CLAU_INTRO = 'resolucio-guia-intro';
const INTRO = { fosc: 1000, avis: 2000, llum: 500 };

/** La introducció de la primera vegada (mode guia): el focus de llum sobre el reproductor, i la fletxa «Pas següent». */
function introduccio(reproductor) {
    try {
        if (localStorage.getItem(CLAU_INTRO)) return;
        localStorage.setItem(CLAU_INTRO, '1');
    } catch (e) {
        /* sense emmagatzematge: la introducció surt cada vegada */
    }
    const zonaLlum = reproductor.element.querySelector('.pis-reproductor') || reproductor.element;
    const fletxa = reproductor.element.querySelector('button[aria-label="Pas següent"]');
    const focus = element('div', { 'class': 'intro-focus', 'aria-hidden': 'true' });
    const situa = () => {
        const q = zonaLlum.getBoundingClientRect();
        Object.assign(focus.style, {
            top: q.top - 8 + 'px',
            left: q.left - 8 + 'px',
            width: q.width + 16 + 'px',
            height: q.height + 16 + 'px',
        });
    };
    situa();
    document.body.append(focus);
    // (la pàgina encara es pot moure: les lletres, la pissarra que s'ajusta, un canvi de mida o un desplaçament)
    const vigila = setInterval(situa, 100);
    const acaba = () => {
        clearInterval(vigila);
        focus.remove();
        if (fletxa) fletxa.classList.remove('intro-avis');
    };
    requestAnimationFrame(() => focus.classList.add('fosc')); // 1. fosc (1 s)
    setTimeout(() => {
        if (fletxa) fletxa.classList.add('intro-avis'); // 2. parpelleja i tremola (2 s)
        setTimeout(() => {
            if (fletxa) fletxa.classList.remove('intro-avis');
            focus.classList.remove('fosc'); // 3. llum (0,5 s)
            focus.classList.add('llum');
            setTimeout(acaba, INTRO.llum);
        }, INTRO.avis);
    }, INTRO.fosc);
}
const CLAU_PROFESSOR = 'resolucio-mode-professor';
const MAX_RECENTS = 3;

/** Les últimes resolucions obertes en aquest navegador: [{ clau, nivell, nom }] (nom: el del nivell). */
function llegeixRecents() {
    try {
        const r = JSON.parse(llegeixLocal(CLAU_RECENTS) || '[]');
        return Array.isArray(r)
            ? r.filter(x => x && Object.prototype.hasOwnProperty.call(ACTIVITATS, x.clau)).slice(0, MAX_RECENTS)
            : [];
    } catch (e) {
        return [];
    }
}
/** Una resolució oberta passa a ser la primera de les recents (una per activitat, amb l'últim nivell). */
function desaRecent(clau, nivell, nom) {
    const r = llegeixRecents().filter(x => x.clau !== clau);
    r.unshift({ clau, nivell, nom });
    desaLocal(CLAU_RECENTS, JSON.stringify(r.slice(0, MAX_RECENTS)));
}

/** Dibuixa la mostra d'un nivell (js/resolucio/mostra.js): una fórmula amb KaTeX o text pla. */
function pintaMostra(caixa, mostra) {
    if (!mostra) return;
    if (mostra.tex && typeof katex !== 'undefined')
        katex.render(mostra.tex, caixa, { throwOnError: false, displayMode: false });
    else caixa.textContent = mostra.tex || mostra.text;
}

/** Les activitats d'un bloc, per ordre alfabètic (decisió 39, O2 del David: «sempre per ordre alfabètic»). */
const activitatsDe = tema =>
    Object.entries(ACTIVITATS)
        .filter(([, a]) => a.tema === tema)
        .sort(([, a], [, b]) => a.nom.localeCompare(b.nom, 'ca'));

/**
 * Una línia de l'índex: el nom (l'enllaç, al primer nivell), quants nivells té i la fletxa ▶ que desplega els
 * nivells, cadascun amb el seu exercici de mostra (es calcula el primer cop que es desplega: cal el procediment).
 */
function filaActivitat(k, a) {
    const llista = element('ol', { class: 'fila-nivells', id: `nivells-${k}`, hidden: '' });
    const mostres = nomsNivells(a).map((nom, i) => {
        const mostra = element('span', { class: 'fila-mostra' });
        llista.append(
            element('li', {}, [
                element('a', { href: enllacNivell(k, a, i) }, [
                    element('span', { class: 'fila-num', text: String(i + 1) }),
                    element('span', { class: 'fila-nivell', text: nom }),
                    mostra,
                ]),
            ])
        );
        return mostra;
    });
    const obre = element('button', {
        'type': 'button',
        'class': 'fila-obre',
        'aria-expanded': 'false',
        'aria-controls': llista.id,
        'aria-label': `Nivells de ${a.nom}`,
        'html':
            '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" ' +
            'stroke-linejoin="round" aria-hidden="true"><polyline points="8 5 13 10 8 15"/></svg>',
    });
    let carregat = false;
    obre.addEventListener('click', async () => {
        const obert = obre.getAttribute('aria-expanded') === 'true';
        obre.setAttribute('aria-expanded', String(!obert));
        llista.hidden = obert;
        if (obert || carregat || a.grups) return;
        carregat = true;
        try {
            const procediment = await a.carrega();
            a.nivells.forEach(([v], i) => pintaMostra(mostres[i], mostraNivell(a, procediment, v)));
        } catch (e) {
            /* sense mostres: els noms ja hi són */
        }
    });
    return element('li', { 'class': 'fila', 'title': a.frase, 'data-tema': a.tema, 'data-curs': cursDe(a) }, [
        element('a', { class: 'fila-nom', href: enllacActivitat(k) }, [
            a.nom,
            // Les pissarres de Batxillerat porten una marca al costat del nom (la decisió dels logaritmes)
            a.batxillerat ? element('span', { class: 'marca-batx', text: 'Batxillerat' }) : null,
        ]),
        obre,
        llista,
    ]);
}

/** El curs d'una activitat: les que porten la marca, Batxillerat. */
const cursDe = a => (a.batxillerat ? 'batx' : 'eso');

/** El tema de Step Quiz d'un bloc de la PAU (en dona el color). */
const temaPau = bloc => TEMES_PAU.find(([b]) => b === bloc)[2];
/** Els procediments de la PAU d'un bloc, per ordre alfabètic. */
const procedimentsDe = bloc =>
    Object.entries(PROCEDIMENTS_PAU)
        .filter(([, pr]) => pr.bloc === bloc)
        .sort(([, a], [, b]) => a.nom.localeCompare(b.nom, 'ca'));
/** L'enllaç a un procediment de la PAU: un altre web, en una pestanya nova (decisió 43). */
const enllacPau = (f, attrs = {}) =>
    element('a', { ...attrs, href: WEB_PAU + f, target: '_blank', rel: 'noopener' }, [
        PROCEDIMENTS_PAU[f].nom,
        element('span', { class: 'visualment-amagat', text: " (s'obre en una pestanya nova)" }),
    ]);

/** Una línia d'un procediment de la PAU: només l'enllaç (els problemes es trien a la pàgina de la PAU). */
function filaPau(f) {
    return element(
        'li',
        { 'class': 'fila fila-pau', 'data-tema': temaPau(PROCEDIMENTS_PAU[f].bloc), 'data-curs': 'batx' },
        [
            enllacPau(f, { class: 'fila-nom' }),
            element('span', { 'class': 'fila-extern', 'aria-hidden': 'true', 'text': '↗' }),
        ]
    );
}

/**
 * L'índex: un bloc per tema (amb el seu color), en l'ordre de TEMES, i una línia per activitat; a sota, la secció
 * «Batxillerat · PAU» (decisió 43), amb els quatre blocs de la PAU i els seus colors.
 */
function fesIndex() {
    const pau = TEMES_PAU.map(([bloc, nom]) =>
        element('section', { 'class': `bloc bloc-pau tema-${temaPau(bloc)}`, 'aria-label': `PAU: ${nom}` }, [
            element('h2', { class: 'bloc-titol', text: nom }),
            element(
                'ul',
                { class: 'bloc-llista' },
                procedimentsDe(bloc).map(([f]) => filaPau(f))
            ),
        ])
    );
    // Cada secció, en columnes sense forats (reparteixColumnes, decisió 45)
    return [
        element('div', { class: 'seccio-blocs', id: 'seccio-eso' }, indexEso()),
        element('div', { class: 'index-seccio', id: 'seccio-batx' }, [
            element('h2', { text: 'Batxillerat · PAU' }),
            element('p', { text: 'Els procediments pas a pas de pau.step-quiz.net (s’obren en una pestanya nova).' }),
        ]),
        element('div', { class: 'seccio-blocs' }, pau),
    ];
}

/**
 * Reparteix els blocs de cada secció de l'índex en columnes (3 a l'ordinador, 2 a la tauleta, 1 al mòbil): cada bloc,
 * en l'ordre de la llista, va a la columna més curta (decisió 45: amb una graella, sota un bloc curt quedava un forat).
 */
function reparteixColumnes(index) {
    for (const seccio of index.querySelectorAll('.seccio-blocs')) {
        const n = seccio.clientWidth >= 960 ? 3 : seccio.clientWidth >= 620 ? 2 : 1;
        if (Number(seccio.dataset.columnes) === n) continue;
        seccio.dataset.columnes = String(n);
        const blocs = [...seccio.querySelectorAll('.bloc')];
        const columnes = Array.from({ length: n }, () => element('div', { class: 'columna' }));
        seccio.replaceChildren(...columnes);
        for (const bloc of blocs) {
            const curta = columnes.reduce((a, b) => (b.offsetHeight < a.offsetHeight ? b : a));
            curta.append(bloc);
        }
    }
}

function indexEso() {
    return TEMES.map(([tema, nom]) => {
        const activitats = activitatsDe(tema);
        if (!activitats.length) return null;
        return element('section', { 'class': `bloc tema-${tema}`, 'data-tema': tema, 'aria-label': nom }, [
            element('h2', { class: 'bloc-titol', text: nom }),
            element(
                'ul',
                { class: 'bloc-llista' },
                activitats.map(([k, a]) => filaActivitat(k, a))
            ),
        ]);
    }).filter(Boolean);
}

/** El botó «Copia l'enllaç» d'una resolució (mode professor): copia l'adreça sencera (k: la clau o una adreça). */
function botoCopia(k) {
    const b = element('button', {
        type: 'button',
        class: 'copia',
        html: `${SVG_COPIA}<span>Copia l'enllaç</span>`,
        title: "Copia l'enllaç d'aquesta resolució per passar-lo als alumnes",
    });
    b.addEventListener('click', async () => {
        const url = /^https:/.test(k) ? k : new URL(enllacActivitat(k), location.href).href;
        const text = b.querySelector('span');
        text.textContent = (await copia(url)) ? 'Copiat ✓' : url;
        setTimeout(() => (text.textContent = "Copia l'enllaç"), 2500);
    });
    return b;
}

/**
 * La taula del mode professor (decisió 39, P5): una fila per activitat i una casella numerada per nivell (un
 * enllaç); el nom del nivell surt en una bafarada en passar-hi el ratolí o amb el focus (decisió 45). Al final,
 * «Copia l'enllaç».
 */
function fesTaula() {
    const max = Math.max(...Object.values(ACTIVITATS).map(a => (a.grups || a.nivells).length));
    const taula = element('table', { class: 'taula' }, [
        element('caption', { class: 'visualment-amagat', text: 'Les resolucions i els seus nivells' }),
        element('thead', {}, [
            element('tr', {}, [
                element('th', { scope: 'col', text: 'Activitat' }),
                element('th', { scope: 'col', colspan: String(max), class: 'taula-nivells', text: 'Nivells' }),
                element('th', { scope: 'col', class: 'visualment-amagat', text: 'Enllaç' }),
            ]),
        ]),
    ]);
    for (const [tema, nom] of TEMES) {
        const activitats = activitatsDe(tema);
        if (!activitats.length) continue;
        const cos = element('tbody', { 'class': `tema-${tema}`, 'data-tema': tema }, [
            element('tr', { class: 'taula-bloc' }, [element('th', { colspan: String(max + 2), text: nom })]),
        ]);
        for (const [k, a] of activitats) {
            const noms = nomsNivells(a);
            const fila = element('tr', { 'data-tema': a.tema, 'data-curs': cursDe(a) }, [
                element('th', { scope: 'row' }, [element('a', { href: enllacActivitat(k), text: a.nom })]),
            ]);
            for (let i = 0; i < max; i++) {
                const cel = element('td', { class: 'taula-cel' });
                if (i < noms.length) {
                    const enllac = element('a', {
                        'href': enllacNivell(k, a, i),
                        // el nom del nivell, en una bafarada ben clara en passar-hi el ratolí (decisió 45; css)
                        'data-nom': noms[i],
                        'aria-label': `${a.nom}, ${a.grups ? 'matèria' : 'nivell'} ${i + 1}: ${noms[i]}`,
                        'text': String(i + 1),
                    });
                    cel.append(enllac);
                }
                fila.append(cel);
            }
            fila.append(element('td', { class: 'taula-copia' }, [botoCopia(k)]));
            cos.append(fila);
        }
        taula.append(cos);
    }
    // Els procediments de la PAU (decisió 43): sense nivells, amb «Copia l'enllaç»
    for (const [bloc, nom] of TEMES_PAU) {
        const cos = element('tbody', { class: `pau-taula tema-${temaPau(bloc)}` }, [
            element('tr', { class: 'taula-bloc' }, [element('th', { colspan: String(max + 2), text: `PAU · ${nom}` })]),
        ]);
        for (const [f] of procedimentsDe(bloc))
            cos.append(
                element('tr', { 'data-tema': temaPau(bloc), 'data-curs': 'batx' }, [
                    element('th', { scope: 'row' }, [enllacPau(f)]),
                    element('td', { colspan: String(max), class: 'taula-pau', text: '↗' }),
                    element('td', { class: 'taula-copia' }, [botoCopia(WEB_PAU + f)]),
                ])
            );
        taula.append(cos);
    }
    return [element('div', { class: 'taula-embolcall' }, [taula])];
}

/**
 * El portal (decisions 39, 43, 44 i 45). Al lateral, ESO i Batxillerat (porten a la seva secció); les últimes resolucions obertes
 * en aquest navegador i l'índex. En mode professor (el botó de la capçalera, que el navegador recorda, o
 * ?professor=1), la taula activitat × nivell en lloc de l'índex, amb «Copia l'enllaç».
 */
function portal() {
    document.body.classList.add('portal');
    $('portal').hidden = false;
    const index = $('index');
    const taula = $('taula');
    const recents = $('recents');
    const botoMode = $('mode-professor');
    index.replaceChildren(...fesIndex());
    reparteixColumnes(index);
    let espera = 0;
    addEventListener('resize', () => {
        clearTimeout(espera);
        espera = setTimeout(() => reparteixColumnes(index), 150);
    });

    // Les últimes resolucions (les desa la pàgina de cada resolució)
    const ultimes = llegeixRecents();
    $('recents-llista').replaceChildren(
        ...ultimes.map(r => {
            const a = ACTIVITATS[r.clau];
            // Només el nom (decisió 51); el nivell, a l'enllaç i al títol
            return element('a', {
                class: `recent tema-${a.tema}`,
                href: enllacActivitat(r.clau, r.nivell),
                title: r.nom ? `${a.nom} · ${r.nom}` : a.nom,
                text: a.nom,
            });
        })
    );

    // ESO i Batxillerat (decisió 45): dues etiquetes al lateral esquerre que porten a la seva secció; la que es veu,
    // marcada. En mode professor, a la primera fila de la taula de cada curs
    const destiDe = c =>
        document.body.classList.contains('mode-professor')
            ? taula.querySelector(c === 'batx' ? 'tbody.pau-taula' : 'tbody')
            : $(c === 'batx' ? 'seccio-batx' : 'seccio-eso');
    const suau = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    const botonsCurs = [
        ['eso', 'ESO'],
        ['batx', 'Batxillerat'],
    ].map(([c, nom]) => {
        const b = element('button', { 'type': 'button', 'class': 'curs', 'data-curs': c, 'text': nom });
        b.addEventListener('click', () => destiDe(c).scrollIntoView({ behavior: suau, block: 'start' }));
        return b;
    });
    $('filtres').replaceChildren(...botonsCurs);
    const marcaCurs = () => {
        const batx = destiDe('batx');
        const c = batx && batx.getBoundingClientRect().top < innerHeight / 2 ? 'batx' : 'eso';
        botonsCurs.forEach(b => b.setAttribute('aria-current', String(b.dataset.curs === c)));
    };
    addEventListener('scroll', marcaCurs, { passive: true });

    function pinta() {
        const professor = document.body.classList.contains('mode-professor');
        if (professor && !taula.childElementCount) taula.replaceChildren(...fesTaula());
        recents.hidden = !ultimes.length;
        index.hidden = professor;
        taula.hidden = !professor;
        marcaCurs();
    }

    // El mode professor: ?professor=1 o el que recorda el navegador
    function posaMode(actiu) {
        document.body.classList.toggle('mode-professor', actiu);
        botoMode.setAttribute('aria-pressed', String(actiu));
        botoMode.textContent = actiu ? 'Surt del mode professor' : 'Mode professor';
        pinta();
    }
    botoMode.hidden = false;
    botoMode.addEventListener('click', () => {
        const actiu = !document.body.classList.contains('mode-professor');
        desaLocal(CLAU_PROFESSOR, actiu ? '1' : '0');
        posaMode(actiu);
    });
    posaMode(parametres.get('professor') === '1' || llegeixLocal(CLAU_PROFESSOR) === '1');
    // L'índex ja és dibuixat: ara es pot veure el peu, al final (decisió 52)
    document.body.classList.add('llest');
}

/**
 * El desplegable del nivell (un listbox, com els menús de l'índex): el botó en mostra el número i el nom; la
 * llista s'obre cap amunt si a sota no hi cap. tria(valor) es crida quan l'alumne en tria un. Amb grups (les
 * matèries de Fórmules STEAM), cada nivell és [valor, nom, grup] i la llista només mostra els del grup triat
 * (posaGrup); aleshores el valor és una clau (no un número) i el botó no en mostra el número.
 */
function creaNivells(nivells, tria) {
    const caixa = $('nivell');
    const boto = $('nivell-boto');
    const llista = $('nivells');
    const ambNumero = nivells.every(([v]) => typeof v === 'number');
    let actual = nivells[0][0];
    let grup = nivells[0][2];
    let actiu = 0; // l'opció ressaltada amb el teclat (posició dins de les visibles)
    const opcions = nivells.map(([valor, nom], i) => {
        const o = element('div', {
            'class': 'nivell-opcio',
            'role': 'option',
            'id': `nivell-op-${i}`,
            'data-nivell': valor,
            'aria-selected': 'false',
        });
        if (ambNumero) o.append(element('span', { class: 'nivell-num', text: String(valor) }));
        // El nom i, a sota, l'exercici de mostra (decisió 39, C2), que s'hi posa després (mostres())
        o.append(element('span', { class: 'nivell-text' }, [element('span', { text: nom })]));
        o.insertAdjacentHTML('beforeend', SVG_CHECK);
        o.addEventListener('click', () => escull(i));
        llista.append(o);
        return o;
    });
    $('nivell-num').hidden = !ambNumero;
    const visibles = () => opcions.filter((o, i) => nivells[i][2] === grup);
    const obert = () => !llista.hidden;
    function ressalta(k) {
        const vs = visibles();
        actiu = (k + vs.length) % vs.length;
        opcions.forEach(o => o.classList.toggle('actiu', o === vs[actiu]));
        llista.setAttribute('aria-activedescendant', vs[actiu].id);
        vs[actiu].scrollIntoView({ block: 'nearest' });
    }
    function obre() {
        llista.hidden = false;
        caixa.classList.add('obert');
        boto.setAttribute('aria-expanded', 'true');
        // Cap amunt si a sota no hi cap (la columna de l'esquerra a les pantalles grans, el mòbil)
        caixa.classList.remove('amunt');
        const r = boto.getBoundingClientRect();
        const alt = llista.offsetHeight;
        if (innerHeight - r.bottom < alt + 70 && r.top > innerHeight - r.bottom) caixa.classList.add('amunt');
        ressalta(
            Math.max(
                0,
                visibles().findIndex(o => o.dataset.nivell === String(actual))
            )
        );
        llista.focus();
    }
    function tanca(tornaAlBoto = true) {
        if (!obert()) return;
        llista.hidden = true;
        caixa.classList.remove('obert');
        boto.setAttribute('aria-expanded', 'false');
        if (tornaAlBoto) boto.focus();
    }
    function escull(i) {
        tanca();
        tria(nivells[i][0]);
    }
    const esculVisible = k => escull(opcions.indexOf(visibles()[k]));
    boto.addEventListener('click', () => (obert() ? tanca() : obre()));
    boto.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            obre();
        }
    });
    llista.addEventListener('keydown', e => {
        const tecles = {
            'ArrowDown': () => ressalta(actiu + 1),
            'ArrowUp': () => ressalta(actiu - 1),
            'Home': () => ressalta(0),
            'End': () => ressalta(visibles().length - 1),
            'Enter': () => esculVisible(actiu),
            ' ': () => esculVisible(actiu),
            'Escape': () => tanca(),
            'Tab': () => tanca(false),
        };
        if (!tecles[e.key]) return;
        if (e.key !== 'Tab') e.preventDefault();
        tecles[e.key]();
    });
    document.addEventListener('click', e => {
        if (!caixa.contains(e.target)) tanca(false);
    });
    return {
        /** Posa sota el nom de cada nivell el seu exercici de mostra (mostraDe(valor) → { tex } | { text } | null). */
        mostres(mostraDe) {
            opcions.forEach((o, i) => {
                const caixa = element('span', { class: 'nivell-mostra' });
                pintaMostra(caixa, mostraDe(nivells[i][0]));
                if (caixa.childNodes.length) o.querySelector('.nivell-text').append(caixa);
            });
        },
        /** Marca el nivell que es veu (al botó i a la llista); amb grups, la llista passa al seu grup. */
        posa(valor) {
            actual = valor;
            const i = nivells.findIndex(([v]) => v === valor);
            grup = nivells[i][2];
            opcions.forEach((o, j) => (o.hidden = nivells[j][2] !== grup));
            $('nivell-num').textContent = String(valor);
            $('nivell-nom').textContent = nivells[i][1];
            opcions.forEach((o, j) => o.setAttribute('aria-selected', String(j === i)));
        },
    };
}

/**
 * Els grups (les matèries de Fórmules STEAM): uns botons enganxats, abans del desplegable. tria(clau) es crida
 * quan l'alumne en tria un; posa(clau) marca el que es veu.
 */
function creaGrups(grups, tria) {
    const caixa = $('grups');
    caixa.hidden = false;
    const botons = grups.map(([k, nom]) => {
        const b = element('button', {
            'type': 'button',
            'class': 'grup',
            'role': 'radio',
            'data-grup': k,
            'text': nom,
        });
        b.addEventListener('click', () => tria(k));
        caixa.append(b);
        return b;
    });
    return {
        posa(k) {
            for (const b of botons) b.setAttribute('aria-checked', String(b.dataset.grup === k));
        },
    };
}

async function inicia() {
    document.body.classList.add('activitat');
    if (activitat.tema) document.documentElement.classList.add('tema-' + activitat.tema);
    $('resolucio').hidden = false;
    $('torna').href = 'resolucio.html';
    $('torna').setAttribute('aria-label', 'Totes les resolucions');
    $('torna-text').textContent = 'Resolucions';
    titol.replaceChildren(activitat.nom, element('span', { class: 'cap-sub', text: ' · resolució pas a pas' }));
    document.title = `Resolució pas a pas — ${activitat.nom}`;
    if (typeof katex === 'undefined') {
        zona.textContent =
            "No s'ha pogut carregar KaTeX, la biblioteca que dibuixa les fórmules. Torna a carregar la pàgina.";
        return;
    }
    const procediment = await activitat.carrega();
    // Els nivells: els del registre o, amb grups, els del procediment ([valor, nom, grup]). A l'adreça, el valor
    // (un número o una clau) o, amb grups, només el grup (el primer nivell d'aquell grup).
    const nivells = activitat.nivells || procediment.NIVELLS;
    const demanat = parametres.get('nivell');
    const delGrup = activitat.grups && nivells.find(n => n[2] === parametres.get('grup'));
    let nivell = (nivells.find(([v]) => String(v) === demanat) || delGrup || nivells[0])[0];
    const grupDe = v => (nivells.find(([x]) => x === v) || [])[2];
    // Els paràmetres de l'adreça que fa servir el procediment (p. ex. &lletres=2 d'Expressions algebraiques)
    const opcions = Object.fromEntries(
        (activitat.opcions || []).map(k => [k, parametres.get(k)]).filter(([, v]) => v !== null && v !== '')
    );
    // maryam=1 només val amb la Maryam: sense ?guia=, la pissarra de sempre. A percentatges el diu l'adreça; a les
    // activitats amb maryamSempre, hi és sempre
    if (!MODE_GUIA) delete opcions.maryam;
    else if (activitat.maryamSempre) opcions.maryam = '1';
    const ambOpcions = Object.entries(opcions)
        .map(([k, v]) => `&${k}=${encodeURIComponent(v)}`)
        .join('');

    // El mode guia (la Maryam l'obre amb ?guia=<testimoni>; el David, 14/12/2026, versió 53 de la guia): un sol exemple
    // del nivell que la Maryam demana i, a l'últim pas, «Torna a la Maryam». Sense res que distregui: ni «← Resolucions»,
    // ni el nivell, ni «Ara fes-ho tu», ni «Projectar», ni «Un altre exercici», ni «Ara busca l'errada»
    if (MODE_GUIA) document.body.classList.add('mode-guia');
    fesHoTu.hidden = MODE_GUIA;
    botoProfessor.hidden = MODE_GUIA;
    const tornada = MODE_GUIA ? (await import('../guia.js')).botoTornada() : null;
    if (tornada) {
        tornada.hidden = true;
        $('final').append(tornada);
    }
    let esperaTornada = null;
    const pissarra = creaPissarra(zona, { files: 40 });
    const reproductor = creaReproductor(zona, pissarra, { teclat: true, dalt: true });
    // A la columna de l'esquerra (decisió 50): el nivell a dalt, i a sota el pas i els botons del reproductor; a la
    // pissarra, a la cantonada de dalt a la dreta, «Vull més detall» i «Vull comprovar la solució» (els mateixos
    // botons del reproductor, que conserven el que fan)
    const filaPas = zona.querySelector('.pis-explicacio-fila');
    $('barra').after(filaPas, reproductor.element);
    zona.append(element('div', { class: 'detall-pissarra' }, [...filaPas.querySelectorAll('.pis-detall-boto')]));
    // «Un altre exercici», només a l'últim pas (decisió 50)
    pissarra.escolta(() => {
        const ultim = pissarra.passos.length && pissarra.pas >= pissarra.passos.length - 1;
        unAltre.hidden = !ultim || MODE_GUIA;
        // «Ara busca l'errada» (decisió 54, P1): també a l'últim pas, si l'activitat és a Localitza l'errada
        if (buscaErrada) buscaErrada.hidden = !ultim || MODE_GUIA || !activitat.errada;
        // mode guia: «Torna a la Maryam» mig segon després que acabi l'animació de l'últim pas (el David, 14/12/2026,
        // versió 56 de la guia); un cop surt, s'hi queda, encara que torni enrere
        if (tornada && tornada.hidden && ultim && !pissarra.ocupat && !esperaTornada)
            esperaTornada = setTimeout(() => (tornada.hidden = false), RETARD_TORNADA);
    });
    if (MODE_GUIA) introduccio(reproductor);

    const triaNivell = creaNivells(nivells, valor => {
        if (pissarra.ocupat) return;
        nivell = valor;
        nouExercici();
    });
    // Amb grups, primer el grup (la matèria) i després el nivell (la fórmula): triar un grup en mostra el primer
    const triaGrup = activitat.grups
        ? creaGrups(activitat.grups, k => {
              if (pissarra.ocupat || k === grupDe(nivell)) return;
              nivell = nivells.find(n => n[2] === k)[0];
              nouExercici();
          })
        : null;
    if (activitat.grups) $('nivell-etiqueta').textContent = 'Fórmula';
    // «Nivell següent» (decisions 39 i 49): tret de la pàgina per la decisió 50 (el botó és comentat a resolucio.html);
    // si el botó no hi és, aquest codi no fa res
    const botoSeguent = $('nivell-seguent');
    const posicio = () => nivells.findIndex(([v]) => v === nivell);
    if (botoSeguent) {
        if (activitat.grups) $('nivell-seguent-text').textContent = 'Fórmula següent';
        botoSeguent.addEventListener('click', () => {
            const i = posicio();
            if (pissarra.ocupat || i < 0 || i >= nivells.length - 1) return;
            nivell = nivells[i + 1][0];
            nouExercici();
        });
    }

    // El número de l'exercici: el de l'adreça (el primer cop) o un de nou
    let llavor = llegeixLlavor(parametres.get('exercici'));
    /** Un exercici nou del nivell, amb el detall tancat; el nivell i el número queden a l'adreça. */
    function nouExercici() {
        reproductor.atura();
        // Un exercici nou comença amb la pissarra a dalt (al mòbil, si la pàgina era avall, el càlcul inicial quedava
        // fora de la vista; decisió 50)
        const escenari = zona.querySelector('.pis-escenari');
        if (escenari) escenari.scrollTop = 0;
        if (numero !== null && zona.getBoundingClientRect().top < 0)
            $('barra').scrollIntoView({ block: 'start', behavior: 'auto' });
        const n = llavor ?? novaLlavor();
        llavor = null;
        numero = n;
        // L'atzar del procediment, sembrat amb el número: el mateix número, el mateix exercici (i els mateixos passos)
        // (les opcions, només a les activitats que en tenen: el segon paràmetre d'altres procediments és un altre)
        const exercici = ambLlavor(n, () =>
            activitat.opcions ? procediment.exercici(nivell, opcions) : procediment.exercici(nivell)
        );
        // Amb la Maryam, les seves paraules a tots els temes («costat», mai «membre»; «MCD»): js/paraules-maryam.js
        const ambParaules = ps => (MODE_GUIA ? ps.map(p => ({ ...p, text: paraulesMaryam(p.text) })) : ps);
        const passosDe = oberts =>
            ambLlavor(n, () =>
                ambParaules(
                    procediment.passos(exercici, {
                        oberts,
                        // la pissarra d'equacions, detallada per a tothom (el David, 22/12/2026)
                        intermedi: MODE_GUIA || clau === 'equacions',
                        maryam: MODE_GUIA,
                    })
                )
            );
        // Amb la Maryam, el perquè del que s'hi aprèn surt obert, sense haver-lo de demanar (el David, 31/12/2026)
        reproductor.carrega(MODE_GUIA ? ambElPerque(passosDe) : passosDe);
        triaNivell.posa(nivell);
        if (triaGrup) triaGrup.posa(grupDe(nivell));
        if (botoSeguent) botoSeguent.hidden = posicio() >= nivells.length - 1;
        // Per a «Continua:» del portal (no en mode guia: no és una resolució que l'alumne hagi triat)
        if (!MODE_GUIA) desaRecent(clau, nivell, (nivells[posicio()] || [])[1]);
        fesHoTu.href = activitat.enllac
            ? activitat.enllac(nivell, grupDe(nivell), opcions)
            : `${activitat.pagina}?nivell=${nivell}`;
        if (buscaErrada && activitat.errada) buscaErrada.href = WEB_ERRADES + activitat.errada(nivell);
        posaAdreca();
    }
    let numero = null;
    /** L'enllaç d'aquest exercici: l'activitat, el nivell i el número. */
    const enllacExercici = () =>
        `${location.pathname}?activitat=${clau}&nivell=${encodeURIComponent(nivell)}${ambOpcions}&exercici=${numero}`;
    /**
     * L'adreça diu l'activitat, el nivell, el número i, si hi és, el mode professor (per poder-la enllaçar). En mode
     * guia, també el guia= de la Maryam (versió 55 de la guia: sense, la pàgina recarregada perdia el mode guia, i a
     * la barra d'adreces no es veia que l'havia oberta la Maryam)
     */
    function posaAdreca() {
        const professor = document.body.classList.contains('professor') ? '&professor=1' : '';
        const guia = MODE_GUIA ? '&guia=' + encodeURIComponent(parametres.get('guia')) : '';
        try {
            history.replaceState(null, '', enllacExercici() + professor + guia);
        } catch (e) {
            /* alguns visors no deixen canviar l'adreça */
        }
    }
    unAltre.addEventListener('click', () => {
        if (!pissarra.ocupat) nouExercici();
    });

    // Projectar (el mode professor, per al projector): la pissarra gran, sense les frases. En entrar-hi amb el botó,
    // pantalla completa (el navegador només la deixa demanar després d'un clic); amb ?professor=1, el botó
    // «Pantalla completa». Esc surt de la pantalla completa; el botó, del mode.
    const enPantalla = () => Boolean(document.fullscreenElement);
    function posaProfessor(actiu, { pantalla = false } = {}) {
        document.body.classList.toggle('professor', actiu);
        botoProfessor.setAttribute('aria-pressed', String(actiu));
        botoProfessor.textContent = actiu ? 'Deixa de projectar' : 'Projectar';
        if (pantalla && actiu && !enPantalla() && document.documentElement.requestFullscreen)
            document.documentElement.requestFullscreen().catch(() => {});
        if (!actiu && enPantalla() && document.exitFullscreen) document.exitFullscreen().catch(() => {});
        botoPantalla.hidden = !actiu || enPantalla() || !document.documentElement.requestFullscreen;
        posaAdreca();
        pissarra.reajusta();
    }
    botoProfessor.addEventListener('click', () =>
        posaProfessor(!document.body.classList.contains('professor'), { pantalla: true })
    );
    botoPantalla.addEventListener('click', () => posaProfessor(true, { pantalla: true }));
    document.addEventListener('fullscreenchange', () => {
        botoPantalla.hidden = !document.body.classList.contains('professor') || enPantalla();
        pissarra.reajusta();
    });

    nouExercici();
    if (parametres.get('professor') === '1') posaProfessor(true);
    // L'exercici de mostra de cada nivell, al desplegable (sense les fórmules de Fórmules STEAM: els enunciats són
    // llargs), després de dibuixar el primer exercici
    if (!activitat.grups) setTimeout(() => triaNivell.mostres(v => mostraNivell(activitat, procediment, v)), 0);
    // Per a les proves amb el navegador (tests/navegador/prova-pissarra.js)
    window.resolucio = Object.freeze({ pissarra, reproductor, nouExercici, numero: () => numero });
}

if (activitat) inicia();
else portal();
